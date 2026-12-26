/* כפל באריחים, כיתה ג׳ — הלוח והניסוחים (26/12/2026). צריך logic.js ו-shared/lab.js.
   הלוח הוא מלבן של אריחים. גוררים את הקו, והמלבן נפתח לשני מלבנים קלים. בחילוק מניחים שורות עד שהאריחים נגמרים. */
(function () {
  'use strict';
  var X = window.TILES, LAB = window.LAB, tr = LAB.tr, EN = LAB.en, ex = LAB.ex, bl = LAB.blank, DV = EN ? ' ÷ ' : ' : ';
  var el, t, st, rows, note, stamp, live = 0, size;
  function rowsOf(n) { return EN ? n + (n === 1 ? ' row' : ' rows') : n === 1 ? 'שורה אחת' : n + ' שורות'; }
  function easy(n) { return n === 1 || n === 2 || n === 5 || n === 10; }
  function mul(a, b) { return a + ' × ' + b; }

  function draw(q, s, c) {
    var k = JSON.stringify([q.kind, q.r, q.c, q.way]), first = k !== stamp || t !== q && s === 'ask' && !c.retry && !c.hint; t = q; st = s; el = c.el; live++;
    if (first) { stamp = k; rows = 0; note = ''; el.innerHTML = '<div class="floor"></div><div class="tools"></div><p class="note" role="status"></p>'; }
    paint();
  }
  function part(n, r, cls, x, y, lab) { return '<div class="tile ' + cls + '" style="left:' + x + 'px;top:' + y + 'px;width:' + n * size + 'px;height:' + r * size + 'px">' + (lab ? '<b>' + lab + '</b>' : '') + '</div>'; }
  function paint() {
    var f = el.querySelector('.floor'), W = el.clientWidth - 28, room = Math.max(110, Math.min(innerHeight * .27, 250)), c = t.c, R = t.kind === 'div' ? Math.max(t.r, 10) : t.r, cut = t.cut || 0, h = '';
    size = Math.floor(Math.min((W - 40) / c, room / R, 34)); f.style.setProperty('--s', size + 'px');
    var w = c * size, gap = cut ? 12 : 0, x0 = Math.floor((el.clientWidth - w - gap) / 2) + 8, y0 = 26, H = R * size;
    f.style.height = H + y0 + 8 + 'px';
    if (t.kind === 'div') {
      h = '<span class="dim" style="left:' + x0 + 'px;width:' + w + 'px">' + c + '</span><div class="empty" style="left:' + x0 + 'px;top:' + y0 + 'px;width:' + w + 'px;height:' + H + 'px"></div>' + part(c, rows, 'a', x0, y0) + (rows ? '<span class="side" style="left:' + (x0 - 34) + 'px;top:' + y0 + 'px;height:' + rows * size + 'px">' + (st === 'ask' ? '?' : rows) + '</span>' : '');
    } else {
      var lab = function (n) { return '<bdi dir="ltr">' + mul(t.r, n) + (easy(n) || st !== 'ask' || note ? ' = ' + t.r * n : '') + '</bdi>'; }, show = t.kind !== 'same' || st !== 'ask';
      h = '<span class="side" style="left:' + (x0 - 34) + 'px;top:' + y0 + 'px;height:' + H + 'px">' + t.r + '</span>';
      if (!cut) h += '<span class="dim" style="left:' + x0 + 'px;width:' + w + 'px">' + c + '</span>' + part(c, t.r, 'a', x0, y0, '');
      else h += '<span class="dim" style="left:' + x0 + 'px;width:' + cut * size + 'px">' + cut + '</span><span class="dim" style="left:' + (x0 + cut * size + gap) + 'px;width:' + (c - cut) * size + 'px">' + (c - cut) + '</span>' + part(cut, t.r, 'a' + (cut * size < 84 ? ' slim' : ''), x0, y0, show && lab(cut)) + part(c - cut, t.r, 'b' + ((c - cut) * size < 84 ? ' slim' : ''), x0 + cut * size + gap, y0, show && lab(c - cut));
      if (t.kind === 'mul') h += '<div class="knife' + (cut ? '' : ' rest') + '" style="left:' + (x0 + (cut || c) * size + gap / 2) + 'px;top:' + (y0 - 4) + 'px;height:' + (H + 8) + 'px"><i>✂️</i></div>';
    }
    f.innerHTML = h; f.dataset.x = x0;
    var T = el.querySelector('.tools'), a = st === 'ask', o = '';
    if (a && t.kind === 'div') o = b('add5', tr('+ 5 שורות', '+ 5 rows'), (rows + 5) * c > t.n) + b('add1', tr('+ שורה', '+ 1 row'), (rows + 1) * c > t.n) + b('less', '−', !rows, tr('פחות שורה', 'One row less'));
    if (a && t.kind === 'mul') o = b('left', '◀', cut === 1, tr('להזיז את הקו שמאלה', 'Move the line left')) + '<span>' + (cut ? ex(c + ' = ' + cut + ' + ' + (c - cut)) : tr('גוררים את ✂️ ומפרקים', 'Drag ✂️ to split')) + '</span>' + b('right', '▶', !cut || cut === c - 1, tr('להזיז את הקו ימינה', 'Move the line right'));
    T.innerHTML = o; T.hidden = !o; el.querySelector('.note').innerHTML = note || tip();
  }
  function b(a, s, off, l) { return '<button type="button" data-t="' + a + '"' + (off ? ' disabled' : '') + (l ? ' aria-label="' + l + '"' : '') + '>' + s + '</button>'; }
  function tip() {
    if (st !== 'ask') return '&nbsp;';
    if (t.kind === 'div') return rows ? tr('הונחו ' + rows * t.c + ' אריחים מתוך ' + t.n + '.', rows * t.c + ' of ' + t.n + ' tiles placed.') : tr('יש ' + t.n + ' אריחים. מניחים אותם בשורות.', 'There are ' + t.n + ' tiles. Lay them in rows.');
    if (t.kind === 'same') return tr('כמה אריחים יש כאן? לא חייבים לחשב.', 'How many tiles? You do not have to work it out.');
    var c = t.cut; return !c ? tr('קשה לזכור? מפרקים לשני תרגילים קלים.', 'Hard to remember? Split it into two easy ones.') : easy(c) || easy(t.c - c) ? tr('חיתוך טוב! עכשיו מחברים את שני החלקים.', 'Good cut! Now add the two parts.') : tr('אפשר לחתוך במקום קל יותר? נסו ' + X.best(t.c) + '.', 'Is there an easier cut? Try ' + X.best(t.c) + '.');
  }
  function setCut(c) { t.cut = Math.max(1, Math.min(t.c - 1, c)); note = ''; paint(); }
  document.addEventListener('click', function (e) {
    var q = e.target.closest('#stage [data-t]'); if (!q || q.disabled || st !== 'ask' || LAB.state().busy) return; var a = q.dataset.t; note = '';
    if (a === 'left') setCut((t.cut || t.c) - 1); else if (a === 'right') setCut(t.cut + 1); else { rows += a === 'add5' ? 5 : a === 'add1' ? 1 : -1; paint(); }
    var again = el.querySelector('[data-t="' + a + '"]'); if (again && !again.disabled) again.focus({ preventScroll: true });
  });
  var drag = false;
  function move(e) { var f = el.querySelector('.floor'), x = e.clientX - f.getBoundingClientRect().left - f.dataset.x; setCut(Math.round((x - (t.cut && x > t.cut * size ? 6 : 0)) / size)); }
  document.addEventListener('pointerdown', function (e) { if (!t || t.kind !== 'mul' || st !== 'ask' || LAB.state().busy || !e.target.closest('.floor')) return; drag = true; e.preventDefault(); move(e); });
  document.addEventListener('pointermove', function (e) { if (drag) move(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { drag = false; }); });

  function solve(q, done) {
    var me = live, i = 0, s = [], c = X.best(q.c), d = q.c - c;
    if (q.kind === 'div') {
      var left = q.ans; rows = 0; if (left >= 5) { s.push([function () { rows = 5; }, tr('5 שורות הן ', '5 rows make ') + ex(mul(5, q.c) + ' = ' + 5 * q.c) + '.']); left -= 5; }
      if (left) s.push([function () { rows = q.ans; }, tr('עוד ' + rowsOf(left) + ', והאריחים נגמרו.', rowsOf(left) + ' more, and the tiles are finished.')]); s.push([null, tr('ביחד ' + rowsOf(q.ans) + '.', rowsOf(q.ans) + ' altogether.')]);
    } else {
      if (q.kind === 'same') { c = q.way === 'split' ? q.k : X.best(q.c); d = q.c - c; }
      q.cut = 0; s.push([function () { q.cut = c; }, tr('חותכים את ' + q.c + ' ל־', 'Cut ' + q.c + ' into ') + c + tr(' ועוד ', ' and ') + d + '.']); s.push([null, ex(q.r * c + ' + ' + q.r * d + ' = ' + q.r * q.c)]);
    }
    (function go() { if (me !== live) return; if (i === s.length) { note = ''; return done(); } var x = s[i++]; note = x[1]; if (x[0]) x[0](); paint(); setTimeout(go, window.LAB_FAST || 2300); })();
  }

  /* ---------- ניסוחים ---------- */
  function list(l) { return l.map(function (x) { return mul(x[0], x[1]); }).join(' + '); }
  function ask(q) { return q.kind === 'same' ? '<p>' + tr('איזה תרגיל שווה ל־', 'Which one equals ') + ex(mul(q.r, q.c)) + '?</p>' : q.kind === 'div' ? ex(q.n + DV + q.c + ' = ' + bl()) : ex(mul(q.r, q.c) + ' = ' + bl()); }
  function sum2(q) { var c = q.cut || X.best(q.c), d = q.c - c; return ex(mul(q.r, c) + ' + ' + mul(q.r, d) + ' = ' + q.r * c + ' + ' + q.r * d + ' = ' + q.r * q.c); }
  function good(q) {
    if (q.kind === 'div') return tr(q.n + ' אריחים בשורות של ' + q.c + ' הם ' + rowsOf(q.ans) + ', כי ', q.n + ' tiles in rows of ' + q.c + ' make ' + rowsOf(q.ans) + ', because ') + ex(mul(q.ans, q.c) + ' = ' + q.n) + '.';
    if (q.kind === 'same') return q.way === 'split' ? tr('חתכנו את ' + q.c + ' ל־' + q.k + ' ועוד ' + (q.c - q.k) + ', ובכל חלק נשארו ' + q.r + ' שורות.', 'We cut ' + q.c + ' into ' + q.k + ' and ' + (q.c - q.k) + ', and each part still has ' + q.r + ' rows.') : tr('מספר אחד קטן פי 2, והשני גדל פי 2. מספר האריחים לא השתנה.', 'One number is halved and the other doubled. The number of tiles did not change.');
    return sum2(q);
  }
  function hint(q) {
    if (q.kind === 'div') return tr('כמה פעמים ' + q.c + ' נכנס ב־' + q.n + '? אפשר להתחיל מ־5 שורות.', 'How many times does ' + q.c + ' fit in ' + q.n + '? You can start with 5 rows.');
    if (q.kind === 'same') return q.way === 'split' ? tr('כשחותכים את הלוח, מספר השורות נשאר אותו דבר בשני החלקים.', 'When we cut the board, both parts keep the same number of rows.') : tr('חצי מהשורות, וכל שורה ארוכה פי 2.', 'Half the rows, each twice as long.');
    return tr('חותכים אחרי ' + X.best(q.c) + ', ואז מחברים את שני החלקים.', 'Cut after ' + X.best(q.c) + ', then add the two parts.');
  }
  function why(q, v, bug) {
    var r = q.r, c = q.c, k = X.best(c), T = tr('כמעט!', 'Almost!');
    var s = {
      near: function () { return q.kind === 'div' ? tr('בודקים: ', 'Check: ') + ex(mul(v, c) + ' = ' + v * c) + tr('. ויש ', '. But there are ') + q.n + tr(' אריחים.', ' tiles.') : tr('יצא קצת ' + (v < q.ans ? 'פחות' : 'יותר') + ' מדי, בקפיצה אחת של ', 'That is one jump ' + (v < q.ans ? 'short' : 'too many') + ', a jump of ') + Math.abs(v - q.ans) + '.'; },
      sum: function () { return tr('חיברתם ' + r + ' ועוד ' + c + '. בכפל יש ' + r + ' שורות, ובכל אחת ' + c + '.', 'You added ' + r + ' and ' + c + '. Here there are ' + r + ' rows with ' + c + ' in each.'); },
      half: function () { return tr('זה רק חלק אחד מהלוח. צריך לחבר גם את החלק השני.', 'That is only one part of the board. Add the other part too.'); },
      digit: function () { return tr('הספרה 1 ב־' + c + ' היא עשרת. כופלים ', 'The first digit of ' + c + ' is a ten. Multiply ') + ex(mul(r, 10)) + tr(', ולא ', ', not ') + ex(mul(r, 1)) + '.'; },
      glue: function () { return tr('את שני החלקים מחברים, ולא כותבים זה ליד זה: ', 'Add the two parts, do not write them side by side: ') + ex(r * 10 + ' + ' + r * (c - 10)) + '.'; },
      ten: function () { return tr('יש הפרש של 10. בודקים שוב את החיבור: ', 'You are off by 10. Check the adding: ') + ex(r * k + ' + ' + r * (c - k)) + '.'; },
      swap: function () { return tr(c + ' הוא מספר האריחים בכל שורה. שאלנו כמה שורות יש.', c + ' is how many tiles are in a row. We asked how many rows.'); },
      minus: function () { return tr('חיסרתם ' + c + ' פעם אחת. בחילוק שואלים כמה פעמים ' + c + ' נכנס.', 'You took ' + c + ' away once. Division asks how many times ' + c + ' fits.'); },
      both: function () { return tr('כשחותכים את הלוח, בשני החלקים נשארות ' + r + ' שורות. כאן החלק השני קיבל ' + c + ' שורות.', 'When we cut the board, both parts keep ' + r + ' rows. Here the second part got ' + c + ' rows.'); },
      mixed: function () { return tr('בשני החלקים צריך להיות ' + r + ' שורות. כאן בחלק השני יש רק ' + q.k + '.', 'Both parts need ' + r + ' rows. Here the second part has ' + q.k + '.').replace('רק ' + q.k, q.k < r ? 'רק ' + q.k : String(q.k)); },
      dbl: function () { return v === 'dbl' ? tr('הכפלתם את שני המספרים, ואז הלוח גדול פי 4.', 'Both numbers were doubled, so the board is 4 times as big.') : tr('רק מספר אחד השתנה, ולכן הלוח קטן פי 2.', 'Only one number changed, so the board is half the size.'); }
    }[bug];
    if (q.kind === 'same') T = tr('בחרתם ', 'You chose ') + ex(list(q.list.filter(function (x) { return x[0] === v; })[0][1])) + '.';
    return { t: T, s: s ? s() : q.kind === 'div' ? tr('מניחים שורות על הלוח עד שמגיעים ל־' + q.n + '.', 'Lay rows on the board until you reach ' + q.n + '.') : tr('חותכים את הלוח לשני חלקים קלים, ומחברים.', 'Cut the board into two easy parts and add.') };
  }
  function make(topic, L, trap) { var q = X.make(topic, L, trap); if (q && q.list) { q.picks = q.list.map(function (x) { return [x[0], ex(list(x[1]))]; }); } return q; }
  window.TILESTEXT = { ask: ask, good: good, hint: hint, why: why };
  if (!document.body.dataset.quiet) LAB.start({ key: 'tilesLabV1', grade: 3, home: '../grade3-math/', make: make, judge: X.judge, wrong: function (q) { return X.bugs(q)[0]; }, ask: ask, good: good, hint: hint, why: why, draw: draw, solve: solve });
})();
