/* בדיקת כל הערכה בפקודה אחת, בלי ש-Claude יקרא את הכול (27/12/2026).
   node tools/qa.cjs            בדיקה בקוד של כל הכיתות והמקצועות. הקריאה: פלט קצר בלבד.
   node tools/qa.cjs read [40]  רשימה קצרה לקריאה של Claude: קודם מה שחדש או השתנה, אחר כך חשודים, ובסוף מדגם אקראי. יש תקרה קבועה.
   node tools/qa.cjs read 60 "mishna|halacha"   אותו דבר, והמדגם רק מהמקצועות האלה.
   node tools/qa.cjs done [מספרים של שאלות שנמצאה בהן טעות]   רושם שהרשימה האחרונה נקראה.
   node tools/qa.cjs full "כיתה ו׳ halacha" [תיקונים] [נושא]   רושם שמקצוע (או נושא אחד) נקרא כולו, וכמה שאלות תוקנו בו.
   node tools/qa.cjs base       מסמן את כל המאגר הקיים כנקודת התחלה (פעם אחת).
   הרישום: tools/qa-ledger.json. base = היה קיים, לא נקרא דרך הכלי. read = נקרא. count = כמה נקראו במדגם וכמה טעויות, לכל מקצוע.
   שאלה שמשתנה מקבלת טביעת אצבע חדשה, ולכן חוזרת לבד לרשימת הקריאה. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), cp = require('child_process');
process.chdir(path.join(__dirname, '..'));
const LEDGER = 'tools/qa-ledger.json', PICK = path.join(os.tmpdir(), 'qa-pick.json'), CAP = 40, MAX = 60, LEN = 6;
const [cmd = 'run', ...rest] = process.argv.slice(2), read = f => fs.readFileSync(f, 'utf8');
const fp = s => crypto.createHash('sha1').update(s).digest('base64').replace(/[+/]/g, 'x').slice(0, LEN);
const text = s => String(s == null ? '' : s).replace(/<svg[\s\S]*?<\/svg>/g, '[ציור]').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const soft = s => text(s).replace(/[\u0591-\u05c7]/g, '').replace(/[.,!?;:"'׳״־–-]/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- כל התוכן הכתוב ביד ---------- */
function items() {
  const out = [], add = (g, id, o) => out.push(Object.assign({ g, id }, o, { h: fp(JSON.stringify(o)) }));
  for (const g of [2, 3, 4, 5, 6]) for (const d of ['data', 'data/en']) {
    const dir = `grade${g}-learning/${d}`; if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
      const D = JSON.parse(read(dir + '/' + f)), G = `כיתה ${' אבגדהו'[g]}׳ ${f.replace(/^data_|\.json$/g, '')}${d === 'data' ? '' : ' באנגלית'}`;
      for (const t in D) {
        (D[t].questions || []).forEach((q, i) => add(G, t + ' ' + i, { q: q.q, o: q.opts, a: q.a, e: q.exp, p: typeof q.psg === 'number' ? (D[t].passages || [])[q.psg] : q.psg }));
        for (const k of ['learn', 'sum', 'prep', 'tips']) [].concat(D[t][k] || []).forEach((x, i) => add(G, `${t} ${k} ${i}`, { x: typeof x === 'string' ? x : JSON.stringify(x) }));
      }
    }
  }
  for (const b of ['bereshit', 'shemot', 'vayikra', 'bamidbar', 'devarim', 'hagim']) { const D = JSON.parse(read(`moadim/data/${b}.json`)); for (const t in D) { for (const k of 'AB') D[t][k].forEach((x, i) => add('לוח השנה', `${t} ${k}${i}`, { x })); for (const k of 'abc') D[t][k].forEach((q, i) => add('לוח השנה', `${t} ${k}${i}`, { q: q[0], o: q.slice(1, 5), a: 0, e: q[5] })); } }
  const run = (src, name) => new Function(src + ';return ' + name)();
  run(read('grade4-mivdak/index.html').match(/var BANK = \[.*\];?\s*$/m)[0], 'BANK').forEach((q, i) => add('מבדק ד׳', String(i), { q: q.q, o: q.opts, a: q.a, e: q.exp }));
  run(read('dvir-melachim/index.html').match(/const QUESTIONS = \[[\s\S]*?\];\n/)[0], 'QUESTIONS').forEach((q, i) => add('מלכים', String(i), { q: q.q, o: q.o, a: q.a, e: q.e }));
  { const N = require('../grade4-learning/tnufa-text.js'), G = 'תנופה ד׳', ps = q => (q.t ? N.TEXTS[q.t].p.join(' ') : '') + (q.ps || '');
    for (const q of N.Q) if (q.y === 'mc') add(G, q.id, { q: q.q, o: q.o, a: 0, e: q.e, p: ps(q) }); else add(G, q.id, { x: [q.q, ps(q), q.a || q.ok || q.o || '', q.e || q.m].join(' | ') });
    for (const t in N.TEXTS) add(G, 'טקסט ' + t, { x: JSON.stringify(N.TEXTS[t]) }); for (const p in N.LEARN) N.LEARN[p].forEach((s, i) => add(G, `לומדים ${p}${i}`, { x: JSON.stringify(s) })); }
  /* תוכן שכתוב בתוך קוד: כל שורה היא פריט */
  const LINES = { 'אנגלית': 'english/content.js', 'מסלול העברית': 'grade6-hebrew/content.js', 'חידות': 'puzzles/text.js', 'תעלומות ה׳': 'grade5-math/mysteries.js' };
  for (const f of fs.readdirSync('english-boost/content').filter(f => f.endsWith('.json'))) LINES['English Boost ' + f.replace(/^topic-|\.json$/g, '')] = 'english-boost/content/' + f;
  for (const g in LINES) read(LINES[g]).split('\n').forEach((l, i) => { if (/[א-ת]|[a-z] [a-z]+ [a-z]/.test(l) && l.trim().length > 25 && !/^\s*(\/\*|\/\/|\*)/.test(l)) add(g, LINES[g] + ':' + (i + 1), { x: l.trim() }); });
  return out;
}

/* ---------- סימנים לטעות שהקוד יודע לחשוד בהם, ו-Claude מחליט ---------- */
function suspects(list) {
  const S = new Map(), sus = (x, why) => { if (!S.has(x)) S.set(x, why); }, by = new Map(), K = new Map(list.map(x => [x.g + '|' + x.id, x]));
  for (const x of list) {
    if (!x.o) continue; const right = soft(x.o[x.a]);
    const k = x.g + '|' + soft(x.q) + '|' + soft(x.p); if (!by.has(k)) by.set(k, []); by.get(k).push(x);
    /* שאלות על פיסוק וציורים: שם ההבדל הקטן הוא השאלה עצמה */
    if (!/סימן|פסיק|מפוסק|מה חסר/.test(soft(x.q)) && new Set(x.o.map(o => text(o).replace(/[.!?]$/, ''))).size < x.o.length) sus(x, 'שתי אפשרויות כמעט זהות');
    /* ההסבר מצטט תשובה אחרת ולא את המסומנת */
    const e = ' ' + soft(x.e) + ' ', has = o => soft(o).length > 3 && e.includes(' ' + soft(o) + ' ');
    if (x.e && !e.includes(right) && !right.split(' ').some(w => w.length > 2 && e.includes(w.replace(/^[והבלמשכ]/, ''))) && x.o.some((o, i) => i !== x.a && has(o))) sus(x, 'ההסבר מזכיר תשובה אחרת ולא את המסומנת');
    /* אותה שאלה בעברית ובאנגלית: אותו מקום לתשובה הנכונה */
    const he = K.get(x.g.replace(' באנגלית', '') + '|' + x.id); if (he && he !== x && he.o && (he.a !== x.a || he.o.length !== x.o.length)) sus(x, 'התשובה המסומנת שונה מהעברית');
  }
  /* אותה שאלה פעמיים, והתשובה של האחת מופיעה בשנייה כטעות */
  for (const l of by.values()) for (const a of l) for (const b of l) if (a !== b && !a.o.some(o => /<svg/.test(o)) && soft(a.o[a.a]) !== soft(b.o[b.a]) && b.o.some(o => soft(o) === soft(a.o[a.a]))) sus(a, 'אותה שאלה מופיעה עם תשובה אחרת: ' + b.id);
  return S;
}

const load = () => fs.existsSync(LEDGER) ? JSON.parse(read(LEDGER)) : { base: {}, read: {}, count: {} };
const save = L => fs.writeFileSync(LEDGER, JSON.stringify(L, null, 1) + '\n');
const setOf = (o, g) => new Set((o[g] || '').match(new RegExp(`.{${LEN}}`, 'g')) || []);
function state() {
  const L = load(), list = items(), B = {}, R = {}; for (const x of list) { B[x.g] = B[x.g] || setOf(L.base, x.g); R[x.g] = R[x.g] || setOf(L.read, x.g); }
  const S = suspects(list), unread = list.filter(x => !R[x.g].has(x.h));
  return { L, list, S, fresh: unread.filter(x => !B[x.g].has(x.h)), sus: unread.filter(x => B[x.g].has(x.h) && S.has(x)), old: unread.filter(x => B[x.g].has(x.h) && !S.has(x)), done: list.length - unread.length };
}
const show = (x, n, why) => `${n}. [${x.g} · ${x.id}${why ? ' · ' + why : ''}] ` + (x.o ? text(x.q) + (x.p ? ' (קטע: ' + text(x.p).slice(0, 700) + ')' : '') + '\n   ' + x.o.map((o, i) => (i === x.a ? '✔' : '') + text(o)).join(' | ') + (x.e ? '\n   הסבר: ' + text(x.e).slice(0, 260) : '') : text(x.x).slice(0, 700));

function summary() {
  const s = state();
  console.log(`תוכן כתוב: ${s.list.length} פריטים · נקראו דרך הכלי ${s.done} · חדשים או שהשתנו ${s.fresh.length} · חשודים שלא נקראו ${s.sus.length}`);
  const c = Object.entries(s.L.count); const n = c.reduce((a, [, v]) => a + v[0], 0), b = c.reduce((a, [, v]) => a + v[1], 0);
  if (n) console.log(`מדגם אקראי עד היום: ${n} נקראו, ${b} עם טעות.` + (b ? ' להרחיב ב: ' + c.filter(([, v]) => v[1]).map(([g, v]) => `${g} (${v[1]} מתוך ${v[0]})`).join(', ') : ` לפי זה סביר שיש פחות מ־${Math.ceil(300 / n)}% טעויות בתוכן שנדגם.`));
}
if (cmd === 'run') {
  const go = (name, c, a) => new Promise(r => { const p = cp.spawn(c, a); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', k => r({ name, k, o })); });
  const tests = fs.readdirSync('.').filter(d => fs.existsSync(d + '/test')).flatMap(d => fs.readdirSync(d + '/test').filter(f => f.endsWith('.test.js')).map(f => `${d}/test/${f}`));
  Promise.all([go('שאלות', 'node', ['tools/qbank_audit.cjs', rest[0] || '100']), go('מעבדות, חידות, משחקים', 'node', ['--test', ...tests])]).then(rs => {
    let bad = 0;
    for (const r of rs) { if (r.k) bad++; const l = r.o.split('\n').filter(x => /❌|✖|Error/.test(x)); console.log((r.k ? '❌ ' : '✅ ') + r.name + ': ' + (r.name === 'שאלות' ? r.o.trim().split('\n').pop() : `${tests.length} קובצי בדיקה`)); l.slice(0, 15).forEach(x => console.log('   ' + x.slice(0, 300))); if (l.length > 15) console.log(`   ועוד ${l.length - 15}`); }
    summary(); process.exit(bad ? 1 : 0);
  });
} else if (cmd === 'read') {
  const s = state(), only = rest[1] && new RegExp(rest[1]), n = Math.min(+rest[0] || CAP, MAX), rnd = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), pick = [];
  const keep = Math.floor(n / 4);   /* תמיד נשאר מקום למדגם */
  for (const x of s.fresh.slice(0, n - keep)) pick.push({ x, why: 'חדש', k: 'n' });
  for (const x of rnd(s.sus).slice(0, n - keep - pick.length)) pick.push({ x, why: s.S.get(x), k: 's' });
  /* המדגם: מקום אחד לכל מקצוע בתור, ומקצוע שנמצאה בו טעות מקבל פי שלושה */
  const G = {}; rnd(only ? s.old.filter(x => only.test(x.g)) : s.old).forEach(x => (G[x.g] = G[x.g] || []).push(x));
  const order = Object.keys(G).sort((a, b) => ((s.L.count[a] || [0])[0] - (s.L.count[b] || [0])[0]) || Math.random() - .5), hot = g => ((s.L.count[g] || [0, 0])[1] ? 3 : 1);
  while (pick.length < n && order.some(g => G[g].length)) for (const g of order) for (let i = 0; i < hot(g) && G[g].length && pick.length < n; i++) pick.push({ x: G[g].pop(), why: '', k: 'r' });
  pick.forEach((p, i) => console.log(show(p.x, i + 1, p.why)));
  fs.writeFileSync(PICK, JSON.stringify(pick.map(p => ({ g: p.x.g, h: p.x.h, id: p.x.id, k: p.k }))));
  const left = [s.fresh.length - pick.filter(p => p.k === 'n').length, s.sus.length - pick.filter(p => p.k === 's').length];
  console.log(`\nנשארו לקריאה אחרת: ${left[0]} חדשים, ${left[1]} חשודים. עוצרים כאן ומדווחים. אחרי הקריאה: node tools/qa.cjs done [מספרי השאלות עם טעות]`);
} else if (cmd === 'done') {
  const L = load(), P = JSON.parse(read(PICK)), wrong = new Set(rest.map(Number));
  P.forEach((p, i) => { const s = setOf(L.read, p.g); if (!wrong.has(i + 1)) { s.add(p.h); L.read[p.g] = [...s].join(''); }   /* שאלה עם טעות תחזור אחרי התיקון כשאלה חדשה */
    if (p.k === 'r') { const c = L.count[p.g] = L.count[p.g] || [0, 0]; c[0]++; if (wrong.has(i + 1)) c[1]++; } });
  save(L); fs.unlinkSync(PICK); summary();
} else if (cmd === 'full') {
  const L = load(), [g, fixed = '0', t] = rest, mine = items().filter(x => x.g === g && (!t || x.id.startsWith(t + ' ')));
  if (!mine.length) { console.log('אין מקצוע כזה. יש: ' + [...new Set(items().map(x => x.g))].join(', ')); process.exit(2); }
  const s = setOf(L.read, g); mine.forEach(x => s.add(x.h)); L.read[g] = [...s].join('');
  (L.full = L.full || {})[g + (t ? ' · ' + t : '')] = { date: new Date().toISOString().slice(0, 10), items: mine.length, fixed: +fixed }; save(L); summary();
} else if (cmd === 'base') {
  const L = load(); L.base = {}; for (const x of items()) L.base[x.g] = (L.base[x.g] || '') + x.h; save(L); summary();
} else { console.log('run | read [כמה] | done [מספרים] | full [מקצוע] [תיקונים] [נושא] | base'); process.exit(2); }
