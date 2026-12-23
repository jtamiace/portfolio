#!/usr/bin/env python3
"""Show what changed in the final Figma frames since the last sync.

  python3 tools/figma_diff.py <file>          Compare a new result of figma_snapshot.js with notes/figma-snapshot.txt
  python3 tools/figma_diff.py <file> --save   Same, then keep the new one as the snapshot
"""
import difflib, json, sys
from pathlib import Path

SNAPSHOT = Path(__file__).resolve().parent.parent / "notes" / "figma-snapshot.txt"

if len(sys.argv) < 2:
    sys.exit(__doc__)
text = Path(sys.argv[1]).read_text(encoding="utf-8").strip()
if text.startswith('"'):
    text = json.loads(text)
if not text.startswith("# Design tokens") or text.count("\n# ") != 3:
    sys.exit("That file isn't a complete result of figma_snapshot.js.")
new = [line.rstrip() for line in text.splitlines()]
old = [line.rstrip() for line in SNAPSHOT.read_text(encoding="utf-8").splitlines()]
diff = [d for d in difflib.unified_diff(old, new, lineterm="", n=0) if not d.startswith(("---", "+++", "@@"))]
print("\n".join(diff) or "No changes since the last sync.")
if "--save" in sys.argv:
    SNAPSHOT.write_text("\n".join(new) + "\n", encoding="utf-8")
    print("Snapshot saved.")
