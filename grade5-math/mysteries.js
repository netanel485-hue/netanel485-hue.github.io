/* תיקי החקירה — כיתה ה׳: התוכן והחוקים, בלי דף (25/12/2026). המסך: cases.js. בדיקה: test/mysteries.test.js.
   כל תיק = פרק במסלול. כל תחנה בו נותנת רמז אחד, והרמז משתמש בנושא של אותה תחנה.
   בפענוח יש 8 חשודים. צעד רגיל: מסמנים את מי שלא מתאים לרמז (ok(v) אומר מי כן מתאים, ו-v הן העובדות לפי הסדר).
   הצעד האחרון (find) הוא שאלה: איפה החפץ. התשובה הנכונה כתובה ראשונה ב-opts, והמסך מערבב.
   המספרים נבחרו בכוונה: מי שטועה בטעות הנפוצה (משמאל לימין, שוכח לחלק ב־2...) מסמן חשוד לא נכון. */
(function (W) {
  'use strict';
  var tr = (W.TR && W.TR.tr) || function (h) { return h; };
  function val(x) { return !Array.isArray(x) ? x : x.length === 2 ? x[0] / x[1] : x[0] + x[1] / x[2]; }   /* [3,4] = 3/4 · [2,1,4] = 2 1/4 */
  function str(x) { return !Array.isArray(x) ? String(x).replace(/\B(?=(\d{3})+$)/g, String(x).indexOf('.') < 0 ? ',' : '') : x.length === 2 ? x[0] + '/' + x[1] : x[0] + ' ' + x[1] + '/' + x[2]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function s(e, he, en) { return { e: e, n: tr(he, en), v: [].slice.call(arguments, 3) }; }
  function f(e, he, en, show) { return { e: e, n: tr(he, en), show: show || str }; }
  function r1(x) { return Math.round(x * 1000) / 1000; }

  var CASES = [
    { id: 'whole', st: ['n1', 'n2', 'n3', 'n4', 'n5'], e: '🏆', name: tr('הגביע שנעלם', 'The missing trophy'),
      story: tr('הגביע של בית הספר נעלם מהארון! שמונה אנשים עברו שם בבוקר.', 'The school trophy has vanished from its case! Eight people passed by in the morning.'),
      facts: [f('🔑', 'ארונית', 'Locker'), f('👣', 'צעדים', 'Steps')],
      who: [s('🧤', 'השוער', 'The goalkeeper', 36, 1020), s('🏃', 'המאמן', 'The coach', 45, 900), s('📚', 'הספרנית', 'The librarian', 34, 980), s('🍲', 'הטבח', 'The cook', 31, 840),
        s('🎵', 'המורה למוזיקה', 'The music teacher', 27, 790), s('🎨', 'הציירת', 'The painter', 29, 1180), s('🎩', 'הקוסם', 'The magician', 24, 1090), s('🌱', 'הגנן', 'The gardener', 28, 930)],
      clues: [
        { sid: 'n1', t: tr('מספר הארונית קטן מ־4 + 6 × 5', 'The locker number is less than 4 + 6 × 5'), ok: function (v) { return v[0] < 4 + 6 * 5; },
          hint: tr('כפל לפני חיבור: קודם 6 × 5, ואז מוסיפים 4.', 'Multiply before you add: first 6 × 5, then add 4.'), why: tr('4 + 6 × 5 = 4 + 30 = 34. מי שהמספר שלו 34 או יותר יוצא.', '4 + 6 × 5 = 4 + 30 = 34. Anyone with 34 or more is out.') },
        { sid: 'n2', t: tr('מספר הצעדים גדול מ־24 × 35', 'The number of steps is greater than 24 × 35'), ok: function (v) { return v[1] > 24 * 35; },
          hint: tr('מפרקים: 24 × 5 ועוד 24 × 30.', 'Split it: 24 × 5 plus 24 × 30.'), why: tr('120 + 720 = 840. גדול מ־840 זה לא 840 עצמו.', '120 + 720 = 840. Greater than 840 does not include 840 itself.') },
        { sid: 'n3', t: tr('מספר הצעדים קטן מ־13,800 ÷ 12', 'The number of steps is less than 13,800 ÷ 12'), ok: function (v) { return v[1] < 13800 / 12; },
          hint: tr('12 נכנס ב־13 פעם אחת, ונשאר 1. מורידים את ה־8 וממשיכים.', '12 fits into 13 once, and 1 is left. Bring down the 8 and go on.'), why: tr('13,800 ÷ 12 = 1,150. בודקים: 1,150 × 12 = 13,800.', '13,800 ÷ 12 = 1,150. Check: 1,150 × 12 = 13,800.') },
        { sid: 'n4', t: tr('כשמעגלים את מספר הארונית לעשרות, מקבלים 30', 'Rounded to the nearest ten, the locker number is 30'), ok: function (v) { return Math.round(v[0] / 10) * 10 === 30; },
          hint: tr('מסתכלים על ספרת היחידות: 0 עד 4 למטה, 5 עד 9 למעלה.', 'Look at the ones digit: 0 to 4 goes down, 5 to 9 goes up.'), why: tr('המספרים 25 עד 34 מתעגלים ל־30. המספר 24 מתעגל ל־20.', 'The numbers 25 to 34 round to 30. The number 24 rounds to 20.') },
        { sid: 'n5', find: 1, t: tr('הגביע נמצא בחדר שהמספר שלו ראשוני', 'The trophy is in a room with a prime number'), q: tr('באיזה חדר הגביע?', 'Which room is the trophy in?'), opts: ['29', '21', '27', '33'],
          hint: tr('בודקים אם סכום הספרות מתחלק ב־3.', 'Check whether the sum of the digits is divisible by 3.'), why: tr('21, 27 ו־33 מתחלקים ב־3. ל־29 יש רק שני מחלקים: 1 ו־29.', '21, 27 and 33 are divisible by 3. The number 29 has only two divisors: 1 and 29.') }],
      end: tr('הגנן חשב שהגביע הוא עציץ, ושתל בו פרח!', 'The gardener thought the trophy was a flowerpot, and planted a flower in it!') },

    { id: 'frac', st: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'], e: '🍰', name: tr('המתכון הסודי', 'The secret recipe'),
      story: tr('המתכון של עוגת השוקולד נעלם מהמאפייה! על כל שולחן נשארה כוס שתייה.', 'The chocolate cake recipe has vanished from the bakery! A cup was left on every table.'),
      facts: [f('⏱️', 'שעות במאפייה', 'Hours there'), f('🥤', 'שתו מהכוס', 'Drank')],
      who: [s('📮', 'הדוור', 'The mail carrier', [1, 3, 4], [4, 6]), s('🚕', 'נהג המונית', 'The taxi driver', [1, 1, 2], [3, 4]), s('🎻', 'הכנרת', 'The violinist', [2, 1, 6], [3, 5]), s('🔧', 'השרברב', 'The plumber', [2, 1, 2], [7, 9]),
        s('📷', 'הצלמת', 'The photographer', [2, 1, 3], [4, 10]), s('🧵', 'החייט', 'The tailor', [1, 5, 6], [10, 12]), s('🚴', 'רוכב האופניים', 'The cyclist', [2, 5, 6], [8, 12]), s('👓', 'הסבתא', 'The grandmother', [2, 1, 4], [6, 8])],
      clues: [
        { sid: 'f1', t: tr('החשוד היה במאפייה יותר מ־7/4 שעות', 'The suspect was in the bakery for more than 7/4 hours'), ok: function (v) { return val(v[0]) > 7 / 4; },
          hint: tr('כמה פעמים 4 נכנס ב־7, ומה השארית?', 'How many times does 4 fit into 7, and what is left?'), why: tr('7/4 = 1 3/4. מי שהיה 1 3/4 שעות או פחות יוצא.', '7/4 = 1 3/4. Anyone who was there 1 3/4 hours or less is out.') },
        { sid: 'f2', t: tr('את השבר של הכוס אפשר לצמצם', 'The fraction of the cup can be simplified'), ok: function (v) { return gcd(v[1][0], v[1][1]) > 1; },
          hint: tr('מחפשים מספר גדול מ־1 שמחלק גם את המונה וגם את המכנה.', 'Look for a number greater than 1 that divides both the numerator and the denominator.'), why: tr('ל־3 ול־5 אין מחלק משותף גדול מ־1, וגם לא ל־7 ול־9.', '3 and 5 have no common divisor greater than 1, and neither do 7 and 9.') },
        { sid: 'f3', t: tr('החשוד שתה יותר מ־1/2 כוס', 'The suspect drank more than 1/2 of the cup'), ok: function (v) { return val(v[1]) > .5; },
          hint: tr('משווים את המונה לחצי מהמכנה.', 'Compare the numerator with half of the denominator.'), why: tr('חצי מ־10 הוא 5, ולכן 4/10 קטן מ־1/2.', 'Half of 10 is 5, so 4/10 is less than 1/2.') },
        { sid: 'f4', t: tr('החשוד שתה פחות מ־1/2 + 1/3 כוס', 'The suspect drank less than 1/2 + 1/3 of the cup'), ok: function (v) { return val(v[1]) < 5 / 6 - 1e-9; },
          hint: tr('מביאים את שני השברים למכנה 6 ומחברים.', 'Bring both fractions to the denominator 6 and add.'), why: tr('3/6 + 2/6 = 5/6, וגם 10/12 = 5/6. זה שווה, לא פחות.', '3/6 + 2/6 = 5/6, and 10/12 = 5/6 too. That is equal, not less.') },
        { sid: 'f5', t: tr('החשוד היה במאפייה פחות מ־3 − 1/4 שעות', 'The suspect was in the bakery for less than 3 − 1/4 hours'), ok: function (v) { return val(v[0]) < 3 - 1 / 4; },
          hint: tr('כותבים את 3 בתור 2 4/4 ומחסרים.', 'Write 3 as 2 4/4 and subtract.'), why: tr('3 − 1/4 = 2 3/4. השבר 5/6 גדול מ־3/4, ולכן 2 5/6 זה יותר מדי.', '3 − 1/4 = 2 3/4. The fraction 5/6 is greater than 3/4, so 2 5/6 is too much.') },
        { sid: 'f6', find: 1, t: tr('המתכון נמצא 1 1/2 + 2 3/4 מטרים מהדלת', 'The recipe is 1 1/2 + 2 3/4 meters from the door'), q: tr('כמה מטרים מהדלת?', 'How many meters from the door?'), opts: ['4 1/4', '3 1/4', '3 4/6', '4 3/4'],
          hint: tr('שלמים לחוד, שברים לחוד. 1/2 הוא 2/4.', 'Wholes apart, fractions apart. 1/2 is 2/4.'), why: tr('1 + 2 = 3, וגם 2/4 + 3/4 = 5/4 = 1 1/4. ביחד 4 1/4.', '1 + 2 = 3, and 2/4 + 3/4 = 5/4 = 1 1/4. Together 4 1/4.') }],
      end: tr('הסבתא רק רצתה לתקן במתכון שגיאת כתיב!', 'The grandmother only wanted to fix a spelling mistake in the recipe!') },

    { id: 'dec', st: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'], e: '🏅', name: tr('המדליה האבודה', 'The lost medal'),
      story: tr('המדליה של יום הספורט נעלמה! לכל חשוד יש כרטיס תוצאות.', 'The sports day medal has vanished! Every suspect has a results card.'),
      facts: [f('🏃', 'ריצה, שניות', 'Run, seconds'), f('📏', 'קפיצה, מטרים', 'Jump, meters')],
      who: [s('🤹', 'הלהטוטן', 'The juggler', 13.28, 3.1), s('🧑‍🚒', 'הכבאי', 'The firefighter', 12.19, 2.9), s('🧑‍🍳', 'השף', 'The chef', 12.8, 2.75), s('🧑‍🔬', 'המדענית', 'The scientist', 12.65, 2.695),
        s('🧑‍✈️', 'הטייס', 'The pilot', 12.48, 3.2), s('🧑‍🎤', 'הזמרת', 'The singer', 12.9, 3.4), s('🧑‍🚀', 'האסטרונאוטית', 'The astronaut', 13.45, 2.98), s('🤡', 'הליצן', 'The clown', 12.7, 3.05)],
      clues: [
        { sid: 'd1', t: tr('בזמן הריצה, ספרת העשיריות גדולה מ־3', 'In the running time, the tenths digit is greater than 3'), ok: function (v) { return Math.floor(r1(v[0] * 10)) % 10 > 3; },
          hint: tr('ספרת העשיריות היא הראשונה אחרי הנקודה.', 'The tenths digit is the first one after the point.'), why: tr('ב־13.28 ספרת העשיריות היא 2, וב־12.19 היא 1.', 'In 13.28 the tenths digit is 2, and in 12.19 it is 1.') },
        { sid: 'd2', t: tr('הקפיצה ארוכה מ־2 3/4 מטרים', 'The jump is longer than 2 3/4 meters'), ok: function (v) { return v[1] > 2.75; },
          hint: tr('3/4 הם 75 מאיות.', '3/4 is 75 hundredths.'), why: tr('2 3/4 = 2.75. הקפיצה 2.75 שווה ולא ארוכה יותר, ו־2.695 קצרה יותר.', '2 3/4 = 2.75. The jump 2.75 is equal and not longer, and 2.695 is shorter.') },
        { sid: 'd3', t: tr('כשמעגלים את זמן הריצה לשלמים, מקבלים 13', 'Rounded to a whole number, the running time is 13'), ok: function (v) { return Math.round(v[0]) === 13; },
          hint: tr('מסתכלים רק על ספרת העשיריות: 5 ומעלה, למעלה.', 'Look only at the tenths digit: 5 or more goes up.'), why: tr('ב־12.48 ספרת העשיריות היא 4, ולכן מעגלים ל־12.', 'In 12.48 the tenths digit is 4, so it rounds to 12.') },
        { sid: 'd4', t: tr('הקפיצה קצרה מ־4 − 0.65 מטרים', 'The jump is shorter than 4 − 0.65 meters'), ok: function (v) { return v[1] < 4 - .65; },
          hint: tr('כותבים 4.00 ומחסרים נקודה מתחת לנקודה.', 'Write 4.00 and subtract point under point.'), why: tr('4.00 − 0.65 = 3.35, והקפיצה 3.4 היא 3.40, יותר מזה.', '4.00 − 0.65 = 3.35, and the jump 3.4 is 3.40, more than that.') },
        { sid: 'd5', t: tr('זמן הריצה קטן מ־1.34 × 10', 'The running time is less than 1.34 × 10'), ok: function (v) { return v[0] < 13.4; },
          hint: tr('כופלים ב־10: כל ספרה עוברת מקום אחד שמאלה.', 'Multiply by 10: every digit moves one place to the left.'), why: tr('1.34 × 10 = 13.4, והזמן 13.45 גדול מזה.', '1.34 × 10 = 13.4, and the time 13.45 is greater than that.') },
        { sid: 'd6', find: 1, t: tr('המדליה בתא שהמספר שלו הוא 25% מ־80', 'The medal is in the box whose number is 25% of 80'), q: tr('באיזה תא המדליה?', 'Which box is the medal in?'), opts: ['20', '25', '40', '55'],
          hint: tr('25% הם רבע.', '25% is a quarter.'), why: tr('רבע מ־80: 80 ÷ 4 = 20.', 'A quarter of 80: 80 ÷ 4 = 20.') }],
      end: tr('הליצן חשב שהמדליה היא שוקולד עטוף בזהב!', 'The clown thought the medal was chocolate wrapped in gold!') },

    { id: 'geo', st: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], e: '💎', name: tr('היהלום מהמוזיאון', 'The museum diamond'),
      story: tr('היהלום הכחול נעלם מהמוזיאון! לכל חשוד יש דגל משולש, תג ומפה.', 'The blue diamond has vanished from the museum! Every suspect has a triangular flag, a badge and a map.'),
      facts: [f('🚩', 'דגל', 'Flag', function (x) { return x.join('°, ') + '°'; }), f('🏷️', 'תג', 'Badge', function (x) { return SHAPE[x]; }), f('🗺️', 'מפה', 'Map', function (x) { return x + tr(' סמ״ר', ' sq cm'); })],
      who: [s('🧑‍🎨', 'הפסלת', 'The sculptor', [60, 60, 60], 'rect', 48), s('🧑‍🏫', 'המדריך', 'The guide', [90, 50, 40], 'para', 44), s('🧑‍💼', 'המנהלת', 'The manager', [105, 45, 30], 'trap', 46), s('🧑‍🔧', 'החשמלאי', 'The electrician', [130, 25, 25], 'rtrap', 42),
        s('🧭', 'המגלה', 'The explorer', [110, 40, 30], 'para', 60), s('🎭', 'השחקנית', 'The actress', [100, 45, 35], 'rect', 36), s('🧹', 'המנקה', 'The cleaner', [120, 30, 30], 'rhomb', 52), s('💂', 'השומר', 'The guard', [95, 50, 35], 'square', 45)],
      clues: [
        { sid: 'g1', t: tr('בדגל של החשוד יש זווית קהה', 'The suspect’s flag has an obtuse angle'), ok: function (v) { return v[0].some(function (a) { return a > 90; }); },
          hint: tr('זווית קהה גדולה מ־90°.', 'An obtuse angle is greater than 90°.'), why: tr('60° היא זווית חדה, ו־90° היא זווית ישרה. שתיהן לא קהות.', '60° is an acute angle, and 90° is a right angle. Neither is obtuse.') },
        { sid: 'g2', t: tr('לצורה שבתג יש שני זוגות של צלעות מקבילות', 'The shape on the badge has two pairs of parallel sides'), ok: function (v) { return ['para', 'rect', 'rhomb', 'square'].indexOf(v[1]) >= 0; },
          hint: tr('נזכרים במשפחת המרובעים: למי יש רק זוג אחד?', 'Think of the quadrilateral family: which has only one pair?'), why: tr('לטרפז יש רק זוג אחד. מלבן, מעוין וריבוע הם גם מקביליות.', 'A trapezoid has only one pair. Rectangles, rhombuses and squares are parallelograms too.') },
        { sid: 'g4', t: tr('שטח המפה קטן משטח מקבילית שהבסיס שלה 9 ס״מ והגובה אליו 6 ס״מ', 'The map’s area is less than that of a parallelogram with base 9 cm and height 6 cm'), ok: function (v) { return v[2] < 9 * 6; },
          hint: tr('שטח מקבילית: בסיס כפול הגובה אליו.', 'Area of a parallelogram: base times its height.'), why: tr('9 × 6 = 54. מפה של 60 סמ״ר גדולה מדי.', '9 × 6 = 54. A map of 60 sq cm is too big.') },
        { sid: 'g5', t: tr('שטח המפה גדול משטח משולש שהבסיס שלו 10 ס״מ והגובה אליו 8 ס״מ', 'The map’s area is greater than that of a triangle with base 10 cm and height 8 cm'), ok: function (v) { return v[2] > 10 * 8 / 2; },
          hint: tr('לא לשכוח לחלק ב־2.', 'Do not forget to divide by 2.'), why: tr('10 × 8 ÷ 2 = 40. מפה של 36 סמ״ר קטנה מדי.', '10 × 8 ÷ 2 = 40. A map of 36 sq cm is too small.') },
        { sid: 'g6', t: tr('שטח המפה קטן משטח צורה שמורכבת משני מלבנים: 5 על 4 ס״מ, ו־6 על 5 ס״מ', 'The map’s area is less than that of a shape made of two rectangles: 5 by 4 cm, and 6 by 5 cm'), ok: function (v) { return v[2] < 5 * 4 + 6 * 5; },
          hint: tr('מחשבים כל מלבן לחוד, ואז מחברים.', 'Work out each rectangle, then add.'), why: tr('20 + 30 = 50. מפה של 52 סמ״ר גדולה מדי.', '20 + 30 = 50. A map of 52 sq cm is too big.') },
        { sid: 'g3', find: 1, t: tr('במשולש, הבסיס הוא 14 ס״מ ושתי הצלעות האחרות 13 ו־15 ס״מ. הקטע מהקדקוד לבסיס, בזווית ישרה, הוא 12 ס״מ. מספר הכספת הוא הגובה לבסיס', 'In a triangle, the base is 14 cm and the other two sides are 13 and 15 cm. The segment from the vertex to the base, at a right angle, is 12 cm. The safe’s number is the height to the base'), q: tr('מה מספר הכספת?', 'What is the number of the safe?'), opts: ['12', '13', '14', '15'],
          hint: tr('גובה מגיע לבסיס בזווית ישרה.', 'A height meets the base at a right angle.'), why: tr('הגובה הוא הקטע בזווית ישרה: 12 ס״מ. הצלעות 13 ו־15 נטויות.', 'The height is the segment at a right angle: 12 cm. The sides 13 and 15 are slanted.') }],
      end: tr('השומר הכניס את היהלום לכספת כדי לשמור עליו, ושכח לספר!', 'The guard put the diamond in the safe to protect it, and forgot to tell anyone!') },

    { id: 'data', st: ['a1', 'a2', 'w1', 'z1'], e: '🧸', name: tr('הדוב הענק מהיריד', 'The giant fair bear'),
      story: tr('הדוב הענק נעלם מהיריד! החשודים שיחקו בקליעה למטרה.', 'The giant bear has vanished from the fair! The suspects played target games.'),
      facts: [f('🎯', 'נקודות', 'Points', function (x) { return x.join(', '); }), f('🏀', 'קליעות', 'Hits', function (x) { return x[0] + tr(' מתוך ', ' out of ') + x[1]; }), f('💰', 'בארנק', 'Wallet', function (x) { return x + tr(' ש״ח', ' NIS'); })],
      who: [s('🍿', 'מוכר הפופקורן', 'The popcorn seller', [8, 8, 5], [8, 10], 30), s('🎈', 'מוכרת הבלונים', 'The balloon seller', [6, 8, 13], [15, 20], 45), s('🎪', 'מנהל הקרקס', 'The circus boss', [10, 8, 9], [11, 20], 24), s('🎺', 'החצוצרן', 'The trumpeter', [0, 8, 13], [6, 10], 69),
        s('🎟️', 'הכרטיסנית', 'The ticket seller', [6, 8, 10], [10, 20], 30), s('🧁', 'האופה', 'The baker', [4, 9, 11], [12, 25], 45), s('🐴', 'הרוכבת', 'The rider', [0, 12, 12], [9, 15], 69), s('🎠', 'מפעיל הקרוסלה', 'The carousel operator', [7, 7, 10], [14, 20], 30)],
      clues: [
        { sid: 'a1', t: tr('הממוצע של שלוש תוצאות הנקודות הוא 8', 'The average of the three point scores is 8'), ok: function (v) { return sum(v[0]) === 24; },
          hint: tr('ממוצע 8 בשלוש תוצאות: הסכום צריך להיות 24. גם 0 הוא תוצאה.', 'An average of 8 over three scores: the sum must be 24. 0 is a score too.'), why: tr('8 × 3 = 24. מי שהסכום שלו הוא לא 24 יוצא.', '8 × 3 = 24. Anyone whose sum is not 24 is out.') },
        { sid: 'a2', t: tr('השכיחות היחסית של הקליעות גדולה מ־50%', 'The relative frequency of the hits is greater than 50%'), ok: function (v) { return v[1][0] / v[1][1] > .5; },
          hint: tr('50% הם חצי. האם קלעו ביותר מחצי מהזריקות?', '50% is a half. Did they hit more than half of the throws?'), why: tr('10 מתוך 20 זה בדיוק 50%, ו־12 מתוך 25 זה 48%.', '10 out of 20 is exactly 50%, and 12 out of 25 is 48%.') },
        { sid: 'w1', t: tr('החשוד בא עם 100 ש״ח, קנה 4 כרטיסים ב־13 ש״ח כל אחד וכובע ב־18 ש״ח', 'The suspect came with 100 NIS, and bought 4 tickets for 13 NIS each and a hat for 18 NIS'), ok: function (v) { return v[2] === 100 - 4 * 13 - 18; },
          hint: tr('כמה עלו כל הכרטיסים? מוסיפים את הכובע, ומחסרים מ־100.', 'How much did all the tickets cost? Add the hat, and subtract from 100.'), why: tr('4 × 13 = 52, 52 + 18 = 70, 100 − 70 = 30. בארנק צריכים להישאר 30 ש״ח.', '4 × 13 = 52, 52 + 18 = 70, 100 − 70 = 30. There should be 30 NIS left.') },
        { sid: 'z1', find: 1, t: tr('הדוב בדוכן שהמספר שלו הוא 25% מ־60, ועוד 2 × 4.5', 'The bear is at the stall whose number is 25% of 60, plus 2 × 4.5'), q: tr('באיזה דוכן הדוב?', 'Which stall is the bear at?'), opts: ['24', '34', '39', '23'],
          hint: tr('25% הם רבע. מחשבים כל חלק לחוד, ואז מחברים.', '25% is a quarter. Work out each part, then add.'), why: tr('60 ÷ 4 = 15, 2 × 4.5 = 9, 15 + 9 = 24.', '60 ÷ 4 = 15, 2 × 4.5 = 9, 15 + 9 = 24.') }],
      end: tr('מפעיל הקרוסלה נתן לדוב סיבוב, והדוב נרדם!', 'The carousel operator gave the bear a ride, and it fell asleep!') }
  ];
  var SHAPE = { rect: tr('מלבן', 'Rectangle'), para: tr('מקבילית', 'Parallelogram'), trap: tr('טרפז', 'Trapezoid'), rtrap: tr('טרפז ישר זווית', 'Right trapezoid'), rhomb: tr('מעוין', 'Rhombus'), square: tr('ריבוע', 'Square') };

  /* ================= חוקים ================= */
  var MAX_SHOWN = 1;   /* מותר צעד אחד שהתשובה שלו נחשפה. יותר מזה: קוראים את הראיות שוב */
  function found(path, sid) { var x = path && path.st && path.st[sid]; return !!(x && x.stars && x.stars[1]); }
  function left(path, c) { return c.st.filter(function (sid) { return !found(path, sid); }).length; }
  function solved(s, c) { return !!(s && s.solved && s.solved[c.id]); }
  function outs(c, alive, k) { return alive.filter(function (i) { return !c.clues[k].ok(c.who[i].v); }); }
  function load(raw) {
    var o; try { o = JSON.parse(raw); } catch (e) { }
    var s = { v: 1, solved: {} };
    if (o && o.solved && typeof o.solved === 'object' && !Array.isArray(o.solved)) CASES.forEach(function (c) { if (o.solved[c.id] > 0) s.solved[c.id] = +o.solved[c.id]; });
    return s;
  }
  var M = { CASES: CASES, MAX_SHOWN: MAX_SHOWN, val: val, found: found, left: left, solved: solved, outs: outs, load: load };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else W.MYSTERIES = M;
})(typeof window === 'undefined' ? globalThis : window);
