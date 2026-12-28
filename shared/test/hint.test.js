/* node --test shared/test/hint.test.js */
const test = require('node:test'), A = require('node:assert'), H = require('../hint.js');
const k = (t, p, a) => (H.find(t, p, a) || {}).k, f = (t, p, a) => (H.fact(t, p, a) || {}).k, g = (t, r) => (H.guide(t, r) || {}).k;
test('טעויות חשבון מזוהות לפי מה שהילד בחר', () => {
  A.equal(k('47 + 38 = ?', '75', '85'), 'carry');
  A.equal(k('332 - 198 = ?', '144', '134'), 'borrow');
  A.equal(k('5024 - 626 = ?', '5602', '4398'), 'flip');
  A.equal(k('7 × 8 = ?', '48', '56'), 'group');
  A.equal(k('24 + 4 × 8 = ?', '224', '56'), 'order');
  A.equal(k('(10 + 10) × 4 = ?', '50', '80'), 'brackets');
  A.equal(k('59 × 73 = ?', '590', '4307'), 'zero');
  A.equal(k('1/2 + 1/3 = ?', '2/5', '5/6'), 'dens');
  A.equal(k('□ + 80 = 200', '280', '120'), 'missing');
  A.equal(k('כל שק שוקל 6 ק״ג. כמה שוקלים 5 שקים?', '11', '30'), 'word+');
});
test('שתי טעויות שנותנות אותה תשובה: לא מנחשים', () => {
  A.equal(k('32 - 17 = ?', '25', '15'), 'regroup');         /* גם "קטן מגדול" וגם "שכחתי שנשאר פחות": אומרים רק את המשותף */
  A.equal(k('2 × 2 = ?', '5', '4'), undefined);
});
test('תשובה נכונה, או תשובה במילים: אין זיהוי', () => { A.equal(k('2 + 3 = ?', '5', '5'), undefined); A.equal(k('מי מלך?', 'שאול', 'דוד'), undefined); });
test('מה שבטוח גם בלי לדעת למה', () => {
  A.equal(f('57 + 26 = ?', '38', '83'), 'swap'); A.equal(f('30 × 20 = ?', '60', '600'), 'place'); A.equal(f('23 × 10 = ?', '23', '230'), 'copy');
  A.equal(f('מפה: כמה במציאות?', '3 מ׳', '30 ס״מ'), undefined);
});
test('שאלות של מילים: רק מה שכתוב בשאלה', () => {
  A.equal(g('למה ברח יונה?'), 'why'); A.equal(g('מי אמר למי: "קום"?'), 'who'); A.equal(g('איזה משפט לא נכון?'), 'not');
  A.equal(g('מדוע נבחרו פרות שלא עלה עליהן עול?'), 'why'); A.equal(g('מי אני? יש לי 4 צלעות'), undefined); A.equal(g('מה פירוש המילה?'), undefined); A.equal(g('מה פירוש המילה?', true), 'read');
});
test('כתיבה באנגלית: איפה המילה שונה, בלי לומר אותה', () => {
  for (const [a, b, c] of [['aplle', 'apple', 'letter'], ['aple', 'apple', 'miss'], ['applle', 'apple', 'extra'], ['no', 'on', 'mix']]) { const r = H.spell(a, b); A.equal(r.k, c); A.ok(!r.t[0].includes(b)); }
});
test('השלבים: בלי זיהוי אומרים זאת, ובמקום דוגמה מורידים תשובה', () => {
  const L = H.plan({ text: 'מה פירוש המילה?', pick: 'א', ans: 'ב', lang: 'he', out: () => true });
  A.match(L[0][1], /קשה לדעת/); A.equal(L[1][2], 'out'); A.equal(L.length, 2);
  A.equal(H.plan({ text: '47 + 38 = ?', pick: '75', ans: '85', hint: 'רמז', example: () => ({ q: '1', steps: ['2'] }) }).map(x => x[2]).join(), 'carry,hint,example');
});
