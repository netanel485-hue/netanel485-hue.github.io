/* מעבדת השברים — שאלות וזיהוי טעויות, בלי מסך (26/12/2026). נבדק ב-frac-lab/test/logic.test.js
   make(topic, grade, level, trap) → משימה. judge(task, input) → {ok, bug, soft}. bug הוא שם הטעות, והטקסט שלה ב-text.js.
   נושאים: eq שברים שווים, cmp השוואה, add חיבור וחיסור, mul כפל, name שבר עשרוני ואחוז */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function red(f) { var g = gcd(f[0], f[1]) || 1; return [f[0] / g, f[1] / g]; }
  function same(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function cmp(a, b) { return a[0] * b[1] - b[0] * a[1]; }
  function proper(b) { var n; do n = int(1, b - 1); while (gcd(n, b) > 1); return [n, b]; }
  function clean(x) { return Math.round(x * 1e6) / 1e6; }

  /* ---------- שאלות ---------- */
  var MAKE = {
    /* שלוש צורות: מונה חסר, צמצום */
    eq: function (g, L, trap) {
      if (trap === 'notDone' || trap === 'oneSide' || !trap && L > 0 && rnd() < .5) { var s = proper(pick(g === 4 ? [2, 3, 4, 5] : [2, 3, 4, 5, 6, 8])), m = trap === 'notDone' ? pick([4, 6]) : int(2, L > 1 ? 6 : 4); if (s[1] * m > 36) return null; return { kind: 'simp', a: [s[0] * m, s[1] * m], ask: 'frac', ans: s }; }
      var a = proper(pick(L ? [3, 4, 5, 6] : [2, 3, 4, 5])), k = int(2, L > 1 ? 6 : 4); if (a[1] * k > (g === 4 ? 24 : 36)) return null;
      return { kind: 'top', a: a, D: a[1] * k, k: k, ask: 'num', ans: a[0] * k };
    },
    cmp: function (g, L, trap) {
      var a, b, t = trap || pick(L === 0 ? ['bigDen', 'bigDen', 'bigNums'] : ['bigDen', 'bigNums', 'gap', 'gap', 'same']);
      if (t === 'bigDen') { var n = int(1, L ? 5 : 3); a = [n, int(n + 1, n + 4)]; b = [n, a[1] + int(1, 4)]; }
      else if (t === 'gap') { var p = int(2, 7); a = [p, p + 1]; b = [p + int(1, 3)]; b.push(b[0] + 1); }
      else if (t === 'same') { a = proper(pick([2, 3, 4, 5])); var k = int(2, 4); b = [a[0] * k, a[1] * k]; }
      else { a = proper(int(2, 5)); b = proper(int(a[1] + 1, 10)); if (b[0] <= a[0] || cmp(a, b) <= 0) return null; }
      if (a[1] > 12 || b[1] > 16 || t !== 'same' && !cmp(a, b)) return null;
      if (rnd() < .5) { var x = a; a = b; b = x; }
      return { kind: 'cmp', trap: t, a: a, b: b, ask: 'pick', ans: cmp(a, b) > 0 ? 'a' : cmp(a, b) < 0 ? 'b' : 'eq' };
    },
    add: function (g, L, trap) {
      var a, b, op = L > 0 && rnd() < .4 && trap !== 'addBoth' ? '-' : '+';
      if (g === 4 && L < 2 && trap !== 'noExpand' && trap !== 'oneExpand') { var d = int(3, 10); a = [int(1, d - 1), d]; b = [int(1, d - 1), d]; }
      else if (g === 4 || g === 5 && L === 0) { var q = pick([2, 3, 4, 5]), k = int(2, 3); if (q * k > 12) return null; a = proper(q); b = proper(q * k); }
      else { a = proper(int(2, L > 1 ? 8 : 6)); b = proper(int(2, L > 1 ? 8 : 6)); if (a[1] === b[1] || L > 1 && lcm(a[1], b[1]) > 24) return null; }
      if (lcm(a[1], b[1]) > 24 || same(a, b)) return null;
      if (op === '-' ? cmp(a, b) < 0 : rnd() < .5) { var x = a; a = b; b = x; }
      if (op === '-' && !cmp(a, b)) return null;
      var M = lcm(a[1], b[1]), s = op === '+' ? 1 : -1, r = [a[0] * M / a[1] + s * b[0] * M / b[1], M]; if (r[0] > M && (g === 4 || L === 0)) return null;
      return { kind: 'add', op: op, a: a, b: b, M: M, ask: 'frac', ans: red(r), raw: r };
    },
    mul: function (g, L, trap) {
      var a = proper(pick(L ? [2, 3, 4, 5, 6] : [2, 3, 4])), b = proper(pick(L ? [2, 3, 4, 5, 6] : [2, 3, 4, 5])); if (trap === 'keepDen') b = proper(a[1]); if (trap !== 'keepDen' && a[1] === b[1] && L < 1) return null;
      return { kind: 'mul', a: a, b: b, ask: 'frac', ans: red([a[0] * b[0], a[1] * b[1]]), raw: [a[0] * b[0], a[1] * b[1]] };
    },
    name: function (g, L, trap) {
      var kinds = { glue: ['f2p', 'f2d'], tenth: ['d2p', 'p2d'], longDec: ['dcmp'], point: ['f2d'] }[trap] || (g === 5 ? L ? ['f2d', 'f2p', 'dcmp', 'd2p'] : ['f2d', 'dcmp'] : L ? ['f2p', 'f2d', 'd2p', 'p2d', 'dcmp'] : ['f2p', 'd2p', 'dcmp']), k = pick(kinds), f, p;
      if (k === 'dcmp') { var x = int(2, 8), y = int(11, x * 10 - 5 > 11 ? x * 10 - 5 : 12); if (y % 10 === 0 || y >= x * 10) return null; var u = [x * 10, 100], v = [y, 100], sw = rnd() < .5; return { kind: k, a: sw ? v : u, b: sw ? u : v, da: sw ? y / 100 : x / 10, db: sw ? x / 10 : y / 100, ask: 'pick', ans: sw ? 'b' : 'a', trap: 'longDec' }; }
      if (k === 'f2p' || k === 'f2d') { f = proper(pick(L ? [4, 5, 10, 20, 25] : [2, 4, 5, 10])); p = f[0] * 100 / f[1]; return { kind: k, a: f, p: p, ask: 'dec', unit: k === 'f2p' ? '%' : '', ans: k === 'f2p' ? p : p / 100 }; }
      p = rnd() < .5 || trap === 'tenth' ? pick([1, 2, 3, 4, 5, 6, 7, 8, 9]) * (k === 'd2p' ? pick([1, 10]) : 1) : int(11, 95); if (p % 10 && p > 10 && !L) return null;
      return { kind: k, a: [p, 100], p: p, ask: 'dec', unit: k === 'd2p' ? '%' : '', ans: k === 'd2p' ? p : p / 100 };
    }
  };
  function make(topic, grade, level, trap) {
    for (var i = 0; i < 400; i++) { var t = MAKE[topic](grade, level, trap); if (!t) continue; t.topic = topic; if (trap && !hits(t, trap)) continue; return t; }
    return trap ? make(topic, grade, level) : null;
  }
  /* האם הטעות הזאת בכלל אפשרית בשאלה, ונותנת תשובה אחרת מהנכונה */
  function hits(t, trap) { return t.ask === 'pick' ? t.trap === trap : trap === 'notDone' ? t.kind === 'simp' && gcd(t.a[0], t.a[1]) > 3 : bugs(t).some(function (b) { return b[0] === trap; }); }

  /* ---------- טעויות אפשריות: [שם, התשובה שהן נותנות] ---------- */
  function bugs(t) {
    var a = t.a, b = t.b, o = [], s;
    if (t.kind === 'top') o = [['addSame', a[0] + t.D - a[1]], ['keepTop', a[0]], ['onlyK', t.k]];
    else if (t.kind === 'simp') { for (var k = 2; k <= gcd(a[0], a[1]); k++) if (gcd(a[0], a[1]) % k === 0) o.push(['oneSide', [a[0] / k, a[1]]], ['oneSide', [a[0], a[1] / k]]); for (k = 1; k < a[0]; k++) o.push(['addSame', [a[0] - k, a[1] - k]]); }
    else if (t.kind === 'add') {
      s = t.op === '+' ? 1 : -1; var x = a[0] * t.M / a[1], y = b[0] * t.M / b[1], n = a[0] + s * b[0];
      if (s > 0) o.push(['addBoth', [n, a[1] + b[1]]]); else if (a[1] !== b[1]) o.push(['addBoth', [Math.abs(n), Math.abs(a[1] - b[1])]]);
      if (a[1] !== b[1]) o.push(['noExpand', [n, t.M]], ['noExpand', [n, a[1] * b[1]]], ['oneExpand', [x + s * b[0], t.M]], ['oneExpand', [a[0] + s * y, t.M]], ['pickDen', [n, a[1]]], ['pickDen', [n, b[1]]]);
    } else if (t.kind === 'mul') { o = [['addBoth', [a[0] + b[0], a[1] + b[1]]], ['cross', [a[0] * b[1], a[1] * b[0]]], ['cross', [a[1] * b[0], a[0] * b[1]]], ['addTop', [a[0] + b[0], a[1] * b[1]]]]; if (a[1] === b[1]) o.push(['keepDen', [a[0] * b[0], a[1]]]); }
    else if (t.kind === 'f2p') o = [['glue', +('' + a[0] + a[1])], ['onlyDen', a[1]], ['onlyTop', a[0]]];
    else if (t.kind === 'f2d') o = [['glue', a[0] / Math.pow(10, 1) + a[1] / Math.pow(10, 1 + ('' + a[1]).length)], ['point', +(a[0] + '.' + a[1])], ['onlyDen', a[1] / Math.pow(10, ('' + a[1]).length)]];
    else if (t.kind === 'd2p') o = [['tenth', t.p / 10], ['tenth', t.p * 10]];
    else if (t.kind === 'p2d') o = [['tenth', t.p / 10], ['tenth', t.p / 1000]];
    return o.filter(function (q) { return Array.isArray(q[1]) ? q[1][0] > 0 && q[1][1] > 0 && !same(q[1], t.ans) : q[1] > 0 && clean(q[1]) !== clean(t.ans); });
  }
  /* input: 'a'/'b'/'eq', מספר, או [מונה, מכנה] */
  function judge(t, v) {
    if (t.ask === 'pick') return v === t.ans ? { ok: true } : { ok: false, bug: wrongPick(t, v) };
    if (t.ask === 'num' || t.ask === 'dec') { if (clean(v) === clean(t.ans)) return { ok: true }; }
    else {
      if (!v[1]) return { ok: false, soft: true, bug: 'zero' };
      if (same(v, t.ans)) { if (t.kind === 'simp' && v[1] !== t.ans[1]) return { ok: false, soft: true, bug: 'notDone' }; return { ok: true, more: v[1] !== t.ans[1] }; }
    }
    var l = bugs(t), i;
    for (i = 0; i < l.length; i++) if (t.ask === 'frac' ? l[i][1][0] === v[0] && l[i][1][1] === v[1] : clean(l[i][1]) === clean(v)) return { ok: false, bug: l[i][0] };
    if (t.kind === 'add' || t.kind === 'mul') for (i = 0; i < l.length; i++) if (same(l[i][1], v)) return { ok: false, bug: l[i][0] };
    if (t.ask === 'frac' && t.raw && v[1] === t.raw[1] && Math.abs(v[0] - t.raw[0]) <= 1) return { ok: false, bug: 'count' };
    return { ok: false, bug: 'other' };
  }
  function wrongPick(t, v) {
    if (t.kind === 'dcmp') return v === 'eq' ? 'other' : 'longDec';
    if (v === 'eq') return t.a[1] - t.a[0] === t.b[1] - t.b[0] ? 'gap' : 'other';
    var c = v === 'a' ? t.a : t.b, d = v === 'a' ? t.b : t.a; if (t.ans === 'eq') return 'same';
    return c[0] === d[0] && c[1] > d[1] ? 'bigDen' : c[0] > d[0] && c[1] > d[1] ? 'bigNums' : 'other';
  }
  G.FRAC = { make: make, judge: judge, bugs: bugs, gcd: gcd, lcm: lcm, red: red, same: same, cmp: cmp, clean: clean, seed: function (f) { rnd = f || Math.random; }, TOPICS: { 4: ['eq', 'cmp', 'add'], 5: ['eq', 'cmp', 'add', 'name'], 6: ['eq', 'add', 'mul', 'name'] } };
  if (typeof module !== 'undefined') module.exports = G.FRAC;
})(typeof window !== 'undefined' ? window : globalThis);
