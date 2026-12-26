/* LABINFO — שמות הנושאים והטעויות של המעבדות, במקום אחד (26/12/2026). נטען במעבדה עצמה וגם בדף ההורים.
   לכל מעבדה, לפי מפתח השמירה שלה: grade, name, icon, url, topics:{מזהה:[עברית,אנגלית]}, bugs:{מזהה:[שם,אנגלית,מה עושים בבית,אנגלית]}.
   השמירה: {v:1, stars:{g2:{נושא:0..5}}, bugs:{מזהה:{n:כמה פעמים קרה, ok:כמה שאלות דומות נפתרו אחר כך}}}. אובייקטים ומספרים בלבד. */
window.LABINFO = {
  tensLabV1: {
    grade: 2, icon: '🧱', url: 'tens-lab/', name: ['סדנת העשרות', 'Tens workshop'],
    topics: { build: ['בונים מספר', 'Build a number'], add: ['חיבור', 'Add'], sub: ['חיסור', 'Subtract'], fox: ['בודקים את השועל', 'Check the fox'] },
    bugs: {
      rev: ['מחליפים בין עשרות ליחידות', 'Swaps tens and ones', 'שואלים: בעשרים ושלוש, איזו ספרה אומרת כמה עשרות?', 'Ask: in twenty-three, which digit tells how many tens?'],
      concat: ['כותבים את העשרות ואת היחידות זו ליד זו, גם כשיש יותר מ־9 יחידות', 'Writes tens and ones side by side, even with more than 9 ones', 'סופרים 14 כפתורים, שמים 10 מהם בכוס, ורואים שנוספה עשרת.', 'Count 14 buttons, put 10 of them in a cup, and see one more ten.'],
      sum: ['מחברים את מספר העשרות עם מספר היחידות', 'Adds the number of tens to the number of ones', 'סופרים ביחד בקול: 10, 20, 30, ואז 31, 32, 33.', 'Count aloud together: 10, 20, 30, then 31, 32, 33.'],
      noCarry: ['שוכחים את העשרת החדשה בחיבור', 'Forgets the new ten when adding', 'לפני שכותבים תשובה שואלים: היחידות עברו את 10?', 'Before writing the answer, ask: did the ones pass 10?'],
      extraTen: ['מוסיפים עשרת גם כשלא נוצרה', 'Adds a ten that was not made', 'מחברים קודם רק את היחידות, ובודקים אם הגיעו ל־10.', 'Add only the ones first, and check if they reached 10.'],
      place: ['מחברים יחידות לעשרות', 'Adds ones to tens', 'אומרים את המספר בקול: 5 הוא חמש יחידות, לא חמש עשרות.', 'Say it aloud: 5 is five ones, not five tens.'],
      flip: ['מחסרים את הספרה הקטנה מהגדולה, בלי לפרוט עשרת', 'Takes the smaller digit from the larger one, without breaking a ten', 'משחקים בכסף: יש 4 מטבעות של 10 ו־2 של שקל. איך משלמים 7 שקלים?', 'Play with coins: four 10s and two 1s. How do you pay 7?'],
      noLower: ['פורטים עשרת, ושוכחים שנשארה עשרת אחת פחות', 'Breaks a ten and forgets there is one ten fewer', 'מיד אחרי הפריטה אומרים בקול כמה עשרות נשארו.', 'Right after breaking a ten, say aloud how many tens are left.'],
      lostTen: ['מורידים עשרת אחת יותר מדי', 'Takes away one ten too many', 'בודקים בחיבור: התשובה ועוד מה שהורדנו צריכים לתת את המספר הראשון.', 'Check by adding: the answer plus what was taken gives the first number.'],
      op: ['מתבלבלים בין חיבור לחיסור', 'Mixes up adding and subtracting', 'לפני שפותרים, אומרים בקול אם התשובה תהיה גדולה יותר או קטנה יותר.', 'Before solving, say if the answer will be bigger or smaller.']
    }
  },
  tilesLabV1: {
    grade: 3, icon: '🟧', url: 'tiles-lab/', name: ['כפל באריחים', 'Tile lab'],
    topics: { split: ['מפרקים', 'Split'], div: ['חילוק', 'Divide'], big: ['כפל גדול', 'Big products'], same: ['מה שווה?', 'What is equal?'] },
    bugs: {
      near: ['טועים בקפיצה אחת בלוח הכפל', 'Off by one jump in the times table', 'סופרים בקפיצות בקול: 7, 14, 21, 28.', 'Skip count aloud: 7, 14, 21, 28.'],
      sum: ['מחברים במקום לכפול', 'Adds instead of multiplying', 'מסדרים 3 שורות של 4 כפתורים, וסופרים את כולם.', 'Lay 3 rows of 4 buttons and count them all.'],
      half: ['מפרקים לשני חלקים, וכופלים רק אחד', 'Splits into two parts and multiplies only one', 'אחרי הפירוק שואלים: ומה עם החלק השני?', 'After splitting, ask: what about the other part?'],
      digit: ['כופלים את ספרת העשרות כאילו היא יחידות', 'Multiplies the tens digit as if it were ones', 'אומרים את המספר בקול: 14 הוא עשר ועוד ארבע.', 'Say the number: 14 is ten and four.'],
      glue: ['כותבים את שני החלקים זה ליד זה במקום לחבר', 'Writes the two parts side by side instead of adding', 'שואלים קודם בערך כמה יצא: יותר מ־100 או פחות?', 'First ask roughly how much: more or less than 100?'],
      ten: ['טועים ב־10 בחיבור של שני החלקים', 'Off by 10 when adding the two parts', 'מתרגלים חיבור של עשרות: 35 ועוד 21.', 'Practise adding tens: 35 plus 21.'],
      swap: ['מתבלבלים בין מספר השורות לגודל השורה', 'Mixes up the number of rows and the row size', 'מחלקים 12 קלפים לערימות של 3, וסופרים כמה ערימות יצאו.', 'Deal 12 cards into piles of 3 and count the piles.'],
      minus: ['מחסרים במקום לחלק', 'Subtracts instead of dividing', 'שואלים: כמה פעמים אפשר להוריד 6 מ־24 עד שנגמר?', 'Ask: how many times can you take 6 from 24 until nothing is left?'],
      both: ['כשמפרקים מספר אחד, משנים גם את השני', 'Changes the other number when splitting one', 'גוזרים דף משבצות לשני חלקים, וסופרים שורות בכל חלק.', 'Cut squared paper in two and count the rows in each part.'],
      mixed: ['כשמפרקים, מערבבים בין המספרים', 'Mixes the numbers up when splitting', 'גוזרים דף משבצות לשני חלקים, וכותבים תרגיל על כל חלק.', 'Cut squared paper in two and write an exercise on each part.'],
      dbl: ['מכפילים את שני המספרים, או משנים רק אחד', 'Doubles both numbers, or changes only one', 'מקפלים דף של 4 שורות לחצי, ופורסים אותו כשורות ארוכות יותר.', 'Fold a sheet of 4 rows in half and lay it out as longer rows.']
    }
  },
  stepsLabV1: {
    grade: 4, icon: '🪜', url: 'steps-lab/', name: ['צעד אחר צעד', 'Step by step'],
    topics: { mul1: ['כפל במאונך', 'Column multiplying'], mul2: ['כפל דו־ספרתי', 'Two-digit multiplying'], div: ['חילוק ארוך', 'Long division'], spot: ['איפה הטעות?', 'Find the mistake'] },
    bugs: {
      skipCarry: ['שוכחים להוסיף את מה שזוכרים', 'Forgets to add what was kept', 'אומרים בקול בכל טור: כפלתי, ועכשיו מוסיפים את מה שזכרתי.', 'Say aloud in each column: I multiplied, now I add what I kept.'],
      swapDigits: ['מחליפים בין הספרה שכותבים לספרה שזוכרים', 'Swaps the digit to write and the digit to keep', 'במספר 42 שואלים: מה היחידות? אותן כותבים.', 'For 42 ask: which are the ones? Those are written.'],
      carryFirst: ['מוסיפים את מה שזוכרים לפני הכפל', 'Adds what was kept before multiplying', 'מזכירים את הסדר: קודם כפל, ואחר כך חיבור.', 'Recall the order: first multiply, then add.'],
      plus: ['מחברים במקום לכפול', 'Adds instead of multiplying', 'מקיפים בעיגול את הסימן לפני שמתחילים.', 'Circle the sign before starting.'],
      fact: ['טעות בלוח הכפל', 'A times-table mistake', 'מתרגלים 5 דקות ביום את הכפולות של 6, 7 ו־8.', 'Practise the 6, 7 and 8 tables for 5 minutes a day.'],
      shift: ['שוכחים את האפס כשכופלים בעשרות', 'Forgets the zero when multiplying by tens', 'שואלים: 3 ב־34 הוא 3 או 30?', 'Ask: is the 3 in 34 worth 3 or 30?'],
      sumCarry: ['שוכחים עשרת בחיבור השורות', 'Forgets a ten when adding the rows', 'כותבים את העשרת מעל הטור הבא.', 'Write the ten above the next column.'],
      sum: ['טעות בחיבור של השורות', 'A mistake when adding the rows', 'בודקים את החיבור פעם שנייה, מלמטה למעלה.', 'Check the adding again, from bottom to top.'],
      tooBig: ['בוחרים ספרה גדולה מדי בחילוק', 'Picks a digit that is too big when dividing', 'כותבים בצד את הכפולות של המחלק לפני שמתחילים.', 'Write the multiples of the divisor on the side first.'],
      tooSmall: ['בוחרים ספרה קטנה מדי בחילוק', 'Picks a digit that is too small when dividing', 'אחרי החיסור שואלים: נשאר פחות מהמחלק?', 'After subtracting ask: is less than the divisor left?'],
      minus: ['טעות בחיסור בתוך החילוק', 'A subtraction mistake inside the division', 'בודקים בחיבור: מה שהורדנו ועוד מה שנשאר.', 'Check by adding: what was taken plus what is left.']
    }
  }
};
