/* הגשרים: לכל חידה יש פתרון, המספרים מתאימים לכיתה, ומה שכתוב על הקורה שווה לגודל שלה. */
const test = require('node:test'), A = require('node:assert'), B = require('../bridge.js');
const val = (t, g, q) => { t = t.replace(/,/g, ''); let m; if ((m = /^(\d+) × (\d+)$/.exec(t))) return m[1] * m[2]; if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t))) return Math.round(((+m[1] || 0) + m[2] / m[3]) * q.D * 1e6) / 1e6; if (/%$/.test(t)) return parseFloat(t); return g > 4 ? Math.round(+t * q.D * 1e6) / 1e6 : +t; };
for (let g = 1; g < 7; g++) test('כיתה ' + g, () => { const kinds = new Set(); for (let l = 0; l < 6; l++) for (let i = 0; i < 400; i++) {
  const q = B.make(g, l), s = JSON.stringify(q); A.equal(B.sum(q, q.sol), q.span, s); A.ok(q.sol.length >= 2 && new Set(q.sol).size === q.sol.length, s); A.ok(q.beams.length >= 5 && q.beams.length <= 7, s); A.equal(new Set(q.beams.map(b => b.t)).size, q.beams.length, s);
  q.beams.forEach(b => { A.ok(b.v > 0 && b.v < q.span && Number.isInteger(b.v), s); A.equal(val(b.t, g, q), b.v, b.t + s); kinds.add(/%/.test(b.t) ? '%' : /\//.test(b.t) ? '/' : /\./.test(b.t) ? '.' : /×/.test(b.t) ? 'x' : 'n'); }); A.equal(val(q.label, g, q), q.span, s);
  A.ok(q.span <= { 1: 20, 2: 99, 3: 120, 4: 9999, 5: 800, 6: 100 }[g], s); if (g === 1) q.beams.forEach(b => A.ok(b.v <= 10)); A.ok(q.beams.some((b, k) => k && b.v !== q.beams[0].v)); }
  const want = { 1: 'n', 2: 'n', 3: 'x', 4: 'xn', 5: '/.', 6: '%/.' }[g]; [...want].forEach(k => A.ok(kinds.has(k), g + k)); });
test('חסר, עודף ורמז', () => { const q = { span: 9, D: 4, beams: [{ v: 3, t: '3/4' }, { v: 6, t: '1 1/2' }, { v: 7, t: '1 3/4' }], sol: [0, 1] }; A.equal(B.gap(5, q, [0]), '1 1/2'); A.equal(B.gap(5, q, [0, 2]), '1/4'); A.equal(B.hint(q, [0]), '1 1/2'); });
