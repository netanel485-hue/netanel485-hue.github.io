/* לכל ילד אלבום משלו: מי משחק, חלוקת האלבום הישן, ובלי מעבר בין כיתות. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../play.js'), 'utf8'), J = JSON.stringify;
function open(store, url, guest) {   /* פותחים דף: אותו מכשיר, אותו אחסון */
  const [p, q] = url.split('?'), win = { location: { pathname: '/' + p, search: q ? '?' + q : '' } };
  const ls = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } };
  vm.runInNewContext(src, { window: win, location: win.location, localStorage: ls, sessionStorage: { getItem: k => k === guest ? '1' : null }, setTimeout() {},
    document: { currentScript: null, getElementById: () => null, readyState: 'loading', addEventListener() {}, documentElement: { lang: 'he' } } });
  return win.Play;
}
const reg = (active, ...ids) => J({ v: 1, active, list: ids.map(id => ({ id, name: id })) }), st = P => P._t.state(), d = '2026-12-26';
const emo = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐢', '🦉', '🍕', '🍉'];
const family = () => ({ playV1: J({ stars: 1000, stickers: emo, goal: 'sea', mission: 3, hat: '👑' }), worldV1: '{"found":{"owl":1}}', 'hub4ProgV1:profiles': reg('a', 'a'), 'hubProgV1:profiles': reg('b', 'b'),
  'hub4ProgV1:a': J({ days: { [d]: 10 } }), 'hubProgV1:b': J({ days: { '2026-11-20': 500, [d]: 2 } }), path4V1: J({ days: { [d]: { n: 64, ok: 60 } } }) });
test('ילד בכיתה ד׳ מרוויח, וילד בכיתה ו׳ לא מקבל', () => {
  const s = { 'hub4ProgV1:profiles': reg('a', 'a'), 'hubProgV1:profiles': reg('b', 'b') };
  for (let i = 0; i < 4; i++) open(s, 'grade4-learning/').answer(true, true);
  A.equal(st(open(s, 'grade6-learning/')).stars, 0); A.equal(st(open(s, 'grade6-path/')).stars, 0); A.ok(st(open(s, 'grade4-path/')).stars >= 12);
});
test('הכיתה והפרופיל בכל סוגי הדפים', () => {
  const s = { 'hub4ProgV1:profiles': reg('x', 'a', 'x'), 'home-grade': 'g5' }, w = (u, g) => open(s, u, g)._w.who;
  A.equal(w('grade4-path/'), 'g4:x'); A.equal(w('grade4-mivdak/'), 'g4:x'); A.equal(w('english/?g=4'), 'g4:x'); A.equal(w('reading/?g=6'), 'g6'); A.equal(w('reading/'), 'g5');
  A.equal(w('grade3-math/test/'), 'g3'); A.equal(w('math-test-prep/'), 'g6'); A.equal(w('adi-english-game/'), 'g1'); A.equal(w('english-boost/'), 'boost'); A.equal(w('grade4-learning/', 'hub4ProgV1:guest'), 'guest');
});
test('האלבום הישן: מי שתרגל הכי הרבה מקבל הכול, השני רק את חלקו, והישן לא נמחק', () => {
  for (const order of [['4', '6'], ['6', '4']]) { const s = family(), old = s.playV1; order.forEach(g => open(s, 'grade' + g + '-learning/'));
    const a = JSON.parse(s['playV1:g4:a']), b = JSON.parse(s['playV1:g6:b']);
    A.equal(a.stars, 1000); A.equal(a.stickers.length, 10); A.equal(a.old, 2); A.equal(a.goal, 'sea'); A.equal(a.mission, 3);
    A.equal(b.stars, 100); A.equal(b.stickers.length, 1); A.equal(b.old, 1); A.equal(b.hat, ''); A.equal(s.playV1, old);
    A.equal(st(open(s, 'grade4-learning/')).stars, 1000, 'פעם אחת בלבד'); A.equal(st(open(s, 'grade3-math/')).stars, 0); }
});
test('ילד אחד בלבד: הכול נשאר שלו, גם בלי נתוני תרגול', () => { const s = { playV1: J({ stars: 50, stickers: ['🦊'] }) }; A.equal(st(open(s, 'grade5-math/')).stars, 50); A.equal(st(open(s, 'grade2-math/')).stars, 0); });
test('האלבום הישן מגיע מהענן אחרי שכבר שיחקו: מתווסף ולא נעלם', () => { const s = {}; open(s, 'grade3-math/').answer(true, true); s.playV1 = J({ stars: 40, stickers: ['🐼'] }); s.path3V1 = J({ days: { [d]: { n: 9 } } });
  A.equal(st(open(s, 'grade3-math/')).stars, 43); A.equal(st(open(s, 'grade3-math/')).stars, 43); });
test('שיחקו לפני שיצרו פרופיל: עובר לפרופיל הראשון, ולא לשני', () => { const s = {}; open(s, 'grade4-path/').answer(true, true); s['hub4ProgV1:profiles'] = reg('a', 'a'); A.equal(st(open(s, 'grade4-path/')).stars, 3);
  s['hub4ProgV1:profiles'] = reg('b', 'a', 'b'); A.equal(st(open(s, 'grade4-path/')).stars, 0); });
test('אורח לא יורש ולא שומר', () => { const s = family(), k = Object.keys(s).length, P = open(s, 'grade4-learning/', 'hub4ProgV1:guest'); P.answer(true, true); A.equal(st(P).stars, 3); A.equal(Object.keys(s).length, k); });
