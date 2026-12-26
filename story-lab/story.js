/* בעיה הופכת לציור, כיתה ה׳ — הלוח והניסוחים (26/12/2026). צריך logic.js ו-shared/lab.js.
   הילד בונה את הציור מהסיפור: קטעים שווים, תוספת, ואיפה כתוב המספר הידוע. אחרי שהציור נכון, מחשבים לפיו. */
(function () {
  'use strict';
  var X = window.STORY, LAB = window.LAB, tr = LAB.tr, EN = LAB.en, ex = LAB.ex, bl = LAB.blank, DV = EN ? ' ÷ ' : ' : ';
  var el, t, st, P, stamp, note, live = 0, reveal;
  /* [באדום, בכחול, הדבר, שם האדום, שם הכחול] */
  var CTX = EN ? [['the red box', 'the blue box', 'cards', 'Red box', 'Blue box'], ['the red jar', 'the blue jar', 'sweets', 'Red jar', 'Blue jar'], ['the red bus', 'the blue bus', 'passengers', 'Red bus', 'Blue bus'], ['the red shelf', 'the blue shelf', 'books', 'Red shelf', 'Blue shelf']]
    : [['בקופסה האדומה', 'בקופסה הכחולה', 'קלפים', 'קופסה אדומה', 'קופסה כחולה'], ['בצנצנת האדומה', 'בצנצנת הכחולה', 'סוכריות', 'צנצנת אדומה', 'צנצנת כחולה'], ['באוטובוס האדום', 'באוטובוס הכחול', 'נוסעים', 'אוטובוס אדום', 'אוטובוס כחול'], ['במדף האדום', 'במדף הכחול', 'ספרים', 'מדף אדום', 'מדף כחול']];
  /* חלק משלם: [כמה בסך הכול, מה עשו עם החלק, כמה בחלק, כמה נשאר, השלם, החלק, השאר] */
  function fr(k, d) { return EN ? k + '/' + d : ['', '', 'חצי', { 1: 'שליש', 2: 'שני שלישים' }[k], { 1: 'רבע', 3: 'שלושה רבעים' }[k]][d] || ex(k + '/' + d); }
  var FRC = EN ? [
    { all: 'A book has N pages. ', did: 'We read F of the book. ', part: 'We read N pages. ', rest: 'N pages are left. ', qa: 'How many pages are in the book?', qp: 'How many pages did we read?', qr: 'How many pages are left?', L: ['The book', 'Read', 'Left'] },
    { all: 'A trail is N km long. ', did: 'We walked F of the trail. ', part: 'We walked N km. ', rest: 'N km are left. ', qa: 'How long is the trail?', qp: 'How many km did we walk?', qr: 'How many km are left?', L: ['The trail', 'Walked', 'Left'] }] : [
    { all: 'בספר יש N עמודים. ', did: 'קראנו F מהספר. ', part: 'קראנו N עמודים. ', rest: 'נשארו N עמודים. ', qa: 'כמה עמודים יש בספר?', qp: 'כמה עמודים קראנו?', qr: 'כמה עמודים נשארו?', L: ['כל הספר', 'קראנו', 'נשאר'] },
    { all: 'אורך המסלול הוא N ק״מ. ', did: 'הלכנו F מהמסלול. ', part: 'הלכנו N ק״מ. ', rest: 'נשארו N ק״מ. ', qa: 'מה אורך המסלול?', qp: 'כמה ק״מ הלכנו?', qr: 'כמה ק״מ נשארו?', L: ['כל המסלול', 'הלכנו', 'נשאר'] }];

  function story(q) {
    if (q.rel === 'frac') { var f = FRC[q.ctx % 2], F = f.did.replace('F', '<b>' + fr(q.k, q.d) + '</b>'), n = function (s) { return s.replace('N', '<b>' + q.val + '</b>'); }; return (q.known === 'all' ? n(f.all) + F : F + n(f[q.known])) + '<u>' + f[{ all: 'qa', part: 'qp', rest: 'qr' }[q.find]] + '</u>'; }
    var c = CTX[q.ctx], T = c[2], how, k, w, v = '<b>' + q.val + '</b>', N = '<b>' + q.n + '</b>';
    if (EN) {
      how = q.rel === 'times' ? 'There are <b>' + q.n + ' times</b> as many ' + T + ' in ' + c[1] + ' as in ' + c[0] + '. ' : 'There are ' + N + ' ' + (q.less ? 'fewer ' : 'more ') + T + ' in ' + c[1] + ' than in ' + c[0] + '. ';
      k = q.known === 'sum' ? 'Together there are ' + v + ' ' + T + '. ' : 'There are ' + v + ' ' + T + ' in ' + c[q.known === 'r' ? 0 : 1] + '. '; w = 'How many ' + T + (q.find === 'sum' ? ' are there together?' : ' are in ' + c[q.find === 'r' ? 0 : 1] + '?');
    } else {
      how = q.rel === 'times' ? c[1] + ' יש <b>פי ' + q.n + '</b> יותר ' + T + ' מאשר ' + c[0] + '. ' : c[1] + ' יש ' + N + ' ' + T + ' <b>' + (q.less ? 'פחות' : 'יותר') + '</b> מאשר ' + c[0] + '. ';
      k = q.known === 'sum' ? 'ביחד יש ' + v + ' ' + T + '. ' : c[q.known === 'r' ? 0 : 1] + ' יש ' + v + ' ' + T + '. '; w = 'כמה ' + T + ' יש ' + (q.find === 'sum' ? 'ביחד?' : c[q.find === 'r' ? 0 : 1] + '?');
    }
    return (q.known === 'r' ? k + how : how + k) + '<u>' + w + '</u>';
  }

  /* ---------- הלוח ---------- */
  function draw(q, s, c) {
    var k = JSON.stringify([q.rel, q.n, q.x, q.d, q.k, q.known, q.find, q.ctx, q.less]), next = k !== stamp; t = q; st = s; el = c.el; live++; note = ''; reveal = s === 'good';
    if (next) { stamp = k; P = q.rel === 'frac' ? { d: 1, k: 0, tag: null } : { u: [1, 1], e: [0, 0], tag: null }; } if (q.ask === 'num') P = JSON.parse(JSON.stringify(q.pic)); paint();
  }
  function b(a, s, cls, l, off) { return '<button type="button" data-t="' + a + '" class="' + (cls || '') + '"' + (l ? ' aria-label="' + l + '"' : '') + (off ? ' disabled' : '') + '>' + s + '</button>'; }
  function spot(w, name) {     /* מקום שאפשר לכתוב בו את המספר הידוע */
    var on = P.tag === w, q = t.ask === 'num' && t.find === w, v = on ? t.val : q ? (reveal ? t.num : '?') : ''; return st === 'ask' && t.ask === 'board' ? b('tag:' + w, on ? t.val : '✎', 'spot' + (on ? ' on' : ''), tr('לכתוב ' + t.val + ' ב: ', 'Write ' + t.val + ' at: ') + name) : v === '' ? '<span class="spot no"></span>' : '<span class="spot' + (on ? ' on' : ' q') + '">' + v + '</span>';
  }
  function paint() {
    var ed = st === 'ask' && t.ask === 'board', h = '', v = X.vals(t), x = reveal ? t.x - (t.rel === 'diff' && t.less ? t.n : 0) : '', i;
    if (t.rel === 'frac') {
      var L = FRC[t.ctx % 2].L; for (i = 0; i < P.d; i++) h += ed ? b('seg:' + i, x, 'seg' + (i < P.k ? ' fill' : ''), tr('חלק ', 'Part ') + (i + 1)) : '<i class="seg' + (i < P.k ? ' fill' : '') + '">' + x + '</i>';
      h = '<div class="top">' + spot('all', L[0]) + '<span>' + L[0] + '</span></div><div class="brace"></div><div class="bar one">' + h + '</div><div class="legs"><span class="leg p">' + spot('part', L[1]) + ' ' + L[1] + '</span><span class="leg r">' + spot('rest', L[2]) + ' ' + L[2] + '</span></div>';
      if (ed) h += '<div class="cut">' + b('d:-1', '−', '', tr('פחות חלקים', 'Fewer parts'), P.d < 2) + '<span>' + tr('חלקים בסך הכול: ', 'Parts altogether: ') + P.d + '</span>' + b('d:1', '+', '', tr('עוד חלק', 'One more part'), P.d > 9) + '</div>';
    } else {
      var c = CTX[t.ctx], len = Math.max(P.u[0] + (P.e[0] ? .7 : 0), P.u[1] + (P.e[1] ? .7 : 0)), rows = [0, 1].map(function (r) {
        var s = '', w = 100 / Math.max(len, ed ? 2.4 : 1); for (var j = 0; j < P.u[r]; j++) s += '<i class="seg" style="width:' + w + '%">' + x + '</i>'; if (P.e[r]) s += '<i class="seg plus" style="width:' + w * .7 + '%">' + P.e[r] + '</i>';
        return '<div class="who w' + r + '"><div class="nm"><span>' + c[3 + r] + '</span>' + (ed ? '<span class="ed">' + b('less:' + r, '−', '', tr('פחות קטע', 'One segment less'), P.u[r] < 2) + b('more:' + r, tr('+ קטע', '+ segment'), '', '', P.u[r] > 6) + b('plus:' + r, P.e[r] ? tr('בלי ' + t.n, 'no ' + t.n) : '+ ' + t.n, 'ext', tr('תוספת של ' + t.n, 'An extra ' + t.n)) + '</span>' : '') + '</div><div class="ln"><div class="bar">' + s + '</div>' + spot(r ? 'b' : 'r', c[3 + r]) + '</div></div>';
      }).join('');
      h = '<div class="two"><div class="rows">' + rows + '</div><div class="both"><i></i><span>' + tr('ביחד', 'Together') + '</span>' + spot('sum', tr('ביחד', 'Together')) + '</div></div>';
    }
    el.innerHTML = '<div class="pic' + (ed ? ' edit' : '') + '">' + h + '</div><p class="note" role="status">' + (note || tip(ed)) + '</p>';
  }
  function tip(ed) {
    if (!ed) return st === 'ask' ? tr('הציור מוכן! עכשיו מחשבים לפיו.', 'The drawing is ready! Now use it to work it out.') : '&nbsp;';
    if (!P.tag) return tr('✎ נוגעים במקום שבו כותבים <b>' + t.val + '</b>.', '✎ Tap where <b>' + t.val + '</b> belongs.');
    return t.rel === 'frac' ? tr('מחלקים לחלקים שווים, ונוגעים בחלקים כדי לצבוע.', 'Cut into equal parts and tap parts to colour them.') : tr('קטעים באותו צבע ובאותו אורך שווים זה לזה.', 'Segments of the same length are equal.');
  }
  document.addEventListener('click', function (e) {
    var q = e.target.closest('#stage [data-t]'); if (!q || q.disabled || st !== 'ask' || t.ask !== 'board' || LAB.state().busy) return; var a = q.dataset.t.split(':'), r = +a[1];
    if (a[0] === 'tag') P.tag = a[1]; else if (a[0] === 'd') { P.d += r; P.k = Math.min(P.k, P.d); } else if (a[0] === 'seg') P.k = P.k === r + 1 ? r : r + 1; else if (a[0] === 'more') P.u[r]++; else if (a[0] === 'less') P.u[r]--; else P.e[r] = P.e[r] ? 0 : t.n;
    paint(); var again = el.querySelector('[data-t="' + q.dataset.t + '"]'); if (again && !again.disabled) again.focus({ preventScroll: true });
  });

  /* ---------- ההסבר לפי הציור ---------- */
  function lines(q) {
    var v = X.vals(q), V = q.val, x = q.x, o = [], n = q.n;
    if (q.rel === 'times') {
      if (q.known === 'r') { o.push(tr('כל קטע הוא ' + x + '. ', 'Each segment is ' + x + '. ') + ex(q.find === 'b' ? n + ' × ' + x + ' = ' + v.b : n + 1 + ' × ' + x + ' = ' + v.sum)); }
      else { var c = q.known === 'b' ? n : n + 1; o.push(tr(c + ' קטעים שווים הם ' + V + '. קטע אחד: ', c + ' equal segments make ' + V + '. One segment: ') + ex(V + DV + c + ' = ' + x)); if (q.find === 'b') o.push(tr('בכחול יש ' + n + ' קטעים: ', 'Blue has ' + n + ' segments: ') + ex(n + ' × ' + x + ' = ' + v.b)); }
    } else if (q.rel === 'diff') {
      var low = q.less ? v.b : v.r, op = q.less ? ' − ' : ' + ', rv = q.less ? ' + ' : ' − ';
      if (q.known === 'r') { o.push(tr('בכחול: ', 'Blue: ') + ex(v.r + op + n + ' = ' + v.b)); if (q.find === 'sum') o.push(tr('ביחד: ', 'Together: ') + ex(v.r + ' + ' + v.b + ' = ' + v.sum)); }
      else if (q.known === 'b') o.push(tr('בכחול יש ' + n + ' ' + (q.less ? 'פחות' : 'יותר') + ', ולכן באדום יש ' + n + ' ' + (q.less ? 'יותר' : 'פחות') + ': ', 'Blue has ' + n + ' ' + (q.less ? 'fewer' : 'more') + ', so red has ' + n + ' ' + (q.less ? 'more' : 'fewer') + ': ') + ex(v.b + rv + n + ' = ' + v.r));
      else { o.push(tr('מורידים את התוספת: ', 'Take away the extra: ') + ex(V + ' − ' + n + ' = ' + (V - n))); o.push(tr('נשארו 2 קטעים שווים: ', '2 equal segments are left: ') + ex(V - n + DV + '2 = ' + low)); if (v[q.find] !== low) o.push(tr('מחזירים את התוספת: ', 'Put the extra back: ') + ex(low + ' + ' + n + ' = ' + (low + n))); }
    } else {
      var kn = q.known === 'all' ? q.d : q.known === 'part' ? q.k : q.d - q.k, fn = q.find === 'all' ? q.d : q.find === 'part' ? q.k : q.d - q.k;
      o.push(kn === 1 ? tr('חלק אחד הוא ' + V + '.', 'One part is ' + V + '.') : tr(kn + ' חלקים הם ' + V + '. חלק אחד: ', kn + ' parts make ' + V + '. One part: ') + ex(V + DV + kn + ' = ' + x)); if (fn > 1) o.push(tr('צריך ' + fn + ' חלקים: ', 'We need ' + fn + ' parts: ') + ex(fn + ' × ' + x + ' = ' + v[q.find]));
    }
    return o.map(function (s) { return /\.$/.test(s) ? s : s + '.'; });
  }
  function solve(q, done) {
    var me = live, i = 0, s = [], T = q.ask === 'num' ? q : X.step2(q); note = tr('מתחילים בציור של הסיפור.', 'Start with a drawing of the story.');
    if (q.ask === 'board') { P = { u: [1, 1], e: [0, 0], d: 1, k: 0, tag: null }; s.push([function () { var a = JSON.parse(JSON.stringify(q.ans)); a.tag = null; P = a; }, tr('כך נראה הסיפור בציור.', 'This is the story as a drawing.')], [function () { P.tag = q.ans.tag; }, tr('כאן כותבים את ' + q.val + '.', 'This is where ' + q.val + ' goes.')]); }
    lines(T).forEach(function (l, j) { s.push([j ? null : function () { reveal = true; }, l]); }); paint();
    (function go() { if (me !== live) return; if (i === s.length) { note = ''; return done(); } var x = s[i++]; note = x[1]; if (x[0]) x[0](); paint(); setTimeout(go, window.LAB_FAST || 2900); })();
  }

  /* ---------- ניסוחים ---------- */
  function ask(q) { return '<p class="story">' + story(q) + '</p>' + (q.ask === 'num' ? bl() : ''); }
  function good(q) { return lines(q).join('<br>'); }
  function hint(q) {
    if (q.ask === 'num') return q.rel === 'times' ? tr('כמה קטעים שווים יש בחלק שאנחנו יודעים?', 'How many equal segments are in the part we know?') : q.rel === 'frac' ? tr('קודם מוצאים כמה יש בחלק אחד.', 'First find how much one part is.') : q.known === 'sum' ? tr('מורידים קודם את התוספת. נשארים 2 קטעים שווים.', 'First take away the extra. 2 equal segments are left.') : tr('מסתכלים מי ארוך יותר בציור.', 'Look which one is longer in the drawing.');
    return q.rel === 'times' ? tr('פי ' + q.n + ' יותר: על כל קטע באדום יש ' + q.n + ' קטעים בכחול.', q.n + ' times as many: for each red segment there are ' + q.n + ' blue ones.') : q.rel === 'frac' ? tr('המספר למטה בשבר אומר לכמה חלקים מחלקים. המספר למעלה אומר כמה צובעים.', 'The bottom number tells how many parts to cut. The top number tells how many to colour.') : tr('אותו קטע בשתי השורות, ותוספת של ' + q.n + ' למי שיש לו יותר.', 'The same segment in both rows, and an extra ' + q.n + ' for the one with more.');
  }
  function why(q, v, bug) {
    var c = q.rel === 'frac' ? null : CTX[q.ctx], n = q.n, V = q.val, big = c && (EN ? c[q.less ? 0 : 1] : c[q.less ? 0 : 1]), T = q.ask === 'board' ? tr('עוד לא מתאים לסיפור.', 'It does not fit the story yet.') : tr('כמעט!', 'Almost!');
    var s = {
      revRow: function () { return tr('קוראים שוב: יש יותר ' + big + '. השורה הזאת צריכה להיות הארוכה.', 'Read again: there are more in ' + big + '. That row should be the longer one.'); },
      timesAdd: function () { return tr('פי ' + n + ' הוא לא "עוד ' + n + '". מציירים ' + n + ' קטעים שווים בכחול.', n + ' times is not "' + n + ' more". Draw ' + n + ' equal segments in blue.'); },
      oneMore: function () { return tr('פי ' + n + ' הוא בדיוק ' + n + ' קטעים בכחול, מול קטע אחד באדום.', n + ' times means exactly ' + n + ' blue segments for one red segment.'); },
      shape: function () { return hint(q); },
      units: function () { return v.d !== q.d ? tr('מחלקים ל־' + q.d + ' חלקים שווים. בציור יש ' + (v.d === 1 ? 'רק חלק אחד' : v.d) + '.', 'Cut into ' + q.d + ' equal parts. The drawing has ' + v.d + '.') : tr('צריך לצבוע ' + (q.k === 1 ? 'חלק אחד' : q.k + ' חלקים') + '. עכשיו צבועים ' + v.k + '.', 'Colour ' + q.k + '. Now ' + v.k + ' are coloured.'); },
      place: function () { return tr('חוזרים לסיפור: על מה כתוב ' + V + '? ', 'Back to the story: what does ' + V + ' describe? ') + where(q); },
      noTag: function () { return tr('הציור טוב! חסר רק לכתוב בו את ' + V + '.', 'Good drawing! Just write ' + V + ' on it.'); },
      oneOnly: function () { return tr('מצאתם שורה אחת. השאלה היא כמה יש ביחד.', 'You found one row. The question asks how many together.'); },
      lang: function () { return q.rel === 'times' ? tr('בכחול יש יותר, ולכן באדום יוצא מספר קטן יותר. מחלקים.', 'Blue has more, so red is a smaller number. Divide.') : tr('מסתכלים בציור: ' + big + ' יש יותר. המספר צריך להתאים לזה.', 'Look at the drawing: there are more in ' + big + '. The number should fit that.'); },
      half: function () { return tr('אי אפשר לחלק ל־2 לפני שמורידים את התוספת, כי השורות לא שוות: ', 'Do not halve before taking away the extra, because the rows are not equal: ') + ex(V + ' − ' + n) + '.'; },
      swapFind: function () { return tr('זה המספר של השורה השנייה. בודקים על מי שואלים.', 'That is the number for the other row. Check who the question is about.'); },
      parts: function () { return tr('סופרים את כל הקטעים בציור: ' + n + ' בכחול ועוד 1 באדום. מחלקים ל־' + (n + 1) + '.', 'Count all the segments: ' + n + ' blue and 1 red. Divide by ' + (n + 1) + '.'); },
      addTimes: function () { return tr('פי ' + n + ' הוא כפל, ולא חיבור של ' + n + '.', n + ' times means multiplying, not adding ' + n + '.'); },
      unit: function () { return tr('זה רק חלק אחד. סופרים בציור כמה חלקים צריך.', 'That is only one part. Count how many parts are needed.'); },
      other: function () { return tr('זה החלק השני של הציור. בודקים שוב מה שאלו.', 'That is the other part of the drawing. Check the question again.'); },
      whole: function () { var k = q.known === 'part' ? q.k : q.d - q.k; return tr(V + ' הם ' + (k === 1 ? 'חלק אחד' : k + ' חלקים') + ' מתוך ' + q.d + '. קודם מוצאים חלק אחד.', V + ' is ' + k + ' out of ' + q.d + ' parts. First find one part.').replace(V + ' הם חלק', V + ' הוא חלק'); }
    }[bug];
    return { t: T, s: s ? s() : tr('הציור נכון. בודקים שוב את החישוב.', 'The drawing is right. Check the calculation again.') };
  }
  function where(q) { return q.rel === 'frac' ? tr('על: ', 'It is: ') + FRC[q.ctx % 2].L[{ all: 0, part: 1, rest: 2 }[q.known]] + '.' : q.known === 'sum' ? tr('על שתי השורות ביחד.', 'Both rows together.') : tr('רק על מה שיש ', 'Only ') + CTX[q.ctx][q.known === 'r' ? 0 : 1] + '.'; }
  window.STORYTEXT = { ask: ask, good: good, hint: hint, why: why, lines: lines };
  if (!document.body.dataset.quiet) LAB.start({ key: 'storyLabV1', grade: 5, home: '../grade5-math/', make: X.make, judge: X.judge, wrong: function (q) { return X.bugs(q)[0]; }, ask: ask, good: good, hint: hint, why: why, draw: draw, solve: solve, after: X.step2, value: function () { return JSON.parse(JSON.stringify(P)); } });
})();
