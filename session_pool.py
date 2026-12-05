from __future__ import annotations

import asyncio
import time
from typing import Any

from jwgl_client import NXUJwglClient
from store import PortalStore

MIN_REQ_GAP = 0.22        # Minimum 220ms spacing per student_id against NXU EAMS
SYNC_COOLDOWN_SEC = 15.0  # Coalesce repeated sync clicks within 15s unless forced
IDLE_KEEPALIVE_SEC = 390  # Only send keepalive when student upstream session idle >= 6.5 min


class StudentUpstreamActor:
    """
    Holds the SINGLE shared NXUJwglClient (requests.Session + JSESSIONID + TCP Keep-Alive pool)
    for one student_id across all of that student's logged-in devices (PC, phone, PWA).
    """

    def __init__(self, student_id: str, store: PortalStore) -> None:
        self.student_id = student_id
        self.store = store
        self.client = NXUJwglClient()
        self.lock = asyncio.Lock()
        self.alive: bool = False
        self.last_req_at: float = 0.0
        self.last_sync_at: float = 0.0
        self._inflight_sync: asyncio.Task[dict[str, Any]] | None = None
        self._hydrated = False
        self.progress_state: dict[str, Any] = {
            "type": "progress",
            "running": False,
            "percent": 0,
            "zh": "",
            "en": "",
            "ts": 0.0,
        }
        self._listeners: set[asyncio.Queue[dict[str, Any]]] = set()

    def subscribe_progress(self) -> asyncio.Queue[dict[str, Any]]:
        q: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=64)
        self._listeners.add(q)
        if self.progress_state.get("running"):
            try:
                q.put_nowait(dict(self.progress_state))
            except asyncio.QueueFull:
                pass
        return q

    def unsubscribe_progress(self, q: asyncio.Queue[dict[str, Any]]) -> None:
        self._listeners.discard(q)

    def _emit_progress(
        self, percent: int, zh: str, en: str, running: bool = True
    ) -> None:
        evt = {
            "type": "progress",
            "running": running,
            "percent": max(0, min(100, int(percent))),
            "zh": zh,
            "en": en,
            "ts": time.time(),
        }
        self.progress_state = evt
        for q in list(self._listeners):
            try:
                q.put_nowait(evt)
            except asyncio.QueueFull:
                pass

    def hydrate_from_store_if_needed(self) -> None:
        if self._hydrated:
            return
        acct = self.store.get_upstream_account(self.student_id)
        if acct and acct.get("cookies"):
            self.client.import_cookies(acct["cookies"])
            self.alive = bool(acct.get("upstream_alive"))
            self.last_req_at = float(acct.get("last_upstream_req_at") or 0.0)
            self.last_sync_at = float(acct.get("last_sync_at") or 0.0)
        self._hydrated = True

    def adopt_authenticated_client(
        self,
        new_client: NXUJwglClient,
        student_name: str = "",
        raw_password: str | None = None,
    ) -> None:
        """Replace/bind the single shared upstream client after an EAMS login succeeds."""
        self.client = new_client
        self.alive = True
        self.last_req_at = time.time()
        self._hydrated = True
        self.store.upsert_upstream_account(
            student_id=self.student_id,
            cookies=self.client.export_cookies(),
            alive=True,
            student_name=student_name,
            raw_password=raw_password,
        )

    async def _pace_locked(self) -> None:
        elapsed = time.time() - self.last_req_at
        if elapsed < MIN_REQ_GAP:
            await asyncio.sleep(MIN_REQ_GAP - elapsed)

    def _persist_touch(self, alive: bool, student_name: str = "") -> None:
        self.alive = alive
        if alive:
            self.last_req_at = time.time()
            self.store.update_upstream_touch(
                self.student_id,
                True,
                cookies=self.client.export_cookies(),
                student_name=student_name,
            )
        else:
            self.store.update_upstream_touch(self.student_id, False)

    async def ensure_alive(self) -> bool:
        self.hydrate_from_store_if_needed()
        async with self.lock:
            if not self.client.export_cookies():
                self._persist_touch(False)
                return False
            await self._pace_locked()
            alive, name = await asyncio.to_thread(
                self.client.keepalive, self.student_id
            )
            self._persist_touch(alive, student_name=name)
            return alive

    async def keepalive_if_idle(self) -> bool:
        self.hydrate_from_store_if_needed()
        if time.time() - self.last_req_at < IDLE_KEEPALIVE_SEC:
            return self.alive
        return await self.ensure_alive()

    async def sync(self, force: bool = False) -> dict[str, Any]:
        """Singleflight-coalesced full sync sharing the single upstream JSESSIONID."""
        self.hydrate_from_store_if_needed()

        # Coalesce concurrent sync calls from PC + Phone into 1 upstream crawl!
        if self._inflight_sync and not self._inflight_sync.done():
            return await asyncio.shield(self._inflight_sync)

        now = time.time()
        if not force and self.last_sync_at > 0 and (now - self.last_sync_at) < SYNC_COOLDOWN_SEC:
            snaps = self.store.get_all_snapshots(self.student_id)
            if "grades" in snaps and "profile" in snaps:
                self._emit_progress(65, "正在核验最新缓存快照…", "Checking recent snapshot…", running=True)
                await asyncio.sleep(0.08)
                self._emit_progress(100, "已是最新数据", "Already up to date", running=False)
                return {"coalesced_cached": True}

        async def _runner() -> dict[str, Any]:
            loop = asyncio.get_running_loop()
            self._emit_progress(4, "准备连接宁大教务系统…", "Preparing EAMS sync…", running=True)
            try:
                async with self.lock:
                    if not self.client.export_cookies():
                        self._persist_touch(False)
                        raise RuntimeError("UPSTREAM_EXPIRED")
                    await self._pace_locked()
                    try:
                        bundle = await asyncio.to_thread(
                            self.client.discover_and_sync_all,
                            self.student_id,
                            lambda pct, zh, en: loop.call_soon_threadsafe(
                                self._emit_progress, pct, zh, en, True
                            ),
                        )
                    except RuntimeError as e:
                        if "UPSTREAM_EXPIRED" in str(e):
                            self._persist_touch(False)
                        raise

                    self._emit_progress(
                        76, "正在保存课程与成绩快照…", "Saving academic snapshots…", running=True
                    )
                    # Persist all shared snapshots for this student_id
                    sid = self.student_id
                    self.store.save_snapshot(sid, "profile", bundle["profile"])
                    self.store.save_snapshot(sid, "semesters", bundle["semesters"])
                    self.store.save_snapshot(
                        sid, "current_semester_id", bundle["current_semester_id"]
                    )
                    sem_id = bundle["current_semester_id"] or "default"
                    self.store.save_snapshot(sid, f"timetable:{sem_id}", bundle["timetable"])
                    self.store.save_snapshot(sid, "timetable:latest", bundle["timetable"])
                    self.store.save_snapshot(sid, "exams", bundle["exams"])
                    self.store.save_snapshot(sid, "grades", bundle["grades"])
                    self.store.refresh_student_baoyan_entry(sid)

                    std_ids = (bundle["timetable"] or {}).get("std_ids") or ""
                    class_ids = (bundle["timetable"] or {}).get("class_ids") or ""
                    other_sems = [
                        s for s in bundle["semesters"] if s["id"] != sem_id
                    ]
                    missing_other = []
                    for s in other_sems:
                        cached_tt, _ = self.store.get_snapshot(sid, f"timetable:{s['id']}")
                        if not cached_tt or not cached_tt.get("week1_monday"):
                            missing_other.append(s)

                    if std_ids and missing_other:
                        total_other = len(missing_other)
                        for idx, s in enumerate(missing_other, 1):
                            other_id = s["id"]
                            pct = 78 + int(18 * idx / total_other)
                            self._emit_progress(
                                pct,
                                f"正在补全历史学期课表 ({idx}/{total_other})…",
                                f"Caching past timetable ({idx}/{total_other})…",
                                running=True,
                            )
                            try:
                                tt_other = await asyncio.to_thread(
                                    self.client.fetch_semester_timetable,
                                    other_id,
                                    std_ids,
                                    class_ids,
                                )
                                self.store.save_snapshot(sid, f"timetable:{other_id}", tt_other)
                            except Exception:
                                pass
                    else:
                        self._emit_progress(
                            92, "正在核验各学期课表快照…", "Verifying semester caches…", running=True
                        )

                    name = (bundle["profile"] or {}).get("name") or ""
                    self.last_sync_at = time.time()
                    self.store.mark_synced(sid, student_name=name)
                    self._persist_touch(True, student_name=name)
                    self._emit_progress(100, "数据同步完成", "Sync complete", running=False)
                    return bundle
            except Exception:
                self._emit_progress(0, "", "", running=False)
                raise

        task = asyncio.create_task(_runner())
        self._inflight_sync = task
        try:
            return await asyncio.shield(task)
        finally:
            if self._inflight_sync is task:
                self._inflight_sync = None

    async def fetch_semester_timetable(
        self, semester_id: str, std_ids: str
    ) -> dict[str, Any]:
        self.hydrate_from_store_if_needed()
        async with self.lock:
            if not self.client.export_cookies():
                self._persist_touch(False)
                raise RuntimeError("UPSTREAM_EXPIRED")
            await self._pace_locked()
            alive, _ = await asyncio.to_thread(self.client.keepalive, self.student_id)
            if not alive:
                self._persist_touch(False)
                raise RuntimeError("UPSTREAM_EXPIRED")
            data = await asyncio.to_thread(
                self.client.fetch_semester_timetable, semester_id, std_ids
            )
            self.store.save_snapshot(self.student_id, f"timetable:{semester_id}", data)
            self._persist_touch(True)
            return data

    async def fetch_grade_detail(self, grade_id: str) -> list[dict[str, str]]:
        self.hydrate_from_store_if_needed()
        async with self.lock:
            if not self.client.export_cookies():
                self._persist_touch(False)
                raise RuntimeError("UPSTREAM_EXPIRED")
            await self._pace_locked()
            det = await asyncio.to_thread(self.client.fetch_grade_detail, grade_id)
            if not det:
                alive, _ = await asyncio.to_thread(
                    self.client.keepalive, self.student_id
                )
                if not alive:
                    self._persist_touch(False)
                    raise RuntimeError("UPSTREAM_EXPIRED")
            else:
                self.store.save_snapshot(
                    self.student_id, f"grade_detail:{grade_id}", det
                )
                self._persist_touch(True)
            return det


class UpstreamSessionManager:
    """Global per-student singleton registry."""

    def __init__(self, store: PortalStore) -> None:
        self.store = store
        self._actors: dict[str, StudentUpstreamActor] = {}

    def get_actor(self, student_id: str) -> StudentUpstreamActor:
        sid = student_id.strip()
        actor = self._actors.get(sid)
        if actor is None:
            actor = StudentUpstreamActor(sid, self.store)
            self._actors[sid] = actor
        return actor

    def drop_actor(self, student_id: str) -> None:
        self._actors.pop(student_id.strip(), None)

    async def warm_boot(self) -> None:
        accounts = await asyncio.to_thread(self.store.list_active_upstream_accounts)
        for acct in accounts:
            actor = self.get_actor(acct["student_id"])
            await actor.ensure_alive()

    async def sweep_idle_keepalive(self) -> None:
        accounts = await asyncio.to_thread(self.store.list_active_upstream_accounts)
        for acct in accounts:
            actor = self.get_actor(acct["student_id"])
            try:
                await actor.keepalive_if_idle()
            except Exception:
                pass
