/* הכוכב שלי: מפגשים, שמירה, דמויות, אזורים, והעולם שממנו מגיעה המדבקה הבאה. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const W = require('../world.js'), PM = require('../planet-models.js'), PL = require('../planet.js'), dir = path.join(__dirname, '..'), src = fs.readFileSync(dir + '/play.js', 'utf8');
const win = {}, doc = { currentScript: null, getElementById: () => null, readyState: 'loading', addEventListener() {}, documentElement: { lang: 'he' } };
const store = {}; vm.runInNewContext(src, { window: win, document: doc, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } }, setTimeout });
const P = win.Play._w, all = P.PAGES.flatMap(p => p.e);
test('8 עולמות, 8 מדבקות בכל אחד, בלי כפילויות', () => { A.equal(P.PAGES.length, 8); P.PAGES.forEach(p => A.equal(p.e.length, 8)); A.equal(new Set(all).size, 64); A.deepEqual([...P.PAGES.map(p => p.id)], PL.IDS); });
test('לכל מדבקה יש דמות תקינה, בגודל סביר ועל הקרקע', () => {
  A.deepEqual(Object.keys(PM.MODELS).sort(), [...all].sort());
  const check = (n, s) => { for (const part of s.split(';')) { const t = part.replace(/^\*/, '').split(' ').filter(x => x[0] !== '~'), l = { E: 5, M: 4, Q: 6, D: 5 }[t[0]];
      A.ok(l ? t.length === l : t.length === 8 || t.length === 11, n + ': ' + part); A.ok(t[0] === 'E' || t[0] === 'M' || PM.COL[t[1]], n + ' צבע: ' + part); }
    const v = PL.build(s); let lo = 9, hi = -9, wide = 0; A.ok(v.length && v.every(Number.isFinite), n); for (let i = 0; i < v.length; i += 14) { lo = Math.min(lo, v[i + 1]); hi = Math.max(hi, v[i + 1]); wide = Math.max(wide, Math.abs(v[i]), Math.abs(v[i + 2])); } return [lo, hi, wide, v.length / 42]; };
  all.forEach(e => { const [lo, hi, wide, tris] = check(e, PM.get(e)[0]); A.ok(lo > -.12 && hi > .3 && hi < 1.6 && wide < 1.05 && tris < 5000, e + ' ' + [lo, hi, wide, tris]); A.ok(['walk', 'hop', 'swim', 'drive', 'fly', 'still'].includes(PM.get(e)[1])); });
  PL.IDS.forEach(id => PM.PROP[id].forEach((s, i) => check(id + i, s))); for (let i = 0; i < 5; i++) check('egg', PM.egg(i));
});
test('כל מקום של דמות נמצא באזור שלה, ורחוק מהשאר ומהביצה', () => PL.IDS.forEach((id, r) => { for (let k = 0; k < 8; k++) { const p = PL.slot(r, k); A.equal(PL.region(p)[0], r, id + k); A.ok(PL.ang(p, PL.CEN[r]) > .25); for (let j = 0; j < k; j++) A.ok(PL.ang(p, PL.slot(r, j)) > .25, id + k + j); } }));
test('כל מפגש בנוי ממדבקות שקיימות, ואחת מהן שייכת לאזור שמציג את הרמז', () => {
  A.equal(new Set(W.MEET.map(m => m.id)).size, W.MEET.length);
  W.MEET.forEach(m => { A.ok(all.includes(m.a) && all.includes(m.b), m.id); A.ok(P.PAGES.find(p => p.id === m.w).e.includes(m.a), m.id); A.ok(m.n.length === 2 && m.h.length === 2); A.equal(W.pair(m.b, m.a), m); });
  P.PAGES.forEach(p => A.equal(W.MEET.filter(m => m.w === p.id).length, 2, p.id)); A.equal(W.pair('🦊', '🐼'), null);
});
test('לכל כלי נגינה יש קול באורך 32 צעדים', () => { A.deepEqual(Object.keys(W.SONG).sort(), [...P.PAGES[7].e].sort()); for (const e in W.SONG) A.equal(W.SONG[e].s.split(' ').length, 32, e); });
test('מקום נשמר ונקרא. ערך פגום ושמירה מהגרסה הקודמת לא מפילים', () => {
  const u = W.unpack(W.pack([.6, 0, .8])); A.ok(Math.abs(u[0] - .6) < .002 && Math.abs(u[2] - .8) < .002);
  ['', 'x', '1,2', '0,0,0', '12.3,50,1.2,1', null, undefined].forEach(v => A.equal(W.unpack(v), null));
  A.deepEqual(W.clean({ put: { animals: { '🐢': '50,50,1,0' }, planet: { '🐢': '0,1,0', '🦊': 3 } }, found: { turtle: 1, x: 0 } }), { put: { planet: { '🐢': '0,1,0' } }, found: { turtle: 1 } }); A.deepEqual(W.clean(null), { put: { planet: {} }, found: {} });
});
test('המדבקה הבאה: מהעולם שנבחר, ואם הוא מלא מזה שהכי קרוב לסיום', () => {
  const [a, b, c] = P.PAGES; A.equal(P.goalPage([], c.id).id, c.id);
  A.equal(P.goalPage([...c.e, ...b.e.slice(0, 5)], c.id).id, b.id); A.equal(P.goalPage(all, a.id), null);
});
test('הגרסה של קובצי הכוכב בתוך play.js מעודכנת', () => {
  const h = crypto.createHash('sha1'); ['planet-models.js', 'learn.js', 'learn-models.js', 'planet.js', 'bridge.js', 'cal.js', 'season.js', 'days.js', 'world.js', 'world.css'].forEach(f => h.update(fs.readFileSync(dir + '/' + f)));
  A.ok(src.includes(`WORLD_V = '${h.digest('hex').slice(0, 8)}'`), 'להריץ python3 tools/version_play.py');
});
