/* צעד אחר צעד, כיתה ד׳ — הדף המשובץ וההסברים (26/12/2026). צריך logic.js ו-shared/lab.js.
   ממלאים תא אחר תא לפי סדר החישוב. בבדיקה נמצא הצעד הראשון שהשתבש: מה שלפניו נשאר, ומתקנים משם. */
(function () {
  'use strict';
  var X = window.STEPS, LAB = window.LAB, tr = LAB.tr, EN = LAB.en, ex = LAB.ex, DV = EN ? ' ÷ ' : ' : ';
  var el, t, st, live = 0, note, bad;

  function draw(q, s, c) { if (q !== t || s === 'ask') { bad = s === 'ask' && q.ask !== 'board' ? -1 : bad; } t = q; st = s; el = c.el; live++; note = ''; if (s === 'ask') bad = -1; paint(); }
  function paint(upto) {
    var W = t.W, vals = LAB.state ? LAB.state().vals : [], room = Math.max(150, Math.min(innerHeight * .345, 330)), k = Math.floor(Math.min((el.clientWidth - 30) / W, room / (t.H - (t.kind === 'mul1' ? .3 : 0)), 50)), h = '';
    t.lines.forEach(function (l) { h += '<hr style="grid-row:' + (l[0] + 1) + ';grid-column:' + (l[1] + 1) + '/' + (l[2] + 1) + '">'; });
    if (t.kind === 'div') h += '<s style="grid-row:2;grid-column:3/' + (W + 1) + '"></s>';
    t.fixed.forEach(function (f) { h += '<b' + (f[3] !== undefined ? ' class="drop" data-after="' + f[3] + '"' : '') + ' style="grid-row:' + (f[0] + 1) + ';grid-column:' + (f[1] + 1) + '">' + f[2] + '</b>'; });
    t.cells.forEach(function (x, i) { h += '<i class="blank k-' + x.k + (st === 'bad' && t.ask !== 'board' ? i < bad ? ' ok' : i === bad ? ' err' : ' off' : st !== 'ask' && t.ask === 'board' && i === t.at ? ' err' : '') + '" data-f="' + i + '" style="grid-row:' + (x.r + 1) + ';grid-column:' + (x.c + 1) + '"></i>'; });
    el.innerHTML = '<div class="sheet" style="--k:' + k + 'px;grid-template-columns:repeat(' + W + ',' + k + 'px);grid-template-rows:repeat(' + t.H + ',' + k + 'px)">' + h + '</div><p class="note" role="status"></p>'; tell();
  }
  /* הספרה הבאה יורדת אחרי שכתבו מה נשאר, והשורה למטה אומרת באיזה צעד אנחנו */
  function tell() {
    var S = LAB.state && LAB.state(); if (!S || !el || !el.querySelector('.sheet')) return;
    [].forEach.call(el.querySelectorAll('.drop'), function (d) { d.classList.toggle('in', st !== 'ask' || t.ask === 'board' || !!S.vals[+d.dataset.after]); });
    var x = t.cells[S.act], n = el.querySelector('.note'); n.innerHTML = note || (st !== 'ask' ? '&nbsp;' : t.ask === 'board' ? tr('נוגעים בספרה הלא נכונה.', 'Tap the wrong digit.') : x ? step(x) : '&nbsp;');
  }
  function step(x) {
    return { d: tr('כופלים ועוד מה שזכרנו: איזו ספרה כותבים?', 'Multiply and add what you kept: which digit do you write?'), c: tr('כמה זוכרים לטור הבא? אם אין, 0.', 'What do you keep for the next column? If none, 0.'), l: tr('כותבים גם את מה שנשאר לזכור.', 'Write what is still kept.'), z: tr('עכשיו כופלים בעשרות. מה כותבים ביחידות?', 'Now multiply by the tens. What goes in the ones place?'), s: tr('מחברים את שתי השורות.', 'Add the two rows.'), q: x.cur === undefined ? '' : tr('כמה פעמים ' + x.d + ' נכנס ב־' + x.cur + '?', 'How many times does ' + x.d + ' go into ' + x.cur + '?'), p: tr('כופלים: כמה זה ', 'Multiply: what is ') + ex((LAB.state().vals[qOf(x)] || '?') + ' × ' + x.d) + '?', m: tr('מחסרים. כמה נשאר?', 'Subtract. How much is left?') }[x.k === 'd' && !x.add ? 'd0' : x.k] || tr('כופלים ', 'Multiply ') + ex(x.x + ' × ' + x.b) + tr('. איזו ספרה כותבים?', '. Which digit do you write?');
  }
  function qOf(x) { var i = t.cells.indexOf(x); while (i > 0 && t.cells[i].k !== 'q') i--; return i; }

  /* החישוב המלא של תא אחד */
  function calc(x) {
    var p = x.x * x.b + x.add, e = ex(x.x + ' × ' + x.b + (x.add ? ' + ' + x.add : '') + ' = ' + p), o = p % 10, c = Math.floor(p / 10);
    if (x.k === 'd') return e + tr('. כותבים ' + o + (c ? ' וזוכרים ' + c : '') + '.', '. Write ' + o + (c ? ' and keep ' + c : '') + '.');
    if (x.k === 'c') return e + tr('. זוכרים ' + c + '.', '. Keep ' + c + '.'); if (x.k === 'l') return e + tr('. אין עוד טור, ולכן כותבים גם את ה־' + c + '.', '. There is no next column, so write the ' + c + ' too.');
    if (x.k === 'z') return tr('כופלים ב־' + x.e * 10 + ', ולכן ביחידות יש 0.', 'We multiply by ' + x.e * 10 + ', so the ones place is 0.');
    if (x.k === 's') return ex(x.x + ' + ' + x.y + (x.add ? ' + ' + x.add : '') + ' = ' + (x.x + x.y + x.add)) + tr('. כותבים ' + x.v + '.', '. Write ' + x.v + '.');
    if (x.k === 'q') return tr(x.v ? x.d + ' נכנס ' + (x.v === 1 ? 'פעם אחת' : x.v + ' פעמים') + ' ב־' + x.cur + '.' : x.d + ' לא נכנס ב־' + x.cur + ', ולכן כותבים 0.', x.d + ' goes into ' + x.cur + ' ' + x.v + (x.v === 1 ? ' time.' : ' times.'));
    if (x.k === 'p') return ex(x.q + ' × ' + x.d + ' = ' + x.p) + '.'; return ex(x.cur + ' − ' + x.p + ' = ' + x.v) + (x.end ? x.v ? tr('. זו השארית.', '. This is the remainder.') : tr('. אין שארית.', '. No remainder.') : tr('. מורידים את הספרה הבאה.', '. Bring down the next digit.'));
  }
  function solve(q, done) {
    var me = live, i = 0; if (q.ask === 'board') { bad = q.at; note = calc(q.cells[q.at]); tell(); return setTimeout(function () { if (me === live) { note = ''; done(); } }, window.LAB_FAST || 3200); }
    (function go() {
      if (me !== live) return; if (i === q.cells.length) { note = ''; return done(); } note = calc(q.cells[i]); LAB.fill(i, q.cells[i].v); i++; tell(); setTimeout(go, window.LAB_FAST ? 20 : 1500);
    })();
  }

  /* ---------- ניסוחים ---------- */
  function head(q) { return ex(q.kind === 'div' ? q.n + DV + q.d : q.a + ' × ' + q.b); }
  function ask(q) { return q.ask === 'board' ? '<p>' + tr('ב־', 'There is one mistake in ') + head(q) + tr(' יש טעות אחת. איפה?', '. Where?') + '</p>' : head(q); }
  function whole(q) { return q.kind === 'div' ? ex(q.n + DV + q.d + ' = ' + q.total) + (q.rem ? tr(' ושארית ' + q.rem, ' remainder ' + q.rem) : '') + '.' : ex(q.a + ' × ' + q.b + ' = ' + q.total) + '.'; }
  function check(q) { return q.kind === 'div' ? tr(' בודקים: ', ' Check: ') + ex(q.total + ' × ' + q.d + (q.rem ? ' + ' + q.rem : '') + ' = ' + q.n) + '.' : ''; }
  function good(q) { return q.ask === 'board' ? why2(q, q.trap, q.at, q.given[q.at]) + tr(' התשובה הנכונה: ', ' The right answer: ') + whole(q) : whole(q) + check(q); }
  function hint(q) {
    if (q.ask === 'board') return q.kind === 'div' ? tr('מסתכלים על מה שנשאר בסוף. הוא קטן מ־' + q.d + '?', 'Look at what is left at the end. Is it smaller than ' + q.d + '?') : tr('עוברים מימין לשמאל, ובודקים בכל טור גם את מה שזכרנו.', 'Go from right to left, and check what was kept in each column.');
    return q.kind === 'div' ? tr('בכל סיבוב: מחלקים, כופלים, מחסרים, ומורידים ספרה.', 'Each round: divide, multiply, subtract, bring down.') : q.kind === 'mul2' ? tr('קודם כופלים ב־' + q.b % 10 + ', אחר כך ב־' + (q.b - q.b % 10) + ', ובסוף מחברים.', 'First multiply by ' + q.b % 10 + ', then by ' + (q.b - q.b % 10) + ', and then add.') : tr('מתחילים מהיחידות, מימין. בעיגול הקטן כותבים מה זוכרים.', 'Start with the ones, on the right. The small circle is for what you keep.');
  }
  function why2(q, bug, i, v) {
    var x = q.cells[i], p = x.x * x.b + (x.add || 0);
    return ({
      skipCarry: function () { return tr('שכחו להוסיף את ה־' + x.add + ' שזכרנו. ', 'The ' + x.add + ' that was kept was not added. ') + calc(x); },
      swapDigits: function () { return tr('הספרות התחלפו: את היחידות כותבים, ואת העשרות זוכרים. ', 'The digits were swapped: write the ones and keep the tens. ') + calc(x); },
      carryFirst: function () { return tr('קודם כופלים, ורק אחר כך מוסיפים את מה שזכרנו. ', 'First multiply, and only then add what was kept. ') + calc(x); },
      plus: function () { return tr('כאן כופלים, ולא מחברים. ', 'Here we multiply, not add. ') + calc(x); },
      fact: function () { return tr('הצעד הנכון: ', 'The right step: ') + calc(x); },
      shift: function () { return calc(x); },
      sumCarry: function () { return tr('שכחו את העשרת מהטור הקודם. ', 'The ten from the previous column was forgotten. ') + calc(x); },
      sum: function () { return tr('החיבור בטור הזה: ', 'Adding this column: ') + calc(x); },
      tooBig: function () { return ex(v + ' × ' + x.d + ' = ' + v * x.d) + tr(', וזה יותר מ־' + x.cur + '. ', ', which is more than ' + x.cur + '. ') + calc(x); },
      tooSmall: function () { return tr('עוד נשאר מקום: ', 'There is still room: ') + ex(x.cur + ' − ' + v * x.d + ' = ' + (x.cur - v * x.d)) + tr(', וזה לא קטן מ־' + x.d + '. ', ', which is not smaller than ' + x.d + '. ') + calc(x); },
      minus: function () { return tr('החיסור: ', 'Subtract: ') + calc(x); }
    }[bug])();
  }
  function why(q, v, bug) {
    var at = X.judge(q, v).at; bad = at; if (st === 'ask') setTimeout(function () { if (st === 'bad') { paint(); LAB.show(); } }, 0);
    if (q.ask === 'board') return { t: tr('הצעד הזה דווקא נכון.', 'That step is actually right.'), s: q.kind === 'div' && at > q.at ? tr('הוא יצא ככה בגלל טעות שקרתה לפניו.', 'It came out this way because of an earlier mistake.') : calc(q.cells[at]) };
    return { t: at ? tr('עד כאן ' + (at === 1 ? 'צעד אחד נכון' : at + ' צעדים נכונים') + '! הטעות במשבצת האדומה.', at + (at === 1 ? ' right step' : ' right steps') + ' so far! The mistake is in the red box.') : tr('הטעות בצעד הראשון.', 'The mistake is in the first step.'), s: why2(q, bug, at, v[at]) };
  }
  function keep(q, vals) { if (q.ask === 'board') return q.given.map(String); var i = 0; while (i < q.ans.length && +vals[i] === q.ans[i] && vals[i] !== undefined) i++; return vals.slice(0, i); }
  window.STEPSTEXT = { ask: ask, good: good, hint: hint, why: why, calc: calc };
  if (!document.body.dataset.quiet) LAB.start({ key: 'stepsLabV1', grade: 4, home: '../grade4-path/', make: X.make, judge: X.judge, wrong: function (q) { var b = X.bugs(q)[0]; if (!b) return; var v = q.ans.slice(); v[b[1]] = b[2]; return [b[0], v]; }, ask: ask, good: good, hint: hint, why: why, draw: draw, solve: solve, keep: keep, shown: tell, value: function () { var a = LAB.state().act; return a < 0 ? null : a; } });
})();
