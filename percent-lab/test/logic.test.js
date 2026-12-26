// אחוזים ויחס: נכונות השאלות, זיהוי הטעויות והניסוחים. node percent-lab/test/logic.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..');
let n = 0, bad = 0; const is = (c, m) => { n++; if (!c && ++bad < 15) console.log('❌', m); };
for (const en of [false, true]) {
  const w = { TR: { en }, Math, JSON, RegExp, Set, document: { body: { dataset: { quiet: 1 } }, addEventListener() { } } }; w.window = w; vm.createContext(w);
  for (const f of ['shared/labinfo.js', 'shared/lab.js', 'percent-lab/logic.js', 'percent-lab/percent.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
  const X = w.PCT, T = w.PCTTEXT, I = w.LABINFO.percentLabV1, seen = {}, sum = l => l.reduce((a, b) => a + b, 0);
  const text = (s, m) => { is(typeof s === 'string' && s.length > 2 && !/undefined|NaN|null|-\d|\.\d|\.\.|\. \./.test(s), m + ' טקסט: ' + s); if (en) is(!/[א-ת]/.test(s), 'עברית באנגלית: ' + s); };
  /* כל שוויון שכתוב בהסבר חייב להיות נכון */
  const eq = (s, m) => { for (const x of s.match(/<bdi[^>]*>[^<]*<\/bdi>/g) || []) { const y = x.replace(/<[^>]+>/g, ''); if (/%|\//.test(y) || !/=/.test(y)) continue; const v = y.split('=').map(z => eval(z.replace(/×/g, '*').replace(/÷| : /g, '/').replace(/−/g, '-'))); is(v.every(z => Math.abs(z - v[0]) < 1e-9), m + ' חישוב לא נכון: ' + y); } };
  const task = (t, m) => {
    is(t, m + ' אין שאלה'); if (!t) return; text(T.ask(t), m); text(T.hint(t), m); const g = T.good(t); text(g, m + t.kind); eq(g, m + t.kind); is(g.includes('' + t.ans), m + t.kind + ' ההסבר לא מגיע לתשובה'); is(t.ans % 1 === 0 && t.ans > 0 && X.judge(t, t.ans).ok, m);
    const k = t.kind, a = t.ans; is({ of: () => a * 100 === t.p * t.w, whole: () => t.v * 100 === t.p * a, what: () => t.v * 100 === a * t.w, off: () => a === t.w - t.p * t.w / 100, up: () => a === t.w + t.p * t.w / 100, orig: () => (t.w - t.v) * 100 === a * (100 - t.p), share: () => a * (t.a + t.b) === t.n * (t.find === 'a' ? t.a : t.b), scale: () => a * t.a === t.a * t.u * t.b, avg: () => a * t.n === sum(t.l), miss: () => sum(t.l) + a === t.m * t.n }[k](), m + ' ' + k + ' תשובה');
    for (const [b, v] of X.bugs(t)) { const j = X.judge(t, v), y = T.why(t, v, j.bug); is(!j.ok && j.bug === b && I.bugs[b], m + ' זיהוי ' + b); text(y.t + ' ' + y.s, m + b); eq(y.s, m + b); seen[b] = 1; } const y = T.why(t, 9999, X.judge(t, 9999).bug); text(y.s, m);
  };
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) { for (let i = 0; i < 3000; i++) task(X.make(k, L), k + L); for (const trap of Object.keys(I.bugs)) for (let i = 0; i < 20; i++) task(X.make(k, L, trap), k + L + trap); }
  for (const k in I.bugs) is(seen[k] && I.bugs[k].length === 4, 'טעות שלא מזוהה אף פעם: ' + k);
}
console.log(n + ' בדיקות · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
