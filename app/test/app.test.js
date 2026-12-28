/* תזכורת משימת היום באפליקציה: באילו ימים ובאיזו שעה. node --test app/test/app.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert'), A = require('../app.js'), CAL = require('../../shared/cal.js');
const at = (y, m, d, h, x) => new Date(y, m - 1, d, h, x || 0), set = { on: true, h: 17, m: 30 };
test('אין תזכורת בשבת ובחג, וכל השאר מקבלים אחת', () => {
  for (let k = 0; k < 400; k += 13) { const now = new Date(2026, 8, 1 + k, 8); const L = A.plan(CAL, set, now, false), t = CAL.today(now); let work = 0; for (let i = 0; i < 30; i++) if (!CAL.rest(t + i)) work++;
    assert.equal(L.length, work); assert.equal(new Set(L.map(x => x.id)).size, L.length); for (const x of L) assert.equal(CAL.rest(CAL.today(x.at)), ''); }
});
test('בערב שבת וערב חג לפני הצהריים', () => {
  const L = A.plan(CAL, set, at(2026, 12, 28, 8), false), fri = L.find(x => x.at.getDay() === 5), mon = L[0];
  assert.deepEqual([fri.at.getHours(), fri.at.getMinutes()], [11, 0]); assert.deepEqual([mon.at.getDate(), mon.at.getHours(), mon.at.getMinutes()], [28, 17, 30]);
  assert.deepEqual([A.plan(CAL, { h: 8, m: 15 }, at(2027, 1, 1, 7), false)[0].at.getHours()], [8]);
});
test('סיימו היום או שהשעה עברה: מתחילים ממחר', () => {
  assert.equal(A.plan(CAL, set, at(2026, 12, 28, 8), true)[0].at.getDate(), 29); assert.equal(A.plan(CAL, set, at(2026, 12, 28, 18), false)[0].at.getDate(), 29);
});
test('שמירה: כבוי עד שמפעילים, ומה שלא תקין נחשב כבוי', () => {
  const LS = o => ({ length: Object.keys(o).length, key: i => Object.keys(o)[i], getItem: k => (k in o ? o[k] : null) });
  assert.equal(A.read(LS({})).on, false); assert.equal(A.read(LS({ [A.KEY]: 'x{' })).on, false); assert.deepEqual(A.read(LS({ [A.KEY]: '{"on":true,"h":7,"m":5}' })), { on: true, h: 7, m: 5 });
  assert.match(A.KEY, /^cloud\./); assert.equal(A.doneToday(LS({ 'dayV1:g4:a': '{"d":{"20815":{"t":3,"r":2}}}' }), 20815), true); assert.equal(A.doneToday(LS({ 'dayV1:g4:a': '{"d":{"20815":{"t":4}}}' }), 20815), false);
});
