#!/usr/bin/env python3
"""Check the pages in a real browser and save screenshots to look at.

  python3 tools/check.py                  Every page at 1440, 820 and 390 wide
  python3 tools/check.py --hero           Also step through the home hero, and check it on short, large and no-script screens
  python3 tools/check.py --staging        Check staging/ instead of the live files (works with --hero)

Looks for sideways scrolling, missing images, script errors, and a layout that moves
during the hero animation. Screenshots go to /tmp/portfolio-check.
Needs playwright (pip install playwright, then playwright install chromium).
"""
import functools, http.server, shutil, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "staging" if "--staging" in sys.argv else ROOT
OUT = Path("/tmp/portfolio-check")
PAGES = {"home": "", "global-libraries": "work/global-libraries/", "kolibri-studio": "work/kolibri-studio/"}
SIZES = [(1440, 900), (820, 1180), (390, 844)]
LAST = "for complex domains"
problems = []

# Replaces the browser's clock so the animation can be stepped to an exact moment
CLOCK = """(() => { let t = 0; const q = []; window.requestAnimationFrame = f => q.push(f);
  window.step = ms => { for (let e = 0; e < ms; e += 16) { t += 16; q.splice(0).forEach(f => f(t)); } }; })()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def note(where, what):
    problems.append(f"{where}: {what}")


def open_page(browser, where, url, w, h, clock=False):
    page = browser.new_page(viewport={"width": w, "height": h})
    page.on("pageerror", lambda e: note(where, f"script error: {e}"))
    page.on("response", lambda r: r.status >= 400 and note(where, f"{r.status} {r.url}"))
    if clock:
        page.add_init_script(CLOCK)
    page.goto(url)
    page.evaluate("document.fonts.ready.then(() => 1)")
    page.wait_for_timeout(300)
    return page


def fits(page, where, w):
    wide = page.evaluate("document.documentElement.scrollWidth")
    if wide > w:
        note(where, f"scrolls sideways ({wide}px wide in a {w}px window)")


def check_pages(browser, base):
    for name, path in PAGES.items():
        for w, h in SIZES:
            where = f"{name} at {w}"
            page = open_page(browser, where, f"{base}{path}?motion=calm", w, h)
            fits(page, where, w)
            missing = page.evaluate("""async () => { const all = [...document.images]; all.forEach(i => i.loading = 'eager');
              await Promise.all(all.map(i => i.decode().catch(() => 0))); return all.filter(i => !i.naturalWidth).map(i => i.src); }""")
            for src in missing:
                note(where, f"missing image {src}")
            page.wait_for_timeout(1600)
            page.screenshot(path=OUT / f"{name}-{w}.png", full_page=True)
            page.close()


def check_hero(browser, base):
    for w, h in [(1440, 897), (390, 844)]:
        where, done, seen = f"hero at {w}", 0, set()
        page = open_page(browser, where, f"{base}?motion=full", w, h, clock=True)
        for ms in (1500, 2700, 3500, 4500, 5300):  # dragging, landed, code typing, words typing over it, done
            page.evaluate(f"step({ms - done})")
            done = ms
            page.screenshot(path=OUT / f"hero-{w}-{ms}.png")
            seen.add(page.evaluate("['h1', '.l4', '.facts'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.top, r.height].map(Math.round).join() }).join(' ')"))
            fits(page, where, w)
        if len(seen) > 1:
            note(where, "the layout moves during the animation")
        words = []
        for _ in range(1200):
            page.evaluate("step(32)")
            word = page.evaluate("document.getElementById('tx').textContent")
            if not words or words[-1] != word:
                words.append(word)
        whole = [x for i, x in enumerate(words) if i in (0, len(words) - 1) or not words[i + 1].startswith(x)]
        print(f"{where} words: {', '.join(whole)}")
        if words[-1] != words[0]:
            note(where, "the word doesn't stop where it began")
        if page.evaluate("document.getElementById('cx').innerText").strip() != LAST:
            note(where, "the last line ends on the wrong text")
        page.close()
    for w, h in [(1440, 700), (2200, 1300)]:
        where = f"hero at {w}x{h}"
        page = open_page(browser, where, f"{base}?motion=calm", w, h)
        page.wait_for_timeout(2200)
        fits(page, where, w)
        page.screenshot(path=OUT / f"hero-{w}x{h}.png")
        page.close()
    context = browser.new_context(java_script_enabled=False, viewport={"width": 1440, "height": 897})
    page = context.new_page()
    page.goto(base)
    if LAST not in page.inner_text("h1"):
        note("hero without scripts", "the headline is incomplete")
    context.close()


if not (SITE / "index.html").exists():
    sys.exit("Nothing is staged.")
shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir(parents=True)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(SITE)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as p:
    browser = p.chromium.launch()
    check_pages(browser, base)
    if "--hero" in sys.argv:
        check_hero(browser, base)
    browser.close()
print(f"Screenshots: {OUT}")
print("\n".join(problems) or "No problems found.")
sys.exit(bool(problems))
