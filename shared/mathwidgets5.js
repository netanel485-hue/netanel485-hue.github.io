/* עוד סוגי כלים לחשבון, משותפים לכיתות ג׳ ו־ה׳ — 25/12/2026. נטען אחרי shared/mathwidgets.js.
   MW.kinds.<name> = {judge, build}; כל כיתה רושמת כלים משלה: MW.register("g5-ops", {make: ..., judge: k.judge, build: k.build}).
   ops (איזו פעולה קודם), fields (כמה תיבות ומקלדת אחת), longdiv (חילוק ארוך), angle (בניית זווית), multi (לסמן את כל המתאימים),
   foot (גובה), reveal (ציור שמשתנה ואז חישוב), bars (בניית דיאגרמה). להסרה: למחוק את הקובץ ואת mathwidgets5.css (מחלקות m5-). */
(function (root) {
  'use strict';
  var MW = typeof module !== 'undefined' && module.exports ? require('./mathwidgets.js') : root.MW;
  var T = (typeof globalThis !== 'undefined' && globalThis.TR) || { tr: function (h) { return h; }, e: function (x) { return x; } };
  var tr = T.tr, K = {};
  function M(x) { return '<span class="m">' + x + '</span>'; }
  function LR(s) { return '<bdi dir="ltr" class="mx-ex">' + s + '</bdi>'; }
  function fmt(n) { return MW.fmt(n); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function ui() { return MW.ui; }
  function api(st, draw, get, set, clear) { return { get: get, set: function () { set(); draw(); }, clear: function () { clear(); draw(); }, lock: function (b) { st.locked = b; draw(); } }; }

  /* ---------- ops: tokens are numbers, + − × ÷ and brackets ---------- */
  function calc(a, o, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b; }
  function strong(o) { return o === '×' || o === '÷'; }
  function isNum(x) { return typeof x === 'number'; }
  function sg(x) { return x === '÷' && MW.div ? MW.div : x; }      /* grade 3 writes division as : */
  function opsNext(t) {                       /* index of the operation to do now */
    var s = 0, e = t.length, c = t.indexOf(')'), i; if (c >= 0) { e = c; s = t.lastIndexOf('(', c) + 1; }
    for (i = s; i < e; i++) if (strong(t[i])) return i;
    for (i = s; i < e; i++) if (t[i] === '+' || t[i] === '−') return i;
    return -1;
  }
  function opsApply(t, i) {
    var r = t.slice(0, i - 1).concat([calc(t[i - 1], t[i], t[i + 1])], t.slice(i + 2));
    for (var k = 0; k < r.length - 2; k++) if (r[k] === '(' && r[k + 2] === ')') { r.splice(k + 2, 1); r.splice(k, 1); }
    return r;
  }
  function opsShow(t) { return LR(M(t.map(function (x) { return isNum(x) ? fmt(x) : x === '(' || x === ')' ? x : ' ' + sg(x) + ' '; }).join(''))); }
  K.ops = {
    next: opsNext, apply: opsApply, show: opsShow,
    judge: function (t, v) {
      if (v === t.ans) return { ok: true };
      return { ok: false, why: tr('הסדר משנה את התוצאה. קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור משמאל לימין', 'The order changes the result. First brackets, then multiplication and division, and then addition and subtraction from left to right') };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { locked: false, hist: [t.toks.slice()], msg: '' }, box = h('div', 'm5-ops'), log = h('div', 'm5-log'), msg = h('div', 'mx-help'), back = btn('m5-mini', tr('↩️ צעד אחורה', '↩️ One step back'));
      box.setAttribute('dir', 'ltr'); log.setAttribute('dir', 'ltr'); msg.setAttribute('aria-live', 'polite');
      function cur() { return st.hist[st.hist.length - 1]; }
      function tap(i) {
        if (st.locked) return; var c = cur(), a = c[i - 1], b = c[i + 1];
        if (!isNum(a) || !isNum(b)) { st.msg = tr('קודם פותרים את מה שבתוך הסוגריים', 'First solve what is inside the brackets'); draw(); return; }
        var r = calc(a, c[i], b); if (r < 0 || r !== Math.floor(r)) { st.msg = tr('זה לא יוצא מספר שלם. נסו פעולה אחרת קודם', 'This does not give a whole number. Try another operation first'); draw(); return; }
        st.msg = ''; st.hist.push(opsApply(c, i)); draw(); changed();
      }
      function draw() {
        var c = cur(); box.innerHTML = '';
        c.forEach(function (x, i) {
          if (isNum(x) || x === '(' || x === ')') { box.appendChild(h('span', isNum(x) ? 'm5-n' : 'm5-b', isNum(x) ? fmt(x) : x)); return; }
          var b = btn('m5-op', sg(x), tr('לחשב עכשיו: ', 'Do now: ') + (isNum(c[i - 1]) ? c[i - 1] : '') + ' ' + x + ' ' + (isNum(c[i + 1]) ? c[i + 1] : '')); b.disabled = st.locked; b.addEventListener('click', function () { tap(i); }); box.appendChild(b);
        });
        log.innerHTML = st.hist.slice(0, -1).map(function (z) { return '<div>' + opsShow(z) + '</div>'; }).join('');
        msg.innerHTML = st.msg || (c.length > 1 ? tr('הקישו על הפעולה שעושים עכשיו', 'Tap the operation to do now') : '');
        back.hidden = st.locked || st.hist.length < 2;
      }
      back.addEventListener('click', function () { if (st.hist.length > 1) { st.hist.pop(); st.msg = ''; draw(); changed(); } });
      body.appendChild(log); body.appendChild(box); body.appendChild(msg); body.appendChild(back); draw();
      return api(st, draw, function () { var c = cur(); return c.length === 1 ? c[0] : null; }, function () { st.msg = ''; st.hist = [t.toks.slice()]; while (cur().length > 1) st.hist.push(opsApply(cur(), opsNext(cur()))); }, function () { st.msg = ''; st.hist = [t.toks.slice()]; });
    }
  };

  /* ---------- fields: t.fields = [{l: label, a: answer}], t.fig = html ---------- */
  K.fields = {
    judge: function (t, v) {
      if (!Array.isArray(v)) return { ok: false };
      for (var i = 0; i < t.fields.length; i++) if (v[i] !== t.fields[i].a) return { ok: false, why: tr('בדקו שוב: ' + t.fields[i].l, 'Check again: ' + T.e(t.fields[i].l)) };
      return { ok: true };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, n = t.fields.length, st = { v: t.fields.map(function () { return null; }), at: 0, locked: false }, list = h('div', 'm5-fields'), bs, kp;
      if (t.fig) body.appendChild(h('div', 'viz', t.fig));
      bs = t.fields.map(function (f, i) { var r = h('div', 'm5-f'), b = btn('m5-fv', ''); r.appendChild(h('span', 'm5-fl', f.l)); r.appendChild(b); b.addEventListener('click', function () { if (!st.locked) go(i); }); list.appendChild(r); return b; });
      kp = ui().keypad(function () { st.v[st.at] = kp.get(); draw(); changed(); }, 6); kp.el.classList.add('m5-kp');
      function go(i) { st.at = i; if (st.v[i] === null) kp.clear(); else kp.set(st.v[i]); draw(); }
      function draw() { bs.forEach(function (b, i) { b.innerHTML = st.v[i] === null ? '?' : fmt(st.v[i]); b.classList.toggle('m5-cur', i === st.at && !st.locked); b.disabled = st.locked; b.setAttribute('aria-label', String(t.fields[i].l).replace(/<[^>]*>/g, '') + ' ' + (st.v[i] === null ? '?' : st.v[i])); }); }
      body.appendChild(list); body.appendChild(kp.el); draw();
      var a = api(st, draw, function () { return st.v.every(function (x) { return x !== null; }) ? st.v.slice() : null; }, function () { st.v = t.fields.map(function (f) { return f.a; }); kp.set(st.v[st.at]); }, function () { st.v = st.v.map(function () { return null; }); st.at = 0; kp.clear(); });
      var lk = a.lock; a.lock = function (b) { kp.lock(b); lk(b); }; return a;
    }
  };

  /* ---------- longdiv: t.a ÷ t.b, value = the digits chosen ---------- */
  function ldStart(a, b) { var s = String(a), k = 1; while (k < s.length && +s.slice(0, k) < b) k++; return k; }
  function ldSteps(a, b, q) {                /* [{part, digit, prod, rem}] as far as q goes, plus the next part */
    var s = String(a), k = ldStart(a, b), cur = +s.slice(0, k), out = [], i;
    for (i = 0; i <= q.length; i++) { var o = { part: cur, d: i < q.length ? q[i] : null }; out.push(o); if (o.d === null) break; o.prod = o.d * b; o.rem = cur - o.prod; if (k + i >= s.length) break; cur = o.rem * 10 + +s[k + i]; }
    return out;
  }
  K.longdiv = {
    steps: ldSteps, start: ldStart, len: function (a, b) { return String(a).length - ldStart(a, b) + 1; },
    judge: function (t, v) {
      if (same(v, t.ans)) return { ok: true };
      var s = ldSteps(t.a, t.b, v || []), i, o;
      for (i = 0; i < s.length; i++) { o = s[i]; if (o.d === null) break;
        if (o.rem < 0) return { ok: false, why: tr(LR(M(o.d + ' × ' + t.b + ' = ' + o.prod)) + ' גדול מ־' + M(o.part), LR(M(o.d + ' × ' + t.b + ' = ' + o.prod)) + ' is more than ' + M(o.part)) };
        if (o.rem >= t.b) return { ok: false, why: tr('נשאר ' + M(o.rem) + ', ו־' + M(t.b) + ' נכנס בו עוד פעם', M(o.rem) + ' is left, and ' + M(t.b) + ' fits into it one more time') }; }
      return { ok: false };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { q: [], locked: false }, N = t.ans.length, top = h('div', 'm5-ld'), q = h('div', 'm5-ask'), rows = h('div', 'm5-log'), keys = h('div', 'm5-digits'), back = btn('m5-mini', tr('↩️ מחיקה', '↩️ Delete'));
      top.setAttribute('dir', 'ltr'); rows.setAttribute('dir', 'ltr'); keys.setAttribute('dir', 'ltr');
      var ks = []; for (var i = 0; i <= 9; i++) (function (i) { var b = btn('mw-key', String(i)); b.addEventListener('click', function () { if (st.locked || st.q.length >= N) return; st.q.push(i); draw(); changed(); }); keys.appendChild(b); ks.push(b); })(i);
      back.addEventListener('click', function () { if (st.q.length && !st.locked) { st.q.pop(); draw(); changed(); } });
      function draw() {
        var s = ldSteps(t.a, t.b, st.q), last = s[s.length - 1], bad = s.some(function (o) { return o.rem < 0; }), d = '', k;
        for (k = 0; k < N; k++) d += '<span class="m5-qd' + (k === st.q.length ? ' m5-cur' : '') + '">' + (st.q[k] === undefined ? '?' : st.q[k]) + '</span>';
        top.innerHTML = '<span class="m5-n">' + fmt(t.a) + ' ÷ ' + t.b + ' =</span>' + d;
        rows.innerHTML = s.filter(function (o) { return o.d !== null; }).map(function (o) { return '<div' + (o.rem < 0 ? ' class="m5-bad"' : '') + '>' + M(o.part + ' − ' + o.d + ' × ' + t.b + ' = ' + (o.rem < 0 ? '✗' : o.rem)) + '</div>'; }).join('');
        q.innerHTML = bad ? tr('יותר מדי! מחקו ונסו ספרה קטנה יותר', 'Too much! Delete it and try a smaller digit') : st.q.length < N ? tr('כמה פעמים ' + M(t.b) + ' נכנס ב־' + M(last.part) + '?', 'How many times does ' + M(t.b) + ' fit into ' + M(last.part) + '?') : tr('שארית: ' + M(last.rem), 'Remainder: ' + M(last.rem));
        ks.forEach(function (b) { b.disabled = st.locked || bad || st.q.length >= N; }); back.hidden = st.locked || !st.q.length;
      }
      body.appendChild(top); body.appendChild(rows); body.appendChild(q); body.appendChild(keys); body.appendChild(back); draw();
      return api(st, draw, function () { return st.q.length === N ? st.q.slice() : null; }, function () { st.q = t.ans.slice(); }, function () { st.q = []; });
    }
  };

  /* ---------- pointer helper: calls f(x, y) in viewBox units ---------- */
  function track(svg, st, f) {
    var on = false; function go(e) { var r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; f((e.clientX - r.left) / r.width * v.width, (e.clientY - r.top) / r.height * v.height); }
    svg.addEventListener('pointerdown', function (e) { if (st.locked) return; on = true; try { svg.setPointerCapture(e.pointerId); } catch (_) { } go(e); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (on && !st.locked) go(e); });
    function end() { on = false; } svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }
  function stage(cls, w, hh, label) { var d = ui().h('div', 'm5-stage ' + cls, '<svg viewBox="0 0 ' + w + ' ' + hh + '" tabindex="0" role="slider" aria-label="' + label + '"></svg>'); d.setAttribute('dir', 'ltr'); return d; }
  function arrows(svg, st, f) { svg.addEventListener('keydown', function (e) { if (st.locked) return; var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { f(d); e.preventDefault(); } }); }
  function P(cx, cy, r, a) { var z = a * Math.PI / 180; return [+(cx + r * Math.cos(z)).toFixed(1), +(cy - r * Math.sin(z)).toFixed(1)]; }

  /* ---------- angle: t.ans degrees, t.tol, t.live (show the number), t.ticks ---------- */
  K.angle = {
    judge: function (t, v) {
      if (typeof v !== 'number') return { ok: false }; if (t.lo !== undefined) return v >= t.lo && v <= t.hi ? { ok: true } : { ok: false, why: v < t.lo ? tr('הזווית קטנה מדי', 'The angle is too small') : tr('הזווית גדולה מדי', 'The angle is too big') }; if (Math.abs(v - t.ans) <= (t.tol || 0)) return { ok: true };
      return { ok: false, why: v < t.ans ? tr('הזווית קטנה מדי', 'The angle is too small') : tr('הזווית גדולה מדי', 'The angle is too big') };
    },
    build: function (body, t, changed) {
      var h = ui().h, st = { a: null, locked: false }, box = stage('', 320, 185, tr('זווית. גררו את הקרן', 'An angle. Drag the ray')), svg = box.firstChild, out = h('div', 'mx-out mx-big'), cx = 160, cy = 160, r = 128;
      function setA(a) { a = Math.max(0, Math.min(180, Math.round(a / 5) * 5)); if (a !== st.a) { st.a = a; draw(); changed(); } }
      track(svg, st, function (x, y) { var a = Math.atan2(cy - y, x - cx) * 180 / Math.PI; if (a < -90) a = 180; else if (a < 0) a = 0; setA(a); });
      arrows(svg, st, function (d) { setA((st.a === null ? 30 : st.a) - d * 5); });
      function draw() {
        var a = st.a === null ? 30 : st.a, s = '', k, p, q; if (t.ticks) for (k = 0; k <= 180; k += 10) { p = P(cx, cy, r + 4, k); q = P(cx, cy, r + (k % 30 ? 10 : 16), k); s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#94A3B8" stroke-width="2"/>'; }
        p = P(cx, cy, r, a); q = P(cx, cy, 34, a);
        s += (a > 0 ? '<path d="M' + cx + ' ' + cy + ' L' + (cx + 34) + ' ' + cy + ' A34 34 0 0 0 ' + q[0] + ' ' + q[1] + ' Z" class="m5-arc"/>' : '') + '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" class="m5-ray"/><line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" class="m5-ray m5-arm"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" class="m5-knob"/><circle cx="' + cx + '" cy="' + cy + '" r="5" class="m5-dot"/>';
        svg.innerHTML = s; out.innerHTML = t.lo === undefined && (t.live && st.a !== null || st.locked) ? M(a + '°') : ''; svg.setAttribute('aria-valuenow', a); svg.setAttribute('aria-valuemin', 0); svg.setAttribute('aria-valuemax', 180);
      }
      body.appendChild(box); body.appendChild(out); body.appendChild(h('div', 'mx-help', tr('גררו את העיגול', 'Drag the circle'))); draw();
      return api(st, draw, function () { return st.a; }, function () { st.a = t.ans; }, function () { st.a = null; });
    }
  };

  /* ---------- multi: t.items = [html], t.ans = sorted indices ---------- */
  K.multi = {
    judge: function (t, v) {
      if (!Array.isArray(v)) return { ok: false }; if (same(v, t.ans)) return { ok: true };
      var extra = v.filter(function (i) { return t.ans.indexOf(i) < 0; }).length;
      return { ok: false, why: extra ? tr('סימנתם משהו שלא מתאים', 'You marked something that does not fit') : tr('יש עוד מתאימים', 'There are more that fit') };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { on: {}, locked: false }, g = h('div', 'm5-multi' + (t.big ? ' m5-pics' : ''));
      var bs = t.items.map(function (x, i) { var b = btn('m5-it', x, t.labels ? t.labels[i] : undefined); b.addEventListener('click', function () { if (st.locked) return; st.on[i] = !st.on[i]; draw(); changed(); }); g.appendChild(b); return b; });
      function draw() { bs.forEach(function (b, i) { b.classList.toggle('m5-on', !!st.on[i]); b.setAttribute('aria-pressed', !!st.on[i]); b.disabled = st.locked; }); }
      body.appendChild(g); draw();
      return api(st, draw, function () { var a = t.items.map(function (_, i) { return i; }).filter(function (i) { return st.on[i]; }); return a.length ? a : null; }, function () { st.on = {}; t.ans.forEach(function (i) { st.on[i] = true; }); }, function () { st.on = {}; });
    }
  };

  /* ---------- foot: drop a height. t = {apex:[c,r], base:[c1,c2], n: columns, rows, grid, shape: [[c,r]...]} , ans = column ---------- */
  K.foot = {
    judge: function (t, v) { return v === t.ans ? { ok: true } : { ok: false, why: tr('הקו עוד לא מאונך לבסיס. צריך זווית ישרה', 'The line is not perpendicular to the base yet. It needs a right angle') }; },
    build: function (body, t, changed) {
      var h = ui().h, U = 26, pad = 18, W = t.n * U + 2 * pad, H = t.rows * U + 2 * pad, st = { x: null, locked: false }, box = stage('', W, H, tr('הזיזו את קצה הגובה על הבסיס', 'Move the end of the height along the base')), svg = box.firstChild;
      function X(c) { return pad + c * U; } function Y(r) { return pad + r * U; }
      function setX(c) { c = Math.max(0, Math.min(t.n, c)); if (c !== st.x) { st.x = c; draw(); changed(); } }
      track(svg, st, function (x) { setX(Math.round((x - pad) / U)); }); arrows(svg, st, function (d) { setX((st.x === null ? t.from : st.x) + d); });
      function draw() {
        var s = '', i, x = st.x === null ? t.from : st.x, by = Y(t.rows);
        if (t.grid) { for (i = 0; i <= t.n; i++) s += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + pad + '" y2="' + by + '" stroke="#DCE5E0"/>'; for (i = 0; i <= t.rows; i++) s += '<line x1="' + pad + '" x2="' + X(t.n) + '" y1="' + Y(i) + '" y2="' + Y(i) + '" stroke="#DCE5E0"/>'; }
        s += '<line x1="' + pad + '" x2="' + X(t.n) + '" y1="' + by + '" y2="' + by + '" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 5"/><polygon points="' + t.shape.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '" class="m5-shape"/><line x1="' + X(t.apex) + '" y1="' + pad + '" x2="' + X(x) + '" y2="' + by + '" class="m5-drop"/><circle cx="' + X(t.apex) + '" cy="' + pad + '" r="5" class="m5-dot"/><circle cx="' + X(x) + '" cy="' + by + '" r="13" class="m5-knob"/>';
        svg.innerHTML = s; svg.setAttribute('aria-valuenow', x);
      }
      body.appendChild(box); body.appendChild(h('div', 'mx-help', tr('גררו את העיגול על קו הבסיס', 'Drag the circle along the base line'))); draw();
      return api(st, draw, function () { return st.x; }, function () { st.x = t.ans; }, function () { st.x = null; });
    }
  };

  /* ---------- reveal: a figure, a button that changes it, and a typed number ---------- */
  K.reveal = {
    judge: function (t, v) { return v === t.ans ? { ok: true } : { ok: false, why: t.traps && t.traps[v] || '' }; },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { on: false, locked: false }, fig = h('div', 'viz m5-rev'), b = btn('m5-mini m5-act', ''), kp = ui().keypad(changed, 6);
      function draw() { fig.innerHTML = st.on ? t.after : t.before; b.innerHTML = st.on ? t.undo : t.act; b.disabled = false; }
      b.addEventListener('click', function () { st.on = !st.on; draw(); });
      kp.el.classList.add('m5-kp'); body.appendChild(fig); body.appendChild(b); body.appendChild(kp.el); draw();
      return { get: kp.get, set: function () { st.on = true; draw(); kp.set(t.ans); }, clear: function () { st.on = false; draw(); kp.clear(); }, lock: kp.lock };
    }
  };

  /* ---------- bars: t.names, t.ans values, t.step, t.max ---------- */
  K.bars = {
    judge: function (t, v) {
      if (!Array.isArray(v)) return { ok: false };
      for (var i = 0; i < v.length; i++) if (v[i] !== t.ans[i]) return { ok: false, why: tr('בדקו את העמודה של „' + t.names[i] + '”', 'Check the bar of “' + T.e(t.names[i]) + '”') };
      return { ok: true };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { v: t.ans.map(function () { return 0; }), locked: false }, wrap = h('div', 'm5-bars'), ax = h('div', 'm5-ax'), n = t.max / t.step, i; wrap.setAttribute('dir', 'ltr');
      for (i = n; i >= 0; i--) ax.appendChild(h('span', '', String(i * t.step))); wrap.appendChild(ax);
      var cs = t.names.map(function (nm, i) {
        var c = h('div', 'm5-col'), a = h('div', 'm5-colb'), f = h('i'), up = btn('mx-pmb', '+', tr('להגביה: ', 'Make taller: ') + nm), dn = btn('mx-pmb', '−', tr('להנמיך: ', 'Make shorter: ') + nm);
        a.style.backgroundSize = '100% ' + (100 / n) + '%'; a.appendChild(f); c.appendChild(a); c.appendChild(h('small', '', nm)); c.appendChild(up); c.appendChild(dn); wrap.appendChild(c);
        function add(d) { st.v[i] = Math.max(0, Math.min(t.max, st.v[i] + d)); draw(); changed(); } up.addEventListener('click', function () { add(t.step); }); dn.addEventListener('click', function () { add(-t.step); }); return [f, up, dn];
      });
      function draw() { cs.forEach(function (c, i) { c[0].style.height = st.v[i] / t.max * 100 + '%'; c[1].disabled = st.locked || st.v[i] >= t.max; c[2].disabled = st.locked || !st.v[i]; }); }
      if (t.fig) body.appendChild(h('div', 'viz', t.fig)); body.appendChild(wrap); draw();
      return api(st, draw, function () { return st.v.every(function (x) { return x; }) ? st.v.slice() : null; }, function () { st.v = t.ans.slice(); }, function () { st.v = st.v.map(function () { return 0; }); });
    }
  };

  /* ---------- column: t.a + t.b or t.a − t.b, one digit at a time from the ones ---------- */
  function cols(t) { var o = [], a = t.a, b = t.b, c = 0; if (t.sub && b > a) return o; while (a || b || c) { var x = a % 10, y = b % 10, z = t.sub ? x - c - y : x + y + c; o.push({ x: x, y: y, c: c, more: b > 0 || y > 0, d: ((z % 10) + 10) % 10, out: t.sub ? (z < 0 ? 1 : 0) : (z > 9 ? 1 : 0) }); c = o[o.length - 1].out; a = Math.floor(a / 10); b = Math.floor(b / 10); } while (o.length > 1 && t.sub && !o[o.length - 1].d) o.pop(); return o; }
  K.column = {
    cols: cols,
    judge: function (t, v) {
      if (v === t.ans) return { ok: true }; var c = cols(t), nm = [tr('היחידות', 'the ones'), tr('העשרות', 'the tens'), tr('המאות', 'the hundreds'), tr('האלפים', 'the thousands')], i;
      for (i = 0; i < c.length; i++) if (Math.floor(v / Math.pow(10, i)) % 10 !== c[i].d) return { ok: false, why: tr('בדקו שוב את ' + (nm[i] || nm[3]), 'Check ' + T.e(nm[i] || nm[3]) + ' again') };
      return { ok: false };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, C = cols(t), W = Math.max(C.length, String(t.a).length), st = { d: [], locked: false }, box = h('div', 'm5-colop'), ask = h('div', 'm5-ask'), keys = h('div', 'm5-digits'), back = btn('m5-mini', tr('↩️ מחיקה', '↩️ Delete')), ks = [], i;
      box.setAttribute('dir', 'ltr'); keys.setAttribute('dir', 'ltr'); ask.setAttribute('aria-live', 'polite');
      for (i = 0; i <= 9; i++) (function (i) { var b = btn('mw-key', String(i)); b.addEventListener('click', function () { if (st.locked || st.d.length >= C.length) return; st.d.push(i); draw(); changed(); }); keys.appendChild(b); ks.push(b); })(i);
      back.addEventListener('click', function () { if (st.d.length && !st.locked) { st.d.pop(); draw(); changed(); } });
      function row(cls, f) { var s = '', k; for (k = W - 1; k >= 0; k--) s += '<span>' + f(k) + '</span>'; return '<div class="m5-cr ' + cls + '">' + s + '</div>'; }
      function dig(n, k) { var s = String(n); return k < s.length ? s[s.length - 1 - k] : ''; }
      function draw() {
        var n = st.d.length, c = C[n];
        /* the small digits above: what was carried or borrowed, for the columns that are done */
        box.innerHTML = row('m5-cs', function (k) { return k > 0 && k <= n && C[k - 1].out ? (t.sub ? '−1' : '1') : ''; }) + row('', function (k) { return dig(t.a, k); }) + '<div class="m5-csign">' + (t.sub ? '−' : '+') + '</div>' + row('m5-cl', function (k) { return dig(t.b, k); }) +
          '<div class="m5-cr m5-ca">' + (function () { var s = '', k; for (k = W - 1; k >= 0; k--) s += '<span class="' + (k === n && !st.locked && k < C.length ? 'm5-cur' : '') + (k >= C.length ? ' m5-no' : '') + '">' + (st.d[k] === undefined ? '' : st.d[k]) + '</span>'; return s; })() + '</div>';
        ask.innerHTML = !c || st.locked ? '' : t.sub ? LR(M((c.x - c.c < c.y ? c.x + 10 - c.c : c.x - c.c) + ' − ' + c.y)) + (c.x - c.c < c.y ? tr(' (פורטים 1 מהמקום הבא)', ' (borrow 1 from the next place)') : '') : LR(M(c.x + ' + ' + c.y + (c.c ? ' + 1' : '')));
        ks.forEach(function (b) { b.disabled = st.locked || n >= C.length; }); back.hidden = st.locked || !n;
      }
      body.appendChild(box); body.appendChild(ask); body.appendChild(keys); body.appendChild(back); draw();
      return api(st, draw, function () { return st.d.length === C.length ? +st.d.slice().reverse().join('') : null; }, function () { st.d = C.map(function (c) { return c.d; }); }, function () { st.d = []; });
    }
  };

  /* ---------- clock: turn the long hand, the short hand follows. ans = minutes after 12:00 (0–719) ---------- */
  K.clock = {
    judge: function (t, v) {
      if (typeof v !== 'number') return { ok: false }; if (v === t.ans) return { ok: true };
      return { ok: false, why: v % 60 === t.ans % 60 ? tr('הדקות נכונות. בדקו את השעה', 'The minutes are right. Check the hour') : Math.floor(v / 60) === Math.floor(t.ans / 60) ? tr('השעה נכונה. בדקו את הדקות', 'The hour is right. Check the minutes') : tr('כל מספר בשעון הוא 5 דקות', 'Each number on the clock is 5 minutes') };
    },
    build: function (body, t, changed) {
      var h = ui().h, btn = ui().btn, st = { v: t.from, moved: false, locked: false }, box = stage('m5-clock', 240, 240, tr('שעון. גררו את המחוג הארוך', 'A clock. Drag the long hand')), svg = box.firstChild, bar = h('div', 'm5-cbar'), C = 120, step = t.step || 5;
      var dn = btn('m5-mini', tr('שעה אחת אחורה', 'One hour back')), up = btn('m5-mini', tr('שעה אחת קדימה', 'One hour forward'));
      function go(d) { if (st.locked) return; st.v = ((st.v + d) % 720 + 720) % 720; st.moved = true; draw(); changed(); }
      track(svg, st, function (x, y) { var a = Math.atan2(x - C, C - y) * 180 / Math.PI, m = Math.round(((a + 360) % 360) / 6 / step) * step % 60, d = m - st.v % 60; if (d > 30) d -= 60; if (d < -30) d += 60; if (d || !st.moved) go(d); });
      arrows(svg, st, function (d) { go(d * step); }); dn.addEventListener('click', function () { go(-60); }); up.addEventListener('click', function () { go(60); });
      function draw() {
        var s = '<circle cx="120" cy="120" r="112" fill="#fff" stroke="var(--mwi)" stroke-width="5"/>', i, p, q, m = st.v % 60;
        for (i = 0; i < 60; i++) { p = P(C, C, 106, 90 - i * 6); q = P(C, C, i % 5 ? 101 : 95, 90 - i * 6); s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#64748B" stroke-width="' + (i % 5 ? 1.2 : 3) + '"/>'; }
        for (i = 1; i <= 12; i++) { p = P(C, C, 81, 90 - i * 30); s += '<text x="' + p[0] + '" y="' + (p[1] + 7) + '" text-anchor="middle" font-size="20" font-weight="800" fill="var(--mwi)">' + i + '</text>'; }
        p = P(C, C, 50, 90 - st.v / 2); q = P(C, C, 78, 90 - m * 6);
        svg.innerHTML = s + '<line x1="120" y1="120" x2="' + p[0] + '" y2="' + p[1] + '" stroke="var(--mwi)" stroke-width="9" stroke-linecap="round"/><line x1="120" y1="120" x2="' + q[0] + '" y2="' + q[1] + '" class="m5-ray m5-arm" style="stroke-width:5"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="13" class="m5-knob"/><circle cx="120" cy="120" r="7" class="m5-dot"/>';
        svg.setAttribute('aria-valuenow', st.v); svg.setAttribute('aria-valuetext', (Math.floor(st.v / 60) || 12) + ':' + (m < 10 ? '0' : '') + m); dn.disabled = up.disabled = st.locked;
      }
      bar.appendChild(dn); bar.appendChild(up); body.appendChild(box); body.appendChild(h('div', 'mx-help', tr('גררו את המחוג הארוך', 'Drag the long hand'))); body.appendChild(bar); draw();
      return api(st, draw, function () { return st.moved ? st.v : null; }, function () { st.v = t.ans; st.moved = true; }, function () { st.v = t.from; st.moved = false; });
    }
  };

  MW.kinds = K;
  MW.reg5 = function (name, kind, make) { MW.register(name, { make: make, judge: K[kind].judge, build: K[kind].build }); };
  if (typeof module !== 'undefined' && module.exports) module.exports = MW;
})(typeof window !== 'undefined' ? window : null);
