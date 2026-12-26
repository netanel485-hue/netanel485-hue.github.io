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
  }
};
