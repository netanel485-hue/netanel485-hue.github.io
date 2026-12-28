/* מה פתוח עכשיו לפי לוח השנה (28/12/2026): פרשת השבוע, חגים, מועדים וימי זיכרון. חישוב בלבד, על cal.js, לפי מנהג ארץ ישראל.
   SEASON.open(יום) = מה פתוח היום, החשוב ראשון: [{id, k: 'p' פרשה / 'h' מועד, e סמל, n: [עברית, אנגלית], from, to, sad: יום זיכרון או צום}]
   פרשה פתוחה מיום ראשון עד שבת שבה היא נקראת. מועד פתוח W ימים לפניו ועד סופו. התוכן עצמו ב-moadim/data, ורק מה שיש לו תוכן (HAS) נפתח.
   בדיקות: shared/test/season.test.js (כל הפרשות והתאריכים מול הלוח של hebcal, שנים 5785–5806) */
(function (G) {
  'use strict';
  var C = typeof require === 'function' && typeof module !== 'undefined' ? require('./cal.js') : G.CAL;
  var P = ('bereshit|בראשית|Bereshit|🌍;noach|נח|Noach|🌈;lech|לך לך|Lech Lecha|🐪;vayera|וירא|Vayera|⛺;chayei|חיי שרה|Chayei Sara|💍;toldot|תולדות|Toldot|🍲;vayetzei|ויצא|Vayetzei|🪜;vayishlach|וישלח|Vayishlach|🐑;vayeshev|וישב|Vayeshev|🧥;miketz|מקץ|Miketz|🌾;vayigash|ויגש|Vayigash|🤗;vayechi|ויחי|Vayechi|🙌;' +
    'shemot|שמות|Shemot|🔥;vaera|וארא|Vaera|🐸;bo|בא|Bo|🌑;beshalach|בשלח|Beshalach|🌊;yitro|יתרו|Yitro|⛰️;mishpatim|משפטים|Mishpatim|⚖️;teruma|תרומה|Terumah|🕎;tetzave|תצוה|Tetzaveh|💎;kitisa|כי תשא|Ki Tisa|🙏;vayakhel|ויקהל|Vayakhel|🧵;pekudei|פקודי|Pekudei|☁️;' +
    'vayikra|ויקרא|Vayikra|📣;tzav|צו|Tzav|🪔;shmini|שמיני|Shmini|8️⃣;tazria|תזריע|Tazria|👶;metzora|מצורע|Metzora|🐦;acharei|אחרי מות|Acharei Mot|🐐;kedoshim|קדושים|Kedoshim|🤝;emor|אמור|Emor|📅;behar|בהר|Behar|🌾;bechukotai|בחוקותי|Bechukotai|🌧️;' +
    'bamidbar|במדבר|Bamidbar|🏕️;naso|נשא|Naso|🙌;behaalotcha|בהעלותך|Behaalotcha|🎺;shlach|שלח לך|Shlach|🍇;korach|קורח|Korach|🌋;chukat|חוקת|Chukat|💧;balak|בלק|Balak|🐴;pinchas|פינחס|Pinchas|🕊️;matot|מטות|Matot|🗣️;masei|מסעי|Masei|👣;' +
    'devarim|דברים|Devarim|📖;vaetchanan|ואתחנן|Vaetchanan|👂;ekev|עקב|Ekev|🍯;ree|ראה|Reeh|👀;shoftim|שופטים|Shoftim|⚖️;kitetze|כי תצא|Ki Tetze|🐣;kitavo|כי תבוא|Ki Tavo|🧺;nitzavim|נצבים|Nitzavim|👥;vayelech|וילך|Vayelech|🚶;haazinu|האזינו|Haazinu|🎵').split(';')
    .map(function (x) { x = x.split('|'); return { id: x[0], n: [x[1], x[2]], e: x[3] }; });
  var I = {}; P.forEach(function (p, i) { I[p.id] = i; });
  var PAIRS = ['matot', 'tazria', 'acharei', 'behar'];   /* לפי הסדר: מה מתחבר קודם כשחסרות שבתות עד תשעה באב */

  /* כל השבתות של שנה עברית: {יום השבת: [פרשות]}. שבת של חג לא מופיעה */
  var memo = {};
  function year(y) {
    if (memo[y]) return memo[y];
    var o = {}, D = C.day, sat = function (n) { return n + (6 - C.week(n)); }, rh = D(y, 'tishri', 1);
    function free(n) { var h = C.heb(n); return !(C.heb(n).m === 'nisan' && h.d >= 15 && h.d <= 21) && !(h.m === 'sivan' && h.d === 6) && !(h.m === 'tishri' && (h.d <= 2 || h.d === 10 || h.d >= 15 && h.d <= 22)); }
    function run(a, b) { var L = []; for (var n = sat(a); n <= b; n += 7) if (free(n)) L.push(n); return L; }
    function lay(L, from, to, pairs) { /* פורש את הפרשות על השבתות, ומחבר זוגות כשצריך */
      var cut = to - from + 1 - L.length, join = {}; pairs.forEach(function (p) { if (cut > 0 && I[p] >= from && I[p] < to) { join[I[p]] = 1; cut--; } });
      for (var i = from, k = 0; i <= to && k < L.length; k++) { o[L[k]] = join[i] ? [P[i], P[i + 1]] : [P[i]]; i += join[i] ? 2 : 1; } }
    var t = run(rh, rh + 21); if (t.length > 1) lay(t, I.vayelech, I.haazinu, []); else lay(t, I.haazinu, I.haazinu, []);
    var a = run(rh + 22, D(y, 'nisan', 14)), leap = C.leap(y), end = leap ? a.length - 1 : I.tzav; lay(a, 0, end, ['vayakhel']);
    var av = D(y, 'av', 9), dev = av - (C.week(av) + 1) % 7; lay(run(D(y, 'nisan', 22), dev), end + 1, I.devarim, PAIRS);
    var next = D(y + 1, 'tishri', 1), one = run(next, next + 21).length < 2; lay(run(dev + 1, next - 1), I.vaetchanan, one ? I.vayelech : I.nitzavim, one ? ['nitzavim'] : []);
    return memo[y] = o;
  }
  function parasha(n) { var s = n + 6 - C.week(n); return year(C.heb(s).y)[s] || null; }

  /* [מזהה, סמל, עברית, אנגלית, ימים לפני, אורך, תאריך(שנה), sad] */
  function mv(n, map) { return n + (map[C.week(n)] || 0); }
  var H = [
    ['rosh', '🍎', 'ראש השנה', 'Rosh Hashana', 14, 2, function (y) { return C.day(y, 'tishri', 1); }],
    ['kippur', '🕊️', 'יום הכיפורים', 'Yom Kippur', 7, 1, function (y) { return C.day(y, 'tishri', 10); }],
    ['sukkot', '🌿', 'סוכות', 'Sukkot', 4, 7, function (y) { return C.day(y, 'tishri', 15); }],
    ['simchat', '📜', 'שמחת תורה', 'Simchat Torah', 3, 1, function (y) { return C.day(y, 'tishri', 22); }],
    ['sigd', '⛰️', 'חג הסיגד', 'Sigd', 4, 1, function (y) { return mv(C.day(y, 'heshvan', 29), { 5: -1, 6: -2 }); }],
    ['chanuka', '🕎', 'חנוכה', 'Hanukkah', 7, 8, function (y) { return C.day(y, 'kislev', 25); }],
    ['tevet10', '🧱', 'עשרה בטבת', 'Tenth of Tevet', 3, 1, function (y) { return C.day(y, 'tevet', 10); }, 1],
    ['tubishvat', '🌳', 'ט״ו בשבט', 'Tu BiShvat', 10, 1, function (y) { return C.day(y, 'shevat', 15); }],
    ['purim', '🎭', 'פורים', 'Purim', 13, 2, function (y) { return C.day(y, 'adar', 14); }],
    ['pesach', '🍷', 'פסח', 'Passover', 14, 7, function (y) { return C.day(y, 'nisan', 15); }],
    ['shoah', '🕯️', 'יום הזיכרון לשואה ולגבורה', 'Holocaust Remembrance Day', 3, 1, function (y) { return mv(C.day(y, 'nisan', 27), { 5: -1, 0: 1 }); }, 1],
    ['zikaron', '🇮🇱', 'יום הזיכרון', 'Memorial Day', 3, 1, function (y) { return mv(C.day(y, 'iyar', 5), { 5: -1, 6: -2, 1: 1 }) - 1; }, 1],
    ['atzmaut', '🎆', 'יום העצמאות', 'Independence Day', 6, 1, function (y) { return mv(C.day(y, 'iyar', 5), { 5: -1, 6: -2, 1: 1 }); }],
    ['lag', '🔥', 'ל״ג בעומר', 'Lag BaOmer', 6, 1, function (y) { return C.day(y, 'iyar', 18); }],
    ['yerushalayim', '🏰', 'יום ירושלים', 'Jerusalem Day', 6, 1, function (y) { return C.day(y, 'iyar', 28); }],
    ['shavuot', '🌾', 'שבועות', 'Shavuot', 7, 1, function (y) { return C.day(y, 'sivan', 6); }],
    ['tamuz17', '🧱', 'י״ז בתמוז ובין המצרים', 'Seventeenth of Tammuz', 3, 7, function (y) { return mv(C.day(y, 'tamuz', 17), { 6: 1 }); }, 1],
    ['av9', '🕯️', 'תשעה באב', 'Tisha B’Av', 8, 1, function (y) { return mv(C.day(y, 'av', 9), { 6: 1 }); }, 1]
  ].map(function (x) { return { id: x[0], e: x[1], n: [x[2], x[3]], lead: x[4], len: x[5], at: x[6], sad: !!x[7] }; });

  /* למה כבר יש תוכן. מוסיפים כאן כשמוסיפים קובץ ב-moadim/data */
  var HAS = { p: { from: 'bereshit', to: 'haazinu' }, h: 'rosh kippur sukkot simchat sigd chanuka tevet10 tubishvat purim pesach shoah zikaron atzmaut lag yerushalayim shavuot tamuz17 av9'.split(' ') };
  function has(x) { return x.k === 'h' ? HAS.h.indexOf(x.id) >= 0 : I[x.id] >= I[HAS.p.from] && I[x.id] <= I[HAS.p.to]; }
  function item(k, p, from, to) { return { id: p.id, k: k, e: p.e, n: k === 'p' ? ['פרשת ' + p.n[0], 'Parashat ' + p.n[1]] : p.n, from: from, to: to, sad: !!p.sad }; }
  function open(n, all) {
    var y = C.heb(n).y, L = [], s = n - C.week(n);
    [y, y + 1].forEach(function (q) { H.forEach(function (h) { var a = h.at(q); if (n >= a - h.lead && n < a + h.len) L.push(item('h', h, a - h.lead, a + h.len - 1)); }); });
    L.sort(function (a, b) { return a.to - b.to; }); (parasha(n) || []).forEach(function (p) { L.push(item('p', p, s, s + 6)); });
    return all ? L : L.filter(has);
  }
  /* המועד הבא שעוד לא נפתח, כדי לספר לילד מה מחכה */
  function next(n) { for (var i = 1; i < 400; i++) { var L = open(n + i).filter(function (x) { return x.k === 'h' && x.from === n + i; }); if (L.length) return L[0]; } return null; }
  function find(id) { var h = H.filter(function (x) { return x.id === id; })[0]; return h ? item('h', h, 0, 0) : I[id] >= 0 ? item('p', P[I[id]], 0, 0) : null; }
  function list() { return P.map(function (p) { return item('p', p, 0, 0); }).concat(H.map(function (h) { return item('h', h, 0, 0); })).filter(has); }
  var BK = ['bereshit', 'shemot', 'vayikra', 'bamidbar', 'devarim'];   /* באיזה קובץ נתונים נמצאת כל פרשה */
  function book(id) { return BK.filter(function (b) { return I[b] <= I[id]; }).pop(); }
  var A = { book: book, open: open, next: next, parasha: parasha, find: find, list: list, H: H, P: P };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else G.SEASON = A;
})(this);
