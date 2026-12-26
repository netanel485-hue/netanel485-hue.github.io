// מעבדת השברים: נכונות השאלות, זיהוי הטעויות והניסוחים. node frac-lab/test/logic.test.js
const X = require('../logic.js'), T = require('../text.js'), A = require('assert'); let n = 0, s = 77; const ok = (c, m) => { n++; A.ok(c, m); };
X.seed(() => (s = s * 16807 % 2147483647) / 2147483647);
const val = v => Array.isArray(v) ? v[0] / v[1] : v, seen = {}, near = (a, b) => Math.abs(a - b) < 1e-9;
/* התשובה הנכונה מחושבת כאן מחדש, בלי הקוד של המעבדה */
const truth = t => t.kind === 'top' ? t.a[0] / t.a[1] * t.D : t.kind === 'simp' ? val(t.a) : t.kind === 'add' ? val(t.a) + (t.op === '+' ? 1 : -1) * val(t.b) : t.kind === 'mul' ? val(t.a) * val(t.b) : t.unit ? val(t.a) * 100 : val(t.a);
const text = (t, v, bug) => { for (const en of [false, true]) { T.en(en); const w = T.why(t, v, bug), all = [w.t, w.s, T.hint(t), T.good(t), T.ask(t).q, T.ask(t).e].join(' '); ok(w.t && w.s && !/undefined|NaN|null|Infinity/.test(all), bug + ' ' + JSON.stringify(t) + all); if (en) ok(!/[א-ת]/.test(all), 'עברית באנגלית ' + all); w.bars.forEach(b => ok(b[0][0] > 0 && b[0][1] > 0, 'לוח ריק ' + bug)); } T.en(false); };
for (const g of [4, 5, 6]) for (const k of X.TOPICS[g]) for (const L of [0, 1, 2]) for (let i = 0; i < 1500; i++) {
  const t = X.make(k, g, L), id = g + k + JSON.stringify(t); ok(t, g + k + L);
  if (t.ask === 'pick') {
    const d = val(t.a) - val(t.b), r = Math.abs(d) < 1e-9 ? 'eq' : d > 0 ? 'a' : 'b'; ok(t.ans === r, id); if (t.kind === 'dcmp') ok(near(t.da, val(t.a)) && near(t.db, val(t.b)), id);
    for (const v of ['a', 'b', 'eq']) { const j = X.judge(t, v); ok(j.ok === (v === r), id); if (!j.ok) { seen[j.bug] = 1; if (i < 200) text(t, v, j.bug); } }
    continue;
  }
  ok(near(val(t.ans), truth(t)), id); ok(X.judge(t, t.ans).ok, id); if (t.raw) { ok(near(val(t.raw), truth(t)), id); ok(X.judge(t, t.raw).ok, id); ok(X.gcd(...t.ans) === 1, id); }
  if (g === 4 && t.kind === 'add') ok(val(t.ans) <= 1, 'כיתה ד׳ מעל שלם ' + id); if (t.kind === 'add') ok(val(t.ans) > 0 && t.M <= 24, id);
  for (const [b, v] of X.bugs(t)) { const j = X.judge(t, v); ok(!j.ok && !near(val(v), truth(t)), b + id); ok(j.bug !== 'other' && j.bug !== 'count', b + id); seen[j.bug] = 1; if (i < 200) text(t, v, j.bug);
    /* הטענה שמוצגת לילד על חיבור מכנים חייבת להיות נכונה תמיד */
    if (j.bug === 'addBoth' && t.op === '+') ok(val(v) < Math.max(val(t.a), val(t.b)) - 1e-9, 'חיבור מכנים לא קטן ' + id); }
  if (t.ask === 'frac') { ok(X.judge(t, [1, 0]).bug === 'zero', id); if (i < 100) for (const v of [[1, 7], [9, 4], [5, 5]]) { const j = X.judge(t, v); if (!j.ok) text(t, v, j.bug); } } else if (i < 100) for (const v of [1, 77, 250]) { const j = X.judge(t, v); if (!j.ok) text(t, v, j.bug); }
  if (t.kind === 'simp') { const h = X.gcd(...t.a); if (h > 3) ok(X.judge(t, t.a).bug === 'notDone', id); }
}
/* שאלת ההמשך באמת בודקת את אותה טעות */
const TOP = { addBoth: 'add', noExpand: 'add', oneExpand: 'add', pickDen: 'add', addSame: 'eq', keepTop: 'eq', onlyK: 'eq', oneSide: 'eq', bigDen: 'cmp', bigNums: 'cmp', gap: 'cmp', same: 'cmp', cross: 'mul', keepDen: 'mul', addTop: 'mul', glue: 'name', onlyDen: 'name', onlyTop: 'name', point: 'name', tenth: 'name', longDec: 'name' };
for (const b in TOP) { ok(T.NAMES[b], b); ok(seen[b], 'לא נוצרה טעות ' + b); for (const g of [4, 5, 6]) if (X.TOPICS[g].includes(TOP[b])) for (let i = 0; i < 60; i++) { const t = X.make(TOP[b], g, 2, b); ok(t.ask === 'pick' ? t.trap === b : X.bugs(t).some(x => x[0] === b), 'המשך ' + b + g + JSON.stringify(t)); } }
/* דוגמאות ידועות */
const add = { topic: 'add', kind: 'add', op: '+', a: [1, 2], b: [1, 3], M: 6, ask: 'frac', ans: [5, 6], raw: [5, 6] };
for (const [v, b] of [[[2, 5], 'addBoth'], [[2, 6], 'noExpand'], [[4, 6], 'oneExpand'], [[3, 6], 'oneExpand'], [[2, 3], 'pickDen']]) ok(X.judge(add, v).bug === b, v + ' ' + X.judge(add, v).bug);
console.log('מעבדת השברים:', n, 'בדיקות, 0 כשלים');
