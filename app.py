from __future__ import annotations

import asyncio
import json
import re as _re
import secrets
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import Cookie, FastAPI, Header, HTTPException, Query, Request, Response
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from jwgl_client import NXUJwglClient
from ranking import normalize_cohort, parse_baseline_csv_text
from session_pool import UpstreamSessionManager
from store import COOKIE_MAX_AGE, PortalStore

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
COOKIE_NAME = "nxu_portal_token"
SWEEP_INTERVAL_SEC = 60  # Sweep every 60s; actors only ping EAMS when idle >= 6.5 min

store = PortalStore()
pool = UpstreamSessionManager(store)

pending_challenges: dict[str, tuple[float, NXUJwglClient]] = {}
# Anti-bruteforce tracker for fast-attach password checks: student_id -> [fail_timestamps]
pwd_fail_tracker: dict[str, list[float]] = {}

_MOBILE_UA_RE = _re.compile(r"Android|iPhone|iPad|iPod|Mobile|HarmonyOS", _re.I)


def _cleanup_challenges() -> None:
    now = time.time()
    for k in [k for k, (ts, _) in pending_challenges.items() if now - ts > 300]:
        pending_challenges.pop(k, None)


def _is_pwd_rate_limited(sid: str) -> bool:
    now = time.time()
    recent = [t for t in pwd_fail_tracker.get(sid, []) if now - t < 600]
    pwd_fail_tracker[sid] = recent
    return len(recent) >= 5


def _record_pwd_fail(sid: str) -> None:
    pwd_fail_tracker.setdefault(sid, []).append(time.time())


def _clear_pwd_fails(sid: str) -> None:
    pwd_fail_tracker.pop(sid, None)


async def _keepalive_loop() -> None:
    while True:
        await asyncio.sleep(SWEEP_INTERVAL_SEC)
        try:
            await pool.sweep_idle_keepalive()
        except Exception:
            pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(pool.warm_boot())
    task = asyncio.create_task(_keepalive_loop())
    try:
        yield
    finally:
        task.cancel()


app = FastAPI(title="NXU Academic Portal", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


class LoginRequest(BaseModel):
    challenge_id: str = ""
    username: str
    password: str
    captcha: str = ""
    defer_sync: bool = False


def _attach_forever_cookie(response: Response, request: Request, token: str) -> None:
    is_https = (
        request.url.scheme == "https"
        or request.headers.get("x-forwarded-proto", "") == "https"
    )
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=is_https,
        samesite="lax",
        path="/",
    )


def _resolve_session(
    cookie_token: str | None, header_token: str | None
) -> dict[str, Any] | None:
    sess = store.get_device_session_with_account(cookie_token)
    if sess:
        return sess
    if header_token:
        return store.get_device_session_with_account(header_token.strip())
    return None


def _require_session(
    cookie_token: str | None, header_token: str | None
) -> dict[str, Any]:
    sess = _resolve_session(cookie_token, header_token)
    if not sess:
        raise HTTPException(status_code=401, detail="UNAUTHORIZED")
    return sess


@app.api_route("/", methods=["GET", "HEAD"])
async def index_page(request: Request, view: str | None = None) -> FileResponse:
    ua = request.headers.get("user-agent", "")
    if view == "mobile" or (view != "desktop" and _MOBILE_UA_RE.search(ua)):
        return FileResponse(
            STATIC_DIR / "mobile.html",
            headers={"Cache-Control": "no-cache", "Vary": "User-Agent"},
        )
    return FileResponse(
        STATIC_DIR / "index.html",
        headers={"Cache-Control": "no-cache", "Vary": "User-Agent"},
    )


@app.api_route("/m", methods=["GET", "HEAD"])
async def mobile_page() -> FileResponse:
    return FileResponse(
        STATIC_DIR / "mobile.html",
        headers={"Cache-Control": "no-cache"},
    )


@app.get("/favicon.ico")
async def favicon_ico() -> FileResponse:
    return FileResponse(STATIC_DIR / "favicon.ico", media_type="image/x-icon")


@app.get("/api/health")
async def health() -> dict[str, Any]:
    return {"ok": True, "ts": time.time()}


@app.get("/api/auth/precheck")
async def auth_precheck(student_id: str = Query(default="")) -> dict[str, Any]:
    sid = student_id.strip()
    if not sid or len(sid) < 5:
        return {"can_fast_attach": False}
    acct = await asyncio.to_thread(store.get_upstream_account, sid)
    can_attach = bool(
        acct and acct.get("upstream_alive") and acct.get("has_password_hash")
    )
    return {"can_fast_attach": can_attach}


@app.get("/api/auth/status")
async def auth_status(
    request: Request,
    response: Response,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _resolve_session(nxu_portal_token, x_portal_token)
    if not sess:
        return {"authenticated": False}
    _attach_forever_cookie(response, request, sess["raw_token"])
    return {
        "authenticated": True,
        "portal_token": sess["raw_token"],
        "student_id": sess["student_id"],
        "student_name": sess["student_name"],
        "upstream_alive": bool(sess["upstream_alive"]),
        "active_devices": sess.get("active_devices", 1),
        "last_keepalive_at": sess["last_keepalive_at"],
        "last_sync_at": sess["last_sync_at"],
        "expires_at": sess["expires_at"],
    }


@app.get("/api/auth/captcha")
async def get_captcha() -> dict[str, Any]:
    _cleanup_challenges()

    def _fetch() -> tuple[str, str]:
        client = NXUJwglClient()
        data_url = client.fetch_captcha_challenge()
        cid = secrets.token_urlsafe(18)
        pending_challenges[cid] = (time.time(), client)
        return cid, data_url

    try:
        cid, data_url = await asyncio.to_thread(_fetch)
        return {"ok": True, "challenge_id": cid, "image": data_url}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"无法连接宁大教务系统获取验证码: {e}")


@app.post("/api/auth/login")
async def login(
    body: LoginRequest,
    request: Request,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> JSONResponse:
    _cleanup_challenges()
    sid = body.username.strip()
    ua_label = request.headers.get("user-agent", "")[:100]
    existing_tok = nxu_portal_token or x_portal_token

    if _is_pwd_rate_limited(sid):
        return JSONResponse(
            status_code=429,
            content={
                "ok": False,
                "error_type": "rate_limited",
                "message": "密码错误次数过多，请 10 分钟后再试",
                "message_en": "Too many failed attempts. Try again in 10 minutes.",
            },
        )

    # Path 1: Module 4 — Reuse existing live upstream JSESSIONID without re-logging into EAMS!
    acct = await asyncio.to_thread(store.get_upstream_account, sid)
    if acct and acct.get("upstream_alive") and acct.get("has_password_hash"):
        pwd_ok = await asyncio.to_thread(
            store.verify_student_password, sid, body.password
        )
        if pwd_ok:
            _clear_pwd_fails(sid)
            actor = pool.get_actor(sid)
            still_alive = await actor.ensure_alive()
            if still_alive:
                # Discard any unused captcha challenge cleanly
                if body.challenge_id:
                    pending_challenges.pop(body.challenge_id, None)
                raw_token = await asyncio.to_thread(
                    store.create_or_refresh_device_session,
                    sid,
                    ua_label,
                    existing_tok,
                )
                out = JSONResponse(
                    content={
                        "ok": True,
                        "attached_shared": True,
                        "portal_token": raw_token,
                        "student_id": sid,
                        "student_name": acct.get("student_name") or "",
                    }
                )
                _attach_forever_cookie(out, request, raw_token)
                return out
            # Upstream just expired -> require captcha if none provided
            if not body.captcha.strip():
                return JSONResponse(
                    status_code=400,
                    content={
                        "ok": False,
                        "error_type": "need_captcha",
                        "message": "教务源站会话刚刚过期，请输入图形验证码重新连接",
                        "message_en": "EAMS session just expired. Please enter the CAPTCHA to reconnect.",
                    },
                )
        elif not body.captcha.strip():
            # Fast-attach attempted with wrong password
            _record_pwd_fail(sid)
            return JSONResponse(
                status_code=400,
                content={
                    "ok": False,
                    "error_type": "credentials",
                    "message": "教务密码不正确（若你近期修改过教务密码，请点击下方使用验证码重新登录）",
                    "message_en": "Incorrect password.",
                },
            )

    # Path 2: Standard EAMS Login with manual CAPTCHA (establishes/refreshes the single shared Actor)
    if not body.captcha.strip() or not body.challenge_id:
        return JSONResponse(
            status_code=400,
            content={
                "ok": False,
                "error_type": "need_captcha",
                "message": "请输入图形验证码",
                "message_en": "Please enter the verification code.",
            },
        )

    entry = pending_challenges.pop(body.challenge_id, None)
    if not entry:
        return JSONResponse(
            status_code=400,
            content={
                "ok": False,
                "error_type": "captcha_expired",
                "message": "验证码会话已过期，已自动刷新验证码",
                "message_en": "CAPTCHA challenge expired. Refreshed automatically.",
            },
        )

    _, temp_client = entry
    ok, err_type, msg, student_name = await asyncio.to_thread(
        temp_client.submit_login, sid, body.password, body.captcha
    )
    if not ok:
        if err_type == "credentials":
            _record_pwd_fail(sid)
        return JSONResponse(
            status_code=400,
            content={"ok": False, "error_type": err_type, "message": msg},
        )

    _clear_pwd_fails(sid)
    actor = pool.get_actor(sid)
    await asyncio.to_thread(
        actor.adopt_authenticated_client,
        temp_client,
        student_name,
        body.password,
    )
    raw_token = await asyncio.to_thread(
        store.create_or_refresh_device_session, sid, ua_label, existing_tok
    )

    sync_error = ""
    if not body.defer_sync:
        try:
            bundle = await actor.sync(force=True)
            if isinstance(bundle, dict) and (bundle.get("profile") or {}).get("name"):
                student_name = bundle["profile"]["name"]
        except Exception as e:
            sync_error = str(e)

    out = JSONResponse(
        content={
            "ok": True,
            "attached_shared": False,
            "sync_deferred": bool(body.defer_sync),
            "portal_token": raw_token,
            "student_id": sid,
            "student_name": student_name,
            "sync_warning": sync_error,
        }
    )
    _attach_forever_cookie(out, request, raw_token)
    return out


@app.post("/api/auth/logout")
async def logout(
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> JSONResponse:
    tok = nxu_portal_token or x_portal_token
    sid, remaining = await asyncio.to_thread(store.revoke_device_session, tok)
    if x_portal_token and x_portal_token != tok:
        sid2, rem2 = await asyncio.to_thread(store.revoke_device_session, x_portal_token)
        if sid2:
            sid, remaining = sid2, rem2

    # Only drop the in-memory actor when zero devices remain bound to this student_id
    if sid and remaining == 0:
        pool.drop_actor(sid)

    out = JSONResponse(content={"ok": True, "remaining_devices": remaining})
    out.delete_cookie(COOKIE_NAME, path="/")
    return out


async def _build_dashboard_dict(sess: dict[str, Any]) -> dict[str, Any]:
    sid = sess["student_id"]
    snaps = await asyncio.to_thread(store.get_all_snapshots, sid)

    profile = (snaps.get("profile") or {}).get("data") or {
        "student_id": sid,
        "name": sess["student_name"],
    }
    semesters = (snaps.get("semesters") or {}).get("data") or []
    cur_sem = (snaps.get("current_semester_id") or {}).get("data") or ""
    timetable = (
        (snaps.get(f"timetable:{cur_sem}") or snaps.get("timetable:latest") or {}).get("data")
        or {"semester_id": cur_sem, "courses": []}
    )
    exams = (snaps.get("exams") or {}).get("data") or {
        "items": [],
        "external_registrations": [],
        "cet_scores": [],
    }
    grades = (snaps.get("grades") or {}).get("data") or {
        "summary": {},
        "semester_trend": [],
        "cet_scores": [],
        "items": [],
    }

    timetables_by_sem: dict[str, Any] = {}
    for k, v in snaps.items():
        if k.startswith("timetable:") and k != "timetable:latest":
            timetables_by_sem[k.split(":", 1)[1]] = v["data"]

    ranking = await asyncio.to_thread(store.get_privacy_safe_ranking_for_student, sid)

    return {
        "portal_token": sess["raw_token"],
        "session": {
            "student_id": sid,
            "student_name": profile.get("name") or sess["student_name"],
            "upstream_alive": bool(sess["upstream_alive"]),
            "active_devices": sess.get("active_devices", 1),
            "last_keepalive_at": sess["last_keepalive_at"],
            "last_sync_at": sess["last_sync_at"],
            "expires_at": sess["expires_at"],
        },
        "profile": profile,
        "semesters": semesters,
        "current_semester_id": cur_sem,
        "timetable": timetable,
        "timetables_by_sem": timetables_by_sem,
        "exams": exams,
        "grades": grades,
        "ranking": ranking,
    }


@app.get("/api/dashboard")
async def get_dashboard(
    request: Request,
    response: Response,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    _attach_forever_cookie(response, request, sess["raw_token"])
    return await _build_dashboard_dict(sess)


@app.get("/api/sync/progress")
async def get_sync_progress(
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    actor = pool.get_actor(sess["student_id"])
    return dict(actor.progress_state)


@app.post("/api/sync/stream")
async def trigger_sync_stream(
    force: bool = False,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> StreamingResponse:
    sess = _require_session(nxu_portal_token, x_portal_token)
    raw_tok = sess["raw_token"]
    sid = sess["student_id"]
    actor = pool.get_actor(sid)

    async def _event_gen():
        q = actor.subscribe_progress()
        sync_task = asyncio.create_task(actor.sync(force=force))
        try:
            # 1 KB SSE comment flush padding so Cloudflare HTTP/2 edge begins streaming immediately
            yield ": " + (" " * 1024) + "\n\n"
            while not sync_task.done() or not q.empty():
                try:
                    evt = await asyncio.wait_for(q.get(), timeout=0.25)
                    yield f"data: {json.dumps(evt, ensure_ascii=False)}\n\n"
                except asyncio.TimeoutError:
                    if sync_task.done():
                        break
                    yield ": ping\n\n"

            while not q.empty():
                evt = q.get_nowait()
                yield f"data: {json.dumps(evt, ensure_ascii=False)}\n\n"

            try:
                await sync_task
            except RuntimeError as e:
                code = 409 if "UPSTREAM_EXPIRED" in str(e) else 502
                yield f"data: {json.dumps({'type': 'error', 'code': code, 'detail': str(e)}, ensure_ascii=False)}\n\n"
                return
            except Exception as e:
                yield f"data: {json.dumps({'type': 'error', 'code': 502, 'detail': str(e)}, ensure_ascii=False)}\n\n"
                return

            fresh_sess = await asyncio.to_thread(
                store.get_device_session_with_account, raw_tok
            )
            dash = await _build_dashboard_dict(fresh_sess or sess)
            yield f"data: {json.dumps({'type': 'done', 'percent': 100, 'dashboard': dash}, ensure_ascii=False)}\n\n"
        finally:
            actor.unsubscribe_progress(q)

    return StreamingResponse(
        _event_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@app.post("/api/sync")
async def trigger_sync(
    request: Request,
    response: Response,
    force: bool = False,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    sid = sess["student_id"]
    actor = pool.get_actor(sid)
    try:
        await actor.sync(force=force)
    except RuntimeError as e:
        if "UPSTREAM_EXPIRED" in str(e):
            raise HTTPException(status_code=409, detail="UPSTREAM_EXPIRED")
        raise HTTPException(status_code=502, detail=str(e))
    return await get_dashboard(request, response, nxu_portal_token, x_portal_token)


@app.get("/api/timetable/{semester_id}")
async def get_semester_timetable(
    semester_id: str,
    refresh: bool = False,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    sid = sess["student_id"]
    cached, updated_at = await asyncio.to_thread(
        store.get_snapshot, sid, f"timetable:{semester_id}"
    )
    if cached and not refresh and cached.get("week1_monday"):
        return {"timetable": cached, "updated_at": updated_at, "from_cache": True}

    latest, _ = await asyncio.to_thread(store.get_snapshot, sid, "timetable:latest")
    std_ids = (latest or {}).get("std_ids") or ""
    if not sess["upstream_alive"] or not std_ids:
        return {
            "timetable": cached or {"semester_id": semester_id, "courses": []},
            "updated_at": updated_at,
            "from_cache": True,
            "upstream_expired": not sess["upstream_alive"],
        }

    actor = pool.get_actor(sid)
    try:
        data = await actor.fetch_semester_timetable(semester_id, std_ids)
        return {"timetable": data, "updated_at": time.time(), "from_cache": False}
    except RuntimeError:
        return {
            "timetable": cached or {"semester_id": semester_id, "courses": []},
            "updated_at": updated_at,
            "from_cache": True,
            "upstream_expired": True,
        }


@app.get("/api/grades/detail/{grade_id}")
async def get_grade_detail(
    grade_id: str,
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    sid = sess["student_id"]
    cached, _ = await asyncio.to_thread(
        store.get_snapshot, sid, f"grade_detail:{grade_id}"
    )
    if cached:
        return {"ok": True, "details": cached, "from_cache": True}

    if not sess["upstream_alive"]:
        raise HTTPException(status_code=409, detail="UPSTREAM_EXPIRED")

    actor = pool.get_actor(sid)
    try:
        det = await actor.fetch_grade_detail(grade_id)
        return {"ok": True, "details": det, "from_cache": False}
    except RuntimeError:
        raise HTTPException(status_code=409, detail="UPSTREAM_EXPIRED")


# ---- Privacy-Isolated Same-Major Baoyan Ranking & Admin Baseline Import ----


class AdminImportRequest(BaseModel):
    csv_text: str = ""
    default_year: str = ""
    default_major: str = ""
    default_direction: str = ""
    default_college: str = ""
    official_total: int = 0
    overwrite_live: bool = False


class AdminCohortMetaRequest(BaseModel):
    year: str = ""
    major: str = ""
    direction: str = ""
    cohort_key: str = ""
    official_total: int = 0
    note: str = ""


def _require_admin(x_admin_token: str | None) -> None:
    if not store.verify_admin_token(x_admin_token):
        raise HTTPException(status_code=403, detail="INVALID_ADMIN_TOKEN")


@app.get("/api/ranking/me")
async def get_my_ranking(
    nxu_portal_token: str | None = Cookie(default=None),
    x_portal_token: str | None = Header(default=None),
) -> dict[str, Any]:
    sess = _require_session(nxu_portal_token, x_portal_token)
    return await asyncio.to_thread(
        store.get_privacy_safe_ranking_for_student, sess["student_id"]
    )


@app.get("/api/admin/ranking/cohorts")
async def admin_list_cohorts(
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    _require_admin(x_admin_token)
    cohorts = await asyncio.to_thread(store.list_cohorts_admin_summary)
    return {"ok": True, "cohorts": cohorts}


@app.post("/api/admin/ranking/import")
async def admin_import_baseline(
    body: AdminImportRequest,
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    _require_admin(x_admin_token)
    entries = parse_baseline_csv_text(
        body.csv_text,
        default_year=body.default_year,
        default_major=body.default_major,
        default_direction=body.default_direction,
        default_college=body.default_college,
    )
    if not entries and body.official_total <= 0:
        raise HTTPException(
            status_code=400,
            detail="未能解析出有效记录，请确认包含「学号」与「加权平均分」列，并填写年级与专业",
        )
    res = {"imported": 0, "skipped_live": 0, "cohorts": []}
    if entries:
        res = await asyncio.to_thread(
            store.import_baseline_entries, entries, body.overwrite_live
        )

    if body.official_total > 0:
        target_ck = ""
        if res["cohorts"] and len(res["cohorts"]) == 1:
            target_ck = res["cohorts"][0]
        elif body.default_year and body.default_major:
            target_ck, _, _, _ = normalize_cohort(
                body.default_year, body.default_major, body.default_direction
            )
        if target_ck:
            await asyncio.to_thread(
                store.set_cohort_official_total, target_ck, body.official_total
            )

    cohorts = await asyncio.to_thread(store.list_cohorts_admin_summary)
    return {"ok": True, **res, "all_cohorts": cohorts}


@app.post("/api/admin/ranking/cohort-meta")
async def admin_set_cohort_meta(
    body: AdminCohortMetaRequest,
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    _require_admin(x_admin_token)
    ck = body.cohort_key.strip()
    if not ck:
        ck, _, _, _ = normalize_cohort(body.year, body.major, body.direction)
    if not ck:
        raise HTTPException(status_code=400, detail="Missing cohort_key or year+major")
    await asyncio.to_thread(
        store.set_cohort_official_total, ck, body.official_total, body.note
    )
    return {"ok": True, "cohort_key": ck}


@app.delete("/api/admin/ranking/baseline")
async def admin_clear_baseline(
    cohort_key: str = Query(...),
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    _require_admin(x_admin_token)
    deleted = await asyncio.to_thread(store.clear_cohort_baseline, cohort_key.strip())
    return {"ok": True, "deleted": deleted}
