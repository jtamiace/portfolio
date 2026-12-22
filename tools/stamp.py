#!/usr/bin/env python3
"""Stamp every page's stylesheet, script and image links with a short code made from the file.

  python3 tools/stamp.py

When a file changes, its link changes, so browsers can't pair a new page with an old
saved stylesheet or image. Run it before every push, after all other edits.
"""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK = re.compile(r'((?:\.\./)*(?:css|js|images)/[\w./-]+\.(?:css|js|webp|svg|png))(?:\?v=\w+)?')

for page in ROOT.rglob("*.html"):
    def stamp(m):
        file = (page.parent / m[1]).resolve()
        if not file.exists():
            raise SystemExit(f"{page.relative_to(ROOT)} links to a missing file: {m[1]}")
        return f"{m[1]}?v={hashlib.sha256(file.read_bytes()).hexdigest()[:8]}"
    old = page.read_text(encoding="utf-8")
    new = LINK.sub(stamp, old)
    if new != old:
        page.write_text(new, encoding="utf-8")
        print("Stamped", page.relative_to(ROOT))
