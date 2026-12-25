const test = require('node:test'), assert = require('node:assert');
const S = require('../speak.js'), R = require('../rules.js'), { UNITS: U } = require('../content.js');

test('התאמה סלחנית: פיסוק, ספרות, מילים שנשמעות זהות וקיצורים', () => {
  for (const [want, got] of [['Two dogs.', '2 dogs'], ['two', 'to'], ['red', 'read'], ["I'm happy.", 'I am happy'], ["She can't climb the tree.", 'she cannot climb the tree'], ['dog', 'a dog']]) assert.ok(S.check(want, [got]).all, want + ' / ' + got);
});
test('מסמן אילו מילים נשמעו, ובוחר את ההצעה הקרובה ביותר', () => {
  const c = S.check('I have a red car.', ['I have car', 'I have a red cat']); assert.deepEqual(c.ok, [true, true, true, true, false]); assert.deepEqual(c.miss, ['car']); assert.ok(c.mostly); assert.ok(!c.all);
  assert.ok(!S.check('The dog can run.', ['banana']).mostly); assert.ok(!S.check('dog', []).all);
});
test('זוג דומה: מזהה שנאמרה המילה השנייה', () => { assert.ok(S.check('ship', ['sheep'], 'sheep').mixed); assert.ok(!S.check('ship', ['ship'], 'sheep').mixed); assert.ok(!S.check('ship', ['shoe'], 'sheep').mixed); });
test('עצות הגייה לפי הצליל', () => { for (const [w, s] of [['three', 'th'], ['wet', 'w'], ['vet', 'v'], ['red', 'r'], ['hat', 'h'], ['ship', 'sh'], ['sheep', 'sh'], ['tree', 'ee'], ['pin', 'i'], ['cat', 'a']]) assert.equal(S.tip(w).s, s, w); assert.equal(S.tip('who').s, 'h'); assert.equal(S.tip('dog'), null); assert.equal(S.tip('night'), null); assert.equal(S.tip('ship', 'sheep').s, 'i'); assert.equal(S.tip('bad', 'bed').s, 'a'); assert.equal(S.tip('chip', 'ship').s, 'ch'); });
test('בלי זיהוי דיבור לא מקשיבים', () => { assert.equal(S.mode(), ''); assert.equal(S.listen(() => assert.fail()), false); });
test('תרגול דיבור: בכל יחידה יש מה לומר', () => { for (const u of U) { const a = R.talk(u); assert.ok(a.length >= 3, u.id); assert.ok(a.every(q => q.kind === 'say' && q.say), u.id); } });
