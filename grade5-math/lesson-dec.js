/* שיעור שמלמד: מי גדול יותר, 0.4 או 0.35? כיתה ה׳, תחנה d3 (27/12/2026). שיעור לדוגמה, תבנית לשיעורים הבאים.
   קודם שואלים בלי ללמד, כדי לגלות איך הילד חושב. אחר כך הוא בונה, רואה, מסביר לרובוט שטועה כמוהו, ורק אז נבדק.
   · סוגי חשיבה: long "יותר ספרות זה יותר" · short "פחות ספרות זה יותר, כי עשירית גדולה ממאית" · zero מתעלם מה־0 שאחרי הנקודה · mix · ok.
     אותה תשובה שגויה באה מסיבות הפוכות, ולכן לכל סוג הסבר אחר.
   · נפתח מ"לומדים" בתחנה (shared/path.js, station.lesson). בסיום מוחזרות שאלות חזרה, והן מופיעות לבד בתוך תרגול רגיל אחרי 3 ימים.
   · החוקים (LESSON_DEC._t) בלי מסך, ונבדקים ב-grade5-math/test/lesson-dec.test.js. העיצוב: lesson-dec.css.
   · הכול כתוב מראש ורץ במכשיר: בלי שרת, בלי מודל ובלי עלות. אין מתנות וניצוצות באמצע השיעור, רק בסופו.
   להסרה: למחוק את הקובץ, את ה-css ואת השורה שלהם ב-index.html וב-sw.js. הכרטיסים הרגילים חוזרים לבד. */
(function (W) {
  'use strict';
  var T_ = W.TR || { tr: function (h) { return h; }, en: false }, tr = T_.tr, EN = T_.en;
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mixUp(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ================= חוקים ================= */
  function val(s) { return Math.round(parseFloat(s) * 1000); }        /* אלפיות, כדי לא להשוות שברים עשרוניים של מחשב */
  function digits(s) { return s.split('.')[1] || ''; }
  function plain(s) { return +digits(s); }                             /* 0.35 → 35: כך קורא מי שמתעלם מהמקומות */
  function hund(s) { return Math.round(val(s) / 10); }
  function pad(s, n) { while (digits(s).length < n) s += '0'; return s; }
  /* זוג: s הקצר, l הארוך. type אומר איזו דרך חשיבה הזוג הזה חושף */
  function makePair(type) {
    var t, s, l;
    if (type === 'long') { t = R(3, 9); s = '0.' + t; l = '0.' + R(1, t - 1) + R(1, 9); if (plain(l) <= t) return makePair(type); }
    else if (type === 'three') { t = R(3, 9); s = '0.' + t; l = '0.' + R(1, t - 1) + R(1, 9) + R(1, 9); }
    else if (type === 'short') { t = R(2, 7); s = '0.' + t; l = '0.' + R(t, t + 2) + R(1, 9); }
    else if (type === 'zero') { t = R(2, 5); s = '0.' + t; l = '0.0' + R(t + 1, 9); }
    else { t = R(2, 9); s = '0.' + t; l = '0.' + t + '0'; }            /* same */
    return { type: type, s: s, l: l, flip: Math.random() < .5, ans: val(s) > val(l) ? 's' : val(s) < val(l) ? 'l' : 'eq' };
  }
  /* pick: 's' / 'l' / 'eq' → סוג הטעות, או null אם נכון */
  function bugOf(p, pick) {
    if (pick === p.ans) return null;
    if (pick === 'eq') return 'eq';
    if (p.type === 'zero') return 'zero';
    return pick === 'l' ? 'long' : 'short';
  }
  var PROBE = ['long', 'short', 'zero', 'three', 'short'];
  /* res: [{p, bug}] של הבירור → דרך החשיבה. reason: מה הילד אמר שעשה, ומכריע רק כשהתשובות לא עקביות */
  function diagnose(res, reason) {
    var n = { long: 0, short: 0, zero: 0 }; res.forEach(function (r) { if (r.bug) n[r.bug]++; });
    if (!n.long && !n.short) return n.zero ? 'zero' : 'ok';
    if (n.long === 2 && !n.short) return 'long';
    if (n.short === 2 && !n.long) return 'short';
    return reason === 'long' || reason === 'short' ? reason : 'mix';
  }
  function firstWrong(res) { return res.filter(function (r) { return r.bug && r.p.type !== 'three'; })[0] || res.filter(function (r) { return r.bug; })[0] || null; }
  /* מה נבנה: b = [עשיריות, מאיות]. '' = נכון */
  function buildBug(s, b) {
    var h = hund(s), got = b[0] * 10 + b[1]; if (got === h) return '';
    if (digits(s).length === 1 && got === h / 10) return 'asHund';     /* 0.4 → 4 מאיות */
    if (digits(s)[0] === '0' && got === h * 10) return 'asTen';        /* 0.07 → 7 עשיריות */
    if (digits(s).length === 2 && b[0] === +digits(s)[1] && b[1] === +digits(s)[0]) return 'swap';
    return got < h ? 'less' : 'more';
  }
  function makeBetween() { var t = R(1, 8); return { type: 'between', a: '0.' + t, b: '0.' + (t + 1) }; }
  function judgeBetween(q, s) {
    if (s === 'none') return 'none';
    if (!/^0\.\d{1,3}$/.test(s)) return 'form';
    var v = val(s); return v === val(q.a) || v === val(q.b) ? 'edge' : v > val(q.a) && v < val(q.b) ? '' : 'out';
  }
  function make(type) { return type === 'between' ? makeBetween() : makePair(type); }
  /* מה בודקים בסוף: קודם מה שהיה קשה, ואז גם הכיוון ההפוך, כדי שאי אפשר יהיה להצליח עם כלל חדש שגוי */
  function plan(bug) {
    return { long: ['long', 'short', 'three', 'same', 'between'], short: ['short', 'long', 'same', 'zero', 'between'], zero: ['zero', 'long', 'short', 'same', 'between'],
      mix: ['long', 'short', 'zero', 'same', 'between'], ok: ['three', 'zero', 'same', 'between'] }[bug];
  }
  var MAX = 10;
  function num(s) { return '<bdi dir="ltr" class="m">' + s + '</bdi>'; }

  /* שאלות החזרה: שלושה מספרים, ואחד מהם המלכודת של הילד */
  var ASK = tr('איזה מספר הכי גדול?', 'Which number is the greatest?');
  function reviewQ(kind) {
    var t = R(4, 7), a = kind === 'short' ? ['0.' + t, '0.' + (t + 1) + R(1, 9), '0.' + (t - 1)] : kind === 'zero' ? ['0.' + t, '0.0' + R(t + 1, 9), '0.' + R(1, t - 1) + '5'] : ['0.' + t, '0.' + (t - 1) + R(1, 9), '0.' + R(1, t - 2) + R(1, 9) + R(1, 9)];
    var n = Math.max.apply(null, a.map(function (x) { return digits(x).length; })), sorted = a.slice().sort(function (x, y) { return val(y) - val(x); });
    var line = sorted.map(function (x) { return num(pad(x, n)); }).join(' , ');
    return { text: ASK, opts: mixUp(a).map(num), ans: num(sorted[0]), hint: tr('משלימים אפסים בסוף, כדי שלכולם יהיו אותם חלקים.', 'Add zeros at the end, so that they all have the same kind of parts.'),
      why: tr('מהגדול לקטן: ', 'From greatest to smallest: ') + line, steps: [tr('משלימים אפסים ומשווים:', 'Add zeros and compare:'), line] };
  }
  function reviews(bug) { return bug === 'short' ? ['short', 'long'] : bug === 'zero' ? ['zero', 'long'] : ['long', 'short']; }

  var X = { clue: clue, example: example, val: val, hund: hund, makePair: makePair, bugOf: bugOf, PROBE: PROBE, diagnose: diagnose, firstWrong: firstWrong, buildBug: buildBug, makeBetween: makeBetween, judgeBetween: judgeBetween, plan: plan, reviewQ: reviewQ, reviews: reviews, pad: pad, MAX: MAX, slots: slots };

  /* ================= מילים ================= */
  function col(s) { var d = digits(s); return '<bdi dir="ltr" class="m ld-n">0.<i class="t">' + d[0] + '</i>' + (d[1] ? '<i class="h">' + d[1] + '</i>' : '') + (d[2] ? '<i class="k">' + d[2] + '</i>' : '') + '</bdi>'; }
  function hs(n) { return n === 1 ? tr('מאית אחת', '1 hundredth') : tr(n + ' מאיות', n + ' hundredths'); }
  function ts(n) { return n === 1 ? tr('עשירית אחת', '1 tenth') : tr(n + ' עשיריות', n + ' tenths'); }
  function pickOf(p, k) { return k === 'l' ? p.l : p.s; }

  /* למה הילד בחר ככה: ההסבר שאחרי הבנייה, לפי דרך החשיבה */
  function insight(p, bug) {
    var S = hund(p.s), L = hund(p.l), end = ' ' + num(pad(p.s, 2)) + (S > L ? ' &gt; ' : ' &lt; ') + num(p.l);
    if (p.type === 'zero') return tr('יש כאן 0 במקום של העשיריות: אין אף עשירית, רק ' + hs(L) + '. לכן ' + num(p.l) + ' קטן, גם אם ' + plain(p.l) + ' גדול מ־' + plain(p.s) + '.', 'There is a 0 in the tenths place: no tenths at all, only ' + hs(L) + '. So ' + num(p.l) + ' is small, even though ' + plain(p.l) + ' is more than ' + plain(p.s) + '.');
    if (bug === 'short') return tr('צדקתם בדבר אחד: עשירית אחת באמת גדולה ממאית אחת. אבל צריך לבדוק גם <b>כמה</b> חלקים יש. ' + hs(L) + ' מול ' + hs(S) + ':', 'You are right about one thing: one tenth really is bigger than one hundredth. But you also need to check <b>how many</b> parts there are. ' + hs(L) + ' against ' + hs(S) + ':') + '<b class="ld-eq" dir="ltr">' + end + '</b>';
    if (bug === 'long') return tr('קל להתבלבל, כי ' + plain(p.l) + ' גדול מ־' + plain(p.s) + '. אבל אלה חלקים שונים: ' + plain(p.s) + ' <b>עשיריות</b> מול ' + plain(p.l) + ' <b>מאיות</b>. אחרי שחותכים לאותם חלקים:', 'It is easy to mix up, because ' + plain(p.l) + ' is more than ' + plain(p.s) + '. But these are different parts: ' + plain(p.s) + ' <b>tenths</b> against ' + plain(p.l) + ' <b>hundredths</b>. After cutting into the same parts:') + '<b class="ld-eq" dir="ltr">' + end + '</b>';
    return tr('לא מספר הספרות קובע. חותכים לאותם חלקים, ורק אז משווים:', 'The number of digits does not decide. Cut into the same parts, and only then compare:') + '<b class="ld-eq" dir="ltr">' + end + '</b>';
  }
  /* "מה הטעות שלי?": שלושה שלבים, ורק אחרי ניסיון. 1 שאלה שמכוונת לצעד שבו זה קרה · 2 ציור · 3 דוגמה דומה פתורה. התשובה עצמה לא נאמרת.
     טעות שלא מזוהה (eq, out) לא מנחשים למה היא קרתה, רק שואלים את הצעד הבא */
  function clue(p, bug) {
    var B = p.type === 'between', a = B ? 0 : plain(p.l), b = B ? 0 : plain(p.s), hm = tr('כמה מאיות יש בכל אחד מהמספרים?', 'How many hundredths are there in each number?');
    if (B) return bug === 'none' ? tr('נראה שאין כלום ביניהם. ומה קורה אם חותכים את הרווח ל־10 מאיות?', 'It looks like there is nothing between them. What happens if you cut the gap into 10 hundredths?') : bug === 'edge' ? tr('המספר הזה שווה בדיוק לאחד מהקצוות. מה משנה 0 בסוף?', 'This number is exactly equal to one of the ends. What does a 0 at the end change?')
      : tr('כמה עשיריות יש ב־' + num(p.a) + '? ומה צריך להוסיף כדי לעבור אותו רק קצת?', 'How many tenths are there in ' + num(p.a) + '? What can you add to go just a little past it?');
    if (p.type === 'same') return tr('כמה מאיות יש ב־' + ts(b) + '? מה הוסיף ה־0 בסוף?', 'How many hundredths are there in ' + ts(b) + '? What did the 0 at the end add?');
    if (p.type === 'zero') return tr('מה אומר ה־0 שאחרי הנקודה? כמה עשיריות יש ב־' + num(p.l) + '?', 'What does the 0 after the point say? How many tenths are there in ' + num(p.l) + '?');
    if (p.type === 'three') return tr(bug === 'long' ? 'נראה שהשוויתם ' + a + ' ל־' + b + '. ' : '', bug === 'long' ? 'It looks like you compared ' + a + ' with ' + b + '. ' : '') + tr('איזו ספרה עומדת בכל מספר במקום של העשיריות?', 'Which digit is in the tenths place of each number?');
    if (bug === 'long') return tr('נראה שהשוויתם ' + a + ' ל־' + b + '. אבל ' + a + ' מה, ו־' + b + ' מה? עשיריות או מאיות?', 'It looks like you compared ' + a + ' with ' + b + '. But ' + a + ' of what, and ' + b + ' of what? Tenths or hundredths?');
    if (bug === 'short') return tr('נכון שעשירית גדולה ממאית. אבל ', 'It is true that a tenth is bigger than a hundredth. But ') + tr('כמה מאיות יש בכל אחד מהמספרים?', 'how many hundredths are there in each number?');
    return hm;
  }
  /* שלב 3: מספרים אחרים, אותו רעיון. n מחליף בין כסף לבין השלמת אפסים */
  function example(p, n) {
    if (p.type === 'between') { var t = +digits(p.a) > 4 ? R(1, 3) : R(6, 8), z = '0.' + t; return tr('בין ' + num(z) + ' ל־' + num('0.' + (t + 1)) + ': הם כמו ' + num(z + '0') + ' ו־' + num('0.' + (t + 1) + '0') + '. ביניהם נמצאים ' + num(z + '1') + ', ' + num(z + '2') + ', ' + num(z + '3') + ' ועוד.', 'Between ' + num(z) + ' and ' + num('0.' + (t + 1)) + ': they are the same as ' + num(z + '0') + ' and ' + num('0.' + (t + 1) + '0') + '. Between them are ' + num(z + '1') + ', ' + num(z + '2') + ', ' + num(z + '3') + ' and more.'); }
    var x; do x = makePair(p.type); while (x.s === p.s || x.l === p.l);
    var k = digits(x.l).length, sg = { s: ' &gt; ', l: ' &lt; ', eq: ' = ' }[x.ans];
    return (n % 2 && k === 2 ? tr('חשבו על כסף: ' + num(x.s) + ' שקל הם ' + hund(x.s) + ' אגורות, ו־' + num(x.l) + ' שקל הם ' + hund(x.l) + ' אגורות.', 'Think of money: ' + num(x.s) + ' of a shekel is ' + hund(x.s) + ' agorot, and ' + num(x.l) + ' of a shekel is ' + hund(x.l) + ' agorot.')
      : tr('משלימים אפסים, כדי שיהיו אותם חלקים: ' + num(x.s) + ' הוא ' + num(pad(x.s, k)) + '.', 'Add zeros, so that the parts are the same: ' + num(x.s) + ' is ' + num(pad(x.s, k)) + '.')) + '<b class="ld-eq" dir="ltr">' + num(pad(x.s, k)) + sg + num(x.l) + '</b>';
  }
  /* הרובוט טועה כמו הילד, והילד מסביר לו. ארבעה מקומות במשפט */
  function slots(p) {
    var a = plain(p.s), S = hund(p.s), L = hund(p.l), win = S > L ? p.s : p.l;
    return { ans: [ts(a), hs(S), hs(L), num(win)], groups: [mixUp([ts(a), hs(a)]), mixUp([hs(S), hs(a), hs(a * 100)]), mixUp([hs(L), ts(plain(p.l))]), mixUp([num(p.s), num(p.l)])] };
  }
  function claim(p) {
    var a = plain(p.l), b = plain(p.s);
    return p.ans === 'l' ? tr(num(p.s) + ' גדול מ־' + num(p.l) + ', כי עשיריות גדולות ממאיות!', num(p.s) + ' is greater than ' + num(p.l) + ', because tenths are bigger than hundredths!') : tr(num(p.l) + ' גדול מ־' + num(p.s) + ', כי ' + a + ' גדול מ־' + b + '!', num(p.l) + ' is greater than ' + num(p.s) + ', because ' + a + ' is more than ' + b + '!');
  }

  /* ================= מסך ================= */
  /* סרגל באורך 1: עשר עשיריות, ובכל אחת עשר מאיות. cut: העשיריות נחתכות למאיות */
  function strip(t, h, cut) {
    var o = '', n = t * 10 + h;
    for (var i = 0; i < 10; i++) { o += '<span class="g">'; for (var j = 0; j < 10; j++) { var k = i * 10 + j; o += '<i class="' + (k >= n ? '' : cut || i >= t ? 'h' : 't') + '" style="transition-delay:' + (cut ? k * 12 : 0) + 'ms"></i>'; } o += '</span>'; }
    return '<div class="ld-strip' + (cut ? ' cut' : '') + '" dir="ltr" aria-hidden="true">' + o + '</div>';
  }
  /* סרגל להשוואה, גם לאלפיות */
  function bar(s) { return '<div class="ld-bar" dir="ltr"><b>' + num(s) + '</b><span><i style="width:' + val(s) / 10 + '%"></i></span></div>'; }

  function start(el, ctx) {
    var V = { step: 'probe', at: 0, res: [], bug: null };
    V.pairs = PROBE.map(makePair);
    el.addEventListener('click', onClick);
    paint();

    function btn(a, h, c, off) { return '<button type="button" class="' + (c || 'pa-btn pa-primary') + '" data-l="' + a + '"' + (off ? ' disabled' : '') + '>' + h + '</button>'; }
    function next(h) { return tr(h + ' ←', h); }
    function say(k, h) { return '<div class="pa-fb-box pa-fb-' + k + '" role="status">' + h + '</div>'; }
    function put(h) {
      h = h.replace(/([מבול]־)(<bdi[^>]*>[^<]*<\/bdi>)/g, '<span class="ld-nb">$1$2</span>');   /* המספר לא נפרד מהאות שלפניו */
      el.innerHTML = '<div class="ld">' + h + '</div>'; ctx.step({ probe: 0, reason: 0, build: 1, teach: 2, check: 3, end: 3 }[V.step], 4);
      var f = el.querySelector('.pa-fb-box'); if (f) setTimeout(function () { var b = f.parentNode.querySelector('.pa-primary') || f; b.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }, 30);
    }
    function two(p, act, eq, no) {
      var o = p.flip ? ['l', 's'] : ['s', 'l'];
      return '<div class="ld-two" dir="ltr">' + o.map(function (k) { return btn(act + ':' + k, num(pickOf(p, k)), 'ld-big', no && no[k]); }).join('') + '</div>' + (eq ? btn(act + ':eq', tr('הם שווים', 'They are equal'), 'pa-btn pa-ghost', no && no.eq) : '');
    }
    function paint() { ({ probe: probe, reason: reason, build: build, teach: teach, check: check, end: end })[V.step](); }
    function go(s) { V.step = s; V.msg = null; paint(); }

    /* 1. בירור: בלי ציון ובלי תיקון */
    function probe() {
      var p = V.pairs[V.at], d = ''; for (var i = 0; i < V.pairs.length; i++) d += '<i class="' + (i < V.at ? 'done' : i === V.at ? 'cur' : '') + '"></i>';
      put('<div class="pa-card"><div class="pa-learn-n">' + tr('🔎 קודם מגלים איך אתם חושבים. אין ציון.', '🔎 First, let\'s find out how you think. No score.') + '</div><h3>' + tr('איזה מספר גדול יותר?', 'Which number is greater?') + '</h3>' + two(p, 'p') + '<div class="pa-dots ld-dots">' + d + '</div></div>' +
        (V.at ? '' : '<div class="pa-actions">' + btn('skip', tr('⏩ ישר לתרגול', '⏩ Straight to practice'), 'pa-btn pa-ghost') + '</div>'));
    }
    function reason() {
      var w = firstWrong(V.res), r = w || V.res[0], p = r.p, a = plain(p.l), b = plain(p.s);
      put('<div class="pa-card"><div class="ld-chose">' + tr('בחרתם ב־', 'You chose ') + num(pickOf(p, r.pick)) + tr(' ולא ב־', ' and not ') + num(pickOf(p, r.pick === 'l' ? 's' : 'l')) + '</div><h3>' + tr('איך החלטתם?', 'How did you decide?') + '</h3><div class="ld-list">' + [
        ['long', tr(a + ' גדול מ־' + b, a + ' is more than ' + b)],
        ['short', tr('מעט ספרות זה חלקים גדולים יותר', 'Fewer digits means bigger parts')],
        ['place', tr('השוויתי קודם את הספרה הראשונה אחרי הנקודה', 'I first compared the first digit after the point')],
        ['guess', tr('ניחשתי', 'I guessed')]].filter(function (o) { return o[0] !== 'long' || (a > b); }).map(function (o) { return btn('r:' + o[0], o[1], 'pa-btn pa-ghost'); }).join('') + '</div></div>');
    }

    /* 2. בונים, רואים, חותכים */
    function openBuild() {
      var w = firstWrong(V.res);
      V.p = w && w.p.type !== 'three' ? w.p : makePair('long');
      V.chose = w && w.p === V.p ? w.pick : null;
      V.order = ['s', 'l']; V.bi = 0; V.b = { s: [0, 0], l: [0, 0] }; V.bad = 0; V.ph = 'build'; go('build');
    }
    function build() {
      var p = V.p, k = V.order[V.bi], cut = V.ph === 'cut', q = V.ph === 'build';
      var rows = V.order.map(function (r, i) {
        var s = pickOf(p, r), b = V.b[r], on = q && i === V.bi, done = !q || i < V.bi;
        return '<div class="ld-row' + (on ? ' on' : '') + (q && i > V.bi ? ' off' : '') + '"><div class="ld-lab">' + (done ? col(s) : num(s)) + '<span>' + (cut ? hs(hund(s)) : b[0] || b[1] ? [b[0] ? ts(b[0]) : '', b[1] ? hs(b[1]) : ''].filter(Boolean).join(tr(' ו־', ' and ')) : '&nbsp;') + '</span></div>' + strip(b[0], b[1], cut) + '</div>';
      }).join('');
      var h = '<div class="pa-card"><div class="pa-learn-n">' + tr('✋ הסרגל השלם הוא 1. כל קטע הוא עשירית.', '✋ The whole ruler is 1. Each section is one tenth.') + '</div><h3>' +
        (q ? tr('צבעו ', 'Colour ') + num(pickOf(p, k)) + tr(' מהסרגל', ' of the ruler') : V.ph === 'look' ? tr('עכשיו רואים. איזה מספר גדול יותר?', 'Now you can see it. Which number is greater?') : cut ? tr('אותם חלקים, ועכשיו קל להשוות', 'The same parts, and now it is easy to compare') : tr('נכון, ' + num(pickOf(p, p.ans)) + ' גדול יותר', 'Right, ' + num(pickOf(p, p.ans)) + ' is greater')) + '</h3>' + rows + '</div>';
      if (q) h += '<div class="ld-tools">' + btn('b:t', tr('+ עשירית', '+ tenth'), 'ld-t', V.b[k][0] > 9) + btn('b:h', tr('+ מאית', '+ hundredth'), 'ld-h', V.b[k][0] * 10 + V.b[k][1] > 99) + btn('b:x', '↺ ' + tr('מחדש', 'Again'), 'ld-x') + '</div>' + (V.msg ? say('try', V.msg) : '') +
        '<div class="pa-actions">' + btn('b:ok', tr('סיימתי', 'Done')) + (V.bad > 1 ? btn('b:show', tr('👀 הראו לי', '👀 Show me'), 'pa-btn pa-ghost') : '') + '</div>';
      else if (V.ph === 'look') h += two(p, 'g') + (V.msg ? say('try', V.msg) : '');
      else if (V.ph === 'seen') h += say('ok', (V.chose ? tr('בהתחלה בחרתם ב־' + num(pickOf(p, V.chose)) + ', והסרגל מראה אחרת. בואו נבין למה.', 'At first you chose ' + num(pickOf(p, V.chose)) + ', and the ruler shows something else. Let\'s see why.') : tr('בואו נבין למה.', 'Let\'s see why.'))) + '<div class="pa-actions">' + btn('cut', tr('✂️ חותכים כל עשירית ל־10 מאיות', '✂️ Cut each tenth into 10 hundredths')) + '</div>';
      else h += say('ok', insight(p, V.bug)) + '<div class="pa-actions">' + btn('teach', next(tr('הבנתי', 'Got it'))) + '</div>';
      put(h);
    }
    function buildMsg(s, bug) {
      var d = digits(s);
      if (bug === 'asHund') return tr('צבעתם ' + hs(+d) + '. ב־' + num(s) + ' הספרה נמצאת במקום הראשון אחרי הנקודה, המקום של העשיריות.', 'You coloured ' + hs(+d) + '. In ' + num(s) + ' the digit is in the first place after the point, the tenths place.');
      if (bug === 'asTen') return tr('צבעתם ' + ts(+d) + '. ב־' + num(s) + ' יש 0 במקום של העשיריות, וה־' + (+d) + ' הוא מאיות.', 'You coloured ' + ts(+d) + '. In ' + num(s) + ' there is a 0 in the tenths place, and the ' + (+d) + ' is hundredths.');
      if (bug === 'swap') return tr('התחלפו לכם המקומות: קודם עשיריות, אחר כך מאיות.', 'The places got swapped: tenths first, then hundredths.');
      return (bug === 'less' ? tr('צריך עוד. ', 'You need more. ') : tr('יצא יותר מדי. ', 'That is too much. ')) + tr('המקום הראשון אחרי הנקודה הוא עשיריות, והשני מאיות.', 'The first place after the point is tenths, the second is hundredths.');
    }

    /* 3. מסבירים לרובוט */
    function openTeach() { V.rp = makePair(V.bug === 'short' ? 'short' : V.bug === 'zero' ? 'zero' : 'long'); V.sl = slots(V.rp); V.fill = []; V.teachOk = false; V.bad = 0; go('teach'); }
    function teach() {
      var p = V.rp, i = V.fill.length, S = V.sl;
      function slot(k) { return k < i ? '<b class="ld-slot full">' + V.fill[k] + '</b>' : '<b class="ld-slot' + (k === i ? ' cur' : '') + '">?</b>'; }
      put('<div class="pa-card"><div class="pa-learn-n">' + tr('🗣️ עכשיו אתם המורים', '🗣️ Now you are the teacher') + '</div><div class="ld-bot"><span aria-hidden="true">🤖</span><p>' + claim(p) + '</p></div>' +
        '<h3>' + tr('הרובוט טועה. הסבירו לו:', 'The robot is wrong. Explain it:') + '</h3><p class="ld-sent">' + num(p.s) + tr(' הם ', ' is ') + slot(0) + tr(', וזה כמו ', ', and that is the same as ') + slot(1) + tr('.<br>ב־', '.<br>In ') + num(p.l) + tr(' יש ', ' there are ') + slot(2) + tr('.<br>לכן המספר הגדול יותר הוא ', '.<br>So the greater number is ') + slot(3) + '.</p></div>' +
        (V.teachOk ? say('ok', '🤖 ' + tr('עכשיו הבנתי! משווים רק כשהחלקים באותו גודל.', 'Now I get it! We compare only when the parts are the same size.')) + '<div class="pa-actions">' + btn('check', next(tr('בודקים את עצמנו', 'Check ourselves'))) + '</div>'
          : '<div class="ld-chips">' + S.groups[i].map(function (c, k) { return btn('c:' + k, c, 'ld-chip'); }).join('') + '</div>' + (V.msg ? say('try', V.msg) : '')));
    }
    function teachMsg(i) {
      var p = V.rp, a = plain(p.s);
      return [tr('המקום הראשון אחרי הנקודה הוא עשיריות.', 'The first place after the point is tenths.'), tr('בכל עשירית יש 10 מאיות. כמה יש ב־' + ts(a) + '?', 'Each tenth has 10 hundredths. How many are there in ' + ts(a) + '?'), tr('ב־' + num(p.l) + ' יש שתי ספרות אחרי הנקודה, ולכן סופרים מאיות.', num(p.l) + ' has two digits after the point, so we count hundredths.'), tr('השוו: ' + hs(hund(p.s)) + ' מול ' + hs(hund(p.l)) + '.', 'Compare: ' + hs(hund(p.s)) + ' against ' + hs(hund(p.l)) + '.')][i];
    }

    /* 4. בודקים. אחרי טעות: מנסים שוב, או "מה הטעות שלי?" בשלבים. מי שנעזר מקבל אחר כך שאלה דומה בלי רמז */
    function openCheck() { V.q = plan(V.bug); V.n = 0; V.clean = 0; V.miss = 0; V.open = {}; ask(); }
    function ask() { if (!V.q.length || V.n >= MAX) return go('end'); V.cur = make(V.q.shift()); V.n++; V.ok = false; V.err = null; V.no = {}; V.lvl = 0; V.ex = ''; V.txt = '0.'; V.again = V.open[V.cur.type]; go('check'); }
    function bars(q) { return '<div class="ld-bars">' + (q.type === 'between' ? bar(q.a) + bar(q.b) : bar(pickOf(q, q.flip ? 'l' : 's')) + bar(pickOf(q, q.flip ? 's' : 'l'))) + '</div>'; }
    function help() {
      var q = V.cur, h = '';
      if (V.lvl > 0) h += '<p>🔍 ' + clue(q, V.err) + '</p>';
      if (V.lvl > 1) h += '<div class="ld-help">' + bars(q) + '</div>';
      if (V.lvl > 2) h += '<p><b>' + tr('דוגמה דומה:', 'A similar example:') + '</b> ' + V.ex + '</p>';
      return say('try', '<b class="pa-fb-h">' + tr('עוד לא. נסו שוב', 'Not yet. Try again') + '</b>' + h) +
        (V.lvl < 3 ? '<div class="pa-actions">' + btn('help', [tr('🔍 מה הטעות שלי?', '🔍 What is my mistake?'), tr('✏️ הראו לי בציור', '✏️ Show me a drawing'), tr('📘 דוגמה דומה', '📘 A similar example')][V.lvl], 'pa-btn pa-ghost') + '</div>' : '');
    }
    function check() {
      var q = V.cur, h = '<div class="pa-card"><div class="pa-learn-n">' + (V.again ? tr('🔁 שאלה דומה, הפעם בלי רמז', '🔁 A similar one, this time with no hint') : tr('🎯 בודקים', '🎯 Checking')) + '</div>';
      if (q.type === 'between') {
        h += '<h3>' + tr('כתבו מספר שגדול מ־' + num(q.a) + ' וקטן מ־' + num(q.b), 'Write a number greater than ' + num(q.a) + ' and less than ' + num(q.b)) + '</h3><div class="ld-in" dir="ltr">' + V.txt + (V.ok ? '' : '<i></i>') + '</div>';
        h += V.ok ? '</div>' : '<div class="ld-pad" dir="ltr">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (d) { return btn('k:' + d, d, 'ld-key'); }).join('') + '</div></div><div class="ld-row2">' + btn('k:x', '⌫ ' + tr('מחיקה', 'Delete'), 'pa-btn pa-ghost') + btn('k:none', tr('אין מספר כזה', 'There is none'), 'pa-btn pa-ghost', V.no.none) + '</div><div class="pa-actions">' + btn('k:ok', tr('בדיקה', 'Check'), 0, V.txt.length < 3 || V.no[V.txt]) + '</div>';
      } else h += '<h3>' + tr('איזה מספר גדול יותר?', 'Which number is greater?') + '</h3>' + (V.ok ? bars(q) : two(q, 'a', true, V.no)) + '</div>';
      if (V.ok) h += '<div class="ld-fb">' + say('ok', '<b class="pa-fb-h">✓ ' + tr('נכון!', 'Correct!') + '</b>' + good()) + '<div class="pa-actions">' + btn('ask', next(V.err ? tr('עכשיו אחת דומה, בלי רמז', 'Now a similar one, with no hint') : tr('ממשיכים', 'Continue'))) + '</div></div>';
      else if (V.err) h += '<div class="ld-fb">' + help() + '</div>';
      put(h);
    }
    function good() {
      var p = V.cur; if (p.type === 'between') return num(V.txt) + tr(' נמצא ביניהם. ויש עוד הרבה כאלה!', ' is between them. And there are many more!');
      return '<b class="ld-eq" dir="ltr">' + num(pad(p.s, digits(p.l).length)) + ({ s: ' &gt; ', l: ' &lt; ', eq: ' = ' })[p.ans] + num(p.l) + '</b>';
    }
    function answered(v, bug) {
      var t = V.cur.type;
      if (bug === 'form') return;
      if (bug) { if (!V.err) V.miss++; V.err = bug; V.no[v] = 1; if (t === 'between') V.txt = '0.'; }
      else { V.ok = true; if (V.err) { V.open[t] = true; V.q.unshift(t); } else { V.clean++; delete V.open[t]; } }
      check();
    }

    function end() {
      var ok = !Object.keys(V.open).length, was = { long: tr('יותר ספרות זה תמיד יותר', 'more digits always means more'), short: tr('פחות ספרות זה תמיד יותר', 'fewer digits always means more'), zero: tr('אפשר לדלג על ה־0 שאחרי הנקודה', 'the 0 after the point can be skipped') }[V.bug];
      put('<div class="pa-card ld-end"><div class="pa-hero-e" aria-hidden="true">' + (ok ? '💡' : '🌱') + '</div><h3>' + (ok ? tr('עכשיו אתם יודעים להשוות', 'Now you know how to compare') : tr('התקדמתם, ועוד לא סיימנו', 'You made progress, and we are not done yet')) + '</h3>' +
        (was ? '<div class="ld-was"><small>' + tr('בהתחלה', 'At first') + '</small><s>' + was + '</s></div>' : '') + '<div class="ld-now"><small>' + tr('עכשיו', 'Now') + '</small>' + tr('משווים חלקים באותו גודל: עשיריות מול עשיריות, מאיות מול מאיות', 'compare parts of the same size: tenths with tenths, hundredths with hundredths') + '</div><p>' +
        (ok ? tr('בעוד כמה ימים תופיע בתרגול שאלה כזאת, כדי לבדוק שלא שכחתם.', 'In a few days a question like this will appear in practice, to check that you remember.') : tr('מחר תופיע בתרגול עוד שאלה כזאת.', 'Tomorrow another question like this will appear in practice.')) + '</p>' + (V.clean ? '<p><b>⭐ ' + tr('פתרתם ' + V.clean + ' בלי רמז', 'You solved ' + V.clean + ' with no hint') + '</b></p>' : '') + '</div><div class="pa-actions">' + btn('done', next(tr('ממשיכים לעיגול', 'On to rounding'))) + '</div>');
    }

    function onClick(e) {
      var b = e.target.closest('[data-l]'); if (!b || b.disabled) return;
      var a = b.getAttribute('data-l').split(':'), k = a[1], p, i;
      switch (a[0]) {
        case 'skip': ctx.skip(); break;
        case 'p': p = V.pairs[V.at]; V.res.push({ p: p, pick: k, bug: bugOf(p, k) }); if (++V.at < V.pairs.length) paint(); else go('reason'); break;
        case 'r': V.bug = diagnose(V.res, k); if (V.bug === 'ok') openTeach(); else openBuild(); break;
        case 'b':
          p = V.b[V.order[V.bi]]; var s = pickOf(V.p, V.order[V.bi]);
          if (k === 't') { p[0]++; if (p[0] * 10 + p[1] > 100) { p[0] = 10; p[1] = 0; } V.msg = null; }
          else if (k === 'h') { p[1]++; V.msg = null; if (p[1] > 9) { p[1] = 0; p[0]++; V.msg = tr('10 מאיות הן עשירית אחת!', '10 hundredths are one tenth!'); } }
          else if (k === 'x') { p[0] = p[1] = 0; V.msg = null; }
          else {
            if (k === 'show') { p[0] = Math.floor(hund(s) / 10); p[1] = hund(s) % 10; }
            i = buildBug(s, p); if (i) { V.bad++; V.msg = buildMsg(s, i); } else { V.msg = null; V.bad = 0; if (++V.bi > 1) V.ph = 'look'; }
          }
          paint(); break;
        case 'g': if (k === V.p.ans) { V.ph = 'seen'; V.msg = null; } else V.msg = tr('הסתכלו איפה הצבע נגמר בכל סרגל.', 'Look where the colour ends on each ruler.'); paint(); break;
        case 'cut': V.ph = 'cut'; paint(); break;
        case 'teach': openTeach(); break;
        case 'c': i = V.fill.length; p = V.sl.groups[i][+k]; if (p === V.sl.ans[i]) { V.fill.push(p); V.msg = null; V.teachOk = V.fill.length === 4; } else V.msg = teachMsg(i); paint(); break;
        case 'check': openCheck(); break;
        case 'a': answered(k, bugOf(V.cur, k)); break;
        case 'help': V.lvl++; if (V.lvl === 3) V.ex = example(V.cur, V.miss); check(); break;
        case 'k': if (k === 'x') V.txt = V.txt.length > 2 ? V.txt.slice(0, -1) : V.txt; else if (k === 'none') { answered('none', 'none'); break; } else if (k === 'ok') { answered(V.txt, judgeBetween(V.cur, V.txt)); break; } else if (V.txt.length < 5) V.txt += k; check(); break;
        case 'ask': ask(); break;
        case 'done': i = !Object.keys(V.open).length; ctx.done(reviews(V.bug).map(function (r) { return { q: reviewQ(r), days: i ? 3 : 1, box: i ? 1 : 0 }; })); break;
      }
    }
  }

  W.LESSON_DEC = { sub: tr('מנסים, מגלים ומסבירים', 'Try, discover and explain'), start: start, _t: X };
  if (typeof module !== 'undefined') module.exports = X;
  else if (W.COURSE) W.COURSE.stations.forEach(function (s) { if (s.id === 'd3') s.lesson = W.LESSON_DEC; });
})(typeof window !== 'undefined' ? window : globalThis);
