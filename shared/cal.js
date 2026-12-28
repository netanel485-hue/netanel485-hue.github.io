/* לוח השנה העברי (28/12/2026): חישוב בלבד, בלי מסך, בלי רשת ובלי שמירה. נטען עם כוכב הכיתה (play.js).
   יום = מספר הימים מאז 1/1/1970 לפי השעון המקומי של המכשיר. CAL.today() · CAL.heb(יום) = {y, m, d} · CAL.day(שנה, חודש, יום בחודש) הפוך.
   חודש הוא שם: tishri heshvan kislev tevet shevat adar1 adar nisan iyar sivan tamuz av elul. בשנה פשוטה יש רק adar.
   CAL.rest(יום): 'shabbat' או 'yomtov' (לפי מנהג ארץ ישראל). בימים האלה לא לומדים באתר, והם לא שוברים רצף. */
(function (G) {
  'use strict';
  var ORDER = ['tishri', 'heshvan', 'kislev', 'tevet', 'shevat', 'adar1', 'adar', 'nisan', 'iyar', 'sivan', 'tamuz', 'av', 'elul'];
  var YT = { tishri: [1, 2, 10, 15, 22], nisan: [15, 21], sivan: [6] };
  function leap(y) { return (7 * y + 1) % 19 < 7; }
  /* כמה ימים מתחילת הלוח ועד ראש השנה, כולל הדחיות */
  function lapse(y) { var m = Math.floor((235 * y - 234) / 19), p = 12084 + 13753 * m, d = 29 * m + Math.floor(p / 25920); return (3 * (d + 1)) % 7 < 3 ? d + 1 : d; }
  function ny(y) { var a = lapse(y - 1), b = lapse(y), c = lapse(y + 1); return b - 2092590 + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0); }
  function months(y) {
    var n = ny(y + 1) - ny(y);
    return ORDER.filter(function (m) { return m !== 'adar1' || leap(y); }).map(function (m, i) {
      return [m, m === 'heshvan' ? (n % 10 === 5 ? 30 : 29) : m === 'kislev' ? (n % 10 === 3 ? 29 : 30) : m === 'adar1' ? 30 : m === 'adar' ? 29 : /^(tishri|shevat|nisan|sivan|av)$/.test(m) ? 30 : 29];
    });
  }
  function heb(n) {
    var y = Math.floor((n + 2092590) / 365.2468) + 1; while (ny(y) > n) y--; while (ny(y + 1) <= n) y++;
    for (var k = n - ny(y), L = months(y), i = 0; k >= L[i][1]; i++) k -= L[i][1];
    return { y: y, m: L[i][0], d: k + 1 };
  }
  function day(y, m, d) { var n = ny(y), L = months(y); for (var i = 0; i < L.length; i++) { if (L[i][0] === m) return n + d - 1; n += L[i][1]; } return null; }
  function today(t) { t = t || new Date(); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); }
  function week(n) { return ((n + 4) % 7 + 7) % 7; }   /* 0 = יום ראשון, 6 = שבת */
  function rest(n) { if (week(n) === 6) return 'shabbat'; var h = heb(n); return (YT[h.m] || []).indexOf(h.d) >= 0 ? 'yomtov' : ''; }
  var A = { heb: heb, day: day, today: today, week: week, rest: rest, leap: leap };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else G.CAL = A;
})(this);
