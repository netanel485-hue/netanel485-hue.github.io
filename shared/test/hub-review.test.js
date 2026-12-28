/* מתזמן החזרות (shared/hub-review.js) והמיזוג שלו בין מכשירים, עם פונקציית המיזוג האמיתית של cloud.js.
   הרצה: node shared/test/hub-review.test.js */
'use strict';
const fs = require('fs'), path = require('path'), R = require('../hub-review.js');
let n = 0, bad = 0;
const is = (a, e, m) => { n++; if (JSON.stringify(a) !== JSON.stringify(e)) { bad++; console.log('✗', m, 'יצא', JSON.stringify(a), 'צריך', JSON.stringify(e)); } };
const D = 20000;

/* תיבות ומרווחים */
let v = R.next(undefined, true, D); is([R.box(v), R.due(v)], [2, D + 7], 'נכון בפעם הראשונה: חוזרת בעוד שבוע');
v = R.next(undefined, false, D); is([R.box(v), R.due(v)], [0, D + 1], 'טעות: חוזרת מחר');
is(R.next(v, true, D), v, 'נכון באותו יום אחרי טעות: עדיין חוזרת מחר');
const days = []; for (let d = D + 1, i = 0; i < 7; i++) { v = R.next(v, true, d); days.push(R.due(v) - d); d = R.due(v); }
is(days, [3, 7, 16, 35, 90, 90, 90], 'כל הצלחה בזמן מגדילה את המרווח, עד 90 ימים');
is([R.box(R.next(v, false, D + 500)), R.due(R.next(v, false, D + 500))], [0, D + 501], 'טעות מחזירה להתחלה מכל תיבה');
const w = R.enc(D, 2); is([R.next(w, true, D + 6) === w, R.box(R.next(w, true, D + 7)), R.box(R.next(w, true, D + 60))], [true, 3, 3], 'לפני הזמן לא מתקדמים, בזמן או באיחור כן');
for (let b = 0; b < R.GAP.length; b++) is([R.box(R.enc(D, b)), R.last(R.enc(D, b))], [b, D], 'שמירה וקריאה של תיבה ' + b);

/* יום מקומי: מה שנענה בערב נפתח למחרת בבוקר */
const il = s => R.day(Date.parse(s + '+02:00'), -120);
is([il('2026-12-29T07:00') - il('2026-12-28T22:30'), il('2026-12-29T00:10') - il('2026-12-28T23:50'), il('2026-12-28T00:10') - il('2026-12-28T23:50')], [1, 1, 0], 'היום מתחלף בחצות לפי השעון המקומי');

/* סדר */
const q = (t, box, due, miss) => ({ t, box, due, miss });
is(R.order([q('a', 3, 1), q('a', 0, 5), q('b', 2, 2), q('b', 2, 1), q('c', undefined, 9, 'm')]).map(x => [x.t, x.due]), [['c', 9], ['a', 5], ['b', 1], ['b', 2], ['a', 1]], 'קודם טעויות, אחר כך התיבה הנמוכה ומה שמחכה הכי הרבה');
const many = R.order([...Array(12)].map((_, i) => q('a', 0, i)).concat([...Array(3)].map((_, i) => q('b', 4, i)))).slice(0, R.MAX).map(x => x.t).join('');
is(many, 'aaaabbbaaa', 'עד 4 מנושא אחד, ומשלימים ל־10 כשאין אחרים'); is(R.order([]), [], 'רשימה ריקה');

/* מיזוג בין מכשירים */
const src = fs.readFileSync(path.join(__dirname, '../cloud.js'), 'utf8'), from = src.indexOf('const isObj'), to = src.indexOf('/* איזה פרופיל פעיל');
if (from < 0 || to < from) throw new Error('cloud.js השתנה: לעדכן את הבדיקה');
const merge = new Function(src.slice(from, to) + 'return merge;')();
const K = 'hub4ProgV1:p1:srs', S = (done, t) => JSON.stringify({ done, t }), both = (a, b) => { const x = JSON.parse(merge(K, a, b)), y = JSON.parse(merge(K, b, a)); const f = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort()) : v); is(f(x), f(y), 'המיזוג לא תלוי בסדר'); return x; };
is(both(S(D, { t1: { a: R.enc(D, 2) } }), S(D - 1, { t1: { b: R.enc(D, 0) }, 'm:x': { 'g.1': R.enc(D, 1) } })), { done: D, t: { t1: { a: R.enc(D, 2), b: R.enc(D, 0) }, 'm:x': { 'g.1': R.enc(D, 1) } } }, 'שני מכשירים: שום שאלה לא הולכת לאיבוד');
is(R.box(both(S(0, { t: { a: R.enc(D, 4) } }), S(0, { t: { a: R.enc(D + 1, 0) } })).t.t.a), 0, 'טעות מאוחרת גוברת על הצלחה ישנה');
is(R.box(both(S(0, { t: { a: R.enc(D, 0) } }), S(0, { t: { a: R.enc(D + 1, 1) } })).t.t.a), 1, 'הצלחה מאוחרת גוברת על טעות ישנה');
is(R.box(both(S(0, { t: { a: R.enc(D, 3) } }), S(0, { t: { a: R.enc(D, 0) } })).t.t.a), 0, 'אותו יום: הטעות נשארת');
console.log(bad ? bad + ' כשלים' : `✓ ${n} בדיקות`); process.exit(bad ? 1 : 0);
