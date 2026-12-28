/* שיעור העשרוניים: הזוגות חושפים את מה שהם אמורים לחשוף, האבחון נכון, ולכל שאלה תשובה אחת נכונה. */
const test = require('node:test'), A = require('node:assert'), X = require('../lesson-dec.js');
const N = 3000, bare = s => String(s).replace(/<[^>]*>/g, ''), v = s => Math.round(parseFloat(bare(s)) * 1000);
/* ילדים מדומים: כל אחד בוחר לפי דרך החשיבה שלו */
const len = s => s.split('.')[1].length;
const KIDS = {
  long: p => 'l', short: p => 's',                             /* יותר ספרות / פחות ספרות = גדול */
  zero: p => p.type === 'zero' ? 'l' : p.ans, ok: p => p.ans
};
test('כל זוג: התשובה נכונה, והמלכודת עובדת', () => {
  const want = { long: 's', three: 's', short: 'l', zero: 's', same: 'eq' };
  for (const t in want) for (let i = 0; i < N; i++) {
    const p = X.makePair(t), a = parseFloat(p.s), b = parseFloat(p.l);
    A.equal(p.ans, want[t], t + ' ' + p.s + ' ' + p.l); A.equal(p.ans, a > b ? 's' : a < b ? 'l' : 'eq'); A.ok(len(p.l) > len(p.s));
    if (t === 'zero' || t === 'long') A.ok(+p.l.split('.')[1] > +p.s.split('.')[1], p.l);   /* מי שקורא כמו מספר שלם טועה */
    A.equal(X.bugOf(p, p.ans), null);
  }
});
test('האבחון מזהה כל ילד מדומה', () => {
  for (const k in KIDS) for (let i = 0; i < 400; i++) {
    const res = X.PROBE.map(X.makePair).map(p => ({ p, pick: KIDS[k](p), bug: X.bugOf(p, KIDS[k](p)) }));
    A.equal(X.diagnose(res, 'guess'), k); A.equal(!!X.firstWrong(res), k !== 'ok');
  }
});
test('תשובות לא עקביות: מה שהילד אמר מכריע, ובלי זה הסבר כללי', () => {
  const r = (...b) => b.map(bug => ({ p: {}, bug }));
  A.equal(X.diagnose(r('long', 'short'), 'short'), 'short'); A.equal(X.diagnose(r('long'), 'guess'), 'mix'); A.equal(X.diagnose(r('long', null), 'place'), 'mix');
});
test('הבנייה על הסרגל', () => {
  A.equal(X.buildBug('0.4', [4, 0]), ''); A.equal(X.buildBug('0.4', [0, 4]), 'asHund'); A.equal(X.buildBug('0.07', [7, 0]), 'asTen'); A.equal(X.buildBug('0.07', [0, 7]), '');
  A.equal(X.buildBug('0.35', [5, 3]), 'swap'); A.equal(X.buildBug('0.35', [3, 5]), ''); A.equal(X.buildBug('0.35', [3, 0]), 'less'); A.equal(X.buildBug('0.35', [4, 0]), 'more');
});
test('מספר בין שניים', () => {
  const q = { a: '0.3', b: '0.4' }, w = { '0.35': '', '0.301': '', '0.399': '', '0.30': 'edge', '0.4': 'edge', '0.5': 'out', '0.03': 'out', none: 'none', '0.': 'form' };
  for (const s in w) A.equal(X.judgeBetween(q, s), w[s], s);
});
test('המשפט לרובוט: תשובה אחת נכונה בכל מקום', () => {
  for (const t of ['long', 'short', 'zero']) for (let i = 0; i < N; i++) {
    const p = X.makePair(t), s = X.slots(p); A.equal(s.ans.length, 4);
    s.groups.forEach((g, k) => { A.equal(new Set(g).size, g.length, g.join()); A.equal(g.filter(x => x === s.ans[k]).length, 1); });
  }
});
test('הבדיקה בסוף כוללת את שני הכיוונים, ולכן כלל שגוי חדש לא עובר', () => {
  for (const b of ['long', 'short', 'zero', 'mix']) { const p = X.plan(b); A.ok(p.includes('long') && p.includes('short') && p.length <= X.MAX, b); }
  A.ok(X.plan('ok').length);
});
test('שאלות החזרה: הגדול ביותר אחד, ואין כפולות', () => {
  for (const k of ['long', 'short', 'zero']) for (let i = 0; i < N; i++) {
    const q = X.reviewQ(k), o = q.opts.map(v), m = Math.max(...o); A.equal(new Set(o).size, 3, q.opts.join()); A.equal(v(q.ans), m); A.equal(q.opts.filter(x => x === q.ans).length, 1); A.ok(q.text && q.hint && q.why && q.steps.length);
  }
});
test('מה הטעות שלי: לכל טעות יש רמז, והוא לא אומר את התשובה', () => {
  for (const t of ['long', 'short', 'zero', 'three', 'same']) for (let i = 0; i < 500; i++) {
    const p = X.makePair(t); for (const k of ['s', 'l', 'eq']) { const b = X.bugOf(p, k); if (!b) continue;
      const c = bare(X.clue(p, b)), e = bare(X.example(p, i)); A.ok(c.endsWith('?'), c); A.ok(!/undefined|NaN/.test(c + e)); A.ok(!/גדול יותר|&[gl]t;/.test(c), c);
      const m = e.match(/(0\.\d+) (&gt;|&lt;|=) (0\.\d+)$/); A.ok(m, e); A.ok(m[2] === '=' ? +m[1] === +m[3] : m[2] === '&gt;' ? +m[1] > +m[3] : +m[1] < +m[3], e); A.notEqual(m[3], p.l); }
  }
  for (let i = 0; i < 500; i++) { const q = X.makeBetween(); for (const b of ['none', 'edge', 'out']) { A.ok(bare(X.clue(q, b)).endsWith('?')); A.ok(!bare(X.example(q, 1)).includes(q.a + '1')); } }
});
