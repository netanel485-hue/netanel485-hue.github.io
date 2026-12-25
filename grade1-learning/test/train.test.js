/* חוקי הרכבת: סדר הקרונות, חיה לכל שיעור, תחנות ומזכרות, ושמירה פגומה. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), R = require('../train.js');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const PAGES = JSON.parse(html.match(/^var DATA = (\{.*\});?\s*$/m)[1]).PAGES;
const P = PAGES;
const done = (...ids) => Object.fromEntries(ids.map(i => [i, { mastered: 1 }]));
test('לכל אות חיה שמתחילה בה (חוץ מ־ו)', () => {
  const letters = P.filter(p => p.kind === 'letter'); A.equal(letters.length, 22);
  for (const p of letters) { const a = R.BY_LETTER[p.letters[0]]; A.ok(a, p.id); if (p.letters[0] !== 'ו') A.equal(a[1][0], p.letters[0]); }
});
test('אין אותה חיה פעמיים', () => { const all = Object.values(R.BY_LETTER).concat(R.REST); A.equal(new Set(all.map(a => a[0])).size, all.length); A.equal(new Set(all.map(a => a[1])).size, all.length); });
test('התקדמות מלפני הרכבת: כל שיעור שהושלם כבר מחובר, לפי סדר החומר', () => {
  A.deepEqual(R.cars({ pages: { ...done(P[4].id, P[1].id), [P[2].id]: { best: 3 }, 'rev|2026-1-1': { best: 8 } } }, P).map(c => c.i), [1, 4]);
});
test('קרון חדש מתחבר תמיד בסוף', () => {
  const g = { pages: done(P[9].id, P[0].id, P[5].id), train: { at: { [P[0].id]: 200, [P[5].id]: 100 } } }; A.deepEqual(R.cars(g, P).map(c => c.i), [9, 5, 0]);
});
test('מקומות ריקים עד התחנה, ובסוף הרכבת אין', () => { A.deepEqual([0, 1, 2, 3, 74, 75].map(n => R.empty(n, 75)), [3, 2, 1, 3, 1, 0]); });
test('מזכרת: שלוש אפשרויות שונות, ורק בחירה תקינה נספרת', () => {
  for (let s = 1; s <= 25; s++) A.equal(new Set(R.choices(s)).size, 3);
  A.equal(R.gift({ train: { gifts: { 1: 2 } } }, 1), R.choices(1)[1]); for (const v of [0, 4, 'x', null]) A.equal(R.gift({ train: { gifts: { 1: v } } }, 1), null);
});
test('שמירה פגומה לא מפילה', () => { for (const t of [undefined, null, 5, [], { at: [], gifts: 3 }]) { const g = { pages: done(P[0].id), train: t }; A.equal(R.cars(g, P).length, 1); A.equal(R.gift(g, 1), null); A.deepEqual(R.state(g), { at: {}, gifts: {} }); } });
