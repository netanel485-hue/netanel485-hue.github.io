/* התוכן הכתוב של מרכז כיתה ב׳: מבנה, רמות, תשובה אחת נכונה, ניקוד. מקצוע חדש נבדק לבד. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..'), page = fs.readFileSync(dir + '/index.html', 'utf8');
const FILES = fs.readdirSync(dir + '/data').filter(f => f.endsWith('.json')), D = Object.fromEntries(FILES.map(f => [f, JSON.parse(fs.readFileSync(dir + '/data/' + f, 'utf8'))]));
const all = Object.values(D).flatMap(d => Object.entries(d).flatMap(([t, v]) => v.questions.map(q => ({ ...q, t })))), of = (t, ty) => all.filter(q => q.t === t && ty.test(q.type)), ok = q => q.opts[q.a];
const bare = s => s.replace(/[\u05b0-\u05c7]/g, ''), last = s => s.trim().split(' ').pop();

test('כל מקצוע: 600 שאלות ומעלה, וכל נושא בדף קיים בקובץ', () => { for (const f of FILES) { const T = Object.entries(D[f]); A.ok(T.reduce((n, [, v]) => n + v.questions.length, 0) >= 600, f); T.forEach(([t]) => A.ok(page.includes(`"id":"${t}"`), t)); } });
test('בכל נושא יש לפחות 10 שאלות בכל רמה, וכרטיסי לימוד', () => { for (const d of Object.values(D)) for (const [t, v] of Object.entries(d)) { for (let l = 1; l <= 8; l++) A.ok(v.questions.filter(q => q.lvl === l).length >= 10, t + ' רמה ' + l); A.ok(v.learn.length >= 2, t); } });
test('ארבע אפשרויות שונות, תשובה בטווח, הסבר, ובלי שאלה כפולה', () => { const seen = new Set(); for (const q of all) { A.equal(new Set(q.opts.map(o => o.trim())).size, 4, q.q); A.ok(q.a >= 0 && q.a < 4, q.q); A.ok(q.exp.length > 5, q.q); const k = q.t + '|' + q.q; A.ok(!seen.has(k), k); seen.add(k); } });
test('הפכים ומילים נרדפות: היחס דו־כיווני, ושום מסיח הוא לא תשובה אפשרית', () => {
  const P = {}, S = {}, add = (o, a, b) => { (o[a] = o[a] || new Set()).add(b); (o[b] = o[b] || new Set()).add(a); }, w = q => last(q.q.replace('?', ''));
  of('g2h-words', /הפכים/).forEach(q => add(P, w(q), ok(q))); of('g2h-words', /נרדפות/).forEach(q => add(S, w(q), ok(q)));
  for (const [ty, R] of [[/הפכים/, P], [/נרדפות/, S]]) for (const q of of('g2h-words', ty)) q.opts.forEach((o, i) => { if (i !== q.a) { A.ok(!R[w(q)].has(o), q.q + ' ' + o); if (R === P) (S[o] ? [...S[o]] : []).forEach(x => A.ok(!P[w(q)].has(x), q.q + ' ' + o)); } });
});
test('אותיות סופיות, ומילים מהמשפחה: כל תשובה נבדקת מחדש', () => {
  for (const q of of('g2h-spell', /סופיות/)) if (q.q.includes('_')) A.ok('םןךףץ'.includes(ok(q)) && /_( |$)/.test(q.q), q.q);
  for (const q of of('g2h-roots', /שורש/)) { const [L, words] = [ok(q).split(', '), bare(q.q).split('של ')[1].replace('?', '').split(', ')], fin = { מ: 'ם', נ: 'ן', כ: 'ך', פ: 'ף', צ: 'ץ' };
    const has = (r, x) => { let i = 0; for (const c of x) if (i < 3 && (c === r[i] || c === fin[r[i]])) i++; return i === 3 || (r[1] === 'י' && x.includes(r[0]) && x.includes(r[2])); };
    A.ok(words.every(x => has(L, x)), q.q); q.opts.forEach((o, i) => { if (i !== q.a && !o.includes(', י,')) A.ok(!words.every(x => has(o.split(', '), x)), q.q + ' ' + o); }); } });
test('הבנת הנקרא: לכל שאלה יש קטע, והקטע מנוקד', () => { const L = all.filter(q => q.t === 'g2h-read'); A.ok(L.every(q => /[\u05b0-\u05c7]/.test(q.psg) && q.psg.length > 80)); A.ok(new Set(L.map(q => q.psg)).size >= 16); });
/* ניקוד: אות עם שתי תנועות, ש בלי נקודה, חסר דגש בתחילת מילה, דגש באות גרונית, אות באמצע מילה בלי תנועה, מילה שלמה בלי ניקוד */
test('הניקוד תקין', () => {
  const bad = [], one = (s, at) => { for (const w of s.replace(/<[^>]+>/g, '').split(/\s+/).filter(x => !x.includes('_')).join(' ').match(/[א-ת\u05b0-\u05bd\u05bf-\u05c7]+/g) || []) {
    const L = [...w.matchAll(/([א-ת])([\u05b0-\u05c7]*)/g)].map(m => [m[1], m[2]]), n = L.length; let e = ''; if (n < 2) continue; if (!/[\u05b0-\u05c7]/.test(w)) { bad.push('בלי ניקוד: ' + w + ' ' + at); continue; }
    L.forEach(([c, m], i) => { const v = [...m].filter(x => /[\u05b0-\u05bb\u05c7]/.test(x)), nx = L[i + 1] ? L[i + 1].join('') : '';
      if (v.length > 1) e = 'שתי תנועות'; if (c === 'ש' && !/[\u05c1\u05c2]/.test(m)) e = 'ש בלי נקודה'; if (!i && 'בכפ'.includes(c) && !m.includes('\u05bc')) e = 'בלי דגש בתחילת מילה';
      if (m.includes('\u05bc') && 'אהחערםןץ'.includes(c) && !(c === 'ה' && i === n - 1)) e = 'דגש אסור'; if (i < n - 1 && !v.length && !'אוי'.includes(c) && !/^ו[\u05b9\u05bc]/.test(nx)) e = 'אות בלי תנועה'; if (!i && 'אהחע'.includes(c) && m.includes('\u05b0')) e = 'שווא באות גרונית'; if (i === n - 1 && c === 'ך' && !v.length) e = 'ך בלי שווא'; });
    if (e) bad.push(e + ': ' + w + ' ' + at); } };
  for (const q of all) [q.q, q.exp, q.psg || '', ...q.opts].forEach(s => one(s, q.t)); for (const d of Object.values(D)) for (const t in d) d[t].learn.forEach(c => [c.b, c.check.q, ...c.check.opts].forEach(s => one(s, t)));
  A.deepEqual([...new Set(bad)].slice(0, 15), []);
});
