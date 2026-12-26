/* מעבדת השברים — הניסוחים (26/12/2026): השאלה, הרמז, ההסבר אחרי הצלחה, ומה לומר על כל טעות.
   why(task, input, bug) → {t: מה קרה, s: למה זה לא יוצא, bars: [[שבר, סוג]]}. סוג: you = התשובה של הילד, ref = להשוואה */
(function (G) {
  'use strict';
  var X = G.FRAC || require('./logic.js'), EN = false;
  function L(h, e) { return EN ? e : h; }
  function F(f) { return '<span class="fr"><i>' + f[0] + '</i><i>' + f[1] + '</i></span>'; }
  function m(x) { return '<bdi dir="ltr">' + x + '</bdi>'; }
  function eqn(x) { return '<span class="eqn" dir="ltr">' + x + '</span>'; }
  var NAMES = { addBoth: ['מחברים או מחסרים גם את המכנים', 'Adding the denominators too'], noExpand: ['משנים מכנה בלי לשנות מונה', 'Changing the denominator only'], oneExpand: ['מרחיבים רק שבר אחד', 'Expanding only one fraction'], pickDen: ['מחברים חלקים בגודל שונה', 'Adding pieces of different sizes'], addSame: ['מוסיפים אותו מספר למונה ולמכנה', 'Adding the same number to both parts'], keepTop: ['משנים רק את המכנה', 'Changing only the denominator'], onlyK: ['מוצאים פי כמה, ושוכחים לכפול', 'Finding the factor but not multiplying'], oneSide: ['מצמצמים רק צד אחד', 'Simplifying only one part'], bigDen: ['חושבים שמכנה גדול הוא שבר גדול', 'Thinking a big denominator is a big fraction'], bigNums: ['משווים לפי גודל המספרים', 'Comparing by the size of the numbers'], gap: ['חושבים ש"חסר חלק אחד" זה תמיד אותו דבר', 'Thinking "one piece missing" is always equal'], same: ['לא מזהים שני שמות לאותו שבר', 'Missing two names for one fraction'], cross: ['כופלים באלכסון', 'Multiplying across the diagonal'], keepDen: ['כופלים רק מונים', 'Multiplying only the top'], addTop: ['כופלים מכנים ומחברים מונים', 'Multiplying the bottoms, adding the tops'], glue: ['מצמידים מונה ומכנה למספר אחד', 'Gluing the top and bottom together'], onlyDen: ['לוקחים רק את המכנה', 'Taking only the denominator'], onlyTop: ['לוקחים רק את המונה', 'Taking only the numerator'], point: ['הופכים את קו השבר לנקודה', 'Turning the fraction line into a point'], tenth: ['מתבלבלים בין עשיריות למאיות', 'Mixing up tenths and hundredths'], longDec: ['חושבים שיותר ספרות זה יותר', 'Thinking more digits means more'] };

  function ask(t) {
    if (t.kind === 'top') return { q: L('כמה חלקים צריך כדי לקבל אותה כמות?', 'How many pieces make the same amount?'), e: eqn(F(t.a) + ' = ' + '<span class="fr"><i class="blank" data-f="0"></i><i>' + t.D + '</i></span>') };
    if (t.kind === 'simp') return { q: L('צמצמו עד הסוף.', 'Simplify all the way.'), e: eqn(F(t.a) + ' = ' + BL) };
    if (t.kind === 'cmp') return { q: L('מה גדול יותר?', 'Which is greater?'), e: '' };
    if (t.kind === 'add') return { q: '', e: eqn(F(t.a) + ' ' + (t.op === '+' ? '+' : '−') + ' ' + F(t.b) + ' = ' + BL) };
    if (t.kind === 'mul') return { q: L('כמה הם ' + F(t.a) + ' מתוך ' + F(t.b) + '?', 'How much is ' + F(t.a) + ' of ' + F(t.b) + '?'), e: eqn(F(t.a) + ' × ' + F(t.b) + ' = ' + BL) };
    if (t.kind === 'dcmp') return { q: L('מה גדול יותר?', 'Which is greater?'), e: '' };
    var one = '<span class="blank wide" data-f="0"></span>', src = t.kind[0] === 'f' ? F(t.a) : t.kind === 'd2p' ? X.clean(t.p / 100) : t.p + '%';
    return { q: t.unit ? L('כמה אחוזים זה?', 'What percent is it?') : L('איך כותבים את זה כמספר עשרוני?', 'How is it written as a decimal?'), e: eqn(src + ' = ' + one + (t.unit || '')) };
  }
  var BL = '<span class="fr"><i class="blank" data-f="0"></i><i class="blank" data-f="1"></i></span>';

  function hint(t) {
    if (t.kind === 'top') return L('חתכו כל חלק עד שיש ' + t.D + ' חלקים בלוח, וספרו את הצבועים.', 'Cut each piece until the bar has ' + t.D + ' pieces, then count the coloured ones.');
    if (t.kind === 'simp') return L('חפשו מספר שמחלק גם את המונה וגם את המכנה, וחברו חלקים שכנים.', 'Look for a number that divides both parts, and join neighbouring pieces.');
    if (t.kind === 'cmp') return L('דמיינו שני לוחות באותו אורך. איזה מהם מכוסה יותר?', 'Imagine two bars of the same length. Which one is covered more?');
    if (t.kind === 'add') return t.a[1] === t.b[1] ? L('החלקים כבר באותו גודל. סופרים רק כמה חלקים יש.', 'The pieces are already the same size. Just count how many there are.') : L('חתכו את שני הלוחות עד שכל החלקים באותו גודל, ורק אז סופרים.', 'Cut both bars until all the pieces are the same size, and only then count.');
    if (t.kind === 'mul') return L('הריבוע כבר צבוע ב־' + F(t.b) + '. חתכו אותו לשורות, וצבעו ' + F(t.a) + ' מהשורות.', 'The square already shows ' + F(t.b) + '. Cut it into rows and colour ' + F(t.a) + ' of the rows.');
    if (t.kind === 'dcmp') return L('כתבו לשני המספרים שתי ספרות אחרי הנקודה.', 'Write both numbers with two digits after the point.');
    return t.kind[0] === 'f' ? L('הזיזו את הסמן עד סוף החלק הצבוע. על כמה מאיות הוא עומד?', 'Move the marker to the end of the coloured part. How many hundredths is it on?') : L('אחוז אחד הוא מאית אחת, שתי ספרות אחרי הנקודה.', 'One percent is one hundredth: two digits after the point.');
  }
  /* ההסבר אחרי תשובה נכונה */
  function good(t) {
    var r = t.raw && t.raw[1] !== t.ans[1] ? ' = ' + F(t.ans) : '';
    if (t.kind === 'top') return eqn(F(t.a) + ' = ' + F([t.ans, t.D])) + L(' כופלים את שניהם ב־' + t.k + '.', ' Multiply both by ' + t.k + '.');
    if (t.kind === 'simp') return eqn(F(t.a) + ' = ' + F(t.ans)) + L(' מחלקים את שניהם ב־' + t.a[1] / t.ans[1] + '.', ' Divide both by ' + t.a[1] / t.ans[1] + '.');
    if (t.kind === 'cmp' || t.kind === 'dcmp') { var A = t.kind === 'cmp' ? F(t.a) : t.da, B = t.kind === 'cmp' ? F(t.b) : t.db; return eqn(A + (t.ans === 'a' ? ' &gt; ' : t.ans === 'b' ? ' &lt; ' : ' = ') + B); }
    if (t.kind === 'add') { var x = [t.a[0] * t.M / t.a[1], t.M], y = [t.b[0] * t.M / t.b[1], t.M], s = t.op === '+' ? ' + ' : ' − '; return eqn((t.a[1] === t.M && t.b[1] === t.M ? F(t.a) + s + F(t.b) : F(x) + s + F(y)) + ' = ' + F(t.raw) + r); }
    if (t.kind === 'mul') return eqn(F(t.a) + ' × ' + F(t.b) + ' = ' + F(t.raw) + r);
    return eqn((t.kind[0] === 'f' ? F(t.a) + ' = ' : '') + F([t.p, 100]) + ' = ' + X.clean(t.p / 100) + ' = ' + t.p + '%');
  }

  function why(t, v, bug) {
    var a = t.a, b = t.b, big = b && X.cmp(a, b) < 0 ? b : a, you = [v, 'you'], o = function (x, s, bars) { return { t: x, s: s, bars: bars || [] }; };
    if (bug === 'zero') return o(L('המכנה לא יכול להיות 0.', 'The denominator cannot be 0.'), L('המכנה אומר לכמה חלקים חותכים את השלם.', 'It says how many pieces the whole is cut into.'));
    if (bug === 'count') return o(L('הדרך נכונה! רק הספירה זזה באחד.', 'The method is right! The count is off by one.'), L('ספרו שוב את החלקים הצבועים.', 'Count the coloured pieces again.'));
    if (bug === 'notDone') return o(L('נכון, זה אותו שבר. אפשר לצמצם עוד.', 'Right, it is the same fraction. It can be simplified more.'), L('חפשו מספר שמחלק את שני המספרים.', 'Look for a number that divides both.'));
    if (t.kind === 'top' || t.kind === 'simp') {
      var w = t.kind === 'top' ? [v, t.D] : v, c = X.cmp(w, a), rel = c > 0 ? L('יצאה כמות גדולה יותר מ־', 'The amount came out bigger than ') : L('יצאה כמות קטנה יותר מ־', 'The amount came out smaller than ');
      return o({ addSame: t.kind === 'top' ? L('הוספתם את אותו מספר למונה ולמכנה.', 'You added the same number to the top and the bottom.') : L('הורדתם את אותו מספר מהמונה ומהמכנה.', 'You took the same number off the top and the bottom.'), keepTop: L('שיניתם רק את המכנה.', 'You changed only the denominator.'), onlyK: L('מצאתם פי כמה גדל המכנה. עכשיו כופלים בזה גם את המונה.', 'You found how many times the denominator grew. Now multiply the numerator by it too.'), oneSide: L('חילקתם רק מספר אחד מהשניים.', 'You divided only one of the two numbers.') }[bug] || L('עוד לא. בואו נשווה בלוחות.', 'Not yet. Let us compare with bars.'),
        rel + F(a) + '. ' + (t.kind === 'top' ? L('כדי לשמור על הכמות כופלים את שניהם באותו מספר.', 'To keep the amount, multiply both by the same number.') : L('כדי לשמור על הכמות מחלקים את שניהם באותו מספר.', 'To keep the amount, divide both by the same number.')), [[w, 'you'], [a, 'ref']]);
    }
    if (t.kind === 'cmp') return o({ bigDen: L('המכנה גדול יותר, אבל השבר קטן יותר.', 'The denominator is bigger, but the fraction is smaller.'), bigNums: L('המספרים גדולים יותר, אבל לא השבר.', 'The numbers are bigger, but the fraction is not.'), gap: L('בשניהם חסר חלק אחד, אבל החלק החסר לא באותו גודל.', 'Both are missing one piece, but the missing pieces are not the same size.'), same: L('אלה שני שמות לאותו שבר.', 'These are two names for the same fraction.') }[bug] || L('הנה שני הלוחות זה מול זה.', 'Here are the two bars side by side.'),
      bug === 'bigDen' ? L('ככל שחותכים ליותר חלקים, כל חלק קטן יותר.', 'The more pieces you cut, the smaller each one is.') : bug === 'gap' ? L('איפה שהחלק החסר קטן יותר, השבר גדול יותר.', 'Where the missing piece is smaller, the fraction is greater.') : bug === 'same' ? L('מכוסה בדיוק אותו אורך.', 'Exactly the same length is covered.') : L('קובע כמה מהשלם מכוסה, לא כמה גדולים המספרים.', 'What counts is how much of the whole is covered, not how big the numbers are.'), [[a, 'ref'], [b, 'ref2']]);
    if (t.kind === 'dcmp') return o(L('יותר ספרות זה לא תמיד יותר.', 'More digits is not always more.'), L('משלימים אפס: ' + m(t.da.toFixed(2)) + ' מול ' + m(t.db.toFixed(2)) + '. עכשיו משווים מאיות.', 'Add a zero: ' + m(t.da.toFixed(2)) + ' and ' + m(t.db.toFixed(2)) + '. Now compare hundredths.'), [[a, 'ref'], [b, 'ref2']]);
    if (t.kind === 'add') {
      var plus = t.op === '+', f = t.M > a[1] ? a : b, lost;
      if (bug === 'addBoth') return plus ? o(L('חיברתם גם את המונים וגם את המכנים.', 'You added the tops and the bottoms.'), L('יצא ' + F(v) + ', פחות מ־' + F(big) + ' לבדו! המכנה הוא גודל החלק, ולכן לא מחברים אותו.', 'You got ' + F(v) + ', less than ' + F(big) + ' alone! The denominator is the size of a piece, so it is not added.'), [you, [big, 'ref']])
        : o(L('חיסרתם גם את המונים וגם את המכנים.', 'You subtracted the tops and the bottoms.'), (X.cmp(v, a) > 0 ? L('הורדנו, ויצא יותר מ־' + F(a) + '! ', 'We took away and got more than ' + F(a) + '! ') : '') + L('המכנה הוא גודל החלק. קודם חותכים לאותו גודל.', 'The denominator is the size of a piece. First cut to the same size.'), [you, [a, 'ref']]);
      if (bug === 'noExpand') return o(L('החלפתם את המכנה, אבל המונים נשארו כמו שהיו.', 'You changed the denominator, but the numerators stayed the same.'), L(F([f[0], t.M]) + ' הוא הרבה פחות מ־' + F(f) + '. כשהחלקים קטנים יותר, צריך יותר מהם.', F([f[0], t.M]) + ' is much less than ' + F(f) + '. When the pieces are smaller, you need more of them.'), [[[f[0], t.M], 'you'], [f, 'ref']]);
      if (bug === 'oneExpand') { lost = a[0] * t.M / a[1] + (plus ? 1 : -1) * b[0] === v[0] ? b : a; return o(L('את ' + F(lost === a ? b : a) + ' החלפתם נכון. את ' + F(lost) + ' עוד לא.', 'You changed ' + F(lost === a ? b : a) + ' correctly, but not ' + F(lost) + ' yet.'), L('גם אותו צריך לחתוך לחלקים של ' + F([1, t.M]) + '.', 'It must be cut into pieces of ' + F([1, t.M]) + ' too.'), [[[lost[0], t.M], 'you'], [lost, 'ref']]); }
      if (bug === 'pickDen') return o(L('ספרתם ביחד חלקים בגודל שונה.', 'You counted pieces of different sizes together.'), L(F([1, a[1]]) + ' ו־' + F([1, b[1]]) + ' הם לא אותו חלק. קודם חותכים לאותו גודל.', F([1, a[1]]) + ' and ' + F([1, b[1]]) + ' are not the same piece. First cut to the same size.'), [[[1, a[1]], 'ref'], [[1, b[1]], 'ref2']]);
      if (plus && X.cmp(v, big) <= 0) return o(L('חיברנו, אבל התשובה לא גדלה.', 'We added, but the answer did not grow.'), L('היא צריכה להיות גדולה מ־' + F(big) + '.', 'It should be greater than ' + F(big) + '.'), [you, [big, 'ref']]);
      if (!plus && X.cmp(v, a) >= 0) return o(L('חיסרנו, אבל התשובה לא קטנה.', 'We subtracted, but the answer did not shrink.'), L('היא צריכה להיות קטנה מ־' + F(a) + '.', 'It should be less than ' + F(a) + '.'), [you, [a, 'ref']]);
      return o(L('עוד לא.', 'Not yet.'), L('חתכו את שני הלוחות לחלקים באותו גודל, ואז ספרו.', 'Cut both bars into pieces of the same size, and then count.'));
    }
    if (t.kind === 'mul') return o({ addBoth: L('חיברתם במקום לכפול.', 'You added instead of multiplying.'), cross: L('כפלתם באלכסון.', 'You multiplied across the diagonal.'), keepDen: L('כפלתם את המונים, אבל לא את המכנים.', 'You multiplied the tops but not the bottoms.'), addTop: L('כפלתם את המכנים, אבל חיברתם את המונים.', 'You multiplied the bottoms but added the tops.') }[bug] || L('עוד לא.', 'Not yet.'),
      (X.cmp(v, b) >= 0 ? L('יצא לא פחות מ־' + F(b) + ', אבל לקחנו רק חלק ממנו. ', 'You got no less than ' + F(b) + ', but we took only part of it. ') : '') + L('בריבוע: החיתוך לשורות ולעמודות קובע את המכנה, והמשבצות שנצבעו פעמיים הן המונה.', 'In the square, the rows and columns set the denominator, and the squares coloured twice are the numerator.'), [you, [b, 'ref']]);
    /* עשרוניים ואחוזים */
    var h = Math.round((t.unit ? v : v * 100) * 100) / 100, half = t.kind[0] === 'f' && (h < 50) !== (t.p < 50) && h !== 50 && t.p !== 50, bars = h >= 1 && h <= 200 ? [[[h, 100], 'you'], [a, 'ref']] : [], sh = t.unit ? m(v + '%') : m(v);
    var see = h > 100 ? L(sh + ' זה יותר משלם אחד, והשבר קטן משלם.', sh + ' is more than one whole, but the fraction is less than a whole.') : half ? L(sh + (h < 50 ? ' זה פחות מחצי, ו־' + F(a) + ' הוא יותר מחצי.' : ' זה יותר מחצי, ו־' + F(a) + ' הוא פחות מחצי.'), sh + (h < 50 ? ' is less than a half, and ' + F(a) + ' is more than a half.' : ' is more than a half, and ' + F(a) + ' is less than a half.')) : L('חולקים 100 מאיות ל־' + a[1] + ' חלקים שווים. כמה בכל חלק?', 'Share 100 hundredths into ' + a[1] + ' equal parts. How many in each?');
    if (t.kind === 'd2p') see = L(m(X.clean(t.p / 100)) + ' זה כמו ' + m((t.p / 100).toFixed(2)) + '. האחוזים הם שתי הספרות אחרי הנקודה.', m(X.clean(t.p / 100)) + ' is the same as ' + m((t.p / 100).toFixed(2)) + '. The percent is the two digits after the point.');
    if (t.kind === 'p2d') see = L(m(t.p + '%') + ' הם ' + t.p + ' מאיות. המקום הראשון אחרי הנקודה הוא עשיריות, והשני מאיות.', m(t.p + '%') + ' is ' + t.p + ' hundredths. The first place after the point is tenths, the second is hundredths.');
    return o({ glue: L('הצמדתם את המונה ואת המכנה למספר אחד.', 'You glued the top and the bottom into one number.'), onlyDen: L('לקחתם רק את המכנה.', 'You took only the denominator.'), onlyTop: L('לקחתם רק את המונה.', 'You took only the numerator.'), point: L('קו השבר הוא לא נקודה עשרונית.', 'The fraction line is not a decimal point.'), tenth: L('עשיריות ומאיות התחלפו.', 'Tenths and hundredths got mixed up.') }[bug] || L('עוד לא.', 'Not yet.'), see, bars);
  }
  G.FRTEXT = { ask: ask, hint: hint, good: good, why: why, NAMES: NAMES, F: F, en: function (x) { EN = x; } };
  if (typeof module !== 'undefined') module.exports = G.FRTEXT;
})(typeof window !== 'undefined' ? window : globalThis);
