/* חידות למתקדמים — המסך (26/12/2026). צריך shared/tr.js, text.js ו-logic.js.
   שלוש רמות בכל נושא, שלוש חידות ברמה. אין שעון, ומותר לנסות שוב. כוכב מקבלים על פתרון בלי "להראות לי";
   בשאלות בחירה רק על תשובה ראשונה, כדי שלא ישתלם לנחש. "קשה יותר" קופץ רמה.
   נשמר ב-puzzlesV1: g[כיתה][נושא] = {n כוכבים 0..9, up קפיצת רמה, i השאלה הבאה במאגר כתוב} */
(function () {
  'use strict';
  var P = window.PUZ, G = window.PZG || 3, EN = !!(window.TR && TR.en), KEY = 'puzzlesV1', MAX = 9, $ = function (id) { return document.getElementById(id); };
  function tr(h, e) { return EN ? e : h; }
  var S = { v: 1, g: {} }; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && o.g) S = o; } catch (e) { }
  var my = S.g['g' + G] = S.g['g' + G] || {}, TOP = P.TOPICS[G].filter(function (t) { return !EN || t[3] !== 'he'; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function rec(id) { return my[id] = my[id] || { n: 0, up: 0, i: 0 }; }
  function n(id) { return (my[id] || {}).n || 0; }
  function level(id) { return Math.min(2, Math.max(Math.floor(n(id) / 3), (my[id] || {}).up || 0)); }
  function name(t) { return EN ? t[3] : t[2]; }
  var WORLD = { 1: ['🚂', 'חִידוֹת הָרַכֶּבֶת', 'Train puzzles', 'לֹא מְמַהֲרִים. מֻתָּר לִטְעוֹת וּלְנַסּוֹת שׁוּב.'], 2: ['🦊', 'החידות של השועל', 'Fox puzzles'], 3: ['⛰️', 'חידות הפסגה', 'Summit puzzles'], 4: ['🏙️', 'חידות העיר', 'City puzzles'], 5: ['🕵️', 'חידות הבלש', 'Detective puzzles'], 6: ['🚀', 'חידות לאלופים', 'Champion puzzles'] }[G];
  document.body.className = 'g' + G; document.title = tr('חידות למתקדמים', 'Puzzles for advanced children');
  document.querySelector('.path-top h1').textContent = tr(WORLD[1], WORLD[2]);
  $('home').href = '../' + { 1: 'grade1-learning', 2: 'grade2-learning', 3: 'grade3-learning', 4: 'grade4-learning', 5: 'grade5-learning', 6: 'grade6-learning' }[G] + '/'; if (EN) $('home').setAttribute('aria-label', 'Back to the grade');

  var tp, p, st, v, act, hints, tries, msg, op, hist, wrong, last = '';   /* st: ask / good / shown */
  function b1(a, x, c, d, l) { return '<button type="button" data-a="' + a + '" class="' + (c || '') + '"' + (d ? ' disabled' : '') + (l ? ' aria-label="' + l + '"' : '') + '>' + x + '</button>'; }
  function stars(k) { var h = ''; for (var i = 0; i < 9; i++) h += (i && i % 3 === 0 ? '&nbsp;' : '') + (i < k ? '<b>★</b>' : '★'); return '<span class="lv" role="img" aria-label="' + k + '/9">' + h + '</span>'; }
  function total() { var s = TOP.reduce(function (s, t) { return s + n(t[0]); }, 0); $('stars').textContent = '⭐ ' + s + '/' + TOP.length * MAX; $('stars').setAttribute('aria-label', tr(s + ' כוכבים', s + ' stars')); }

  function home() {
    p = null; total();
    $('app').innerHTML = '<div class="hero"><i aria-hidden="true">' + WORLD[0] + '</i><p>' + tr(WORLD[3] || 'חידות שצריך לחשוב עליהן. אין שעון, ומותר לטעות ולנסות שוב.', 'Puzzles that need thinking. No clock, and you may make mistakes and try again.') + '</p></div><div class="tiles">' + TOP.map(function (t) { return '<button type="button" data-a="open:' + t[0] + '" class="' + (n(t[0]) >= MAX ? 'full' : '') + '"><i aria-hidden="true">' + t[1] + '</i><b>' + name(t) + '</b>' + stars(n(t[0])) + '</button>'; }).join('') + '</div>'; scrollTo(0, 0);
  }
  function next() {
    var r = rec(tp[0]), L = level(tp[0]), bank = P.bank(tp[0]), k; if (bank) r.i = r.i || 0;
    for (var z = 0; z < 9; z++) { p = P.make(G, tp[0], L, r.i); k = p.q + (p.pic || '') + (p.clues ? p.clues.map(function (c) { return c.t; }).join() : '') + JSON.stringify([p.cells, p.nums, p.goal, p.line]); if (bank || k !== last) break; } last = k; if (bank) { r.i++; save(); }
    begin();
  }
  function begin() {
    st = 'ask'; hints = 0; tries = 0; msg = null; wrong = {}; op = null; hist = []; act = 0;
    v = p.type === 'fill' ? p.cells.map(function (c) { return c.v; }) : p.type === 'target' ? p.nums.slice() : p.type === 'num' ? '' : []; if (p.type === 'fill') act = v.indexOf(null); if (p.type === 'target') act = -1;
    draw(); scrollTo(0, 0);
  }

  /* ---------- ציור ---------- */
  function cellHtml(c, i) {
    var x = v[i], given = c.v !== null, b = c.b || [], cl = 'c' + (given ? ' g' : '') + (!given && st === 'ask' && act === i ? ' on' : '') + (wrong[i] ? ' bad' : '') + (st !== 'ask' && !given ? ' win' : '') + (b[0] ? ' t' : '') + (b[1] ? ' r' : '') + (b[2] ? ' b' : '') + (b[3] ? ' l' : '');
    var pos = p.look === 'line' ? '' : ' style="grid-area:' + (p.look === 'key' ? 2 : p.look === 'column' && c.r === 3 ? 4 : c.r) + '/' + c.c + '/auto/span ' + (c.s || 1) + '"', t = (c.tag ? '<small>' + c.tag + '</small>' : '') + (x === null ? '' : x);
    return given || st !== 'ask' ? '<div class="' + cl + '"' + pos + '>' + t + '</div>' : '<button type="button" class="' + cl + '"' + pos + ' data-a="c:' + i + '" aria-label="' + (c.h ? c.h + ' ' : tr('משבצת ', 'Box ') + (i + 1) + ' ') + (x === null ? tr('ריקה', 'empty') : x) + '">' + t + '</button>';
  }
  function pad() { return '<div class="pad">' + [1, 2, 3, 4, 5].map(function (d) { return b1('d:' + d, d); }).join('') + b1('del', '⌫', '', false, tr('מחיקה', 'Delete')) + [6, 7, 8, 9, 0].map(function (d) { return b1('d:' + d, d); }).join('') + '</div>'; }
  function body() {
    var h = '', ask = st === 'ask', i;
    if (p.type === 'num') return '<div class="ans" id="ans">' + (v || (ask ? '' : p.ans)) + '</div>' + (ask ? pad() : '');
    if (p.type === 'fill') {
      if (p.look === 'line') { h = p.line[0]; p.cells.forEach(function (c, k) { h += cellHtml(c, k) + '<span>' + p.line[k + 1] + '</span>'; }); h += '<span>= ' + p.end + '</span>'; }
      else { h = p.cells.map(cellHtml).join(''); if (p.look === 'key') h += p.cells.map(function (c, k) { return '<div class="h" style="grid-area:1/' + (k + 1) + '">' + c.h + '</div>'; }).join(''); if (p.look === 'column') h += '<div class="op" style="grid-area:2/1">' + p.op + '</div><div class="bar" style="grid-area:3/1/auto/-1"></div>'; }
      var w = p.look === 'brick' ? 'minmax(0,' + (p.cols > 6 ? 36 : 44) + 'px)' : p.look === 'ball' ? '56px' : 'auto';
      return '<div class="box look-' + (p.look || 'grid') + '"' + (p.look === 'line' ? '' : ' style="grid-template-columns:repeat(' + p.cols + ',' + w + ')"') + '>' + h + '</div>' + (!ask ? '' : p.syms ? '<div class="pool">' + p.syms.map(function (s, k) { return b1('y:' + k, s); }).join('') + b1('del', '⌫', '', false, tr('מחיקה', 'Delete')) + '</div>' : pad());
    }
    if (p.type === 'target') return '<div class="goal">' + p.goal + '</div><p class="log">' + hist.map(function (x) { return x.t; }).join(' &nbsp; ') + '</p><div class="pool nums">' + v.map(function (x, k) { return b1('n:' + k, x, act === k ? 'on' : '', !ask); }).join('') + '</div>' + (ask ? '<div class="pool ops">' + p.ops.map(function (x) { return b1('o:' + x, x, op === x ? 'on' : ''); }).join('') + b1('undo', '↩️', '', !hist.length && act < 0, tr('צעד אחורה', 'Undo')) + '</div>' : '');
    if (p.type === 'pick') return '<div class="pick' + (p.big ? ' big' : '') + '">' + p.opts.map(function (x, k) { return b1('p:' + k, x, wrong[k] ? 'bad' : !ask && x === p.ans ? 'win' : '', !ask || wrong[k]); }).join('') + '</div>';
    var src = p.type === 'order' ? p.items : p.pool, len = p.ans.length, show = ask ? v.map(function (k) { return src[k]; }) : p.ans;
    h = '<div class="slots">'; for (i = 0; i < len; i++) h += '<div class="s">' + (p.dirs ? '<span>' + (i === 0 ? p.dirs[0] : i === len - 1 ? p.dirs[1] : i + 1) + '</span>' : '') + b1('s:' + i, show[i] || '', (show[i] ? 'has' : '') + (wrong[i] ? ' bad' : ''), !ask || !show[i], (i + 1) + ' ' + (show[i] || tr('ריק', 'empty'))) + '</div>'; h += '</div>';
    if (p.clues) h = '<ul class="clues">' + p.clues.map(function (c, k) { return '<li' + (msg && msg.clue === k ? ' style="border-color:var(--bad)"' : '') + '>' + c.t + '</li>'; }).join('') + '</ul><div style="height:10px"></div>' + h;
    return h + (ask ? '<div class="pool">' + src.map(function (x, k) { return b1('t:' + k, x, '', v.indexOf(k) >= 0); }).join('') + '</div>' : '');
  }
  function ready() { return p.type === 'num' ? !!v : p.type === 'fill' ? v.indexOf(null) < 0 : p.type === 'order' || p.type === 'tiles' ? v.length === p.ans.length : false; }
  function draw() {
    var L = p.L, ask = st === 'ask', h = '<div class="top">' + b1('home', tr('כל החידות', 'All puzzles')) + '<div class="ttl">' + name(tp) + stars(n(tp[0])) + '</div>' + (P.bank(tp[0]) || L > 1 || !ask ? '' : b1('harder', tr('קשה יותר ⬆️', 'Harder ⬆️'))) + '</div>';
    h += '<div class="q">' + p.q + (G < 3 && voice && !EN ? b1('say', '🔊', 'say', false, 'להקריא') : '') + '</div>' + (p.pic ? '<div class="pic">' + p.pic + '</div>' : '') + body() + '<div class="foot">';
    if (msg) h += '<div class="msg ' + (msg.c || '') + '" role="status">' + msg.h + '</div>';
    h += '<div class="row">';
    if (ask) h += (hints < p.hints.length ? b1('hint', tr('💡 רמז', '💡 Hint')) : tries || hints ? b1('show', tr('להראות לי', 'Show me')) : '') + (p.type === 'pick' || p.type === 'target' ? '' : b1('check', tr('בדיקה', 'Check'), 'go', !ready())); else h += b1('next', tr('לחידה הבאה', 'Next puzzle'), 'go');
    $('app').innerHTML = h + '</div></div>'; total();
  }
  function redraw(sel) { draw(); var e = sel && document.querySelector('[data-a="' + sel + '"]'); if (e && !e.disabled) e.focus({ preventScroll: true }); }

  /* ---------- תשובה ---------- */
  function good() {
    var r = rec(tp[0]), star = r.n < MAX && !(p.type === 'pick' && tries), up = false; if (star) { r.n++; up = r.n % 3 === 0; save(); } st = 'good'; wrong = {};
    var h = '<p class="big">' + (star ? '<span class="pop">⭐</span> ' : '✓ ') + (tries && p.type !== 'pick' ? tr('לא ויתרתם, ומצאתם!', 'You kept going and found it!') : tr('נכון!', 'Correct!')) + '</p>' + steps();
    if (up) h += '<p><b>' + (r.n === MAX ? tr('סיימתם את כל הרמות כאן! 🏆', 'You finished every level here! 🏆') : tr('עליתם לרמה ' + (r.n / 3 + 1) + '. החידות הבאות קשות יותר.', 'You reached level ' + (r.n / 3 + 1) + '. The next puzzles are harder.')) + '</b></p>';
    msg = { c: 'yes', h: h }; draw(); toFoot();
  }
  function steps() { return p.steps.map(function (s) { return '<p>' + s + '</p>'; }).join(''); }
  function bad(t, o) { tries++; msg = { c: 'no', h: '<p>' + t + '</p>' }; for (var k in o) msg[k] = o[k]; draw(); toFoot(); }
  function toFoot() { var e = document.querySelector('.msg'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }
  function check() {
    if (st !== 'ask' || !ready()) return; var i, r; wrong = {};
    if (p.type === 'num') { if (+v === p.ans) return good(); var t = p.trap.filter(function (x) { return x[0] === +v; })[0], w = v; v = ''; return bad(tr(w + ' זה עוד לא זה. ', w + ' is not it yet. ') + (t ? t[1] : +w > p.ans ? tr('התשובה קטנה יותר.', 'The answer is smaller.') : tr('התשובה גדולה יותר.', 'The answer is greater.'))); }
    if (p.type === 'fill') { r = p.check(v); if (r.ok) return good(); r.bad.forEach(function (k) { if (p.cells[k].v === null) wrong[k] = 1; }); return bad(p.say ? p.say(v) : tr('כמעט. המשבצות האדומות לא מסתדרות יחד.', 'Almost. The red boxes do not fit together.')); }
    if (p.type === 'order') { var o = v.map(function (k) { return p.items[k]; }); for (i = 0; i < p.clues.length; i++) if (!p.clues[i].f(o)) return bad(tr('הרמז הזה לא מתקיים: ', 'This clue is not true yet: ') + p.clues[i].t, { clue: i }); return good(); }
    if (p.type === 'tiles') { var s = v.map(function (k) { return p.pool[k]; }); if (s.join('') === p.ans) return good(); s.forEach(function (c, k) { if (c !== p.ans[k]) wrong[k] = 1; }); return bad('האותיות האדומות עוד לא במקום.'); }
  }
  function key(d) {
    if (st !== 'ask') return; if (p.type === 'num') { v = d === 'del' ? v.slice(0, -1) : v.length < 5 ? (v === '0' ? '' : v) + d : v; if (msg && msg.c === 'no') msg = null; return redraw(d === 'del' ? 'del' : 'd:' + d); }
    if (p.type !== 'fill' || act < 0) return; var x = v[act]; wrong = {}; if (msg && msg.c === 'no') msg = null;
    if (d === 'del') v[act] = x === null || !p.num || String(x).length < 2 ? null : +String(x).slice(0, -1);
    else if (!p.num) { if (p.syms.map(String).indexOf(d) < 0) return; put(p.syms.map(String).indexOf(d)); return; }
    else if (p.num === 1) { v[act] = +d; jump(); } else v[act] = x === null || String(x).length >= 3 ? +d : +(String(x) + d);
    redraw(d === 'del' ? 'del' : 'd:' + d);
  }
  function jump() { var k, m = v.length; for (k = 1; k <= m; k++) if (v[(act + k) % m] === null) { act = (act + k) % m; return; } }
  function put(k) { if (act < 0) return; v[act] = p.syms[k]; wrong = {}; if (msg && msg.c === 'no') msg = null; jump(); redraw('y:' + k); }
  function num(k) {
    if (act === k) { act = -1; op = null; return draw(); } if (act < 0 || !op) { act = k; return redraw('n:' + k); }
    var a = v[act], b = v[k], r = P.calc(a, op, b), t = a + ' ' + op + ' ' + b;
    if (r === null) { msg = { c: 'no', h: '<p>' + (op === '÷' ? tr('החלוקה הזאת לא יוצאת בלי שארית.', 'This division leaves a remainder.') : tr('צריך לצאת מספר גדול מ־0.', 'The result must be greater than 0.')) + '</p>' }; op = null; return draw(); }
    hist.push({ v: v.slice(), t: t + ' = ' + r }); v = v.filter(function (_, j) { return j !== act && j !== k; }).concat(r); act = v.length - 1; op = null; msg = null;
    if (v.length === 1) { if (r === p.goal) return good(); return bad(tr('הגעתם ל־' + r + '. צריך ' + p.goal + '. לחצו ↩️ כדי לחזור צעד.', 'You got ' + r + '. You need ' + p.goal + '. Press ↩️ to go back a step.')); } draw();
  }

  $('app').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.dataset.a.split(':'), k = +a[1], c = a[0];
    if (c === 'open') { tp = TOP.filter(function (t) { return t[0] === a[1]; })[0]; try { history.pushState(1, '', '#' + tp[0]); } catch (x) { } next(); }
    else if (c === 'home') { try { history.replaceState(null, '', location.pathname + location.search); } catch (x) { } home(); } else if (c === 'next') next(); else if (c === 'check') check(); else if (c === 'd') key(a[1]); else if (c === 'del') key('del');
    else if (c === 'c') { act = k; redraw('c:' + k); } else if (c === 'y') put(k);
    else if (c === 't') { v.push(k); wrong = {}; msg = msg && msg.c === 'no' ? null : msg; draw(); } else if (c === 's') { v.splice(k, 1); wrong = {}; msg = msg && msg.c === 'no' ? null : msg; draw(); }
    else if (c === 'n') num(k); else if (c === 'o') { if (act < 0) { msg = { h: '<p>' + tr('קודם בוחרים מספר, ואז פעולה.', 'Pick a number first, then an operation.') + '</p>' }; return draw(); } op = a[1]; redraw('o:' + op); }
    else if (c === 'undo') { if (hist.length) v = hist.pop().v; act = -1; op = null; msg = null; draw(); }
    else if (c === 'p') { if (p.opts[k] === p.ans) return good(); wrong[k] = 1; bad(tr('לא. ', 'No. ') + (p.hints[0] || '')); }
    else if (c === 'hint') { hints++; msg = { h: '<p>💡 ' + p.hints[hints - 1] + '</p>' }; draw(); toFoot(); }
    else if (c === 'harder') { var r = rec(tp[0]); r.up = Math.min(2, level(tp[0]) + 1); save(); next(); }
    else if (c === 'say') say();
    else if (c === 'show') { st = 'shown'; wrong = {}; if (p.type === 'fill') v = p.sol.slice(); if (p.type === 'num') v = String(p.ans); msg = { h: '<p class="big">' + tr('כך פותרים:', 'This is how:') + '</p>' + steps() + '<p>' + tr('עכשיו נסו חידה דומה לבד.', 'Now try a similar one yourselves.') + '</p>' }; draw(); toFoot(); }
  });
  addEventListener('keydown', function (e) { if (!p || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) check(); });
  addEventListener('popstate', route);
  function route() { var h = location.hash.slice(1), t = TOP.filter(function (x) { return x[0] === h; })[0]; if (t) { tp = t; next(); } else home(); }

  /* הקראה בכיתות א׳ ו־ב׳, רק אם יש במכשיר קול עברי */
  var voice = null; function voices() { try { var had = voice; voice = speechSynthesis.getVoices().filter(function (x) { return /^(he|iw)/i.test(x.lang); })[0] || null; if (!had && voice && p) draw(); } catch (e) { } }
  if (G < 3 && window.speechSynthesis) { voices(); try { speechSynthesis.addEventListener('voiceschanged', voices); } catch (e) { } }
  function say() { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(p.q.replace(/<[^>]+>/g, '').replace(/[\u{1F000}-\u{1FFFF}]/gu, ' ')); u.voice = voice; u.lang = 'he-IL'; u.rate = .85; speechSynthesis.speak(u); } catch (e) { } }

  route();
  window.PZ = { state: function () { return { g: G, p: p, st: st, v: v, S: S, tries: tries }; }, put: function (t, L, i) { tp = TOP.filter(function (x) { return x[0] === t; })[0]; p = P.make(G, t, L, i || 0); begin(); } };
})();
