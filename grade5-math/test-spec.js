/* כיתה ה׳: מה נכנס למבחן לדוגמה, ומה מודפס בכל דף (25/12/2026). */
(function () {
  var tr = TR.tr;
  function has(he, en) { return function (q, t) { return (TR.en ? en : he).test(t); }; }
  var calc = has(/^חשבו/, /^Calculate/);
  window.SPEC5 = {
    parts: [
      { id: 'whole', emoji: '🧮', name: tr('מספרים שלמים', 'Whole numbers'), st: ['n1', 'n2', 'n3', 'n4', 'n5'], n: 5 },
      { id: 'frac', emoji: '🍰', name: tr('שברים', 'Fractions'), st: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'], n: 4 },
      { id: 'dec', emoji: '🔟', name: tr('עשרוניים ואחוזים', 'Decimals and percents'), st: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'], n: 4 },
      { id: 'geo', emoji: '📐', name: tr('גאומטריה', 'Geometry'), st: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], n: 4 },
      { id: 'data', emoji: '📊', name: tr('נתונים ובעיות', 'Data and word problems'), st: ['a1', 'a2', 'w1'], n: 3 }
    ],
    /* rows: s station · n how many · c columns · k line / work (squared paper) / mc (choices) · h heading · ok filter */
    sheets: [
      { id: 'n1', t: tr('סדר פעולות וכפל', 'Order of operations and multiplication'), rows: [
        { s: 'n1', n: 6, c: 2, k: 'work', w: 1, h: tr('חשבו לפי סדר הפעולות.', 'Calculate. Mind the order of operations.'), ok: calc },
        { s: 'n2', n: 4, c: 2, k: 'work', w: 3, h: tr('כפלו במאונך.', 'Multiply in columns.'), ok: calc }] },
      { id: 'n3', t: tr('חילוק ארוך', 'Long division'), rows: [
        { s: 'n3', n: 6, c: 2, k: 'work', w: 2, h: tr('חלקו. כתבו גם שארית, אם יש.', 'Divide. Write the remainder too, if there is one.'), ok: calc }] },
      { id: 'n2', t: tr('עיגול, אומדן והתחלקות', 'Rounding, estimation and divisibility'), rows: [
        { s: 'n4', n: 6, c: 2, k: 'line', h: tr('עגלו.', 'Round.'), ok: has(/^עגלו/, /^Round/) },
        { s: 'n4', n: 4, c: 2, k: 'work', w: 1, h: tr('עגלו את המספרים, וחשבו בערך.', 'Round the numbers, and estimate.'), ok: has(/בערך/, /is about/) },
        { s: 'n5', n: 6, c: 2, k: 'mc', h: tr('הקיפו את התשובה הנכונה.', 'Circle the correct answer.') }] },
      { id: 'f1', t: tr('שברים: הרחבה, צמצום והשוואה', 'Fractions: expanding, simplifying and comparing'), rows: [
        { s: 'f1', n: 4, c: 2, k: 'line', h: tr('כתבו את השבר בצורה אחרת.', 'Write the fraction in another form.'), ok: has(/^הפכו/, /^Change/) },
        { s: 'f2', n: 6, c: 2, k: 'line', h: tr('השלימו או צמצמו.', 'Complete or simplify.'), ok: has(/^(השלימו|צמצמו)/, /^(Complete|Write)/) },
        { s: 'f3', n: 6, c: 2, k: 'mc', h: tr('הקיפו את התשובה הנכונה.', 'Circle the correct answer.'), ok: has(/^איזה שבר/, /^Which fraction/) }] },
      { id: 'f2', t: tr('חיבור וחיסור שברים', 'Adding and subtracting fractions'), rows: [
        { s: 'f4', n: 4, c: 2, k: 'work', w: 1, h: tr('חברו. צמצמו אם אפשר.', 'Add. Simplify if you can.'), ok: calc },
        { s: 'f5', n: 4, c: 2, k: 'work', w: 1, h: tr('חסרו. צמצמו אם אפשר.', 'Subtract. Simplify if you can.'), ok: calc },
        { s: 'f6', n: 2, c: 2, k: 'work', w: 1, h: tr('חשבו עם מספרים מעורבים.', 'Calculate with mixed numbers.'), ok: calc }] },
      { id: 'd1', t: tr('מספרים עשרוניים ואחוזים', 'Decimals and percents'), rows: [
        { s: 'd2', n: 4, c: 2, k: 'line', h: tr('משבר למספר עשרוני.', 'From a fraction to a decimal.'), ok: has(/^כתבו/, /^Write/) },
        { s: 'd3', n: 4, c: 2, k: 'line', h: tr('עגלו.', 'Round.'), ok: has(/^עגלו/, /^Round/) },
        { s: 'd4', n: 4, c: 2, k: 'work', w: 1, h: tr('חשבו במאונך. נקודה מתחת לנקודה!', 'Calculate in columns. Point under point!'), ok: calc },
        { s: 'd5', n: 4, c: 2, k: 'line', h: tr('כפלו וחלקו ב־10, 100, 1,000.', 'Multiply and divide by 10, 100, 1,000.'), ok: calc },
        { s: 'd6', n: 4, c: 2, k: 'line', h: tr('חשבו את האחוזים.', 'Work out the percents.'), ok: has(/^כמה הם .*מתוך/, /^How much is/) }] },
      { id: 'g1', t: tr('זוויות, מרובעים וגבהים', 'Angles, quadrilaterals and heights'), rows: [
        { s: 'g1', n: 4, c: 2, k: 'mc', h: tr('זוויות: הקיפו את התשובה הנכונה.', 'Angles: circle the correct answer.'), ok: function (q) { return !!q.viz; } },
        { s: 'g2', n: 4, c: 2, k: 'mc', h: tr('מרובעים: הקיפו את התשובה הנכונה.', 'Quadrilaterals: circle the correct answer.') },
        { s: 'g3', n: 2, c: 2, k: 'mc', h: tr('גבהים: הקיפו את התשובה הנכונה.', 'Heights: circle the correct answer.'), ok: function (q) { return !!q.viz; } }] },
      { id: 'g2', t: tr('שטח והיקף', 'Area and perimeter'), rows: [
        { s: 'g4', n: 2, c: 2, k: 'work', w: 1, h: tr('שטח מקבילית', 'Area of a parallelogram'), ok: function (q) { return !!q.viz; } },
        { s: 'g5', n: 2, c: 2, k: 'work', w: 1, h: tr('שטח משולש', 'Area of a triangle'), ok: function (q) { return !!q.viz; } },
        { s: 'g6', n: 2, c: 2, k: 'work', w: 1, h: tr('צורות מורכבות', 'Composite shapes'), ok: function (q) { return !!q.viz; } }] },
      { id: 'a1', t: tr('ממוצע ונתונים', 'Average and data'), rows: [
        { s: 'a1', n: 4, c: 2, k: 'work', w: 1, h: tr('חשבו את הממוצע, או את המספר החסר.', 'Work out the average, or the missing number.') },
        { s: 'a2', n: 2, c: 2, k: 'work', w: 1, h: tr('קראו את הנתונים וענו.', 'Read the data and answer.'), ok: has(/^(?!.*בכחול).*כמה ילדים/, /^(?!.*in blue).*How many children/) }] },
      { id: 'w1', t: tr('בעיות מילוליות', 'Word problems'), rows: [
        { s: 'w1', n: 4, c: 1, k: 'work', w: 2, h: tr('כתבו תרגיל לכל צעד, ואז תשובה.', 'Write an exercise for each step, and then the answer.') }] }
    ]
  };
  /* average: only questions with a number to work out */
  SPEC5.sheets.find(function (s) { return s.id === 'a1'; }).rows[0].ok = function (q, t) { return (TR.en ? /average/i.test(t) && !/Without|is added/.test(t) : /ממוצע/.test(t) && !/בלי לחשב|מוסיפים/.test(t)); };
})();
