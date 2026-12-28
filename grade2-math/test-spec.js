/* כיתה ב׳: תחנות מתוך gen2.js, ומה מודפס בכל דף (25/12/2026). */
(function () {
  function has(re) { return function (q, t) { return re.test(t.replace(/[\u0591-\u05C7]/g, '')); }; }
  var calc = has(/^כמה זה/), MISS = 'כתבו את המספר החסר.';
  window.COURSE = { id: 'g2', title: 'מתמטיקה, כיתה ב׳', stations: GEN2.topics };
  window.SPEC2 = {
    big: true,
    parts: [
      { id: 'num', emoji: '🔟', name: 'מספרים עד 100', st: ['tens', 'compare', 'count'], n: 3 },
      { id: 'add', emoji: '➕', name: 'חיבור וחיסור', st: ['add1', 'sub1', 'add2', 'sub2', 'missing', 'tensops'], n: 4 },
      { id: 'word', emoji: '📖', name: 'בעיות מילוליות', st: ['word1', 'word2'], n: 2 },
      { id: 'smart', emoji: '🧠', name: 'אומדן וחידות', st: ['smart'], n: 1 }
    ],
    sheets: [
      { id: 'n1', t: 'עשרות ויחידות', rows: [
        { s: 'tens', n: 6, c: 2, k: 'line', h: 'כתבו את התשובה.', ok: has(/^(איזה מספר זה|במספר)/) },
        { s: 'compare', n: 6, c: 2, k: 'line', h: 'לפני, אחרי, ומי גדול יותר?', ok: has(/^(איזה מספר (גדול|קטן)|מה המספר)/) }] },
      { id: 'n2', t: 'סדרות וקפיצות', rows: [
        { s: 'count', n: 6, c: 1, k: 'line', h: MISS, ok: has(/^(איזה מספר חסר|השלימו)/) },
        { s: 'count', n: 4, c: 1, k: 'line', h: 'סופרים בקפיצות.', ok: has(/^סופרים בקפיצות/) }] },
      { id: 'a1', t: 'חיבור וחיסור בלי המרה', rows: [
        { s: 'tensops', n: 4, c: 2, k: 'line', h: 'חשבו בעשרות.', ok: calc },
        { s: 'add1', n: 4, c: 2, k: 'work', w: 1, h: 'חברו.', ok: calc },
        { s: 'sub1', n: 4, c: 2, k: 'work', w: 1, h: 'חסרו.', ok: calc }] },
      { id: 'a2', t: 'חיבור עם המרה', rows: [{ s: 'add2', n: 6, c: 2, k: 'work', w: 1, h: 'חברו.', ok: calc }] },
      { id: 'a3', t: 'חיסור עם המרה', rows: [{ s: 'sub2', n: 6, c: 2, k: 'work', w: 1, h: 'חסרו.', ok: calc }] },
      { id: 'm1', t: 'המספר החסר ואומדן', rows: [
        { s: 'missing', n: 6, c: 2, k: 'line', h: MISS },
        { s: 'smart', n: 4, c: 2, k: 'line', h: 'עגלו לעשרות.', ok: has(/^עגלו/) },
        { s: 'smart', n: 2, c: 1, k: 'line', h: 'מי אני?', ok: has(/^אני/) }] },
      { id: 'w1', t: 'בעיות בצעד אחד', rows: [{ s: 'word1', n: 4, c: 1, k: 'work', w: 1, h: 'כתבו תרגיל, ואז תשובה.' }] },
      { id: 'w2', t: 'בעיות בשני צעדים', rows: [{ s: 'word2', n: 3, c: 1, k: 'work', w: 1, h: 'כתבו תרגיל לכל צעד, ואז תשובה.' }] },
      { id: 'x1', t: 'כפל', rows: [
        { s: 'mul2', n: 8, c: 2, k: 'line', h: 'חשבו.', ok: calc },
        { s: 'mdword', n: 2, c: 1, k: 'work', w: 1, h: 'כתבו תרגיל, ואז תשובה.', ok: has(/בסך הכול|שילם|שילמה/) }] },
      { id: 'x2', t: 'חילוק', rows: [
        { s: 'div1', n: 6, c: 2, k: 'line', h: 'חשבו.', ok: calc },
        { s: 'div1', n: 3, c: 1, k: 'work', w: 1, h: 'כתבו תרגיל, ואז תשובה.', ok: has(/^(מחלקים|יש)/) }] }
    ]
  };
})();
