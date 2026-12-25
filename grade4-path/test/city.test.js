/* חוקי העיר: לכל משימה יש פתרון, מספר התושבים נשאר עד מיליון, ושמירה פגומה לא מפילה. */
const test = require('node:test'), A = require('node:assert'), J = require('../city.js');
const words = n => 'w' + n, plain = h => h.replace(/<[^>]*>/g, '');
const all = (id, f) => { for (let i = 0; i < 500; i++) f(J.make(id, Math.random, words)); };
const fits = t => { const o = []; for (let w = 1; w <= J.GW; w++) for (let h = 1; h <= J.GH; h++) if (!t.judge(w, h)) o.push([w, h]); return o; };
const nums = t => (plain(t.text).match(/[\d,]*\d/g) || []).map(x => +x.replace(/,/g, ''));
test('כל שכונה: מספר שלם בין 10,000 ל־200,000, וכל השכונות יחד מתחת למיליון', () => {
  let max = 0; for (const id of J.NUM) { let m = 0; all(id, t => { A.ok(Number.isInteger(t.target) && t.target >= 10000 && t.target < 200000, id + t.target); m = Math.max(m, t.target); A.equal(J.digits(t.target).reduce((s, d, i) => s + d * 10 ** i, 0), t.target); }); max += m; }
  A.ok(max < 1e6);
});
test('התשובה מתאימה לשאלה, בחישוב נפרד', () => {
  all('n1', t => A.ok(t.text.includes('w' + t.target)));
  all('n3', t => A.equal(plain(t.text).match(/[\d,]+(?: \+ [\d,]+)+/)[0].split(' + ').reduce((s, x) => s + +x.replace(/,/g, ''), 0), t.target));
  const place = { 'יחידות': 1, 'עשרות': 10, 'מאות': 100, 'אלפים': 1000, 'עשרות אלפים': 10000 };
  all('n2', t => A.equal([...plain(t.text).matchAll(/(\d) (עשרות אלפים|אלפים|מאות|עשרות|יחידות)/g)].reduce((s, m) => s + m[1] * place[m[2]], 0), t.target));
  all('n4', t => { const d = plain(t.text).match(/\d( , \d){4}/)[0].split(' , '), perms = a => a.length ? a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => x + p)) : [''];
    const v = perms(d).filter(x => x[0] !== '0').map(Number); A.equal(t.target, /הגדול/.test(t.text) ? Math.max(...v) : Math.min(...v)); });
  all('n5', t => { const a = nums(t)[0]; A.equal(t.target % 1000, 0); A.ok(Math.abs(a - t.target) < 500); });
  all('n6', t => { const a = nums(t); A.equal(a[0] + a[1], t.target); });
  all('n7', t => { const a = nums(t); A.equal(a[0] * a[1], t.target); });
  all('w1', t => { const a = nums(t); A.equal(a[0] + a[0] - a[1], t.target); });
});
test('כל מגרש: הפתרון שלנו עובר, ומלבן ההתחלה 2×1 לא', () => {
  for (const id of J.PLOT) all(id, t => { A.equal(t.judge(...t.sol), '', id); A.ok(t.judge(2, 1), id); A.ok(t.sol[0] <= J.GW && t.sol[1] <= J.GH); });
});
test('כל מלבן שמתקבל באמת עומד בתנאי', () => {
  all('g1', t => { const p = nums(t)[0]; fits(t).forEach(([w, h]) => A.equal(2 * w + 2 * h, p)); });
  all('g2', t => { const [a, p] = nums(t); fits(t).forEach(([w, h]) => { A.equal(w * h, a); A.equal(2 * w + 2 * h, p); }); });
  all('g3', t => { const a = nums(t)[0]; fits(t).forEach(([w, h]) => A.equal(w * h, a)); });
  all('g4', t => { const a = nums(t)[0]; fits(t).forEach(([w, h]) => A.ok(w * h - 6 === a && w >= 4 && h >= 3)); });
  all('g5', t => { const p = nums(t)[0], best = Math.max(...Array.from({ length: p / 2 - 1 }, (_, i) => (i + 1) * (p / 2 - i - 1))); fits(t).forEach(([w, h]) => { A.equal(2 * w + 2 * h, p); A.equal(w * h, best); }); });
  all('w2', t => { const a = nums(t)[0]; fits(t).forEach(([w, h]) => { A.equal(w * h, a); A.ok(w === 2 * h || h === 2 * w); }); });
});
test('שמירה פגומה לא מפילה, וערכים לא חוקיים נזרקים', () => {
  for (const r of [null, '', '5', '[]', '{"pop":3}', '{"pop":{"n1":-4,"zz":7},"plot":{"g1":9999}}']) A.equal(J.count(J.load(r)), 0);
  const s = J.load('{"v":1,"pop":{"n1":30405,"n2":60000},"plot":{"g1":604}}'); A.equal(J.total(s), 90405); A.equal(J.count(s), 3); A.ok(J.built(s, 'g1') && !J.built(s, 'g2'));
});
