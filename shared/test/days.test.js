/* משימת היום, הרצף, הלוח העברי ואלבום הנושאים: node --test shared/test/days.test.js */
const test = require('node:test'), assert = require('node:assert'), C = require('../cal.js'), D = require('../days.js'), L = require('../learn.js');
const n = s => C.today(new Date(s + 'T12:00:00')), learn = (...days) => D.clean({ d: Object.fromEntries(days.map(s => [n(s), { t: 5, r: 0 }])) });

test('הלוח העברי זהה ללוח של המערכת, 2000–2060', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }), M = { 'Adar I': 'adar1', 'Adar II': 'adar' };
  for (let k = n('2000-01-01'); k < n('2060-01-01'); k++) { const p = {}; f.formatToParts(new Date(k * 864e5)).forEach(x => p[x.type] = x.value); const h = C.heb(k);
    if (h.d !== +p.day || h.y !== +p.year || h.m !== (M[p.month] || p.month.toLowerCase()) || C.day(h.y, h.m, h.d) !== k) assert.fail(k + ' ' + JSON.stringify([p, h])); }
});
test('ימי הפסקה', () => {
  assert.equal(C.rest(n('2027-01-02')), 'shabbat'); assert.equal(C.rest(n('2027-01-01')), '');
  for (const s of ['2026-09-13', '2026-09-21', '2027-04-22', '2027-04-28', '2027-06-11']) assert.equal(C.rest(n(s)), 'yomtov', s);   // ראש השנה ב׳, יום כיפור, פסח, שביעי של פסח, שבועות
  assert.equal(C.rest(n('2027-04-25')), '');   // חול המועד
});
test('שבת וחג לא שוברים רצף, ויום חול חסר כן', () => {
  assert.equal(D.streak(learn('2026-12-31', '2027-01-01', '2027-01-03'), n('2027-01-03')), 3);
  assert.equal(D.streak(learn('2026-12-31', '2027-01-01'), n('2027-01-02')), 2);   // שבת עצמה
  assert.equal(D.streak(learn('2026-12-31', '2027-01-01'), n('2027-01-03')), 2);   // היום עוד לא נגמר
  assert.equal(D.streak(learn('2026-12-31', '2027-01-01'), n('2027-01-04')), 0);
  assert.equal(D.streak(learn('2026-09-10', '2026-09-11', '2026-09-14'), n('2026-09-14')), 3);   // ראש השנה בשבת ובראשון
});
test('יום למידה = 5 תשובות, ומשימת היום כוללת את החזרה', () => {
  const t = n('2026-12-28'), d = D.clean(); for (let i = 0; i < 4; i++) D.count(d, t, false); assert.equal(D.streak(d, t), 0);
  D.count(d, t, true); assert.equal(D.streak(d, t), 1); assert.deepEqual([D.task(d, t, 0).q, D.task(d, t, 0).review, D.task(d, t, 0).done], [4, 'ok', false]);
  D.count(d, t, false); assert.equal(D.task(d, t, 3).done, false); assert.equal(D.task(d, t, 0).done, true);
});
test('שבוע מלא: 5 מתוך 6, ובשבוע של חג כל ימי החול', () => {
  assert.equal(D.full(learn('2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'), n('2026-12-31')), false);
  assert.equal(D.full(learn('2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2027-01-01'), n('2027-01-01')), true);
  assert.equal(D.full(learn('2027-04-18', '2027-04-19', '2027-04-20', '2027-04-21', '2027-04-23'), n('2027-04-23')), true);
});
test('ימים ישנים נכנסים לרצף פעם אחת, והיום לא', () => {
  const t = n('2026-12-28'), d = D.clean(); assert.ok(D.seed(d, [{ '2026-12-27': 2, '2026-12-28': 1 }, { '2026-12-25': 1 }, { '2026-12-24': { n: 9 } }, null], t));
  assert.equal(D.streak(d, t), 3); assert.equal(D.did(d, t), false); assert.equal(D.seed(d, [{ '2026-12-23': 1 }], t), false);
});
test('לכל נושא מדבקה, ואין שתיים זהות באותו מקצוע', () => {
  for (let g = 1; g <= 6; g++) { const d = L.grade(g); assert.deepEqual(Object.keys(D.ART[g]).sort(), d.R.map(r => r.id).sort());
    for (const R of d.R) { const a = D.art(g, R); assert.equal(a.length, R.t.length, g + ' ' + R.id); assert.equal(new Set(a).size, a.length, g + ' ' + R.id); } }
});
test('מדבקה ניתנת פעם אחת, נשארת גם אם הנושא ירד, ובפעם הראשונה בלי חגיגה', () => {
  const d = L.grade(3), t = n('2026-12-28'), P = { t: {} }, A = D.album(), E = D.clean(), R = d.R[0]; d.all.forEach(x => P.t[x.id] = { s: 0 });
  P.t[R.t[0].id].s = 4; assert.equal(D.award(A, d, P, E, t).list.length, 0); assert.equal(D.sum(A, d).n, 1);
  P.t[R.t[1].id].s = 4; assert.deepEqual(D.award(A, d, P, E, t).list.map(x => x.k + x.id), ['t' + R.t[1].id]); assert.equal(D.award(A, d, P, E, t).any, false);
  P.t[R.t[0].id].s = 1; R.t.slice(2).forEach(x => P.t[x.id].s = 4); const L2 = D.award(A, d, P, E, t).list; assert.equal(L2.at(-1).k, 's'); assert.equal(D.sum(A, d).n, R.t.length);
  const w = learn('2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'); assert.deepEqual(D.award(A, d, P, w, n('2026-12-31')).list.map(x => x.k), ['w']); assert.equal(D.award(A, d, P, w, n('2027-01-05')).list.length, 0);
});
