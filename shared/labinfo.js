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
  },
  storyLabV1: {
    grade: 5, icon: '✏️', url: 'story-lab/', name: ['מסיפור לציור', 'Story to drawing'],
    topics: { diff: ['בכמה?', 'How many more?'], times: ['פי כמה?', 'How many times?'], frac: ['חלק משלם', 'Part of a whole'], mix: ['הכול ביחד', 'All mixed'] },
    bugs: {
      revRow: ['מתבלבלים למי יש יותר', 'Mixes up who has more', 'לפני שמחשבים שואלים: למי יש יותר?', 'Before working it out ask: who has more?'],
      timesAdd: ['מציירים "פי" כמו "עוד"', 'Draws "times" as "more"', 'משווים: פי 3 מ־5, לעומת 3 יותר מ־5.', 'Compare: 3 times 5, and 3 more than 5.'],
      place: ['כותבים את המספר הידוע במקום לא נכון', 'Puts the known number in the wrong place', 'מצביעים על המספר בסיפור ושואלים: על מה הוא מספר?', 'Point at the number in the story and ask: what does it describe?'],
      units: ['לא מחלקים את השלם לפי השבר', 'Does not cut the whole by the fraction', 'חותכים פיתה לארבעה חלקים, ולוקחים שלושה.', 'Cut a pita into four parts and take three.'],
      oneOnly: ['עוצרים אחרי צעד אחד', 'Stops after one step', 'בסוף קוראים שוב רק את השאלה.', 'At the end read only the question again.'],
      lang: ['המילים "יותר" או "פחות" מבלבלות', 'The words "more" or "fewer" are confusing', 'אומרים את המשפט הפוך: אם לי יש יותר, לך יש פחות.', 'Say it the other way: if I have more, you have fewer.'],
      half: ['מחלקים ל־2 בלי להוריד את ההפרש', 'Halves without removing the difference', 'מחלקים 10 קלפים כך שלאחד יהיו 2 יותר.', 'Share 10 cards so that one gets 2 more.'],
      swapFind: ['מוצאים את המספר השני, ולא את מה ששאלו', 'Finds the other number, not the one asked', 'מסמנים בקו את מה ששואלים.', 'Underline what is asked.'],
      parts: ['שוכחים לספור את הקטע של הקטן', 'Forgets to count the smaller one\'s segment', 'סופרים בקול את כל הקטעים בציור.', 'Count all the segments aloud.'],
      addTimes: ['מחברים במקום לכפול', 'Adds instead of multiplying', 'פי 3 מצלחת אחת: שמים 3 צלחות.', '3 times one plate: put out 3 plates.'],
      unit: ['מוצאים חלק אחד ועוצרים', 'Finds one part and stops', 'שואלים: כמה חלקים כאלה צריך?', 'Ask: how many such parts are needed?'],
      other: ['מוצאים את החלק שנשאר במקום את מה ששאלו', 'Finds the other part instead of the one asked', 'קוראים שוב: כמה קראנו, או כמה נשאר?', 'Read again: how many did we read, or how many are left?'],
      whole: ['מתקשים למצוא את השלם מתוך החלק', 'Struggles to find the whole from a part', 'אם 2 פרוסות הן 10 שקלים, כמה עולה פיצה של 8?', 'If 2 slices cost 10, how much is a pizza of 8?']
    }
  },
  percentLabV1: {
    grade: 6, icon: '💯', url: 'percent-lab/', name: ['אחוזים ויחס', 'Percent lab'],
    topics: { pct: ['אחוזים', 'Percents'], price: ['הנחות', 'Prices'], ratio: ['יחס', 'Ratio'], avg: ['ממוצע', 'Average'] },
    bugs: {
      rest: ['מוצאים את מה שנשאר, ולא את האחוז ששאלו', 'Finds what is left, not the percent asked', 'צובעים 10 משבצות, ושואלים: כמה צבועות וכמה לא?', 'Colour some of 10 squares and ask: how many are coloured, how many not?'],
      minus: ['מחברים או מחסרים את האחוז כמו מספר רגיל', 'Adds or subtracts the percent like a plain number', 'שואלים: 10% מ־200 ו־10% מ־20, זה אותו דבר?', 'Ask: is 10% of 200 the same as 10% of 20?'],
      divide: ['מחלקים באחוז', 'Divides by the percent', 'מתרגלים קודם 50%, 25% ו־10%, שקל לראות אותם.', 'Practise 50%, 25% and 10% first, they are easy to see.'],
      ten: ['טעות של פי 10', 'Off by 10 times', 'לפני החישוב מעריכים: יותר מחצי או פחות?', 'Estimate first: more than half or less?'],
      back: ['לוקחים אחוז מהחלק במקום למצוא את השלם', 'Takes a percent of the part instead of finding the whole', 'שואלים: התשובה צריכה להיות גדולה או קטנה מהחלק?', 'Ask: should the answer be bigger or smaller than the part?'],
      times: ['כופלים באחוז בלי לחלק', 'Multiplies by the percent without dividing', 'מזכירים: אחוז הוא חלק אחד מתוך 100.', 'Recall: one percent is one part of 100.'],
      raw: ['כותבים את המספר כאילו הוא האחוז', 'Writes the number as if it were the percent', '15 מתוך 20 במבחן: זה 15%?', '15 out of 20 on a test: is that 15%?'],
      restPct: ['מוצאים את האחוז של מה שלא שאלו עליו', 'Finds the percent of the other part', 'בודקים שהשניים משלימים ל־100%.', 'Check that the two make 100%.'],
      stop: ['מוצאים רק את ההנחה או התוספת, ועוצרים', 'Finds only the discount or increase and stops', 'בחנות שואלים: כמה יורד, וכמה משלמים?', 'In a shop ask: how much comes off, and how much do we pay?'],
      dir: ['מוסיפים כשצריך להוריד, או להפך', 'Adds when it should subtract, or the opposite', 'קודם אומרים: המחיר יעלה או ירד?', 'First say: will the price go up or down?'],
      backOff: ['מחשבים את ההנחה מהמחיר שאחרי ההנחה', 'Takes the discount from the reduced price', 'בודקים: מורידים את ההנחה מהתשובה, ורואים אם מגיעים למחיר ששילמנו.', 'Check: take the discount off the answer and see if you get the price paid.'],
      otherShare: ['מוצאים את החלק השני ביחס', 'Finds the other share of the ratio', 'כותבים מעל כל מספר ביחס למה הוא שייך.', 'Write above each number in the ratio what it stands for.'],
      divPart: ['מחלקים רק בחלק אחד של היחס', 'Divides by only one part of the ratio', 'מחלקים 12 קלפים כך: 1 לך, 2 לי, עד שנגמר.', 'Share 12 cards: 1 for you, 2 for me, until none are left.'],
      half: ['מחלקים לחצי בלי להתחשב ביחס', 'Halves and ignores the ratio', 'שואלים: מי צריך לקבל יותר?', 'Ask: who should get more?'],
      unit: ['עוצרים אחרי שמצאו חלק אחד', 'Stops after finding one part', 'שואלים: זה קטע אחד. כמה קטעים צריך?', 'Ask: that is one segment. How many are needed?'],
      additive: ['מוסיפים לשניהם אותו מספר במקום לכפול', 'Adds the same number instead of multiplying', 'מכפילים מתכון אמיתי, ורואים מה קורה לכל מצרך.', 'Double a real recipe and see what happens to each item.'],
      sameAmount: ['לא משתמשים ביחס בין הכמויות', 'Does not use the ratio between the amounts', 'מציירים 2 כוסות של דבר אחד ו־5 של השני, ומעתיקים את הציור.', 'Draw 2 cups of one thing and 5 of another, then copy the drawing.'],
      sumOnly: ['מחברים ולא מחלקים', 'Adds but does not divide', 'שואלים: ייתכן שהממוצע גדול מכל המספרים?', 'Ask: can the average be bigger than all the numbers?'],
      count: ['מחלקים במספר לא נכון', 'Divides by the wrong number', 'סופרים כמה מספרים יש לפני שמחלקים.', 'Count how many numbers there are before dividing.'],
      middle: ['לוקחים את המספר שבאמצע במקום ממוצע', 'Takes the middle number instead of the average', 'משווים: 1, 2, 9. מה באמצע, ומה הממוצע?', 'Compare: 1, 2, 9. What is in the middle, and what is the average?'],
      avgAns: ['עונים את הממוצע במקום את המספר החסר', 'Answers the average instead of the missing number', 'בודקים: מציבים את התשובה, ומחשבים ממוצע מחדש.', 'Check: put the answer in and work out the average again.'],
      knownAvg: ['מחשבים ממוצע רק של המספרים הידועים', 'Averages only the known numbers', 'שואלים: מה צריך להיות הסכום של כולם?', 'Ask: what should the total be?']
    }
  }
};
