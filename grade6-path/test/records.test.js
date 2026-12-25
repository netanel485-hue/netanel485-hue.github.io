/* אתגרים ושיאים של כיתה ו׳: שיאים, מדד מוכנות, הצעד הבא, ומיזוג בטוח. */
const test = require('node:test'), A = require('node:assert'), R = require('../records.js');
const parts = [{ id: 'a', st: ['a1', 'a2'], n: 3 }, { id: 'b', st: ['b1'], n: 1 }];
const full = { stars: [true, true, true], ok2: 10, seen: 10, correct: 10 }, half = { stars: [true, true, false], ok2: 10, seen: 10, correct: 5 };
test('שיא: רק תוצאה גבוהה יותר, ולכל אתגר בנפרד', () => {
  const s = R.load(null);
  A.deepEqual(R.addRun(s, 't:mix', 5, 10), { isBest: true, prev: 0 }); A.equal(R.addRun(s, 't:mix', 5, 11).isBest, false);
  A.deepEqual(R.addRun(s, 't:mix', 7, 11), { isBest: true, prev: 5 }); A.equal(s.best['s:mix'], undefined);
  A.deepEqual(R.recent(s, 't:mix', 2), [5, 7]);
});
test('אפס תשובות אינו שיא', () => A.equal(R.addRun(R.load(null), 's:a', 0, 1).isBest, false));
test('ההיסטוריה מוגבלת, והשיא נשאר', () => {
  const s = R.load(null); R.addRun(s, 't:mix', 30, 1); for (let i = 2; i < 200; i++) R.addRun(s, 't:mix', 1, i);
  A.equal(Object.keys(s.h).length, R.KEEP); A.equal(s.best['t:mix'], 30);
});
test('שמירה פגומה לא מפילה', () => { for (const x of ['{', '[]', 'null', '{"best":3,"h":{"5":null,"x":{}}}', null]) A.deepEqual(R.load(x), { v: 1, best: {}, h: {}, ready: 0 }); });
test('מדד: 0 בהתחלה, 100 כשהכול הושלם', () => {
  A.equal(R.ready({}, parts, 0), 0); A.equal(R.ready({}, parts, null), 0);
  const st = { a1: full, a2: full, b1: full }; A.equal(R.ready(st, parts, null), 100); A.equal(Math.round(R.ready(st, parts, 0)), 80); A.equal(Math.round(R.ready(st, parts, 100)), 100);
});
test('מדד: נושא גדול במבחן שווה יותר, ודיוק נספר רק אחרי 5 שאלות', () => {
  A.equal(R.ready({ b1: full }, parts, null), 25); A.equal(R.scoreOf(half), 62.5); A.equal(R.scoreOf({ stars: [], ok2: 2, seen: 2, correct: 2 }), 10);
});
test('ציון מבחן: רק מבחן מלא, הטוב מ-3 האחרונים', () => {
  A.equal(R.testScore(JSON.stringify({ hist: [{ kind: 'frac', g: 100 }, { kind: 'full', g: 60 }, { kind: 'full', g: 70 }, { kind: 'full', g: 50 }, { kind: 'full', g: 99 }] })), 70);
  A.equal(R.testScore(null), 0); A.equal(R.testScore('{'), 0);
});
test('הצעד הבא: ממשיכים, ואז הנושא החלש, ואז מבחן', () => {
  A.equal(R.nextStep({}, parts, undefined, 0).id, 'a1'); A.equal(R.nextStep({}, parts, 'b1', 0).id, 'b1'); A.equal(R.nextStep({ a1: half }, parts, 'a1', 0).id, 'b1');
  const st = { a1: full, a2: half, b1: full }; A.equal(R.nextStep(st, parts, 'a1', 0).kind, 'test'); A.equal(R.nextStep(st, parts, 'a1', 90).id, 'a2'); A.equal(R.nextStep(st, parts, 'a1', null).id, 'a2');
});
test('הרווח המובטח הוא מה שהמדד באמת עולה', () => A.equal(R.gain({}, parts, 'b1', null), 25));
test('אתגר בנושא אחד נשאר בנושא, ומעורב עובר בין כולם', () => {
  const one = R.picker([parts[0]], Math.random), mix = R.picker(parts, Math.random);
  for (let i = 0; i < 50; i++) { A.notEqual(new Set([one(), one()]).size, 1); A.equal([mix(), mix()].filter(x => x === 'b1').length, 1); }
});
test('שעון', () => { A.equal(R.clock(180000), '3:00'); A.equal(R.clock(9001), '0:10'); A.equal(R.clock(-5), '0:00'); });
