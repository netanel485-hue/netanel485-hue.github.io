/* בודק כל שאלה כתובה בכל קובץ נתונים (grade*-learning/data). רץ ב-CI דרך tools/check.py (28/12/2026).
   לכל שאלה: תשובה בטווח, אפשרויות שונות, הסבר, רמה 1 עד 8, קטע קיים לשאלת קריאה, ובלי שאלה כמעט זהה באותו נושא.
   שאלה כמעט זהה: אותן מילים בסדר אחר או כמעט אותן מילים, אותו קטע, ואותה תשובה. מסמנים באחת מהן dup:true. היא לא נמחקת
   (הילד אולי כבר ענה עליה) ולא נשלפת לתרגול, אבל נשארת לחיזוק: hubPick ב-shared/hub.js.
   הרצה: node tools/bank_check.cjs · רשימת הכפולות: node tools/bank_check.cjs list */
'use strict';
const fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const clean = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, '').replace(/[.,!?;:"'׳״“”־–—()\-]/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => clean(s).split(' ').filter(Boolean);
/* מילים שאינן משנות את השאלה */
const SOFT = new Set('את של על הוא היא הם זה זו זאת לפי נאמר כתוב הנכונה הנכון המשפט the a an of is in'.split(' '));
const bag = s => { const w = words(s).filter(x => !SOFT.has(x)); return new Set(w.length > 1 ? w : words(s)); };
/* מילה שהתחלפה באחרת (לַגַּן / בַּגַּן) היא שאלה חדשה. מילים שרק נוספו: אותה שאלה */
function near(a, b) { let n = 0; for (const w of a) if (b.has(w)) n++; const j = n / (a.size + b.size - n); return j >= .8 || j >= .5 && n >= 2 && n === Math.min(a.size, b.size); }
/* כמה כל נושא: רשימת זוגות [i, j] של שאלות כמעט זהות ששתיהן נשלפות לתרגול */
function twins(qs) {
  const out = [], L = qs.map((q, i) => ({ i, q, b: bag(q.q), a: clean(q.opts[q.a]), p: typeof q.psg === 'object' ? JSON.stringify(q.psg) : String(q.psg == null ? '' : q.psg), n: words(q.q).filter(w => /\d/.test(w)).join(), no: /(^| )(לא|אינו|אינה|אינם|not|NOT)( |$)/.test(clean(q.q)) })).filter(x => !x.q.dup && !x.q.ex), by = new Map();
  for (const x of L) { const k = x.a + '|' + x.p; if (!by.has(k)) by.set(k, []); by.get(k).push(x); }
  for (const g of by.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) if (g[i].n === g[j].n && g[i].no === g[j].no && near(g[i].b, g[j].b)) out.push([g[i].i, g[j].i]);
  return out;
}
function check(file, D) {
  const bad = [], all = [];
  for (const t in D) {
    const qs = D[t].questions; if (!Array.isArray(qs)) continue;
    qs.forEach((q, i) => {
      const f = m => bad.push(`${file} · ${t} ${i}: ${m} · ${clean(q.q).slice(0, 70)}`), o = q.opts;
      if (!q.q || !clean(q.q)) f('אין שאלה');
      if (!Array.isArray(o) || o.length < 2) return f('אין אפשרויות');
      if (!Number.isInteger(q.a) || q.a < 0 || q.a >= o.length) return f('תשובה מחוץ לטווח');
      if (new Set(o.map(x => String(x).replace(/\s+/g, ' ').trim())).size < o.length) f('אפשרויות כפולות');
      if (o.some(x => !String(x).trim())) f('אפשרות ריקה');
      if (!q.exp || clean(q.exp).length < 4) f('אין הסבר');
      if (!Number.isInteger(q.lvl) || q.lvl < 1 || q.lvl > 8) f('רמה לא תקפה: ' + q.lvl);
      if (/(הצורה|האפשרות|התשובה|המשפט|במשפט) (הראשונה?|השנייה?|השלישית?|הרביעית?) (היא|הוא) הנכונ|בכתיב הנכון במשפט ה/.test(q.exp || '')) f('ההסבר מצביע על מקום של אפשרות, והסדר מתערבב');
      { const c = String(o[q.a]), sub = (/^___ (.+)\?$/.exec(q.q) || [])[1]; if (sub && !/ got /.test(sub)) {
        const one = !/^(I|you|we|they|the \w+s|your \w+s|my \w+s|\w+ and) /i.test(sub);
        if (/^Do(es)?$/.test(c) && o.includes('Can') || c === 'Can' && o.includes(one ? 'Does' : 'Do')) f('גם Can וגם Do/Does נכונים כאן'); } }
      if (q.psg != null && typeof q.psg === 'number' && !(D[t].passages || [])[q.psg]) f('הקטע לקריאה לא קיים');
      if (typeof q.psg === 'string' && clean(q.psg).length < 10) f('הקטע לקריאה ריק');
      if (q.psg == null && /^(לפי הקטע|על פי הקטע|בקטע ש|לפי הטקסט|According to the passage)/.test(clean(q.q))) f('השאלה מדברת על קטע שלא מוצג');
    });
    const tw = twins(qs.map(q => ({ ...q, opts: q.opts || [''], a: q.a || 0 })));
    for (const [i, j] of tw) { all.push([file, t, i, j, qs[i], qs[j]]); bad.push(`${file} · ${t} ${i}+${j}: שאלות כמעט זהות, לסמן dup באחת · ${clean(qs[i].q).slice(0, 60)}`); }
  }
  return { bad, all };
}
module.exports = { check, twins, clean };
if (require.main === module) {
  let n = 0; const bad = [], all = [];
  for (const g of fs.readdirSync('.').filter(d => /^grade\d-learning$/.test(d))) for (const d of [`${g}/data`, `${g}/data/en`]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json'))) {
    const D = JSON.parse(fs.readFileSync(`${d}/${f}`, 'utf8')); for (const t in D) n += (D[t].questions || []).length; const r = check(`${d}/${f}`, D); bad.push(...r.bad); all.push(...r.all);
    /* אותו מאגר באנגלית: אותן שאלות באותו מקום. תיקון בעברית (dup ושאלה חדשה) חייב להגיע גם לשם */
    if (d.endsWith('/en') && fs.existsSync(`${g}/data/${f}`)) { const H = JSON.parse(fs.readFileSync(`${g}/data/${f}`, 'utf8'));
      for (const t in D) if (H[t]) { const e = D[t].questions || [], h = H[t].questions || []; if (!e.length) continue;
        if (e.length !== h.length) bad.push(`${d}/${f} · ${t}: ${e.length} שאלות באנגלית, ${h.length} בעברית`);
        e.forEach((q, i) => { if (h[i] && ((h[i].dup && !q.dup) || q.a !== h[i].a)) bad.push(`${d}/${f} · ${t} ${i}: dup או מקום התשובה שונה מהעברית`); }); } }
  }
  if (process.argv[2] === 'list') for (const [f, t, i, j, a, b] of all) console.log(`${f} ${t} ${i}+${j} [${a.lvl},${b.lvl}] ${a.q} ‖ ${b.q} = ${a.opts[a.a]}`);
  else { bad.slice(0, 25).forEach(x => console.log('❌ ' + x)); console.log(`שאלות כתובות: ${n} נבדקו · ${bad.length} כשלים`); }
  process.exit(bad.length ? 1 : 0);
}
