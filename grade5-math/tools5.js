/* כלי החשבון של כיתה ה׳: יוצרי משימות לסוגים שב-shared/mathwidgets5.js. 25/12/2026. נטען אחרי gen-geo.js ו-mathwidgets5.js. */
(function (G) {
  'use strict';
  var tr = TR.tr, u = G.u, g = G.geo, M = u.M, N = u.N, E = u.E, fmt = u.fmt, K = MW.kinds;
  function task(type, L, prompt, ans, why, hint, steps, extra) { var t = { kind: 'mw', type: type, L: L, prompt: prompt, ans: ans, why: why, hint: hint, steps: steps }; for (var k in extra) t[k] = extra[k]; return t; }
  function mix(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* order of operations */
  function ops(L, R) {
    var t, a, b, c, d, v, g0 = 0;
    do {
      a = R.i(2, 9); b = R.i(2, 9); c = R.i(2, 9); d = R.i(2, 6);
      t = R.pick(L === 1 ? [[a + b * c, '−', b, '×', c], [a, '+', b, '×', c], [a, '×', '(', b, '+', c, ')'], [a * 10, '−', b * c, '÷', b]]
        : L === 2 ? [['(', a, '+', b, ')', '×', c, '−', d], [a * 10, '−', '(', b, '+', c, ')', '×', d], [a, '×', b, '+', c, '×', d], [b * c, '÷', b, '+', a, '×', d]]
          : [[a * 20, '−', b, '×', '(', c, '+', d, ')'], ['(', a * 10, '−', b * c, ')', '÷', 2, '+', d], [a * d, '÷', '(', d - 1, '+', 1, ')', '+', b, '×', c], [a * 9, '−', '(', b, '×', d, '−', c, ')', '−', a]]);
      v = run(t);
    } while (!v && g0++ < 300);
    if (!v) return ops(1, R);
    return task('g5-ops', L, tr('פתרו לפי הסדר הנכון', 'Solve in the correct order'), v.ans, E(M(K.ops.show(t) + ' = ' + fmt(v.ans))), tr('קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.', 'First brackets, then multiplication and division, and then addition and subtraction.'), v.steps, { toks: t });
  }
  function run(t) { var s = [], i; while (t.length > 1) { i = K.ops.next(t); if (i < 0) return null; t = K.ops.apply(t, i); s.push(K.ops.show(t)); if (t.some(function (x) { return typeof x === 'number' && (x < 0 || x !== Math.floor(x)); })) return null; } return t[0] > 0 ? { ans: t[0], steps: s } : null; }

  /* multiplication as the area of a rectangle cut into parts */
  function mul(L, R) {
    var a = L === 1 ? R.i(12, 39) : L === 2 ? R.i(23, 89) : R.i(112, 389), b = L === 1 ? R.i(12, 19) : R.i(22, L === 2 ? 69 : 49); if (a % 10 === 0) a++; if (b % 10 === 0) b++;
    var o = b % 10, t = b - o, S = g.svg(300, 150, '<rect x="60" y="24" width="210" height="72" fill="' + g.FILL + '" stroke="' + g.BLUE + '" stroke-width="3"/><rect x="60" y="96" width="210" height="36" fill="#FFEDD5" stroke="' + g.BLUE + '" stroke-width="3"/>' + g.txt(165, 12, fmt(a)) + g.txt(50, 60, t, { a: 'end' }) + g.txt(50, 114, o, { a: 'end' }) + g.txt(165, 60, a + ' × ' + t) + g.txt(165, 114, a + ' × ' + o), tr('מלבן שמחולק לעשרות וליחידות', 'A rectangle split into tens and ones'));
    return task('g5-mul', L, tr('חשבו בחלקים: ', 'Work it out in parts: ') + E(M(a + ' × ' + b)), [a * t, a * o, a * b], E(M(fmt(a * t) + ' + ' + fmt(a * o) + ' = ' + fmt(a * b))), tr('מפרקים את ' + M(b) + ' ל־' + M(t) + ' ועוד ' + M(o) + ', ומחברים את שתי התוצאות.', 'Split ' + M(b) + ' into ' + M(t) + ' and ' + M(o) + ', and add the two results.'),
      [E(M(a + ' × ' + t + ' = ' + fmt(a * t))), E(M(a + ' × ' + o + ' = ' + fmt(a * o))), E(M(fmt(a * t) + ' + ' + fmt(a * o) + ' = ' + fmt(a * b)))],
      { fig: S, fields: [{ l: E(M(a + ' × ' + t)), a: a * t }, { l: E(M(a + ' × ' + o)), a: a * o }, { l: tr('ביחד', 'Together'), a: a * b }] });
  }

  function div(L, R) {
    var b = L === 1 ? R.i(3, 9) : L === 2 ? R.pick([11, 12, 15, 20, 21, 25, 30]) : R.i(13, 45), q = L === 1 ? R.i(23, 160) : L === 2 ? R.i(12, 60) : R.i(21, 140), r = L === 1 ? 0 : R.f() < .5 ? 0 : R.i(1, b - 1), a = b * q + r, ans = String(q).split('').map(Number), s = K.longdiv.steps(a, b, ans);
    if (K.longdiv.len(a, b) !== ans.length) return div(L, R);
    return task('g5-div', L, tr('חלקו צעד אחרי צעד', 'Divide step by step'), ans, tr(E(M(fmt(a) + ' ÷ ' + b + ' = ' + q)) + (r ? ', והשארית ' + M(r) : ''), E(M(fmt(a) + ' ÷ ' + b + ' = ' + q)) + (r ? ', remainder ' + M(r) : '')), tr('בכל צעד בוחרים את הספרה הגדולה ביותר שעוד נכנסת.', 'At each step, choose the biggest digit that still fits.'),
      s.map(function (o) { return tr('ב־' + M(o.part) + ' יש ' + (o.d === 1 ? 'פעם אחת' : M(o.d) + ' פעמים') + ' ' + M(b) + ', ונשאר ' + M(o.rem), M(b) + ' fits into ' + M(o.part) + ' ' + (o.d === 1 ? 'once' : M(o.d) + ' times') + ', and ' + M(o.rem) + ' is left'); }), { a: a, b: b });
  }

  /* estimate: mark about where the result is */
  function est(L, R) {
    var a = R.i(2, 9) * 10, b = R.i(2, L === 1 ? 5 : 9) * (L === 1 ? 1 : 10), v = a * b, to = [100, 200, 500, 1000, 2000, 5000, 10000].filter(function (x) { return x > v; })[0], st = to / 10, at = Math.round(v / st), a1 = a + R.pick([-1, 1, 2, -2]), b1 = L === 1 ? b : b + R.pick([-1, 1]);
    if (at < 1 || at > 9 || Math.round(a1 * b1 / st) !== at || v % st) return est(L, R);
    return { kind: 'mw', type: 'g5-est', L: L, prompt: tr('בערך כמה זה ' + E(M(a1 + ' × ' + b1)) + '? סמנו על הישר', 'About how much is ' + E(M(a1 + ' × ' + b1)) + '? Mark it on the line'), ans: v, from: 0, to: to, n: 10, at: at, mode: 'place', tol: st * .01, marks: [[5, fmt(to / 2)]],
      why: tr(E(M(a + ' × ' + b + ' = ' + fmt(v))), E(M(a + ' × ' + b + ' = ' + fmt(v)))), hint: tr('מעגלים כל מספר לעשרות וכופלים. כל קפיצה על הישר היא ' + N(st) + '.', 'Round each number to tens and multiply. Each jump on the line is ' + N(st) + '.'), steps: [E(M(a1 + ' ≈ ' + a + (b1 === b ? '' : ', ' + b1 + ' ≈ ' + b))), E(M(a + ' × ' + b + ' = ' + fmt(v)))] };
  }

  function multi(type, L, prompt, good, bad, why, hint, steps, R, html, extra) {
    var all = mix(good.map(function (x) { return [x, 1]; }).concat(bad.map(function (x) { return [x, 0]; })), R), ans = []; all.forEach(function (x, i) { if (x[1]) ans.push(i); });
    extra = extra || {}; extra.items = all.map(function (x) { return html(x[0]); }); if (extra.name) extra.labels = all.map(function (x) { return extra.name(x[0]); }); delete extra.name;
    return task(type, L, prompt, ans, why, hint, steps, extra);
  }
  function some(R, n, lo, hi, ok) { var o = [], i = 0; while (o.length < n && i++ < 5000) { var x = R.i(lo, hi); if (ok(x) && o.indexOf(x) < 0) o.push(x); } return o; }
  function divi(L, R) {
    var pr = L > 1 && R.f() < .5, k = R.pick(L === 1 ? [2, 5, 10, 3] : [3, 9, 6, 3]), n = R.i(3, 5), hi = pr ? (L === 2 ? 30 : 60) : L === 1 ? 99 : 400, ok = function (x) { return pr ? u.prime(x) : x % k === 0; };
    var good = some(R, n, 2, hi, ok), bad = some(R, 8 - n, pr ? 4 : 11, hi, function (x) { return !ok(x) && (!pr || x % 2 || R.f() < .3); }), by = function (a, b) { return a - b; };
    return multi('g5-divi', L, pr ? tr('סמנו את כל המספרים הראשוניים', 'Mark all the prime numbers') : tr('סמנו את כל המספרים שמתחלקים ב־' + M(k), 'Mark all the numbers divisible by ' + M(k)), good, bad, E(M(good.slice().sort(by).join(', '))), pr ? tr('למספר ראשוני יש בדיוק שני מחלקים: 1 והמספר עצמו.', 'A prime number has exactly two factors: 1 and itself.') : u.rule(k),
      pr ? bad.slice().sort(by).map(function (x) { var f = u.factors(x)[0]; return E(M(x + ' = ' + f + ' × ' + x / f)); }) : good.slice().sort(by).map(function (x) { return E(M(x + ' ÷ ' + k + ' = ' + x / k)); }), R, function (x) { return M(x); });
  }

  /* geometry */
  function angle(L, R) {
    var a = L === 1 ? R.pick([30, 45, 60, 90, 120, 150]) : L === 2 ? R.i(4, 32) * 5 : R.pick([45, 60, 90, 120, 135, 30, 150]);
    return task('g5-angle', L, tr('בנו זווית של ' + g.deg(a), 'Build an angle of ' + g.deg(a)), a, a === 90 ? tr('זו זווית ישרה.', 'This is a right angle.') : a < 90 ? tr('הזווית חדה: היא קטנה מ־90°.', 'The angle is acute: it is smaller than 90°.') : tr('הזווית קהה: היא גדולה מ־90°.', 'The angle is obtuse: it is bigger than 90°.'), tr('מתחילים מזווית ישרה, 90°, ומשם פותחים או סוגרים.', 'Start from a right angle, 90°, and open or close it from there.'),
      [a === 90 ? tr('הקרן עומדת ישר למעלה', 'The ray points straight up') : a < 90 ? tr('הקרן נוטה ימינה, פחות מ־90°', 'The ray leans to the right, less than 90°') : tr('הקרן נוטה שמאלה, יותר מ־90°', 'The ray leans to the left, more than 90°'), a % 90 ? tr('ההפרש מזווית ישרה: ' + g.deg(Math.abs(90 - a)), 'The difference from a right angle: ' + g.deg(Math.abs(90 - a))) : g.deg(90)], { live: L === 1, ticks: L < 3, tol: L === 3 ? 10 : L === 2 ? 5 : 0 });
  }
  var FAM = [
    [tr('סמנו את כל המרובעים שיש להם ארבע זוויות ישרות', 'Mark all the quadrilaterals with four right angles'), ['sq', 're'], 1],
    [tr('סמנו את כל המרובעים שכל הצלעות שלהם שוות', 'Mark all the quadrilaterals whose sides are all equal'), ['sq', 'rh'], 1],
    [tr('סמנו את כל המקביליות (גם מיוחדות)', 'Mark all the parallelograms (special ones too)'), ['sq', 're', 'rh', 'pa'], 2],
    [tr('סמנו את כל המרובעים שיש להם צלעות מקבילות', 'Mark all the quadrilaterals that have parallel sides'), ['sq', 're', 'rh', 'pa', 'tz'], 2],
    [tr('סמנו את כל המרובעים שהאלכסונים שלהם שווים', 'Mark all the quadrilaterals whose diagonals are equal'), ['sq', 're'], 3, ['tz']],
    [tr('סמנו את כל המרובעים שהאלכסונים שלהם מאונכים', 'Mark all the quadrilaterals whose diagonals are perpendicular'), ['sq', 'rh', 'ki'], 3]
  ];
  function family(L, R) {
    var f = R.pick(FAM.filter(function (x) { return x[2] <= L && (L < 3 || x[2] > 1); })), skip = f[3] || [], bad = Object.keys(g.SH).filter(function (k) { return f[1].indexOf(k) < 0 && skip.indexOf(k) < 0; });
    return multi('g5-family', L, f[0], f[1], bad, tr('המתאימים: ', 'The ones that fit: ') + f[1].map(function (k) { return g.QN[k]; }).join(', '), tr('בודקים כל צורה לבד: צלעות, זוויות, ואז אלכסונים.', 'Check each shape on its own: sides, angles, and then diagonals.'), f[1].map(function (k) { return g.QN[k]; }), R, function (k) { return g.shape(k); }, { big: 1, name: function (k) { return g.QN[k]; } });
  }
  function foot(L, R) {
    var ob = L > 1 && R.f() < (L === 3 ? .75 : .4), a, b, x; if (ob) { a = R.i(1, 3); b = a + R.i(3, 5); x = b + R.i(1, 2); if (R.f() < .5) { a = 11 - a; b = 11 - b; x = 11 - x; var t = a; a = b; b = t; } } else { a = R.i(0, 2); b = R.i(8, 11); x = R.i(a + 2, b - 2); }
    var from = x > 5 ? x - 3 : x + 3;
    return task('g5-height', L, tr('הורידו גובה מהקדקוד אל הבסיס', 'Draw the height from the vertex to the base'), x, ob ? tr('במשולש קהה זווית הגובה הזה נמצא מחוץ למשולש, על ההמשך של הבסיס.', 'In an obtuse triangle this height is outside the triangle, on the extension of the base.') : tr('הגובה יורד ישר מהקדקוד, בזווית של 90° לבסיס.', 'The height goes straight down from the vertex, at 90° to the base.'), tr('הגובה מאונך לבסיס: זווית של 90°. לפעמים צריך להמשיך את הבסיס.', 'The height is perpendicular to the base: an angle of 90°. Sometimes the base has to be extended.'), [tr('יורדים מהקדקוד בקו ישר למטה', 'Go straight down from the vertex'), ob ? tr('פוגשים את ההמשך של הבסיס, מחוץ למשולש', 'It meets the extension of the base, outside the triangle') : tr('פוגשים את הבסיס בזווית ישרה', 'It meets the base at a right angle')],
      { apex: x, n: 11, rows: 5, grid: L === 1, from: from, shape: [[x, 0], [b, 5], [a, 5]] });
  }
  /* parallelogram → rectangle, triangle → parallelogram, on a grid */
  var GU = 24;
  function gridFig(w, hh, polys, label) { var W = w * GU + 20, H = hh * GU + 20, s = '', i; for (i = 0; i <= w; i++) s += '<line x1="' + (10 + i * GU) + '" x2="' + (10 + i * GU) + '" y1="10" y2="' + (H - 10) + '" stroke="#D5DED9"/>'; for (i = 0; i <= hh; i++) s += '<line y1="' + (10 + i * GU) + '" y2="' + (10 + i * GU) + '" x1="10" x2="' + (W - 10) + '" stroke="#D5DED9"/>'; polys.forEach(function (p) { s += '<polygon points="' + p[0].map(function (q) { return (10 + q[0] * GU) + ',' + (10 + q[1] * GU); }).join(' ') + '" fill="' + p[1] + '" fill-opacity=".85" stroke="' + g.BLUE + '" stroke-width="3" stroke-linejoin="round"' + (p[2] ? ' stroke-dasharray="6 4"' : '') + '/>'; }); return g.svg(W, H, s, label); }
  var OR = '#FDBA74';
  function para(L, R) {
    var b = R.i(4, L === 1 ? 6 : 8), h = R.i(2, L === 1 ? 4 : 5), k = R.i(1, 3), w = b + k + 1, S = b * h, lab = tr('מקבילית על משבצות', 'A parallelogram on a grid');
    var A = gridFig(w, h, [[[[k, 0], [k + b, 0], [b, h], [k, h]], g.FILL], [[[k, 0], [k, h], [0, h]], OR]], lab), B = gridFig(w, h, [[[[k, 0], [k + b, 0], [b, h], [k, h]], g.FILL], [[[k + b, 0], [k + b, h], [b, h]], OR]], tr('מלבן על משבצות', 'A rectangle on a grid'));
    return task('g5-para', L, tr('מה שטח המקבילית? כל משבצת היא ' + g.U(1, g.CM2), 'What is the area of the parallelogram? Each square is ' + TR.e(g.U(1, g.CM2))), S, E(M(b + ' × ' + h + ' = ' + S)), tr('גוזרים את המשולש ומעבירים לצד השני: מתקבל מלבן עם אותו שטח.', 'Cut off the triangle and move it to the other side: you get a rectangle with the same area.'), [tr('הבסיס: ' + M(b), 'The base: ' + M(b)), tr('הגובה: ' + M(h), 'The height: ' + M(h)), E(M(b + ' × ' + h + ' = ' + S))], { before: A, after: B, act: tr('✂️ לגזור ולהעביר', '✂️ Cut and move'), undo: tr('↩️ להחזיר', '↩️ Put it back') });
  }
  function tri(L, R) {
    var b = R.i(3, L === 1 ? 6 : 7), h = R.i(2, 5), k; if (b * h % 2) b++; k = L === 1 ? R.pick([0, 1, 2]) : R.i(0, b); var S = b * h / 2, w = Math.max(b + k, b) + 1, tr1 = [[k, 0], [b, h], [0, h]], lab = tr('משולש על משבצות', 'A triangle on a grid'), tp = {}; tp[b * h] = tr('זה השטח של שני משולשים. צריך חצי', 'This is the area of two triangles. You need half');
    return task('g5-tri', L, tr('מה שטח המשולש? כל משבצת היא ' + g.U(1, g.CM2), 'What is the area of the triangle? Each square is ' + TR.e(g.U(1, g.CM2))), S, E(M(b + ' × ' + h + ' ÷ 2 = ' + S)), tr('שני משולשים זהים מרכיבים מקבילית. המשולש הוא חצי ממנה.', 'Two identical triangles make a parallelogram. The triangle is half of it.'), [tr('שטח המקבילית: ', 'The area of the parallelogram: ') + E(M(b + ' × ' + h + ' = ' + b * h)), tr('חצי ממנה: ', 'Half of it: ') + E(M(b * h + ' ÷ 2 = ' + S))],
      { before: gridFig(w, h, [[tr1, g.FILL]], lab), after: gridFig(w, h, [[tr1, g.FILL], [[[k, 0], [b + k, 0], [b, h]], OR, 1]], lab), act: tr('👯 להכפיל את המשולש', '👯 Double the triangle'), undo: tr('↩️ רק משולש אחד', '↩️ Only one triangle'), traps: tp });
  }
  function lshape(L, R) {
    var a = R.i(7, L === 1 ? 10 : 16), b = R.i(6, L === 1 ? 9 : 14), c = R.i(2, a - 3), d = R.i(2, b - 3), x = (a - c) * b, y = c * (b - d);
    return task('g5-lshape', L, tr('הקו המקווקו מחלק את הצורה לשני מלבנים. מה השטחים?', 'The dashed line splits the shape into two rectangles. What are the areas?'), [x, y, x + y], E(M(x + ' + ' + y + ' = ' + (x + y))), tr('למלבן הימני חסרה צלע: מחסרים את מה שיודעים מהצלע השלמה.', 'The right rectangle has a missing side: subtract what you know from the whole side.'), [tr('השמאלי: ', 'The left one: ') + E(M((a - c) + ' × ' + b + ' = ' + x)), tr('הצלע החסרה: ', 'The missing side: ') + E(M(a + ' − ' + (a - c) + ' = ' + c)), tr('הימני: ', 'The right one: ') + E(M(c + ' × ' + (b - d) + ' = ' + y)), E(M(x + ' + ' + y + ' = ' + (x + y)))],
      { fig: g.lFig(a, b, c, d, { cut: 1 }), fields: [{ l: tr('המלבן השמאלי', 'The left rectangle'), a: x }, { l: tr('המלבן הימני', 'The right rectangle'), a: y }, { l: tr('כל הצורה', 'The whole shape'), a: x + y }] });
  }
  function chart(L, R) {
    var s = R.pick(g.SETS), n = L === 1 ? 3 : 4, step = L === 1 ? 1 : L === 2 ? 2 : 5, nm = s[1].slice(0, n), v = some(R, n, 1, 8, function () { return true; }).map(function (x) { return x * step; });
    var fig = '<table class="g5-t" dir="ltr"><tr>' + nm.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr><tr>' + v.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
    return task('g5-bars', L, tr('בנו דיאגרמה לפי הטבלה: ' + s[0], 'Build a chart from the table: ' + TR.e(s[0])), v, tr('כל עמודה בגובה של המספר בטבלה.', 'Each bar is as tall as the number in the table.'), tr('כל קו הוא ' + M(step) + '. מגביהים עד שהעמודה מגיעה למספר.', 'Each line is ' + M(step) + '. Raise the bar until it reaches the number.'), nm.map(function (x, i) { return tr(x + ': ' + M(v[i]), TR.e(x) + ': ' + M(v[i])); }), { names: nm, step: step, max: 8 * step, fig: fig });
  }
  /* a word problem in steps */
  function steps(L, R) {
    var a = R.i(3, 8), b = R.i(6, L === 1 ? 12 : 25), c, x, f, P;
    if (R.f() < .5) { c = Math.ceil((a * b + 5) / 50) * 50; x = c - a * b; P = tr('קנינו ' + M(a) + ' מחברות ב־' + M(b) + ' ש״ח כל אחת, ושילמנו ' + M(c) + ' ש״ח.', 'We bought ' + M(a) + ' notebooks for ' + M(b) + ' shekels each, and paid ' + M(c) + ' shekels.'); f = [{ l: tr('כמה עלו כולן?', 'How much did they all cost?'), a: a * b }, { l: tr('כמה עודף?', 'How much change?'), a: x }]; c = [E(M(a + ' × ' + b + ' = ' + a * b)), E(M(c + ' − ' + a * b + ' = ' + x))]; }
    else { c = R.i(2, 6); x = R.i(4, 12); var all = a * b + c * x; P = tr('בגן ' + M(a) + ' שורות של ' + M(b) + ' פרחים, ועוד ' + M(c) + ' שורות של ' + M(x) + ' פרחים.', 'A garden has ' + M(a) + ' rows of ' + M(b) + ' flowers, and ' + M(c) + ' more rows of ' + M(x) + ' flowers.'); f = [{ l: tr('השורות הראשונות', 'The first rows'), a: a * b }, { l: tr('השורות הנוספות', 'The other rows'), a: c * x }, { l: tr('כל הפרחים', 'All the flowers'), a: all }]; c = [E(M(a + ' × ' + b + ' = ' + a * b)), E(M(c + ' × ' + x + ' = ' + c * x)), E(M(a * b + ' + ' + (all - a * b) + ' = ' + all))]; }
    return task('g5-steps', L, P, f.map(function (z) { return z.a; }), c[c.length - 1], tr('עונים על השאלות לפי הסדר. כל תשובה עוזרת לבאה.', 'Answer the questions in order. Each answer helps with the next one.'), c, { fields: f });
  }

  [['ops', 'ops', ops], ['mul', 'fields', mul], ['div', 'longdiv', div], ['divi', 'multi', divi], ['angle', 'angle', angle], ['family', 'multi', family], ['height', 'foot', foot], ['para', 'reveal', para], ['tri', 'reveal', tri], ['lshape', 'fields', lshape], ['bars', 'bars', chart], ['steps', 'fields', steps]].forEach(function (x) { MW.reg5('g5-' + x[0], x[1], x[2]); });
  /* only the percents of grade 5: 10%, 25%, 50%, 75% */
  MW.register('g5-pct', { make: function (L, R) { var t; do { t = MW.make('pct-bar', L, R.f); } while (!/>(10|25|50|75)%</.test(t.prompt)); return t; } });
  MW.register('g5-est', { make: est, like: 'numberline' });
})(window.G5);
