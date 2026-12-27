/* בונים גשר בכוכב הכיתה (27/12/2026). נפתח מ-shared/world.js אחרי מסע של 3 תחנות.
   לגשר יש 3 חלקים. בכל חלק: אורך של נהר, וקורות שעל כל אחת כתוב כמה היא. בוחרים קורות שביחד שוות בדיוק לאורך, ואז כלי הרכב עולה.
   חסר: הגשר נופל למים (חבל של נקודות, Verlet). יותר מדי: הקצה עולה באוויר. נכון: הוא עובר. יש יותר מפתרון אחד, והילד בוחר.
   החשבון לפי הכיתה: א׳ עד 20 · ב׳ עד 100 · ג׳ כפל · ד׳ כפל במאות ומספרים גדולים · ה׳ שברים ועשרוניים · ו׳ אחוזים, שברים ועשרוניים ביחד.
   הציור של הקורות לא נותן את התשובה: עד הבדיקה הן בערימה, בלי קנה מידה. BRIDGE.make נבדק ב-shared/test/bridge.test.js. */
(function (G) {
  'use strict';
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  /* שבר: [שלמים, מונה, מכנה] */
  function frac(v, d) { var w = Math.floor(v / d), n = v % d, k = gcd(n, d) || 1; return [w, n / k, d / k]; }
  function plain(f) { return f[1] ? (f[0] ? f[0] + ' ' : '') + f[1] + '/' + f[2] : '' + f[0]; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function dec(v) { return String(Math.round(v) / 100); }

  /* v = גודל במספרים שלמים (כדי להשוות בלי טעויות עיגול), t = מה כתוב על הקורה */
  function make(g, lvl, rnd) {
    rnd = rnd || Math.random; lvl = Math.max(0, Math.min(5, lvl || 0));
    function R(a, b) { return a + Math.floor(rnd() * (b - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
    for (var z = 0; z < 3000; z++) {
      var L = [], span, t, i, n = lvl < 2 ? 2 : lvl < 4 ? 3 : pick([3, 4]), D = 1, beam, show;
      if (g === 1) { span = lvl < 1 ? R(6, 10) : lvl < 3 ? R(10, 15) : R(13, 20); beam = function () { return R(1, Math.min(10, span - 1)); }; show = String; if (lvl < 2) n = 2; else n = Math.min(3, n); }
      else if (g === 2) { span = lvl < 2 ? R(3, 9) * 10 : R(41, 99); beam = function () { return lvl < 1 ? R(1, 8) * 10 : lvl < 2 ? R(2, 17) * 5 : R(6, 60); }; show = String; n = Math.min(3, n); }
      else if (g === 3) { beam = function () { return null; }; n = Math.min(3, n); }
      else if (g === 5) { D = lvl < 1 ? pick([4, 5, 8]) : lvl < 3 ? pick([6, 8, 10, 12]) : 100; beam = function () { return D === 100 ? R(1, 14) * (lvl < 5 ? 25 : 5) : R(1, D * 2 - 1); }; show = function (v) { return D === 100 ? (v % 25 === 0 && rnd() < .5 ? plain(frac(v, 100)) : dec(v)) : plain(frac(v, D)); }; n = Math.min(3, n); }
      else if (g === 6) { D = 100; span = 100; beam = function () { return R(1, 17) * 5; }; }
      /* קורות עם כתב מיוחד: מכפלות (ג׳, ד׳) וחלקים מהשלם (ו׳) */
      var one = function () {
        var a, b, v;
        if (g === 3) { a = R(2, lvl < 2 ? 6 : 9); b = lvl < 1 ? pick([2, 3, 4, 5, 10]) : R(3, 9); return { v: a * b, t: a + ' × ' + b }; }
        if (g === 4) { var u = lvl < 2 ? 100 : pick([10, 100]); if (rnd() < .25) { v = R(3, 30) * 50; return { v: v, t: comma(v) }; } a = R(2, 9); b = R(2, lvl < 3 ? 6 : 9) * u + (lvl > 3 ? pick([0, u / 2]) : 0); return { v: a * b, t: a + ' × ' + comma(b) }; }
        v = beam();
        if (g === 6) { var kind = lvl < 1 ? pick(['p', 'p', 'f']) : pick(['p', 'f', 'd']), f = frac(v, 100); if (kind === 'f' && f[2] > (lvl < 3 ? 10 : 20)) kind = 'p'; return { v: v, t: kind === 'p' ? v + '%' : kind === 'f' ? plain(f) : dec(v) }; }
        return { v: v, t: show(v) };
      };
      for (i = 0; i < n; i++) L.push(one());
      var sum = L.reduce(function (s, b) { return s + b.v; }, 0);
      if (g < 3 || g === 6) { var last = L[n - 1], need = span - (sum - last.v); if (need < 1 || g === 6 && need % 5 || g === 1 && need > 10) continue; if (g === 6) { last.v = need; last.t = need + '%'; if (rnd() < .5 && lvl) last.t = dec(need); } else { last.v = need; last.t = String(need); } }
      else span = sum;
      if (g === 3 && (span < 12 || span > (lvl < 3 ? 60 : 120)) || g === 4 && (span < 900 || span > 9999) || g === 5 && (span < D || span > D * 8)) continue;
      var sol = L.map(function (b) { return b.v; }), all = L.slice(), have = {}; L.forEach(function (b) { have[b.t] = (have[b.t] || 0) + 1; });
      for (i = 0; i < 200 && all.length < Math.max(5, n + 3); i++) { t = one(); if (t.v >= span || have[t.t]) continue; have[t.t] = 1; all.push(t); }   /* קורות נוספות: גם הן מאותו סוג, ולכן אי אפשר לנחש לפי המראה */
      if (all.length < Math.max(5, n + 3) || sol.some(function (v) { return v >= span; })) continue;
      if (Object.keys(have).some(function (k) { return have[k] > 1; })) continue;
      for (i = all.length - 1; i > 0; i--) { var j = R(0, i), s = all[i]; all[i] = all[j]; all[j] = s; }
      return { span: span, label: g === 5 ? (D === 100 ? dec(span) : plain(frac(span, D))) : g === 6 ? '100%' : comma(span), D: D, beams: all, sol: L.map(function (b) { return all.indexOf(b); }) };
    }
    throw new Error('no bridge ' + g + ' ' + lvl);
  }
  function sum(q, on) { return on.reduce(function (s, i) { return s + q.beams[i].v; }, 0); }
  /* כמה חסר או עודף, באותה צורה שבה כתוב האורך */
  function gap(g, q, on) { var d = Math.abs(q.span - sum(q, on)); return g === 5 ? (q.D === 100 ? dec(d) : plain(frac(d, q.D))) : g === 6 ? d + '%' : comma(d); }
  /* רמז: קורה אחת ששייכת לפתרון ועוד לא נבחרה, ואם מה שנבחר לא יכול להסתדר, הקורה הראשונה */
  function hint(q, on) { var out = q.sol.filter(function (i) { return on.indexOf(i) < 0; }); return out.length ? q.beams[out[0]].t : ''; }
  var A = { make: make, sum: sum, gap: gap, hint: hint };
  if (typeof module !== 'undefined' && module.exports) { module.exports = A; return; }

  /* ---------- מסך: BRIDGE.play(אלמנט, {g, lvl, style, who, colA, colB, T, tone, confetti, still, done(כוכבים), night}) ---------- */
  A.play = function (el, o) {
    var T = o.T, PART = 3, k = 0, first = true, stars = 0, on = [], tries = 0, q, run = null, dead = false, W, H, cx, ratio = Math.min(2, window.devicePixelRatio || 1), last = 0, clock = 0;
    el.innerHTML = '<div class="br-stage"><canvas role="img"></canvas><div class="br-len" dir="ltr"></div></div><p class="br-say" role="status" aria-live="polite"></p><div class="br-beams"></div><div class="br-acts"><button type="button" class="pl-btn pl-ghost br-clear">' + T('לנקות', 'Clear') + '</button><button type="button" class="qh-go br-test"><b>' + T('בודקים את הגשר', 'Test the bridge') + '</b><span aria-hidden="true">' + o.who + '</span></button></div>';
    var cv = el.querySelector('canvas'), say = el.querySelector('.br-say'), beams = el.querySelector('.br-beams'), test = el.querySelector('.br-test'), clear = el.querySelector('.br-clear');
    cx = cv.getContext('2d'); cx.lineJoin = 'round'; test.onclick = check; clear.onclick = function () { if (run) return; on = []; paint(); };
    function next() { q = make(o.g, o.lvl + (k > 1 ? 1 : 0)); on = []; tries = 0; run = null; cv.setAttribute('aria-label', T('נהר באורך ', 'A river of length ') + q.label); el.querySelector('.br-len').innerHTML = '<small>' + T('אורך', 'Length') + '</small> <b>' + html(q.label) + '</b>';
      say.innerHTML = '<b>' + T('חלק ', 'Part ') + (k + 1) + T(' מתוך ', ' of ') + PART + '.</b><br>' + T('בוחרים קורות שביחד הן בדיוק ', 'Choose beams that together make exactly ') + '<bdi>' + html(q.label) + '</bdi>'; paint(); }
    function html(t) { return t.replace(/(?:(\d+) )?(\d+)\/(\d+)/, function (m, w, a, b) { return (w || '') + '<span class="br-fr"><i>' + a + '</i><i>' + b + '</i></span>'; }); }
    function paint() {
      beams.innerHTML = q.beams.map(function (b, i) { return '<button type="button" class="br-b" data-i="' + i + '" aria-pressed="' + (on.indexOf(i) >= 0) + '"><bdi dir="ltr">' + html(b.t) + '</bdi></button>'; }).join('');
      beams.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (run) return; var i = +b.getAttribute('data-i'), at = on.indexOf(i); if (at >= 0) on.splice(at, 1); else on.push(i); o.tone([300 + on.length * 70], .07); paint(); beams.querySelector('[data-i="' + i + '"]').focus({ preventScroll: true }); }; });
      test.disabled = !on.length; clear.style.visibility = on.length ? '' : 'hidden';
    }
    function check() {
      if (run || !on.length) return; var s = sum(q, on), r = s === q.span ? 'ok' : s < q.span ? 'short' : 'long';
      run = { r: r, t: 0, k: s / q.span, parts: on.map(function (i) { return q.beams[i]; }), told: false }; test.disabled = true; say.innerHTML = T('הגשר בבדיקה...', 'Testing the bridge...'); if (o.still) { run.t = 99; tell(); }
    }
    function tell() {
      if (run.told) return; run.told = true;
      if (run.r === 'ok') { if (!tries) stars++; k++; o.tone([523, 659, 784], .09); say.innerHTML = '<b class="br-ok">' + T('הגשר מחזיק!', 'The bridge holds!') + '</b> <bdi dir="ltr">' + run.parts.map(function (b) { return html(b.t); }).join(' + ') + ' = ' + html(q.label) + '</bdi>';
        setTimeout(function () { if (dead) return; if (k < PART) return next(); dead = true; o.done(stars); }, o.still ? 1800 : 2300); return; }
      tries++; o.tone([260, 200], .14); say.innerHTML = '<b>' + (run.r === 'short' ? T('הגשר קצר מדי. חסר ', 'Too short. Missing ') : T('הגשר ארוך מדי. מיותר ', 'Too long. Extra ')) + '<bdi dir="ltr">' + html(gap(o.g, q, on)) + '</bdi>.</b><br>' + (tries > 1 ? T('רמז: הקורה ', 'Hint: the beam ') + '<bdi dir="ltr">' + html(hint(q, on) || q.beams[q.sol[0]].t) + '</bdi>' + T(' מתאימה', ' fits') : T('מחליפים קורות ומנסים שוב', 'Swap beams and try again'));
      setTimeout(function () { if (!dead) { run = null; paint(); } }, o.still ? 600 : 1500);
    }

    /* ---------- ציור ---------- */
    var rope = null;
    function banks() { return { r: W * .8, l: W * .2, y: H * .56 }; }
    function deckY(x, B, load) { var u = (B.r - x) / (B.r - B.l), arc = Math.sin(Math.PI * clamp(u)) * 6; if (load === null) return B.y - arc; var d = (x - load) / 46; return B.y - arc + 7 * Math.exp(-d * d) * Math.sin(Math.PI * clamp(u)); }
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function frame(now) {
      if (!cv.isConnected) dead = true; if (dead && !cv.isConnected) return; requestAnimationFrame(frame); var dt = Math.min(.04, (now - last) / 1000 || .016); last = now; clock += dt;
      var w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * ratio)) { cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio); cx.lineJoin = 'round'; } W = w; H = h; cx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (run && !o.still) run.t += dt; scene(); if (run) bridge(dt); else { pile(); rope = null; } water(true); if (run && run.boat) splash(); car();
    }
    function scene() {
      var B = banks(), s = cx.createLinearGradient(0, 0, 0, H); s.addColorStop(0, o.night ? '#1C1B58' : '#7FB6F7'); s.addColorStop(1, o.night ? '#3A3F9E' : '#E3F3FF'); cx.fillStyle = s; cx.fillRect(0, 0, W, H);
      [[.42, 26, .0], [.5, 18, 2]].forEach(function (m, i) { cx.fillStyle = i ? 'rgba(90,150,130,.55)' : 'rgba(120,150,210,.5)'; cx.beginPath(); cx.moveTo(0, H); for (var x = 0; x <= W; x += 8) cx.lineTo(x, H * m[0] + Math.sin(x / 52 + m[2]) * m[1] * .6 + Math.sin(x / 23 + m[2]) * m[1] * .25); cx.lineTo(W, H); cx.fill(); });
      water(false); land(B.r, W + 20, o.colA); land(-20, B.l, o.colB);
      function land(a, b, c) { cx.fillStyle = '#8A6B4F'; cx.beginPath(); cx.moveTo(a, B.y); cx.lineTo(b, B.y); cx.lineTo(b, H); cx.lineTo(a, H); cx.fill(); cx.fillStyle = '#75583F'; for (var y = B.y + 26; y < H; y += 24) cx.fillRect(a, y, b - a, 5); cx.fillStyle = c; cx.beginPath(); if (cx.roundRect) cx.roundRect(a - 5, B.y - 2, b - a + 10, 17, 8); else cx.rect(a - 5, B.y - 2, b - a + 10, 17); cx.fill(); }
      /* שלט של כל מקצוע, מאחורי כלי הרכב */
      [[o.iconA, .9], [o.iconB, .1]].forEach(function (s) { var x = W * s[1]; cx.fillStyle = '#8A5A33'; cx.fillRect(x - 3, B.y - 50, 6, 50); cx.fillStyle = '#fff'; cx.strokeStyle = '#2A1F55'; cx.lineWidth = 2.5; cx.beginPath(); if (cx.roundRect) cx.roundRect(x - 21, B.y - 90, 42, 42, 10); else cx.rect(x - 21, B.y - 90, 42, 42); cx.fill(); cx.stroke(); cx.fillStyle = '#2A1F55'; cx.font = '25px serif'; cx.textAlign = 'center'; cx.fillText(s[0], x, B.y - 60); });
      /* קו המידה מעל הנהר */
      cx.strokeStyle = '#2A1F55'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(B.l, B.y - 66); cx.lineTo(B.r, B.y - 66); cx.moveTo(B.l, B.y - 74); cx.lineTo(B.l, B.y - 58); cx.moveTo(B.r, B.y - 74); cx.lineTo(B.r, B.y - 58); cx.stroke();
    }
    function water(front) { var B = banks(), y0 = H * (front ? .84 : .76); cx.fillStyle = front ? 'rgba(47,143,214,.72)' : '#3FA9E8'; cx.beginPath(); cx.moveTo(B.l, H); for (var x = B.l; x <= B.r; x += 6) cx.lineTo(x, y0 + Math.sin(x / 17 + clock * (front ? 2.2 : -1.6)) * 3); cx.lineTo(B.r, H); cx.fill(); }
    var WOOD = ['#E9A94F', '#F07F5A', '#8FCB6B', '#6FB2F2', '#C39BF5', '#F7C948', '#F497BE'];
    function beam(x, y, w, a, i, t) { cx.save(); cx.translate(x, y); cx.rotate(a); cx.fillStyle = WOOD[i % 7]; cx.strokeStyle = '#2A1F55'; cx.lineWidth = 2; cx.beginPath(); if (cx.roundRect) cx.roundRect(-w / 2, -10, w, 20, 5); else cx.rect(-w / 2, -10, w, 20); cx.fill(); cx.stroke(); cx.fillStyle = '#2A1F55'; cx.font = '900 14px "Heebo","Rubik",sans-serif'; cx.textAlign = 'center'; cx.direction = 'ltr'; cx.fillText(t, 0, 5); cx.restore(); }
    /* הערימה: כל הקורות באותו רוחב, בכוונה */
    function pile() { on.forEach(function (i, n) { beam(W * .5 + (n % 2 ? 48 : -48), H * .72 - Math.floor(n / 2) * 24, 88, 0, n, q.beams[i].t); }); }
    function line(p, i) { cx.strokeStyle = '#2A1F55'; cx.lineWidth = 14; cx.lineCap = 'butt'; cx.beginPath(); p.forEach(function (a, j) { if (j) cx.lineTo(a[0], a[1]); else cx.moveTo(a[0], a[1]); }); cx.stroke(); cx.strokeStyle = WOOD[i % 7]; cx.lineWidth = 10; cx.stroke(); }
    function posts(B, y) {   /* הסגנון שהילד בחר */
      var n = 9, i, x, len = B.r - B.l; cx.strokeStyle = '#2A1F55'; cx.lineWidth = 3;
      if (o.style === 'hang') { [B.l + len * .22, B.r - len * .22].forEach(function (t) { cx.lineWidth = 8; cx.strokeStyle = '#D9485F'; cx.beginPath(); cx.moveTo(t, H * .82); cx.lineTo(t, B.y - 52); cx.stroke(); }); cx.lineWidth = 3; cx.strokeStyle = '#2A1F55'; cx.beginPath(); for (i = 0; i <= 40; i++) { var u = i / 40; cx[i ? 'lineTo' : 'moveTo'](B.l + len * u, cable(u)); } cx.stroke(); cx.lineWidth = 1.5; for (i = 1; i < 16; i++) { x = B.l + len * i / 16; cx.beginPath(); cx.moveTo(x, cable(i / 16)); cx.lineTo(x, y(x)); cx.stroke(); } }
      else if (o.style === 'arch') { cx.lineWidth = 9; cx.strokeStyle = '#7B8AA5'; cx.beginPath(); cx.moveTo(B.l, H * .74); cx.quadraticCurveTo(W / 2, B.y - 34, B.r, H * .74); cx.stroke(); cx.lineWidth = 4; for (i = 1; i < n; i++) { x = B.l + len * i / n; var v = i / n, ay = H * .74 * (1 - 2 * v * (1 - v)) + (B.y - 34) * 2 * v * (1 - v); if (ay > y(x) + 6) { cx.beginPath(); cx.moveTo(x, y(x)); cx.lineTo(x, ay); cx.stroke(); } } }
      else for (i = 1; i < 5; i++) { x = B.l + len * i / 5; cx.lineWidth = 6; cx.strokeStyle = '#8A5A33'; cx.beginPath(); cx.moveTo(x - 9, H * .86); cx.lineTo(x, y(x)); cx.lineTo(x + 9, H * .86); cx.moveTo(x - 6, H * .72); cx.lineTo(x + 6, H * .72); cx.stroke(); }
      function cable(u) { return u < .22 ? B.y - 4 - 48 * (u / .22) : u > .78 ? B.y - 4 - 48 * ((1 - u) / .22) : B.y - 52 + 38 * (1 - Math.pow((u - .5) / .28, 2)); }
    }
    function bridge(dt) {
      var B = banks(), len = B.r - B.l, tot = len * run.k, grow = clamp(run.t / .8), x0 = B.r, load = null, i, a; run.car = null;
      var go = clamp((run.t - .9) / 1.7);   /* כלי הרכב נוסע מימין לשמאל */
      if (run.r === 'ok') {
        if (run.t > .9) { load = W * .92 - (W * .84) * go; run.car = [load, load > B.r || load < B.l ? B.y : deckY(load, B, load), 0]; if (go >= 1) tell(); }
        var y = function (x) { return deckY(x, B, load); }; if (grow === 1) posts(B, y); x0 = B.r;
        run.parts.forEach(function (b, n) { var w = len * b.v / q.span * grow, p = []; for (i = 0; i <= 12; i++) { a = x0 - w * i / 12; p.push([a, y(a)]); } line(p, n); x0 -= w; });
      } else if (run.r === 'long') {   /* הקצה עולה על הגדה השנייה ונשאר באוויר */
        var tl = Math.min(tot, len * 1.32), an = grow < 1 ? 0 : -.2 * clamp((run.t - .8) * 4); x0 = 0; run.parts.forEach(function (b, n) { var w = tl * b.v / (q.span * run.k) * grow; line([[B.r - x0 * Math.cos(an), B.y + x0 * Math.sin(an)], [B.r - (x0 + w) * Math.cos(an), B.y + (x0 + w) * Math.sin(an)]], n); x0 += w; });
        var f = go < .55 ? go / .55 : 1 - clamp((go - .55) / .45), cX = W * .92 - (W * .92 - B.r + len * .42) * f, dd = Math.max(0, B.r - cX); if (run.t > .9) run.car = [cX, B.y + dd * Math.tan(an), an * (dd ? 1 : 0)]; if (go >= 1) tell();
      } else {
        if (!rope) { rope = []; var N = Math.max(4, Math.round(tot / 12)); for (i = 0; i <= N; i++) rope.push({ x: B.r - tot * i / N, y: B.y, px: B.r - tot * i / N, py: B.y }); rope.d = tot / N; run.drop = false; }
        cX = W * .92 - (W * .84) * go; if (!run.drop && run.t > .9) { run.car = [cX, B.y, 0]; if (cX < B.r - tot * .55) { run.drop = true; run.cx = cX; run.cy = B.y; run.vy = 0; o.tone([420, 330, 240, 170], .08, 'sine'); } }
        if (run.drop) { var g2 = 900 * dt * dt; for (i = 1; i < rope.length; i++) { a = rope[i]; var vx = (a.x - a.px) * .985, vy = (a.y - a.py) * .985; a.px = a.x; a.py = a.y; a.x += vx; a.y += vy + (a.y > H * .8 ? -g2 * .6 : g2); }
          for (var it = 0; it < 14; it++) for (i = 1; i < rope.length; i++) { var p1 = rope[i - 1], p2 = rope[i], dx = p2.x - p1.x, dy = p2.y - p1.y, l = Math.hypot(dx, dy) || 1, m = (l - rope.d) / l; if (i === 1) { p2.x -= dx * m; p2.y -= dy * m; } else { p1.x += dx * m / 2; p1.y += dy * m / 2; p2.x -= dx * m / 2; p2.y -= dy * m / 2; } }
          run.vy += 900 * dt; run.cy = Math.min(H * .8, run.cy + run.vy * dt); if (run.cy >= H * .8 && !run.boat) { run.boat = run.t; setTimeout(tell, 500); } run.car = [run.cx, run.cy + (run.boat ? Math.sin(clock * 5) * 3 : 0), run.boat ? Math.sin(clock * 4) * .12 : -.25]; }
        /* כל חלק מהחבל בצבע של הקורה שלו */
        var at = 0; run.parts.forEach(function (b, n) { var e = Math.min(rope.length - 1, at + Math.max(1, Math.round((rope.length - 1) * b.v / (q.span * run.k)))); if (n === run.parts.length - 1) e = rope.length - 1; if (e > at) line(rope.slice(at, e + 1).map(function (r) { return grow < 1 ? [B.r - (B.r - r.x) * grow, r.y] : [r.x, r.y]; }), n); at = e; });
      }
    }
    function splash() { var t = run.t - run.boat; if (t > .8) return; cx.fillStyle = 'rgba(255,255,255,' + (.9 - t) + ')'; for (var i = 0; i < 9; i++) { var a = -Math.PI * (i + .5) / 9; cx.beginPath(); cx.arc(run.cx + Math.cos(a) * 90 * t, H * .8 + Math.sin(a) * 130 * t + 160 * t * t, 5, 0, 7); cx.fill(); } }
    function car() { var B = banks(), c = run && run.car || [W * .92 - 34, B.y, 0]; cx.save(); cx.translate(c[0], c[1] - 5); cx.rotate(-c[2]); cx.font = '36px serif'; cx.textAlign = 'center'; cx.fillText(o.who, 0, -4 + (run && run.car ? -Math.abs(Math.sin(clock * 14)) * 2 : 0)); cx.restore(); }
    next(); requestAnimationFrame(frame);
    return { stop: function () { dead = true; }, _q: function () { return { q: q, k: k, busy: !!run, stars: stars }; } };
  };
  G.BRIDGE = A;
})(this);
