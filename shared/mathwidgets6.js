/* כלי חשבון לכיתה ו׳: שברים, עשרוניים, אחוזים, יחס וממוצע — 24/12/2026.
   נטען אחרי shared/mathwidgets.js ומוסיף סוגים דרך MW.register(name, {make, judge, build}).
   why / hint / steps הם HTML קצר (שבר = <span class="frac">). להסרה: למחוק את הקובץ ואת mathwidgets6.css (מחלקות mx-). */
(function (root) {
  'use strict';
  var MW = typeof module !== 'undefined' && module.exports ? require('./mathwidgets.js') : root.MW;
  var T = (typeof globalThis !== 'undefined' && globalThis.TR) || { tr: function (h) { return h; }, e: function (x) { return x; } };
  var tr = T.tr;

  /* ---------- pure helpers ---------- */
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function lcm(a, b) { return a * b / gcd(a, b); }
  function M(x) { return '<span class="m">' + x + '</span>'; }
  function F(n, d) { return d === 1 ? M(n) : '<span class="frac"><span class="top">' + n + '</span><span class="bot">' + d + '</span></span>'; }
  function X(w, n, d) { return !n ? M(w) : !w ? F(n, d) : M(w) + F(n, d); }            /* mixed number */
  function V(n, d) { var g = gcd(n, d); n /= g; d /= g; return X(Math.floor(n / d), n % d, d); } /* simplest form */
  function LR(s) { return '<bdi dir="ltr" class="mx-ex">' + s + '</bdi>'; }               /* an exercise, left to right */
  function dec(k) {                                                                        /* thousandths → "3.05" */
    var i = Math.floor(k / 1000), f = String(k % 1000); while (f.length < 3) f = '0' + f;
    f = f.replace(/0+$/, ''); return i + (f ? '.' + f : '');
  }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function cop(R, d) { var n; do { n = R.i(1, d - 1); } while (gcd(n, d) > 1); return n; } /* n/d in simplest form */
  function task(type, L, prompt, ans, why, hint, steps, extra) {
    var t = { kind: 'mw', type: type, L: L, prompt: prompt, ans: ans, why: why, hint: hint, steps: steps };
    for (var k in extra) t[k] = extra[k];
    return t;
  }
  function eq(t, v) { return { ok: JSON.stringify(v) === JSON.stringify(t.ans) }; }

  /* ================= makers ================= */
  /* bar: one or more wholes cut into d parts; the child colours `ans` parts */
  function barTask(type, L, prompt, cnt, d, wholes, why, hint, steps, ref) {
    return task(type, L, prompt, cnt, why, hint, steps, { d: d, wholes: wholes, ref: ref || null });
  }
  function barEq(L, R) {
    var d = R.pick(L === 1 ? [2, 3, 4] : [3, 4, 5]), n = cop(R, d), k = L === 1 ? 2 : R.i(2, d === 5 ? 2 : 3), D = d * k, N = n * k;
    if (L === 3) {  /* the other way: 9/12 of a bar cut into 4 */
      return barTask('bar-eq', L, tr('הפס מחולק ל־' + M(d) + ' חלקים. צבעו ' + F(N, D) + ' ממנו', 'The bar is cut into ' + M(d) + ' parts. Color ' + F(N, D) + ' of it'), n, d, 1,
        LR(F(N, D) + ' = ' + F(n, d)), tr('מצמצמים: מחלקים את המונה ואת המכנה באותו מספר.', 'Simplify: divide the numerator and the denominator by the same number.'),
        [tr('המכנה ' + M(D) + ' צריך להפוך ל־' + M(d) + ': מחלקים ב־' + M(k), 'The denominator ' + M(D) + ' has to become ' + M(d) + ': divide by ' + M(k)),
          tr('גם את המונה מחלקים ב־' + M(k) + ': ' + LR(M(N + ' ÷ ' + k + ' = ' + n)), 'Divide the numerator by ' + M(k) + ' too: ' + LR(M(N + ' ÷ ' + k + ' = ' + n))), tr('צובעים ' + M(n) + ' חלקים', 'Color ' + M(n) + (n === 1 ? ' part' : ' parts'))]);
    }
    return barTask('bar-eq', L, tr('צבעו ' + F(n, d) + ' מהפס', 'Color ' + F(n, d) + ' of the bar'), N, D, 1,
      LR(F(n, d) + ' = ' + F(N, D)), tr('הפס מחולק ל־' + M(D) + ' חלקים. פי כמה ' + M(D) + ' גדול מ־' + M(d) + '?', 'The bar has ' + M(D) + ' parts. How many times ' + M(d) + ' is ' + M(D) + '?'),
      [LR(M(D + ' ÷ ' + d + ' = ' + k)), tr('כופלים גם את המונה: ' + LR(M(n + ' × ' + k + ' = ' + N)), 'Multiply the numerator too: ' + LR(M(n + ' × ' + k + ' = ' + N))), tr('צובעים ' + M(N) + ' חלקים מתוך ' + M(D), 'Color ' + M(N) + ' parts out of ' + M(D))],
      L === 1 ? { n: n, d: d } : null);
  }
  function barMix(L, R) {
    var d = R.pick(L === 1 ? [2, 3, 4, 5] : L === 2 ? [3, 4, 5] : [4, 5, 6]), w = R.i(1, L === 1 ? 1 : 2), n = cop(R, d), N = w * d + n;
    var asMixed = L === 1 || (L === 2 && R.f() < 0.4);
    return barTask('bar-mix', L, tr('כל פס הוא שלם אחד. צבעו ', 'Each bar is one whole. Color ') + (asMixed ? X(w, n, d) : F(N, d)), N, d, w + 1,
      LR(X(w, n, d) + ' = ' + F(N, d)), tr('בשלם אחד יש ' + M(d) + ' חלקים.', 'One whole has ' + M(d) + ' parts.'),
      [tr(M(w) + ' שלמים: ' + LR(M(w + ' × ' + d + ' = ' + w * d)) + ' חלקים', M(w) + (w === 1 ? ' whole: ' : ' wholes: ') + LR(M(w + ' × ' + d + ' = ' + w * d)) + ' parts'),
        tr('ועוד ' + M(n) + ': ' + LR(M(w * d + ' + ' + n + ' = ' + N)), 'And ' + M(n) + ' more: ' + LR(M(w * d + ' + ' + n + ' = ' + N)))]);
  }
  function pairFor(L, R) {
    if (L === 1) { var d = R.pick([4, 5, 6, 8]); return [d, d]; }
    return R.pick(L === 2 ? [[2, 4], [2, 6], [3, 6], [4, 8], [5, 10], [3, 9]] : [[2, 3], [3, 4], [2, 5], [4, 6]]);
  }
  function barAdd(L, R) {
    var p, a, b, c, d, D, A, B2;
    do { p = pairFor(L, R); b = p[0]; d = p[1]; a = cop(R, b); c = cop(R, d); D = lcm(b, d); A = a * D / b; B2 = c * D / d; } while (A + B2 > D);
    var S = A + B2, ex = LR(F(a, b) + ' + ' + F(c, d));
    return barTask('bar-add', L, tr('צבעו את התוצאה: ', 'Color the result: ') + ex, S, D, 1,
      LR((D === b && D === d ? '' : F(A, D) + ' + ' + F(B2, D) + ' = ') + F(S, D) + (gcd(S, D) > 1 ? ' = ' + V(S, D) : '')),
      tr('הפס מחולק ל־' + M(D) + ' חלקים. כמה חלקים הם ' + F(a, b) + '?', 'The bar has ' + M(D) + ' parts. How many parts are ' + F(a, b) + '?'),
      [LR(F(a, b) + ' = ' + F(A, D)), LR(F(c, d) + ' = ' + F(B2, D)), tr('מחברים את המונים: ' + LR(M(A + ' + ' + B2 + ' = ' + S)), 'Add the numerators: ' + LR(M(A + ' + ' + B2 + ' = ' + S)))]);
  }
  function barSub(L, R) {
    var p, a, b, c, d, D, A, B2;
    do { p = pairFor(L, R); if (R.f() < 0.5) p = [p[1], p[0]]; b = p[0]; d = p[1]; a = cop(R, b); c = cop(R, d); D = lcm(b, d); A = a * D / b; B2 = c * D / d; } while (A - B2 < 1);
    var S = A - B2, ex = LR(F(a, b) + ' − ' + F(c, d));
    return barTask('bar-sub', L, tr('כמה נשאר? צבעו: ', 'How much is left? Color it: ') + ex, S, D, 1,
      LR((D === b && D === d ? '' : F(A, D) + ' − ' + F(B2, D) + ' = ') + F(S, D) + (gcd(S, D) > 1 ? ' = ' + V(S, D) : '')),
      tr('עוברים לחלקים של ' + F(1, D) + ' ואז מחסרים.', 'Change both to parts of ' + F(1, D) + ', then subtract.'),
      [LR(F(a, b) + ' = ' + F(A, D)), LR(F(c, d) + ' = ' + F(B2, D)), tr('מחסרים את המונים: ' + LR(M(A + ' − ' + B2 + ' = ' + S)), 'Subtract the numerators: ' + LR(M(A + ' − ' + B2 + ' = ' + S)))],
      { n: a, d: b });
  }
  /* number line with fractions (reuses the numberline tool) */
  function lineTask(type, L, prompt, from, to, n, at, marks, why, hint, steps, frm, tol) {
    return task(type, L, prompt, from + at * (to - from) / n, why, hint, steps, { from: from, to: to, n: n, at: at, mode: 'place', marks: marks, ends: frm, tol: tol || 1e-6 });
  }
  function lineFr(L, R) {
    var d = R.pick(L === 1 ? [3, 4, 5] : [3, 4]), k = L === 3 ? 2 : 1, W = L === 1 ? 1 : 2, N;
    do { N = R.i(1, W * d - 1); } while (gcd(N, d) > 1 || (L > 1 && N < d && R.f() < 0.7));
    var D = d * k, at = N * k, marks = []; for (var i = 1; i < W; i++) marks.push([i * D, String(i)]);
    return lineTask('line-fr', L, tr('סמנו על הישר את ', 'Mark this number on the line: ') + F(N, d), 0, W, W * D, at, marks,
      tr('כל שלם מחולק ל־' + M(D) + ', אז ' + F(N, d) + (k > 1 ? ' = ' + F(at, D) : '') + ' נמצא אחרי ' + M(at) + ' קפיצות.', 'Each whole is cut into ' + M(D) + ', so ' + F(N, d) + (k > 1 ? ' = ' + F(at, D) : '') + ' is ' + M(at) + (at === 1 ? ' jump' : ' jumps') + ' from 0.'),
      tr('לכמה חלקים מחולק כל שלם? ספרו קפיצות מ־0.', 'How many parts is each whole cut into? Count jumps from 0.'),
      [tr('כל קפיצה היא ' + F(1, D), 'Each jump is ' + F(1, D)), tr('סופרים ' + M(at) + ' קפיצות מ־0', 'Count ' + M(at) + (at === 1 ? ' jump' : ' jumps') + ' from 0')]);
  }
  function lineMix(L, R) {
    var d = R.pick(L === 1 ? [2, 4] : L === 2 ? [3, 4] : [4, 6]), W = 4, plus, A, B2, S;
    do {
      plus = R.f() < 0.5; A = R.i(d + 1, 3 * d - 1); B2 = L === 1 ? R.i(1, d) : R.i(d - 1, 2 * d - 1); S = plus ? A + B2 : A - B2;
    } while (S < 1 || S >= W * d || A % d === 0 || B2 % d === 0 || (L === 3 && !plus && A % d >= B2 % d) || (L === 1 && Math.floor(S / d) !== Math.floor(A / d)));
    var marks = []; for (var i = 1; i < W; i++) marks.push([i * d, String(i)]);
    var f = function (N) { return X(Math.floor(N / d), N % d, d); }, sg = plus ? ' + ' : ' − ';
    return lineTask('line-mix', L, tr('סמנו את התוצאה על הישר: ', 'Mark the result on the line: ') + LR(f(A) + sg + f(B2)), 0, W, W * d, S, marks,
      LR(f(A) + sg + f(B2) + ' = ' + f(S) + (gcd(S % d || d, d) > 1 && S % d ? ' = ' + V(S, d) : '')),
      tr('מתחילים ב־' + f(A) + ' וקופצים ' + (plus ? 'ימינה' : 'שמאלה') + '. כל קפיצה היא ' + F(1, d) + '.', 'Start at ' + f(A) + ' and jump ' + (plus ? 'right' : 'left') + '. Each jump is ' + F(1, d) + '.'),
      [tr('בשברים מדומים: ', 'As improper fractions: ') + LR(F(A, d) + sg + F(B2, d)), LR(M(A + sg + B2 + ' = ' + S)), tr('התוצאה: ', 'The result: ') + LR(F(S, d) + ' = ' + f(S))]);
  }
  function lineDec(L, R) {
    var a, from, to, at, st;
    if (L === 1) { a = R.i(0, 8) * 1000; st = 100; } else if (L === 2) { a = R.i(1, 89) * 100; st = 10; } else { a = R.i(10, 899) * 10; st = 1; }
    at = R.i(1, 9); if (at === 5) at = 7; from = a; to = a + st * 10; var v = a + at * st, nm = L === 1 ? F(1, 10) : L === 2 ? F(1, 100) : F(1, 1000);
    return lineTask('line-dec', L, tr('סמנו על הישר את ', 'Mark this number on the line: ') + M(dec(v)), from / 1000, to / 1000, 10, at, [],
      tr('בין ' + M(dec(from)) + ' ל־' + M(dec(to)) + ' יש ' + M(10) + ' קפיצות, וכל אחת היא ' + M(dec(st)) + '.', 'There are ' + M(10) + ' jumps from ' + M(dec(from)) + ' to ' + M(dec(to)) + ', and each one is ' + M(dec(st)) + '.'),
      tr('כמה שווה קפיצה אחת? בין הקצוות יש 10 קפיצות.', 'How much is one jump? There are 10 jumps between the ends.'),
      [tr('כל קפיצה היא ' + M(dec(st)), 'Each jump is ' + M(dec(st))), LR(M(dec(from) + ' + ' + dec(at * st) + ' = ' + dec(v)))], [dec(from), dec(to)], st / 1e4);
  }
  /* order with labels */
  function orderTask(type, L, vals, labs, desc, why, hint, steps, R) {
    var ans = vals.slice().sort(function (a, b) { return desc ? b - a : a - b; }), items = vals.slice(), t = 0;
    do { for (var i = items.length - 1; i > 0; i--) { var j = R.i(0, i), x = items[i]; items[i] = items[j]; items[j] = x; } } while (JSON.stringify(items) === JSON.stringify(ans) && t++ < 20);
    var dir = desc ? tr('מהגדול לקטן', 'from greatest to smallest') : tr('מהקטן לגדול', 'from smallest to greatest');
    return task(type, L, tr('סדרו ' + dir + ' (הקישו לפי הסדר)', 'Put them in order ' + T.e(dir) + ' (tap them in order)'), ans,
      why(ans, desc ? ' > ' : ' < '), hint, steps(ans), { items: items, labels: labs, desc: desc });
  }
  function orderFr(L, R) {
    var labs = {}, vals = [], info = {}, cnt = L === 3 ? 5 : 4, fam = R.i(0, 1), d0 = R.pick([5, 7, 8, 9]), D = L === 2 ? R.pick([12, 24]) : L === 3 ? R.pick([24, 60]) : 0, g = 0;
    while (vals.length < cnt && g++ < 500) {
      var n, d;
      if (L === 1) { if (fam) { d = d0; n = R.i(1, d - 1); } else { d = R.i(2, 9); n = 1; } }
      else { d = R.i(2, L === 2 ? 8 : 12); if (D % d) continue; n = cop(R, d); }
      if (gcd(n, d) > 1 && L > 1) continue;
      var v = n / d; if (labs[v]) continue; labs[v] = F(n, d); info[v] = [n, d]; vals.push(v);
    }
    var row = function (a, s) { return LR(a.map(function (v) { return labs[v]; }).join(s)); };
    return orderTask('order-fr', L, vals, labs, L >= 2 && R.f() < 0.35, function (a, s) { return row(a, s); },
      L === 1 ? (fam ? tr('המכנים שווים, אז משווים את המונים.', 'The denominators are equal, so compare the numerators.') : tr('ככל שמחלקים ליותר חלקים, כל חלק קטן יותר.', 'The more parts you cut into, the smaller each part is.'))
        : tr('מכנה משותף שמתאים לכולם: ' + M(D) + '.', 'A common denominator that fits them all: ' + M(D) + '.'),
      function (a) {
        return L === 1 ? [fam ? tr('המכנים שווים, אז משווים את המונים', 'The denominators are equal, so compare the numerators') : tr('המונים שווים: מכנה גדול יותר = חלק קטן יותר', 'The numerators are equal: a bigger denominator = a smaller part'), row(a, ', ')]
          : a.map(function (v) { var x = info[v]; return LR(F(x[0], x[1]) + (x[1] === D ? '' : ' = ' + F(x[0] * D / x[1], D))); });
      }, R);
  }
  function orderDec(L, R) {
    var labs = {}, vals = [], w = R.i(0, 9), cnt = L === 3 ? 5 : 4, g = 0;
    while (vals.length < cnt && g++ < 500) {
      var k = L === 1 ? R.i(1, 9) * 100 + (R.f() < 0.5 ? R.i(1, 9) * 10 : 0) : L === 2 ? R.pick([R.i(1, 9) * 100, R.i(1, 9) * 10, R.i(10, 99) * 10]) : R.pick([R.i(1, 9) * 100, R.i(10, 99) * 10, R.i(1, 9) * 10, R.i(100, 999), R.i(1, 99)]);
      var x = w * 1000 + k, v = x / 1000; if (labs[v]) continue; labs[v] = M(dec(x)); vals.push(v);
    }
    return orderTask('order-dec', L, vals, labs, L >= 2 && R.f() < 0.35, function (a, s) { return tr('משווים עשיריות, אחר כך מאיות, ואחר כך אלפיות: ', 'Compare tenths, then hundredths, then thousandths: ') + LR(a.map(function (v) { return labs[v]; }).join(s)); },
      tr('משלימים אפסים בסוף עד שיש אותו מספר ספרות אחרי הנקודה.', 'Add zeros at the end until they all have the same number of digits after the point.'),
      function (a) { return a.map(function (v) { return LR(M(dec(Math.round(v * 1000)) + ' = ' + v.toFixed(L === 3 ? 3 : 2))); }); }, R);
  }
  /* groups: share N dots into equal groups, pick some of them */
  function groups(L, R) {
    var d = R.pick(L === 1 ? [2, 3, 4, 5] : L === 2 ? [3, 4, 5, 6] : [4, 5, 6, 8]), n = L === 1 ? (R.f() < 0.5 ? 1 : cop(R, d)) : cop(R, d), m = R.i(2, L === 3 ? Math.min(5, Math.floor(40 / d)) : 4), N = d * m;
    return task('groups', L, tr('סמנו ' + F(n, d) + ' מתוך ' + M(N), 'Mark ' + F(n, d) + ' of ' + M(N)), { g: d, k: n },
      tr(F(n, d) + ' מתוך ' + M(N) + ' הם ' + M(n * m) + '.', F(n, d) + ' of ' + M(N) + ' is ' + M(n * m) + '.'),
      tr('המכנה אומר לכמה קבוצות שוות מחלקים. המונה אומר כמה קבוצות לוקחים.', 'The denominator tells how many equal groups to make. The numerator tells how many groups to take.'),
      [tr('מחלקים ל־' + M(d) + ' קבוצות: ' + LR(M(N + ' ÷ ' + d + ' = ' + m)), 'Make ' + M(d) + ' groups: ' + LR(M(N + ' ÷ ' + d + ' = ' + m))), tr('לוקחים ' + M(n) + ': ' + LR(M(n + ' × ' + m + ' = ' + n * m)), 'Take ' + M(n) + ': ' + LR(M(n + ' × ' + m + ' = ' + n * m)))],
      { N: N, fixed: L === 1 ? d : 0 });
  }
  function judgeGroups(t, v) {
    if (!v || !v.g) return { ok: false };
    if (t.N % v.g) return { ok: false, why: tr('הקבוצות לא שוות: נשארו נקודות בחוץ', 'The groups are not equal: some dots are left over') };
    return { ok: v.k * t.ans.g === t.ans.k * v.g };
  }
  /* area model: a/b × c/d */
  function area(L, R) {
    var b = R.pick(L === 1 ? [2, 3] : L === 2 ? [3, 4] : [4, 5, 6]), d = R.pick(L === 1 ? [2, 3, 4] : L === 2 ? [3, 4, 5] : [4, 5]), a = cop(R, b), c = cop(R, d);
    if (L === 1 && R.f() < 0.5) { a = 1; }
    var N = a * c, D = b * d;
    return task('area', L, tr('צבעו מלבן שמראה ', 'Color a rectangle that shows ') + LR(F(a, b) + ' × ' + F(c, d)), [a, c],
      LR(F(a, b) + ' × ' + F(c, d) + ' = ' + F(N, D) + (gcd(N, D) > 1 ? ' = ' + V(N, D) : '')),
      tr('ברוחב לוקחים ' + F(a, b) + ', ובגובה ' + F(c, d) + '.', 'Take ' + F(a, b) + ' of the width and ' + F(c, d) + ' of the height.'),
      [tr('ברוחב: ' + M(a) + ' מתוך ' + M(b), 'Width: ' + M(a) + ' out of ' + M(b)), tr('בגובה: ' + M(c) + ' מתוך ' + M(d), 'Height: ' + M(c) + ' out of ' + M(d)),
        tr('צבועות ' + M(N) + ' משבצות מתוך ' + M(D), M(N) + ' out of ' + M(D) + ' squares are colored')], { b: b, d: d });
  }
  /* cut: whole ÷ fraction. Cut the wholes, see how many times it fits, type the answer */
  function cut(L, R) {
    var d, n, w;
    if (L === 1) { d = R.i(2, 5); n = 1; w = R.i(1, 3); }
    else do { d = R.i(3, L === 2 ? 5 : 8); n = L === 2 ? R.i(1, 2) : R.i(2, d - 1); w = R.i(2, 4); } while (gcd(n, d) > 1 || (w * d) % n || (L === 3 && n === 1));
    var A = w * d / n;
    return task('cut', L, tr('כמה פעמים ' + F(n, d) + ' נכנס ב־' + M(w) + '? ', 'How many times does ' + F(n, d) + ' fit into ' + M(w) + '? ') + LR(M(w) + ' ÷ ' + F(n, d)), A,
      LR(M(w) + ' ÷ ' + F(n, d) + ' = ' + M(w) + ' × ' + F(d, n) + ' = ' + M(A)), tr('חתכו כל שלם ל־' + M(d) + ' חלקים, וספרו.', 'Cut each whole into ' + M(d) + ' parts, and count.'),
      [tr('ב־' + M(w) + ' שלמים יש ' + LR(M(w + ' × ' + d + ' = ' + w * d)) + ' חלקים', M(w) + (w === 1 ? ' whole has ' : ' wholes have ') + LR(M(w + ' × ' + d + ' = ' + w * d)) + ' parts')].concat(
        n === 1 ? [tr('כל חלק הוא ' + F(1, d) + ', אז התשובה ' + M(A), 'Each part is ' + F(1, d) + ', so the answer is ' + M(A))] : [tr('כל פעם לוקחים ' + M(n) + ' חלקים: ' + LR(M(w * d + ' ÷ ' + n + ' = ' + A)), 'Take ' + M(n) + ' parts each time: ' + LR(M(w * d + ' ÷ ' + n + ' = ' + A)))]),
      { w: w, n: n, d: d });
  }
  /* hundred grid */
  function hundTask(type, L, prompt, k, why, hint, steps, unit) { return task(type, L, prompt, k, why, hint, steps, { unit: unit || '' }); }
  function hundDec(L, R) {
    var k = L === 1 ? R.i(1, 9) * 10 : L === 2 ? R.i(11, 99) : R.i(1, 9), th = L === 1;
    return hundTask('hund-dec', L, tr('הריבוע הוא שלם אחד. צבעו ', 'The square is one whole. Color ') + M(dec(k * 10)), k,
      LR(M(dec(k * 10)) + ' = ' + (th ? F(k / 10, 10) + ' = ' : '') + F(k, 100)), tr('כל עמודה היא עשירית, וכל משבצת היא מאית.', 'Each column is a tenth, and each small square is a hundredth.'),
      [tr('עשיריות: ' + M(Math.floor(k / 10)) + ' עמודות מלאות', 'Tenths: ' + M(Math.floor(k / 10)) + ' full ' + (Math.floor(k / 10) === 1 ? 'column' : 'columns')), tr('מאיות: ' + M(k % 10) + ' משבצות', 'Hundredths: ' + M(k % 10) + (k % 10 === 1 ? ' small square' : ' small squares'))]);
  }
  function hundSum(L, R) {
    var a, b, plus = L === 1 || R.f() < 0.5;
    do { a = L === 1 ? R.i(1, 8) * 10 : R.i(12, 89); b = L === 1 ? R.pick([R.i(1, 8) * 10, R.i(1, 9)]) : L === 2 ? R.i(1, 8) * 10 : R.i(11, 79); } while ((plus ? a + b : a - b) > 99 || (plus ? a + b : a - b) < 1);
    var s = plus ? a + b : a - b, sg = plus ? ' + ' : ' − ';
    return hundTask('hund-sum', L, tr('צבעו את התוצאה: ', 'Color the result: ') + LR(M(dec(a * 10) + sg + dec(b * 10))), s, LR(M(dec(a * 10) + sg + dec(b * 10) + ' = ' + dec(s * 10))),
      tr('עשיריות עם עשיריות, מאיות עם מאיות.', 'Tenths with tenths, hundredths with hundredths.'),
      [tr('במאיות: ', 'In hundredths: ') + LR(M(a + sg + b + ' = ' + s)), tr(M(s) + ' מאיות הן ' + M(dec(s * 10)), M(s) + (s === 1 ? ' hundredth is ' : ' hundredths are ') + M(dec(s * 10)))]);
  }
  function hundPct(L, R) {
    var k, p, why, st;
    if (L === 1) { k = R.pick([10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, R.i(11, 89)]); p = M(k + '%'); why = LR(M(k + '%') + ' = ' + F(k, 100)); st = [tr('אחוז אחד = משבצת אחת מתוך ' + M(100), 'One percent = one small square out of ' + M(100)), tr('צובעים ' + M(k) + ' משבצות', 'Color ' + M(k) + ' small squares')]; }
    else if (L === 2) { var d = R.pick([2, 4, 5, 10]), n = cop(R, d); k = n * 100 / d; p = F(n, d); why = LR(F(n, d) + ' = ' + F(k, 100) + ' = ' + M(k + '%')); st = [LR(M('100 ÷ ' + d + ' = ' + 100 / d)), LR(M(n + ' × ' + 100 / d + ' = ' + k))]; }
    else { var d2 = R.pick([20, 25, 50]), n2 = cop(R, d2); k = n2 * 100 / d2; p = F(n2, d2); why = LR(F(n2, d2) + ' = ' + F(k, 100) + ' = ' + M(k + '%')); st = [LR(M('100 ÷ ' + d2 + ' = ' + 100 / d2)), LR(M(n2 + ' × ' + 100 / d2 + ' = ' + k))]; }
    return hundTask('hund-pct', L, tr('בריבוע יש 100 משבצות. צבעו ', 'The square has 100 small squares. Color ') + p + tr(' ממנו', ' of it'), k, why,
      L === 1 ? tr('אחוז אחד הוא משבצת אחת מתוך 100.', 'One percent is one small square out of 100.') : tr('מרחיבים את השבר למכנה 100.', 'Expand the fraction to a denominator of 100.'), st, '%');
  }
  /* percent bar: a bar worth `total`, cut into equal steps */
  function pctTask(type, L, prompt, total, step, k, show, why, hint, steps) { return task(type, L, prompt, k, why, hint, steps, { total: total, step: step, show: show }); }
  function pctBar(L, R) {
    var step = L === 3 ? 5 : L === 1 ? R.pick([10, 25]) : 10, n = 100 / step, unit = R.pick(L === 1 ? [2, 3, 4, 5, 10] : L === 2 ? [3, 4, 5, 6, 7, 8, 12] : [2, 3, 4, 6]), total = unit * n, k = R.i(1, n - 1), p = k * step, v = k * unit;
    if (step === 5 && k % 2 === 0) { k = Math.min(n - 1, k + 1); p = k * step; v = k * unit; }
    if (L === 2 && R.f() < 0.5) return pctTask('pct-bar', L, tr('כל הפס הוא ' + M(total) + '. כמה אחוזים הם ' + M(v) + '? צבעו', 'The whole bar is ' + M(total) + '. What percent is ' + M(v) + '? Color it'), total, step, k, 'pct',
      tr(M(v) + ' מתוך ' + M(total) + ' הם ' + M(p + '%') + '.', M(v) + ' out of ' + M(total) + ' is ' + M(p + '%') + '.'), tr('כל חלק בפס הוא ' + M(step + '%') + '. כמה שווה חלק אחד?', 'Each part of the bar is ' + M(step + '%') + '. How much is one part worth?'),
      [tr('חלק אחד: ' + LR(M(total + ' ÷ ' + n + ' = ' + unit)), 'One part: ' + LR(M(total + ' ÷ ' + n + ' = ' + unit))), tr('כמה חלקים? ' + LR(M(v + ' ÷ ' + unit + ' = ' + k)), 'How many parts? ' + LR(M(v + ' ÷ ' + unit + ' = ' + k))), LR(M(k + ' × ' + step + '% = ' + p + '%'))]);
    return pctTask('pct-bar', L, tr('כל הפס הוא ' + M(total) + '. צבעו ' + M(p + '%') + ' ממנו', 'The whole bar is ' + M(total) + '. Color ' + M(p + '%') + ' of it'), total, step, k, 'val',
      tr(M(p + '%') + ' מתוך ' + M(total) + ' הם ' + M(v) + '.', M(p + '%') + ' of ' + M(total) + ' is ' + M(v) + '.'), tr('הפס מחולק ל־' + M(n) + ' חלקים. כמה אחוזים בכל חלק?', 'The bar has ' + M(n) + ' parts. What percent is each part?'),
      [tr('כל חלק: ' + LR(M('100% ÷ ' + n + ' = ' + step + '%')), 'Each part: ' + LR(M('100% ÷ ' + n + ' = ' + step + '%'))), tr('צריך ' + M(k) + ' חלקים', 'You need ' + M(k) + (k === 1 ? ' part' : ' parts')), LR(M(k + ' × ' + unit + ' = ' + v))]);
  }
  function pctOff(L, R) {
    var step = L === 1 ? R.pick([25, 50]) : L === 2 ? 10 : 5, n = 100 / step, unit = R.pick(L === 1 ? [5, 10, 15, 20] : L === 2 ? [3, 4, 5, 6, 8, 12] : [2, 3, 4, 6]), total = unit * n, c = R.i(1, L === 1 ? n - 1 : Math.floor(n * 0.6)), k = n - c, p = c * step;
    if (step === 5 && c % 2 === 0) { c = c - 1; k = n - c; p = c * step; }
    return pctTask('pct-off', L, tr('משחק עולה ' + M(total) + ' שקלים, ויש ' + M(p + '%') + ' הנחה. צבעו כמה משלמים', 'A game costs ' + M(total) + ' shekels, with ' + M(p + '%') + ' off. Color how much you pay'), total, step, k, 'val',
      tr('משלמים ' + LR(M('100% − ' + p + '% = ' + (100 - p) + '%')) + ', שהם ' + M(k * unit) + ' שקלים.', 'You pay ' + LR(M('100% − ' + p + '% = ' + (100 - p) + '%')) + ', which is ' + M(k * unit) + ' shekels.'),
      tr('ההנחה היא מה שלא משלמים. כמה אחוזים נשארו לשלם?', 'The discount is the part you do not pay. What percent is left to pay?'),
      [LR(M('100% − ' + p + '% = ' + (100 - p) + '%')), tr('חלק אחד: ' + LR(M(total + ' ÷ ' + n + ' = ' + unit)), 'One part: ' + LR(M(total + ' ÷ ' + n + ' = ' + unit))), LR(M(k + ' × ' + unit + ' = ' + k * unit))]);
  }
  /* decimal keypad */
  function decTask(type, L, ex, k, why, hint, steps) { return task(type, L, tr('חשבו: ', 'Calculate: ') + LR(M(ex + ' = ?')), k, why, hint, steps, {}); }
  function decAdd(L, R) {
    var a, b, plus = R.f() < 0.5, u = L === 1 ? 100 : L === 2 ? 10 : 10, s;
    do { a = R.i(11, L === 1 ? 99 : L === 2 ? 999 : 2999) * u; b = L === 3 ? R.i(11, 99) * 100 : R.i(11, L === 1 ? 99 : 999) * u; s = plus ? a + b : a - b; } while (s < 100 || (L === 3 && a % 100 === 0));
    var sg = plus ? ' + ' : ' − ', pl = L === 1 ? 1 : 2;
    return decTask('dec-add', L, dec(a) + sg + dec(b), s, LR(M(dec(a) + sg + dec(b) + ' = ' + dec(s))), tr('כותבים נקודה מתחת לנקודה, ומשלימים אפסים.', 'Write point under point, and fill in zeros.'),
      [tr('נקודה מתחת לנקודה: ', 'Point under point: ') + LR(M((a / 1000).toFixed(pl) + sg + (b / 1000).toFixed(pl))), LR(M('= ' + dec(s)))]);
  }
  function decMul(L, R) {
    var a, b, k, da, db;
    if (L === 1) { a = R.i(2, 9); b = R.i(2, 9); da = 1; db = 0; } else if (L === 2) { a = R.i(11, 49); b = R.i(2, 9); da = R.i(1, 2); db = 0; } else { a = R.i(2, 12); b = R.i(2, 9); da = 1; db = 1; if (R.f() < 0.4) { a = R.i(11, 39); } }
    k = a * b * 1000 / Math.pow(10, da + db); var A = dec(a * 1000 / Math.pow(10, da)), B2 = dec(b * 1000 / Math.pow(10, db)), pl = da + db;
    return decTask('dec-mul', L, A + ' × ' + B2, k, LR(M(A + ' × ' + B2 + ' = ' + dec(k))), tr('כופלים בלי הנקודה, ואז מחזירים אותה.', 'Multiply without the point, then put it back.'),
      [tr('בלי הנקודה: ', 'Without the point: ') + LR(M(a + ' × ' + b + ' = ' + a * b)), tr('בתרגיל יש ' + M(pl) + ' ספרות אחרי הנקודה, אז גם בתוצאה: ', 'The exercise has ' + M(pl) + (pl === 1 ? ' digit' : ' digits') + ' after the point, so the result does too: ') + LR(M(((a * b) / Math.pow(10, pl)).toFixed(pl)))]);
  }
  function decDiv(L, R) {
    var q, b, u, a;
    if (L === 1) { q = R.i(2, 12); b = R.i(2, 6); u = 100; } else if (L === 2) { q = R.i(12, 49); b = R.i(3, 9); u = 100; } else { q = R.i(11, 99); b = R.i(3, 9); u = 10; }
    a = q * b * u; var pl = u === 100 ? 1 : 2;
    return decTask('dec-div', L, dec(a) + ' ÷ ' + b, q * u, LR(M(dec(a) + ' ÷ ' + b + ' = ' + dec(q * u))), tr('מחלקים כמו מספרים שלמים, והנקודה נשארת במקומה.', 'Divide like whole numbers, and the point stays in its place.'),
      [tr(u === 100 ? 'בעשיריות: ' : 'במאיות: ', u === 100 ? 'In tenths: ' : 'In hundredths: ') + LR(M(q * b + ' ÷ ' + b + ' = ' + q)), tr('מחזירים את הנקודה: ' + M((q * u / 1000).toFixed(pl)), 'Put the point back: ' + M((q * u / 1000).toFixed(pl)))]);
  }
  /* shift: the digits move between place-value columns */
  function shift(type, up) {
    return function (L, R) {
      var p = L === 1 ? 1 : L === 2 ? R.i(1, 2) : R.i(2, 3), k, dg = L === 1 ? 2 : 3, maxI = 6;
      var a;
      do { a = R.i(Math.pow(10, dg - 1) + 1, Math.pow(10, dg) - 1); } while (a % 10 === 0);
      /* value a × 10^e. Columns: 10^3 … 10^-3 */
      var e = up ? -R.i(1, Math.min(3, p + 1)) : R.i(Math.max(-3 + p, -1), 0), f = up ? p : -p;
      if (up && e + p + dg - 1 > 3) e = 3 - p - dg + 1;
      k = Math.round(a * Math.pow(10, e + 3)); var res = Math.round(a * Math.pow(10, e + f + 3)), ten = Math.pow(10, p), ex = dec(k) + (up ? ' × ' : ' ÷ ') + ten;
      return task(type, L, tr('הזיזו את הספרות לתוצאה: ', 'Move the digits to the result: ') + LR(M(ex)), f,
        LR(M(ex + ' = ' + dec(res))), up ? tr('כפל ב־10 מגדיל: כל ספרה עוברת מקום אחד שמאלה.', 'Multiplying by 10 makes it bigger: each digit moves one place to the left.') : tr('חילוק ב־10 מקטין: כל ספרה עוברת מקום אחד ימינה.', 'Dividing by 10 makes it smaller: each digit moves one place to the right.'),
        [tr('ב־' + M(ten) + ' יש ' + M(p) + (p === 1 ? ' אפס' : ' אפסים'), M(ten) + ' has ' + M(p) + (p === 1 ? ' zero' : ' zeros')),
          up ? tr('מזיזים ' + M(p) + (p === 1 ? ' מקום' : ' מקומות') + ' שמאלה: ' + M(dec(res)), 'Move ' + M(p) + (p === 1 ? ' place' : ' places') + ' left: ' + M(dec(res)))
            : tr('מזיזים ' + M(p) + (p === 1 ? ' מקום' : ' מקומות') + ' ימינה: ' + M(dec(res)), 'Move ' + M(p) + (p === 1 ? ' place' : ' places') + ' right: ' + M(dec(res)))], { a: a, e: e, digits: dg });
    };
  }
  /* decimal place value: build a number */
  function decPv(L, R) {
    var c = [R.i(1, 9), R.i(0, 9), R.i(1, 9), R.i(1, 9)], p;   /* ones, tenths, hundredths, thousandths */
    if (L === 1) { c[3] = 0; c[1] = R.i(1, 9); } else if (L === 2) { if (R.f() < 0.5) c[1] = 0; else c[2] = 0; }
    var k = c[0] * 1000 + c[1] * 100 + c[2] * 10 + c[3], fr = [1, 10, 100, 1000];
    if (L === 3) { var n = k % 1000, D = c[3] ? 1000 : 100; p = M(c[0]) + F(D === 1000 ? n : n / 10, D); }
    else p = LR(c.map(function (x, i) { return x ? F(x, fr[i]) : ''; }).filter(Boolean).join(' + '));
    return task('dec-pv', L, tr('בנו את המספר: ', 'Build the number: ') + p, k, LR(p + ' = ' + M(dec(k))),
      tr('אחרי הנקודה: עשיריות, מאיות, אלפיות. מקום בלי ספרה הוא 0.', 'After the point: tenths, hundredths, thousandths. A place with no digit is 0.'),
      [tr('יחידות: ', 'Ones: ') + M(c[0]), tr('עשיריות: ', 'Tenths: ') + M(c[1]), tr('מאיות: ', 'Hundredths: ') + M(c[2]), tr('אלפיות: ', 'Thousandths: ') + M(c[3])], {});
  }
  /* ratio: build two amounts */
  function ratio(L, R) {
    var a, b, k; do { a = R.i(1, L === 1 ? 2 : 4); b = R.i(1, L === 1 ? 3 : 5); } while (a === b || gcd(a, b) > 1);
    k = R.i(2, Math.min(L === 1 ? 3 : 5, Math.floor(20 / (a + b)))); var A = a * k, B2 = b * k, tot = A + B2, both = L !== 2;
    var p = both ? tr('ערבבו ' + M(tot) + ' כדורים, ביחס אדום לכחול ', 'Mix ' + M(tot) + ' balls, with a red to blue ratio of ') + LR(M(a + ' : ' + b))
      : tr('שימו ' + M(A) + ' כדורים אדומים, וכחולים כך שהיחס אדום לכחול יהיה ', 'Put ' + M(A) + ' red balls, and blue ones so that the red to blue ratio is ') + LR(M(a + ' : ' + b));
    return task('ratio', L, p, [A, B2], LR(M(A + ' : ' + B2 + ' = ' + a + ' : ' + b)),
      tr('על כל ' + M(a) + ' אדומים יש ' + M(b) + ' כחולים.', 'For every ' + M(a) + ' red there ' + (b === 1 ? 'is ' : 'are ') + M(b) + ' blue.'),
      both ? [tr('בכל קבוצה: ', 'In each group: ') + LR(M(a + ' + ' + b + ' = ' + (a + b))), tr('מספר הקבוצות: ', 'Number of groups: ') + LR(M(tot + ' ÷ ' + (a + b) + ' = ' + k)), tr('אדומים ' + LR(M(a + ' × ' + k + ' = ' + A)) + ', כחולים ' + LR(M(b + ' × ' + k + ' = ' + B2)), 'Red ' + LR(M(a + ' × ' + k + ' = ' + A)) + ', blue ' + LR(M(b + ' × ' + k + ' = ' + B2)))]
        : [tr('פי כמה גדל האדום? ', 'How many times bigger did red get? ') + LR(M(A + ' ÷ ' + a + ' = ' + k)), tr('אותו דבר בכחול: ', 'Do the same with blue: ') + LR(M(b + ' × ' + k + ' = ' + B2))], { total: both ? tot : 0 });
  }
  /* level: move blocks until all towers are equal = the average */
  function level(L, R) {
    var n = L === 1 ? 2 : L === 2 ? 3 : 4, avg, v;
    do { avg = R.i(3, 6); v = []; var s = 0; for (var i = 0; i < n - 1; i++) { var x = R.i(1, 9); v.push(x); s += x; } v.push(avg * n - s); } while (v[n - 1] < 0 || v[n - 1] > 9 || v.every(function (x) { return x === avg; }) || (L > 1 && v.filter(function (x) { return x === avg; }).length > 1));
    var sum = avg * n;
    return task('level', L, tr('העבירו קוביות עד שכל המגדלים שווים. זה הממוצע!', 'Move blocks until all the towers are equal. That is the average!'), v.map(function () { return avg; }),
      tr('הממוצע הוא ', 'The average is ') + M(avg) + ': ' + LR(M('(' + v.join(' + ') + ') ÷ ' + n + ' = ' + avg)), tr('לוקחים ממגדל גבוה ושמים במגדל נמוך.', 'Take from a tall tower and put on a short one.'),
      [tr('כל הקוביות יחד: ', 'All the blocks together: ') + LR(M(v.join(' + ') + ' = ' + sum)), tr('מחלקים ל־' + M(n) + ' מגדלים: ', 'Share between ' + M(n) + ' towers: ') + LR(M(sum + ' ÷ ' + n + ' = ' + avg))], { start: v });
  }
  function judgeLevel(t, v) {
    if (!Array.isArray(v)) return { ok: false };
    var s = v.reduce(function (a, b) { return a + b; }, 0), s0 = t.start.reduce(function (a, b) { return a + b; }, 0);
    if (s !== s0) return { ok: false, why: tr('נשארו קוביות ביד', 'There are still blocks in your hand') };
    return eq(t, v);
  }
  /* typed fraction (open questions of the kits): {w,n,d} */
  function judgeFrac(t, v) {
    if (!v) return { ok: false };
    var n = (v.w || 0) * (v.d || 1) + (v.n || 0), d = v.d || 1, a = t.ans;
    if (n * a.d !== a.n * d) return { ok: false };
    if (v.n && gcd(v.n, d) > 1) return { ok: false, why: tr('הערך נכון! עכשיו צמצמו את השבר עד הסוף', 'The value is correct! Now simplify the fraction all the way') };
    if (v.w && v.n >= d && v.d) return { ok: false, why: tr('הערך נכון, אבל במספר מעורב השבר קטן מ־1', 'The value is correct, but in a mixed number the fraction is less than 1') };
    if (a.fmt === 'improper' && v.w && v.d) return { ok: false, why: tr('הערך נכון! כתבו אותו כשבר מדומה, בלי שלם', 'The value is correct! Write it as an improper fraction, with no whole number') };
    if (a.fmt === 'mixed' && a.d > 1 && a.n > a.d && !(v.w && v.d)) return { ok: false, why: tr('הערך נכון! כתבו אותו כמספר מעורב', 'The value is correct! Write it as a mixed number') };
    return { ok: true };
  }
  function fracTask(q, L) {
    var g = gcd(q.open.n, q.open.d);
    return task('frac', L, q.text + (q.viz ? '<div class="viz">' + q.viz + '</div>' : ''), { n: q.open.n / g, d: q.open.d / g, fmt: q.open.fmt || 'auto' }, q.why, q.hint, q.steps && q.steps.length ? q.steps : [q.why], {});
  }

  /* ================= DOM ================= */
  var B = {};
  function setup(ui) {
    var h = ui.h, btn = ui.btn;
    /* fill-by-touch row of cells: tapping or dragging to cell k fills 1..k; tapping the last filled one clears it */
    function filler(cells, box, st, draw, changed) {
      var drag = false, last = -1;
      function at(x, y) { var el = document.elementFromPoint(x, y); el = el && el.closest && el.closest('[data-k]'); return el && box.contains(el) ? +el.getAttribute('data-k') : -1; }
      function put(k) { if (k < 0 || st.locked) return; if (st.n !== k + 1) { st.n = k + 1; draw(); changed(); } }
      box.addEventListener('pointerdown', function (e) {
        var k = at(e.clientX, e.clientY); if (k < 0 || st.locked) return; e.preventDefault(); drag = true; last = k;
        if (st.n === k + 1) { st.n = k; draw(); changed(); } else put(k);
      });
      box.addEventListener('pointermove', function (e) { if (!drag) return; var k = at(e.clientX, e.clientY); if (k >= 0 && k !== last) { last = k; put(k); } });
      function end() { drag = false; }
      box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('pointerleave', end);
    }
    function pm(changed, st, get, set, min, max, labs) {     /* − value + */
      var w = h('div', 'mx-pm'), a = btn('mx-pmb', '−', labs[0]), o = h('b', 'mx-pmv'), b = btn('mx-pmb', '+', labs[1]);
      function draw() { var v = get(); o.textContent = v; a.disabled = st.locked || v <= min; b.disabled = st.locked || v >= max; }
      a.addEventListener('click', function () { if (!st.locked && get() > min) { set(get() - 1); changed(); } });
      b.addEventListener('click', function () { if (!st.locked && get() < max) { set(get() + 1); changed(); } });
      w.setAttribute('dir', 'ltr'); w.appendChild(a); w.appendChild(o); w.appendChild(b); return { el: w, draw: draw };
    }
    var MINUS = tr('פחות', 'Less'), PLUS = tr('יותר', 'More');
    function counter(body, st, max, draw, changed) {
      var p = pm(function () { draw(); changed(); }, st, function () { return st.n; }, function (v) { st.n = v; }, 0, max, [MINUS, PLUS]); body.appendChild(p.el); return p;
    }
    function api(st, draw, get, set, clear) { return { get: get, set: function () { set(); draw(); }, clear: function () { clear(); draw(); }, lock: function (b) { st.locked = b; draw(); } }; }

    B.bar = function (body, t, changed) {
      var st = { n: 0, locked: false }, box = h('div', 'mx-bars'), cells = [], i, j;
      box.setAttribute('dir', 'ltr');
      if (t.ref) { var r = h('div', 'mx-bar mx-ref'); for (i = 0; i < t.ref.d; i++) r.appendChild(h('span', 'mx-c' + (i < t.ref.n ? ' mx-on' : ''))); var rw = h('div', 'mx-bars'); rw.setAttribute('dir', 'ltr'); rw.appendChild(h('div', 'mx-reft', F(t.ref.n, t.ref.d))); rw.appendChild(r); body.appendChild(rw); }
      for (i = 0; i < t.wholes; i++) { var b = h('div', 'mx-bar'); for (j = 0; j < t.d; j++) { var c = h('span', 'mx-c'); c.setAttribute('data-k', i * t.d + j); b.appendChild(c); cells.push(c); } box.appendChild(b); }
      body.appendChild(box); var out = h('div', 'mx-out'), p;
      function draw() { cells.forEach(function (c, k) { c.classList.toggle('mx-on', k < st.n); }); out.innerHTML = tr('צבועים: ' + M(st.n) + ' חלקים', 'Colored: ' + M(st.n) + (st.n === 1 ? ' part' : ' parts')); if (p) p.draw(); }
      filler(cells, box, st, draw, changed); body.appendChild(out); p = counter(body, st, cells.length, draw, changed); draw();
      return api(st, draw, function () { return st.n || null; }, function () { st.n = t.ans; }, function () { st.n = 0; });
    };
    B.hund = function (body, t, changed) {
      var st = { n: 0, locked: false }, box = h('div', 'mx-hund'), cells = [], p, out = h('div', 'mx-out');
      box.setAttribute('dir', 'ltr'); box.setAttribute('role', 'img');
      for (var i = 0; i < 100; i++) { var c = h('span', 'mx-h'); c.setAttribute('data-k', i); cells.push(c); box.appendChild(c); }   /* column by column */
      function draw() { cells.forEach(function (c, k) { c.classList.toggle('mx-on', k < st.n); }); box.setAttribute('aria-label', tr(st.n + ' משבצות צבועות מתוך 100', st.n + ' of 100 squares colored')); out.innerHTML = tr('צבועות: ' + M(st.n) + ' מתוך ' + M(100), 'Colored: ' + M(st.n) + ' out of ' + M(100)); if (p) p.draw(); }
      filler(cells, box, st, draw, changed); body.appendChild(box); body.appendChild(out); p = counter(body, st, 100, draw, changed); draw();
      return api(st, draw, function () { return st.n || null; }, function () { st.n = t.ans; }, function () { st.n = 0; });
    };
    B.pct = function (body, t, changed) {
      var n = 100 / t.step, st = { n: 0, locked: false }, box = h('div', 'mx-bars'), b = h('div', 'mx-bar mx-pct'), cells = [], p, out = h('div', 'mx-out');
      box.setAttribute('dir', 'ltr'); box.appendChild(h('div', 'mx-ends', '<span>0</span><span>' + t.total + '</span>'));
      for (var i = 0; i < n; i++) { var c = h('span', 'mx-c'); c.setAttribute('data-k', i); cells.push(c); b.appendChild(c); }
      box.appendChild(b); box.appendChild(h('div', 'mx-ends', '<span>0%</span><span>100%</span>'));
      function draw() { cells.forEach(function (c, k) { c.classList.toggle('mx-on', k < st.n); });
        out.innerHTML = t.show === 'pct' ? tr('צבוע: ' + M(st.n * t.step + '%'), 'Colored: ' + M(st.n * t.step + '%')) : tr('צבוע: ' + M(st.n * t.total / n), 'Colored: ' + M(st.n * t.total / n)); if (p) p.draw(); }
      filler(cells, b, st, draw, changed); body.appendChild(box); body.appendChild(out); p = counter(body, st, n, draw, changed); draw();
      return api(st, draw, function () { return st.n || null; }, function () { st.n = t.ans; }, function () { st.n = 0; });
    };
    B.groups = function (body, t, changed) {
      var st = { g: t.fixed || 1, on: {}, locked: false }, box = h('div', 'mx-groups'), out = h('div', 'mx-out'), p = null;
      function kn() { return Object.keys(st.on).length; }
      function ch() { draw(); changed(); }
      if (!t.fixed) { var row = h('div', 'mx-row'); row.appendChild(h('span', '', tr('לכמה קבוצות?', 'How many groups?'))); p = pm(ch, st, function () { return st.g; }, function (v) { st.g = v; st.on = {}; }, 1, 10, [MINUS, PLUS]); row.appendChild(p.el); body.appendChild(row); }
      body.appendChild(box); body.appendChild(out);
      function dots(k) { var s = ''; for (var i = 0; i < k; i++) s += '<i></i>'; return s; }
      function draw() {
        var per = Math.floor(t.N / st.g), left = t.N - per * st.g; box.innerHTML = '';
        for (var i = 0; i < st.g; i++) (function (i) {
          var b = btn('mx-g' + (st.on[i] ? ' mx-on' : ''), dots(per), tr('קבוצה ' + (i + 1) + ', ' + per + ' נקודות', 'Group ' + (i + 1) + ', ' + per + ' dots')); b.setAttribute('aria-pressed', st.on[i] ? 'true' : 'false'); b.disabled = st.locked;
          b.addEventListener('click', function () { if (st.on[i]) delete st.on[i]; else st.on[i] = 1; ch(); }); box.appendChild(b);
        })(i);
        if (left) box.appendChild(h('div', 'mx-left', dots(left)));
        out.innerHTML = kn() ? tr('סימנתם: ' + M(kn() * per) + ' מתוך ' + M(t.N), 'Marked: ' + M(kn() * per) + ' out of ' + M(t.N)) : tr('הקישו על קבוצות כדי לסמן', 'Tap groups to mark them'); if (p) p.draw();
      }
      draw();
      return api(st, draw, function () { return kn() ? { g: st.g, k: kn() } : null; }, function () { st.g = t.ans.g; st.on = {}; for (var i = 0; i < t.ans.k; i++) st.on[i] = 1; }, function () { st.g = t.fixed || 1; st.on = {}; });
    };
    B.area = function (body, t, changed) {
      var st = { a: 0, c: 0, locked: false }, box = h('div', 'mx-area'), out = h('div', 'mx-out'), cells = [], drag = false;
      box.setAttribute('dir', 'ltr'); box.style.gridTemplateColumns = 'repeat(' + t.b + ',1fr)';
      for (var r = 0; r < t.d; r++) for (var c = 0; c < t.b; c++) { var x = btn('mx-a', '', tr('עמודה ' + (c + 1) + ', שורה ' + (r + 1), 'Column ' + (c + 1) + ', row ' + (r + 1))); x.setAttribute('data-k', r * t.b + c); cells.push(x); box.appendChild(x); }
      function put(k) { if (st.locked || k < 0) return; var a = k % t.b + 1, c = Math.floor(k / t.b) + 1; if (a !== st.a || c !== st.c) { st.a = a; st.c = c; draw(); changed(); } }
      function at(e) { var el = document.elementFromPoint(e.clientX, e.clientY); el = el && el.closest && el.closest('[data-k]'); return el && box.contains(el) ? +el.getAttribute('data-k') : -1; }
      box.addEventListener('pointerdown', function (e) { drag = true; put(at(e)); }); box.addEventListener('pointermove', function (e) { if (drag) put(at(e)); });
      box.addEventListener('click', function (e) { if (e.detail === 0) { var b = e.target.closest('[data-k]'); if (b) put(+b.getAttribute('data-k')); } });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { box.addEventListener(n, function () { drag = false; }); });
      function draw() { cells.forEach(function (x, k) { x.classList.toggle('mx-on', k % t.b < st.a && Math.floor(k / t.b) < st.c); x.disabled = st.locked; });
        out.innerHTML = st.a ? tr('רוחב ' + F(st.a, t.b).replace(/^<span class="m">.*$/, M(1)) + ' · גובה ' + F(st.c, t.d), 'Width ' + F(st.a, t.b) + ' · height ' + F(st.c, t.d)) : tr('הקישו על משבצת או גררו מהפינה השמאלית העליונה', 'Tap a square, or drag from the top left corner'); }
      body.appendChild(box); body.appendChild(out); draw();
      return api(st, draw, function () { return st.a ? [st.a, st.c] : null; }, function () { st.a = t.ans[0]; st.c = t.ans[1]; }, function () { st.a = st.c = 0; });
    };
    B.cut = function (body, t, changed) {
      var st = { k: 1, locked: false }, box = h('div', 'mx-bars'), row = h('div', 'mx-row'), kp = ui.keypad(changed, 3);
      box.setAttribute('dir', 'ltr'); row.appendChild(h('span', '', tr('לחתוך כל שלם ל־', 'Cut each whole into')));
      var p = pm(function () { draw(); }, st, function () { return st.k; }, function (v) { st.k = v; }, 1, 10, [MINUS, PLUS]); row.appendChild(p.el);
      function draw() { box.innerHTML = ''; var m = 0; for (var i = 0; i < t.w; i++) { var b = h('div', 'mx-bar'); for (var j = 0; j < st.k; j++) { b.appendChild(h('span', 'mx-c' + (st.k === t.d ? (Math.floor(m / t.n) % 2 ? ' mx-alt' : ' mx-on') : ''))); m++; } box.appendChild(b); } p.draw(); }
      body.appendChild(box); body.appendChild(row); body.appendChild(kp.el); draw();
      return { get: kp.get, set: function () { st.k = t.d; draw(); kp.set(t.ans); }, clear: function () { st.k = 1; draw(); kp.clear(); }, lock: function (b) { st.locked = b; draw(); kp.lock(b); } };
    };
    function pad(keys, press) { var g = h('div', 'mw-kp-keys'); g.setAttribute('dir', 'ltr'); keys.forEach(function (k) { var b = btn('mw-key' + (k === 'del' ? ' mw-key-del' : ''), k === 'del' ? '⌫' : k, k === 'del' ? tr('מחיקה', 'Delete') : k === '.' ? tr('נקודה עשרונית', 'Decimal point') : k); b.addEventListener('click', function () { press(k); }); g.appendChild(b); }); return g; }
    var DIG = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    B.decpad = function (body, t, changed) {
      var val = '', locked = false, w = h('div', 'mw-kp'), disp = h('output', 'mw-kp-disp'); disp.setAttribute('dir', 'ltr'); disp.setAttribute('aria-live', 'polite');
      function show() { disp.textContent = val || '?'; disp.classList.toggle('mw-empty', !val); }
      function press(k) {
        if (locked) return;
        if (k === 'del') val = val.slice(0, -1); else if (k === '.') { if (val.indexOf('.') < 0) val = (val || '0') + '.'; }
        else if (val.length < 7 && !/\.\d{3}$/.test(val)) val = (val === '0' ? '' : val) + k;
        show(); changed();
      }
      var g = pad(DIG.concat(['.', '0', 'del']), press); w.appendChild(disp); w.appendChild(g); body.appendChild(w); show();
      w.addEventListener('keydown', function (e) { if (/^[0-9.]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { press('del'); e.preventDefault(); } });
      return { get: function () { return val && !/\.$/.test(val) ? Math.round(Number(val) * 1000) : null; }, set: function () { val = dec(t.ans); show(); }, clear: function () { val = ''; show(); },
        lock: function (b) { locked = b; g.querySelectorAll('button').forEach(function (x) { x.disabled = b; }); } };
    };
    B.frac = function (body, t, changed) {
      var v = { w: '', n: '', d: '' }, cur = 'n', locked = false, w = h('div', 'mw-kp'), box = h('div', 'mx-fr'), el = {};
      box.setAttribute('dir', 'ltr'); var NM = { w: tr('שלם', 'Whole number'), n: tr('מונה', 'Numerator'), d: tr('מכנה', 'Denominator') };
      ['w', 'n', 'd'].forEach(function (k) { el[k] = btn('mx-f mx-f-' + k, '', NM[k]); el[k].addEventListener('click', function () { if (!locked) { cur = k; show(); } }); });
      var f = h('div', 'mx-frx'); f.appendChild(el.n); f.appendChild(h('i')); f.appendChild(el.d); box.appendChild(el.w); box.appendChild(f);
      function show() { ['w', 'n', 'd'].forEach(function (k) { el[k].innerHTML = v[k] ? M(v[k]) : '<small>' + NM[k] + '</small>'; el[k].classList.toggle('mx-cur', k === cur && !locked); el[k].disabled = locked; el[k].setAttribute('aria-label', NM[k] + (v[k] ? ': ' + v[k] : '')); }); }
      function press(k) { if (locked) return; if (k === 'del') v[cur] = v[cur].slice(0, -1); else if (v[cur].length < 3 && !(k === '0' && !v[cur] && cur !== 'n')) v[cur] += k; show(); changed(); }
      var g = pad(DIG.concat(['del', '0']), press); w.appendChild(box); w.appendChild(h('div', 'mx-help', tr('הקישו על משבצת וכתבו. אין שלם? משאירים ריק', 'Tap a box and type. No whole number? Leave it empty'))); w.appendChild(g); body.appendChild(w); show();
      w.addEventListener('keydown', function (e) { if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { press('del'); e.preventDefault(); } });
      return { get: function () { if (!v.w && !v.n && !v.d) return null; if (!v.n !== !v.d || (v.d && !+v.d)) return null; return { w: +v.w || 0, n: +v.n || 0, d: +v.d || 0 }; },
        set: function () { var a = t.ans, im = a.fmt === 'improper'; var W = im ? 0 : Math.floor(a.n / a.d), N = im ? a.n : a.n % a.d; v = a.d === 1 ? { w: String(a.n), n: '', d: '' } : { w: W ? String(W) : '', n: String(N), d: String(a.d) }; show(); },
        clear: function () { v = { w: '', n: '', d: '' }; show(); }, lock: function (b) { locked = b; g.querySelectorAll('button').forEach(function (x) { x.disabled = b; }); show(); } };
    };
    var COLS = [tr('אלפים', 'thousands'), tr('מאות', 'hundreds'), tr('עשרות', 'tens'), tr('יחידות', 'ones'), tr('עשיריות', 'tenths'), tr('מאיות', 'hundredths'), tr('אלפיות', 'thousandths')];
    B.shift = function (body, t, changed) {
      var st = { s: 0, moved: false, locked: false }, g = h('div', 'mx-pv'), cs = [], out = h('div', 'mx-out mx-big'); g.setAttribute('dir', 'ltr');
      COLS.forEach(function (n, i) { var c = h('div', 'mx-pvc' + (i > 3 ? ' mx-pvd' : ''), '<small>' + n + '</small><b></b>'); g.appendChild(c); cs.push(c.lastChild); if (i === 3) g.appendChild(h('span', 'mx-dot', '.')); });
      var row = h('div', 'mx-row'), l = btn('mx-mv', '⬅', tr('להזיז שמאלה', 'Move left')), r = btn('mx-mv', '➡', tr('להזיז ימינה', 'Move right')); row.setAttribute('dir', 'ltr'); row.appendChild(l); row.appendChild(r);
      function top(s) { return t.e + s + t.digits - 1; }          /* power of the first digit */
      function okS(s) { return top(s) <= 3 && t.e + s >= -3; }
      function mv(d) { if (!st.locked && okS(st.s + d)) { st.s += d; st.moved = true; draw(); changed(); } }
      l.addEventListener('click', function () { mv(1); }); r.addEventListener('click', function () { mv(-1); });
      function draw() {
        var a = String(t.a), hi = top(st.s), lo = t.e + st.s;
        cs.forEach(function (c, i) { var p = 3 - i, k = hi - p, ch = k >= 0 && k < a.length ? a[k] : (p >= 0 && p < lo) || (p <= 0 && p > hi) || (p === 0 && hi < 0) ? '0' : ''; c.textContent = ch; c.className = k >= 0 && k < a.length ? 'mx-dg' : 'mx-z'; });
        out.innerHTML = M(dec(Math.round(t.a * Math.pow(10, t.e + st.s + 3)))); l.disabled = st.locked || !okS(st.s + 1); r.disabled = st.locked || !okS(st.s - 1);
      }
      body.appendChild(g); body.appendChild(row); body.appendChild(out); draw();
      return api(st, draw, function () { return st.moved ? st.s : null; }, function () { st.s = t.ans; }, function () { st.s = 0; st.moved = false; });
    };
    B.decpv = function (body, t, changed) {
      var d = [0, 0, 0, 0], st = { locked: false }, g = h('div', 'mx-pv mx-pv4'), cs = [], out = h('div', 'mx-out mx-big'); g.setAttribute('dir', 'ltr');
      COLS.slice(3).forEach(function (n, i) {
        var c = h('div', 'mx-pvc' + (i ? ' mx-pvd' : ''), '<small>' + n + '</small>'), up = btn('mw-pv-btn', '▲', tr('עוד 1: ' + n, '1 more: ' + n)), v = h('b', 'mx-dg'), dn = btn('mw-pv-btn', '▼', tr('פחות 1: ' + n, '1 less: ' + n));
        up.addEventListener('click', function () { if (d[i] < 9) { d[i]++; draw(); changed(); } }); dn.addEventListener('click', function () { if (d[i] > 0) { d[i]--; draw(); changed(); } });
        c.appendChild(up); c.appendChild(v); c.appendChild(dn); g.appendChild(c); cs.push([up, v, dn]); if (!i) g.appendChild(h('span', 'mx-dot', '.'));
      });
      function num() { return d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3]; }
      function draw() { cs.forEach(function (c, i) { c[1].textContent = d[i]; c[0].disabled = st.locked || d[i] === 9; c[2].disabled = st.locked || !d[i]; }); out.innerHTML = M(dec(num())); }
      body.appendChild(out); body.appendChild(g); draw();
      return api(st, draw, function () { return num() || null; }, function () { var k = t.ans; d = [Math.floor(k / 1000), Math.floor(k / 100) % 10, Math.floor(k / 10) % 10, k % 10]; }, function () { d = [0, 0, 0, 0]; });
    };
    B.ratio = function (body, t, changed) {
      var st = { v: [0, 0], locked: false }, jar = h('div', 'mx-jar'), out = h('div', 'mx-out'), ps = [], row = h('div', 'mx-row mx-two');
      var N = [tr('אדום', 'Red'), tr('כחול', 'Blue')];
      [0, 1].forEach(function (i) { var c = h('div', 'mx-side mx-s' + i, '<span>' + N[i] + '</span>'), p = pm(function () { draw(); changed(); }, st, function () { return st.v[i]; }, function (v) { st.v[i] = v; }, 0, 20, [MINUS + ' ' + N[i], PLUS + ' ' + N[i]]); ps.push(p); c.appendChild(p.el); row.appendChild(c); });
      function draw() { var s = ''; for (var i = 0; i < 2; i++) for (var k = 0; k < st.v[i]; k++) s += '<i class="mx-ball mx-s' + i + '"></i>'; jar.innerHTML = s; out.innerHTML = tr('יחד: ' + M(st.v[0] + st.v[1]) + ' כדורים', 'Together: ' + M(st.v[0] + st.v[1]) + (st.v[0] + st.v[1] === 1 ? ' ball' : ' balls')); ps.forEach(function (p) { p.draw(); }); }
      body.appendChild(jar); body.appendChild(out); body.appendChild(row); draw();
      return api(st, draw, function () { return st.v[0] && st.v[1] ? st.v.slice() : null; }, function () { st.v = t.ans.slice(); }, function () { st.v = [0, 0]; });
    };
    B.level = function (body, t, changed) {
      var st = { v: t.start.slice(), hand: 0, moved: false, locked: false }, box = h('div', 'mx-towers' + (t.start.length > 3 ? ' mx-towers4' : '')), out = h('div', 'mx-out'); box.setAttribute('dir', 'ltr');
      function draw() {
        box.innerHTML = '';
        st.v.forEach(function (n, i) {
          var c = h('div', 'mx-tw'), s = h('div', 'mx-blocks'), k, a = btn('mx-pmb', '−', tr('לקחת קובייה ממגדל ' + (i + 1), 'Take a block from tower ' + (i + 1))), b = btn('mx-pmb', '+', tr('לשים קובייה במגדל ' + (i + 1), 'Put a block on tower ' + (i + 1)));
          for (k = 0; k < n; k++) s.appendChild(h('i')); a.disabled = st.locked || !n; b.disabled = st.locked || !st.hand || n >= 10;
          a.addEventListener('click', function () { st.v[i]--; st.hand++; st.moved = true; draw(); changed(); focus(i, 0); }); b.addEventListener('click', function () { st.v[i]++; st.hand--; draw(); changed(); focus(i, 1); });
          var r = h('div', 'mx-twb'); r.appendChild(a); r.appendChild(b); c.appendChild(s); c.appendChild(h('b', '', String(n))); c.appendChild(r); box.appendChild(c);
        });
        out.innerHTML = tr('ביד: ' + M(st.hand) + ' קוביות', 'In your hand: ' + M(st.hand) + (st.hand === 1 ? ' block' : ' blocks'));
      }
      function focus(i, j) { var b = box.children[i].querySelectorAll('button')[j]; if (b && !b.disabled) b.focus({ preventScroll: true }); }
      body.appendChild(out); body.appendChild(box); draw();
      return api(st, draw, function () { return st.moved ? st.v.slice() : null; }, function () { st.v = t.ans.slice(); st.hand = 0; }, function () { st.v = t.start.slice(); st.hand = 0; st.moved = false; });
    };
  }

  function lazy(k) { return function (body, t, changed) { if (!B[k]) setup(MW.ui); return B[k](body, t, changed); }; }
  [['bar-eq', barEq, 'bar'], ['bar-mix', barMix, 'bar'], ['bar-add', barAdd, 'bar'], ['bar-sub', barSub, 'bar'], ['line-fr', lineFr, 'numberline', 1], ['line-mix', lineMix, 'numberline', 1], ['line-dec', lineDec, 'numberline', 1],
    ['order-fr', orderFr, 'order', 1], ['order-dec', orderDec, 'order', 1], ['groups', groups, 'groups', 0, judgeGroups], ['area', area, 'area'], ['cut', cut, 'cut'], ['hund-dec', hundDec, 'hund'], ['hund-sum', hundSum, 'hund'], ['hund-pct', hundPct, 'hund'],
    ['pct-bar', pctBar, 'pct'], ['pct-off', pctOff, 'pct'], ['dec-add', decAdd, 'decpad'], ['dec-mul', decMul, 'decpad'], ['dec-div', decDiv, 'decpad'], ['shift-mul', shift('shift-mul', true), 'shift'], ['shift-div', shift('shift-div', false), 'shift'],
    ['dec-pv', decPv, 'decpv'], ['ratio', ratio, 'ratio'], ['level', level, 'level', 0, judgeLevel], ['frac', null, 'frac', 0, judgeFrac]
  ].forEach(function (x) {
    MW.register(x[0], { make: x[1], like: x[3] ? x[2] : null, judge: x[4] || eq, build: x[3] ? null : lazy(x[2]) });
  });
  MW.fracTask = fracTask;
  if (typeof module !== 'undefined' && module.exports) module.exports = MW;
})(typeof window !== 'undefined' ? window : null);
