/* מסלול לימוד אדפטיבי משותף (מנוע) — 23/12/2026.
   מפה של תחנות → לומדים / מתרגלים / אתגר. רמה מסתגלת, חזרה מרווחת, כוכבים, מסך הורים.
   שימוש: <link id="path-css" rel="stylesheet" href="../shared/path.css">
          <script id="path-js" src="../shared/path.js"></script>
          PathApp.start({course: window.COURSE, root: element, storeKey: "path4V1"})
   קריאות לשכבת המשחק מוגנות ב-window.Play &&, ולמשימות האינטראקטיביות ב-window.MW &&.
   ההתקדמות נשמרת במכשיר בלבד (localStorage). כל המחלקות מתחילות ב-pa-. */
(function () {
  'use strict';

  /* ================= pure rules (no DOM) ================= */
  var SESSION_N = 8, CHAL_N = 6, CHAL_PASS = 5, STAR2_N = 8, REVIEW_CAP = 40, REVIEW_PER_SESSION = 2, MW_SHARE = 0.3;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { var p = s.split('-'); return todayStr(new Date(+p[0], +p[1] - 1, +p[2] + n, 12)); }
  function clampL(L) { L = Math.round(+L); return L >= 1 && L <= 3 ? L : 1; }

  function freshState() { return { v: 1, st: {}, review: [], days: {} }; }
  function newSt() { return { stars: [false, false, false], L: 1, upRun: 0, downRun: 0, ok2: 0, seen: 0, correct: 0 }; }
  function normSt(x) {
    var s = newSt();
    if (!x || typeof x !== 'object') return s;
    if (Array.isArray(x.stars)) s.stars = [!!x.stars[0], !!x.stars[1], !!x.stars[2]];
    s.L = clampL(x.L);
    ['upRun', 'downRun', 'ok2', 'seen', 'correct'].forEach(function (k) { s[k] = Math.max(0, Math.floor(+x[k] || 0)); });
    return s;
  }
  function validReview(r) {
    return r && typeof r === 'object' && typeof r.sid === 'string' && r.q && typeof r.q === 'object' &&
      /^\d{4}-\d\d-\d\d$/.test(r.due) && r.box >= 0 && r.box < 3;
  }
  /* raw = string from localStorage (or object). Anything broken → fresh state. */
  function loadState(raw) {
    var o;
    try { o = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return freshState(); }
    if (!o || typeof o !== 'object' || o.v !== 1) return freshState();
    var s = freshState();
    if (o.st && typeof o.st === 'object' && !Array.isArray(o.st)) for (var k in o.st) s.st[k] = normSt(o.st[k]);
    if (Array.isArray(o.review)) s.review = o.review.filter(validReview).map(function (r) {
      return { id: String(r.id || rid()), sid: r.sid, L: clampL(r.L), q: r.q, due: r.due, box: Math.floor(r.box) };
    }).slice(-REVIEW_CAP);
    if (o.days && typeof o.days === 'object') for (var d in o.days) {
      var x = o.days[d];
      if (/^\d{4}-\d\d-\d\d$/.test(d) && x && typeof x === 'object') s.days[d] = { n: Math.max(0, +x.n || 0), ok: Math.max(0, +x.ok || 0) };
    }
    return s;
  }
  function stOf(state, sid) { return state.st[sid] || (state.st[sid] = newSt()); }

  /* Level: +1 after 3 consecutive first-try correct, −1 after 2 consecutive final-wrong, bounds 1..3. */
  function levelAfter(st, ok, firstTry) {
    var s = { L: clampL(st.L), upRun: st.upRun || 0, downRun: st.downRun || 0 };
    if (ok && firstTry) {
      s.upRun++; s.downRun = 0;
      if (s.upRun >= 3) { s.L = Math.min(3, s.L + 1); s.upRun = 0; }
    } else if (ok) {
      s.upRun = 0; s.downRun = 0;
    } else {
      s.upRun = 0; s.downRun++;
      if (s.downRun >= 2) { s.L = Math.max(1, s.L - 1); s.downRun = 0; }
    }
    return s;
  }

  var _n = 0;
  function rid() { return Date.now().toString(36) + (_n++).toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function makeReviewItem(sid, L, q, today) { return { id: rid(), sid: sid, L: clampL(L), q: q, due: addDays(today, 1), box: 0 }; }
  /* Review correct → box+1, due +3 (box 1) / +7 (box 2), box 3 → removed (null). Wrong → box 0, due +1. */
  function reviewAfter(item, ok, today) {
    var r = {}; for (var k in item) r[k] = item[k];
    if (ok) {
      r.box = (item.box || 0) + 1;
      if (r.box >= 3) return null;
      r.due = addDays(today, r.box === 1 ? 3 : 7);
    } else { r.box = 0; r.due = addDays(today, 1); }
    return r;
  }
  function pushReview(list, item) { list.push(item); while (list.length > REVIEW_CAP) list.shift(); return list; }
  function dueReview(state, today, hasMW) {
    return state.review.filter(function (r) { return r.due <= today && (hasMW || r.q.kind !== 'mw'); })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
  }

  /* Session = 8 slots: ≤2 due review items (any station), ~30% widget tasks when station.tasks, rest gen(L).
     Slots hold kinds only; the question is drawn when shown, at the station's level at that moment. */
  function pickSession(state, station, today, rng, hasMW) {
    rng = rng || Math.random; if (hasMW === undefined) hasMW = true;
    var slots = dueReview(state, today, hasMW).slice(0, REVIEW_PER_SESSION).map(function (r) { return { kind: 'review', id: r.id }; });
    var rest = SESSION_N - slots.length;
    var tasks = (hasMW && station.tasks) ? station.tasks : [];
    var nW = tasks.length ? Math.round(rest * MW_SHARE) : 0;
    for (var i = 0; i < nW; i++) slots.push({ kind: 'mw', type: tasks[Math.floor(rng() * tasks.length)] });
    while (slots.length < SESSION_N) slots.push({ kind: 'gen' });
    for (var j = slots.length - 1; j > 0; j--) { var k = Math.floor(rng() * (j + 1)), t = slots[j]; slots[j] = slots[k]; slots[k] = t; }
    var g = slots.findIndex(function (s) { return s.kind === 'gen'; });   /* warm up with a plain question */
    if (g > 0) { var t2 = slots[0]; slots[0] = slots[g]; slots[g] = t2; }
    return slots;
  }

  function challengePassed(results) {
    if (!Array.isArray(results) || results.length < CHAL_N) return false;
    return results.filter(function (x) { return x === true; }).length >= CHAL_PASS;
  }
  /* ev: 'learn' → ⭐1 · 'practice' → ⭐2 when ok2 ≥ 8 · 'challenge' → ⭐3 if passed · 'testout' → all three if passed */
  function starsAfter(st, ev, results) {
    var s = (st.stars || [false, false, false]).slice();
    if (ev === 'learn') s[0] = true;
    else if (ev === 'practice') s[1] = s[1] || (st.ok2 || 0) >= STAR2_N;
    else if (ev === 'challenge') s[2] = s[2] || challengePassed(results);
    else if (ev === 'testout' && challengePassed(results)) s = [true, true, true];
    return s;
  }
  function isUnlocked(state, course, i) {
    if (i <= 0) return true;
    var own = state.st[course.stations[i].id];
    if (own && own.stars.some(Boolean)) return true;
    var prev = state.st[course.stations[i - 1].id];
    return !!(prev && prev.stars[1]);
  }
  function currentIndex(state, course) {
    var last = 0;
    for (var i = 0; i < course.stations.length; i++) {
      if (!isUnlocked(state, course, i)) break;
      last = i;
      var s = state.st[course.stations[i].id];
      if (!s || !s.stars[1]) return i;
    }
    return last;
  }

  /* One finished item. a = {mode:'practice'|'review'|'challenge'|'learn', sid, L, ok, firstTry, q, reviewId, today}.
     ok = right in the end (1st or 2nd try). Stats (seen/correct/days) count first-try correct. Returns events. */
  function applyAnswer(state, a) {
    var st = stOf(state, a.sid), ev = { levelChange: 0, star2: false };
    st.seen++; if (a.ok && a.firstTry) st.correct++;
    var d = state.days[a.today] || (state.days[a.today] = { n: 0, ok: 0 });
    d.n++; if (a.ok && a.firstTry) d.ok++;
    if (a.mode === 'practice') {
      var before = st.L, lv = levelAfter(st, a.ok, a.firstTry);
      st.L = lv.L; st.upRun = lv.upRun; st.downRun = lv.downRun;
      ev.levelChange = st.L - before;
      if (a.ok && a.L >= 2) st.ok2++;
      var had = st.stars[1];
      st.stars = starsAfter(st, 'practice');
      ev.star2 = !had && st.stars[1];
    }
    if (a.mode === 'review') {
      var idx = state.review.findIndex(function (r) { return r.id === a.reviewId; });
      if (idx >= 0) { var nx = reviewAfter(state.review[idx], a.ok, a.today); if (nx) state.review[idx] = nx; else state.review.splice(idx, 1); }
    } else if (!a.ok && a.q) pushReview(state.review, makeReviewItem(a.sid, a.L, a.q, a.today));
    var keys = Object.keys(state.days).sort();
    while (keys.length > 120) delete state.days[keys.shift()];
    return ev;
  }
  /* Challenge / test-out end. Returns {passed, unlockedNext: index or -1}. */
  function applyChallenge(state, course, i, results, testout) {
    var st = stOf(state, course.stations[i].id);
    var wasNext = i + 1 < course.stations.length ? isUnlocked(state, course, i + 1) : true;
    st.stars = starsAfter(st, testout ? 'testout' : 'challenge', results);
    var passed = challengePassed(results);
    var nowNext = i + 1 < course.stations.length ? isUnlocked(state, course, i + 1) : true;
    return { passed: passed, unlockedNext: !wasNext && nowNext ? i + 1 : -1 };
  }

  /* ================= UI ================= */
  var RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function starsHTML(stars, cls) {
    return '<span class="pa-stars ' + (cls || '') + '" aria-label="' + stars.filter(Boolean).length + ' כוכבים מתוך 3">' +
      stars.map(function (b) { return '<i class="' + (b ? 'on' : '') + '">' + (b ? '★' : '☆') + '</i>'; }).join('') + '</span>';
  }
  function plainLen(html) { return String(html).replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').trim().length; }
  function sparks() { try { return window.Play && Play._t && Play._t.state ? Play._t.state().stars : null; } catch (e) { return null; } }

  function start(cfg) {
    var course = cfg.course, root = cfg.root, KEY = cfg.storeKey || 'pathV1';
    var S = loadState(read());
    var view = {};          /* current screen data */
    var sheet = null;

    function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
    function st(i) { return stOf(S, course.stations[i].id); }
    function stationById(sid) { for (var i = 0; i < course.stations.length; i++) if (course.stations[i].id === sid) return course.stations[i]; return null; }

    root.classList.add('pa-root'); root.setAttribute('dir', 'rtl');
    root.addEventListener('click', onClick);

    function paint(html, top) {
      root.innerHTML = '<div class="pa">' + html + '</div>' + (sheet || '');
      if (top !== false) {
        var r = root.getBoundingClientRect();
        if (r.top < 0 || r.top > 120) window.scrollTo({ top: window.scrollY + r.top - 4, behavior: 'auto' });
      }
      var f = root.querySelector('[data-focus]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { }
    }
    function bar(left, title, right) {
      return '<div class="pa-bar">' + left + '<div class="pa-bar-t">' + title + '</div>' + (right || '<span class="pa-bar-sp"></span>') + '</div>';
    }
    function backBtn(act, label) { return '<button type="button" class="pa-icon" data-act="' + act + '" aria-label="' + label + '">→</button>'; }

    /* ---------- map ---------- */
    function showMap() {
      view = { screen: 'map' }; sheet = null;
      var n = course.stations.length, cur = currentIndex(S, course), GAP = 132, TOP = 20;
      var XS = [74, 50, 26, 50], pts = [], nodes = '';
      course.stations.forEach(function (s, i) {
        var x = XS[i % 4], y = TOP + i * GAP, un = isUnlocked(S, course, i), ss = st(i), cls = 'pa-node';
        if (!un) cls += ' is-locked'; else if (ss.stars[1]) cls += ' is-done';
        if (i === cur) cls += ' is-cur';
        pts.push([x, y + 36]);
        nodes += '<button type="button" class="' + cls + '" style="top:' + y + 'px;left:' + x + '%" data-act="node" data-i="' + i + '"' +
          ' aria-label="' + esc(s.name) + (un ? '' : ' (נעולה)') + '">' +
          '<span class="pa-node-c"><span class="pa-node-e">' + s.emoji + '</span>' + (un ? '' : '<span class="pa-lock">🔒</span>') + '</span>' +
          '<span class="pa-node-n">' + esc(s.name) + '</span>' + starsHTML(ss.stars, 'sm') + '</button>';
      });
      var H = TOP + (n - 1) * GAP + 150, d = '';
      pts.forEach(function (p, i) {
        if (!i) { d = 'M' + p[0] + ' ' + p[1]; return; }
        var a = pts[i - 1], m = (p[1] - a[1]) / 2;
        d += ' C' + a[0] + ' ' + (a[1] + m) + ',' + p[0] + ' ' + (p[1] - m) + ',' + p[0] + ' ' + p[1];
      });
      var cs = course.stations[cur], done = course.stations.filter(function (s, i) { return st(i).stars[1]; }).length;
      paint(
        '<div class="pa-top"><div class="pa-top-t"><b>' + esc(course.title || 'המסלול') + '</b><span>' + done + ' מתוך ' + n + ' תחנות</span></div>' +
        '<button type="button" class="pa-parent-btn" data-act="parent">👪 להורים</button></div>' +
        '<div class="pa-next"><span class="pa-next-e">' + cs.emoji + '</span><div class="pa-next-t"><small>התחנה שלכם</small><b>' + esc(cs.name) + '</b></div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="node" data-i="' + cur + '" data-focus>ממשיכים</button></div>' +
        '<div class="pa-map" style="height:' + H + 'px"><svg class="pa-trail" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="' + d + '"/></svg>' + nodes + '</div>', false);
      var c = root.querySelector('.pa-node.is-cur');
      if (c && cur > 2) c.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
    function lockedSheet(i) {
      var s = course.stations[i], prev = course.stations[i - 1];
      sheet = '<div class="pa-sheet-bg" data-act="close-sheet"><div class="pa-sheet" role="dialog" aria-label="תחנה נעולה">' +
        '<div class="pa-sheet-e">' + s.emoji + '🔒</div><h3>' + esc(s.name) + '</h3>' +
        '<p>תיפתח אחרי ⭐⭐ ב' + esc(prev.name) + '.</p>' +
        '<button type="button" class="pa-btn pa-primary" data-act="testout" data-i="' + i + '" data-focus>🏆 כבר יודעים? אתגר</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="close-sheet">חזרה למפה</button></div></div>';
      var bg = root.querySelector('.pa-sheet-bg'); if (bg) bg.remove();
      root.insertAdjacentHTML('beforeend', sheet);
      var f = root.querySelector('.pa-sheet [data-focus]'); if (f) f.focus();
    }

    /* ---------- station ---------- */
    function showStation(i, note) {
      view = { screen: 'station', i: i }; sheet = null;
      var s = course.stations[i], ss = st(i);
      var next = !ss.stars[0] ? 'learn' : !ss.stars[1] ? 'practice' : !ss.stars[2] ? 'challenge' : 'practice';
      function step(act, icon, name, sub, done) {
        var p = act === next;
        return '<button type="button" class="pa-step' + (p ? ' pa-step-p' : '') + '" data-act="' + act + '"' + (p ? ' data-focus' : '') + '>' +
          '<span class="pa-step-i">' + icon + '</span><span class="pa-step-t"><b>' + name + '</b><small>' + sub + '</small></span>' +
          '<span class="pa-step-s">' + (done ? '<i class="on">★</i>' : '<i>☆</i>') + '</span></button>';
      }
      var meter = ss.stars[1]
        ? '<p class="pa-meter-t">רמה ' + ss.L + ' מתוך 3</p>'
        : '<div class="pa-meter"><div class="pa-meter-bar"><i style="width:' + Math.round(Math.min(ss.ok2, STAR2_N) / STAR2_N * 100) + '%"></i></div>' +
          '<p class="pa-meter-t">רמה ' + ss.L + ' מתוך 3 · ' + (ss.L < 2 ? '3 נכונות ברצף ← רמה 2' : Math.min(ss.ok2, STAR2_N) + '/' + STAR2_N + ' לכוכב השני') + '</p></div>';
      paint(bar(backBtn('map', 'חזרה למפה'), s.emoji + ' ' + esc(s.name)) +
        (note ? '<div class="pa-note" role="status">' + note + '</div>' : '') +
        '<div class="pa-hero"><div class="pa-hero-e">' + s.emoji + '</div><h2>' + esc(s.name) + '</h2>' +
        (s.desc ? '<p>' + esc(s.desc) + '</p>' : '') + starsHTML(ss.stars, 'lg') + '</div>' +
        '<div class="pa-steps">' +
        step('learn', '📖', 'לומדים', (s.learn || []).length + ' כרטיסים קצרים', ss.stars[0]) +
        step('practice', '💪', 'מתרגלים', SESSION_N + ' שאלות', ss.stars[1]) +
        step('challenge', '🏆', 'אתגר', CHAL_N + ' שאלות קשות', ss.stars[2]) +
        '</div>' + meter);
    }

    /* ---------- learn ---------- */
    function showLearn(i, k) {
      var s = course.stations[i], cards = s.learn || [];
      if (k >= cards.length) return startTry(i);
      view = { screen: 'learn', i: i, k: k };
      var c = cards[k], dots = '';
      for (var j = 0; j <= cards.length; j++) dots += '<i class="' + (j < k ? 'done' : j === k ? 'cur' : '') + '"></i>';
      paint(bar(quitBtn(), '📖 לומדים', '<div class="pa-dots" aria-label="כרטיס ' + (k + 1) + ' מתוך ' + cards.length + '">' + dots + '</div>') +
        '<div class="pa-card pa-learn"><div class="pa-learn-n">💡 רעיון ' + (k + 1) + ' מתוך ' + cards.length + '</div>' +
        '<h3>' + c.t + '</h3><p>' + c.x + '</p>' + (c.e ? '<div class="pa-ex"><b>דוגמה</b><div>' + c.e + '</div></div>' : '') + '</div>' +
        '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-act="learn-next" data-focus>הבנתי ←</button>' +
        (k > 0 ? '<button type="button" class="pa-btn pa-ghost" data-act="learn-prev">→ הקודם</button>' : '') + '</div>');
    }
    function quitBtn() { return '<button type="button" class="pa-icon" data-act="quit" aria-label="יציאה לתחנה">✕</button>'; }
    function startTry(i) {
      view = { screen: 'q', mode: 'learn', i: i, items: [{ kind: 'gen', L: 1 }], pos: 0, res: [], used: {} };
      showItem();
    }

    /* ---------- practice / challenge ---------- */
    function startPractice(i) {
      var today = todayStr();
      view = { screen: 'q', mode: 'practice', i: i, items: pickSession(S, course.stations[i], today, Math.random, !!window.MW),
        pos: 0, res: [], used: {}, L0: st(i).L, stars0: st(i).stars.slice(), sp0: sparks() };
      showItem();
    }
    function startChallenge(i, testout) {
      var items = []; for (var j = 0; j < CHAL_N; j++) items.push({ kind: 'gen', L: 3 });
      view = { screen: 'q', mode: testout ? 'testout' : 'challenge', i: i, items: items, pos: 0, res: [], used: {}, sp0: sparks() };
      showItem();
    }
    function drawGen(station, L) {
      var q = null, fallback = null;
      for (var t = 0; t < 20; t++) {
        try { q = station.gen(L); } catch (e) { q = null; }
        if (q && q.kind === 'mw') { if (window.MW) return q; continue; }   /* station may hand over a widget task (e.g. typed answer) */
        if (!q || !Array.isArray(q.opts) || !q.opts.length) continue;
        if (!fallback) fallback = q;
        if (q.open) continue;
        if (view.used[q.text] && t < 19) continue;
        return q;
      }
      return fallback;
    }
    function buildItem(slot) {
      var station = course.stations[view.i];
      if (slot.kind === 'review') {
        var r = S.review.find(function (x) { return x.id === slot.id; });
        if (r) return { q: r.q, sid: r.sid, L: r.L, review: r.id, mw: r.q.kind === 'mw' };
      }
      var L = slot.L || st(view.i).L;
      if (slot.kind === 'mw' && window.MW) {
        try { var tk = MW.make(slot.type, L); if (tk) return { q: tk, sid: station.id, L: L, mw: true }; } catch (e) { }
      }
      var q = drawGen(station, L);
      return q ? { q: q, sid: station.id, L: L, mw: q.kind === 'mw' } : null;
    }
    function showItem() {
      var v = view, it = null;
      while (v.pos < v.items.length && !(it = buildItem(v.items[v.pos]))) v.pos++;
      if (!it) return finish();
      if (it.mw && !window.MW) { it = buildItem({ kind: 'gen' }); if (!it) return finish(); }
      v.cur = it; v.tries = 0; v.over = false; v.wrong = {};
      if (it.q.text) v.used[it.q.text] = 1;
      var total = v.items.length, dots = '';
      for (var j = 0; j < total; j++) dots += '<i class="' + (j < v.res.length ? (v.res[j] ? 'ok' : 'bad') : j === v.pos ? 'cur' : '') + '"></i>';
      var tag = v.mode === 'learn' ? '🎯 ננסה אחת קלה' : it.review ? '🔁 חזרה' + (it.sid !== course.stations[v.i].id && stationById(it.sid) ? ' · ' + stationById(it.sid).emoji + ' ' + esc(stationById(it.sid).name) : '')
        : '';
      var title = v.mode === 'learn' ? '📖 לומדים' : v.mode === 'practice' ? '💪 מתרגלים' : '🏆 אתגר';
      var lvl = v.mode === 'practice' ? '<span class="pa-lvl" aria-label="רמה ' + it.L + '">' + ['', '●○○', '●●○', '●●●'][it.L] + '</span>' : '';
      var body;
      if (it.mw) body = '<div class="pa-mw"></div>';
      else {
        var q = it.q, oneCol = q.opts.some(function (o) { return plainLen(o) > 12 || /<svg|<img|<table/i.test(o); });
        body = '<div class="pa-qcard"><div class="pa-qtext">' + q.text + '</div>' + (q.viz ? '<div class="pa-viz">' + q.viz + '</div>' : '') + '</div>' +
          '<div class="pa-opts' + (oneCol ? ' pa-one' : '') + '">' + q.opts.map(function (o, k) {
            return '<button type="button" class="pa-opt" data-act="opt" data-k="' + k + '"><span class="pa-opt-i" aria-hidden="true"></span><span class="pa-opt-t">' + o + '</span></button>';
          }).join('') + '</div>';
      }
      paint(bar(quitBtn(), title + lvl, total > 1 ? '<div class="pa-dots" aria-label="שאלה ' + (v.pos + 1) + ' מתוך ' + total + '">' + dots + '</div>' : '<span class="pa-bar-sp"></span>') +
        (tag ? '<div class="pa-tag">' + tag + '</div>' : '') + body + '<div class="pa-fb" aria-live="polite"></div>');
      if (it.mw) {
        var host = root.querySelector('.pa-mw');
        try { v.handle = MW.render(host, it.q, onWidget, { feedback: false }); }
        catch (e) { v.items[v.pos] = { kind: 'gen' }; return showItem(); }
      }
    }
    function onWidget(ok, val) {
      var v = view; if (v.screen !== 'q' || v.over) return;
      if (ok) return right();
      v.tries++;
      if (v.tries === 1) { var why = ''; try { why = (MW.judge(v.cur.q, val) || {}).why || ''; } catch (e) { } hintFb(why); }   /* the child's work stays; the widget blocks re-checking the same wrong value */
      else { try { v.handle && v.handle.showAnswer && v.handle.showAnswer(); } catch (e) { } finalWrong(); }
    }
    function choose(k) {
      var v = view; if (v.over || v.wrong[k]) return;
      var q = v.cur.q, btn = root.querySelector('.pa-opt[data-k="' + k + '"]');
      if (q.opts[k] === q.ans) { btn.classList.add('is-ok'); btn.querySelector('.pa-opt-i').textContent = '✓'; return right(); }
      v.wrong[k] = 1; v.tries++;
      btn.classList.add('is-bad'); btn.disabled = true; btn.querySelector('.pa-opt-i').textContent = '✗';
      if (v.tries === 1) return hintFb();
      q.opts.forEach(function (o, j) {
        if (o === q.ans) { var b = root.querySelector('.pa-opt[data-k="' + j + '"]'); b.classList.add('is-ok', 'is-shown'); b.querySelector('.pa-opt-i').textContent = '✓'; }
      });
      finalWrong();
    }
    function lockOpts() { root.querySelectorAll('.pa-opt').forEach(function (b) { b.disabled = true; }); var m = root.querySelector('.pa-mw'); if (m) m.classList.add('pa-mw-done'); var c = root.querySelector('.mw-check'); if (c) c.style.display = 'none'; }
    function fb(html) {
      var el = root.querySelector('.pa-fb'); el.innerHTML = html;
      var target = el.querySelector('.pa-btn') || el;
      setTimeout(function () { target.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }, 30);
      var b = el.querySelector('.pa-btn'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { }
    }
    function hintFb(why) {
      var q = view.cur.q;
      fb('<div class="pa-fb-box pa-fb-try"><b class="pa-fb-h">✗ עוד לא — נסו שוב</b>' + (why ? '<div class="pa-why">' + why + '</div>' : '') +
        '<div class="pa-hint">💡 ' + (q.hint || 'קראו שוב את השאלה לאט, ובדקו כל מספר.') + '</div></div>');
    }
    function right() {
      var v = view; v.over = true; lockOpts();
      var first = v.tries === 0;
      fb('<div class="pa-fb-box pa-fb-ok"><b class="pa-fb-h">✓ נכון!</b>' + (v.cur.q.why ? '<div class="pa-why">' + v.cur.q.why + '</div>' : '') + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">ממשיכים ←</button>');
      done(true, first);
    }
    function finalWrong() {
      var v = view, q = v.cur.q; v.over = true; lockOpts();
      var steps = Array.isArray(q.steps) && q.steps.length
        ? '<ol class="pa-steps-l">' + q.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'
        : (q.why ? '<div class="pa-why">' + q.why + '</div>' : '');
      fb('<div class="pa-fb-box pa-fb-bad">' + (v.cur.mw ? '<b class="pa-fb-h">✗ התשובה הנכונה מסומנת למעלה</b>'
        : '<b class="pa-fb-h">✗ התשובה הנכונה: <span class="pa-ans">' + q.ans + '</span></b>') +
        '<div class="pa-fb-sub">ככה פותרים:</div>' + steps + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">הבנתי, ממשיכים ←</button>');
      done(false, false);
    }
    function done(ok, first) {
      var v = view, it = v.cur, today = todayStr();
      var mode = it.review ? 'review' : v.mode === 'testout' ? 'challenge' : v.mode;
      var ev = applyAnswer(S, { mode: mode, sid: it.sid, L: it.L, ok: ok, firstTry: first, q: it.q, reviewId: it.review, today: today });
      v.res.push(v.mode === 'practice' || v.mode === 'learn' ? ok : first);
      if (ev.levelChange) v.lvChange = (v.lvChange || 0) + ev.levelChange;
      if (ev.star2) v.star2 = true;
      save();
      if (window.Play) try { Play.answer(ok, first); } catch (e) { }
    }
    function next() {
      var v = view; v.pos++;
      if (v.handle && v.handle.destroy) try { v.handle.destroy(); } catch (e) { }
      v.handle = null;
      if (v.pos >= v.items.length) return finish();
      showItem();
    }
    function finish() {
      var v = view, i = v.i;
      if (v.mode === 'learn') {
        var ss = st(i), first = !ss.stars[0];
        ss.stars = starsAfter(ss, 'learn'); save();
        if (window.Play) try { Play.lesson(); } catch (e) { }
        return endScreen('📖', first ? 'קיבלתם כוכב ראשון!' : 'סיימתם ללמוד!', '', [true, ss.stars[1], ss.stars[2]], first ? 0 : -1,
          '<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>💪 למתרגלים</button>' +
          '<button type="button" class="pa-btn pa-ghost" data-act="station">לתחנה</button>');
      }
      var n = v.res.length, good = v.res.filter(Boolean).length, pct = n ? Math.round(good / n * 100) : 0;
      if (v.mode === 'practice') {
        if (window.Play) try { Play.result(pct); } catch (e) { }
        var s2 = st(i), extra = '';
        var unl = v.star2 && i + 1 < course.stations.length ? course.stations[i + 1] : null;
        if (v.lvChange > 0) extra += '<li>⬆️ עליתם לרמה ' + s2.L + '</li>';
        if (v.star2) extra += '<li>⭐ כוכב שני!</li>';
        if (unl) extra += '<li>🔓 נפתחה תחנה: ' + unl.emoji + ' ' + esc(unl.name) + '</li>';
        extra += sparkLine(v);
        return endScreen(good >= 6 ? '🎉' : '💪', 'סיימתם סיבוב!', good + '/' + n + ' נכונות', s2.stars, v.star2 ? 1 : -1,
          '<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>🔁 עוד סיבוב</button>' +
          '<button type="button" class="pa-btn pa-ghost" data-act="' + (unl ? 'map' : 'station') + '">' + (unl ? 'למפה' : 'לתחנה') + '</button>', extra);
      }
      /* challenge / test-out */
      var testout = v.mode === 'testout', had = st(i).stars.slice();
      var r = applyChallenge(S, course, i, v.res, testout); save();
      if (window.Play) try { Play.result(pct); } catch (e) { }
      var s3 = st(i), ex = '';
      if (r.unlockedNext >= 0) ex += '<li>🔓 נפתחה תחנה: ' + course.stations[r.unlockedNext].emoji + ' ' + esc(course.stations[r.unlockedNext].name) + '</li>';
      ex += sparkLine(v);
      if (r.passed) {
        return endScreen('🏆', testout ? 'עברתם! כל הכוכבים שלכם' : 'עברתם את האתגר!', good + '/' + n + ' בניסיון ראשון', s3.stars, had[2] ? -1 : 2,
          '<button type="button" class="pa-btn pa-primary" data-act="map" data-focus>למפה ←</button>', ex);
      }
      return endScreen('💪', 'כמעט!', good + '/' + n + ' בניסיון ראשון · צריך ' + CHAL_PASS, s3.stars, -1,
        '<button type="button" class="pa-btn pa-primary" data-act="' + (testout ? 'testout-again' : 'challenge') + '" data-focus>🔁 עוד ניסיון</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="' + (testout ? 'map' : 'station') + '">' + (testout ? 'למפה' : 'לתחנה') + '</button>', ex);
    }
    function sparkLine(v) {
      var now = sparks();
      return v.sp0 != null && now != null && now > v.sp0 ? '<li>✨ ' + (now - v.sp0) + ' ניצוצות</li>' : '';
    }
    function endScreen(icon, title, score, stars, newIdx, buttons, extra) {
      var i = view.i; view = { screen: 'end', i: i, mode: view.mode };
      var sh = '<span class="pa-stars xl">' + stars.map(function (b, k) {
        return '<i class="' + (b ? 'on' : '') + (k === newIdx ? ' pa-new' : '') + '">' + (b ? '★' : '☆') + '</i>';
      }).join('') + '</span>';
      paint('<div class="pa-end"><div class="pa-end-i">' + icon + '</div><h2>' + title + '</h2>' +
        (score ? '<div class="pa-score">' + score + '</div>' : '') + sh +
        (extra ? '<ul class="pa-gains">' + extra + '</ul>' : '') +
        '<div class="pa-actions">' + buttons + '</div></div>');
    }

    /* ---------- parent ---------- */
    function showParent() {
      view = { screen: 'parent' }; sheet = null;
      var today = todayStr(), days = [], max = 1, tn = 0, tok = 0;
      for (var k = 6; k >= 0; k--) {
        var ds = addDays(today, -k), d = S.days[ds] || { n: 0, ok: 0 }, p = ds.split('-');
        days.push({ ds: ds, n: d.n, ok: d.ok, wd: DAYS_HE[new Date(+p[0], +p[1] - 1, +p[2], 12).getDay()] });
        max = Math.max(max, d.n); tn += d.n; tok += d.ok;
      }
      var bars = days.map(function (d) {
        return '<div class="pa-day" title="' + d.ds + '"><span class="pa-day-n">' + (d.n || '') + '</span>' +
          '<div class="pa-day-b" style="height:' + Math.round(d.n / max * 100) + '%"><i style="height:' + (d.n ? Math.round(d.ok / d.n * 100) : 0) + '%"></i></div>' +
          '<span class="pa-day-l">' + d.wd + '</span></div>';
      }).join('');
      var rows = course.stations.map(function (s, i) {
        var x = S.st[s.id], acc = x && x.seen ? Math.round(x.correct / x.seen * 100) : null;
        return { s: s, x: x || newSt(), acc: acc };
      });
      var weak = rows.filter(function (r) { return r.acc !== null && r.x.seen >= 3; }).sort(function (a, b) { return a.acc - b.acc; }).slice(0, 3);
      var due = dueReview(S, today, true).length;
      paint(bar(backBtn('map', 'חזרה למפה'), '👪 להורים') +
        '<div class="pa-par">' +
        '<div class="pa-kpis"><div><b>' + tn + '</b><span>שאלות ב־7 ימים</span></div>' +
        '<div><b>' + (tn ? Math.round(tok / tn * 100) + '%' : '—') + '</b><span>נכון בניסיון ראשון</span></div>' +
        '<div><b>' + S.review.length + '</b><span>בתור לחזרה (' + due + ' להיום)</span></div></div>' +
        '<h3>7 הימים האחרונים</h3><div class="pa-week" aria-label="שאלות ביום, החלק הכהה = נכון בניסיון ראשון">' + bars + '</div>' +
        '<p class="pa-small">גובה = שאלות ביום · כהה = נכון בניסיון ראשון</p>' +
        '<h3>כדאי לחזק</h3>' + (weak.length ? '<ol class="pa-weak">' + weak.map(function (r) {
          return '<li>' + r.s.emoji + ' ' + esc(r.s.name) + ' <b>' + r.acc + '%</b></li>';
        }).join('') + '</ol>' : '<p class="pa-small">עוד אין מספיק תשובות.</p>') +
        '<h3>כל התחנות</h3><table class="pa-tbl"><thead><tr><th>תחנה</th><th>כוכבים</th><th>דיוק</th><th>רמה</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td>' + r.s.emoji + ' ' + esc(r.s.name) + '</td><td>' + starsHTML(r.x.stars, 'sm') + '</td><td>' +
            (r.acc === null ? '—' : '<span class="m">' + r.acc + '%</span> <small>(' + r.x.seen + ')</small>') + '</td><td>' + r.x.L + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p class="pa-small">דיוק = נכון בניסיון ראשון. ⭐ לומדים · ⭐⭐ ' + STAR2_N + ' נכונות ברמה 2+ · ⭐⭐⭐ אתגר ' + CHAL_PASS + '/' + CHAL_N + '. ההתקדמות נשמרת במכשיר הזה בלבד.</p>' +
        '</div>');
    }

    /* ---------- events ---------- */
    function onClick(e) {
      var b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
      var act = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (act === 'close-sheet') { if (b.classList.contains('pa-sheet-bg') && e.target !== b) return; sheet = null; var bg = root.querySelector('.pa-sheet-bg'); if (bg) bg.remove(); return; }
      if (b.disabled) return;
      switch (act) {
        case 'node': if (isUnlocked(S, course, i)) showStation(i); else lockedSheet(i); break;
        case 'parent': showParent(); break;
        case 'map': showMap(); break;
        case 'station': case 'quit': showStation(view.i); break;
        case 'learn': showLearn(view.i, 0); break;
        case 'learn-next': showLearn(view.i, view.k + 1); break;
        case 'learn-prev': showLearn(view.i, Math.max(0, view.k - 1)); break;
        case 'practice': startPractice(view.i); break;
        case 'challenge': startChallenge(view.i, false); break;
        case 'testout': sheet = null; startChallenge(i, true); break;
        case 'testout-again': startChallenge(view.i, true); break;
        case 'opt': choose(+b.getAttribute('data-k')); break;
        case 'next': next(); break;
      }
    }

    showMap();
    return { state: function () { return S; }, map: showMap, station: showStation, parent: showParent };
  }

  var PathApp = {
    start: start,
    _t: { levelAfter: levelAfter, reviewAfter: reviewAfter, pushReview: pushReview, makeReviewItem: makeReviewItem, pickSession: pickSession,
      starsAfter: starsAfter, isUnlocked: isUnlocked, currentIndex: currentIndex, challengePassed: challengePassed, loadState: loadState,
      freshState: freshState, todayStr: todayStr, addDays: addDays, applyAnswer: applyAnswer, applyChallenge: applyChallenge, stOf: stOf,
      dueReview: dueReview, C: { SESSION_N: SESSION_N, CHAL_N: CHAL_N, CHAL_PASS: CHAL_PASS, STAR2_N: STAR2_N, REVIEW_CAP: REVIEW_CAP } }
  };
  if (typeof window !== 'undefined') window.PathApp = PathApp;
  if (typeof module !== 'undefined' && module.exports) module.exports = PathApp;
})();
