/* מסלול העברית, כיתה ו׳ — התוכן של הפעילויות (24/12/2026). כאן מוסיפים ומתקנים משפטים ומילים.
   כל בנק מחולק לשלוש רמות. אחרי | באה המשמעות באנגלית (למצבי עב+EN ו-EN).
   תגיות במשפט: n שם עצם · v פועל · a שם תואר · p מילת יחס · g כינוי גוף · k מילת קישור · S נושא · V נשוא · x מילה אחרת.
   מילים שאפשר לקרוא בשתי דרכים בלי ניקוד (למשל "כבד", "חכמה") לא נכנסות למיון. */
var HEB6 = {
  /* ---------- שם עצם, פועל, שם תואר ---------- */
  pos: [[
    'הכלב/n השחור/a נובח/v בחצר/n|The black dog is barking in the yard',
    'הילדה/n ציירה/v פרח/n אדום/a|The girl drew a red flower',
    'הרוח/n הקרה/a נשבה/v בלילה/n|The cold wind blew at night',
    'סבתא/n אפתה/v עוגה/n טעימה/a|Grandma baked a tasty cake',
    'הציפור/n הקטנה/a עפה/v לקן/n|The little bird flew to the nest',
    'הנהג/n עצר/v ליד/p הרמזור/n|The driver stopped next to the traffic light',
    'החתול/n שתה/v חלב/n קר/a|The cat drank cold milk',
    'התלמידים/n פתרו/v חידה/n קשה/a|The students solved a hard riddle',
    'האיש/n הגבוה/a ישב/v על/p הספסל/n|The tall man sat on the bench',
    'הגנן/n השקה/v דשא/n ירוק/a|The gardener watered green grass',
    'השמש/n החמה/a זרחה/v מעל/p הים/n|The hot sun rose above the sea',
    'המורה/n סיפרה/v סיפור/n קצר/a|The teacher told a short story'
  ], [
    'הנמלים/n החרוצות/a אספו/v גרגרים/n קטנים/a|The hardworking ants gathered small grains',
    'הטבח/n חתך/v ירקות/n ובישל/v מרק/n|The cook cut vegetables and cooked soup',
    'המטיילים/n העייפים/a הגיעו/v לפסגה/n הגבוהה/a|The tired hikers reached the high peak',
    'הספר/n הישן/a נפל/v מהמדף/n העליון/a|The old book fell from the top shelf',
    'הגשם/n החזק/a מילא/v שלוליות/n עמוקות/a|The heavy rain filled deep puddles',
    'הדייג/n הסבלני/a זרק/v רשת/n כבדה/a|The patient fisherman threw a heavy net',
    'הילדים/n בנו/v ארמון/n גדול/a וקישטו/v אותו/x|The children built a big castle and decorated it',
    'השכנה/n הנחמדה/a הביאה/v עוגיות/n טריות/a|The nice neighbor brought fresh cookies',
    'הנמר/n זינק/v מהסלע/n ונעלם/v ביער/n|The leopard leaped from the rock and vanished in the forest',
    'הכבאים/n האמיצים/a כיבו/v שריפה/n גדולה/a|The brave firefighters put out a big fire',
    'אבא/n תיקן/v אופניים/n ישנים/a וצבע/v אותם/x|Dad fixed old bicycles and painted them',
    'הסירה/n הלבנה/a שטה/v על/p האגם/n השקט/a|The white boat sailed on the quiet lake'
  ], [
    'הריצה/n הארוכה/a התישה/v שחקנים/n צעירים/a|The long run wore out young players',
    'מהסדק/n בקיר/n הציצה/v לטאה/n ירוקה/a|From the crack in the wall peeked a green lizard',
    'אחרי/p ההפסקה/n חזרו/v התלמידים/n לכיתה/n|After the break the students returned to the classroom',
    'השחייה/n במים/n הקרים/a חיזקה/v אותנו/x|Swimming in the cold water made us stronger',
    'בפתח/n המערה/n ישן/v דוב/n גדול/a|At the opening of the cave slept a big bear',
    'הספר/n הישן/a שכב/v על/p המדף/n|The old book lay on the shelf',
    'לפתע/x נשמעה/v צעקה/n חזקה/a מהחצר/n|Suddenly a loud shout was heard from the yard',
    'הילד/n האמיץ/a קפץ/v מהר/x למים/n הקרים/a|The brave boy jumped quickly into the cold water',
    'השוער/n זינק/v ימינה/x ועצר/v כדור/n מהיר/a|The goalkeeper dived to the right and stopped a fast ball',
    'הקריאה/n בספרים/n מרחיבה/v אוצר/n מילים/n|Reading books expands vocabulary',
    'ליד/p הנחל/n צמחו/v סביונים/n צהובים/a|Yellow groundsels grew next to the stream',
    'המחשבה/n על/p החופשה/n שימחה/v אותי/x|The thought of the vacation made me happy'
  ]],
  words: {   /* למיון: 0 = רמה 1, 1 = רמות 2–3 */
    n: ['שולחן|table,קלמר|pencil case,עיפרון|pencil,מכונית|car,מטוס|airplane,חולצה|shirt,ארנב|rabbit,ספרייה|library,מטרייה|umbrella,גיטרה|guitar,אבטיח|watermelon,כיסא|chair,חלון|window,תרנגולת|hen',
      'ידידות|friendship,הליכה|walking (a walk),שחייה|swimming (the sport),מחשבה|thought,התרגשות|excitement,אומץ|courage,זיכרון|memory,חגיגה|celebration,חלום|dream,סבלנות|patience,הפתעה|surprise,ילדות|childhood,קפיצה|a jump,צחוק|laughter'],
    v: ['רקדנו|we danced,כתבתי|I wrote,אכלנו|we ate,טיפסה|she climbed,בישלו|they cooked,ישנתי|I slept,שיחקנו|we played,ציירה|she drew,הלכתם|you walked,נסעו|they traveled,שרנו|we sang,ניגנה|she played music,אספתי|I collected,סיפרו|they told',
      'התעורר|he woke up,נרדמתי|I fell asleep,יטפס|he will climb,תנצחו|you will win,התרגשנו|we got excited,הצליח|he succeeded,הדליקה|she lit,נפגשו|they met,אחפש|I will search,ישתתפו|they will take part,הסתתרו|they hid,תזכרי|you will remember,נעלמו|they disappeared,חייכה|she smiled'],
    a: ['גדול|big,אדומה|red,קטנים|small,גבוהה|tall,מתוקים|sweet,ירוקות|green,עגול|round,ארוכה|long,נקי|clean,צעירה|young,עגולות|round,כחולה|blue,חדשים|new,יפהפייה|very beautiful',
      'סבלני|patient,ידידותי|friendly,חברותית|sociable,אמיצים|brave,עדינה|gentle,זהיר|careful,נדיבים|generous,אדיבה|polite,מוזר|strange,נמרצת|energetic,רגועה|calm,נדירים|rare,מסוכנת|dangerous,שקופה|transparent'],
    p: 'על|on,אל|to,ליד|next to,מעל|above,בתוך|inside,לפני|before,אחרי|after,בלי|without,בין|between,סביב|around,מול|opposite',
    g: 'אני|I,אתה|you (m),הוא|he,היא|she,אנחנו|we,אתם|you (plural),אתן|you (f plural),הם|they,הן|they (f)',
    k: 'כי|because,אבל|but,או|or,לכן|therefore,אולם|however,כאשר|when,אם|if'
  },
  /* ---------- מילות יחס, כינויי גוף, מילות קישור ---------- */
  small: [[
    'הספר מונח על/p השולחן|The book is lying on the table',
    'החתול ישן בין/p הכריות|The cat is sleeping between the pillows',
    'הוא/g אוהב לשחק כדורגל|He likes to play soccer',
    'אנחנו/g נוסעים מחר לטיול|We are going on a trip tomorrow',
    'הכדור התגלגל אל/p הכביש|The ball rolled to the road',
    'הן/g שרו שיר יפה|They sang a beautiful song',
    'היא/g קוראת ספר עבה|She is reading a thick book',
    'העץ גדל ליד/p הבית|The tree grew next to the house',
    'אתם/g הגעתם בזמן|You arrived on time',
    'המטוס טס מעל/p העיר|The plane flew above the city',
    'אכלתי מרק כי/k היה קר|I ate soup because it was cold',
    'רצינו לצאת אבל/k ירד גשם|We wanted to go out but it rained'
  ], [
    'הוא/g התיישב מול/p החלון|He sat down opposite the window',
    'אני/g גר ליד/p הים|I live near the sea',
    'היא/g הניחה שטיח מתחת/p לכיסא|She put a rug under the chair',
    'הם/g רצו סביב/p המגרש|They ran around the field',
    'אנחנו/g נפגשים לפני/p השיעור|We meet before the lesson',
    'היא/g נשארה בבית כי/k הייתה חולה|She stayed home because she was sick',
    'הוא/g התאמן אבל/k לא ניצח|He trained but did not win',
    'אתם/g רוצים תפוח או/k אגס|You want an apple or a pear',
    'אתן/g מדברות אחרי/p המופע|You are speaking after the show',
    'הם/g התחבאו בתוך/p ארון ישן|They hid inside an old closet'
  ], [
    'אני/g מחכה ליד/p השער כי/k איחרתי|I am waiting by the gate because I was late',
    'הוא/g חיפש מתחת/p למיטה אבל/k הכדור נעלם|He searched under the bed but the ball was gone',
    'אנחנו/g נצא אחרי/p הארוחה אם/k יפסיק הגשם|We will go out after the meal if the rain stops',
    'הם/g טיפסו על/p ההר אולם/k לא הגיעו לפסגה|They climbed the mountain, however they did not reach the peak',
    'כאשר/k הגענו הוא/g כבר ישב בתוך/p האולם|When we arrived he was already sitting inside the hall',
    'אתם/g תשבו בין/p השורות או/k תעמדו בצד|You will sit between the rows or stand at the side',
    'היא/g קראה לפני/p השינה כי/k הספר היה מותח|She read before going to sleep because the book was thrilling',
    'הן/g עמדו מול/p הקהל אבל/k לא התרגשו|They stood in front of the audience but were not nervous'
  ]],
  /* ---------- נושא ונשוא ---------- */
  subj: [[
    'הכלב/S נבח/V בלילה|The dog barked at night',
    'הילדים/S שיחקו/V בחצר|The children played in the yard',
    'הגשם/S ירד/V כל היום|The rain fell all day',
    'המורה/S הסבירה/V את השיעור|The teacher explained the lesson',
    'הפרחים/S פרחו/V באביב|The flowers bloomed in spring',
    'סבא/S קרא/V עיתון|Grandpa read a newspaper',
    'הרכבת/S הגיעה/V לתחנה|The train arrived at the station',
    'הציפורים/S בנו/V קן על הענף|The birds built a nest on the branch',
    'המלצר/S הגיש/V את הקינוח|The waiter served the dessert',
    'הדבורים/S עפו/V אל הכוורת|The bees flew to the hive'
  ], [
    'בבוקר יצאו/V המטיילים/S לדרך|In the morning the hikers set out',
    'מעל הבית חג/V נשר/S|Above the house circled a vulture',
    'בסתיו נודדות/V הציפורים/S לדרום|In autumn the birds migrate south',
    'בשדה רעו/V הכבשים/S בשקט|In the field the sheep grazed quietly',
    'ליד הנחל ישבה/V צפרדע/S|By the stream sat a frog',
    'לפתע נפתחה/V הדלת/S|Suddenly the door opened',
    'בסוף היום חזרו/V הפועלים/S הביתה|At the end of the day the workers returned home',
    'על הגג שכב/V חתול/S|On the roof lay a cat',
    'אחרי ההפסקה נכנסו/V התלמידים/S לכיתה|After the break the students entered the classroom',
    'אתמול הגיעו/V האורחים/S מוקדם|Yesterday the guests arrived early'
  ], [
    'את המכתב כתבה/V הילדה/S לסבתא|The girl wrote the letter to Grandma',
    'את החלון שבר/V הכדור/S|The ball broke the window',
    'את העוגה אפה/V אבא/S לכבוד שבת|Dad baked the cake for Shabbat',
    'את הגן משקה/V הגנן/S בכל בוקר|The gardener waters the garden every morning',
    'לחתולים הרעבים הביאה/V השכנה/S אוכל|The neighbor brought food to the hungry cats',
    'את השיר הלחין/V הזמר/S לפני שנה|The singer composed the song a year ago',
    'בידו החזיק/V השוטר/S פנס|The police officer held a flashlight in his hand',
    'את הכבשים הוביל/V הרועה/S אל הבאר|The shepherd led the sheep to the well',
    'לתלמידים חילקה/V המורה/S מחברות חדשות|The teacher handed out new notebooks to the students',
    'את ההר הגבוה כיסה/V השלג/S|The snow covered the high mountain'
  ]],
  people: ['הרופא|the doctor,הרופאה|the doctor (f),הרופאים|the doctors,הרופאות|the doctors (f)', 'השחקן|the player,השחקנית|the player (f),השחקנים|the players,השחקניות|the players (f)',
    'הזמר|the singer,הציירת|the painter (f),הזמרים|the singers,הציירות|the painters (f)', 'השכן|the neighbor,השכנה|the neighbor (f),השכנים|the neighbors,השכנות|the neighbors (f)', 'התלמיד|the student,התלמידה|the student (f),התלמידים|the students,התלמידות|the students (f)'],
  groups: ['צוות הרופאים|the team of doctors,מנהל החנויות|the manager of the stores,מאמן הנבחרות|the coach of the teams,נהג האוטובוסים|the driver of the buses',
    'קבוצת הרוקדים|the group of dancers,להקת הזמרים|the band of singers,נבחרת השחקנים|the team of players,משפחת השכנים|the family of neighbors',
    'ילדי השכונה|the children of the neighborhood,חברי הוועד|the members of the committee,הצייר והציירת|the painter (m) and the painter (f),תלמידי הכיתה|the students of the class',
    'תלמידות הכיתה|the girls of the class,הציירת והסופרת|the painter (f) and the writer (f),אחיות המחלקה|the nurses of the ward,שחקניות ההצגה|the actresses of the play'],
  present: ['מגיע,מגיעה,מגיעים,מגיעות|arriving', 'ממתין,ממתינה,ממתינים,ממתינות|waiting', 'עובד,עובדת,עובדים,עובדות|working', 'מתאמן,מתאמנת,מתאמנים,מתאמנות|training', 'מחייך,מחייכת,מחייכים,מחייכות|smiling', 'מקשיב,מקשיבה,מקשיבים,מקשיבות|listening', 'ממהר,ממהרת,ממהרים,ממהרות|hurrying'],
  /* ---------- זמנים ---------- */
  tense: [[
    'כתבתי|I wrote,שמרנו|we guarded,אכלתם|you ate,הלכנו|we walked,שיחקתי|I played,קפצתי|I jumped,למדתם|you studied,סיפרתי|I told,רקדנו|we danced',
    'כותבת|is writing,שומרים|are guarding,אוכלות|are eating,הולכים|are walking,משחקות|are playing,קופצים|are jumping,לומדות|are studying,רוקדת|is dancing,יושבים|are sitting',
    'אכתוב|I will write,נשמור|we will guard,תאכלו|you will eat,תלכי|you will go,אשחק|I will play,יקפצו|they will jump,תלמדי|you will study,ירקדו|they will dance,נרוץ|we will run'
  ], [
    'ציירה|she drew,טיפסו|they climbed,בישלת|you cooked,התלבשנו|we got dressed,הזמנתי|I invited,חזרנו|we returned,הצלחתם|you succeeded,ביקרנו|we visited,נרדמה|she fell asleep',
    'מצייר|is drawing,מטפסת|is climbing,מבשל|is cooking,מתלבשת|is getting dressed,מזמין|is inviting,חוזרים|are returning,מצליחה|is succeeding,מבקרים|are visiting,נרדמים|are falling asleep',
    'נצייר|we will draw,נטפס|we will climb,יבשלו|they will cook,תתלבשו|you will get dressed,נזמין|we will invite,אחזור|I will return,תצליחי|you will succeed,יבקרו|they will visit,אירדם|I will fall asleep'
  ], [
    'נולדתי|I was born,נזכרתי|I remembered,הופיעה|she appeared,הסתיימו|they ended,נשברה|it broke,נכנסה|she entered,נשארו|they stayed,הבטיחה|she promised',
    'נזכרים|are remembering,מופיעה|is appearing,מסתיימים|are ending,נכנסים|are entering,נשארים|are staying,נעלמות|are disappearing,מבטיח|is promising,נולדים|are being born',
    'תיזכרו|you will remember,יופיעו|they will appear,יסתיים|it will end,ייכנס|he will enter,נישאר|we will stay,ייעלמו|they will disappear,נבטיח|we will promise,תיפול|she will fall'
  ]],
  time: [[   /* משפט | אפשרויות | מספר הנכונה (מ-0) | אנגלית. במשפט עתיד אין מסיח בהווה: "מחר אני נוסע" תקין */
    'אתמול ___ במשחק|ניצחנו,מנצחים,ננצח|0|Yesterday we won the game',
    'מחר ___ לים עם המשפחה|נסעתי,אסע,ייסע|1|Tomorrow I will go to the sea with the family',
    'עכשיו אבא ___ ארוחת ערב|הכין,מכין,מכינה|1|Dad is making supper now',
    'בשבוע שעבר ___ סרט מצחיק|ראינו,רואים,נראה|0|Last week we saw a funny movie',
    'בשנה הבאה אחותי ___ לכיתה א׳|עלתה,תעלה,אעלה|1|Next year my sister will move up to first grade',
    'כל יום בשבע אני ___ לבית הספר|הולכים,הולך,ילך|1|Every day at seven I go to school',
    'לפני שעה ___ את הכלים|שטפתי,שוטף,אשטוף|0|An hour ago I washed the dishes',
    'מחרתיים הם ___ אלינו|באו,יבואו,נבוא|1|The day after tomorrow they will come to us',
    'בחורף שעבר ___ שלג בהרים|ירד,יורד,יירד|0|Last winter snow fell in the mountains', 'מחר בבוקר המורה ___ לנו את התשובה|גילתה,תגלה,אגלה|1|Tomorrow morning the teacher will reveal the answer to us', 'תראו! הציפור ___ עכשיו מעל הבית|עפה,עף,תעוף|0|Look! The bird is flying above the house now', 'ביום ראשון שעבר ___ ספר מהספרייה|לקחתי,לוקח,אקח|0|Last Sunday I took a book from the library'
  ], [
    'שלשום סבתא ___ לנו סיפור|סיפרה,מספרת,תספר|0|The day before yesterday Grandma told us a story',
    'בחופש הבא ___ לשחות|למדתי,אלמד,למדנו|1|On the next vacation I will learn to swim',
    'שקט, המורה ___ עכשיו|דיברה,מדברת,מדברים|1|Quiet, the teacher is speaking now',
    'בעוד שבוע ___ את התוצאות|קיבלנו,נקבל,קיבלו|1|In a week we will get the results',
    'אמש ___ ירח מלא|זרח,זורח,יזרח|0|Last night a full moon shone',
    'בקרוב ___ כאן גן שעשועים|בנו,יבנו,בניתם|1|Soon they will build a playground here',
    'כרגע השחקנים ___ לשריקה|חיכו,מחכים,יחכו|1|Right now the players are waiting for the whistle',
    'בצעירותו סבא ___ בכפר קטן|עבד,עובד,יעבוד|0|In his youth Grandpa worked in a small village'
  ], [
    'אחרי שהגשם פסק ___ החוצה|יצאנו,יוצאים,נצא|0|After the rain stopped we went outside',
    'כאשר תסיימו את העבודה ___ להפסקה|יצאתם,תצאו,יצאנו|1|When you finish the work you will go out for a break',
    'אם תתאמנו היטב ___ בתחרות|הצלחתם,תצליחו,הצליחו|1|If you train well you will succeed in the contest',
    'לפני שהטלפון הומצא אנשים ___ מכתבים|שלחו,שולחים,ישלחו|0|Before the telephone was invented people sent letters',
    'הביטו, השמש ___ ממש ברגע זה|שוקע,שוקעת,תשקע|1|Look, the sun is setting at this very moment',
    'הוא סגר את הספר ו___ את האור|כיבה,מכבה,יכבה|0|He closed the book and turned off the light',
    'היא תחזור הביתה ו___ אלינו|התקשרה,תתקשר,אתקשר|1|She will return home and call us',
    'הילד התעורר מוקדם ו___ שיניים|צחצח,מצחצח,יצחצח|0|The boy woke up early and brushed his teeth'
  ]],
  /* ---------- מכונת הפועל: שורש, צורת העתיד, המשך המשפט, אנגלית עבר/עתיד ---------- */
  verbs: ['כתב|כתוב|מכתב|wrote|write|a letter', 'שמר|שמור|על הכלב|guarded|guard|the dog', 'סגר|סגור|את השער|closed|close|the gate', 'למד|למד|שיר חדש|learned|learn|a new song', 'שלח|שלח|חבילה|sent|send|a package',
    'פתח|פתח|את החלון|opened|open|the window', 'רקד|רקוד|במסיבה|danced|dance|at the party', 'זרק|זרוק|את הכדור|threw|throw|the ball', 'קפץ|קפוץ|בחבל|jumped|jump|rope', 'שמע|שמע|סיפור|heard|hear|a story',
    'לבש|לבש|מעיל|wore|wear|a coat', 'תפס|תפוס|את הכדור|caught|catch|the ball', 'בדק|בדוק|את התשובות|checked|check|the answers', 'רכב|רכב|על אופניים|rode|ride|a bicycle'],
  /* ---------- שורשים ---------- */
  root: [
    'כתיבה:כתב|writing,מכתב:כתב|a letter,מחברת:חבר|notebook,תלמיד:למד|student,ספרייה:ספר|library,שמירה:שמר|guarding,מסגרת:סגר|frame,משחק:שחק|game,רקדנית:רקד|dancer,קופץ:קפץ|jumping,צבעוני:צבע|colorful,שליח:שלח|messenger,עבודה:עבד|work,אוכל:אכל|food,מטבח:טבח|kitchen,גדולה:גדל|big',
    'התלבשנו:לבש|we got dressed,הפתעה:פתע|surprise,מחשבה:חשב|thought,תזמורת:זמר|orchestra,תחבושת:חבש|bandage,הסברתי:סבר|I explained,משקפיים:שקף|glasses,מברשת:ברש|brush,תפקיד:פקד|role,מדפסת:דפס|printer,התרגשות:רגש|excitement,מצלמה:צלם|camera,הקשבה:קשב|listening,מסעדה:סעד|restaurant,משמרת:שמר|shift,מזכרת:זכר|souvenir',
    'הסתדרתי:סדר|I managed,הסתפרה:ספר|she got a haircut,השתמשתי:שמש|I used,הצטלמנו:צלם|we had our picture taken,הצטרפו:צרף|they joined,השתקפות:שקף|reflection,התחברות:חבר|connecting,התקדמות:קדם|progress,מתנדבים:נדב|volunteers,השתלבה:שלב|she fit in,התבגרות:בגר|growing up,מסתתרים:סתר|are hiding,הזדמנות:זמן|opportunity,הזדרזו:זרז|they hurried'
  ],
  fam: {   /* שורש: המשפחה ; מילים דומות שאינן מהמשפחה */
    'כתב': 'כתיבה|writing,מכתב|letter,כתובת|address,הכתבה|dictation,התכתבו|they wrote to each other;כותל|wall,כתר|crown,כתום|orange',
    'שמר': 'שמירה|guarding,שומר|guard,משמרת|shift,שמורה|nature reserve,משומר|preserved;שמש|sun,שמן|oil,שמיים|sky',
    'למד': 'תלמיד|student,לימוד|study,מלמד|teaches,לומדת|is studying,למדן|studious person;מלפפון|cucumber,דלי|bucket,מדליה|medal',
    'גדל': 'מגדל|tower,גידול|growing,גדול|big,הגדלה|enlargement,גודל|size;גדר|fence,גדי|kid (young goat),דגל|flag',
    'חבר': 'חברות|friendship,מחברת|notebook,חיבור|joining,התחבר|he connected,חבורה|group of friends;חרב|sword,בחור|young man,חבל|rope',
    'זכר': 'זיכרון|memory,מזכרת|souvenir,תזכורת|reminder,נזכר|he remembered,הזכרה|a mention;זכוכית|glass,כרוז|poster,זכייה|winning',
    'שלח': 'שליח|messenger,משלוח|delivery,משלחת|delegation,נשלח|was sent,שליחות|errand;שלט|sign,לחש|whisper,חלש|weak',
    'עבד': 'עבודה|work,עובד|worker,מעבדה|laboratory,עיבוד|processing,מעובד|processed;עברית|Hebrew,דבורה|bee,עדשה|lens',
    'רכב': 'רכבת|train,מרכבה|chariot,רוכב|rider,הרכבה|assembly,מורכב|complex;רחוב|street,כרוב|cabbage,ברכה|blessing',
    'פתח': 'מפתח|key,פתיחה|opening,נפתח|was opened,פותחן|opener,פתוח|open;תפוח|apple,פתק|note,פחית|can',
    'שפט': 'משפט|trial,שופט|judge,שיפוט|judging,נשפט|was judged,משפטי|legal;פשוט|simple,טיפש|silly,שפה|language',
    'אסף': 'אוסף|collection,איסוף|collecting,אסיפה|assembly,נאסף|was collected,מאסף|collects;סוף|end,אסון|disaster,פסל|statue',
    'לבש': 'תלבושת|uniform,לבוש|dressed,מלבושים|garments,התלבש|he got dressed,הלבשה|clothing;שביל|path,בישול|cooking,שלב|stage'
  },
  more: { 'בחר': 'בחירה|choice,נבחרת|team,בוחר|chooses,נבחר|was chosen', 'עבר': 'מעבר|passage,עוברת|is passing,העברה|transfer,מעבורת|ferry', 'ברך': 'ברכה|blessing,מבורך|blessed,ברוך|blessed,התברך|was blessed',
    'רשם': 'רשימה|list,מרשם|prescription,נרשם|he signed up,תרשים|chart', 'סגר': 'מסגרת|frame,סגור|closed,הסגר|quarantine,נסגר|was closed' },
  near: [['חבר', 'בחר'], ['עבד', 'עבר'], ['רכב', 'ברך'], ['שמר', 'רשם'], ['אסף', 'סגר'], ['פתח', 'שפט']],
  weakRoot: ['נתן|to give', 'נפל|to fall', 'נסע|to travel', 'ישב|to sit', 'ירד|to go down', 'יצא|to go out', 'ילד|birth', 'קום|to rise', 'ידע|to know', 'ישן|to sleep', 'ראה|to see', 'שתה|to drink', 'רוץ|to run', 'טוס|to fly', 'נטע|to plant', 'נבט|to look', 'שוב|to return', 'נצל|to save', 'בנה|to build', 'עלה|to go up', 'קנה|to buy', 'ירש|to inherit'],
  weak: [ /* מילה:שורש */
    'שתייה:שתה|drinking,ריצה:רוץ|running,טיסה:טוס|flight,קנייה:קנה|buying,בנייה:בנה|building,עלייה:עלה|going up,ראייה:ראה|sight,מטוס:טוס|airplane,מתנה:נתן|gift,מקום:קום|place',
    'מתנה:נתן|gift,מפולת:נפל|landslide,הסעה:נסע|transport,מושב:ישב|seat,הורדה:ירד|lowering,הוצאה:יצא|taking out,הולדת:ילד|birth,מקום:קום|place,הודעה:ידע|message,מראה:ראה|mirror,מרוץ:רוץ|race,תשובה:שוב|answer,מבנה:בנה|building',
    'מטע:נטע|orchard,מבט:נבט|a look,הצלה:נצל|rescue,שינה:ישן|sleep,מורשת:ירש|heritage,מולדת:ילד|homeland,תקומה:קום|revival,מודעה:ידע|notice,תושב:ישב|resident,מורד:ירד|slope,מתן:נתן|giving,תוצאה:יצא|result,מעלית:עלה|elevator,מפל:נפל|waterfall,משתה:שתה|feast'
  ],
  weakFam: {
    'ישב': 'מושב|seat,ישיבה|sitting,תושב|resident,יישוב|settlement;שבוע|week,שביל|path,בישול|cooking',
    'נתן': 'מתנה|gift,נתינה|giving,מתן|giving,ניתן|was given;תנור|oven,תנין|crocodile,נתיב|path',
    'ידע': 'הודעה|message,מודעה|notice,ידיעה|news item,נודע|became known;עדר|herd,דעיכה|fading,עדשה|lens',
    'ירד': 'ירידה|going down,מורד|slope,הורדה|lowering,יורד|goes down;דירה|apartment,ורד|rose,דרור|sparrow',
    'יצא': 'יציאה|exit,הוצאה|taking out,תוצאה|result,יוצא|goes out;מציאה|a find,צוואר|neck,צאן|sheep',
    'ילד': 'ילדות|childhood,מולדת|homeland,לידה|birth,תולדות|history;דלי|bucket,דלת|door,גלידה|ice cream',
    'קום': 'מקום|place,הקמה|setting up,תקומה|revival,קומה|floor;קמח|flour,מקל|stick,קסם|magic',
    'נפל': 'נפילה|a fall,מפולת|landslide,נופל|falling,מפל|waterfall;פלא|wonder,תפילה|prayer,פלפל|pepper'
  },
  /* ---------- אוצר מילים ---------- */
  syn: [
    'שמח=עליז|happy,יפה=נאה|beautiful,חכם=נבון|wise,מהיר=זריז|fast,כעס=רוגז|anger,פחד=אימה|fear,מתנה=שי|gift,חבר=ידיד|friend,שמש=חמה|sun,ירח=לבנה|moon,גשם=מטר|rain,סוף=סיום|end,דיבר=שוחח|talked,הביט=הסתכל|looked,עזרה=סיוע|help',
    'עצוב=עגום|sad,עשיר=אמיד|rich,עני=דל|poor,אמיץ=נועז|brave,מיהר=נחפז|hurried,קטן=זעיר|tiny,גדול=עצום|huge,פתאום=לפתע|suddenly,אולי=ייתכן|maybe,שקט=דממה|silence,טעות=שגיאה|mistake,תשובה=מענה|answer,ארמון=טירה|castle,סערה=סופה|storm,להסתיר=להחביא|to hide',
    'חרוץ=שקדן|hardworking,מפורסם=נודע|famous,השתוקק=נכסף|longed,מותש=תשוש|exhausted,עתיק=קדום|ancient,שבח=הלל|praise,גערה=נזיפה|scolding,משונה=מוזר|strange,ברור=נהיר|clear,צנוע=עניו|modest,שלווה=רוגע|calm,צרה=מצוקה|trouble,נימוק=הסבר|reason'
  ],
  ant: [
    'גדול=קטן|big / small,חם=קר|hot / cold,יום=לילה|day / night,פתוח=סגור|open / closed,מהיר=איטי|fast / slow,רטוב=יבש|wet / dry,חדש=ישן|new / old,חזק=חלש|strong / weak,עמוק=רדוד|deep / shallow,התחלה=סוף|beginning / end,מלא=ריק|full / empty,קל=קשה|easy / hard',
    'ניצחון=הפסד|victory / defeat,אמת=שקר|truth / lie,עליז=עצוב|cheerful / sad,נדיב=קמצן|generous / stingy,אמיץ=פחדן|brave / coward,חרוץ=עצלן|hardworking / lazy,שלום=מלחמה|peace / war,עשיר=עני|rich / poor,עבר=עתיד|past / future,כניסה=יציאה|entrance / exit,בנה=הרס|built / destroyed,שיבח=גינה|praised / condemned,זכר=שכח|remembered / forgot',
    'אופטימי=פסימי|optimistic / pessimistic,צנוע=יהיר|modest / arrogant,שפע=מחסור|plenty / shortage,זמני=קבוע|temporary / permanent,טבעי=מלאכותי|natural / artificial,התיר=אסר|allowed / forbade,הסכים=סירב|agreed / refused,הצטרף=פרש|joined / quit,גמיש=נוקשה|flexible / rigid,נדיר=נפוץ|rare / common,פרטי=ציבורי|private / public'
  ],
  synCtx: [[
    'סבא הביט* בתמונה הישנה|הסתכל|looked|Grandpa looked at the old picture', 'קיבלתי שי* ליום ההולדת|מתנה|gift|I got a gift for my birthday', 'הילדה שוחחה* עם המורה|דיברה|talked|The girl talked with the teacher',
    'הארנב הזריז* ברח מהשועל|המהיר|the fast one|The quick rabbit escaped from the fox', 'החבר הגיש סיוע* לפצוע|עזרה|help|The friend gave help to the injured person', 'המטר* הרטיב את הבגדים|הגשם|the rain|The rain wet the clothes',
    'הילד עליז* כי היום יום הולדתו|שמח|happy|The boy is cheerful because today is his birthday', 'בלילה הלבנה* האירה את הדרך|הירח|the moon|At night the moon lit the way', 'דודה שלי גרה בבית נאה*|יפה|beautiful|My aunt lives in a pretty house', 'הזקן הנבון* נתן עצה טובה|החכם|the wise one|The wise old man gave good advice'
  ], [
    'לפתע* נשמע רעש חזק|פתאום|suddenly|Suddenly a loud noise was heard', 'המלך גר בטירה* גדולה|בארמון|in a castle|The king lived in a big castle', 'התלמיד תיקן את השגיאה*|הטעות|the mistake|The student corrected the mistake',
    'ביער שררה דממה* מוחלטת|שקט|silence|There was complete silence in the forest', 'האיש האמיד* תרם כסף רב|העשיר|the rich one|The wealthy man donated a lot of money', 'הנער נחפז* אל התחנה|מיהר|hurried|The boy hurried to the station',
    'סופה* חזקה עקרה עצים|סערה|storm|A strong storm uprooted trees', 'על העלה טיפסה נמלה זעירה*|קטנה|tiny|A tiny ant climbed on the leaf', 'הלוחם הנועז* הציל את חבריו|האמיץ|the brave one|The daring fighter saved his friends', 'עדיין לא קיבלתי מענה* למכתב|תשובה|an answer|I still have not received an answer to the letter'
  ], [
    'המטיילים התשושים* נרדמו מיד|המותשים|the exhausted ones|The exhausted hikers fell asleep at once', 'המדען העניו* לא סיפר על הפרס|הצנוע|the modest one|The modest scientist did not talk about the prize', 'מהחדר נשמע צליל משונה*|מוזר|strange|A strange sound was heard from the room',
    'המורה נזפה* בתלמיד שאיחר|גערה|scolded|The teacher scolded the student who was late', 'במוזאון מוצג כד קדום*|עתיק|ancient|An ancient jug is on display in the museum', 'הנוסע נכסף* לשוב הביתה|השתוקק|longed|The traveler longed to return home',
    'הסופר הנודע* חתם על הספרים|המפורסם|the famous one|The famous writer signed the books', 'הוא לא נתן שום נימוק* לאיחור|הסבר|a reason|He gave no reason for being late', 'התלמידה השקדנית* סיימה הכול בזמן|החרוצה|the hardworking one|The diligent student finished everything on time', 'על שפת האגם שררה שלווה*|רוגע|calm|There was calm at the edge of the lake'
  ]],
  antCtx: [[
    'המים בבריכה היו קרים*|חמים|hot|The water in the pool was cold', 'הדלת נפתחה* ברעש|נסגרה|closed|The door opened noisily', 'הצב האיטי* הגיע ראשון|המהיר|the fast one|The slow turtle arrived first',
    'הרחוב היה ריק* מאנשים|מלא|full|The street was empty of people', 'אחי שכח* את התיק בבית|זכר|remembered|My brother forgot the bag at home', 'הבגדים בחבל כבר יבשים*|רטובים|wet|The clothes on the line are already dry',
    'המזוודה הייתה כבדה* מאוד|קלה|light|The suitcase was very heavy', 'הסיפור התחיל* בכפר קטן|נגמר|ended|The story started in a small village', 'הילד עמד מאחורי* העץ|לפני|in front of|The boy stood behind the tree', 'החדר היה מואר* כשנכנסנו|חשוך|dark|The room was lit when we came in'
  ], [
    'השכן הקמצן* לא תרם דבר|הנדיב|the generous one|The stingy neighbor donated nothing', 'הקבוצה שלנו הפסידה* במשחק|ניצחה|won|Our team lost the game', 'הבניין הוקם* לפני שנה|נהרס|was destroyed|The building was put up a year ago',
    'המחירים בחנות עלו* השנה|ירדו|went down|The prices in the store went up this year', 'המבקר שיבח* את ההצגה|גינה|condemned|The critic praised the play', 'העד סיפר אמת* בבית המשפט|שקר|a lie|The witness told the truth in court',
    'היציאה* מהחניון חסומה|הכניסה|the entrance|The exit of the parking lot is blocked', 'השחקן הפחדן* ברח מהבמה|האמיץ|the brave one|The cowardly actor ran off the stage', 'הדוד העשיר* קנה בית גדול|העני|the poor one|The rich uncle bought a big house', 'בסוף הסיפור חזר השלום* לממלכה|המלחמה|the war|At the end of the story peace returned to the kingdom'
  ], [
    'הוא הסכים* לבוא לטיול|סירב|refused|He agreed to come on the trip', 'הפרח הזה נדיר* מאוד|נפוץ|common|This flower is very rare', 'השחקן היהיר* לא הודה בטעות|הצנוע|the modest one|The arrogant player did not admit the mistake',
    'הפתרון היה זמני* בלבד|קבוע|permanent|The solution was only temporary', 'השנה יש שפע* של פירות|מחסור|shortage|This year there is plenty of fruit', 'ההורים התירו* לנו להישאר|אסרו|forbade|The parents allowed us to stay',
    'הפרחים באגרטל מלאכותיים*|טבעיים|natural|The flowers in the vase are artificial', 'החבר שלי אופטימי* לגבי המשחק|פסימי|pessimistic|My friend is optimistic about the game', 'חבר חדש הצטרף* לקבוצה|פרש|quit|A new member joined the team', 'הצינור עשוי מחומר גמיש*|נוקשה|rigid|The pipe is made of a flexible material'
  ]],
  idiom: [
    'שם לב=התרכז בדבר|paid attention,פתח דף חדש=התחיל מהתחלה|turned over a new leaf,החזיק אצבעות=קיווה להצלחה|kept his fingers crossed,שתק כמו דג=לא אמר מילה|was silent as a fish,נתן אור ירוק=הרשה|gave the green light,יצא מהכלים=התרגז מאוד|lost his temper,שבר את הראש=חשב הרבה|racked his brains,לב אבן=אדם אכזרי|a heart of stone',
    'שפך את הלב=סיפר מה הוא מרגיש|poured his heart out,נפל בפח=רימו אותו|fell into a trap,נתן כתף=עזר לאחרים|lent a hand,הלך על ביצים=נזהר מאוד|walked on eggshells,על קצה המזלג=במעט ובקיצור|just a taste,הפך עולמות=עשה כל מאמץ|moved heaven and earth,בן לילה=מהר מאוד|overnight,אכל את הלב=הצטער מאוד|ate his heart out,עמד על דעתו=לא שינה את דעתו|stood his ground',
    'טיפה בים=מעט מאוד|a drop in the ocean,סלע המחלוקת=הנושא שרבים עליו|the bone of contention,נקודת תורפה=המקום החלש|a weak point,חרב פיפיות=דבר שמועיל וגם מזיק|a double-edged sword,קול קורא במדבר=אף אחד לא מקשיב לו|a voice in the wilderness,יצא בשן ועין=ניצל אבל נפגע|got out of it badly hurt,כקליפת השום=חסר כל ערך|worthless,קצרה ידו=אינו יכול לעזור|was unable to help'
  ],
  idFill: [[
    'המנהלת נתנה לנו ___ להתחיל בעבודה|אור ירוק,לב אבן,דף חדש|0|The principal gave us the green light to start the work', 'שאלתי אותו שוב ושוב, אבל הוא ___|פתח דף חדש,שתק כמו דג,החזיק אצבעות|1|I asked him again and again, but he was silent as a fish',
    'לפני המבחן אמא ___ בשבילי|החזיקה אצבעות,יצאה מהכלים,שתקה כמו דג|0|Before the test Mom kept her fingers crossed for me', 'אחרי הריב השלימו החברים ו___|שברו את הראש,יצאו מהכלים,פתחו דף חדש|2|After the fight the friends made up and turned over a new leaf',
    'המאמן ביקש: ___, אני מסביר עכשיו|לב אבן,שימו לב,אור ירוק|1|The coach asked: pay attention, I am explaining now', 'כששברו לו את הדגם שבנה, הוא ___|יצא מהכלים,החזיק אצבעות,נתן אור ירוק|0|When they broke the model he had built, he lost his temper', 'כל הערב ___ כדי לפתור את החידה|שתקתי כמו דג,פתחתי דף חדש,שברתי את הראש|2|All evening I racked my brains to solve the riddle', 'המלך הרשע לא ריחם על איש. היה לו ___|אור ירוק,לב אבן,דף חדש|1|The evil king had no mercy on anyone. He had a heart of stone'
  ], [
    'הילד התקשר לסבא ו___|שפך את הלב,נפל בפח,הלך על ביצים|0|The boy called Grandpa and poured his heart out', 'כשכולם ניקו את הכיתה, גם המורה ___|אכלה את הלב,נתנה כתף,נפלה בפח|1|When everyone cleaned the classroom, the teacher lent a hand too',
    'המרצה סיפר על ההיסטוריה רק ___|בן לילה,על ביצים,על קצה המזלג|2|The speaker told us just a taste of the history', 'השיר הצליח והזמר התפרסם ___|בן לילה,על קצה המזלג,כמו דג|0|The song succeeded and the singer became famous overnight',
    'אחותי כעסה, ולכן ___ לידה כל הערב|הלכנו על ביצים,נפלנו בפח,שפכנו את הלב|0|My sister was angry, so we walked on eggshells around her all evening', 'האיש שילם על טלפון וקיבל קופסה ריקה. הוא ___|נתן כתף,נפל בפח,עמד על דעתו|1|The man paid for a phone and got an empty box. He fell into a trap', 'כולם ניסו לשכנע אותה, אבל היא ___|נפלה בפח,שפכה את הלב,עמדה על דעתה|2|Everyone tried to convince her, but she stood her ground', 'ההורים ___ עד שמצאו את הכלב האובד|הפכו עולמות,הלכו על ביצים,נפלו בפח|0|The parents moved heaven and earth until they found the lost dog'
  ], [
    'תרמנו מעט כסף, אבל זו רק ___|חרב פיפיות,טיפה בים,נקודת תורפה|1|We donated a little money, but it is only a drop in the ocean', 'ההגנה החלשה היא ___ של הקבוצה|נקודת התורפה,סלע המחלוקת,קליפת השום|0|The weak defense is the weak point of the team',
    'האחים רבו, ו___ היה המחשב החדש|נקודת התורפה,הטיפה בים,סלע המחלוקת|2|The brothers argued, and the bone of contention was the new computer', 'הטלפון הוא ___: הוא עוזר וגם מפריע|חרב פיפיות,קול קורא במדבר,טיפה בים|0|The phone is a double-edged sword: it helps and also disturbs',
    'ביקשתי שוב ושוב שישמרו על הניקיון, אבל אני ___|סלע המחלוקת,קול קורא במדבר,טיפה בים|1|I asked again and again to keep the place clean, but I am a voice in the wilderness', 'הוא רצה לעזור לחברו, אבל ___|קצרה ידו,יצא בשן ועין,כקליפת השום|0|He wanted to help his friend, but he was unable to', 'הנהג ___ מהתאונה, ושבר את הרגל|קצרה ידו,כקליפת השום,יצא בשן ועין|2|The driver got out of the accident badly hurt, with a broken leg', 'בעיניו הכסף הוא ___, והחברות חשובה יותר|כקליפת השום,קול קורא במדבר,סלע המחלוקת|0|To him money is worthless, and friendship matters more'
  ]],
  /* ---------- פיסוק: ¡ = סימן קריאה (גם נקודה מתקבלת) · • = נקודה (גם סימן קריאה מתקבל) ---------- */
  punct: [[
    'מתי מתחיל הסרט?|When does the movie start', 'איזה יופי של שקיעה!|What a beautiful sunset', 'הרכבת יצאה מהתחנה.|The train left the station', 'למה השמיים כחולים?|Why is the sky blue', 'מי לקח את המחברת שלי?|Who took my notebook', 'אבא הכין ארוחת ערב.|Dad made supper',
    'כמה כיף שהגעתם!|How great that you came', 'הדוד גר בירושלים.|The uncle lives in Jerusalem', 'האם נעלת את הדלת?|Did you lock the door', 'איזו הפתעה נהדרת!|What a wonderful surprise', 'הגשם פסק לפני שעה.|The rain stopped an hour ago', 'לאן טסים בקיץ?|Where do people fly in the summer'
  ], [
    'קנינו בשוק עגבניות, מלפפונים, גזר ובצל.|We bought tomatoes, cucumbers, carrots and onions at the market', 'ילדים, בואו מהר לאכול¡|Children, come quickly to eat', 'רציתי לצאת לטיול, אבל ירד גשם.|I wanted to go on a trip, but it rained', 'בגן ראינו פרפרים, דבורים וציפורים.|In the garden we saw butterflies, bees and birds',
    'סבתא, מתי תבואי לבקר?|Grandma, when will you come to visit', 'הוא קם, התלבש, אכל ויצא לבית הספר.|He got up, got dressed, ate and left for school', 'כן, אני אשמח לעזור•|Yes, I will be glad to help', 'אמא, איפה שמת את המפתחות?|Mom, where did you put the keys',
    'לחתול שלנו יש פרווה לבנה, זנב ארוך ועיניים ירוקות.|Our cat has white fur, a long tail and green eyes', 'ניסיתי לפתור את החידה, אבל לא הצלחתי.|I tried to solve the riddle, but I did not succeed'
  ], [
    'כאשר הגענו לחוף, הים היה סוער.|When we got to the beach, the sea was stormy', 'אם תסיימו את העבודה, תוכלו לצאת להפסקה.|If you finish the work, you can go out for a break', 'חברים, הביאו כובע, מים ואוכל¡|Friends, bring a hat, water and food', 'מתי נצא לדרך? אני כבר מוכן•|When will we set out? I am ready',
    'הדלת נפתחה. מי נכנס לחדר?|The door opened. Who came into the room', 'איזה גול! הקהל קם ומחא כפיים.|What a goal! The crowd stood up and clapped', 'למרות הגשם, המשכנו ללכת.|Despite the rain, we kept walking', 'התעוררתי מאוחר. למה לא הערתם אותי?|I woke up late. Why did you not wake me',
    'אחרי שאכלנו, שטפנו את הכלים, ניגבנו את השולחן וטאטאנו את הרצפה.|After we ate, we washed the dishes, wiped the table and swept the floor', 'סבא, תודה על המתנה¡ היא יפה מאוד•|Grandpa, thank you for the present! It is very beautiful'
  ]],
  speech: [[
    'אמא אמרה: ״הארוחה מוכנה.״|Mom said: "The meal is ready."', 'המורה שאלה: ״מי רוצה לקרוא?״|The teacher asked: "Who wants to read?"', 'אבא קרא: ״בואו לראות!״|Dad called: "Come and see!"', 'הילד ענה: ״אני לא יודע.״|The boy answered: "I do not know."', 'הנהג ביקש: ״שבו במקומות!״|The driver asked: "Sit in your seats!"',
    'סבא סיפר: ״גרתי פעם בכפר קטן.״|Grandpa told us: "I once lived in a small village."', 'הילדה לחשה: ״התינוק ישן.״|The girl whispered: "The baby is asleep."', 'המוכר שאל: ״כמה תפוחים לשקול?״|The seller asked: "How many apples should I weigh?"'
  ], [
    'כשנכנסנו הביתה שאלה סבתא: ״אתם רעבים?״|When we came home Grandma asked: "Are you hungry?"', 'השומר פתח את השער ואמר: ״ברוכים הבאים!״|The guard opened the gate and said: "Welcome!"', 'אחרי המשחק אמר המאמן: ״אני גאה בכם.״|After the game the coach said: "I am proud of you."', 'הילדים הסתכלו למעלה וצעקו: ״הנה המטוס!״|The children looked up and shouted: "There is the plane!"',
    'בסוף השיעור הזכירה המורה: ״אל תשכחו להביא מחברת.״|At the end of the lesson the teacher reminded us: "Do not forget to bring a notebook."', 'התייר עצר אותי ושאל: ״איפה המוזאון?״|The tourist stopped me and asked: "Where is the museum?"', 'הכרוז הודיע: ״הרכבת תאחר בעשר דקות.״|The announcer said: "The train will be ten minutes late."'
  ], [
    '״הים סוער היום״, אמר המציל.|"The sea is stormy today," said the lifeguard.', '״לאן הולכים?״ שאל הילד.|"Where are we going?" asked the boy.', '״איזה ציור יפה!״ קראה המורה.|"What a beautiful drawing!" called the teacher.', '״נצא לדרך בשבע״, הודיע המדריך.|"We will set out at seven," announced the guide.',
    '״אני רוצה גלידה״, ביקשה הילדה.|"I want ice cream," asked the girl.', '״מי דופק בדלת?״ שאלה סבתא.|"Who is knocking on the door?" asked Grandma.', '״העוגה כמעט מוכנה״, אמר האופה.|"The cake is almost ready," said the baker.', '״מצאתי את המפתח!״ צעק הנער.|"I found the key!" shouted the boy.'
  ]],
  /* ---------- כתיב: (אות נכונה/אות שגויה) ---------- */
  spell: [
    '(ט/ת)עים|tasty,ש(ט/ת)יח|rug,(ט/ת)לפון|telephone,מח(ט/ת)|needle,(ת/ט)רגיל|exercise,ב(ט/ת)ן|belly,ר(ט/ת)וב|wet,(ת/ט)פוח|apple,או(ט/ת)ובוס|bus,(כ/ק)לב|dog,(ק/כ)ופסה|box,מ(כ/ק)תב|letter,(כ/ק)דור|ball,מ(ק/כ)לחת|shower,(ק/כ)יפוד|hedgehog,(כ/ק)רטיס|ticket,ב(ק/כ)בוק|bottle,(כ/ק)וכב|star,מ(ח/כ)ברת|notebook,(ח/כ)ולצה|shirt,ס(כ/ח)ין|knife,שול(ח/כ)ן|table,מ(כ/ח)ונית|car,או(כ/ח)ל|food,(ח/כ)תול|cat,(ע/א)וגה|cake,(א/ע)רנב|rabbit,(ע/א)יתון|newspaper,(א/ע)בטיח|watermelon,צפרד(ע/א)|frog,(ע/א)נבים|grapes,(א/ע)ופניים|bicycle,(ס/ש)כין|knife,מ(ש/ס)חק|game,ע(ש/ס)ב|grass,(ת/ט)רנגולת|hen,מ(ט/ת)וס|airplane',
    'הצ(ט/ת)רפתי|I joined,ה(ת/ט)חלתי|I started,מ(ט/ת)רייה|umbrella,הפ(ת/ט)עה|surprise,מ(ט/ת)בח|kitchen,הס(ת/ט)דר|managed,נ(ח/כ)ש|snake,ש(כ/ח)ן|neighbor,לה(ח/כ)ליט|to decide,ל(כ/ח)בות|to turn off,ע(כ/ח)שיו|now,ל(ק/כ)ראת|towards,(ע/א)ייף|tired,מ(א/ע)וד|very,מצ(א/ע)תי|I found,לפ(ע/א)מים|sometimes,יד(ע/א)תי|I knew,(ש/ס)מחה|joy,(ס/ש)בלנות|patience,ה(ח/כ)לטה|decision,(ת/ט)שובה|answer,מחש(ב/ו)ה|thought,(ו/ב)ילון|curtain',
    'התל(ב/ו)ט|hesitated,הש(ת/ט)וקק|longed,(ת/ט)יאטרון|theater,(ט/ת)כנולוגיה|technology,ספונ(ט/ת)ני|spontaneous,או(ק/כ)יינוס|ocean,פרוי(ק/כ)ט|project,ארכ(א/ע)ולוג|archaeologist,מוזי(ק/כ)ה|music,הפר(ע/א)ה|disturbance,הת(ק/כ)דמות|progress,יצי(א/ע)ה|exit,המצ(א/ע)ה|invention,הופ(ע/א)ה|show,ת(א/ע)ונה|accident,הש(ק/כ)עה|investment,(ק/כ)טסטרופה|catastrophe,(ח/כ)שמלאי|electrician'
  ],
  homo: [[
    'הילדה ___ ספר לפני השינה|קראה,קרעה|The girl read a book before going to sleep', 'הוא ___ את הדף לשניים|קרע,קרא|He tore the page in two', 'אני הולך לסרט ___ אחותי|עם,אם|I am going to a movie with my sister', '___ ירד גשם, נישאר בבית|אם,עם|If it rains, we will stay home',
    'הוא ___ רוצה לאכול|לא,לו|He does not want to eat', 'נתתי ___ את הכדור|לו,לא|I gave him the ball', 'שמעתי ___ חזק מהחדר|קול,כל|I heard a loud voice from the room', '___ הילדים יצאו לחצר|כל,קול|All the children went out to the yard',
    'ה___ של הזמר נעים מאוד|קול,כל|The voice of the singer is very pleasant', 'אם ___ נמהר, נאחר לאוטובוס|לא,לו|If we do not hurry, we will miss the bus', 'סבא ___ לי סיפור מתוך ספר ישן|קרא,קרע|Grandpa read me a story from an old book', 'הילדה מדברת ___ השכנה|עם,אם|The girl is talking with the neighbor'
  ], [
    'הארנק עשוי ___ רך|עור,אור|The wallet is made of soft leather', '___ השמש נכנס מהחלון|אור,עור|The light of the sun came in through the window', 'המשפחה ___ לאילת ברכב|נסעה,נשאה|The family traveled to Eilat by car', 'הסבל ___ ארגז כבד על הגב|נשא,נסע|The porter carried a heavy crate on his back',
    'בפסח אוכלים ___|מצה,מצא|On Passover people eat matzah', 'הוא ___ מטבע ברחוב|מצא,מצה|He found a coin in the street', 'מה ___ לך ביד?|קרה,קרא|What happened to your hand?', 'אבא ___ עיתון ליד החלון|קרא,קרה|Dad read a newspaper by the window'
  ], [
    'ה___ האהוב עליי הוא כחול|צבע,צבא|My favorite color is blue', 'ה___ שומר על גבולות המדינה|צבא,צבע|The army guards the borders of the country', 'הוא ___ את האופניים הישנים|מכר,מחר|He sold the old bicycle', '___ ניסע לטיול ארוך|מחר,מכר|Tomorrow we will go on a long trip',
    'כתבתי בעזרת ___ כחול|עט,את|I wrote with a blue pen', 'אבא ___ קשה כל היום|עבד,אבד|Dad worked hard all day', 'הכדור ___ ביער|אבד,עבד|The ball got lost in the forest', 'בחורף הלילות ארוכים ו___|קרים,כרים|In winter the nights are long and cold'
  ]],
  find: [[   /* כוכבית אחרי המילה השגויה | הכתיב הנכון */
    'אכלתי תפוך* אדום|תפוח|I ate a red apple', 'הכלב רץ אחרי החטול*|החתול|The dog ran after the cat', 'סבא קרא עיטון* בבוקר|עיתון|Grandpa read a newspaper in the morning', 'שמתי את המחברט* בתיק|המחברת|I put the notebook in the bag',
    'אבא נהג במחונית* חדשה|במכונית|Dad drove a new car', 'סבתא אפתה אוגה* טעימה|עוגה|Grandma baked a tasty cake', 'הילדים שיחקו בקדור* גדול|בכדור|The children played with a big ball', 'היא לבשה סמלה* כחולה|שמלה|She wore a blue dress'
  ], [
    'התחלטי* לקרוא ספר חדש|התחלתי|I started to read a new book', 'אכשיו* אנחנו יוצאים לדרך|עכשיו|We are setting out now', 'הרופא נתן לי טרופה* מרה|תרופה|The doctor gave me a bitter medicine', 'התינוק היה אייף* מאוד|עייף|The baby was very tired',
    'קניתי קרטיס* לסרט|כרטיס|I bought a ticket to the movie', 'אחותי הצתרפה* לחוג ציור|הצטרפה|My sister joined a drawing class', 'הם חיכו בסבלנוט* רבה|בסבלנות|They waited with great patience', 'לפאמים* אני קם מוקדם|לפעמים|Sometimes I get up early'
  ], [
    'עלה בדעתי ראיון* מצוין|רעיון|An excellent idea came to my mind', 'הלכנו אתמול לטיאטרון*|לתיאטרון|We went to the theater yesterday', 'ההמצעה* שינתה את העולם|ההמצאה|The invention changed the world', 'קניתי נעליים מאור* רך|מעור|I bought shoes made of soft leather',
    'המשפחה נשאה* לחופשה בצפון|נסעה|The family went on a vacation in the north', 'האדריכל הציג פרויכט* חדש|פרויקט|The architect presented a new project', 'הזמר הגיע להופאה* באיחור|להופעה|The singer arrived late to the show', 'נצא לטיול רק עם* יפסיק הגשם|אם|We will go on the trip only if the rain stops'
  ]]
};
if (typeof module !== 'undefined' && module.exports) module.exports = HEB6;
