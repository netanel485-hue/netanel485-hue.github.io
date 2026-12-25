/* מעבדת הנפח — המסך (25/12/2026). צריך logic.js, gl.js ו-shared/tr.js */
(function () {
  'use strict';
  var L = window.LAB, KEY = 'lab3dV1', EN = window.TR && TR.en, tr = function (h, e) { return EN ? e : h; };
  var $ = function (id) { return document.getElementById(id); }, cv = $('cv'), g = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { g = GL3(cv); } catch (e) { g = null; }
  if (!g) { document.body.classList.add('no3d'); }
  var M = g && g.M;

  /* ---------- שמירה ---------- */
  var S = { v: 1, dims: [4, 3, 2], found: {}, solved: {} };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) { S.found = o.found || {}; S.solved = o.solved || {}; if (Array.isArray(o.dims) && o.dims.length === 3) S.dims = o.dims.map(function (x) { return Math.max(1, Math.min(L.MAX, x | 0)); }); } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- צבעים ---------- */
  function rgb(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  var LAY = ['#F2A024', '#E4486E', '#2F9E8F', '#3F74E0', '#8A56E8', '#5BAA3C'], LAYC = LAY.map(rgb), WOOD = rgb('#E3AE6B'),
    FACE = ['#3F74E0', '#F2A024', '#E4486E'], FACEC = FACE.map(rgb), DARK = ['#2A5BC4', '#96580A', '#B92C52', '#1F7468', '#6D3BC8', '#3F7A28'];

  /* ---------- מצב הסצנה ---------- */
  var mode = 'build', d = S.dims.slice(), cubes = {}, colorBy = 'layer',
    cur = { yaw: .62, pitch: .5, ex: 0, un: 0, sp: 0, c: [d[0], d[1]], r: 6, at: [0, 1, 0] }, want = { ex: 0, un: 0, sp: 0, yaw: null }, spin = 0, drag = null, raf = 0, last = 0, play = null, labels = [], dimsOn = true;
  function dims() { return d; }
  function setCubes(list, how) {
    var now = performance.now(), next = {}, k = 0;
    list.forEach(function (c) {
      var id = c.join(); next[id] = cubes[id] || { c: c, t: still || how === 'now' ? -1e6 : now + (how === 'fall' ? 25 * k : 45 * (k % 12)) };
      if (!cubes[id]) k++; next[id].hide = false;
    });
    cubes = next; wake();
  }
  function ease(a, b, dt, sp) { var x = a + (b - a) * (1 - Math.exp(-dt * (sp || 7))); return Math.abs(x - b) < .0008 ? b : x; }
  function bounce(p) { if (p >= 1) return 0; var q = 1 - p; return q * q * Math.abs(Math.cos(p * p * 7.5)); }

  /* ---------- ציור ---------- */
  function wake() { if (g && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var dt = Math.max(0, Math.min(.05, (now - last) / 1000)), busy = false; last = now;
    if (play) { play(now); busy = true; }
    ['ex', 'un', 'sp'].forEach(function (k) { var v = still ? want[k] : ease(cur[k], want[k], dt, k === 'un' ? 3.4 : 6); if (v !== cur[k]) busy = true; cur[k] = v; });
    if (want.yaw !== null) { cur.yaw = still ? want.yaw : ease(cur.yaw, want.yaw, dt, 3); if (cur.yaw === want.yaw) want.yaw = null; busy = true; }
    var D = dims(), w = [D[0], D[1]];
    for (var i = 0; i < 2; i++) { var v = still ? w[i] : ease(cur.c[i], w[i], dt, 9); if (v !== cur.c[i]) busy = true; cur.c[i] = v; }
    if (!drag && Math.abs(spin) > .0005) { cur.yaw += spin; spin *= Math.pow(.0002, dt); busy = true; }
    /* כמה מקום הסצנה תופסת */
    var net = mode === 'net', u = cur.un, W = D[0], Z = D[1], H = D[2],
      hx = W / 2 + (net ? H * u : 0) + cur.sp * .7, hz = Z / 2 + (net ? (H + Z / 2) * u : 0) + cur.sp * .7, hy = net ? H * Math.cos(u * Math.PI / 2) + Z * Math.max(0, Math.sin(u * Math.PI)) : H + cur.ex * (H - 1) + cur.sp * 1.4;
    var asp = cv.clientWidth / Math.max(1, cv.clientHeight), fov = .5, vf = asp < 1 ? 2 * Math.atan(Math.tan(fov / 2)) : fov,
      rr = Math.sqrt(hx * hx + hz * hz + hy * hy / 4), T = { r: Math.max(2, rr) * (net ? 1 - .12 * u : 1), at: [0, hy / 2, net ? -Z / 2 * u : 0] };
    var nr = still || !last ? T.r : ease(cur.r, T.r, dt, 6); if (nr !== cur.r) busy = true; cur.r = nr;
    for (i = 0; i < 3; i++) { v = still ? T.at[i] : ease(cur.at[i], T.at[i], dt, 6); if (v !== cur.at[i]) busy = true; cur.at[i] = v; }
    var pitch = cur.pitch + (net ? (1.12 - cur.pitch) * u : 0), half = Math.atan(Math.tan(vf / 2) * Math.min(1, asp)),
      dist = cur.r / Math.sin(half) * 1.1, cp = Math.cos(pitch),
      eye = [cur.at[0] + Math.sin(cur.yaw) * cp * dist, cur.at[1] + Math.sin(pitch) * dist, cur.at[2] + Math.cos(cur.yaw) * cp * dist];
    g.begin();
    if (net) drawNet(); else busy = drawCubes(now) || busy;
    g.end({ eye: eye, at: cur.at, fov: vf, r: cur.r });
    placeLabels();
    if (busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function drawCubes(now) {
    var moving = false;
    for (var id in cubes) {
      var q = cubes[id], c = q.c; if (q.hide) continue;
      var p = (now - q.t) / 620; if (p < 1) moving = true; if (p < 0) continue; p = Math.min(1, p);
      var s = Math.min(1, p * 4) * .975, sx = c[0] < d[0] / 2 ? -1 : 1, sz = c[2] < d[1] / 2 ? -1 : 1, sy = c[1] < d[2] / 2 ? 0 : 1;
      var x = c[0] + .5 - cur.c[0] / 2 + sx * cur.sp * .5, y = c[1] + .5 + c[1] * cur.ex + sy * cur.sp + bounce(p) * 4, z = c[2] + .5 - cur.c[1] / 2 + sz * cur.sp * .5;
      var col = colorBy === 'layer' ? LAYC[c[1] % 6] : colorBy === 'oct' ? LAYC[((sx + 1) / 2 + (sz + 1) + sy * 4 + sy) % 6] : WOOD;
      g.box([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, x, y, z, 1], col);
    }
    return moving;
  }
  var netCenters = [];
  function drawNet() {
    var W = d[0], Z = d[1], H = d[2], a = cur.un * Math.PI / 2, t = .1, m = M;
    function face(mat, nu, nv, col) {
      for (var i = 0; i < nu; i++) for (var j = 0; j < nv; j++) g.box(m.mul(mat, m.mul(m.move(i + .5, 0, j + .5), m.size(.965, t, .965))), col);
      var c = m.point(mat, [nu / 2, 0, nv / 2]); netCenters.push([c[0], c[1], c[2]]);
    }
    netCenters = [];
    var y0 = m.move(0, t / 2, 0);
    face(m.mul(y0, m.move(-W / 2, 0, -Z / 2)), W, Z, FACEC[0]);
    var back = m.mul(y0, m.mul(m.move(-W / 2, 0, -Z / 2), hingeBack(a)));
    face(back, W, H, FACEC[1]);
    face(m.mul(y0, m.mul(m.move(-W / 2, 0, Z / 2), hingeFront(a))), W, H, FACEC[1]);
    face(m.mul(y0, m.mul(m.move(-W / 2, 0, -Z / 2), hingeLeft(a))), H, Z, FACEC[2]);
    face(m.mul(y0, m.mul(m.move(W / 2, 0, -Z / 2), hingeRight(a))), H, Z, FACEC[2]);
    face(m.mul(back, m.mul(m.move(0, 0, H), m.rotX(Math.PI / 2 - a))), W, Z, FACEC[0]);              /* המכסה, מחובר לדופן האחורית */
  }
  /* כל לוח שוכב ב-xz; מסתובב סביב הקצה שלו. a=0 עומד, a=90° שטוח */
  function hingeFront(a) { return M.rotX(-(Math.PI / 2 - a)); }                       /* z+ → y+ */
  function hingeBack(a) { return basis([1, 0, 0], [0, Math.cos(a), -Math.sin(a)]); }  /* v: למעלה → אחורה */
  function hingeRight(a) { return M.rotZ(Math.PI / 2 - a); }                          /* x+ → y+ */
  function hingeLeft(a) { return basis([-Math.sin(a), Math.cos(a), 0], [0, 0, 1]); }  /* u: למעלה → שמאלה */
  function basis(u, v) { var n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]; return [u[0], u[1], u[2], 0, n[0], n[1], n[2], 0, v[0], v[1], v[2], 0, 0, 0, 0, 1]; }

  /* ---------- תוויות מעל הציור ---------- */
  var box = $('labels');
  function setLabels(list) { labels = list; box.innerHTML = ''; list.forEach(function (l) { var b = document.createElement('b'); b.className = l.cls || ''; b.textContent = l.text; if (l.bg) b.style.background = l.bg; box.appendChild(b); l.el = b; }); wake(); }
  function placeLabels() {
    var W = cv.clientWidth, H = cv.clientHeight;
    labels.forEach(function (l) {
      var p = l.at(); if (!p) { l.el.style.opacity = 0; return; }
      var s = g.screen(p), x = Math.max(20, Math.min(W - 20, s[0])), y = Math.max(16, Math.min(H - 16, s[1]));
      l.el.style.opacity = l.show ? l.show() : 1; l.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
    });
  }
  function dimLabels() {
    var o = .42;
    function near(axis) { return axis === 'x' ? (Math.sin(cur.yaw) >= 0 ? 1 : -1) : (Math.cos(cur.yaw) >= 0 ? 1 : -1); }
    return [
      { text: d[0], at: function () { return [0, 0, near('z') * (d[1] / 2 + o)]; } },
      { text: d[1], at: function () { return [near('x') * (d[0] / 2 + o), 0, 0]; } },
      { text: d[2], at: function () { /* הפינה שהכי רחוקה הצידה */
        var a = near('x'), b = near('z'), sx = Math.abs(Math.sin(cur.yaw)) > Math.abs(Math.cos(cur.yaw)) ? a : -a, sz = sx === a ? -b : b;
        return [sx * (d[0] / 2 + o * 1.15), (d[2] + cur.ex * (d[2] - 1)) / 2, sz * (d[1] / 2 + o * 1.15)]; } }
    ];
  }
  function netLabels() {
    var v = [d[0] * d[1], d[0] * d[2], d[1] * d[2]], who = [0, 1, 1, 2, 2, 0];
    return who.map(function (k, i) { return { text: v[k], cls: 'area', bg: DARK[k], at: function () { return netCenters[i]; }, show: function () { return Math.max(0, (cur.un - .55) / .45); } }; });
  }

  /* ---------- טקסט ---------- */
  function say(h) { $('say').innerHTML = h; }
  function eqn(h) { $('eq').innerHTML = h; }
  function col(k, x) { return '<span style="color:' + DARK[k] + '">' + x + '</span>'; }
  function showBuild() {
    eqn('<bdi dir="ltr">' + d[0] + ' × ' + d[1] + ' × ' + d[2] + ' = <b>' + L.vol(d) + '</b></bdi>');
    say(tr('הנפח: <b>' + L.vol(d) + '</b> סמ״ק. כל קובייה היא 1 סמ״ק.', 'Volume: <b>' + L.vol(d) + '</b> cm³. Each cube is 1 cm³.'));
  }
  function showNet() {
    var a = d[0] * d[1], b = d[0] * d[2], c = d[1] * d[2];
    eqn('<bdi dir="ltr">2 × (' + col(0, a) + ' + ' + col(1, b) + ' + ' + col(2, c) + ') = <b>' + L.area(d) + '</b></bdi>');
    say(tr('שטח הפנים: <b>' + L.area(d) + '</b> סמ״ר. לכל פאה יש תאומה.', 'Surface area: <b>' + L.area(d) + '</b> cm². Every face has a twin.'));
  }

  /* ---------- "איך סופרים?" : שורה ← שכבה ← תיבה ---------- */
  var playT = null;
  function stopPlay() { play = null; clearTimeout(playT); for (var id in cubes) cubes[id].hide = false; $('go').disabled = false; }
  function count() {
    stopPlay(); want.ex = 0; $('ex').value = 0; $('go').disabled = true;
    var W = d[0], Z = d[1], H = d[2], t0 = performance.now(), R = still ? 0 : 170, A = W * R + 900, B = A + (Z - 1) * 420 + 1100, C = B + (H - 1) * 620 + 700, stage = -1;
    for (var id in cubes) { var q = cubes[id], c = q.c; q.t = t0 + (c[1] ? B + (c[1] - 1) * 620 + (c[0] + c[2]) * 14 : c[2] ? A + (c[2] - 1) * 420 + c[0] * 22 : c[0] * R); if (still) q.hide = !!(c[1] || c[2]); }
    play = function (now) {
      var t = now - t0, s = t < A ? 0 : t < B ? 1 : t < C ? 2 : 3; if (s === stage) return; stage = s;
      if (still) { for (var id in cubes) { var c = cubes[id].c; cubes[id].hide = s === 0 ? !!(c[1] || c[2]) : s === 1 ? !!c[1] : false; } }
      if (s === 0) { eqn('<bdi dir="ltr">' + W + '</bdi>'); say(tr('שורה אחת: <b>' + W + '</b> קוביות', 'One row: <b>' + W + '</b> cubes')); }
      if (s === 1) { eqn('<bdi dir="ltr">' + W + ' × ' + Z + ' = ' + W * Z + '</bdi>'); say(tr('שכבה אחת, ' + Z + ' שורות: <b>' + W * Z + '</b> קוביות', 'One layer, ' + Z + ' rows: <b>' + W * Z + '</b> cubes')); }
      if (s >= 2) { eqn('<bdi dir="ltr">' + W * Z + ' × ' + H + ' = <b>' + L.vol(d) + '</b></bdi>'); say(tr('מספר השכבות: ' + H + '. ביחד <b>' + L.vol(d) + '</b> קוביות', 'Layers: ' + H + '. Together <b>' + L.vol(d) + '</b> cubes')); }
      if (s === 3) { play = null; $('go').disabled = false; }
    };
    wake();
  }

  /* ---------- מונים ---------- */
  function steps() {
    var n = [tr('אורך', 'Length'), tr('רוחב', 'Width'), tr('גובה', 'Height')]; $('dims').innerHTML = '';
    n.forEach(function (name, i) {
      var r = document.createElement('div'); r.className = 'st'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', name);
      r.innerHTML = '<span>' + name + '</span><div><button aria-label="' + tr('פחות', 'Less') + '">−</button><b>' + d[i] + '</b><button aria-label="' + tr('יותר', 'More') + '">+</button></div>';
      var b = r.querySelectorAll('button'); b[0].disabled = d[i] <= 1; b[1].disabled = d[i] >= L.MAX;
      b[0].onclick = function () { bump(i, -1, 0); }; b[1].onclick = function () { bump(i, 1, 1); }; $('dims').appendChild(r);
    });
  }
  function bump(i, by, bi) {
    stopPlay(); d[i] += by; if (mode !== 'quest') { S.dims = d.slice(); save(); }
    steps(); var b = $('dims').children[i].querySelectorAll('button'), f = b[bi].disabled ? b[1 - bi] : b[bi]; f.focus({ preventScroll: true });
    setCubes(L.boxCubes(d)); refresh();
  }
  function refresh() {
    if (mode === 'build') { showBuild(); setLabels(dimLabels()); }
    else if (mode === 'net') { showNet(); setLabels(netLabels()); }
    else if (quest) quest.change();
  }

  /* ---------- אתגרים ---------- */
  var quest = null, V = 0;
  function vis(o) { ['dims', 'exrow', 'unrow', 'go', 'opts', 'next', 'list'].forEach(function (k) { $(k).hidden = !o[k]; }); }
  function win(k) { S.solved[k] = (S.solved[k] || 0) + 1; save(); }
  function good(h) { say('<span class="ok">✓</span> ' + h); $('next').hidden = false; }
  function answers(list, right, yes, no) {
    var o = $('opts'); o.hidden = false; o.innerHTML = '';
    list.forEach(function (x) {
      var b = document.createElement('button'); b.textContent = x; o.appendChild(b);
      b.onclick = function () { Array.prototype.forEach.call(o.children, function (c) { c.disabled = true; if (c.textContent === String(right)) c.className = 'right'; }); if (x !== right) b.className = 'wrong'; (x === right ? yes : no)(x); };
    });
  }
  var VOLS = [12, 24, 36, 16, 30, 48, 60, 72].filter(function (v) { return L.boxes(v).length > 1; });
  var Q = {
    boxes: { icon: '📦', name: tr('כל התיבות', 'All the boxes'), sub: tr('נפח אחד, כמה צורות?', 'One volume, how many shapes?'), run: function () {
      V = VOLS.find(function (v) { return (S.found[v] || []).length < L.boxes(v).length; }) || VOLS[Math.floor(Math.random() * VOLS.length)];
      var all = L.boxes(V).length; if ((S.found[V] || []).length >= all) S.found[V] = [];
      d = [2, 2, 1]; colorBy = 'layer'; steps(); vis({ dims: 1 }); setCubes(L.boxCubes(d), 'fall');
      eqn(tr('בנו תיבה שהנפח שלה ', 'Build a box with a volume of ') + '<b>' + V + '</b>');
      this.change();
    }, change: function () {
      setLabels(dimLabels()); var all = L.boxes(V).length, f = S.found[V] = S.found[V] || [], v = L.vol(d), k = L.key(d);
      if (v === V && f.indexOf(k) < 0) { f.push(k); save(); if (f.length === all) { win('boxes'); $('dims').hidden = true; good(tr('מצאתם את כל התיבות: ', 'You found all ' + all + ' boxes: ') + '<bdi dir="ltr">' + f.map(function (x) { return x.split('-').join('×'); }).join(', ') + '</bdi>'); }
        else say('<span class="ok">✓</span> ' + tr('מצאתם ' + f.length + ' מתוך ' + all + '. יש עוד תיבה, בצורה אחרת.', 'Found ' + f.length + ' of ' + all + '. There is another box with a different shape.')); return; }
      if (v === V) return say(tr('את התיבה הזאת כבר מצאתם, גם אם היא מסובבת. נמצאו ' + f.length + ' מתוך ' + all + '.', 'You already found this box, even if it is turned. Found ' + f.length + ' of ' + all + '.'));
      say(tr('עכשיו הנפח <b>' + v + '</b>. נמצאו ' + f.length + ' מתוך ' + all + ' תיבות.', 'The volume is now <b>' + v + '</b>. Found ' + f.length + ' of ' + all + ' boxes.'));
    } },
    hidden: { icon: '🙈', name: tr('קוביות מתחבאות', 'Hidden cubes'), sub: tr('כמה יש באמת?', 'How many are there really?'), run: function () {
      var h = L.stack(), n = L.stackCubes(h).length, ly = L.layers(h); d = [h[0].length, h.length, ly.length]; colorBy = 'wood'; want.ex = 0; vis({}); setLabels([]); cubes = {}; setCubes(L.stackCubes(h), 'fall');
      eqn(tr('כמה קוביות יש בערימה?', 'How many cubes are in the pile?')); say(tr('סובבו והסתכלו מכל הכיוונים. אין חורים בפנים.', 'Turn it and look from every side. There are no holes inside.'));
      var me = this;
      function open(right) {
        colorBy = 'layer'; want.ex = 1.15; var D = d.slice(); setLabels(ly.map(function (c, i) { return { text: c, cls: 'area', bg: [DARK[1], DARK[2], DARK[3], DARK[0], DARK[4], DARK[5]][i], at: function () { return [-Math.sign(Math.cos(cur.yaw) || 1) * (D[0] / 2 + .7), i * (1 + cur.ex) + .5, Math.sign(Math.sin(cur.yaw) || 1) * (D[1] / 2 + .7)]; }, show: function () { return Math.min(1, cur.ex); } }; }));
        var sum = '<bdi dir="ltr">' + ly.join(' + ') + ' = ' + n + '</bdi>';
        if (right) { win('hidden'); good(tr('נכון. לפי שכבות: ', 'Correct. By layers: ') + sum); } else { say(tr('יש <b>' + n + '</b>. סופרים לפי שכבות, גם את המוסתרות: ', 'There are <b>' + n + '</b>. Count by layers, hidden ones too: ') + sum); $('next').hidden = false; }
      }
      answers(L.options(h), n, function () { open(true); }, function () { open(false); });
    }, change: function () {} },
    wrap: { icon: '🎁', name: tr('הכי פחות נייר', 'Least paper'), sub: tr('איזו תיבה חוסכת?', 'Which box saves paper?'), run: function () {
      V = [24, 36, 48, 60, 12][(S.solved.wrap || 0) % 5]; d = [L.boxes(V)[0][2], L.boxes(V)[0][1], L.boxes(V)[0][0]]; colorBy = 'layer'; steps(); vis({ dims: 1 }); setCubes(L.boxCubes(d), 'fall');
      eqn(tr('נפח ' + V + ', עם הכי פחות נייר עטיפה', 'Volume ' + V + ', with the least wrapping paper')); this.change();
    }, change: function () {
      setLabels(dimLabels()); var v = L.vol(d), a = L.area(d), m = L.minArea(V);
      if (v !== V) return say(tr('הנפח <b>' + v + '</b>. צריך ' + V + '.', 'The volume is <b>' + v + '</b>. You need ' + V + '.'));
      if (a > m) return say(tr('הנפח נכון. הנייר: <b>' + a + '</b> סמ״ר. אפשר פחות.', 'The volume is right. Paper: <b>' + a + '</b> cm². It can be less.'));
      win('wrap'); $('dims').hidden = true; good(tr('רק <b>' + a + '</b> סמ״ר. ככל שהתיבה דומה יותר לקובייה, צריך פחות נייר.', 'Only <b>' + a + '</b> cm². The closer a box is to a cube, the less paper it needs.'));
    } },
    twice: { icon: '🔎', name: tr('פי 2 בכל צלע', 'Double every side'), sub: tr('כמה יגדל הנפח?', 'How much bigger is the volume?'), run: function () {
      var c = [[2, 1, 1], [3, 1, 2], [2, 2, 1], [3, 2, 1], [1, 1, 1], [2, 3, 2]][(S.solved.twice || 0) % 6], a = L.vol(c); d = c.slice(); colorBy = 'layer'; vis({}); cubes = {}; setCubes(L.boxCubes(d), 'fall'); setLabels(dimLabels());
      eqn(tr('מגדילים כל צלע פי 2', 'Every side becomes 2 times longer')); say(tr('פי כמה יגדל הנפח?', 'How many times bigger will the volume be?'));
      function open(ok) {
        d = c.map(function (x) { return x * 2; }); colorBy = 'oct'; setCubes(L.boxCubes(d), 'fall'); setLabels(dimLabels());
        var t = '<bdi dir="ltr">2 × 2 × 2 = 8</bdi>', w = '<bdi dir="ltr">' + a + ' × 8 = ' + a * 8 + '</bdi>';
        if (ok) { win('twice'); good(tr('נכון, פי 8: ' + t + '. הנפח: ' + w, 'Correct, 8 times: ' + t + '. Volume: ' + w)); }
        else { say(tr('פי <b>8</b>. גדלים בשלושה כיוונים: ' + t + '. הנפח: ' + w, '<b>8</b> times. It grows in three directions: ' + t + '. Volume: ' + w)); $('next').hidden = false; }
        var now = quest; setTimeout(function () { if (quest === now && colorBy === 'oct') { want.sp = 1; setLabels([]); wake(); } }, still ? 0 : 2200);
      }
      answers([2, 4, 6, 8], 8, function () { open(true); }, function () { open(false); });
    }, change: function () {} }
  };
  function list() {
    quest = null; stopPlay(); want.ex = want.sp = 0; vis({ list: 1 }); eqn(tr('במה מתחילים?', 'Where do we start?')); say(''); var o = $('list'); o.innerHTML = '';
    Object.keys(Q).forEach(function (k) { var q = Q[k], b = document.createElement('button'), n = S.solved[k] || 0; b.innerHTML = '<i aria-hidden="true">' + q.icon + '</i><span><b>' + q.name + '</b><small>' + (n ? tr('פתרתם ' + n, 'Solved ' + n) : q.sub) + '</small></span>'; b.onclick = function () { start(k); }; o.appendChild(b); });
    d = [3, 3, 3]; colorBy = 'layer'; setLabels([]); setCubes(L.boxCubes(d));
  }
  function start(k) { stopPlay(); want.ex = want.sp = 0; cur.sp = 0; $('back').hidden = false; quest = Q[k]; $('next').onclick = function () { start(k); }; quest.run(); }
  $('back').onclick = function () { $('back').hidden = true; list(); };

  /* ---------- מעבר בין מצבים ---------- */
  function setMode(m) {
    var mode0 = mode; stopPlay(); mode = m; quest = null; $('back').hidden = true; want.ex = want.sp = 0; $('ex').value = 0; colorBy = 'layer';
    Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m); });
    want.yaw = m !== 'net' && mode0 === 'net' ? Math.round(cur.yaw / 6.2832) * 6.2832 + .62 : null;
    if (m === 'quest') { cur.un = want.un = 0; return list(); }
    d = S.dims.slice(); steps(); setCubes(L.boxCubes(d)); vis(m === 'build' ? { dims: 1, exrow: 1, go: 1 } : { dims: 1, unrow: 1 });
    if (m === 'build') { cur.un = want.un = 0; } else { cur.un = 0; want.un = 0; $('un').value = 0; setTimeout(function () { if (mode === 'net' && want.un === 0) { want.un = 1; $('un').value = 100; want.yaw = Math.round(cur.yaw / 6.2832) * 6.2832 + .14; wake(); } }, still ? 0 : 700); }
    refresh();
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.onclick = function () { setMode(b.getAttribute('data-mode')); }; });
  $('go').onclick = count;
  $('ex').oninput = function () { if (play) { stopPlay(); showBuild(); } want.ex = this.value / 100 * 1.4; wake(); };
  $('un').oninput = function () { want.un = this.value / 100; wake(); };

  /* ---------- סיבוב באצבע ובמקלדת ---------- */
  if (g) {
    cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, e.pointerId]; spin = 0; want.yaw = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} $('hint').hidden = true; wake(); });
    cv.addEventListener('pointermove', function (e) { if (!drag || drag[2] !== e.pointerId) return; var x = e.clientX - drag[0], y = e.clientY - drag[1]; drag[0] = e.clientX; drag[1] = e.clientY; spin = -x * .009; cur.yaw += spin; cur.pitch = Math.max(.08, Math.min(1.45, cur.pitch + y * .008)); wake(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; if (still) spin = 0; wake(); }); });
    cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!k) return; e.preventDefault(); want.yaw = null; cur.yaw += k[0]; cur.pitch = Math.max(.08, Math.min(1.45, cur.pitch + k[1])); wake(); });
    g.onrestore = wake; new ResizeObserver(wake).observe(cv);
  }
  window.LAB3D = { cur: cur, want: want, mode: setMode, start: start, state: function () { return { mode: mode, d: d, n: Object.keys(cubes).length, S: S }; } };
  setMode('build'); if (!still) { cubes = {}; setCubes(L.boxCubes(d), 'fall'); }
})();
