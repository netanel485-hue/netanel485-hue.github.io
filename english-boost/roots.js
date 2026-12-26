/* English Boost — מאיפה באות הטעויות (26/12/2026).
   23 שורשים: לכל תג טעות (tags בתוכן) יש סיבה אחת, רובן העברה מהעברית (src:1).
   הכול כתוב מראש ורץ במכשיר. אין כאן בינה מלאכותית ואין פנייה החוצה.
   לכל משפט בדיקה: [עברית, אנגלית לדוגמה, דפוס תקין, דפוס של הטעות, דוגמה לטעות]. בודקים רק את הנקודה הזאת ולא את כל המשפט,
   ותשובה שלא מתאימה לאף דפוס לא נספרת.
   pull = משפט שבו העברית מושכת לטעות. neu = אותה נקודה כשהעברית לא מפריעה. ההבדל ביניהם הוא האבחנה.
   הקביעה שזה בא מהעברית מבוססת על השוואה בין השפות, לא על סטטיסטיקה של לומדים. */
(function (root) {
  'use strict';
  var ROOTS = {
    BE: {"n":"am / is / are נעלם","src":1,"why":"בעברית אין פועל \"להיות\" בהווה. באנגלית חייבים אותו.","he":"אני עייף","lit":"I tired","en":"I'm tired","q":"מי או מה, ואז איך או איפה: יש ביניהם am, is או are?","nn":"בעבר יש גם בעברית \"הייתי\"","tags":["PREP_BE","BE_MISSING","Q_BE","PAS_NO_BE"],"pull":[["המפתחות על השולחן.","The keys are on the table.","keys are","keys (on|in|at)","The keys on the table"],["אני מאוד רעב.","I'm very hungry.","i am (very |so |really )?(hungry|starving)","i (very |so |really )?(hungry|starving)","I very hungry"]],"neu":["אתמול הייתי מאוד עייף.","I was very tired yesterday.","i was","i (very |so |really )?(tired|exhausted)|i am|i were","Yesterday I very tired"]},
    A: {"n":"a / an חסר","src":1,"why":"בעברית אין מילה כמו a. אומרים \"קניתי רכב\" וזהו.","he":"יש לי רעיון","lit":"I have idea","en":"I have an idea","q":"דבר אחד שאפשר לספור, ומזכירים אותו בפעם הראשונה? צריך a או an.","nn":"כאן גם בעברית יש ה׳ הידיעה","tags":["ART_MISSING_A","ART_A_AN"],"pull":[["היא רופאה.","She's a doctor.","an? (doctor|physician)","(is|she's|she) (doctor|physician)","She is doctor"],["אני צריך כיסא.","I need a chair.","an? (\\w+ )?chair","need (the )?chair","I need chair"]],"neu":["הרופאה בחדר.","The doctor is in the room.","the doctor","^(a )?doctor","Doctor is in the room"]},
    THE: {"n":"the במקום הלא נכון","src":1,"why":"בעברית שמים ה׳ גם על דברים כלליים, כמו \"החיים\". באנגלית the מצביע על משהו מסוים.","he":"החיים קשים","lit":"The life is hard","en":"Life is hard","q":"מדובר בכל הדברים מהסוג הזה, או באחד מסוים? רק למסוים שמים the.","nn":"כאן מדובר במים מסוימים, אז שתי השפות מסכימות","tags":["ART_GENERAL_THE","ART_A_THE","ART_MISSING_THE","LIFE_SINGULAR"],"pull":[["הטבע חשוב לי.","Nature is important to me.","nature is","the nature","The nature is important to me"],["הבריאות חשובה יותר מכסף.","Health is more important than money.","health is","the (health|money)","The health is more important than money"]],"neu":["המים בבקבוק הזה קרים.","The water in this bottle is cold.","the water","^waters?","Water in this bottle is cold"]},
    NOW: {"n":"עכשיו או בדרך כלל","src":1,"why":"בעברית יש הווה אחד. \"אני עובד\" הוא גם עכשיו וגם כל יום. באנגלית אלה שתי צורות.","he":"אני קורא עכשיו","lit":"I read now","en":"I'm reading now","q":"זה קורה ברגע זה, או באופן קבוע? ברגע זה: am/is/are + -ing.","nn":"הרגל קבוע הוא הווה פשוט בשתי השפות","tags":["PRESENT_FOR_NOW","CONTINUOUS_FOR_HABIT","STATIVE_CONTINUOUS","BE_PLUS_VERB"],"pull":[["אל תפריע לי, אני מדבר בטלפון.","Don't bother me, I'm talking on the phone.","i am (talking|speaking|on the phone)","i (talk|speak|talking|speaking)|i am (talk|speak)","Don't bother me, I talk on the phone"],["תראה, יורד גשם.","Look, it's raining.","(it is|it's|its) raining","it rains?|(is|it's) rain|look (the )?rain","Look, it rains"]],"neu":["היא עובדת כל יום.","She works every day.","she works?","(she is|she's|she) working","She is working every day"]},
    SINCE: {"n":"התחיל בעבר ונמשך עד היום","src":1,"why":"בעברית אומרים בהווה \"אני גר פה חמש שנים\". באנגלית צריך צורה שמחברת בין העבר להיום.","he":"אני גר פה חמש שנים","lit":"I live here five years","en":"I've lived here for five years","q":"זה התחיל בעבר ועדיין נכון? have או has + הצורה השלישית.","nn":"הסיפור נגמר, ולכן עבר פשוט בשתי השפות","tags":["PP_SINCE_TENSE","PP_HOW_LONG","SINCE_FOR"],"pull":[["אנחנו מכירים כבר עשר שנים.","We've known each other for ten years.","have (known|been)","we (know|knew|are knowing)","We know each other ten years"],["היא עובדת כאן מאז מאי.","She's worked here since May.","(has|she's) (worked|been)","she (works?|is working)|she's working","She works here since May"]],"neu":["גרתי שם שנתיים, ואז עזבתי.","I lived there for two years, and then I left.","i (lived|was living|stayed)","i (have|live)","I have lived there two years and then I left"]},
    PAST: {"n":"עבר אחד בעברית, כמה באנגלית","src":1,"why":"\"אכלתי\" בעברית מתאים לאתמול, לניסיון חיים ולמשהו שהיה באמצע. האנגלית מפרידה ביניהם.","he":"היית פעם באמריקה?","lit":"Were you ever in America?","en":"Have you ever been to America?","q":"יש זמן מוגדר שנגמר? עבר פשוט. בלי זמן, בחיים עד היום? have + הצורה השלישית.","nn":"\"אתמול\" הוא זמן שנגמר, ובשתי השפות זה עבר פשוט","tags":["PP_EXPERIENCE","PAST_WITH_PP_TIME","PC_SIMPLE","PC_SHORT_ACTION","PC_FORM","USED_TO_WAS"],"pull":[["הייתי בפריז שלוש פעמים.","I've been to Paris three times.","have (been|visited|gone)","i (was|were)","I was in Paris three times"],["התקלחתי כשהטלפון צלצל.","I was taking a shower when the phone rang.","was (taking|having|showering|in the)","i (took|take|showered|shower|did|made)","I took a shower when the phone rang"]],"neu":["אתמול ראיתי סרט.","I saw a movie yesterday.","i (saw|watched)","have (seen|watched|saw)|i (see|watch|seen)","Yesterday I have seen a movie"]},
    FUTURE: {"n":"איך אומרים עתיד","src":1,"why":"בעברית יש צורת עתיד אחת, וגם הווה יכול לומר עתיד. באנגלית הצורה תלויה בכוונה.","he":"מחר אני נוסע","lit":"Tomorrow I travel","en":"I'm traveling tomorrow","q":"תוכנית שכבר נקבעה? going to או -ing. החלטה או הבטחה ברגע זה? will.","nn":"כאן גם בעברית הפועל בעתיד","tags":["FUT_PRESENT_FOR_FUTURE","FUT_GOING_FORM","FUT_WILL_GOING","FUT_WILL_TO","FUT_WILL_FORM"],"pull":[["אני נפגש איתה הערב.","I'm meeting her tonight.","i am (meeting|seeing|going to)|i will","i (meet|see)","I meet her this evening"],["אנחנו עוברים דירה בחודש הבא.","We're moving next month.","we are (moving|going to|relocating)|we will","we (move|relocate|change)","We move next month"]],"neu":["אני אעזור לך.","I'll help you.","i (will|can) help|going to help","i help|will to help|will helping|i am help","I help you"]},
    ASK: {"n":"שאלה בלי do / does / did","src":1,"why":"בעברית הופכים משפט לשאלה רק בטון או במילת שאלה. באנגלית צריך פועל עזר לפני הנושא.","he":"אתה גר כאן?","lit":"You live here?","en":"Do you live here?","q":"לפני מי ששואלים עליו יש do, does, did או פועל עזר אחר?","nn":"כששואלים מי עשה, גם באנגלית אין did","tags":["Q_NO_AUX","PAST_QUESTION","Q_ORDER","Q_AUX_VERB"],"pull":[["מתי הרכבת יוצאת?","When does the train leave?","when (does|will|is) the","when (the )?train","When the train leaves?"],["למה הם מכרו את הבית?","Why did they sell the house?","why did they","why they|did they sold","Why they sold the house?"]],"neu":["מי מכר את הבית?","Who sold the house?","who sold","who (did|sell|selled)","Who did sell the house?"]},
    ASKIN: {"n":"שאלה בתוך משפט","src":0,"why":"זה לא מהעברית. אחרי שלומדים להפוך סדר בשאלות, הופכים אותו גם כשלא צריך.","he":"אני לא יודע איפה הוא גר","lit":"I don't know where does he live","en":"I don't know where he lives","q":"השאלה יושבת בתוך משפט אחר? הסדר נשאר רגיל, בלי do.","nn":"שאלה רגילה, כאן כן צריך does","tags":["IQ_DO","IQ_ORDER","IQ_IF_WILL"],"pull":[["אתה יודע מתי זה מתחיל?","Do you know when it starts?","when (it|this|that|it's)","when (does|is|will|do) (it|this|that)","Do you know when does it start?"],["תשאל אותה מה היא רוצה.","Ask her what she wants.","what she","what (does|is|do) she","Ask her what does she want"]],"neu":["מה היא רוצה?","What does she want?","what does she","what (she|is she|do she)","What she wants?"]},
    PREP: {"n":"מילות יחס מתורגמות","src":1,"why":"לכל פועל יש מילת יחס משלו, וכל שפה בוחרת אחרת. \"תלוי בו\" ו\"חושב עליו\" לא עוברים מילה במילה.","he":"זה תלוי בך","lit":"It depends in you","en":"It depends on you","q":"למדתי את הפועל הזה יחד עם מילת היחס שלו?","nn":"כאן \"עם\" ו-with זהים","tags":["PREP_VERB","PREP_TIME","PREP_PLACE","FUT_DAY_ON","PAS_BY","CALL_TO","HEAR_FROM","CMP_THAN"],"pull":[["אני חושב עליך.","I'm thinking about you.","(about|of) you","think(ing)? (on|at|you)","I think on you"],["אנחנו מחכים לאוטובוס.","We're waiting for the bus.","wait(ing)? for","wait(ing)? (to|the|a|bus)","We are waiting to the bus"]],"neu":["דיברתי עם אח שלי.","I talked with my brother.","(with|to) my brother","(talked|spoke|talk|speak) my","I talked my brother"]},
    IT: {"n":"משפט בלי נושא: it / there","src":1,"why":"בעברית משפט יכול להתחיל בלי נושא: \"קר\", \"חשוב ש\", \"יש\". באנגלית תמיד צריך it או there.","he":"קר היום","lit":"Cold today","en":"It's cold today","q":"למשפט יש נושא? מזג אוויר, שעה או \"חשוב ש\": it. משהו קיים: there.","nn":"כאן יש נושא גם בעברית","tags":["TI_NO_IT","TI_THERE_IT","TI_NO_THERE","TI_HAVE","TI_IS_ARE"],"pull":[["קשה למצוא חניה כאן.","It's hard to find parking here.","(it is|it's|its) (very |really |so )?(hard|difficult|tough)|finding .*is","^(is |very )?(hard|difficult|tough)","Hard to find parking here"],["יש בעיה עם החשבון.","There's a problem with the bill.","there (is|are)|there's|theres|we have|i have","^(is|it is|it's|have|has) (a |an )?(problem|issue)|^(a )?problem","Have a problem with the bill"]],"neu":["הבית הזה קר.","This house is cold.","(house|home|place) is","(house|home|place) cold|^(is )?cold","This house cold"]},
    WHEN: {"n":"will אחרי if / when","src":1,"why":"בעברית שני החלקים בעתיד: \"כשאגיע אתקשר\". באנגלית אחרי if ו-when יש הווה.","he":"כשאגיע, אתקשר","lit":"When I will arrive, I'll call","en":"When I arrive, I'll call","q":"הפועל בא מיד אחרי if, when, before או after? הוא בהווה, בלי will.","nn":"כאן ההווה זהה בשתי השפות","tags":["CLAUSE_WILL","CLAUSE_TENSE","AS_SOON_AS"],"pull":[["אם תאחר, נתחיל בלעדיך.","If you're late, we'll start without you.","if you (are|come|arrive|get|show)","if you (will|would|are going to)","If you will be late, we will start without you"],["אגיד לה כשאראה אותה.","I'll tell her when I see her.","when i (see|meet)","when i (will|would|am going)","I will tell her when I will see her"]],"neu":["אם אתה עייף, לך לישון.","If you're tired, go to sleep.","if you (are|feel)","if you will","If you will be tired, go to sleep"]},
    IF: {"n":"if על משהו דמיוני","src":1,"why":"בעברית \"הייתי\" מופיע בשני החלקים. באנגלית would נמצא רק בחלק שבלי if.","he":"אם היה לי זמן, הייתי בא","lit":"If I would have time, I would come","en":"If I had time, I'd come","q":"would נמצא רק בחלק שבלי if?","nn":"מצב אמיתי, ושתי השפות נשארות בהווה","tags":["SC_WOULD_IF","SC_IF_TENSE","SC_NO_WOULD","SC_WOULD_FORM","SC_WISH","COND2_WOULD"],"pull":[["אם הייתי עשיר, הייתי קונה בית.","If I were rich, I'd buy a house.","if i (were|was|had)","if i (would|'d|will|am|have)|if i'd","If I would be rich, I would buy a house"],["מה היית עושה אם היית זוכה?","What would you do if you won?","if you (won|had won|were)","if you (would|will|win)|if you'd","What would you do if you would win?"]],"neu":["אם יש לך זמן, תתקשר אליי.","If you have time, call me.","if you (have|are free|get|got)","if you (had|would|will)","If you had time, call me"]},
    S: {"n":"s בגוף שלישי: he works","src":0,"why":"זה לא תרגום מהעברית. הכלל מוכר לרוב, אבל ה-s קטן ונופל כשמתרכזים בתוכן.","he":"היא עובדת כאן","lit":"She work here","en":"She works here","q":"he, she או it בהווה? יש s בפועל, או does לפניו?","nn":"ברבים אין s","tags":["AGREEMENT_S","SV_MISSING_S","SV_SPELL_ES","SV_PLURAL_VERB","SV_DOES"],"pull":[["אבא שלי נוהג מהר.","My father drives fast.","drives","(father|dad) (drive|driving)","My father drive fast"],["היא לא אוכלת בשר.","She doesn't eat meat.","does not eat","she (do|not|no|eats? not)|does not eats","She don't eat meat"]],"neu":["ההורים שלי נוהגים מהר.","My parents drive fast.","parents (drive|are driving)","parents (drives|is)","My parents drives fast"]},
    THAT: {"n":"משפט עם \"ש\"","src":1,"why":"בעברית \"ש\" אחת מתאימה להכול, ומוסיפים \"אותו\" או \"איתו\". באנגלית לא חוזרים על המושא, ומילת היחס נשארת.","he":"האיש שדיברתי איתו","lit":"The man that I talked with him","en":"The man I talked to","q":"אחרי that, who או which, חזרתי שוב על אותו אדם או דבר? למחוק את him, her או it.","nn":"כאן אין \"איתו\" או \"אותו\" גם בעברית","tags":["RC_RESUMPTIVE","RC_MISSING","RC_WHO_WHICH","RC_WHAT","RC_WHERE","RC_PREP"],"pull":[["האנשים שאני עובד איתם נחמדים.","The people I work with are nice.","work(ing)? with are|with whom","with (them|they)|work are","The people that I work with them are nice"],["הסרט שדיברנו עליו היה משעמם.","The movie we talked about was boring.","about (was|is)|about which|discussed","about (it|him|her)|(talked|spoke) (was|is)|what we","The movie that we talked about it was boring"]],"neu":["האיש שגר כאן נחמד.","The man who lives here is nice.","(who|that|who's) (lives?|is|living)|living here","(which|what|who he|that he) (lives?|is)|(man|guy|person) lives?","The man that he lives here is nice"]},
    WANT: {"n":"רוצה שמישהו יעשה","src":1,"why":"בעברית אומרים \"רוצה ש\". באנגלית אומרים want ואז את האדם ואז to.","he":"אני רוצה שתבוא","lit":"I want that you come","en":"I want you to come","q":"אחרי want או need בא אדם אחר? אדם + to + פועל, בלי that.","nn":"אותו אדם רוצה ועושה, ואז השפות דומות","tags":["GI_WANT_THAT"],"pull":[["הם רוצים שנחכה.","They want us to wait.","want us to","want (that|we|us wait)","They want that we wait"],["אני צריך שתעזור לי.","I need you to help me.","need you to|need your help","need (that|you help|you will)","I need that you help me"]],"neu":["אני רוצה לחכות.","I want to wait.","want to|wanna|like to","want (wait|waiting|that)","I want wait"]},
    VERB2: {"n":"פועל אחרי פועל: to או -ing","src":1,"why":"בעברית הפועל השני תמיד עם ל׳: \"נהנה לרוץ\", \"יכול לרוץ\". באנגלית הפועל הראשון קובע את הצורה.","he":"אני נהנה לבשל","lit":"I enjoy to cook","en":"I enjoy cooking","q":"מה הפועל הראשון דורש? enjoy ו-finish: -ing. can ו-must: בלי to.","nn":"decide לוקח to, כמו ל׳ בעברית","tags":["GI_ING","GI_TO","GI_PREP","MOD_TO","MOD_BASE","MOD_DO","MOD_COULD"],"pull":[["סיימתי לעבוד.","I finished working.","finished (working|work|my work)|done (working|with work)","finish(ed)? to","I finished to work"],["אתה חייב לנוח.","You must rest.","must (rest|relax|take|get)|(have|need|got) to (rest|relax|take|get)|should","must to","You must to rest"]],"neu":["החלטתי לעזוב.","I decided to leave.","decided to","decided? (leave|leaving|go)","I decided leave"]},
    COUNT: {"n":"מה סופרים ומה לא","src":1,"why":"\"עצות\" ו\"רהיטים\" הם רבים בעברית. באנגלית advice ו-furniture תמיד ביחיד. וגם \"הרבה\" מתפצל ל-much ו-many.","he":"הוא נתן לי שתי עצות","lit":"He gave me two advices","en":"He gave me two pieces of advice","q":"באנגלית אפשר לשים מספר ישר לפני המילה הזאת?","nn":"ספרים נספרים בשתי השפות","tags":["UNC_PLURAL","UNC_A","UNC_MUCH_MANY"],"pull":[["הרהיטים האלה יקרים.","This furniture is expensive.","(this|the) furniture is","furnitures|(these|those) furniture|furniture are","These furnitures are expensive"],["אין לי הרבה כסף.","I don't have much money.","(much|a lot of|lots of) money","many money|moneys","I don't have many money"]],"neu":["הספרים האלה יקרים.","These books are expensive.","(these|those) books are","this books|these book|books is","This books are expensive"]},
    ORDER: {"n":"סדר המילים","src":1,"why":"הסדר בעברית גמיש: \"מאוד אהבתי\", \"ראיתי אתמול סרט\". באנגלית המושא צמוד לפועל, וזמן בא בסוף או בהתחלה.","he":"מאוד אהבתי את הסרט","lit":"I very liked the movie","en":"I liked the movie a lot","q":"משהו נכנס בין הפועל למושא? להזיז אותו החוצה.","nn":"בלי תוספות הסדר זהה","tags":["WO_OBJECT","WO_ADVERB","WO_VERY","WO_TIME","WO_SUBJECT"],"pull":[["קניתי אתמול נעליים.","I bought shoes yesterday.","shoes yesterday|^yesterday i","(bought|got|buy|buyed) yesterday","I bought yesterday shoes"],["היא מדברת טוב אנגלית.","She speaks English well.","english (very |really )?(well|good|fluently)|speaks? (very )?good english","speaks? (very |really )?(well|fluently) english|(well|good) speaks?","She speaks well English"]],"neu":["קניתי נעליים.","I bought shoes.","i (bought|got|purchased)","shoes i|^bought","Shoes I bought"]},
    NEVER: {"n":"שלילה כפולה","src":1,"why":"בעברית חייבים \"אף פעם לא\". באנגלית never כבר שלילי.","he":"אני אף פעם לא מאחר","lit":"I'm never not late","en":"I'm never late","q":"יש never, nobody או nothing? למחוק את ה-not.","nn":"שלילה אחת בשתי השפות","tags":["WO_NEVER"],"pull":[["אף אחד לא יודע.","Nobody knows.","(nobody|no one|noone|no-one) knows?","(nobody|no one|noone|no-one|anyone) (do|does|is)? ?not","Nobody doesn't know"],["היא אף פעם לא מתקשרת.","She never calls.","never (calls?|phones?)","never (does |do |is )?not|not never","She never doesn't call"]],"neu":["היא לא מתקשרת.","She doesn't call.","(does|is) not|isn't","she (not|do|no)","She not calling"]},
    MORE: {"n":"יותר והכי","src":1,"why":"בעברית תמיד מוסיפים \"יותר\" או \"הכי\". באנגלית מילים קצרות מקבלות -er או -est במקום more.","he":"הוא יותר גבוה","lit":"He's more tall","en":"He's taller","q":"מילה קצרה? סיומת -er או -est. מילה ארוכה? more או most. אף פעם לא שניהם.","nn":"במילה ארוכה more עובד כמו \"יותר\"","tags":["CMP_DOUBLE","CMP_MORE_ER","CMP_MOST","CMP_AS","CMP_IRREG"],"pull":[["הדרך הזאת יותר קצרה.","This way is shorter.","shorter|quicker","more short(er)?","This way is more short"],["זה הבית הכי ישן ברחוב.","It's the oldest house on the street.","oldest","(most|more) old(est)?","It's the most old house on the street"]],"neu":["הספר הזה יותר מעניין.","This book is more interesting.","more interesting","interestinger|more interested|interesting more","This book is interesting more"]},
    WORD: {"n":"מילה אחת בעברית, שתיים באנגלית","src":1,"why":"\"לפני\", \"לעשות\", \"ללמוד\" ו\"אומר\" מתפצלים באנגלית לשתי מילים שונות.","he":"לפני שבוע","lit":"Before a week","en":"A week ago","q":"למילה העברית הזאת יש שני תרגומים? מה ההבדל ביניהם?","nn":"כאן \"לפני\" הוא באמת before","tags":["WC_SAY_TELL","WC_MAKE_DO","WC_REMIND","WC_LEARN","WC_WIN","SV_SPEAK_TALK","LATE_LATELY","ADJ_ED_ING","AGO_BEFORE","MOD_NOT_HAVE_TO"],"pull":[["הוא עשה טעות.","He made a mistake.","made","did|do|done","He did a mistake"],["הגעתי לפני שעה.","I arrived an hour ago.","hour ago","before (an |one |a )?hour","I arrived before an hour"]],"neu":["אכלתי לפני הפגישה.","I ate before the meeting.","before","ago","I ate ago the meeting"]},
    FORM: {"n":"צורות שצריך לזכור","src":0,"why":"זה לא מהעברית. צורות כמו went ו-written לא נבנות לפי כלל, ורק שימוש חוזר מקבע אותן.","he":"הוא כתב לי","lit":"He writed to me","en":"He wrote to me","q":"הפועל הזה חריג? מה שלוש הצורות שלו?","nn":"פועל רגיל, מספיק -ed","tags":["PAST_FORM","PAS_V3","PRES_FORM","PAS_ACTIVE","PAS_TENSE","PAS_HAPPEN","PC_WAS_WERE","USED_TO_FORM","ADVICE_SPELL","SV_DAY_PLURAL"],"pull":[["מצאתי את המפתח.","I found the key.","found","finded|founded|find","I finded the key"],["היא לימדה אותי לנהוג.","She taught me to drive.","taught","teached|teach|learned me","She teached me to drive"]],"neu":["פתחתי את הדלת.","I opened the door.","opened","i open","I open the door"]}
  };
  /* שלב א׳: [עברית, אנגלית, { שורש: [תקין, טעות] }, דוגמה לטעות] */
  var WARM = [
    ["אני עייף, ואני נוהג עכשיו.","I'm tired, and I'm driving now.",{"BE":["i am (very |so |really )?(tired|exhausted)","i (very |so |really )?(tired|exhausted)"],"NOW":["am driving|and driving","i (drive|driving)|am drive"]},"I tired and I drive now"],
    ["אני גר בעיר הזאת חמש שנים.","I've lived in this city for five years.",{"SINCE":["i have (lived|been living)","i (live|am living|lived)"]},"I live in this city five years"],
    ["קניתי אתמול רכב חדש.","I bought a new car yesterday.",{"A":["a (brand )?new (car|vehicle)","(bought|buyed|buy|got|yesterday|purchased) new"],"ORDER":["(car|vehicle) yesterday|^yesterday","(bought|buyed|buy|got|purchased) yesterday"],"FORM":["bought|got|purchased","buyed|buy|boughted"]},"I buyed yesterday new car"],
    ["מתי אתה מסיים לעבוד?","When do you finish working?",{"ASK":["when do you","when (you|are you)"],"VERB2":["finish (working|work|your work)","finish to"]},"When you finish to work?"],
    ["החיים כאן יקרים, אבל קל למצוא עבודה.","Life here is expensive, but it's easy to find a job.",{"THE":["life","the life"],"IT":["(it is|it's|its) (very |really )?easy|finding .*is","but (is |very )?easy"]},"The life here is expensive but easy to find work"],
    ["אם ירד גשם מחר, נישאר בבית.","If it rains tomorrow, we'll stay home.",{"WHEN":["if (it|tomorrow it|there) (rains?|is)","if ((?!we)\\w+ ){0,2}(will|would|is going to)"]},"If it will rain tomorrow, we will stay home"],
    ["אחותי עובדת בבנק.","My sister works at a bank.",{"S":["sister works","sister work"],"A":["(at|in|for) (a|the) bank","(at|in|for) bank"]},"My sister work in bank"],
    ["היית פעם באמריקה?","Have you ever been to America?",{"PAST":["have you (ever )?(been|visited|gone)","(were|was|are) you|you (were|was)"]},"Were you ever in America?"],
    ["אני לא יודע איפה היא גרה.","I don't know where she lives.",{"ASKIN":["where (she|she's) (lives?|is|living)","where (does|is|do|did|lives?) she"],"S":["where she lives","where she live"]},"I don't know where does she live"],
    ["הוא רוצה שאעזור לו.","He wants me to help him.",{"WANT":["wants? me to","wants? (that|i|me help|me will)"],"S":["he wants","he want"]},"He want that I help him"],
    ["זה הספר שסיפרתי לך עליו.","This is the book I told you about.",{"THAT":["you about$|about which","about (it|him|that)|what i|(told|said) (to )?you$"],"WORD":["told you|telling you","said"]},"This is the book that I said to you about it"],
    ["מאוד אהבתי את הסרט, והוא יותר קצר מהקודם.","I liked the movie a lot, and it's shorter than the last one.",{"ORDER":["i (really |absolutely )?(liked|loved|enjoyed)","i very (much )?(liked?|loved?|enjoy(ed)?)"],"MORE":["shorter","more short(er)?"]},"I very liked the movie and it's more short from the last one"],
    ["הוא נותן לי הרבה עצות, אבל אני אף פעם לא מקשיב לו.","He gives me a lot of advice, but I never listen to him.",{"COUNT":["(much|a lot of|lots of|plenty of|some|pieces of) (good )?advice","advices|advises|many advi[cs]e"],"PREP":["listen(ing)? to","listen(ing)? (him|for|at)"],"NEVER":["i never|do not ever","never (do |am )?not|not never"]},"He gives me a lot of advices but I never don't listen him"],
    ["מחר אני עוזר לאמא שלי.","I'm helping my mother tomorrow.",{"FUTURE":["i am (helping|going to)|i will","i help"]},"Tomorrow I help my mother"],
    ["אם היה לי יותר זמן, הייתי לומד לנגן.","If I had more time, I'd learn to play music.",{"IF":["if i had","if i (would|will|have)|if i'd|if (it )?(was|were|had been)"]},"If I would have more time, I would learn to play"]
  ];
  var DAY_GAP = 60, PROOF_DAYS = 3, MAX_TESTED = 3, AGAIN = 30;
  var ORDER = Object.keys(ROOTS), TAG = {};
  ORDER.forEach(function (k) { ROOTS[k].tags.forEach(function (t) { TAG[t] = k; }); });
  function EB() { return root.EB || require('./engine.js'); }
  function has(p, n) { return new RegExp('(?:^|\\b)(?:' + p + ')(?![\\w])').test(n); }
  /* true תקין, false הטעות הזאת, null לא ברור (לא נספר). ריק = "לא יודע" = false */
  function judge(answer, ok, bad) {
    var n = EB().normalize(answer);
    if (!n) return false;
    return has(bad, n) ? false : has(ok, n) ? true : null;
  }
  function rootOf(tag) { return TAG[tag] || null; }

  /* אילו שורשים לבדוק לעומק: מה שנכשל במשפטים, ומה שכבר חזר פעמיים לפחות בתרגילים */
  function suspects(answers, attempts, now) {
    var m = {};
    function get(k) { return m[k] || (m[k] = { key: k, w: 0, hist: 0, said: '', better: '' }); }
    WARM.forEach(function (x, i) {
      if (answers[i] == null) return;
      Object.keys(x[2]).forEach(function (k) {
        if (judge(answers[i], x[2][k][0], x[2][k][1]) !== false) return;
        var c = get(k); c.w += answers[i] ? 2 : 1;
        if (answers[i] && !c.said) { c.said = answers[i]; c.better = x[1]; }
      });
    });
    (attempts || []).forEach(function (a) {
      var k = a.tag && rootOf(a.tag);
      if (k && a.outcome === 'error' && EB().daysBetween(a.date, now) < DAY_GAP) get(k).hist++;
    });
    return Object.keys(m).map(function (k) { var c = m[k]; c.score = c.w + (c.hist > 1 ? Math.min(c.hist, 4) : 0); return c; })
      .filter(function (c) { return c.score > 0; })
      .sort(function (a, b) { return b.score - a.score || ORDER.indexOf(a.key) - ORDER.indexOf(b.key); }).slice(0, MAX_TESTED);
  }
  /* שלב ב׳: לכל חשוד שני משפטים שהעברית מושכת בהם לטעות ואחד שלא, לסירוגין */
  function probes(list) {
    var out = [];
    [['pull', 0], ['neu'], ['pull', 1]].forEach(function (p) {
      list.forEach(function (c) { var r = ROOTS[c.key]; out.push({ key: c.key, kind: p[0], it: p[0] === 'neu' ? r.neu : r.pull[p[1]] }); });
    });
    return out;
  }
  /* heb = טעות רק איפה שהעברית מושכת. gap = טעות גם בלי זה, או שורש שלא קשור לעברית. slip = הכול נכון עכשיו. open = אין מספיק תשובות ברורות */
  function verdict(key, pull, neu) {
    var bad = pull.filter(function (x) { return x === false; }).length, good = pull.filter(function (x) { return x === true; }).length;
    if (neu === false) return 'gap';
    if (bad) return !ROOTS[key].src ? 'gap' : neu === true ? 'heb' : 'open';
    return good ? 'slip' : 'open';
  }
  function conclude(list, ps, answers) {
    var map = {};
    list.forEach(function (c) {
      var pull = [], neu = null, said = c.said, better = c.better;
      ps.forEach(function (p, i) {
        if (p.key !== c.key) return;
        var r = judge(answers[i], p.it[2], p.it[3]);
        if (p.kind === 'neu') neu = r; else pull.push(r);
        if (r === false && answers[i] && !said) { said = answers[i]; better = p.it[1]; }
      });
      map[c.key] = { st: verdict(c.key, pull, neu), w: c.score, said: String(said).slice(0, 200), better: better };
    });
    return map;
  }
  /* שורש נסגר אחרי תשובה נכונה בניסיון ראשון ב-3 ימים שונים. טעות מאותו שורש מאפסת. מחושב מהתשובות ולא נשמר. */
  function status(saved, attempts, byEx) {
    if (!saved || !saved.map) return [];
    return ORDER.filter(function (k) { return saved.map[k] && ROOTS[k]; }).map(function (k) {
      var days = {};
      attempts.filter(function (a) { return a.date > saved.date; }).sort(function (a, b) { return a.date - b.date; }).forEach(function (a) {
        if (a.tag && rootOf(a.tag) === k) { days = {}; return; }
        var e = byEx[a.ex];
        if (a.outcome === 'correct' && e && e.ex.errors.some(function (x) { return rootOf(x.tag) === k; })) days[a.day || EB().dayKey(a.date)] = 1;
      });
      var n = Math.min(Object.keys(days).length, PROOF_DAYS), s = saved.map[k];
      return { key: k, st: s.st, w: s.w || 0, said: s.said || '', better: s.better || '', days: n, closed: s.st === 'slip' || n >= PROOF_DAYS };
    }).sort(function (a, b) { return (a.closed - b.closed) || b.w - a.w; });
  }
  /* תרגול: עד שני שורשים פתוחים, לסירוגין. קודם תרגילים חדשים, אחר כך כאלה שנכשלו, ואז הישנים. בלי מה שנענה היום. */
  function practice(list, topics, attempts, now, size) {
    var last = {}, today = EB().dayKey(now);
    attempts.slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (a) { last[a.ex] = a; });
    var used = {}, qs = list.filter(function (c) { return !c.closed; }).slice(0, 2).map(function (c) {
      var q = [];
      topics.forEach(function (t) { t.exercises.forEach(function (e) {
        var l = last[e.id];
        if (l && EB().dayKey(l.date) === today) return;
        if (e.errors.some(function (x) { return rootOf(x.tag) === c.key; })) q.push({ ex: e, topicId: t.id, r: l ? (l.outcome === 'correct' ? l.date : 2) : e.type === 'choose' ? 1 : 0 });
      }); });
      return q.sort(function (a, b) { return a.r - b.r; });
    }), out = [], more = true;
    while (out.length < size && more) {
      more = false;
      qs.forEach(function (q) {
        while (q.length && used[q[0].ex.id]) q.shift();
        if (q.length && out.length < size) { var x = q.shift(); used[x.ex.id] = 1; out.push({ ex: x.ex, topicId: x.topicId }); more = true; }
      });
    }
    return out;
  }
  function due(saved, now) { return !saved || !saved.map || EB().daysBetween(saved.date, now) >= AGAIN; }

  var api = { ROOTS: ROOTS, WARM: WARM, PROOF_DAYS: PROOF_DAYS, judge: judge, rootOf: rootOf, suspects: suspects, probes: probes, verdict: verdict, conclude: conclude, status: status, practice: practice, due: due };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EBRoots = api;
})(typeof window !== 'undefined' ? window : globalThis);
