/* אתגרים ושיאים — כיתה ו׳ (25/12/2026). מסך הפתיחה של מסלול החשבון ושל מסלול העברית (grade6-hebrew טוען מכאן).
   · מדד מוכנות: ציון לכל תחנה (scoreOf), ממוצע לנושא, ומשקל לכל נושא לפי המבחן לדוגמה (SPEC6). בחשבון המבחן עצמו שווה TEST_W מהמדד.
   · שני אתגרים, בכל נושא או בכול ביחד: t = 3 דקות (עד 3 טעויות) · s = רצף עד הטעות הראשונה. אותו סולם קושי בכל ניסיון, כדי שאפשר יהיה להשוות שיאים.
   · כל תשובה נרשמת גם במסלול עצמו (PathApp._t.applyAnswer): היא מקדמת כוכבים, וטעות חוזרת בתרגול.
   · בחירה מאיפה להתחיל: כל התחנות פתוחות מכאן. המפה עצמה נשארה כמו שהייתה, בלשונית השנייה.
   נשמר ב-cfg.key: {v, best:{'t:frac':7}, h:{זמן:{k,n}}, ready}. אובייקטים ומספרים בלבד, כדי שהמיזוג בענן לא יאבד כלום.
   שימוש: Records.start({app: PathApp.start(…), course, pathKey, key, spec?, testKey?, skip?})
   להסרה: למחוק את records.js, records.css, השורות שלהם בשני הדפים וב-sw.js, ואת a.hubRec במרכז. */
(function (W) {
  'use strict';
  var TIME = 180000, KEEP = 60, TEST_W = 0.2, LIVES = { t: 3, s: 1 };

  /* ================= חוקים, בלי דף (נבדקים ב-test/records.test.js) ================= */
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function int(x) { return Math.max(0, Math.floor(+x || 0)); }
  function load(raw) {
    var o; try { o = obj(typeof raw === 'string' ? JSON.parse(raw) : raw); } catch (e) { o = {}; }
    var s = { v: 1, best: {}, h: {}, ready: Math.min(100, int(o.ready)) }, b = obj(o.best), h = obj(o.h);
    for (var k in b) if (int(b[k])) s.best[k] = int(b[k]);
    for (var t in h) if (int(t) && h[t] && typeof h[t].k === 'string') s.h[t] = { k: h[t].k, n: int(h[t].n) };
    return s;
  }
  function times(s) { return Object.keys(s.h).sort(function (a, b) { return a - b; }); }
  /* ניסיון שהסתיים. מחזיר {isBest, prev} */
  function addRun(s, k, n, now) {
    var prev = s.best[k] || 0;
    while (s.h[now]) now++;
    s.h[now] = { k: k, n: n };
    var a = times(s); while (a.length > KEEP) delete s.h[a.shift()];
    if (n > prev) s.best[k] = n;
    return { isBest: n > prev, prev: prev };
  }
  function recent(s, k, max) { return times(s).filter(function (t) { return s.h[t].k === k; }).slice(-max).map(function (t) { return s.h[t].n; }); }

  /* תחנה, 0 עד 100: תרגול 50 (10 נכונות ברמה 2 ומעלה, או מעבר האתגר) · דיוק בניסיון ראשון 25 · אתגר התחנה 25 */
  function passed(x) { return !!(x && x.stars && (x.stars[1] || x.stars[2])); }
  function scoreOf(x) {
    if (!x || !x.stars) return 0;
    return (passed(x) ? 50 : Math.min(x.ok2 || 0, 10) * 5) + (x.seen >= 5 ? 25 * Math.min(1, x.correct / x.seen) : 0) + (x.stars[2] ? 25 : 0);
  }
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function partScore(st, p) { return mean(p.st.map(function (id) { return scoreOf(st[id]); })); }
  /* test: null = אין מבחן במסלול הזה · מספר = הציון הטוב מ-3 המבחנים המלאים האחרונים (0 אם עוד לא היה) */
  function ready(st, parts, test) {
    var w = parts.reduce(function (s, p) { return s + p.n; }, 0);
    var r = parts.reduce(function (s, p) { return s + p.n * partScore(st, p); }, 0) / (w || 1);
    return test === null ? r : r * (1 - TEST_W) + test * TEST_W;
  }
  function testScore(raw) {
    var o; try { o = obj(JSON.parse(raw)); } catch (e) { return 0; }
    var g = (Array.isArray(o.hist) ? o.hist : []).filter(function (x) { return x && x.kind === 'full'; }).slice(0, 3).map(function (x) { return Math.min(100, int(x.g)); });
    return g.length ? Math.max.apply(null, g) : 0;
  }
  /* הצעד הבא: ממשיכים מה שהתחיל → תחנה חדשה בנושא החלש → מבחן לדוגמה → התחנה החלשה */
  function nextStep(st, parts, last, test) {
    var ids = parts.reduce(function (a, p) { return a.concat(p.st); }, []);
    if (last && ids.indexOf(last) >= 0 && !passed(st[last])) return { kind: 'station', id: last };
    var todo = parts.filter(function (p) { return p.st.some(function (id) { return !passed(st[id]); }); });
    if (todo.length) {
      todo = todo.map(function (p) { return { p: p, s: partScore(st, p) }; }).sort(function (a, b) { return a.s - b.s; });
      return { kind: 'station', id: todo[0].p.st.filter(function (id) { return !passed(st[id]); })[0] };
    }
    if (test !== null && test < 85) return { kind: 'test' };
    return { kind: 'station', id: ids.slice().sort(function (a, b) { return scoreOf(st[a]) - scoreOf(st[b]); })[0] };
  }
  /* כמה המדד יעלה אם התחנה תושלם */
  function gain(st, parts, id, test) {
    var s2 = Object.assign({}, st); s2[id] = { stars: [true, true, true], ok2: 10, seen: 10, correct: 10 };
    return Math.round(ready(s2, parts, test)) - Math.round(ready(st, parts, test));
  }
  function levelFor(good) { return good < 5 ? 2 : 3; }
  /* תור תחנות לאתגר: נושא אחרי נושא, ובכל נושא כל התחנות לפני שחוזרים */
  function picker(parts, rng) {
    function bag(a) { var b = []; return function () {
      if (!b.length) { b = a.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = b[i]; b[i] = b[j]; b[j] = x; } }
      return b.pop();
    }; }
    var all = parts.map(function (p) { return bag(p.st); }), turn = bag(all);
    return function () { return turn()(); };
  }
  function clock(ms) { var s = Math.ceil(Math.max(0, ms) / 1000); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  var RULES = { load: load, addRun: addRun, recent: recent, scoreOf: scoreOf, partScore: partScore, ready: ready, testScore: testScore, nextStep: nextStep, gain: gain, levelFor: levelFor, picker: picker, clock: clock, KEEP: KEEP };
  if (typeof module !== 'undefined' && module.exports) { module.exports = RULES; return; }

  /* ================= המסך ================= */
  var tr = TR.tr, L = TR.L, P = PathApp._t;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(x) { return '<span class="m">' + x + '</span>'; }

  function start(cfg) {
    var C = cfg.course, A = cfg.app, app = document.getElementById('app'), body = document.body;
    var R = load(get(cfg.key)), run = null, tick = 0, tab = 'board', topic = null;
    var parts = cfg.spec ? cfg.spec.parts : C.stations.reduce(function (a, s) {
      if ((cfg.skip || []).indexOf(s.id) >= 0) return a;
      if (s.chap || !a.length) a.push({ id: s.id, emoji: s.chapE, name: s.chap, st: [], n: 0 });
      var p = a[a.length - 1]; p.st.push(s.id); p.n++; return a;
    }, []);
    var MIX = { id: 'mix', emoji: '🎲', name: tr('הכול מעורב', 'Everything mixed') };
    var box = document.createElement('div'); box.id = 'rec'; box.className = 'pa-root';
    var nav = document.createElement('div'); nav.id = 'recNav'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', L('תצוגה', 'View'));
    nav.innerHTML = '<button type="button" data-r="board">🏆 ' + tr('אתגרים ושיאים', 'Challenges') + '</button><button type="button" data-r="map">🗺️ ' + tr('מפת התחנות', 'Station map') + '</button>';
    document.querySelector('.path-top').after(nav, box);

    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    function S() { return A.state(); }
    function test() { return cfg.testKey ? testScore(get(cfg.testKey)) : null; }
    function station(id) { return C.stations.find(function (s) { return s.id === id; }); }
    function part(id) { return id === 'mix' ? MIX : parts.find(function (p) { return p.id === id; }); }
    function readyNow() { return Math.round(ready(S().st, parts, test())); }
    function mode(m) { body.setAttribute('data-rec', m); nav.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-r') === tab)); }); }
    function paint(h, focus) {
      box.innerHTML = '<div class="pa">' + h + '</div>';
      var f = focus && box.querySelector('[data-focus]'); if (f) f.focus({ preventScroll: true });
    }

    /* ---------- לוח ---------- */
    function modeBtn(m, p) {
      var b = R.best[m + ':' + p.id];
      return '<button type="button" class="rc-ch" data-r="run" data-m="' + m + '" data-p="' + p.id + '"><span class="rc-ch-i" aria-hidden="true">' + (m === 't' ? '⏱️' : '🔥') + '</span>' +
        '<b>' + (m === 't' ? tr('3 דקות', '3 minutes') : tr('רצף', 'Streak')) + '</b>' +
        '<small>' + (m === 't' ? tr('כמה תשובות נכונות תספיקו?', 'How many can you get right?') : tr('כמה ברצף בלי אף טעות?', 'How many in a row, no mistakes?')) + '</small>' +
        '<span class="rc-best">' + (b ? tr('השיא:', 'Best:') + ' <b class="m">' + b + '</b>' : tr('עוד אין שיא', 'No record yet')) + '</span></button>';
    }
    function bar(v) { return '<span class="rc-bar"><i style="width:' + Math.round(v) + '%"></i></span>'; }
    function board() {
      var st = S().st, t = test(), r = readyNow(), go = nextStep(st, parts, S().last, t), h;
      topic = null; if (R.ready !== r) { R.ready = r; put(cfg.key, R); }
      var word = r >= 85 ? tr('מוכנים למבחן', 'Ready for the test') : r >= 65 ? tr('כמעט שם', 'Almost there') : r >= 30 ? tr('בדרך הנכונה', 'On the way') : tr('מתחילים לבנות', 'Getting started');
      var cta, sub;
      if (go.kind === 'test') { cta = '<a class="pa-btn rc-go" href="test/">📝 ' + tr('מבחן לדוגמה', 'Sample test') + '</a>'; sub = tr('המבחן שווה עד 20 נקודות במדד', 'The test is worth up to 20 points'); }
      else {
        var s = station(go.id), g = gain(st, parts, go.id, t);
        cta = '<button type="button" class="pa-btn rc-go" data-r="go" data-id="' + s.id + '"><span aria-hidden="true">▶</span> <span>' + esc(s.name) + '</span></button>';
        sub = g > 0 ? tr('הצעד הבא. המדד יכול לעלות עד ' + (r + g), 'Next step. Readiness can go up to ' + (r + g)) : tr('הצעד הבא שלכם', 'Your next step');
      }
      h = '<section class="rc-hero"><div class="rc-hero-r"><svg viewBox="0 0 120 120" role="img" aria-label="' + L('מדד מוכנות ' + r + ' מתוך 100', 'Readiness ' + r + ' out of 100') + '"><circle cx="60" cy="60" r="50"/>' +
        (r ? '<circle class="rc-on" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="' + r + ' 100"/>' : '') + '<text x="60" y="73">' + r + '</text></svg>' +
        '<div><h1>' + tr('מדד מוכנות', 'Readiness') + '</h1><p class="rc-word">' + word + '</p>' +
        '<details><summary>' + tr('איך זה מחושב?', 'How is it worked out?') + '</summary><p>' +
        tr('מכל תחנה: תרגול, דיוק בניסיון הראשון ומעבר האתגר.', 'From each station: practice, first-try accuracy and passing the challenge.') + '</p>' +
        (t === null ? '' : '<p>' + tr('מבחן לדוגמה מוסיף עד 20 נקודות.', 'A sample test adds up to 20 points.') + '</p>') +
        '<p>' + tr('זאת הערכה לפי מה שעשיתם כאן, לא תחזית לציון.', 'It is an estimate from your work here, not a predicted grade.') + '</p></details></div></div>' +
        '<p class="rc-sub">' + sub + '</p>' + cta + '</section>' +
        '<h2 class="rc-h">' + tr('לשבור שיא', 'Beat your record') + '</h2><div class="rc-chs">' + modeBtn('t', MIX) + modeBtn('s', MIX) + '</div>' +
        '<h2 class="rc-h">' + tr('בוחרים נושא', 'Pick a topic') + '</h2><div class="rc-list">' +
        parts.map(function (p) {
          var v = partScore(st, p);
          return '<button type="button" class="rc-row" data-r="topic" data-p="' + p.id + '"><span class="rc-e" aria-hidden="true">' + p.emoji + '</span><span class="rc-t"><b>' + esc(p.name) + '</b>' + bar(v) + '</span><b class="m">' + Math.round(v) + '</b></button>';
        }).join('') + '</div>';
      paint(h); mode('board');
    }
    function showTopic(id) {
      var p = part(id), st = S().st; topic = id;
      paint('<div class="pa-bar"><button type="button" class="pa-icon" data-r="back" data-focus aria-label="' + L('חזרה', 'Back') + '">' + (TR.en ? '←' : '→') + '</button><h1 class="pa-bar-t">' + p.emoji + ' <span>' + esc(p.name) + '</span></h1><span class="pa-bar-sp"></span></div>' +
        '<div class="rc-chs">' + modeBtn('t', p) + modeBtn('s', p) + '</div>' +
        '<h2 class="rc-h">' + tr('מתחילים מאיפה שרוצים', 'Start anywhere you like') + '</h2><div class="rc-list">' +
        p.st.map(function (id) {
          var s = station(id), v = scoreOf(st[id]);
          return '<button type="button" class="rc-row" data-r="open" data-id="' + id + '"><span class="rc-e" aria-hidden="true">' + s.emoji + '</span><span class="rc-t"><b>' + esc(s.name) + '</b>' + bar(v) + '</span><b class="m">' + Math.round(v) + '</b></button>';
        }).join('') + '</div>', true);
      mode('board'); window.scrollTo(0, 0);
    }
    function openStation(id, now) {
      A.station(C.stations.findIndex(function (s) { return s.id === id; }));
      var b = now && app.querySelector('.pa-step-p'); if (b) b.click();
      window.scrollTo(0, 0);
    }

    /* ---------- אתגר ---------- */
    function begin(m, pid) {
      var ps = pid === 'mix' ? parts : [part(pid)];
      run = { m: m, p: pid, key: m + ':' + pid, next: picker(ps, Math.random), good: 0, bad: 0, used: {}, left: TIME, at: 0, r0: readyNow(), best: R.best[m + ':' + pid] || 0 };
      mode('run'); window.scrollTo(0, 0); ask();
      if (m === 't') { clearInterval(tick); tick = setInterval(beat, 250); }
    }
    /* השעון הולך רק כששאלה פתוחה והדף גלוי: אפשר לקרוא את הפתרון אחרי טעות בלי לחץ */
    function beat() {
      if (!run) return clearInterval(tick);
      var now = Date.now();
      if (run.at && !document.hidden) run.left -= Math.min(1000, now - run.at);
      if (run.at) run.at = now;
      var c = box.querySelector('.rc-clock'); if (c) { c.textContent = clock(run.left); c.classList.toggle('is-low', run.left < 20000); }
      if (run.left <= 0) finish('time');
    }
    function draw() {
      for (var i = 0; i < 80; i++) {
        var s = station(run.next()), lv = levelFor(run.good), q = null;
        try { q = s.gen(lv); } catch (e) { }
        if (!q) continue;
        if (q.kind === 'mw') { if (!W.MW || (run.m === 't' && !/^he-/.test(q.type))) continue; }   /* מול השעון בחשבון: רק שאלות של לחיצה אחת */
        else if (q.open || !q.opts || q.opts.indexOf(q.ans) < 0) continue;
        var id = q.text || JSON.stringify(q);
        if (run.used[id] && i < 60) continue;
        run.used[id] = 1;
        return { q: q, sid: s.id, L: lv, mw: q.kind === 'mw' };
      }
      return null;
    }
    function ask() {
      var it = run.it = draw(); if (!it) return finish('end');
      app.setAttribute('data-sid', it.sid);   /* שכבת השפה לוקחת מכאן את הנושא של השאלה */
      var q = it.q, hearts = '', one = !it.mw && q.opts.some(function (o) { return String(o).replace(/<[^>]*>/g, '').length > 12 || /<svg|<table/i.test(o); });
      if (run.m === 't') { for (var i = 0; i < LIVES.t; i++) hearts += i < LIVES.t - run.bad ? '❤️' : '🤍'; }
      paint('<div class="rc-top"><button type="button" class="pa-icon" data-r="stop" aria-label="' + L('לסיים עכשיו', 'Finish now') + '">✕</button>' +
        (run.m === 't' ? '<b class="rc-clock m" role="timer">' + clock(run.left) + '</b><span class="rc-hearts" role="img" aria-label="' + L('נשארו ' + (LIVES.t - run.bad) + ' טעויות', (LIVES.t - run.bad) + ' mistakes left') + '">' + hearts + '</span>' : '<b class="rc-flame">🔥 ' + tr('רצף', 'Streak') + '</b>') +
        '<span class="rc-n' + (run.best && run.good > run.best ? ' is-rec' : '') + '"><b class="m">' + run.good + '</b><small>' + (run.best ? (run.good > run.best ? tr('שיא חדש!', 'New record!') : tr('שיא', 'Best') + ' ' + num(run.best)) : tr('נכונות', 'correct')) + '</small></span></div>' +
        (it.mw ? '<div class="pa-mw"></div>' : '<div class="pa-qcard"><div class="pa-qtext">' + q.text + '</div>' + (q.viz ? '<div class="pa-viz">' + q.viz + '</div>' : '') + '</div>' +
          '<div class="pa-opts' + (one ? ' pa-one' : '') + '">' + q.opts.map(function (o, k) {
            return '<button type="button" class="pa-opt" data-r="opt" data-k="' + k + '"><span class="pa-opt-i" aria-hidden="true"></span><span class="pa-opt-t">' + o + '</span></button>';
          }).join('') + '</div>') + '<div class="pa-fb" aria-live="polite"></div>');
      run.over = false; run.h = null; window.scrollTo(0, 0);
      if (it.mw) try { run.h = MW.render(box.querySelector('.pa-mw'), q, function (ok) { answer(ok); }, { feedback: false }); } catch (e) { return ask(); }
      run.at = Date.now();
    }
    function answer(ok, k) {
      if (!run || run.over) return;
      var it = run.it, q = it.q, me = run; run.over = true; beatStop();
      if (!it.mw) box.querySelectorAll('.pa-opt').forEach(function (b, j) {
        b.disabled = true;
        if (q.opts[j] === q.ans) { b.classList.add('is-ok'); b.querySelector('.pa-opt-i').textContent = '✓'; }
        else if (j === k) { b.classList.add('is-bad'); b.querySelector('.pa-opt-i').textContent = '✗'; }
      }); else {
        if (!ok && run.h && run.h.showAnswer) try { run.h.showAnswer(); } catch (e) { }
        box.querySelector('.pa-mw').classList.add('pa-mw-done'); var c = box.querySelector('.mw-check'); if (c) c.style.display = 'none';
      }
      /* נרשם גם במסלול: כוכב התרגול, דיוק, ותור החזרה */
      P.applyAnswer(S(), { mode: 'challenge', sid: it.sid, L: it.L, ok: ok, firstTry: ok, q: q, today: P.todayStr() });
      var x = P.stOf(S(), it.sid); if (ok) { x.ok2++; x.stars = P.starsAfter(x, 'practice'); }
      put(cfg.pathKey, S());
      if (ok) {
        run.good++;
        box.querySelector('.pa-fb').innerHTML = '<div class="pa-fb-box pa-fb-ok"><b class="pa-fb-h">✓ ' + tr('נכון!', 'Correct!') + '</b></div>';
        return void setTimeout(function () { if (run === me) ask(); }, 650);
      }
      run.bad++;
      var end = run.bad >= LIVES[run.m], steps = Array.isArray(q.steps) && q.steps.length ? '<ol class="pa-steps-l">' + q.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' : q.why ? '<div class="pa-why">' + q.why + '</div>' : '';
      box.querySelector('.pa-fb').innerHTML = '<div class="pa-fb-box pa-fb-bad"><b class="pa-fb-h">✗ ' + (it.mw ? tr('התשובה הנכונה מסומנת למעלה', 'The correct answer is marked above') : tr('התשובה הנכונה:', 'The correct answer:') + ' <span class="pa-ans">' + q.ans + '</span>') + '</b>' +
        (steps ? '<div class="pa-fb-sub">' + tr('ככה פותרים:', 'How to solve it:') + '</div>' + steps : '') + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-r="' + (end ? 'end' : 'next') + '">' + (end ? tr('לתוצאה', 'See the result') : tr('הבנתי, ממשיכים', 'Got it, continue')) + '</button>';
      var b = box.querySelector('.pa-fb .pa-btn'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
    }
    function beatStop() { if (run.at && run.m === 't') { run.left -= Math.min(1000, Date.now() - run.at); } run.at = 0; }
    function drop() { if (run && run.h && run.h.destroy) try { run.h.destroy(); } catch (e) { } clearInterval(tick); run = null; app.setAttribute('data-sid', ''); }
    function finish(why) {
      var u = run, p = part(u.p), n = u.good; if (!n && !u.bad && why !== 'time') { drop(); return back(u.p); }
      var res = addRun(R, u.key, n, Date.now()), all = recent(R, u.key, 7), max = Math.max.apply(null, all.concat(1)), r = readyNow();
      R.ready = r; put(cfg.key, R); drop();
      if (n >= 3 && W.Play) try { Play.result(res.isBest ? 80 : 50); } catch (e) { }
      var miss = res.prev - n;
      var line = res.isBest ? (res.prev ? tr('השיא הקודם היה ' + res.prev, 'Your last record was ' + res.prev) : tr('זה השיא הראשון שלכם. עכשיו יש מה לשבור', 'Your first record. Now there is something to beat'))
        : !n ? tr('כל ניסיון מלמד. ננסה שוב?', 'Every try teaches something. Try again?')
        : miss === 0 ? tr('בדיוק כמו השיא. עוד אחת ושברתם אותו', 'Level with your record. One more beats it')
        : tr('השיא שלכם: ' + res.prev, 'Your record: ' + res.prev);
      paint('<div class="rc-end"><p class="rc-end-k">' + (u.m === 't' ? '⏱️ ' : '🔥 ') + p.emoji + ' <span>' + esc(p.name) + '</span></p>' +
        '<h1 class="' + (res.isBest ? 'is-rec' : '') + '">' + (res.isBest ? '🏆 ' + tr('שיא חדש!', 'New record!') : why === 'time' ? tr('נגמר הזמן', 'Time is up') : tr('סוף הניסיון', 'End of this try')) + '</h1>' +
        '<div class="rc-big m">' + n + '</div><p class="rc-end-l">' + (u.m === 't' ? tr('תשובות נכונות', 'correct answers') : tr('ברצף', 'in a row')) + '</p><p>' + line + '</p>' +
        (all.length > 1 ? '<div class="rc-tries" role="img" aria-label="' + L('הניסיונות האחרונים: ', 'Latest tries: ') + all.join(', ') + '">' + all.map(function (v, i) { return '<span class="' + (i === all.length - 1 ? 'is-now' : '') + '"><b class="m">' + v + '</b><i style="height:' + Math.round(4 + v / max * 52) + 'px"></i></span>'; }).join('') + '</div><p class="pa-small">' + tr('הניסיונות האחרונים, החדש מודגש', 'Your latest tries, the new one highlighted') + '</p>' : '') +
        '<ul class="pa-gains">' + (r > u.r0 ? '<li>📈 ' + tr('מדד המוכנות עלה ל־' + r, 'Readiness went up to ' + r) + '</li>' : '') +
        (u.bad ? '<li>🔁 ' + tr('מה שטעיתם בו יחזור בתרגול', 'What you missed will come back in practice') + '</li>' : '') + '</ul>' +
        '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-r="run" data-m="' + u.m + '" data-p="' + u.p + '" data-focus>🔁 ' + tr('עוד ניסיון', 'Try again') + '</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-r="back" data-p="' + u.p + '">' + tr('חזרה', 'Back') + '</button></div></div>', true);
      mode('end'); window.scrollTo(0, 0);
    }
    function back(p) { if (p && p !== 'mix') showTopic(p); else { board(); window.scrollTo(0, 0); } }

    /* ---------- אירועים ---------- */
    function click(e) {
      var b = e.target.closest('[data-r]'); if (!b || b.disabled) return;
      var p = b.getAttribute('data-p'), id = b.getAttribute('data-id');
      switch (b.getAttribute('data-r')) {
        case 'board': tab = 'board'; board(); break;
        case 'map': tab = 'map'; mode('map'); A.map(); break;
        case 'go': openStation(id, true); break;
        case 'open': openStation(id, false); break;
        case 'topic': showTopic(p); break;
        case 'back': back(p); break;
        case 'run': begin(b.getAttribute('data-m'), p); break;
        case 'opt': var k = +b.getAttribute('data-k'); answer(run.it.q.opts[k] === run.it.q.ans, k); break;
        case 'next': ask(); break;
        case 'end': case 'stop': finish('end'); break;
      }
    }
    nav.addEventListener('click', click); box.addEventListener('click', click);
    /* כפתור שכתוב עליו "למפה" מוביל למפה. החץ חוזר למקום שממנו באו */
    app.addEventListener('click', function (e) { var b = e.target.closest('[data-act="map"]'); if (b && !b.classList.contains('pa-icon')) { tab = 'map'; mode('map'); } }, true);
    new MutationObserver(function () {
      if (run || tab !== 'board') return;
      if (app.getAttribute('data-sid')) { var i = app.querySelector('.pa-icon[data-act="map"]'); if (i) i.setAttribute('aria-label', L('חזרה', 'Back')); }
      else if (body.getAttribute('data-rec') !== 'end') { if (topic) showTopic(topic); else board(); }
    }).observe(app, { attributes: true, attributeFilter: ['data-sid'] });
    board();
    return { board: board, begin: begin, run: function () { return run; }, state: function () { return R; } };
  }
  W.Records = { start: start, _t: RULES };
})(typeof window !== 'undefined' ? window : globalThis);
