/* LAB — הליבה של מעבדות הלימוד (26/12/2026). צריך tr.js, labinfo.js ו-lab.css. בלי שרת: הכול במכשיר.
   שאלה ← תשובה ← אם יש טעות: שם הטעות, הסבר, ושאלה דומה בהמשך כדי לוודא. 5 כוכבים לכל נושא, והרמה עולה כל 2 כוכבים.
   LAB.start({
     key, grade, home,                        מפתח השמירה (גם ב-LABINFO), הכיתה, ולאן חוזרים
     make(topic, level, trap) → t או null      t.topic, t.ask: 'num' (מקשים) / 'pick' (t.picks=[[ערך,html]..]) / 'board' (התשובה היא מה שבנו), t.fields כמה תיבות, t.len ספרות
     judge(t, v) → {ok, bug, soft, next}       next: השאלה ממשיכה לשלב הבא
     ask(t), good(t), hint(t) → html           why(t, v, bug) → {t: כותרת, s: הסבר}
     draw(t, st, ctx)                          מצייר את #stage. st: ask / bad / good. ctx: el, hint, retry
     keep(t, vals) → מה נשאר אחרי טעות (לתרגיל עם הרבה תיבות). t.given: ערכים שכבר כתובים בתיבות
     after(t) → השאלה כפי שהיא נראית אחרי "להראות לי", כשיש כמה שלבים
     value() → תשובה מהלוח                     solve(t, done) → מראה את הפתרון על הלוח
   })
   המסך: #stage למעלה, #q ו-#act למטה. תיבות תשובה: <i class="blank" data-f="0"></i>, גם ב-#q וגם ב-#stage. */
(function (W) {
  'use strict';
  var D = document, EN = !!(W.TR && TR.en), $ = function (id) { return D.getElementById(id); };
  function tr(h, e) { return EN ? e : h; }
  function plain(h) { var d = D.createElement('div'); d.innerHTML = h.replace(/<\/(p|div)>/g, '. '); return d.textContent; }

  /* ---------- הקראה, רק כשיש במכשיר קול מתאים ---------- */
  function voice() { return 'speechSynthesis' in W ? speechSynthesis.getVoices().filter(function (v) { return new RegExp(EN ? '^en' : '^(he|iw)', 'i').test(v.lang); })[0] : null; }
  function say(s) {
    var v = voice(); if (!v) return; speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(plain(s).replace(/ \+ /g, tr(' ועוד ', ' plus ')).replace(/ − /g, tr(' פחות ', ' minus ')).replace(/ × /g, tr(' כפול ', ' times ')).replace(/ : | ÷ /g, tr(' חלקי ', ' divided by ')).replace(/ = /g, tr(' שווה ', ' equals ')));
    u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u);
  }

  function start(C) {
    var info = W.LABINFO[C.key], MAX = 5, TABS = Object.keys(info.topics), i0 = EN ? 1 : 0;
    var S = { v: 1, stars: {}, bugs: {} }; try { var o = JSON.parse(localStorage.getItem(C.key)); if (o && o.v === 1) S = { v: 1, stars: o.stars || {}, bugs: o.bugs || {} }; } catch (e) { }
    function save() { try { localStorage.setItem(C.key, JSON.stringify(S)); } catch (e) { } }
    var my = S.stars['g' + C.grade] = S.stars['g' + C.grade] || {};
    var tab, t, st, vals, act, follow, tries, clean, hint, bug, busy, turn = 0, last = '';
    function n(k) { return my[k] || 0; }
    function name(k) { return info.topics[k][i0]; }

    D.body.insertAdjacentHTML('afterbegin', '<main class="lab"><header class="path-top"><a id="home" href="' + C.home + '" aria-label="' + tr('חזרה', 'Back') + '">🏠</a><h1>' + info.name[i0] + '</h1><span id="stars" role="img"></span><button type="button" id="par" aria-label="' + tr('להורים: טעויות שחזרו', 'For parents: repeated mistakes') + '">👪</button></header><nav id="tabs" aria-label="' + tr('נושאים', 'Topics') + '"></nav><section id="stage"></section><section class="panel"><div class="ask"><div id="q" aria-live="polite"></div><button type="button" id="say" hidden aria-label="' + tr('להקריא', 'Read aloud') + '">🔊</button></div><div id="act"></div></section></main><dialog id="dlg"></dialog>');
    D.title = info.name[i0];
    if ('speechSynthesis' in W) { var vs = function () { $('say').hidden = !voice(); }; vs(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', vs); }

    function b1(a, x, c, off) { return '<button type="button" data-a="' + a + '" class="' + (c || '') + '"' + (off ? ' disabled' : '') + '>' + x + '</button>'; }
    function fields() { return t.ask === 'num' ? t.fields || 1 : 0; }
    function stage() { C.draw(t, st, { el: $('stage'), hint: hint, retry: tries > 0 }); }
    function tabs() {
      $('tabs').innerHTML = TABS.map(function (k) { var s = ''; for (var i = 0; i < MAX; i++) s += i < n(k) ? '<b>★</b>' : '★'; return '<button type="button" data-a="tab:' + k + '" aria-pressed="' + (k === tab) + '">' + name(k) + '<small aria-label="' + n(k) + '/5">' + s + '</small></button>'; }).join('');
      var sum = TABS.reduce(function (s, k) { return s + n(k); }, 0); $('stars').textContent = '⭐ ' + sum + '/' + TABS.length * MAX; $('stars').setAttribute('aria-label', sum + ' ' + tr('כוכבים', 'stars'));
    }
    function panel(msg) {
      var h; $('q').innerHTML = (follow && st === 'ask' && !tries ? '<p class="tag">' + tr('שאלה דומה, כדי לוודא', 'A similar one, to make sure') + '</p>' : '') + C.ask(t);
      if (st !== 'ask') h = '<div class="msg ' + st + '" role="status">' + msg.html + '</div><div class="row">' + msg.btn + '</div>';
      else {
        h = hint ? '<p class="hint">💡 ' + C.hint(t) + '</p>' : ''; var hb = hint || !tries ? '' : b1('hint', tr('💡 רמז', '💡 Hint'));
        if (t.ask === 'pick') h += '<div class="pick n' + t.picks.length + '">' + t.picks.map(function (p, i) { return b1('v:' + i, p[1]); }).join('') + '</div>' + (hb ? '<div class="row">' + hb + '</div>' : '');
        else if (t.ask === 'board') h += '<div class="row">' + hb + b1('board', tr('סיימתי', 'Done'), 'go') + '</div>';
        else h += '<div id="pad">' + [1, 2, 3, 4, 5].map(function (d) { return b1('d:' + d, d); }).join('') + '<button type="button" data-a="del" aria-label="' + tr('מחיקה', 'Delete') + '">⌫</button>' + [6, 7, 8, 9, 0].map(function (d) { return b1('d:' + d, d); }).join('') + (t.dot ? b1('d:.', '.') : '<span></span>') + '</div><div class="row">' + hb + b1('check', '', 'go') + '</div>';
      }
      $('act').innerHTML = h; show();
    }
    function show() {
      [].forEach.call(D.querySelectorAll('.lab .blank'), function (e) { var i = +e.dataset.f; e.textContent = vals[i] || ''; e.classList.toggle('on', st === 'ask' && !busy && act === i); e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', (t.labels ? t.labels[i] : tr('התשובה', 'Answer')) + ' ' + (vals[i] || '')); });
      var g = D.querySelector('[data-a=check]'); if (g) { g.textContent = empty() >= 0 && vals[act] ? tr('לתיבה הבאה', 'Next box') : tr('בדיקה', 'Check'); g.disabled = !vals[act]; }
      if (C.shown) C.shown();
    }
    /* ללוח שממלא תיבות בעצמו */
    LAB.fill = function (i, v) { vals[i] = String(v); show(); }; LAB.show = function () { show(); };
    function empty() { for (var i = 1; i <= fields(); i++) { var j = (act + i) % fields(); if (j !== act && !vals[j]) return j; } return -1; }
    function fresh() { vals = t.given ? t.given.map(String) : []; act = t.start || 0; busy = false; }
    function next(trap) {
      turn++; follow = trap || null;
      for (var i = 0; i < 60; i++) { t = C.make(tab, Math.min(2, Math.floor(n(tab) / 2)), trap); if (t && JSON.stringify(t) !== last) break; }
      last = JSON.stringify(t); st = 'ask'; tries = 0; clean = true; bug = null; hint = n(tab) === 0 && !trap; fresh(); stage(); panel(); scrollTo(0, 0);
    }
    function answer(v) {
      if (st !== 'ask' || busy) return; var r = C.judge(t, v), h, x;
      if (r.next) { t = r.next; fresh(); stage(); panel(); return; }
      if (r.ok) {
        var star = clean && n(tab) < MAX, was = n(tab), fixed = follow && clean; if (star) my[tab] = was + 1;
        if (fixed && S.bugs[follow]) S.bugs[follow].ok++; save(); st = 'good'; tabs();
        h = '<p class="big">' + (star ? '<span class="pop">⭐</span> ' : '✓ ') + (fixed ? tr('עכשיו זה יושב טוב!', 'Now you have got it!') : tries ? tr('תיקנתם לבד!', 'You fixed it yourselves!') : tr('נכון!', 'Correct!')) + '</p><p>' + C.good(t) + '</p>';
        var done = star && was + 1 === MAX, nt = TABS.filter(function (k) { return n(k) < MAX; })[0];
        if (done) h += '<p>' + tr('סיימתם את הנושא ', 'You finished ') + name(tab) + '. 🎉' + (nt ? '' : ' ' + tr('וגם את כל המעבדה!', 'And the whole lab!')) + '</p>';
        stage(); return panel({ html: h, btn: done && nt ? b1('tab:' + nt, tr('לנושא הבא', 'Next topic'), 'go') : b1('next', tr('הלאה', 'Next'), 'go') });
      }
      tries++; if (!r.soft) clean = false;
      if (info.bugs[r.bug]) { x = S.bugs[r.bug] = S.bugs[r.bug] || { n: 0, ok: 0 }; x.n++; bug = r.bug; save(); }
      x = C.why(t, v, r.bug); st = 'bad'; stage();
      panel({ html: '<p class="big">' + x.t + '</p><p>' + x.s + '</p>', btn: (tries > 1 || t.ask === 'pick' ? b1('solve', tr('👀 להראות לי', '👀 Show me')) : '') + (t.ask === 'pick' ? b1('similar', tr('לשאלה דומה', 'A similar one'), 'go') : b1('retry', tr('מנסים שוב', 'Try again'), 'go')) });
    }
    function solve() {
      var my1 = turn; st = 'ask'; clean = false; busy = true; hint = false; if (t.ask === 'num') vals = []; stage(); panel(); $('act').innerHTML = '<p class="hint">👀 ' + tr('מסתכלים על הלוח', 'Watch the board') + '</p>'; show();
      C.solve(t, function () { if (turn !== my1) return; busy = false; st = 'good'; if (t.ask === 'num') vals = [].concat(t.ans).map(String); else if (C.after) t = C.after(t); stage(); panel({ html: '<p class="big">' + tr('כך פותרים:', 'This is how:') + '</p><p>' + C.good(t) + '</p>', btn: b1('similar', tr('לשאלה דומה', 'A similar one'), 'go') }); });
    }
    function check() { if (st !== 'ask' || busy || !fields() || !vals[act]) return; var e = empty(); if (e >= 0) { act = e; return show(); } var v = []; for (var i = 0; i < fields(); i++) v.push(+vals[i]); answer(v.length > 1 ? v : v[0]); }
    function key(d) {
      if (st !== 'ask' || busy || !fields()) return; var v = vals[act] || '', L = t.len || 3;
      if (d === 'del') vals[act] = v.slice(0, -1); else if (d === '.') { if (t.dot && v.indexOf('.') < 0) vals[act] = (v || '0') + '.'; }
      else if (L === 1) { vals[act] = d; var e = empty(); if (e >= 0) act = e; } else if (v.length < L) vals[act] = v === '0' ? d : v + d;
      show();
    }
    function parents() {
      var l = Object.keys(S.bugs).filter(function (k) { return info.bugs[k]; }).sort(function (a, b) { return (S.bugs[b].n - S.bugs[b].ok) - (S.bugs[a].n - S.bugs[a].ok); });
      $('dlg').innerHTML = '<h2>👪 ' + tr('להורים: טעויות שחזרו', 'For parents: repeated mistakes') + '</h2>' + (l.length ? '<ul>' + l.slice(0, 5).map(function (k) { var x = S.bugs[k], y = info.bugs[k]; return '<li><b>' + y[i0] + '</b><br>' + tr('קרה ' + (x.n === 1 ? 'פעם אחת' : x.n + ' פעמים'), 'Happened ' + (x.n === 1 ? 'once' : x.n + ' times')) + (x.ok ? tr('. אחר כך שאלה דומה נפתרה נכון ' + (x.ok === 1 ? 'פעם אחת.' : x.ok + ' פעמים.'), '. A similar question was solved ' + (x.ok === 1 ? 'once.' : x.ok + ' times.')) : tr('. עוד לא נפתרה שאלה דומה.', '. No similar question solved yet.')) + '<br>🏡 ' + y[i0 + 2] + '</li>'; }).join('') + '</ul>' : '<p>' + tr('עוד אין טעויות להציג. כשילד טועה, המעבדה מזהה איזו טעות זאת ורושמת כאן.', 'No mistakes to show yet. When a child makes one, the lab recognises which kind it is and lists it here.') + '</p>') + '<p><a href="../parents/">' + tr('לדף ההורים של כל הכיתות', 'The parents page for all grades') + '</a></p>' + '<form method="dialog"><button>' + tr('סגירה', 'Close') + '</button></form>';
      $('dlg').showModal();
    }

    D.querySelector('.lab').addEventListener('click', function (e) {
      var f = e.target.closest('.blank'); if (f) { if (st === 'ask' && !busy) { act = +f.dataset.f; show(); } return; }
      if (e.target.closest('#par')) return parents(); if (e.target.closest('#say')) return say(st === 'ask' ? $('q').innerHTML : D.querySelector('.msg').innerHTML);
      var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.dataset.a.split(':');
      if (a[0] === 'd') key(a[1]); else if (a[0] === 'del') key('del'); else if (a[0] === 'check') check(); else if (a[0] === 'v') answer(t.picks[+a[1]][0]); else if (a[0] === 'board') { var w = C.value(); if (w !== null) answer(w); }
      else if (a[0] === 'tab') { tab = a[1]; tabs(); next(); } else if (a[0] === 'next') next(bug); else if (a[0] === 'similar') next(bug || t.trap); else if (a[0] === 'solve') solve();
      else if (a[0] === 'retry') { st = 'ask'; hint = hint || tries > 1; var old = vals; fresh(); if (C.keep) { vals = C.keep(t, old); act = vals.length; } stage(); panel(); } else if (a[0] === 'hint') { hint = true; stage(); panel(); }
    });
    addEventListener('keydown', function (e) {
      if ($('dlg').open) return; var f = e.target.closest && e.target.closest('.blank'); if (f && e.key === ' ') { e.preventDefault(); act = +f.dataset.f; return show(); }
      if (/^[0-9.]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) check();
    });
    var rw = innerWidth; addEventListener('resize', function () { if (innerWidth !== rw) { rw = innerWidth; if (!busy) { stage(); show(); } } });
    var hash = location.hash.slice(1); tab = TABS.indexOf(hash) >= 0 ? hash : TABS.filter(function (k) { return n(k) < MAX; })[0] || TABS[0];
    tabs(); next();
    LAB.key = C.key; LAB.judge = C.judge; LAB.wrong = C.wrong;   /* לבדיקות */
    LAB.state = function () { return { tab: tab, t: t, st: st, act: act, follow: follow, S: S, vals: vals, bug: bug, busy: busy }; };
    LAB.put = function (x) { turn++; t = x; st = 'ask'; tries = 0; clean = true; follow = null; hint = false; fresh(); stage(); panel(); };
  }
  var LAB = W.LAB = { start: start, tr: tr, en: EN, say: say, ex: function (s) { return '<bdi class="ex" dir="ltr">' + s + '</bdi>'; }, blank: function (i) { return '<i class="blank" data-f="' + (i || 0) + '"></i>'; } };
})(window);
