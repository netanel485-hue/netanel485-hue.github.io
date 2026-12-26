/* אחוזים, יחס וממוצע, כיתה ו׳ — שאלות וזיהוי טעויות, בלי מסך (26/12/2026). נבדק ב-percent-lab/test/logic.test.js
   kind: of כמה הם p% מ־w. whole כמה השלם. what כמה אחוז. off/up מחיר אחרי הנחה או התייקרות. orig המחיר לפני ההנחה.
   share מחלקים N ביחס a:b. scale מגדילים מתכון. avg ממוצע. miss המספר החסר */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function sum(l) { return l.reduce(function (s, x) { return s + x; }, 0); }
  function num(t, ans) { t.ask = 'num'; t.ans = ans; t.len = 4; return t; }

  function pair(L) { var p = L ? pick([5, 15, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80]) : pick([10, 20, 30, 40, 50, 25]), w = pick(L ? [40, 60, 80, 120, 140, 160, 180, 200, 240, 300, 360] : [40, 60, 80, 100, 120, 200]); if (p * w % 100 || w === 100 && L) return null; return [p, w, p * w / 100]; }
  var MAKE = {
    pct: function (L, trap) {
      var x = pair(L); if (!x || x[0] === 50 && L) return null; var way = trap === 'back' ? 'whole' : trap === 'raw' ? 'what' : trap && trap !== 'restPct' ? 'of' : L > 1 ? pick(['whole', 'what', 'of']) : L ? pick(['of', 'what']) : 'of';
      if (way !== 'of' && (x[1] === 100 || x[0] === 50)) return null; return num({ kind: way, p: x[0], w: x[1], v: x[2] }, way === 'of' ? x[2] : way === 'whole' ? x[1] : x[0]);
    },
    price: function (L, trap) {
      var x = pair(L); if (!x || x[0] > 60) return null; var way = trap === 'backOff' ? 'orig' : L > 1 && (!trap && rnd() < .5) ? 'orig' : rnd() < (L ? .6 : .8) ? 'off' : 'up';
      if (way === 'orig' && (x[1] - x[2]) * x[0] % 100 && rnd() < .8) return null; return num({ kind: way, p: x[0], w: x[1], v: x[2] }, way === 'off' ? x[1] - x[2] : way === 'up' ? x[1] + x[2] : x[1]);
    },
    ratio: function (L, trap) {
      var a = int(1, L ? 5 : 3), b = int(2, L ? 7 : 5), u = int(3, L ? 12 : 8), way = trap === 'additive' ? 'scale' : trap ? 'share' : L ? pick(['share', 'scale']) : 'share'; if (a === b || gcd(a, b) > 1) return null;
      if (way === 'share') { var f = pick(['a', 'b']); return num({ kind: 'share', a: a, b: b, u: u, n: (a + b) * u, find: f }, (f === 'a' ? a : b) * u); }
      if (a < 2) return null; u = int(2, L > 1 ? 7 : 4); return num({ kind: 'scale', a: a, b: b, u: u }, b * u);
    },
    avg: function (L, trap) {
      var n = int(3, L ? 5 : 4), l = [], i, m; for (i = 0; i < n; i++) l.push(int(1, 12)); m = sum(l) / n; if (m % 1 || m < 3 || new Set(l).size < 3) return null;
      var miss = trap === 'avgAns' || trap === 'knownAvg' || !trap && L > 1 && rnd() < .6; if (miss) { if (l[n - 1] === m) return null; return num({ kind: 'miss', l: l.slice(0, n - 1), m: m, n: n }, l[n - 1]); } return num({ kind: 'avg', l: l, n: n }, m);
    }
  };
  function bugs(t) {
    var o = [], p = t.p, w = t.w, v = t.v; function add(k, x) { if (x > 0 && Math.abs(x - Math.round(x)) < 1e-9 && x < 10000 && Math.round(x) !== t.ans && !o.some(function (y) { return y[1] === Math.round(x); })) o.push([k, Math.round(x)]); }
    if (t.kind === 'of') { add('rest', w - v); add('minus', w - p); add('divide', w / p); add('ten', v * 10); add('ten', v / 10); }
    if (t.kind === 'whole') { add('back', v * p / 100); add('minus', v + p); add('times', v * p); add('ten', w * 10); add('ten', w / 10); }
    if (t.kind === 'what') { add('raw', v); add('restPct', 100 - p); add('minus', w - v); add('divide', w / v); }
    if (t.kind === 'off') { add('stop', v); add('minus', w - p); add('dir', w + v); }
    if (t.kind === 'up') { add('stop', v); add('minus', w + p); add('dir', w - v); }
    if (t.kind === 'orig') { var c = w - v; add('backOff', c + c * p / 100); add('minus', c + p); add('dir', c - c * p / 100); add('stop', v); }
    if (t.kind === 'share') { var me = t.find === 'a' ? t.a : t.b; add('otherShare', t.n - t.ans); add('divPart', t.n / me); add('half', t.n / 2); add('unit', t.u); }
    if (t.kind === 'scale') { add('additive', t.b + t.a * t.u - t.a); add('unit', t.u); add('sameAmount', t.a * t.u); add('sameAmount', t.b); }
    if (t.kind === 'avg') { var s = sum(t.l), q = t.l.slice().sort(function (a, b) { return a - b; }); add('sumOnly', s); add('count', s / (t.n - 1)); add('count', s / (t.n + 1)); if (t.n % 2) add('middle', q[(t.n - 1) / 2]); add('middle', (q[0] + q[t.n - 1]) / 2); }
    if (t.kind === 'miss') { add('avgAns', t.m); add('knownAvg', sum(t.l) / (t.n - 1)); add('sumOnly', t.m * t.n); add('sumOnly', sum(t.l)); }
    return o;
  }
  function make(topic, L, trap) {
    for (var i = 0; i < 600; i++) { var t = MAKE[topic](L, trap); if (!t) continue; if (trap && i < 400 && !bugs(t).some(function (x) { return x[0] === trap; })) continue; t.topic = topic; return t; }
    return trap ? make(topic, L) : null;
  }
  function judge(t, v) { if (v === t.ans) return { ok: true }; var b = bugs(t).filter(function (x) { return x[1] === v; })[0]; return b ? { ok: false, bug: b[0] } : { ok: false, bug: 'calc', soft: true }; }
  G.PCT = { TOPICS: ['pct', 'price', 'ratio', 'avg'], make: make, judge: judge, bugs: bugs, sum: sum };
})(typeof window === 'undefined' ? globalThis : window);
