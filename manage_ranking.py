#!/usr/bin/env python3
"""
CLI utility for managing Baoyan cohort baseline imports & viewing admin token.
Usage:
  python manage_ranking.py token
  python manage_ranking.py list
  python manage_ranking.py import data.csv --year 2024 --major 计算机科学与技术 [--direction ""] [--total 120]
"""
from __future__ import annotations

import argparse
from pathlib import Path

from ranking import normalize_cohort, parse_baseline_csv_text
from store import ADMIN_TOKEN_FILE, PortalStore


def main() -> None:
    parser = argparse.ArgumentParser(description="NXU Portal Baoyan Ranking Admin CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("token", help="Show admin token for web baseline import")
    sub.add_parser("list", help="List all cohorts and student counts")
    sub.add_parser("rebuild", help="Rebuild live rankings from snapshots")

    p_imp = sub.add_parser("import", help="Import CSV/TSV baseline file")
    p_imp.add_argument("file", help="Path to CSV or TSV file")
    p_imp.add_argument("--year", default="", help="Default grade year, e.g. 2024")
    p_imp.add_argument("--major", default="", help="Default major name")
    p_imp.add_argument("--direction", default="", help="Default major direction")
    p_imp.add_argument("--college", default="", help="Default college")
    p_imp.add_argument("--total", type=int, default=0, help="Official cohort headcount")
    p_imp.add_argument("--overwrite-live", action="store_true")

    args = parser.parse_args()
    store = PortalStore()

    if args.cmd == "token":
        print(ADMIN_TOKEN_FILE.read_text(encoding="utf-8").strip())
    elif args.cmd == "rebuild":
        n = store.rebuild_all_live_rankings()
        print(f"Rebuilt {n} live student entries.")
    elif args.cmd == "list":
        for c in store.list_cohorts_admin_summary():
            print(
                f"{c['cohort_key']:<38} | 已收录={c['recorded_total']:>3} "
                f"(实时={c['live_count']}, 基准={c['baseline_count']}) | 核定总人数={c['official_total'] or '-'}"
            )
    elif args.cmd == "import":
        raw = Path(args.file).read_text(encoding="utf-8-sig")
        entries = parse_baseline_csv_text(
            raw,
            default_year=args.year,
            default_major=args.major,
            default_direction=args.direction,
            default_college=args.college,
        )
        res = store.import_baseline_entries(entries, overwrite_live=args.overwrite_live)
        if args.total > 0 and args.year and args.major:
            ck, _, _, _ = normalize_cohort(args.year, args.major, args.direction)
            if ck:
                store.set_cohort_official_total(ck, args.total)
        print("Import result:", res)


if __name__ == "__main__":
    main()
