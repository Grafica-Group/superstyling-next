// field.js — the halftone field (Commission 1729, round 3). No dependency.
// A fixed grid of dots, the same pitch as the page's seams. The dots never travel and nothing emits them:
// each one only changes size and colour. Three things set a dot's size: the 45-degree capsules that drift
// across the grid (the stroke the S is drawn with, read as a halftone), the pointer (a lens that leaves a
// cyan wake) and a press (a coral ring through the grid). Under reduced motion one still frame is drawn.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var GROUND = [53, 1, 44], VIOLET = [78, 0, 244], PURPLE = [166, 0, 254];
  var DX = Math.SQRT1_2, DY = -Math.SQRT1_2; // the capsule axis: up and to the right, as in the mark
  var PRESETS = {
    hero: [
      { x: 0.80, y: 0.27, len: 0.46, rad: 0.185, amp: 70, w: 0.11, ph: 0.0, sc: 0.22 },
      { x: 0.57, y: 0.72, len: 0.40, rad: 0.150, amp: 54, w: 0.09, ph: 2.1, sc: -0.16 },
      { x: 0.99, y: 0.90, len: 0.20, rad: 0.085, amp: 40, w: 0.14, ph: 4.0, sc: 0.30 }
    ],
    contact: [
      { x: 0.88, y: 0.20, len: 0.40, rad: 0.20, amp: 60, w: 0.10, ph: 1.0, sc: 0.18 },
      { x: 0.20, y: 0.80, len: 0.44, rad: 0.19, amp: 44, w: 0.13, ph: 3.0, sc: -0.2 }
    ]
  };
  var NARROW = { // below 760 px the shapes keep to the areas the words leave free
    hero: [
      { x: 0.86, y: 0.17, len: 0.42, rad: 0.150, amp: 26, w: 0.11, ph: 0.0, sc: 0.12 },
      { x: 0.10, y: 0.02, len: 0.22, rad: 0.085, amp: 20, w: 0.09, ph: 2.1, sc: -0.10 }
    ],
    contact: [
      { x: 0.84, y: 0.90, len: 0.50, rad: 0.21, amp: 24, w: 0.10, ph: 1.0, sc: 0.1 },
      { x: 0.12, y: 1.00, len: 0.30, rad: 0.13, amp: 18, w: 0.13, ph: 3.0, sc: -0.1 }
    ]
  };
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function ss(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  var LEVELS = 8, HUES = 3, DIM = mix(GROUND, PURPLE, 0.46), COLORS = [];
  for (var hq = 0; hq < HUES; hq++) for (var lv = 0; lv < LEVELS; lv++)
    COLORS.push(rgb(mix(DIM, mix(VIOLET, PURPLE, hq / (HUES - 1)), Math.min(1, lv / 2.5))));

  function Field(canvas, name, keepouts) {
    var ctx = canvas.getContext('2d'), wide = PRESETS[name] || PRESETS.hero, narrow = NARROW[name] || wide, shapes = wide, self = this;
    var w = 0, h = 0, p = 24, n = 0, X, Y, CAP, HUE, E, RV, PX, PY, born = 0, visible = true, raf = 0, last = 0;
    var ptr = { x: -9999, y: -9999, t: -1e9, on: false }, ripples = [], buckets = [];
    for (var b = 0; b < LEVELS * HUES; b++) buckets.push([]);

    function layout() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(r.width); h = Math.round(r.height); if (!w || !h) return;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      p = 24; shapes = w < 760 ? narrow : wide;
      var cols = Math.ceil(w / p) + 2, rows = Math.ceil(h / p) + 1, c0 = Math.floor(cols / 2);
      n = cols * rows; X = new Float32Array(n); Y = new Float32Array(n); CAP = new Float32Array(n); HUE = new Uint8Array(n); E = new Float32Array(n); RV = new Float32Array(n); PX = new Float32Array(n); PY = new Float32Array(n);
      var rects = (keepouts || []).filter(function (k) { return k.el && (!k.top || (window.scrollY || 0) < 10); }).map(function (k) {
        var q = k.el.getBoundingClientRect();
        return { x0: q.left - r.left, y0: q.top - r.top, x1: q.right - r.left, y1: q.bottom - r.top, cap: k.cap };
      });
      for (var j = 0, i = 0; j < rows; j++) for (var c = 0; c < cols; c++, i++) {
        var x = w / 2 + (c - c0) * p, y = h - p / 2 - j * p, cap = 1; // centred and bottom-aligned: the seam below continues the grid
        for (var k = 0; k < rects.length; k++) {
          var q = rects[k], ox = Math.max(q.x0 - x, 0, x - q.x1), oy = Math.max(q.y0 - y, 0, y - q.y1), o = Math.sqrt(ox * ox + oy * oy);
          cap = Math.min(cap, q.cap + (1 - q.cap) * ss(0, 72, o));
        }
        X[i] = x; Y[i] = y; CAP[i] = cap; HUE[i] = Math.max(0, Math.min(HUES - 1, Math.floor(((x / w) * 0.6 + (1 - y / h) * 0.4) * HUES)));
      }
      if (reduce.matches) draw(8, 0);
    }

    function draw(t, dt) {
      if (!n) return;
      var base = Math.min(h, w * 1.25), sy = Math.max(-h, Math.min(h, -canvas.getBoundingClientRect().top)), i, k, s, S = [];
      for (k = 0; k < shapes.length; k++) {
        s = shapes[k];
        var off = reduce.matches ? 0 : s.amp * Math.sin(t * s.w * 6.2832 + s.ph) + sy * s.sc;
        var cx = s.x * w + DX * off, cy = s.y * h + DY * off, L = s.len * base / 2, R = s.rad * base * (1 + 0.04 * Math.sin(t * 0.5 + s.ph));
        S.push(cx - DX * L, cy - DY * L, DX * L * 2, DY * L * 2, R);
      }
      for (k = 0; k < buckets.length; k++) buckets[k].length = 0;
      var px = ptr.x, py = ptr.y, live = ptr.on, RAD = 150;
      if (!reduce.matches && t * 1000 - ptr.t > 2600) { // nobody is moving a pointer: a slow visitor of its own
        px = w * (0.64 + 0.3 * Math.sin(t * 0.31)); py = h * (0.5 + 0.38 * Math.sin(t * 0.47 + 1)); live = true; RAD = 120;
      }
      var decay = Math.exp(-dt * 2.6), rMax = p * 0.47;
      for (i = 0; i < n; i++) {
        var x = X[i], y = Y[i], v = 0;
        for (k = 0; k < S.length; k += 5) {
          var ax = S[k], ay = S[k + 1], bx = S[k + 2], by = S[k + 3];
          var u = ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by); u = u < 0 ? 0 : u > 1 ? 1 : u;
          var ex = x - ax - bx * u, ey = y - ay - by * u, d = 1 - Math.sqrt(ex * ex + ey * ey) / S[k + 4];
          if (d > v) v = d;
        }
        v = ss(0, 0.62, v); if (v > CAP[i]) v = CAP[i];
        var appear = reduce.matches ? 1 : ss(0, 1, (t - born - ((x / w) * 0.5 + (1 - y / h) * 0.5) * 0.9) / 0.7);
        var e = E[i] * decay, mx = 0, my = 0;
        if (live) {
          var qx = x - px, qy = y - py, q2 = qx * qx + qy * qy;
          if (q2 < RAD * RAD) {
            var qd = Math.sqrt(q2) || 1, f = 1 - qd / RAD; f *= f;
            var g = f * CAP[i]; if (g > e) e = g; // no wake where words or the logo rest
            mx = qx / qd * 11 * f; my = qy / qd * 11 * f;
          }
        }
        E[i] = e;
        var r = (1.3 + v * (rMax - 1.3)) * appear;
        RV[i] = r; PX[i] = x + mx; PY[i] = y + my;
        if (r > 0.2) buckets[HUE[i] * LEVELS + Math.min(LEVELS - 1, Math.round(v * (LEVELS - 1)))].push(i);
      }
      ctx.clearRect(0, 0, w, h);
      for (k = 0; k < buckets.length; k++) {
        var B = buckets[k]; if (!B.length) continue;
        ctx.fillStyle = COLORS[k]; ctx.beginPath();
        for (var m = 0; m < B.length; m++) { i = B[m]; ctx.moveTo(PX[i] + RV[i], PY[i]); ctx.arc(PX[i], PY[i], RV[i], 0, 6.2832); }
        ctx.fill();
      }
      // the wake: cyan over the dots the pointer has passed
      for (var a = 1; a <= 4; a++) {
        ctx.fillStyle = 'rgba(107,255,253,' + (a / 4) + ')'; ctx.beginPath();
        for (i = 0; i < n; i++) {
          var en = E[i]; if (en < 0.04 || Math.min(4, Math.ceil(en * 4)) !== a) continue;
          var rr = Math.min(rMax + 2, RV[i] + en * 4.5); ctx.moveTo(PX[i] + rr, PY[i]); ctx.arc(PX[i], PY[i], rr, 0, 6.2832);
        }
        ctx.fill();
      }
      // a press: one coral ring travelling through the grid
      for (k = ripples.length - 1; k >= 0; k--) {
        var rp = ripples[k], age = t - rp.t; if (age > 1.5) { ripples.splice(k, 1); continue; }
        var ring = age * 520, lifeA = 1 - age / 1.5;
        ctx.fillStyle = 'rgba(242,84,91,' + lifeA.toFixed(3) + ')'; ctx.beginPath();
        for (i = 0; i < n; i++) {
          var rx = X[i] - rp.x, ry = Y[i] - rp.y, rd = Math.abs(Math.sqrt(rx * rx + ry * ry) - ring);
          if (rd > 30) continue;
          var r2 = Math.min(rMax + 2, RV[i] + (1 - rd / 30) * 5 * lifeA * CAP[i]); ctx.moveTo(X[i] + r2, Y[i]); ctx.arc(X[i], Y[i], r2, 0, 6.2832);
        }
        ctx.fill();
      }
    }

    function frame(ms) {
      raf = 0; if (!visible || document.hidden || reduce.matches) return;
      var t = ms / 1000, dt = Math.min(0.05, last ? t - last : 0.016); last = t; if (!born) born = t;
      draw(t, dt); raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && visible && !document.hidden && !reduce.matches) { last = 0; raf = requestAnimationFrame(frame); } }

    window.addEventListener('pointermove', function (ev) {
      var r = canvas.getBoundingClientRect();
      ptr.x = ev.clientX - r.left; ptr.y = ev.clientY - r.top; ptr.t = performance.now();
      ptr.on = ptr.y > -160 && ptr.y < r.height + 160;
    }, { passive: true });
    window.addEventListener('pointerdown', function (ev) {
      var r = canvas.getBoundingClientRect(), y = ev.clientY - r.top;
      if (y < 0 || y > r.height || reduce.matches) return;
      ripples.push({ x: ev.clientX - r.left, y: y, t: performance.now() / 1000 }); if (ripples.length > 3) ripples.shift();
    }, { passive: true });
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(layout, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    document.addEventListener('visibilitychange', wake);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(canvas);
    layout(); wake(); setTimeout(layout, 1800); // again once the words have risen into place: the keep-outs are measured from where they rest
    self.count = function () { return n; };
    self.energy = function () { var s = 0; for (var i = 0; i < n; i++) s += E[i]; return s; };
    self.maxUnder = function (el) { // the largest shape-driven dot under an element: the keep-out's own measurement
      var r = canvas.getBoundingClientRect(), q = el.getBoundingClientRect(), m = 0;
      for (var i = 0; i < n; i++) if (X[i] > q.left - r.left && X[i] < q.right - r.left && Y[i] > q.top - r.top && Y[i] < q.bottom - r.top && CAP[i] > m) m = CAP[i];
      return m;
    };
    self.layout = layout;
  }
  window.SSField = { mount: function (canvas, name, keepouts) { var f = new Field(canvas, name, keepouts); (window.SS = window.SS || { fields: [] }).fields.push(f); return f; } };
})();
