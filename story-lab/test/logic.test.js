// בעיה הופכת לציור: נכונות הבעיות, הציור, זיהוי הטעויות והניסוחים. node story-lab/test/logic.test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..');
let n = 0, bad = 0; const is = (c, m) => { n++; if (!c && ++bad < 15) console.log('❌', m); };
for (const en of [false, true]) {
  const w = { TR: { en }, Math, JSON, RegExp, document: { body: { dataset: { quiet: 1 } }, addEventListener() { } } }; w.window = w; vm.createContext(w);
  for (const f of ['shared/labinfo.js', 'shared/lab.js', 'story-lab/logic.js', 'story-lab/story.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w);
  const X = w.STORY, T = w.STORYTEXT, I = w.LABINFO.storyLabV1, seen = {}, C = o => JSON.parse(JSON.stringify(o));
  const text = (s, m) => { is(typeof s === 'string' && s.length > 2 && !/undefined|NaN|null|-\d|\.\d/.test(s), m + ' טקסט: ' + s); if (en) is(!/[א-ת]/.test(s), 'עברית באנגלית: ' + s); else is(!/(^|[^\d])1 (קטעים|חלקים)/.test(s), 'ריבוי: ' + s); };
  const wrong = (t, v, m) => { const j = X.judge(t, v), y = T.why(t, v, j.bug); is(!j.ok, m + ' שגוי התקבל ' + JSON.stringify(v)); text(y.t + ' ' + y.s, m + j.bug); if (I.bugs[j.bug]) seen[j.bug] = 1; return j.bug; };
  const task = (t, m) => {
    is(t, m + ' אין שאלה'); if (!t) return; text(T.ask(t), m); text(T.hint(t), m); const v = X.vals(t); is(t.num === v[t.find] && t.val === v[t.known] && t.known !== t.find && Object.values(v).every(x => x > 0 && x % 1 === 0), m + ' מספרים');
    if (t.rel === 'frac') is(v.part + v.rest === v.all && v.part * t.d === v.all * t.k, m); else is(v.r + v.b === v.sum && (t.rel === 'times' ? v.b === v.r * t.n : v.b - v.r === (t.less ? -t.n : t.n)), m);
    const j = X.judge(t, C(t.ans)); is(j.ok && j.next, m + ' ציור נכון נדחה');
    if (t.rel === 'frac') { wrong(t, { d: t.d + 1, k: t.k, tag: t.known }, m); wrong(t, { d: t.d, k: t.k - 1, tag: t.known }, m); } else { const a = t.ans; is(wrong(t, { u: [a.u[1], a.u[0]], e: [a.e[1], a.e[0]], tag: t.known }, m) === 'revRow', m); wrong(t, { u: [1, 1], e: [0, 0], tag: t.known }, m); if (t.rel === 'times') { is(wrong(t, { u: [1, 1], e: [0, t.n], tag: t.known }, m) === 'timesAdd', m); wrong(t, { u: [1, t.n + 1], e: [0, 0], tag: t.known }, m); } }
    const a = C(t.ans); a.tag = t.find; is(wrong(t, a, m) === 'place', m); a.tag = null; wrong(t, a, m);
    const q = j.next; text(T.ask(q), m); text(T.good(q), m); text(T.hint(q), m); is(T.good(q).includes('' + q.num), m + ' ההסבר לא מגיע לתשובה'); is(X.judge(q, q.num).ok && !X.judge(q, q.num).next, m); for (const [k, x] of X.bugs(q)) is(wrong(q, x, m + k) === k && I.bugs[k], m + ' זיהוי ' + k); wrong(q, 9999, m);
  };
  for (const k of X.TOPICS) for (const L of [0, 1, 2]) { for (let i = 0; i < 2000; i++) task(X.make(k, L), k + L); for (const trap of Object.keys(I.bugs)) for (let i = 0; i < 30; i++) task(X.make(k, L, trap), k + L + trap); }
  for (const k in I.bugs) is(seen[k] && I.bugs[k].length === 4, 'טעות שלא מזוהה אף פעם: ' + k);
}
console.log(n + ' בדיקות · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
