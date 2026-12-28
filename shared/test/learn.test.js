/* כוכב הכיתה: כל נושא באתר מופיע פעם אחת, הקישורים קיימים, ההתקדמות נקראת נכון, והמסע מתקדם. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path');
const L = require('../learn.js'), LM = require('../learn-models.js'), PM = require('../planet-models.js'), PL = require('../planet.js'), root = path.join(__dirname, '../..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const G = [1, 2, 3, 4, 5, 6], none = L.read(() => null, 4), store = o => k => o[k] === undefined ? null : typeof o[k] === 'string' ? o[k] : JSON.stringify(o[k]);
const ids = (g, src) => L.grade(g).all.filter(t => t.src === src).flatMap(t => t.ids).sort();
test('כל תחנה, נושא ושיעור באתר מופיעים בכוכב פעם אחת', () => {
  for (const [g, f, k, n] of [[3, 'grade3-math', 's', 31], [5, 'grade5-math', 's', 27], [4, 'grade4-path', 's', 14], [6, 'grade6-path', 's', 25], [6, 'grade6-hebrew', 'hp', 15]]) {
    const src = rd(f + '/course.js'), have = [...new Set([...src.matchAll(/\b([a-z]\d+)\b/g)].map(m => m[1]))], L0 = ids(g, k); A.equal(L0.length, n, f); L0.forEach(i => A.ok(have.includes(i), f + i)); }
  for (const g of [4, 6]) { const h = rd('grade' + g + '-learning/index.html'), all = new Set([...h.matchAll(/["']?\bid["']?: ?["']((?:tor|tz|nav|mis|mish|hal|halw|tef|heb|sci|hist|eng)-[\w-]+)["']/g)].map(m => m[1])); ['hal-weekly', 'eng-grammar', 'eng-student', 'eng-wb'].forEach(x => all.delete(x)); /* מקצועות וספרים, לא נושאים */ A.deepEqual(ids(g, 'h'), [...all].sort(), 'מרכז ' + g); }
  A.deepEqual(ids(2, 'h'), [...new Set([...rd('grade2-learning/index.html').matchAll(/"id": ?"(g2\w-\w+)"/g)].map(m => m[1]))].sort(), 'מרכז 2');
  const g2 = rd('grade2-math/gen2.js') + rd('grade2-math/index.html'); ids(2, 't').forEach(i => A.ok(new RegExp(`id: ?["']${i}["']`).test(g2), i)); A.equal(ids(2, 't').length, 12);
  const g2b = [...rd('grade2-math/gen2b.js').matchAll(/\{id:"(\w+)", part/g)].map(m => m[1]).sort(); A.deepEqual(ids(2, 'tx'), g2b); A.equal(g2b.length, 8);
  const g1 = rd('grade1-learning/index.html'); ids(1, 'p').forEach(i => A.ok(g1.includes(`"${i}"`) || g1.includes(`'${i}'`), i)); A.equal(new Set(ids(1, 'p')).size, 75);
  const P = require('../../puzzles/logic.js'); G.forEach(g => A.deepEqual(ids(g, 'z'), P.TOPICS[g].map(t => t[0]).sort()));
});
test('עד 12 מקצועות, עד 9 נושאים, ולכל אחד שם בשתי שפות וקישור לתיקייה קיימת', () => G.forEach(g => { const d = L.grade(g); A.ok(d.R.length <= 12); A.equal(new Set(d.all.map(t => t.id)).size, d.all.length);
  d.R.forEach(r => { A.ok(r.t.length >= 3 && r.t.length <= 9 && r.col && LM.MARK[r.mark] && LM.INK[r.id], r.id); A.ok(!/[א-ת]/.test(r.n[1])); });
  d.all.forEach(t => { A.ok(t.n[0] && t.n[1], t.id); if (g > 1) A.ok(!/[א-ת]/.test(t.n[1]), t.id); const u = L.link(g, t, ''); A.ok(fs.existsSync(path.join(root, u.split(/[?#]/)[0], 'index.html')), u); }); }));
test('מכשיר ריק או שמירה פגומה: הכול בשלב 0 ובלי נפילה', () => { G.forEach(g => { for (const f of [() => null, () => '{', () => '[]', () => '{"st":3,"pages":[],"g":1,"active":"x"}']) { const P = L.read(f, g); A.equal(P.done, 0); Object.values(P.t).forEach(x => A.equal(x.s, 0)); A.equal(new Set(L.plan(g, P, 5)).size, 3); } }); });
test('ההתקדמות נקראת מכל מקור', () => {
  let P = L.read(store({ 'hub4ProgV1:profiles': { active: 'a' }, 'hub4ProgV1:a': { prog: { 'nav-gideon': { mastery: 8, rounds: 9 }, 'sci-body': { rounds: 1 }, 'tor-tzav': { mastery: 4 } } }, path4V1: { st: { n1: { stars: [true, true, true] }, n2: { stars: [true, false, false] }, g1: { seen: 2 } } }, engV1_g4: { u: { L4u1: { s: 3 }, L4u2: { j: 1 } } }, puzzlesV1: { g: { g4: { lost: { n: 9 } } } }, stepsLabV1: { stars: { g4: { a: 5, b: 5, c: 5, d: 5 } } } }), 4);
  A.equal(P.t['navi.nav-gideon'].s, 4); A.equal(P.t['science.sci-body'].s, 1); A.equal(P.t['torah.tor-tzav'].s, 3); A.ok(Math.abs(P.t['math.n1'].k - .667) < .01); A.equal(P.t['math.n1'].at, 'n2'); A.equal(P.t['geo.g1'].s, 1); A.ok(P.t['eng.L4u1'].k > .3); A.equal(P.t['puz.lost'].s, 4); A.equal(P.t['math.stepsLabV1'].s, 4);
  P = L.read(store({ mathKitG2V1: { correct: { tens: Array(40).fill(1), add1: [1] }, fox: { stops: { count: 3 } } } }), 2); A.equal(P.t['num.tens'].s, 4); A.equal(P.t['calc.add1'].s, 1); A.equal(P.t['num.count'].s, 2);
  P = L.read(store({ 'hub2ProgV1:profiles': { active: 'me' }, 'hub2ProgV1:me': { prog: { 'g2h-read': { mastery: 8 }, 'g2h-words': { rounds: 1 } } } }), 2); A.equal(P.t['hebrew.g2h-read'].s, 4); A.equal(P.t['hebrew.g2h-words'].s, 1); A.equal(L.link(2, L.find(2, 'num.tens')), 'grade2-math/#t=tens'); A.equal(L.link(2, L.find(2, 'hebrew.g2h-read')), 'grade2-learning/#t=g2h-read');
  P = L.read(store({ hub1ProgV1: { pages: { 'א7': { mastered: 1 }, m3: { mastered: true } } } }), 1); A.equal(P.t['calc.m3'].s, 4); A.equal(P.t['let.א7'].s, 1); A.equal(P.t['let.א7'].at, 'א1');
});
test('המסע: 3 מקצועות שונים, 5 שאלות בתחנה, ופרס בסוף. לא מתחלף באמצע', () => { G.forEach(g => {
  const P = L.read(() => null, g); let Q = L.clean(), T = L.trip(Q, g, P, '2026-12-27'); A.equal(new Set(T.stops.map(i => L.find(g, i).r)).size, 3); T.stops.forEach(i => A.ok(!L.NO[L.find(g, i).src]));
  let n = 10; for (let i = 0; i < 3; i++) { A.equal(L.answered(T, n), 0); L.start(T, n); L.start(T, n + 2); A.equal(L.answered(T, n + 4), 4); A.equal(L.advance(Q, g, T, n + 4), null); n += 5; Q = L.clean(JSON.parse(JSON.stringify(Q))); const s = T.stops.join(); T = L.trip(Q, g, P, '2026-12-28'); A.equal(T.stops.join(), s); A.deepEqual(L.advance(Q, g, T, n), { stop: i, end: i === 2 }); }
  A.equal(L.mine(Q, g).trips, 1); const U = L.trip(Q, g, P, '2026-12-28'); A.equal(U.run.i, 0); A.notEqual(U.id, T.id); }); });
test('הכול נבנה: עדיין יש מסע של חזרה', () => { const d = L.grade(3), P = L.read(() => null, 3); for (const k in P.t) P.t[k] = { k: 1, s: 4, at: '' }; A.equal(L.plan(3, P, 1).length, 3); });
test('חוגגים רק על מה שגדל מאז הפעם הקודמת', () => { const Q = L.clean(), P = L.read(store({ path3V1: { st: { n1: { stars: [true, false, false] } } } }), 3); A.deepEqual(L.grown(Q, 3, P), []); A.deepEqual(L.grown(Q, 3, P), []); P.t['num.n1'].s = 3; A.deepEqual(L.grown(Q, 3, P), [{ id: 'num.n1', from: 2, to: 3 }]); });
test('הבניינים, הסמלים והפרסים תקינים, וכל שלב מוסיף על הקודם', () => {
  const ok = (n, s) => { s.split(';').forEach(p => { const t = p.replace(/^\*/, '').split(' ').filter(x => x[0] !== '~'), l = { E: 5, M: 4, Q: 6, D: 5 }[t[0]]; A.ok(l ? t.length === l : t.length === 8 || t.length === 11, n + ': ' + p); A.ok('EM'.includes(t[0]) || PM.COL[t[1]], n + ' צבע ' + p); }); const v = PL.build(s); A.ok(v.every(Number.isFinite), n); return v.length / 42; };
  for (const k in LM.KIT) { for (let i = 0; i < 3; i++) { const s = LM.steps(k, i, 'r'); A.equal(s.length, 5); s.forEach(x => A.ok(ok(k + i, x) < 3000)); for (let j = 2; j < 5; j++) A.ok(s[j].startsWith(s[j - 1])); } ok(k, LM.gift(k)); } for (const m in LM.MARK) ok(m, LM.MARK[m]); G.forEach(g => ok(g, LM.who(L.grade(g).who)));
});
test('כל בניין עומד באזור של המקצוע שלו, ולא על בניין אחר', () => { G.forEach(g => { const d = L.grade(g), m = PL.map({ land: d.R.map(r => r.land), col: [], n: d.R.map(r => r.t.length) }); let lo = 9; const all = m.spots.flat();
  m.spots.forEach((o, r) => o.slice(1).forEach(p => A.equal(PL.region(p)[0], r))); all.forEach((p, i) => { for (let k = 0; k < i; k++) lo = Math.min(lo, PL.ang(p, all[k])); }); A.ok(lo > .15, g + ' ' + lo); A.ok(m.egg); }); PL.map(null); });
test('גשרים: ערכה אחרי כל מסע, כל גשר מחבר מקצוע אחד, ובסוף הכול מחובר', () => G.forEach(g => { const Q = L.clean(), n = L.grade(g).R.length, near = (a, b) => Math.abs(a - b); A.equal(L.kits(Q, g), 0);
  for (let i = 1; i < n; i++) { L.mine(Q, g).trips++; A.equal(L.kits(Q, g), 1); const s = L.sites(Q, g, near); A.ok(s.length === Math.min(3, n - i)); const x = s[s.length - 1]; A.ok(L.linked(Q, g)[x.from.id] && !L.linked(Q, g)[x.to.id]); L.mine(Q, g).br[x.to.id] = { f: x.from.id, k: 'hang', s: 2 }; A.equal(L.built(Q, g), i); }
  L.mine(Q, g).trips = 99; A.equal(L.kits(Q, g), 0); A.equal(L.sites(Q, g, near).length, 0); A.deepEqual(L.clean(JSON.parse(JSON.stringify(Q))).g['g' + g].br, Q.g['g' + g].br); }));
test('כיתה ב׳: נושאי ההמשך לא נכנסים למסע לפני שהבסיס הושלם', () => { const at = o => L.read(store({ mathKitG2V1: o }), 2), tx = L.grade(2).all.filter(t => t.src === 'tx').map(t => t.id);
  let P = at({ fox: { gates: { 0: 1, 1: 1, 2: 1 } } }); tx.forEach(i => A.ok(P.t[i].lock)); for (let s = 0; s < 60; s++) L.plan(2, P, s).forEach(i => A.ok(!tx.includes(i)));
  P = at({ fox: { gates: { 0: 1, 1: 1, 2: 1, 3: 1 } } }); A.ok(!P.t['mul.mul1'].lock); let hit = 0; for (let s = 0; s < 60; s++) hit += L.plan(2, P, s).some(i => tx.includes(i)); A.ok(hit); });
