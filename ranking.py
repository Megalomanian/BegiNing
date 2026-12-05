from __future__ import annotations

import csv
import io
import re
from typing import Any

EXCLUDED_ELECTIVE_KEYWORDS = (
    "通识教育选修",
    "公共选修",
    "公选",
    "通选",
    "任意选修",
    "任选",
)


def normalize_cohort(
    grade_year: str, major: str, direction: str = ""
) -> tuple[str, str, str, str]:
    """
    Strictly partition by (grade_year, major, direction).
    Normalizes grade_year ('2024-9', '2024级', '2024') -> '2024'.
    """
    raw_yr = (grade_year or "").strip()
    m_yr = re.search(r"(20\d{2})", raw_yr)
    norm_year = m_yr.group(1) if m_yr else raw_yr

    norm_major = re.sub(r"\s+", "", (major or "").strip())
    norm_dir = re.sub(r"\s+", "", (direction or "").strip())
    if norm_dir in ("无", "-", "—", "None", "null", "NULL"):
        norm_dir = ""

    if not norm_year or not norm_major:
        return "", norm_year, norm_major, norm_dir

    cohort_key = f"{norm_year}|{norm_major}|{norm_dir}"
    return cohort_key, norm_year, norm_major, norm_dir


def format_cohort_label(year: str, major: str, direction: str, lang: str = "zh") -> str:
    if not year and not major:
        return "—"
    dir_part = f"（{direction}）" if direction else ""
    if lang == "en":
        dir_en = f" ({direction})" if direction else ""
        return f"Class of {year} · {major}{dir_en}".strip(" ·")
    yr_zh = f"{year}级" if year and not year.endswith("级") else year
    return f"{yr_zh} · {major}{dir_part}".strip(" ·")


def is_excluded_general_elective(category: str) -> bool:
    cat = (category or "").strip()
    return any(kw in cat for kw in EXCLUDED_ELECTIVE_KEYWORDS)


def compute_baoyan_metrics(
    profile: dict[str, Any],
    grades: dict[str, Any],
    exams: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Compute core-course credit-weighted average (excluding 通识教育选修课/公选课)
    and × 92% converted academic Baoyan score.
    Deduplicates retaken courses by course_code keeping the best attempt.
    """
    cohort_key, norm_year, norm_major, norm_dir = normalize_cohort(
        profile.get("grade_year", ""),
        profile.get("major", ""),
        profile.get("direction", ""),
    )

    items = (grades or {}).get("items") or []
    excluded_electives: list[dict[str, Any]] = []
    unreleased_count = 0
    best_by_code: dict[str, dict[str, Any]] = {}
    no_code_items: list[dict[str, Any]] = []

    for idx, it in enumerate(items):
        credits = float(it.get("credits") or 0.0)
        num_score = it.get("numeric_score")
        cat = (it.get("category") or "").strip()

        if num_score is None or credits <= 0:
            unreleased_count += 1
            continue

        if is_excluded_general_elective(cat):
            excluded_electives.append(
                {
                    "course_name": it.get("course_name") or "",
                    "category": cat,
                    "credits": credits,
                    "score": it.get("score") or str(num_score),
                    "semester": it.get("semester") or "",
                }
            )
            continue

        code = (it.get("course_code") or "").strip()
        if not code:
            no_code_items.append(it)
            continue

        prev = best_by_code.get(code)
        if prev is None:
            best_by_code[code] = it
        else:
            prev_key = (float(prev.get("numeric_score") or 0.0), float(prev.get("gpa") or 0.0))
            curr_key = (float(num_score), float(it.get("gpa") or 0.0))
            if curr_key >= prev_key:
                best_by_code[code] = it

    core_items = list(best_by_code.values()) + no_code_items
    core_items.sort(key=lambda x: (x.get("semester") or "", x.get("course_code") or ""), reverse=True)

    score_num = sum(float(c["numeric_score"]) * float(c["credits"]) for c in core_items)
    score_den = sum(float(c["credits"]) for c in core_items)

    gpa_num = sum(
        float(c["gpa"]) * float(c["credits"])
        for c in core_items
        if c.get("gpa") is not None
    )
    gpa_den = sum(
        float(c["credits"])
        for c in core_items
        if c.get("gpa") is not None
    )

    core_weighted_avg = round(score_num / score_den, 4) if score_den > 0 else None
    baoyan_score_92 = round(core_weighted_avg * 0.92, 4) if core_weighted_avg is not None else None
    core_gpa = round(gpa_num / gpa_den, 4) if gpa_den > 0 else None

    failed_compulsory = sum(
        1
        for c in core_items
        if ("必修" in (c.get("category") or "") or "基础" in (c.get("category") or ""))
        and not c.get("passed", True)
    )

    # Extract highest CET-4 / CET-6 score for personal eligibility hint
    cet_list = (grades or {}).get("cet_scores") or ((exams or {}).get("cet_scores") if exams else []) or []
    cet4_max: float | None = None
    cet6_max: float | None = None
    for c in cet_list:
        subj = (c.get("subject") or "").upper()
        try:
            sc = float(c.get("score") or 0)
        except Exception:
            continue
        if "四级" in subj or "CET4" in subj or "CET-4" in subj:
            cet4_max = max(cet4_max or 0.0, sc)
        elif "六级" in subj or "CET6" in subj or "CET-6" in subj:
            cet6_max = max(cet6_max or 0.0, sc)

    return {
        "cohort_key": cohort_key,
        "cohort_year": norm_year,
        "college": (profile.get("college") or "").strip(),
        "major": norm_major,
        "direction": norm_dir,
        "core_weighted_avg": core_weighted_avg,
        "baoyan_score_92": baoyan_score_92,
        "core_gpa": core_gpa,
        "core_credits": round(score_den, 2),
        "core_courses_count": len(core_items),
        "excluded_elective_count": len(excluded_electives),
        "unreleased_count": unreleased_count,
        "excluded_electives": excluded_electives,
        "eligibility": {
            "gpa_28_ok": (core_gpa >= 2.8) if core_gpa is not None else None,
            "no_failed_compulsory": failed_compulsory == 0,
            "failed_compulsory_count": failed_compulsory,
            "cet4_score": cet4_max,
            "cet4_425_ok": (cet4_max >= 425.0) if cet4_max is not None else None,
            "cet6_score": cet6_max,
        },
    }


def parse_baseline_csv_text(
    raw_text: str,
    default_year: str = "",
    default_major: str = "",
    default_direction: str = "",
    default_college: str = "",
) -> list[dict[str, Any]]:
    """
    Parse CSV or TSV (Excel copy-paste) baseline rows for admin import.
    Supported flexible headers (Chinese or English):
      学号 / student_id
      年级 / grade_year (optional if default_year provided)
      专业 / major (optional if default_major provided)
      专业方向 / 方向 / direction (optional)
      核心加权均分 / 加权平均分 / 平均成绩 / core_weighted_avg / score
      核心绩点 / 平均绩点 / gpa / core_gpa (optional)
      学分 / core_credits (optional)
    """
    txt = (raw_text or "").strip().lstrip("\ufeff")
    if not txt:
        return []

    first_line = txt.splitlines()[0]
    delimiter = "\t" if "\t" in first_line else ","
    reader = csv.reader(io.StringIO(txt), delimiter=delimiter)
    rows = [r for r in reader if any(cell.strip() for cell in r)]
    if not rows:
        return []

    header_aliases = {
        "student_id": ("学号", "student_id", "sid", "id"),
        "grade_year": ("年级", "所在年级", "入学年份", "grade_year", "year"),
        "college": ("学院", "院系", "college"),
        "major": ("专业", "专业名称", "major"),
        "direction": ("专业方向", "方向", "direction"),
        "core_weighted_avg": (
            "核心课程加权均分",
            "核心加权均分",
            "加权平均分",
            "加权均分",
            "专业课程平均成绩",
            "平均成绩",
            "平均分",
            "core_weighted_avg",
            "weighted_avg",
            "avg",
            "score",
        ),
        "core_gpa": ("核心绩点", "平均学分绩点", "平均绩点", "绩点", "core_gpa", "gpa"),
        "core_credits": ("核心学分", "总学分", "学分", "core_credits", "credits"),
    }

    col_map: dict[str, int] = {}
    first_norm = [re.sub(r"\s+", "", c.strip()).lower() for c in rows[0]]
    has_header = False
    for field, aliases in header_aliases.items():
        for idx, cell in enumerate(first_norm):
            if any(cell == a.lower() for a in aliases):
                col_map[field] = idx
                has_header = True
                break

    data_rows = rows[1:] if has_header else rows
    if not has_header:
        # Positional fallback: student_id, core_weighted_avg [, core_gpa, grade_year, major, direction]
        col_map = {"student_id": 0, "core_weighted_avg": 1, "core_gpa": 2, "grade_year": 3, "major": 4, "direction": 5}

    parsed: list[dict[str, Any]] = []
    for r in data_rows:
        def _cell(f: str) -> str:
            i = col_map.get(f, -1)
            return r[i].strip() if 0 <= i < len(r) else ""

        sid = _cell("student_id")
        avg_s = _cell("core_weighted_avg")
        if not sid or not avg_s:
            continue
        try:
            avg_val = float(avg_s)
        except ValueError:
            continue

        gpa_s = _cell("core_gpa")
        try:
            gpa_val = float(gpa_s) if gpa_s else 0.0
        except ValueError:
            gpa_val = 0.0

        cred_s = _cell("core_credits")
        try:
            cred_val = float(cred_s) if cred_s else 0.0
        except ValueError:
            cred_val = 0.0

        yr = _cell("grade_year") or default_year
        maj = _cell("major") or default_major
        direc = _cell("direction") if "direction" in col_map else default_direction
        col = _cell("college") or default_college

        ck, n_yr, n_maj, n_dir = normalize_cohort(yr, maj, direc)
        if not ck:
            continue

        parsed.append(
            {
                "student_id": sid,
                "cohort_key": ck,
                "cohort_year": n_yr,
                "college": col,
                "major": n_maj,
                "direction": n_dir,
                "core_weighted_avg": round(avg_val, 4),
                "baoyan_score_92": round(avg_val * 0.92, 4),
                "core_gpa": round(gpa_val, 4),
                "core_credits": round(cred_val, 2),
            }
        )
    return parsed
