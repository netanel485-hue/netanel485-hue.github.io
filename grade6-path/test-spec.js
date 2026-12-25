/* כיתה ו׳: מה נכנס למבחן לדוגמה, ומה מודפס בכל דף (25/12/2026). */
(function () {
  var tr = TR.tr;
  function has(he, en) { return function (q, t) { return (TR.en ? en : he).test(t); }; }
  var calc = has(/^חשבו/, /^Calculate/);
  var MC = tr('הקיפו את התשובה הנכונה.', 'Circle the correct answer.'), STEPS = tr('כתבו תרגיל, ואז תשובה.', 'Write an exercise, and then the answer.');
  window.SPEC6 = {
    parts: [
      { id: 'frac', emoji: '🍰', name: tr('שברים', 'Fractions'), st: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11'], n: 6 },
      { id: 'dec', emoji: '🔟', name: tr('מספרים עשרוניים', 'Decimals'), st: ['d1', 'd2', 'd3', 'd4', 'd5'], n: 4 },
      { id: 'pct', emoji: '💯', name: tr('אחוזים', 'Percents'), st: ['p1', 'p2', 'p3', 'p4'], n: 4 },
      { id: 'ratio', emoji: '⚖️', name: tr('יחס, קנה מידה וממוצע', 'Ratio, scale and average'), st: ['r1', 'r2', 'r3'], n: 3 },
      { id: 'word', emoji: '📖', name: tr('בעיות מילוליות', 'Word problems'), st: ['w1', 'w2'], n: 3 }
    ],
    /* rows: s station · n how many · c columns · k line / work (squared paper) / mc (choices) · h heading · ok filter */
    sheets: [
      { id: 'f1', t: tr('שברים: הרחבה, צמצום והשוואה', 'Fractions: expanding, simplifying and comparing'), rows: [
        { s: 'f1', n: 6, c: 2, k: 'line', h: tr('השלימו או צמצמו.', 'Complete or simplify.'), ok: has(/^(השלימו|צמצמו)/, /^(Complete|Write)/) },
        { s: 'f2', n: 4, c: 2, k: 'line', h: tr('כתבו את השבר בצורה אחרת.', 'Write the fraction in another form.'), ok: has(/^הפכו/, /^Change/) },
        { s: 'f3', n: 4, c: 2, k: 'mc', h: MC, ok: has(/^איזה שבר/, /^Which fraction/) }] },
      { id: 'f2', t: tr('חיבור וחיסור שברים', 'Adding and subtracting fractions'), rows: [
        { s: 'f4', n: 4, c: 2, k: 'work', w: 1, h: tr('חברו. צמצמו אם אפשר.', 'Add. Simplify if you can.'), ok: calc },
        { s: 'f5', n: 2, c: 2, k: 'work', w: 1, h: tr('חסרו. צמצמו אם אפשר.', 'Subtract. Simplify if you can.'), ok: calc },
        { s: 'f6', n: 4, c: 2, k: 'work', w: 1, h: tr('חשבו עם מספרים מעורבים.', 'Calculate with mixed numbers.'), ok: calc }] },
      { id: 'f3', t: tr('כפל שברים', 'Multiplying fractions'), rows: [
        { s: 'f7', n: 4, c: 2, k: 'work', w: 1, h: tr('שבר כפול שלם', 'A fraction times a whole number') },
        { s: 'f8', n: 6, c: 2, k: 'work', w: 1, h: tr('שבר כפול שבר', 'A fraction times a fraction'), ok: calc }] },
      { id: 'f4', t: tr('חילוק שברים וסדר פעולות', 'Dividing fractions and order of operations'), rows: [
        { s: 'f9', n: 4, c: 2, k: 'work', w: 1, h: tr('חלקו.', 'Divide.'), ok: calc },
        { s: 'f10', n: 4, c: 2, k: 'work', w: 1, h: tr('חלקו שבר בשבר.', 'Divide a fraction by a fraction.'), ok: calc },
        { s: 'f11', n: 2, c: 2, k: 'work', w: 1, h: tr('חשבו לפי סדר הפעולות.', 'Calculate. Mind the order of operations.') }] },
      { id: 'd1', t: tr('מספרים עשרוניים: מבנה, חיבור וחיסור', 'Decimals: structure, adding and subtracting'), rows: [
        { s: 'd1', n: 6, c: 2, k: 'mc', h: MC, ok: has(/^(איזה שבר|בין המספרים)/, /^(Which fraction|Of the numbers)/) },
        { s: 'd2', n: 4, c: 2, k: 'work', w: 1, h: tr('חשבו במאונך. נקודה מתחת לנקודה!', 'Calculate in columns. Point under point!'), ok: calc }] },
      { id: 'd2', t: tr('כפל וחילוק מספרים עשרוניים', 'Multiplying and dividing decimals'), rows: [
        { s: 'd3', n: 6, c: 2, k: 'line', h: tr('כפלו וחלקו ב־10, 100, 1,000.', 'Multiply and divide by 10, 100, 1,000.'), ok: calc },
        { s: 'd4', n: 4, c: 2, k: 'work', w: 1, h: tr('כפלו.', 'Multiply.'), ok: calc },
        { s: 'd5', n: 4, c: 2, k: 'work', w: 1, h: tr('חלקו.', 'Divide.'), ok: calc }] },
      { id: 'p1', t: tr('אחוזים', 'Percents'), rows: [
        { s: 'p1', n: 8, c: 2, k: 'line', h: tr('אחוז, שבר ומספר עשרוני', 'Percent, fraction and decimal') },
        { s: 'p2', n: 4, c: 2, k: 'work', w: 1, h: tr('חשבו את האחוז.', 'Work out the percent.'), ok: has(/^כמה הם/, /^What is/) },
        { s: 'p3', n: 2, c: 2, k: 'work', w: 1, h: tr('מצאו את השלם.', 'Find the whole.'), ok: has(/מכמות מסוימת/, /of some amount/) }] },
      { id: 'p2', t: tr('הנחה, התייקרות ובעיות באחוזים', 'Discounts, price rises and percent problems'), rows: [
        { s: 'p4', n: 6, c: 2, k: 'work', w: 1, h: STEPS }] },
      { id: 'r1', t: tr('יחס וקנה מידה', 'Ratio and scale'), rows: [
        { s: 'r1', n: 4, c: 2, k: 'line', h: tr('צמצמו את היחס.', 'Simplify the ratio.'), ok: has(/^צמצמו/, /^Simplify/) },
        { s: 'r1', n: 2, c: 2, k: 'work', w: 1, h: STEPS, ok: has(/^שני מספרים/, /^Two numbers/) },
        { s: 'r2', n: 4, c: 2, k: 'work', w: 1, h: tr('קנה מידה: חשבו את המרחק.', 'Scale: work out the distance.'), ok: has(/מה המרחק האמיתי|מה אורך הקטע/, /real distance\?|How long is/i) }] },
      { id: 'r3', t: tr('ממוצע', 'Average'), rows: [
        { s: 'r3', n: 6, c: 2, k: 'work', w: 1, h: tr('חשבו את הממוצע.', 'Work out the average.') }] },
      { id: 'w1', t: tr('בעיות מילוליות: חיבור וחיסור', 'Word problems: adding and subtracting'), rows: [
        { s: 'w1', n: 4, c: 1, k: 'work', w: 1, h: STEPS }] },
      { id: 'w2', t: tr('בעיות מילוליות: כפל וחילוק', 'Word problems: multiplying and dividing'), rows: [
        { s: 'w2', n: 4, c: 1, k: 'work', w: 1, h: STEPS }] }
    ]
  };
})();
