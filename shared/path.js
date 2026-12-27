/* מסלול לימוד אדפטיבי משותף (מנוע) — 23/12/2026.
   מפה של תחנות → לומדים / מתרגלים / אתגר. רמה מסתגלת, חזרה מרווחת, כוכבים, מסך הורים.
   שימוש: <link id="path-css" rel="stylesheet" href="../shared/path.css">
          <script id="path-js" src="../shared/path.js"></script>
          PathApp.start({course: window.COURSE, root: element, storeKey: "path4V1"})
   קריאות לשכבת המשחק מוגנות ב-window.Play &&, ולמשימות האינטראקטיביות ב-window.MW &&.
   ההתקדמות נשמרת במכשיר (localStorage) ובענן (shared/cloud.js, נטען בדף). כל המחלקות מתחילות ב-pa-. */
(function () {
  'use strict';
  var TR_ = globalThis.TR || { L: function (h) { return h; }, tr: function (h) { return h; }, e: function (x) { return x; }, num: String, cap: String, stale: function () { return false; } };
  var tr = TR_.tr, eO = TR_.e, _cap = TR_.cap;

  /* ================= pure rules (no DOM) ================= */
  var SESSION_N = 8, CHAL_N = 6, CHAL_PASS = 5, STAR2_N = 10, THINK_SHARE = 0.4, THINK_CHAL = 2, REVIEW_CAP = 40, REVIEW_PER_SESSION = 2, MW_SHARE = 0.3;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { var p = s.split('-'); return todayStr(new Date(+p[0], +p[1] - 1, +p[2] + n, 12)); }
  function clampL(L) { L = Math.round(+L); return L >= 1 && L <= 3 ? L : 1; }

  function freshState() { return { v: 1, st: {}, review: [], days: {} }; }
  function newSt() { return { stars: [false, false, false], L: 2,   /* 25/12/2026: תחנה חדשה מתחילה ברמה 2. שתי טעויות ברצף מורידות לרמה 1 */
      upRun: 0, downRun: 0, ok2: 0, seen: 0, correct: 0 }; }
  function normSt(x) {
    var s = newSt();
    if (!x || typeof x !== 'object') return s;
    if (Array.isArray(x.stars)) s.stars = [!!x.stars[0], !!x.stars[1], !!x.stars[2]];
    s.L = x.seen > 0 ? clampL(x.L) : 2;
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
    if (typeof o.last === 'string') s.last = o.last;   /* courses with chapters: where the child was */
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
  /* a lesson's own review questions: they replace the ones from the last time this lesson was done */
  function planReview(state, sid, list, today) {
    var pre = 'ls-' + sid + '-';
    state.review = state.review.filter(function (r) { return r.id.indexOf(pre) !== 0; });
    (list || []).forEach(function (x) { pushReview(state.review, { id: pre + rid(), sid: sid, L: 2, q: x.q, due: addDays(today, x.days), box: x.box || 0 }); });
  }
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
    if (i <= 0 || course.stations[i].open) return true;   /* open: first station of a chapter */
    var own = state.st[course.stations[i].id];
    if (own && own.stars.some(Boolean)) return true;
    var prev = state.st[course.stations[i - 1].id];
    return !!(prev && prev.stars[1]);
  }
  /* courses with chapters (station.open) continue in the chapter the child used last, then in the next chapters, then in the earlier ones */
  function currentIndex(state, course) {
    var last = 0, from = 0, n = course.stations.length;
    if (state.last && course.stations.some(function (s) { return s.open; })) {
      var at = course.stations.findIndex(function (s) { return s.id === state.last; });
      for (var c = at; c > 0; c--) if (course.stations[c].open) { from = c; break; }
      for (var k = 0; at >= 0 && k < n; k++) {
        var j = (from + k) % n, sj = state.st[course.stations[j].id];
        if (isUnlocked(state, course, j) && !(sj && sj.stars[1])) return j;
      }
      return Math.max(0, at);
    }
    for (var i = 0; i < n; i++) {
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
  var DAYS_HE = TR_.L(['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'], ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function starsHTML(stars, cls) {
    return tr('<span class="pa-stars ' + (cls || '') + '" aria-label="' + stars.filter(Boolean).length + ' כוכבים מתוך 3">' +
      stars.map(function (b) { return '<i class="' + (b ? 'on' : '') + '">' + (b ? '★' : '☆') + '</i>'; }).join('') + '</span>','<span class="pa-stars ' + (cls || '') + '" aria-label="' + stars.filter(Boolean).length + ' stars out of 3">' +
      stars.map(function (b) { return '<i class="' + (b ? 'on' : '') + '">' + (b ? '★' : '☆') + '</i>'; }).join('') + '</span>');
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

    root.classList.add('pa-root'); root.setAttribute('dir', TR_.en ? 'ltr' : 'rtl');
    root.addEventListener('click', onClick);

    function paint(html, top) {
      var sc = course.stations[view.i]; root.setAttribute('data-sid', sc ? sc.id : '');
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
    function backBtn(act, label) { return '<button type="button" class="pa-icon" data-act="' + act + '" aria-label="' + label + '">' + (TR_.en ? '←' : '→') + '</button>'; }

    /* ---------- map ---------- */
    function showMap() {
      view = { screen: 'map' }; sheet = null;
      var n = course.stations.length, cur = currentIndex(S, course), GAP = window.LH && LH.mode === 'bi' ? 170 : 132, TOP = 20;
      var XS = [74, 50, 26, 50], pts = [], nodes = '', shift = 0, chaps = '', jump = '';
      course.stations.forEach(function (s, i) {
        if (s.chap) {
          var cy = TOP + i * GAP + shift; shift += 78;
          chaps += '<h2 class="pa-chap" id="pa-ch' + i + '" style="top:' + cy + 'px"><span>' + (s.chapE || '') + ' ' + esc(s.chap) + '</span></h2>';
          jump += '<button type="button" class="pa-jump" data-act="jump" data-i="' + i + '">' + (s.chapE || '') + ' ' + esc(s.chap) + '</button>';
        }
        var x = XS[i % 4], y = TOP + i * GAP + shift, un = isUnlocked(S, course, i), ss = st(i), cls = 'pa-node';
        if (!un) cls += ' is-locked'; else if (ss.stars[1]) cls += ' is-done';
        if (i === cur) cls += ' is-cur';
        pts.push([x, y + 36]);
        nodes += '<button type="button" class="' + cls + '" style="top:' + y + 'px;left:' + x + '%" data-act="node" data-i="' + i + '"' +
          ' aria-label="' + esc(s.name) + (un ? '' : tr(' (נעולה)',' (locked)')) + '">' +
          '<span class="pa-node-c"><span class="pa-node-e">' + s.emoji + '</span>' + (un ? '' : '<span class="pa-lock">🔒</span>') + '</span>' +
          '<span class="pa-node-n">' + esc(s.name) + '</span>' + starsHTML(ss.stars, 'sm') + '</button>';
      });
      if (jump) jump = '<div class="pa-jumps">' + jump + '</div>';
      var H = TOP + (n - 1) * GAP + shift + 150, d = '';
      pts.forEach(function (p, i) {
        if (!i || course.stations[i].chap) { d += (d ? ' M' : 'M') + p[0] + ' ' + p[1]; return; }
        var a = pts[i - 1], m = (p[1] - a[1]) / 2;
        d += ' C' + a[0] + ' ' + (a[1] + m) + ',' + p[0] + ' ' + (p[1] - m) + ',' + p[0] + ' ' + p[1];
      });
      var cs = course.stations[cur], done = course.stations.filter(function (s, i) { return st(i).stars[1]; }).length;
      paint(
        tr('<div class="pa-top"><div class="pa-top-t"><b>' + esc(course.title || 'המסלול') + '</b><span>' + done + ' מתוך ' + n + ' תחנות</span></div>' +
        '<button type="button" class="pa-parent-btn" data-act="parent">👪 להורים</button></div>' +
        '<div class="pa-next"><span class="pa-next-e">' + cs.emoji + '</span><div class="pa-next-t"><small>התחנה שלכם</small><b>' + esc(cs.name) + '</b></div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="go" data-i="' + cur + '" data-focus>▶ ממשיכים</button></div>' + jump +
        '<div class="pa-map" style="height:' + H + 'px"><svg class="pa-trail" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="' + d + '"/></svg>' + chaps + nodes + '</div>','<div class="pa-top"><div class="pa-top-t"><b>' + esc(eO(course.title) || 'The path') + '</b><span>' + done + ' of ' + n + ' stations</span></div>' +
        '<button type="button" class="pa-parent-btn" data-act="parent">👪 For parents</button></div>' +
        '<div class="pa-next"><span class="pa-next-e">' + cs.emoji + '</span><div class="pa-next-t"><small>Your station</small><b>' + esc(eO(cs.name)) + '</b></div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="go" data-i="' + cur + '" data-focus>▶ Continue</button></div>' + jump +
        '<div class="pa-map" style="height:' + H + 'px"><svg class="pa-trail" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="' + d + '"/></svg>' + chaps + nodes + '</div>'), false);
      var c = root.querySelector('.pa-node.is-cur');
      if (c && cur > 2 && !jump) c.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
    /* לחיצה אחת עד לתוכן: תחנה חדשה פותחת את ההסבר (עם דילוג), תחנה שהתחילו פותחת ישר תרגול */
    function go(i) {
      var ss = st(i); if (S.last !== course.stations[i].id) { S.last = course.stations[i].id; save(); }
      if (!ss.stars[0] && !ss.seen) { sheet = null; showLearn(i, 0); }
      else if (ss.stars[1] && !ss.stars[2]) { view = { screen: 'station', i: i }; startChallenge(i, false); }
      else { view = { screen: 'station', i: i }; startPractice(i); }
    }
    function animBtn(i) { var a = course.stations[i].anim; return a && window.EXPLAIN ? '<button type="button" class="xp-open" data-act="anim" data-k="' + a + '">' + tr('🎬 הסבר מונפש', '🎬 Animated explanation') + '</button>' : ''; }
    function skipBtn() { return tr('<button type="button" class="pa-btn pa-ghost" data-act="practice">⏩ ישר לתרגול</button>', '<button type="button" class="pa-btn pa-ghost" data-act="practice">⏩ Straight to practice</button>'); }
    function lockedSheet(i) {
      var s = course.stations[i], prev = course.stations[i - 1];
      sheet = tr('<div class="pa-sheet-bg" data-act="close-sheet"><div class="pa-sheet" role="dialog" aria-label="תחנה נעולה">' +
        '<div class="pa-sheet-e">' + s.emoji + '🔒</div><h3>' + esc(s.name) + '</h3>' +
        '<p>תיפתח אחרי ⭐⭐ ב' + esc(prev.name) + '.</p>' +
        '<button type="button" class="pa-btn pa-primary" data-act="testout" data-i="' + i + '" data-focus>🏆 כבר יודעים? אתגר</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="close-sheet">חזרה למפה</button></div></div>','<div class="pa-sheet-bg" data-act="close-sheet"><div class="pa-sheet" role="dialog" aria-label="Locked station">' +
        '<div class="pa-sheet-e">' + s.emoji + '🔒</div><h3>' + esc(eO(s.name)) + '</h3>' +
        '<p>Opens after ⭐⭐ in ' + esc(eO(prev.name)) + '.</p>' +
        '<button type="button" class="pa-btn pa-primary" data-act="testout" data-i="' + i + '" data-focus>🏆 Already know it? Take the challenge</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="close-sheet">Back to the map</button></div></div>');
      var bg = root.querySelector('.pa-sheet-bg'); if (bg) bg.remove();
      root.insertAdjacentHTML('beforeend', sheet);
      var f = root.querySelector('.pa-sheet [data-focus]'); if (f) f.focus();
    }

    /* ---------- station ---------- */
    function showStation(i, note) {
      view = { screen: 'station', i: i }; sheet = null;
      if (S.last !== course.stations[i].id) { S.last = course.stations[i].id; save(); }
      var s = course.stations[i], ss = st(i);
      var next = !ss.stars[0] ? 'learn' : !ss.stars[1] ? 'practice' : !ss.stars[2] ? 'challenge' : 'practice';
      function step(act, icon, name, sub, done) {
        var p = act === next;
        return '<button type="button" class="pa-step' + (p ? ' pa-step-p' : '') + '" data-act="' + act + '"' + (p ? ' data-focus' : '') + '>' +
          '<span class="pa-step-i">' + icon + '</span><span class="pa-step-t"><b>' + name + '</b><small>' + sub + '</small></span>' +
          '<span class="pa-step-s">' + (done ? '<i class="on">★</i>' : '<i>☆</i>') + '</span></button>';
      }
      var meter = ss.stars[1]
        ? tr('<p class="pa-meter-t">רמה ' + ss.L + ' מתוך 3</p>','<p class="pa-meter-t">Level ' + ss.L + ' of 3</p>')
        : tr('<div class="pa-meter"><div class="pa-meter-bar"><i style="width:' + Math.round(Math.min(ss.ok2, STAR2_N) / STAR2_N * 100) + '%"></i></div>' +
          '<p class="pa-meter-t">רמה ' + ss.L + ' מתוך 3 · ' + (ss.L < 2 ? '3 נכונות ברצף ← רמה 2' : Math.min(ss.ok2, STAR2_N) + '/' + STAR2_N + ' לכוכב השני') + '</p></div>','<div class="pa-meter"><div class="pa-meter-bar"><i style="width:' + Math.round(Math.min(ss.ok2, STAR2_N) / STAR2_N * 100) + '%"></i></div>' +
          '<p class="pa-meter-t">Level ' + ss.L + ' of 3 · ' + (ss.L < 2 ? '3 correct in a row → level 2' : Math.min(ss.ok2, STAR2_N) + '/' + STAR2_N + ' to the second star') + '</p></div>');
      paint(bar(backBtn('map', tr('חזרה למפה','Back to the map')), s.emoji + ' ' + esc(s.name)) +
        (note ? '<div class="pa-note" role="status">' + note + '</div>' : '') +
        '<div class="pa-hero"><div class="pa-hero-e">' + s.emoji + '</div><h2>' + esc(s.name) + '</h2>' +
        (s.desc ? '<p>' + esc(s.desc) + '</p>' : '') + starsHTML(ss.stars, 'lg') + '</div>' +
        '<div class="pa-steps">' +
        step('learn', '📖', tr('לומדים','Learn'), s.lesson ? s.lesson.sub : tr((s.learn || []).length + ' כרטיסים קצרים',(s.learn || []).length + ' short cards'), ss.stars[0]) +
        step('practice', '💪', tr('מתרגלים','Practice'), tr(SESSION_N + ' שאלות',SESSION_N + ' questions'), ss.stars[1]) +
        step('challenge', '🏆', tr('אתגר','Challenge'), tr(CHAL_N + ' שאלות קשות',CHAL_N + ' hard questions'), ss.stars[2]) +
        '</div>' + animBtn(i) + meter);
    }

    /* ---------- learn ---------- */
    function getLesson(src, then) {      /* לא נטען (אין רשת)? then רואה שאין start ומציג את הכרטיסים הרגילים */
      var n = src.length; src.forEach(function (u) {
        var css = /\.css/.test(u), e = document.createElement(css ? 'link' : 'script'); if (css) { e.rel = 'stylesheet'; e.href = u; } else e.src = u;
        e.onload = e.onerror = function () { if (!--n) then(); }; document.head.appendChild(e);
      });
    }
    /* station.lesson = {sub, start(el, ctx)}, או {sub, src: [css, js]} שנטען רק בלחיצה וממלא את עצמו: שיעור שמחליף את הכרטיס הראשון (27/12/2026, לדוגמה: grade5-math/lesson-dec.js).
       ctx.step(n, of) נקודות · ctx.skip() · ctx.done([{q, days, box}]) שאלות שיחזרו לבד בתרגול. אם הוא נופל, הכרטיסים הרגילים מוצגים */
    function showLesson(i) {
      var s = course.stations[i], me = view = { screen: 'lesson', i: i }, on = function () { return view === me; };
      paint(bar(quitBtn(), tr('📖 לומדים', '📖 Learn'), '<div class="pa-dots"></div>') + '<div class="pa-lesson"></div>');
      if (!s.lesson.start) return getLesson(s.lesson.src, function () { if (on()) { if (s.lesson.start) showLesson(i); else showLearn(i, 0, true); } });
      s.lesson.start(root.querySelector('.pa-lesson'), {
        step: function (n, of) { var h = ''; for (var j = 0; j < of; j++) h += '<i class="' + (j < n ? 'done' : j === n ? 'cur' : '') + '"></i>'; var d = root.querySelector('.pa-bar .pa-dots'); if (d && on()) { d.innerHTML = h; d.setAttribute('aria-label', tr('שלב ' + (n + 1) + ' מתוך ' + of, 'Step ' + (n + 1) + ' of ' + of)); } },
        skip: function () { if (on()) startPractice(i); },
        done: function (list) { if (!on()) return; planReview(S, s.id, list, todayStr()); save(); showLearn(i, 1); }
      });
    }
    function showLearn(i, k, noLesson) {
      var s = course.stations[i], cards = s.learn || [];
      if (!k && s.lesson && !noLesson) try { return showLesson(i); } catch (e) { console.error('lesson', e); }
      if (k >= cards.length) return startTry(i);
      view = { screen: 'learn', i: i, k: k };
      var c = cards[k], dots = '';
      for (var j = 0; j <= cards.length; j++) dots += '<i class="' + (j < k ? 'done' : j === k ? 'cur' : '') + '"></i>';
      paint(tr(bar(quitBtn(), '📖 לומדים', '<div class="pa-dots" aria-label="כרטיס ' + (k + 1) + ' מתוך ' + cards.length + '">' + dots + '</div>') +
        '<div class="pa-card pa-learn"><div class="pa-learn-n">💡 רעיון ' + (k + 1) + ' מתוך ' + cards.length + '</div>' +
        '<h3>' + c.t + '</h3><p>' + c.x + '</p>' + (c.e ? '<div class="pa-ex"><b>דוגמה</b><div>' + c.e + '</div></div>' : '') + '</div>' + animBtn(i) + toolBox(c) +
        '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-act="learn-next" data-focus>הבנתי ←</button>' +
        (k > (s.lesson ? 1 : 0) ? '<button type="button" class="pa-btn pa-ghost" data-act="learn-prev">→ הקודם</button>' : skipBtn()) + '</div>',bar(quitBtn(), '📖 Learn', '<div class="pa-dots" aria-label="Card ' + (k + 1) + ' of ' + cards.length + '">' + dots + '</div>') +
        '<div class="pa-card pa-learn"><div class="pa-learn-n">💡 Idea ' + (k + 1) + ' of ' + cards.length + '</div>' +
        '<h3>' + eO(c.t) + '</h3><p>' + eO(c.x) + '</p>' + (c.e ? '<div class="pa-ex"><b>Example</b><div>' + eO(c.e) + '</div></div>' : '') + '</div>' + animBtn(i) + toolBox(c) +
        '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-act="learn-next" data-focus>Got it →</button>' +
        (k > (s.lesson ? 1 : 0) ? '<button type="button" class="pa-btn pa-ghost" data-act="learn-prev">← Back</button>' : skipBtn()) + '</div>'));
      if (c.tool && window.MW) startTool(c.tool);
    }
    /* a tool to play with inside the lesson: no score, as many times as you like */
    function toolBox(c) {
      return c.tool && window.MW ? '<div class="pa-card pa-try"><div class="pa-learn-n">' + tr('✋ נסו בעצמכם', '✋ Try it yourself') + '</div><div class="pa-mw"></div>' +
        '<div class="pa-try-b"><button type="button" class="pa-btn pa-ghost" data-act="tool-show">' + tr('👀 הראו לי', '👀 Show me') + '</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="tool-new">' + tr('🔁 עוד אחד', '🔁 Another one') + '</button></div></div>' : '';
    }
    function startTool(type) {
      var host = root.querySelector('.pa-try .pa-mw');
      try { view.tool = type; view.handle = MW.render(host, MW.make(type, 1), null); }
      catch (e) { var box = root.querySelector('.pa-try'); if (box) box.remove(); }
    }
    function quitBtn() { return tr('<button type="button" class="pa-icon" data-act="quit" aria-label="יציאה לתחנה">✕</button>','<button type="button" class="pa-icon" data-act="quit" aria-label="Exit to the station">✕</button>'); }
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
      var items = []; for (var j = 0; j < CHAL_N; j++) items.push({ kind: 'gen', L: 3, think: course.stations[i].think && !testout ? j >= CHAL_N - THINK_CHAL : false });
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
    /* שאלה מאותו סוג: אותו ניסוח, מספרים אחרים. null כשהמחולל לא מוציא כזאת */
    function shape(t) { return String(t).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/[\d.,/]+/g, '#').replace(/\s+/g, ' ').trim(); }
    function likeQ(it) {
      var s = stationById(it.sid), q, k = shape(it.q.text || ''); if (!s || it.think) return null;
      for (var t = 0; t < 60; t++) {
        try { q = it.mw ? MW.make(it.q.type, it.L) : s.gen(it.L); } catch (e) { q = null; }
        if (!q || (it.mw ? q.kind !== 'mw' : !q.opts || q.open || !q.opts.length)) continue;
        if (q.text !== it.q.text && !view.used[q.text] && (it.mw ? q.type === it.q.type && JSON.stringify(q) !== JSON.stringify(it.q) : shape(q.text) === k)) return q;
      }
      return null;
    }
    function similar(it) { var q = likeQ(it); return q && { q: q, sid: it.sid, L: it.L, mw: it.mw, like: true }; }
    function buildItem(slot) {
      var station = course.stations[view.i];
      if (slot.like) return similar(slot.like);
      if (slot.kind === 'review') {
        var r = S.review.find(function (x) { return x.id === slot.id; });
        if (r) {
          var rq = r.q, rs = stationById(r.sid);
          if (TR_.stale(rq) && rs) {   /* saved in another language: a fresh question of the same kind */
            try { rq = (r.q.kind === 'mw' && r.q.type !== 'keypad' && window.MW && MW.types.indexOf(r.q.type) >= 0 ? MW.make(r.q.type, r.L) : rs.gen(r.L)) || r.q; } catch (e) { rq = r.q; }
          }
          return { q: rq, sid: r.sid, L: r.L, review: r.id, mw: rq.kind === 'mw' };
        }
      }
      var L = slot.L || st(view.i).L;
      if (slot.kind === 'mw' && window.MW) {
        try { var tk = MW.make(slot.type, L); if (tk) return { q: tk, sid: station.id, L: L, mw: true }; } catch (e) { }
      }
      var q = null, th = slot.think === undefined ? (view.mode === 'practice' && L === 3 && Math.random() < THINK_SHARE) : slot.think;
      if (th && station.think) for (var z = 0; z < 8 && (!q || view.used[q.text]); z++) q = station.think();
      var hard = !!q; q = q || drawGen(station, L);
      return q ? { q: q, sid: station.id, L: L, mw: q.kind === 'mw', think: hard } : null;
    }
    function showItem() {
      var v = view, it = null;
      while (v.pos < v.items.length && !(it = buildItem(v.items[v.pos]))) { if (v.items[v.pos].like) v.items[v.pos] = { kind: 'gen' }; else v.pos++; }
      if (!it) return finish();
      if (it.mw && !window.MW) { it = buildItem({ kind: 'gen' }); if (!it) return finish(); }
      v.cur = it; v.tries = 0; v.over = false; v.wrong = {};
      if (it.q.text) v.used[it.q.text] = 1;
      var total = v.items.length, dots = '';
      for (var j = 0; j < total; j++) dots += '<i class="' + (j < v.res.length ? (v.res[j] ? 'ok' : 'bad') : j === v.pos ? 'cur' : '') + '"></i>';
      var tag = v.mode === 'learn' ? tr('🎯 ננסה אחת קלה','🎯 Let\'s try an easy one') : it.review ? tr('🔁 חזרה' + (it.sid !== course.stations[v.i].id && stationById(it.sid) ? ' · ' + stationById(it.sid).emoji + ' ' + esc(stationById(it.sid).name) : ''),'🔁 Review' + (it.sid !== course.stations[v.i].id && stationById(it.sid) ? ' · ' + stationById(it.sid).emoji + ' ' + esc(eO(stationById(it.sid).name)) : ''))
        : it.like ? tr('🔁 שאלה דומה, בלי רמז', '🔁 A similar question, no hint')
        : it.think ? tr('🧠 שאלת חשיבה','🧠 Thinking question')
        : '';
      var title = v.mode === 'learn' ? tr('📖 לומדים','📖 Learn') : v.mode === 'practice' ? tr('💪 מתרגלים','💪 Practice') : tr('🏆 אתגר','🏆 Challenge');
      var lvl = v.mode === 'practice' ? tr('<span class="pa-lvl" aria-label="רמה ' + it.L + '">' + ['', '●○○', '●●○', '●●●'][it.L] + '</span>','<span class="pa-lvl" aria-label="Level ' + it.L + '">' + ['', '●○○', '●●○', '●●●'][it.L] + '</span>') : '';
      var body;
      if (it.mw) body = '<div class="pa-mw"></div>';
      else {
        var q = it.q, oneCol = q.opts.some(function (o) { return plainLen(o) > 12 || /<svg|<img|<table/i.test(o); });
        body = '<div class="pa-qcard"><div class="pa-qtext">' + q.text + '</div>' + (q.viz ? '<div class="pa-viz">' + q.viz + '</div>' : '') + '</div>' +
          '<div class="pa-opts' + (oneCol ? ' pa-one' : '') + '">' + q.opts.map(function (o, k) {
            return '<button type="button" class="pa-opt" data-act="opt" data-k="' + k + '"><span class="pa-opt-i" aria-hidden="true"></span><span class="pa-opt-t">' + o + '</span></button>';
          }).join('') + '</div>';
      }
      paint(bar(quitBtn(), title + lvl, total > 1 ? tr('<div class="pa-dots" aria-label="שאלה ' + (v.pos + 1) + ' מתוך ' + total + '">' + dots + '</div>','<div class="pa-dots" aria-label="Question ' + (v.pos + 1) + ' of ' + total + '">' + dots + '</div>') : '<span class="pa-bar-sp"></span>') +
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
      if (v.tries === 1) { var why = ''; try { why = (MW.judge(v.cur.q, val) || {}).why || ''; } catch (e) { } hintFb(why, val); }   /* the child's work stays; the widget blocks re-checking the same wrong value */
      else { try { v.handle && v.handle.showAnswer && v.handle.showAnswer(); } catch (e) { } finalWrong(); }
    }
    function choose(k) {
      var v = view; if (v.over || v.wrong[k]) return;
      var q = v.cur.q, btn = root.querySelector('.pa-opt[data-k="' + k + '"]');
      if (q.opts[k] === q.ans) { btn.classList.add('is-ok'); btn.querySelector('.pa-opt-i').textContent = '✓'; return right(); }
      v.wrong[k] = 1; v.tries++;
      btn.classList.add('is-bad'); btn.disabled = true; btn.querySelector('.pa-opt-i').textContent = '✗';
      if (v.tries === 1) return hintFb('', q.opts[k]);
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
    /* הרמז לא קופץ לבד: קודם מנסים שוב, ומי שרוצה לוחץ "מה הטעות שלי?" (shared/hint.js, בשלבים) */
    function hintFb(why, val) {
      var it = view.cur, q = it.q, plainHint = tr(q.hint || 'קראו שוב את השאלה לאט, ובדקו כל מספר.', eO(q.hint) || 'Read the question again slowly, and check every number.');
      fb('<div class="pa-fb-box pa-fb-try"><b class="pa-fb-h">' + tr('✗ עוד לא — נסו שוב', '✗ Not yet. Try again') + '</b><div class="pa-help"></div></div>');
      var host = root.querySelector('.pa-help'), anim = it.think || it.review || it.like ? '' : animBtn(view.i);
      if (!window.Play || !Play.help) { host.innerHTML = '<div class="pa-hint">💡 ' + (why || plainHint) + '</div>' + anim; return; }
      Play.help(host, { text: q.text || '', pick: val, ans: q.ans, hint: plainHint, art: anim, found: why ? { k: 'tool', t: [why, eO(why)] } : null, read: q.passage,
        example: it.review || it.think || it.mw && !likeSteps(it) ? null : function () { var e = likeQ(it), st = e && likeSteps({ q: e }); if (!st) return null; view.used[e.text] = 1; return { q: '<div>' + e.text + '</div>', steps: st }; } });
    }
    function likeSteps(it) { var q = it.q; return Array.isArray(q.steps) && q.steps.length ? q.steps : q.why && !it.mw ? [q.why] : null; }
    function right() {
      var v = view; v.over = true; lockOpts();
      var first = v.tries === 0;
      fb(tr('<div class="pa-fb-box pa-fb-ok"><b class="pa-fb-h">✓ נכון!</b>' + (v.cur.q.why ? '<div class="pa-why">' + v.cur.q.why + '</div>' : '') + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">ממשיכים ←</button>','<div class="pa-fb-box pa-fb-ok"><b class="pa-fb-h">✓ Correct!</b>' + (v.cur.q.why ? '<div class="pa-why">' + v.cur.q.why + '</div>' : '') + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">Continue →</button>'));
      done(true, first);
    }
    function finalWrong() {
      var v = view, q = v.cur.q; v.over = true; lockOpts();
      var steps = Array.isArray(q.steps) && q.steps.length
        ? '<ol class="pa-steps-l">' + q.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'
        : (q.why ? '<div class="pa-why">' + q.why + '</div>' : '');
      fb(tr('<div class="pa-fb-box pa-fb-bad">' + (v.cur.mw ? '<b class="pa-fb-h">✗ התשובה הנכונה מסומנת למעלה</b>'
        : '<b class="pa-fb-h">✗ התשובה הנכונה: <span class="pa-ans">' + q.ans + '</span></b>') +
        '<div class="pa-fb-sub">ככה פותרים:</div>' + steps + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">הבנתי, ממשיכים ←</button>','<div class="pa-fb-box pa-fb-bad">' + (v.cur.mw ? '<b class="pa-fb-h">✗ The correct answer is marked above</b>'
        : '<b class="pa-fb-h">✗ The correct answer: <span class="pa-ans">' + q.ans + '</span></b>') +
        '<div class="pa-fb-sub">How to solve it:</div>' + steps + '</div>' +
        '<button type="button" class="pa-btn pa-primary" data-act="next">Got it, continue →</button>'));
      done(false, false);
    }
    function done(ok, first) {
      var v = view, it = v.cur, today = todayStr();
      var mode = it.review ? 'review' : v.mode === 'testout' ? 'challenge' : v.mode;
      var ev = applyAnswer(S, { mode: mode, sid: it.sid, L: it.L, ok: ok, firstTry: first, q: it.q, reviewId: it.review, today: today });
      v.res.push(v.mode === 'practice' || v.mode === 'learn' ? ok : first);
      if (ev.levelChange) v.lvChange = (v.lvChange || 0) + ev.levelChange;
      if (ev.star2) v.star2 = true;
      /* טעיתם בתרגול: בהמשך באה שאלה דומה בלי רמז, במקום אחת מהשאלות שנשארו. האורך לא גדל */
      if (v.mode === 'practice' && !first && !it.review && !it.think && !it.like && (v.likes = v.likes || 0) < 3) {
        for (var p = v.pos + 1; p < v.items.length; p++) if (v.items[p].kind === 'gen' && !v.items[p].like) { v.items[p] = { kind: 'gen', like: it }; v.likes++; break; }
      }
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
        return endScreen('📖', first ? tr('קיבלתם כוכב ראשון!','You got your first star!') : tr('סיימתם ללמוד!','You finished learning!'), '', [true, ss.stars[1], ss.stars[2]], first ? 0 : -1,
          tr('<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>💪 למתרגלים</button>' +
          '<button type="button" class="pa-btn pa-ghost" data-act="station">לתחנה</button>','<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>💪 Go to practice</button>' +
          '<button type="button" class="pa-btn pa-ghost" data-act="station">To the station</button>'));
      }
      var n = v.res.length, good = v.res.filter(Boolean).length, pct = n ? Math.round(good / n * 100) : 0;
      if (v.mode === 'practice') {
        if (window.Play) try { Play.result(pct); } catch (e) { }
        var s2 = st(i), extra = '';
        var unl = v.star2 && i + 1 < course.stations.length ? course.stations[i + 1] : null;
        if (v.lvChange > 0) extra += tr('<li>⬆️ עליתם לרמה ' + s2.L + '</li>','<li>⬆️ You moved up to level ' + s2.L + '</li>');
        if (v.star2) extra += tr('<li>⭐ כוכב שני!</li>','<li>⭐ Second star!</li>');
        if (unl) extra += tr('<li>🔓 נפתחה תחנה: ' + unl.emoji + ' ' + esc(unl.name) + '</li>','<li>🔓 New station open: ' + unl.emoji + ' ' + esc(eO(unl.name)) + '</li>');
        extra += sparkLine(v);
        return endScreen(good >= 6 ? '🎉' : '💪', tr('סיימתם סיבוב!','Round finished!'), tr(good + '/' + n + ' נכונות',good + '/' + n + ' correct'), s2.stars, v.star2 ? 1 : -1,
          unl ? tr('<button type="button" class="pa-btn pa-primary" data-act="go" data-i="' + (i + 1) + '" data-focus>▶ לתחנה הבאה</button><button type="button" class="pa-btn pa-ghost" data-act="map">למפה</button>', '<button type="button" class="pa-btn pa-primary" data-act="go" data-i="' + (i + 1) + '" data-focus>▶ Next station</button><button type="button" class="pa-btn pa-ghost" data-act="map">To the map</button>')
            : tr('<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>🔁 עוד סיבוב</button><button type="button" class="pa-btn pa-ghost" data-act="station">לתחנה</button>', '<button type="button" class="pa-btn pa-primary" data-act="practice" data-focus>🔁 Another round</button><button type="button" class="pa-btn pa-ghost" data-act="station">To the station</button>'), extra);
      }
      /* challenge / test-out */
      var testout = v.mode === 'testout', had = st(i).stars.slice();
      var r = applyChallenge(S, course, i, v.res, testout); save();
      if (window.Play) try { Play.result(pct); } catch (e) { }
      var s3 = st(i), ex = '';
      if (r.unlockedNext >= 0) ex += tr('<li>🔓 נפתחה תחנה: ' + course.stations[r.unlockedNext].emoji + ' ' + esc(course.stations[r.unlockedNext].name) + '</li>','<li>🔓 New station open: ' + course.stations[r.unlockedNext].emoji + ' ' + esc(eO(course.stations[r.unlockedNext].name)) + '</li>');
      ex += sparkLine(v);
      if (r.passed) {
        return endScreen('🏆', testout ? tr('עברתם! כל הכוכבים שלכם','You passed! All the stars are yours') : tr('עברתם את האתגר!','You passed the challenge!'), tr(good + '/' + n + ' בניסיון ראשון',good + '/' + n + ' on the first try'), s3.stars, had[2] ? -1 : 2,
          tr('<button type="button" class="pa-btn pa-primary" data-act="map" data-focus>למפה ←</button>','<button type="button" class="pa-btn pa-primary" data-act="map" data-focus>To the map →</button>'), ex);
      }
      return endScreen('💪', tr('כמעט!','Almost!'), tr(good + '/' + n + ' בניסיון ראשון · צריך ' + CHAL_PASS,good + '/' + n + ' on the first try · you need ' + CHAL_PASS), s3.stars, -1,
        tr('<button type="button" class="pa-btn pa-primary" data-act="' + (testout ? 'testout-again' : 'challenge') + '" data-focus>🔁 עוד ניסיון</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="' + (testout ? 'map' : 'station') + '">' + (testout ? 'למפה' : 'לתחנה') + '</button>','<button type="button" class="pa-btn pa-primary" data-act="' + (testout ? 'testout-again' : 'challenge') + '" data-focus>🔁 Try again</button>' +
        '<button type="button" class="pa-btn pa-ghost" data-act="' + (testout ? 'map' : 'station') + '">' + (testout ? 'To the map' : 'To the station') + '</button>'), ex);
    }
    function sparkLine(v) {
      var now = sparks();
      return v.sp0 != null && now != null && now > v.sp0 ? tr('<li>✨ ' + (now - v.sp0) + ' ניצוצות</li>','<li>✨ ' + (now - v.sp0) + ' sparks</li>') : '';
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
      paint(tr(bar(backBtn('map', 'חזרה למפה'), '👪 להורים') +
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
        '<p class="pa-small">דיוק = נכון בניסיון ראשון. ⭐ לומדים · ⭐⭐ ' + STAR2_N + ' נכונות ברמה 2+ · ⭐⭐⭐ אתגר ' + CHAL_PASS + '/' + CHAL_N + '. ההתקדמות נשמרת במכשיר, ובענן אם חיברתם משפחה בדף הבית.</p>' +
        '</div>',bar(backBtn('map', 'Back to the map'), '👪 For parents') +
        '<div class="pa-par">' +
        '<div class="pa-kpis"><div><b>' + tn + '</b><span>questions in 7 days</span></div>' +
        '<div><b>' + (tn ? Math.round(tok / tn * 100) + '%' : '—') + '</b><span>correct on the first try</span></div>' +
        '<div><b>' + S.review.length + '</b><span>waiting for review (' + due + ' for today)</span></div></div>' +
        '<h3>The last 7 days</h3><div class="pa-week" aria-label="questions per day, dark part = correct on the first try">' + bars + '</div>' +
        '<p class="pa-small">Height = questions per day · dark = correct on the first try</p>' +
        '<h3>Worth practicing</h3>' + (weak.length ? '<ol class="pa-weak">' + weak.map(function (r) {
          return '<li>' + r.s.emoji + ' ' + esc(eO(r.s.name)) + ' <b>' + r.acc + '%</b></li>';
        }).join('') + '</ol>' : '<p class="pa-small">Not enough answers yet.</p>') +
        '<h3>All the stations</h3><table class="pa-tbl"><thead><tr><th>Station</th><th>Stars</th><th>Accuracy</th><th>Level</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td>' + r.s.emoji + ' ' + esc(eO(r.s.name)) + '</td><td>' + starsHTML(r.x.stars, 'sm') + '</td><td>' +
            (r.acc === null ? '—' : '<span class="m">' + r.acc + '%</span> <small>(' + r.x.seen + ')</small>') + '</td><td>' + r.x.L + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<p class="pa-small">Accuracy = correct on the first try. ⭐ Learn · ⭐⭐ ' + STAR2_N + ' correct at level 2+ · ⭐⭐⭐ challenge ' + CHAL_PASS + '/' + CHAL_N + '. Progress is saved on this device, and in the cloud if you connected a family on the home page.</p>' +
        '</div>'));
    }

    /* ---------- events ---------- */
    function onClick(e) {
      var b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
      var act = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
      if (act === 'close-sheet') { if (b.classList.contains('pa-sheet-bg') && e.target !== b) return; sheet = null; var bg = root.querySelector('.pa-sheet-bg'); if (bg) bg.remove(); return; }
      if (b.disabled) return;
      switch (act) {
        case 'node': if (isUnlocked(S, course, i)) showStation(i); else lockedSheet(i); break;
        case 'go': go(i); break;
        case 'anim': EXPLAIN.open(b.getAttribute('data-k')); break;
        case 'jump': var ch = root.querySelector('#pa-ch' + i); if (ch) ch.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); break;
        case 'parent': showParent(); break;
        case 'map': showMap(); break;
        case 'station': case 'quit': showStation(view.i); break;
        case 'learn': showLearn(view.i, 0); break;
        case 'learn-next': showLearn(view.i, view.k + 1); break;
        case 'learn-prev': showLearn(view.i, Math.max(0, view.k - 1)); break;
        case 'tool-new': startTool(view.tool); break;
        case 'tool-show': try { view.handle.showAnswer(); } catch (err) { } break;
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
