// סדנת העשרות: נכונות השאלות, זיהוי הטעויות והניסוחים. node tens-lab/test/logic.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..');
let n = 0, bad = 0; const is = (c, m) => { n++; if (!c && ++bad < 15) console.log('❌', m); };
for (const en of [false, true]) {
  const w = { TR: { en }, Math, JSON, RegExp, document: { body: { dataset: { quiet: 1 } } } }; w.window = w; vm.createContext(w);
  for (const f of ['shared/labinfo.js', 'shared/lab.js', 'tens-lab/logic.js', 'tens-lab/tens.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
  const X = w.TENS, T = w.TENSTEXT, I = w.LABINFO.tensLabV1, seen = {};
  const text = (s, m) => { is(typeof s === 'string' && s.length > 2 && !/undefined|NaN|null|-\d/.test(s), m + ' טקסט: ' + s); if (en) is(!/[א-ת]/.test(s), 'עברית באנגלית: ' + s); else is(!/(^|[^\d])1 (עשרות|יחידות)/.test(s), 'ריבוי לא נכון: ' + s); };
  const task = (t, m) => {
    is(t, m + ' אין שאלה'); if (!t) return; text(T.ask(t), m); text(T.good(t), m); text(T.hint(t), m);
    if (t.kind === 'calc') { is(t.ans === (t.op === '+' ? t.a + t.b : t.a - t.b) && t.ans > 0 && t.ans < 100, m + ' תשובה'); }
    if (t.kind === 'read') is(t.ans === t.T * 10 + t.U && t.ans < 100 && t.U < 20, m + ' read');
    if (t.kind === 'make') is(t.ans.T * 10 + t.ans.U === t.n && t.n < 100 && t.ans.U < 20 && X.judge(t, t.ans).ok, m + ' make');
    if (t.ask === 'pick') { const wrong = t.fox !== t.ans; is(X.judge(t, wrong ? 'bad' : 'ok').ok && !X.judge(t, wrong ? 'ok' : 'bad').ok, m + ' שועל'); const j = X.judge(t, wrong ? 'ok' : 'bad'); const y = T.why(t, null, j.bug); text(y.t + y.s, m); if (wrong) is(I.bugs[t.trap], m + ' מלכודת בלי שם'); return; }
    if (t.ask === 'num') { is(X.judge(t, t.ans).ok, m + ' תשובה נכונה נדחתה'); for (const [k, v] of X.bugs(t)) { const j = X.judge(t, v); is(!j.ok && j.bug === k && I.bugs[k], m + ' זיהוי ' + k); const y = T.why(t, v, k); text(y.t + ' ' + y.s, m + k); seen[k] = 1; } for (const v of [t.ans + 1, 99]) if (v !== t.ans) { const j = X.judge(t, v), y = T.why(t, v, j.bug); is(!j.ok, m); text(y.t + y.s, m); } }
    else if (t.kind === 'make') for (const v of [{ T: t.ans.U % 10, U: t.ans.T }, { T: t.ans.T, U: t.ans.U + 1 }, { T: 0, U: 0 }]) { const j = X.judge(t, v), y = T.why(t, v, j.bug); is(!j.ok, m + ' make שגוי התקבל'); text(y.t + y.s, m); if (j.bug === 'rev') seen.rev = 1; }
  };
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) for (let i = 0; i < 3000; i++) task(X.make(k, L), k + L);
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) for (const trap of Object.keys(I.bugs)) for (let i = 0; i < 60; i++) task(X.make(k, L, trap), k + L + trap);
  for (const [k, l] of [['add', ['noCarry', 'extraTen', 'place', 'concat', 'op']], ['sub', ['flip', 'noLower', 'lostTen', 'op']], ['build', ['concat', 'sum']]]) for (const trap of l) for (let i = 0; i < 200; i++) is(X.bugs(X.make(k, 1, trap)).some(x => x[0] === trap), 'שאלה דומה לא מתאימה ' + k + ' ' + trap);
  for (const k in I.bugs) is(seen[k] && I.bugs[k].length === 4, 'טעות שלא מזוהה אף פעם: ' + k);
}
console.log(n + ' בדיקות · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
