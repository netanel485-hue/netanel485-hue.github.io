/* דפי עבודה ומבחן להדפסה מתוך תחנות של מסלול (25/12/2026). נטען אחרי testkit.js.
   SheetKit.start({course, spec, storeKey, grade}) · כל סדרה נבנית לפי מספר, ולכן אפשר להדפיס אותה שוב. */
(function (G) {
  'use strict';
  var tr = TR.tr, T = TestKit, LET = TR.en ? 'abcdefgh'.split('') : ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'];
  var LINE = '<span class="bl"></span>', GRID = '<svg class="sq" aria-hidden="true"><defs><pattern id="sq5" width="18.9" height="18.9" patternUnits="userSpaceOnUse"><path d="M18.9 0H0V18.9" fill="none" stroke="#b9c2cc" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#sq5)"/></svg>';
  var ANS = '<div class="an">' + tr('תשובה:', 'Answer:') + ' <span class="bl w"></span></div>';
  function bare(h) {
    h = h.replace(/^\s*(חשבו|Calculate)[^:<]*:\s*/, '').replace(/^\s*כמה זה\s*(<span class="m">[^<]*)(<\/span>)\s*\?\s*$/, '$1 = ?$2');
    /* the heading already says "write the missing number" */
    return /□|_{3,}/.test(h) ? h.replace(/^\s*(מה המספר החסר\?|איזה מספר חסר( בסדרה)?\?|השלימו את הסדרה:|Which number is missing( in the sequence)?\?)\s*/, '') : h;
  }
  function options(q) { return '<div class="op' + (q.opts.some(function (o) { return T.plain(o).length > 14; }) ? ' o1' : '') + '">' + q.opts.map(function (o) { return '<span><i></i>' + o + '</span>'; }).join('') + '</div>'; }
  function item(it, k, i) {
    var q = it.q, h = bare(T.body(q)), gap = /_{3,}|□/.test(h), calc = /=\s*\?\s*(<\/[^>]*>\s*)*$/.test(h);
    if (gap) h = h.replace(/_{3,}|□/g, LINE);
    if (k === 'mc') return '<div class="it"><b>' + LET[i] + '</b><div>' + h + (T.typed(q) ? ANS : options(q)) + '</div></div>';
    if (calc) h = h.replace(/\?(\s*(<\/[^>]*>\s*)*)$/, k === 'line' ? LINE + '$1' : '$1');
    if (k === 'line') return '<div class="it"><b>' + LET[i] + '</b><div>' + h + (calc || gap ? '' : ' ' + LINE) + '</div></div>';
    return '<div class="it wk"><div class="tx"><b>' + LET[i] + '</b><div>' + h + '</div></div><div class="gr">' + GRID + '</div>' + ANS + '</div>';
  }
  function head(t, n, of) { return '<div class="ph"><span>' + tr('שם: ', 'Name: ') + '<span class="bl w"></span></span><span>' + tr('תאריך: ', 'Date: ') + '<span class="bl"></span></span><span>' + tr('עמוד ' + n + ' מתוך ' + of, 'Page ' + n + ' of ' + of) + '</span></div><h2 class="pt">' + t + '</h2>'; }
  function foot(cfg, seed) { return '<div class="pf"><span>' + cfg.foot + '</span><span>' + tr('סדרה מס׳ ', 'Set no. ') + seed + '</span></div>'; }
  /* each page has its own seed, so choosing other pages does not change it */
  function sheet(C, sh, seed, n) {
    return T.seeded(seed * 31 + n, function () {
      var used = {}, key = [];
      var h = sh.rows.map(function (r, ri) {
        var LV = r.n > 6 ? [1, 1, 1, 2, 2, 2, 3, 3] : r.n > 4 ? [1, 1, 2, 2, 3, 3] : r.n > 2 ? [1, 2, 2, 3] : [1, 2], its = [];
        for (var i = 0; i < r.n; i++) { var x = T.draw(C, r.s, LV[i], used, r.ok) || T.draw(C, r.s, 2, used, r.ok); if (x) its.push(x); }
        key.push({ n: ri + 1, a: its.map(function (x, i) { return '<b>' + LET[i] + '</b> ' + T.answer(x.q); }), its: its });
        return '<section class="row ' + r.k + '" style="--w:' + (r.w || 0) + '"><h3><i>' + (ri + 1) + '</i>' + r.h + '</h3><div class="items c' + r.c + '">' + its.map(function (x, i) { return item(x, r.k, i); }).join('') + '</div></section>';
      }).join('');
      return { t: sh.t, h: h, key: key };
    });
  }
  /* the printed test: the same questions as the test on the screen */
  function test(C, SP, seed) {
    var qs = T.build(C, T.plan(SP, 'full', seed), seed), out = [], per = 4, pts = Math.round(100 / qs.length);
    for (var p = 0; p < qs.length; p += per) {
      out.push({ t: SP.testName || tr('מבחן לדוגמה', 'Sample test'), h: '<div class="tq">' + qs.slice(p, p + per).map(function (x, i) {
        var q = x.q;
        return '<section class="q"><div class="tx"><i>' + (p + i + 1) + '</i><div>' + T.body(q).replace(/_{3,}/g, LINE) + '</div>' + (SP.short ? '' : '<small>' + tr(pts + ' נק׳', pts + ' pts') + '</small>') + '</div>' + (T.typed(q) ? '' : options(q)) + '<div class="gr">' + GRID + '</div>' + (T.typed(q) ? ANS : '') + '</section>';
      }).join('') + '</div>', key: [{ n: '', its: qs.slice(p, p + per), a: qs.slice(p, p + per).map(function (x, i) { return '<b>' + (p + i + 1) + '</b> ' + T.answer(x.q); }) }] });
    }
    return out;
  }
  function start(cfg) {
    var C = cfg.course, SP = cfg.spec, KEY = cfg.storeKey, box = document.getElementById('pages'), $ = function (id) { return document.getElementById(id); };
    var O = { mode: 'sheets', key: false, off: [] };
    try { O = Object.assign(O, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
    if (!Array.isArray(O.off)) O.off = [];
    var m = /s=(\d+)/.exec(location.hash), seed = m ? +m[1] : T.newSeed(), t = /m=(\w+)/.exec(location.hash), pg = /p=([\w,]+)/.exec(location.hash);
    if (t) O.mode = t[1] === 'test' ? 'test' : 'sheets';
    if (pg) O.off = SP.sheets.map(function (s) { return s.id; }).filter(function (x) { return pg[1].split(',').indexOf(x) < 0; });
    function on() { var a = SP.sheets.filter(function (s) { return O.off.indexOf(s.id) < 0; }); return a.length ? a : SP.sheets; }
    function render() {
      var ps = O.mode === 'test' ? test(C, SP, seed) : on().map(function (s) { return sheet(C, s, seed, SP.sheets.indexOf(s)); });
      box.innerHTML = ps.map(function (p, i) { return '<div class="page">' + head(p.t, i + 1, ps.length) + '<div class="bd">' + p.h + '</div>' + foot(cfg, seed) + '</div>'; }).join('') +
        '<div class="page keypage"><h2 class="pt">' + tr('דף תשובות להורה', 'Answers for the parent') + '</h2><div class="ky">' + ps.map(function (p, i) {
          return '<div><h3>' + tr('עמוד ' + (i + 1), 'Page ' + (i + 1)) + (O.mode === 'test' ? '' : ' · ' + p.t) + '</h3>' + p.key.map(function (k) { return '<p>' + (k.n ? '<i>' + k.n + '</i>' : '') + k.a.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>'; }).join('') + '</div>';
        }).join('') + '</div>' + foot(cfg, seed) + '</div>';
      document.body.classList.toggle('withkey', O.key);
      /* a page that came out too full gets smaller drawings */
      box.querySelectorAll('.page:not(.keypage) .bd').forEach(function (b) { ['tight', 'tight2', 'tight3'].forEach(function (c) { if (b.scrollHeight > b.clientHeight + 1) b.parentNode.classList.add(c); }); });
      $('skSeed').textContent = seed; $('skKey').checked = O.key;
      document.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === O.mode); });
      $('skPick').hidden = O.mode === 'test';
      $('skPick').innerHTML = SP.sheets.map(function (s) { return '<label><input type="checkbox" value="' + s.id + '"' + (O.off.indexOf(s.id) < 0 ? ' checked' : '') + '> ' + s.t + '</label>'; }).join('');
      $('skPrint').textContent = '🖨️ ' + tr('הדפסה (' + ps.length + ' עמודים' + (O.key ? ' + תשובות' : '') + ')', 'Print (' + ps.length + ' pages' + (O.key ? ' + answers' : '') + ')');
      try { localStorage.setItem(KEY, JSON.stringify({ mode: O.mode, key: O.key, off: O.off })); history.replaceState(null, '', '#s=' + seed + '&m=' + O.mode + (O.mode === 'sheets' && O.off.length ? '&p=' + on().map(function (s) { return s.id; }).join(',') : '')); } catch (e) { }
      return ps;
    }
    function fit() { document.documentElement.style.setProperty('--z', Math.min(1, (document.documentElement.clientWidth - 16) / 794).toFixed(3)); }
    $('skNew').onclick = function () { seed = T.newSeed(); render(); };
    $('skPrint').onclick = function () { window.print(); };
    $('skKey').onchange = function () { O.key = this.checked; render(); };
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { O.mode = b.getAttribute('data-mode'); render(); }; });
    $('skPick').onchange = function (e) {
      O.off = [].filter.call($('skPick').querySelectorAll('input'), function (x) { return !x.checked; }).map(function (x) { return x.value; });
      if (O.off.length === SP.sheets.length) O.off = O.off.filter(function (x) { return x !== e.target.value; });   /* at least one page */
      var id = e.target.value; render(); var f = $('skPick').querySelector('[value="' + id + '"]'); if (f) f.focus();
    };
    if (SP.big) document.body.classList.add('big');
    fit(); addEventListener('resize', fit); render();
    return { set: function (s, mode) { seed = s; if (mode) O.mode = mode; return render(); } };
  }
  G.SheetKit = { start: start, sheet: sheet, test: test };
})(typeof window !== 'undefined' ? window : globalThis);
