// nav.js — what a recreation keeps from BentoBox's scripts: the phone menu opens and closes (Commission 1876). And the room the page keeps
// for the band follows the band's real height (C1876, checks/band.mjs: at 375 the band ran 75 px into a 72 px room); band.css holds the
// fallback for a page whose script does not run.
(function () {
  var band = document.querySelector('.ss-band'); if (!band) return;
  function fit() { document.documentElement.style.setProperty('--ss-band-h', Math.ceil(band.getBoundingClientRect().height) + 'px'); }
  fit(); window.addEventListener('resize', fit); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(band);
})();
document.querySelectorAll('.nav-toggle-btn').forEach(function (b) {
  var panel = document.getElementById(b.getAttribute('aria-controls'));
  b.addEventListener('click', function () {
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); b.classList.toggle('nav-toggle-btn--active', open);
    if (panel) { panel.classList.toggle('site-header-mobi-panel--show', open); panel.classList.toggle('site-header-mobi-panel--open', open); }
    document.body.classList.toggle('mobi-nav-open', open);
  });
});
