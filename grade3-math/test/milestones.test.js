/* חוקי אבני הדרך: חלוקה לפרקים, מתי מובילים לאבן, סדר השאלות, ומה עובר למסלול הראשי. */
const test = require('node:test'), A = require('node:assert'), M = require('../milestones.js'), P = require('../../shared/path.js');
const ST = [['a', 1], ['b'], ['c'], ['d', 1], ['e']].map(([id, c]) => ({ id, chap: c ? 'פרק ' + id : undefined })), C = M.chapters(ST);
const S = (ids, last) => ({ st: Object.fromEntries(ids.map(i => [i, { stars: [true, true, false] }])), last, review: [], days: {} });
const Q = o => ({ st: Object.fromEntries(Object.entries(o || {}).map(([k, v]) => ['ms' + k, { seen: 6, stars: [false, false, v] }])), review: [], days: {} });
test('כל התחנות מחולקות לפרקים', () => A.deepEqual(C.map(c => c.ids), [['a', 'b', 'c'], ['d', 'e']]));
test('מובילים לאבן רק כשכל הפרק שבו נמצאים הושלם', () => {
  A.equal(M.nextStone(S(['a', 'b'], 'b'), Q(), C), -1); A.equal(M.nextStone(S(['a', 'b', 'c'], 'c'), Q(), C), 0);
  A.equal(M.nextStone(S(['a', 'b', 'c'], 'd'), Q(), C), -1); A.equal(M.nextStone(S([]), Q(), C), -1);
});
test('מי שניסה ולא עבר ממשיך הלאה, ובסוף המסלול חוזרים לאבנים שנשארו', () => {
  A.equal(M.nextStone(S(['a', 'b', 'c'], 'c'), Q({ 0: false }), C), -1);
  A.equal(M.nextStone(S(['a', 'b', 'c', 'd', 'e'], 'e'), Q({ 0: false, 1: true }), C), 0);
  A.equal(M.nextStone(S(['a', 'b', 'c', 'd', 'e'], 'e'), Q({ 0: true, 1: true }), C), -1);
});
test('6 שאלות, כל תחנה לפני שחוזרים על תחנה, אחת ברמה 3', () => {
  for (const n of [2, 3, 5, 6, 10]) for (let k = 0; k < 200; k++) {
    const p = M.plan([...Array(n)].map((_, i) => 'x' + i), Math.random);
    A.equal(p.length, 6); A.equal(new Set(p.map(x => x.id)).size, Math.min(n, 6)); A.equal(p.filter(x => x.L === 3).length, 1);
  }
});
test('טעות עוברת לחזרה של התחנה הנכונה פעם אחת, והתשובות נספרות פעם אחת', () => {
  const main = S([]); main.days.d = { n: 4, ok: 3 };
  const old = { id: 'r1', q: { ms: 'a' } }, b = { review: [old], days: { d: { n: 6, ok: 6 } } };
  const a = { review: [old, { id: 'r2', sid: 'ms0', due: '2026-12-26', q: { ms: 'b' } }], days: { d: { n: 12, ok: 11 } } };
  A.deepEqual(M.carry(main, b, a, P._t.pushReview), ['b']);
  A.equal(main.review.length, 1); A.equal(main.review[0].sid, 'b'); A.deepEqual(main.days.d, { n: 10, ok: 8 });
});
