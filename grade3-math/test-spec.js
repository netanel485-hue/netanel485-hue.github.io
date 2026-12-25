/* כיתה ג׳: מה נכנס למבחן לדוגמה, ומה מודפס בכל דף (25/12/2026). */
(function () {
  var tr = TR.tr;
  function has(he, en) { return function (q, t) { return (TR.en ? en : he).test(t); }; }
  function viz(q) { return !!q.viz || /<svg/.test(q.prompt || ''); }
  var calc = has(/^חשבו/, /^Calculate/);
  var MC = tr('הקיפו את התשובה הנכונה.', 'Circle the correct answer.'), MISS = tr('כתבו את המספר החסר.', 'Write the missing number.');
  window.SPEC3 = {
    parts: [
      { id: 'num', emoji: '🔢', name: tr('מספרים עד 10,000', 'Numbers up to 10,000'), st: ['n1', 'n2', 'n3', 'n4', 'n5'], n: 4 },
      { id: 'add', emoji: '➕', name: tr('חיבור וחיסור', 'Adding and subtracting'), st: ['a1', 'a2', 'a3', 'a4', 'a5'], n: 4 },
      { id: 'mul', emoji: '✖️', name: tr('כפל וחילוק', 'Multiplying and dividing'), st: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10'], n: 6 },
      { id: 'geo', emoji: '📐', name: tr('גאומטריה', 'Geometry'), st: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], n: 4 },
      { id: 'data', emoji: '🕒', name: tr('זמן, נתונים ובעיות', 'Time, data and word problems'), st: ['t1', 't2', 't3', 'w1'], n: 2 }
    ],
    /* rows: s station · n how many · c columns · k line / work (squared paper) / mc (choices) · h heading · ok filter */
    sheets: [
      { id: 'n1', t: tr('מספרים עד 10,000', 'Numbers up to 10,000'), rows: [
        { s: 'n1', n: 4, c: 2, k: 'line', h: tr('כמה שווה הספרה?', 'How much is the digit worth?'), ok: has(/כמה שווה הספרה/, /digit .* worth/) },
        { s: 'n1', n: 4, c: 2, k: 'line', h: tr('כתבו את המספר.', 'Write the number.'), ok: has(/^איזה מספר מתקבל/, /^Which number do we get/) },
        { s: 'n2', n: 6, c: 2, k: 'line', h: tr('כתבו את המספר שלפני או אחרי.', 'Write the number before or after.'), ok: has(/בא מיד/, /comes right/) },
        { s: 'n3', n: 6, c: 2, k: 'line', h: tr('עגלו.', 'Round.'), ok: has(/^עגלו/, /^Round/) }] },
      { id: 'n2', t: tr('סדרות, זוגי ואי־זוגי', 'Sequences, even and odd'), rows: [
        { s: 'n4', n: 6, c: 2, k: 'line', h: MISS, ok: has(/^איזה מספר חסר/, /^Which number is missing/) },
        { s: 'n5', n: 4, c: 2, k: 'line', h: tr('זוגי או אי־זוגי?', 'Even or odd?'), ok: has(/^מהו המספר/, /^What is the first/) },
        { s: 'm7', n: 4, c: 2, k: 'mc', h: MC, ok: has(/^איזה מספר/, /^Which number/) }] },
      { id: 'a1', t: tr('חיבור וחיסור במאונך', 'Adding and subtracting in columns'), rows: [
        { s: 'a2', n: 4, c: 2, k: 'work', w: 1, h: tr('חברו במאונך.', 'Add in columns.'), ok: calc },
        { s: 'a3', n: 4, c: 2, k: 'work', w: 1, h: tr('חסרו במאונך.', 'Subtract in columns.'), ok: calc }] },
      { id: 'a2', t: tr('חישוב בראש, מספר חסר ואומדן', 'Mental math, missing number and estimation'), rows: [
        { s: 'a1', n: 8, c: 2, k: 'line', h: tr('חשבו בראש.', 'Calculate in your head.'), ok: calc },
        { s: 'a4', n: 6, c: 2, k: 'line', h: MISS, ok: has(/^איזה מספר חסר/, /^Which number is missing/) },
        { s: 'a4', n: 4, c: 2, k: 'mc', h: tr('בערך כמה? הקיפו.', 'About how much? Circle.'), ok: has(/בערך/, /about/) }] },
      { id: 'a3', t: tr('סיפורי חיבור וחיסור', 'Adding and subtracting stories'), rows: [
        { s: 'a5', n: 4, c: 1, k: 'work', w: 1, h: tr('כתבו תרגיל, ואז תשובה.', 'Write an exercise, and then the answer.') }] },
      { id: 'm1', t: tr('לוח הכפל וחילוק', 'Times tables and division'), rows: [
        { s: 'm1', n: 8, c: 2, k: 'line', h: tr('כפלו.', 'Multiply.'), ok: calc },
        { s: 'm2', n: 8, c: 2, k: 'line', h: tr('חלקו.', 'Divide.'), ok: calc },
        { s: 'm2', n: 4, c: 2, k: 'line', h: MISS, ok: has(/^איזה מספר חסר/, /^Which number is missing/) },
        { s: 'm3', n: 4, c: 2, k: 'line', h: MISS, ok: has(/^איזה מספר חסר/, /^Which number is missing/) }] },
      { id: 'm2', t: tr('כפל במספרים גדולים', 'Multiplying bigger numbers'), rows: [
        { s: 'm4', n: 6, c: 2, k: 'work', w: 1, h: tr('כפלו בחלקים.', 'Multiply in parts.'), ok: calc },
        { s: 'm5', n: 8, c: 2, k: 'line', h: tr('כפלו וחלקו ב־10, 100, 1,000.', 'Multiply and divide by 10, 100, 1,000.'), ok: calc }] },
      { id: 'm3', t: tr('חילוק', 'Division'), rows: [
        { s: 'm6', n: 4, c: 2, k: 'work', w: 1, h: tr('חלקו. כתבו גם את השארית.', 'Divide. Write the remainder too.'), ok: has(/^חלקו/, /^Divide/) },
        { s: 'm8', n: 4, c: 2, k: 'work', w: 1, h: tr('חלקו בחלקים.', 'Divide in parts.'), ok: calc }] },
      { id: 'm4', t: tr('סדר פעולות וסוגריים', 'Order of operations and brackets'), rows: [
        { s: 'm9', n: 8, c: 2, k: 'work', w: 1, h: tr('חשבו לפי סדר הפעולות.', 'Calculate. Mind the order of operations.'), ok: calc }] },
      { id: 'm5', t: tr('סיפורי כפל וחילוק', 'Multiplying and dividing stories'), rows: [
        { s: 'm10', n: 4, c: 1, k: 'work', w: 1, h: tr('כתבו תרגיל, ואז תשובה.', 'Write an exercise, and then the answer.') }] },
      { id: 'g1', t: tr('זוויות ומשולשים', 'Angles and triangles'), rows: [
        { s: 'g1', n: 4, c: 2, k: 'mc', h: tr('זוויות: הקיפו את התשובה הנכונה.', 'Angles: circle the correct answer.'), ok: has(/^איזו זווית מצוירת/, /^What kind of angle/) },
        { s: 'g2', n: 4, c: 2, k: 'mc', h: tr('משולשים: הקיפו את התשובה הנכונה.', 'Triangles: circle the correct answer.'), ok: has(/לפי הזוויות|אורכי/, /by its angles|side lengths/) }] },
      { id: 'g2', t: tr('היקף ושטח', 'Perimeter and area'), rows: [
        { s: 'g3', n: 2, c: 2, k: 'work', w: 1, h: tr('היקף', 'Perimeter'), ok: viz },
        { s: 'g4', n: 2, c: 2, k: 'line', h: tr('שטח במשבצות', 'Area in squares'), ok: has(/^מה שטח הצורה/, /^What is the area of the shape/) },
        { s: 'g5', n: 2, c: 2, k: 'work', w: 1, h: tr('שטח של מלבן', 'Area of a rectangle'), ok: viz }] },
      { id: 't1', t: tr('שעון וזמן', 'Clock and time'), rows: [
        { s: 't1', n: 4, c: 2, k: 'line', h: tr('כתבו מה השעה.', 'Write the time.'), ok: viz },
        { s: 't2', n: 4, c: 2, k: 'work', w: 1, h: tr('כמה זמן עבר?', 'How much time passed?') }] },
      { id: 't2', t: tr('נתונים ובעיות בשני שלבים', 'Data and two-step problems'), rows: [
        { s: 't3', n: 2, c: 2, k: 'work', w: 1, h: tr('קראו את הנתונים וענו.', 'Read the data and answer.') },
        { s: 'w1', n: 2, c: 1, k: 'work', w: 1, h: tr('כתבו תרגיל לכל צעד, ואז תשובה.', 'Write an exercise for each step, and then the answer.') }] }
    ]
  };
})();
