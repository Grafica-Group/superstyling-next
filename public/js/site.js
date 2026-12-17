// site.js — Superstyling Developers, round 3 (Commission 1729). No dependency.
(function () {
  'use strict';
  var d = document, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  d.documentElement.classList.add('js');
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  // the halftone fields: the words keep the large dots off themselves
  if (window.SSField) {
    var hero = $('#field-hero'), contact = $('#field-contact');
    if (hero) window.SSField.mount(hero, 'hero', [{ el: $('.hero h1'), cap: 0.16 }, { el: $('#hero-foot'), cap: 0 }, { el: $('.hero .kicker'), cap: 0 }, { el: $('.hint'), cap: 0 }, { el: $('.brand'), cap: 0, top: 1 }, { el: $('.links'), cap: 0, top: 1 }, { el: $('.lang'), cap: 0, top: 1 }, { el: $('.bar-cta'), cap: 0, top: 1 }]);
    if (contact) window.SSField.mount(contact, 'contact', [{ el: $('#contact-head'), cap: 0 }, { el: $('#form'), cap: 0 }, { el: $('#form-soon'), cap: 0 }].filter(function (k) { return k.el && !k.el.hidden; }));
  }

  // the bar turns solid from half the hero
  var bar = $('#bar'), heroEl = $('.hero');
  function onBar() { if (bar && heroEl) bar.classList.toggle('solid', window.scrollY > heroEl.offsetHeight * 0.5); }

  // the headline's second line rolls through the six things the studio makes
  var roll = $('#roll'), words = [], wi = 0; // the words come from the page (data-words), in its own language (C1787)
  try { words = JSON.parse(roll.getAttribute('data-words')); } catch (e) {}
  if (roll && words.length > 1 && !reduce.matches) setInterval(function () {
    if (d.hidden) return;
    var old = $('.word.on', roll), nu = d.createElement('span');
    wi = (wi + 1) % words.length; nu.className = 'word'; nu.textContent = words[wi]; roll.appendChild(nu);
    void nu.offsetWidth; nu.classList.add('on');
    if (old) { old.classList.remove('on'); old.classList.add('off'); setTimeout(function () { old.remove(); }, 800); }
  }, 2300);

  // the lit capsule: the hovered row, or else the row nearest the middle of the screen
  var rows = $$('#menu .row'), hovered = null;
  function light() {
    var pick = hovered, mid = window.innerHeight * 0.5, best = 1e9;
    if (!pick) rows.forEach(function (r) { var q = r.getBoundingClientRect(), c = Math.abs((q.top + q.bottom) / 2 - mid); if (c < best) { best = c; pick = r; } });
    rows.forEach(function (r) { r.classList.toggle('lit', r === pick); });
  }
  rows.forEach(function (r) {
    r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovered = r; light(); } });
    r.addEventListener('pointerleave', function () { hovered = null; light(); });
  });

  var tick = 0;
  function onScroll() { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; onBar(); light(); }); }
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onBar(); light();

  // C1876: on a phone the section links open from a button in the bar (the bar has no room for them); a chosen link closes the panel
  var mbtn = $('#menu-btn'), mlinks = $('#site-links');
  function setMenu(open) { if (!mbtn) return; mbtn.setAttribute('aria-expanded', String(open)); mlinks.classList.toggle('open', open); if (bar) bar.classList.toggle('menu-open', open); }
  if (mbtn && mlinks) {
    mbtn.addEventListener('click', function () { setMenu(mbtn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', mlinks).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mbtn.getAttribute('aria-expanded') === 'true') { setMenu(false); mbtn.focus(); } });
  }

  // reveals, once
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('in'); });

  // the form: checked here, sent to the form's action (English: this site; Spanish: https://superstyling.dev, cross-origin); where it is delivered is decided on the server
  var form = $('#form'), note = $('#form-note'), say = function (k) { return form.getAttribute('data-' + k); }; // the messages come from the page (C1787)
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ok = true, data = {};
    $$('input, textarea', form).forEach(function (f) {
      data[f.name] = f.value.trim(); if (f.name === 'website') return;
      var bad = !data[f.name] || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data[f.name]));
      f.parentNode.classList.toggle('bad', bad); f.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) ok = false;
    });
    note.className = 'note';
    if (!ok) { note.classList.add('bad'); note.textContent = say('bad'); return; }
    if (data.website) { note.textContent = say('ok'); return; } // the trap: a robot is told what it wants to hear and nothing is sent
    var btn = $('button', form); btn.disabled = true; note.textContent = say('sending');
    fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); note.textContent = say('ok'); })
      .catch(function () { note.classList.add('bad'); note.textContent = say('fail'); })
      .then(function () { btn.disabled = false; });
  });
})();
