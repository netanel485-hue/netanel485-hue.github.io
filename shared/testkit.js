/* מבחן לדוגמה מתוך תחנות של מסלול (25/12/2026). עובד עם COURSE של כל כיתה.
   TestKit.start({course, spec, root, storeKey, path, sheets}) · spec: ראו grade5-math/test-spec.js.
   הבנייה לפי מספר (seed), ולכן אותו מבחן נבנה שוב אחרי רענון, החלפת שפה או הדפסה. */
(function (G) {
  'use strict';
  var tr = TR.tr, eO = TR.e;
  function mul32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function newSeed() { return 1 + Math.floor(Math.random() * 999999); }
  /* generators with a random source of their own */
  function own(s) { [G.P6_FR, G.P6_PREP, G.GEN2].forEach(function (g, i) { if (g && g.srand) g.srand(s + i); }); }
  /* everything drawn inside f() depends only on the seed */
  function seeded(seed, f) {
    var old = Math.random; Math.random = mul32(seed); own(seed);
    try { return f(); } finally { Math.random = old; own(newSeed()); }
  }
  function st(course, id) { return course.stations.find(function (s) { return s.id === id; }); }
  function body(q) { return q.kind === 'mw' ? q.prompt : q.text + (q.viz ? '<div class="viz">' + q.viz + '</div>' : ''); }
  function plain(h) { return String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }
  var TYPED = { keypad: 1, 'dec-add': 1, frac: 1 };
  /* one new question of a station; ok = extra filter; used = texts that already appear */
  function draw(course, id, L, used, ok) {
    var s = st(course, id);
    for (var i = 0; i < 400; i++) {
      var q = s.gen(L); if (!q || (q.kind === 'mw' && !TYPED[q.type])) continue;
      if (ok && !ok(q, plain(q.kind ? q.prompt : q.text))) continue;
      var k = body(q); if (used[k]) continue;
      used[k] = 1; return { sid: id, L: L, q: q };
    }
    return null;
  }
  /* list of [station, level] → questions */
  function build(course, plan, seed) {
    return seeded(seed, function () { var used = {}; return plan.map(function (p) { return draw(course, p[0], p[1], used); }).filter(Boolean); });
  }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* full: spec.full = [[part, how many]…]; part: 10 questions of one part; again: stations that were wrong */
  function plan(spec, kind, seed, ids) {
    var LV = { 1: [2], 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 2, 3], 5: [1, 1, 2, 2, 3], 6: [1, 1, 2, 2, 3, 3], 10: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3] };
    function of(list, n) { var a = [], i; while (a.length < n) a = a.concat(shuffled(list)); a = a.slice(0, n); return LV[n].map(function (L, i) { return [a[i], L]; }); }
    return seeded(seed + 7, function () {
      if (kind === 'full') return spec.parts.reduce(function (r, p) { return r.concat(of(p.st, p.n)); }, []);
      if (kind === 'again') return of(ids, 10);
      return of(spec.parts.find(function (p) { return p.id === kind; }).st, 10);
    });
  }
  function typed(q) { return q.kind === 'mw'; }
  function num(s) { s = String(s == null ? '' : s).replace(/[,\s]/g, ''); return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? parseFloat(s) : NaN; }
  function one(q) { return q.type !== 'frac' || /class="(top|bot)">\s*\?|השלימו|כמה \S+ יש ב־|Complete|How many \S+ are in (?!each)/.test(q.prompt); }
  /* v: option index, or [text] / [whole, top, bottom] */
  function given(q, v) { return v != null && (typed(q) ? v.some(function (x) { return String(x || '').trim() !== ''; }) : true); }
  function right(q, v) {
    if (!given(q, v)) return false;
    if (!typed(q)) return q.opts[v] === q.ans;
    if (q.type === 'keypad') return num(v[0]) === q.ans;
    if (q.type === 'dec-add') { var x = num(v[0]) * 1000; return Math.abs(x - q.ans) < 1e-6; }
    var a = q.ans;
    if (one(q)) return Math.abs(num(v[0]) - a.n / a.d) < 1e-9;
    var w = v[0] ? num(v[0]) : 0, n = v[1] ? num(v[1]) : 0, d = v[2] ? num(v[2]) : 1;
    if (!(d > 0) || !(w >= 0) || !(n >= 0) || (v[1] ? !v[2] : v[2])) return false;
    if ((w * d + n) * a.d !== a.n * d) return false;
    /* the form counts only when the question asks for it */
    if (/צמצמו|simplif|simplest/i.test(q.prompt) && !MW.judge(q, { w: w, n: n, d: d }).ok) return false;
    if (a.fmt === 'improper' && w) return false;
    if (a.fmt === 'mixed' && /הפכו|Change/.test(q.prompt) && !(w && n < d)) return false;
    return true;
  }
  function M(x) { return '<span class="m">' + x + '</span>'; }
  function F(n, d) { return '<span class="frac"><span class="top">' + n + '</span><span class="bot">' + d + '</span></span>'; }
  function fmt(n) { var p = String(n).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function answer(q) {
    if (!typed(q)) return q.ans;
    if (q.type === 'keypad') return M(fmt(q.ans));
    if (q.type === 'dec-add') return M(fmt(q.ans / 1000));
    var a = q.ans, w = Math.floor(a.n / a.d), r = a.n % a.d;
    if (a.d === 1) return M(a.n);
    if (a.fmt === 'improper' || !w) return F(a.n, a.d);
    return M(w) + F(r, a.d);
  }
  function shown(q, v) {
    if (!given(q, v)) return '';
    if (!typed(q)) return q.opts[v];
    var e = v.map(function (x) { return String(x || '').replace(/[^\d.,]/g, ''); });
    if (one(q) || q.type !== 'frac') return M(e[0] || '?');
    return (e[0] ? M(e[0]) : '') + (e[1] || e[2] ? F(e[1] || '?', e[2] || '?') : '');
  }
  /* fingerprint: the same question in another language keeps it, a changed question does not */
  function sig(q) { return (typed(q) ? q.type + JSON.stringify(q.ans) : q.opts.length + ':' + q.opts.indexOf(q.ans)) + '|' + (plain(body(q)).replace(/ה׳\d|\b5[-A-Z]\w*/g, '').match(/\d+/g) || []).sort().join(','); }

  function start(cfg) {
    var C = cfg.course, SP = cfg.spec, root = cfg.root, KEY = cfg.storeKey, S = load(), cur = null, sent = false;
    function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) { o.hist = Array.isArray(o.hist) ? o.hist : []; return o; } } catch (e) { } return { v: 1, hist: [], run: null }; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
    root.classList.add('pa-root', 'tk'); root.setAttribute('dir', TR.en ? 'ltr' : 'rtl');
    var fwd = TR.en ? '→' : '←', back = TR.en ? '←' : '→';
    function paint(h, sid) { root.setAttribute('data-sid', sid || ''); root.innerHTML = '<div class="pa">' + h + '</div>'; window.scrollTo(0, 0); }
    function part(id) { return SP.parts.find(function (p) { return p.id === id; }); }
    function partOf(sid) { return SP.parts.find(function (p) { return p.st.indexOf(sid) >= 0; }); }
    function title(kind) { return kind === 'full' ? tr('מבחן לדוגמה', 'Sample test') : kind === 'again' ? tr('מבחן חוזר', 'Repeat test') : part(kind).name; }
    function btn(act, label, cls, x) { return '<button type="button" class="pa-btn ' + (cls || 'pa-ghost') + '" data-act="' + act + '"' + (x || '') + '>' + label + '</button>'; }

    function open(run) {             /* rebuild the questions of a saved run */
      var qs = build(C, plan(SP, run.kind, run.seed, run.ids), run.seed);
      run.ans = run.ans || []; run.sig = run.sig || [];
      qs.forEach(function (it, i) { var s = sig(it.q); if (run.sig[i] !== undefined && run.sig[i] !== s) run.ans[i] = null; run.sig[i] = s; });
      cur = { run: run, qs: qs };
      run.i = Math.max(0, Math.min(run.i || 0, qs.length - 1));
    }
    function begin(kind, ids) { S.run = { kind: kind, seed: newSeed(), ids: ids || null, i: 0, ans: [] }; open(S.run); save(); show(); }

    function home() {
      cur = null; sent = false;
      var n = SP.parts.reduce(function (s, p) { return s + p.n; }, 0), run = S.run;
      var h = '<div class="tk-hero"><div class="pa-hero-e">📝</div><h2>' + tr('מבחן לדוגמה בחשבון', 'Sample math test') + '</h2>' +
        '<p>' + tr(n + ' שאלות מכל הנושאים. ציון והסברים בסוף.', n + ' questions from all the topics. A grade and explanations at the end.') + '</p></div>';
      if (run) h += '<div class="pa-card tk-go"><b>' + title(run.kind) + '</b><span>' + tr('עניתם על ' + count(run) + ' שאלות', 'You answered ' + count(run) + ' questions') + '</span></div><div class="pa-actions">' +
        btn('resume', tr('ממשיכים במבחן', 'Continue the test'), 'pa-primary') + btn('full', tr('מבחן חדש', 'New test')) + '</div>';
      else h += '<div class="pa-actions">' + btn('full', tr('מתחילים', 'Start'), 'pa-primary') + '</div>';
      h += '<p class="tk-tip">✏️ ' + tr('הכינו דף ועיפרון.', 'Get paper and a pencil ready.') + '</p>' +
        '<h3 class="tk-h">' + tr('מבחן קצר בנושא אחד', 'A short test on one topic') + '</h3><div class="tk-parts">' +
        SP.parts.map(function (p) { return '<button type="button" class="tk-part" data-act="part" data-k="' + p.id + '"><span>' + p.emoji + '</span><b>' + p.name + '</b></button>'; }).join('') + '</div>';
      if (S.hist.length) h += '<h3 class="tk-h">' + tr('הציונים האחרונים', 'Latest grades') + '</h3><ul class="tk-hist">' + S.hist.slice(0, 5).map(function (x) {
        return '<li><span>' + (x.kind === 'full' ? '📝 ' : x.kind === 'again' ? '🔁 ' : (part(x.kind) || {}).emoji + ' ') + title(x.kind) + '</span><span class="m">' + x.d + '</span><b class="m">' + x.g + '</b></li>';
      }).join('') + '</ul>';
      h += '<div class="tk-links"><a href="' + cfg.path + '">🗺️ ' + tr('למסלול', 'To the path') + '</a><a href="' + cfg.sheets + '">🖨️ ' + tr('דפים להדפסה', 'Printable sheets') + '</a></div>';
      paint(h);
    }
    function count(run) { return (run.ans || []).filter(function (v) { return v != null && (!Array.isArray(v) || v.some(function (x) { return String(x || '').trim(); })); }).length; }

    function field(k, v, cls, label) { return '<input class="tk-in ' + (cls || '') + '" data-f="' + k + '" inputmode="decimal" autocomplete="off" maxlength="12" dir="ltr" aria-label="' + label + '" value="' + String(v || '').replace(/[^\d.,]/g, '') + '">'; }
    function show() {
      var r = cur.run, it = cur.qs[r.i], q = it.q, v = r.ans[r.i], n = cur.qs.length, h;
      if (typed(q)) {
        v = v || [];
        h = '<div class="tk-type"><span>' + tr('התשובה שלי:', 'My answer:') + '</span><div class="tk-fields" dir="ltr">' + (one(q) ? field(0, v[0], '', tr('התשובה', 'The answer'))
          : field(0, v[0], 'w', tr('שלמים', 'Wholes')) + '<span class="tk-fr">' + field(1, v[1], 'n', tr('מונה', 'Numerator')) + '<i></i>' + field(2, v[2], 'n', tr('מכנה', 'Denominator')) + '</span>') + '</div>' +
          (one(q) ? '' : '<small>' + tr('אין שלמים? משאירים את המשבצת הגדולה ריקה.', 'No wholes? Leave the big box empty.') + '</small>') + '</div>';
      } else {
        var wide = q.opts.some(function (o) { return plain(o).length > 12 || /<svg|<table/.test(o); });
        h = '<div class="pa-opts' + (wide ? ' pa-one' : '') + '">' + q.opts.map(function (o, k) { return '<button type="button" class="pa-opt' + (v === k ? ' tk-sel' : '') + '" aria-pressed="' + (v === k) + '" data-act="opt" data-k="' + k + '"><span class="pa-opt-t">' + o + '</span></button>'; }).join('') + '</div>';
      }
      var last = r.i === n - 1, p = partOf(it.sid);
      paint('<div class="pa-bar"><button type="button" class="pa-icon" data-act="home" aria-label="' + tr('יציאה. המבחן נשמר', 'Exit. The test is saved') + '">✕</button><div class="pa-bar-t">' + tr('שאלה ' + (r.i + 1) + ' מתוך ' + n, 'Question ' + (r.i + 1) + ' of ' + n) + '</div><span class="tk-topic">' + p.emoji + ' ' + p.name + '</span></div>' +
        '<div class="tk-nav">' + cur.qs.map(function (x, i) { return '<button type="button" data-act="jump" data-k="' + i + '" class="' + (given(x.q, r.ans[i]) ? 'on' : '') + (i === r.i ? ' cur' : '') + '" aria-label="' + tr('שאלה ' + (i + 1), 'Question ' + (i + 1)) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
        '<div class="pa-qcard"><div class="pa-qtext">' + body(q) + '</div></div>' + h +
        '<div class="tk-move">' + (r.i ? btn('prev', back + ' ' + tr('הקודמת', 'Back')) : '') + (last ? btn('finish', tr('סיום ובדיקה', 'Finish and check'), 'pa-primary') : btn('next', tr('הבאה', 'Next') + ' ' + fwd, 'pa-primary')) + '</div>', it.sid);
    }
    function ask() {
      var left = cur.qs.length - cur.qs.filter(function (x, i) { return given(x.q, cur.run.ans[i]); }).length;
      if (!left) return finish();
      root.insertAdjacentHTML('beforeend', '<div class="pa-sheet-bg" data-act="stay"><div class="pa-sheet" role="dialog" aria-modal="true"><div class="pa-sheet-e">✋</div><h3>' + (left === 1 ? tr('נשארה שאלה אחת בלי תשובה', 'One question has no answer yet') : tr('נשארו ' + left + ' שאלות בלי תשובה', left + ' questions have no answer yet')) + '</h3>' +
        btn('blank', tr('חוזרים להשלים', 'Go back and answer'), 'pa-primary') + btn('sure', tr('מסיימים בכל זאת', 'Finish anyway')) + '</div></div>');
      root.querySelector('.pa-sheet .pa-primary').focus();
    }
    function finish() {
      var r = cur.run, ok = cur.qs.map(function (x, i) { return right(x.q, r.ans[i]); }), good = ok.filter(Boolean).length, g = Math.round(good / ok.length * 100), d = new Date();
      if (!sent) {
        sent = true; S.hist.unshift({ kind: r.kind, g: g, d: d.getDate() + '.' + (d.getMonth() + 1) }); S.hist = S.hist.slice(0, 20); S.run = null; save();
        if (G.Play) try { Play.result(g); } catch (e) { }
      }
      var rows = SP.parts.map(function (p) { var a = ok.filter(function (x, i) { return p.st.indexOf(cur.qs[i].sid) >= 0; }); return { p: p, n: a.length, k: a.filter(Boolean).length }; }).filter(function (x) { return x.n; });
      var bad = []; cur.qs.forEach(function (x, i) { if (!ok[i] && bad.indexOf(x.sid) < 0) bad.push(x.sid); }); cur.bad = bad;
      paint('<div class="pa-end"><div class="pa-end-i">' + (g >= 90 ? '🏆' : g >= 70 ? '🎉' : '💪') + '</div><h2>' + tr('הציון: ', 'Grade: ') + M(g) + '</h2><div class="pa-score">' + tr(good + ' נכונות מתוך ' + ok.length, good + ' correct out of ' + ok.length) + '</div></div>' +
        (rows.length > 1 ? '<div class="pa-card tk-rows">' + rows.map(function (x) { return '<div><span>' + x.p.emoji + ' ' + x.p.name + '</span><i><u style="width:' + Math.round(x.k / x.n * 100) + '%"></u></i><b class="m">' + x.k + '/' + x.n + '</b></div>'; }).join('') + '</div>' : '') +
        (bad.length ? '<h3 class="tk-h">' + tr('כדאי לחזק במסלול', 'Worth practicing on the path') + '</h3><div class="tk-links">' + bad.slice(0, 6).map(function (id) { var s = st(C, id); return '<a href="' + cfg.path + '#st=' + id + '">' + s.emoji + ' ' + s.name + '</a>'; }).join('') + '</div>' : '') +
        '<div class="pa-actions">' + (bad.length ? btn('again', '🔁 ' + tr('מבחן קצר על מה שטעינו', 'A short test on what we got wrong'), 'pa-primary') + btn('home', tr('לדף הראשי', 'To the main page')) : btn('home', tr('לדף הראשי', 'To the main page'), 'pa-primary')) + '</div>' +
        '<h3 class="tk-h">' + tr('התשובות', 'The answers') + '</h3>' +
        cur.qs.map(function (x, i) {
          var q = x.q, v = r.ans[i], steps = q.steps && q.steps.length ? q.steps : [q.why];
          return '<details class="tk-a ' + (ok[i] ? 'ok' : 'bad') + '"' + (ok[i] ? '' : ' open') + '><summary><b>' + (ok[i] ? '✓' : '✗') + '</b> ' + tr('שאלה ' + (i + 1), 'Question ' + (i + 1)) + ' <small>' + st(C, x.sid).name + '</small></summary>' +
            '<div class="pa-qtext">' + body(q) + '</div><div class="tk-sol">' + (ok[i] ? '' : '<p>' + tr('עניתם: ', 'You answered: ') + (shown(q, v) || tr('אין תשובה', 'no answer')) + '</p>') +
            '<p class="tk-right">' + tr('התשובה הנכונה: ', 'The correct answer: ') + answer(q) + '</p><ol>' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div></details>';
        }).join(''));
    }
    root.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-f'); if (k === null || !cur) return;
      var x = e.target.value.replace(/[^\d.,]/g, ''); if (x !== e.target.value) e.target.value = x;
      var r = cur.run, a = r.ans[r.i] || ['', '', '']; a[+k] = x; r.ans[r.i] = a; save();
      var b = root.querySelectorAll('.tk-nav button')[r.i]; b.classList.toggle('on', given(cur.qs[r.i].q, a));
    });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target.classList.contains('tk-in')) return;
      var all = [].slice.call(root.querySelectorAll('.tk-in')), nx = all[all.indexOf(e.target) + 1];
      if (nx) nx.focus(); else if (cur.run.i < cur.qs.length - 1) go(cur.run.i + 1);
    });
    function go(i) { cur.run.i = i; save(); show(); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
      var a = b.getAttribute('data-act'), k = b.getAttribute('data-k');
      if (a === 'stay') { if (e.target === b) b.remove(); return; }
      if (a === 'full') begin('full'); else if (a === 'part') begin(k); else if (a === 'again') { sent = false; begin('again', cur.bad); }
      else if (a === 'resume') { open(S.run); show(); } else if (a === 'home') home();
      else if (a === 'opt') {
        cur.run.ans[cur.run.i] = +k; save();
        root.querySelectorAll('.pa-opt').forEach(function (o) { var on = o === b; o.classList.toggle('tk-sel', on); o.setAttribute('aria-pressed', on); });
        root.querySelectorAll('.tk-nav button')[cur.run.i].classList.add('on');
      }
      else if (a === 'jump') go(+k); else if (a === 'next') go(cur.run.i + 1); else if (a === 'prev') go(cur.run.i - 1);
      else if (a === 'finish') ask(); else if (a === 'sure') finish();
      else if (a === 'blank') go(cur.qs.findIndex(function (x, i) { return !given(x.q, cur.run.ans[i]); }));
    });
    if (S.run) { try { open(S.run); save(); } catch (e) { S.run = null; } cur = null; }
    home();
    return { state: function () { return S; }, cur: function () { return cur; }, begin: begin, home: home };
  }
  G.TestKit = { start: start, build: build, plan: plan, draw: draw, seeded: seeded, newSeed: newSeed, right: right, answer: answer, typed: typed, one: one, body: body, plain: plain, sig: sig, station: st };
})(typeof window !== 'undefined' ? window : globalThis);
