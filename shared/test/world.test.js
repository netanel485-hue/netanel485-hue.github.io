/* העולם שלי: מפגשים, שמירה, והעולם שממנו מגיעה המדבקה הבאה. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const W = require('../world.js'), dir = path.join(__dirname, '..'), src = fs.readFileSync(dir + '/play.js', 'utf8');
const win = {}, doc = { currentScript: null, getElementById: () => null, readyState: 'loading', addEventListener() {}, documentElement: { lang: 'he' } };
const store = {}; vm.runInNewContext(src, { window: win, document: doc, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } }, setTimeout });
const P = win.Play._w, all = P.PAGES.flatMap(p => p.e);
test('8 עולמות, 8 מדבקות בכל אחד, בלי כפילויות', () => { A.equal(P.PAGES.length, 8); P.PAGES.forEach(p => A.equal(p.e.length, 8)); A.equal(new Set(all).size, 64); });
test('כל מפגש בנוי ממדבקות שקיימות, ואחת מהן שייכת לעולם שמציג את הרמז', () => {
  A.equal(new Set(W.MEET.map(m => m.id)).size, W.MEET.length);
  W.MEET.forEach(m => { A.ok(all.includes(m.a) && all.includes(m.b), m.id); A.ok(P.PAGES.find(p => p.id === m.w).e.includes(m.a), m.id); A.ok(m.n.length === 2 && m.h.length === 2); });
  P.PAGES.forEach(p => A.equal(W.MEET.filter(m => m.w === p.id).length, 2, p.id));
});
test('מפגש קורה רק כשהמדבקות קרובות', () => {
  const at = (x, y) => ({ x, y, s: 1 });
  A.deepEqual(W.meets({ '🐢': at(50, 50), '🛹': at(60, 50) }, 340, 340).map(m => m.id), ['turtle']);
  A.equal(W.meets({ '🐢': at(20, 50), '🛹': at(80, 50) }, 340, 340).length, 0); A.equal(W.meets({ '🐢': at(20, 50) }, 340, 340).length, 0);
});
test('מדבקה חדשה לא נוחתת על אחרת, גם כשהעולם כמעט מלא', () => {
  const pos = {}; for (let i = 0; i < W.MAX; i++) { const s = W.freeSpot(pos); for (const k in pos) A.ok(Math.hypot(pos[k].x - s.x, pos[k].y - s.y) > 10); pos[i] = s; }
});
test('מקום נשמר ונקרא, וערך פגום לא מפיל', () => {
  A.deepEqual(W.unpack(W.pack({ x: 12.34, y: 50, s: 1.2, f: true })), { x: 12.3, y: 50, s: 1.2, f: true });
  ['', 'x', '1,2', null, undefined].forEach(v => A.equal(W.unpack(v), null)); A.deepEqual(W.clean({ put: { a: 5, b: { '🐢': 3 } } }), { put: { a: {}, b: { '🐢': '' } }, found: {} }); A.deepEqual(W.clean(null), { put: {}, found: {} });
});
test('המדבקה הבאה: מהעולם שנבחר, ואם הוא מלא מזה שהכי קרוב לסיום', () => {
  const [a, b, c] = P.PAGES; A.equal(P.goalPage([], c.id).id, c.id);
  A.equal(P.goalPage([...c.e, ...b.e.slice(0, 5)], c.id).id, b.id); A.equal(P.goalPage(all, a.id), null);
});
test('הגרסאות של world.js ו-world.css בתוך play.js מעודכנות', () => {
  const h = f => crypto.createHash('sha1').update(fs.readFileSync(dir + '/' + f)).digest('hex').slice(0, 8);
  A.ok(src.includes(`WORLD_V = '${h('world.js')}'`) && src.includes(`WORLD_CSS_V = '${h('world.css')}'`), 'להריץ python3 tools/version_play.py');
});
