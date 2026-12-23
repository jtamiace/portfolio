/* Home page hero: a cursor drags "impactful solutions" onto its grid line and
   the guide lights up. The last line types in as a mix of code and letters from many scripts, then gets typed over
   with the real words. Then the blue word goes through the list once and
   stops where it began.
   With reduced motion on, a calmer version plays: the lines fade in, and the word
   fades through the list once and stops where it began.
   Add ?motion=calm or ?motion=full to the address to see either one. */
(() => {
  const $ = id => document.getElementById(id);
  const hero = $('hero'), mv = $('mv'), box = $('box'), gd = $('gd'), cur = $('cur'), wb = $('wb'), tx = $('tx');
  const cx = $('cx'), cd = $('cd'), c0 = $('c0'), cc = $('cc'), c1 = $('c1');

  /* Timeline, in ms */
  const IN = 650, NEAR = 1950, SNAP = 2520, DROP = 2950, OUT = 3250, GONE = 4200;
  /* The last line: type the mix, hold it, then type the words over it.
     Each string is one slot on the line and the characters it goes through. Letters that
     sit side by side are always from different scripts, so they can't spell a word.
     Scripts: Devanagari, Arabic, Greek, Hebrew, Khmer, Ethiopic, Cyrillic, Thai, Bengali,
     Tamil, Georgian, Korean, Gujarati, Burmese. */
  const LAST = 'for complex domains';
  const SLOTS = ['कعΩש', '{[<(', '0:#1', 'កሀЖม', 'কΨமქ', '}=>]', 'ㄱאકပ', ';*&%', 'Ξجमለ', 'ลЮមㅎ', '/$1+', 'ழઅမঅ', '()[]', '=>0:', 'Фهლל', 'ሰभฟㅁ', ';}/]'].map(s => [...s]);
  /* A code character takes .6 of a letter's width. EDGE is where each slot starts, from 0 to 1. */
  const isCode = SLOTS.map(s => s[0] < '~'), size = isCode.map(c => c ? .6 : 1), all = size.reduce((a, b) => a + b);
  const EDGE = size.map((_, i) => size.slice(0, i).reduce((a, b) => a + b, 0) / all);
  const TYPE = 3150, TYPED = 3617, FIX = 3784, END = 4450;
  /* The word: hold, highlight, type over it, repeat. KEY is per letter. */
  const WORDS = ['impactful', 'nuanced', 'scalable', 'robust'];
  /* FIRST is the shorter hold before the first change, once the cursor has left. */
  const FIRST = 60, HOLD = 1800, SWEEP = 200, STAY = 300, KEY = 42, CARET = 450;

  const phone = matchMedia('(max-width: 700px)'); /* same breakpoint as hero.css */
  const asked = new URLSearchParams(location.search).get('motion');
  const calm = asked === 'calm' || asked !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  const outQ = k => 1 - (1 - k) ** 3;
  const io = k => k < .5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2;

  let t = 0, last = 0, m, at = 0, c = HOLD - FIRST, onScreen = true;

  /* Where everything rests, measured from the real layout */
  function measure() {
    mv.style.transform = 'none';
    const h = hero.getBoundingClientRect(), b = mv.getBoundingClientRect(), f = $('fact').getBoundingClientRect();
    const one = phone.matches;
    const top = one ? hero.querySelector('h1').getBoundingClientRect().top : b.top;
    const bottom = one ? hero.querySelector('.facts').getBoundingClientRect().bottom : f.bottom;
    m = { w: h.width, h: h.height, x: b.left - h.left, y: b.top - h.top };
    m.gx = b.width * .9; m.gy = b.height * .95;                    /* where the cursor holds the block */
    m.sx = h.width - m.x + 40; m.sy = one ? 44 : Math.min(h.height * .3, 260); /* start: off the right edge */
    m.near = Math.max(26, 60 * h.width / 1440);
    /* Width of the last line after each letter */
    const was = cd.textContent;
    m.words = Array.from({ length: LAST.length + 1 }, (_, i) => { cd.textContent = LAST.slice(0, i); return cd.getBoundingClientRect().width; });
    cd.textContent = was;
    gd.style.left = $('cols').children[one ? 0 : 1].getBoundingClientRect().left - h.left + 'px';
    gd.style.top = top - h.top + 'px';
    gd.style.height = bottom - top + 6 + 'px';
  }

  /* Offset of the hand from its resting place at time v */
  function hand(v) {
    if (v < NEAR) { const k = cl(IN, NEAR, v); return [mix(m.sx, m.near, outQ(k)), mix(m.sy, m.near * .45, io(k))]; }
    if (v < SNAP) { const k = io(cl(NEAR + 60, SNAP, v)); return [mix(m.near, 6, k), mix(m.near * .45, 2, k)]; }
    if (v < OUT) { const k = cl(SNAP, SNAP + 200, v); return [mix(6, 2, k), mix(2, 0, k)]; }
    const k = cl(OUT, GONE - 100, v) ** 2;
    return [mix(2, m.w - m.x - m.gx + 60, k), mix(0, m.h * .28, k)];
  }

  function seek(v) {
    t = Math.min(END, v);
    const [hx, hy] = hand(t), sn = outQ(cl(SNAP, SNAP + 70, t));
    const bx = t < SNAP ? hx : mix(6, 0, sn), by = t < SNAP ? hy : mix(2, 0, sn);
    const landed = t >= SNAP + 70;
    mv.style.transform = landed ? 'none' : `translate(${bx}px, ${by}px)`;
    mv.style.willChange = landed ? 'auto' : 'transform';
    mv.style.visibility = t < IN ? 'hidden' : 'visible';
    box.style.opacity = t >= IN && t < DROP ? 1 : 0;
    cur.style.opacity = t < IN ? 0 : 1 - cl(GONE - 400, GONE - 100, t);
    cur.style.transform = `translate(${m.x + m.gx + hx - 3}px, ${m.y + m.gy + hy - 2}px)`;
    gd.style.opacity = cl(SNAP, SNAP + 60, t) * (1 - cl(DROP + 200, DROP + 700, t));
    lastLine(t);
  }

  /* Shows slots from..to. Each has a fixed width, so the line stays steady as they change. */
  function fill(el, shown, from, to) {
    while (el.children.length > to - from) el.lastChild.remove();
    while (el.children.length < to - from) el.append(document.createElement('i'));
    [...el.children].forEach((e, k) => {
      const i = from + k;
      if (e.textContent !== shown[i]) e.textContent = shown[i];
      e.className = isCode[i] ? 'sym' : '';
      e.style.width = size[i] / all * m.words[LAST.length] + 'px';
    });
  }

  /* The mix is exactly as wide as the finished words, and the words cover it from the left */
  function lastLine(v) {
    const n = LAST.length, count = SLOTS.length, beat = Math.floor(v / 47);
    const typed = Math.floor(cl(TYPE, TYPED, v) * count), fixed = Math.floor(cl(FIX, END - 100, v) * n);
    /* Each character changes about every 0.3s until it's covered, a few at a time */
    const shown = SLOTS.map((s, i) => s[Math.floor((beat + i * 5) / 6) % s.length]);
    const full = m.words[n], done = m.words[fixed];
    let next = EDGE.findIndex(e => e * full >= done - 1);
    if (next < 0 || fixed === n) next = count;
    cx.style.visibility = v < TYPE ? 'hidden' : 'visible';
    cd.textContent = LAST.slice(0, fixed);
    fill(c0, shown, 0, v < FIX ? typed : 0);
    fill(c1, shown, v < FIX ? count : next, count);
    c1.style.marginLeft = v < FIX || next === count ? 0 : EDGE[next] * full - done + 'px';
    cc.style.opacity = v >= TYPE && v < END ? 1 : 0;
  }

  function paint(text, sel, caret) {
    if (tx.textContent !== text) tx.textContent = text;
    wb.style.setProperty('--sel', sel);
    wb.style.setProperty('--caret', caret);
  }

  /* Returns true once the list is back at the first word and the caret is gone */
  let looped = false;
  function cycle(d) {
    c += d;
    if (looped) { paint(WORDS[0], 0, c < CARET ? 1 : 0); return c >= CARET; }
    const next = (at + 1) % WORDS.length, w = WORDS[next];
    const n = 1 + Math.floor((c - HOLD - SWEEP - STAY) / KEY);
    if (c < HOLD + SWEEP + STAY) paint(WORDS[at], cl(HOLD, HOLD + SWEEP, c), c < CARET ? 1 : 0);
    else if (n < w.length) paint(w.slice(0, n), 0, 1);
    else { at = next; c = 0; looped = at === 0; paint(w, 0, 1); }
  }

  function tick(now) {
    const d = Math.min(50, Math.max(0, now - last));
    last = now;
    if (t < END) seek(t + d);
    else if (onScreen && cycle(d)) return;
    requestAnimationFrame(tick);
  }

  /* Calmer version, in ms: a pause, a fade in, then hold and fade for each word.
     The first hold is half as long. */
  const WAIT = 400, FADE_IN = 900, REST = 2000, FADE = 350;
  function calmTick(now) {
    if (onScreen) c += Math.min(50, Math.max(0, now - last));
    last = now;
    mv.style.opacity = cl(WAIT, WAIT + FADE_IN, c);
    cx.style.opacity = cl(WAIT + 300, WAIT + 300 + FADE_IN, c);
    const v = c - WAIT - FADE_IN + REST / 2, turn = REST + FADE * 2, i = Math.floor(v / turn);
    if (i >= WORDS.length) { $('ln').style.opacity = 1; tx.textContent = WORDS[0]; return; }
    if (v >= 0) {
      const k = v % turn, out = cl(REST, REST + FADE, k), back = cl(REST + FADE, turn, k);
      const w = WORDS[(i + (k >= REST + FADE ? 1 : 0)) % WORDS.length];
      if (tx.textContent !== w) tx.textContent = w;
      $('ln').style.opacity = 1 - out + back;     /* fades with "solutions", so nothing visibly jumps */
    }
    requestAnimationFrame(calmTick);
  }

  /* On resize, re-measure and redraw the same moment in time */
  const refit = () => { if (m) { measure(); seek(t); } };

  function start() {
    measure();
    hero.classList.add('ready');
    if (calm) { seek(END); c = 0; mv.style.opacity = cx.style.opacity = 0; }
    else seek(0);
    requestAnimationFrame(now => { last = now; (calm ? calmTick : tick)(now); });
    const watch = new ResizeObserver(refit);
    [hero, mv, $('fact')].forEach(e => watch.observe(e));
    new IntersectionObserver(e => { onScreen = e[e.length - 1].isIntersecting; }).observe(hero);
    document.fonts.ready.then(refit);
  }
  Promise.race([document.fonts.load('500 60px "Schibsted Grotesk"'), new Promise(r => setTimeout(r, 2000))]).then(start, start);

  $('mail').onclick = async e => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText('hello@jessicaaceret.com');
      b.classList.add('done');
      $('copied').textContent = 'Email address copied';
      setTimeout(() => { b.classList.remove('done'); $('copied').textContent = ''; }, 1600);
    } catch { location.href = 'mailto:hello@jessicaaceret.com'; }
  };
})();
