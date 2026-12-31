/* גיבוי ושחזור, בנתוני דמה בלבד. הרצה: node --test backup/test/backup.test.js */
'use strict';
const test = require('node:test'), A = require('node:assert'), B = require('../backup.js');
class LS { constructor(o) { this.m = new Map(Object.entries(o || {})); this.max = Infinity; } get length() { return this.m.size; } key(i) { return [...this.m.keys()][i]; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { if (this.max-- <= 0) throw new Error('QuotaExceededError'); this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } all() { return Object.fromEntries([...this.m].sort()); } }
const J = JSON.stringify, R = (a, ...l) => J({ v: 1, active: a, list: l.map(([id, name]) => ({ id, name, emoji: '🦊' })) });
const hub = c => J({ prog: { sci: { mastery: 3 } }, miss: { sci: { 'שאלה "1"': { n: 2, st: 0, due: 0, ld: '' } } }, last: { subj: 'sci' }, days: { '2026-12-30': 4 }, bank: { coins: c, log: [{ d: '2026-12-30', amt: 5, why: 'א' }], reqs: [{ d: '2026-12-29', st: 'done' }] }, goal: null, wk: {} });
/* כל סוגי המפתחות שהאתר שומר, שתי משפחות של פרופילים, ותווים מיוחדים */
function demo() {
  const o = { 'hubProgV1:profiles': R('p1', ['p1', 'ילד א'], ['p2', 'ילד ב']), 'hub4ProgV1:profiles': R('q1', ['q1', 'ילד ג']), 'hubProgV1:p1': hub(300), 'hubProgV1:p2': hub(40), 'hub4ProgV1:q1': hub(7), 'hub2ProgV1:me': hub(1), 'hub3ProgV1:me': hub(2), 'hub5ProgV1:me': hub(3) };
  ['hubProgV1:p1', 'hub4ProgV1:q1'].forEach(k => { ['srs', 'seen', 'mseen', 'story', 'tnufa', 'round'].forEach(x => { o[k + ':' + x] = J({ t: { x, n: 5 } }); }); o['mathProgV1:' + k] = J({ t1: { level: 3, stars: 2 } }); });
  ['g6:p1', 'g6:p2', 'g4:q1', 'g2', 'g1'].forEach(w => { o['playV1:' + w] = J({ stars: 90, stickers: ['🚀', 'a'], hat: '🎩' }); ['worldV1', 'questV1', 'dayV1', 'albumV1', 'moadimV1', 'reading-v1'].forEach(x => { o[x + ':' + w] = J({ [x]: { n: 1 } }); }); });
  ['hub1ProgV1', 'hub1FocusV1', 'path3V1', 'path3MsV1', 'path4V1', 'path5V1', 'path6V1', 'test5V1', 'case5V1', 'city4V1', 'mivdak4V1', 'engV1_g4', 'engV1_g6', 'eb.data', 'story1V1', 'lab3dV1', 'fracLabV1', 'puzzlesV1', 'spaceLabV1', 'station6V1:p1', 'paperV1:g5', 'machineV1:g3', 'nestV1:g2', 'dvirMelachimProgV1', 'adiEngGameV1', 'reading-replies:g6:p1', 'חדש-שלא-מוכר'].forEach((k, i) => { o[k] = J({ v: 1, st: { a: { stars: [true, false], n: i } } }); });
  o['rs-key'] = '1'; o['raw'] = 'לא JSON {'; return o;
}
const PRIVATE = { 'cloud.family': 'ABCDE23456', 'cloud.loginName': 'משפחה', 'cloud.base': '{"path5V1":"x"}', 'cloud.meta': '{"path5V1":5}', 'cloud.deleted': '{}', 'cloud.lastSync': '9', 'cloud.pair': '{"tok":"T"}', 'firebase:authUser': '{"stsTokenManager":1}', 'g6lang': 'en', 'home-grade': 'g6' };
const noBook = o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('cloud.')));
const make = async o => (await B.build(new LS(o), 1767200000000)).text;

test('ייצוא ושחזור למכשיר ריק: כל נתון חוזר בדיוק כמו שהיה', async () => {
  const d = demo(), src = new LS({ ...d, ...PRIVATE }), b = await B.build(src), r = await B.check(b.text), dst = new LS();
  A.equal(r.error, undefined); A.equal(r.file.count, Object.keys(d).length); A.deepEqual(src.all(), new LS({ ...d, ...PRIVATE }).all(), 'הייצוא לא משנה את המכשיר');
  B.apply(dst, B.plan(r.file.data, dst, {})); A.deepEqual(noBook(dst.all()), new LS(d).all());
});
test('שחזור חוזר לא משנה כלום ולא יוצר כפילויות', async () => {
  const f = (await B.check(await make(demo()))).file, dst = new LS(); B.apply(dst, B.plan(f.data, dst, {})); const once = J(dst.all());
  for (const p of ['add', 'file']) { const pick = Object.fromEntries(B.groups(f.data, dst).map(g => [g.id, p])); A.deepEqual(B.plan(f.data, dst, pick), {}); B.apply(dst, B.plan(f.data, dst, pick)); } A.equal(J(dst.all()), once);
});
test('סיסמאות, קוד משפחה והתחברות לא נכנסים לקובץ', async () => {
  const t = await make({ ...demo(), ...PRIVATE, 'x-token': 'סוד1', 'note': 'קישור ABCDE23456' }); for (const s of ['ABCDE23456', 'משפחה', 'stsToken', 'סוד1', 'cloud.', 'firebase', 'g6lang']) A.equal(t.includes(s), false, s);
});
test('קובץ פגום, ערוך, זר או מגרסה חדשה נדחה', async () => {
  const t = await make(demo()), f = () => JSON.parse(t); A.equal((await B.check(t.slice(0, -40))).error, 'broken'); A.equal((await B.check('{"a":1}')).error, 'not-ours'); A.equal((await B.check(t.replace('\\"coins\\":300', '\\"coins\\":999'))).error, 'changed');
  let x = f(); delete x.data['path5V1']; A.equal((await B.check(J(x))).error, 'changed'); x = f(); x.schema = 2; A.equal((await B.check(J(x))).error, 'newer'); x = f(); x.created = '2020-01-01T00:00:00.000Z'; A.equal((await B.check(J(x))).error, 'changed');
  x = f(); delete x.data['path5V1']; x.data['cloud.family'] = 'ZZZZZ'; A.equal((await B.check(J(x))).error, 'changed'); A.equal((await B.check('\uFEFF' + t + '\n')).error, undefined);
});
test('ברירת המחדל לא דורסת, והחלפה רק לילד שנבחר', async () => {
  const f = (await B.check(await make(demo()))).file, d = demo(); d['hubProgV1:p1'] = hub(2); d['hubProgV1:p2'] = hub(55); delete d['path5V1']; let dst = new LS(d);
  const g = B.groups(f.data, dst).find(x => x.id === '6:p1'); A.deepEqual([g.now.coins, g.file.coins, g.diff], [2, 300, ['hubProgV1:p1']]); A.equal(g.name, 'כיתה ו׳ · ילד א');
  B.apply(dst, B.plan(f.data, dst, {})); A.deepEqual(noBook(dst.all()), new LS({ ...d, path5V1: f.data.path5V1 }).all());
  B.apply(dst, B.plan(f.data, dst, { '6:p1': 'file' })); A.equal(dst.getItem('hubProgV1:p1'), f.data['hubProgV1:p1']); A.equal(dst.getItem('hubProgV1:p2'), hub(55), 'הילד השני לא נגע');
});
test('מכשיר עם פרופילים אחרים: מצטרפים, השם והפעיל נשארים, והמדלגים לא נכנסים', async () => {
  const f = (await B.check(await make(demo()))).file, own = { 'hubProgV1:profiles': R('z9', ['z9', 'אחר'], ['p1', 'שם מקומי']), 'hubProgV1:z9': hub(12) }, dst = new LS(own);
  B.apply(dst, B.plan(f.data, dst, { '6:p2': 'skip' })); let l = JSON.parse(dst.getItem('hubProgV1:profiles')); A.deepEqual([l.active, l.list.map(p => p.name)], ['z9', ['אחר', 'שם מקומי']]); A.equal(dst.getItem('hubProgV1:p2'), null); A.equal(dst.getItem('hubProgV1:z9'), hub(12));
  B.apply(dst, B.plan(f.data, dst, {})); l = JSON.parse(dst.getItem('hubProgV1:profiles')); A.deepEqual(l.list.map(p => p.id), ['z9', 'p1', 'p2']);
});
test('אין מקום באמצע השחזור: המכשיר חוזר למה שהיה', async () => {
  const f = (await B.check(await make(demo()))).file, own = { 'hubProgV1:p1': hub(2), 'cloud.base': '{"a":"b"}' };
  for (const n of [0, 5, 40]) { const dst = new LS(own), w = B.plan(f.data, dst, { '6:p1': 'file' }), set = dst.setItem.bind(dst); let i = 0; dst.setItem = (k, v) => { if (i++ === n) throw new Error('QuotaExceededError'); set(k, v); }; A.throws(() => B.apply(dst, w)); A.deepEqual(dst.all(), new LS(own).all()); }
});
test('גיבוי ריק או חלקי מזוהה ולא נחשב מלא', async () => {
  const d = demo(), f = (await B.check(await make(d))).file; A.equal(B.full(f.data, new LS({ ...d, ...PRIVATE })), true); A.equal(B.full(f.data, new LS()), false);
  const more = new LS({ ...d, 'path5V1:x': '{"n":1}' }); A.equal(B.full(f.data, more), false, 'במכשיר יש יותר'); A.equal(B.groups(f.data, more).some(g => g.only.length === 1), true); A.equal(B.full(f.data, new LS({ ...d, 'hubProgV1:p1': hub(301) })), false, 'במכשיר יש חדש יותר');
  const empty = { 'hubProgV1:profiles': R('p1', ['p1', 'x']), 'hubProgV1:p1': J({ prog: {}, miss: {}, last: null, days: {}, bank: { coins: 0, log: [], reqs: [] }, goal: null, wk: { key: '2026-12-27', rounds: 0, coins: 0 } }), 'mathProgV1:hubProgV1:p1': J({ t: { level: 0, streak: 0, stars: 0 } }), 'playV1:g6:p1': J({ stars: 0, stickers: [], old: 2, mute: true }), 'lh-taphint': '1', 'rs-key': '0' };
  A.deepEqual(B.real(empty), []); A.deepEqual(B.real({ ...empty, 'path5V1': J({ v: 1, st: { a: { stars: [true, false] } } }) }), ['path5V1']);
  A.deepEqual(B.lost(new LS({ a: '1', 'cloud.base': J({ a: 'h', b: 'h', c: 'h', d: '!', 'cloud.x': 'h' }), 'cloud.deleted': J({ c: 5 }) })), ['b']);
});
