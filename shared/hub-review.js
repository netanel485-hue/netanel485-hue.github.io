/* מתזמן החזרות של המרכזים (כיתות ד׳ ו־ו׳): מתי כל שאלה שנענתה חוזרת.
   חישוב בלבד, בלי מסך ובלי שמירה. המסך והשמירה ב-hub.js, הבדיקות ב-shared/test/hub-review.test.js.

   תיבות (Leitner): תשובה נכונה ביום שבו הגיע הזמן מעלה תיבה, והמרווח גדל. טעות מחזירה לתיבה 0, למחר.
   ילד שידע שאלה כבר בפעם הראשונה מתחיל בתיבה 2 (שבוע), כדי שלא יחזור מחר על מה שהוא יודע.
   תשובה נכונה לפני הזמן, או שנייה באותו יום, לא משנה כלום: רק חזרה אחרי כמה ימים מוכיחה זיכרון.

   כל שאלה נשמרת כמספר אחד: יום התשובה × 10 + (9 פחות התיבה). לכן המיזוג הרגיל של cloud.js, שלוקח את
   המספר הגבוה, בוחר תמיד את התשובה המאוחרת, ובאותו יום את התיבה הנמוכה: טעות לא נמחקת בגלל מכשיר אחר. */
(function (root) {
  'use strict';
  const GAP = [1, 3, 7, 16, 35, 90];                       // ימים עד החזרה הבאה, לפי תיבה
  const FIRST = 2, MAX = 10, PER_TOPIC = 4;
  const enc = (day, box) => day * 10 + 9 - box;
  const box = v => Math.max(0, Math.min(GAP.length - 1, 9 - v % 10));
  const last = v => Math.floor(v / 10);
  const due = v => last(v) + GAP[box(v)];
  /* מספר היום לפי השעון המקומי. שאלה "של מחר" נפתחת כבר בבוקר, ולא בשעה שבה ענו אתמול */
  const day = (ms, off) => Math.floor((ms - (off === undefined ? new Date(ms).getTimezoneOffset() : off) * 6e4) / 864e5);
  const next = (v, ok, today) => !ok ? enc(today, 0) : !v ? enc(today, FIRST) : today < due(v) ? v : enc(today, Math.min(GAP.length - 1, box(v) + 1));
  /* סדר החזרה: קודם טעויות (הישנה קודם), אחר כך התיבה הנמוכה, ובתוכה מה שמחכה הכי הרבה.
     עד PER_TOPIC מכל נושא, כדי שהחזרה תהיה מכמה מקצועות. אם אין מספיק, השאר משלימים.
     list: [{t: נושא, miss: האם טעות, box, due}] */
  function order(list) {
    const s = list.slice().sort((a, b) => (b.miss ? 1 : 0) - (a.miss ? 1 : 0) || (a.miss ? 0 : a.box - b.box) || a.due - b.due), n = {}, now = [], later = [];
    s.forEach(x => { n[x.t] = (n[x.t] || 0) + 1; (n[x.t] <= PER_TOPIC ? now : later).push(x); });
    return now.concat(later);
  }
  const api = { GAP, FIRST, MAX, PER_TOPIC, enc, box, last, due, day, next, order };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HubReview = api;
})(typeof window === 'object' ? window : this);
