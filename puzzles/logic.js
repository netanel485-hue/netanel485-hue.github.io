/* חידות למתקדמים — מחוללי החידות, בלי מסך (26/12/2026). נבדק ב-puzzles/test/logic.test.js, שפותר כל חידה מחדש.
   PUZ.make(grade, topic, level 0..2, index) → חידה. סוגי החידות (type):
   num    תשובה במספר: ans, trap [[טעות, הסבר]]
   fill   משבצות: cells [{r,c,s,v}], syms או num, sol, check(vals) → {ok, bad:[מקומות]}. כל פתרון תקין מתקבל
   target מגיעים למספר: nums, goal, ops
   order  מסדרים לפי רמזים: items, clues [{t, f(סדר)}], ans
   tiles  בונים מילה מאותיות: pool, ans
   pick   בחירה: opts, ans, whyNot
   לכולן: q שאלה, pic ציור, hints שני רמזים, steps הפתרון. */
(function (G) {
  'use strict';
  var TR = G.TR, tr = TR ? TR.tr : function (h) { return h; }, W = G.PUZTEXT || (typeof require !== 'undefined' ? require('./text.js') : null);
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(a) { return a[ri(0, a.length - 1)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function X(s) { return '<bdi dir="ltr" class="ex">' + s + '</bdi>'; }
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function perms(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)); }); }); return o; }
  function range(a, b) { var o = []; for (; a <= b; a++) o.push(a); return o; }
  function eqs(l) { return '<div class="eqs">' + l.map(function (x) { return '<div>' + X(x) + '</div>'; }).join('') + '</div>'; }
  function row(l) { return '<div class="seq" dir="ltr">' + l.map(function (x) { return '<b' + (x === '?' ? ' class="q"' : '') + '>' + x + '</b>'; }).join('') + '</div>'; }

  /* ---------- סדר לפי רמזים (א׳, ב׳, ה׳) ---------- */
  function order(items, kinds, q, dirs, g1) {
    var n = items.length, ans = mix(items), all = [], P = perms(items);
    function at(p, x) { return p.indexOf(x); }
    var before = g1 ? 'לִפְנֵי' : 'לפני', T = {
      before: function (a, b) { return at(ans, a) < at(ans, b) && { t: tr(a + ' ' + before + ' ' + b, a + ' is before ' + b), f: function (p) { return at(p, a) < at(p, b); } }; },
      first: function (a) { return at(ans, a) === 0 && { t: tr(a + (g1 ? ' רִאשׁוֹן' : ' במקום הראשון'), a + ' is first'), f: function (p) { return at(p, a) === 0; } }; },
      last: function (a) { return at(ans, a) === n - 1 && { t: tr(a + (g1 ? ' אַחֲרוֹן' : ' במקום האחרון'), a + ' is last'), f: function (p) { return at(p, a) === n - 1; } }; },
      nofirst: function (a) { return at(ans, a) > 0 && { t: tr(a + (g1 ? ' לֹא רִאשׁוֹן' : ' לא במקום הראשון'), a + ' is not first'), f: function (p) { return at(p, a) > 0; } }; },
      nolast: function (a) { return at(ans, a) < n - 1 && { t: tr(a + (g1 ? ' לֹא אַחֲרוֹן' : ' לא במקום האחרון'), a + ' is not last'), f: function (p) { return at(p, a) < n - 1; } }; },
      right: function (a, b) { return at(ans, b) - at(ans, a) === 1 && { t: tr(a + (g1 ? ' מִיָּד לִפְנֵי ' : ' מיד לפני ') + b, a + ' is right before ' + b), f: function (p) { return at(p, b) - at(p, a) === 1; } }; },
      apart: function (a, b) { return a < b && Math.abs(at(ans, b) - at(ans, a)) > 1 && { t: tr(a + ' ו־' + b + ' לא זה ליד זה', a + ' and ' + b + ' are not next to each other'), f: function (p) { return Math.abs(at(p, b) - at(p, a)) > 1; } }; },
      gap1: function (a, b) { return a < b && Math.abs(at(ans, b) - at(ans, a)) === 2 && { t: tr('יש בדיוק אחד בין ' + a + ' ובין ' + b, 'There is exactly one between ' + a + ' and ' + b), f: function (p) { return Math.abs(at(p, b) - at(p, a)) === 2; } }; },
      gap2: function (a, b) { return a < b && Math.abs(at(ans, b) - at(ans, a)) === 3 && { t: tr('יש בדיוק שניים בין ' + a + ' ובין ' + b, 'There are exactly two between ' + a + ' and ' + b), f: function (p) { return Math.abs(at(p, b) - at(p, a)) === 3; } }; }
    };
    kinds.forEach(function (k) { items.forEach(function (a) { if (T[k].length < 2) { var c = T[k](a); if (c) all.push(c); } else items.forEach(function (b) { if (a !== b) { var c = T[k](a, b); if (c) all.push(c); } }); }); });
    var cl = slim(mix(all), P); if (!cl || cl.length < 2 || cl.length > n + 1) return null;
    return { type: 'order', q: q, items: mix(items), ans: ans, clues: cl, dirs: dirs, steps: [tr('הסדר: ', 'The order: ') + ans.join(' ')].concat([tr('בדקו: כל הרמזים מתקיימים.', 'Check: every clue is true.')]) };
  }
  /* הכי מעט רמזים שמשאירים פתרון אחד */
  function slim(cl, all) {
    function left(l) { return all.filter(function (p) { return l.every(function (c) { return c.f(p); }); }).length; }
    if (left(cl) !== 1) return null;
    var use = [], n = all.length; cl.forEach(function (c) { if (n > 1) { var m = left(use.concat(c)); if (m < n) { use.push(c); n = m; } } });
    for (var i = use.length - 1; i >= 0; i--) { var w = use.slice(0, i).concat(use.slice(i + 1)); if (left(w) === 1) use = w; }
    return use;
  }
  /* מספר סודי לפי רמזים (ב׳, ד׳) */
  function secret(pool, make, lo, hi) {
    for (var z = 0; z < 60; z++) { var n = one(pool), cl = slim(mix(make(n)), pool); if (cl && cl.length >= lo && cl.length <= hi) return { n: n, cl: cl }; }
    return null;
  }
  function clueQ(s, first) {
    var left = s.pool, st = s.cl.map(function (c) { left = left.filter(c.f); return c.t + (left.length > 8 ? '' : ': ' + X(left.join(', '))); });
    return { type: 'num', q: first, pic: '<ul class="clues">' + s.cl.map(function (c) { return '<li>' + c.t + '</li>'; }).join('') + '</ul>', ans: s.n, steps: st.concat(tr('נשאר רק ' + s.n + '.', 'Only ' + s.n + ' is left.')) };
  }
  function digs(n) { return String(n).split('').map(Number); }

  /* ---------- מגיעים למטרה (ג׳, ה׳) ---------- */
  function solve(l, goal, ops, out, steps) {   /* אוסף פתרונות שמשתמשים בכל המספרים; רק תוצאות שלמות וחיוביות */
    if (out.length > 400) return; steps = steps || [];
    if (l.length === 1) { if (l[0] === goal) out.push(steps); return; }
    for (var i = 0; i < l.length; i++) for (var j = 0; j < l.length; j++) if (i !== j) {
      var a = l[i], b = l[j], rest = l.filter(function (_, k) { return k !== i && k !== j; });
      ops.forEach(function (o) { var r = calc(a, o, b); if (r === null || ((o === '+' || o === '×') && i > j)) return; solve(rest.concat(r), goal, ops, out, steps.concat([[a, o, b, r]])); });
    }
  }
  function calc(a, o, b) { var r = o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b && a % b === 0 ? a / b : null; return r === null || r <= 0 ? null : r; }
  function target(nums, goal, ops, ok) {
    var out = []; solve(nums, goal, ops, out); if (!out.length || !ok(out)) return null;
    var s = out[0];
    return { type: 'target', nums: nums, goal: goal, ops: ops, q: tr('הגיעו למספר ' + goal + '. משתמשים בכל המספרים, כל אחד פעם אחת.', 'Reach ' + goal + '. Use every number, each one once.'),
      hints: [tr('חשבו מהסוף: איזה תרגיל אחרון יכול לתת ' + goal + '?', 'Think from the end: which last step can give ' + goal + '?'), tr('אפשר להתחיל כך: ', 'You can start like this: ') + X(s[0][0] + ' ' + s[0][1] + ' ' + s[0][2] + ' = ' + s[0][3])],
      steps: s.map(function (x) { return X(x[0] + ' ' + x[1] + ' ' + x[2] + ' = ' + x[3]); }) };
  }

  /* ---------- משבצות ---------- */
  function latin(n) { var b = range(0, n - 1), r = mix(b), c = mix(b), s = mix(b), o = []; r.forEach(function (y) { c.forEach(function (x) { o.push(s[(x + y) % n]); }); }); return o; }
  function allLatin(n) {
    if (allLatin[n]) return allLatin[n]; var out = [];
    (function go(a) { if (a.length === n * n) { out.push(a.slice()); return; } var i = a.length, r = Math.floor(i / n), c = i % n; for (var v = 0; v < n; v++) { var ok = true, k; for (k = r * n; k < i; k++) if (a[k] === v) ok = false; for (k = c; k < i; k += n) if (a[k] === v) ok = false; if (ok) { a.push(v); go(a); a.pop(); } } })([]);
    return allLatin[n] = out;
  }
  function dupes(vals, lines) { var bad = {}; lines.forEach(function (l) { l.forEach(function (i) { l.forEach(function (j) { if (i !== j && vals[i] === vals[j]) bad[i] = 1; }); }); }); return Object.keys(bad).map(Number); }
  function lines(n) { var o = []; for (var i = 0; i < n; i++) { o.push(range(0, n - 1).map(function (x) { return i * n + x; })); o.push(range(0, n - 1).map(function (x) { return x * n + i; })); } return o; }
  function sumLines(vals, ls, S) { var bad = {}; ls.forEach(function (l) { if (sum(l.map(function (i) { return vals[i]; })) !== S) l.forEach(function (i) { bad[i] = 1; }); }); return Object.keys(bad).map(Number); }
  function res(bad) { return { ok: !bad.length, bad: bad }; }

  /* לבנים: כל לבנה היא סכום השתיים שמתחתיה. סדר התאים: מלמעלה למטה */
  function pyramid(base, show) {
    var rows = [base], r; while (rows[0].length > 1) { r = rows[0]; rows.unshift(r.slice(1).map(function (x, i) { return x + r[i]; })); }
    var n = base.length, sol = [], cells = [], kids = [];
    rows.forEach(function (l, y) { l.forEach(function (v, x) { var i = sol.length; kids.push(y < n - 1 ? [i + y + 1, i + y + 2] : null); cells.push({ r: y + 1, c: n - y + 2 * x, s: 2, v: show.indexOf(i) >= 0 ? v : null }); sol.push(v); }); });
    return { type: 'fill', cols: 2 * n, cells: cells, num: 2, sol: sol, look: 'brick', kids: kids, check: function (v) { var bad = {}; kids.forEach(function (k, i) { if (k && v[i] !== v[k[0]] + v[k[1]]) [i, k[0], k[1]].forEach(function (z) { bad[z] = 1; }); }); return res(Object.keys(bad).map(Number)); } };
  }

  var ANIMALS = ['🐶', '🐱', '🐰', '🐻', '🐵'], FRUIT = ['🍎', '🍌', '🍓', '🍐', '🍒', '🥕'];
  function two() { return mix(FRUIT).slice(0, 3); }
  function spell(word, extra) { var l = word.split(''), p = l.slice(), pool = mix('אבגדהוזחטילמנסעפצקרשת'.split('').filter(function (x) { return l.indexOf(x) < 0; })); return mix(p.concat(pool.slice(0, extra))); }

  var K = {
    /* ================= כיתה א׳ ================= */
    1: {
      scale: function (L) {
        var f = two(), a = ri(2, L ? 6 : 8), b = ri(1, 9), c = ri(1, 9), l, ans, st; if (a === b || b === c || a === c) return null;
        if (L === 0) { l = [f[0] + ' + ' + f[0] + ' = ' + 2 * a, f[0] + ' + ' + f[1] + ' = ' + (a + b)]; ans = b; st = [f[0] + ' = ' + a, a + ' + ' + b + ' = ' + (a + b)]; }
        else if (L === 1) { l = [f[0] + ' + ' + f[0] + ' + ' + f[0] + ' = ' + 3 * a, f[0] + ' + ' + f[1] + ' = ' + (a + b)]; ans = b; st = [a + ' + ' + a + ' + ' + a + ' = ' + 3 * a, f[0] + ' = ' + a, a + ' + ' + b + ' = ' + (a + b)]; }
        else { l = [f[0] + ' + ' + f[0] + ' = ' + 2 * a, f[0] + ' + ' + f[1] + ' = ' + (a + b), f[1] + ' + ' + f[2] + ' = ' + (b + c)]; ans = c; st = [f[0] + ' = ' + a, f[1] + ' = ' + b, f[2] + ' = ' + c]; }
        var ask = L === 2 ? f[2] : f[1];
        return { type: 'num', q: tr('כַּמָּה שָׁוֶה ' + ask + '?', 'How much is ' + ask + '?'), pic: eqs(l), ans: ans, trap: [[a, tr('זֶה ' + f[0] + '. שָׁאֲלוּ עַל ' + ask + '.', 'That is ' + f[0] + '. We asked about ' + ask + '.')]],
          hints: [tr('מַתְחִילִים מֵהַשּׁוּרָה הָרִאשׁוֹנָה.', 'Start from the first line.'), X(f[0] + ' = ' + a)], steps: st.map(X) };
      },
      latin: function (L) {
        var n = L ? 4 : 3, sol = latin(n), all = allLatin(n), S = mix(ANIMALS).slice(0, n), keep = mix(range(0, n * n - 1)), min = [4, 7, 5][L];
        for (var i = 0; i < keep.length && keep.length > min;) { var t = keep.slice(0, i).concat(keep.slice(i + 1)); if (all.filter(function (a) { return t.every(function (k) { return a[k] === sol[k]; }); }).length === 1) keep = t; else i++; }
        if (keep.length > min + 1) return null;
        return { type: 'fill', cols: n, syms: S, sol: sol.map(function (x) { return S[x]; }), cells: sol.map(function (v, k) { return { r: Math.floor(k / n) + 1, c: k % n + 1, v: keep.indexOf(k) >= 0 ? S[v] : null }; }),
          check: function (v) { return res(dupes(v, lines(n))); }, q: tr('בְּכָל שׁוּרָה וּבְכָל טוּר, כָּל חַיָּה פַּעַם אַחַת.', 'Every animal once in each row and each column.'),
          hints: [tr('חַפְּשׂוּ שׁוּרָה אוֹ טוּר שֶׁחָסֵר בָּהֶם רַק אֶחָד.', 'Look for a row or a column with only one missing.'), tr('בְּכָל מִשְׁבֶּצֶת שַׁאֲלוּ: מִי כְּבָר בַּשּׁוּרָה? מִי כְּבָר בַּטּוּר?', 'In each box ask: who is already in the row? Who is already in the column?')], steps: [] };
      },
      next: function (L) {
        var s = [], a, d, i, why, q = tr('מָה הַמִּסְפָּר הַבָּא?', 'What is the next number?');
        if (L === 0) { d = one([2, 3, 5]); a = ri(1, 4); var up = Math.random() < .6; if (!up) a += 5 * d; for (i = 0; i < 6; i++) s.push(a + (up ? 1 : -1) * d * i); why = up ? tr('בְּכָל צַעַד מוֹסִיפִים ' + d + '.', 'Add ' + d + ' each step.') : tr('בְּכָל צַעַד מוֹרִידִים ' + d + '.', 'Take away ' + d + ' each step.'); }
        else if (L === 1) { a = ri(1, 5); s = [a]; for (i = 1; i < 6; i++) s.push(s[i - 1] + i); why = tr('מוֹסִיפִים 1, אַחַר כָּךְ 2, אַחַר כָּךְ 3. בְּכָל פַּעַם עוֹד אֶחָד.', 'Add 1, then 2, then 3. One more each time.'); }
        else { a = ri(1, 4); d = ri(9, 12); var k = ri(1, 2); for (i = 0; i < 7; i++) s.push(i % 2 ? d - (i - 1) / 2 : a + k * i / 2); why = tr('יֵשׁ כָּאן שְׁתֵּי סְדָרוֹת, אַחַת בְּתוֹךְ הַשְּׁנִיָּה. מְדַלְּגִים עַל כָּל מִסְפָּר שֵׁנִי.', 'There are two sequences here, one inside the other. Skip every second number.'); }
        var ans = s.pop();
        return { type: 'num', q: q, pic: row(s.concat('?')), seq: s, ans: ans, hints: [L < 2 ? tr('כַּמָּה הוֹסִיפוּ אוֹ הוֹרִידוּ בְּכָל צַעַד?', 'How much is added or taken away at each step?') : tr('הִסְתַּכְּלוּ רַק עַל הַמִּסְפָּר הָרִאשׁוֹן, הַשְּׁלִישִׁי וְהַחֲמִישִׁי.', 'Look only at the first, third and fifth numbers.'), why], steps: [why, X(s.concat('<b>' + ans + '</b>').join(', '))] };
      },
      queue: function (L) {
        var p = order(mix(ANIMALS).slice(0, L ? 4 : 3), [['before', 'nofirst', 'nolast'], ['before', 'first', 'last', 'nofirst'], ['before', 'right', 'nofirst', 'nolast']][L], tr('מִי עוֹמֵד אֵיפֹה בַּתּוֹר?', 'Who stands where in the line?'), [tr('רִאשׁוֹן', 'first'), tr('אַחֲרוֹן', 'last')], true); if (!p) return null;
        p.hints = [tr('מִי יָכוֹל לִהְיוֹת רִאשׁוֹן? מִי בֶּטַח לֹא?', 'Who can be first? Who cannot?'), tr('הָרִאשׁוֹן בַּתּוֹר הוּא ' + p.ans[0], 'The first in line is ' + p.ans[0])]; return p;
      },
      word: function (L) {
        var last = L === 2, M = last ? W.LAST : W.FIRST, w = one(W.SECRET[L]), used = {}, pics = w.split('').map(function (c) { var o = M[c].filter(function (x) { return !used[x[0]]; }); var x = one(o.length ? o : M[c]); used[x[0]] = 1; return x; });
        return { type: 'tiles', ans: w, pool: spell(w, 3), pic: '<div class="pics">' + pics.map(function (x) { return '<b>' + x[0] + '</b>'; }).join('') + '</div>', names: pics.map(function (x) { return x[1]; }),
          q: last ? 'לוֹקְחִים רַק אֶת הָאוֹת <b>הָאַחֲרוֹנָה</b> שֶׁל כָּל צִיּוּר. אֵיזוֹ מִלָּה יָצְאָה?' : 'לוֹקְחִים רַק אֶת הָאוֹת <b>הָרִאשׁוֹנָה</b> שֶׁל כָּל צִיּוּר. אֵיזוֹ מִלָּה יָצְאָה?',
          hints: ['אִמְרוּ בְּקוֹל אֶת הַשֵּׁם שֶׁל כָּל צִיּוּר.', 'הַצִּיּוּרִים: ' + pics.map(function (x) { return x[1]; }).join(', ')], steps: pics.map(function (x, i) { return x[0] + ' ' + x[1] + ': ' + w[i]; }).concat('<b>' + w + '</b>') };
      },
      bricks: function (L) {
        var b = L < 2 ? [ri(1, 6), ri(1, 5), ri(1, 6)] : [ri(1, 4), ri(1, 2), ri(1, 2), ri(1, 4)], p = pyramid(b, L === 0 ? one([[1, 3, 5], [0, 1, 3], [0, 2, 5]]) : L === 1 ? [0, 3, 5] : [1, 4, 6, 9]);
        p.q = tr('שְׁתֵּי לְבֵנִים שֶׁזּוֹ לְיַד זוֹ שָׁווֹת בְּיַחַד לַלְּבֵנָה שֶׁמֵּעֲלֵיהֶן.', 'Two bricks side by side add up to the brick above them.');
        p.hints = L === 1 ? [tr('הַלְּבֵנָה הָאֶמְצָעִית לְמַטָּה נִסְפֶּרֶת פַּעֲמַיִם.', 'The middle brick at the bottom is counted twice.'), tr('בָּאֶמְצַע לְמַטָּה יֵשׁ ' + b[1] + '.', 'The middle one at the bottom is ' + b[1] + '.')] : [tr('חַפְּשׂוּ שָׁלוֹשׁ לְבֵנִים שֶׁשְּׁתַּיִם מֵהֶן יְדוּעוֹת.', 'Look for three bricks where two are known.'), tr('אֶפְשָׁר גַּם לִירוֹד: הַלְּבֵנָה לְמַעְלָה פָּחוֹת אַחַת לְמַטָּה.', 'You can also go down: the top brick minus one below.')];
        p.steps = []; return p;
      }
    },

    /* ================= כיתה ב׳ ================= */
    2: {
      scale: function (L) {
        var f = two(), v = mix(range(2, 15)).slice(0, 3), a = v[0], b = v[1], c = v[2];
        if (L === 0) return { type: 'num', q: tr('כמה שווה ' + f[1] + '?', 'How much is ' + f[1] + '?'), pic: eqs([f[0] + ' + ' + f[1] + ' = ' + (a + b), f[0] + ' + ' + f[0] + ' + ' + f[1] + ' = ' + (2 * a + b)]), ans: b, trap: [[a, tr('זה ' + f[0] + '. שאלו על ' + f[1] + '.', 'That is ' + f[0] + '. We asked about ' + f[1] + '.')]], hints: [tr('מה נוסף בשורה השנייה?', 'What was added in the second line?'), X(f[0] + ' = ' + a)], steps: [X(2 * a + b + ' − ' + (a + b) + ' = ' + a) + ', ' + X(f[0] + ' = ' + a), X(a + b + ' − ' + a + ' = ' + b)] };
        var s = a + b + c, pic = eqs([f[0] + ' + ' + f[1] + ' = ' + (a + b), f[1] + ' + ' + f[2] + ' = ' + (b + c), f[0] + ' + ' + f[2] + ' = ' + (a + c)]), st = [tr('מחברים את כל השורות: ', 'Add all the lines: ') + X((a + b) + ' + ' + (b + c) + ' + ' + (a + c) + ' = ' + 2 * s), tr('כל פרי נספר פעמיים, ולכן שלושתם יחד הם חצי: ', 'Each fruit is counted twice, so all three are half: ') + X('' + s)];
        if (L === 1) return { type: 'num', q: tr('כמה שווים שלושתם ביחד? ', 'How much are all three together? ') + X(f.join(' + ')), pic: pic, ans: s, trap: [[2 * s, tr('חיברתם את כל השורות. כמה פעמים כל פרי נספר?', 'You added all the lines. How many times is each fruit counted?')]], hints: [tr('חברו את שלוש השורות. כמה פעמים מופיע כל פרי?', 'Add the three lines. How many times does each fruit appear?'), tr('כל פרי מופיע פעמיים. צריך חצי.', 'Each fruit appears twice. You need half.')], steps: st };
        return { type: 'num', q: tr('כמה שווה ' + f[0] + '?', 'How much is ' + f[0] + '?'), pic: pic, ans: a, trap: [[b, tr('זה ' + f[1] + '.', 'That is ' + f[1] + '.')], [c, tr('זה ' + f[2] + '.', 'That is ' + f[2] + '.')]], hints: [tr('קודם גלו כמה שווים שלושתם ביחד.', 'First find how much all three are together.'), tr('שלושתם ביחד הם ' + s + '.', 'All three together are ' + s + '.')], steps: st.concat(X(s + ' − ' + (b + c) + ' = ' + a)) };
      },
      who: function (L) {
        var pool = range(10, 99), s = secret(pool, function (n) {
          var d = digs(n), t = d[0], u = d[1], lo = Math.floor(n / 10) * 10 - 10, o = [
            { t: n % 2 ? tr('אני אי־זוגי', 'I am odd') : tr('אני זוגי', 'I am even'), f: function (x) { return x % 2 === n % 2; } },
            { t: tr('סכום הספרות שלי הוא ' + (t + u), 'My digits add up to ' + (t + u)), f: function (x) { return sum(digs(x)) === t + u; } }];
          if (lo >= 10 && lo + 30 < 100) o.push({ t: tr('אני גדול מ־' + lo + ' וקטן מ־' + (lo + 30), 'I am more than ' + lo + ' and less than ' + (lo + 30)), f: function (x) { return x > lo && x < lo + 30; } });
          if (t !== u) o.push({ t: t > u ? tr('ספרת העשרות שלי גדולה מספרת היחידות', 'My tens digit is greater than my ones digit') : tr('ספרת היחידות שלי גדולה מספרת העשרות', 'My ones digit is greater than my tens digit'), f: function (x) { var e = digs(x); return t > u ? e[0] > e[1] : e[1] > e[0]; } });
          if (L && t !== u) o.push({ t: tr('ההפרש בין הספרות שלי הוא ' + Math.abs(t - u), 'The difference between my digits is ' + Math.abs(t - u)), f: function (x) { var e = digs(x); return Math.abs(e[0] - e[1]) === Math.abs(t - u); } });
          if (L === 2) { o.splice(2, 1); if (n % 3 === 0) o.push({ t: tr('מגיעים אליי כשסופרים בקפיצות של 3', 'You reach me when counting by 3s'), f: function (x) { return x % 3 === 0; } }); }
          return o;
        }, L ? 3 : 2, 4);
        if (!s) return null; s.pool = pool; var q = clueQ(s, tr('אני מספר דו־ספרתי. מי אני?', 'I am a two-digit number. Who am I?'));
        q.hints = [tr('התחילו מהרמז שמשאיר הכי מעט מספרים, ורשמו אותם.', 'Start from the clue that leaves the fewest numbers, and write them down.'), tr('ספרת העשרות שלי היא ' + digs(s.n)[0] + '.', 'My tens digit is ' + digs(s.n)[0] + '.')]; return q;
      },
      signs: function (L) {
        var k = L + 3, a, s, r, i, out = 0; a = []; for (i = 0; i < k; i++) a.push(ri(2, L ? 15 : 12)); a[0] += 8; s = []; r = a[0];
        for (i = 1; i < k; i++) { s.push(Math.random() < .5 ? '+' : '−'); r += (s[i - 1] === '+' ? 1 : -1) * a[i]; if (r < 1) return null; }
        if (s.indexOf('+') < 0 || s.indexOf('−') < 0) return null;
        function val(v) { return a.slice(1).reduce(function (t, x, j) { return t + (v[j] === '+' ? x : -x); }, a[0]); }
        for (i = 0; i < 1 << k - 1; i++) if (val(s.map(function (_, j) { return i >> j & 1 ? '+' : '−'; })) === r) out++; if (out > 2) return null;
        var all = sum(a);
        return { type: 'fill', cells: s.map(function (_, j) { return { r: 1, c: j + 1, v: null }; }), line: a, end: r, syms: ['+', '−'], sol: s, look: 'line', check: function (v) { return res(val(v) === r ? [] : range(0, v.length - 1)); }, say: function (v) { return tr('יצא ' + val(v) + '. צריך ' + r + '.', 'You got ' + val(v) + '. You need ' + r + '.'); },
          q: tr('שימו + או − בכל ריבוע, כדי שהתרגיל יהיה נכון.', 'Put + or − in each box to make it true.'), hints: [tr('נסו קודם רק חיבור. בכמה זה גדול מדי?', 'Try only plus first. By how much is it too big?'), tr('חיבור של הכול נותן ' + all + '. המספרים שמחסרים שווים ביחד ' + (all - r) / 2 + '.', 'Adding everything gives ' + all + '. The numbers you subtract add up to ' + (all - r) / 2 + '.')], steps: [] };
      },
      tri: function (L) {
        /* 0 למעלה, 1 2 באמצע, 3 4 5 למטה. צלעות: 0-1-3, 0-2-5, 3-4-5 */
        var ls = [[0, 1, 3], [0, 2, 5], [3, 4, 5]], good = perms(range(1, 6)).filter(function (p) { var s = p[0] + p[1] + p[3]; return p[0] + p[2] + p[5] === s && p[3] + p[4] + p[5] === s; }), p = one(good), S = p[0] + p[1] + p[3], show = [[0, 3], [one([1, 2, 4])], []][L], pos = [[1, 3], [2, 2], [2, 4], [3, 1], [3, 3], [3, 5]];
        return { type: 'fill', cols: 5, look: 'ball', syms: range(1, 6), sol: p, S: S, cells: p.map(function (v, i) { return { r: pos[i][0], c: pos[i][1], v: show.indexOf(i) >= 0 ? v : null }; }), check: function (v) { var b = dupes(v, [range(0, 5)]); return res(b.length ? b : sumLines(v, ls, S)); },
          q: tr('שימו את 1 עד 6, כל אחד פעם אחת. בכל צלע הסכום הוא ' + S + '.', 'Place 1 to 6, each one once. Every side adds up to ' + S + '.'), hints: [tr('הפינות נספרות בשתי צלעות. התחילו מהן.', 'The corners count on two sides. Start with them.'), tr('בפינות נמצאים ' + X([p[0], p[3], p[5]].sort().join(', ')) + '.', 'The corners are ' + X([p[0], p[3], p[5]].sort().join(', ')) + '.')], steps: [] };
      },
      queue: function (L) {
        var p = order(mix(ANIMALS).slice(0, L ? 5 : 4), [['before', 'right', 'apart', 'nolast'], ['before', 'right', 'apart', 'gap1'], ['apart', 'gap1', 'gap2', 'before', 'nofirst']][L], tr('סדרו את התור לפי הרמזים.', 'Put the line in order by the clues.'), [tr('ראשון', 'first'), tr('אחרון', 'last')]); if (!p) return null;
        p.hints = [tr('נסו סידור אחד, ובדקו כל רמז לפי הסדר.', 'Try one order, and check each clue in turn.'), tr('הראשון בתור הוא ' + p.ans[0] + '.', 'The first in line is ' + p.ans[0] + '.')]; return p;
      },
      riddle: function (L, i) { var r = W.RIDDLES[i % W.RIDDLES.length]; return { type: 'tiles', q: r[0], ans: r[1], pool: spell(r[1], 3), hints: [r[2], 'המילה מתחילה באות ' + r[1][0] + '.'], steps: ['<b>' + r[1] + '</b>: ' + r[3]] }; }
    },

    /* ================= כיתה ג׳ ================= */
    3: {
      magic: function (L) {
        var B = one([[2, 7, 6, 9, 5, 1, 4, 3, 8], [4, 9, 2, 3, 5, 7, 8, 1, 6], [6, 1, 8, 7, 5, 3, 2, 9, 4], [8, 3, 4, 1, 5, 9, 6, 7, 2], [2, 9, 4, 7, 5, 3, 6, 1, 8]]), k = ri(1, L + 1), c = ri(0, 4 + 4 * L), p = B.map(function (x) { return x * k + c; }), S = 3 * p[4], show = [[0, 1, 4], [0, 5], [0, 4, 8, 1]][L], ls = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
        return { type: 'fill', cols: 3, num: 2, sol: p, S: S, cells: p.map(function (v, i) { return { r: Math.floor(i / 3) + 1, c: i % 3 + 1, v: show.indexOf(i) >= 0 ? v : null }; }), check: function (v) { return res(sumLines(v, ls, S)); },
          q: L < 2 ? tr('ריבוע קסם: בכל שורה, טור ואלכסון הסכום הוא ' + S + '.', 'Magic square: every row, column and diagonal adds up to ' + S + '.') : tr('ריבוע קסם: הסכום שווה בכל שורה, טור ואלכסון. איזה סכום? גלו לבד.', 'Magic square: the sum is the same in every row, column and diagonal. Which sum? Find out.'),
          hints: [[tr('חפשו שורה, טור או אלכסון שחסר בהם רק מספר אחד.', 'Look for a row, column or diagonal with only one number missing.'), tr('המספר באמצע הוא תמיד הסכום לחלק ל־3.', 'The middle number is always the sum divided by 3.'), tr('יש אלכסון אחד שלם. חברו אותו.', 'One diagonal is complete. Add it up.')][L], L === 2 ? tr('הסכום הוא ' + S + '.', 'The sum is ' + S + '.') : tr('באמצע נמצא ' + p[4] + '.', 'The middle is ' + p[4] + '.')], steps: [] };
      },
      target: function (L) {
        var n = L ? 4 : 3, a = []; while (a.length < n) a.push(ri(2, L === 2 ? 12 : 9)); var goal = L === 0 ? ri(10, 60) : L === 1 ? ri(20, 60) : ri(50, 120);
        return target(a, goal, ['+', '−', '×'], function (o) { return o.length <= [6, 30, 12][L] && sum(a) !== goal && o.every(function (s) { return s.some(function (x) { return x[1] === '×'; }); }); });
      },
      cipher: function (L) {
        var A = 'אבגדהוזחטיכלמנסעפצקרשת', w = one(W.CIPHER), k = L === 0 ? 1 : ri(2, 4), at = Math.random() < .5, e = one(['גמל', 'דבש', 'ברק', 'שלג', 'כתר'].filter(function (x) { return x !== w; }));
        function enc(s) { return s.split('').map(function (c) { var i = A.indexOf(c); return A[L === 2 && at ? 21 - i : (i + (L === 2 ? 22 - k : k)) % 22]; }).join(''); }
        var rule = L === 0 ? 'כל אות הוחלפה באות שאחריה.' : L === 1 ? 'כל אות הוחלפה באות שנמצאת ' + k + ' מקומות אחריה.' : at ? 'א מתחלפת ב־ת, ב מתחלפת ב־ש, וכן הלאה מהסוף.' : 'כל אות הוחלפה באות שנמצאת ' + k + ' מקומות לפניה.';
        return { type: 'tiles', ans: w, code: enc(w), pool: spell(w, 3), pic: '<div class="code">' + enc(w).split('').map(function (c) { return '<b>' + c + '</b>'; }).join('') + '</div><p class="eg">דוגמה: ' + e + ' ← ' + enc(e) + '</p><p class="abc">' + A.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</p>',
          q: L === 0 ? 'פענחו את הצופן. ' + rule : 'פענחו את הצופן. את החוק מגלים מהדוגמה.', hints: [L === 0 ? 'הולכים אות אחת אחורה.' : 'מצאו כל אות מהדוגמה בשורת האותיות. לאן היא זזה?', L === 0 ? 'האות הראשונה היא ' + w[0] + '.' : rule], steps: [rule, enc(w) + ' ← <b>' + w + '</b>'] };
      },
      digits: function (L) {
        var x = ri(12, 89), y = L ? ri(12, 89) : ri(2, 9), z = x + y, all = '' + x + y + z, d = []; all.split('').forEach(function (c) { if (d.indexOf(c) < 0) d.push(c); });
        if (d.length < 3 || d.length > 4 || all.length - d.length < 2) return null;
        var S = mix(['🍎', '⭐', '🌙', '🔔', '🍀']).slice(0, d.length), sol = d.map(Number), need = [];
        function num(s, v) { return +String(s).split('').map(function (c) { return v[d.indexOf(c)]; }).join(''); }
        function good(v) { return num(x, v) + num(y, v) === num(z, v) && [x, y, z].every(function (n) { return v[d.indexOf(String(n)[0])] !== 0; }) && v.every(function (a, i) { return v.indexOf(a) === i; }); }
        var left = []; (function go(v) { if (v.length === d.length) { if (good(v)) left.push(v); return; } for (var i = 0; i < 10; i++) if (v.indexOf(i) < 0) go(v.concat(i)); })([]);
        mix(range(0, d.length - 1)).forEach(function (i) { if (left.length > 1) { var m = left.filter(function (v) { return v[i] === sol[i]; }); if (m.length < left.length) { left = m; need.push(i); } } });
        if (left.length !== 1 || need.length > [2, 1, 0][L]) return null;
        function sy(n) { return String(n).split('').map(function (c) { return S[d.indexOf(c)]; }).join(''); }
        return { type: 'fill', look: 'key', cols: d.length, num: 1, sol: sol, syms: null, heads: S, words: [sy(x), sy(y), sy(z)], cells: sol.map(function (v, i) { return { r: 1, c: i + 1, v: need.indexOf(i) >= 0 ? v : null, h: S[i] }; }), pic: eqs([sy(x) + ' + ' + sy(y) + ' = ' + sy(z)]), check: function (v) { return res(good(v) ? [] : range(0, v.length - 1)); }, say: function (v) { return v.some(function (a, i) { return v.indexOf(a) !== i; }) ? tr('שני ציורים שונים לא יכולים להיות אותה ספרה.', 'Two different pictures cannot be the same digit.') : tr('יצא ' + X(num(x, v) + ' + ' + num(y, v) + ' = ' + num(z, v)) + '. זה לא נכון.', 'You got ' + X(num(x, v) + ' + ' + num(y, v) + ' = ' + num(z, v)) + '. That is not true.'); },
          q: tr('כל ציור הוא ספרה. אותו ציור, אותה ספרה. ציורים שונים, ספרות שונות.', 'Each picture is a digit. Same picture, same digit. Different pictures, different digits.'), hints: [tr('הסתכלו קודם על ספרות היחידות. האם יש המרה?', 'Look at the ones digits first. Is there a carry?'), S[0] + ' = ' + sol[0]], steps: [X(x + ' + ' + y + ' = ' + z)] };
      },
      ways: function (L) {
        var a, b, c, t = ri(0, 1);
        if (L === 0) { a = ri(3, 6); b = ri(2, 5); return { type: 'num', data: ['mul', a, b], ans: a * b, trap: [[a + b, tr('חיברתם. אבל כל חולצה מתאימה לכל המכנסיים.', 'You added. But each shirt goes with every pair of trousers.')]], q: tr('בארון יש ' + a + ' חולצות ו־' + b + ' זוגות מכנסיים. בכמה דרכים אפשר להתלבש?', 'There are ' + a + ' shirts and ' + b + ' pairs of trousers. In how many ways can you dress?'), hints: [tr('בחרו חולצה אחת. כמה אפשרויות יש איתה?', 'Pick one shirt. How many outfits with it?'), tr('עם חולצה אחת יש ' + b + ' אפשרויות.', 'With one shirt there are ' + b + ' outfits.')], steps: [X(a + ' × ' + b + ' = ' + a * b)] }; }
        if (L === 1 && t) { a = ri(3, 4); c = a === 3 ? 6 : 24; return { type: 'num', data: ['line', a], ans: c, q: tr(a + ' ילדים עומדים בשורה לצילום. בכמה סדרים שונים הם יכולים לעמוד?', a + ' children stand in a row for a photo. In how many different orders can they stand?'), hints: [tr('כמה ילדים יכולים לעמוד במקום הראשון? וכמה נשארים למקום השני?', 'How many children can be first? How many are left for the second place?'), tr('במקום הראשון ' + a + ' אפשרויות, ובשני ' + (a - 1) + '.', 'First place: ' + a + ' options. Second: ' + (a - 1) + '.')], trap: [[a * a, tr('ילד לא יכול לעמוד בשני מקומות.', 'A child cannot stand in two places.')]], steps: [X(range(1, a).reverse().join(' × ') + ' = ' + c)] }; }
        if (L === 1) { a = ri(4, 7); c = a * (a - 1) / 2; return { type: 'num', data: ['pair', a], ans: c, trap: [[a * (a - 1), tr('כל זוג נספר פעמיים. וניל ושוקו זה אותו דבר כמו שוקו ווניל.', 'Each pair was counted twice. Vanilla and chocolate is the same as chocolate and vanilla.')]], q: tr('בגלידרייה יש ' + a + ' טעמים. בוחרים שני טעמים שונים, והסדר לא חשוב. כמה זוגות אפשריים?', 'An ice cream shop has ' + a + ' flavors. You choose two different flavors, and the order does not matter. How many pairs are possible?'), hints: [tr('רשמו טעם אחד עם כל האחרים. לטעם הבא יש זוג חדש אחד פחות.', 'Pair one flavor with all the others. The next flavor has one new pair less.'), X(range(1, a - 1).reverse().join(' + '))], steps: [X(range(1, a - 1).reverse().join(' + ') + ' = ' + c)] }; }
        var cards = mix(range(1, 9)).slice(0, ri(2, 3)).concat(0); c = (cards.length - 1) * (cards.length - 1); cards = mix(cards);
        return { type: 'num', data: ['cards', cards], ans: c, trap: [[cards.length * (cards.length - 1), tr('מספר דו־ספרתי לא מתחיל ב־0.', 'A two-digit number does not start with 0.')], [(cards.length - 1) * cards.length, tr('מספר דו־ספרתי לא מתחיל ב־0.', 'A two-digit number does not start with 0.')]], q: tr('כמה מספרים דו־ספרתיים שונים אפשר לבנות משני כרטיסים?', 'How many different two-digit numbers can you make with two of the cards?'), pic: row(cards), hints: [tr('איזה כרטיס לא יכול לעמוד בעשרות?', 'Which card cannot be in the tens place?'), tr('בעשרות יש ' + (cards.length - 1) + ' אפשרויות.', 'There are ' + (cards.length - 1) + ' options for the tens.')], steps: [tr('בעשרות ' + (cards.length - 1) + ' אפשרויות (לא 0), וביחידות ' + (cards.length - 1) + ' כרטיסים שנשארו.', 'Tens: ' + (cards.length - 1) + ' options (not 0). Ones: the ' + (cards.length - 1) + ' cards that are left.'), X((cards.length - 1) + ' × ' + (cards.length - 1) + ' = ' + c)] };
      },
      boxes: function (L) {
        var B = ['🟥', '🟦', '🟩', '🟨'].slice(0, L === 2 ? 4 : 3), truths = L === 1 ? B.length - 1 : 1, sg = B.map(function (b, i) { var o = one(B), no = Math.random() < .5; return { t: b === o ? no ? tr('האוצר לא כאן', 'The treasure is not here') : tr('האוצר כאן', 'The treasure is here') : no ? tr('האוצר לא ב־' + o, 'The treasure is not in ' + o) : tr('האוצר ב־' + o, 'The treasure is in ' + o), f: function (x) { return (x === o) !== no; }, k: o + no }; });
        function n(x) { return sg.filter(function (s) { return s.f(x); }).length; }
        var ok = B.filter(function (x) { return n(x) === truths; }); if (ok.length !== 1 || sg.some(function (s, i) { return sg.some(function (r, j) { return i !== j && r.k === s.k; }); })) return null;
        return { type: 'pick', big: true, opts: B, ans: ok[0], signs: sg, truths: truths, pic: '<ul class="signs">' + B.map(function (b, i) { return '<li><i>' + b + '</i><span>' + sg[i].t + '</span></li>'; }).join('') + '</ul>', q: truths === 1 ? tr('רק שלט אחד אומר אמת. איפה האוצר?', 'Only one sign is true. Where is the treasure?') : tr('רק שלט אחד משקר. איפה האוצר?', 'Only one sign is false. Where is the treasure?'),
          hints: [tr('נניח שהאוצר ב־' + B[0] + '. כמה שלטים אומרים אז אמת?', 'Suppose the treasure is in ' + B[0] + '. How many signs are true then?'), tr('עברו קופסה קופסה, וספרו את השלטים הנכונים.', 'Go box by box, and count the true signs.')], steps: B.map(function (x) { return tr('אם האוצר ב־' + x + ', מספר השלטים הנכונים הוא ' + n(x) + (x === ok[0] ? '. מתאים!' : '.'), 'If it is in ' + x + ', the number of true signs is ' + n(x) + (x === ok[0] ? '. That fits!' : '.')); }) };
      }
    },

    /* ================= כיתה ד׳ ================= */
    4: {
      lost: function (L) {
        var add = L === 0, x = add ? ri(120, 899) : ri(L === 1 ? 13 : 113, L === 1 ? 98 : 989), y = add ? ri(105, 999 - x > 105 ? 999 - x : 105) : ri(3, 9), z = add ? x + y : x * y, rows = [String(x), String(y), String(z)], w = String(z).length > 3 ? 4 : 3, all = []; if (add && z > 999) return null;
        w = Math.max(w, rows[0].length); rows.forEach(function (s, r) { s.split('').forEach(function (c, i) { all.push({ r: r + 1, c: w - s.length + i + 2, v: +c, row: r }); }); });
        var hide = mix(range(0, all.length - 1)).slice(0, [3, 3, 4][L]), sol = all.map(function (a) { return a.v; });
        if (add ? hide.every(function (i) { return all[i].row === 2; }) : hide.filter(function (i) { return all[i].row === 2; }).length > hide.length - 1 || (L === 2 && hide.filter(function (i) { return all[i].row === 0; }).length < 2)) return null;
        function val(v) { var o = ['', '', '']; all.forEach(function (a, i) { o[a.row] += v[i]; }); return o; }
        function good(v) { var o = val(v); return o.every(function (s) { return s[0] !== '0'; }) && (add ? +o[0] + +o[1] : +o[0] * +o[1]) === +o[2]; }
        var cnt = 0; for (var i = 0; i < Math.pow(10, hide.length) && cnt < 2; i++) { var v = sol.slice(); hide.forEach(function (h, j) { v[h] = Math.floor(i / Math.pow(10, j)) % 10; }); if (good(v)) cnt++; } if (cnt !== 1) return null;
        return { type: 'fill', look: 'column', op: add ? '+' : '×', cols: w + 1, num: 1, sol: sol, hide: hide, cells: all.map(function (a, k) { return { r: a.r, c: a.c, v: hide.indexOf(k) >= 0 ? null : a.v }; }), check: function (v) { return res(good(v) ? [] : hide); }, say: function (v) { var o = val(v); return tr('יצא ' + X(o[0] + (add ? ' + ' : ' × ') + o[1] + ' = ' + o[2]) + '. זה לא נכון.', 'You got ' + X(o[0] + (add ? ' + ' : ' × ') + o[1] + ' = ' + o[2]) + '. That is not true.'); },
          q: tr('ספרות נמחקו מהתרגיל. החזירו אותן.', 'Some digits were rubbed out. Put them back.'), hints: [add ? tr('התחילו מהיחידות, וזכרו את ההמרה.', 'Start from the ones, and remember the carry.') : tr('איזו כפולה של ספרה אחת מתאימה ליחידות? יכולות להיות כמה אפשרויות.', 'Which multiple fits the ones digit? There may be several options.'), tr('המספר התחתון הוא ' + z + '.', 'The bottom number is ' + z + '.')], steps: [X(x + (add ? ' + ' : ' × ') + y + ' = ' + z)] };
      },
      code: function (L) {
        var pool = L < 2 ? range(10, 99) : range(100, 999), s = secret(pool, function (n) {
          var o = [], d = digs(n); mix(range(3, 9)).slice(0, 4).forEach(function (k) { var r = n % k; if (L === 0 && r && Math.random() < .5) return; o.push({ t: r ? tr('כשמחלקים אותי ב־' + k + ' נשארת שארית ' + r, 'Divided by ' + k + ', I leave a remainder of ' + r) : tr('אני מתחלק ב־' + k + ' בלי שארית', 'I am divisible by ' + k), f: function (x) { return x % k === r; } }); });
          o.push({ t: tr('סכום הספרות שלי הוא ' + sum(d), 'My digits add up to ' + sum(d)), f: function (x) { return sum(digs(x)) === sum(d); } });
          if (L === 2) o.push({ t: tr('ספרת המאות שלי שווה לספרת היחידות', 'My hundreds digit equals my ones digit'), f: function (x) { var e = digs(x); return e[0] === e[2]; } }, { t: tr('ספרת העשרות שלי היא ' + d[1], 'My tens digit is ' + d[1]), f: function (x) { return digs(x)[1] === d[1]; } });
          else { var lo = Math.floor(n / 20) * 20, hi = lo + 20; o.push({ t: tr('אני בין ' + Math.max(10, lo - 1) + ' ל־' + hi, 'I am between ' + Math.max(10, lo - 1) + ' and ' + hi), f: function (x) { return x > Math.max(9, lo - 1) && x < hi; } }); }
          return L === 2 && d[0] !== d[2] ? [] : o;
        }, L ? 3 : 2, 4);
        if (!s) return null; s.pool = pool; var q = clueQ(s, L < 2 ? tr('הקוד לכספת הוא מספר דו־ספרתי. מה הקוד?', 'The safe code is a two-digit number. What is it?') : tr('הקוד לכספת הוא מספר תלת־ספרתי. מה הקוד?', 'The safe code is a three-digit number. What is it?'));
        q.hints = [tr('רשמו את כל המספרים שמתאימים לרמז אחד, ומחקו לפי האחרים.', 'List the numbers that fit one clue, and cross out by the others.'), tr('הספרה הראשונה היא ' + digs(s.n)[0] + '.', 'The first digit is ' + digs(s.n)[0] + '.')]; return q;
      },
      meet: function (L) {
        var a, b, c, m; if (L < 2) {
          var P = L ? [[4, 6, 10], [6, 8, 12], [6, 9, 12], [4, 10, 15], [8, 10, 20], [9, 12, 18], [5, 6, 10], [6, 10, 15]] : [[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [10, 12], [12, 15]], p = mix(one(P)); m = p.reduce(lcm); if (p.indexOf(m) >= 0) return null;
          return { type: 'num', data: p, ans: m, trap: [[p.reduce(function (x, y) { return x * y; }), tr('זה זמן שבו הם נפגשים, אבל לא הפעם הראשונה.', 'They do meet then, but it is not the first time.')], [sum(p), tr('לא מחברים. בכל קו רושמים את זמני היציאה.', 'Do not add. List the departure times of each line.')]],
            q: (L ? tr('שלושה קווי אוטובוס יוצאים יחד עכשיו. הם יוצאים שוב כל ' + p[0] + ', ' + p[1] + ' ו־' + p[2] + ' דקות.', 'Three bus lines leave together now. They leave again every ' + p[0] + ', ' + p[1] + ' and ' + p[2] + ' minutes.') : tr('שני קווי אוטובוס יוצאים יחד עכשיו. אחד יוצא כל ' + p[0] + ' דקות, והשני כל ' + p[1] + ' דקות.', 'Two bus lines leave together now. One leaves every ' + p[0] + ' minutes, the other every ' + p[1] + ' minutes.')) + ' ' + tr('בעוד כמה דקות יצאו שוב יחד?', 'In how many minutes will they leave together again?'),
            hints: [tr('רשמו את הכפולות של ' + Math.max.apply(0, p) + ', ובדקו אותן אחת אחת.', 'List the multiples of ' + Math.max.apply(0, p) + ', and check them one by one.'), tr('המספר צריך להתחלק בכל אחד מהזמנים.', 'The number must be divisible by each of the times.')], steps: p.map(function (x) { return X(m + ' ÷ ' + x + ' = ' + m / x); }).concat(tr('אין מספר קטן יותר שמתחלק בכולם.', 'No smaller number is divisible by all of them.')) };
        }
        a = one([6, 8, 9, 10, 12]); b = one([4, 6, 8, 10, 15].filter(function (x) { return x !== a; })); m = lcm(a, b); if (m === a || m === b) return null; c = m / a + m / b;
        return { type: 'num', data: ['packs', a, b], ans: c, trap: [[m, tr('זה מספר הלחמניות. שאלו כמה חבילות קונים בסך הכול.', 'That is the number of buns. We asked how many packs in all.')], [m / a, tr('אלה רק חבילות הלחמניות.', 'Those are only the bun packs.')], [m / b, tr('אלה רק חבילות הנקניקיות.', 'Those are only the sausage packs.')]], q: tr('לחמניות נמכרות בחבילות של ' + a + ', ונקניקיות בחבילות של ' + b + '. רוצים מספר שווה מכל סוג. כמה חבילות קונים לפחות, בסך הכול?', 'Buns come in packs of ' + a + ' and sausages in packs of ' + b + '. You want the same number of each. What is the smallest number of packs to buy in all?'),
          hints: [tr('מצאו את המספר הקטן ביותר שמתחלק גם ב־' + a + ' וגם ב־' + b + '.', 'Find the smallest number divisible by both ' + a + ' and ' + b + '.'), tr('צריך ' + m + ' מכל סוג.', 'You need ' + m + ' of each.')], steps: [tr('צריך ' + m + ' מכל סוג.', 'You need ' + m + ' of each.'), X(m + ' ÷ ' + a + ' = ' + m / a) + ', ' + X(m + ' ÷ ' + b + ' = ' + m / b), X(m / a + ' + ' + m / b + ' = ' + c)] };
      },
      liars: function (L) {
        var A = ['🐻', '🦊', '🐼', '🦁'].slice(0, L === 2 ? 4 : 3), n = A.length, sol = A.map(function () { return one(['✓', '✗']); }), say;
        say = A.map(function (a, i) {
          var o = mix(range(0, n - 1).filter(function (j) { return j !== i; })), j = o[0], k = o[1], t = ri(0, L ? 3 : 1);
          return t === 0 ? { t: tr(A[j] + ' משקר תמיד', A[j] + ' always lies'), f: function (v) { return v[j] === '✗'; } } : t === 1 ? { t: tr(A[j] + ' אומר תמיד אמת', A[j] + ' always tells the truth'), f: function (v) { return v[j] === '✓'; } } : t === 2 ? { t: tr(A[j] + ' ו־' + A[k] + ' הם מאותו סוג', A[j] + ' and ' + A[k] + ' are the same kind'), f: function (v) { return v[j] === v[k]; } } : { t: tr('לפחות אחד מ־' + A[j] + ' ו־' + A[k] + ' משקר', 'At least one of ' + A[j] + ' and ' + A[k] + ' lies'), f: function (v) { return v[j] === '✗' || v[k] === '✗'; } };
        });
        if (L === 0) { var z = ri(0, 2), c = sol.filter(function (x) { return x === '✗'; }).length; if (!c) return null; say[z] = { t: c === 1 ? tr('בדיוק אחד מאיתנו משקר', 'Exactly one of us lies') : tr('בדיוק ' + (c === 2 ? 'שניים' : 'שלושה') + ' מאיתנו משקרים', 'Exactly ' + c + ' of us lie'), f: function (v) { return v.filter(function (x) { return x === '✗'; }).length === c; } }; }
        function good(v) { return say.every(function (s, i) { return s.f(v) === (v[i] === '✓'); }); }
        var ok = [], m; for (m = 0; m < 1 << n; m++) { var v = A.map(function (_, i) { return m >> i & 1 ? '✓' : '✗'; }); if (good(v)) ok.push(v); } if (ok.length !== 1 || ok[0].indexOf('✓') < 0 || ok[0].indexOf('✗') < 0) return null; sol = ok[0];
        return { type: 'fill', look: 'key', cols: n, syms: ['✓', '✗'], sol: sol, say2: say, cells: A.map(function (a, i) { return { r: 1, c: i + 1, v: null, h: a }; }), pic: '<ul class="signs">' + A.map(function (a, i) { return '<li><i>' + a + '</i><span>' + say[i].t + '</span></li>'; }).join('') + '</ul>', check: function (v) { return res(range(0, n - 1).filter(function (i) { return say[i].f(v) !== (v[i] === '✓'); })); }, say: function () { return tr('מי שמסומן לא מתאים למה שהוא אמר.', 'The marked ones do not fit what they said.'); },
          q: tr('חלק אומרים תמיד אמת (✓), וחלק משקרים תמיד (✗). מי הוא מי?', 'Some always tell the truth (✓) and some always lie (✗). Who is who?'), hints: [tr('נניח ש־' + A[0] + ' אומר אמת. לאן זה מוביל? אם יש סתירה, הוא משקר.', 'Suppose ' + A[0] + ' tells the truth. Where does it lead? If there is a contradiction, it lies.'), A[0] + ' = ' + sol[0]], steps: A.map(function (a, i) { return a + ' ' + sol[i] + ' ' + (sol[i] === '✓' ? tr('ומה שהוא אמר נכון.', 'and what he said is true.') : tr('ומה שהוא אמר לא נכון.', 'and what he said is false.')); }) };
      },
      fair: function (L, i) { return pick(W.FAIR, i); },
      link: function (L, i) { return pick(W.LINKS, i); }
    },

    /* ================= כיתה ה׳ ================= */
    5: {
      twentyfour: function (L) {
        var a = []; while (a.length < 4) a.push(ri(1, L === 2 ? 12 : 9));
        return target(a, 24, ['+', '−', '×', '÷'], function (o) { var d = o.every(function (s) { return s.some(function (x) { return x[1] === '÷'; }); }); return L === 0 ? o.length >= 20 && sum(a) !== 24 : L === 1 ? o.length <= 12 && !d : d; });
      },
      heads: function (L) {
        var a = ri(4, 15), b = ri(3, 14), n = a + b, t, r; if (a === b) return null;
        if (L < 2) {
          var k = L ? one([[2, 3, tr('זוגות אופניים', 'bicycles'), tr('תלת־אופנים', 'tricycles')], [4, 6, tr('שולחנות עם 4 רגליים', 'tables with 4 legs'), tr('שולחנות עם 6 רגליים', 'tables with 6 legs')]]) : [2, 4, tr('תרנגולות', 'chickens'), tr('ארנבים', 'rabbits')]; t = a * k[0] + b * k[1];
          var wheel = L && k[0] === 2; return { type: 'num', data: [n, t, k[0], k[1]], ans: b, trap: [[a, tr('ספרתם את הסוג השני. קראו שוב מה שאלו.', 'You counted the other kind. Read the question again.')]], q: L ? tr('בחנות יש ' + k[2] + ' ו' + k[3] + ', ביחד ' + n + '. סופרים ' + t + (wheel ? ' גלגלים' : ' רגליים') + '. כמה ' + k[3] + ' יש?', 'A shop has ' + k[2] + ' and ' + k[3] + ', ' + n + ' in all. There are ' + t + (wheel ? ' wheels' : ' legs') + '. How many ' + k[3] + '?') : tr('בחצר יש תרנגולות וארנבים. סופרים ' + n + ' ראשים ו־' + t + ' רגליים. כמה ארנבים יש?', 'In the yard there are chickens and rabbits. You count ' + n + ' heads and ' + t + ' legs. How many rabbits?'),
            hints: [tr('נניח שלכולם יש רק ' + k[0] + '. כמה היינו סופרים?', 'Suppose they all had ' + k[0] + '. How many would we count?'), tr('היינו סופרים ' + n * k[0] + '. חסרים ' + (t - n * k[0]) + '. כל החלפה מוסיפה ' + (k[1] - k[0]) + '.', 'We would count ' + n * k[0] + '. ' + (t - n * k[0]) + ' are missing. Each swap adds ' + (k[1] - k[0]) + '.')], steps: [X(n + ' × ' + k[0] + ' = ' + n * k[0]), X(t + ' − ' + n * k[0] + ' = ' + (t - n * k[0])), X((t - n * k[0]) + ' ÷ ' + (k[1] - k[0]) + ' = ' + b)] };
        }
        n = 20; a = ri(11, 18); b = n - a; r = 5 * a - 2 * b;
        return { type: 'num', data: ['quiz', n, r], ans: a, trap: [[b, tr('אלה התשובות השגויות.', 'Those are the wrong answers.')], [r / 5, tr('שכחתם שגם תשובות שגויות משנות את הניקוד.', 'Wrong answers change the score too.')]], q: tr('בחידון יש ' + n + ' שאלות. תשובה נכונה מוסיפה 5 נקודות, ותשובה שגויה מורידה 2. ענו על כל השאלות וקיבלו ' + r + ' נקודות. כמה תשובות היו נכונות?', 'A quiz has ' + n + ' questions. A right answer adds 5 points and a wrong one takes away 2. All were answered, and the score was ' + r + '. How many answers were right?'),
          hints: [tr('נניח שהכול נכון: 100 נקודות. בכמה נקודות משנה כל טעות?', 'Suppose all were right: 100 points. How much does each mistake change?'), tr('כל טעות משנה 7 נקודות: לא מקבלים 5, וגם מורידים 2.', 'Each mistake changes 7 points: you do not get 5, and you lose 2.')], steps: [X('100 − ' + r + ' = ' + (100 - r)), X((100 - r) + ' ÷ 7 = ' + b) + tr(' טעויות', ' mistakes'), X(n + ' − ' + b + ' = ' + a)] };
      },
      count: function (L) {
        var n, c, a, b;
        if (L === 0) { n = ri(6, 15); c = n * (n - 1) / 2; return { type: 'num', data: ['pair', n], ans: c, trap: [[n * (n - 1), tr('כל לחיצת יד נספרה פעמיים, פעם אצל כל אחד.', 'Each handshake was counted twice, once for each person.')]], q: tr('במסיבה ' + n + ' אנשים, וכל אחד לוחץ יד לכל האחרים פעם אחת. כמה לחיצות יד היו?', 'There are ' + n + ' people at a party. Everyone shakes hands with everyone else once. How many handshakes?'), hints: [tr('כמה ידיים לוחץ כל אחד? האם לחיצה אחת נספרת אצל שניים?', 'How many hands does each person shake? Is one handshake counted by two people?'), tr('כל אחד לוחץ ' + (n - 1) + ' ידיים.', 'Each person shakes ' + (n - 1) + ' hands.')], steps: [X(n + ' × ' + (n - 1) + ' = ' + n * (n - 1)), tr('כל לחיצה נספרה פעמיים: ', 'Each handshake was counted twice: ') + X(n * (n - 1) + ' ÷ 2 = ' + c)] }; }
        if (L === 1) { n = ri(5, 12); c = n * (n - 3) / 2; return { type: 'num', data: ['diag', n], ans: c, trap: [[n * (n - 3), tr('כל אלכסון נספר פעמיים, פעם מכל קצה.', 'Each diagonal was counted twice, once from each end.')], [n * (n - 1) / 2, tr('ספרתם גם את הצלעות.', 'You counted the sides too.')]], q: tr('כמה אלכסונים יש במצולע בעל ' + n + ' צלעות?', 'How many diagonals does a polygon with ' + n + ' sides have?'), hints: [tr('מקודקוד אחד: לאילו קודקודים אי אפשר לצייר אלכסון?', 'From one vertex: which vertices cannot be joined by a diagonal?'), tr('מכל קודקוד יוצאים ' + (n - 3) + ' אלכסונים.', (n - 3) + ' diagonals leave each vertex.')], steps: [X(n + ' × ' + (n - 3) + ' = ' + n * (n - 3)), X(n * (n - 3) + ' ÷ 2 = ' + c)] }; }
        a = ri(2, 4); b = ri(2, 4); if (a + b < 5) return null; var t = [], x, y; for (y = 0; y <= b; y++) { t.push([]); for (x = 0; x <= a; x++) t[y].push(x && y ? t[y][x - 1] + t[y - 1][x] : 1); } c = t[b][a];
        var g = '<svg viewBox="-14 -14 ' + (a * 40 + 28) + ' ' + (b * 40 + 28) + '" class="map" aria-hidden="true">'; for (x = 0; x <= a; x++) g += '<path d="M' + x * 40 + ' 0V' + b * 40 + '"/>'; for (y = 0; y <= b; y++) g += '<path d="M0 ' + y * 40 + 'H' + a * 40 + '"/>'; g += '<circle cx="0" cy="' + b * 40 + '" r="9" fill="#2458A8"/><circle cx="' + a * 40 + '" cy="0" r="9" fill="#B3382E"/></svg>';
        return { type: 'num', data: ['grid', a, b], ans: c, pic: g, trap: [[2 * (a + b), tr('זה מספר אחר. ספרו מסלולים, לא צעדים.', 'That is something else. Count routes, not steps.')], [a * b, tr('זה מספר המשבצות. שאלו על מסלולים.', 'That is the number of squares. We asked about routes.')]], q: tr('הולכים מהכחול לאדום על הקווים, רק ימינה או למעלה. כמה מסלולים שונים יש?', 'Go from blue to red along the lines, only right or up. How many different routes are there?'), hints: [tr('ליד כל צומת כתבו בכמה דרכים מגיעים אליו.', 'Next to each crossing write how many ways lead to it.'), tr('לכל צומת מגיעים משמאל או מלמטה. מחברים את שני המספרים.', 'You reach each crossing from the left or from below. Add the two numbers.')], steps: [tr('מספר הדרכים לכל צומת, שורה אחרי שורה מלמטה:', 'Ways to reach each crossing, row by row from the bottom:')].concat(t.map(function (r) { return X(r.join(', ')); })) };
      },
      divis: function (L) {
        var d = L === 0 ? 9 : L === 1 ? 6 : 45, s, r, i, o = []; s = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9)]; var b = L === 0 ? [one([1, 2, 3])] : L === 1 ? [one([1, 2])] : [1, 3]; if (L === 1) s[3] = one([0, 2, 4, 6, 8]);
        for (i = 0; i < Math.pow(10, b.length); i++) { r = s.slice(); b.forEach(function (x, j) { r[x] = Math.floor(i / Math.pow(10, j)) % 10; }); r = +r.join(''); if (r % d === 0) o.push(r); } if (o.length < (L ? 2 : 1) || (L === 0 && o.length !== 1)) return null; o.sort(function (x, y) { return x - y; });
        var ans = o[o.length - 1], show = s.map(function (x, j) { return b.indexOf(j) >= 0 ? '▢' : x; }).join('');
        return { type: 'num', data: [show, d, L], ans: ans, trap: o.slice(0, -1).map(function (x) { return [x, tr('הוא באמת מתחלק ב־' + d + ', אבל יש גדול ממנו.', 'It is divisible by ' + d + ', but there is a greater one.')]; }), pic: '<div class="eqs"><div>' + X(show) + '</div></div>', q: L === 0 ? tr('ספרה אחת נמחקה. המספר מתחלק ב־9 בלי שארית. מה המספר השלם?', 'One digit was rubbed out. The number is divisible by 9. What is the whole number?') : tr('מה המספר <b>הגדול ביותר</b> מהצורה הזאת שמתחלק ב־' + d + ' בלי שארית?', 'What is the <b>greatest</b> number of this form that is divisible by ' + d + '?'),
          hints: [L === 0 ? tr('מספר מתחלק ב־9 כשסכום הספרות שלו מתחלק ב־9.', 'A number is divisible by 9 when its digits add up to a multiple of 9.') : L === 1 ? tr('מתחלק ב־6: זוגי, וסכום הספרות מתחלק ב־3.', 'Divisible by 6: even, and the digits add up to a multiple of 3.') : tr('מתחלק ב־45: מתחלק גם ב־5 וגם ב־9.', 'Divisible by 45: divisible by both 5 and 9.'), L < 2 ? tr('סכום הספרות שרואים הוא ' + sum(s.filter(function (_, j) { return b.indexOf(j) < 0; })) + '.', 'The digits you see add up to ' + sum(s.filter(function (_, j) { return b.indexOf(j) < 0; })) + '.') : tr('הספרה האחרונה היא 0 או 5. בדקו את שתי האפשרויות.', 'The last digit is 0 or 5. Check both options.')], steps: [tr('סכום הספרות: ', 'Sum of the digits: ') + X(digs(ans).join(' + ') + ' = ' + sum(digs(ans))), X(ans + ' ÷ ' + d + ' = ' + ans / d)] };
      },
      race: function (L) {
        var p = order(['🔴', '🔵', '🟢', '🟡', '🟣'], [['before', 'right', 'gap1', 'nolast'], ['gap1', 'gap2', 'apart', 'before', 'nofirst'], ['gap1', 'gap2', 'apart', 'nofirst', 'nolast']][L], tr('חמש מכוניות סיימו מרוץ. באיזה סדר?', 'Five cars finished a race. In what order?'), [tr('ראשונה', 'first'), tr('אחרונה', 'last')]); if (!p) return null;
        p.hints = [tr('התחילו מהרמז שמשאיר הכי מעט אפשרויות, למשל רווח מדויק.', 'Start from the clue that leaves the fewest options, such as an exact gap.'), tr('במקום השלישי נמצאת ' + p.ans[2] + '.', 'In third place is ' + p.ans[2] + '.')]; return p;
      },
      proof: function (L, i) { return pick(W.PROOF, i); }
    },

    /* ================= כיתה ו׳ ================= */
    6: {
      ages: function (L) {
        var k, x, y, s, t, a, b;
        if (L === 0) { k = ri(3, 5); x = ri(6, 13); s = x * (k + 1); return { type: 'num', data: ['sum', k, s], ans: x, trap: [[k * x, tr('זה הגיל של ההורה.', 'That is the age of the parent.')], [s / k, tr('הסכום הוא ' + (k + 1) + ' חלקים, לא ' + k + '.', 'The sum is ' + (k + 1) + ' parts, not ' + k + '.')]], q: tr('הורה גדול פי ' + k + ' מהילד. סכום הגילים הוא ' + s + '. בן כמה הילד?', 'A parent is ' + k + ' times as old as the child. Their ages add up to ' + s + '. How old is the child?'), hints: [tr('הילד הוא חלק אחד. כמה חלקים הם שניהם ביחד?', 'The child is one part. How many parts are they together?'), tr('ביחד ' + (k + 1) + ' חלקים שווים.', 'Together ' + (k + 1) + ' equal parts.')], steps: [X(x + ' + ' + k + ' × ' + x + ' = ' + s), X(s + ' ÷ ' + (k + 1) + ' = ' + x)] }; }
        if (L === 1) { x = ri(5, 14); k = ri(2, 3); t = ri(3, 15); y = k * (x + t) - t; if (y - x < 20 || y - x > 42) return null; return { type: 'num', data: ['later', x, y, k], ans: t, q: tr('ילד בן ' + x + ' וההורה בן ' + y + '. בעוד כמה שנים ההורה יהיה גדול פי ' + k + ' מהילד?', 'A child is ' + x + ' and a parent is ' + y + '. In how many years will the parent be ' + k + ' times as old as the child?'), trap: [[x + t, tr('זה גיל הילד באותו זמן. שאלו בעוד כמה שנים.', 'That is the age of the child then. We asked in how many years.')]], hints: [tr('הפרש הגילים לא משתנה אף פעם. מהו?', 'The age difference never changes. What is it?'), tr('ההפרש הוא ' + (y - x) + '. כשההורה גדול פי ' + k + ', הפרש הגילים הוא ' + (k === 2 ? 'בדיוק גיל הילד.' : 'פעמיים גיל הילד.'), 'The difference is ' + (y - x) + '. When the parent is ' + k + ' times as old, the difference is ' + (k === 2 ? 'exactly the age of the child.' : 'twice the age of the child.'))], steps: [X(y + ' − ' + x + ' = ' + (y - x)), tr('גיל הילד אז: ', 'The age of the child then: ') + X((y - x) + (k > 2 ? ' ÷ ' + (k - 1) : '') + ' = ' + (x + t)), X((x + t) + ' − ' + x + ' = ' + t)] }; }
        x = ri(8, 30); s = 3 * x + 3;
        if (Math.random() < .5) return { type: 'num', data: ['three', s], ans: x, trap: [[x + 1, tr('זה המספר האמצעי.', 'That is the middle number.')], [x + 2, tr('זה המספר הגדול.', 'That is the greatest number.')]], q: tr('הסכום של שלושה מספרים עוקבים הוא ' + s + '. מה הקטן מביניהם?', 'Three consecutive numbers add up to ' + s + '. What is the smallest?'), hints: [tr('סמנו את הקטן ב־' + X('x') + '. מה השניים האחרים?', 'Call the smallest ' + X('x') + '. What are the other two?'), X('x + (x + 1) + (x + 2) = ' + s)], steps: [X('3x + 3 = ' + s), X('3x = ' + (s - 3)), X('x = ' + x)] };
a = ri(2, 4); b = a + ri(1, 4); y = ri(3, 12); t = ri(1, 15); k = (b - a) * y - t; if (k < 1) return null;
        return { type: 'num', data: ['same', a, t, b, k], ans: y, trap: [], q: tr('כפלו מספר ב־' + a + ' והוסיפו ' + t + '. אחר כך כפלו את אותו מספר ב־' + b + ' והחסירו ' + k + '. שתי התוצאות שוות. מה המספר?', 'A number was multiplied by ' + a + ', then ' + t + ' was added. The same number was multiplied by ' + b + ', then ' + k + ' was subtracted. Both results are equal. What is the number?'), hints: [tr('כתבו את שני הצדדים כמשוואה עם ' + X('x') + '.', 'Write both sides as an equation with ' + X('x') + '.'), X(a + 'x + ' + t + ' = ' + b + 'x − ' + k)], steps: [X(a + 'x + ' + t + ' = ' + b + 'x − ' + k), X((t + k) + ' = ' + (b - a === 1 ? '' : b - a) + 'x'), X('x = ' + y)] };
      },
      motion: function (L) {
        var p, a, b, t, d;
        if (L === 0) { p = one([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [12, 6, 4], [15, 30, 10], [18, 9, 6]]); a = p[0]; b = p[1]; t = p[2]; return { type: 'num', data: ['taps', a, b], ans: t, trap: [[(a + b) / 2, tr('שני ברזים יחד ממלאים מהר יותר מכל אחד לבד. זה לא ממוצע.', 'Two taps together are faster than each one alone. It is not an average.')], [a + b, tr('ביחד זה מהיר יותר, לא איטי יותר.', 'Together it is faster, not slower.')]], q: tr('ברז אחד ממלא ברֵכה ב־' + a + ' שעות, וברז אחר ב־' + b + ' שעות. פותחים את שניהם. בכמה שעות הברֵכה תתמלא?', 'One tap fills a pool in ' + a + ' hours, another in ' + b + ' hours. Both are open. In how many hours is the pool full?'), hints: [tr('איזה חלק מהברֵכה ממלא כל ברז בשעה אחת?', 'What part of the pool does each tap fill in one hour?'), X('1/' + a + ' + 1/' + b + ' = 1/' + t)], steps: [X('1/' + a + ' + 1/' + b + ' = 1/' + t), tr('בכל שעה מתמלא ' + X('1/' + t) + ' מהברֵכה, ולכן צריך ' + t + ' שעות.', X('1/' + t) + ' of the pool fills every hour, so it takes ' + t + ' hours.')] }; }
        if (L === 1) { a = ri(5, 10) * 10; b = ri(5, 10) * 10; t = ri(2, 5); d = (a + b) * t; if (a === b) return null; return { type: 'num', data: ['meet', a, b, d], ans: a * t, trap: [[t, tr('זה הזמן עד הפגישה, בשעות. שאלו על מרחק.', 'That is the time until they meet, in hours. We asked for a distance.')], [b * t, tr('זה המרחק שעברה הרכבת השנייה.', 'That is the distance of the second train.')]], q: tr('שתי רכבות יוצאות יחד זו לקראת זו. המרחק ביניהן ' + d + ' ק״מ. הראשונה נוסעת ' + a + ' קמ״ש והשנייה ' + b + ' קמ״ש. כמה ק״מ תעבור הראשונה עד הפגישה?', 'Two trains start toward each other, ' + d + ' km apart. The first goes ' + a + ' km/h and the second ' + b + ' km/h. How many km will the first travel until they meet?'), hints: [tr('בכמה ק״מ הן מתקרבות בכל שעה?', 'By how many km do they get closer each hour?'), tr('הן מתקרבות ' + (a + b) + ' ק״מ בשעה.', 'They get ' + (a + b) + ' km closer each hour.')], steps: [X(a + ' + ' + b + ' = ' + (a + b)), X(d + ' ÷ ' + (a + b) + ' = ' + t) + tr(' שעות', ' hours'), X(a + ' × ' + t + ' = ' + a * t)] }; }
        p = mix(one([[30, 60, 40], [40, 60, 48], [60, 90, 72], [20, 30, 24], [12, 6, 8], [10, 15, 12], [40, 120, 60], [30, 20, 24], [70, 30, 42], [80, 120, 96]]).slice(0, 2)); a = p[0]; b = p[1]; t = 2 * a * b / (a + b); d = lcm(a, b);
        return { type: 'num', data: ['avg', a, b], ans: t, trap: [[(a + b) / 2, tr('זאת המלכודת! בחלק האיטי נוסעים יותר זמן, ולכן הממוצע נמוך יותר.', 'That is the trap! The slow part takes more time, so the average is lower.')]], q: tr('נסעו במהירות ' + a + ' קמ״ש, וחזרו באותה דרך במהירות ' + b + ' קמ״ש. מה המהירות הממוצעת בכל הדרך?', 'They drove at ' + a + ' km/h and came back the same way at ' + b + ' km/h. What was the average speed for the whole trip?'), hints: [tr('מהירות ממוצעת היא כל הדרך לחלק לכל הזמן. בחרו אורך דרך נוח.', 'Average speed is the whole distance divided by the whole time. Choose a handy distance.'), tr('נניח שהדרך היא ' + d + ' ק״מ. כמה שעות לקח כל כיוון?', 'Suppose the way is ' + d + ' km. How many hours did each direction take?')], steps: [tr('נניח שהדרך היא ' + d + ' ק״מ לכל כיוון.', 'Suppose the way is ' + d + ' km each direction.'), X(d + ' ÷ ' + a + ' = ' + d / a) + ', ' + X(d + ' ÷ ' + b + ' = ' + d / b), X(2 * d + ' ÷ ' + (d / a + d / b) + ' = ' + t)] };
      },
      chance: function (L) {
        var s, c, n, k, l = [], a, b;
        if (L === 0) { s = ri(4, 10); for (a = 1; a < 7; a++) for (b = 1; b < 7; b++) if (a + b === s) l.push('(' + a + ', ' + b + ')'); return { type: 'num', data: ['sum', s], ans: l.length, trap: [[Math.ceil(l.length / 2), tr('הקוביות שונות: ' + X('(1, 3)') + ' ו־' + X('(3, 1)') + ' הן שתי תוצאות.', 'The dice are different: ' + X('(1, 3)') + ' and ' + X('(3, 1)') + ' are two outcomes.')]], q: tr('מטילים קובייה אדומה וקובייה כחולה. יש 36 תוצאות אפשריות. בכמה מהן הסכום הוא ' + s + '?', 'You roll a red die and a blue die. There are 36 possible outcomes. In how many is the sum ' + s + '?'), hints: [tr('עברו על הקובייה האדומה, מ־1 עד 6. מה צריך בכחולה?', 'Go over the red die, from 1 to 6. What must the blue one be?'), tr('התוצאה הראשונה: ', 'The first outcome: ') + X(l[0])], steps: [X(l.join(' '))] }; }
        if (L === 1) { n = ri(3, 5); k = ri(1, n - 1); for (a = 0; a < 1 << n; a++) { var w = '', z = 0; for (b = 0; b < n; b++) { if (a >> b & 1) { w += '1'; z++; } else w += '0'; } if (z === k) l.push(w); } return { type: 'num', data: ['coins', n, k], ans: l.length, trap: [[1 << n, tr('זה מספר כל התוצאות. שאלו רק על חלק מהן.', 'That is the number of all outcomes. We asked about some of them.')]], q: tr('מטילים מטבע ' + n + ' פעמים. יש ' + (1 << n) + ' רצפים אפשריים. בכמה מהם יוצא ״עץ״ בדיוק ' + (k === 1 ? 'פעם אחת' : k === 2 ? 'פעמיים' : k + ' פעמים') + '?', 'You toss a coin ' + n + ' times. There are ' + (1 << n) + ' possible sequences. In how many is there heads exactly ' + (k === 1 ? 'once' : k === 2 ? 'twice' : k + ' times') + '?'), hints: [tr('סמנו 1 לעץ ו־0 לפלי, ורשמו את הרצפים לפי סדר.', 'Write 1 for heads and 0 for tails, and list the sequences in order.'), tr('רצף אחד לדוגמה: ', 'One sequence: ') + X(l[0])], steps: [X(l.join(', ')), tr('ביחד ' + l.length + ' רצפים.', l.length + ' sequences in all.')] }; }
        if (Math.random() < .5) { k = ri(1, 6); return { type: 'num', data: ['any', k], ans: 11, trap: [[12, tr('הזוג ' + X('(' + k + ', ' + k + ')') + ' נספר פעמיים.', 'The pair ' + X('(' + k + ', ' + k + ')') + ' was counted twice.')], [10, tr('שכחתם את ' + X('(' + k + ', ' + k + ')') + '.', 'You forgot ' + X('(' + k + ', ' + k + ')') + '.')], [25, tr('אלה התוצאות בלי ' + k + '. מה נשאר?', 'Those are the outcomes with no ' + k + '. What is left?')]], q: tr('מטילים שתי קוביות. יש 36 תוצאות. בכמה מהן יוצא ' + k + ' <b>לפחות</b> בקובייה אחת?', 'You roll two dice. There are 36 outcomes. In how many is there a ' + k + ' on <b>at least</b> one die?'), hints: [tr('אולי קל יותר לספור את ההפך: בכמה תוצאות אין ' + k + ' בכלל?', 'Maybe the opposite is easier: in how many outcomes is there no ' + k + ' at all?'), tr('בלי ' + k + ' יש ' + X('5 × 5') + ' תוצאות.', 'With no ' + k + ' there are ' + X('5 × 5') + ' outcomes.')], steps: [X('5 × 5 = 25'), X('36 − 25 = 11')] }; }
        n = ri(3, 6); k = ri(2, 4); s = ri(6, 12); return { type: 'num', data: ['socks', n, k], ans: n * (k - 1) + 1, trap: [[k, tr('זה רק אם יש מזל. צריך להיות <b>בטוחים</b>.', 'Only with luck. You need to be <b>certain</b>.')], [n * (k - 1), tr('עוד אחת! במקרה הגרוע עדיין אין ' + k + ' מאותו צבע.', 'One more! In the worst case there are still not ' + k + ' of one color.')]], q: tr('במגירה גרביים ב־' + n + ' צבעים, ' + s + ' מכל צבע. מוציאים בחושך. כמה גרביים צריך להוציא כדי להיות <b>בטוחים</b> שיש ' + k + ' מאותו צבע?', 'A drawer has socks in ' + n + ' colors, ' + s + ' of each. You pull them out in the dark. How many must you take to be <b>certain</b> of ' + k + ' of the same color?'), hints: [tr('חשבו על המזל הכי גרוע שאפשר.', 'Think of the worst luck possible.'), tr('במקרה הגרוע מוציאים קודם ' + (k - 1) + ' מכל צבע.', 'In the worst case you first take ' + (k - 1) + ' of each color.')], steps: [X(n + ' × ' + (k - 1) + ' = ' + n * (k - 1)), tr('הגרב הבא חייב להשלים ' + k + ' מאותו צבע: ', 'The next sock must complete ' + k + ' of one color: ') + X(n * (k - 1) + ' + 1 = ' + (n * (k - 1) + 1))] };
      },
      growth: function (L) {
        var n, k, c, i, g;
        if (L === 0) { n = one([20, 30, 40, 50, 60, 100]); c = n * (n + 1) / 2; return { type: 'num', data: ['gauss', n], ans: c, trap: [[n * (n + 1), tr('כל מספר נספר פעמיים. צריך חצי.', 'Every number was counted twice. You need half.')]], q: tr('בלי מחשבון, ובלי לחבר אחד אחד: ', 'No calculator, and without adding one by one: ') + X('1 + 2 + 3 + … + ' + n + ' = ?'), hints: [tr('חברו את הראשון עם האחרון, ואת השני עם הלפני אחרון.', 'Add the first to the last, and the second to the one before last.'), tr('כל זוג שווה ' + (n + 1) + '. כמה זוגות יש?', 'Each pair is ' + (n + 1) + '. How many pairs are there?')], steps: [tr(n / 2 + ' זוגות, כל אחד ' + (n + 1) + ':', n / 2 + ' pairs, each ' + (n + 1) + ':'), X(n / 2 + ' × ' + (n + 1) + ' = ' + c)] }; }
        k = one([4, 3]); n = one([10, 15, 20, 25, 50]); c = (k - 1) * n + 1;
        g = '<svg viewBox="-6 -8 ' + (k === 4 ? 172 : 112) + ' 56" class="map wide" aria-hidden="true">'; for (i = 0; i < 4; i++) g += k === 4 ? (i ? '' : '<path d="M0 0V40"/>') + '<path d="M' + i * 40 + ' 0H' + (i + 1) * 40 + 'V40H' + i * 40 + '"/>' : ''; if (k === 3) { g += '<path d="M0 40L20 4"/>'; for (i = 0; i < 4; i++) g += i % 2 ? '<path d="M' + i * 20 + ' 4H' + (i * 20 + 40) + 'L' + (i * 20 + 20) + ' 40"/>' : '<path d="M' + i * 20 + ' 40H' + (i * 20 + 40) + 'L' + (i * 20 + 20) + ' 4"/>'; } g += '</svg>';
        var nm = k === 4 ? tr('ריבועים', 'squares') : tr('משולשים', 'triangles');
        if (L === 1) return { type: 'num', data: ['match', k, n], ans: c, pic: g, trap: [[k * n, tr('לצורות צמודות יש צלע משותפת. אל תספרו אותה פעמיים.', 'Neighbors share a side. Do not count it twice.')], [(k - 1) * n, tr('כמעט! לצורה הראשונה צריך גפרור אחד נוסף.', 'Almost! The first shape needs one extra match.')]], q: tr('בונים שורה של ' + nm + ' מגפרורים. בציור יש 4. כמה גפרורים צריך ל־' + n + ' ' + nm + '?', 'You build a row of ' + nm + ' from matches. The picture shows 4. How many matches are needed for ' + n + ' ' + nm + '?'), hints: [tr('כמה גפרורים מוסיפה כל צורה חדשה?', 'How many matches does each new shape add?'), tr('לראשונה ' + k + ' גפרורים, ולכל צורה נוספת ' + (k - 1) + '.', 'The first needs ' + k + ' matches, and each new one adds ' + (k - 1) + '.')], steps: [X('1 + ' + (k - 1) + ' × ' + n + ' = ' + c)] };
        n = ri(12, 40); c = (k - 1) * n + 1; return { type: 'num', data: ['back', k, c], ans: n, pic: g, trap: [[(c - 1) / k, tr('כל צורה חדשה מוסיפה רק ' + (k - 1) + ' גפרורים.', 'Each new shape adds only ' + (k - 1) + ' matches.')]], q: tr('ממשיכים את השורה באותו אופן, ומשתמשים בדיוק ב־' + c + ' גפרורים. כמה ' + nm + ' יש בשורה?', 'You continue the row in the same way and use exactly ' + c + ' matches. How many ' + nm + ' are in the row?'), hints: [tr('כתבו כלל: כמה גפרורים צריך ל־' + X('n') + ' ' + nm + '?', 'Write a rule: how many matches for ' + X('n') + ' ' + nm + '?'), X('1 + ' + (k - 1) + ' × n = ' + c)], steps: [X(c + ' − 1 = ' + (c - 1)), X((c - 1) + ' ÷ ' + (k - 1) + ' = ' + n)] };
      },
      cages: function (L) {
        var n = L ? 4 : 3, sol = latin(n).map(function (x) { return x + 1; }), own = sol.map(function () { return -1; }), cg = [], i;
        mix(range(0, n * n - 1)).forEach(function (s) { if (own[s] >= 0) return; var c = [s], want = L === 0 ? 2 : ri(2, 3); own[s] = cg.length; while (c.length < want) { var nb = []; c.forEach(function (x) { [x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1, x - n, x + n].forEach(function (y) { if (y >= 0 && y < n * n && own[y] < 0) nb.push(y); }); }); if (!nb.length) break; var y = one(nb); own[y] = cg.length; c.push(y); } cg.push(c); });
        if (cg.filter(function (c) { return c.length === 1; }).length > (L ? 2 : 1)) return null;
        var C = cg.map(function (c) { var v = c.map(function (x) { return sol[x]; }), op = c.length === 1 ? '' : L === 2 && c.length === 2 ? one(['−', '×', '+']) : L === 2 ? one(['×', '+']) : L === 1 && Math.random() < .4 ? '×' : '+'; return { c: c, op: op, t: go(v, op) }; });
        function go(v, op) { return op === '×' ? v.reduce(function (a, b) { return a * b; }) : op === '−' ? Math.abs(v[0] - v[1]) : sum(v); }
        function bad(v) { var o = {}; C.forEach(function (k) { if (go(k.c.map(function (x) { return v[x]; }), k.op) !== k.t) k.c.forEach(function (x) { o[x] = 1; }); }); return Object.keys(o).map(Number); }
        if (allLatin(n).filter(function (a) { return !bad(a.map(function (x) { return x + 1; })).length; }).length !== 1) return null;
        return { type: 'fill', look: 'cage', cols: n, syms: range(1, n), sol: sol, cages: C, cells: sol.map(function (_, k) { var o = own[k], r = Math.floor(k / n), c = k % n, first = Math.min.apply(0, cg[o]) === k; return { r: r + 1, c: c + 1, v: null, tag: first ? C[o].t + C[o].op : '', b: [r === 0 || own[k - n] !== o, c === n - 1 || own[k + 1] !== o, r === n - 1 || own[k + n] !== o, c === 0 || own[k - 1] !== o] }; }), check: function (v) { var d = dupes(v, lines(n)); return res(d.length ? d : bad(v)); },
          q: tr('בכל שורה ובכל טור 1 עד ' + n + ', כל מספר פעם אחת. בכל כלוב, הפעולה נותנת את המספר שבפינה.', '1 to ' + n + ' once in each row and column. In each cage, the operation gives the number in the corner.'), hints: [tr('התחילו מכלוב שיש לו רק אפשרות אחת או שתיים.', 'Start from a cage with only one or two options.'), tr('בפינה הימנית העליונה נמצא ' + sol[n - 1] + '.', 'The top right corner is ' + sol[n - 1] + '.')], steps: [] };
      },
      claims: function (L, i) { return pick(W.CLAIMS, i); }
    }
  };
  function pick(l, i) { var x = l[i % l.length], e = TR && TR.en && x.en ? x.en : x.he || x; return { type: 'pick', q: e[0], opts: mix(e[1]), ans: e[1][0], hints: [e[2]], steps: [e[3]], id: i % l.length }; }

  var TOPICS = {
    1: [['scale', '⚖️', 'כַּמָּה שָׁוֶה?', 'How much is it?'], ['latin', '🐾', 'כָּל חַיָּה פַּעַם אַחַת', 'Each animal once'], ['next', '🐛', 'מָה הַבָּא?', 'What comes next?'], ['queue', '🚶', 'מִי בַּתּוֹר?', 'Who is in line?'], ['word', '🔑', 'מִלָּה סוֹדִית', 'he'], ['bricks', '🧱', 'קִיר לְבֵנִים', 'Brick wall']],
    2: [['scale', '⚖️', 'משוואות פירות', 'Fruit equations'], ['who', '🎭', 'מי אני?', 'Who am I?'], ['signs', '➕', 'פלוס או מינוס', 'Plus or minus'], ['tri', '🔺', 'משולש קסם', 'Magic triangle'], ['queue', '🚶', 'סדר בתור', 'Order in line'], ['riddle', '💬', 'חידות מילים', 'he']],
    3: [['magic', '✨', 'ריבוע קסם', 'Magic square'], ['target', '🎯', 'מגיעים למטרה', 'Hit the target'], ['cipher', '🔐', 'צופן סודי', 'he'], ['digits', '🍀', 'ציורים וספרות', 'Pictures and digits'], ['ways', '👕', 'כמה אפשרויות?', 'How many ways?'], ['boxes', '🎁', 'איפה האוצר?', 'Where is the treasure?']],
    4: [['lost', '🧽', 'ספרות שנמחקו', 'Rubbed out digits'], ['code', '🔢', 'קוד לכספת', 'Safe code'], ['meet', '🚌', 'מתי ייפגשו?', 'When will they meet?'], ['liars', '🎭', 'אמת או שקר', 'Truth or lie'], ['fair', '🧪', 'ניסוי הוגן', 'Fair test'], ['link', '🔗', 'קשר בין מילים', 'he']],
    5: [['twentyfour', '🎯', 'להגיע ל־24', 'Make 24'], ['heads', '🐇', 'ראשים ורגליים', 'Heads and legs'], ['count', '🤝', 'לספור בחוכמה', 'Clever counting'], ['divis', '✂️', 'מתחלק או לא', 'Divisible or not'], ['race', '🏁', 'סדר במרוץ', 'Race order'], ['proof', '🔎', 'מה באמת הוכח?', 'What was really proven?']],
    6: [['ages', '🧮', 'בעיות עם נעלם', 'Find the unknown'], ['motion', '🚄', 'קצב ומהירות', 'Rate and speed'], ['chance', '🎲', 'סיכויים', 'Chance'], ['growth', '📈', 'מוצאים כלל', 'Find the rule'], ['cages', '🔲', 'כלובי מספרים', 'Number cages'], ['claims', '🗣️', 'טיעון חזק או חלש', 'Strong or weak argument']]
  };
  var BANK = { riddle: 'RIDDLES', fair: 'FAIR', link: 'LINKS', proof: 'PROOF', claims: 'CLAIMS' };
  function make(g, id, L, i) { for (var z = 0; z < 4000; z++) { var p = K[g][id](L, i || 0); if (p) { p.trap = (p.trap || []).filter(function (x) { return x[0] !== p.ans; }); p.topic = id; p.L = L; return p; } } throw new Error('no puzzle ' + g + ' ' + id + ' ' + L); }
  var A = { make: make, TOPICS: TOPICS, calc: calc, bank: function (id) { return BANK[id] ? W[BANK[id]].length : 0; } };
  G.PUZ = A; if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
