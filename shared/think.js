/* THINK — שאלות חשיבה ברמה גבוהה למסלולי החשבון, כיתות ב׳ עד ו׳ (25/12/2026).
   THINK.make(grade, kind) → {text, opts, ans, why, hint, steps, k, v}. THINK.attach(course, grade) מחבר משפחות שאלות לתחנות.
   המנוע (shared/path.js) משלב אותן ברמה 3 ובאתגר. כל מסיח הוא טעות אמיתית (שלב שנשכח, פעולה הפוכה).
   בדיקה: node tools/think_test.js */
(function (G) {
  'use strict';
  var TR = G.TR || { tr: function (h) { return h; }, collect: function () { }, attach: function (q) { return q; }, glue: function (q) { return q; } }, tr = TR.tr;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(a) { return a[ri(0, a.length - 1)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function N(n) { n = Math.round(n * 100) / 100; var p = String(n).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, ','); return p.join('.'); }
  function money(n) { return n % 1 ? n.toFixed(2) : N(n); }
  function X(s) { return '<bdi dir="ltr" class="mx-ex"><span class="m">' + s + '</span></bdi>'; }
  function F(a, b) { return X('<sup>' + a + '</sup>⁄<sub>' + b + '</sub>'); }
  /* תשובה ועד 3 טעויות; ערך כפול, שלילי או לא שלם (כשהתשובה שלמה) נופל */
  function Q(k, v, ans, wrong, text, why, hint, steps, f) {
    f = f || N; var o = [ans], i, w;
    wrong.concat([ans + 1, ans + 10, ans - 1, ans + 2, ans * 2]).forEach(function (x) { if (o.length < 4 && x > 0 && (ans % 1 || !(x % 1)) && !o.some(function (y) { return f(y) === f(x); })) o.push(x); });
    return { text: text, opts: mix(o).map(f), ans: f(ans), why: why, hint: hint, steps: steps, k: k, v: v, n: ans };
  }

  var K = {
    /* חשבתי על מספר */
    back: function (g) {
      var x, a, b, c;
      if (g === 2) {
        x = ri(12, 60); a = ri(1, 3) * 10; b = ri(2, 9); c = x + a - b;
        return Q('back', [2, a, b, c], x, [c + a - b, c - a - b, c + a + b], tr('חשבתי על מספר. הוספתי ' + a + ', הורדתי ' + b + ' וקיבלתי ' + c + '. על איזה מספר חשבתי?', 'I thought of a number. I added ' + a + ', took away ' + b + ' and got ' + c + '. What was my number?'),
          X(x + ' + ' + a + ' − ' + b + ' = ' + c), tr('הולכים מהסוף להתחלה, ובכל שלב עושים את הפעולה ההפוכה.', 'Go from the end to the start, and do the opposite at every step.'), [X(c + ' + ' + b + ' = ' + (c + b)), X((c + b) + ' − ' + a + ' = ' + x)]);
      }
      x = g === 3 ? ri(4, 12) : g === 4 ? ri(12, 45) : ri(15, 80); a = ri(3, 9); b = g === 3 ? ri(5, 30) : ri(12, 95); c = x * a + b;
      return Q('back', [g, a, b, c], x, [(c + b) / a, c - b, Math.round(c / a), x + a], tr('חשבתי על מספר. כפלתי אותו ב־' + a + ', הוספתי ' + b + ' וקיבלתי ' + N(c) + '. על איזה מספר חשבתי?', 'I thought of a number. I multiplied it by ' + a + ', added ' + b + ' and got ' + N(c) + '. What was my number?'),
        X(x + ' × ' + a + ' + ' + b + ' = ' + N(c)), tr('הולכים מהסוף להתחלה, ובכל שלב עושים את הפעולה ההפוכה.', 'Go from the end to the start, and do the opposite at every step.'), [X(N(c) + ' − ' + b + ' = ' + N(c - b)), X(N(c - b) + ' ÷ ' + a + ' = ' + x)]);
    },
    /* מישהו טעה בחיסור */
    fix: function (g) {
      var a, b, w, d = g === 2 ? 2 : g === 3 ? 3 : 4, t = 0;
      do { a = ri(d === 2 ? 41 : d === 3 ? 301 : 3001, d === 2 ? 99 : d === 3 ? 999 : 9999); b = ri(Math.floor(a / 5), a - Math.ceil(a / 8)); w = 0; for (var i = 0; i < d; i++) { var p = Math.pow(10, i); w += Math.abs(Math.floor(a / p) % 10 - Math.floor(b / p) % 10) * p; } } while (t++ < 200 && (w === a - b || a % 10 >= b % 10));
      var r = a - b;
      return Q('fix', [a, b, w], r, [w, r + 10, r - 10, r + 100], tr('תלמיד חישב ' + X(N(a) + ' − ' + N(b)) + ' וקיבל ' + N(w) + '. הוא טעה: בכל מקום הוא החסיר את הספרה הקטנה מהגדולה. מה התוצאה הנכונה?', 'A student worked out ' + X(N(a) + ' − ' + N(b)) + ' and got ' + N(w) + '. That is a mistake: in every place the smaller digit was taken from the bigger one. What is the right result?'),
        X(N(a) + ' − ' + N(b) + ' = ' + N(r)), tr('אין מספיק יחידות? פורטים עשרת אחת.', 'Not enough ones? Break up one ten.'), [tr('פורטים כשאין מספיק, ומחסרים מהיחידות והלאה.', 'Break up when there is not enough, and subtract starting from the ones.'), tr('בודקים: ', 'Check: ') + X(N(r) + ' + ' + N(b) + ' = ' + N(a))]);
    },
    /* קנייה ועודף */
    shop: function (g) {
      var n, p, q, pay, s, r;
      if (g === 2) {
        p = ri(12, 38); q = ri(11, 40); pay = 100; r = pay - p - q;
        return Q('shop', [2, p, q, pay], r, [p + q, pay - p, r + 10, r - 10], tr('קנו כדור ב־' + p + ' שקלים וספר ב־' + q + ' שקלים. שילמו בשטר של 100. כמה עודף קיבלו?', 'They bought a ball for ' + p + ' shekels and a book for ' + q + ' shekels. They paid with a 100 note. How much change did they get?'),
          X('100 − ' + (p + q) + ' = ' + r), tr('קודם כמה עלה הכול ביחד?', 'First, how much did everything cost together?'), [X(p + ' + ' + q + ' = ' + (p + q)), X('100 − ' + (p + q) + ' = ' + r)]);
      }
      n = ri(3, 9); p = g === 3 ? ri(4, 9) : ri(12, 38); q = g === 3 ? ri(15, 45) : ri(45, 160); s = n * p + q; pay = g === 3 ? (s < 100 ? 100 : 200) : Math.ceil((s + 1) / 100) * 100; r = pay - s;
      return Q('shop', [g, n, p, q, pay], r, [s, pay - n * p, pay - p - q, r + 10], tr('קנו ' + n + ' מחברות ב־' + p + ' שקלים כל אחת, ותיק ב־' + q + ' שקלים. שילמו ' + pay + ' שקלים. כמה עודף קיבלו?', 'They bought ' + n + ' notebooks for ' + p + ' shekels each, and a bag for ' + q + ' shekels. They paid ' + pay + ' shekels. How much change did they get?'),
        X(pay + ' − ' + s + ' = ' + r), tr('יש כאן שלושה שלבים: מחברות, הכול ביחד, ואז עודף.', 'There are three steps: the notebooks, everything together, and then the change.'), [X(n + ' × ' + p + ' = ' + n * p), X(n * p + ' + ' + q + ' = ' + s), X(pay + ' − ' + s + ' = ' + r)]);
    },
    /* חידת ספרות */
    digits: function (g) {
      var a, b, c, d, n;
      if (g === 2) {
        a = ri(1, 4); b = a * 2; if (Math.random() < .5) { n = a * 10 + b; return Q('digits', [2, 0, 3 * a], n, [b * 10 + a, n + 10, n + 9, n - 9], tr('אני מספר דו־ספרתי. ספרת היחידות שלי גדולה פי 2 מספרת העשרות, וסכום הספרות שלי ' + 3 * a + '. מי אני?', 'I am a two-digit number. My ones digit is twice my tens digit, and my digits add up to ' + 3 * a + '. Who am I?'), X(a + ' + ' + b + ' = ' + 3 * a), tr('נסו ספרת עשרות קטנה, ובדקו את שני הרמזים.', 'Try a small tens digit, and check both clues.'), [tr('עשרות ' + a + ', יחידות ' + b + '.', 'Tens ' + a + ', ones ' + b + '.')]); }
        n = b * 10 + a; return Q('digits', [2, 1, 3 * a], n, [a * 10 + b, n + 10, n + 9, n - 9], tr('אני מספר דו־ספרתי. ספרת העשרות שלי גדולה פי 2 מספרת היחידות, וסכום הספרות שלי ' + 3 * a + '. מי אני?', 'I am a two-digit number. My tens digit is twice my ones digit, and my digits add up to ' + 3 * a + '. Who am I?'), X(b + ' + ' + a + ' = ' + 3 * a), tr('נסו ספרת יחידות קטנה, ובדקו את שני הרמזים.', 'Try a small ones digit, and check both clues.'), [tr('עשרות ' + b + ', יחידות ' + a + '.', 'Tens ' + b + ', ones ' + a + '.')]);
      }
      a = ri(1, 4); d = a * 2; c = ri(0, 8); b = c + 1; n = a * 1000 + b * 100 + c * 10 + d;
      return Q('digits', [g, a, c], n, [d * 1000 + b * 100 + c * 10 + a, a * 1000 + c * 100 + b * 10 + d, a * 1000 + b * 100 + d * 10 + c], tr('אני מספר בן ארבע ספרות. ספרת האלפים שלי ' + a + ', ספרת היחידות גדולה ממנה פי 2, ספרת העשרות ' + c + ', וספרת המאות גדולה ב־1 מספרת העשרות. מי אני?', 'I am a four-digit number. My thousands digit is ' + a + ', my ones digit is twice that, my tens digit is ' + c + ', and my hundreds digit is 1 more than my tens digit. Who am I?'),
        N(n), tr('ציירו ארבע משבצות: אלפים, מאות, עשרות, יחידות. מלאו לפי הרמזים.', 'Draw four boxes: thousands, hundreds, tens, ones. Fill them in from the clues.'), [tr('אלפים ' + a + ', יחידות ' + d + '.', 'Thousands ' + a + ', ones ' + d + '.'), tr('עשרות ' + c + ', מאות ' + b + '.', 'Tens ' + c + ', hundreds ' + b + '.')]);
    },
    /* שארית במציאות: מעגלים למעלה */
    cars: function (g) {
      var k = g === 3 ? ri(4, 9) : g === 4 ? ri(6, 9) : ri(12, 45), q = g === 3 ? ri(3, 9) : ri(11, 29), r = ri(1, k - 1), n = k * q + r;
      return Q('cars', [n, k], q + 1, [q, r, q + 2], tr(N(n) + ' ילדים נוסעים לטיול. בכל רכב יש מקום ל־' + k + ' ילדים. כמה רכבים צריך כדי שכולם ייסעו?', N(n) + ' children are going on a trip. Each vehicle has room for ' + k + ' children. How many vehicles are needed so that everyone can go?'),
        tr(q + ' רכבים מלאים, ועוד רכב אחד ל־' + r + ' הנותרים.', q + ' full vehicles, and one more for the ' + r + ' left.'), tr('מה עושים עם הילדים שנשארו?', 'What about the children who are left?'), [tr(X(N(n) + ' ÷ ' + k + ' = ' + q) + ' ושארית ' + r + '.', X(N(n) + ' ÷ ' + k + ' = ' + q) + ' with remainder ' + r + '.'), X(q + ' + 1 = ' + (q + 1))]);
    },
    /* מהיקף לשטח */
    rect: function (g) {
      var a = g === 3 ? ri(3, 9) : ri(6, 15), b = g === 3 ? ri(2, 9) : ri(4, 14); if (a === b) a++; var P = 2 * (a + b);
      return Q('rect', [P, a], a * b, [a * (P - a), a * P, b, a + b], tr('היקף של מלבן הוא ' + P + ' ס״מ, ואורך צלע אחת ' + a + ' ס״מ. מה השטח שלו בסמ״ר?', 'The perimeter of a rectangle is ' + P + ' cm, and one side is ' + a + ' cm. What is its area in square cm?'),
        X(a + ' × ' + b + ' = ' + a * b), tr('חצי מההיקף הוא אורך ועוד רוחב.', 'Half the perimeter is length plus width.'), [X(P + ' ÷ 2 = ' + (a + b)), X((a + b) + ' − ' + a + ' = ' + b), X(a + ' × ' + b + ' = ' + a * b)]);
    },
    /* חתכו ריבוע ממלבן */
    cut: function (g) {
      var a = g === 3 ? ri(6, 10) : ri(9, 20), b = g === 3 ? ri(5, 9) : ri(7, 12), c = ri(2, Math.min(5, b - 2));
      return Q('cut', [a, b, c], a * b - c * c, [a * b, a * b - c * 4, (a - c) * (b - c), a * b + c * c], tr('מדף מלבני של ' + a + ' ס״מ על ' + b + ' ס״מ גזרו ריבוע שהצלע שלו ' + c + ' ס״מ. איזה שטח נשאר, בסמ״ר?', 'A square with sides of ' + c + ' cm was cut out of a rectangular sheet of ' + a + ' cm by ' + b + ' cm. What area is left, in square cm?'),
        X(a * b + ' − ' + c * c + ' = ' + (a * b - c * c)), tr('מחשבים שני שטחים, ואז מחסרים.', 'Work out two areas, and then subtract.'), [X(a + ' × ' + b + ' = ' + a * b), X(c + ' × ' + c + ' = ' + c * c), X(a * b + ' − ' + c * c + ' = ' + (a * b - c * c))]);
    },
    /* שעון */
    time: function (g) {
      var h = ri(14, 18), m = ri(1, 11) * 5, d = ri(13, 21) * 5, b = one([10, 15, 20]), e = h * 60 + m + d + b;
      function T(x) { return X(Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2)); }
      return Q('time', [h, m, d, b], e, [e - b, e + 60, e - 60, e + 10], tr('סרט מתחיל בשעה ' + T(h * 60 + m) + '. הוא נמשך ' + d + ' דקות, ובאמצע יש הפסקה של ' + b + ' דקות. מתי הוא נגמר?', 'A movie starts at ' + T(h * 60 + m) + '. It lasts ' + d + ' minutes, with a break of ' + b + ' minutes in the middle. When does it end?'),
        tr('ביחד ' + (d + b) + ' דקות. הסרט נגמר ב־' + T(e) + '.', d + b + ' minutes altogether. The movie ends at ' + T(e) + '.'), tr('כמה דקות עוברות בסך הכול? שעה היא 60 דקות.', 'How many minutes pass altogether? An hour is 60 minutes.'), [X(d + ' + ' + b + ' = ' + (d + b)), tr('מתחילים ב־' + T(h * 60 + m) + ' ומתקדמים ' + Math.floor((d + b) / 60) * 60 + ' דקות, ואז עוד ' + (d + b) % 60 + '.', 'Start at ' + T(h * 60 + m) + ' and move ' + Math.floor((d + b) / 60) * 60 + ' minutes, and then ' + (d + b) % 60 + ' more.')], T);
    },
    /* חוק בשני שלבים */
    rule: function (g) {
      var a = ri(1, 4), k = g <= 3 ? 2 : ri(2, 3), b = ri(1, 3), s = [a], i; for (i = 0; i < 4; i++) s.push(s[i] * k + b); var r = s[4];
      return Q('rule', [k, b, s[0]], r, [s[3] * k, s[3] + (s[3] - s[2]), r + k, s[3] * k - b], tr('מה המספר הבא? ' + X(s.slice(0, 4).join(', ') + ', ▢') + '<br>רמז: בכל צעד כופלים ואז מוסיפים.', 'What is the next number? ' + X(s.slice(0, 4).join(', ') + ', ▢') + '<br>Clue: at every step we multiply and then add.'),
        tr('בכל צעד כופלים ב־' + k + ' ומוסיפים ' + b + '.', 'At every step we multiply by ' + k + ' and add ' + b + '.'), tr('בדקו את שני המספרים הראשונים: במה כפלו, ומה הוסיפו?', 'Look at the first two numbers: what did we multiply by, and what did we add?'), [X(s[0] + ' × ' + k + ' + ' + b + ' = ' + s[1]), X(s[3] + ' × ' + k + ' + ' + b + ' = ' + r)]);
    },
    /* שני תנאים */
    both: function (g) {
      var a, b, lo, l, t = 0;
      do { a = g <= 3 ? ri(3, 9) : ri(6, 12); b = one([5, 10, 4, 3]); lo = (g <= 3 ? ri(2, 7) : ri(5, 14)) * 10; l = []; for (var x = lo + 1; x < lo + 20; x++) if (x % a === 0 && x % b === 1) l.push(x); } while (t++ < 300 && (l.length !== 1 || a % b === 0));
      if (l.length !== 1) return null; var n = l[0];
      return Q('both', [lo, a, b], n, [n + a, n - a, n - 1, n + 1], tr('אני מספר בין ' + lo + ' ל־' + (lo + 20) + '. אני מתחלק ב־' + a + ' בלי שארית, וכשמחלקים אותי ב־' + b + ' נשאר 1. מי אני?', 'I am a number between ' + lo + ' and ' + (lo + 20) + '. I can be divided by ' + a + ' with no remainder, and when I am divided by ' + b + ' the remainder is 1. Who am I?'),
        X(n + ' ÷ ' + a + ' = ' + n / a) + tr(' בלי שארית, ו־', ' with no remainder, and ') + X(n + ' = ' + b + ' × ' + (n - 1) / b + ' + 1'), tr('רשמו את הכפולות של ' + a + ' בטווח, ובדקו כל אחת.', 'Write the multiples of ' + a + ' in the range, and check each one.'), [tr('הכפולות של ' + a + ' בטווח: ', 'The multiples of ' + a + ' in the range: ') + X(range(lo, a).join(', ')), tr('רק ' + n + ' משאיר 1 בחילוק ב־' + b + '.', 'Only ' + n + ' leaves 1 when divided by ' + b + '.')]);
      function range(l0, m) { var o = []; for (var y = l0 + 1; y < l0 + 20; y++) if (y % m === 0) o.push(y); return o; }
    },
    /* חלק מהנשאר */
    rest: function (g) {
      var p = ri(2, 5), q = ri(2, 5), u = ri(2, g === 5 ? 5 : 9), n = p * q * u, a = n / p, r = n - a, b = r / q; if (b % 1) return null; var e = r - b;
      return Q('rest', [n, p, q], e, [n - a - n / q, b, r, a], tr('בקופסה היו ' + n + ' סוכריות. אכלו ' + F(1, p) + ' מהן, ואחר כך ' + F(1, q) + ' ממה שנשאר. כמה סוכריות נשארו בסוף?', 'There were ' + n + ' candies in a box. ' + F(1, p) + ' of them were eaten, and then ' + F(1, q) + ' of what was left. How many candies were left at the end?'),
        X(r + ' − ' + b + ' = ' + e), tr('השבר השני הוא מתוך מה שנשאר, לא מתוך הכול.', 'The second fraction is of what was left, not of everything.'), [X(n + ' ÷ ' + p + ' = ' + a) + ', ' + X(n + ' − ' + a + ' = ' + r), X(r + ' ÷ ' + q + ' = ' + b) + ', ' + X(r + ' − ' + b + ' = ' + e)]);
    },
    /* מהחלק אל השלם */
    whole: function (g) {
      var P = one([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]]), a = P[0], b = P[1], u = ri(3, g === 5 ? 9 : 15), n = b * u, c = a * u;
      return Q('whole', [a, b, c], n, [c + b, c * b, u, c * a / b, c + u], tr(F(a, b) + ' ממספר הם ' + c + '. מה המספר?', F(a, b) + ' of a number is ' + c + '. What is the number?'),
        tr(F(a, b) + ' מתוך ' + n + ' הם ' + c + '.', F(a, b) + ' of ' + n + ' is ' + c + '.'), tr('כמה שווה חלק אחד מתוך ' + b + '?', 'How much is one part out of ' + b + '?'), [tr(a + ' חלקים הם ' + c + ', ולכן חלק אחד: ', a + ' parts are ' + c + ', so one part is ') + X(c + ' ÷ ' + a + ' = ' + u), tr('השלם הוא ' + b + ' חלקים: ', 'The whole is ' + b + ' parts: ') + X(u + ' × ' + b + ' = ' + n)]);
    },
    /* ממוצע: מה חסר */
    mean: function (g) {
      var m = ri(74, 92), v = [m + ri(-9, 7), m + ri(-9, 7), m + ri(-9, 7)], s = v[0] + v[1] + v[2], x = 4 * m - s; if (x > 100 || x < 50 || x === m) return null;
      return Q('mean', [m].concat(v), x, [m, Math.round(s / 3), x + 4, 100 - (100 - x) * 2], tr('הממוצע של ארבעה מבחנים הוא ' + m + '. בשלושה מהם הציונים היו ' + X(v.join(', ')) + '. מה הציון במבחן הרביעי?', 'The average of four tests is ' + m + '. In three of them the grades were ' + X(v.join(', ')) + '. What was the grade in the fourth test?'),
        X(4 * m + ' − ' + s + ' = ' + x), tr('ממוצע כפול מספר המבחנים נותן את סכום כל הציונים.', 'The average times the number of tests gives the sum of all the grades.'), [X(m + ' × 4 = ' + 4 * m), X(v.join(' + ') + ' = ' + s), X(4 * m + ' − ' + s + ' = ' + x)]);
    },
    /* שתי הנחות */
    sale: function (g) {
      var p = ri(2, 9) * 100, a = one([10, 20, 30, 50]), b = one([10, 20]), m = p * (100 - a) / 100, r = m * (100 - b) / 100;
      return Q('sale', [p, a, b], r, [p * (100 - a - b) / 100, m, p - a - b, p - r], tr('מחיר של אופניים היה ' + p + ' שקלים. הייתה הנחה של ' + X(a + '%') + ', ואחריה עוד הנחה של ' + X(b + '%') + ' מהמחיר החדש. מה המחיר עכשיו?', 'A bike cost ' + p + ' shekels. There was a discount of ' + X(a + '%') + ', and then another discount of ' + X(b + '%') + ' off the new price. What is the price now?'),
        X(N(m) + ' − ' + N(m - r) + ' = ' + N(r)), tr('ההנחה השנייה היא מהמחיר החדש. לא מחברים את האחוזים.', 'The second discount is off the new price. Do not add the percents.'), [tr('אחרי ההנחה הראשונה: ', 'After the first discount: ') + X(p + ' − ' + N(p - m) + ' = ' + N(m)), tr('אחרי השנייה: ', 'After the second: ') + X(N(m) + ' − ' + N(m - r) + ' = ' + N(r))]);
    },
    /* יחס והפרש */
    ratio: function (g) {
      var a = ri(1, 5), b = a + ri(1, 4), u = ri(3, 12); if (gcd(a, b) > 1) return null; var d = (b - a) * u, s = (a + b) * u;
      return Q('ratio', [a, b, d], s, [d * (a + b), b * u, d + a + b, a * u], tr('היחס בין גולות אדומות לכחולות הוא ' + X(a + ' : ' + b) + '. יש ' + d + ' כחולות יותר מאדומות. כמה גולות יש ביחד?', 'The ratio of red to blue marbles is ' + X(a + ' : ' + b) + '. There are ' + d + ' more blue than red. How many marbles are there altogether?'),
        X((a + b) + ' × ' + u + ' = ' + s), tr('כמה חלקים יש בהפרש? כמה גולות בכל חלק?', 'How many parts is the difference? How many marbles are in each part?'), [X(b + ' − ' + a + ' = ' + (b - a)) + tr(' חלקים הם ' + d + ' גולות.', ' parts are ' + d + ' marbles.'), tr('בכל חלק ', 'In each part ') + X(d + ' ÷ ' + (b - a) + ' = ' + u), X(a + ' + ' + b + ' = ' + (a + b)) + ', ' + X((a + b) + ' × ' + u + ' = ' + s)]);
      function gcd(x, y) { return y ? gcd(y, x % y) : x; }
    },
    /* קנייה בעשרוניים */
    dec: function (g) {
      var n = ri(2, 5), p = ri(4, 15) * 50, q = ri(12, 60) * 10, s = n * p + q, pay = s < 5000 ? 5000 : 10000, r = pay - s;
      return Q('dec', [n, p, q, pay], r / 100, [(pay - p - q) / 100, s / 100, (r + 100) / 100, (r - 10) / 100], tr('קנו ' + n + ' מחברות ב־' + money(p / 100) + ' שקלים כל אחת ומחק ב־' + money(q / 100) + ' שקלים. שילמו ' + pay / 100 + ' שקלים. כמה עודף קיבלו?', 'They bought ' + n + ' notebooks for ' + money(p / 100) + ' shekels each and an eraser for ' + money(q / 100) + ' shekels. They paid ' + pay / 100 + ' shekels. How much change did they get?'),
        X(pay / 100 + ' − ' + money(s / 100) + ' = ' + money(r / 100)), tr('כתבו נקודה מתחת לנקודה, ואל תשכחו להכפיל את המחברות.', 'Write point under point, and do not forget to multiply the notebooks.'), [X(n + ' × ' + money(p / 100) + ' = ' + money(n * p / 100)), X(money(n * p / 100) + ' + ' + money(q / 100) + ' = ' + money(s / 100)), X(pay / 100 + ' − ' + money(s / 100) + ' = ' + money(r / 100))], money);
    },
    /* זוויות במשולש */
    angle: function (g) {
      var k = ri(2, 4), x = ri(4, 9) * 5, c = 180 - x * (k + 1); if (c < 15) return null;
      return Q('angle', [k, c], x, [180 - c, x * k, (180 - c) / 2, c], tr('במשולש זווית אחת היא ' + X(c + '°') + '. מבין שתי האחרות, אחת גדולה פי ' + k + ' מהשנייה. מה גודל הזווית הקטנה מבין השתיים?', 'In a triangle one angle is ' + X(c + '°') + '. Of the other two, one is ' + k + ' times the other. What is the smaller of those two?'),
        X(x + ' + ' + x * k + ' + ' + c + ' = 180'), tr('סכום הזוויות במשולש הוא 180. כמה נשאר לשתי הזוויות?', 'The angles of a triangle add up to 180. How much is left for the two angles?'), [X('180 − ' + c + ' = ' + (180 - c)), tr('אלה ' + (k + 1) + ' חלקים שווים: ', 'These are ' + (k + 1) + ' equal parts: ') + X((180 - c) + ' ÷ ' + (k + 1) + ' = ' + x)], function (v) { return X(N(v) + '°'); });
    }
  };

  var MAP = {
    3: { n1: 'digits', n2: 'digits', n4: 'rule', a1: 'back', a2: 'shop', a3: 'fix', a4: 'back', a5: 'shop', m1: 'back both', m2: 'back cars', m3: 'back', m4: 'shop', m5: 'shop', m6: 'cars', m7: 'both', m8: 'cars', m9: 'back', m10: 'shop cars', g3: 'rect', g4: 'cut', g5: 'rect cut', t1: 'time', t2: 'time', w1: 'shop cars back', z: 'shop cars back rect cut digits time' },
    4: { n2: 'digits', n3: 'digits', n4: 'digits', n6: 'fix shop', n7: 'cars back both', g2: 'rect cut', g3: 'rect cut', w1: 'shop cars back', w2: 'rect cut shop', z: 'shop cars back rect cut' },
    5: { n1: 'back', n2: 'shop', n3: 'cars back', n5: 'both', f1: 'whole', f2: 'whole', f4: 'rest', f5: 'rest', f6: 'rest whole', d3: 'dec', d4: 'dec', d5: 'dec', g1: 'angle', g4: 'cut', g5: 'cut', g6: 'cut rect', a1: 'mean', a2: 'mean', w1: 'shop cars rest back', z: 'shop cars rest whole mean dec angle cut' },
    6: { f5: 'rest', f7: 'rest', f9: 'whole', f10: 'whole rest', f11: 'whole rest', w1: 'rest whole', w2: 'rest whole', d2: 'dec', d4: 'dec', d5: 'dec', p2: 'sale', p3: 'sale', p4: 'sale', r1: 'ratio', r2: 'ratio', r3: 'mean', z: 'sale ratio mean rest whole dec' }
  };
  function make(g, k) {
    for (var i = 0; i < 40; i++) { TR.collect(); var q = K[k](g); if (q && q.opts.length === 4) { TR.glue(q); return TR.attach(q); } }
    return null;
  }
  function attach(course, g) {
    var M = MAP[g] || {}, last = course.stations.length - 1;
    course.stations.forEach(function (s, i) {
      var ks = i === last && g !== 4 ? M.z : M[s.id]; if (!ks) return; ks = ks.split(' ');
      s.think = function () { return make(g, one(ks)); };
    });
    return course;
  }
  var A = { make: make, attach: attach, kinds: Object.keys(K), MAP: MAP };
  G.THINK = A; if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
