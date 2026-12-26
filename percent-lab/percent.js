/* אחוזים, יחס וממוצע, כיתה ו׳ — הלוח והניסוחים (26/12/2026). צריך logic.js ו-shared/lab.js.
   אחוזים: פס כפול, אחוזים למעלה וכמות למטה, וצובעים כמה שרוצים. יחס: קטעים שווים, ומשנים כמה יש בכל קטע. ממוצע: מיישרים עמודות. */
(function () {
  'use strict';
  var X = window.PCT, LAB = window.LAB, tr = LAB.tr, EN = LAB.en, ex = LAB.ex, bl = LAB.blank, DV = EN ? ' ÷ ' : ' : ', sum = X.sum;
  var el, t, st, S, stamp, note, live = 0;
  function pc(n) { return ex(n + '%'); }

  function reset() { S = t.kind === 'share' || t.kind === 'scale' ? { u: 1 } : t.kind === 'avg' ? { l: t.l.slice() } : t.kind === 'miss' ? { l: t.l.concat([0]) } : { p: 0 }; }
  function draw(q, s, c) { var k = JSON.stringify(q); t = q; st = s; el = c.el; live++; note = ''; if (k !== stamp) { stamp = k; reset(); el.innerHTML = '<div class="bd"></div><p class="note" role="status"></p>'; } paint(); }
  function b(a, s, l, off) { return '<button type="button" data-t="' + a + '" aria-label="' + l + '"' + (off ? ' disabled' : '') + '>' + s + '</button>'; }
  function bar() {
    var up = t.kind === 'up', k = t.kind, end = st === 'good', p = end ? t.p : S.p, i, h = '', scale = up ? 160 : 100, all = k === 'whole' || k === 'orig' ? (end ? t.w : '?') : t.w, ten = k === 'of' || k === 'off' || k === 'up' ? t.w / 10 : null, at = function (x) { return x / scale * 100 + '%'; };
    for (i = 0; i <= 100; i += 10) h += '<i style="left:' + at(i) + '"></i>';
    var from = k === 'off' || k === 'orig' ? 100 - p : up ? 100 : 0;
    var zero = ten && p !== 10; var top = (zero ? '' : '<span class="tk" style="left:0">0%</span>') + '<span class="tk" style="left:' + at(100) + '">100%</span>' + (zero ? '<span class="tk" style="left:' + at(10) + '">10%</span>' : ''), low = (zero ? '' : '<span class="tk" style="left:0">0</span>') + '<span class="tk" style="left:' + at(100) + '">' + all + '</span>' + (zero && ten % 1 === 0 ? '<span class="tk" style="left:' + at(10) + '">' + ten + '</span>' : '');
    var mark = p ? '<span class="ptag" style="left:' + at(from + p / 2) + '">' + p + '%' + (end || k === 'whole' && p === t.p ? ' = ' + t.v : '') + '</span>' : '';
    return '<div class="dbl ' + k + '"><div class="scale">' + top + '</div><div class="pbar" id="pbar"><u style="width:' + at(100) + '"></u><s class="' + (from ? up ? 'plus' : 'cut' : 'fill') + '" style="left:' + at(from) + ';width:' + at(p) + '"></s>' + h + '</div><div class="scale">' + low + '</div><div class="tags">' + mark + '</div></div>' + (st !== 'ask' ? '' : '<div class="tools">' + b('p:-5', '−', tr('פחות 5 אחוז', '5 percent less'), !S.p) + '<span>' + tr('צבוע: ', 'Coloured: ') + pc(S.p) + '</span>' + b('p:5', '+', tr('עוד 5 אחוז', '5 percent more'), S.p >= (up ? 60 : 100)) + '</div>');
  }
  function units() {
    var end = st === 'good', u = end ? t.u : S.u, seg = function (n, c) { var s = ''; for (var i = 0; i < n; i++) s += '<i class="sg ' + c + '">' + u + '</i>'; return s; }, N = names(), row = function (n, c, l) { return '<div class="rt"><b class="' + c + '">' + l + '</b><div>' + seg(n, c) + '</div><em>' + (end ? n * u : '') + '</em></div>'; };
    return '<div class="ratio" style="--n:' + Math.max(t.a, t.b) + '">' + row(t.a, 'ra', N[0]) + row(t.b, 'rb', N[1]) + '</div>' + (st !== 'ask' ? '' : '<div class="tools">' + b('u:-1', '−', tr('פחות בכל קטע', 'Less in each segment'), S.u < 2) + '<span>' + tr('בכל קטע: ', 'In each segment: ') + S.u + '</span>' + b('u:1', '+', tr('עוד בכל קטע', 'More in each segment'), S.u > 19) + '</div>');
  }
  function cols() {
    var end = st === 'good', l = end && t.kind === 'miss' ? t.l.concat([t.ans]) : S.l, H = Math.max(12, Math.max.apply(0, l)), line = t.kind === 'miss' ? t.m : end ? t.ans : 0;
    return '<div class="cols" style="--h:' + H + ';--n:' + l.length + '">' + (line ? '<hr style="bottom:calc(' + line + ' * var(--q))">' : '') + l.map(function (v, i) { var s = ''; for (var j = 0; j < v; j++) s += '<i></i>'; var q = t.kind === 'miss' && i === l.length - 1; return '<button type="button" data-t="c:' + i + '" class="' + (q ? 'mis' : '') + '" aria-label="' + tr('עמודה של ', 'Column of ') + v + '"' + (st !== 'ask' ? ' disabled' : '') + '><span>' + (q && !end ? v ? '+' + v : '?' : v) + '</span>' + s + '</button>'; }).join('') + '</div>' + (st !== 'ask' ? '' : '<div class="tools">' + (t.kind === 'miss' ? b('m:-1', '−', tr('פחות', 'Less'), !S.l[t.n - 1]) : '') + b('reset', '↩️ ' + tr('מהתחלה', 'Restart'), tr('מהתחלה', 'Restart')) + '</div>');
  }
  function paint() {
    var k = t.kind; el.querySelector('.bd').innerHTML = k === 'avg' || k === 'miss' ? cols() : k === 'share' || k === 'scale' ? units() : bar(); el.querySelector('.note').innerHTML = note || tip();
  }
  function tip() {
    if (st !== 'ask') return '&nbsp;'; var k = t.kind;
    if (k === 'share') { var n = (t.a + t.b) * S.u; return tr('ביחד על הלוח: ', 'On the board: ') + n + tr(', וצריך ', ', and we need ') + t.n + '.' + (n === t.n ? ' ✓' : ''); }
    if (k === 'scale') return tr(names()[0] + ' על הלוח: ', names()[0] + ' on the board: ') + t.a * S.u + tr(', וצריך ', ', and we need ') + t.a * t.u + '.' + (S.u === t.u ? ' ✓' : '');
    if (k === 'avg') { var mx = Math.max.apply(0, S.l), mn = Math.min.apply(0, S.l); return mx === mn ? tr('כל העמודות שוות. זה הממוצע!', 'All the columns are equal. That is the average!') : tr('נוגעים בעמודה גבוהה, וקובייה עוברת לנמוכה ביותר.', 'Tap a tall column, and a cube moves to the lowest one.'); }
    if (k === 'miss') return tr('כמה קוביות יש מעל הקו, וכמה חסרות מתחתיו? נוגעים ב־?', 'How many cubes are above the line and how many are missing below it? Tap ?');
    return S.p ? S.p % 10 ? tr('5% הם חצי מ־10%.', '5% is half of 10%.') : tr(S.p === 10 ? '10% הם חלק אחד מתוך 10.' : S.p + '% הם ' + S.p / 10 + ' חלקים של 10%.', S.p + '% is ' + S.p / 10 + (S.p === 10 ? ' part' : ' parts') + ' of 10%.') : tr('נוגעים בפס וגוררים, כדי לצבוע אחוזים.', 'Tap the bar and drag to colour percents.');
  }
  function act(a, v) {
    note = ''; if (a === 'p') S.p = Math.max(0, Math.min(t.kind === 'up' ? 60 : 100, S.p + v)); else if (a === 'u') S.u += v; else if (a === 'reset') reset();
    else if (a === 'm') S.l[t.n - 1]--; else if (t.kind === 'miss') { if (v === t.n - 1 && S.l[v] < 25) S.l[v]++; }
    else { var mn = Math.min.apply(0, S.l), i = S.l.indexOf(mn); if (S.l[v] > mn + 1) { S.l[v]--; S.l[i]++; } }
    paint();
  }
  document.addEventListener('click', function (e) { var q = e.target.closest('#stage [data-t]'); if (!q || q.disabled || st !== 'ask' || LAB.state().busy) return; var a = q.dataset.t.split(':'); act(a[0], +a[1]); var g = el.querySelector('[data-t="' + q.dataset.t + '"]'); if (g && !g.disabled) g.focus({ preventScroll: true }); });
  var drag = false; function slide(e) { var r = document.getElementById('pbar').getBoundingClientRect(), up = t.kind === 'up', x = (e.clientX - r.left) / r.width * (up ? 160 : 100), p = t.kind === 'off' || t.kind === 'orig' ? 100 - x : up ? x - 100 : x; p = Math.max(0, Math.min(up ? 60 : 100, Math.round(p / 5) * 5)); if (p !== S.p) { S.p = p; note = ''; paint(); } }
  document.addEventListener('pointerdown', function (e) { if (st === 'ask' && !LAB.state().busy && e.target.closest('#pbar')) { drag = true; e.preventDefault(); slide(e); } });
  document.addEventListener('pointermove', function (e) { if (drag && document.getElementById('pbar') && st === 'ask') slide(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { drag = false; }); });

  /* ---------- ניסוחים ---------- */
  function names() { return t && t.kind === 'scale' || cur && cur.kind === 'scale' ? [tr('סוכר', 'Sugar'), tr('קמח', 'Flour')] : [tr('אדומים', 'Red'), tr('כחולים', 'Blue')]; }
  var cur = null;
  function ask(q) {
    cur = q; var k = q.kind, I = bl(), P = pc(q.p);
    if (k === 'of') return '<span>' + tr('כמה הם ', 'What is ') + P + tr(' מ־', ' of ') + q.w + '?</span>' + I; if (k === 'whole') return '<p>' + P + tr(' מהילדים בקייטנה הם ', ' of the children at camp is ') + q.v + tr(' ילדים. כמה ילדים יש בקייטנה?', ' children. How many children are at camp?') + '</p>' + I;
    if (k === 'what') return '<p>' + tr('הבקיעו ' + q.v + ' זריקות מתוך ' + q.w + '. כמה אחוזים הבקיעו?', q.v + ' out of ' + q.w + ' shots went in. What percent went in?') + '</p><span class="ex" dir="ltr">' + I + '%</span>';
    if (k === 'off') return '<p>' + tr('חולצה עולה ' + q.w + ' ₪. יש הנחה של ', 'A shirt costs ' + q.w + '. There is a discount of ') + P + tr('. כמה משלמים?', '. How much do we pay?') + '</p>' + I; if (k === 'up') return '<p>' + tr('כרטיס עלה ' + q.w + ' ₪, והתייקר ב־', 'A ticket cost ' + q.w + ' and went up by ') + P + tr('. כמה הוא עולה עכשיו?', '. What does it cost now?') + '</p>' + I;
    if (k === 'orig') return '<p>' + tr('אחרי הנחה של ', 'After a discount of ') + P + tr(' משלמים ' + (q.w - q.v) + ' ₪. מה היה המחיר לפני ההנחה?', ' we pay ' + (q.w - q.v) + '. What was the price before?') + '</p>' + I;
    if (k === 'share') return '<p>' + tr('יש ' + q.n + ' כדורים, אדומים וכחולים, ביחס של ', 'There are ' + q.n + ' balls, red and blue, in the ratio ') + ex(q.a + ' : ' + q.b) + tr('. כמה ' + (q.find === 'a' ? 'אדומים' : 'כחולים') + '?', '. How many are ' + (q.find === 'a' ? 'red' : 'blue') + '?') + '</p>' + I;
    if (k === 'scale') return '<p>' + tr('על כל ' + q.a + ' כוסות סוכר צריך ' + q.b + ' כוסות קמח. כמה קמח צריך ל־' + q.a * q.u + ' כוסות סוכר?', 'For every ' + q.a + ' cups of sugar we need ' + q.b + ' cups of flour. How much flour for ' + q.a * q.u + ' cups of sugar?') + '</p>' + I;
    return k === 'avg' ? '<p>' + tr('מה הממוצע של ', 'What is the average of ') + ex(q.l.join(', ')) + '?</p>' + I : '<p>' + tr('הממוצע של ' + q.n + ' מספרים הוא ' + q.m + '. ', 'The average of ' + q.n + ' numbers is ' + q.m + '. ') + tr(q.n - 1 + ' מהם: ', q.n - 1 + ' of them: ') + ex(q.l.join(', ')) + tr('. מה המספר החסר?', '. What is the missing number?') + '</p>' + I;
  }
  function pct(q) {   /* הדרך אל p% מ־w */
    var w = q.w, p = q.p; if (p === 50) return tr('50% הם חצי: ', '50% is half: ') + ex(w + DV + '2 = ' + q.v); if (p === 25) return tr('25% הם רבע: ', '25% is a quarter: ') + ex(w + DV + '4 = ' + q.v); if (p === 75) return tr('75% הם שלושה רבעים: ', '75% is three quarters: ') + ex(w + DV + '4 × 3 = ' + q.v);
    return tr('10% הם ', '10% is ') + w / 10 + (p % 10 ? tr(', ו־5% הם ', ' and 5% is ') + w / 20 : '') + '. ' + (p === 10 ? '' : p === 5 ? '' : ex(p + '% = ' + (p >= 10 ? (p >= 20 ? Math.floor(p / 10) + ' × ' : '') + w / 10 : '') + (p % 10 ? ' + ' + w / 20 : '') + ' = ' + q.v));
  }
  function good(q) {
    var k = q.kind, p = q.p, w = q.w, v = q.v, g; function dot(s) { return /[.>]$/.test(s) && !/<\/bdi>$/.test(s) ? s : s + '.'; }
    if (k === 'of') return dot(pct(q).trim()); if (k === 'off') return dot(pct(q).trim()) + tr(' זו ההנחה. משלמים ', ' That is the discount. We pay ') + ex(w + ' − ' + v + ' = ' + q.ans) + '.'; if (k === 'up') return dot(pct(q).trim()) + tr(' זו התוספת. עכשיו ', ' That is the increase. Now ') + ex(w + ' + ' + v + ' = ' + q.ans) + '.';
    if (k === 'whole' || k === 'orig') { var P = k === 'whole' ? p : 100 - p, V = k === 'whole' ? v : w - v; g = gcd(P, 100); return (k === 'orig' ? tr('אחרי ההנחה נשארו ', 'After the discount ') + pc(P) + tr(' מהמחיר. ', ' of the price is left. ') : '') + pc(P) + tr(' הם ', ' is ') + V + (g === P ? '' : tr(', ולכן ', ', so ') + pc(g) + tr(' הם ', ' is ') + ex(V + DV + P / g + ' = ' + V / (P / g))) + '. ' + pc(100) + tr(' הם ', ' is ') + ex(100 / g + ' × ' + V / (P / g) + ' = ' + w) + '.'; }
    if (k === 'what') { g = gcd(v, w); return tr(v + ' מתוך ' + w + ' הם ', v + ' out of ' + w + ' is ') + ex(v / g + '/' + w / g) + tr(', ובמאיות: ', ', and in hundredths: ') + ex(p + '/100 = ' + p + '%') + '.'; }
    if (k === 'share') return tr('ביחד ' + (q.a + q.b) + ' קטעים. בקטע אחד: ', 'There are ' + (q.a + q.b) + ' segments. In one segment: ') + ex(q.n + DV + (q.a + q.b) + ' = ' + q.u) + tr('. ולכן ', '. So ') + ex((q.find === 'a' ? q.a : q.b) + ' × ' + q.u + ' = ' + q.ans) + '.';
    if (k === 'scale') return tr('הסוכר גדל פי ' + q.u + ': ', 'The sugar is ' + q.u + ' times as much: ') + ex(q.a + ' × ' + q.u + ' = ' + q.a * q.u) + tr('. גם הקמח גדל פי ' + q.u + ': ', '. The flour is too: ') + ex(q.b + ' × ' + q.u + ' = ' + q.ans) + '.';
    if (k === 'avg') return ex(q.l.join(' + ') + ' = ' + sum(q.l)) + tr('. מחלקים ב־' + q.n + ': ', '. Divide by ' + q.n + ': ') + ex(sum(q.l) + DV + q.n + ' = ' + q.ans) + '.'; return tr('הסכום של כולם: ', 'The sum of all: ') + ex(q.n + ' × ' + q.m + ' = ' + q.n * q.m) + tr('. מורידים את מה שיש: ', '. Take away what we have: ') + ex(q.n * q.m + ' − ' + sum(q.l) + ' = ' + q.ans) + '.';
  }
  function gcd(a, b) { while (b) { var x = a % b; a = b; b = x; } return a; }
  function hint(q) {
    return ({ of: tr('מתחילים מ־10%: מחלקים ב־10.', 'Start from 10%: divide by 10.'), whole: tr('מוצאים קודם כמה הם 10% או 5%, ומשם ל־100%.', 'First find 10% or 5%, then go to 100%.'), what: tr('איזה חלק זה מהשלם? הופכים אותו למאיות.', 'What part of the whole is it? Turn it into hundredths.'), off: tr('קודם מוצאים כמה כסף יורד, ואז מחסרים.', 'First find how much comes off, then subtract.'), up: tr('קודם מוצאים כמה כסף נוסף, ואז מחברים.', 'First find how much is added, then add.'), orig: tr('כמה אחוזים מהמחיר נשארו אחרי ההנחה?', 'What percent of the price is left after the discount?'), share: tr('כמה קטעים יש ביחד? כמה יש בכל קטע?', 'How many segments are there? How much in each?'), scale: tr('פי כמה גדל הסוכר?', 'How many times more sugar is there?'), avg: tr('מחברים את כולם, ומחלקים במספר המספרים. או מיישרים את העמודות.', 'Add them all and divide by how many there are. Or level the columns.'), miss: tr('כמה צריך להיות הסכום של כל המספרים?', 'What should the sum of all the numbers be?') })[q.kind];
  }
  function why(q, v, bug) {
    var k = q.kind, p = q.p, w = q.w, c = q.w - q.v, s = {
      rest: function () { return tr('זה מה שנשאר, ' + (100 - p) + '%. שאלנו על ' + p + '%.', 'That is what is left, ' + (100 - p) + '%. We asked about ' + p + '%.'); },
      minus: function () { return tr('אחוז הוא לא מספר שמוסיפים או מורידים. הוא חלק מהשלם. מוצאים אותו בפס.', 'A percent is not a number to add or take away. It is a part of the whole. Find it on the bar.'); },
      divide: function () { return k === 'what' ? tr('חילקתם את השלם בחלק. צריך להפך: איזה חלק מהשלם זה?', 'You divided the whole by the part. It is the other way: what part of the whole is it?') : pc(p) + tr(' הוא לא חילוק ב־' + p + '. ב־10% מחלקים ב־10, ומשם ממשיכים.', ' does not mean dividing by ' + p + '. For 10% divide by 10, and go on from there.'); },
      ten: function () { return tr('הספרות נכונות, אבל התשובה גדולה או קטנה פי 10. בודקים מול הפס.', 'The digits are right, but the answer is 10 times too big or too small. Check with the bar.'); },
      back: function () { return tr(q.v + ' הוא כבר החלק, ולא השלם. השלם גדול ממנו.', q.v + ' is already the part, not the whole. The whole is bigger.'); },
      times: function () { return tr('כפלתם ב־' + p + '. קודם מוצאים כמה הם 10%, ואז מגיעים ל־100%.', 'You multiplied by ' + p + '. First find 10%, then get to 100%.'); },
      raw: function () { return tr(q.v + ' הוא מספר הזריקות מתוך ' + w + '. אחוז הוא מתוך 100.', q.v + ' is the number of shots out of ' + w + '. A percent is out of 100.'); },
      restPct: function () { return tr('אלה האחוזים של מה שלא נכנס. שאלנו על מה שכן.', 'That is the percent that missed. We asked about what went in.'); },
      stop: function () { return k === 'orig' ? tr('זה רק הסכום שירד. שאלנו על המחיר המלא.', 'That is only what came off. We asked for the full price.') : k === 'off' ? tr('זו רק ההנחה. עכשיו מורידים אותה מהמחיר.', 'That is only the discount. Now take it off the price.') : tr('זו רק התוספת. עכשיו מוסיפים אותה למחיר.', 'That is only the increase. Now add it to the price.'); },
      dir: function () { return k === 'up' ? tr('התייקר, ולכן המחיר החדש גבוה יותר.', 'The price went up, so the new price is higher.') : k === 'off' ? tr('בהנחה המחיר יורד.', 'With a discount the price goes down.') : tr('לפני ההנחה המחיר היה גבוה יותר.', 'Before the discount the price was higher.'); },
      backOff: function () { return tr('חישבתם ' + p + '% מ־' + c + '. אבל ההנחה חושבה מהמחיר המלא, ולכן ' + c + ' הם ' + (100 - p) + '%.', 'You took ' + p + '% of ' + c + '. But the discount was from the full price, so ' + c + ' is ' + (100 - p) + '%.'); },
      otherShare: function () { return tr('זה המספר של הצבע השני. בודקים על מה שאלו.', 'That is the number for the other colour. Check the question.'); },
      divPart: function () { return tr('חילקתם רק בקטעים של צבע אחד. מחלקים בכל הקטעים ביחד: ', 'You divided by the segments of one colour. Divide by all of them: ') + ex(q.a + ' + ' + q.b + ' = ' + (q.a + q.b)) + '.'; },
      half: function () { return tr('חצי מתאים רק ליחס 1:1. כאן מספר הקטעים שונה.', 'A half fits only the ratio 1:1. Here the segments differ.'); },
      unit: function () { return k === 'scale' ? tr('מצאתם פי כמה גדל המתכון. עכשיו כופלים בזה את הקמח.', 'You found how many times bigger it is. Now multiply the flour by it.') : tr('זה מה שיש בקטע אחד. סופרים כמה קטעים צריך.', 'That is one segment. Count how many segments are needed.'); },
      additive: function () { return tr('הוספתם לשניהם אותו מספר. ביחס כופלים את שניהם באותו מספר: פי ' + q.u + '.', 'You added the same number to both. In a ratio both are multiplied by the same number: ' + q.u + ' times.'); },
      sameAmount: function () { return tr('הסוכר והקמח לא שווים. על כל ' + q.a + ' של סוכר יש ' + q.b + ' של קמח.', 'Sugar and flour are not equal. For every ' + q.a + ' of sugar there are ' + q.b + ' of flour.'); },
      sumOnly: function () { return k === 'avg' ? tr('זה הסכום. עכשיו מחלקים אותו ב־' + q.n + '.', 'That is the sum. Now divide it by ' + q.n + '.') : tr('זה סכום, ולא המספר החסר. מורידים מהסכום הכולל את מה שיש.', 'That is a sum, not the missing number. Take what we have from the total.'); },
      count: function () { return tr('סופרים שוב כמה מספרים יש. מחלקים ב־' + q.n + '.', 'Count the numbers again. Divide by ' + q.n + '.'); },
      middle: function () { return tr('זה האמצע של המספרים. ממוצע מתחשב בכולם: מחברים ומחלקים.', 'That is the middle of the numbers. An average uses all of them: add and divide.'); },
      avgAns: function () { return tr('זה הממוצע עצמו. המספר החסר צריך להשלים את האחרים לממוצע הזה.', 'That is the average itself. The missing number has to bring the others to it.'); },
      knownAvg: function () { return tr('זה הממוצע של המספרים שיש. המספר החסר מביא את כולם ל־' + q.m + '.', 'That is the average of the known numbers. The missing one brings them all to ' + q.m + '.'); }
    }[bug];
    return { t: tr('כמעט!', 'Almost!'), s: s ? s() : tr('הולכים צעד אחר צעד בעזרת הלוח.', 'Go step by step with the board.') };
  }
  function solve(q, done) {
    var me = live, k = q.kind, tm = window.LAB_FAST || 420, fin = function () { if (me !== live) return; note = good(q); paint(); setTimeout(function () { if (me === live) { note = ''; done(); } }, window.LAB_FAST || 3800); }; reset(); note = hint(q); paint();
    (function go() {
      if (me !== live) return; var keep = note;
      if (k === 'avg') { var mx = Math.max.apply(0, S.l); if (mx > Math.min.apply(0, S.l) + 1) act('c', S.l.indexOf(mx)); else return fin(); }
      else if (k === 'miss') { if (S.l[q.n - 1] < q.ans) act('c', q.n - 1); else return fin(); } else if (k === 'share' || k === 'scale') { if (S.u < q.u) act('u', 1); else return fin(); } else if (S.p < q.p) act('p', 5); else return fin();
      note = keep; paint(); setTimeout(go, tm);
    })();
  }
  window.PCTTEXT = { ask: ask, good: good, hint: hint, why: why };
  if (!document.body.dataset.quiet) LAB.start({ key: 'percentLabV1', grade: 6, home: '../grade6-learning/', make: X.make, judge: X.judge, wrong: function (q) { return X.bugs(q)[0]; }, ask: ask, good: good, hint: hint, why: why, draw: draw, solve: solve });
})();
