#!/usr/bin/env python3
"""Staging for the portfolio. Run from anywhere in the repo.

  python3 tools/staging.py start     Copy the live site into staging/ and label it
  python3 tools/staging.py label     Label any pages added to staging since then
  python3 tools/staging.py publish   Copy staging/ over the live site, then delete staging/
  python3 tools/staging.py discard   Delete staging/ without publishing

This only changes files. Commit and push afterwards.
"""
import shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STAGING = ROOT / "staging"
BASE = STAGING / ".base"  # the commit staging was copied from
NOT_SITE = {".git", ".gitignore", ".nojekyll", ".DS_Store", "staging", "notes", "tools", "README.md", "CLAUDE.md"}

# Added to every staging page, one line each, and removed on publish
ROBOTS = '<meta name="robots" content="noindex" data-staging>\n'
LABEL = ('<div data-staging style="position:fixed;left:12px;bottom:12px;z-index:999;padding:4px 10px;'
         'background:#b4441f;color:#fff;font:500 14px/20px system-ui,sans-serif;pointer-events:none">Staging</div>\n')


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True, text=True).stdout.strip()


def site(folder):
    return [p for p in folder.iterdir() if p.name not in NOT_SITE and p.name != ".base"]


def copy(src, dest):
    if src.is_dir():
        shutil.copytree(src, dest, ignore=shutil.ignore_patterns(".DS_Store"))
    else:
        shutil.copy2(src, dest)


def start():
    if STAGING.exists():
        sys.exit("staging/ already exists. Keep editing it, or publish or discard it first.")
    if git("status", "--porcelain"):
        sys.exit("There are uncommitted changes. Commit them first.")
    STAGING.mkdir()
    for p in site(ROOT):
        copy(p, STAGING / p.name)
    BASE.write_text(git("rev-parse", "HEAD") + "\n")
    label()


def label():
    for page in STAGING.rglob("*.html"):
        html = page.read_text(encoding="utf-8")
        if "data-staging" not in html:
            html = html.replace("</head>", ROBOTS + "</head>", 1).replace("</body>", LABEL + "</body>", 1)
            page.write_text(html, encoding="utf-8")


def publish():
    if not (STAGING / "index.html").exists():
        sys.exit("Nothing in staging to publish.")
    skip = [f":(exclude){n}" for n in sorted(NOT_SITE - {".git"})]
    changed = git("diff", "--name-only", BASE.read_text().strip(), "--", ".", *skip)
    if changed:
        sys.exit("The live site changed after staging was made. Bring these into staging first, then update staging/.base:\n" + changed)
    for page in STAGING.rglob("*.html"):
        lines = page.read_text(encoding="utf-8").splitlines(keepends=True)
        page.write_text("".join(l for l in lines if "data-staging" not in l), encoding="utf-8")
    for p in site(ROOT):
        shutil.rmtree(p) if p.is_dir() else p.unlink()
    for p in site(STAGING):
        copy(p, ROOT / p.name)
    shutil.rmtree(STAGING)


def discard():
    if STAGING.exists():
        shutil.rmtree(STAGING)


commands = {"start": start, "label": label, "publish": publish, "discard": discard}
if len(sys.argv) != 2 or sys.argv[1] not in commands:
    sys.exit(__doc__)
commands[sys.argv[1]]()
print("Done:", sys.argv[1])
