/* גיבוי ושחזור להורים (31/12/2026): כל מה שהאתר שמר במכשיר הזה, לקובץ אחד ובחזרה.
   הכול קורה במכשיר. הדף לא טוען את shared/cloud.js בכוונה: פתיחה שלו לא מסנכרנת ולא משנה כלום.
   הקובץ: {app, schema, created, count, sum, data:{מפתח: ערך כמו שהוא}}. sum = SHA-256 של כל השאר.
   לא נכנס לקובץ: קוד המשפחה, השם והסיסמה, התחברות (cloud.*, firebase*) והגדרות של המכשיר עצמו.
   שחזור לא דורס בשקט: ברירת המחדל רק מוסיפה מה שחסר. מפתח ששוחזר מסומן כך שהסנכרון ימזג אותו עם הענן ולא ידרוס לאף כיוון.
   בדיקות: node --test backup/test/backup.test.js, ובדפדפן: node backup/test/e2e.cjs */
(function () {
  'use strict';
  var APP = 'learning-kit-backup', SCHEMA = 1, DEVICE = ['home-grade', 'g6lang', 'g5lang', 'g4lang', 'g3lang', 'g1lang', 'parentslang'];
  var GR = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳'], LIST = /^(hub\d?ProgV1):profiles$/;
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function parse(v) { try { return JSON.parse(v); } catch (e) { return null; } }
  function allowed(k) { return !/^(cloud\.|firebase)/.test(k) && !/passw|token|secret|api-?key|credential/i.test(k) && k !== '__proto__' && DEVICE.indexOf(k) < 0; }

  /* ---------- קריאה וייצוא ---------- */
  function collect(ls) {
    var o = {}, code = ls.getItem('cloud.family') || '', left = [];
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i), v = ls.getItem(k); if (!allowed(k)) continue; if (code.length > 5 && v.indexOf(code) >= 0) { left.push(k); continue; } o[k] = v; }
    return { data: o, left: left };
  }
  async function digest(f) {
    var t = JSON.stringify([f.app, f.schema, f.created, Object.keys(f.data).sort().map(function (k) { return [k, f.data[k]]; })]);
    var d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(d), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }
  async function build(ls, now) {
    var c = collect(ls), f = { app: APP, schema: SCHEMA, created: new Date(now || Date.now()).toISOString(), count: Object.keys(c.data).length, sum: '', data: c.data };
    f.sum = await digest(f); return { file: f, text: JSON.stringify(f), left: c.left };
  }
  /* נתון שכבר היה במכשיר (יש לו טביעה מהסנכרון) ונעלם בלי שנמחק בכוונה: סימן שהאחסון חלקי */
  function lost(ls) { var b = parse(ls.getItem('cloud.base') || '{}'), d = parse(ls.getItem('cloud.deleted') || '{}'); return isObj(b) ? Object.keys(b).filter(function (k) { return allowed(k) && b[k] && b[k] !== '!' && ls.getItem(k) === null && !(d && d[k]); }) : []; }
  /* יש כאן התקדמות של ילד, או רק הגדרות ופרופיל ריק? מספיק מספר אחד גדול מאפס או תשובה אחת */
  function real(data) {
    var some = function (x) { return typeof x === 'number' ? x > 0 : typeof x === 'boolean' ? x : Array.isArray(x) || isObj(x) ? Object.keys(x).some(function (k) { return !/^(v|t|active|level|start|wk|key|created|old|mute|goal|stop|back)$/.test(k) && some(x[k]); }) : false; };
    return Object.keys(data).filter(function (k) { return !LIST.test(k) && !/:round$|^playSplit|^lh-/.test(k) && some(parse(data[k])) && isObj(parse(data[k])); });
  }
  /* → {file} או {error}: not-ours, newer, broken, changed */
  async function check(text) {
    var f = parse(String(text).replace(/^\uFEFF/, '').trim());
    if (f === null) return { error: 'broken' };
    if (!isObj(f) || f.app !== APP) return { error: 'not-ours' };
    if (typeof f.schema !== 'number' || f.schema > SCHEMA) return { error: 'newer' };
    if (!isObj(f.data) || !Object.keys(f.data).every(function (k) { return typeof f.data[k] === 'string' && allowed(k); }) || f.count !== Object.keys(f.data).length) return { error: 'changed' };
    return await digest(f) === f.sum ? { file: f } : { error: 'changed' };
  }

  /* ---------- של מי כל נתון ---------- */
  function profiles(get, base) { var r = parse(get(base + ':profiles') || 'null'); return r && Array.isArray(r.list) ? r.list.filter(function (p) { return p && p.id; }) : []; }
  function gradeOf(k) {
    if (/^lab3d/.test(k)) return 0;
    var m = /(?:^|:)hub(\d?)ProgV1/.exec(k); if (m) return +m[1] || 6;
    m = /[:_]g([1-6])(?:[:_]|$)/.exec(k) || /^[a-zA-Z]+([1-6])[A-Za-z]*V\d/.exec(k); return m ? +m[1] : 0;
  }
  function groups(data, ls) {
    var here = function (k) { return ls.getItem(k); }, there = function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; }, out = {};
    var all = Object.assign({}, collect(ls).data, data);
    Object.keys(all).sort().forEach(function (k) {
      if (LIST.test(k)) return;
      var g = gradeOf(k), base = 'hub' + (g === 6 ? '' : g) + 'ProgV1', who = profiles(here, base).concat(profiles(there, base)).filter(function (p) { return (k + ':').indexOf(':' + p.id + ':') >= 0; })[0];
      var id = g + (who ? ':' + who.id : ''), x = out[id] = out[id] || { id: id, grade: g, base: base, who: who ? who.id : '', name: (g ? 'כיתה ' + GR[g] : 'כללי') + (who ? ' · ' + (who.name || 'פרופיל') : g ? ' · משותף' : ''), add: [], diff: [], same: [], only: [] };   // only: יש במכשיר ואין בקובץ
      var v = here(k); x[there(k) === null ? 'only' : v === null ? 'add' : v === data[k] ? 'same' : 'diff'].push(k);
    });
    return Object.keys(out).sort().map(function (i) { var x = out[i]; x.now = facts(x, here); x.file = facts(x, there); return x; });
  }
  /* מספרים שהורה מזהה */
  function facts(x, get) {
    var f = { coins: null, sparks: null, stickers: null, topics: null }, h, p;
    x.add.concat(x.diff, x.same, x.only).forEach(function (k) {
      var o = parse(get(k) || 'null'); if (!isObj(o)) return;
      if (k === x.base + ':' + x.who) { h = o; if (isObj(o.bank)) f.coins = +o.bank.coins || 0; if (isObj(o.prog)) f.topics = (f.topics || 0) + Object.keys(o.prog).length; }
      if (/^mathProgV1:/.test(k)) f.topics = (f.topics || 0) + Object.keys(o).length;
      if (/^path\dV1$/.test(k) && isObj(o.st)) f.topics = (f.topics || 0) + Object.keys(o.st).length;
      if (/^playV1/.test(k)) { f.sparks = +o.stars || 0; f.stickers = Array.isArray(o.stickers) ? o.stickers.length : 0; }
    });
    return f;
  }

  /* ---------- שחזור ---------- */
  /* pick: {id של קבוצה: 'add' | 'file' | 'skip'}. מחזיר מה ייכתב: {מפתח: ערך} */
  function plan(data, ls, pick) {
    var w = {}, used = {};
    groups(data, ls).forEach(function (x) { var p = pick[x.id] || 'add'; if (p === 'skip') return;
      x.add.concat(p === 'file' ? x.diff : []).forEach(function (k) { w[k] = data[k]; }); if (x.who) used[x.base + '|' + x.who] = 1; });
    /* רשימת הפרופילים: הקיימים נשארים כמו שהם, ומי שרק בקובץ מצטרף. בלי זה הנתונים שלו היו נשמרים ולא נראים */
    Object.keys(data).filter(function (k) { return LIST.test(k); }).forEach(function (k) {
      var base = LIST.exec(k)[1], f = parse(data[k]), l = parse(ls.getItem(k) || 'null'); if (!f || !Array.isArray(f.list)) return;
      var has = l && Array.isArray(l.list) ? l : null, ids = has ? has.list.map(function (p) { return p && p.id; }) : [];
      var more = f.list.filter(function (p) { return p && p.id && ids.indexOf(p.id) < 0 && (used[base + '|' + p.id] || !Object.keys(data).some(function (d) { return d === base + ':' + p.id; })); });
      if (!more.length) return;
      var o = has ? Object.assign({}, has, { list: has.list.concat(more) }) : Object.assign({}, f, { list: more });
      if (!o.list.some(function (p) { return p.id === o.active; })) o.active = o.list[0].id;
      w[k] = JSON.stringify(o);
    });
    return w;
  }
  /* האם הקובץ מכיל את כל מה שבמכשיר, בדיוק? רק אז מותר לומר "גיבוי מלא של המכשיר" */
  function full(data, ls) { var d = collect(ls).data, n = Object.keys(d); return n.length > 0 && n.every(function (k) { return data[k] === d[k]; }); }
  /* הכול או כלום: אם משהו נכשל (למשל אין מקום), המכשיר חוזר בדיוק למה שהיה */
  function apply(ls, w, now) {
    var keys = Object.keys(w), book = ['cloud.base', 'cloud.meta', 'cloud.deleted'], old = {}; if (!keys.length) return 0;
    keys.concat(book).forEach(function (k) { old[k] = ls.getItem(k); });
    try {
      var m = book.map(function (k) { var o = parse(old[k] || '{}'); return isObj(o) ? o : {}; });
      /* '!' = אף צד לא נחשב "כמו שהיה", ולכן הסנכרון הבא ממזג */
      keys.forEach(function (k) { ls.setItem(k, w[k]); m[0][k] = '!'; m[1][k] = now || Date.now(); delete m[2][k]; });
      book.forEach(function (k, i) { ls.setItem(k, JSON.stringify(m[i])); });
      keys.forEach(function (k) { if (ls.getItem(k) !== w[k]) throw new Error('write'); });
    } catch (e) {
      Object.keys(old).forEach(function (k) { ls.removeItem(k); }); Object.keys(old).forEach(function (k) { if (old[k] !== null) ls.setItem(k, old[k]); });
      throw e;
    }
    return keys.length;
  }
  var rules = { SCHEMA: SCHEMA, allowed: allowed, collect: collect, build: build, check: check, groups: groups, plan: plan, apply: apply, lost: lost, real: real, full: full };
  if (typeof module !== 'undefined' && module.exports) { module.exports = rules; return; }

  /* ---------- המסך ---------- */
  var D = document, $ = function (i) { return D.getElementById(i); }, LS = window.localStorage, loaded = null, safe = false, pick = {};
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function say(id, t, bad) { var e = $(id); e.textContent = t; e.className = 'msg' + (bad ? ' bad' : t ? ' ok' : ''); }
  function when(iso) { var d = new Date(iso); return d.toLocaleDateString('he-IL') + ' ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); }
  async function save(kind) {
    var b = await build(LS), d = new Date(), z = function (n) { return String(n).padStart(2, '0'); };
    var name = (kind || 'learning-backup') + '-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + '.json', file = new File([b.text], name, { type: 'application/json' });
    /* אייפד ואייפון: חלון השיתוף, ושם "שמירה בקבצים". באייקון ממסך הבית הורדה רגילה לא תמיד עובדת */
    if (navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return b; } catch (e) { if (e && e.name === 'AbortError') return null; } }
    var a = D.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); return b;
  }
  var ERR = { broken: 'הקובץ לא שלם או לא נקרא. לא שונה כלום.', 'not-ours': 'זה לא קובץ גיבוי של האתר. לא שונה כלום.', newer: 'הקובץ נוצר בגרסה חדשה יותר של האתר. פותחים את הדף עם אינטרנט ומנסים שוב. לא שונה כלום.', changed: 'הקובץ השתנה או נפגם מאז שנשמר, ולכן לא משחזרים ממנו. לא שונה כלום.' };
  var NONE = '<span>–</span>';
  function cell(f) { var a = []; if (f.coins !== null) a.push('🪙 ' + f.coins); if (f.sparks !== null) a.push('✨ ' + f.sparks); if (f.stickers !== null) a.push('🎟️ ' + f.stickers); if (f.topics !== null) a.push('📚 ' + f.topics); return a.length ? a.map(function (x) { return '<span>' + x + '</span>'; }).join('') : NONE; }
  function verdict() {
    if (!real(loaded.data).length) return '<p class="msg bad" id="verdict">⚠️ אין בקובץ הזה התקדמות של ילד. זה לא גיבוי מועיל.</p>';
    if (!Object.keys(collect(LS).data).length) return '<p class="small" id="verdict">במכשיר הזה אין כלום להשוות אליו.</p>';
    return full(loaded.data, LS) ? '<p class="msg ok" id="verdict">✅ כל מה ששמור במכשיר הזה נמצא בקובץ.</p>' : '<p class="msg bad" id="verdict">⚠️ הקובץ לא זהה למה שבמכשיר עכשיו. אם רציתם לגבות את המכשיר הזה, שומרים קובץ חדש.</p>';
  }
  function preview() {
    var G = groups(loaded.data, LS), todo = Object.keys(plan(loaded.data, LS, pick)).length;
    $('view').innerHTML = '<p>גיבוי מתאריך <b>' + when(loaded.created) + '</b>, ' + loaded.count + ' פריטים. הקובץ שלם ולא נפגם.</p>' + verdict() + '<p class="small">🪙 מטבעות · ✨ ניצוצות · 🎟️ מדבקות · 📚 נושאים</p>' + G.map(function (x) {
      var p = pick[x.id] || 'add', o = x.diff.length ? [['add', 'להוסיף רק מה שחסר'], ['file', 'להחליף במה שבקובץ'], ['skip', 'לא לגעת']] : x.add.length ? [['add', 'להוסיף למכשיר'], ['skip', 'לא להוסיף']] : null;
      return '<article><h3>' + esc(x.name) + '</h3>' + (cell(x.now) + cell(x.file) === NONE + NONE ? '' : '<table><tr><th>במכשיר</th><td>' + cell(x.now) + '</td></tr><tr><th>בקובץ</th><td>' + cell(x.file) + '</td></tr></table>') +
        (o ? '<p class="small">חסרים במכשיר: ' + x.add.length + ' · שונים: ' + x.diff.length + ' · זהים: ' + x.same.length + (x.only.length ? ' · חסרים בקובץ: ' + x.only.length : '') + '</p><label>מה לעשות<select data-g="' + esc(x.id) + '">' + o.map(function (y) { return '<option value="' + y[0] + '"' + (y[0] === p ? ' selected' : '') + '>' + y[1] + '</option>'; }).join('') + '</select></label>' : x.only.length ? '<p class="msg bad">⚠️ חסרים בקובץ ' + x.only.length + ' פריטים שיש במכשיר.</p>' : '<p class="small">✅ זהה למה שבמכשיר</p>') + '</article>';
    }).join('');
    $('view').querySelectorAll('select').forEach(function (s) { s.onchange = function () { pick[s.getAttribute('data-g')] = s.value; preview(); }; });
    var over = G.some(function (x) { return pick[x.id] === 'file' && x.diff.length; });
    $('go').hidden = !todo; $('go').textContent = over && !safe ? 'קודם לשמור עותק של מה שיש עכשיו' : 'לשחזר ' + todo + ' פריטים';
    say('rmsg', todo ? '' : 'אין מה לשחזר: כל מה שנבחר כבר נמצא במכשיר.');
  }
  async function open(text) { say('rmsg', ''); $('view').innerHTML = ''; $('go').hidden = true; loaded = null; pick = {}; safe = false; var r = await check(text); if (r.error) return say('rmsg', ERR[r.error], true); loaded = r.file; preview(); }
  /* מה יש כאן, לפני ששומרים: שהורה יראה אם זה הילד והמספרים הנכונים. גיבוי ריק או חלקי נאמר במפורש */
  function here() {
    var c = collect(LS), last = +LS.getItem('cloud.lastSync') || 0, n = Object.keys(c.data).length, w = [], ok = real(c.data).length > 0, gone = lost(LS);
    $('save').disabled = !n;
    if (!n) w.push('במכשיר הזה אין שום התקדמות שמורה, ולכן אין מה לגבות. פותחים את הדף מאותו אייקון או דפדפן שהילד משתמש בו.');
    else if (!ok) w.push('נמצאו כאן רק הגדרות או פרופיל ריק, בלי התקדמות של ילד. כנראה הילד לומד מאייקון או מדפדפן אחר, וקובץ מכאן לא יגבה אותו.');
    if (gone.length) w.push(gone.length + ' פריטים שהיו במכשיר הזה כבר לא נמצאים בו. הקובץ יהיה חלקי. כדאי לגבות גם מכשיר אחר.');
    if (c.left.length) w.push(c.left.length + ' פריטים לא ייכנסו לקובץ, כי יש בהם פרטי חיבור.');
    if (n && !last) w.push('המכשיר הזה עוד לא הסתנכרן עם הענן. מה שיש רק במכשירים אחרים לא נמצא כאן.');
    var G = ok ? groups(c.data, LS).filter(function (x) { return cell(x.now) !== NONE; }) : [];
    $('here').innerHTML = (n ? '<p>במכשיר הזה שמורים <b>' + n + '</b> פריטים.' + (last ? ' סנכרון אחרון עם הענן: ' + when(last) + '.' : '') + '</p>' : '') + w.map(function (t) { return '<p class="msg bad">⚠️ ' + esc(t) + '</p>'; }).join('') +
      (G.length ? '<p class="small">לפני ששומרים, בודקים שאלה הילדים והמספרים שאתם מכירים:<br>🪙 מטבעות · ✨ ניצוצות · 🎟️ מדבקות · 📚 נושאים</p><table>' + G.map(function (x) { return '<tr><th>' + esc(x.name) + '</th><td>' + cell(x.now) + '</td></tr>'; }).join('') + '</table>' : '');
    return ok;
  }
  here();
  $('save').onclick = async function () {
    try {
      var ok = here(), b = await save(); if (!b) return say('smsg', 'השמירה בוטלה. לא נשמר קובץ.', true);
      if (!ok) return say('smsg', 'נוצר קובץ, אבל אין בו התקדמות של ילד.', true);
      say('smsg', 'נוצר קובץ עם ' + b.file.count + ' פריטים, רק מהמכשיר הזה. עוד לא סיימנו: בוחרים אותו כאן למטה כדי לוודא שנשמר.');
    } catch (e) { say('smsg', 'השמירה לא הצליחה: ' + (e && e.message || e), true); }
  };
  $('file').onchange = async function () { var f = this.files[0]; this.value = ''; if (f) await open(await f.text()); };
  $('go').onclick = async function () {
    var over = groups(loaded.data, LS).some(function (x) { return pick[x.id] === 'file' && x.diff.length; });
    if (over && !safe) { if (await save('before-restore')) { safe = true; preview(); say('rmsg', 'נוצר עותק של המצב הנוכחי. אחרי שהוא נשמר, אפשר לשחזר.'); } return; }
    try { var m = apply(LS, plan(loaded.data, LS, pick)); here(); preview(); say('rmsg', 'שוחזרו ' + m + ' פריטים. עכשיו פותחים את האתר כרגיל.'); $('go').hidden = true; }
    catch (e) { say('rmsg', 'השחזור לא הצליח, והמכשיר חזר למה שהיה: ' + (e && e.message || e), true); }
  };
})();
