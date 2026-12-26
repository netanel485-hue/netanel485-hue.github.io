/* צעד אחר צעד, כיתה ד׳ — כפל וחילוק ארוך: בניית התרגיל וזיהוי הצעד שבו נפלה הטעות, בלי מסך (26/12/2026). נבדק ב-steps-lab/test/logic.test.js
   תרגיל הוא רשימת תאים לפי סדר החישוב: cells[i] = {r שורה, c טור, v הספרה הנכונה, k סוג הצעד, ...מה שצריך להסבר}.
   סוגים: d ספרה בתוצאה של כפל, c ספרה שזוכרים, l הספרה האחרונה, z האפס של שורת העשרות, s ספרה בחיבור, q ספרה במנה, p ספרה במכפלה של החילוק, m מה שנשאר.
   fixed: ספרות כתובות [שורה, טור, טקסט, אחרי איזה תא הן מופיעות]. lines: קווים [שורה שמעליה הקו, מטור, עד טור] */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function digs(n) { return String(n).split('').map(Number); }

  function row(cells, a, b, r, W, shift, note) {      /* שורת כפל בספרה אחת. note: עם תאים לספרה שזוכרים */
    var x = digs(a).reverse(), c = 0;
    x.forEach(function (d, i) {
      var p = d * b + c; cells.push({ r: r, c: W - 1 - i - shift, v: p % 10, k: 'd', x: d, b: b, add: c });
      if (i < x.length - 1) { if (note) cells.push({ r: 0, c: W - 2 - i, v: Math.floor(p / 10), k: 'c', x: d, b: b, add: c }); } else if (p > 9) cells.push({ r: r, c: W - 2 - i - shift, v: Math.floor(p / 10), k: 'l', x: d, b: b, add: c });
      c = Math.floor(p / 10);
    });
  }
  function put(fixed, n, r, right) { digs(n).reverse().forEach(function (d, i) { fixed.push([r, right - i, String(d)]); }); }
  function mul1(a, b) {
    var n = String(a).length, W = n + 1, t = { kind: 'mul1', a: a, b: b, total: a * b, W: W, H: 4, cells: [], fixed: [], lines: [[3, 0, W]] };
    put(t.fixed, a, 1, W - 1); t.fixed.push([2, W - 1, String(b)], [2, W - 2 - (n > 2 ? 1 : 0), '×']); row(t.cells, a, b, 3, W, 0, true); return t;
  }
  function mul2(a, b) {
    var W = Math.max(4, String(a * b).length), o = b % 10, e = Math.floor(b / 10), t = { kind: 'mul2', a: a, b: b, total: a * b, W: W, H: 5, cells: [], fixed: [], lines: [[2, 0, W], [4, 0, W]] };
    put(t.fixed, a, 0, W - 1); put(t.fixed, b, 1, W - 1); t.fixed.push([1, W - 3, '×'], [3, W - 1 - String(a * e).length - 1, '+']);
    row(t.cells, a, o, 2, W, 0); t.cells.push({ r: 3, c: W - 1, v: 0, k: 'z', e: e }); row(t.cells, a, e, 3, W, 1);
    var p = digs(a * o).reverse(), q = digs(a * e * 10).reverse(), c = 0;
    digs(a * b).reverse().forEach(function (d, i) { var x = p[i] || 0, y = q[i] || 0; t.cells.push({ r: 4, c: W - 1 - i, v: d, k: 's', x: x, y: y, add: c }); c = Math.floor((x + y + c) / 10); });
    if (t.fixed[t.fixed.length - 1][1] < 0) { t.fixed.pop(); } return t;
  }
  function div(n, d) {
    var x = digs(n), i = 0, cur = x[0], t = { kind: 'div', n: n, d: d, total: Math.floor(n / d), rem: n % d, W: x.length + 2, cells: [], fixed: [[1, 0, String(d)]], lines: [] }, r = 2;
    x.forEach(function (v, j) { t.fixed.push([1, j + 2, String(v)]); }); if (cur < d && x.length > 1) cur = cur * 10 + x[++i];
    for (; ; i++) {
      var q = Math.floor(cur / d), p = q * d, m = cur - p; t.cells.push({ r: 0, c: i + 2, v: q, k: 'q', cur: cur, d: d });
      digs(p).forEach(function (v, j, all) { t.cells.push({ r: r, c: i + 2 - (all.length - 1 - j), v: v, k: 'p', q: q, d: d, p: p, one: j === all.length - 1 }); });
      t.fixed.push([r, i + 2 - String(p).length, '−']); t.lines.push([r + 1, i + 2 - Math.max(String(p).length, String(cur).length) + 1, i + 3]); t.cells.push({ r: r + 1, c: i + 2, v: m, k: 'm', cur: cur, p: p, d: d, end: i === x.length - 1 });
      if (i === x.length - 1) break; t.fixed.push([r + 1, i + 3, String(x[i + 1]), t.cells.length - 1]); cur = m * 10 + x[i + 1]; r += 2;
    }
    t.fixed = t.fixed.filter(function (f) { return f[2] !== '−' || f[1] >= 1; }); t.H = r + 2; return t;
  }

  /* הצעד הראשון שהשתבש ← שם הטעות */
  function classify(t, i, v) {
    var x = t.cells[i], w = x.x * x.b, p = w + x.add;
    if (x.k === 'd') return x.add && v === w % 10 ? 'skipCarry' : p > 9 && v === Math.floor(p / 10) ? 'swapDigits' : x.add && v === (x.x + x.add) * x.b % 10 ? 'carryFirst' : v === (x.x + x.b + x.add) % 10 ? 'plus' : 'fact';
    if (x.k === 'c' || x.k === 'l') return v === p % 10 ? 'swapDigits' : x.add && v === Math.floor(w / 10) ? 'skipCarry' : 'fact';
    if (x.k === 'z') return 'shift';
    if (x.k === 's') return x.add && v === (x.x + x.y) % 10 ? 'sumCarry' : 'sum';
    if (x.k === 'q') return v * x.d > x.cur ? 'tooBig' : 'tooSmall';
    return x.k === 'p' ? 'fact' : 'minus';
  }
  function ans(t) { return t.cells.map(function (x) { return x.v; }); }
  /* כל הטעויות עם שם שאפשר לעשות בתרגיל: [שם, איזה תא, איזו ספרה] */
  function bugs(t) {
    if (t.ask === 'board') return []; var o = []; t.cells.forEach(function (x, i) { for (var v = 0; v < 10; v++) if (v !== x.v) o.push([classify(t, i, v), i, v]); });
    return o;
  }
  var MAKE = {
    mul1: function (L) { var a = L > 1 ? (rnd() < .4 ? int(1, 9) * 100 + int(2, 9) : int(236, 989)) : L ? int(124, 689) : int(23, 89), b = L ? int(3, 9) : int(3, 6); if (a % 10 < 2 || a % 10 * b < 10 && L < 2) return null; return mul1(a, b); },
    mul2: function (L) { var a = L ? int(23, L > 1 ? 98 : 67) : int(12, 34), b = L ? int(L > 1 ? 34 : 13, L > 1 ? 89 : 45) : int(12, 25); if (!(a % 10) || b % 10 < 2 || a * b > 9999) return null; return mul2(a, b); },
    div: function (L) { var d = L ? int(3, 9) : int(2, 5), q = L > 1 ? (rnd() < .4 ? int(1, 4) * 100 + int(1, 9) : int(24, 198)) : L ? int(32, 189) : int(12, 29), n = q * d + (L > 1 ? int(0, d - 1) : 0); if (n < 30 || n > 999 || !L && n > 99 || L && n < 100) return null; return div(n, d); },
    spot: function (L, trap) {
      var way = trap === 'tooSmall' ? 'div' : trap ? 'mul1' : pick(['mul1', 'mul1', 'div']), t = MAKE[way](Math.min(L, 1), null), i, x; if (!t) return null; var v = ans(t), l = [];
      if (way === 'mul1') t.cells.forEach(function (x, i) {
        if (x.k !== 'd') return; var w = x.x * x.b, nx = Math.floor(w / 10) === Math.floor((w + x.add) / 10);
        if (x.add && nx && w % 10 !== x.v) l.push([i, w % 10]); if (!trap || trap === 'fact') [-1, 1].forEach(function (s) { var y = x.v + s; if (y > 0 && y < 10 && classify(t, i, y) === 'fact') l.push([i, y]); });
      });
      else { i = t.cells.length - 1; for (var j = i; t.cells[j].k !== 'q'; j--); x = t.cells[j]; if (t.cells[i].v + x.d < 10 && x.v > 1 && String((x.v - 1) * x.d).length === String(x.v * x.d).length) { l.push([j, x.v - 1]); } }
      if (trap) l = l.filter(function (y) { return classify(t, y[0], y[1]) === trap; }); if (!l.length) return null; var z = pick(l); v[z[0]] = z[1];
      if (way === 'div') { var P = String(z[1] * t.d), q = 0; for (j = z[0] + 1; j < t.cells.length - 1; j++) v[j] = +P[q++]; v[t.cells.length - 1] = t.cells[t.cells.length - 1].v + t.d; }
      t.given = v; t.at = z[0]; t.trap = classify(t, z[0], z[1]); t.ask = 'board'; t.ans = z[0]; t.start = -1; return t;
    }
  };
  function make(topic, L, trap) {
    for (var i = 0; i < 600; i++) { var t = MAKE[topic](L, trap); if (!t) continue; if (topic !== 'spot') { t.ask = 'num'; t.fields = t.cells.length; t.len = 1; t.ans = ans(t); if (trap && i < 300 && !bugs(t).some(function (x) { return x[0] === trap; })) continue; } t.topic = topic; return t; }
    return trap ? make(topic, L) : null;
  }
  function judge(t, v) {
    if (t.ask === 'board') return v === t.ans ? { ok: true } : { ok: false, bug: 'spot', at: v };
    for (var i = 0; i < t.ans.length; i++) if (v[i] !== t.ans[i]) return { ok: false, bug: classify(t, i, v[i]), at: i };
    return { ok: true };
  }
  G.STEPS = { TOPICS: ['mul1', 'mul2', 'div', 'spot'], make: make, judge: judge, bugs: bugs, classify: classify, build: { mul1: mul1, mul2: mul2, div: div } };
})(typeof window === 'undefined' ? globalThis : window);
