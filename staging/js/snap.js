/* Home page: the case studies snap into full view. Scroll a little and the page glides to
   the next one. Past the last one, or above the first, it scrolls as usual.
   Only for a mouse or trackpad on a wide enough window, and off with reduced motion on.
   Keyboard, touch, scrollbar and links aren't changed.
   Add ?motion=calm or ?motion=full to the address to see it off or on. */
(() => {
  const PEEK = .18;   /* how much of the window a case study fills before it snaps in */
  const TIME = 700;   /* length of the glide, in ms */
  const NUDGE = 8;    /* px of scrolling needed to leave a case study */
  const QUIET = 140;  /* a pause this long means the swipe is over, in ms */

  const root = document.documentElement, items = [...document.querySelectorAll('.project')];
  const asked = new URLSearchParams(location.search).get('motion');
  const fits = matchMedia('(min-width: 900px) and (min-height: 640px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let run = 0, gliding = false, holding = false, ended = 0, pushed = 0, recent = [], quiet;

  /* Where the page rests for each case study: centered in the window */
  const rest = el => { const r = el.getBoundingClientRect(); return Math.round(scrollY + r.top - (innerHeight - r.height) / 2); };
  window.firstStop = () => root.classList.contains('snaps') ? rest(items[0]) : null; /* scroll.js uses it for the Work link */

  /* The case study to glide to in this direction, if there is one */
  function next(down) {
    const y = scrollY, stops = items.map(rest), line = innerHeight * PEEK;
    if (down) {
      const i = stops.findIndex(s => s > y + 3);
      return i > 0 || i === 0 && items[0].getBoundingClientRect().top < innerHeight - line ? i : -1;
    }
    const i = stops.findLastIndex(s => s < y - 3), end = stops.length - 1;
    return i < end || items[end].getBoundingClientRect().bottom > line ? i : -1;
  }

  /* Browsers don't let a page cancel a swipe that is already scrolling it, so hold the page still instead */
  const block = e => { if (e.cancelable) e.preventDefault(); else root.style.overflow = 'hidden'; };
  function release() { clearTimeout(quiet); holding = false; root.style.overflow = ''; }
  function stop() { run++; gliding = false; release(); }

  function glide(el) {
    const id = ++run, from = scrollY, atRest = items.some(i => Math.abs(rest(i) - from) < 4);
    /* From a standstill it eases in and out. Mid-scroll it's already moving, so it only eases out. */
    const ease = atRest ? k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2 : k => 1 - (1 - k) ** 3;
    let start;
    gliding = true; pushed = 0;
    requestAnimationFrame(function step(now) {
      if (id !== run) return;
      start ??= now;
      const k = Math.min(1, (now - start) / TIME);
      scrollTo(0, from + (rest(el) - from) * ease(k));
      if (k < 1) return requestAnimationFrame(step);
      gliding = false; holding = true; ended = performance.now();
      quiet = setTimeout(release, QUIET);
    });
  }

  function wheel(e) {
    if (e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const now = performance.now(), size = Math.abs(e.deltaY) * [1, 16, innerHeight][e.deltaMode];
    recent = recent.filter(r => now - r.at < 150);
    const peak = Math.max(0, ...recent.map(r => r.size));
    recent.push({ at: now, size });
    if (gliding) return block(e);
    if (holding) {
      /* A trackpad keeps scrolling after the fingers lift, always slowing down.
         Only a new push, which speeds up again, counts as another scroll. */
      const push = now - ended > 250 && (size >= 40 && size >= peak || size >= 12 && size > peak * 1.6);
      clearTimeout(quiet);
      quiet = setTimeout(release, QUIET);
      if (!push) return block(e);
    }
    const i = next(e.deltaY > 0);
    if (i < 0) { pushed = 0; return release(); }
    block(e);
    if (peak === 0) pushed = 0;
    pushed += size;
    if (pushed >= NUDGE) glide(items[i]);
    else { clearTimeout(quiet); quiet = setTimeout(release, QUIET); }
  }

  function set() {
    const on = fits.matches && asked !== 'calm' && (asked === 'full' || !reduced.matches);
    if (on === root.classList.contains('snaps')) return;
    root.classList.toggle('snaps', on);
    stop();
    (on ? addEventListener : removeEventListener)('wheel', wheel, { passive: false });
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => (on ? addEventListener : removeEventListener)(t, stop, { passive: true }));
  }
  [fits, reduced].forEach(q => q.addEventListener('change', set));
  set();
})();
