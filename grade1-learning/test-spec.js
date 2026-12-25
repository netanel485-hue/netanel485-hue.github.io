/* כיתה א׳: מה מודפס בכל דף, ומה בבדיקה הקצרה (25/12/2026). */
(function () {
  var tr = TR.tr, ADD = tr('חברו.', 'Add.'), SUB = tr('חסרו.', 'Subtract.'), MISS = tr('כתבו את המספר החסר.', 'Write the missing number.');
  window.SPEC1 = {
    big: true, short: true, testName: tr('מה אני יודע?', 'What do I know?'),
    parts: [
      { id: 'num', emoji: '🔢', name: tr('מספרים', 'Numbers'), st: ['c', 'nb', 'cmp'], n: 3 },
      { id: 'add', emoji: '➕', name: tr('חיבור וחיסור', 'Adding and subtracting'), st: ['a10', 's10', 'ms', 'a20'], n: 4 },
      { id: 'more', emoji: '🔷', name: tr('צורות ועשרות', 'Shapes and tens'), st: ['sh', 'tn'], n: 2 },
      { id: 'st', emoji: '📖', name: tr('סיפור', 'Story'), st: ['st'], n: 1 }
    ],
    sheets: [
      { id: 'c', t: tr('סופרים', 'Counting'), rows: [
        { s: 'c', n: 6, c: 2, k: 'line', h: tr('כמה יש? ספרו וכתבו.', 'How many? Count and write.') },
        { s: 'len', n: 2, c: 2, k: 'line', h: tr('כמה משבצות?', 'How many squares?') }] },
      { id: 'nb', t: tr('לפני, אחרי ומה חסר', 'Before, after and what is missing'), rows: [
        { s: 'nb', n: 6, c: 2, k: 'line', h: tr('לפני או אחרי?', 'Before or after?') },
        { s: 'sq', n: 6, c: 2, k: 'line', h: MISS },
        { s: 'cmp', n: 6, c: 2, k: 'mc', h: tr('סמנו את התשובה.', 'Mark the answer.') }] },
      { id: 'a10', t: tr('חיבור וחיסור עד 10', 'Adding and subtracting up to 10'), rows: [
        { s: 'a10', n: 8, c: 2, k: 'line', h: ADD }, { s: 's10', n: 8, c: 2, k: 'line', h: SUB }, { s: 'ms', n: 4, c: 2, k: 'line', h: MISS }] },
      { id: 'a20', t: tr('חיבור וחיסור עד 20', 'Adding and subtracting up to 20'), rows: [
        { s: 'a20', n: 8, c: 2, k: 'line', h: ADD }, { s: 's20', n: 8, c: 2, k: 'line', h: SUB }] },
      { id: 'tn', t: tr('עשרות עד 100', 'Tens up to 100'), rows: [
        { s: 'tn', n: 8, c: 2, k: 'line', h: tr('חשבו.', 'Calculate.') },
        { s: 'cmp', n: 6, c: 2, k: 'mc', h: tr('סמנו את התשובה.', 'Mark the answer.') }] },
      { id: 'sh', t: tr('צורות', 'Shapes'), rows: [
        { s: 'sh', n: 6, c: 2, k: 'mc', h: tr('איזו צורה? סמנו.', 'Which shape? Mark it.') }] },
      { id: 'st', t: tr('סיפורי חשבון', 'Math stories'), rows: [
        { s: 'st', n: 3, c: 1, k: 'work', w: 1, h: tr('ציירו או כתבו תרגיל.', 'Draw, or write an exercise.') }] }
    ]
  };
})();
