/* בודק את התשובות של כל השאלות באתר, גם אלה שנוצרות בקוד בזמן התרגול (27/12/2026).
   נולד מתקלה: "איך קוראים את המספר 500,000?" הציגה "חמש מאות אלף" שלוש פעמים, עם גרשיים בסוף, וסימנה שתיים מהן כטעות.
   לכל שאלה: אין שתי תשובות שנראות או שוות אותו דבר, התשובה הנכונה מופיעה פעם אחת, יש לפחות שתי אפשרויות,
   אין טקסט שבור (undefined, NaN), ובתרגיל "חשבו: … = ?" התשובה מחושבת מחדש כאן.
   הרצה: node tools/qbank_audit.cjs [כמה שאלות לכל נושא ורמה, ברירת מחדל 150]. רץ גם מתוך tools/check.py ומתוך tools/qa.cjs. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
process.chdir(path.join(__dirname, '..'));
const N = +process.argv[2] || 150, read = f => fs.readFileSync(f, 'utf8');
const bad = new Map(), count = {}; let total = 0;
function fail(where, what, q) { const k = where + ' · ' + what; if (!bad.has(k)) bad.set(k, { n: 0, ex: q }); bad.get(k).n++; }

/* ---------- מה הילד רואה ---------- */
const strip = s => String(s).replace(/<\/?(?:br|div|p|li|ul|ol|tr|td|th|table)\b[^>]*>/g, ' ; ').replace(/<sup>([^<]*)<\/sup>⁄<sub>([^<]*)<\/sub>/g, ' $1/$2 ')
  .replace(/<span class="frac"><span class="top">([^<]*)<\/span><span class="bot">([^<]*)<\/span><\/span>/g, ' $1/$2 ')
  .replace(/<svg.*?<\/svg>/gs, m => '{' + m + '}').replace(/<(?!svg|\/svg)(?![^>]*\{)[^>]*>/g, m => /^<(rect|circle|path|line|polygon|text|g|ellipse|img)/.test(m) ? m : '')
  .replace(/&nbsp;/g, ' ').replace(/[\u2066-\u2069\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
/* זהה עד כדי גרשיים שנוספו בסוף. גרש באנגלית (horses') הוא תשובה אחרת */
const look = s => strip(s).replace(/([׳״]+|’\d*)$/, '').trim();
/* ערך של תשובה שהיא מספר: 1/2 = 2/4, 0.5 = 0.50 */
function val(s) {
  s = strip(s).replace(/,(?=\d{3})/g, '').replace(/ ו־(?=\d)/, ' ');
  const u = (s.match(/^[\d./ −-]+(.*)$/) || [, null])[1]; if (u === null) return null;
  let m = s.slice(0, s.length - u.length).trim().replace('−', '-'), r;
  if ((r = m.match(/^(-?\d+) (\d+)\/(\d+)$/))) r = +r[1] + r[2] / r[3]; else if ((r = m.match(/^(-?\d+)\/(\d+)$/))) r = r[1] / r[2]; else if (/^-?\d+(\.\d+)?$/.test(m)) r = +m; else return null;
  return r.toFixed(9) + '|' + u.trim();
}
/* שאלות על הצורה של המספר: שם שני ערכים שווים הם באמת שתי תשובות */
const FORM = /צמצ|מצומצ|הרחב|שבר מדומה|מספר מעורב|איך כותבים|simplif|simplest|lowest|expand|improper|mixed number|How do you write/i;

/* מחשב תרגיל כתוב. null אם זה לא תרגיל */
function ev(e) {
  e = e.replace(/,(?=\d{3})/g, '').replace(/(\d+) (\d+\/\d+)/g, '($1+$2)').replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/−/g, '-').replace(/×/g, '*').replace(/[÷:]/g, '/').replace(/²/g, '**2').replace(/³/g, '**3').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)').trim();
  if (!/^[\d.()+\-*/ ]+$/.test(e) || !/\d/.test(e)) return null;
  try { const v = Function('return (' + e + ')')(); return typeof v === 'number' && isFinite(v) ? v : null; } catch (_) { return null; }
}
const memo = new Map();
/* כל "… = …" במספרים בתוך טקסט חייב להיות נכון */
function eqs(t) {
  t = strip(t); if (!t.includes('=')) return []; if (memo.has(t)) return memo.get(t);
  const out = [];
  for (const m of t.matchAll(/(?:[\d(][\d.,/ ()+\-−×÷²³%]*)(?:= ?[\d(][\d.,/ ()+\-−×÷²³%]*)+/g)) {
    if (/[+\-−×÷*/^=:°√□?_]\s*$/.test(t.slice(0, m.index)) || /^(\s*[+\-−×÷*/^:□?_°√]|[a-z])/.test(t.slice(m.index + m[0].length))) continue;
    /* '4 ועוד 2/5 = …' מתחיל במילים, ו'49 ÷ 9 = 5 ושארית 4' או '= 250 אלפים' ממשיך במילים */
    if (/(ועוד|פחות|ו־|ו|and|minus|plus|less|times|of)\s*$/.test(t.slice(0, m.index)) || /^,?\s*(ו?השארית|ושארית|שארית|with|remainder|r\b|[א-תa-z]{2,})/i.test(t.slice(m.index + m[0].length))) continue;
    const v = m[0].split('=').map(x => ev(x.trim().replace(/[.,]+$/, '').replace(/^\((?!.*\))|(?<!\(.*)\)$/g, '')));
    if (v.every(x => x !== null) && v.some(x => Math.abs(x - v[0]) > 1e-6)) out.push(m[0].trim());
  }
  if (memo.size < 60000) memo.set(t, out); return out;
}
function calc(where, text, q, ex) {
  const m = strip(text).match(/(?:^|[:?] ?)([\d.,/ ()+\-−×÷:]+)= ?[?□_]*\s*$/); if (!m) return;
  const e = m[1].replace(/^[: ]+/, ''), x = /[+−×÷:-]/.test(e) ? ev(e) : null, a = val(q.ans);
  if (x !== null && a && !/שארית|remainder/.test(text) && Math.abs(x - parseFloat(a)) > 1e-6) fail(where, 'חישוב לא נכון', e + ' = ' + x + ' · ' + ex());
}
function check(where, q) {
  if (global.QBANK_HOOK) return global.QBANK_HOOK(where, q);
  if (!q) return; total++; count[where.split(' · ')[0]] = (count[where.split(' · ')[0]] || 0) + 1;
  const text = q.text || q.prompt || q.q || '', all = [text, q.why, q.hint, q.explain, q.exp].concat(q.steps || [], q.opts || []).filter(x => typeof x === 'string');
  const ex = () => strip(text).slice(0, 110) + ' ← ' + (q.opts || []).map(o => strip(o).slice(0, 40)).join(' | ') + ' (נכון: ' + strip(q.ans).slice(0, 40) + ')';
  for (const s of all) if (/undefined|\bNaN\b|\[object|Infinity|\bnull\b/.test(s)) { fail(where, 'טקסט שבור', strip(s).slice(0, 160)); break; }
  for (const t of [text].concat(all)) eqs(t).forEach(e => fail(where, 'שוויון לא נכון בטקסט', e + ' · ' + strip(t).slice(0, 140) + ' · ' + strip(text).slice(0, 80)));
  if (q.open && q.open.n) q = Object.assign({}, q, { opts: null, ans: q.open.n + '/' + q.open.d });
  else if (typeof q.ans === 'number') q = Object.assign({}, q, { ans: String(/^dec-/.test(q.type) ? q.ans / 1000 : q.ans) });
  calc(where, text, q, ex);
  if (!Array.isArray(q.opts) || !q.opts.length) return;
  if (q.opts.length < 2) fail(where, 'אפשרות אחת בלבד', ex());
  if (q.opts.filter(o => o === q.ans).length !== 1) fail(where, 'התשובה הנכונה לא מופיעה בדיוק פעם אחת', ex());
  if (q.opts.some(o => !strip(o))) fail(where, 'אפשרות ריקה', ex());
  if (new Set(q.opts.map(look)).size < q.opts.length) fail(where, 'תשובות שנראות אותו דבר', ex());
  else if (!/סימן|פיסוק|מפוסק|פסיק|נקודה|מה חסר|דיבור ישיר|punctuat|comma/.test(text) && !q.opts.some(o => /<svg/.test(o)) && new Set(q.opts.map(o => look(o).replace(/[.!?]$/, ''))).size < q.opts.length) fail(where, 'תשובות ששונות רק בנקודה בסוף', ex());
  else if (!FORM.test(strip(text))) { const v = q.opts.map(val), a = val(q.ans); if (a && v.filter(x => x === a).length > 1) fail(where, 'שתי תשובות עם אותו ערך', ex()); }
  /* אפשרויות שהן תרגילים: רק אחת נותנת את התוצאה */
  const E = q.opts.map(o => /[+−×÷]/.test(strip(o)) ? ev(strip(o)) : null), r = E[q.opts.indexOf(q.ans)];
  if (r !== null && !/נוח|ראשוני|קודם|easiest|prime|first/.test(text) && E.filter(x => x !== null && Math.abs(x - r) < 1e-9).length > 1) fail(where, 'שני תרגילים עם אותה תוצאה', ex());
}

/* ---------- טוענים את הקוד בלי דף ---------- */
function world(mode, files) {
  const el = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : el(), set: () => true, apply: () => el() });
  const c = { console, setTimeout: () => 0, clearTimeout() { }, __TRMODE: mode, localStorage: { getItem: () => null, setItem() { } }, document: el(), navigator: {}, location: { hash: '', search: '' }, addEventListener() { } };
  c.window = c; c.globalThis = c; vm.createContext(c);
  for (const f of files) vm.runInContext(typeof f === 'string' ? read(f) : f.code, c, { filename: f.name || f });
  return c;
}
const get = (c, e) => vm.runInContext(e, c);
const cut = (f, a, b) => { const s = read(f), i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('qbank_audit: לא נמצא הקטע ב-' + f); return { code: s.slice(i, j), name: f }; };
const plain = (s, n, f) => { for (let i = 0; i < n; i++) f(i); };

const TR = 'shared/tr.js', MWs = ['shared/mathwidgets.js', 'shared/mathwidgets6.js', 'shared/mathwidgets5.js'];
const PATHS = {
  'מסלול ג׳': [3, [TR, 'grade6-path/gen-fr.js', 'grade5-math/gen-num.js', 'grade5-math/gen-geo.js', 'grade3-math/gen3.js', ...MWs, 'grade3-math/tools3.js', 'shared/think.js', 'grade3-math/course.js']],
  'מסלול ד׳': [4, [TR, 'grade4-math-test/gen.js', 'shared/mathwidgets.js', 'shared/think.js', 'grade4-path/course.js']],
  'מסלול ה׳': [5, [TR, 'grade6-path/gen-fr.js', 'grade5-math/gen-num.js', 'grade5-math/gen-geo.js', ...MWs, 'grade5-math/tools5.js', 'shared/think.js', 'grade5-math/course.js']],
  'מסלול ו׳': [6, [TR, 'grade6-path/gen-fr.js', 'grade6-path/gen-prep.js', 'grade6-path/gen-hub.js', 'shared/mathwidgets.js', 'shared/mathwidgets6.js', 'shared/think.js', 'grade6-path/course.js']],
};
for (const mode of ['he', 'en']) {
  const T = mode === 'en' ? ' באנגלית' : '';
  for (const [name, [g, files]] of Object.entries(PATHS)) {
    const c = world(mode, files); c.G = g; const co = get(c, 'THINK.attach(COURSE, G)');
    for (const s of co.stations) for (const L of [1, 2, 3]) for (let i = 0; i < N; i++) {
      let q; try { q = s.gen(L); } catch (e) { fail(name + T + ' · ' + s.id, 'המחולל נפל', e.message); continue; }
      if (!q) { fail(name + T + ' · ' + s.id, 'המחולל לא החזיר שאלה', 'רמה ' + L); continue; }
      check(name + T + ' · ' + s.id + ' רמה ' + L, q); if (s.think && L === 3) check(name + T + ' · ' + s.id + ' חשיבה', s.think());
    }
    const MW = get(c, 'window.MW'); for (const t of MW.types) if (t !== 'keypad') for (const L of [1, 2, 3]) for (let i = 0; i < N / 3; i++) { let q; try { q = MW.make(t, L); } catch (e) { fail(name + T + ' · כלי ' + t, 'המחולל נפל', e.message); continue; } check(name + T + ' · כלי ' + t, q); }
  }
  const kit = (name, c, expr) => { const TT = get(c, expr); for (const t of TT) for (const L of [1, 2, 3]) for (let i = 0; i < N; i++) { let q; try { q = t.bankDraw ? t.bankDraw(i) : t.gen(L); } catch (e) { fail(name + T + ' · ' + t.id, 'המחולל נפל', e.message); continue; } if (q && !q.open) check(name + T + ' · ' + t.id, q); } };
  if (mode === 'he') kit('כיתה ב׳', world(mode, ['grade2-math/gen2.js', 'grade2-math/gen2b.js']), 'TOPICS');
  kit('ערכת ד׳', world(mode, [TR, 'grade4-math-test/gen.js']), 'TOPICS');
  kit('ערכת שברים ו׳', world(mode, [TR, cut('math-test-fractions/index.html', 'const TR_=globalThis.TR||', '\nconst BANK_N=')]), 'TOPICS');
  kit('ערכת הכנה ו׳', world(mode, [TR, cut('math-test-prep/index.html', 'const TR_=globalThis.TR||', '\nconst BANKS={};')]), 'TOPICS');
  { const c = world(mode, [TR, 'grade1-learning/gen1.js']); const k = Object.keys(c).find(k => c[k] && c[k].stations); for (const s of c[k].stations) for (const L of [1, 2, 3]) for (let i = 0; i < N; i++) check('דפים א׳' + T + ' · ' + s.id, s.gen(L)); }
  for (const g of [4, 6]) {
    const pre = mode === 'en' ? `var localStorage={getItem:function(){return 'en'},setItem(){}};` : '';
    const src = cut(`grade${g}-learning/index.html`, g === 4 ? 'function tr(he,en){if(G4EN)' : 'const G6EN=', '\n// ================= booklets / page-range / cumulative');
    const c = world(mode, [{ code: pre + (g === 4 ? `function shuffled(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a.sort(function(){return Math.random()-.5})}var G4EN=${mode === 'en'},G4MODE='${mode}',_ENM=new Map(),_STAT=[],_statDone=true;` : '') + src.code, name: src.name }]);
    const lists = get(c, g === 4 ? '[].concat(TOPICS10,TOPICS11,TOPICS12,TOPICS_GEO,TOPICS_FRAC,TOPICS_TESTPREP)' : 'TOPIC_DEFS.concat(TOPICS17,TOPICS18)');
    for (const d of lists) for (const b of get(c, 'buildBank')(d).flat()) check(`מרכז ${g}${T} · ${d.id} · ${b.gen}`, { text: b.text, opts: b.options, ans: b.answer, explain: b.explain });
  }
}
/* ---------- מאגרים כתובים ---------- */
const st = (w, text, opts, a, more) => check(w, Object.assign({ text, opts, ans: opts[a] }, more));
for (const g of [2, 3, 4, 5, 6]) for (const d of ['data', 'data/en']) { const dir = `grade${g}-learning/${d}`; if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) { const D = JSON.parse(read(dir + '/' + f)); for (const id in D) for (const q of (D[id] && D[id].questions) || []) if (q.opts || q.options) st(dir + '/' + f + ' · ' + id, q.q, q.opts || q.options, q.a, { exp: q.exp }); } }
{ const c = {}; vm.createContext(c); vm.runInContext(read('grade4-mivdak/index.html').match(/var BANK = \[.*\];?\s*$/m)[0], c); for (const q of c.BANK) st('מבדק ד׳ · ' + q.tag, q.q, q.opts, q.a, { exp: q.exp });
  vm.runInContext(read('dvir-melachim/index.html').match(/const QUESTIONS = \[[\s\S]*?\];\n/)[0].replace('const', 'var'), c); for (const q of c.QUESTIONS) st('מלכים · ' + q.c, q.q, q.o, q.a); }

/* ---------- כיתה א׳: כל שיעור, כולל שאלות הקשבה ---------- */
/* מה שנשמע אותו דבר לילד: ט=ת, כּ=ק, א=ע, וקמץ=פתח, שווא=סגול. נכתב כאן בלי להסתמך על הקוד של הדף. בוחנים רק תאומים ברורים */
const bare = s => s.replace(/[\u0591-\u05c7]/g, ''), HL = { 'ק': 'כ', 'ט': 'ת', 'ע': 'א' }, HV = { '\u05b8': '\u05b7', '\u05b5': '\u05b6', '\u05b0': '\u05b6' };
const heard = s => { const l = bare(s)[0], v = (s.match(/[\u05b0-\u05bb]/) || [''])[0]; return (HL[l] || l) + (HV[v] || v); };
{
  const c = world('he', []), h = read('grade1-learning/index.html'), SKIP = /shared\/|^http|train\.js|story\.js/;
  Object.assign(c, { setInterval: () => 0, clearInterval() { }, requestAnimationFrame: () => 0, scrollTo() { }, matchMedia: () => ({ matches: false, addEventListener() { } }), fetch: () => new Promise(() => { }) });
  c.localStorage.removeItem = () => { }; c.Audio = c.Image = function () { };
  for (const m of h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    const s = (m[1].match(/src="([^"?]+)/) || [])[1]; if (s && SKIP.test(s)) continue;
    try { vm.runInContext(s ? read('grade1-learning/' + s) : m[2], c, { timeout: 9000 }); } catch (e) { if (/genQuestions|DATA\b/.test(s ? '' : m[2]) || s) fail('כיתה א׳', 'הקוד לא נטען', (s || 'בתוך הדף') + ' ' + e.message); }
  }
  const pages = get(c, 'DATA.PAGES'), gen = get(c, 'genQuestions');
  pages.forEach((pg, i) => { for (let k = 0; k < N / 2; k++) for (const q of gen(i, !pg.math && k % 10 === 9)) {
    const w = 'כיתה א׳ · ' + pg.id + ' · ' + String(q.inst || q.act).replace('|', ' '), o = q.options, ex = () => 'שמע: ' + q.audio + ' · ' + strip(q.promptHtml || '') + ' ← ' + o.join(' | ') + ' (נכון: ' + q.correct + ')';
    check(w, { text: strip(q.promptHtml || '') + ' ' + (q.text || ''), opts: o && o.map(String), ans: String(q.correct) });
    if (!o) { if (q.act === 'join') { if (q.ls.some(l => l !== q.L && heard(l) === heard(q.L)) || new Set(q.ls).size < q.ls.length || new Set(q.vs).size < q.vs.length) fail(w, 'שתי אותיות שנשמעות אותו דבר', q.L + ' ← ' + q.ls); } continue; }
    if (/^(snd|syl)$/.test(q.type) || q.inst === 'inst|first') if (o.filter(x => heard(x) === heard(q.correct)).length > 1) fail(w, 'שתי תשובות שנשמעות אותו דבר', ex());
  } });
}

/* ---------- מסלול העברית, כיתה ו׳ ---------- */
for (const mode of ['he', 'en']) {
  const c = world(mode, [TR, 'shared/mathwidgets.js', 'grade6-hebrew/content.js', 'grade6-hebrew/tools.js', 'grade6-hebrew/course.js']);
  for (const s of get(c, 'COURSE').stations) for (const L of [1, 2, 3]) for (let i = 0; i < N; i++) {
    const q = s.gen(L), w = 'מסלול העברית' + (mode === 'en' ? ' באנגלית' : '') + ' · ' + s.id + ' · ' + q.type, uniq = (a, what) => { if (a && new Set(a).size < a.length) fail(w, what, a.join(' | ')); };
    check(w, { text: q.prompt, why: q.why, hint: q.hint, steps: q.steps, opts: q.ui === 'fill' ? q.opts : null, ans: q.ui === 'fill' ? q.opts[q.ans] : '' });
    uniq(q.left, 'זוגות: פריט כפול'); uniq(q.right, 'זוגות: שתי תשובות זהות'); uniq(q.items, 'מיון: מילה כפולה');
    if (q.ui === 'tap' && (!q.ans.length || q.ans.some(a => !q.words[a]) || !q.multi && q.ans.length !== 1)) fail(w, 'אין תשובה אחת ברורה', q.prompt + ' ' + q.words.join(' '));
    if (q.ui === 'sort' && (q.ans.length !== q.items.length || q.ans.some(a => !q.bins[a]))) fail(w, 'מיון שבור', q.items.join(' '));
    if (q.ui === 'spell') q.rows.forEach((r, k) => { if (new Set(r[2]).size < 2 || !r[2].includes(q.ans[k])) fail(w, 'אות חסרה: אפשרויות שבורות', JSON.stringify(r)); });
  }
}

/* ---------- אנגלית ---------- */
{
  const R = require('../english/rules.js'), U = require('../english/content.js').UNITS;
  const HOMO = 'two too to;sun son;right write;eight ate;see sea;blue blew;hear here;eye i;pair pear;meet meat;flour flower;week weak;buy by bye;our hour;one won;no know;their there;four for;nose knows;tail tale;hair hare;weather whether;plane plain;road rode;new knew;night knight;wood would;bear bare;be bee;mail male;aunt ant'.split(';').map(x => x.split(' '));
  const hw = w => { const i = HOMO.findIndex(g => g.includes(String(w).toLowerCase())); return i < 0 ? String(w) : '#' + i; };
  /* הצליל הראשון: c ו־k נשמעות אותו דבר, ph כמו f */
  const s1 = w => w.toLowerCase().replace(/^(kn|gn)/, 'n').replace(/^wr/, 'r').replace(/^ph/, 'f').replace(/^(c(?![eihy])|q|k)/, 'k').replace(/^c(?=[eiy])/, 's').replace(/^(sh|ch|th).*/, '$1#').replace(/^([a-z]).*#?$/, (m, a) => m.endsWith('#') ? m : a);
  const s = R.fresh(1);
  U.forEach(u => { for (const age of ['a', 'b', 'c']) for (let st = 0; st < 3; st++) for (let k = 0; k < N / 15; k++) {
    R.unitOf(s, u).s = st; u.w.forEach(w => { s.w[w.en] = { b: k % 6, d: 0, n: 1, x: 0 }; });
    for (const q of R.session(s, u, age, 100).concat(R.probe(u, 8, age))) {
      const w = 'אנגלית · ' + u.id + ' · ' + q.t; if (q.kind !== 'choice') { total++; continue; }
      check(w, { text: (q.ask || '') + ' ' + (q.line || q.say || ''), opts: q.opts, ans: q.opts[q.a] });
      if (q.big === 'ear' && q.optKind === 'en' && q.opts.filter(o => hw(o) === hw(q.opts[q.a])).length > 1) fail(w, 'שתי מילים שנשמעות אותו דבר', q.opts.join(' | '));
      if (q.t === 'fs' && q.names.filter(n => s1(n.en) === s1(q.say)).length !== 1) fail(w, 'צליל ראשון: לא בדיוק תשובה אחת', q.say + ' ← ' + q.names.map(n => n.en).join(' | '));
    }
  } });
}

/* ---------- חידות (הפתרון עצמו נבדק ב-puzzles/test) ---------- */
{ const P = require('../puzzles/logic.js'); require('../puzzles/text.js');
  for (const g of [1, 2, 3, 4, 5, 6]) for (const [id] of P.TOPICS[g]) for (let L = 0; L < 3; L++) for (let i = 0; i < N / 3; i++) { const p = P.make(g, id, L, i); check('חידות ' + g + ' · ' + id, { text: p.q, opts: p.type === 'pick' ? p.opts : null, ans: p.type === 'pick' ? p.ans : '', steps: p.steps, hint: (p.hints || []).join(' ') }); } }

if (global.QBANK_HOOK) return;   /* tools/hint_audit.cjs רק לוקח מכאן את השאלות */
for (const [k, v] of bad) console.log(`❌ ${k} (${v.n}): ${v.ex}`);
console.log(`${total} שאלות נבדקו · ${bad.size} סוגי כשל`);
if (process.argv.includes('--count')) console.log(count);
process.exit(bad.size ? 1 : 0);
