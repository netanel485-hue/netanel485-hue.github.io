/* סדנת העשרות, כיתה ב׳ — שאלות וזיהוי טעויות, בלי מסך (26/12/2026). נבדק ב-tens-lab/test/logic.test.js
   kind: make בונים מספר, read קוראים מספר מהלוח, calc חיבור או חיסור. fox: השועל אמר תשובה, ובודקים אותו. */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function T(n) { return Math.floor(n / 10); }
  function U(n) { return n % 10; }

  /* תשובה שגויה ← שם הטעות. הראשונה ברשימה קודמת */
  function bugs(t) {
    var o = [], a = t.a, b = t.b;
    function add(k, v) { if (v >= 0 && v !== t.ans && !o.some(function (x) { return x[1] === v; })) o.push([k, v]); }
    if (t.kind === 'read') { if (t.U > 9) { add('concat', +('' + t.T + t.U)); } else add('rev', t.U * 10 + t.T); add('sum', t.T + t.U); }
    if (t.kind === 'calc' && t.op === '+') {
      if (U(a) + U(b) > 9) { add('noCarry', t.ans - 10); add('concat', +('' + (T(a) + T(b)) + (U(a) + U(b)))); } else add('extraTen', t.ans + 10);
      if (b < 10) add('place', a + b * 10); add('op', Math.abs(a - b));
    }
    if (t.kind === 'calc' && t.op === '-') {
      if (U(a) < U(b)) { add('flip', (T(a) - T(b)) * 10 + U(b) - U(a)); add('noLower', t.ans + 10); } else add('lostTen', t.ans - 10);
      add('op', a + b);
    }
    return o;
  }
  function calc(op, L, trap) {
    var small = L === 0 && trap !== 'op', cross = L < 2 || (trap ? trap !== 'extraTen' && trap !== 'lostTen' : rnd() < .65), a, b;
    if (trap === 'extraTen' || trap === 'lostTen') cross = false; if (trap === 'place') small = true;
    a = int(op === '+' ? 14 : 21, op === '+' ? 78 : 96); b = small ? int(3, 9) : int(12, op === '+' ? 98 - a : a - 5);
    if (b < 3 || a < 12 || op === '+' && (a + b > 98 || !U(a) && L < 2)) return null; if (!small && b < 11) return null;
    var c = op === '+' ? U(a) + U(b) > 9 : U(a) < U(b); if (c !== cross) return null;
    if (op === '-') { if (cross && U(b) - U(a) === 5 || a - b < 4) return null; if (L < 2 && !U(a)) return null; }
    return { kind: 'calc', op: op, a: a, b: b, ans: op === '+' ? a + b : a - b, ask: 'num' };
  }
  var MAKE = {
    build: function (L, trap) {
      var over = trap === 'concat' || trap === 'rods' || !trap && L > 0, t = int(2, over ? 7 : 9), u = over ? int(11, 18) : int(1, 9);
      if (t === u || T(u) === t) return null; var read = trap === 'concat' || trap === 'sum' || (trap !== 'rods' && rnd() < .5);
      if (read) return { kind: 'read', T: t, U: u, ans: t * 10 + u, ask: 'num' };
      return { kind: 'make', n: t * 10 + u, rods: over ? t : null, ask: 'board', ans: { T: t, U: u } };
    },
    add: function (L, trap) { return calc('+', L, trap); },
    sub: function (L, trap) { return calc('-', L, trap); },
    fox: function (L, trap) {
      var t = calc(trap === 'flip' || trap === 'noLower' || trap === 'lostTen' ? '-' : trap === 'noCarry' || trap === 'extraTen' || trap === 'place' || trap === 'concat' ? '+' : pick(['+', '-']), L, trap); if (!t) return null;
      var l = bugs(t).filter(function (x) { return trap ? x[0] === trap : x[0] !== 'op' && x[0] !== 'concat' && x[0] !== 'place'; }), w = trap || rnd() < .65 ? l[0] : null; if ((trap || !w) && !l.length) return null;
      t.fox = w ? w[1] : t.ans; t.trap = w ? w[0] : null; t.ask = 'pick'; return t;
    }
  };
  function make(topic, L, trap) {
    for (var i = 0; i < 400; i++) { var t = MAKE[topic](L, trap); if (!t) continue; if (trap && trap !== 'rods' && t.kind !== 'make' && !t.trap && !bugs(t).some(function (x) { return x[0] === trap; })) { if (i < 300) continue; } t.topic = topic; return t; }
    return trap ? make(topic, L) : null;
  }
  function judge(t, v) {
    if (t.ask === 'pick') {
      var wrong = t.fox !== t.ans; if ((v === 'bad') !== wrong) return { ok: false, bug: wrong ? t.trap : 'trust' };
      if (!wrong) return { ok: true }; var q = JSON.parse(JSON.stringify(t)); q.ask = 'num'; return { ok: true, next: q };
    }
    if (t.kind === 'make') {
      var n = v.T * 10 + v.U; if (n === t.n && (t.rods === null || v.T === t.rods)) return { ok: true };
      if (n === t.n) return { ok: false, bug: 'rods', soft: true };
      if (t.n < 100 && v.T === U(t.n) && v.U === T(t.n)) return { ok: false, bug: 'rev' };
      return { ok: false, bug: 'count', soft: true };
    }
    if (v === t.ans) return { ok: true };
    var b = bugs(t).filter(function (x) { return x[1] === v; })[0]; if (b) return { ok: false, bug: b[0] };
    return { ok: false, bug: Math.abs(v - t.ans) <= 2 ? 'count' : 'other', soft: Math.abs(v - t.ans) <= 2 };
  }
  G.TENS = { TOPICS: ['build', 'add', 'sub', 'fox'], make: make, judge: judge, bugs: bugs, T: T, U: U, seed: function (f) { rnd = f; } };
})(typeof window === 'undefined' ? globalThis : window);
