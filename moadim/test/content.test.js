'use strict';
/* התוכן של לוח השנה: תשובה אחת, אפשרויות שונות, ניקוד לכיתות א׳–ב׳ ובלי ניקוד לגדולים */
const test = require('node:test'), A = require('node:assert'), NIK = /[\u05b0-\u05bc\u05c1\u05c2]/, bare = s => s.replace(/[\u0591-\u05c7]/g, '').replace(/[^א-ת0-9 ]/g, '').trim();
for (const f of ['bereshit', 'shemot', 'vayikra', 'bamidbar', 'devarim', 'hagim']) test(f, () => {
  const D = require('../data/' + f + '.json');
  for (const id in D) { const t = D[id]; A.ok(t.A.length >= 3 && t.B.length >= 3, id);
    A.ok(t.a.length >= 5 && t.b.length >= 5 && t.c.length >= 5 && t.n.length === t.a.length, id + ': מעט שאלות');
    for (const k of 'anbc') { const seen = new Set(); t[k].forEach((q, i) => { const w = id + ' ' + k + i + ': ';
      A.equal(q.length, 6, w); A.ok(/[?.]$/.test(q[0]) && /[.!?״"]$/.test(q[5]), w + 'סימן בסוף'); A.equal(new Set(q.slice(1, 5).map(bare)).size, 4, w + 'אפשרות כפולה');
      A.ok(!seen.has(bare(q[0])), w + 'שאלה כפולה'); seen.add(bare(q[0]));
      q.forEach(s => { if (k === 'a') for (const x of s.split(/[^א-ת\u05b0-\u05c7׳״]+/)) A.ok(bare(x).length < 3 || NIK.test(x) || /״/.test(x), w + 'חסר ניקוד: ' + x); else A.ok(!NIK.test(s), w + 'ניקוד מיותר: ' + s); }); }); }
    t.A.forEach(s => A.ok(NIK.test(s))); t.B.forEach(s => A.ok(!NIK.test(s))); }
});
/* שהתשובה הנכונה לא תבלוט: לא הארוכה ביותר ברוב השאלות */
test('אורך התשובות', () => { let n = 0, long = 0; for (const f of ['bereshit', 'shemot', 'vayikra', 'bamidbar', 'devarim', 'hagim']) { const D = require('../data/' + f + '.json'); for (const id in D) for (const k of 'bc') for (const q of D[id][k]) { n++; if (q[1].length > 1.25 * Math.max(q[2].length, q[3].length, q[4].length)) long++; } } console.log('הנכונה ארוכה בהרבה מכולן: ' + long + '/' + n); A.ok(long / n < .3, long + '/' + n); });
