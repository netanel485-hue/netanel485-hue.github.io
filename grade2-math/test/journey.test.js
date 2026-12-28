/* חוקי המסע עם השועל: פתיחת אזורים, היעד הבא, השאלות בשער, ומיזוג בין מכשירים. */
const test = require('node:test'), A = require('node:assert'), J = require('../journey.js');
const parts = [0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 3], T = parts.map((p, i) => ({ id: 't' + i, part: p })), N = 4;
const eight = [1, 2, 3, 4, 5, 6, 7, 8], S = (c, f) => ({ correct: c || {}, fox: f });
test('מתחילים בתחנה הראשונה, והאזור השני נעול', () => {
  const s = S(); A.deepEqual(J.target(s, T, N), { kind: 'stop', id: 't0', p: 0 }); A.equal(J.isOpen(s, T, 1), false);
});
test('7 תשובות לא מספיקות, 8 כן', () => {
  A.equal(J.isDone(S({ t0: eight.slice(1) }), 't0'), false); A.equal(J.target(S({ t0: eight }), T, N).id, 't1');
});
test('כל התחנות באזור הושלמו: הולכים לשער, ורק הוא פותח את הבא', () => {
  const s = S({ t0: eight, t1: eight, t2: eight }); A.deepEqual(J.target(s, T, N), { kind: 'gate', p: 0 }); A.equal(J.isOpen(s, T, 1), false);
  s.fox.gates[0] = 5; A.equal(J.target(s, T, N).id, 't3');
});
test('שער בלי לסיים תחנות מקדם לאזור הבא', () => A.equal(J.target(S({}, { gates: { 0: 5 } }), T, N).id, 't3'));
test('התקדמות ישנה באזור מתקדם לא ננעלת, ושאלה בודדת מהסיור לא פותחת', () => {
  A.equal(J.isOpen(S({ t9: eight }), T, 2), true); A.equal(J.target(S({ t9: eight }), T, N).id, 't10'); A.equal(J.isOpen(S({ t9: [1] }), T, 2), false);
});
test('ארבעה שערים: סוף המסע', () => A.equal(J.target(S({}, { gates: { 0: 1, 1: 1, 2: 1, 3: 1 } }), T, N).kind, 'end'));
test('שמירה פגומה לא מפילה', () => { for (const f of [null, 5, [], { stops: 1, gates: null }]) A.equal(J.target(S({}, f), T, N).id, 't0'); });
test('שער: 5 שאלות, כל נושא לפני שחוזרים על נושא, אחת ברמה 3', () => {
  for (const n of [1, 2, 3, 6]) for (let k = 0; k < 200; k++) {
    const ids = [...Array(n)].map((_, i) => 'x' + i), g = J.gatePlan(ids, Math.random);
    A.equal(g.length, 5); A.equal(new Set(g.map(x => x.tid)).size, Math.min(n, 5)); A.equal(g.filter(x => x.lvl === 3).length, 1);
  }
});
test('כל נקודה במפה מופיעה פעם אחת', () => { const o = J.order(T, N); A.equal(o.length, 16); A.equal(new Set(o).size, 16); });
test('נושאי ההמשך: סגורים עד השער הרביעי, ומי שסיים את המסע הישן ממשיך אליהם', () => {
  const T6 = T.concat([4, 4, 5].map((p, i) => ({ id: 'x' + i, part: p }))), g = n => ({ gates: Object.fromEntries([...Array(n)].map((_, i) => [i, 1])) });
  for (const n of [0, 1, 2, 3]) A.equal(J.isLocked(S({}, g(n)), T6, 4, 'x2'), true); A.equal(J.isLocked(S({}, g(4)), T6, 4, 'x2'), false); A.equal(J.isLocked(S(), T6, 4, 't11'), false);
  A.equal(J.target(S({}, g(4)), T6, 6).id, 'x0'); A.equal(J.order(T6, 6).indexOf('g3'), J.order(T, 4).indexOf('g3'));
});
