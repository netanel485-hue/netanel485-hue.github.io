// צעד אחר צעד: נכונות התרגילים, זיהוי הצעד השגוי והניסוחים. node steps-lab/test/logic.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..');
let n = 0, bad = 0; const is = (c, m) => { n++; if (!c && ++bad < 15) console.log('❌', m); };
for (const en of [false, true]) {
  const w = { TR: { en }, Math, JSON, RegExp, setTimeout() { }, document: { body: { dataset: { quiet: 1 } }, addEventListener() { } } }; w.window = w; vm.createContext(w);
  for (const f of ['shared/labinfo.js', 'shared/lab.js', 'steps-lab/logic.js', 'steps-lab/steps.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
  const X = w.STEPS, T = w.STEPSTEXT, I = w.LABINFO.stepsLabV1, seen = {};
  const text = (s, m) => { is(typeof s === 'string' && s.length > 2 && !/undefined|NaN|null|-\d/.test(s), m + ' טקסט: ' + s); if (en) is(!/[א-ת]/.test(s), 'עברית באנגלית: ' + s); else is(!/(^|[^\d])1 (פעמים|צעדים)/.test(s), 'ריבוי: ' + s); };
  const num = (t, r) => +t.cells.map((x, i) => [x, t.ans[i]]).filter(x => x[0].r === r).sort((a, b) => a[0].c - b[0].c).map(x => x[1]).join('');
  const task = (t, m) => {
    is(t, m + ' אין שאלה'); if (!t) return; text(T.ask(t), m); text(T.good(t), m); text(T.hint(t), m); is(X.judge(t, t.ans).ok, m + ' תשובה נכונה נדחתה');
    const at = {}; for (const x of [...t.cells.map(x => [x.r, x.c]), ...t.fixed]) { const k = x[0] + ',' + x[1]; is(!at[k] && x[1] >= 0 && x[1] < t.W && x[0] < t.H, m + ' תא תפוס או מחוץ לדף ' + k + ' ' + (t.a || t.n)); at[k] = 1; }
    if (t.ask === 'board') { is(t.given[t.at] !== t.cells[t.at].v && I.bugs[t.trap] && t.given.every(x => x >= 0 && x < 10), m); seen[t.trap] = 1; if (t.kind === 'mul1') is(t.given.filter((x, i) => x !== t.cells[i].v).length === 1, m + ' יותר מטעות אחת'); t.cells.forEach((x, i) => { if (i !== t.at) { const y = T.why(t, i, 'spot'); text(y.t + y.s, m); } }); return; }
    if (t.kind === 'div') is(num(t, 0) === Math.floor(t.n / t.d) && t.ans[t.ans.length - 1] === t.n % t.d, m + ' חילוק ' + t.n + ':' + t.d); else is(num(t, t.H - 1) === t.a * t.b, m + ' כפל ' + t.a + '×' + t.b);
    for (const [k, i, v] of X.bugs(t)) { const a = t.ans.slice(); a[i] = v; const j = X.judge(t, a); is(!j.ok && j.bug === k && j.at === i && I.bugs[k], m + ' זיהוי ' + k); const y = T.why(t, a, k); text(y.t + ' ' + y.s, m + k); seen[k] = 1; }
  };
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) { for (let i = 0; i < 500; i++) task(X.make(k, L), k + L); for (const trap of Object.keys(I.bugs)) for (let i = 0; i < 12; i++) task(X.make(k, L, trap), k + L + trap); }
  for (const k in I.bugs) is(seen[k] && I.bugs[k].length === 4, 'טעות שלא מזוהה אף פעם: ' + k);
}
console.log(n + ' בדיקות · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
