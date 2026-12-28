/* שמירה בענן עם "קוד משפחה" (13/11/2026).
   בלי חשבון גוגל ובלי מייל: כל מכשיר מתחיל לשמור בענן לבד (קוד נוצר בשקט).
   מכשיר נוסף מתחבר עם קוד זמני שמופיע על המסך (10 דקות, פעם אחת), או עם שם משפחה וסיסמה.
   הקוד הקבוע לא מוצג ולא נשלח. קישורי #join= ישנים לא מחברים יותר (25/12/2026): קישור קבוע שנשלח בטעות נתן גישה לתמיד.
   מה נשמר: רק מה שהאתר כבר שומר במכשיר (localStorage) — פרופילים, מטבעות, רמות ונקודת עצירה.
   שמות הילדים נשארים רק במכשיר (28/12/2026): לענן עולה "פרופיל 1" במקום השם, ומה שמגיע מהענן לא מוחק את השם שבמכשיר (wire, named).
   בענן הקוד עצמו לא נשמר, רק "טביעת אצבע" שלו (SHA-256), כך שאי אפשר לנחש משפחות.
   הקובץ נטען כ-module. אם הוא נכשל (בלי אינטרנט, חסימה) — האתר ממשיך לעבוד כרגיל במכשיר.
   שימוש: <script type="module" src="../shared/cloud.js"></script> — חובה בכל דף ששומר התקדמות (tools/check.py בודק).
   25/12/2026: שני מכשירים שהתקדמו בנפרד ממוזגים ולא דורסים זה את זה. בדיקה: node tools/cloud_test.js */
const SDK = 'https://www.gstatic.com/firebasejs/13.3.0/';
const CONFIG = {
  apiKey: 'AIzaSyCUsXagtqYebZKt20-apPgjFlLoN3Sdv0Q',
  authDomain: 'learning-hubs.firebaseapp.com',
  projectId: 'learning-hubs',
  storageBucket: 'learning-hubs.firebasestorage.app',
  messagingSenderId: '93127719780',
  appId: '1:93127719780:web:dd7d543d0cf3c1689fd871'
};
const LS = window.localStorage;
const K_CODE = 'cloud.family', K_META = 'cloud.meta', K_LAST = 'cloud.lastSync', K_NAME = 'cloud.loginName', K_BASE = 'cloud.base', K_DEL = 'cloud.deleted';
const MAX = 900000, MAX_BYTES = 1000000;   // מגבלת גודל לערך אחד בענן (תווים בחוקים, בתים במסמך)
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // בלי O/0/I/1/L שמתבלבלים

// ---- מצב מקומי ----
const raw = {set: Storage.prototype.setItem, remove: Storage.prototype.removeItem};
/* הגדרות של המכשיר עצמו (למשל שפת התצוגה) לא עולות לענן: אחרת מכשיר אחד מחליף שפה לכל המשפחה, והמשיכה מהענן מחזירה את השפה הישנה וטוענת את הדף מחדש */
const DEVICE_ONLY = new Set(['home-grade', 'g6lang', 'g5lang', 'g4lang', 'g3lang', 'g1lang']);
function own(k) { return typeof k === 'string' && !k.startsWith('cloud.') && !k.startsWith('firebase') && !DEVICE_ONLY.has(k); }
function readMap(name) { try { return JSON.parse(LS.getItem(name) || '{}') || {}; } catch (e) { return {}; } }
/* קוראים מחדש לפני כל כתיבה, כדי ששתי לשוניות לא ידרסו זו את זו */
function patchMap(name, k, v) { const m = readMap(name); if (v === undefined) delete m[k]; else m[k] = v; try { raw.set.call(LS, name, JSON.stringify(m)); } catch (e) {} }
/* טביעת אצבע של הערך האחרון שהיה זהה במכשיר ובענן. ככה יודעים מי השתנה מאז, גם אם השינוי נעשה בדף שלא טוען את הקובץ הזה */
function hash(v) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < v.length; i++) { const c = v.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + '.' + v.length;
}
function code() { try { return LS.getItem(K_CODE) || ''; } catch (e) { return ''; } }
const dirty = new Set(), stale = new Map();
let timer = null, api = null, busy = Promise.resolve();

// ---- מיזוג: כששני מכשירים התקדמו בנפרד, אף אחד לא מאבד ----
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const DATE = /^\d{4}-/;
/* a = החדש, b = הישן. מספרים: הגבוה. כן/לא: כן. רשימות וטקסט: מהחדש. */
function deep(a, b) {
  if (a === undefined || a === null) return b === undefined ? a : b;
  if (b === undefined || b === null) return a;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
  if (!isObj(a) || !isObj(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every(x => typeof x === 'boolean') ? a.map((x, i) => x || !!b[i]) : a;
  /* רשומה של יום או שבוע אחר: לא מערבבים */
  if (Object.keys(a).some(k => typeof a[k] === 'string' && typeof b[k] === 'string' && a[k] !== b[k] && DATE.test(a[k]) && DATE.test(b[k]))) return a;
  const o = {};
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (k !== '__proto__') o[k] = deep(a[k], b[k]); });
  return o;
}
function unionBy(a, b, id) { const seen = new Set(a.map(id)); return a.concat(b.filter(x => !seen.has(id(x)))); }
function merge(k, newer, older) {
  if (/:round$/.test(k)) return newer;
  let a, b; try { a = JSON.parse(newer); b = JSON.parse(older); } catch (e) { return newer; }
  if (!isObj(a) || !isObj(b)) return newer;
  const o = deep(a, b);
  if (/:profiles$/.test(k) && Array.isArray(a.list) && Array.isArray(b.list)) o.list = unionBy(a.list, b.list, x => x && x.id);
  if (/^path/.test(k) && Array.isArray(a.review) && Array.isArray(b.review)) o.review = unionBy(a.review, b.review, x => x && x.id);
  if (/^test/.test(k)) { o.run = a.run === undefined ? null : a.run;
    if (Array.isArray(a.hist) && Array.isArray(b.hist)) o.hist = unionBy(a.hist, b.hist, x => JSON.stringify(x)).slice(0, 20); }
  if (/^playV1(:|$)/.test(k) && Array.isArray(a.stickers) && Array.isArray(b.stickers)) { o.stickers = unionBy(a.stickers, b.stickers, x => JSON.stringify(x)); o.combo = a.combo; o.mission = a.mission; o.mute = a.mute; }
  return JSON.stringify(o);
}
/* איזה פרופיל פעיל — עניין של המכשיר. אחרת ילד אחד ממשיך בטעות בפרופיל של אחיו */
function keepActive(k, v, local) {
  if (!/:profiles$/.test(k) || local === null) return v;
  try { const n = JSON.parse(v), l = JSON.parse(local);
    if (l.active && n.active !== l.active && n.list.some(x => x.id === l.active)) { n.active = l.active; return JSON.stringify(n); } } catch (e) {}
  return v;
}
/* שם הפרופיל לא עולה לענן. wire = הערך כמו שהוא נשלח, named = ערך מהענן עם השמות שכבר כתובים במכשיר הזה.
   ההשוואה והטביעה (base) תמיד על wire, ולכן שינוי שם במכשיר לא שולח כלום */
const NAMES = /:profiles$/;
function names(v, f) {
  try { const o = JSON.parse(v); if (!Array.isArray(o.list)) return v; o.list = o.list.map((p, i) => isObj(p) ? Object.assign({}, p, {name: f(p, i)}) : p); return JSON.stringify(o); } catch (e) { return v; }
}
function wire(k, v) { return v && NAMES.test(k) ? names(v, (p, i) => 'פרופיל ' + (i + 1)) : v; }
function named(k, v, ...from) {                          // from: ערכים שמהם לוקחים שם, לפי הסדר
  if (!v || !NAMES.test(k)) return v;
  const known = {};
  from.forEach(x => { if (x) names(x, p => { if (!(p.id in known) && p.name) known[p.id] = p.name; return p.name; }); });
  return names(v, (p, i) => known[p.id] || 'פרופיל ' + (i + 1));
}
function same(k, a, b) { return a === b || (a !== null && b !== null && /:profiles$/.test(k) && keepActive(k, b, a) === a); }

// כל שינוי ב-localStorage של האתר מסומן לשליחה (עם זמן השינוי)
Storage.prototype.setItem = function (k, v) {
  if (this !== LS || !own(k)) return raw.set.call(this, k, v);
  v = String(v);
  /* הגיע ערך חדש מהענן והדף עוד מחזיק את הישן בזיכרון: ממזגים במקום לדרוס */
  if (stale.has(k)) v = merge(k, v, stale.get(k));
  if (LS.getItem(k) === v) return;
  raw.set.call(LS, k, v);
  patchMap(K_META, k, Date.now()); if (readMap(K_DEL)[k]) patchMap(K_DEL, k); dirty.add(k); schedule();
};
Storage.prototype.removeItem = function (k) {
  const had = this === LS && own(k) && LS.getItem(k) !== null;
  raw.remove.call(this, k);
  if (had) { stale.delete(k); patchMap(K_META, k, Date.now()); patchMap(K_DEL, k, Date.now()); dirty.add(k); schedule(); }
};
function schedule(ms) { if (!code()) return; clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), ms || 2500); }
/* פעולה אחת בכל רגע: משיכה ושליחה לא רצות יחד */
function locked(fn) { const p = busy.then(fn, fn); busy = p.catch(() => {}); return p; }

// ---- עזר ----
function random(n) {
  const b = new Uint8Array(n); crypto.getRandomValues(b);
  return Array.from(b, x => ABC[x % ABC.length]).join('');
}
function norm(c) {
  return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
function pretty(c) { const n = norm(c); return n.length === 10 ? n.slice(0, 5) + '-' + n.slice(5) : n; }
async function familyId(c) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('learning-hubs:' + norm(c)));
  return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
}
const enc = k => encodeURIComponent(k).replace(/\./g, '%2E');
const dec = id => decodeURIComponent(id);
function emit(state, extra) { try { window.dispatchEvent(new CustomEvent('lhcloud', {detail: Object.assign({state, code: pretty(code())}, extra || {})})); } catch (e) {} }

// ---- Firebase (נטען רק כשיש קוד משפחה או כשמבקשים ליצור/להצטרף) ----
async function connect() {
  if (api) return api;
  const [{initializeApp}, auth, fs] = await Promise.all([
    import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore-lite.js')]);
  const app = initializeApp(CONFIG);
  const a = auth.getAuth(app);
  if (!a.currentUser) await auth.signInAnonymously(a);
  api = {db: fs.getFirestore(app), fs};
  return api;
}
function cleanName(n) { return String(n || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
async function aliasRef(name, pw) {
  const n = cleanName(name), p = String(pw || '');
  if (n.length < 2) throw new Error('bad-name');
  if (p.length < 6) throw new Error('bad-password');
  const {db, fs} = await connect();
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('learning-hubs:login:' + n + '\n' + p));
  const id = Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
  return fs.doc(db, 'families', id, 'keys', 'cloud.alias');
}
/* קוד זמני: מסמך שמצביע על המשפחה, תחת טביעת אצבע של הקוד. אחרי שימוש, סגירה או 10 דקות הוא נמחק (ערך ריק). */
const K_PAIR = 'cloud.pair', PAIR_MS = 600000, PAIR_LEN = 12;
async function pairRef(tok) {
  const {db, fs} = await connect();
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('learning-hubs:pair:' + tok));
  return fs.doc(db, 'families', Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join(''), 'keys', 'cloud.alias');
}
async function blank(tok) { const ref = await pairRef(tok); await api.fs.setDoc(ref, {v: '', t: Date.now()}); }
async function unpair() {
  const p = readMap(K_PAIR); if (!p.tok) return;
  await blank(p.tok);
  if (readMap(K_PAIR).tok === p.tok) raw.remove.call(LS, K_PAIR);
}
/* נסגר לבד גם אם הדף נסגר באמצע: בטעינה הבאה ממשיכים לספור */
function expirePair() {
  const p = readMap(K_PAIR); if (!p.tok) return;
  const left = p.t + PAIR_MS - Date.now();
  if (left > 0 && left <= PAIR_MS) setTimeout(expirePair, left + 50); else unpair().catch(() => {});
}
async function join(c) {
  if (norm(c).length !== 10) throw new Error('bad-code');
  const prev = code(); raw.set.call(LS, K_CODE, norm(c));
  try {
    const {fs} = await connect(); const snap = await fs.getDocs(await col());
    if (snap.empty) { if (prev) raw.set.call(LS, K_CODE, prev); else raw.remove.call(LS, K_CODE); throw new Error('not-found'); }
    forget(); return await sync(true);
  } catch (e) { if (e.message !== 'not-found') emit('error', {message: String(e && e.message || e)}); throw e; }
}
async function col() { const {db, fs} = await connect(); return fs.collection(db, 'families', await familyId(code()), 'keys'); }

// מה עושים עם מפתח אחד. r = המסמך בענן או null. מחזיר {local, cloud}: מה לכתוב בכל צד (undefined = כלום, null = למחוק)
function resolve(k, r, joining) {
  const l = LS.getItem(k), old = r && r.v; let base = readMap(K_BASE)[k];
  /* טביעה מלפני 28/12/2026 חושבה עם השמות */
  if (base && NAMES.test(k)) [l, old].forEach(x => { if (x && hash(x) === base) base = hash(wire(k, x)); });
  const a = decide(k, wire(k, l), r && {v: wire(k, r.v), t: r.t}, joining, base);
  if (a.local) a.local = named(k, a.local, l, old);
  /* שם שעלה לפני 28/12/2026: נמחק מהענן בכניסה הבאה לאתר (אישור netanel). במכשיר הוא נשאר */
  if (a.cloud === undefined && old && wire(k, old) !== old) a.cloud = wire(k, old);
  return a;
}
function decide(k, l, r, joining, base) {
  const t = readMap(K_META)[k] || 0, gone = readMap(K_DEL)[k];
  const dead = !!r && r.v === '';                       // מחיקה נשמרת בענן כסימון, אחרת מכשיר אחר היה מחזיר את המידע
  if (l === null) {
    if (!r || dead) return {};
    return gone && !joining && (r.t <= gone || hash(r.v) === base) ? {cloud: null} : {local: r.v};
  }
  if (!r) return {cloud: l};
  if (dead) return !joining && (hash(l) === base || (!base && t && t < r.t)) ? {local: null} : {cloud: l};
  if (same(k, l, r.v)) return {};
  if (joining) return both(k, r.v, l, l);
  if (base) {
    if (hash(l) === base) return {local: keepActive(k, r.v, l)};
    if (hash(r.v) === base) return {cloud: l};
    return r.t > t ? both(k, r.v, l, l) : both(k, l, r.v, l);
  }
  /* נתונים מלפני 25/12/2026, בלי טביעת אצבע */
  if (t && t !== r.t) return t > r.t ? {cloud: l} : {local: keepActive(k, r.v, l)};
  return both(k, l, r.v, l);
}
function both(k, newer, older, local) { const v = merge(k, newer, older); return {cloud: v, local: keepActive(k, v, local)}; }
function fits(v) { return v.length < MAX && new TextEncoder().encode(v).length < MAX_BYTES; }

async function write(ops) {                              // ops: [{k, v, t}] · v=null = סימון מחיקה
  const {db, fs} = await connect(); const c = await col(); const failed = new Set(); let last = null;
  const send = async list => { const b = fs.writeBatch(db); list.forEach(o => b.set(fs.doc(c, enc(o.k)), {v: o.v === null ? '' : wire(o.k, o.v), t: o.t})); await b.commit(); };
  const good = ops.filter(o => { if (o.v === null || fits(o.v)) return true; failed.add(o.k); last = new Error('too-big'); return false; });
  for (let i = 0; i < good.length;) {
    let size = 0, j = i; while (j < good.length && j - i < 200 && (j === i || size + (good[j].v || '').length < 2000000)) size += (good[j++].v || '').length;
    const part = good.slice(i, j); i = j;
    /* ערך אחד בעייתי לא חוסם את כל השאר */
    try { await send(part); } catch (e) { if (part.length === 1) { failed.add(part[0].k); last = e; } else for (const o of part) { try { await send([o]); } catch (e2) { failed.add(o.k); last = e2; } } }
  }
  return {failed, last};
}

// remote: מפה של מה שבענן (אחרי משיכה מלאה), או null = לקרוא רק את המפתחות שהשתנו
async function settle(keys, remote, joining) {
  const {fs} = await connect(); const c = await col();
  if (!remote) { remote = new Map(); await Promise.all(keys.map(async k => { const d = await fs.getDoc(fs.doc(c, enc(k))); if (d.exists()) remote.set(k, d.data()); })); }
  const full = joining !== undefined, ops = [], after = new Map(); let changed = 0;
  keys.forEach(k => {
    const r = remote.get(k) || null; if (r && typeof r.v !== 'string') return;
    const before = LS.getItem(k), a = resolve(k, r, joining);
    dirty.delete(k);
    if (a.cloud !== undefined) ops.push({k, v: a.cloud, t: Date.now()});
    if (a.local !== undefined && a.local !== before) {
      if (full) {
        if (a.local === null) raw.remove.call(LS, k); else { raw.set.call(LS, k, a.local); stale.set(k, a.local); }
        changed++; if (r) patchMap(K_META, k, a.cloud === undefined ? r.t : Date.now());
      } else { after.set(k, '!'); return; }              // באמצע שימוש בדף: המיזוג נשמר בענן, ויגיע לדף בטעינה הבאה
    }
    const v = LS.getItem(k); after.set(k, v === null ? undefined : hash(wire(k, a.cloud !== undefined && a.cloud !== null ? a.cloud : r ? r.v : v)));
  });
  const {failed, last} = ops.length ? await write(ops) : {failed: new Set(), last: null};
  after.forEach((h, k) => { if (failed.has(k)) return; patchMap(K_BASE, k, h); if (h === undefined) patchMap(K_DEL, k); });
  if (failed.size) { failed.forEach(k => { if (!last || last.message !== 'too-big') dirty.add(k); }); throw last; }
  raw.set.call(LS, K_LAST, String(Date.now()));
  return changed;
}

// שליחת השינויים המקומיים
function push() { return locked(async () => {
  if (!code() || !navigator.onLine || !dirty.size) return;
  const keys = Array.from(dirty);
  try { await settle(keys, null); emit('saved'); }
  catch (e) { emit('error', {message: String(e && e.message || e)}); if (dirty.size) schedule(30000); throw e; }
}); }

// שינויים שנעשו בלי שהקובץ הזה היה טעון (או שלא הספיקו להישלח)
function scan() {
  const base = readMap(K_BASE), del = readMap(K_DEL);
  Object.keys(localStorage).filter(own).forEach(k => { if (base[k] !== hash(wire(k, LS.getItem(k)))) dirty.add(k); });
  Object.keys(del).forEach(k => { if (own(k) && LS.getItem(k) === null) dirty.add(k); });
}
function pull(joining) { return locked(async () => {
  if (!code() || !navigator.onLine) return 0;
  const {fs} = await connect(); const snap = await fs.getDocs(await col()); const remote = new Map();
  snap.forEach(d => { const k = dec(d.id); if (own(k)) remote.set(k, d.data()); });
  scan();
  return settle(Array.from(new Set([...remote.keys(), ...Object.keys(localStorage).filter(own), ...dirty])), remote, !!joining);
}); }
function forget() { [K_BASE, K_DEL].forEach(k => raw.remove.call(LS, k)); stale.clear(); }

async function sync(remoteWins) {
  if (!navigator.onLine) { emit('offline'); return 0; }
  emit('syncing');
  try {
    const changed = await pull(remoteWins);
    emit('saved', {changed});
    // המרכזים קוראים את ההתקדמות בעלייה; אם הגיע משהו חדש — טוענים מחדש (לא יותר מפעם ב-20 שניות לכל דף)
    const home = location.pathname === '/' || location.pathname === '/index.html';
    const flag = 'cloud.reloaded:' + location.pathname, last = +sessionStorage.getItem(flag) || 0;
    if (changed && !home && Date.now() - last > 20000) { sessionStorage.setItem(flag, String(Date.now())); location.reload(); }
    return changed;
  } catch (e) { emit('error', {message: String(e && e.message || e)}); throw e; }
}

// ---- API לדף הבית ----
window.LHCloud = {
  code: () => pretty(code()),
  lastSync: () => +(LS.getItem(K_LAST) || 0),
  async create() {
    const c = pretty(random(10)); raw.set.call(LS, K_CODE, c);
    forget();
    try {
      /* סימון שהמשפחה קיימת: בלעדיו אי אפשר לחבר מכשיר נוסף לפני שיש התקדמות */
      const {failed, last} = await write([{k: 'cloud.created', v: '1', t: Date.now()}]); if (failed.size) throw last;
      scan(); await push(); emit('saved');
    }
    catch (e) { raw.remove.call(LS, K_CODE); emit('error', {message: String(e && e.message || e)}); throw e; }
    return pretty(c);
  },
  // שם משפחה + סיסמה: "כינוי" לקוד המשפחה. בענן נשמר מסמך מצביע תחת טביעת אצבע של השם והסיסמה יחד.
  loginName: () => LS.getItem(K_NAME) || '',
  async login(name, pw) {
    const ref = await aliasRef(name, pw); const {fs} = await connect();
    const d = await fs.getDoc(ref);
    if (!d.exists() || typeof d.data().v !== 'string') throw new Error('login-not-found');
    if (norm(d.data().v) === norm(code())) { raw.set.call(LS, K_NAME, cleanName(name)); emit('saved'); return 0; }
    const n = await join(d.data().v); raw.set.call(LS, K_NAME, cleanName(name)); return n;
  },
  async setLogin(name, pw) {
    if (!code()) await this.create();
    const ref = await aliasRef(name, pw); const {fs} = await connect();
    const d = await fs.getDoc(ref);
    if (d.exists() && norm(d.data().v) !== norm(code())) throw new Error('login-taken');
    await fs.setDoc(ref, {v: norm(code()), t: Date.now()});
    raw.set.call(LS, K_NAME, cleanName(name)); emit('saved');
  },
  oldLink: false,
  // קוד זמני למכשיר נוסף. מחזיר {code, until}
  async pair() {
    if (!code()) await this.create();
    await unpair();
    const tok = random(PAIR_LEN), t = Date.now(), ref = await pairRef(tok);
    raw.set.call(LS, K_PAIR, JSON.stringify({tok, t}));
    await api.fs.setDoc(ref, {v: norm(code()), t});
    expirePair();
    return {code: tok.match(/.{4}/g).join('-'), until: t + PAIR_MS};
  },
  unpair,
  async claim(c) {
    if (/join=/i.test(c) || norm(c).length === 10) throw new Error('old-link');
    const tok = norm(c); if (tok.length !== PAIR_LEN) throw new Error('bad-code');
    const ref = await pairRef(tok), d = await api.fs.getDoc(ref);
    if (!d.exists() || !d.data().v) throw new Error('pair-gone');
    const {v, t} = d.data(); await blank(tok);             // לפני החיבור: קוד אחד, שימוש אחד
    if (Math.abs(Date.now() - t) > PAIR_MS + 300000) throw new Error('pair-gone');  // 5 דקות חסד לשעון לא מדויק
    if (norm(v) === norm(code())) return 0;
    return join(v);
  },
  hasLocalData: () => Object.keys(localStorage).some(own),
  leave() { forget(); dirty.clear(); raw.remove.call(LS, K_CODE); raw.remove.call(LS, K_LAST); raw.remove.call(LS, K_NAME); emit('off'); },
  sync: () => sync(false)
};

// ---- הפעלה ----
// אין קוד? יוצרים אחד בשקט — השמירה בענן מתחילה לבד. קישור הצטרפות ישן (#join=) נמחק מהכתובת ולא מחבר.
function hooks() {
  addEventListener('online', () => sync(false).catch(() => {}));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { if (dirty.size) push().catch(() => {}); }
    else if (Date.now() - lastPull > 60000) start();     // חזרו לדף שנשאר פתוח: קודם בודקים מה חדש בענן
  });
  addEventListener('pagehide', () => { if (dirty.size) push().catch(() => {}); });
}
let lastPull = 0;
/* מעבר מהיר בין דפים: לא קוראים שוב את כל הענן אם זה נעשה בדקה האחרונה, רק שולחים מה שהשתנה */
function start(first) {
  const p = +sessionStorage.getItem('cloud.pulled') || 0;
  lastPull = Date.now();
  if (first && Date.now() - p < 60000) { scan(); return push().catch(() => {}); }
  return sync(false).then(() => { try { sessionStorage.setItem('cloud.pulled', String(Date.now())); } catch (e) {} }, () => { scan(); if (dirty.size) schedule(30000); });
}
try {
  if (/join=/.test(location.hash)) { window.LHCloud.oldLink = true; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  expirePair();
  if (code()) { start(true); hooks(); }
  else if (navigator.onLine) { window.LHCloud.create().then(hooks, () => emit('off')); }
  else emit('off');
} catch (e) {}
window.dispatchEvent(new Event('lhcloud-ready'));
