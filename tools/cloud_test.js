/* בדיקת שמירה בענן עם שני מכשירים וענן מדומה בזיכרון. הרצה: node tools/cloud_test.js [קובץ cloud.js אחר] */
'use strict';
const fs0 = require('fs'), vm = require('vm'), path = require('path');
let src = fs0.readFileSync(process.argv[2] || path.join(__dirname, '../shared/cloud.js'), 'utf8');
const re = /await Promise\.all\(\[\s*import\([\s\S]*?firestore-lite\.js'\)\]\)/;
if (!re.test(src)) throw new Error('connect() changed: update the test');
src = src.replace(re, '__sdk');
const wait = ms => new Promise(r => setTimeout(r, ms));
let skew = 0, reads = 0;
class Cloud { constructor() { this.m = new Map(); this.down = false; this.bad = null; this.slow = 0; }
  sdk() { const T = this; const chk = () => { if (T.down) throw new Error('unavailable'); };
    const F = { getFirestore: () => 1, collection: (d, ...p) => p.join('/'), doc: (c, ...p) => (typeof c === 'string' ? [c, ...p] : p).join('/'),
      getDocs: async c => { chk(); const l = [...T.m].filter(([k]) => k.startsWith(c + '/')); reads += l.length; return { empty: !l.length, forEach: f => l.forEach(([k, v]) => f({ id: k.slice(c.length + 1), data: () => v })) }; },
      getDoc: async k => { chk(); reads++; const v = T.m.get(k); return { exists: () => !!v, data: () => v }; }, setDoc: async (k, v) => { chk(); T.m.set(k, v); },
      writeBatch: () => { const o = []; return { set: (k, v) => o.push([k, v]), delete: k => o.push([k]), commit: async () => { chk(); await wait(T.slow); if (T.bad && o.some(([k]) => k.endsWith(T.bad))) throw new Error('invalid'); o.forEach(([k, v]) => v ? T.m.set(k, v) : T.m.delete(k)); } }; } };
    return [{ initializeApp: () => 1 }, { getAuth: () => ({ currentUser: 1 }) }, F]; } }
class Device { constructor(cloud, skewMs) { this.cloud = cloud; this.skew = skewMs || 0; this.online = true; class Storage { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; } }
    Storage.prototype.setItem = function (k, v) { this[k] = String(v); }; Storage.prototype.removeItem = function (k) { delete this[k]; };
    this.S = Storage; this.clean = [Storage.prototype.setItem, Storage.prototype.removeItem]; this.ls = new Storage(); this.ss = new Storage(); }
  get(k) { const v = this.ls.getItem(k); return v && JSON.parse(v); }
  raw(k, v) { this.clean[0].call(this.ls, k, typeof v === 'string' ? v : JSON.stringify(v)); }
  /* פותח דף. cloud=false: דף שלא טוען cloud.js */
  open(p, cloud = true, hash = '') { const D = this, S = this.S; [S.prototype.setItem, S.prototype.removeItem] = this.clean; const on = {};
    const add = (t, f) => (on[t] = on[t] || []).push(f), page = { reloads: 0, set: (k, v) => D.ls.setItem(k, JSON.stringify(v)), del: k => D.ls.removeItem(k), states: [], fire: async t => { (on[t] || []).forEach(f => f()); await wait(60); }, doc: { visibilityState: 'visible', addEventListener: add } };
    if (!cloud) return page;
    class Dt extends Date { constructor(...a) { if (a.length) super(...a); else super(Date.now() + skew + D.skew); } static now() { return Date.now() + skew + D.skew; } }
    const w = { localStorage: this.ls, dispatchEvent: e => { if (e.detail) page.states.push(e.detail.state); }, addEventListener: add };
    vm.runInNewContext('(()=>{' + src + '\n})()', { window: w, localStorage: this.ls, sessionStorage: this.ss, Storage: S, navigator: { get onLine() { return D.online; } }, history: { replaceState() { page.cleaned = true; } }, location: { pathname: p, search: '', hash, origin: 'http://x', reload() { page.reloads++; } }, document: page.doc, addEventListener: add,
      CustomEvent: class { constructor(t, o) { this.detail = o.detail; } }, Event: class {}, crypto: globalThis.crypto, TextEncoder, Date: Dt, setTimeout: (f, ms) => setTimeout(f, ms / 100), clearTimeout, __sdk: this.cloud.sdk() });
    page.api = w.LHCloud; return page; } }
let fails = 0, n = 0;
const J = JSON.stringify, eq = (a, b, m) => { n++; if (J(a) !== J(b)) { fails++; console.log('  ✗ ' + m + '\n      יש: ' + J(a) + '\n      צריך: ' + J(b)); } };
const st = (a, seen) => ({ stars: a, L: 1, upRun: 0, downRun: 0, ok2: 0, seen, correct: seen });
const P = (o, days, review) => ({ v: 1, st: o, review: review || [], days: days || {} });
async function pair(skewB) { const c = new Cloud(), A = new Device(c), B = new Device(c); skew = 0; A.raw('seed', '1'); const h = A.open('/'); await wait(40); B.online = false; const b = B.open('/'); B.online = true; await b.api.claim((await h.api.pair()).code); await wait(40); B.skew = skewB || 0; later(); return { c, A, B, inCloud: k => { const e = [...c.m].find(([x]) => x.endsWith('/' + encodeURIComponent(k))); return e ? (e[1].v === '' ? null : JSON.parse(e[1].v)) : undefined; } }; }
const later = () => { skew += 3600e3; };                                  // שעה עוברת
const T = [];
const test = (name, f) => T.push([name, f]);
const one = P({ a: st([true, false, false], 8) }), two = P({ a: st([true, true, false], 16), b: st([true, false, false], 8) });

test('התקדמות בדף מסלול עולה לענן ומגיעה למכשיר השני', async () => { const { A, B, inCloud } = await pair();
  A.open('/g5/').set('path5V1', one); await wait(80); eq(inCloud('path5V1'), one, 'בענן'); later();
  const p = B.open('/g5/'); await wait(80); eq(B.get('path5V1'), one, 'במכשיר השני'); eq(p.reloads, 1, 'הדף נטען מחדש'); });
test('נתונים שנכתבו בלי cloud.js לא חוזרים אחורה (התקלה מ-12/2026)', async () => { const { A, inCloud } = await pair();
  A.open('/g5/', false).set('path5V1', one); A.open('/'); await wait(80); later();
  A.open('/g5/', false).set('path5V1', two); A.open('/'); await wait(80); eq(A.get('path5V1'), two, 'במכשיר'); eq(inCloud('path5V1'), two, 'בענן'); });
test('נתונים ישנים מלפני התיקון: בענן ישן, במכשיר חדש, בלי שום סימון', async () => { const { A, c, inCloud } = await pair();
  const fam = [...c.m.keys()][0] || null; A.open('/').set('path5V1', one); await wait(80); A.raw('path5V1', two); A.clean[1].call(A.ls, 'cloud.base'); A.clean[1].call(A.ls, 'cloud.meta'); later();
  A.open('/g5/'); await wait(80); eq(A.get('path5V1'), two, 'במכשיר'); eq(inCloud('path5V1'), two, 'בענן'); });
test('דף שנשאר פתוח לא דורס התקדמות ממכשיר אחר', async () => { const { A, B, inCloud } = await pair();
  const p = A.open('/g5/'); p.set('path5V1', one); await wait(80); later();
  B.open('/g5/').set('path5V1', two); await wait(80); later();
  p.set('path5V1', P({ a: st([true, false, true], 20) })); await wait(80);
  const want = P({ a: st([true, true, true], 20), b: st([true, false, false], 8) }); eq(inCloud('path5V1'), want, 'בענן'); later();
  A.open('/g5/'); await wait(80); eq(A.get('path5V1'), want, 'במכשיר אחרי טעינה'); });
test('חזרה לדף פתוח מושכת את החדש', async () => { const { A, B } = await pair(); const p = A.open('/g5/'); p.set('path5V1', one); await wait(80); later();
  B.open('/g5/').set('path5V1', two); await wait(80); later(); await p.fire('visibilitychange'); eq(A.get('path5V1'), two, 'במכשיר'); eq(p.reloads, 1, 'נטען מחדש'); });
test('שני מכשירים בלי אינטרנט: אף אחד לא מאבד', async () => { const { A, B, inCloud } = await pair(); A.online = B.online = false;
  A.open('/x/').set('path5V1', P({ a: st([true, false, false], 5) }, { '2026-12-25': { n: 5, ok: 4 } }, [{ id: 'r1' }]));
  B.open('/x/').set('path5V1', P({ b: st([true, true, false], 9) }, { '2026-12-26': { n: 9, ok: 9 } }, [{ id: 'r2' }])); later(); A.online = B.online = true;
  A.open('/x/'); await wait(80); later(); B.open('/x/'); await wait(80); later(); A.open('/x/'); await wait(80);
  eq(Object.keys(A.get('path5V1').st).sort(), ['a', 'b'], 'תחנות'); eq(Object.keys(A.get('path5V1').days).length, 2, 'ימים'); eq(A.get('path5V1').review.length, 2, 'חזרות'); eq(A.get('path5V1'), B.get('path5V1'), 'שני המכשירים זהים'); eq(A.get('path5V1'), inCloud('path5V1'), 'זהה לענן'); });
test('שינוי בזמן השליחה לא נשכח', async () => { const { A, c, inCloud } = await pair(); const p = A.open('/x/'); await wait(40); c.slow = 40; p.set('path5V1', one); await wait(45); p.set('path5V1', two); await wait(160); eq(inCloud('path5V1'), two, 'בענן'); });
test('מחיקת פרופיל לא חוזרת מהמכשיר השני', async () => { const { A, B, inCloud } = await pair(); A.open('/h/').set('hubProgV1:p1', { prog: { x: 1 } }); await wait(80); later(); B.open('/h/'); await wait(80); later();
  A.open('/h/').del('hubProgV1:p1'); await wait(80); later(); B.open('/h/'); await wait(80); eq(B.get('hubProgV1:p1'), null, 'נמחק במכשיר השני'); later(); A.open('/h/'); await wait(80); eq(A.get('hubProgV1:p1'), null, 'לא חזר'); eq(inCloud('hubProgV1:p1'), null, 'מסומן כמחוק'); });
test('פרופילים חדשים בשני מכשירים נשארים שניהם, והפעיל נשאר של המכשיר', async () => { const { A, B } = await pair(); const R = (a, ...l) => ({ v: 1, active: a, list: l.map(id => ({ id, name: id })) });
  A.open('/h/').set('hubProgV1:profiles', R('k1', 'k1')); await wait(80); later(); B.open('/h/'); await wait(80); later(); A.online = B.online = false;
  A.open('/h/').set('hubProgV1:profiles', R('k1', 'k1', 'k2')); B.open('/h/').set('hubProgV1:profiles', R('k3', 'k1', 'k3')); A.online = B.online = true; later();
  for (const d of [A, B, A, B]) { d.open('/h/'); await wait(80); later(); }
  for (const d of [A, B]) eq(d.get('hubProgV1:profiles').list.map(x => x.id).sort(), ['k1', 'k2', 'k3'], 'רשימה'); eq([A.get('hubProgV1:profiles').active, B.get('hubProgV1:profiles').active], ['k1', 'k3'], 'פעיל'); });
test('חיבור מכשיר שכבר יש בו התקדמות ממזג', async () => { const c = new Cloud(), A = new Device(c), B = new Device(c); const a = A.open('/'); await wait(40); a.set('path5V1', one); await wait(80);
  const b = B.open('/'); await wait(40); b.set('path5V1', P({ z: st([true, false, false], 3) })); await wait(80); await b.api.claim((await a.api.pair()).code); eq(Object.keys(B.get('path5V1').st).sort(), ['a', 'z'], 'תחנות משני המכשירים'); });
test('חיבור למשפחה חדשה שעוד אין בה כלום', async () => { const c = new Cloud(), A = new Device(c), B = new Device(c); const a = A.open('/'); await wait(40); B.online = false; const b = B.open('/'); B.online = true; let e = ''; try { await b.api.claim((await a.api.pair()).code); } catch (x) { e = x.message; } eq(e, '', 'מתחבר'); eq(b.api.code(), a.api.code(), 'אותו קוד'); });
test('ערך אחד פגום לא חוסם את השאר', async () => { const { A, c, inCloud } = await pair(); c.bad = 'huge'; const p = A.open('/x/'); await wait(40); p.set('huge', { a: 1 }); p.set('path5V1', one); await wait(80); eq(inCloud('path5V1'), one, 'השאר נשמר'); eq(p.states.includes('error'), true, 'מדווח על תקלה'); });
test('ענן לא זמין: לא מדווחים "נשמר", ומנסים שוב', async () => { const { A, c, inCloud } = await pair(); const p = A.open('/x/'); await wait(40); c.down = true; p.states.length = 0; p.set('path5V1', one); await wait(80); eq(p.states.includes('saved'), false, 'אין "נשמר"'); c.down = false; await wait(400); eq(inCloud('path5V1'), one, 'נשמר בניסיון חוזר'); });
test('שעון לא מכוון (שנה אחורה) לא מוחק התקדמות', async () => { const { A, B } = await pair(-365 * 864e5); A.open('/x/').set('path5V1', one); await wait(80); later(); B.open('/x/'); await wait(80); later(); B.open('/x/').set('path5V1', two); await wait(80); later(); A.open('/x/'); await wait(80); eq(A.get('path5V1'), two, 'הגיע מהמכשיר עם השעון השגוי'); });
test('ענן ריק לא מוחק את המכשיר', async () => { const { A, c, inCloud } = await pair(); A.open('/x/').set('path5V1', one); await wait(80); c.m.clear(); later(); A.open('/x/'); await wait(80); eq(A.get('path5V1'), one, 'במכשיר'); eq(inCloud('path5V1'), one, 'הועלה שוב'); });
test('ניצוצות ומבחנים מתמזגים', async () => { const { A, B } = await pair(); A.online = B.online = false; const h = (g, d) => ({ kind: 'full', g, d });
  A.open('/x/').set('playV1:g4:p1', { stars: 90, stickers: ['a'] }); A.ls.setItem('test5V1', J({ v: 1, hist: [h(80, '1.1')], run: null })); B.open('/x/').set('playV1:g4:p1', { stars: 40, stickers: ['b'] }); B.ls.setItem('test5V1', J({ v: 1, hist: [h(95, '2.1')], run: null })); A.online = B.online = true; later();
  for (const d of [A, B, A]) { d.open('/x/'); await wait(80); later(); } eq(A.get('playV1:g4:p1').stars, 90, 'ניצוצות'); eq(A.get('playV1:g4:p1').stickers.sort(), ['a', 'b'], 'מדבקות'); eq(A.get('test5V1').hist.length, 2, 'ציונים'); });
test('מצב רגוע: אין כתיבות מיותרות ואין טעינות חוזרות', async () => { const { A, c } = await pair(); A.open('/x/').set('path5V1', one); await wait(80); later(); const before = J([...c.m]); const p = A.open('/x/'); await wait(80); eq(J([...c.m]) === before, true, 'הענן לא השתנה'); eq(p.reloads, 0, 'אין טעינה מחדש'); reads = 0; A.open('/y/'); await wait(80); eq(reads, 0, 'מעבר מהיר בין דפים לא קורא שוב'); });
/* שמות פרופילים נשארים במכשיר */
const K = 'hubProgV1:profiles', NM = (a, ...l) => ({ v: 1, active: a, list: l.map(([id, name]) => ({ id, name, emoji: '🦊' })) }), nm = D => D.get(K).list.map(x => x.name), all = c => J([...c.m.values()]);
test('שם לא עולה לענן, ובמכשיר השני מופיע "פרופיל 1"', async () => { const { A, B, c, inCloud } = await pair();
  A.open('/h/').set(K, NM('k1', ['k1', 'שם-סודי'])); await wait(80); eq(/סודי/.test(all(c)), false, 'השם בענן'); eq(inCloud(K).list[0], { id: 'k1', name: 'פרופיל 1', emoji: '🦊' }, 'מה עלה'); later();
  B.open('/h/'); await wait(80); eq(nm(B), ['פרופיל 1'], 'מכשיר שני'); eq(nm(A), ['שם-סודי'], 'מכשיר ראשון'); later();
  B.open('/h/').set(K, NM('k1', ['k1', 'שם-אחר'])); await wait(80); later(); const p = A.open('/h/'); await wait(80); eq([nm(A), nm(B), p.reloads], [['שם-סודי'], ['שם-אחר'], 0], 'כל מכשיר והשם שלו'); eq(/סודי|אחר/.test(all(c)), false, 'השם בענן אחרי שינוי'); });
test('פרופיל חדש ממכשיר אחר מגיע, והשמות שכתובים כאן נשארים', async () => { const { A, B, c } = await pair(); A.open('/h/').set(K, NM('k1', ['k1', 'סוד-א'])); await wait(80); later(); B.open('/h/'); await wait(80); later();
  B.open('/h/').set(K, NM('k2', ['k1', 'פרופיל 1'], ['k2', 'סוד-ב'])); await wait(80); later(); A.open('/h/'); await wait(80); eq([nm(A), A.get(K).active], [['סוד-א', 'פרופיל 2'], 'k1'], 'במכשיר א'); eq(/סוד-/.test(all(c)), false, 'בענן'); });
test('שמות שעלו לפני השינוי: לא נמחקים לבד, נעלמים מהענן בשמירה הבאה, ולא הולכים לאיבוד במכשיר', async () => { const { A, B, c } = await pair(); const old = J(NM('k1', ['k1', 'ישן-א']));
  A.open('/h/').set(K, JSON.parse(old)); await wait(80); const key = [...c.m.keys()].find(k => /profiles$/.test(decodeURIComponent(k))); c.m.set(key, { v: old, t: c.m.get(key).t });
  const h = v => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < v.length; i++) { const x = v.charCodeAt(i); a = Math.imul(a ^ x, 2654435761); b = Math.imul(b ^ x, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + '.' + v.length; };
  const base = A.get('cloud.base'); base[K] = h(old); A.raw('cloud.base', base); later();
  const p = A.open('/h/'); await wait(80); eq([nm(A), p.reloads, /ישן-א/.test(all(c))], [['ישן-א'], 0, true], 'אחרי העדכון שום דבר לא זז'); later();
  B.open('/h/'); await wait(80); eq(nm(B), ['ישן-א'], 'מכשיר חדש מקבל את השם הישן כל עוד הוא בענן'); later();
  base[K] = h(old); A.raw('cloud.base', base); A.open('/h/').set(K, NM('k2', ['k1', 'ישן-א'], ['k2', 'ישן-ב'])); await wait(80); eq(/ישן-/.test(all(c)), false, 'נעלם בשמירה הבאה'); later();
  B.open('/h/'); await wait(80); eq(nm(B), ['ישן-א', 'פרופיל 2'], 'במכשיר השני'); eq(nm(A), ['ישן-א', 'ישן-ב'], 'במכשיר הראשון'); });
test('מחיקת פרופיל במכשיר אחד לא מחזירה אותו ולא מערבבת שמות', async () => { const { A, B } = await pair(); A.open('/h/').set(K, NM('k1', ['k1', 'א'], ['k2', 'ב'])); await wait(80); later(); const b = B.open('/h/'); await wait(80); b.set(K, NM('k1', ['k1', 'x'], ['k2', 'y'])); await wait(80); later();
  A.open('/h/').set(K, NM('k2', ['k2', 'ב'])); await wait(80); later(); B.open('/h/'); await wait(80); eq([nm(A), nm(B)], [['ב'], ['y']], 'שמות'); });
const tryIt = async f => { try { await f(); return ''; } catch (e) { return e.message; } };
test('קישור קבוע ישן לא מחבר, נמחק מהכתובת, ולא משנה את המכשיר', async () => { const { A, B, c } = await pair(); const F = new Device(c); const link = '#join=' + A.ls.getItem('cloud.family'); A.open('/x/').set('path5V1', one); await wait(80);
  const f = F.open('/', true, link); await wait(80); eq(f.api.oldLink, true, 'מסומן כישן'); eq(f.cleaned, true, 'נמחק מהכתובת'); eq(F.get('path5V1'), null, 'שום התקדמות לא הגיעה'); eq(F.ls.getItem('cloud.family') !== A.ls.getItem('cloud.family'), true, 'לא אותה משפחה');
  eq(await tryIt(() => f.api.claim('http://x/' + link)), 'old-link', 'הדבקת קישור ישן'); eq(await tryIt(() => f.api.claim(A.ls.getItem('cloud.family'))), 'old-link', 'הקלדת הקוד הקבוע'); eq([f.api.link, f.api.join], [undefined, undefined], 'אין דרך להוציא קישור'); });
test('קוד זמני: פעם אחת, מתבטל בסגירה, ופג אחרי הזמן', async () => { const { A, c } = await pair(); const a = A.open('/'); await wait(40); const dev = () => { const D = new Device(c); D.online = false; const d = D.open('/'); D.online = true; return d; };
  const p = await a.api.pair(); eq(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(p.code), true, 'צורת הקוד'); const d1 = dev(); eq(await tryIt(() => d1.api.claim(' ' + p.code.toLowerCase().replace(/-/g, ' '))), '', 'אותיות קטנות ורווחים'); eq(d1.api.code(), a.api.code(), 'אותה משפחה');
  eq(await tryIt(() => dev().api.claim(p.code)), 'pair-gone', 'שימוש שני'); const q = await a.api.pair(); await a.api.unpair(); eq(await tryIt(() => dev().api.claim(q.code)), 'pair-gone', 'אחרי ביטול');
  const r = await a.api.pair(), r2 = await a.api.pair(); eq(await tryIt(() => dev().api.claim(r.code)), 'pair-gone', 'קוד חדש מבטל את הקודם'); later(); eq(await tryIt(() => dev().api.claim(r2.code)), 'pair-gone', 'אחרי שעה');
  await a.api.pair(); const before = [...c.m].filter(([k, v]) => k.endsWith('cloud.alias') && v.v).length; later(); A.open('/x/'); await wait(80); eq([before, [...c.m].filter(([k, v]) => k.endsWith('cloud.alias') && v.v).length], [1, 0], 'קוד שנשכח נמחק בטעינה הבאה'); eq(await tryIt(() => dev().api.claim('ABCD')), 'bad-code', 'קוד קצר'); });
test('שם וסיסמה עדיין מחברים מכשיר', async () => { const { A, c } = await pair(); const a = A.open('/'); await wait(40); await a.api.setLogin('בדיקה', 'three little words'); const D = new Device(c); D.online = false; const d = D.open('/'); D.online = true; await d.api.login('בדיקה', 'three little words'); eq(d.api.code(), a.api.code(), 'אותה משפחה'); });
(async () => { for (const [name, f] of T) { const b = fails; try { await f(); } catch (e) { fails++; console.log('  ✗ ' + String(e.stack).slice(0, 400)); } console.log((fails === b ? '✓ ' : '✗ ') + name); }
  console.log('\n' + T.length + ' תרחישים · ' + n + ' בדיקות · ' + fails + ' כשלים'); process.exit(fails ? 1 : 0); })();
