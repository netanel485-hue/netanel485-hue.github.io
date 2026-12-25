/* כלי החשבון של כיתה ג׳: יוצרי משימות לסוגים שב-shared/mathwidgets.js ו-shared/mathwidgets5.js. 25/12/2026. נטען אחרי gen3.js ו-mathwidgets5.js. */
(function (G, H) {
  'use strict';
  var tr = TR.tr, u = G.u, g = G.geo, M = u.M, N = u.N, E = u.E, fmt = u.fmt, K = MW.kinds, U = H.u, X = U.X, DV = U.DV, P1 = U.P1, PN = U.PN;
  if (!TR.en) MW.div = ':';
  function task(type, L, prompt, ans, why, hint, steps, extra) { var t = { kind: 'mw', type: type, L: L, prompt: prompt, ans: ans, why: why, hint: hint, steps: steps }; for (var k in extra) t[k] = extra[k]; return t; }
  function mix(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function some(R, n, lo, hi, ok) { var o = [], i = 0; while (o.length < n && i++ < 8000) { var x = R.i(lo, hi); if (ok(x) && o.indexOf(x) < 0) o.push(x); } return o; }
  function multi(type, L, prompt, good, bad, why, hint, steps, R, html, extra) {
    var all = mix(good.map(function (x) { return [x, 1]; }).concat(bad.map(function (x) { return [x, 0]; })), R), ans = []; all.forEach(function (x, i) { if (x[1]) ans.push(i); });
    extra = extra || {}; extra.items = all.map(function (x) { return html(x[0]); }); if (extra.name) extra.labels = all.map(function (x) { return extra.name(x[0]); }); delete extra.name;
    return task(type, L, prompt, ans, why, hint, steps, extra);
  }
  function fields(type, L, prompt, list, hint, steps, extra) { extra = extra || {}; extra.fields = list.map(function (x) { return { l: x[0], a: x[1] }; }); return task(type, L, prompt, list.map(function (x) { return x[1]; }), steps[steps.length - 1], hint, steps, extra); }

  /* ---------- numbers ---------- */
  function pv(L, R) {
    var n, p, i, d, k; do { n = L === 1 ? R.i(1111, 9999) : R.i(1000, 9999); d = U.ds(n); } while (L === 1 ? d.indexOf(0) >= 0 : L === 2 && d.filter(function (x) { return !x; }).length !== 1);
    if (L === 3) { k = R.pick([1, 2]); var big = Math.floor(n / Math.pow(10, k)), rest = n % Math.pow(10, k); p = tr(M(big) + ' ' + PN[k] + (rest ? ' ועוד ' + M(rest) : ''), M(big) + ' ' + TR.e(PN[k]) + (rest ? ' and ' + M(rest) : ''));
      return task('g3-pv', L, tr('בנו את המספר: ' + p, 'Build the number: ' + TR.e(p)), n, X(big * Math.pow(10, k), ' + ', rest, ' = ', n), k === 2 ? tr('10 מאות הן אלף אחד.', '10 hundreds are one thousand.') : tr('10 עשרות הן מאה אחת.', '10 tens are one hundred.'), [X(big, ' × ', Math.pow(10, k), ' = ', big * Math.pow(10, k)), X(big * Math.pow(10, k), ' + ', rest, ' = ', n)], { cols: 4 }); }
    p = []; for (i = 3; i >= 0; i--) if (d[i]) p.push(d[i] * Math.pow(10, i)); if (L === 2) p = mix(p, R);
    return task('g3-pv', L, tr('בנו את המספר: ', 'Build the number: ') + E(M(p.map(fmt).join(' + '))), n, E(M(p.map(fmt).join(' + ') + ' = ' + fmt(n))), tr('כל חלק שייך למקום אחד. מקום שלא הופיע נשאר 0.', 'Each part belongs to one place. A place that does not appear stays 0.'), p.map(function (x) { var j = String(x).length - 1; return tr(N(x) + ' הולך למקום ' + P1[j], N(x) + ' goes to the ' + TR.e(P1[j]) + ' place'); }), { cols: 4 });
  }
  function order(L, R) {
    var s, x = R.i(1, 8) * 1000, n = L === 1 ? 4 : 5, dn = L === 3 && R.f() < .5; if (L === 1) s = [R.i(110, 990)].concat(some(R, 3, 1000, 9999, function () { return true; })); else { var y = R.i(1, 9), z = R.i(0, 9), w = R.i(1, 9); s = [x + y * 100 + z * 10 + w, x + z * 100 + y * 10 + w, x + w * 100 + z * 10 + y, x + y * 100 + w * 10 + z, x + 1000 + z].filter(function (v, i, a) { return a.indexOf(v) === i; }); }
    if (s.length < n) return order(L, R); var a = s.slice().sort(function (p, q) { return dn ? q - p : p - q; }); s = mix(s, R); if (JSON.stringify(s) === JSON.stringify(a)) s.reverse(); var line = E(M(a.map(fmt).join(dn ? ' > ' : ' < ')));
    return task('g3-order', L, dn ? tr('סדרו מהגדול לקטן (הקישו לפי הסדר)', 'Order from greatest to smallest (tap in order)') : tr('סדרו מהקטן לגדול (הקישו לפי הסדר)', 'Order from smallest to greatest (tap in order)'), a, line, tr('משווים אלפים, אחר כך מאות, עשרות ויחידות.', 'Compare thousands, then hundreds, tens and ones.'), [tr('הראשון: ' + N(a[0]), 'The first one: ' + N(a[0])), line], { items: s, desc: dn });
  }
  function line(L, R) {
    var st = L === 1 ? 10 : R.pick([100, 100, 1000]), span = st * 10, from = st === 1000 ? 0 : R.i(L === 1 ? 1 : 1, 9) * (st * 10), at = R.i(1, 9), v = from + at * st, off = L === 1 ? 0 : R.i(1, st / 2 - 1) * (R.f() < .5 ? -1 : 1), n = v + off; if (n <= from || n >= from + span) return line(L, R);
    return { kind: 'mw', type: 'g3-line', L: L, prompt: off ? tr('איפה נמצא בערך ' + N(n) + '? סמנו את הקו הקרוב ביותר', 'About where is ' + N(n) + '? Mark the closest tick') : tr('שימו את הסימן במקום של ' + N(n), 'Put the marker at ' + N(n)), ans: v, from: from, to: from + span, n: 10, at: at, mode: 'place', tol: st * .01, marks: [[5, fmt(from + 5 * st)]],
      why: off ? tr(N(n) + ' קרוב ביותר ל־' + N(v) + '.', N(n) + ' is closest to ' + N(v) + '.') : tr(N(n) + ' נמצא ' + (at === 1 ? 'קפיצה אחת' : M(at) + ' קפיצות') + ' של ' + N(st) + ' אחרי ' + N(from) + '.', N(n) + ' is ' + (at === 1 ? 'one jump' : M(at) + ' jumps') + ' of ' + N(st) + ' after ' + N(from) + '.'), hint: tr('כל קפיצה על הישר היא ' + N(st) + '.', 'Each jump on the line is ' + N(st) + '.'), steps: [tr('כל קפיצה על הישר היא ' + N(st) + '.', 'Each jump on the line is ' + N(st) + '.'), X(from, ' + ', at, ' × ', st, ' = ', v)] };
  }
  function seq(L, R) {
    var st = R.pick(L === 1 ? [10, 100, 5, 50] : L === 2 ? [20, 25, 50, 200, 500] : [25, 150, 250, 300, 15]), up = L === 1 || R.f() < .6, a = R.i(1, 9) * (st >= 100 ? 100 : 10) + (up ? 0 : 6 * st), s = [], i; for (i = 0; i < 6; i++) s.push(a + (up ? i : -i) * st); if (s[5] < 0) return seq(L, R);
    return fields('g3-seq', L, tr('המשיכו את הסדרה: ', 'Continue the sequence: ') + E(M(s.slice(0, 3).map(fmt).join(', '))), [[tr('המספר הבא', 'The next number'), s[3]], [tr('ואחריו', 'And after it'), s[4]], [tr('ועוד אחד', 'And one more'), s[5]]], tr('בדקו בכמה קופצים ממספר למספר.', 'Check how big the jump from number to number is.'), [tr((up ? 'מוסיפים ' : 'מורידים ') + N(st) + ' בכל פעם.', (up ? 'Add ' : 'Take away ') + N(st) + ' each time.'), E(M(s.map(fmt).join(', ')))]);
  }
  function even(L, R) {
    var ev = R.f() < .5, hi = [0, 99, 999, 9999][L], n = R.i(3, 5), ok = function (x) { return (x % 2 === 0) === ev; }, by = function (a, b) { return a - b; }, good = some(R, n, 11, hi, ok), bad = some(R, 8 - n, 11, hi, function (x) { return !ok(x); }), h = tr('מסתכלים רק על ספרת היחידות: 0, 2, 4, 6, 8 הן זוגיות.', 'Look only at the ones digit: 0, 2, 4, 6, 8 are even.');
    return multi('g3-even', L, ev ? tr('סמנו את כל המספרים הזוגיים', 'Mark all the even numbers') : tr('סמנו את כל המספרים האי־זוגיים', 'Mark all the odd numbers'), good, bad, E(M(good.slice().sort(by).map(fmt).join(', '))), h, [h], R, function (x) { return M(fmt(x)); });
  }

  /* ---------- addition and subtraction ---------- */
  function near(L, R) {
    var r = R.pick(L === 1 ? [100] : [100, 200, 300, 1000]), o = L === 1 ? 1 : R.i(1, 2), pl = R.f() < .5, a = R.i(r + 40, L === 1 ? 480 : r + 3000), n = r - o, b = pl ? a + r : a - r, c = pl ? b - o : b + o, S = pl ? ' + ' : ' − ', T = pl ? ' − ' : ' + ';
    return fields('g3-near', L, tr('חשבו בדרך קלה: ', 'Calculate the easy way: ') + X(a, S, n), [[X(a, S, r), b], [tr('ומתקנים: ', 'Now fix it: ') + E(M(T.trim() + ' ' + o)), c]], tr(N(n) + ' הוא כמעט ' + N(r) + '. מחשבים עם ' + N(r) + ' ואז מתקנים.', N(n) + ' is almost ' + N(r) + '. Calculate with ' + N(r) + ' and then fix it.'), [X(a, S, r, ' = ', b), X(b, T, o, ' = ', c)]);
  }
  function col(L, R, sub) {
    var a, b, c, ok, i = 0;
    do {
      a = L === 1 ? R.i(230, 960) : R.i(1500, 9400); b = L === 1 ? R.i(105, 600) : R.i(L === 3 ? 260 : 1050, 6500); ok = sub ? a - b >= 30 : a + b <= (L === 1 ? 999 : 9999); if (!ok) continue;
      c = K.column.cols({ a: a, b: b, sub: sub }).filter(function (x) { return x.out; }).length; ok = L === 1 ? c === 1 : L === 2 ? c === 1 || c === 2 : c > 1;
    } while (!ok && i++ < 900);
    if (!ok) return col(L, R, sub); var v = sub ? a - b : a + b;
    return task(sub ? 'g3-sub' : 'g3-add', L, sub ? tr('חסרו במאונך: ', 'Subtract in columns: ') + X(a, ' − ', b) : tr('חברו במאונך: ', 'Add in columns: ') + X(a, ' + ', b), v, X(a, sub ? ' − ' : ' + ', b, ' = ', v), sub ? tr('מתחילים מהיחידות. אין מספיק? פורטים 1 מהמקום הבא, והוא שווה 10.', 'Start with the ones. Not enough? Borrow 1 from the next place, and it is worth 10.') : tr('מתחילים מהיחידות. אם יצא 10 או יותר, מעבירים 1 למקום הבא.', 'Start with the ones. If you get 10 or more, carry 1 to the next place.'), sub ? U.subSteps(a, b) : U.addSteps(a, b), { a: a, b: b, sub: sub });
  }
  function bal(L, R) {
    var un = L === 1 ? 10 : 100, a = R.i(3, 30) * un, b = R.i(2, 20) * un, c, s = a + b; do { c = R.i(1, 20) * un; } while (c >= s || c === a || c === b); var sw = L > 1 && R.f() < .5, x = X(a, ' + ', b), y = X(c, ' + ', U.BOX), pr = sw ? X(U.BOX, ' + ', c, ' = ', a, ' + ', b) : X(a, ' + ', b, ' = ', c, ' + ', U.BOX);
    return fields('g3-bal', L, tr('שני הצדדים שווים. איזה מספר חסר? ', 'Both sides are equal. Which number is missing? ') + pr, [[tr('הצד המלא: ', 'The full side: ') + x, s], [tr('המספר החסר', 'The missing number'), s - c]], tr('קודם מחשבים את הצד שבו יודעים הכול.', 'First work out the side where everything is known.'), [X(a, ' + ', b, ' = ', s), X(s, ' − ', c, ' = ', s - c)]);
  }

  /* ---------- multiplication and division ---------- */
  function same(L, R) {
    var t = R.pick(L === 1 ? [12, 20, 10, 30] : L === 2 ? [12, 18, 24, 30, 40, 36] : [36, 48, 24, 72, 54, 56]), good = [], bad = [], i, j, sh = function (z) { return X(z[0], ' × ', z[1]); }; for (i = 1; i <= 10; i++) for (j = 1; j <= 10; j++) { if (i * j === t) good.push([i, j]); else if (i > 1 && j > 1 && Math.abs(i * j - t) <= 8) bad.push([i, j]); }
    good = mix(good, R).slice(0, 4); bad = mix(bad, R).slice(0, 8 - good.length); if (good.length + bad.length < 8) return same(L, R);
    return multi('g3-same', L, tr('סמנו את כל התרגילים שהתוצאה שלהם ' + M(t), 'Mark all the exercises whose result is ' + M(t)), good, bad, good.map(sh).join(', '), tr('בודקים כל תרגיל, אחד אחרי השני.', 'Check each exercise, one after the other.'), good.map(function (z) { return X(z[0], ' × ', z[1], ' = ', t); }), R, sh);
  }
  function dots(a, b, col) { var s = '', i, j, z = 20; for (i = 0; i < b; i++) for (j = 0; j < a; j++) s += '<circle cx="' + (12 + i * z) + '" cy="' + (12 + j * z) + '" r="7.5" fill="' + (col || g.BLUE) + '"/>'; return g.svg(b * z + 4, a * z + 4, s, tr('עיגולים בשורות', 'Dots in rows')); }
  function fam(L, R) {
    var a = L === 1 ? R.i(2, 5) : R.i(3, 9), b, p; do { b = R.i(3, 9); } while (b === a); p = a * b;
    return fields('g3-fam', L, tr('משפחה אחת: כפל ושני חילוקים', 'One family: a multiplication and two divisions'), [[X(a, ' × ', b), p], [X(p, DV, a), b], [X(p, DV, b), a]], tr('כל תרגיל כפל נותן שני תרגילי חילוק.', 'Each multiplication gives two divisions.'), [X(a, ' × ', b, ' = ', p), X(p, DV, a, ' = ', b), X(p, DV, b, ' = ', a)], L < 3 ? { fig: dots(a, b) } : {});
  }
  function rectFig(a, t, o) { return g.svg(300, 118, '<rect x="44" y="26" width="160" height="80" fill="' + g.FILL + '" stroke="' + g.BLUE + '" stroke-width="3"/><rect x="204" y="26" width="76" height="80" fill="#FFEDD5" stroke="' + g.BLUE + '" stroke-width="3"/>' + g.txt(124, 13, t) + g.txt(242, 13, o) + g.txt(34, 66, a, { a: 'end' }) + g.txt(124, 66, a + ' × ' + t) + g.txt(242, 66, a + ' × ' + o), tr('מלבן שמחולק לשניים', 'A rectangle split in two')); }
  function parts(L, R) {
    var a = R.i(L === 1 ? 2 : 3, L === 1 ? 5 : 9), t = L === 1 ? 10 : R.i(1, L === 2 ? 4 : 9) * 10, o = R.i(2, 9), p = a * (t + o);
    return fields('g3-parts', L, tr('חשבו בחלקים: ', 'Work it out in parts: ') + X(a, ' × ', t + o), [[X(a, ' × ', t), a * t], [X(a, ' × ', o), a * o], [tr('ביחד', 'Together'), p]], tr('מפרקים את ' + M(t + o) + ' ל־' + M(t) + ' ועוד ' + M(o) + ', וכופלים כל חלק.', 'Split ' + M(t + o) + ' into ' + M(t) + ' and ' + M(o) + ', and multiply each part.'), [X(a, ' × ', t, ' = ', a * t), X(a, ' × ', o, ' = ', a * o), X(a * t, ' + ', a * o, ' = ', p)], { fig: rectFig(a, t, o) });
  }
  function tens(L, R) {
    var a = R.i(2, 9), b = R.i(2, 9), p = a * b; if (L === 3 && R.f() < .5) return fields('g3-tens', L, tr('עוזר אחד לשני: חשבו לפי הסדר', 'One helps the next: calculate in order'), [[X(p, DV, a), b], [X(p * 10, DV, a), b * 10], [X(p * 100, DV, a), b * 100]], tr('המספר גדל פי 10, ולכן גם התוצאה גדלה פי 10.', 'The number is 10 times as big, so the result is 10 times as big too.'), [X(p, DV, a, ' = ', b), X(p * 10, DV, a, ' = ', b * 10), X(p * 100, DV, a, ' = ', b * 100)]);
    return fields('g3-tens', L, tr('עוזר אחד לשני: חשבו לפי הסדר', 'One helps the next: calculate in order'), [[X(a, ' × ', b), p], [X(a, ' × ', b * 10), p * 10]].concat(L > 1 ? [[X(a, ' × ', b * 100), p * 100]] : []), tr('המספר גדל פי 10, ולכן גם התוצאה גדלה פי 10.', 'The number is 10 times as big, so the result is 10 times as big too.'), [X(a, ' × ', b, ' = ', p), X(a, ' × ', b * 10, ' = ', p * 10)].concat(L > 1 ? [X(a, ' × ', b * 100, ' = ', p * 100)] : []));
  }
  function remFig(a, b) { var s = '', i, q = Math.floor(a / b), z = 19; for (i = 0; i < a; i++) { var r = Math.floor(i / b), c = i % b; s += '<circle cx="' + (12 + c * z) + '" cy="' + (12 + r * z) + '" r="7" fill="' + (r < q ? g.BLUE : '#EA580C') + '"/>'; } return g.svg(b * z + 6, Math.ceil(a / b) * z + 6, s, tr('עיגולים בשורות', 'Dots in rows')); }
  function remT(L, R) {
    var b = L === 1 ? R.i(2, 5) : R.i(3, 9), q = R.i(2, L === 1 ? 5 : 9), r = R.i(1, b - 1), a = b * q + r;
    return fields('g3-rem', L, tr('חלקו עם שארית: ', 'Divide with a remainder: ') + X(a, DV, b), [[tr('כמה קבוצות שלמות של ' + M(b) + '?', 'How many full groups of ' + M(b) + '?'), q], [tr('כמה נשאר?', 'How many are left?'), r]], tr('השארית תמיד קטנה מהמספר שמחלקים בו.', 'The remainder is always smaller than the number we divide by.'), [X(b, ' × ', q, ' = ', b * q), X(a, ' − ', b * q, ' = ', r)], L === 1 ? { fig: remFig(a, b) } : {});
  }
  function divi(L, R) {
    var k = R.pick([2, 5, 10]), n = R.i(3, 5), hi = [0, 99, 999, 9999][L], ok = function (x) { return x % k === 0; }, good = some(R, n, 11, hi, ok), bad = some(R, 8 - n, 11, hi, function (x) { return !ok(x) && (k !== 10 || x % 5 || R.f() < .5); }), h = k === 2 ? tr('מתחלק ב־2: ספרת היחידות זוגית.', 'Divisible by 2: the ones digit is even.') : k === 5 ? tr('מתחלק ב־5: ספרת היחידות היא 0 או 5.', 'Divisible by 5: the ones digit is 0 or 5.') : tr('מתחלק ב־10: ספרת היחידות היא 0.', 'Divisible by 10: the ones digit is 0.');
    return multi('g3-divi', L, tr('סמנו את כל המספרים שמתחלקים ב־' + M(k), 'Mark all the numbers divisible by ' + M(k)), good, bad, E(M(good.slice().sort(function (a, b) { return a - b; }).map(fmt).join(', '))), h, [h], R, function (x) { return M(fmt(x)); });
  }
  function splitT(L, R) {
    var b, q, s, a; do { b = R.i(L === 1 ? 2 : 3, L === 1 ? 5 : 8); q = R.i(11, L === 1 ? 19 : L === 2 ? 24 : 32); a = b * q; s = U.split(a, b); } while (!s || a > 199);
    return fields('g3-split', L, tr('חלקו בחלקים: ', 'Divide in parts: ') + X(a, DV, b), [[X(s[0], DV, b), s[0] / b], [X(s[1], DV, b), s[1] / b], [tr('ביחד', 'Together'), q]], tr('מפרקים את ' + M(a) + ' לשני מספרים שקל לחלק ב־' + M(b) + ': ' + M(s[0]) + ' ועוד ' + M(s[1]) + '.', 'Split ' + M(a) + ' into two numbers that are easy to divide by ' + M(b) + ': ' + M(s[0]) + ' and ' + M(s[1]) + '.'), [X(s[0], DV, b, ' = ', s[0] / b), X(s[1], DV, b, ' = ', s[1] / b), X(s[0] / b, ' + ', s[1] / b, ' = ', q)]);
  }
  function ops(L, R) {
    var a, b, c, t, v, i = 0; do { a = R.i(2, 9); b = R.i(2, 9); c = R.i(2, 9); t = R.pick(L === 1 ? [[a, '+', b, '×', c], [b * c + a, '−', b, '×', c], [a, '×', '(', b, '+', c, ')']] : L === 2 ? [['(', a, '+', b, ')', '×', c], [a * 10, '−', b, '×', c], [a, '+', b * c, '÷', c], ['(', a + b, '−', b, ')', '×', c]] : [[a, '×', b, '+', c, '×', 2], [a * 10, '−', '(', b, '+', c, ')', '×', 2], [a * b, '÷', '(', a - 1, '+', 1, ')', '+', c], ['(', a * 10, '−', b, ')', '×', 2]]); v = run(t); } while (!v && i++ < 300);
    return v ? task('g3-ops', L, tr('פתרו לפי הסדר הנכון', 'Solve in the correct order'), v.ans, E(M(K.ops.show(t) + ' = ' + fmt(v.ans))), tr('קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.', 'First brackets, then multiplication and division, and then addition and subtraction.'), v.steps, { toks: t }) : ops(1, R);
  }
  function run(t) { var s = [], i; while (t.length > 1) { i = K.ops.next(t); if (i < 0) return null; t = K.ops.apply(t, i); s.push(K.ops.show(t)); if (t.some(function (x) { return typeof x === 'number' && (x < 0 || x !== Math.floor(x)); })) return null; } return t[0] > 0 ? { ans: t[0], steps: s } : null; }

  /* ---------- geometry ---------- */
  var NM = { a: [tr('חדה', 'acute'), 20, 80, 45, tr('סגורה יותר מפינה של דף', 'More closed than the corner of a page')], r: [tr('ישרה', 'right'), 85, 95, 90, tr('בדיוק כמו פינה של דף', 'Exactly like the corner of a page')], o: [tr('קהה', 'obtuse'), 100, 170, 130, tr('פתוחה יותר מפינה של דף', 'More open than the corner of a page')], s: [tr('שטוחה', 'straight'), 180, 180, 180, tr('שתי השוקיים יוצרות קו ישר', 'The two sides make a straight line')] };
  function angle(L, R) {
    var k = R.pick(L === 1 ? ['a', 'r', 'o'] : ['a', 'r', 'o', 's']), z = NM[k]; if (k === 'a') z = [z[0], L === 3 ? 10 : 20, z[2], z[3], z[4]];
    return task('g3-angle', L, tr('בנו זווית ' + z[0], 'Build ' + (/^[aeio]/.test(TR.e(z[0])) ? 'an ' : 'a ') + TR.e(z[0]) + ' angle'), z[3], z[4], tr('מתחילים מפינה של דף, ומשם פותחים או סוגרים.', 'Start from the corner of a page, and open or close from there.'), [z[4]], { lo: z[1], hi: z[2] });
  }
  function tris(L, R) {
    var k = R.pick(['a', 'r', 'o']), all = []; ['a', 'r', 'o'].forEach(function (x) { mix([0, 1, 2], R).slice(0, 2).forEach(function (i) { all.push([x, i]); }); }); var ok = function (z) { return z[0] === k; }, nm = U.TA[k];
    return multi('g3-tris', L, tr('סמנו את כל המשולשים שהם ' + { a: 'חדי־זוויות', r: 'ישרי־זווית', o: 'קהי־זווית' }[k], 'Mark all the ' + { a: 'acute', r: 'right', o: 'obtuse' }[k] + ' triangles'), all.filter(ok), all.filter(function (z) { return !ok(z); }), k === 'a' ? tr('בכל אחד מהם שלוש הזוויות חדות.', 'In each of them all three angles are acute.') : k === 'r' ? tr('בכל אחד מהם יש זווית ישרה אחת.', 'Each of them has one right angle.') : tr('בכל אחד מהם יש זווית קהה אחת.', 'Each of them has one obtuse angle.'), tr('מחפשים את הזווית הגדולה ביותר בכל משולש.', 'Look for the biggest angle in each triangle.'), [tr('מחפשים את הזווית הגדולה ביותר בכל משולש.', 'Look for the biggest angle in each triangle.')], R, function (z) { return U.triPic(z[0], z[1]); }, { big: 1, name: function (z) { return tr('משולש', 'A triangle'); } });
  }
  function peri(L, R) {
    var a = R.i(4, L === 1 ? 9 : 25), b = R.i(2, a - 1), f = g.svg(250, 128, g.poly([[45, 12], [225, 12], [225, 97], [45, 97]]) + g.txt(135, 115, a) + g.txt(36, 54, b, { a: 'end' }), tr('מלבן', 'A rectangle'));
    return fields('g3-peri', L, tr('מה היקף המלבן? (המידות בס״מ)', 'What is the perimeter of the rectangle? (measurements in cm)'), [[tr('שתי הצלעות הארוכות', 'The two long sides'), 2 * a], [tr('שתי הצלעות הקצרות', 'The two short sides'), 2 * b], [tr('ההיקף', 'The perimeter'), 2 * (a + b)]], tr('במלבן כל שתי צלעות זו מול זו שוות.', 'In a rectangle, each two sides opposite each other are equal.'), [X(a, ' + ', a, ' = ', 2 * a), X(b, ' + ', b, ' = ', 2 * b), X(2 * a, ' + ', 2 * b, ' = ', 2 * (a + b))], { fig: f });
  }
  function rect(L, R) { var t; do { t = MW.make('grid', L === 1 ? 1 : 2, R.f); } while (L < 3 && t.shape !== 'rect' && t.shape !== undefined); t.type = 'g3-rect'; t.L = L; return t; }
  function box(L, R) {
    var a = R.i(2, L === 1 ? 3 : 4), b = R.i(2, 3), c = R.i(2, L === 1 ? 2 : 4), v = a * b * c, tp = {}; tp[a * b] = tr('זו רק שכבה אחת', 'This is only one layer'); if (a * b === v) tp = {};
    return task('g3-box', L, tr('מכמה קוביות קטנות בנויה התיבה?', 'How many small cubes is the box made of?'), v, X(a, ' × ', b, ' × ', c, ' = ', v), tr('כמה קוביות בשכבה אחת? כמה שכבות יש?', 'How many cubes are in one layer? How many layers are there?'), [tr('בשכבה אחת: ', 'In one layer: ') + X(a, ' × ', b, ' = ', a * b), tr('יש ' + M(c) + ' שכבות: ', 'There are ' + M(c) + ' layers: ') + X(a * b, ' × ', c, ' = ', v)], { before: U.boxFig(a, b, c), after: '<div class="g3-lay">' + Array(c + 1).join(U.boxFig(a, b, 1)) + '</div>', act: tr('🧱 להפריד לשכבות', '🧱 Split into layers'), undo: tr('↩️ להחזיר', '↩️ Put it back'), traps: tp });
  }

  /* ---------- time and data ---------- */
  function clock(L, R) {
    var h = R.i(1, 12), m = R.pick(L === 1 ? [0, 15, 30, 45] : L === 2 ? [5, 10, 20, 25, 35, 40, 50, 55] : [20, 35, 40, 50, 10, 25]), v, from, p, d; from = ((h % 12) * 60 + (L === 1 ? 0 : R.pick([0, 0, 60]))) % 720; v = (h % 12) * 60 + m; if (from === v) from = (from + 180) % 720; p = U.hm(v < 60 ? v + 720 : v);
    if (L === 3) { d = R.pick([15, 20, 30, 45, 40]); from = v; v = (v + d) % 720; var q = M(U.hm(v < 60 ? v + 720 : v)); return task('g3-clock', L, tr('השעה עכשיו ' + M(p) + '. הזיזו את השעון ל־' + M(d) + ' דקות מאוחר יותר', 'It is now ' + M(p) + '. Move the clock to ' + M(d) + ' minutes later'), v, tr('השעה תהיה ' + q + '.', 'The time will be ' + q + '.'), tr('כל מספר בשעון הוא 5 דקות', 'Each number on the clock is 5 minutes'), [tr(M(d) + ' דקות הן ' + M(d / 5) + ' קפיצות של 5 דקות.', M(d) + ' minutes are ' + M(d / 5) + ' jumps of 5 minutes.'), tr('השעה תהיה ' + q + '.', 'The time will be ' + q + '.')], { from: from }); }
    return task('g3-clock', L, tr('כוונו את השעון לשעה ' + M(p), 'Set the clock to ' + M(p)), v, tr('המחוג הארוך מראה ' + M(m) + ' דקות.', 'The long hand shows ' + M(m) + ' minutes.'), tr('כל מספר בשעון הוא 5 דקות', 'Each number on the clock is 5 minutes'), [tr('המחוג הארוך על ' + M(m / 5 || 12), 'The long hand is on ' + M(m / 5 || 12)), m ? tr('המחוג הקצר עבר את ' + M(h), 'The short hand has passed ' + M(h)) : tr('המחוג הקצר על ' + M(h), 'The short hand is on ' + M(h))], { from: from });
  }
  function dura(L, R) {
    var s = R.i(8, 17) * 60 + R.i(2, 10) * 5, a = 60 - s % 60, b = L === 1 ? R.i(1, 6) * 5 : R.i(1, 11) * 5, e = s + a + b; return fields('g3-dura', L, tr('הסרט התחיל ב־' + M(U.hm(s)) + ' והסתיים ב־' + M(U.hm(e)) + '. כמה דקות הוא נמשך?', 'The movie started at ' + M(U.hm(s)) + ' and ended at ' + M(U.hm(e)) + '. How many minutes did it last?'), [[tr('דקות עד ' + M(U.hm(s + a)), 'Minutes until ' + M(U.hm(s + a))), a], [tr('ומשם עד ' + M(U.hm(e)), 'And from there until ' + M(U.hm(e))), b], [tr('ביחד', 'Together'), a + b]], tr('קופצים קודם לשעה העגולה הבאה, ומשם ממשיכים.', 'First jump to the next full hour, and continue from there.'), [tr('מ־' + M(U.hm(s)) + ' עד ' + M(U.hm(s + a)) + ': ' + M(a) + ' דקות', 'From ' + M(U.hm(s)) + ' to ' + M(U.hm(s + a)) + ': ' + M(a) + ' minutes'), tr('מ־' + M(U.hm(s + a)) + ' עד ' + M(U.hm(e)) + ': ' + M(b) + ' דקות', 'From ' + M(U.hm(s + a)) + ' to ' + M(U.hm(e)) + ': ' + M(b) + ' minutes'), X(a, ' + ', b, ' = ', a + b)]);
  }
  function chart(L, R) {
    var s = R.pick(U.SETS), n = L === 1 ? 3 : 4, step = L === 1 ? 5 : L === 2 ? 10 : R.pick([20, 50]), nm = s[1].slice(0, n), v = some(R, n, 1, 8, function () { return true; }).map(function (x) { return x * step; });
    var fig = '<table class="g5-t" dir="ltr"><tr>' + nm.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr><tr>' + v.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
    return task('g3-bars', L, tr('בנו דיאגרמה לפי הטבלה: ' + s[0], 'Build a chart from the table: ' + TR.e(s[0])), v, tr('כל עמודה בגובה של המספר בטבלה.', 'Each bar is as tall as the number in the table.'), tr('כל קו הוא ' + M(step) + '. מגביהים עד שהעמודה מגיעה למספר.', 'Each line is ' + M(step) + '. Raise the bar until it reaches the number.'), nm.map(function (x, i) { return tr(x + ': ' + M(v[i]), TR.e(x) + ': ' + M(v[i])); }), { names: nm, step: step, max: 8 * step, fig: fig });
  }
  function steps(L, R, mul) {
    var a = R.i(3, 9), b = R.i(3, 9), c, x;
    if (mul) { c = R.i(2, 6) * 10; x = a * b + c; return fields(mul ? 'g3-storym' : 'g3-storya', L, tr('קנינו ' + M(a) + ' ספרים קטנים ב־' + M(b) + ' ש״ח כל אחד, ומשחק ב־' + M(c) + ' ש״ח.', 'We bought ' + M(a) + ' small books for ' + M(b) + ' shekels each, and a game for ' + M(c) + ' shekels.'), [[tr('כמה עלו כל הספרים?', 'How much did all the books cost?'), a * b], [tr('כמה שילמנו על הכול?', 'How much did we pay for everything?'), x]], tr('עונים על השאלות לפי הסדר. כל תשובה עוזרת לבאה.', 'Answer the questions in order. Each answer helps with the next one.'), [X(a, ' × ', b, ' = ', a * b), X(a * b, ' + ', c, ' = ', x)]); }
    a = R.i(12, L === 1 ? 40 : 300) * 10; b = R.i(3, 11) * 10; c = L === 1 ? 0 : R.i(2, 9) * 10; x = a + b; return fields(mul ? 'g3-storym' : 'g3-storya', L, tr('בבית ספר אחד ' + N(a) + ' ספרים בספרייה. בבית ספר שני יש ' + N(b) + ' ספרים יותר.', 'One school has ' + N(a) + ' books in its library. Another school has ' + N(b) + ' books more.'), [[tr('כמה ספרים בבית הספר השני?', 'How many books does the other school have?'), x], [tr('כמה ספרים בשניהם ביחד?', 'How many books do both have together?'), a + x]], tr('עונים על השאלות לפי הסדר. כל תשובה עוזרת לבאה.', 'Answer the questions in order. Each answer helps with the next one.'), [X(a, ' + ', b, ' = ', x), X(a, ' + ', x, ' = ', a + x)]);
  }

  [['seq', 'fields', seq], ['even', 'multi', even], ['near', 'fields', near], ['add', 'column', function (L, R) { return col(L, R, false); }], ['sub', 'column', function (L, R) { return col(L, R, true); }], ['bal', 'fields', bal], ['same', 'multi', same], ['fam', 'fields', fam], ['parts', 'fields', parts], ['tens', 'fields', tens], ['rem', 'fields', remT], ['divi', 'multi', divi], ['split', 'fields', splitT], ['ops', 'ops', ops],
    ['angle', 'angle', angle], ['tris', 'multi', tris], ['peri', 'fields', peri], ['box', 'reveal', box], ['clock', 'clock', clock], ['dura', 'fields', dura], ['bars', 'bars', chart], ['storya', 'fields', function (L, R) { return steps(L, R, false); }], ['storym', 'fields', function (L, R) { return steps(L, R, true); }]].forEach(function (x) { MW.reg5('g3-' + x[0], x[1], x[2]); });
  MW.register('g3-pv', { make: pv, like: 'placevalue' });
  MW.register('g3-order', { make: order, like: 'order' });
  MW.register('g3-line', { make: line, like: 'numberline' });
  MW.register('g3-rect', { make: rect, like: 'grid' });
})(window.G5, window.G3);
