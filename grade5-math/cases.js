/* תיקי החקירה — כיתה ה׳ (25/12/2026): המסך. התוכן והחוקים: mysteries.js. נטען אחרי course.js, ולפני PathApp.start.
   · מחליף את המפה של shared/path.js בלוח של 5 תיקים, בלי לגעת במנוע: המנוע מצייר מפה, וכאן מחליפים אותה באותו רגע (MutationObserver).
     הכפתורים בלוח הם אותם data-act של המנוע, ולכן תחנות, רמות, כוכבים ונעילה עובדים כרגיל. אם משהו כאן נופל, נשארת המפה הרגילה.
   · כל התיקים פתוחים, ובתוך תיק התחנות נפתחות לפי הסדר. רמז = כוכב שני בתחנה, ולכן התקדמות ישנה נחשבת.
   · כל הרמזים נמצאו: פותרים את התעלומה, רמז אחרי רמז.
   נשמר ב-case5V1: {v, solved:{תיק: זמן}}. אובייקט ומספרים בלבד, בשביל המיזוג בענן.
   להסרה: למחוק את cases.js, cases.css, mysteries.js והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var M = W.MYSTERIES, C = M.CASES, KEY = 'case5V1', tr = TR.tr, X = P6_FR.fix, T = PathApp._t;
  var S = load(), app, root, room, had = {}, openId = null, run = null;
  COURSE.stations.forEach(function (s) { if (C.some(function (c) { return c.st[0] === s.id; })) s.open = true; });

  function load() { var r = null; try { r = localStorage.getItem(KEY); } catch (e) { } return M.load(r); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function idx(sid) { return COURSE.stations.findIndex(function (s) { return s.id === sid; }); }
  function caseOf(sid) { return C.filter(function (c) { return c.st.indexOf(sid) >= 0; })[0]; }
  function clueOf(c, sid) { return c.clues.filter(function (q) { return q.sid === sid; })[0]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ready(c) { return !M.solved(S, c) && !M.left(app.state(), c); }
  function solveBtn(c) { return '<button type="button" class="pa-btn pa-primary" data-case="solve" data-c="' + c.id + '">' + tr('🕵️ פותרים את התעלומה', '🕵️ Solve the mystery') + '</button>'; }

  /* ---------- לוח התיקים ---------- */
  function board() {
    var P = app.state(), cur = T.currentIndex(P, COURSE), last = caseOf(P.last || ''), now = last && ready(last) ? last : caseOf(COURSE.stations[cur].id);
    var n = C.filter(function (c) { return M.solved(S, c); }).length, top = root.querySelector('.pa-top-t span'), next = root.querySelector('.pa-next');
    var jumps = root.querySelector('.pa-jumps'); if (jumps) jumps.remove();   /* התיקים הם הפרקים */
    if (!openId) openId = now.id;
    if (top) top.textContent = tr(n + ' מתוך ' + C.length + ' תעלומות נפתרו', n + ' of ' + C.length + ' mysteries solved');
    if (ready(now)) next.innerHTML = '<span class="pa-next-e">' + now.e + '</span><div class="pa-next-t"><small>' + tr('כל הרמזים נמצאו!', 'All the clues are found!') + '</small><b>' + now.name + '</b></div>' +
      '<button type="button" class="pa-btn pa-primary" data-case="solve" data-c="' + now.id + '">' + tr('🕵️ פותרים', '🕵️ Solve') + '</button>';
    else next.querySelector('small').textContent = now.e + ' ' + now.name;
    root.querySelector('.pa-map').outerHTML = '<div class="cs-files">' + C.map(function (c) { return file(c, P, cur); }).join('') + '</div>';
  }
  function file(c, P, cur) {
    var on = c.id === openId, done = M.solved(S, c), k = c.st.length, l = M.left(P, c), got = k - l;
    var h = '<section class="cs-file' + (on ? ' on' : '') + (done ? ' done' : '') + '"><button type="button" class="cs-tab" data-case="open" data-c="' + c.id + '" aria-expanded="' + on + '">' +
      '<span class="cs-e" aria-hidden="true">' + c.e + '</span><span class="cs-tn"><b>' + c.name + '</b><small>' + (done ? '' : l ? tr('🔎 ' + got + ' מתוך ' + k + ' רמזים', '🔎 ' + got + ' of ' + k + ' clues') : tr('🕵️ מוכן לפתרון', '🕵️ Ready to solve')) + '</small></span>' +
      (done ? '<span class="cs-stamp">' + tr('נפתר', 'SOLVED') + '</span>' : '') + '</button>';
    if (!on) return h + '</section>';
    var rows = Math.ceil(k / 2), d = c.st.map(function (x, i) { return (i ? 'L' : 'M') + (i % 2 ? 74 : 26) + ' ' + (Math.floor(i / 2) * 148 + 4); }).join(' ');
    h += '<div class="cs-in"><p class="cs-story">' + (done ? c.end : c.story) + '</p><div class="cs-cork"><svg viewBox="0 0 100 ' + rows * 148 + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>' +
      c.st.map(function (sid) {
        var i = idx(sid), s = COURSE.stations[i], un = T.isUnlocked(P, COURSE, i), f = M.found(P, sid), q = P.st[sid], stars = q ? q.stars.filter(Boolean).length : 0;
        return '<button type="button" class="cs-pic' + (un ? '' : ' lock') + (f ? ' got' : '') + (i === cur && !f ? ' cur' : '') + '" data-act="node" data-i="' + i + '" aria-label="' + s.name + (un ? '' : tr(' (נעולה)', ' (locked)')) + (f ? tr(', הרמז נמצא', ', clue found') : '') + '">' +
          '<span class="cs-ph" aria-hidden="true">' + s.emoji + '</span><span class="cs-pn">' + s.name + '</span><span class="cs-ps" aria-hidden="true">' + (un ? '★★★'.slice(0, stars) + '☆☆☆'.slice(stars) : '🔒') + '</span>' + (f ? '<span class="cs-lens" aria-hidden="true">🔎</span>' : '') + '</button>';
      }).join('') + '</div>';
    if (got) h += '<div class="cs-note"><h3>' + tr('📒 פנקס הרמזים', '📒 Clue notebook') + '</h3><ol>' + c.clues.filter(function (q) { return M.found(P, q.sid); }).map(function (q) { return '<li>' + X(q.t) + '</li>'; }).join('') + '</ol></div>';
    h += l ? '<p class="cs-wait">' + (l === 1 ? tr('🔒 חסר עוד רמז אחד לפתרון', '🔒 One more clue is needed') : tr('🔒 חסרים עוד ' + l + ' רמזים לפתרון', '🔒 ' + l + ' more clues are needed')) + '</p>'
      : done ? '<button type="button" class="pa-btn pa-ghost" data-case="solve" data-c="' + c.id + '">' + tr('🔁 לפתור שוב', '🔁 Solve again') + '</button>' : solveBtn(c);
    return h + '</div></section>';
  }

  /* ---------- תוספות למסכים של המנוע ---------- */
  function onPaint() {
    if (root.querySelector('.pa-map')) { board(); W.scrollTo(0, 0); return; }
    var sid = root.getAttribute('data-sid'), c = caseOf(sid || ''), P = app.state(); if (!c) return;
    openId = c.id;
    var hero = root.querySelector('.pa-hero');
    if (hero && !hero.querySelector('.cs-tag') && !M.found(P, sid)) hero.insertAdjacentHTML('beforeend', '<p class="cs-tag">' + tr('🔎 שני כוכבים כאן = רמז לתיק ', '🔎 Two stars here = a clue for the case ') + '<b>' + c.name + '</b></p>');
    var end = root.querySelector('.pa-end');
    if (!end || end.querySelector('.cs-new') || !M.found(P, sid)) return;
    var fresh = !had[sid]; had[sid] = 1;
    if (!fresh) return;
    var all = ready(c), acts = end.querySelector('.pa-actions');
    acts.insertAdjacentHTML('beforebegin', '<div class="cs-new"><b>' + tr('🔎 מצאתם רמז!', '🔎 You found a clue!') + '</b><p>' + X(clueOf(c, sid).t) + '</p></div>');
    if (c.st[c.st.length - 1] === sid) end.querySelectorAll('.pa-gains li').forEach(function (li) { if (li.textContent.indexOf('🔓') >= 0) li.remove(); });   /* התחנה הבאה שייכת לתיק אחר, שכבר פתוח */
    if (all) acts.innerHTML = solveBtn(c) + '<button type="button" class="pa-btn pa-ghost" data-act="map">' + tr('ללוח התיקים', 'To the case files') + '</button>';
    else if (c.st[c.st.length - 1] === sid) acts.innerHTML = '<button type="button" class="pa-btn pa-primary" data-act="map">' + tr('ללוח התיקים', 'To the case files') + '</button>';
  }

  /* ---------- הפענוח ---------- */
  function solve(id) {
    var c = C.filter(function (x) { return x.id === id; })[0]; if (!c || M.left(app.state(), c)) return;
    run = { c: c, k: 0, alive: mix(c.who.map(function (_, i) { return i; })), gone: [], res: [], shown: 0 };
    openId = id; document.body.classList.add('cs-solving'); step();
  }
  function leave() { run = null; room.innerHTML = ''; document.body.classList.remove('cs-solving'); app.map(); }
  function paint(html) {
    var r = run, dots = r.c.clues.map(function (_, i) { return '<i class="' + (i < r.res.length ? (r.res[i] ? 'ok' : 'bad') : i === r.k ? 'cur' : '') + '"></i>'; }).join('');
    room.innerHTML = '<div class="pa"><div class="pa-bar"><button type="button" class="pa-icon" data-case="leave" aria-label="' + tr('יציאה ללוח התיקים', 'Exit to the case files') + '">✕</button><div class="pa-bar-t">' + r.c.e + ' ' + r.c.name + '</div><div class="pa-dots" aria-hidden="true">' + dots + '</div></div>' + html + '</div>';
    W.scrollTo(0, 0);
  }
  function clueCard(q, ask) { return '<div class="cs-clue"><small>' + tr('רמז ' + (run.k + 1) + ' מתוך ' + run.c.clues.length, 'Clue ' + (run.k + 1) + ' of ' + run.c.clues.length) + '</small><p>' + X(q.t) + '</p></div><h2 class="cs-ask">' + ask + '</h2>'; }
  function person(c, i, tag, extra) {
    var w = c.who[i];
    return '<' + tag + ' class="cs-who" ' + (extra || '') + '><span class="cs-face" aria-hidden="true">' + w.e + '</span><b>' + w.n + '</b><span class="cs-facts">' + c.facts.map(function (f, j) { return '<span><small>' + f.e + ' ' + f.n + '</small><strong>' + X(f.show(w.v[j])) + '</strong></span>'; }).join('') + '</span></' + tag + '>';
  }
  function step() {
    var r = run, c = r.c, q = c.clues[r.k]; r.tries = 0; r.over = false; r.sel = {};
    if (q.find) {
      r.opts = mix(q.opts);
      return paint(clueCard(q, q.q) + '<div class="pa-opts">' + r.opts.map(function (o, i) { return '<button type="button" class="pa-opt" data-case="opt" data-k="' + i + '"><span class="pa-opt-i" aria-hidden="true"></span><span class="pa-opt-t">' + X(o) + '</span></button>'; }).join('') + '</div><div class="pa-fb" role="status"></div>' +
        '<div class="cs-prime"><small>' + tr('החשוד האחרון שנשאר', 'The last suspect left') + '</small>' + person(c, r.alive[0], 'div') + '</div>');
    }
    paint(clueCard(q, tr('מי <u>לא</u> מתאים לרמז? סמנו.', 'Who does <u>not</u> fit the clue? Mark them.')) +
      '<div class="cs-line">' + r.alive.map(function (i) { return person(c, i, 'button', 'type="button" aria-pressed="false" data-case="who" data-k="' + i + '"'); }).join('') + '</div>' +
      '<div class="pa-fb" role="status"></div><button type="button" class="pa-btn pa-primary cs-check" data-case="check" disabled>' + tr('בודקים', 'Check') + '</button>' +
      (r.gone.length ? '<p class="cs-gone">' + tr('כבר יצאו:', 'Already out:') + ' ' + r.gone.map(function (i) { return '<span title="' + c.who[i].n + '">' + c.who[i].e + '</span>'; }).join('') + '</p>' : ''));
  }
  function fb(html) {
    var el = room.querySelector('.pa-fb'); el.innerHTML = html;
    setTimeout(function () { (el.querySelector('.pa-btn') || el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
    var b = el.querySelector('.pa-btn'); if (b) b.focus({ preventScroll: true });
  }
  function toggle(b) {
    if (run.over) return; var k = b.getAttribute('data-k'), on = !run.sel[k];
    if (on) run.sel[k] = 1; else delete run.sel[k];
    b.classList.toggle('x', on); b.setAttribute('aria-pressed', on);
    room.querySelector('.cs-check').disabled = !Object.keys(run.sel).length;
  }
  function check() {
    var r = run, must = M.outs(r.c, r.alive, r.k), sel = Object.keys(r.sel).map(Number);
    var extra = sel.filter(function (i) { return must.indexOf(i) < 0; }).length;
    if (!extra && sel.length === must.length) return over(true);
    if (++r.tries >= 2) return over(false);
    room.querySelector('.cs-check').disabled = true;   /* נפתח שוב כשמשנים סימון, כדי שלחיצה כפולה לא תשרוף ניסיון */
    hint(extra ? tr('סימנתם מישהו שכן מתאים לרמז.', 'You marked someone who does fit the clue.') : tr('יש עוד מישהו שלא מתאים.', 'There is someone else who does not fit.'));
  }
  function hint(t) {
    fb('<div class="pa-fb-box pa-fb-try"><b class="pa-fb-h">' + tr('✗ עוד לא, נסו שוב', '✗ Not yet, try again') + '</b>' + (t ? '<div class="pa-why">' + t + '</div>' : '') + '<div class="pa-hint">💡 ' + X(run.c.clues[run.k].hint) + '</div></div>');
  }
  function pick(b) {
    var r = run, q = r.c.clues[r.k], ok = r.opts[+b.getAttribute('data-k')] === q.opts[0]; if (r.over || b.disabled) return;
    b.classList.add(ok ? 'is-ok' : 'is-bad'); b.querySelector('.pa-opt-i').textContent = ok ? '✓' : '✗';
    if (ok) return over(true);
    b.disabled = true; if (++r.tries >= 2) return over(false); hint('');
  }
  function over(ok) {
    var r = run, c = r.c, q = c.clues[r.k], first = ok && !r.tries, lastStep = r.k === c.clues.length - 1; r.over = true; r.res.push(ok); if (!ok) r.shown++;
    if (q.find) room.querySelectorAll('.pa-opt').forEach(function (b) { b.disabled = true; if (r.opts[+b.getAttribute('data-k')] === q.opts[0]) { b.classList.add('is-ok'); b.querySelector('.pa-opt-i').textContent = '✓'; } });
    else {
      var must = M.outs(c, r.alive, r.k);
      room.querySelectorAll('.cs-line .cs-who').forEach(function (b) { b.disabled = true; var x = must.indexOf(+b.getAttribute('data-k')) >= 0; b.classList.toggle('x', x); b.classList.toggle('out', x); b.setAttribute('aria-pressed', x); });
      r.alive = r.alive.filter(function (i) { return must.indexOf(i) < 0; }); r.gone = r.gone.concat(must);
      room.querySelector('.cs-check').remove();
    }
    fb('<div class="pa-fb-box ' + (ok ? 'pa-fb-ok' : 'pa-fb-bad') + '"><b class="pa-fb-h">' + (ok ? tr('✓ נכון!', '✓ Correct!') : q.find ? tr('✗ התשובה הנכונה: ', '✗ The correct answer: ') + X(q.opts[0]) : tr('✗ סימנו לכם מי יוצא', '✗ We marked who is out')) + '</b><div class="pa-why">' + X(q.why) + '</div></div>' +
      '<button type="button" class="pa-btn pa-primary" data-case="next">' + (lastStep ? tr('מגלים מי זה!', 'Reveal who it is!') : tr('לרמז הבא', 'Next clue')) + '</button>');
    if (W.Play) try { Play.answer(ok, first); } catch (e) { }
  }
  function next() { run.k++; if (run.k < run.c.clues.length) step(); else finish(); }
  function finish() {
    var r = run, c = r.c, n = r.res.length, good = r.res.filter(Boolean).length, w = c.who[r.alive[0]];
    if (W.Play) try { Play.result(Math.round(100 * good / n)); } catch (e) { }
    if (r.shown > M.MAX_SHOWN) {
      var weak = c.clues[r.res.indexOf(false)].sid, s = COURSE.stations[idx(weak)];
      return paint('<div class="pa-end"><div class="pa-end-i">🕵️</div><h2>' + tr('כמעט! הראיות עוד לא מספיקות', 'Almost! The evidence is not enough yet') + '</h2><p>' + tr(good + ' מתוך ' + n + ' רמזים פוענחו. צריך ' + (n - M.MAX_SHOWN) + '.', good + ' of ' + n + ' clues solved. You need ' + (n - M.MAX_SHOWN) + '.') + '</p><div class="pa-actions">' +
        '<button type="button" class="pa-btn pa-primary" data-case="solve" data-c="' + c.id + '">' + tr('🔁 בודקים שוב', '🔁 Check again') + '</button><button type="button" class="pa-btn pa-ghost" data-case="train" data-i="' + idx(weak) + '">' + s.emoji + ' ' + tr('מתרגלים: ', 'Practice: ') + s.name + '</button></div></div>');
    }
    if (!M.solved(S, c)) { S = load(); S.solved[c.id] = Date.now(); save(); }
    var all = C.every(function (x) { return M.solved(S, x); });
    paint('<div class="pa-end cs-win"><div class="cs-shot"><span aria-hidden="true">' + w.e + '</span><i aria-hidden="true">' + c.e + '</i><span class="cs-stamp">' + tr('נפתר', 'SOLVED') + '</span></div><h2>' + w.n + '!</h2><p>' + c.end + '</p>' +
      (all ? '<p><b>' + tr('🎖️ כל התעלומות נפתרו!', '🎖️ All the mysteries are solved!') + '</b></p>' : '') + '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-case="done">' + tr('ללוח התיקים', 'To the case files') + '</button></div></div>');
  }

  function onClick(e) {
    var b = e.target.closest('[data-case]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-case'), id = b.getAttribute('data-c');
    if (a === 'open') {
      openId = openId === id ? '-' : id; var P = app.state(), cur = T.currentIndex(P, COURSE), box = root.querySelector('.cs-files');
      box.innerHTML = C.map(function (c) { return file(c, P, cur); }).join('');
      var t = box.querySelector('.cs-tab[data-c="' + id + '"]'); t.focus({ preventScroll: true }); t.scrollIntoView({ block: openId === id ? 'start' : 'nearest' });
    } else if (a === 'solve') solve(id);
    else if (a === 'leave') leave();
    else if (a === 'done') { openId = null; leave(); }
    else if (a === 'train') { var i = +b.getAttribute('data-i'); leave(); app.station(i); }
    else if (!run) return;
    else if (a === 'who') toggle(b);
    else if (a === 'check') check();
    else if (a === 'opt') pick(b);
    else if (a === 'next') next();
  }

  W.CASES = {
    attach: function (A) {
      try {
        app = A; root = document.getElementById('app'); room = document.createElement('div'); room.id = 'caseRoom'; room.className = 'pa-root'; room.setAttribute('dir', TR.en ? 'ltr' : 'rtl'); root.after(room);
        COURSE.stations.forEach(function (s) { if (M.found(A.state(), s.id)) had[s.id] = 1; });
        root.addEventListener('click', onClick); room.addEventListener('click', onClick);
        new MutationObserver(function () { try { onPaint(); } catch (e) { console.error('cases', e); } }).observe(root, { childList: true });
        onPaint();
      } catch (e) { console.error('cases', e); }
      return A;
    }
  };
})(window);
