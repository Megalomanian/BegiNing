from __future__ import annotations

import base64
import re
import time
from collections.abc import Callable
from datetime import date, datetime, timedelta
from typing import Any
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

# Standard Ningxia University bell schedule (Helanshan / Huaiyuan / Wencui campuses)
PERIOD_TIMES = {
    1: ("08:00", "08:45"),
    2: ("08:55", "09:40"),
    3: ("10:00", "10:45"),
    4: ("10:55", "11:40"),
    5: ("14:00", "14:45"),
    6: ("14:55", "15:40"),
    7: ("16:00", "16:45"),
    8: ("16:55", "17:40"),
    9: ("19:00", "19:45"),
    10: ("19:55", "20:40"),
    11: ("20:50", "21:35"),
    12: ("21:45", "22:30"),
}


class NXUJwglClient:
    def __init__(self, base_url: str = "https://jwgl.nxu.edu.cn") -> None:
        self.base_url = base_url.rstrip("/")
        self.session = requests.Session()
        self.session.trust_env = False
        self.session.headers.update(
            {
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/131.0.0.0 Safari/537.36"
                ),
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
                "Connection": "keep-alive",
            }
        )

    def export_cookies(self) -> list[dict[str, Any]]:
        return [
            {
                "name": c.name,
                "value": c.value,
                "domain": c.domain,
                "path": c.path,
            }
            for c in self.session.cookies
        ]

    def import_cookies(self, cookies: list[dict[str, Any]]) -> None:
        self.session.cookies.clear()
        for c in cookies:
            self.session.cookies.set(
                c["name"],
                c["value"],
                domain=c.get("domain") or "",
                path=c.get("path") or "/",
            )

    def recognize_captcha(self, image_data: bytes) -> str | None:
        """预留验证码自动识别接口（按约定留空，始终由前端人工输入）"""
        return None

    def fetch_captcha_challenge(self) -> str:
        resp = self.session.get(f"{self.base_url}/index.action", timeout=10)
        resp.raise_for_status()
        ts = int(time.time() * 1000)
        cap = self.session.get(
            f"{self.base_url}/captcha/image.action?t={ts}",
            headers={"Referer": f"{self.base_url}/index.action"},
            timeout=10,
        )
        cap.raise_for_status()
        b64 = base64.b64encode(cap.content).decode("ascii")
        ctype = cap.headers.get("Content-Type", "image/png").split(";")[0].strip()
        if not ctype.startswith("image/"):
            ctype = "image/png"
        return f"data:{ctype};base64,{b64}"

    @staticmethod
    def _is_login_html(html: str) -> bool:
        return 'name="loginForm.name"' in html or 'id="loginForm"' in html

    @staticmethod
    def _extract_error_msg(html: str) -> str:
        m = re.search(r'var\s+errorMsg\s*=\s*["\']([^"\']*)["\']', html)
        if m and m.group(1).strip():
            return m.group(1).strip()
        soup = BeautifulSoup(html, "html.parser")
        for sel in (".actionError", ".errorMessage", "#error", ".layui-form-item[style*='red']"):
            el = soup.select_one(sel)
            if el and el.get_text(strip=True):
                return el.get_text(strip=True)
        return ""

    def submit_login(
        self, username: str, password: str, captcha_code: str
    ) -> tuple[bool, str, str, str]:
        payload = {
            "request_locale": "zh_CN",
            "loginForm.name": username.strip(),
            "loginForm.password": password,
            "loginForm.captcha": captcha_code.strip(),
        }
        resp = self.session.post(
            f"{self.base_url}/login.action",
            data=payload,
            headers={"Referer": f"{self.base_url}/index.action"},
            timeout=15,
        )
        if resp.status_code != 200:
            return False, "network", f"教务系统响应异常 (HTTP {resp.status_code})", ""

        err = self._extract_error_msg(resp.text)
        if err:
            kind = "captcha" if "验证码" in err else "credentials"
            return False, kind, err, ""

        check = self.session.get(f"{self.base_url}/index.action", timeout=12)
        if check.status_code == 200 and not self._is_login_html(check.text):
            portal = self._get("miniHome.action?method=studentPortal", delay=0.1)
            m_name = re.search(r"用户姓名[：:]\s*([^\s<]+)", portal.text)
            name = m_name.group(1).strip() if m_name else ""
            return True, "ok", "登录成功", name

        err2 = self._extract_error_msg(check.text)
        return False, "unknown", err2 or "登录未成功，请刷新验证码重试", ""

    def keepalive(self, student_id: str = "") -> tuple[bool, str]:
        try:
            resp = self.session.get(
                f"{self.base_url}/miniHome.action?method=studentPortal", timeout=10
            )
            if resp.status_code == 200 and not self._is_login_html(resp.text) and len(resp.text) > 150:
                m_name = re.search(r"用户姓名[：:]\s*([^\s<]+)", resp.text)
                return True, (m_name.group(1).strip() if m_name else "")
            return False, ""
        except Exception:
            return False, ""

    def _get(
        self,
        path: str,
        params: dict[str, Any] | None = None,
        referer: str = "/index.action",
        delay: float = 0.22,
    ) -> requests.Response:
        url = urljoin(f"{self.base_url}/", path.lstrip("/"))
        if delay > 0:
            time.sleep(delay)
        return self.session.get(
            url,
            params=params,
            headers={"Referer": urljoin(f"{self.base_url}/", referer.lstrip("/"))},
            timeout=15,
        )

    def _post(
        self,
        path: str,
        data: dict[str, Any] | None = None,
        referer: str = "/index.action",
        delay: float = 0.22,
    ) -> requests.Response:
        url = urljoin(f"{self.base_url}/", path.lstrip("/"))
        if delay > 0:
            time.sleep(delay)
        return self.session.post(
            url,
            data=data,
            headers={"Referer": urljoin(f"{self.base_url}/", referer.lstrip("/"))},
            timeout=15,
        )

    def discover_and_sync_all(
        self,
        student_id: str,
        progress_cb: Callable[[int, str, str], None] | None = None,
    ) -> dict[str, Any]:
        def _report(pct: int, zh: str, en: str) -> None:
            if progress_cb:
                try:
                    progress_cb(pct, zh, en)
                except Exception:
                    pass

        # Verify upstream session is alive
        _report(8, "正在校验教务源站会话…", "Verifying EAMS session…")
        r_portal = self._get("miniHome.action?method=studentPortal", delay=0.05)
        if r_portal.status_code != 200 or self._is_login_html(r_portal.text):
            raise RuntimeError("UPSTREAM_EXPIRED")

        _report(18, "正在读取学籍与专业信息…", "Reading student profile…")
        profile = self._fetch_profile(student_id, r_portal.text)

        _report(28, "正在获取学年校历与学期列表…", "Fetching semester list…")
        semesters, current_sem_id = self._fetch_semesters_from_grade_home()

        _report(38, "正在拉取本学期课程表与实验课…", "Syncing current timetable & labs…")
        timetable_data = self._fetch_timetable(current_sem_id)

        _report(50, "正在查询期末与补缓考考场安排…", "Checking final exam rooms…")
        exams_data = self._fetch_exams(current_sem_id, semesters, progress_cb=_report)

        _report(70, "正在解析历年成绩单与绩点走势…", "Syncing transcript & GPA trend…")
        grades_data = self._fetch_grades(current_sem_id, exams_data.get("cet_scores", []))

        return {
            "profile": profile,
            "semesters": semesters,
            "current_semester_id": current_sem_id,
            "timetable": timetable_data,
            "exams": exams_data,
            "grades": grades_data,
            "synced_at": time.time(),
        }

    def _fetch_profile(self, student_id: str, portal_html: str) -> dict[str, Any]:
        profile: dict[str, Any] = {
            "student_id": student_id,
            "name": "",
            "college": "",
            "major": "",
            "direction": "",
            "admin_class": "",
            "campus": "",
            "grade_year": "",
            "education_level": "",
        }
        m_name = re.search(r"用户姓名[：:]\s*([^\s<]+)", portal_html)
        if m_name:
            profile["name"] = m_name.group(1).strip()

        r = self._get("stdDetail.action?method=detail")
        if r.status_code == 200 and not self._is_login_html(r.text):
            soup = BeautifulSoup(r.text, "html.parser")
            for tr in soup.find_all("tr"):
                tds = tr.find_all("td")
                for i, td in enumerate(tds[:-1]):
                    if "title" not in (td.get("class") or []):
                        continue
                    label = re.sub(r"[\s：:]+", "", td.get_text(strip=True))
                    val = tds[i + 1].get_text(" ", strip=True)
                    if not val or len(val) > 80:
                        continue
                    if label == "姓名":
                        profile["name"] = val
                    elif label == "院系":
                        profile["college"] = val
                    elif label == "专业":
                        profile["major"] = val
                    elif label == "专业方向":
                        profile["direction"] = val
                    elif label == "班级":
                        profile["admin_class"] = val
                    elif label == "校区":
                        profile["campus"] = val
                    elif label == "所在年级":
                        profile["grade_year"] = val
                    elif label in ("学生类别", "培养类型") and not profile["education_level"]:
                        profile["education_level"] = val
        return profile

    def _fetch_semesters_from_grade_home(self) -> tuple[list[dict[str, Any]], str]:
        semesters: list[dict[str, Any]] = []
        current_id = ""
        r = self._get("personGrade.action")
        if r.status_code != 200 or self._is_login_html(r.text):
            return semesters, current_id

        m_cur = re.search(r'form\["semesterId"\]\.value\s*=\s*["\'](\d+)["\']', r.text)
        if m_cur:
            current_id = m_cur.group(1)

        soup = BeautifulSoup(r.text, "html.parser")
        for opt in soup.select("select[name='semesterId'] option"):
            sid = (opt.get("value") or "").strip()
            txt = re.sub(r"\s+", " ", opt.get_text(strip=True))
            if not sid.isdigit() or not txt:
                continue
            parts = txt.split(" ")
            sy = parts[0]
            term = parts[1] if len(parts) > 1 else ""
            term_zh = f"第{term}学期" if term in ("1", "2", "3") else term
            semesters.append(
                {
                    "id": sid,
                    "raw": txt,
                    "school_year": sy,
                    "term": term,
                    "label": f"{sy} {term_zh}".strip(),
                    "label_en": f"{sy} Term {term}".strip() if term else sy,
                }
            )

        semesters.sort(key=lambda x: int(x["id"]), reverse=True)
        if not current_id and semesters:
            current_id = semesters[0]["id"]
        return semesters, current_id

    def _fetch_timetable(self, current_sem_id: str) -> dict[str, Any]:
        r_home = self._get("courseTableForStd.action?method=stdHome")
        if r_home.status_code != 200 or self._is_login_html(r_home.text):
            return {"semester_id": current_sem_id, "std_ids": "", "courses": [], "labs": []}

        m_std = re.search(r"getCourseTable\(\s*['\"]std['\"]\s*,\s*['\"](\d+)['\"]", r_home.text)
        std_ids = m_std.group(1) if m_std else ""

        m_cls = re.search(r"getCourseTable\(\s*['\"]class['\"]\s*,\s*['\"](\d+)['\"]", r_home.text)
        class_ids = m_cls.group(1) if m_cls else ""

        m_sem = re.search(r'name=["\']semester\.id["\']\s+value=["\'](\d+)["\']', r_home.text)
        sem_id = current_sem_id or (m_sem.group(1) if m_sem else "")

        if not std_ids or not sem_id:
            return {"semester_id": sem_id, "std_ids": std_ids, "courses": [], "labs": []}

        return self.fetch_semester_timetable(sem_id, std_ids, class_ids=class_ids)

    def fetch_semester_timetable(
        self, semester_id: str, std_ids: str, class_ids: str = ""
    ) -> dict[str, Any]:
        url = (
            f"courseTableForStd.action?method=courseTable"
            f"&setting.forSemester=0&setting.kind=std"
            f"&semester.id={semester_id}&ids={std_ids}&ignoreHead=1"
        )
        r = self._get(url, referer="courseTableForStd.action?method=stdHome")
        if r.status_code != 200 or self._is_login_html(r.text):
            return {
                "semester_id": semester_id,
                "std_ids": std_ids,
                "class_ids": class_ids,
                "courses": [],
                "labs": [],
            }

        parsed = self._parse_nxu_timetable(r.text)

        # Also check lab courses for this semester
        labs: list[dict[str, Any]] = []
        try:
            r_lab = self._post(
                "experimentStudentArrangeResult.action?method=search",
                data={"task.semester.id": semester_id, "semester.id": semester_id},
                referer="experimentStudentArrangeResult.action",
            )
            if r_lab.status_code == 200 and not self._is_login_html(r_lab.text):
                labs = self._parse_lab_table(r_lab.text)
        except Exception:
            pass

        return {
            "semester_id": semester_id,
            "std_ids": std_ids,
            "class_ids": class_ids,
            "week1_monday": parsed["week1_monday"],
            "current_week": parsed["current_week"],
            "total_weeks": parsed["total_weeks"],
            "period_times": {str(k): v for k, v in PERIOD_TIMES.items()},
            "courses": parsed["courses"],
            "labs": labs,
        }

    @classmethod
    def _parse_nxu_timetable(cls, html: str) -> dict[str, Any]:
        m_uc = re.search(r"var\s+unitCount\s*=\s*(\d+)", html)
        unit_count = int(m_uc.group(1)) if m_uc else 12

        m_ct = re.search(r"new\s+CourseTable\(\s*(\d+)\s*,\s*(\d+)\s*\)", html)
        cal_year = int(m_ct.group(1)) if m_ct else datetime.now().year

        # Ningxia University custom week offset: table0.marshalTableForNingda(fromWeek, startWeek, endWeek)
        m_ningda = re.search(
            r"marshalTableForNingda\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)", html
        )
        from_week = int(m_ningda.group(1)) if m_ningda else 1
        start_week = int(m_ningda.group(2)) if m_ningda else 1
        end_week = int(m_ningda.group(3)) if m_ningda else 18

        week1_monday_str = ""
        current_week: int | None = None
        try:
            jan1 = date(cal_year, 1, 1)
            jan1_monday = jan1 - timedelta(days=jan1.weekday())
            sem_start = jan1_monday + timedelta(weeks=from_week - 1)
            week1_monday_str = sem_start.isoformat()
            delta_days = (date.today() - sem_start).days
            w = delta_days // 7 + 1
            if 1 <= w <= end_week:
                current_week = w
        except Exception:
            current_week = None

        # Split JS into activity blocks
        blocks = re.split(r"(?=activity\s*=\s*new\s+TaskActivity\s*\()", html)
        merged: dict[tuple[str, str, str, int, str], dict[str, Any]] = {}

        for blk in blocks:
            if not blk.strip().startswith("activity"):
                continue
            # activity = new TaskActivity("18123","陈强()","36543(1110033002)","发育生物学","8911","笃行楼208"+studentNames,"0000...1111...");
            m_act = re.search(
                r'new\s+TaskActivity\(\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"[^,]*,\s*"([01]+)"\s*\)',
                blk,
            )
            if not m_act:
                continue
            t_id, t_name_raw, c_id_raw, c_name, r_id, r_name, bitmap = m_act.groups()

            # Clean teacher name: "陈强()" -> "陈强", "武建江(外聘)(　)" -> "武建江(外聘)"
            teacher = re.sub(r"[\(（]\s*[\)）]", "", t_name_raw).strip()

            # Clean course code: "36543(1110033002)" -> "1110033002"
            m_seq = re.search(r"\(([^()]+)\)", c_id_raw)
            course_code = m_seq.group(1) if m_seq else c_id_raw

            active_weeks = cls._decode_ningda_weeks(bitmap, from_week, start_week, end_week)
            weeks_text = cls._format_weeks(active_weeks, end_week)

            slots = re.findall(r"index\s*=\s*(\d+)\s*\*\s*unitCount\s*\+\s*(\d+)", blk)
            by_day: dict[int, list[int]] = {}
            for d_s, p_s in slots:
                by_day.setdefault(int(d_s) + 1, []).append(int(p_s) + 1)

            for day, periods in by_day.items():
                periods = sorted(set(periods))
                p_start, p_end = min(periods), max(periods)
                # Merge fragments sharing same course + teacher + room + day + period span across weeks!
                key = (c_name.strip(), teacher, r_name.strip(), day, f"{p_start}-{p_end}")
                if key in merged:
                    comb_weeks = sorted(set(merged[key]["weeks"] + active_weeks))
                    merged[key]["weeks"] = comb_weeks
                    merged[key]["weeks_text"] = cls._format_weeks(comb_weeks, end_week)
                else:
                    t_start = PERIOD_TIMES.get(p_start, ("", ""))[0]
                    t_end = PERIOD_TIMES.get(p_end, ("", ""))[1]
                    merged[key] = {
                        "course_name": c_name.strip(),
                        "course_code": course_code,
                        "teacher": teacher,
                        "room": r_name.strip(),
                        "day": day,
                        "periods": periods,
                        "start_period": p_start,
                        "end_period": p_end,
                        "time_range": f"{t_start}-{t_end}" if t_start and t_end else "",
                        "weeks": active_weeks,
                        "weeks_text": weeks_text,
                        "unit_count": unit_count,
                    }

        courses = sorted(
            merged.values(),
            key=lambda x: (x["day"], x["start_period"], x["weeks"][0] if x["weeks"] else 0),
        )
        return {
            "week1_monday": week1_monday_str,
            "current_week": current_week,
            "total_weeks": end_week,
            "courses": courses,
        }

    @staticmethod
    def _decode_ningda_weeks(
        bitmap: str, from_week: int, start_week: int, end_week: int
    ) -> list[int]:
        ext = bitmap
        if from_week > 1 and "1" in bitmap[: from_week - 1]:
            ext = bitmap + bitmap[: from_week - 1]
        weeks: list[int] = []
        for w in range(start_week, end_week + 1):
            idx = from_week + w - 2
            if 0 <= idx < len(ext) and ext[idx] == "1":
                weeks.append(w)
        if not weeks and "1" in bitmap:
            weeks = [i for i, ch in enumerate(bitmap) if ch == "1" and i > 0]
        return weeks

    @staticmethod
    def _format_weeks(weeks: list[int], total_weeks: int = 17) -> str:
        if not weeks:
            return ""
        weeks = sorted(set(weeks))
        if len(weeks) >= 2 and all((b - a) == 2 for a, b in zip(weeks, weeks[1:])):
            tag = "单周" if weeks[0] % 2 == 1 else "双周"
            return f"{weeks[0]}-{weeks[-1]}{tag}"
        ranges = []
        start = prev = weeks[0]
        for w in weeks[1:]:
            if w == prev + 1:
                prev = w
            else:
                ranges.append(f"{start}-{prev}" if start != prev else f"{start}")
                start = prev = w
        ranges.append(f"{start}-{prev}" if start != prev else f"{start}")
        return ",".join(ranges) + "周"

    @staticmethod
    def _parse_lab_table(html: str) -> list[dict[str, Any]]:
        soup = BeautifulSoup(html, "html.parser")
        labs: list[dict[str, Any]] = []
        table = soup.find("table", id="listTable")
        if not table:
            return labs
        for tr in table.find_all("tr"):
            if "darkColumn" in (tr.get("class") or []):
                continue
            tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
            if len(tds) >= 10 and tds[1] and "最前页" not in tds[0]:
                labs.append(
                    {
                        "course_code": tds[1],
                        "course_name": tds[2],
                        "project_name": tds[3],
                        "weeks": tds[4],
                        "date": tds[5],
                        "day": tds[6],
                        "periods": tds[7],
                        "teacher": tds[8],
                        "room": tds[9],
                    }
                )
        return labs

    def _fetch_exams(
        self,
        current_sem_id: str,
        semesters: list[dict[str, Any]],
        progress_cb: Callable[[int, str, str], None] | None = None,
    ) -> dict[str, Any]:
        items: list[dict[str, Any]] = []
        sem_ids = [current_sem_id] if current_sem_id else []
        for s in semesters[:2]:
            if s["id"] not in sem_ids:
                sem_ids.append(s["id"])

        sem_labels = {s["id"]: s["label"] for s in semesters}
        exam_types = [("1", "期末考试"), ("2", "补缓考")]

        for sid in sem_ids:
            for et_id, et_name in exam_types:
                try:
                    r = self._get(
                        f"stdExamTable.action?method=examTable&semester.id={sid}&examType.id={et_id}",
                        referer="stdExamTable.action",
                    )
                    if r.status_code == 200 and not self._is_login_html(r.text):
                        for ex in self._parse_nxu_exam_table(
                            r.text, semester_label=sem_labels.get(sid, sid), exam_type=et_name
                        ):
                            items.append(ex)
                except Exception:
                    pass

        # Fetch CET-4/6 & Mandarin external exams from stdOtherExamSignUp.action
        if progress_cb:
            try:
                progress_cb(62, "正在读取四六级与校外考试成绩…", "Loading CET-4/6 & external tests…")
            except Exception:
                pass
        external_exams: list[dict[str, Any]] = []
        cet_scores: list[dict[str, Any]] = []
        try:
            r_ext = self._get("stdOtherExamSignUp.action")
            if r_ext.status_code == 200 and not self._is_login_html(r_ext.text):
                external_exams, cet_scores = self._parse_external_exams(r_ext.text)
        except Exception:
            pass

        items.sort(key=lambda x: (x.get("date") or "9999-99-99", x.get("time") or ""))
        return {
            "items": items,
            "external_registrations": external_exams,
            "cet_scores": cet_scores,
        }

    @staticmethod
    def _parse_nxu_exam_table(
        html: str, semester_label: str = "", exam_type: str = ""
    ) -> list[dict[str, Any]]:
        soup = BeautifulSoup(html, "html.parser")
        out: list[dict[str, Any]] = []
        for table in soup.find_all("table"):
            header_tr = table.find("tr", class_="darkColumn") or table.find("tr")
            if not header_tr:
                continue
            headers = [
                re.sub(r"\s+", "", c.get_text(strip=True))
                for c in header_tr.find_all(["th", "td"])
            ]
            if not any(k in "".join(headers) for k in ("考场", "考试", "座位", "时间", "地点")):
                continue

            for tr in table.find_all("tr"):
                if tr == header_tr or "darkColumn" in (tr.get("class") or []):
                    continue
                tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
                if len(tds) < 4 or any(w in "".join(tds) for w in ("没有", "暂无", "最前页")):
                    continue
                rmap = {headers[i]: tds[i] for i in range(min(len(headers), len(tds)))}
                code = rmap.get("课程序号") or rmap.get("课程代码") or tds[0]
                name = rmap.get("课程名称") or (tds[1] if len(tds) > 1 else "")
                date_val = rmap.get("考试日期") or rmap.get("日期") or ""
                time_val = rmap.get("考试时间") or rmap.get("时间") or ""
                room = (
                    rmap.get("考试地点")
                    or rmap.get("考场")
                    or rmap.get("教室")
                    or rmap.get("地点")
                    or ""
                )
                seat = rmap.get("座位号") or rmap.get("座位") or ""
                status = rmap.get("考试情况") or rmap.get("状态") or ""

                joined = " ".join(tds)
                if not date_val:
                    m_d = re.search(r"(\d{4}-\d{2}-\d{2})", joined)
                    if m_d:
                        date_val = m_d.group(1)
                if not time_val:
                    m_t = re.search(r"(\d{1,2}:\d{2}\s*[~-]\s*\d{1,2}:\d{2})", joined)
                    if m_t:
                        time_val = m_t.group(1)

                days_left: int | None = None
                if date_val:
                    try:
                        dt = datetime.strptime(date_val[:10], "%Y-%m-%d").date()
                        days_left = (dt - date.today()).days
                    except Exception:
                        pass

                out.append(
                    {
                        "course_code": code,
                        "course_name": name,
                        "exam_type": rmap.get("考试类别") or exam_type,
                        "batch": semester_label,
                        "date": date_val,
                        "time": time_val,
                        "room": room,
                        "seat": seat,
                        "status": status,
                        "days_left": days_left,
                        "upcoming": days_left is None or days_left >= 0,
                    }
                )
        return out

    @staticmethod
    def _parse_external_exams(html: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        soup = BeautifulSoup(html, "html.parser")
        regs: list[dict[str, Any]] = []
        scores: list[dict[str, Any]] = []

        for table in soup.find_all("table", class_="layui-table"):
            header_tr = table.find("tr", class_="darkColumn")
            if not header_tr:
                continue
            headers = [td.get_text(strip=True) for td in header_tr.find_all("td")]
            h_str = "|".join(headers)

            if "报名科目" in h_str:
                for tr in table.find_all("tr"):
                    if tr == header_tr:
                        continue
                    tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
                    if len(tds) >= 5:
                        regs.append(
                            {
                                "subject": tds[1],
                                "fee": tds[2],
                                "signup_time": tds[3],
                                "exam_time": tds[4] if tds[4] != "-" else "",
                                "room": tds[5] if len(tds) > 5 else "",
                            }
                        )
            elif "科目名称" in h_str and "成绩" in h_str:
                for tr in table.find_all("tr"):
                    if tr == header_tr:
                        continue
                    tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
                    if len(tds) >= 4:
                        scores.append(
                            {
                                "subject": tds[0],
                                "score": tds[1],
                                "level": tds[2],
                                "semester": re.sub(r"\s+", " ", tds[3]),
                            }
                        )
        return regs, scores

    def _fetch_grades(
        self, current_sem_id: str, cet_scores: list[dict[str, Any]]
    ) -> dict[str, Any]:
        r = self._post(
            "personGrade.action?method=historyCourseGrade",
            data={"semesterId": current_sem_id or ""},
            referer="personGrade.action",
        )
        if r.status_code != 200 or self._is_login_html(r.text):
            return {"summary": {}, "semester_trend": [], "cet_scores": cet_scores, "items": []}

        parsed = self._parse_nxu_grades_html(r.text)
        parsed["cet_scores"] = cet_scores

        # Also check current semester search in case new grades aren't in history table yet
        if current_sem_id:
            try:
                r_cur = self._post(
                    "personGrade.action?method=search",
                    data={"semesterId": current_sem_id},
                    referer="personGrade.action",
                )
                if r_cur.status_code == 200 and not self._is_login_html(r_cur.text):
                    cur_parsed = self._parse_nxu_grades_html(r_cur.text)
                    seen_ids = {
                        (i["course_seq"] or i["course_code"], i["semester"])
                        for i in parsed["items"]
                    }
                    for item in cur_parsed["items"]:
                        k = (item["course_seq"] or item["course_code"], item["semester"])
                        if k not in seen_ids:
                            parsed["items"].insert(0, item)
            except Exception:
                pass

        return parsed

    def fetch_grade_detail(self, grade_id: str) -> list[dict[str, str]]:
        if not grade_id.isdigit():
            return []
        r = self._get(
            f"personGrade.action?method=detail&gradeId={grade_id}",
            referer="personGrade.action?method=historyCourseGrade",
            delay=0.05,
        )
        if r.status_code != 200 or self._is_login_html(r.text):
            return []
        soup = BeautifulSoup(r.text, "html.parser")
        details: list[dict[str, str]] = []
        for table in soup.find_all("table", class_="layui-table"):
            header_tr = table.find("tr", class_="darkColumn")
            if not header_tr:
                continue
            for tr in table.find_all("tr"):
                if tr == header_tr:
                    continue
                tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
                if len(tds) >= 6:
                    details.append(
                        {
                            "kind": tds[0],
                            "mode": tds[2],
                            "score": tds[3],
                            "passed": tds[5],
                            "status": tds[6] if len(tds) > 6 else "",
                        }
                    )
        return details

    @classmethod
    def _parse_nxu_grades_html(cls, html: str) -> dict[str, Any]:
        soup = BeautifulSoup(html, "html.parser")
        sem_trend: list[dict[str, Any]] = []
        official_summary: dict[str, Any] = {}
        items: list[dict[str, Any]] = []

        for table in soup.find_all("table"):
            header_tr = table.find("tr", class_="darkColumn")
            if not header_tr:
                continue
            headers = [
                re.sub(r"\s+", "", td.get_text(strip=True))
                for td in header_tr.find_all(["td", "th"])
            ]
            h_str = "|".join(headers)

            # Table 1: Official NXU GPA summary table (学年度 | 学期 | 门数 | 总学分 | 平均绩点)
            if "平均绩点" in h_str and "课程名称" not in h_str:
                for tr in table.find_all("tr"):
                    if tr == header_tr:
                        continue
                    tds = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
                    if len(tds) == 5 and re.match(r"\d{4}-\d{4}", tds[0]):
                        try:
                            sem_trend.append(
                                {
                                    "semester": f"{tds[0]} {tds[1]}",
                                    "courses": int(float(tds[2])),
                                    "credits": float(tds[3]),
                                    "gpa": float(tds[4]),
                                    "avg_score": None,
                                }
                            )
                        except Exception:
                            pass
                    elif len(tds) == 4 and "汇总" in tds[0]:
                        try:
                            official_summary = {
                                "official_courses": int(float(tds[1])),
                                "official_credits": float(tds[2]),
                                "official_gpa": float(tds[3]),
                            }
                        except Exception:
                            pass
                continue

            # Table 2: Detailed grades (#gradeTable)
            if "课程名称" in h_str and ("成绩" in h_str or "学分" in h_str):
                for tr in table.find_all("tr"):
                    if tr == header_tr or "darkColumn" in (tr.get("class") or []):
                        continue
                    td_els = tr.find_all("td")
                    tds = [td.get_text(" ", strip=True) for td in td_els]
                    if len(tds) < 6:
                        continue
                    row = {headers[i]: tds[i] for i in range(min(len(headers), len(tds)))}

                    grade_id = ""
                    a_tag = tr.find("a", href=re.compile(r"gradeId=\d+"))
                    if a_tag:
                        m_gid = re.search(r"gradeId=(\d+)", a_tag.get("href", ""))
                        if m_gid:
                            grade_id = m_gid.group(1)

                    code = row.get("课程代码") or tds[0]
                    seq = row.get("课程序号") or tds[1]
                    name = row.get("课程名称") or tds[2]
                    category = row.get("课程类别") or tds[3]
                    credits_str = row.get("学分") or tds[4]
                    score_str = row.get("成绩") or row.get("总评成绩") or tds[5]
                    gpa_str = row.get("绩点") or (tds[6] if len(tds) > 6 else "")
                    sem = re.sub(r"\s+", " ", row.get("学年学期") or (tds[7] if len(tds) > 7 else ""))

                    try:
                        credits = float(credits_str)
                    except Exception:
                        credits = 0.0
                    try:
                        gpa = float(gpa_str)
                    except Exception:
                        gpa = None

                    num_score = cls._score_to_number(score_str)
                    passed = cls._is_passed(score_str, num_score, gpa)

                    items.append(
                        {
                            "grade_id": grade_id,
                            "semester": sem,
                            "course_code": code,
                            "course_seq": seq,
                            "course_name": name,
                            "category": category,
                            "credits": credits,
                            "score": score_str,
                            "numeric_score": num_score,
                            "gpa": gpa,
                            "passed": passed,
                        }
                    )

        # Compute weighted & arithmetic averages
        w_score_num = sum(
            i["numeric_score"] * i["credits"]
            for i in items
            if i["numeric_score"] is not None and i["credits"] > 0
        )
        w_score_den = sum(
            i["credits"] for i in items if i["numeric_score"] is not None and i["credits"] > 0
        )
        w_gpa_num = sum(
            i["gpa"] * i["credits"] for i in items if i["gpa"] is not None and i["credits"] > 0
        )
        w_gpa_den = sum(
            i["credits"] for i in items if i["gpa"] is not None and i["credits"] > 0
        )
        num_list = [i["numeric_score"] for i in items if i["numeric_score"] is not None]
        earned_credits = sum(i["credits"] for i in items if i["passed"])

        # Enrich sem_trend dynamically across ANY number of semesters (1..N), including new semesters only in items
        by_sem_calc: dict[str, dict[str, float]] = {}
        for i in items:
            s = i["semester"] or ""
            if not s:
                continue
            b = by_sem_calc.setdefault(
                s,
                {"count": 0.0, "credits": 0.0, "s_num": 0.0, "s_den": 0.0, "g_num": 0.0, "g_den": 0.0},
            )
            b["count"] += 1
            if i["passed"]:
                b["credits"] += i["credits"]
            if i["numeric_score"] is not None and i["credits"] > 0:
                b["s_num"] += i["numeric_score"] * i["credits"]
                b["s_den"] += i["credits"]
            if i["gpa"] is not None and i["credits"] > 0:
                b["g_num"] += i["gpa"] * i["credits"]
                b["g_den"] += i["credits"]

        trend_map = {st_item["semester"]: st_item for st_item in sem_trend}
        for s, b in by_sem_calc.items():
            avg_sc = round(b["s_num"] / b["s_den"], 2) if b["s_den"] > 0 else None
            calc_g = round(b["g_num"] / b["g_den"], 2) if b["g_den"] > 0 else None
            if s in trend_map:
                trend_map[s]["avg_score"] = avg_sc
            else:
                trend_map[s] = {
                    "semester": s,
                    "courses": int(b["count"]),
                    "credits": round(b["credits"], 2),
                    "gpa": calc_g,
                    "avg_score": avg_sc,
                }
        sem_trend = sorted(trend_map.values(), key=lambda x: x["semester"])

        # Sort items newest semester first
        items.sort(key=lambda x: (x["semester"], x["course_code"]), reverse=True)

        summary = {
            "total_courses": official_summary.get("official_courses") or len(items),
            "passed_courses": sum(1 for i in items if i["passed"]),
            "total_credits": official_summary.get("official_credits") or round(earned_credits, 2),
            "weighted_gpa": official_summary.get("official_gpa")
            or (round(w_gpa_num / w_gpa_den, 2) if w_gpa_den > 0 else None),
            "calculated_gpa": round(w_gpa_num / w_gpa_den, 3) if w_gpa_den > 0 else None,
            "weighted_avg": round(w_score_num / w_score_den, 2) if w_score_den > 0 else None,
            "arithmetic_avg": round(sum(num_list) / len(num_list), 2) if num_list else None,
        }
        return {
            "summary": summary,
            "semester_trend": sem_trend,
            "items": items,
        }

    @staticmethod
    def _score_to_number(s: str) -> float | None:
        s = (s or "").strip()
        try:
            return float(s)
        except Exception:
            mapping = {
                "优秀": 95.0,
                "优": 95.0,
                "良好": 85.0,
                "良": 85.0,
                "中等": 75.0,
                "中": 75.0,
                "及格": 65.0,
                "合格": 80.0,
                "通过": 80.0,
                "不及格": 50.0,
                "不合格": 50.0,
            }
            return mapping.get(s)

    @staticmethod
    def _is_passed(score_str: str, num: float | None, gpa: float | None) -> bool:
        if gpa is not None and gpa > 0:
            return True
        if num is not None:
            return num >= 60.0
        s = (score_str or "").strip()
        return s in ("优秀", "优", "良好", "良", "中等", "中", "及格", "合格", "通过", "免修", "P")
