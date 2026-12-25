/* בדיקות לאנגלית: תוכן תקין, שאלות עם תשובה אחת, חזרות, מעבר יחידה, קפיצת רמה ובדיקת רמה. */
const test = require('node:test'), assert = require('node:assert');
const { UNITS: U } = require('../content.js'), R = require('../rules.js');
const HE = /[\u0590-\u05FF]/;

test('מבנה: 7 רמות, 6 יחידות בכל אחת, וכל חלק מלא', () => {
  assert.equal(U.length, 42);
  U.forEach(u => {
    const n = u.id;
    assert.ok(u.w.length >= 8, n);
    u.w.forEach(w => { assert.ok(/^[a-z ]+$/.test(w.en), n + ' ' + w.en); assert.ok(HE.test(w.he), n + w.en); if (u.L <= 3) assert.ok(w.e, n + w.en); });
    for (const k of ['en', 'he']) assert.equal(new Set(u.w.map(w => w[k])).size, u.w.length, n + ' ' + k);
    const e = u.w.map(w => w.e).filter(Boolean); assert.equal(new Set(e).size, e.length, n + ' ציור כפול');
    if (u.L <= 2) { assert.equal(u.h.length, 5); u.h.forEach(x => { const p = x.split('|'); assert.equal(p.length, 5, x); assert.equal(new Set(p.slice(2)).size, 3, x); }); }
    if (u.L === 2) u.p.forEach(x => assert.equal(x.split('|').length, 4, x));
    if (u.L === 3) { assert.ok(u.m.length >= 2 && u.s.length >= 3); u.m.forEach(x => assert.match(x, /^[a-z]+ [^|]+\|[a-z]+ [^|]+$/)); }
    if (u.L >= 3) u.s.forEach(x => { const p = x.split('|'); assert.match(p[0], /^[A-Z].*[.?]$/, x); assert.ok(HE.test(p[1])); });
    if (u.L >= 4) {
      assert.equal(u.x.length, 3, n); assert.equal(u.g.length, 6, n); assert.equal(u.d.length, 3, n); assert.equal(u.r.q.length, 3, n); assert.ok(u.s.length >= 4);
      u.g.forEach(x => { const p = x.split('|'); assert.equal(p.length, 4, x); assert.equal(p[0].split('___').length, 2, x); const o = [p[1], ...p[2].split(',')]; assert.equal(o.length, 3, x); assert.equal(new Set(o).size, 3, x); assert.ok(HE.test(p[3]), x); });
      u.d.forEach(x => { const p = x.split('|'); assert.equal(p.length, 6, x); assert.equal(new Set([p[2], p[4], p[5]]).size, 3, x); assert.ok(HE.test(p[1]) && HE.test(p[3]), x); [p[0], p[2], p[4], p[5]].forEach(y => assert.ok(!HE.test(y), y)); });
      u.r.q.forEach(x => { const p = x.split('|'); assert.equal(p.length, 4, x); assert.equal(new Set(p).size, 4, x); });
    }
  });
});

function okQ(q, tag) {
  assert.ok(q && q.kind, tag);
  if (q.kind === 'choice') { assert.ok(q.opts.length >= 2, tag + JSON.stringify(q)); assert.equal(new Set(q.opts).size, q.opts.length, tag + JSON.stringify(q.opts)); assert.ok(q.a >= 0 && q.a < q.opts.length, tag); q.opts.forEach(o => assert.ok(o, tag)); }
  if (q.kind === 'tiles') assert.ok(q.ans.length > 1 && q.ans.every(Boolean), tag);
}
test('כל סבב בכל יחידה, שלב וגיל: תשובה אחת, בלי אפשרויות כפולות', () => {
  const s = R.fresh(1);
  for (let k = 0; k < 25; k++) U.forEach(u => ['a', 'b', 'c'].forEach(b => {
    for (let st = 0; st < 3; st++) { R.unitOf(s, u).s = st; u.w.forEach(w => { s.w[w.en] = { b: k % 6, d: 0, n: 1, x: 0 }; }); R.session(s, u, b, 100).forEach(q => okQ(q, u.id + st)); }
    R.probe(u, 8, b).forEach(q => okQ(q, u.id));
  }));
  for (let L = 1; L <= 7; L++) { const p = R.levelProbe(L, 10, 'b'); assert.equal(p.length, 10); p.forEach(q => okQ(q, 'L' + L)); }
  R.review(s, 100, 'b').forEach(q => okQ(q, 'review'));
});
test('ברמות 1 ו־2 לא צריך לדעת לקרוא באנגלית', () => {
  U.filter(u => u.L <= 2).forEach(u => { for (let b = 0; b < 6; b++) for (let i = 0; i < 30; i++) assert.ok(['pic', 'he', 'voice'].includes(R.wordQ(u.w[i % u.w.length], u, b, 'a').optKind)); });
});
test('חזרות: נכון מרחיק, טעות מקרבת, ואי אפשר לטפס הכול ביום אחד', () => {
  const s = R.fresh(1); for (let i = 0; i < 9; i++) R.answerWord(s, 'dog', true, 10);
  assert.equal(s.w.dog.b, 2); assert.equal(s.w.dog.d, 13); assert.deepEqual(R.due(s, 12), []); assert.deepEqual(R.due(s, 13), ['dog']);
  R.answerWord(s, 'dog', true, 13); assert.equal(s.w.dog.d, 20); R.answerWord(s, 'dog', false, 14); assert.equal(s.w.dog.b, 1); assert.deepEqual(R.due(s, 14), ['dog']);
});
test('יחידה: שלושה שלבים, והשלישי דורש 75%', () => {
  const s = R.fresh(4); assert.equal(U[R.current(s)].id, 'L4u1'); const u = U[18];
  R.finish(s, 'step', u, 5, 10, 1); R.finish(s, 'step', u, 8, 10, 1); assert.equal(R.unitOf(s, u).s, 2);
  assert.equal(R.finish(s, 'step', u, 7, 10, 1).done, false); assert.equal(R.current(s), 18);
  assert.equal(R.finish(s, 'step', u, 8, 10, 1).done, true); assert.equal(U[R.current(s)].id, 'L4u2');
});
test('קידום: שני סבבים חזקים מציעים קפיצה, ומבחן מוצלח מעביר רמה גם מעבר לכיתה', () => {
  const s = R.fresh(2); assert.equal(R.finish(s, 'step', U[6], 9, 10, 1).offer, false); assert.equal(R.finish(s, 'step', U[6], 10, 10, 1).offer, true);
  assert.equal(R.jump(s, 3, 7, 10), false); assert.equal(R.levelNow(s), 2); assert.equal(R.jump(s, 3, 8, 10), true); assert.equal(R.levelNow(s), 3);
  const six = R.fresh(6); assert.ok(R.jump(six, 7, 10, 10)); assert.equal(R.levelNow(six), 7);
});
test('קושי: שני סבבים חלשים מציעים חיזוק', () => { const s = R.fresh(3); R.finish(s, 'step', U[12], 3, 10, 1); assert.equal(R.finish(s, 'step', U[12], 4, 10, 1).help, true); });
test('בדיקת רמה: עולה, יורדת ונעצרת', () => {
  assert.deepEqual(R.placeNext(4, 3, 0), { level: 5, dir: 1 }); assert.deepEqual(R.placeNext(4, 1, 0), { level: 3, dir: -1 });
  assert.equal(R.placeNext(5, 1, 1).stop, 4); assert.equal(R.placeNext(3, 3, -1).stop, 3); assert.equal(R.placeNext(4, 2, 0).stop, 4); assert.equal(R.placeNext(7, 3, 1).stop, 7); assert.equal(R.placeNext(1, 0, -1).stop, 1);
  const s = R.fresh(4); R.setStart(s, 6); assert.equal(R.levelNow(s), 6); R.setStart(s, 2); assert.equal(R.levelNow(s), 2);
});
test('שמירה פגומה לא מפילה, ומילים שלא קיימות נזרקות', () => {
  for (const x of [null, '', '[]', '{"w":5,"u":[1]}', 'x{']) assert.equal(R.load(x).v, 1);
  assert.deepEqual(R.load('{"w":{"zzz":{"b":3},"dog":{"b":99}}}').w, { dog: { b: 5, d: 0, n: 0, x: 0 } });
});
