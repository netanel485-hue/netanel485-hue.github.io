/* HANDS — פעילויות נגיעה בחשבון, כיתה א׳ (24/12/2026).
   HM.mix(math, qs)      מחליף עד 4 מתוך 8 שאלות הסבב בפעילויות
   HM.quiz(q, body)      מציג פעילות בתוך סבב (ניקוד ומטבעות כרגיל)
   HM.learn(host, math)  אותה פעילות במסך הלימוד, בלי ניקוד
   HM.make(math)         משימה אקראית (נתונים בלבד, לבדיקות)
   להסרה: למחוק את hands.js, hands.css והשורות שמסומנות HANDS ב-index.html. */
(function (W) {
  'use strict';
  var D = document;
  function tr(he, en) { return W.T ? W.T(he, en) : he; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(a) { return a[ri(0, a.length - 1)]; }
  function mixUp(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function h(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; }
  function aria(e, t) { e.setAttribute('aria-label', t); return e; }

  /* spoken number words before a feminine noun (קוביות, תמונות, קפיצות) */
  var F = ['אפס', 'אחת', 'שתי', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת־עשרה', 'שתים־עשרה', 'שלוש־עשרה', 'ארבע־עשרה', 'חמש־עשרה', 'שש־עשרה', 'שבע־עשרה', 'שמונה־עשרה', 'תשע־עשרה', 'עשרים'];
  var N = { cube: ['קובייה', 'קוביות', 'cube', 'cubes'], pic: ['תמונה', 'תמונות', 'picture', 'pictures'], jump: ['קפיצה', 'קפיצות', 'jump', 'jumps'] };
  function seen(n, k) { return tr(n === 1 ? N[k][0] + ' אחת' : n + ' ' + N[k][1], n + ' ' + N[k][n === 1 ? 2 : 3]); }
  function said(n, k) { return n === 1 ? N[k][0] + ' אחת' : F[n] + ' ' + N[k][1]; }

  var EM = ['🍎', '🍌', '🍓', '⭐', '🐶', '🌸', '🍪', '⚽', '🦋', '🍇', '🐠', '🌷'];
  var SH = {
    circle: ['העיגולים', 'circles'], square: ['הריבועים', 'squares'], triangle: ['המשולשים', 'triangles'], rect: ['המלבנים', 'rectangles'],
    star: ['הכוכבים', 'stars'], heart: ['הלבבות', 'hearts'], penta: ['המחומשים', 'pentagons'], hexa: ['המשושים', 'hexagons']
  };
  var COL = ['#e74c3c', '#2f80d0', '#e08e0b', '#8e44ad', '#219653', '#d63384'];

  function near(c, max) {
    var out = [c], tries = 0;
    while (out.length < 4 && tries++ < 60) { var v = c + ri(-3, 3); if (v >= 0 && v <= Math.max(max, c + 2) && out.indexOf(v) < 0) out.push(v); }
    return mixUp(out);
  }

  /* ================= tasks (data only) =================
     {act, text (on screen), say (spoken parts: text or audio key), itemKey, ...} */
  var MK = {
    tapcount: function (lo, hi) {
      var n = ri(lo, hi);
      return { act: 'tapcount', n: n, e: one(EM), opts: near(n, hi), text: tr('הקישי על כל תמונה וספרי. כמה יש?', 'Tap every picture and count. How many are there?'), itemKey: 'M:count:' + n };
    },
    give: function (lo, hi, hear) {
      var n = ri(lo, hi);
      return { act: 'give', n: n, frames: hi > 10 ? 2 : 1, hear: hear,
        text: hear ? tr('שימי במסגרת קוביות כמו המספר ששמעת', 'Put in as many cubes as the number you hear') : tr('שימי ' + seen(n, 'cube') + ' במסגרת', 'Put ' + n + (n === 1 ? ' cube' : ' cubes') + ' in the frame'),
        say: hear ? [tr('שימי במסגרת קוביות כמו המספר ששמעת', 'Put in as many cubes as the number you hear'), 'num|' + n] : [tr('שימי ' + said(n, 'cube') + ' במסגרת', 'Put ' + n + (n === 1 ? ' cube' : ' cubes') + ' in the frame')],
        itemKey: (hear ? 'M:hear:' : 'M:count:') + n };
    },
    add: function (max, cross) {
      var a, b;
      if (cross) { a = ri(6, 9); b = ri(11 - a, 9); } else { a = ri(2, max - 1); b = ri(1, Math.min(9, max - a)); }
      return { act: 'add', a: a, b: b, frames: max > 10 ? 2 : 1, opts: near(a + b, max),
        text: tr('יש כבר ' + a + '. הוסיפי עוד ' + b + '. כמה ביחד?', 'There are already ' + a + '. Add ' + b + ' more. How many together?'),
        say: [tr('כמה זה ביחד?', 'How many together?'), 'num|' + a, 'msc|plus', 'num|' + b],
        itemKey: 'M:add:' + a + '+' + b };
    },
    take: function (max) {
      var a = ri(3, max), b = ri(1, Math.min(9, a - 1));
      return { act: 'take', a: a, b: b, e: one(EM), opts: near(a - b, max),
        text: tr('הקישי על ' + seen(b, 'pic') + ' כדי להוריד. כמה נשאר?', 'Tap ' + b + (b === 1 ? ' picture' : ' pictures') + ' to take away. How many are left?'),
        say: [tr('הורידי ' + said(b, 'pic') + '. כמה נשאר?', 'Take away ' + b + '. How many are left?')], itemKey: 'M:sub:' + a + '-' + b };
    },
    jump: function (max, dir) {
      dir = dir || one([1, -1]);
      var b = ri(2, 6), a = dir > 0 ? ri(max > 10 ? 6 : 1, max - b) : ri(b + (max > 10 ? 4 : 0), max);
      return { act: 'jump', a: a, b: b, dir: dir, max: max,
        text: dir > 0 ? tr('הצפרדע על ' + a + '. קפצי איתה ' + seen(b, 'jump') + ' קדימה', 'The frog is on ' + a + '. Jump ' + b + ' forward') : tr('הצפרדע על ' + a + '. קפצי איתה ' + seen(b, 'jump') + ' אחורה', 'The frog is on ' + a + '. Jump ' + b + ' back'),
        say: [dir > 0 ? tr('קפצי עם הצפרדע ' + said(b, 'jump') + ' קדימה', 'Jump ' + b + ' forward with the frog') : tr('קפצי עם הצפרדע ' + said(b, 'jump') + ' אחורה', 'Jump ' + b + ' back with the frog')],
        itemKey: dir > 0 ? 'M:add:' + a + '+' + b : 'M:sub:' + a + '-' + b };
    },
    build: function (lo, hi, hear, tensOnly) {
      var n = tensOnly ? ri(lo / 10, hi / 10) * 10 : ri(lo, hi);
      return { act: 'build', n: n, hear: hear, tensOnly: tensOnly,
        text: hear ? tr('בני את המספר ששמעת', 'Build the number you hear') : tr('בני את המספר ' + n, 'Build the number ' + n),
        say: [hear ? tr('בני את המספר ששמעת', 'Build the number you hear') : tr('בני את המספר', 'Build the number'), 'num|' + n],
        itemKey: (tensOnly ? 'M:hten:' : 'M:hear100:') + n };
    },
    equal: function () {
      var a = ri(4, 10), b = ri(1, a - 2);
      return { act: 'equal', a: a, b: b, text: tr('הוסיפי קוביות כדי ששני המגדלים יהיו שווים', 'Add cubes until both towers are equal'), itemKey: 'M:more:' + a + 'v' + b };
    },
    order: function (lo, hi, run) {
      var v = [], i, s;
      if (run) { s = ri(lo, hi - 3); for (i = 0; i < 4; i++) v.push(s + i); }
      else while (v.length < 3) { s = ri(lo, hi); if (v.indexOf(s) < 0) v.push(s); }
      var ans = v.slice().sort(function (x, y) { return x - y; }), items = v;
      while (items.join() === ans.join()) items = mixUp(v);
      return { act: 'order', items: items, ans: ans, text: tr('סדרי מהקטן לגדול. הקישי קודם על הקטן ביותר', 'Put them in order. Tap the smallest first'),
        itemKey: run ? 'M:next100:' + ans[0] : 'M:' + (hi > 20 ? 'big100:' : 'big:') + ans[2] + 'v' + ans[1] };
    },
    find: function (pool) {
      var t = one(pool), all = Object.keys(SH).filter(function (k) { return k !== t && !(t === 'rect' && k === 'square'); }), k = ri(3, 4), list = [], i;
      for (i = 0; i < k; i++) list.push(t);
      while (list.length < 9) list.push(one(all));
      return { act: 'find', shape: t, k: k, list: mixUp(list).map(function (s) { return { s: s, c: one(COL), z: ri(46, 68), r: s === 'circle' || s === 'heart' ? 0 : ri(-12, 12) }; }),
        text: tr('מצאי את כל ' + SH[t][0], 'Find all the ' + SH[t][1]), itemKey: 'M:shp:' + t };
    },
    poly: function (what) {
      var t = one(['triangle', 'square', 'rect', 'penta', 'hexa']), n = { triangle: 3, square: 4, rect: 4, penta: 5, hexa: 6 }[t];
      return { act: 'poly', what: what, shape: t, n: n, opts: mixUp([3, 4, 5, 6]), c: one(COL),
        text: what === 'corners' ? tr('הקישי על כל הפינות וספרי. כמה פינות יש?', 'Tap every corner and count. How many corners?') : tr('הקישי על כל הצלעות וספרי. כמה צלעות יש?', 'Tap every side and count. How many sides?'),
        itemKey: (what === 'corners' ? 'M:cor:' : 'M:sides:') + t };
    },
    measure: function () {
      var n = ri(3, 10);
      return { act: 'measure', n: n, c: one(COL), text: tr('הניחי קוביות לאורך העיפרון, מתחילתו ועד סופו', 'Put cubes along the pencil, from one end to the other'), itemKey: 'M:lenm:' + n };
    }
  };
  var POOL = {
    count: [['tapcount', 3, 10], ['give', 2, 10]],
    numhear: [['give', 1, 10, true]],
    nums20: [['tapcount', 11, 18], ['give', 11, 20], ['build', 11, 20]],
    add10: [['add', 10], ['jump', 10, 1]],
    sub10: [['take', 10], ['jump', 10, -1]],
    mix20: [['add', 20, true], ['take', 15], ['jump', 20, 1], ['jump', 20, -1]],
    compare: [['equal'], ['order', 1, 20]],
    shapes: [['find', ['circle', 'square', 'triangle', 'rect', 'star', 'heart']]],
    add20: [['add', 20, true], ['jump', 20, 1]],
    sub20: [['take', 18], ['jump', 20, -1]],
    hear100: [['build', 21, 99, true]],
    tens100: [['build', 20, 100, false, true], ['build', 20, 100, true, true]],
    next100: [['order', 21, 100, true]],
    len: [['measure']],
    shapes2: [['poly', 'corners'], ['poly', 'sides'], ['find', ['penta', 'hexa', 'triangle', 'rect']]],
    compare100: [['order', 10, 100]]
  };
  function make(math, i) {
    var p = POOL[math]; if (!p) return null;
    var x = p[(i === undefined ? ri(0, p.length - 1) : i) % p.length], q = MK[x[0]].apply(null, x.slice(1));
    q.type = 'hands'; if (!q.say) q.say = [q.text]; return q;
  }
  function mix(math, qs) {
    if (!POOL[math]) return qs;
    var got = [], keys = {}, i, g, q, off = ri(0, POOL[math].length - 1);
    for (i = 0; i < 4; i++) for (g = 0; g < 12; g++) { q = make(math, i + off); if (!keys[q.itemKey] || g === 11) { keys[q.itemKey] = 1; got.push(q); break; } }
    var rest = qs.filter(function (x) { return !keys[x.itemKey]; }), out = [];
    if (rest.length < 4) rest = qs;
    for (i = 0; i < 4; i++) { out.push(got[i]); if (rest[i]) out.push(rest[i]); }
    return out;
  }

  /* ================= voice ================= */
  function hush() { W.seqToken++; try { if (W.curAudio) W.curAudio.pause(); } catch (e) {} try { W.navTtsStop(); } catch (e) {} }
  function sayAll(list, delay) {
    hush(); var my = W.seqToken;
    function step(i) {
      if (my !== W.seqToken || i >= list.length) return;
      var k = list[i], next = function () { step(i + 1); };
      if (/^(num|msc|shp|min)\|/.test(k) || (W.AUDIO && W.AUDIO[k])) W.speak(k, i ? 150 : 0, next); else W.navSay(k, next, 9000);
    }
    setTimeout(function () { step(0); }, delay || 0);
  }
  function num(n) { hush(); W.speak('num|' + n); }

  /* ================= boards =================
     every board gets (box, q, c):  c.ok()  c.bad(hint)  c.pick(options, answer) */
  function row(cls) { return h('div', 'hm-row' + (cls ? ' ' + cls : '')); }
  function checkBtn(box, fn) {
    var b = h('button', 'hm-check', tr('✓ סיימתי', '✓ Done')); b.onclick = function () { fn(); }; box.appendChild(b); return b;
  }
  function btn(html, label, fn, cls) { var b = h('button', 'hm-btn' + (cls ? ' ' + cls : ''), html); if (label) aria(b, label); b.onclick = fn; return b; }
  function frames(box, k, onTap) {
    var cells = [], wrap = h('div', 'hm-frames');
    for (var f = 0; f < k; f++) {
      var fr = h('div', 'hm-frame');
      for (var i = 0; i < 10; i++) (function (idx) { var c = h('button', 'hm-cell'); aria(c, tr('משבצת ', 'Square ') + (idx + 1)); c.onclick = function () { onTap(idx); }; cells.push(c); fr.appendChild(c); })(f * 10 + i);
      wrap.appendChild(fr);
    }
    box.appendChild(wrap); return cells;
  }
  function eq(box, html) { var e = h('div', 'hm-eq', html); e.dir = 'ltr'; box.appendChild(e); return e; }

  var UI = {
    tapcount: function (box, q, c) {
      var g = h('div', 'hm-objs'), k = 0; box.appendChild(g);
      for (var i = 0; i < q.n; i++) (function () {
        var b = h('button', 'hm-obj', '<span>' + q.e + '</span>'); aria(b, tr('תמונה', 'Picture'));
        b.style.transform = 'translate(' + ri(-3, 3) + 'px,' + ri(-4, 4) + 'px)';
        b.onclick = function () {
          if (b.disabled) return; b.disabled = true; k++; b.classList.add('on'); b.appendChild(h('i', 'hm-badge', String(k))); num(k);
          if (k === q.n) c.pick(q.opts, q.n);
        };
        g.appendChild(b);
      })();
    },
    give: function (box, q, c) {
      var k = 0, tries = 0, cells = frames(box, q.frames, function (i) { if (i < k) k--; else k++; draw(); if (k) num(k); });
      function draw() { cells.forEach(function (x, i) { x.classList.toggle('red', i < k); }); go.disabled = !k; }
      var go = checkBtn(box, function () {
        if (k === q.n) { c.ok(tr('יש ', 'There are ') + q.n + '!'); return; }
        tries++;
        c.bad(tries > 1 ? tr('יש במסגרת ' + k + '. צריך ' + q.n + '.', 'There are ' + k + ' in the frame. We need ' + q.n + '.') : k < q.n ? tr('חסר עוד. הוסיפי.', 'Not enough yet. Add more.') : tr('יש יותר מדי. הקישי על קובייה כדי להוריד.', 'Too many. Tap a cube to take it away.'));
      });
      draw();
    },
    add: function (box, q, c) {
      eq(box, q.a + ' + ' + q.b + ' = <b>?</b>');
      var k = 0, cells = frames(box, q.frames, function () { if (k >= q.b) return; k++; draw(); num(k); if (k === q.b) c.pick(q.opts, q.a + q.b); });
      function draw() { cells.forEach(function (x, i) { x.classList.toggle('red', i < q.a); x.classList.toggle('blue', i >= q.a && i < q.a + k); if (i < q.a) x.disabled = true; }); }
      draw();
    },
    take: function (box, q, c) {
      eq(box, q.a + ' − ' + q.b + ' = <b>?</b>');
      var g = h('div', 'hm-objs'), k = 0; box.appendChild(g);
      for (var i = 0; i < q.a; i++) (function () {
        var b = h('button', 'hm-obj', '<span>' + q.e + '</span>'); aria(b, tr('תמונה', 'Picture'));
        b.onclick = function () { if (k >= q.b || b.disabled) return; b.disabled = true; k++; b.classList.add('gone'); num(k); if (k === q.b) c.pick(q.opts, q.a - q.b); };
        g.appendChild(b);
      })();
    },
    jump: function (box, q, c) {
      var e = eq(box, q.a + (q.dir > 0 ? ' + ' : ' − ') + q.b + ' = <b>?</b>'), end = q.a + q.dir * q.b;
      var lo = Math.max(0, Math.min(q.a, end) - 2), hi = lo + 10; if (hi > q.max) { hi = q.max; lo = hi - 10; }
      var pos = q.a, k = 0, line = h('div', 'hm-line'), t = []; line.dir = 'ltr';
      for (var v = lo; v <= hi; v++) { var x = h('span', 'hm-tick', '<i></i><b>' + v + '</b>'); line.appendChild(x); t.push(x); }
      var frog = h('span', 'hm-frog', '🐸'); line.appendChild(frog); box.appendChild(line);
      var info = h('div', 'hm-info'); box.appendChild(info);
      var r = row(); r.dir = 'ltr'; box.appendChild(r);
      function move(d) { if (pos + d < lo || pos + d > hi) return; pos += d; k = Math.abs(pos - q.a); frog.classList.remove('hop'); void frog.offsetWidth; frog.classList.add('hop'); draw(); num(pos); }
      r.appendChild(btn('⬅ ' + tr('אחורה', 'Back'), '', function () { move(-1); }));
      r.appendChild(btn(tr('קדימה', 'Forward') + ' ➡', '', function () { move(1); }));
      function draw() {
        frog.style.left = ((pos - lo + .5) / 11 * 100) + '%';
        t.forEach(function (x, i) { var n = i + lo; x.classList.toggle('start', n === q.a); x.classList.toggle('path', (n - q.a) * (n - pos) <= 0 && pos !== q.a); });
        info.textContent = tr('קפיצות: ', 'Jumps: ') + k; go.disabled = !k;
      }
      var go = checkBtn(box, function () {
        if (pos === end) { e.innerHTML = q.a + (q.dir > 0 ? ' + ' : ' − ') + q.b + ' = <b>' + end + '</b>'; c.ok(); return; }
        c.bad((pos - q.a) * q.dir < 0 ? (q.dir > 0 ? tr('צריך לקפוץ קדימה, לצד המספרים הגדולים.', 'Jump forward, to the bigger numbers.') : tr('צריך לקפוץ אחורה, לצד המספרים הקטנים.', 'Jump back, to the smaller numbers.'))
          : tr('קפצנו ' + seen(k, 'jump') + '. צריך ' + q.b + '.', 'We made ' + k + (k === 1 ? ' jump' : ' jumps') + '. We need ' + q.b + '.'));
      });
      draw();
    },
    build: function (box, q, c) {
      var T1 = 0, U = 0, tries = 0, area = h('div', 'hm-build'), info = h('div', 'hm-info'); area.dir = 'ltr'; box.appendChild(area); box.appendChild(info);
      var r = row(); box.appendChild(r);
      r.appendChild(btn('<span class="hm-mini rod"></span> ' + tr('עוד עשר', 'Add ten'), '', function () { if (T1 < 10) { T1++; draw(); num(T1 * 10); } }));
      if (!q.tensOnly) r.appendChild(btn('<span class="hm-mini unit"></span> ' + tr('עוד אחת', 'Add one'), '', function () { if (U < 10) { U++; draw(); num(U); } else c.tip(tr('עשר קוביות הן מוט אחד של עשר!', 'Ten cubes make one rod of ten!')); }));
      function draw() {
        area.innerHTML = ''; var a = h('div', 'hm-rods'), b = h('div', 'hm-units'), i;
        for (i = 0; i < T1; i++) a.appendChild(btn('', tr('מוט של עשר, הקישי כדי להוריד', 'Rod of ten, tap to remove'), function () { T1--; draw(); }, 'hm-rod'));
        for (i = 0; i < U; i++) b.appendChild(btn('', tr('קובייה, הקישי כדי להוריד', 'Cube, tap to remove'), function () { U--; draw(); }, 'hm-unit'));
        area.appendChild(a); area.appendChild(b);
        info.textContent = tr('עשרות: ', 'Tens: ') + T1 + (q.tensOnly ? '' : ' · ' + tr('יחידות: ', 'Ones: ') + U); go.disabled = !(T1 + U);
      }
      var go = checkBtn(box, function () {
        var v = T1 * 10 + U, nt = Math.floor(q.n / 10), nu = q.n % 10; tries++;
        if (v === q.n) { c.ok(tr('בנית ', 'You built ') + q.n + '!'); return; }
        c.bad(tries > 1 ? tr('המספר הוא ' + q.n + ': עשרות ' + nt + ', יחידות ' + nu + '.', 'The number is ' + q.n + ': ' + nt + (nt === 1 ? ' ten' : ' tens') + ' and ' + nu + (nu === 1 ? ' one.' : ' ones.'))
          : v < q.n ? tr('המספר שלנו גדול יותר. הוסיפי.', 'Our number is bigger. Add more.') : tr('המספר שלנו קטן יותר. הקישי כדי להוריד.', 'Our number is smaller. Tap to take away.'));
      });
      draw();
    },
    equal: function (box, q, c) {
      var k = q.b, w = h('div', 'hm-towers'); w.dir = 'ltr'; box.appendChild(w);
      var r = row(); box.appendChild(r);
      r.appendChild(btn('➖', tr('להוריד קובייה', 'Take a cube away'), function () { if (k > q.b) { k--; draw(); num(k); } }));
      r.appendChild(btn('➕', tr('להוסיף קובייה', 'Add a cube'), function () { if (k < 12) { k++; draw(); num(k); } }));
      function tower(n, cls) { var t = h('div', 'hm-tower ' + cls), i; for (i = 0; i < n; i++) t.appendChild(h('i', i >= q.b && cls === 'blue' ? 'new' : '')); t.appendChild(h('b', '', String(n))); return t; }
      function draw() { w.innerHTML = ''; w.appendChild(tower(q.a, 'red')); w.appendChild(tower(k, 'blue')); }
      checkBtn(box, function () { if (k === q.a) c.ok(q.a + ' = ' + q.a); else c.bad(k < q.a ? tr('המגדל הכחול עוד נמוך יותר.', 'The blue tower is still shorter.') : tr('המגדל הכחול גבוה יותר.', 'The blue tower is taller.')); });
      draw();
    },
    order: function (box, q, c) {
      var s = row('hm-slots'), g = row('hm-cards'), k = 0; s.dir = g.dir = 'ltr'; box.appendChild(s); box.appendChild(g);
      q.ans.forEach(function () { s.appendChild(h('div', 'hm-slot')); });
      q.items.forEach(function (v) {
        var b = btn(String(v), '', function () {
          if (v === q.ans[k]) { s.children[k].textContent = v; s.children[k].classList.add('on'); b.disabled = true; b.classList.add('used'); k++; if (k === q.ans.length) c.ok(); else num(v); }
          else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); c.bad(k ? tr('מי הקטן ביותר מאלה שנשארו?', 'Which is the smallest of the ones left?') : tr('מי הקטן ביותר?', 'Which is the smallest?')); }
        }, 'hm-card'); g.appendChild(b);
      });
    },
    find: function (box, q, c) {
      var g = h('div', 'hm-find'), left = q.k; box.appendChild(g);
      q.list.forEach(function (x) {
        var b = h('button', 'hm-shape', svg(x.s, x.c, x.z, x.r)); aria(b, tr('צורה', 'Shape'));
        b.onclick = function () {
          if (b.disabled) return;
          if (x.s === q.shape) { b.disabled = true; b.classList.add('on'); left--; num(q.k - left); if (!left) c.ok(); else c.tip(tr('נשאר למצוא: ', 'Left to find: ') + left); }
          else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); c.bad(tr('זו צורה אחרת. חפשי את ', 'That is a different shape. Look for the ') + SH[q.shape][W.EN ? 1 : 0]); }
        };
        g.appendChild(b);
      });
    },
    poly: function (box, q, c) {
      var P = pts(q.shape, 150, 120, 92), k = 0, NS = 'http://www.w3.org/2000/svg', s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 300 235'); s.setAttribute('class', 'hm-poly');
      function mk(tag, at) { var e = D.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); s.appendChild(e); return e; }
      mk('polygon', { points: P.map(function (p) { return p.join(','); }).join(' '), fill: q.c, 'fill-opacity': '.25', stroke: q.c, 'stroke-width': 6, 'stroke-linejoin': 'round' });
      P.forEach(function (p, i) {
        var z = P[(i + 1) % P.length], m = q.what === 'corners' ? p : [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2], side;
        if (q.what === 'sides') side = mk('line', { x1: p[0], y1: p[1], x2: z[0], y2: z[1], stroke: 'transparent', 'stroke-width': 8, 'stroke-linecap': 'round' });
        var dot = mk('circle', { cx: m[0], cy: m[1], r: 16, fill: '#fff', stroke: '#24324a', 'stroke-width': 3 }), txt = mk('text', { x: m[0], y: m[1] + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#fff' });
        var hit = mk('circle', { cx: m[0], cy: m[1], r: 27, fill: 'transparent', tabindex: 0, role: 'button', 'aria-label': q.what === 'corners' ? tr('פינה', 'Corner') : tr('צלע', 'Side') }), used = false;
        function tap() { if (used) return; used = true; k++; dot.setAttribute('fill', '#24324a'); txt.textContent = k; if (side) side.setAttribute('stroke', '#24324a'); num(k); if (k === q.n) c.pick(q.opts, q.n); }
        hit.addEventListener('click', tap); hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
      box.appendChild(s);
    },
    measure: function (box, q, c) {
      var k = 0, w = h('div', 'hm-ruler'); w.dir = 'ltr'; box.appendChild(w);
      var pen = h('div', 'hm-pencil', '<i></i>'); pen.style.cssText = 'width:' + (q.n / 11 * 100) + '%;--pc:' + q.c; w.appendChild(pen);
      var cubes = h('div', 'hm-cubes'); w.appendChild(cubes);
      var r = row(); box.appendChild(r);
      r.appendChild(btn('➖', tr('להוריד קובייה', 'Take a cube away'), function () { if (k) { k--; draw(); if (k) num(k); } }));
      r.appendChild(btn('➕ ' + tr('קובייה', 'Cube'), '', function () { if (k < 11) { k++; draw(); num(k); } }));
      function draw() { cubes.innerHTML = ''; for (var i = 0; i < k; i++) cubes.appendChild(h('i', '', String(i + 1))); go.disabled = !k; }
      var go = checkBtn(box, function () { if (k === q.n) c.ok(tr('אורך העיפרון: ', 'Pencil length: ') + seen(q.n, 'cube')); else c.bad(k < q.n ? tr('עוד לא הגענו לסוף העיפרון.', 'We have not reached the end of the pencil.') : tr('עברנו את סוף העיפרון.', 'We went past the end of the pencil.')); });
      draw();
    }
  };
  function pts(s, x, y, R) {
    if (s === 'square') return [[x - 75, y - 75], [x + 75, y - 75], [x + 75, y + 75], [x - 75, y + 75]];
    if (s === 'rect') return [[x - 110, y - 60], [x + 110, y - 60], [x + 110, y + 60], [x - 110, y + 60]];
    var n = { triangle: 3, penta: 5, hexa: 6 }[s], out = [], i, o = s === 'hexa' ? 0 : -Math.PI / 2;
    for (i = 0; i < n; i++) out.push([Math.round(x + R * Math.cos(o + i * 2 * Math.PI / n)), Math.round(y + (s === 'triangle' ? 15 : 0) + R * Math.sin(o + i * 2 * Math.PI / n))]);
    return out;
  }
  function svg(s, c, z, r) {
    var b;
    if (s === 'circle') b = '<circle cx="50" cy="50" r="42"/>';
    else if (s === 'square') b = '<rect x="12" y="12" width="76" height="76"/>';
    else if (s === 'rect') b = '<rect x="4" y="27" width="92" height="46"/>';
    else if (s === 'heart') b = '<path d="M50 88C10 58 6 34 20 20c12-11 25-5 30 7 5-12 18-18 30-7 14 14 10 38-30 68z"/>';
    else { var p = [], i, n = { triangle: 3, penta: 5, hexa: 6, star: 10 }[s]; for (i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, R = s === 'star' && i % 2 ? 19 : 45; p.push((50 + R * Math.cos(a)).toFixed(1) + ',' + ((s === 'triangle' ? 58 : 50) + R * Math.sin(a)).toFixed(1)); } b = '<polygon points="' + p.join(' ') + '"/>'; }
    return '<svg viewBox="0 0 100 100" width="' + z + '" height="' + z + '" fill="' + c + '" style="transform:rotate(' + r + 'deg)" aria-hidden="true">' + b + '</svg>';
  }

  /* ================= hosts ================= */
  function mount(host, q, onOk, onBad) {
    var box = h('div', 'hm hma-' + q.act), note = h('div', 'hm-note'), end = false; note.setAttribute('role', 'status');
    var c = {
      tip: function (t) { note.className = 'hm-note'; note.textContent = t; },
      bad: function (t, more) { if (end) return; note.className = 'hm-note bad'; note.textContent = t; onBad(t, more); },
      ok: function (t) { if (end) return; end = true; box.classList.add('hm-done'); box.inert = true; note.className = 'hm-note good'; note.textContent = '✓ ' + (t || tr('נכון!', 'Correct!')); onOk(); },
      pick: function (opts, ans) {
        if (box.querySelector('.opts')) return;
        c.tip(tr('ועכשיו בחרי את המספר', 'Now choose the number'));
        var g = h('div', 'opts hm-opts'); g.dir = 'ltr';
        opts.forEach(function (v) {
          var b = h('button', 'opt small', String(v));
          b.onclick = function () {
            if (v === ans) { b.classList.add('right'); var e = box.querySelector('.hm-eq b'); if (e) e.textContent = ans; c.ok(); }
            else { b.classList.add('wrong'); b.disabled = true; c.bad(tr('ספרי שוב, לאט.', 'Count again, slowly.')); }
          };
          g.appendChild(b);
        });
        box.appendChild(g); try { g.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }
    };
    host.appendChild(box); UI[q.act](box, q, c); box.insertBefore(note, box.querySelector('.hm-check')); return c;
  }
  function quiz(q, body) {
    var my = W.round;
    mount(body, q, function () {
      if (W.firstTry) { W.roundScore++; W.recordItem(q, true); } else W.recordItem(q, false);
      if (W.Play) Play.answer(true, W.firstTry);
      hush(); W.praise();
      setTimeout(function () { if (W.round === my && W.round[W.roundIdx] === q && body.offsetParent) W.nextQ(); }, 1700);
    }, function (t, more) { W.firstTry = false; sayAll([t].concat(more || [])); });
    sayAll(q.say, 300);
  }
  function learn(host, math, quiet) {
    var i = 0;
    function next() {
      var q = typeof math === 'function' ? math(i++) : make(math, i++); host.innerHTML = '';
      var top = h('div', 'hm-ltext'), sp = btn('🔊', tr('השמעת ההוראה', 'Hear the instruction'), function () { sayAll(q.say); }, 'hm-spk');
      top.appendChild(h('span', '', q.text)); top.appendChild(sp); host.appendChild(top);
      mount(host, q, function () {
        hush(); W.praise();
        var b = h('button', 'hm-more', tr('🔄 עוד אחת', '🔄 One more')); b.onclick = next; host.appendChild(b);
      }, function (t, more) { sayAll([t].concat(more || [])); });
      if (i > 1 || !quiet) sayAll(q.say, i === 1 ? 500 : 150);
    }
    next();
  }
  W.HM = { mix: mix, quiz: quiz, learn: learn, make: make, say: sayAll, POOL: POOL,
    /* for hands-he.js */ UI: UI, h: h, btn: btn, tr: tr, check: checkBtn, play: sayAll, shake: function (b) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } };
})(window);
