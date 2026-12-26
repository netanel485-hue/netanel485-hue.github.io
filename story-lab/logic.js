/* בעיה הופכת לציור, כיתה ה׳ — הבעיות, הציור הנכון וזיהוי הטעויות, בלי מסך (26/12/2026). נבדק ב-story-lab/test/logic.test.js
   שני שלבים: בונים ציור (ask 'board', ans הוא הציור), ואז מחשבים (ask 'num').
   rel 'diff' או 'times': שתי שורות, אדומה (r) וכחולה (b). ציור: {u: [קטעים שווים באדומה, בכחולה], e: [תוספת באדומה, בכחולה], tag: איפה כתוב המספר הידוע}
   rel 'frac': שורה אחת. ציור: {d: כמה חלקים, k: כמה צבועים, tag}. known ו-find: r / b / sum, או part / rest / all */
(function (G) {
  'use strict';
  var rnd = Math.random;
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function vals(t) { return t.rel === 'frac' ? { all: t.x * t.d, part: t.x * t.k, rest: t.x * (t.d - t.k) } : t.rel === 'times' ? { r: t.x, b: t.x * t.n, sum: t.x * (t.n + 1) } : t.less ? { r: t.x, b: t.x - t.n, sum: 2 * t.x - t.n } : { r: t.x, b: t.x + t.n, sum: 2 * t.x + t.n }; }
  function done(t) {
    var v = vals(t); t.val = v[t.known]; t.num = v[t.find]; t.ask = 'board'; t.ctx = int(0, 3); t.len = 4;
    t.ans = t.rel === 'frac' ? { d: t.d, k: t.k, tag: t.known } : { u: t.rel === 'times' ? [1, t.n] : [1, 1], e: t.rel === 'times' ? [0, 0] : t.less ? [t.n, 0] : [0, t.n], tag: t.known }; return t;
  }
  var MAKE = {
    diff: function (L, trap) {
      var way = trap === 'half' ? 2 : trap === 'lang' ? 1 : trap === 'oneOnly' ? 0 : L > 1 ? pick([1, 2, 2]) : L, less = rnd() < .4, n = int(4, L ? 18 : 12), x = int(n + 6, L ? 70 : 40); if (x % 10 === 0 && rnd() < .7) return null;
      return done(way === 0 ? { rel: 'diff', less: less, n: n, x: x, known: 'r', find: pick(trap ? ['sum'] : ['sum', 'sum', 'b']) } : way === 1 ? { rel: 'diff', less: less, n: n, x: x, known: 'b', find: 'r' } : { rel: 'diff', less: less, n: n, x: x, known: 'sum', find: pick(['r', 'b']) });
    },
    times: function (L, trap) {
      var way = trap === 'parts' ? 2 : trap === 'lang' ? 1 : trap === 'oneOnly' ? 0 : L > 1 ? 2 : L, n = int(2, L ? 5 : 4), x = int(6, L ? 24 : 18);
      return done(way === 0 ? { rel: 'times', n: n, x: x, known: 'r', find: pick(trap ? ['sum'] : ['sum', 'sum', 'b']) } : way === 1 ? { rel: 'times', n: n, x: x, known: 'b', find: 'r' } : { rel: 'times', n: n, x: x, known: 'sum', find: pick(['r', 'b']) });
    },
    frac: function (L, trap) {
      var d = int(3, L ? 8 : 6), k = int(L || trap ? 2 : 1, d - 1), x = int(4, L ? 15 : 12), way = trap === 'unit' ? pick([0, 2]) : trap === 'other' ? 1 : trap === 'whole' ? 2 : L > 1 ? pick([1, 2, 2]) : L; if (gcd(k, d) > 1 || k * 2 === d) return null;
      return done(way === 0 ? { rel: 'frac', d: d, k: k, x: x, known: 'all', find: 'part' } : way === 1 ? { rel: 'frac', d: d, k: k, x: x, known: 'all', find: 'rest' } : { rel: 'frac', d: d, k: k, x: x, known: pick(['part', 'rest']), find: 'all' });
    },
    mix: function (L, trap) { return MAKE[{ half: 'diff', parts: 'times', timesAdd: 'times', addTimes: 'times', unit: 'frac', other: 'frac', whole: 'frac', units: 'frac' }[trap] || pick(['diff', 'times', 'frac'])](Math.max(1, L), trap); }
  };
  /* תשובות שגויות בשלב החישוב */
  function bugs(t) {
    var o = [], v = vals(t), n = t.n, V = t.val; if (t.ask !== 'num') return o;
    function add(k, x) { if (x > 0 && x % 1 === 0 && x < 10000 && x !== t.num && !o.some(function (y) { return y[1] === x; })) o.push([k, x]); }
    if (t.rel === 'diff') { if (t.known !== 'sum' && t.find === 'sum') { add('oneOnly', v.b); add('oneOnly', V + n); add('lang', 2 * V + (t.less ? n : -n)); } if (t.known === 'b' && t.find === 'r') add('lang', V + (t.less ? -n : n)); if (t.known === 'r' && t.find === 'b') add('lang', V + (t.less ? n : -n)); if (t.known === 'sum') { add('swapFind', t.find === 'r' ? v.b : v.r); add('half', V / 2); add('half', V / 2 + n); add('half', V / 2 - n); add('half', V - n); } }
    if (t.rel === 'times') { if (t.known === 'r') { if (t.find === 'sum') add('oneOnly', v.b); add('addTimes', t.find === 'sum' ? 2 * V + n : V + n); } if (t.known === 'b') { add('lang', V * n); add('addTimes', V - n); } if (t.known === 'sum') { add('swapFind', t.find === 'r' ? v.b : v.r); add('parts', V / n); add('parts', V - V / n); } }
    if (t.rel === 'frac') { if (t.find === 'all') { add('unit', t.x); add('whole', V * t.d); add('whole', V + t.d); add('whole', 2 * V); var y = t.known === 'part' ? t.d - t.k : t.k; add('whole', V / y * t.d); add('other', t.known === 'part' ? v.rest : v.part); } else { add('unit', t.x); add('other', t.find === 'part' ? v.rest : v.part); } }
    return o;
  }
  function make(topic, L, trap) {
    for (var i = 0; i < 400; i++) {
      var t = MAKE[topic](L, trap); if (!t) continue;
      if (trap && !/^(revRow|place|timesAdd|units)$/.test(trap) && i < 200) { var q = step2(t); if (!bugs(q).some(function (x) { return x[0] === trap; })) continue; }
      t.topic = topic; return t;
    }
    return trap ? make(topic, L) : null;
  }
  function step2(t) { var q = JSON.parse(JSON.stringify(t)); q.pic = q.ans; q.ans = q.num; q.ask = 'num'; return q; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  function judge(t, v) {
    if (t.ask === 'num') { if (v === t.num) return { ok: true }; var b = bugs(t).filter(function (x) { return x[1] === v; })[0]; return { ok: false, bug: b ? b[0] : 'calc', soft: !b }; }
    var a = t.ans, good;
    if (t.rel === 'frac') { good = v.d === a.d && v.k === a.k; if (!good) return { ok: false, bug: 'units', part: v.d !== a.d ? 'd' : 'k' }; }
    else {
      good = same(v.u, a.u) && same(v.e, a.e);
      if (!good) return { ok: false, bug: same(v.u, [a.u[1], a.u[0]]) && same(v.e, [a.e[1], a.e[0]]) ? 'revRow' : t.rel === 'times' && (v.e[0] || v.e[1]) ? 'timesAdd' : t.rel === 'times' && v.u[1] === t.n + 1 ? 'oneMore' : 'shape', soft: same(v.u, [1, 1]) && !v.e[0] && !v.e[1] };
    }
    if (v.tag !== a.tag) return { ok: false, bug: v.tag ? 'place' : 'noTag', soft: !v.tag };
    return { ok: true, next: step2(t) };
  }
  G.STORY = { TOPICS: ['diff', 'times', 'frac', 'mix'], make: make, judge: judge, bugs: bugs, vals: vals, step2: step2 };
})(typeof window === 'undefined' ? globalThis : window);
