/* כפל, חילוק, צורות ומדידה: פותרים כל שאלה במאגר מחדש, רק ממה שהילד רואה (הטקסט והציור), בלי להשתמש במחולל. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8'), h = rd('index.html'), w = {};
vm.runInNewContext(rd('gen2.js') + '\n' + rd('gen2b.js') + '\n' + h.slice(h.indexOf('function buildBank'), h.indexOf('const BANKS={}')) + 'window.T=TOPICS;window.B={};TOPICS.forEach((t,i)=>{window.B[t.id]=buildBank(t,2000+i*7919);});', { window: w });
const txt = s => String(s).replace(/<[^>]*>/g, '').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '').replace(/\s+/g, ' ').trim(), nums = s => (s.match(/\d+/g) || []).map(Number), cnt = (s, re) => (s.match(re) || []).length;
const calc = s => { const e = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); return /^\s*\d+(\s*[+*\/-]\s*\d+)*\s*$/.test(e) ? Function('return ' + e)() : NaN; };
const NAME = { משולש: 3, משולשים: 3, מרובע: 4, מרובעים: 4, מחומש: 5, מחומשים: 5, משושה: 6, משושים: 6 }, HOUR = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת־עשרה', 'שתים־עשרה'];
const clock = (h, m) => ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0');
/* מחזיר את התשובה, או פונקציה שבודקת אפשרות */
function solve(q) {
  const t = txt(q.text), v = q.viz, n = nums(t); let m;
  if (/(כמה נקודות|כמה עיגולים)/.test(t)) return cnt(v, /class="dot"/g);
  if (/^איזה תרגיל כפל מתאים/.test(t)) { const x = nums(t); return o => { const y = nums(o); return /×/.test(o) && y[0] === x.length && y[1] === x[0]; }; }
  if (/^איזה תרגיל חיבור מתאים/.test(t)) return o => { const y = nums(o); return y.length === n[0] && y.every(k => k === n[1]); };
  if (m = t.match(/(?:^כמה זה|\. כמה זה) ([\d ×÷]+)\?/)) return calc(m[1]);
  if (m = t.match(/^איזה מספר חסר\? (.+)$/)) return o => calc(m[1].split('=')[0].replace('___', o)) === +m[1].split('=')[1];
  if (/^באיזה תרגיל/.test(t)) return (o, all) => { const c = all.map(calc).filter(x => !isNaN(x)); return c.length === 2 && c[0] !== c[1] && calc(o) === Math.max(...c); };
  if (/^מחלקים|^יש \d+ כדורים/.test(t)) return n[0] / n[1];
  if (m = t.match(/חצי מ־(\d+)/)) return m[1] / 2;
  if (/^איזה תרגיל מתאים/.test(t)) return o => o === (/מחלקים/.test(t) ? `${n[0]} ÷ ${n[1]}` : `${n[0]} × ${n[1]}`);
  if (/חברים מחלקים/.test(t)) return n[1] / n[0];
  if (/המחיר של כל/.test(t)) return n[0] * n[1];
  if (/ובכל /.test(t)) return n[0] * n[1] + (n[2] || 0);
  if (/^כמה (צלעות|קודקודים .*) יש לצורה/.test(t)) return v.match(/points="([^"]+)"/)[1].split(' ').length;
  if (/^איך קוראים לצורה/.test(t)) return o => NAME[o] === v.match(/points="([^"]+)"/)[1].split(' ').length;
  if (/^כמה צלעות יש ביחד/.test(t)) { let s = 0; t.replace(/(\d+) ([א-ת]+ים)/g, (_, k, w) => { s += k * NAME[w]; }); if (m = t.match(/ ול([א-ת]+) אחד/)) s += NAME[m[1]]; return s; }
  if (/אורך הפס/.test(t)) { const b = v.match(/<rect x="([\d.]+)" y="14" width="([\d.]+)"/), wd = +b[2]; A.equal(+v.match(/data-from="(\d+)"/)[1], (b[1] - 14) / 24); return wd / 24; }
  if (/^סרט אחד/.test(t)) return /יחד/.test(t) ? n[0] + n[1] : n[0] - n[1];
  if (/חתכו/.test(t)) return n[0] - n[1];
  if (/^בריבוע כל צלע/.test(t)) return n[0] * 4;
  if (/^במלבן צלע אחת/.test(t)) return 2 * (n[0] + n[1]);
  if (/^מה השעה בשעון/.test(t)) { const mm = v.match(/data-m="(\d+)"/)[1] / 6, H = +v.match(/data-h="([\d.]+)"/)[1]; A.equal((H % 30) * 2, mm); return clock(Math.floor(H / 30) || 12, mm); }
  if (m = t.match(/^איך כותבים במספרים את השעה (\S+) (\S+)\?/)) return clock(HOUR.indexOf(m[1]), { בדיוק: 0, ורבע: 15, וחצי: 30 }[m[2]]);
  if (/^המחוג הקצר על/.test(t)) return clock(n[0], 0); if (/^המחוג הקצר באמצע/.test(t)) { A.equal(n[1], n[0] % 12 + 1); return clock(n[0], 30); }
  if (/^עכשיו/.test(t)) return clock(n[0] + n[2], n[1]);
  if (/^כמה שקלים יש כאן/.test(t)) return [...v.matchAll(/data-v="(\d+)"/g)].reduce((s, x) => s + +x[1], 0);
  if (/עודף/.test(t)) return n[1] - n[0];
  if (/^כמה מטבעות של/.test(t)) return n[1] / n[0];
  return null;
}
/* שאלות ידע: נבדקות ביד מול הרשימה הזאת, שנכתבה בנפרד מהמחולל */
const FACT = { 'כמה דקות יש בשעה?': '60', 'כמה דקות יש בחצי שעה?': '30', 'כמה דקות יש ברבע שעה?': '15', 'כמה שעות יש ביממה (יום ולילה)?': '24', 'כמה ימים יש בשבוע?': '7', 'כמה ימים יש בשבועיים?': '14', 'לאן מצביע המחוג הארוך בשעה עגולה?': 'אל 12', 'לאן מצביע המחוג הארוך בחצי שעה?': 'אל 6',
  'כמה פאות יש לקובייה?': '6', 'כמה קודקודים יש לקובייה?': '8', 'איזו צורה היא בלי צלעות ובלי קודקודים?': 'עיגול', 'לאיזו צורה יש 4 צלעות שוות ו־4 זוויות ישרות?': 'ריבוע', 'במלבן, אילו צלעות תמיד שוות באורך?': 'הצלעות שזו מול זו', 'איזה גוף דומה לקובייה של משחק?': 'קובייה', 'איזה גוף דומה לכדור רגל?': 'כדור', 'איזה גוף דומה לפחית שתייה?': 'גליל', 'איזה גוף דומה לגביע גלידה?': 'חרוט', 'איזה גוף דומה לקופסת נעליים?': 'תיבה', 'איזה גוף תמיד מתגלגל, איך שלא שמים אותו?': 'כדור', 'איזה גוף לא יכול להתגלגל?': 'קובייה', 'מה הצורה של כל פאה בקובייה?': 'ריבוע', 'מקפלים ריבוע מפינה לפינה הנגדית. איזו צורה מתקבלת?': 'משולש', 'חותכים ריבוע באמצע, בקו שמקביל לצלע. אילו צורות מתקבלות?': 'שני מלבנים' };
const BIG = ['חדר', 'אוטובוס', 'מגרש כדורסל', 'מסדרון בית הספר', 'בריכת שחייה'], SMALL = ['עיפרון', 'מחק', 'ספר', 'כף יד', 'מפתח'];
const more = w.T.filter(t => t.part >= 4);
test('8 נושאים חדשים, 150 שאלות שונות בכל אחד, ושום מאגר ישן לא השתנה', () => { A.equal(more.length, 8); more.forEach(t => { A.equal(w.B[t.id].length, 150, t.id); [1, 2, 3].forEach(L => A.equal(w.B[t.id].filter(q => q.lvl === L).length, 50)); });
  const old = {}; vm.runInNewContext(rd('gen2.js') + '\n' + h.slice(h.indexOf('function buildBank'), h.indexOf('const BANKS={}')) + 'window.B={};TOPICS.forEach((t,i)=>{window.B[t.id]=buildBank(t,2000+i*7919);});', { window: old }); for (const id in old.B) A.equal(JSON.stringify(old.B[id]), JSON.stringify(w.B[id]), id); });
test('כל שאלה נפתרת מחדש: תשובה אחת נכונה, והיא זו שמסומנת', () => { let n = 0; for (const t of more) for (const q of w.B[t.id]) {
  const s = txt(q.text), O = q.opts.map(txt), a = txt(q.ans), id = t.id + ' · ' + s + ' · ' + O.join(' | '); let f = solve(q), m;
  if (FACT[s]) f = FACT[s]; if (m = s.match(/למדוד אורך של (.+)\?/)) { A.ok(BIG.includes(m[1]) || SMALL.includes(m[1])); f = BIG.includes(m[1]) ? 'במטרים' : 'בסנטימטרים'; }
  A.ok(f !== null, 'אין פתרון: ' + id); const good = O.filter(o => typeof f === 'function' ? f(o, O) : o === String(f)); A.deepEqual([...good], [a], id); A.equal(new Set(O).size, O.length, id); A.ok(O.length >= 3, id); n++; } A.equal(n, 1200); });
test('כל שוויון בהסבר ובשלבים נכון, ואין מספר שלילי או מעל 100', () => { for (const t of more) for (const q of w.B[t.id]) for (const s of [q.why, ...q.steps]) { const x = txt(s); (x.match(/[\d ×÷+−]+=[\d ×÷+−=]+/g) || []).forEach(e => { const p = e.split('=').map(y => y.trim()).filter(Boolean); const c = p.map(calc).filter(k => !isNaN(k)); if (c.length > 1) A.equal(new Set(c).size, 1, t.id + ': ' + x); }); A.ok(nums(x).every(k => k <= 100), x); A.ok(!/undefined|NaN/.test(x + q.hint)); } });
