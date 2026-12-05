from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import shutil
import sqlite3
import stat
import time
from pathlib import Path
from typing import Any

from cryptography.fernet import Fernet

from ranking import compute_baoyan_metrics, format_cohort_label, normalize_cohort

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("NXU_PORTAL_DATA_DIR") or (BASE_DIR / "data"))
KEY_FILE = DATA_DIR / "secret.key"
ADMIN_TOKEN_FILE = DATA_DIR / "admin.token"
DB_FILE = DATA_DIR / "portal.db"

SESSION_TTL_SECONDS = 10 * 365 * 86400
COOKIE_MAX_AGE = 400 * 86400


def _safe_chmod(path: Path, mode: int) -> None:
    try:
        os.chmod(path, mode)
    except OSError:
        pass


def _ensure_fernet() -> Fernet:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    _safe_chmod(DATA_DIR, 0o700)
    if not KEY_FILE.exists():
        key = Fernet.generate_key()
        KEY_FILE.write_bytes(key)
        _safe_chmod(KEY_FILE, stat.S_IRUSR | stat.S_IWUSR)
    return Fernet(KEY_FILE.read_bytes().strip())


def _ensure_admin_token() -> str:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not ADMIN_TOKEN_FILE.exists():
        tok = secrets.token_urlsafe(24)
        ADMIN_TOKEN_FILE.write_text(tok + "\n", encoding="utf-8")
        _safe_chmod(ADMIN_TOKEN_FILE, stat.S_IRUSR | stat.S_IWUSR)
    return ADMIN_TOKEN_FILE.read_text(encoding="utf-8").strip()


def hash_password_scrypt(password: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.scrypt(
        password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32
    )
    return f"scrypt$16384$8$1${salt.hex()}${dk.hex()}"


def verify_password_scrypt(password: str, stored: str) -> bool:
    if not stored or not stored.startswith("scrypt$"):
        return False
    try:
        _, n_s, r_s, p_s, salt_hex, dk_hex = stored.split("$")
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(dk_hex)
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=int(n_s),
            r=int(r_s),
            p=int(p_s),
            dklen=len(expected),
        )
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


class PortalStore:
    def __init__(self) -> None:
        self.fernet = _ensure_fernet()
        self.admin_token = _ensure_admin_token()
        self._init_and_migrate_db()

    def verify_admin_token(self, candidate: str | None) -> bool:
        if not candidate:
            return False
        expected = _ensure_admin_token()
        return hmac.compare_digest(candidate.strip(), expected)

    def _conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(DB_FILE), timeout=15)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        return conn

    def _init_and_migrate_db(self) -> None:
        with self._conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS upstream_accounts (
                    student_id TEXT PRIMARY KEY,
                    student_name TEXT NOT NULL DEFAULT '',
                    encrypted_cookies BLOB NOT NULL,
                    upstream_alive INTEGER NOT NULL DEFAULT 1,
                    password_hash TEXT NOT NULL DEFAULT '',
                    last_upstream_req_at REAL NOT NULL DEFAULT 0,
                    last_sync_at REAL NOT NULL DEFAULT 0,
                    updated_at REAL NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS device_sessions (
                    token_hash TEXT PRIMARY KEY,
                    student_id TEXT NOT NULL,
                    device_label TEXT NOT NULL DEFAULT '',
                    created_at REAL NOT NULL,
                    expires_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_device_student ON device_sessions(student_id);

                CREATE TABLE IF NOT EXISTS student_snapshots (
                    student_id TEXT NOT NULL,
                    section TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    updated_at REAL NOT NULL,
                    PRIMARY KEY (student_id, section)
                );

                CREATE TABLE IF NOT EXISTS baoyan_cohort_entries (
                    student_id TEXT PRIMARY KEY,
                    cohort_key TEXT NOT NULL,
                    cohort_year TEXT NOT NULL,
                    college TEXT NOT NULL DEFAULT '',
                    major TEXT NOT NULL,
                    direction TEXT NOT NULL DEFAULT '',
                    core_weighted_avg REAL NOT NULL,
                    baoyan_score_92 REAL NOT NULL,
                    core_gpa REAL NOT NULL DEFAULT 0,
                    core_credits REAL NOT NULL DEFAULT 0,
                    core_courses_count INTEGER NOT NULL DEFAULT 0,
                    source TEXT NOT NULL DEFAULT 'live',
                    updated_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_baoyan_cohort ON baoyan_cohort_entries(cohort_key);

                CREATE TABLE IF NOT EXISTS baoyan_cohort_meta (
                    cohort_key TEXT PRIMARY KEY,
                    official_total INTEGER NOT NULL DEFAULT 0,
                    note TEXT NOT NULL DEFAULT '',
                    updated_at REAL NOT NULL
                );
                """
            )

            # Check if legacy `portal_sessions` table exists and migrate seamlessly
            has_legacy = conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='portal_sessions'"
            ).fetchone()
            if has_legacy:
                ts = time.strftime("%Y%m%d%H%M%S")
                bak = DATA_DIR / f"portal.db.bak-pre-pool-{ts}"
                try:
                    shutil.copy2(DB_FILE, bak)
                    os.chmod(bak, stat.S_IRUSR | stat.S_IWUSR)
                except Exception:
                    pass

                now = time.time()
                rows = conn.execute(
                    "SELECT * FROM portal_sessions ORDER BY last_keepalive_at DESC"
                ).fetchall()
                seen_students: set[str] = set()
                for r in rows:
                    sid = r["student_id"]
                    # Migrate device token
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO device_sessions (
                            token_hash, student_id, device_label, created_at, expires_at
                        ) VALUES (?, ?, 'migrated', ?, ?)
                        """,
                        (
                            r["token_hash"],
                            sid,
                            r["created_at"],
                            max(float(r["expires_at"]), now + SESSION_TTL_SECONDS),
                        ),
                    )
                    # Migrate freshest upstream session per student_id
                    if sid not in seen_students:
                        seen_students.add(sid)
                        conn.execute(
                            """
                            INSERT OR IGNORE INTO upstream_accounts (
                                student_id, student_name, encrypted_cookies, upstream_alive,
                                password_hash, last_upstream_req_at, last_sync_at, updated_at
                            ) VALUES (?, ?, ?, ?, '', ?, ?, ?)
                            """,
                            (
                                sid,
                                r["student_name"] or "",
                                r["encrypted_cookies"],
                                int(r["upstream_alive"]),
                                float(r["last_keepalive_at"] or now),
                                float(r["last_sync_at"] or 0),
                                now,
                            ),
                        )
                conn.execute(
                    "ALTER TABLE portal_sessions RENAME TO portal_sessions_migrated_bak"
                )

        if DB_FILE.exists():
            _safe_chmod(DB_FILE, stat.S_IRUSR | stat.S_IWUSR)

        try:
            self.rebuild_all_live_rankings()
        except Exception:
            pass

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

    def encrypt_cookies(self, cookies: list[dict[str, Any]]) -> bytes:
        raw = json.dumps(cookies, ensure_ascii=False).encode("utf-8")
        return self.fernet.encrypt(raw)

    def decrypt_cookies(self, blob: bytes) -> list[dict[str, Any]]:
        if not blob:
            return []
        try:
            raw = self.fernet.decrypt(bytes(blob))
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return []

    # ---- Upstream Account Operations (1 row per student_id) ----

    def upsert_upstream_account(
        self,
        student_id: str,
        cookies: list[dict[str, Any]],
        alive: bool = True,
        student_name: str = "",
        raw_password: str | None = None,
    ) -> None:
        now = time.time()
        enc = self.encrypt_cookies(cookies)
        pwd_hash = hash_password_scrypt(raw_password) if raw_password else ""
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO upstream_accounts (
                    student_id, student_name, encrypted_cookies, upstream_alive,
                    password_hash, last_upstream_req_at, last_sync_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, 0, ?)
                ON CONFLICT(student_id) DO UPDATE SET
                    encrypted_cookies = excluded.encrypted_cookies,
                    upstream_alive = excluded.upstream_alive,
                    student_name = CASE WHEN excluded.student_name != '' THEN excluded.student_name ELSE upstream_accounts.student_name END,
                    password_hash = CASE WHEN excluded.password_hash != '' THEN excluded.password_hash ELSE upstream_accounts.password_hash END,
                    last_upstream_req_at = excluded.last_upstream_req_at,
                    updated_at = excluded.updated_at
                """,
                (student_id, student_name, enc, 1 if alive else 0, pwd_hash, now, now),
            )

    def get_upstream_account(self, student_id: str) -> dict[str, Any] | None:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT * FROM upstream_accounts WHERE student_id = ?", (student_id,)
            ).fetchone()
            if not row:
                return None
            d = dict(row)
            d["cookies"] = self.decrypt_cookies(d.pop("encrypted_cookies"))
            d["has_password_hash"] = bool(d.get("password_hash"))
            return d

    def verify_student_password(self, student_id: str, password: str) -> bool:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT password_hash FROM upstream_accounts WHERE student_id = ?",
                (student_id,),
            ).fetchone()
            if not row or not row["password_hash"]:
                return False
            return verify_password_scrypt(password, row["password_hash"])

    def update_upstream_touch(
        self,
        student_id: str,
        alive: bool,
        cookies: list[dict[str, Any]] | None = None,
        student_name: str = "",
    ) -> None:
        now = time.time()
        with self._conn() as conn:
            if alive and cookies is not None:
                enc = self.encrypt_cookies(cookies)
                conn.execute(
                    """
                    UPDATE upstream_accounts
                    SET upstream_alive = 1,
                        encrypted_cookies = ?,
                        last_upstream_req_at = ?,
                        updated_at = ?,
                        student_name = CASE WHEN ? != '' THEN ? ELSE student_name END
                    WHERE student_id = ?
                    """,
                    (enc, now, now, student_name, student_name, student_id),
                )
            else:
                conn.execute(
                    "UPDATE upstream_accounts SET upstream_alive = 0, updated_at = ? WHERE student_id = ?",
                    (now, student_id),
                )

    def mark_synced(self, student_id: str, student_name: str = "") -> None:
        now = time.time()
        with self._conn() as conn:
            conn.execute(
                """
                UPDATE upstream_accounts
                SET last_sync_at = ?, last_upstream_req_at = ?, updated_at = ?,
                    student_name = CASE WHEN ? != '' THEN ? ELSE student_name END
                WHERE student_id = ?
                """,
                (now, now, now, student_name, student_name, student_id),
            )

    def list_active_upstream_accounts(self) -> list[dict[str, Any]]:
        """Only return upstream_alive=1 accounts that still have >=1 valid device session"""
        now = time.time()
        with self._conn() as conn:
            rows = conn.execute(
                """
                SELECT u.*
                FROM upstream_accounts u
                WHERE u.upstream_alive = 1
                  AND EXISTS (
                      SELECT 1 FROM device_sessions d
                      WHERE d.student_id = u.student_id AND d.expires_at > ?
                  )
                """,
                (now,),
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["cookies"] = self.decrypt_cookies(d.pop("encrypted_cookies"))
            out.append(d)
        return out

    # ---- Device Session Operations (N devices -> 1 student_id) ----

    def create_or_refresh_device_session(
        self,
        student_id: str,
        device_label: str = "",
        existing_token: str | None = None,
    ) -> str:
        now = time.time()
        expires_at = now + SESSION_TTL_SECONDS
        label = (device_label or "")[:120]

        if existing_token:
            th = self.hash_token(existing_token)
            with self._conn() as conn:
                row = conn.execute(
                    "SELECT student_id FROM device_sessions WHERE token_hash = ?",
                    (th,),
                ).fetchone()
                if row and row["student_id"] == student_id:
                    conn.execute(
                        "UPDATE device_sessions SET expires_at = ?, device_label = ? WHERE token_hash = ?",
                        (expires_at, label, th),
                    )
                    return existing_token

        raw_token = secrets.token_urlsafe(36)
        th = self.hash_token(raw_token)
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO device_sessions (token_hash, student_id, device_label, created_at, expires_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (th, student_id, label, now, expires_at),
            )
        return raw_token

    def get_device_session_with_account(self, raw_token: str | None) -> dict[str, Any] | None:
        if not raw_token:
            return None
        th = self.hash_token(raw_token)
        now = time.time()
        with self._conn() as conn:
            row = conn.execute(
                """
                SELECT d.token_hash, d.student_id, d.created_at, d.expires_at,
                       u.student_name, u.upstream_alive, u.last_upstream_req_at, u.last_sync_at,
                       (SELECT COUNT(*) FROM device_sessions d2 WHERE d2.student_id = d.student_id AND d2.expires_at > ?) AS active_devices
                FROM device_sessions d
                LEFT JOIN upstream_accounts u ON u.student_id = d.student_id
                WHERE d.token_hash = ?
                """,
                (now, th),
            ).fetchone()
            if not row or row["expires_at"] < now:
                return None
            if row["expires_at"] - now < (SESSION_TTL_SECONDS - 86400):
                conn.execute(
                    "UPDATE device_sessions SET expires_at = ? WHERE token_hash = ?",
                    (now + SESSION_TTL_SECONDS, th),
                )
            d = dict(row)
            d["raw_token"] = raw_token
            d["upstream_alive"] = bool(d.get("upstream_alive"))
            d["last_keepalive_at"] = float(d.get("last_upstream_req_at") or 0)
            d["last_sync_at"] = float(d.get("last_sync_at") or 0)
            d["student_name"] = d.get("student_name") or ""
            return d

    def revoke_device_session(self, raw_token: str | None) -> tuple[str | None, int]:
        """Revoke ONLY this device's token; returns (student_id, remaining_active_devices)"""
        if not raw_token:
            return None, 0
        th = self.hash_token(raw_token)
        now = time.time()
        with self._conn() as conn:
            row = conn.execute(
                "SELECT student_id FROM device_sessions WHERE token_hash = ?", (th,)
            ).fetchone()
            if not row:
                return None, 0
            sid = row["student_id"]
            conn.execute("DELETE FROM device_sessions WHERE token_hash = ?", (th,))
            rem = conn.execute(
                "SELECT COUNT(*) AS cnt FROM device_sessions WHERE student_id = ? AND expires_at > ?",
                (sid, now),
            ).fetchone()["cnt"]
            return sid, int(rem)

    # ---- Snapshots ----

    def save_snapshot(self, student_id: str, section: str, payload: Any) -> None:
        now = time.time()
        raw = json.dumps(payload, ensure_ascii=False)
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO student_snapshots (student_id, section, payload_json, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(student_id, section) DO UPDATE SET
                    payload_json = excluded.payload_json,
                    updated_at = excluded.updated_at
                """,
                (student_id, section, raw, now),
            )

    def get_snapshot(self, student_id: str, section: str) -> tuple[Any | None, float]:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT payload_json, updated_at FROM student_snapshots WHERE student_id = ? AND section = ?",
                (student_id, section),
            ).fetchone()
            if not row:
                return None, 0.0
            return json.loads(row["payload_json"]), float(row["updated_at"])

    def get_all_snapshots(self, student_id: str) -> dict[str, dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT section, payload_json, updated_at FROM student_snapshots WHERE student_id = ?",
                (student_id,),
            ).fetchall()
        return {
            r["section"]: {
                "data": json.loads(r["payload_json"]),
                "updated_at": float(r["updated_at"]),
            }
            for r in rows
        }

    # ---- Baoyan Same-Grade Same-Major(+Direction) Privacy-Isolated Ranking ----

    def refresh_student_baoyan_entry(self, student_id: str) -> dict[str, Any] | None:
        snaps = self.get_all_snapshots(student_id)
        prof = (snaps.get("profile") or {}).get("data")
        grades = (snaps.get("grades") or {}).get("data")
        exams = (snaps.get("exams") or {}).get("data")
        if not prof or not grades:
            return None

        m = compute_baoyan_metrics(prof, grades, exams)
        if not m["cohort_key"] or m["core_weighted_avg"] is None:
            return m

        now = time.time()
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO baoyan_cohort_entries (
                    student_id, cohort_key, cohort_year, college, major, direction,
                    core_weighted_avg, baoyan_score_92, core_gpa, core_credits,
                    core_courses_count, source, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'live', ?)
                ON CONFLICT(student_id) DO UPDATE SET
                    cohort_key = excluded.cohort_key,
                    cohort_year = excluded.cohort_year,
                    college = excluded.college,
                    major = excluded.major,
                    direction = excluded.direction,
                    core_weighted_avg = excluded.core_weighted_avg,
                    baoyan_score_92 = excluded.baoyan_score_92,
                    core_gpa = excluded.core_gpa,
                    core_credits = excluded.core_credits,
                    core_courses_count = excluded.core_courses_count,
                    source = 'live',
                    updated_at = excluded.updated_at
                """,
                (
                    student_id,
                    m["cohort_key"],
                    m["cohort_year"],
                    m["college"],
                    m["major"],
                    m["direction"],
                    float(m["core_weighted_avg"]),
                    float(m["baoyan_score_92"]),
                    float(m["core_gpa"] or 0.0),
                    float(m["core_credits"] or 0.0),
                    int(m["core_courses_count"] or 0),
                    now,
                ),
            )
        return m

    def rebuild_all_live_rankings(self) -> int:
        with self._conn() as conn:
            sids = [
                r["student_id"]
                for r in conn.execute(
                    "SELECT DISTINCT student_id FROM student_snapshots WHERE section = 'grades'"
                ).fetchall()
            ]
        cnt = 0
        for sid in sids:
            m = self.refresh_student_baoyan_entry(sid)
            if m and m.get("cohort_key") and m.get("core_weighted_avg") is not None:
                cnt += 1
        return cnt

    def get_privacy_safe_ranking_for_student(self, student_id: str) -> dict[str, Any]:
        """
        STRICT PRIVACY ISOLATION:
        Computes the student's rank strictly within their exact (grade_year, major, direction)
        cohort and returns ONLY the student's own position & cohort counts.
        Zero peer names, IDs, or scores ever leave this method.
        """
        m = self.refresh_student_baoyan_entry(student_id)
        if not m or not m.get("cohort_key") or m.get("core_weighted_avg") is None:
            return {
                "available": False,
                "reason": "NO_GRADES_OR_COHORT",
            }

        ck = m["cohort_key"]
        with self._conn() as conn:
            rows = conn.execute(
                """
                SELECT student_id, core_weighted_avg, core_gpa, source
                FROM baoyan_cohort_entries
                WHERE cohort_key = ?
                """,
                (ck,),
            ).fetchall()
            meta_row = conn.execute(
                "SELECT official_total, note FROM baoyan_cohort_meta WHERE cohort_key = ?",
                (ck,),
            ).fetchone()

        sorted_rows = sorted(
            rows,
            key=lambda r: (
                round(float(r["core_weighted_avg"]), 4),
                round(float(r["core_gpa"]), 4),
            ),
            reverse=True,
        )

        recorded_total = len(sorted_rows)
        live_count = sum(1 for r in sorted_rows if r["source"] == "live")
        baseline_count = recorded_total - live_count

        prev_tuple: tuple[float, float] | None = None
        cur_rank = 1
        my_position = 1
        for idx, r in enumerate(sorted_rows, 1):
            st = (
                round(float(r["core_weighted_avg"]), 4),
                round(float(r["core_gpa"]), 4),
            )
            if st != prev_tuple:
                cur_rank = idx
                prev_tuple = st
            if r["student_id"] == student_id:
                my_position = cur_rank
                break

        official_total = int(meta_row["official_total"]) if meta_row and meta_row["official_total"] > 0 else None
        pct_den = recorded_total if recorded_total > 0 else 1
        percentile_top = round((my_position / pct_den) * 100.0, 1)
        official_pct = (
            round((my_position / official_total) * 100.0, 1)
            if official_total and official_total >= recorded_total
            else None
        )

        return {
            "available": True,
            "cohort": {
                "year": m["cohort_year"],
                "college": m["college"],
                "major": m["major"],
                "direction": m["direction"],
                "label_zh": format_cohort_label(
                    m["cohort_year"], m["major"], m["direction"], "zh"
                ),
                "label_en": format_cohort_label(
                    m["cohort_year"], m["major"], m["direction"], "en"
                ),
            },
            "my_metrics": {
                "core_weighted_avg": round(float(m["core_weighted_avg"]), 3),
                "baoyan_score_92": round(float(m["baoyan_score_92"]), 3),
                "core_gpa": round(float(m["core_gpa"]), 3) if m["core_gpa"] is not None else None,
                "core_credits": m["core_credits"],
                "core_courses_count": m["core_courses_count"],
                "excluded_elective_count": m["excluded_elective_count"],
                "unreleased_count": m["unreleased_count"],
                "excluded_electives": m["excluded_electives"],
                "eligibility": m["eligibility"],
            },
            "rank": {
                "position": my_position,
                "recorded_total": recorded_total,
                "live_portal_count": live_count,
                "baseline_imported_count": baseline_count,
                "official_total": official_total,
                "percentile_top": percentile_top,
                "official_percentile_top": official_pct,
                "in_top_30_pct": (official_pct if official_pct is not None else percentile_top) <= 30.0,
            },
        }

    # ---- Admin Baseline Management ----

    def import_baseline_entries(
        self, entries: list[dict[str, Any]], overwrite_live: bool = False
    ) -> dict[str, Any]:
        now = time.time()
        imported = 0
        skipped_live = 0
        cohorts: set[str] = set()
        with self._conn() as conn:
            for e in entries:
                sid = e["student_id"]
                cohorts.add(e["cohort_key"])
                existing = conn.execute(
                    "SELECT source FROM baoyan_cohort_entries WHERE student_id = ?",
                    (sid,),
                ).fetchone()
                if existing and existing["source"] == "live" and not overwrite_live:
                    skipped_live += 1
                    continue
                conn.execute(
                    """
                    INSERT INTO baoyan_cohort_entries (
                        student_id, cohort_key, cohort_year, college, major, direction,
                        core_weighted_avg, baoyan_score_92, core_gpa, core_credits,
                        core_courses_count, source, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'baseline', ?)
                    ON CONFLICT(student_id) DO UPDATE SET
                        cohort_key = excluded.cohort_key,
                        cohort_year = excluded.cohort_year,
                        college = CASE WHEN excluded.college != '' THEN excluded.college ELSE baoyan_cohort_entries.college END,
                        major = excluded.major,
                        direction = excluded.direction,
                        core_weighted_avg = excluded.core_weighted_avg,
                        baoyan_score_92 = excluded.baoyan_score_92,
                        core_gpa = CASE WHEN excluded.core_gpa > 0 THEN excluded.core_gpa ELSE baoyan_cohort_entries.core_gpa END,
                        core_credits = CASE WHEN excluded.core_credits > 0 THEN excluded.core_credits ELSE baoyan_cohort_entries.core_credits END,
                        source = 'baseline',
                        updated_at = excluded.updated_at
                    """,
                    (
                        sid,
                        e["cohort_key"],
                        e["cohort_year"],
                        e.get("college") or "",
                        e["major"],
                        e.get("direction") or "",
                        float(e["core_weighted_avg"]),
                        float(e["baoyan_score_92"]),
                        float(e.get("core_gpa") or 0.0),
                        float(e.get("core_credits") or 0.0),
                        now,
                    ),
                )
                imported += 1
        return {
            "imported": imported,
            "skipped_live": skipped_live,
            "cohorts": sorted(cohorts),
        }

    def set_cohort_official_total(
        self, cohort_key: str, official_total: int, note: str = ""
    ) -> None:
        now = time.time()
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO baoyan_cohort_meta (cohort_key, official_total, note, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(cohort_key) DO UPDATE SET
                    official_total = excluded.official_total,
                    note = excluded.note,
                    updated_at = excluded.updated_at
                """,
                (cohort_key, max(0, int(official_total)), note, now),
            )

    def clear_cohort_baseline(self, cohort_key: str) -> int:
        with self._conn() as conn:
            cur = conn.execute(
                "DELETE FROM baoyan_cohort_entries WHERE cohort_key = ? AND source = 'baseline'",
                (cohort_key,),
            )
            return cur.rowcount

    def list_cohorts_admin_summary(self) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                """
                SELECT e.cohort_key, e.cohort_year, e.college, e.major, e.direction,
                       COUNT(*) AS recorded_total,
                       SUM(CASE WHEN e.source = 'live' THEN 1 ELSE 0 END) AS live_count,
                       SUM(CASE WHEN e.source = 'baseline' THEN 1 ELSE 0 END) AS baseline_count,
                       COALESCE(m.official_total, 0) AS official_total
                FROM baoyan_cohort_entries e
                LEFT JOIN baoyan_cohort_meta m ON m.cohort_key = e.cohort_key
                GROUP BY e.cohort_key
                ORDER BY e.cohort_year DESC, e.college, e.major, e.direction
                """
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["label_zh"] = format_cohort_label(
                d["cohort_year"], d["major"], d["direction"], "zh"
            )
            out.append(d)
        return out

