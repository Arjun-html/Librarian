#!/usr/bin/env python3
"""One-off: apply the December 2026 audit fixes that live in library.db.

library.db is not in git, so these could not be made from the cloud session
that fixed the code. Run once from the repo root, then regenerate:

    python scripts/apply_audit_fixes_2026_12.py --art-basel-date 2026-03-27
    python librarian.py generate

--art-basel-date is the day you actually went (the DB has a 1 January 2026
placeholder). Leave it out to skip that fix. The script is safe to re-run.
"""
import argparse
import shutil
import sqlite3
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / 'library.db'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--art-basel-date', help='real Art Basel visit date, YYYY-MM-DD')
    args = ap.parse_args()

    if not DB.exists():
        raise SystemExit(f'library.db not found at {DB}')
    backup = DB.with_name(f'library.db.bak-{datetime.now():%Y%m%d-%H%M%S}')
    shutil.copy2(DB, backup)
    print(f'Backed up to {backup.name}')

    conn = sqlite3.connect(DB)
    cur = conn.cursor()

    # 1. Wong Tai Sin visit also covers Chi Lin Nunnery: say so in the title.
    #    (The generator strips the trailing date from the displayed title.)
    n = cur.execute(
        "UPDATE gallery_visits SET title = 'Wong Tai Sin Temple and Chi Lin Nunnery — 21 June 2026' "
        "WHERE title LIKE 'Wong Tai Sin Temple%' AND title NOT LIKE '%Chi Lin%'"
    ).rowcount
    print(f'Wong Tai Sin visit retitled: {n} row(s)')

    # 2. Art Basel placeholder date.
    if args.art_basel_date:
        datetime.strptime(args.art_basel_date, '%Y-%m-%d')
        n = cur.execute(
            "UPDATE gallery_visits SET visit_date = ? WHERE title LIKE 'Art Basel%' AND visit_date = '2026-01-01'",
            (args.art_basel_date,)
        ).rowcount
        print(f'Art Basel date set to {args.art_basel_date}: {n} row(s)')
    else:
        print('Art Basel date: skipped (pass --art-basel-date YYYY-MM-DD)')

    # 3. Book statuses: list anything whose notes say it is unfinished but is
    #    marked read, so you can check by eye. Nothing is changed automatically.
    rows = cur.execute(
        "SELECT id, title, status FROM books WHERE status = 'read' AND "
        "(lower(my_notes) LIKE '%halfway%' OR lower(my_notes) LIKE '%currently reading%')"
    ).fetchall()
    for r in rows:
        print(f'  check status: #{r[0]} {r[1]} is "{r[2]}" but its notes sound unfinished')

    conn.commit()
    conn.close()
    print('Done. Now run: python librarian.py generate')


if __name__ == '__main__':
    main()
