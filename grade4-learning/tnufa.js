/* הכנה למבחן תנופה בעברית (כיתה ד׳). התוכן: tnufa-text.js. נטען רק כשפותחים (hubOpenExamPrep ב-shared/hub.js).
   הכפתור "ממשיכים" בוחר לבד את הצעד הבא (plan): בדיקה קצרה, לומדים את מה שחלש, מתרגלים, חוזרים על טעויות, ומבחן לדוגמה.
   תרגול: ניסיון שני, "מה הטעות שלי?" רק אחרי טעות, ואחריה שאלה דומה. במבחן אין רמזים, ואפשר לדלג ולחזור.
   שמירה: api.save({q: {שאלה: מספר}, l: {חלק שנלמד: 1}, ex: {read, lang: הציון הטוב}, run: מבחן שנעצר}).
   המספר של שאלה = דקה*10 + תוצאה (2 נכון מיד, 1 תוקן, 0 טעות). כך המיזוג בענן, שלוקח את הגבוה, שומר את התשובה המאוחרת. */
(function (G) {
'use strict';
var T = G.TNUFA || (typeof require !== 'undefined' ? require('./tnufa-text.js') : null);

/* ---------- כללים, בלי מסך (נבדק ב-test/tnufa.test.js) ---------- */
var PS = ['e', 'a', 'b', 'c', 'd'], BY = {}; T.Q.forEach(function (q) { BY[q.id] = q; });
function norm(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[.,!?:;"'׳״\-\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim(); }
function slots(q) { var a = []; q.ps.replace(/\{([^}]+)\}/g, function (_, w) { a.push(w); }); return a; }
function words(q) { return q.ps.split(' ').map(function (w) { var m = /\*([^*]+)\*/.exec(w); return { t: w.replace(/\*/g, ''), ok: !!m }; }); }
function same(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }
/* נכון או לא. שאלה פתוחה: null, הילד בודק בעצמו */
function grade(q, v) {
  if (q.y === 'open') return null;
  if (v === undefined || v === null) return false;
  if (q.y === 'mc') return v === q.o[0];
  if (q.y === 'mc2') return same(v, q.ok);
  if (q.y === 'write') return q.a.some(function (a) { return norm(a) === norm(v); });
  if (q.y === 'bank') { var s = slots(q); return s.every(function (w, i) { return v[i] === w; }); }
  if (q.y === 'order') return v.length === q.o.length && q.o.every(function (w, i) { return v[i] === w; });
  if (q.y === 'tap') { var ok = []; words(q).forEach(function (w, i) { if (w.ok) ok.push(i); }); return same(v, ok); }
  return false;
}
function code(n) { return n === undefined ? -1 : n % 10; }
function stat(d, p) { /* מצב חלק אחד: שמונה התשובות האחרונות בו */
  var l = T.Q.filter(function (q) { return q.p === p && q.y !== 'open' && d.q[q.id] !== undefined; }).sort(function (a, b) { return d.q[b.id] - d.q[a.id]; });
  var last = l.slice(0, 8), ok = last.filter(function (q) { return code(d.q[q.id]) === 2; }).length;
  return { n: l.length, r: last.length ? ok / last.length : 0, strong: l.length >= 6 && ok / last.length >= 0.75 };
}
function wrongs(d) { return T.Q.filter(function (q) { return q.y !== 'open' && (code(d.q[q.id]) === 0 || code(d.q[q.id]) === 1); }).sort(function (a, b) { return d.q[a.id] - d.q[b.id]; }); }
/* שאלות לסבב: קודם מה שטעו בו, אחר כך מה שעוד לא נראה, ומעט ממה שכבר נכון. לא יותר משתי שאלות ארוכות */
function draw(d, p, n, rnd) {
  rnd = rnd || Math.random;
  var pool = T.Q.filter(function (q) { return q.p === p && !q.x; }).map(function (q) { var c = code(d.q[q.id]); return { q: q, w: (c === 0 || c === 1 ? 0 : c < 0 ? 1 : 2) + rnd() * 0.9 + (c === 2 ? d.q[q.id] / 1e10 : 0) }; }).sort(function (a, b) { return a.w - b.w; });
  var out = [], big = 0, bad = 0;
  pool.forEach(function (x) { var b = /bank|tap|open/.test(x.q.y), c = code(d.q[x.q.id]); if (out.length >= n || (b && big >= 2) || ((c === 0 || c === 1) && bad >= 4)) return; if (b) big++; if (c === 0 || c === 1) bad++; out.push(x.q); });
  return out.sort(function (a, b) { return (/bank|tap|open/.test(a.y) ? 1 : 0) - (/bank|tap|open/.test(b.y) ? 1 : 0); });
}
function readSet(d) { /* הטקסט הבא לתרגול */
  var best = null; ['ad', 'dolphin'].forEach(function (t) { var l = T.Q.filter(function (q) { return q.t === t; }), left = l.filter(function (q) { return code(d.q[q.id]) !== 2 && !(q.y === 'open' && d.q[q.id] !== undefined); }).length; if (left && !best) best = { t: t, qs: l }; });
  return best;
}
function examSet(kind, d, rnd) {
  if (kind === 'read') return T.Q.filter(function (q) { return q.x && q.p === 'e'; });
  var out = [], n = 0; ['a', 'b', 'c', 'd'].forEach(function (p) { /* 5 מכל חלק. שאלה שעוד לא הופיעה קודמת */
    var l = T.Q.filter(function (q) { return q.x && q.p === p; }).map(function (q) { return { q: q, w: (d.q[q.id] === undefined ? 0 : 1) + (rnd || Math.random)() * 0.9 }; }).sort(function (a, b) { return a.w - b.w; }), ks = {}, a = [], b = [];
    l.forEach(function (x) { if (ks[x.q.k]) b.push(x.q); else { ks[x.q.k] = 1; a.push(x.q); } }); n = 5; out = out.concat(a.concat(b).slice(0, n)); });
  return out;
}
/* הצעד הבא. סדר החשיבות: מה שנבדק במבחן עצמו (קריאה) מתחלף עם החלק החלש ביותר */
function plan(d, last) {
  var l = d.l || {}, ex = d.ex || {};
  if (d.run) return { k: 'resume', t: 'ממשיכים במבחן שהתחלתם' };
  if (!l.check) return { k: 'check', t: 'מתחילים בבדיקה קצרה', s: '8 שאלות, כדי לדעת מה כבר חזק' };
  var weak = ['a', 'b', 'c', 'd'].filter(function (p) { return !stat(d, p).strong; }).sort(function (a, b) { var x = stat(d, a), y = stat(d, b); return (l[a] ? 0.3 : 0) + x.r - (l[b] ? 0.3 : 0) - y.r; }), rd = readSet(d);
  var p = rd && (last !== 'e' || !weak.length) ? 'e' : weak[0];
  if (p) return !l[p] ? { k: 'learn', p: p, t: 'לומדים: ' + T.PARTS[p].n, s: '5 צעדים קצרים, ואז מתרגלים' } : { k: 'round', p: p, t: 'מתרגלים: ' + T.PARTS[p].n, s: p === 'e' ? T.TEXTS[rd.t].n : 'סבב קצר' };
  if (ex.read === undefined) return { k: 'exam', e: 'read', t: 'מבחן לדוגמה: קריאה', s: 'שני טקסטים, כמו במבחן' };
  if (ex.lang === undefined) return { k: 'exam', e: 'lang', t: 'מבחן לדוגמה: לשון', s: '20 שאלות מכל החלקים' };
  if (wrongs(d).length) return { k: 'fix', t: 'חוזרים על מה שטעיתם', s: 'כל שאלה שתצליחו יורדת מהרשימה' };
  return { k: 'done', t: 'הכול חזק! סבב לחימום', s: 'שאלות מכל החלקים' };
}
var RULES = { norm: norm, slots: slots, words: words, grade: grade, stat: stat, wrongs: wrongs, draw: draw, readSet: readSet, examSet: examSet, plan: plan, code: code };
if (typeof module !== 'undefined') module.exports = RULES;
if (typeof document === 'undefined') return;

/* ---------- מסך ---------- */
var api, root, D, R = null, last = '', opener = null, scr = null;
var CSS = '#tnRoot{position:fixed;inset:0;z-index:900;overflow-y:auto;background:#F3F8F5;color:#1E3A34;direction:rtl;text-align:right;font:500 18px/1.6 "Segoe UI",Arial,sans-serif;-webkit-overflow-scrolling:touch}'
+ '#tnRoot *{box-sizing:border-box}#tnRoot .tn-w{max-width:680px;margin:0 auto;padding:12px 14px 90px}#tnRoot h1{font-size:24px;line-height:1.3;margin:14px 0 4px;font-weight:900}#tnRoot h2{font-size:20px;margin:22px 0 8px;font-weight:900}#tnRoot p{margin:6px 0}'
+ '#tnRoot button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}#tnRoot button:focus-visible,#tnRoot summary:focus-visible,#tnRoot input:focus-visible,#tnRoot textarea:focus-visible,#tnRoot [role=button]:focus-visible{outline:3px solid #F59E0B;outline-offset:2px}'
+ '.tn-top{display:flex;align-items:center;gap:10px}.tn-x{min-width:48px;min-height:48px;border:2px solid #C9DBD2;border-radius:14px;background:#fff;font-weight:800!important;padding:4px 14px}.tn-bar{flex:1;height:12px;border-radius:9px;background:#D8E6DF;overflow:hidden}.tn-bar i{display:block;height:100%;background:#0E7C66;border-radius:9px;transition:width .3s}'
+ '.tn-go{display:block;width:100%;min-height:60px;margin:14px 0 0;padding:12px 16px;border:0;border-radius:18px;background:#0E7C66;color:#fff!important;font-size:20px!important;font-weight:900!important;box-shadow:0 5px 0 #075344;text-align:center}.tn-go small{display:block;font-size:15px;font-weight:600}.tn-go:disabled{background:#AEBFB7;box-shadow:none;cursor:default}'
+ '.tn-2{display:block;width:100%;min-height:52px;margin:10px 0 0;padding:10px 14px;border:2px solid #0E7C66;border-radius:16px;background:#fff;font-weight:800!important}.tn-card{background:#fff;border:2px solid #D8E6DF;border-radius:18px;padding:14px 16px;margin:12px 0}'
+ '.tn-part{display:grid;grid-template-columns:44px 1fr auto;gap:2px 10px;align-items:center;width:100%;min-height:76px;margin:10px 0 0;padding:10px 14px;text-align:right;background:#fff;border:2px solid var(--c);border-radius:18px;box-shadow:0 4px 0 var(--c)}.tn-part>i{font-style:normal;font-size:30px;grid-row:1/3}.tn-part b{font-size:18px;line-height:1.3}.tn-part small{font-size:15px;line-height:1.35;grid-column:2}.tn-part em{font-style:normal;font-size:15px;font-weight:800;color:var(--c);grid-row:1/3;grid-column:3}'
+ '.tn-ps{white-space:pre-line;background:#fff;border-inline-start:6px solid #0E7C66;border-radius:12px;padding:12px 16px;margin:12px 0;font-size:19px;line-height:1.8}.tn-ps strong,.tn-r strong{background:#FFF0C2;border-radius:5px;padding:0 4px}.tn-q{font-size:20px;font-weight:800;line-height:1.5;margin:14px 0 10px}'
+ '.tn-o{display:block;width:100%;min-height:54px;margin:9px 0 0;padding:10px 16px;text-align:right;background:#fff;border:2px solid #B9CEC4;border-radius:15px;font-size:18px!important;font-weight:600!important;line-height:1.45}.tn-nq .tn-o,.tn-ps.tn-nq{font-size:23px!important}.tn-o.on{border-color:#0E7C66;background:#DFF2EA;box-shadow:inset 0 0 0 2px #0E7C66}.tn-o.ok{border-color:#15803D;background:#DCFCE7}.tn-o.no{border-color:#B42318;background:#FEE9E7}.tn-o:disabled{cursor:default}.tn-o .n{display:inline-block;min-width:28px;margin-inline-end:8px;border-radius:9px;background:#0E7C66;color:#fff;text-align:center;font-weight:900}'
+ '.tn-bl{display:inline-block;min-width:74px;min-height:40px;padding:0 10px;margin:3px;border:2px dashed #0E7C66;border-radius:10px;background:#F3F8F5;font-weight:800!important;line-height:1.7;vertical-align:middle}.tn-bl.ok{border-style:solid;border-color:#15803D;background:#DCFCE7}.tn-bl.no{border-style:solid;border-color:#B42318;background:#FEE9E7}.tn-ch{display:flex;flex-wrap:wrap;gap:9px;margin:12px 0}.tn-ch button{min-height:48px;min-width:56px;padding:6px 18px;border:2px solid #0E7C66;border-radius:14px;background:#fff;font-weight:800!important;font-size:19px!important}.tn-ch button:disabled{opacity:.35}'
+ '.tn-tap{line-height:2.5!important}.tn-tap span{display:inline-block;padding:0 6px;margin:0 1px;border-radius:9px;border:2px solid transparent;line-height:1.8;cursor:pointer}.tn-tap span.on{border-color:#0E7C66;background:#DFF2EA}.tn-tap span.ok{border-color:#15803D;background:#DCFCE7;font-weight:800}.tn-tap span.no{border-color:#B42318;background:#FEE9E7}'
+ '#tnRoot input[type=text],#tnRoot textarea{width:100%;min-height:54px;padding:10px 14px;border:2px solid #0E7C66;border-radius:14px;background:#fff;color:inherit;font-family:inherit;font-size:20px;font-weight:700;line-height:1.5}#tnRoot textarea{min-height:120px;font-weight:500;font-size:18px}.tn-fb{margin:14px 0 0;padding:12px 16px;border-radius:15px;background:#FFF3D6;border:2px solid #F59E0B}.tn-fb.ok{background:#DCFCE7;border-color:#15803D}.tn-fb b{display:block}.tn-hint{margin-top:10px;padding:10px 14px;background:#fff;border-radius:12px;border:2px solid #F5D08A}.tn-hint p+p{border-top:1px dashed #E3C98E;padding-top:6px}'
+ '.tn-ck{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:8px 0;cursor:pointer}.tn-ck input{width:26px;height:26px;flex:none;margin:2px 0 0;accent-color:#0E7C66}.tn-row{display:flex;gap:10px}.tn-row>*{flex:1}.tn-tb{width:100%;border-collapse:collapse;background:#fff;margin:12px 0;font-size:17px}.tn-tb caption{font-weight:900;text-align:right;padding:4px 0}.tn-tb th,.tn-tb td{border:2px solid #C9DBD2;padding:8px 10px;text-align:right;vertical-align:top}.tn-tb th{background:#DFF2EA}.tn-txt p{font-size:19px;line-height:1.85;margin:12px 0}.tn-d{background:#fff;border:2px solid #D8E6DF;border-radius:15px;margin:9px 0 0}.tn-d>summary{min-height:50px;padding:11px 15px;font-weight:800;cursor:pointer}.tn-d>div{padding:0 15px 12px}.tn-r{font-size:17px}'
+ '@media(prefers-reduced-motion:reduce){.tn-bar i{transition:none}}';
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function rich(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/_{3}/g, '<span aria-label="מקום ריק">______</span>'); }
function el(tag, cls, html, par) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (par) par.appendChild(e); if (tag === 'button') e.type = 'button'; return e; }
function btn(par, cls, html, fn) { var b = el('button', cls, html, par); b.onclick = fn; return b; }
function shuf(a, seed) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; var j = Math.floor(seed / 233280 * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function sd(s, n) { for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 233280; return n; }
function save() { api.save(D); }
function mark(q, c) { D.q[q.id] = Math.floor(Date.now() / 60000) * 10 + c; }
function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
function page(back, bar) {
  hush(); root.innerHTML = ''; root.scrollTop = 0; var w = el('div', 'tn-w', undefined, root), t = el('div', 'tn-top', undefined, w);
  btn(t, 'tn-x', back ? '→ חזרה' : '→ יציאה', back || close).setAttribute('aria-label', back ? 'חזרה' : 'יציאה מההכנה');
  if (bar !== undefined) el('div', 'tn-bar', '<i style="width:' + Math.round(bar * 100) + '%"></i>', t); return w;
}
function head(w, t) { var h = el('h1', '', t, w); h.tabIndex = -1; h.focus({ preventScroll: true }); return h; }

function home() {
  R = null; var w = page(), pl = plan(D, last), left = days(); head(w, '📝 הכנה למבחן תנופה');
  el('p', '', left > 1 ? 'המבחן בעוד <b>' + left + ' ימים</b>. כל יום קצת, וזה מספיק.' : left === 1 ? 'המבחן <b>מחר</b>. חוזרים בנחת והולכים לישון מוקדם.' : left === 0 ? 'המבחן <b>היום</b>. בהצלחה!' : 'מתאמנים בקריאה ובלשון.', w);
  btn(w, 'tn-go', '▶ ' + esc(pl.t) + (pl.s ? '<small>' + esc(pl.s) + '</small>' : ''), function () { go(pl); });
  el('h2', '', 'חמישה דברים שכדאי לדעת', w);
  PS.forEach(function (p) { var P = T.PARTS[p], s = stat(D, p); var b = btn(w, 'tn-part', '<i aria-hidden="true">' + P.i + '</i><b>' + P.n + '</b><small>' + P.s + '</small><em>' + (s.strong ? '💪 חזק' : s.n ? 'בדרך' : 'חדש') + '</em>', function () { part(p); }); b.style.setProperty('--c', P.c); b.dataset.p = p; });
  el('h2', '', 'מבחן לדוגמה', w);
  var ex = D.ex; [['read', '📖 קריאה: שני טקסטים, 17 שאלות'], ['lang', '✏️ לשון: 20 שאלות']].forEach(function (x) { btn(w, 'tn-2', x[1] + (ex[x[0]] !== undefined ? ' · הכי טוב ' + ex[x[0]] + '%' : ''), function () { exam(x[0]); }).dataset.ex = x[0]; });
  var wr = wrongs(D).length; if (wr) btn(w, 'tn-2', '🔁 חוזרים על טעויות (' + wr + ')', fix);
  el('h2', '', 'עוד עזרה', w);
  btn(w, 'tn-2', '✅ בודקים את הדף מבית הספר', sheet);
  var d = el('details', 'tn-d', '<summary>🎒 טיפים ליום המבחן</summary><div><ul>' + T.TIPS.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>', w); d.id = 'tnTips';
}
function days() { var p = String(api.until || '').split('-'); if (p.length < 3) return -1; var n = new Date(); return Math.round((new Date(+p[0], p[1] - 1, +p[2]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); }
function go(pl) {
  if (pl.k === 'resume') return resume(); if (pl.k === 'check') return start('check', '', T.CHECK.map(function (i) { return BY[i]; }));
  if (pl.k === 'learn') return learn(pl.p, 0); if (pl.k === 'round') return round(pl.p); if (pl.k === 'exam') return exam(pl.e); if (pl.k === 'fix') return fix();
  start('round', 'mix', ['a', 'b', 'c', 'd'].reduce(function (o, p) { return o.concat(draw(D, p, 2)); }, []));
}
function part(p) {
  var P = T.PARTS[p], w = page(home), s = stat(D, p); head(w, P.i + ' ' + P.n); el('p', '', esc(P.s), w);
  btn(w, D.l[p] ? 'tn-2' : 'tn-go', '💡 לומדים: 5 צעדים קצרים', function () { learn(p, 0); });
  if (p === 'e') {
    ['ad', 'dolphin'].forEach(function (t) { btn(w, 'tn-2', '✍️ ' + T.TEXTS[t].g + ': ' + T.TEXTS[t].n, function () { round('e', t); }); });
    if (api.onTopic) { el('h2', '', 'עוד טקסטים קצרים', w); btn(w, 'tn-2', '📖 סיפורים קצרים', function () { close(); api.onTopic('heb-read1'); }); btn(w, 'tn-2', '🔎 טקסטים של מידע', function () { close(); api.onTopic('heb-read2'); }); }
  } else btn(w, D.l[p] ? 'tn-go' : 'tn-2', '✍️ מתרגלים', function () { round(p); });
}

/* ---------- לומדים ---------- */
function learn(p, i) {
  var L = T.LEARN[p], st = L[i], w = page(home, i / L.length); head(w, (st.bot ? '🤖 ' : '💡 ') + (st.bot ? 'עוזרים לרובוט' : T.PARTS[p].n));
  el('div', 'tn-ps', rich(st.s), w); el('div', 'tn-q', esc(st.q), w); var fb;
  shuf(st.o, sd(p + i, Date.now() % 9973)).forEach(function (o) {
    btn(w, 'tn-o', esc(o[0]), function () {
      var ok = o === st.o[0]; this.classList.add(ok ? 'ok' : 'no'); this.disabled = true; if (fb) fb.remove(); fb = el('div', 'tn-fb' + (ok ? ' ok' : ''), esc(o[1]), w); fb.setAttribute('role', 'status');
      if (!ok) return fb.scrollIntoView({ block: 'nearest' });
      w.querySelectorAll('.tn-o').forEach(function (b) { b.disabled = true; }); el('div', 'tn-ps tn-r', '<b>📌 זוכרים:</b> ' + rich(st.r), w);
      var n = btn(w, 'tn-go', i < L.length - 1 ? 'הלאה ←' : 'עכשיו מתרגלים ←', function () { if (i < L.length - 1) return learn(p, i + 1); D.l[p] = 1; save(); round(p); }); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    }); });
}

/* ---------- סוגי השאלות: מציירים, ומדווחים על כל שינוי. seed שומר על אותו סדר כשחוזרים לשאלה ---------- */
function draw1(q, box, v, on, seed) {
  var api1 = { mark: function () {}, lock: function () { box.querySelectorAll('button,input,textarea').forEach(function (b) { b.disabled = true; }); box.dataset.lock = 1; } };
  if (q.ps && !/bank|tap/.test(q.y)) el('div', 'tn-ps', rich(q.ps), box);
  if (q.k === 'niq') box.classList.add('tn-nq');
  el('div', 'tn-q', esc(q.q), box); var B = [], all;
  if (q.y === 'mc') {
    shuf(q.o, seed).forEach(function (o) { var b = btn(box, 'tn-o' + (o === v ? ' on' : ''), esc(o), function () { v = o; B.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); on(v); }); b.o = o; B.push(b); });
    api1.mark = function (fin) { B.forEach(function (b) { if (b.o === v && v !== q.o[0]) { b.classList.remove('on'); b.classList.add('no'); b.disabled = true; } if ((fin || v === q.o[0]) && b.o === q.o[0]) b.classList.add('ok'); }); v = null; };
  } else if (q.y === 'mc2') {
    v = v || []; all = shuf(q.ok.concat(q.o), seed); all.forEach(function (o) { var b = btn(box, 'tn-o' + (v.indexOf(o) >= 0 ? ' on' : ''), esc(o), function () { var i = v.indexOf(o); if (i >= 0) v.splice(i, 1); else { v.push(o); if (v.length > q.ok.length) v.shift(); } B.forEach(function (x) { x.classList.toggle('on', v.indexOf(x.o) >= 0); x.setAttribute('aria-pressed', v.indexOf(x.o) >= 0); }); on(v.length === q.ok.length ? v : null); }); b.o = o; B.push(b); });
    api1.mark = function (fin) { B.forEach(function (b) { var r = q.ok.indexOf(b.o) >= 0; if (fin && r) b.classList.add('ok'); if (fin && !r && v.indexOf(b.o) >= 0) b.classList.add('no'); }); };
    api1.part = function () { var n = v.filter(function (x) { return q.ok.indexOf(x) >= 0; }).length; return n ? 'אחת מהתשובות נכונה. חפשו את השנייה.' : 'שתי התשובות האלה לא מתאימות.'; };
  } else if (q.y === 'order') {
    v = v || []; var put = function () { B.forEach(function (x) { var i = v.indexOf(x.o); x.classList.toggle('on', i >= 0); x.innerHTML = '<span class="n">' + (i >= 0 ? i + 1 : '&nbsp;') + '</span>' + esc(x.o); }); };
    all = shuf(q.o, seed); if (all.every(function (o, i) { return o === q.o[i]; })) all.reverse();
    all.forEach(function (o) { var b = btn(box, 'tn-o', '', function () { var i = v.indexOf(o); if (i >= 0) v.splice(i); else v.push(o); put(); on(v.length === q.o.length ? v : null); }); b.o = o; B.push(b); }); put();
    api1.mark = function (fin) { if (!fin) return; v = q.o.slice(); put(); B.forEach(function (b) { b.classList.add('ok'); }); };
    api1.part = function () { var n = 0; while (v[n] === q.o[n]) n++; return n ? (n === 1 ? 'המשפט הראשון במקום הנכון. ' : n + ' המשפטים הראשונים במקום הנכון. ') + 'לחצו על משפט כדי להוריד אותו, ונסו שוב.' : 'חפשו מה קורה לפני כל השאר. לחצו על משפט כדי להוריד אותו.'; };
  } else if (q.y === 'write') {
    var inp = el('input', '', undefined, box); inp.type = 'text'; inp.value = v || ''; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', 'המילה שחסרה'); inp.placeholder = 'כותבים כאן מילה אחת';
    inp.oninput = function () { on(inp.value.trim() || null); }; inp.onkeydown = function (e) { if (e.key === 'Enter') { var g = root.querySelector('.tn-go'); if (g && !g.disabled) g.click(); } };
    api1.mark = function (fin) { if (fin) el('p', '', 'התשובה: <b>' + esc(q.a[0]) + '</b>', box); };
  } else if (q.y === 'open') {
    var ta = el('textarea', '', undefined, box); ta.value = v || ''; ta.setAttribute('aria-label', 'התשובה שלי'); ta.placeholder = 'כותבים כאן, או במחברת'; ta.oninput = function () { on(ta.value); };
  } else if (q.y === 'tap') {
    v = v || []; var W = words(q), d = el('div', 'tn-ps tn-tap', undefined, box), S = W.map(function (x, i) {
      var s = el('span', v.indexOf(i) >= 0 ? 'on' : '', esc(x.t), d); d.appendChild(document.createTextNode(' ')); s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-pressed', v.indexOf(i) >= 0);
      s.onclick = function () { if (box.dataset.lock) return; var k = v.indexOf(i); if (k >= 0) v.splice(k, 1); else v.push(i); s.className = k >= 0 ? '' : 'on'; s.setAttribute('aria-pressed', k < 0); cnt.textContent = 'סימנתם ' + v.length + ' מתוך ' + need; on(v.length ? v : null); };
      s.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); } }; return s; }), need = W.filter(function (x) { return x.ok; }).length, cnt = el('p', '', 'סימנתם ' + v.length + ' מתוך ' + need, box);
    api1.mark = function (fin) { S.forEach(function (s, i) { if (fin) s.className = W[i].ok ? 'ok' : v.indexOf(i) >= 0 ? 'no' : ''; }); };
    api1.part = function () { var g = v.filter(function (i) { return W[i].ok; }).length, b = v.length - g; return 'מצאתם ' + g + ' מתוך ' + need + '.' + (b ? (b === 1 ? ' מילה אחת שסימנתם לא שייכת.' : ' ' + b + ' מילים שסימנתם לא שייכות.') : ' חפשו עוד.'); };
  } else if (q.y === 'bank') {
    var A = slots(q), box2 = el('div', 'tn-ps', undefined, box), ch = el('div', 'tn-ch', undefined, box), sl = [], fixd = []; v = v || A.map(function () { return null; });
    var full = function () { return v.every(Boolean) ? v : null; }, paint = function () { sl.forEach(function (b, i) { b.textContent = v[i] || '(' + (i + 1) + ')'; b.setAttribute('aria-label', 'מקום ' + (i + 1) + ': ' + (v[i] || 'ריק')); }); [].forEach.call(ch.children, function (b) { b.disabled = v.indexOf(b.w) >= 0; }); };
    q.ps.split(/\{[^}]+\}/).forEach(function (t, i) { el('span', '', rich(t), box2); if (i < A.length) sl.push(btn(box2, 'tn-bl', '', function () { if (fixd[i]) return; v[i] = null; sl[i].classList.remove('no'); paint(); on(full() || (v.some(Boolean) && R.k === 'exam' ? v : null)); })); });
    shuf(A.concat(q.extra || []), seed).forEach(function (x) { btn(ch, '', esc(x), function () { var i = v.indexOf(null); if (i < 0) return; v[i] = x; paint(); on(full() || (R.k === 'exam' ? v : null)); }).w = x; }); paint();
    api1.mark = function (fin) { A.forEach(function (x, i) { if (v[i] === x) { fixd[i] = 1; sl[i].classList.add('ok'); } else if (fin) { sl[i].classList.add('no'); sl[i].textContent = (v[i] ? v[i] + ' ← ' : '') + x; } else v[i] = null; }); if (!fin) paint(); };
    api1.part = function () { return 'מה שנכון נשאר בירוק. השלימו שוב את המקומות הריקים.'; };
  }
  return api1;
}

/* ---------- טקסט ---------- */
function textHtml(t) { var x = T.TEXTS[t]; return '<div class="tn-txt">' + x.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (x.tb ? '<table class="tn-tb"><caption>' + esc(x.tb.n) + '</caption><tr>' + x.tb.h.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr>' + x.tb.r.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' : '') + (x.li ? '<p><b>חשוב לדעת</b></p><ul>' + x.li.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }
function showText(t, then, first) {
  var w = page(first ? home : then); head(w, esc(T.TEXTS[t].n)); if (first) el('p', '', 'קוראים את כל הטקסט בנחת. אפשר לחזור אליו בכל שאלה.', w); el('div', 'tn-card', textHtml(t), w); btn(w, 'tn-go', first ? 'קראתי, לשאלות ←' : 'חזרה לשאלה ←', then); if (scr && !first) root.scrollTop = scr;
}

/* ---------- סבב ומבחן ---------- */
function round(p, t) { if (p === 'e') { var s = t ? { t: t, qs: T.Q.filter(function (q) { return q.t === t; }) } : readSet(D) || { t: 'dolphin', qs: T.Q.filter(function (q) { return q.t === 'dolphin'; }) }; return start('round', 'e', s.qs); } start('round', p, draw(D, p, 8)); }
function fix() { var l = wrongs(D).slice(0, 8); if (!l.length) return home(); start('round', 'fix', l.sort(function (a, b) { return (a.t || '').localeCompare(b.t || ''); })); }
function start(k, id, qs) { R = { k: k, id: id, qs: qs, i: 0, v: {}, res: [], seen: {}, add: 0, seed: Date.now() % 9973 }; scr = 0; ask(); }
function exam(e) { if (D.run) { var o = JSON.parse(D.run); if (o.id === e) return resume(); } start('exam', e, examSet(e, D)); }
function keep() { D.run = JSON.stringify({ id: R.id, qs: R.qs.map(function (q) { return q.id; }), i: R.i, v: R.v, seen: R.seen, seed: R.seed }); save(); }
function resume() { var o; try { o = JSON.parse(D.run); } catch (e) {} if (!o || !o.qs.every(function (i) { return BY[i]; })) { D.run = ''; save(); return home(); } R = { k: 'exam', id: o.id, qs: o.qs.map(function (i) { return BY[i]; }), i: o.i, v: o.v, seen: o.seen || {}, seed: o.seed, res: [] }; ask(); }
function ask() {
  var q = R.qs[R.i], ex = R.k === 'exam'; if (!q) return ex ? review() : finish();
  if (q.t && !R.seen[q.t]) { return showText(q.t, function () { if (!R) return; R.seen[q.t] = 1; scr = 0; ask(); }, true); }
  var w = page(home, R.i / R.qs.length), tries = 0, val = R.v[q.id], TG = T.TAGS[q.k], seed = sd(q.id, R.seed);
  el('p', '', '<b>' + (ex ? 'שאלה ' : '') + (R.i + 1) + '</b> מתוך ' + R.qs.length + (ex ? '' : ' · ' + esc(TG.n)), w).tabIndex = -1;
  if (q.t) btn(w, 'tn-2', '📖 חוזרים לטקסט', function () { if (ex) keep(); showText(q.t, ask); });
  var box = el('div', '', undefined, w), C, act;
  C = draw1(q, box, val && typeof val === 'object' ? val.slice() : val, function (v) { val = v; if (ex || q.y === 'open') { if (v === null) delete R.v[q.id]; else R.v[q.id] = v; if (ex) { keep(); act.textContent = label(); } } else act.disabled = v === null; }, seed);
  var fb = el('div', '', undefined, w); fb.setAttribute('role', 'status');
  if (!ex && !q.t && q.k !== 'niq' && api.speak) { var sp = btn(el('div', '', undefined, w), 'tn-x', '🔊 הקראה', function () { api.speak((q.ps ? q.ps.replace(/[*{}]/g, '') + '. ' : '') + q.q); }); sp.style.marginTop = '12px'; }
  if (ex) {
    var label = function () { return R.i < R.qs.length - 1 ? (R.v[q.id] ? 'הבא ←' : 'מדלגים בינתיים ←') : 'לסיום ←'; }, rw = el('div', 'tn-row', undefined, w);
    if (R.i) btn(rw, 'tn-2', '→ הקודם', function () { R.i--; keep(); ask(); }).style.marginTop = '14px'; act = btn(rw, 'tn-go', label(), function () { R.i++; keep(); ask(); }); return;
  }
  var nxt = function () { R.i++; ask(); }, end = function (c, html, ok) {
    mark(q, c); save(); R.res.push([q.id, c]); C.lock(); fb.innerHTML = '<div class="tn-fb' + (ok ? ' ok' : '') + '">' + html + '</div>';
    if (R.k === 'round' && !c && !q.t && R.add < 2) { var used = R.qs, s = T.Q.filter(function (x) { return x.k === q.k && x.p === q.p && !x.x && used.indexOf(x) < 0 && x.y !== 'open'; })[0]; if (s) { R.add++; R.qs.splice(R.i + 1, 0, s); } }
    act.disabled = false; act.textContent = R.i < R.qs.length - 1 ? 'הלאה ←' : 'סיימתי ←'; act.onclick = nxt; act.focus({ preventScroll: true }); act.scrollIntoView({ block: 'nearest' });
  };
  if (q.y === 'open') { act = btn(w, 'tn-go', 'כתבתי, רוצה לבדוק', function () {
      C.lock(); fb.innerHTML = '<div class="tn-fb ok"><b>תשובה לדוגמה</b>' + esc(q.m) + '</div><p><b>בודקים את עצמנו:</b></p>'; checks(fb, q, function (n) { R.open = n; });
      act.textContent = R.i < R.qs.length - 1 ? 'הלאה ←' : 'סיימתי ←'; act.onclick = function () { mark(q, R.open === q.c.length ? 2 : R.open ? 1 : 0); R.open = 0; save(); nxt(); }; }); return; }
  act = btn(w, 'tn-go', 'בדיקה', function () {
    var ok = grade(q, val), sel = val, two = q.y === 'mc' && q.o.length === 2; if (window.Play && Play.answer && !tries && R.k !== 'check') Play.answer(ok, true);
    if (ok) { C.mark(true); return end(tries ? 1 : 2, '<b>' + (tries ? '🌱 תיקנתם לבד!' : '✅ נכון!') + '</b>' + esc(q.e), true); }
    if (tries || two || R.k === 'check') { C.mark(true); return end(0, '<b>עוד לא. ' + (q.y === 'mc' ? 'התשובה הנכונה בירוק.' : 'ככה זה נכון:') + '</b>' + esc(q.e)); }
    tries = 1; var msg = C.part ? C.part() : 'עוד לא. נסו שוב.', st = hints(q, sel), n = 0; C.mark(false); val = q.y === 'mc' || q.y === 'bank' ? null : val; act.disabled = val === null;
    fb.innerHTML = '<div class="tn-fb"><b>' + esc(msg) + '</b></div>'; var f = fb.firstChild, hb = btn(f, 'tn-2', '💡 מה הטעות שלי?', function () { var h = f.querySelector('.tn-hint') || el('div', 'tn-hint', undefined, f); f.insertBefore(h, hb); el('p', '', esc(st[n++]), h); if (n >= st.length) hb.remove(); else hb.textContent = '💡 עוד רמז'; f.scrollIntoView({ block: 'nearest' }); });
    f.scrollIntoView({ block: 'nearest' });
  }); act.disabled = true;
}
/* קודם מה אומרת המילה שנבחרה, אחר כך הכוונה לפי סוג השאלה */
function hints(q, v) { var o = [], w = q.y === 'bank' ? v.filter(function (x, i) { return x !== slots(q)[i]; })[0] : v; if (typeof w === 'string' && T.MEAN[w] && q.y !== 'write') o.push((q.y === 'bank' ? 'בדקו את "' + w + '". ' : '') + T.MEAN[w]); if (q.h) o.push(q.h); return o.concat(T.TAGS[q.k].h); }
function checks(par, q, on) { var n = 0; q.c.forEach(function (c) { var l = el('label', 'tn-ck', '<input type="checkbox"><span>' + esc(c) + '</span>', par); l.firstChild.onchange = function () { n += this.checked ? 1 : -1; on(n); }; }); }
function finish() {
  var ok = R.res.filter(function (r) { return r[1] === 2; }).length, n = R.res.length, was = R; if (R.k === 'check') D.l.check = 1; save(); last = R.id === 'fix' || R.id === 'mix' ? last : R.k === 'check' ? '' : R.id; if (n && api.onRound) api.onRound(ok, n, false);
  var w = page(home, 1); head(w, was.k === 'check' ? '🔎 הבדיקה הסתיימה' : ok === n ? '🎉 הכול נכון!' : '👏 סיימתם סבב'); el('p', '', ok + ' מתוך ' + n + ' נכונות בניסיון הראשון.', w);
  if (was.k === 'check') { var l = ['a', 'b', 'c', 'd'].map(function (p) { var r = was.res.filter(function (x) { return BY[x[0]].p === p; }); return [p, r.filter(function (x) { return x[1] === 2; }).length, r.length]; }); el('div', 'tn-card', l.map(function (x) { return '<p>' + T.PARTS[x[0]].i + ' ' + T.PARTS[x[0]].n.replace('?', '') + ': <b>' + (x[1] === x[2] ? 'התחלה חזקה' : 'כדאי ללמוד') + '</b></p>'; }).join(''), w); }
  else { var bad = {}; was.res.forEach(function (r) { if (r[1] < 2) bad[T.TAGS[BY[r[0]].k].n] = 1; }); bad = Object.keys(bad); if (bad.length) el('div', 'tn-card', '<b>כדאי לחזור על:</b> ' + bad.map(esc).join(' · '), w); }
  var pl = plan(D, last); btn(w, 'tn-go', '▶ ' + esc(pl.t) + (pl.s ? '<small>' + esc(pl.s) + '</small>' : ''), function () { go(pl); }); btn(w, 'tn-2', 'מספיק להיום', home);
}
function review() {
  var miss = []; R.qs.forEach(function (q, i) { var v = R.v[q.id]; if (v === undefined || v === '' || v === null) miss.push(i); });
  var w = page(home, 1); head(w, 'רגע לפני שמסיימים'); el('p', '', miss.length ? (miss.length === 1 ? 'נשארה שאלה אחת ריקה.' : 'נשארו ' + miss.length + ' שאלות ריקות.') : 'עניתם על כל השאלות. כל הכבוד!', w);
  if (miss.length) { var c = el('div', 'tn-ch', undefined, w); miss.forEach(function (i) { btn(c, '', 'שאלה ' + (i + 1), function () { R.i = i; ask(); }); }); }
  btn(w, 'tn-2', '→ חוזרים לבדוק', function () { R.i = R.qs.length - 1; ask(); }); btn(w, 'tn-go', 'מסיימים ורואים תוצאה', result);
}
function say(q, v) { if (v === undefined || v === null || v === '') return 'לא עניתם'; if (q.y === 'tap') { var W = words(q); return v.map(function (i) { return W[i].t; }).join(', '); } return [].concat(v).map(function (x) { return x || '(ריק)'; }).join(' · '); }
function right(q) { return q.y === 'mc' ? q.o[0] : q.y === 'mc2' ? q.ok.join(' · ') : q.y === 'write' ? q.a[0] : q.y === 'bank' ? slots(q).join(' · ') : q.y === 'order' ? q.o.join(' · ') : words(q).filter(function (x) { return x.ok; }).map(function (x) { return x.t.replace(/[.,"?]/g, ''); }).join(', '); }
function result() {
  var au = R.qs.filter(function (q) { return q.y !== 'open'; }), op = R.qs.filter(function (q) { return q.y === 'open'; }), g = au.map(function (q) { return grade(q, R.v[q.id]); }), ok = g.filter(Boolean).length, pct = Math.round(ok / au.length * 100), ps = {}, was = R;
  au.forEach(function (q, i) { mark(q, g[i] ? 2 : 0); var k = q.t || q.p, o = ps[k] = ps[k] || [0, 0]; o[1]++; if (g[i]) o[0]++; });
  D.ex[R.id] = Math.max(D.ex[R.id] || 0, pct); D.run = ''; save(); if (api.onRound) api.onRound(ok, au.length, true);
  var w = page(home, 1); head(w, pct >= 80 ? '🎉 מוכנים!' : pct >= 60 ? '👏 כמעט שם' : '🌱 עכשיו יודעים על מה לעבוד'); el('p', '', '<b>' + ok + ' מתוך ' + au.length + '</b> נכונות (' + pct + '%).', w);
  el('div', 'tn-card', Object.keys(ps).map(function (k) { return '<p>' + esc(T.TEXTS[k] ? T.TEXTS[k].n : T.PARTS[k].n.replace('?', '')) + ': <b>' + ps[k][0] + ' מתוך ' + ps[k][1] + '</b></p>'; }).join(''), w);
  if (op.length) { el('h2', '', 'השאלות שכתבתם', w); el('p', '', 'קוראים את התשובה שלכם, ומסמנים מה יש בה.', w); op.forEach(function (q) { var c = el('div', 'tn-card', '<b>' + esc(q.q) + '</b><p>כתבתם: ' + esc(was.v[q.id] || 'לא עניתם') + '</p><p>תשובה לדוגמה: ' + esc(q.m) + '</p>', w); mark(q, 0); checks(c, q, function (n) { mark(q, n === q.c.length ? 2 : n ? 1 : 0); save(); }); }); save(); }
  var bad = au.filter(function (q, i) { return !g[i]; }); if (bad.length) { el('h2', '', 'לומדים מהטעויות', w); bad.forEach(function (q) { el('details', 'tn-d', '<summary>' + esc(q.q) + '</summary><div>' + (q.ps ? '<p>' + (q.y === 'bank' ? rich(q.ps.replace(/\{[^}]+\}/g, '___')) : q.y === 'tap' ? '' : rich(q.ps)) + '</p>' : '') + '<p>עניתם: ' + esc(say(q, was.v[q.id])) + '</p><p>נכון: <b>' + esc(right(q)) + '</b></p><p>' + esc(q.e) + '</p></div>', w); }); btn(w, 'tn-go', '🔁 מתרגלים את הטעויות', fix); }
  btn(w, 'tn-2', 'חזרה להכנה', home);
}
function sheet() {
  var w = page(home); head(w, '✅ בודקים את הדף מבית הספר'); el('p', '', 'קודם עונים לבד על הדף, ורק אז פותחים את התשובה.', w);
  T.SHEET.forEach(function (s) { el('h2', '', 'חלק ' + s[0] + '׳', w); s[1].forEach(function (x) { el('details', 'tn-d', '<summary>שאלה ' + x[0] + '</summary><div><p><b>' + esc(x[1]) + '</b></p>' + (x[2] ? '<p>' + esc(x[2]) + '</p>' : '') + '</div>', w); }); });
}
function onKey(e) { if (e.key === 'Escape' && root) { if (R) home(); else close(); } }
function close() { hush(); if (root) root.remove(); root = null; R = null; document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); if (opener && opener.focus) opener.focus(); if (api.onClose) api.onClose(); }
G.TnufaPrep = { rules: RULES, open: function (a) {
  if (root) return; api = a; var d = a.load() || {}; D = { q: d.q || {}, l: d.l || {}, ex: d.ex || {}, run: d.run || '' }; opener = document.activeElement;
  if (!document.getElementById('tn-css')) { var c = el('style', '', undefined, document.head); c.id = 'tn-css'; c.textContent = CSS; }
  root = el('div', '', undefined, document.body); root.id = 'tnRoot'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'הכנה למבחן תנופה'); document.body.style.overflow = 'hidden'; document.addEventListener('keydown', onKey); home();
} };
})(typeof window !== 'undefined' ? window : globalThis);
