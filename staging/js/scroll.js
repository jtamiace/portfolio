/* Links within a page ease to their target. Any scroll, touch or key press takes over.
   With reduced motion on, the page fades out and back in at the target instead.
   Add ?motion=calm or ?motion=full to the address to see either one. */
(() => {
  const asked = new URLSearchParams(location.search).get('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  const STOP = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  let run = 0;

  /* Work goes to the first case study's resting place when they snap (see snap.js) */
  const top = el => el.id === 'work' && window.firstStop?.() || scrollY + el.getBoundingClientRect().top;
  const goal = el => Math.max(0, Math.min(top(el),
    document.documentElement.scrollHeight - innerHeight));

  /* Keyboard and screen reader users carry on from the target too */
  function arrive(el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  function glide(el) {
    const id = ++run, from = scrollY, far = Math.abs(goal(el) - from);
    const time = Math.min(1400, 700 + far * .25);
    let start;
    const stop = () => { run++; clear(); };
    const clear = () => STOP.forEach(e => removeEventListener(e, stop));
    STOP.forEach(e => addEventListener(e, stop, { passive: true }));
    requestAnimationFrame(function step(now) {
      if (id !== run) return clear();
      start ??= now;
      const k = Math.min(1, (now - start) / time);
      scrollTo(0, from + (goal(el) - from) * ease(k)); /* measured each frame, in case images load on the way */
      if (k < 1) requestAnimationFrame(step); else { clear(); arrive(el); }
    });
  }

  async function fade(el) {
    const id = ++run, page = document.body;
    const out = page.animate({ opacity: [1, 0] }, { duration: 200, easing: 'ease-in', fill: 'forwards' });
    await out.finished;
    if (id === run) { scrollTo(0, goal(el)); arrive(el); }
    page.animate({ opacity: [0, 1] }, { duration: 400, easing: 'ease-out' });
    out.cancel();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.getElementById(a.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    (asked === 'calm' || asked !== 'full' && reduced.matches ? fade : glide)(el);
  });
})();
