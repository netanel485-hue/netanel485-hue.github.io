/* כפל באריחים, כיתה ג׳ — שאלות וזיהוי טעויות, בלי מסך (26/12/2026). נבדק ב-tiles-lab/test/logic.test.js
   kind: mul לוח של r שורות ו-c טורים. div כמה שורות של c יש ב-n. same איזה תרגיל שווה.
   t.cut: איפה הילד חתך את הלוח. הוא נכנס לזיהוי של "כפלו רק חלק אחד" */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = int(0, i), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  /* החיתוך הכי נוח: 10 כשיש יותר מ־10, 5 כשיש יותר מ־5, אחרת 2 */
  function best(c) { return c > 10 ? 10 : c > 5 ? 5 : 2; }

  function bugs(t) {
    var o = [], r = t.r, c = t.c; function add(k, v) { if (v > 0 && v !== t.ans && !o.some(function (x) { return x[1] === v; })) o.push([k, v]); }
    if (t.kind === 'mul') {
      if (c > 10) { add('digit', r * (1 + c % 10)); add('half', r * 10); add('half', r * (c % 10)); add('glue', +('' + r * 10 + r * (c % 10))); }
      add('near', r * (c - 1)); add('near', r * (c + 1)); add('near', c * (r - 1)); add('near', c * (r + 1)); add('sum', r + c);
      if (t.cut) { add('half', r * t.cut); add('half', r * (c - t.cut)); } add('ten', t.ans - 10); add('ten', t.ans + 10);
    }
    if (t.kind === 'div') { add('swap', c); add('minus', t.n - c); add('near', t.ans - 1); add('near', t.ans + 1); }
    return o;
  }
  var MAKE = {
    split: function (L, trap) {
      var r = L ? int(6, 9) : int(3, 9), c = L > 1 ? pick([8, 9, 11, 12]) : L ? int(6, 9) : int(6, 8); if (L > 1 && trap === undefined && r < 7 && c < 9) return null;
      return { kind: 'mul', r: r, c: c, ans: r * c, ask: 'num' };
    },
    big: function (L) { var r = int(3, L ? 9 : 6), c = L > 1 ? int(16, 24) : L ? int(13, 19) : int(12, 16); if (c === 20) return null; return { kind: 'mul', r: r, c: c, ans: r * c, ask: 'num' }; },
    div: function (L) { var c = L ? int(6, 9) : int(3, 6), q = L > 1 ? int(6, 12) : L ? int(4, 9) : int(3, 8); if (q === c) return null; return { kind: 'div', r: q, c: c, n: q * c, ans: q, ask: 'num' }; },
    same: function (L, trap) {
      var r = int(3, 9), c = int(6, 9), k = pick([2, 3, 4, 5]), way = trap === 'dbl' ? 'dbl' : trap === 'both' || trap === 'mixed' ? 'split' : L > 0 && rnd() < .4 ? 'dbl' : 'split', good, wrong;
      if (k >= c - 1) return null;
      if (way === 'split') { good = [[r, k], [r, c - k]]; if (r === c || r === k || r === c - k) return null; wrong = [['both', [[r, k], [c, c - k]]], ['mixed', [[r, k], [k, c - k]]]]; }
      else { if (r % 2) return null; good = [[r / 2, c * 2]]; wrong = [['dbl', [[r * 2, c * 2]]], ['dbl1', [[r / 2, c]]]]; }
      var val = function (l) { return l.reduce(function (s, x) { return s + x[0] * x[1]; }, 0); };
      if (wrong.some(function (w) { return val(w[1]) === r * c; })) return null;
      return { kind: 'same', way: way, r: r, c: c, k: k, ans: 'ok', ask: 'pick', list: mix([['ok', good]].concat(wrong)), trap: trap || wrong[0][0] };
    }
  };
  function make(topic, L, trap) {
    for (var i = 0; i < 400; i++) { var t = MAKE[topic](L, trap); if (!t) continue; if (trap && t.kind !== 'same' && i < 200 && !bugs(t).some(function (x) { return x[0] === trap; })) continue; t.topic = topic; return t; }
    return trap ? make(topic, L) : null;
  }
  function judge(t, v) {
    if (t.kind === 'same') return v === 'ok' ? { ok: true } : { ok: false, bug: v === 'dbl1' ? 'dbl' : v };
    if (v === t.ans) return { ok: true }; var b = bugs(t).filter(function (x) { return x[1] === v; })[0]; return b ? { ok: false, bug: b[0] } : { ok: false, bug: 'other', soft: Math.abs(v - t.ans) <= 2 };
  }
  G.TILES = { TOPICS: ['split', 'div', 'big', 'same'], make: make, judge: judge, bugs: bugs, best: best };
})(typeof window === 'undefined' ? globalThis : window);
