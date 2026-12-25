/* אבני דרך במפה של כיתה ג׳ (25/12/2026). לילדים הן מוצגות כפסגות הר, ובקוד הן נקראות "אבן". נטען אחרי shared/path.js ו-course.js, ולא משנה אותם.
   · אבן בסוף כל פרק (פרק = תחנה עם chap ב-course.js). שום דבר לא ננעל: אפשר לנסות כל אבן מתי שרוצים.
   · באבן: 6 שאלות מעורבות מכל תחנות הפרק. 5 נכונות בניסיון ראשון מניפות את הדגל.
   · כשכל תחנות הפרק הושלמו, "ממשיכים" מוביל לאבן פעם אחת. מי שניסה ולא עבר ממשיך הלאה, והאבן מחכה.
   · השאלות רצות על אותו מנוע (PathApp) כמסלול קטן נוסף, שנשמר ב-path3MsV1. הדגל = הכוכב השלישי, ולכן המיזוג בענן שומר אותו.
   · טעויות באבן נכנסות לחזרה המרווחת של המסלול הראשי, והתשובות נספרות במסך ההורים.
   להסרה: למחוק את milestones.js, milestones.css והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var KEY = 'path3MsV1', ASK = 6;

  /* ================= חוקים, בלי דף (נבדקים ב-test/milestones.test.js) ================= */
  function chapters(stations) {
    var out = [];
    stations.forEach(function (s, i) {
      if (s.chap || !out.length) out.push({ name: s.chap || '', emoji: s.chapE || '', ids: [], at: [] });
      var c = out[out.length - 1]; c.ids.push(s.id); c.at.push(i);
    });
    return out;
  }
  function starred(state, id, k) { var x = state.st[id]; return !!(x && x.stars && x.stars[k]); }
  function doneIn(main, ch) { return ch.ids.filter(function (id) { return starred(main, id, 1); }).length; }
  function passed(ms, c) { return starred(ms, 'ms' + c, 2); }
  function tried(ms, c) { var x = ms.st['ms' + c]; return !!(x && x.seen > 0); }
  /* האבן ש"ממשיכים" מוביל אליה עכשיו, או 1- */
  function nextStone(main, ms, chs) {
    function full(c) { return doneIn(main, chs[c]) === chs[c].ids.length; }
    for (var c = 0; c < chs.length; c++) if (chs[c].ids.indexOf(main.last) >= 0 && full(c) && !passed(ms, c) && !tried(ms, c)) return c;
    if (chs.every(function (x, i) { return full(i); })) for (c = 0; c < chs.length; c++) if (!passed(ms, c)) return c;
    return -1;
  }
  /* סדר השאלות: כל תחנה בפרק מופיעה לפני שחוזרים על תחנה. האחרונה ברמה 3, השאר ברמה 2 */
  function plan(ids, rng) {
    var a = ids.slice(), out = [], i;
    for (i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    for (i = 0; i < ASK; i++) out.push({ id: a[i % a.length], L: i === ASK - 1 ? 3 : 2 });
    return out;
  }
  /* מה שקרה באבן עובר למסלול הראשי: טעויות לחזרה, ותשובות לספירת הימים. מחזיר את התחנות שכדאי לחזק */
  function carry(main, before, after, push) {
    var had = {}, weak = [];
    before.review.forEach(function (r) { had[r.id] = 1; });
    after.review.forEach(function (r) {
      if (had[r.id] || !r.q || !r.q.ms) return;
      push(main.review, { id: r.id, sid: r.q.ms, L: 2, q: r.q, due: r.due, box: 0 });
      if (weak.indexOf(r.q.ms) < 0) weak.push(r.q.ms);
    });
    Object.keys(after.days).forEach(function (d) {
      var b = before.days[d] || { n: 0, ok: 0 }, a = after.days[d], m;
      if (a.n <= b.n) return;
      m = main.days[d] || (main.days[d] = { n: 0, ok: 0 }); m.n += a.n - b.n; m.ok += Math.max(0, a.ok - b.ok);
    });
    return weak;
  }
  var RULES = { ASK: ASK, chapters: chapters, doneIn: doneIn, passed: passed, nextStone: nextStone, plan: plan, carry: carry };
  if (typeof module !== 'undefined' && module.exports) { module.exports = RULES; return; }

  /* ================= הדף ================= */
  W.Milestones = { rules: RULES, attach: function (path, course, app, mainKey) {
    var tr = TR.tr, T = PathApp._t, chs = chapters(course.stations), STONE = 196;
    var byId = {}; course.stations.forEach(function (s, i) { byId[s.id] = { s: s, i: i }; });
    var run = null, raise = -1;

    function load() { var r = null; try { r = localStorage.getItem(KEY); } catch (e) { } return T.loadState(r); }
    function copy(x) { return JSON.parse(JSON.stringify(x)); }
    function calm() { return W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

    function stoneSVG(c, up) {
      /* הר צבעוני ולא אבן זקופה: האבן הראשונה נראתה כמו מצבה */
      return '<svg viewBox="0 0 150 118" aria-hidden="true"><circle class="ms-sun" cx="122" cy="30" r="13"/>' +
        '<path class="ms-back" d="M62 108L104 46Q108 41 112 46L149 108z"/>' +
        (up ? '<g class="ms-flag"><path d="M62 24V-14" stroke="#6B4A2B" stroke-width="4.5" stroke-linecap="round"/><path class="ms-cloth" d="M64-14Q79-19 98-9Q84-2 96 9Q79 4 64 11z" fill="#E5482B" stroke="#8E2A16" stroke-width="2.5" stroke-linejoin="round"/></g>' : '') +
        '<path class="ms-hill" d="M3 108L55 24Q62 14 69 24L123 108z"/>' +
        '<path class="ms-snow" d="M37 53L55 24Q62 14 69 24L88 53L77 47L69 57L61 47L51 57z"/>' +
        '<path d="M0 110Q20 96 44 104T92 103T150 110Q76 120 0 110z" fill="#7CC36A"/>' +
        '<g fill="#fff"><circle cx="17" cy="107" r="3"/><circle cx="133" cy="107" r="3"/></g><g fill="#FF8FB1"><circle cx="28" cy="109" r="3"/><circle cx="121" cy="109" r="3"/></g></svg><b class="ms-e">' + chs[c].emoji + '</b>';
    }

    /* ---------- המפה: מפנים מקום בסוף כל פרק ומניחים אבן ---------- */
    function drawMap() {
      var map = app.querySelector('.pa-map'); if (!map || map.querySelector('.ms-stone')) return;
      var main = path.state(), ms = load(), nodes = map.querySelectorAll('.pa-node'), to = nextStone(main, ms, chs);
      var top = function (el) { return parseFloat(el.style.top); }, gap = top(nodes[1]) - top(nodes[0]), d = '', flags = 0;
      chs.forEach(function (ch, c) {
        var head = map.querySelector('#pa-ch' + ch.at[0]), move = c * STONE, px = 0, py = 0, y;
        if (head) head.style.top = top(head) + move + 'px';
        function trail(x, yy) {
          var m = (yy - py) / 2;
          d += py ? ' C' + px + ' ' + (py + m) + ',' + x + ' ' + (yy - m) + ',' + x + ' ' + yy : ' M' + x + ' ' + yy;
          px = x; py = yy;
        }
        ch.at.forEach(function (i) { y = top(nodes[i]) + move; nodes[i].style.top = y + 'px'; trail(parseFloat(nodes[i].style.left), y + 36); });
        y += gap; trail(50, y + 64);
        var up = passed(ms, c), n = doneIn(main, ch), all = ch.ids.length, sub = up ? tr('הדגל שלכם כאן!', 'Your flag is here!') :
          n === all ? tr('מוכנים? ' + ASK + ' שאלות', 'Ready? ' + ASK + ' questions') : tr(n + ' מתוך ' + all + ' תחנות', n + ' of ' + all + ' stations');
        if (up) flags++;
        map.insertAdjacentHTML('beforeend', '<button type="button" class="ms-stone' + (up ? ' is-up' : n === all ? ' is-ready' : '') + (to === c ? ' is-cur' : '') + (raise === c ? ' is-new' : '') +
          '" data-ms="' + c + '" style="top:' + y + 'px">' + '<span class="ms-pic">' + stoneSVG(c, up) + '</span><span class="ms-n">' + tr('הפסגה', 'The peak') + '</span><small>' + sub + '</small></button>');
        if (up) { var j = app.querySelector('.pa-jump[data-i="' + ch.at[0] + '"]'); if (j) j.insertAdjacentHTML('beforeend', ' <span class="ms-chip" role="img" aria-label="' + tr('עם דגל', 'with a flag') + '">🚩</span>'); }
      });
      var H = map.offsetHeight + chs.length * STONE, svg = map.querySelector('.pa-trail');
      map.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 100 ' + H); svg.querySelector('path').setAttribute('d', d.trim());
      var count = app.querySelector('.pa-top-t span'); if (count) count.insertAdjacentHTML('beforeend', ' · <span class="ms-count">🚩 ' + tr(flags + ' מתוך ' + chs.length + ' דגלים', flags + ' of ' + chs.length + ' flags') + '</span>');
      if (to >= 0) {
        var cur = map.querySelector('.pa-node.is-cur'), nx = app.querySelector('.pa-next'), b = nx.querySelector('.pa-btn');
        if (cur) cur.classList.remove('is-cur');
        nx.querySelector('.pa-next-e').textContent = chs[to].emoji;
        nx.querySelector('small').textContent = tr('הגעתם לפסגה!', 'You reached the peak!');
        nx.querySelector('b').textContent = chs[to].name;
        b.removeAttribute('data-act'); b.setAttribute('data-ms', to);
      }
      if (raise >= 0) {
        var st = map.querySelector('[data-ms="' + raise + '"].ms-stone'); raise = -1;
        st.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    }
    /* סיום סיבוב שהשלים את הפרק: הכפתור הראשי מוביל לאבן */
    function endOfChapter() {
      var end = app.querySelector('.pa-end'), at = byId[app.getAttribute('data-sid')], box = end && end.querySelector('.pa-actions');
      if (!box || !at || box.querySelector('[data-ms]')) return;
      var c = nextStone(path.state(), load(), chs); if (c < 0 || chs[c].ids.indexOf(at.s.id) < 0) return;
      box.querySelectorAll('.pa-primary').forEach(function (b) { b.classList.remove('pa-primary'); b.classList.add('pa-ghost'); });
      box.insertAdjacentHTML('afterbegin', '<button type="button" class="pa-btn pa-primary" data-ms="' + c + '">' + tr('🚩 לפסגה של הפרק', '🚩 To the chapter peak') + '</button>');
      box.firstChild.focus({ preventScroll: true });
    }

    /* ---------- האבן: סיבוב קצר על אותו מנוע ---------- */
    function open(c) {
      close();
      var el = document.createElement('div'); el.className = 'ms-run'; app.parentNode.insertBefore(el, app.nextSibling);
      run = { c: c, el: el, qs: [], k: 0 };
      var small = { id: 'g3ms', title: course.title, stations: chs.map(function (ch, i) {
        return { id: 'ms' + i, emoji: ch.emoji, name: ch.name, learn: [], gen: function () {
          var p = run.qs[run.k++ % run.qs.length], q = byId[p.id].s.gen(p.L); if (q) q.ms = p.id; return q;
        } };
      }) };
      app.style.display = 'none'; app.setAttribute('data-sid', chs[c].ids[0]);   /* מסתיר את הקישורים שמעל המפה */
      run.path = PathApp.start({ course: small, root: el, storeKey: KEY });
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act],[data-sta]'); if (!b) return;
        var a = b.getAttribute('data-act'), go = b.getAttribute('data-sta');
        if (go) { e.stopPropagation(); close(); path.station(byId[go].i); }
        else if (a === 'challenge') ready();
        else if (a === 'quit' || a === 'map' || a === 'station') { e.stopPropagation(); settle(); close(); path.map(); setTimeout(function () { back(c); }, 0); }
      }, true);
      new MutationObserver(dress).observe(el, { childList: true });
      run.path.station(c); el.querySelector('[data-act="challenge"]').click();
      W.scrollTo({ top: 0 });
    }
    function ready() { run.qs = plan(chs[run.c].ids, Math.random); run.k = 0; run.before = copy(run.path.state()); run.had = passed(run.before, run.c); }
    function settle() {
      if (!run || !run.before) return [];
      var weak = carry(path.state(), run.before, copy(run.path.state()), T.pushReview); run.before = null;
      try { localStorage.setItem(mainKey, JSON.stringify(path.state())); } catch (e) { }
      return weak;
    }
    function close() { if (!run) return; run.el.remove(); run = null; app.style.display = ''; }
    function back(c) { var s = app.querySelector('.ms-stone[data-ms="' + c + '"]'); if (s) s.scrollIntoView({ block: 'center', behavior: 'auto' }); }
    function dress() {
      if (!run) return;
      var t = run.el.querySelector('.pa-bar-t'), end = run.el.querySelector('.pa-end'), c = run.c;
      if (t) t.textContent = tr('🚩 הפסגה', '🚩 The peak');
      if (!end || !run.before) return;
      var ok = !!end.querySelector('[data-act="map"]') && !end.querySelector('[data-act="challenge"]'), weak = settle(), stars = end.querySelector('.pa-stars');
      if (stars) stars.remove();
      if (ok) {
        if (!run.had) raise = c;
        end.querySelector('.pa-end-i').innerHTML = '<span class="ms-pic ms-big is-up' + (calm() ? '' : ' is-new') + '">' + stoneSVG(c, true) + '</span>';
        end.querySelector('h2').textContent = run.had ? tr('שוב הצלחתם!', 'You did it again!') : tr('הדגל שלכם על הפסגה!', 'Your flag is on the peak!');
      } else {
        end.querySelector('.pa-end-i').innerHTML = '<span class="ms-pic ms-big">' + stoneSVG(c, passed(run.path.state(), c)) + '</span>';
        var acts = end.querySelector('.pa-actions'), m = acts.querySelector('[data-act="station"]'); if (m) m.textContent = tr('למפה', 'To the map');
        if (weak.length) acts.insertAdjacentHTML('beforebegin', '<div class="ms-weak"><b>' + tr('כדאי לתרגל קודם:', 'Practice these first:') + '</b>' + weak.slice(0, 2).map(function (id) {
          return '<button type="button" class="pa-btn pa-ghost" data-sta="' + id + '">' + byId[id].s.emoji + ' ' + byId[id].s.name + '</button>'; }).join('') + '</div>');
      }
    }

    app.addEventListener('click', function (e) { var b = e.target.closest('[data-ms]'); if (b) open(+b.getAttribute('data-ms')); });
    function look() { drawMap(); endOfChapter(); }
    new MutationObserver(look).observe(app, { childList: true });
    look();
  } };
})(typeof window === 'undefined' ? globalThis : window);
