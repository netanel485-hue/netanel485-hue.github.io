// כפל באריחים: נכונות השאלות, זיהוי הטעויות והניסוחים. node tiles-lab/test/logic.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..');
let n = 0, bad = 0; const is = (c, m) => { n++; if (!c && ++bad < 15) console.log('❌', m); };
for (const en of [false, true]) {
  const w = { TR: { en }, Math, JSON, RegExp, document: { body: { dataset: { quiet: 1 } }, addEventListener() { } } }; w.window = w; vm.createContext(w);
  for (const f of ['shared/labinfo.js', 'shared/lab.js', 'tiles-lab/logic.js', 'tiles-lab/tiles.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
  const X = w.TILES, T = w.TILESTEXT, I = w.LABINFO.tilesLabV1, seen = {}, val = l => l.reduce((s, x) => s + x[0] * x[1], 0);
  const text = (s, m) => { is(typeof s === 'string' && s.length > 2 && !/undefined|NaN|null|-\d/.test(s), m + ' טקסט: ' + s); if (en) is(!/[א-ת]/.test(s), 'עברית באנגלית: ' + s); else is(!/(^|[^\d])1 שורות/.test(s), 'ריבוי: ' + s); };
  const wrong = (t, v, m) => { const j = X.judge(t, v), y = T.why(t, v, j.bug); is(!j.ok, m + ' שגוי התקבל ' + v); text(y.t + ' ' + y.s, m); if (I.bugs[j.bug]) seen[j.bug] = 1; return j.bug; };
  const task = (t, m) => {
    is(t, m + ' אין שאלה'); if (!t) return; text(T.ask(t), m); text(T.good(t), m); text(T.hint(t), m); is(X.judge(t, t.ans).ok, m + ' תשובה נכונה נדחתה');
    if (t.kind === 'mul') is(t.ans === t.r * t.c && t.c <= 24 && t.r <= 9, m); if (t.kind === 'div') is(t.ans * t.c === t.n && t.ans <= 12, m);
    if (t.kind === 'same') { is(t.list.length === 3 && t.list.filter(x => val(x[1]) === t.r * t.c).length === 1 && val(t.list.find(x => x[0] === 'ok')[1]) === t.r * t.c, m + ' same'); for (const x of t.list) if (x[0] !== 'ok') is(I.bugs[wrong(t, x[0], m)], m); return; }
    if (t.kind === 'mul') t.cut = 1 + Math.floor(Math.random() * (t.c - 1)); for (const [k, v] of X.bugs(t)) is(wrong(t, v, m + k) === k && I.bugs[k], m + ' זיהוי ' + k); if (t.ans !== 997) wrong(t, 997, m);
  };
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) { for (let i = 0; i < 3000; i++) task(X.make(k, L), k + L); for (const trap of Object.keys(I.bugs)) for (let i = 0; i < 60; i++) task(X.make(k, L, trap), k + L + trap); }
  for (const k in I.bugs) is(seen[k] && I.bugs[k].length === 4, 'טעות שלא מזוהה אף פעם: ' + k);
}
console.log(n + ' בדיקות · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
