/* כיתה א׳: תרגילי חשבון לדפים להדפסה (25/12/2026). תחנות בפורמט של COURSE: gen(L) → {text,viz,opts,ans,why,steps}. */
(function (G) {
  'use strict';
  var tr = TR.tr;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(a) { return a[ri(0, a.length - 1)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function M(x) { return '<span class="m">' + x + '</span>'; }
  var BOX = '□';
  /* number answer: the other choices are near numbers */
  function N(text, ans, why, viz) {
    var w = mix([ans - 1, ans + 1, ans + 2, ans - 2, ans + 10, ans - 10].filter(function (x) { return x >= 0 && x <= 100; })).slice(0, 3);
    return { text: text, viz: viz || '', opts: mix([ans].concat(w)).map(M), ans: M(ans), why: why, hint: '', steps: [why] };
  }
  function C(text, opts, ans, why, viz) { return { text: text, viz: viz || '', opts: opts, ans: ans, why: why, hint: '', steps: [why] }; }
  function calc(a, op, b) { var r = op === '+' ? a + b : a - b; return N(tr('חשבו: ', 'Calculate: ') + M(a + ' ' + op + ' ' + b + ' = ?'), r, M(a + ' ' + op + ' ' + b + ' = ' + r)); }
  function svg(w, h, x) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + x + '</svg>'; }
  /* rows of five, a gap after ten */
  function dots(n, kind) {
    var x = '', rows = Math.ceil(n / 5);
    for (var i = 0; i < n; i++) {
      var cx = 14 + (i % 5) * 26, r = Math.floor(i / 5), cy = 14 + r * 26 + (r > 1 ? 10 : 0);
      x += kind === 0 ? '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#dbeafe" stroke="#1D4ED8" stroke-width="2"/>'
        : kind === 1 ? '<rect x="' + (cx - 9) + '" y="' + (cy - 9) + '" width="18" height="18" rx="3" fill="#dcfce7" stroke="#15803D" stroke-width="2"/>'
          : '<path d="M' + cx + ' ' + (cy - 11) + 'L' + (cx + 10) + ' ' + (cy + 8) + 'H' + (cx - 10) + 'Z" fill="#fef3c7" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/>';
    }
    return svg(132, 28 + (rows - 1) * 26 + (rows > 2 ? 10 : 0), x);
  }
  var SH = [
    { n: tr('עיגול', 'Circle'), d: [function () { var r = ri(18, 30); return '<circle cx="50" cy="35" r="' + r + '"/>'; }] },
    { n: tr('משולש', 'Triangle'), d: [function () { return '<path d="M' + ri(20, 75) + ' 8L' + ri(80, 95) + ' 62L' + ri(5, 20) + ' 62Z"/>'; }] },
    { n: tr('ריבוע', 'Square'), d: [function () { var s = ri(34, 54), o = one([0, 45]); if (o) s = 38; return '<rect x="' + (50 - s / 2) + '" y="' + (35 - s / 2) + '" width="' + s + '" height="' + s + '" transform="rotate(' + o + ' 50 35)"/>'; }] },
    { n: tr('מלבן', 'Rectangle'), d: [function () { var w = ri(66, 90), h = ri(22, 38); return '<rect x="' + (50 - w / 2) + '" y="' + (35 - h / 2) + '" width="' + w + '" height="' + h + '"/>'; }, function () { var h = ri(52, 64), w = ri(20, 30); return '<rect x="' + (50 - w / 2) + '" y="' + (35 - h / 2) + '" width="' + w + '" height="' + h + '"/>'; }] }
  ];
  var ST = [
    function (a, b) { return [tr('בסל ' + a + ' תפוחים. שמו בסל עוד ' + b + '. כמה תפוחים בסל עכשיו?', 'A basket has ' + a + ' apples. We put in ' + b + ' more. How many apples are in it now?'), '+']; },
    function (a, b) { return [tr('בחצר ' + a + ' ילדים. באו עוד ' + b + ' ילדים. כמה ילדים בחצר עכשיו?', 'There are ' + a + ' children in the yard. ' + b + ' more children came. How many children are there now?'), '+']; },
    function (a, b) { return [tr('יש ' + a + ' כדורים אדומים ו־' + b + ' כדורים כחולים. כמה כדורים יש ביחד?', 'There are ' + a + ' red balls and ' + b + ' blue balls. How many balls are there together?'), '+']; },
    function (a, b) { return [tr('על העץ ' + a + ' ציפורים. ' + b + ' ציפורים עפו. כמה ציפורים נשארו?', 'There are ' + a + ' birds on the tree. ' + b + ' birds flew away. How many birds are left?'), '-']; },
    function (a, b) { return [tr('בקופסה ' + a + ' עוגיות. אכלנו ' + b + ' עוגיות. כמה עוגיות נשארו?', 'A box has ' + a + ' cookies. We ate ' + b + ' cookies. How many cookies are left?'), '-']; },
    function (a, b) { return [tr('היו ' + a + ' בלונים. ' + b + ' בלונים התפוצצו. כמה בלונים נשארו?', 'There were ' + a + ' balloons. ' + b + ' balloons popped. How many balloons are left?'), '-']; }
  ];
  function sub10(L) { var a = ri([0, 4, 6, 8][L], [0, 6, 9, 10][L]), b = ri(1, a - 1); return calc(a, '−', b); }
  var S = [
    { id: 'c', emoji: '🍎', name: tr('סופרים', 'Counting'), gen: function (L) { var n = L === 1 ? ri(4, 10) : L === 2 ? ri(8, 15) : ri(12, 20); return N(tr('כמה יש?', 'How many are there?'), n, tr('יש ' + n, 'There are ' + n), dots(n, ri(0, 2))); } },
    { id: 'nb', emoji: '⏭️', name: tr('לפני ואחרי', 'Before and after'), gen: function (L) {
      var m = [0, 9, 19, 98][L], n = ri(L === 3 ? 21 : 1, m), up = Math.random() < .5, r = up ? n + 1 : n - 1;
      return N(up ? tr('איזה מספר בא אחרי ', 'Which number comes after ') + M(n) + '?' : tr('איזה מספר בא לפני ', 'Which number comes before ') + M(n) + '?', r, up ? tr('אחרי ' + n + ' בא ' + r, r + ' comes after ' + n) : tr('לפני ' + n + ' בא ' + r, r + ' comes before ' + n)); } },
    { id: 'sq', emoji: '🔢', name: tr('המספר החסר בסדרה', 'Missing in the sequence'), gen: function (L) {
      var d = L === 3 ? one([2, 10]) : 1, s = L === 1 ? ri(1, 6) : L === 2 ? ri(7, 16) : d === 10 ? ri(0, 6) * 10 : ri(0, 6) * 2, k = ri(1, 3), a = [0, 1, 2, 3, 4].map(function (i) { return s + i * d; }), r = a[k];
      return N(tr('איזה מספר חסר? ', 'Which number is missing? ') + M(a.map(function (x, i) { return i === k ? BOX : x; }).join(', ')), r, M(a.join(', '))); } },
    { id: 'cmp', emoji: '⚖️', name: tr('מי גדול יותר?', 'Which is greater?'), gen: function (L) {
      var m = [0, 10, 20, 99][L], a = ri(L === 3 ? 11 : 1, m), b; do { b = ri(L === 3 ? 11 : 1, m); } while (b === a);
      var big = Math.random() < .6, r = big ? Math.max(a, b) : Math.min(a, b), lo = Math.min(a, b), hi = Math.max(a, b), w = M(a) + tr(' או ', ' or ') + M(b) + '?';
      return C(big ? tr('איזה מספר גדול יותר: ', 'Which number is greater: ') + w : tr('איזה מספר קטן יותר: ', 'Which number is smaller: ') + w, [M(a), M(b)], M(r), tr(M(hi) + ' גדול מ־' + M(lo), M(hi) + ' is greater than ' + M(lo))); } },
    { id: 'a10', emoji: '➕', name: tr('חיבור עד 10', 'Adding up to 10'), gen: function (L) { var r = ri([0, 3, 5, 8][L], [0, 6, 9, 10][L]), a = ri(1, r - 1); return calc(a, '+', r - a); } },
    { id: 's10', emoji: '➖', name: tr('חיסור עד 10', 'Subtracting up to 10'), gen: sub10 },
    { id: 'a20', emoji: '➕', name: tr('חיבור עד 20', 'Adding up to 20'), gen: function (L) { var a, b; if (L === 1) { a = ri(10, 16); b = ri(1, 19 - a); } else if (L === 2) { a = ri(2, 9); b = a + one([0, 1]); b = Math.min(b, 9); } else { a = ri(5, 9); b = ri(11 - a, 9); } return calc(a, '+', b); } },
    { id: 's20', emoji: '➖', name: tr('חיסור עד 20', 'Subtracting up to 20'), gen: function (L) { var a, b; if (L < 3) { a = ri(12, 19); b = L === 1 ? ri(1, a - 10) : 10; if (L === 2 && Math.random() < .6) b = ri(1, a - 10); } else { a = ri(11, 17); b = ri(a - 9, 9); } return calc(a, '−', b); } },
    { id: 'ms', emoji: '🧩', name: tr('המספר החסר', 'The missing number'), gen: function (L) {
      var r = L === 1 ? ri(3, 6) : L === 2 ? ri(6, 10) : 10, a = ri(1, r - 1), b = r - a, f = Math.random() < .5;
      return N(tr('איזה מספר חסר? ', 'Which number is missing? ') + M(f ? a + ' + ' + BOX + ' = ' + r : BOX + ' + ' + b + ' = ' + r), f ? b : a, M(a + ' + ' + b + ' = ' + r)); } },
    { id: 'tn', emoji: '🔟', name: tr('עשרות עד 100', 'Tens up to 100'), gen: function (L) {
      var a, b; if (L === 1) { a = ri(1, 8); b = ri(1, 9 - a); return calc(a * 10, '+', b * 10); }
      if (L === 2) { a = ri(1, 9); b = ri(1, 9); return calc(a * 10, '+', b); }
      a = ri(3, 9); b = ri(1, a - 1); return calc(a * 10, '−', b * 10); } },
    { id: 'sh', emoji: '🔷', name: tr('צורות', 'Shapes'), gen: function () { var s = one(SH); return C(tr('איזו צורה זאת?', 'Which shape is this?'), SH.map(function (x) { return x.n; }), s.n, s.n, svg(100, 70, '<g fill="#dbeafe" stroke="#1D4ED8" stroke-width="2.5" stroke-linejoin="round">' + one(s.d)() + '</g>')); } },
    { id: 'len', emoji: '📏', name: tr('מודדים אורך', 'Measuring length'), gen: function (L) {
      var n = ri([0, 2, 4, 6][L], [0, 5, 8, 10][L]), x = '', i; for (i = 0; i < 11; i++) x += '<rect x="' + (2 + i * 18) + '" y="24" width="18" height="18" fill="#fff" stroke="#94a3b8"/>';
      var s = ri(0, 11 - n); x += '<path d="M' + (2 + s * 18) + ' 14H' + (2 + (s + n) * 18) + '" stroke="#C2410C" stroke-width="6"/><path d="M' + (2 + s * 18) + ' 6V24M' + (2 + (s + n) * 18) + ' 6V24" stroke="#C2410C" stroke-width="2"/>';
      return N(tr('כמה משבצות אורך הקו?', 'How many squares long is the line?'), n, tr('אורך הקו: ' + n + ' משבצות', 'The line is ' + n + ' squares long'), svg(202, 44, x)); } },
    { id: 'st', emoji: '📖', name: tr('סיפורי חשבון', 'Math stories'), gen: function (L) {
      var t = one(ST), k = t(5, 3)[1], r = L === 1 ? ri(5, 8) : L === 2 ? ri(7, 10) : ri(11, 18), a, b;
      if (k === '+') { b = L === 3 ? ri(2, r - 10 > 1 ? r - 10 : 2) : ri(2, r - 2); a = r - b; } else { a = r; b = L === 3 ? ri(2, Math.max(2, r - 10)) : ri(2, r - 2); }
      var v = k === '+' ? a + b : a - b; return N(t(a, b)[0], v, M(a + ' ' + (k === '+' ? '+' : '−') + ' ' + b + ' = ' + v)); } }
  ];
  G.COURSE = { id: 'g1', title: tr('חשבון, כיתה א׳', 'Math, grade 1'), stations: S };
})(typeof window !== 'undefined' ? window : globalThis);
