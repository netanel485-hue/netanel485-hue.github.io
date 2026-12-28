/* בודק את "מה הטעות שלי?" (shared/hint.js) על כל השאלות באתר: לכל תשובה שגויה, האם הזיהוי תקין ולא מגלה את התשובה.
   node tools/hint_audit.cjs [מספר סבבים] [דוגמאות]. הטעינה של כל המחוללים מגיעה מ-qbank_audit.cjs */
const H = require('../shared/hint.js'), show = process.argv[3], S = {}, bad = [], ex = {};
process.argv[2] = process.argv[2] || '12';
const nums = s => H.plain(s).match(/\d+(?:[.\/]\d+)*/g) || [];
global.QBANK_HOOK = (where, q) => {
  if (!q || !Array.isArray(q.opts) || q.opts.length < 2) return;
  const text = String(q.text || q.prompt || q.q || ''), name = where.split(' · ')[0].replace(/ באנגלית$/, ''), en = / באנגלית|\/en\//.test(where) ? 1 : 0, s = S[name] = S[name] || { q: 0, math: 0, why: 0, fact: 0, guide: 0, none: 0 };
  s.q++;
  for (const o of q.opts) {
    if (o === q.ans) continue;
    const m = !!(H.num(o) && H.num(q.ans)), w = H.find(text, o, q.ans), f = w || H.fact(text, o, q.ans), g = f || H.guide(text); if (m) s.math++;
    s[w ? 'why' : f ? 'fact' : g ? 'guide' : 'none']++;
    if (!g) continue;
    const t = g.t[en], a = H.num(q.ans), seen = nums(text).concat(nums(o));
    if (/undefined|NaN|null/.test(t)) bad.push([where, 'טקסט שבור', t]);
    if (a && nums(t).includes(a.s) && !seen.includes(a.s) && g.k !== 'near' && g.k !== 'col' && !(g.k === 'zero' || g.k === 'part')) bad.push([where, 'מגלה את התשובה', H.plain(text) + ' ← ' + t]);
    (ex[g.k] = ex[g.k] || []).push([where, H.plain(text).slice(-130), H.plain(o), H.plain(q.ans), t]);
  }
};
require('./qbank_audit.cjs');
for (const k in S) { const s = S[k], p = x => Math.round(100 * x / (s.math || 1)); console.log(k + ': ' + s.q + ' שאלות' + (s.math ? ', תשובות שגויות במספרים: ' + s.math + ', זוהתה הטעות ' + p(s.why) + '%, הבדל ודאי ' + p(s.fact) + '%' : '') + (s.guide ? ', הכוונה לפי סוג השאלה ' + s.guide : '')); }
if (show) for (const k in ex) { console.log('\n== ' + k + ' (' + ex[k].length + ')'); for (let i = 0; i < +show; i++) { const e = ex[k][Math.floor(Math.random() * ex[k].length)]; console.log('  ' + e[1] + ' | בחר ' + e[2] + ' | נכון ' + e[3] + '\n     → ' + e[4]); } }
bad.slice(0, 20).forEach(b => console.log('❌ ' + b.join(' · '))); console.log(bad.length + ' כישלונות'); process.exit(bad.length ? 1 : 0);
