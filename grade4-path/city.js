/* בונים עיר — כיתה ד׳ (25/12/2026). שכבה מעל shared/path.js, בלי לשנות אותו: המפה מוחלפת בעיר, והשאלות, הכוכבים והרמות נשארים של המנוע.
   · כל תחנה היא מגרש. כל תשובה נכונה ברמה 2 ומעלה היא לבנה (ok2 של המנוע), ו־10 לבנים (הכוכב השני) פותחות את הבנייה.
   · לפני שהבניין עולה פותרים משימת בנייה בנושא התחנה: 8 שכונות (קובעים את מספר התושבים בשלט) ו־6 מגרשים (מציירים מלבן לפי שטח והיקף).
   · הכוכב השלישי מדליק אורות ודגל. הבנייה לא נועלת שום תחנה.
   נשמר ב-city4V1: {v:1, pop:{תחנה:תושבים}, plot:{תחנה:אורך*100+רוחב}}. מספרים בלבד, כדי שהמיזוג בענן ישמור הכול.
   להסרה: למחוק את city.js, city.css, test/city.test.js והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var TR_ = W.TR || { tr: function (h) { return h; }, e: function (x) { return x; } }, tr = TR_.tr, eO = TR_.e;
  var KEY = 'city4V1', GW = 10, GH = 8, BRICKS = 10, POOL = { x: 1, y: 1, w: 3, h: 2 };

  /* ================= חוקים, בלי דף (נבדקים ב-test/city.test.js) ================= */
  var NUM = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'w1'], PLOT = ['g1', 'g2', 'g3', 'g4', 'g5', 'w2'];
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function load(raw) {
    var o = null, s = { v: 1, pop: {}, plot: {} }; try { o = JSON.parse(raw); } catch (e) { }
    if (!isObj(o)) return s;
    NUM.forEach(function (k) { var n = isObj(o.pop) && o.pop[k]; if (n > 0 && n < 1e6 && n % 1 === 0) s.pop[k] = n; });
    PLOT.forEach(function (k) { var n = isObj(o.plot) && o.plot[k], w = Math.floor(n / 100), h = n % 100; if (w >= 1 && w <= GW && h >= 1 && h <= GH) s.plot[k] = n; });
    return s;
  }
  function built(s, id) { return !!(s.pop[id] || s.plot[id]); }
  function total(s) { return Object.keys(s.pop).reduce(function (a, k) { return a + s.pop[k]; }, 0); }
  function count(s) { return Object.keys(s.pop).length + Object.keys(s.plot).length; }

  function fmt(n) { return n.toLocaleString('en-US'); }
  function M(x) { return '<span class="m">' + (typeof x === 'number' ? fmt(x) : x) + '</span>'; }
  var PLACE = [tr('יחידות', 'ones'), tr('עשרות', 'tens'), tr('מאות', 'hundreds'), tr('אלפים', 'thousands'), tr('עשרות אלפים', 'ten thousands'), tr('מאות אלפים', 'hundred thousands')];
  function digits(n) { var a = []; for (var i = 0; i < 6; i++) { a.push(n % 10); n = Math.floor(n / 10); } return a; }   /* יחידות ראשונות */

  /* משימה: {kind:'num', text, hint, target} או {kind:'plot', text, hint, sol:[w,h], judge(w,h) → '' אם נכון, אחרת מה לא מתאים} */
  function make(id, rng, words) {
    rng = rng || Math.random;
    function r(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
    function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var a, b, n, d, k, t, lo;
    function num(target, he, en, hhe, hen) { return { kind: 'num', target: target, text: tr(he, en), hint: tr(hhe, hen) }; }
    function plot(sol, judge, he, en, hhe, hen) { return { kind: 'plot', sol: sol, judge: judge, text: tr(he, en), hint: tr(hhe, hen), pool: id === 'g4' }; }
    function parts() { d = [r(2, 9), r(2, 9), r(2, 9), r(2, 9), r(2, 9)]; d[r(0, 3)] = 0; return mix([0, 1, 2, 3, 4].filter(function (i) { return d[i]; })); }
    function sum() { return d.reduce(function (s, x, i) { return s + x * Math.pow(10, i); }, 0); }
    if (id === 'n1') {
      n = r(1, 3) * 10000 + r(2, 9) * 1000 + r(2, 9) * [1, 10, 100][r(0, 2)];
      return num(n, 'מספר התושבים בשכונה: <b>' + words(n) + '</b>. כתבו אותו בשלט.', 'The number of residents: <b>' + (TR_.num ? TR_.num(n) : n) + '</b>. Write it on the sign.',
        'קודם כותבים כמה אלפים יש, ואחר כך שלוש ספרות. כשחסר משהו, כותבים 0.', 'First write how many thousands there are, then three more digits. When something is missing, write 0.');
    }
    if (id === 'n2') {
      t = parts(); n = sum();
      return num(n, 'במספר התושבים יש ' + t.map(function (i) { return M(d[i]) + ' ' + eO(PLACE[i]); }).join(', ') + '. כתבו אותו בשלט.', 'The number of residents has ' + t.map(function (i) { return M(d[i]) + ' ' + eO(PLACE[i]); }).join(', ') + '. Write it on the sign.',
        'שמים כל ספרה מעל שם המקום שלה. מקום שלא מופיע נשאר 0.', 'Put each digit above the name of its place. A place that is not mentioned stays 0.');
    }
    if (id === 'n3') {
      t = parts(); n = sum(); k = M(t.map(function (i) { return fmt(d[i] * Math.pow(10, i)); }).join(' + '));
      return num(n, 'התושבים הגיעו בקבוצות: ' + k + '. הרכיבו את המספר בשלט.', 'The residents came in groups: ' + k + '. Put the number together on the sign.',
        'מתחילים מהחלק הגדול ביותר. סופרים אפסים כדי לדעת לאיזה מקום כל חלק שייך.', 'Start with the largest part. Count the zeros to see which place each part belongs to.');
    }
    if (id === 'n4') {
      d = mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5); b = rng() < 0.5; t = d.slice().sort(function (x, y) { return b ? y - x : x - y; });
      if (!t[0]) { t[0] = t[1]; t[1] = 0; }
      n = +t.join(''); k = d.join(' , ');
      return num(n, 'מספר התושבים הוא המספר <b>' + (b ? 'הגדול' : 'הקטן') + ' ביותר</b> שבונים מכל הספרות ' + M(k) + ' (כל ספרה פעם אחת, ולא מתחילים ב־0).', 'The number of residents is the <b>' + (b ? 'largest' : 'smallest') + '</b> number you can make from all the digits ' + M(k) + ' (each digit once, and it does not start with 0).',
        b ? 'הספרה הגדולה ביותר הולכת למקום ששווה הכי הרבה, עשרות אלפים.' : 'בעשרות האלפים שמים את הספרה הקטנה ביותר שהיא לא 0. אחריה ממשיכים מהקטנה לגדולה.', b ? 'The largest digit goes in the place that is worth the most, ten thousands.' : 'In the ten thousands place put the smallest digit that is not 0. Then go from small to large.');
    }
    if (id === 'n5') {
      a = r(21, 88) * 1000 + r(1, 9) * 100 + r(11, 99); n = Math.round(a / 1000) * 1000;
      return num(n, 'בשכונה גרים ' + M(a) + ' תושבים. בשלט כותבים את המספר מעוגל <b>לאלף הקרוב</b>.', M(a) + ' residents live here. On the sign, write the number rounded <b>to the nearest thousand</b>.',
        'מסתכלים על ספרת המאות: 5 ומעלה מעגלים למעלה, 4 ומטה מעגלים למטה.', 'Look at the hundreds digit: 5 or more rounds up, 4 or less rounds down.');
    }
    if (id === 'n6') {
      a = r(2000, 5999) * 10; b = r(600, 2999) * 10; n = a + b;
      return num(n, 'בשכונה גרו ' + M(a) + ' תושבים, ונכנסו עוד ' + M(b) + '. כמה תושבים גרים בה עכשיו?', M(a) + ' residents lived here, and ' + M(b) + ' more moved in. How many live here now?',
        'מחברים בטור, מהיחידות שמאלה, וזוכרים להעביר.', 'Add in columns, starting from the ones, and remember to carry.');
    }
    if (id === 'n7') {
      k = rng() < 0.5; a = k ? r(12, 88) : r(121, 889); b = k ? 1000 : 100; n = a * b;
      return num(n, 'בשכונה ' + M(a) + ' רחובות, ובכל רחוב ' + M(b) + ' תושבים. כמה תושבים בשכונה?', 'There are ' + M(a) + ' streets, with ' + M(b) + ' residents on each street. How many residents are there?',
        'כפל ב־' + fmt(b) + ': מוסיפים ' + (k ? 'שלושה' : 'שני') + ' אפסים מימין.', 'Multiplying by ' + fmt(b) + ': add ' + (k ? 'three' : 'two') + ' zeros on the right.');
    }
    if (id === 'w1') {
      a = r(60, 95) * 1000; b = r(5, 20) * 1000; n = 2 * a - b;
      return num(n, 'בשבוע הראשון נכנסו לשכונה ' + M(a) + ' תושבים. בשבוע השני נכנסו ' + M(b) + ' <b>פחות</b>. כמה תושבים נכנסו בשני השבועות יחד?', 'In the first week ' + M(a) + ' residents moved in. In the second week ' + M(b) + ' <b>fewer</b> moved in. How many moved in during both weeks together?',
        'שני שלבים: כמה נכנסו בשבוע השני, ואז מחברים את שני השבועות.', 'Two steps: find how many moved in during the second week, then add the two weeks.');
    }
    /* ---- מגרשים. בתוכנית כל משבצת היא סמ״ר אחד ---- */
    function P(w, h) { return 2 * (w + h); }
    function cm(x) { return M(x) + ' ' + tr('ס״מ', 'cm'); }
    function sq(x) { return M(x) + ' ' + tr('סמ״ר', 'square cm'); }
    function badP(w, h, p) { return P(w, h) === p ? '' : tr('ההיקף של המלבן שלכם הוא ' + cm(P(w, h)) + ', וצריך ' + cm(p) + '.', 'The perimeter of your rectangle is ' + cm(P(w, h)) + '. It needs to be ' + cm(p) + '.'); }
    function badA(w, h, s) { return w * h === s ? '' : tr('השטח של המלבן שלכם הוא ' + sq(w * h) + ', וצריך ' + sq(s) + '.', 'The area of your rectangle is ' + sq(w * h) + '. It needs to be ' + sq(s) + '.'); }
    if (id === 'g1') {
      a = r(4, 10); b = r(3, 7); k = P(a, b);
      return plot([a, b], function (w, h) { return badP(w, h, k); }, 'ציירו מגרש לפארק. <b>ההיקף</b> שלו: ' + cm(k) + '.', 'Draw a plot for the park. Its <b>perimeter</b>: ' + cm(k) + '.',
        'חצי מההיקף הוא אורך ועוד רוחב. כאן אורך ועוד רוחב הם ' + M(k / 2) + '.', 'Half of the perimeter is length plus width. Here length plus width is ' + M(k / 2) + '.');
    }
    if (id === 'g2') {
      b = r(2, 6); a = r(b + 1, 9); n = a * b; k = P(a, b);
      return plot([a, b], function (w, h) { return badA(w, h, n) || badP(w, h, k); }, 'ציירו מגרש לגן המשחקים. <b>השטח</b>: ' + sq(n) + ', <b>וההיקף</b>: ' + cm(k) + '.', 'Draw a plot for the playground. <b>Area</b>: ' + sq(n) + ', and <b>perimeter</b>: ' + cm(k) + '.',
        'חפשו שני מספרים: הכפל שלהם ' + M(n) + ', והחיבור שלהם ' + M(k / 2) + '.', 'Look for two numbers: their product is ' + M(n) + ' and their sum is ' + M(k / 2) + '.');
    }
    if (id === 'g3') {
      a = r(5, 9); b = r(3, 8); n = a * b;
      return plot([a, b], function (w, h) { return badA(w, h, n); }, 'ציירו מגרש כדורגל. <b>השטח</b> שלו: ' + sq(n) + '.', 'Draw a football field. Its <b>area</b>: ' + sq(n) + '.',
        'שטח מלבן = אורך × רוחב. איזה כפל נותן ' + M(n) + '?', 'Area of a rectangle = length × width. Which product gives ' + M(n) + '?');
    }
    if (id === 'g4') {
      a = r(5, 9); b = r(4, 7); n = a * b - 6;
      return plot([a, b], function (w, h) {
        if (w < POOL.x + POOL.w || h < POOL.y + POOL.h) return tr('הבריכה צריכה להיות כולה בתוך המגרש.', 'The whole pool has to be inside the plot.');
        return w * h - 6 === n ? '' : tr('סביב הבריכה יש עכשיו ' + sq(w * h - 6) + ' דשא, וצריך ' + sq(n) + '.', 'There is now ' + sq(w * h - 6) + ' of grass around the pool. It needs to be ' + sq(n) + '.');
      }, 'ציירו מגרש סביב הבריכה הכחולה, כך שיישארו בו ' + sq(n) + ' של <b>דשא</b>. הבריכה לא נספרת כדשא.', 'Draw a plot around the blue pool, so that it has ' + sq(n) + ' of <b>grass</b>. The pool does not count as grass.',
        'שטח הבריכה הוא ' + sq(6) + '. מחברים אותו לדשא ומקבלים את שטח המגרש כולו.', 'The area of the pool is ' + sq(6) + '. Add it to the grass to get the area of the whole plot.');
    }
    if (id === 'g5') {
      t = r(8, 16); lo = Math.floor(t / 2); k = 2 * t; n = lo * (t - lo);
      return plot([t - lo, lo], function (w, h) { return badP(w, h, k) || (w * h === n ? '' : tr('ההיקף נכון, והשטח ' + sq(w * h) + '. יש מלבן עם אותו היקף ושטח גדול יותר.', 'The perimeter is right, and the area is ' + sq(w * h) + '. There is a rectangle with the same perimeter and a larger area.')); },
        'יש לחווה גדר באורך ' + cm(k) + '. ציירו מגרש שזה ההיקף שלו, ו<b>השטח שלו הגדול ביותר</b> שאפשר.', 'The farm has a fence ' + cm(k) + ' long. Draw a plot with that perimeter and <b>the largest area</b> you can.',
        'אורך ועוד רוחב הם ' + M(t) + '. ככל שהמלבן קרוב יותר לריבוע, השטח גדול יותר.', 'Length plus width is ' + M(t) + '. The closer the rectangle is to a square, the larger the area.');
    }
    b = r(2, 5); a = 2 * b; n = a * b;   /* w2 */
    return plot([a, b], function (w, h) { return badA(w, h, n) || (w === 2 * h || h === 2 * w ? '' : tr('השטח נכון. עכשיו צריך שצלע אחת תהיה פי 2 מהשנייה.', 'The area is right. Now one side has to be 2 times the other.')); },
      'ציירו את כיכר העיר. <b>השטח</b>: ' + sq(n) + ', והאורך גדול <b>פי 2</b> מהרוחב.', 'Draw the town square. <b>Area</b>: ' + sq(n) + ', and the length is <b>2 times</b> the width.',
      'נסו רוחב קטן, הכפילו אותו פי 2 כדי לקבל את האורך, ובדקו את השטח.', 'Try a small width, multiply it by 2 to get the length, and check the area.');
  }
  var RULES = { NUM: NUM, PLOT: PLOT, GW: GW, GH: GH, load: load, built: built, total: total, count: count, make: make, digits: digits };
  if (typeof module !== 'undefined' && module.exports) { module.exports = RULES; return; }

  try {
    var path = W.PATH4, root = document.getElementById('app'), T = PathApp._t, ST = COURSE.stations, task = null, jumpTo = null;
    var C = load(read());
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } }
    function stars(id) { var x = path.state().st[id]; return x ? x.stars : [false, false, false]; }
    function ready(id) { return stars(id)[1] && !built(C, id); }
    function idx(id) { return ST.findIndex(function (s) { return s.id === id; }); }

    var NAME = {
      n1: tr('שכונת הגנים', 'Garden District'), n2: tr('שכונת המגדלים', 'Tower District'), n3: tr('שכונת הנמל', 'Harbor District'), n4: tr('שכונת השוק', 'Market District'),
      n5: tr('שכונת הרכבת', 'Station District'), n6: tr('שכונת המדע', 'Science District'), n7: tr('שכונת הרוח', 'Windmill District'), w1: tr('שכונת האצטדיון', 'Stadium District'),
      g1: tr('הפארק', 'The park'), g2: tr('גן המשחקים', 'The playground'), g3: tr('מגרש הכדורגל', 'The football field'), g4: tr('הבריכה', 'The pool'), g5: tr('החווה', 'The farm'), w2: tr('כיכר העיר', 'The town square')
    };

    /* ---------- ציורים (160×110) ---------- */
    var INK = '#2B3A55';
    function box(x, y, w, h, f, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" stroke="' + INK + '" stroke-width="2" ' + (more || '') + '/>'; }
    function shape(d, f) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>'; }
    function wins(x, y, w, h, lit) {   /* חלונות בתוך קיר */
      var s = '', nx = Math.max(1, Math.floor((w - 4) / 11)), ny = Math.max(1, Math.floor((h - 6) / 13)), gx = (w - nx * 6) / (nx + 1);
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) s += '<rect x="' + (x + gx + i * (6 + gx)).toFixed(1) + '" y="' + (y + 6 + j * 13) + '" width="6" height="7" rx="1" fill="' + (lit ? '#FFE27A' : '#BFE3F5') + '"/>';
      return s;
    }
    function house(x, w, h, wall, roof, lit) { return box(x, 98 - h, w, h, wall) + shape('M' + (x - 4) + ' ' + (98 - h) + 'L' + (x + w / 2) + ' ' + (98 - h - 18) + 'L' + (x + w + 4) + ' ' + (98 - h) + 'z', roof) + wins(x, 98 - h, w, h - 4, lit); }
    function tower(x, w, h, wall, lit) { return box(x, 98 - h, w, h, wall) + wins(x, 98 - h, w, h, lit); }
    var ART = {
      n1: function (l) { return house(12, 34, 28, '#FFE9C9', '#D9573F', l) + house(62, 38, 34, '#FFF6E6', '#3E8E6E', l) + house(114, 32, 26, '#FFDCD2', '#8A5AA8', l); },
      n2: function (l) { return tower(14, 32, 62, '#9CC7E8', l) + tower(54, 38, 82, '#F3B66B', l) + tower(100, 28, 54, '#C7B4E6', l) + tower(132, 20, 38, '#A9DDBE', l); },
      n3: function (l) { return '<path d="M0 98V88Q20 80 40 88T80 88V110H0z" fill="#5BB0DC"/>' + shape('M10 84H50L42 95H18z', '#D9573F') + shape('M30 50V82H50z', '#fff') + box(94, 38, 18, 60, '#fff') + '<path d="M95 52h16v10H95zM95 74h16v10H95z" fill="#D9573F"/>' + box(92, 26, 22, 12, l ? '#FFE27A' : '#BFE3F5') + shape('M90 26L103 14L116 26z', '#D9573F') + house(124, 26, 26, '#FFE9C9', '#3E7FA8', l); },
      n4: function (l) { return [['#D9573F', 10], ['#3E8E6E', 60], ['#E09A1F', 110]].map(function (a) { var x = a[1], s = box(x + 3, 66, 34, 32, l ? '#FFF1B8' : '#FFF6E6'); for (var i = 0; i < 4; i++) s += '<path d="M' + (x + i * 10) + ' 50h10v14a5 5 0 0 1-10 0z" fill="' + (i % 2 ? '#fff' : a[0]) + '" stroke="' + INK + '" stroke-width="1.5"/>'; return s + '<circle cx="' + (x + 12) + '" cy="80" r="4" fill="#E8742C"/><circle cx="' + (x + 21) + '" cy="80" r="4" fill="#5DA83A"/><circle cx="' + (x + 30) + '" cy="80" r="4" fill="#C8372D"/>' + box(x + 3, 84, 34, 14, '#B98550'); }).join(''); },
      n5: function (l) { return box(20, 44, 76, 40, '#F1D2A2') + shape('M12 44H104L92 26H24z', '#8A4B3C') + '<circle cx="58" cy="35" r="7" fill="#fff" stroke="' + INK + '" stroke-width="2"/><path d="M58 31v4h3" stroke="' + INK + '" stroke-width="1.5" fill="none"/>' + wins(20, 46, 76, 24, l) + '<path d="M0 100H160" stroke="#6B5B4B" stroke-width="4" stroke-dasharray="4 5"/>' + box(84, 68, 34, 24, '#2F7DA8', 'rx="4"') + box(120, 68, 34, 24, '#D9573F', 'rx="4"') + wins(84, 68, 34, 14, l) + wins(120, 68, 34, 14, l) + '<g fill="' + INK + '"><circle cx="93" cy="94" r="4"/><circle cx="110" cy="94" r="4"/><circle cx="129" cy="94" r="4"/><circle cx="146" cy="94" r="4"/></g>'; },
      n6: function (l) { return shape('M22 60A28 28 0 0 1 78 60z', '#B9C6DA') + shape('M46 34L62 16L70 23L56 40z', '#5B6B8C') + box(22, 60, 56, 38, '#EDF1F7') + wins(22, 62, 56, 32, l) + tower(92, 26, 50, '#8FD0C6', l) + shape('M128 98Q124 48 139 24Q154 48 150 98z', '#fff') + shape('M132 50Q133 36 139 24Q145 36 146 50z', '#D9573F') + '<circle cx="139" cy="64" r="5" fill="' + (l ? '#FFE27A' : '#BFE3F5') + '" stroke="' + INK + '" stroke-width="2"/>'; },
      n7: function (l) { return [[40, 1], [118, .82]].map(function (a) { return '<g transform="translate(' + a[0] + ' 98) scale(' + a[1] + ')">' + shape('M-14 0L-9 -52H9L14 0z', '#FFF6E6') + '<rect x="-4" y="-30" width="8" height="9" fill="' + (l ? '#FFE27A' : '#BFE3F5') + '"/><g class="ct-spin" style="transform-origin:0 -54px">' + [0, 90, 180, 270].map(function (d) { return '<path transform="rotate(' + (d + 20) + ' 0 -54)" d="M-2 -54V-84H7V-60z" fill="#D9573F" stroke="' + INK + '" stroke-width="1.5"/>'; }).join('') + '</g></g>'; }).join('') + house(66, 24, 22, '#FFDCD2', '#3E8E6E', l); },
      w1: function (l) { return '<ellipse cx="80" cy="70" rx="70" ry="30" fill="#D9DEE8" stroke="' + INK + '" stroke-width="2"/><ellipse cx="80" cy="66" rx="58" ry="22" fill="#E8742C" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 4"/><ellipse cx="80" cy="68" rx="40" ry="14" fill="#5DB05A" stroke="#fff" stroke-width="2"/><path d="M80 54v28" stroke="#fff" stroke-width="2"/>' + [14, 146].map(function (x) { return '<path d="M' + x + ' 70V24" stroke="' + INK + '" stroke-width="3"/><rect x="' + (x - 9) + '" y="14" width="18" height="11" rx="2" fill="' + (l ? '#FFE27A' : '#fff') + '" stroke="' + INK + '" stroke-width="2"/>'; }).join(''); }
    };
    var LOT = { g1: ['#8FCF7B', ['🌳', '🌷', '🌳', '🪑']], g2: ['#F3D9A0', ['🎠', '🎈', '🎡']], g3: ['#5DB05A', []], g4: ['#8FCF7B', ['🌴']], g5: ['#C9DE8A', ['🐑', '🐄', '🐓', '🌾']], w2: ['#E6D7C3', ['🌳', '🏮']] };
    /* מגרש במבט מלמעלה, במידות שהילד קבע */
    function lotArt(id, w, h) {
      var u = Math.min(18, 150 / w, 100 / h), X = (160 - w * u) / 2, Y = (110 - h * u) / 2, s = '<g transform="translate(' + X + ' ' + Y + ') scale(' + u / 12 + ')">', W2 = w * 12, H2 = h * 12, L = LOT[id], i, j;
      s += '<rect width="' + W2 + '" height="' + H2 + '" fill="' + L[0] + '"/>';
      for (i = 1; i < w; i++) s += '<path d="M' + i * 12 + ' 0V' + H2 + '" stroke="#fff" stroke-width=".7" opacity=".5"/>';
      for (j = 1; j < h; j++) s += '<path d="M0 ' + j * 12 + 'H' + W2 + '" stroke="#fff" stroke-width=".7" opacity=".5"/>';
      if (id === 'g3') s += '<g fill="none" stroke="#fff" stroke-width="2"><path d="M' + W2 / 2 + ' 0V' + H2 + '"/><circle cx="' + W2 / 2 + '" cy="' + H2 / 2 + '" r="' + Math.min(W2, H2) / 5 + '"/></g><text x="' + W2 / 2 + '" y="' + (H2 / 2 + 4) + '" font-size="11" text-anchor="middle">⚽</text>';
      if (id === 'g4') s += '<rect x="12" y="12" width="36" height="24" rx="4" fill="#4FB3E0" stroke="#fff" stroke-width="2"/>';
      if (id === 'w2') s += '<text x="' + W2 / 2 + '" y="' + (H2 / 2 + 7) + '" font-size="20" text-anchor="middle">⛲</text>';
      for (i = 0; i < w; i++) for (j = 0; j < h; j++) {
        if (!L[1].length || (i * 5 + j * 3) % 4 !== 1 || id === 'g4' && i < 4 && j < 3 || id === 'w2' && Math.abs(i + .5 - w / 2) < 1.6 && Math.abs(j + .5 - h / 2) < 1.6) continue;
        s += '<text x="' + (i * 12 + 6) + '" y="' + (j * 12 + 10) + '" font-size="11" text-anchor="middle">' + L[1][(i + j * 2) % L[1].length] + '</text>';
      }
      return s + '<rect width="' + W2 + '" height="' + H2 + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/></g>';
    }
    function svg(inner, cls) { return '<svg class="' + (cls || 'ct-art') + '" viewBox="0 0 160 110" aria-hidden="true">' + inner + '</svg>'; }
    function buildingArt(id, gold) {
      var p = C.plot[id], s = p ? lotArt(id, Math.floor(p / 100), p % 100) : '<rect y="98" width="160" height="12" fill="#A9D98B"/>' + ART[id](gold);
      return svg(s + (gold ? '<g class="ct-flag"><path d="M8 34V4" stroke="' + INK + '" stroke-width="2"/><path d="M8 4L26 10L8 17z" fill="#F5A300" stroke="' + INK + '" stroke-width="1.5"/></g>' : ''));
    }
    function siteArt(id, st) {   /* מגרש שעוד לא נבנה: לבנים לפי התשובות הנכונות */
      if (st === 'ready') return svg('<rect y="98" width="160" height="12" fill="#D9B77C"/><path d="M52 98V16M52 24H138M52 38L78 24M122 24V46" stroke="#E09A1F" stroke-width="6" fill="none"/><path d="M44 98H60" stroke="' + INK + '" stroke-width="6"/>' + box(108, 46, 28, 14, '#C9684A') + bricks(BRICKS));
      var x = path.state().st[id];
      return svg('<rect y="98" width="160" height="12" fill="' + (st === 'locked' ? '#C9CFD8' : '#D9B77C') + '"/>' + (st === 'locked' ? '' : bricks(x ? x.ok2 : 0)) + '<text x="80" y="' + (st === 'locked' ? 74 : 48) + '" font-size="38" text-anchor="middle">' + (st === 'locked' ? '🔒' : ST[idx(id)].emoji) + '</text>');
    }
    function bricks(n) {
      var s = ''; for (var i = 0; i < BRICKS; i++) { var on = i < n; s += '<rect x="' + (18 + (i % 5) * 25) + '" y="' + (i < 5 ? 83 : 68) + '" width="23" height="13" rx="2" fill="' + (on ? '#C9684A' : 'none') + '" stroke="' + (on ? '#7E3A26' : '#A98B5A') + '" stroke-width="1.5"' + (on ? '' : ' stroke-dasharray="3 3"') + '/>'; } return s;
    }

    /* ---------- העיר במקום המפה ---------- */
    function rank() { var n = count(C); return n < 4 ? tr('עיר חדשה', 'New city') : n < 8 ? tr('עיר צומחת', 'Growing city') : n < 12 ? tr('עיר גדולה', 'Big city') : tr('עיר ענקית', 'Giant city'); }
    function drawCity(map) {
      C = load(read());
      var S = path.state(), cur = T.currentIndex(S, COURSE), wait = ST.filter(function (s) { return ready(s.id); }), h = '';
      var part = { n1: tr('השכונות', 'The neighborhoods'), g1: tr('המגרשים', 'The plots'), w1: tr('מרכז העיר', 'The city center') };
      ST.forEach(function (s, i) {
        if (part[s.id]) h += (i ? '</div>' : '') + '<h2 class="ct-h">' + part[s.id] + '</h2><div class="ct-block">';
        var un = T.isUnlocked(S, COURSE, i), b = built(C, s.id), r = ready(s.id), st = stars(s.id), state = b ? 'built' : r ? 'ready' : un ? 'open' : 'locked';
        var say = { built: tr('נבנה', 'built'), ready: tr('מוכן לבנייה', 'ready to build'), open: tr('פתוח', 'open'), locked: tr('נעול', 'locked') }[state];
        h += '<button type="button" class="ct-lot is-' + state + (i === cur && !wait.length || wait[0] === s ? ' is-now' : '') + '" data-id="' + s.id + '" ' + (r ? 'data-build="' + s.id + '"' : 'data-act="node" data-i="' + i + '"') + ' aria-label="' + (i + 1) + '. ' + eO(s.name) + ', ' + eO(say) + '">' +
          (b ? buildingArt(s.id, st[2]) : siteArt(s.id, state)) + '<b class="ct-n">' + (i + 1) + '</b>' + (r ? '<span class="ct-go">' + tr('🏗️ בונים!', '🏗️ Build!') + '</span>' : '') +
          '<span class="ct-t">' + s.name + '</span><span class="ct-s" aria-hidden="true">' + st.map(function (x) { return x ? '★' : '☆'; }).join('') + '</span></button>';
      });
      map.className = 'pa-map ct-map'; map.removeAttribute('style'); map.innerHTML = h + '</div>';
      var n = count(C), top = root.querySelector('.pa-top-t'), next = root.querySelector('.pa-next');
      top.innerHTML = '<b>🏙️ ' + tr('העיר שלכם', 'Your city') + '</b><span>' + rank() + ' · ' + tr(n + ' מתוך ' + ST.length + ' נבנו', n + ' of ' + ST.length + ' built') + '</span>';
      next.insertAdjacentHTML('beforebegin', '<div class="ct-sign"><small>' + tr('מספר התושבים בעיר', 'Residents in the city') + '</small><b class="m">' + fmt(total(C)) + '</b></div>');
      if (wait.length) {
        next.querySelector('.pa-btn').classList.remove('pa-primary');
        next.insertAdjacentHTML('beforebegin', '<div class="pa-next ct-wait"><span class="pa-next-e">🏗️</span><div class="pa-next-t"><small>' + (wait.length > 1 ? tr(wait.length + ' מגרשים מוכנים לבנייה', wait.length + ' plots are ready to build') : tr('מוכן לבנייה', 'Ready to build')) + '</small><b>' + NAME[wait[0].id] + '</b></div><button type="button" class="pa-btn pa-primary" data-build="' + wait[0].id + '">' + tr('בונים', 'Build') + '</button></div>');
        root.querySelector('.ct-wait .pa-btn').focus({ preventScroll: true });
      }
      var el = jumpTo && map.querySelector('[data-id="' + jumpTo + '"]'); jumpTo = null;
      if (el) { el.classList.add('is-new'); el.scrollIntoView({ block: 'center' }); } else W.scrollTo(0, 0);
    }
    function onEnd(end) {   /* מסך סיום: מה זה הוסיף לעיר */
      var id = root.getAttribute('data-sid'), x = path.state().st[id], act = end.querySelector('.pa-actions'); if (!x || !act || built(C, id)) return;
      end.classList.add('ct-seen');
      if (ready(id)) {
        act.querySelectorAll('.pa-primary').forEach(function (b) { b.classList.remove('pa-primary'); });
        act.insertAdjacentHTML('afterbegin', '<button type="button" class="pa-btn pa-primary" data-build="' + id + '">🏗️ ' + tr('בונים: ' + eO(NAME[id]), 'Build: ' + eO(NAME[id])) + '</button>');
        act.firstChild.focus({ preventScroll: true });
      } else if (x.ok2) act.insertAdjacentHTML('beforebegin', '<p class="ct-br">🧱 ' + tr(x.ok2 + ' מתוך ' + BRICKS + ' לבנים לבנייה', x.ok2 + ' of ' + BRICKS + ' bricks for building') + '</p>');
    }

    /* ---------- משימת הבנייה ---------- */
    function open(id) {
      if (!ready(id)) return;
      task = make(id, Math.random, W.heb || heb); task.id = id; task.miss = 0; task.d = [0, 0, 0, 0, 0, 0]; task.w = 2; task.h = 1;
      root.setAttribute('data-sid', id);
      root.innerHTML = '<div class="pa ct-task"><div class="pa-bar"><button type="button" class="pa-icon" data-c="map" aria-label="' + tr('חזרה לעיר', 'Back to the city') + '">✕</button><div class="pa-bar-t">🏗️ ' + NAME[id] + '</div><span class="pa-bar-sp"></span></div>' +
        '<div class="pa-qcard"><div class="pa-qtext">' + task.text + '</div></div>' + (task.kind === 'num' ? numHTML() : plotHTML()) +
        '<div class="pa-fb" aria-live="polite"></div><div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-c="check">' + tr('בודקים', 'Check') + '</button></div></div>';
      W.scrollTo(0, 0);
      if (task.kind === 'num') paintNum(); else { grid(); paintPlot(); }
    }
    function numHTML() {
      var s = '<div class="ct-board" dir="ltr">';
      for (var i = 5; i >= 0; i--) s += '<div class="ct-col' + (i === 3 ? ' ct-comma' : '') + '" data-p="' + i + '"><button type="button" data-c="up" data-p="' + i + '" aria-label="' + eO(PLACE[i]) + ' +1">▲</button><output>0</output><button type="button" data-c="down" data-p="' + i + '" aria-label="' + eO(PLACE[i]) + ' −1">▼</button><small' + (TR_.en ? '' : ' dir="rtl"') + '>' + PLACE[i] + '</small></div>';
      return s + '</div>';
    }
    function value() { return task.d.reduce(function (s, x, i) { return s + x * Math.pow(10, i); }, 0); }
    function paintNum() {
      var v = value(); root.querySelectorAll('.ct-col').forEach(function (c) { var p = +c.getAttribute('data-p'); c.querySelector('output').textContent = task.d[p]; c.classList.toggle('dim', v < Math.pow(10, p) && p > 0); c.classList.remove('bad'); });
    }
    function plotHTML() {
      var s = '<svg class="ct-grid" viewBox="-14 -20 338 282" role="img" aria-label="' + tr('תוכנית משבצות, 10 על 8', 'Grid plan, 10 by 8') + '"><rect width="320" height="256" fill="#fff"/><rect id="ctR" class="ct-r"/>', i;
      for (i = 0; i <= GW; i++) s += '<path d="M' + i * 32 + ' 0V256" stroke="#B9CBB6"/>';
      for (i = 0; i <= GH; i++) s += '<path d="M0 ' + i * 32 + 'H320" stroke="#B9CBB6"/>';
      if (task.pool) s += '<rect x="32" y="32" width="96" height="64" fill="#4FB3E0" stroke="#1F6E96" stroke-width="3"/>';
      s += '<rect id="ctF" fill="none" stroke="#B4530A" stroke-width="5"/><circle id="ctK" r="11" fill="#B4530A" stroke="#fff" stroke-width="3"/><text id="ctW" y="-6" class="ct-len"/><text id="ctH" class="ct-len"/></svg>';
      function step(k, name) { return '<div class="ct-step"><span>' + name + '</span><button type="button" data-c="' + k + '-" aria-label="' + eO(name) + ' −1">−</button><output id="ctO' + k + '"></output><button type="button" data-c="' + k + '+" aria-label="' + eO(name) + ' +1">+</button></div>'; }
      return '<p class="ct-tip">' + tr('גוררים את הפינה, או משתמשים בכפתורים. כל משבצת היא 1 סמ״ר.', 'Drag the corner, or use the buttons. Each square is 1 square cm.') + '</p>' + s + '<div class="ct-steps">' + step('w', tr('אורך', 'Length')) + step('h', tr('רוחב', 'Width')) + '</div>';
    }
    function grid() {
      var g = root.querySelector('.ct-grid'), on = false;
      function at(e) {
        if (task.over) return; var b = g.getBoundingClientRect(), k = 338 / b.width;
        size(Math.ceil(((e.clientX - b.left) * k - 14) / 32), Math.ceil(((e.clientY - b.top) * k - 20) / 32));
      }
      g.addEventListener('pointerdown', function (e) { on = true; try { g.setPointerCapture(e.pointerId); } catch (x) { } at(e); });
      g.addEventListener('pointermove', function (e) { if (on) at(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { g.addEventListener(n, function () { on = false; }); });
    }
    function size(w, h) { w = Math.max(1, Math.min(GW, w)); h = Math.max(1, Math.min(GH, h)); if (w === task.w && h === task.h) return; task.w = w; task.h = h; paintPlot(); clearFb(); }
    function paintPlot() {
      var q = function (s) { return root.querySelector(s); }, w = task.w * 32, h = task.h * 32;
      ['#ctR', '#ctF'].forEach(function (s) { q(s).setAttribute('width', w); q(s).setAttribute('height', h); });
      q('#ctK').setAttribute('cx', w); q('#ctK').setAttribute('cy', h);
      q('#ctW').setAttribute('x', w / 2); q('#ctW').textContent = task.w; q('#ctH').setAttribute('x', task.w < GW ? w + 20 : w - 16); q('#ctH').setAttribute('y', h / 2 + 6); q('#ctH').textContent = task.h;
      q('#ctOw').textContent = task.w; q('#ctOh').textContent = task.h;
    }
    function clearFb() { var f = root.querySelector('.pa-fb'); if (f) f.innerHTML = ''; }
    function check() {
      var why = '', t = task;
      if (t.kind === 'num') {
        var v = value(); if (v !== t.target) {
          var a = digits(t.target), bad = []; for (var i = 5; i >= 0; i--) if (a[i] !== t.d[i]) bad.push(i);
          why = !v ? tr('עוד לא כתבתם מספר.', 'You have not written a number yet.') : tr('בדקו שוב את הספרה שמעל "' + eO(PLACE[bad[0]]) + '".', 'Check the ' + eO(PLACE[bad[0]]) + ' digit again.');
          if (v) root.querySelector('.ct-col[data-p="' + bad[0] + '"]').classList.add('bad');
        }
      } else why = t.judge(t.w, t.h);
      if (!why) return raise();
      t.miss++;
      var f = root.querySelector('.pa-fb');
      f.innerHTML = '<div class="pa-fb-box pa-fb-try"><b class="pa-fb-h">' + tr('עוד לא. נסו שוב', 'Not yet. Try again') + '</b><div class="pa-why">' + why + '</div>' + (t.miss > 1 ? '<div class="pa-hint">💡 ' + t.hint + '</div>' : '') +
        (t.miss > 2 ? '<button type="button" class="pa-btn pa-ghost" data-c="show">' + tr('👀 הראו לי', '👀 Show me') + '</button>' : '') + '</div>';
      setTimeout(function () { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 30);
    }
    function show() {
      if (task.kind === 'num') { task.d = digits(task.target); paintNum(); } else { task.w = task.sol[0]; task.h = task.sol[1]; paintPlot(); }
      root.querySelector('.pa-fb').innerHTML = '<div class="pa-fb-box pa-fb-try"><b class="pa-fb-h">' + tr('ככה זה נראה. לוחצים על "בודקים" ובונים.', 'This is how it looks. Press "Check" and build.') + '</b><div class="pa-hint">💡 ' + task.hint + '</div></div>';
    }
    function raise() {
      var t = task, id = t.id, before = count(C), r0 = rank(); C = load(read());
      if (t.kind === 'num') C.pop[id] = t.target; else C.plot[id] = t.w * 100 + t.h;
      save(); jumpTo = id;
      var n = count(C), up = n > before && eO(rank()) !== eO(r0), line = t.kind === 'num'
        ? tr('נכנסו ' + M(t.target) + ' תושבים. בעיר גרים עכשיו ' + M(total(C)) + '.', M(t.target) + ' residents moved in. ' + M(total(C)) + ' people live in the city now.')
        : tr('מגרש של ' + M(t.w + ' × ' + t.h) + ': השטח ' + M(t.w * t.h) + ' סמ״ר, וההיקף ' + M(2 * (t.w + t.h)) + ' ס״מ.', 'A ' + M(t.w + ' × ' + t.h) + ' plot: the area is ' + M(t.w * t.h) + ' square cm, and the perimeter is ' + M(2 * (t.w + t.h)) + ' cm.');
      root.innerHTML = '<div class="pa pa-end ct-win"><div class="ct-rise">' + buildingArt(id, stars(id)[2]) + '</div><h2 tabindex="-1">' + (n === ST.length ? tr('העיר הושלמה!', 'The city is complete!') : tr('נבנה: ' + eO(NAME[id]), 'Built: ' + eO(NAME[id]))) + '</h2><p>' + line + '</p>' +
        (up ? '<p class="ct-up">🎉 ' + tr('העיר גדלה! עכשיו היא ' + eO(rank()) + '.', 'Your city grew! It is now a ' + String(eO(rank())).toLowerCase() + '.') + '</p>' : '') +
        '<div class="pa-actions"><button type="button" class="pa-btn pa-primary" data-c="map">🏙️ ' + tr('לעיר', 'To the city') + '</button></div></div>';
      task = null; W.scrollTo(0, 0); root.querySelector('h2').focus({ preventScroll: true });
      if (W.Play && Play.say) try { Play.say(eO(tr('איזו בנייה!', 'Great building!'))); } catch (e) { }
    }

    /* ---------- חיבור ---------- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-build],[data-c]'); if (!b || !root.contains(b)) return;
      if (b.hasAttribute('data-build')) return open(b.getAttribute('data-build'));
      var c = b.getAttribute('data-c'), p = +b.getAttribute('data-p');
      if (c === 'map') { task = null; return path.map(); }
      if (!task) return;
      if (c === 'up' || c === 'down') { task.d[p] = (task.d[p] + (c === 'up' ? 1 : 9)) % 10; paintNum(); clearFb(); }
      else if (c === 'check') check();
      else if (c === 'show') show();
      else size(task.w + (c === 'w+' ? 1 : c === 'w-' ? -1 : 0), task.h + (c === 'h+' ? 1 : c === 'h-' ? -1 : 0));
    });
    function look() {
      var m = root.querySelector('.pa-map:not(.ct-map)'), end = root.querySelector('.pa-end:not(.ct-win):not(.ct-seen)');
      if (m) drawCity(m); else if (end) onEnd(end);
    }
    new MutationObserver(look).observe(root, { childList: true });
    look();
    W.City4 = { rules: RULES, open: open };
  } catch (e) { if (W.console) console.error('city', e); }
})(typeof window === 'undefined' ? globalThis : window);
