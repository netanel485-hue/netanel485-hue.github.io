/* תיקי החקירה: כל תיק נפתר בדיוק לאחד, כל רמז מוציא מישהו, והחוקים של פתיחה ושמירה. */
const test = require('node:test'), A = require('node:assert'), M = require('../mysteries.js');
const IDS = ['n1','n2','n3','n4','n5','f1','f2','f3','f4','f5','f6','d1','d2','d3','d4','d5','d6','g1','g2','g3','g4','g5','g6','a1','a2','w1','z1'];
test('כל תחנה במסלול נותנת רמז אחד בדיוק', () => {
  A.deepEqual(M.CASES.flatMap(c => c.st), IDS);
  for (const c of M.CASES) A.deepEqual(c.clues.map(x => x.sid).sort(), [...c.st].sort(), c.id);
});
for (const c of M.CASES) test('תיק ' + c.id + ': כל רמז מוציא מישהו, ונשאר אחד', () => {
  let alive = c.who.map((_, i) => i); A.equal(alive.length, 8);
  c.clues.forEach((q, k) => {
    if (q.find) { A.equal(k, c.clues.length - 1); A.equal(new Set(q.opts).size, 4); return; }
    const o = M.outs(c, alive, k); A.ok(o.length > 0, q.sid); alive = alive.filter(i => !o.includes(i)); A.ok(alive.length > 0, q.sid);
  });
  A.deepEqual(alive, [7]);   /* האשם אחרון ברשימה, והמסך מערבב */
  A.equal(c.who.filter(w => c.clues.every(q => q.find || q.ok(w.v))).length, 1);
  c.who.forEach(w => { A.equal(w.v.length, c.facts.length); w.v.forEach((v, j) => A.ok(!/undefined|NaN/.test(c.facts[j].show(v)))); });
});
test('זוויות הדגלים מסתכמות ל־180', () => M.CASES[3].who.forEach(w => A.equal(w.v[0].reduce((a, b) => a + b), 180, w.n)));
test('כל המספרים בהסברים נכונים', () => {   /* כל שוויון שכתוב ברמזים ובהסברים מחושב */
  const num = s => { s = s.replace(/,(?=\d{3})/g, '').replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); return Function('return ' + s)(); };
  let n = 0;
  for (const c of M.CASES) for (const q of c.clues) for (const m of (q.why + ' | ' + q.hint).replace(/(\d),(?=\d{3})/g, '$1').matchAll(/\d[\d +−×÷\/.]*(= *\d[\d +−×÷\/.]*)+/g)) {
    const v = m[0].replace(/\. .*$/, '').replace(/[. ]+$/, '').split('=').map(num); n++; v.forEach(x => A.ok(Math.abs(x - v[0]) < 1e-9, m[0]));
  }
  A.ok(n >= 14, String(n));
});
test('פענוח נפתח רק כשכל הרמזים נמצאו, גם מהתקדמות ישנה', () => {
  const c = M.CASES[0], st = {}; A.equal(M.left({ st }, c), 5); A.equal(M.left(null, c), 5);
  c.st.forEach(id => st[id] = { stars: [true, true, false] }); st.n5 = { stars: [true, false, false] }; A.equal(M.left({ st }, c), 1);
  st.n5 = { stars: [true, true, true] }; A.equal(M.left({ st }, c), 0);
});
test('שמירה פגומה לא מפילה', () => { for (const r of [null, '', '5', '[]', '{"solved":[1]}', '{"solved":{"x":1}}']) A.deepEqual(M.load(r).solved, {}); A.deepEqual(M.load('{"solved":{"geo":9}}').solved, { geo: 9 }); });
