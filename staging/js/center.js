/* Case studies: tells the stylesheet how tall each feature's description is,
   so it can hold in the middle of the window while its images scroll (see .feature .text). */
(() => {
  const watch = new ResizeObserver(all => all.forEach(({ target }) =>
    target.style.setProperty('--tall', target.offsetHeight + 'px')));
  document.querySelectorAll('.feature .text').forEach(e => watch.observe(e));
})();
