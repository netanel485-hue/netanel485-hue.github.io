/* מה לומדים בכל כיתה, ואיפה הילד עומד (27/12/2026). הנתונים של כוכב הכיתה (world.js, planet.js). בלי מסך ובלי ציור.
   כיתה > מקצועות (אזורים בכוכב, עד 12) > נושאים (בניינים, עד 9 במקצוע).
   LEARN.read(get, כיתה) מחשב הכול ממה שהאתר כבר שומר: לכל נושא k = 0..1 ושלב 0..4. שום התקדמות לא נשמרת כאן פעמיים.
   שורת מקצוע: [מזהה, סמל, עברית, אנגלית, צבע, קרקע, סמל במרכז האזור, נושאים]. קרקע: מספר הסגנון ב-planet.js (0 גבעות, 2 חלל, 3 מגרש, 4 ים, 5 ג׳ונגל, 6 עיר, 7 פסים).
   נושא: "מקור:מזהה+מזהה|עברית|אנגלית". מקורות: p כיתה א׳ · t כיתה ב׳ · s תחנות במסלול · h נושא במרכז · m חשבון במרכז · lab מעבדה · f שברים · e אנגלית · z חידות · sp חלל · v נפח.
   נושא חדש באתר: מוסיפים אותו כאן. shared/test/learn.test.js בודק שכל נושא באתר מופיע ושכל קישור קיים.
   המסע: 3 תחנות ב-3 מקצועות שונים, 5 שאלות בכל תחנה. אחרי מסע מקבלים ערכת גשר, ומחברים עוד מקצוע לכוכב (bridge.js). כל גשר = רמה.
   נשמר ב-"questV1:<ילד>" (Play._w.who): trips, seen, run, br. אובייקטים, מספרים וטקסט, בגלל המיזוג בענן. */
(function (G) {
  'use strict';
  var C = { red: ['#FF9A8D', '#F47F78'], blue: ['#8FC1FF', '#74A9F5'], amber: ['#FFD98A', '#F6C566'], violet: ['#C9B0FA', '#B196EE'], teal: ['#86E0D0', '#66CDBB'], green: ['#A6DE83', '#86CB69'], pink: ['#FFB9D6', '#F79CC2'], sand: ['#EBD3A6', '#DDBF88'], sky: ['#A5E3F8', '#83D0EE'], orange: ['#FFBE8A', '#F9A66A'], lime: ['#D3E67C', '#BDD45E'], sea: ['#3FA9E8', '#2F8FD6'] };
  var PUZ = {
    1: 'scale|כמה שווה?|How much?;latin|כל חיה פעם אחת|Each animal once;next|מה הבא?|What is next?;queue|מי בתור?|Who is in line?;word|מילה סודית|Secret word;bricks|קיר לבנים|Brick wall',
    2: 'scale|משוואות פירות|Fruit equations;who|מי אני?|Who am I?;signs|פלוס או מינוס|Plus or minus;tri|משולש קסם|Magic triangle;queue|סדר בתור|Order in line;riddle|חידות מילים|Word riddles',
    3: 'magic|ריבוע קסם|Magic square;target|מגיעים למטרה|Hit the target;cipher|צופן סודי|Secret code;digits|ציורים וספרות|Pictures and digits;ways|כמה אפשרויות?|How many ways?;boxes|איפה האוצר?|Where is the treasure?',
    4: 'lost|ספרות שנמחקו|Rubbed out digits;code|קוד לכספת|Safe code;meet|מתי ייפגשו?|When will they meet?;liars|אמת או שקר|Truth or lie;fair|ניסוי הוגן|Fair test;link|קשר בין מילים|Word links',
    5: 'twentyfour|להגיע ל־24|Make 24;heads|ראשים ורגליים|Heads and legs;count|לספור בחוכמה|Clever counting;divis|מתחלק או לא|Divisible or not;race|סדר במרוץ|Race order;proof|מה באמת הוכח?|What was proven?',
    6: 'ages|בעיות עם נעלם|Find the unknown;motion|קצב ומהירות|Rate and speed;chance|סיכויים|Chance;growth|מוצאים כלל|Find the rule;cages|כלובי מספרים|Number cages;claims|טיעון חזק או חלש|Strong or weak argument'
  };
  var ENG = {
    1: ['חיות|Animals', 'צבעים|Colors', 'מספרים|Numbers', 'משפחה|Family', 'אוכל|Food', 'הגוף שלי|My body'], 2: ['צעצועים|Toys', 'בגדים|Clothes', 'הבית שלי|My house', 'טבע ומזג אוויר|Nature', 'מה עושים?|Actions', 'איך מרגישים?|Feelings'],
    3: ['s a t p i n|s a t p i n', 'c e h r m d|c e h r m d', 'g o u l f b|g o u l f b', 'j w v y x z q|j w v y x z q', 'sh ch th|sh ch th', 'Magic e|Magic e'], 5: ['תחביבים|Hobbies', 'מה קורה עכשיו?|Right now', 'בעיר|In the city', 'של מי זה?|People', 'קניות|Shopping', 'מזג אוויר ועונות|Weather']
  };
  function eng(g) { return ENG[g].map(function (n, i) { return 'e:L' + g + 'u' + (i + 1) + '|' + n; }).join(';'); }
  function level(g) { return 'e:' + [1, 2, 3, 4, 5, 6].map(function (i) { return 'L' + g + 'u' + i; }).join('+') + '|אנגלית לפי רמה|English at your level'; }
  function puz(g) { return ['puz', '🧩', 'חידות', 'Puzzles', 'orange', 7, 'cube', PUZ[g].split(';').map(function (x) { return 'z:' + x; }).join(';')]; }

  /* name = שם הכוכב · who = מי נוסע במסע ועובר בגשרים · gift = מה מצטרף לטבעת אחרי גשר בלי טעויות · path = דף המסלול · kit = סוג הבניינים (planet-models.js) */
  var GR = {
    1: { name: ['כוכב הרכבת', 'Train planet'], who: '🚂', gift: ['קרון חדש לרכבת', 'a new train car'], gifts: ['קרונות', 'cars'], home: 'grade1-learning/', kit: 'toy', key: 'hub1ProgV1', S: [
      ['let', '🔤', 'אותיות', 'Letters', 'amber', 0, 'abc', 'p:א7+א1+א9+א4|ר מ ה ב|ר מ ה ב;p:א2+א8+א6+א5|נ ש ג ל|נ ש ג ל;p:א10+א3+א15+א11|א ח כ ד|א ח כ ד;p:א16+ב4+א17+ב5|ס ק ע ת|ס ק ע ת;p:א13+א12+ב3|ט ו צ|ט ו צ;p:ב2+א14+ב1|פ י ז|פ י ז;p:ב6+א18|אותיות סופיות|Final letters'],
      ['vow', '🎵', 'תנועות', 'Vowels', 'pink', 7, 'note', 'p:ב7+hi2+hi3+hi4+hi5+hi6|חיריק: אִי|Hirik: ee;p:hi7+hi8+hi9+hi10+hi11+hi12|עוד חיריק|More hirik;p:ב9+ho2+ho3+ho4+ho5+ho6|חולם: אוֹ|Holam: oh;p:ho7+ho8+ho9+ho10+ho11|עוד חולם|More holam;p:ב8|צירה וסגול|Tsere and segol;p:ב10|שורוק וקובוץ|Shuruk and kubuts;p:ב11|שווא וחטף|Shva'],
      ['read', '📖', 'קריאה', 'Reading', 'green', 0, 'book', 'p:ב12|קוראים משפטים|Reading sentences;p:ב13|עוד משפטים|More sentences;p:ב14|סיכום הקריאה|Reading review'],
      ['num', '🔢', 'מספרים', 'Numbers', 'red', 0, 'abacus', 'p:m0+m1|סופרים עד 10|Count to 10;p:m2|מספרים עד 20|Numbers to 20;p:m6+m15|מי גדול יותר?|Which is bigger?;p:m16|המספר החסר|Missing number;p:m10+m11|עשרות עד 100|Tens to 100;p:m12|לפני ואחרי|Before and after;p:m18|עשרות ויחידות|Tens and ones'],
      ['calc', '➕', 'חיבור וחיסור', 'Add and subtract', 'blue', 0, 'plus', 'p:m3|חיבור עד 10|Add to 10;p:m4|חיסור עד 10|Subtract to 10;p:m8|חיבור עד 20|Add to 20;p:m9|חיסור עד 20|Subtract to 20;p:m5+m17|מחברים ומחסרים|Add and subtract;p:m19|חיבור עד 100|Add to 100;p:m20|חיסור עד 100|Subtract to 100;p:m21|סיפורי חשבון|Math stories'],
      ['shape', '🔺', 'צורות ומדידה', 'Shapes', 'teal', 3, 'shapes', 'p:m7|צורות|Shapes;p:m14|מצולעים|Polygons;p:m13|מדידת אורך|Measuring length'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', eng(1)], puz(1)] },
    2: { name: ['יער השועל', 'Fox forest'], who: '🦊', gift: ['כדור פורח חדש', 'a new hot air balloon'], gifts: ['כדורים פורחים', 'balloons'], home: 'grade2-learning/', math: 'grade2-math/', hub: 'hub2ProgV1', kit: 'wood', key: 'mathKitG2V1', S: [
      ['num', '🔟', 'מספרים עד 100', 'Numbers to 100', 'amber', 0, 'abacus', 't:tens|עשרות ויחידות|Tens and ones;t:compare|משווים ומסדרים|Compare and order;t:count|סופרים בקפיצות|Skip counting;lab:tensLabV1|סדנת העשרות|Tens workshop'],
      ['calc', '➕', 'חיבור וחיסור', 'Add and subtract', 'red', 0, 'plus', 't:tensops|עשרות שלמות|Whole tens;t:add1|חיבור|Add;t:sub1|חיסור|Subtract;t:add2|חיבור עם המרה|Add with regrouping;t:sub2|חיסור עם המרה|Subtract with regrouping;t:missing|המספר החסר|Missing number'],
      ['word', '📖', 'סיפורי חשבון', 'Math stories', 'green', 5, 'book', 't:word1|צעד אחד|One step;t:word2|שני צעדים|Two steps;t:smart|אומדן וחידות|Estimate and riddles'],
      ['mul', '✖️', 'כפל וחילוק', 'Multiply and divide', 'violet', 7, 'times', 'tx:mul1|מהו כפל?|What is multiplying?;tx:mul2|לוח הכפל|Times table;tx:div1|חילוק|Division;tx:mdword|סיפורי כפל וחילוק|Times and divide stories'],
      ['geo', '📐', 'צורות ומדידה', 'Shapes and measuring', 'teal', 3, 'shapes', 'tx:shapes|צורות וגופים|Shapes and solids;tx:length|מודדים אורך|Measuring length;tx:clock|מה השעה?|What time is it?;tx:money|כסף ועודף|Money and change'],
      ['hebrew', '✏️', 'עברית', 'Hebrew', 'pink', 7, 'pencil', 'h:g2h-letters|אותיות השימוש|Prefix letters;h:g2h-number|אחד, הרבה, הוא והיא|One and many;h:g2h-words|אוצר מילים|Vocabulary;h:g2h-roots|משפחות מילים|Word families;h:g2h-verbs|אני, אתה, אתמול ומחר|Verbs;h:g2h-spell|כותבים נכון|Spelling;h:g2h-sentence|משפט וסימני פיסוק|Sentences;h:g2h-read|קוראים ומבינים|Reading'],
      ['torah', '📜', 'תורה', 'Torah', 'amber', 0, 'scroll', 'h:g2t-guests|אברהם והאורחים|Abraham’s guests;h:g2t-akeda|העקידה ומערת המכפלה|The Akedah;h:g2t-rivka|רבקה ליד הבאר|Rebecca;h:g2t-twins|יעקב ועשו|Jacob and Esau;h:g2t-ladder|הסולם ובית לבן|Jacob’s ladder;h:g2t-joseph|יוסף והחלומות|Joseph’s dreams;h:g2t-dreams|יוסף ופרעה|Joseph and Pharaoh;h:g2t-brothers|יוסף והאחים|Joseph and his brothers;h:g2t-egypt|יעקב במצרים|Jacob in Egypt'],
      ['science', '🔬', 'מדעים', 'Science', 'green', 5, 'flask', 'h:g2s-materials|חומרים ותכונות|Materials;h:g2s-changes|חומרים משתנים|Changing materials;h:g2s-living|חי, צומח ודומם|Living things;h:g2s-animals|בעלי חיים|Animals;h:g2s-habitat|סביבות חיים|Habitats;h:g2s-teeth|שיניים ובריאות|Teeth and health;h:g2s-care|שומרים על הטבע|Caring for nature;h:g2s-tech|ממציאים וטכנולוגיה|Inventions'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', eng(2)], puz(2)] },
    3: { name: ['ממלכת ההרים', 'Mountain kingdom'], who: '🎈', gift: ['עפיפון חדש בשמיים', 'a new kite in the sky'], gifts: ['עפיפונים', 'kites'], home: 'grade3-learning/', hub: 'hub3ProgV1', kit: 'castle', key: 'path3V1', path: 'grade3-math/', S: [
      ['num', '🔢', 'מספרים', 'Numbers', 'amber', 0, 'abacus', 's:n1|ממה בנוי המספר?|What is it made of?;s:n2|מי גדול יותר?|Which is greater?;s:n3|ישר המספרים ועיגול|Number line;s:n4|סדרות וקפיצות|Sequences;s:n5|זוגי ואי־זוגי|Even and odd'],
      ['calc', '➕', 'חיבור וחיסור', 'Add and subtract', 'red', 0, 'plus', 's:a1|מחשבים בראש|Mental math;s:a2|חיבור במאונך|Column addition;s:a3|חיסור במאונך|Column subtraction;s:a4|חסר ואומדן|Missing and estimate;s:a5|סיפורים|Stories'],
      ['mul', '✖️', 'כפל וחילוק', 'Multiply and divide', 'violet', 7, 'times', 's:m1|לוח הכפל|Times table;s:m2|חילוק|Division;s:m3+m4|כופלים בחלקים|Multiply in parts;s:m5|כופלים ב־10 וב־100|Times 10 and 100;s:m6+m8|חילוק עם שארית|Remainders;s:m7|מתחלק ב־2, 5, 10|Divisible by 2, 5, 10;s:m9|סדר פעולות|Order of operations;s:m10|סיפורים|Stories;lab:tilesLabV1|כפל באריחים|Tile multiplication'],
      ['geo', '📐', 'גאומטריה', 'Geometry', 'teal', 3, 'shapes', 's:g1|זוויות|Angles;s:g2|משולשים|Triangles;s:g3|היקף|Perimeter;s:g4|מהו שטח?|What is area?;s:g5|שטח של מלבן|Rectangle area;s:g6|תיבות וקוביות|Boxes and cubes'],
      ['data', '🕒', 'זמן ונתונים', 'Time and data', 'green', 0, 'clock', 's:t1|מה השעה?|What time is it?;s:t2|כמה זמן עבר?|How long?;s:t3|דיאגרמות|Charts;s:w1|שני שלבים|Two steps;s:z1|הסיכום הגדול|The big review'],
      ['hebrew', '✏️', 'עברית', 'Hebrew', 'pink', 7, 'pencil', 'h:g3h-noun|שם עצם ושם תואר|Nouns and adjectives;h:g3h-num|מספרים וכינויים|Numbers and pronouns;h:g3h-verb|פועל וזמנים|Verbs and tenses;h:g3h-root|שורש ומשפחה|Roots;h:g3h-words|אוצר מילים|Vocabulary;h:g3h-sent|משפטים וקישור|Sentences;h:g3h-spell|כותבים נכון|Spelling;h:g3h-read|קוראים ומבינים|Reading'],
      ['torah', '📜', 'תורה', 'Torah', 'amber', 0, 'scroll', 'h:g3t-moshe|משה בתיבה|Baby Moses;h:g3t-sneh|הסנה הבוער|The burning bush;h:g3t-plagues|עשר המכות|The ten plagues;h:g3t-exodus|יוצאים ממצרים|The Exodus;h:g3t-sea|קריעת ים סוף|Crossing the sea;h:g3t-desert|במדבר|In the desert;h:g3t-sinai|מעמד הר סיני|Mount Sinai;h:g3t-laws|משפטים|Laws between people;h:g3t-calf|העגל והמשכן|The calf and the Mishkan'],
      ['navi', '📯', 'נביא', 'Prophets', 'violet', 0, 'harp', 'h:g3n-spies|יהושע והמרגלים|Joshua and the spies;h:g3n-jordan|חוצים את הירדן|Crossing the Jordan;h:g3n-jericho|חומות יריחו|The walls of Jericho;h:g3n-ai|העי|The city of Ai;h:g3n-givon|הגבעונים|The Givonites;h:g3n-land|השבטים בארץ|The tribes and the land;h:g3n-altar|המזבח בירדן|The altar by the Jordan;h:g3n-farewell|יהושע נפרד|Joshua says goodbye'],
      ['science', '🔬', 'מדעים', 'Science', 'green', 5, 'flask', 'h:g3s-materials|חומרים ותכונות|Materials;h:g3s-mix|מערבבים ומפרידים|Mixtures;h:g3s-fire|אש ובטיחות|Fire and safety;h:g3s-electric|חשמל|Electricity;h:g3s-plants|צמחים|Plants;h:g3s-earth|מחזורים בטבע|Cycles in nature;h:g3s-nature|האדם והטבע|People and nature;h:g3s-tech|ממציאים ובונים|Inventors'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', eng(3)], puz(3)] },
    4: { name: ['כוכב העיר', 'City planet'], who: '🚁', gift: ['מטוס חדש בשמי העיר', 'a new plane over the city'], gifts: ['מטוסים', 'planes'], home: 'grade4-learning/', kit: 'city', hub: 'hub4ProgV1', key: 'path4V1', path: 'grade4-path/', S: [
      ['math', '🔢', 'חשבון', 'Math', 'red', 6, 'abacus', 's:n1+n2|ערך המקום|Place value;s:n3+n4|פירוק והשוואה|Split and compare;s:n5|ישר המספרים ועיגול|Rounding;s:n6|חיבור וחיסור|Add and subtract;s:n7|כפל וחילוק ב־10|Times 10 and 100;s:w1|בעיות מילוליות|Word problems;lab:stepsLabV1|צעד אחר צעד|Step by step;m:|תרגול מהחוברות|Workbook practice'],
      ['geo', '📐', 'גאומטריה ושברים', 'Geometry and fractions', 'teal', 3, 'shapes', 's:g1|היקף|Perimeter;s:g2+g3|שטח|Area;s:g4|צורות מורכבות|Composite shapes;s:g5|שטח והיקף|Area and perimeter;s:w2|בעיות|Problems;f:|מעבדת שברים|Fraction lab'],
      ['torah', '📜', 'תורה', 'Torah', 'amber', 0, 'scroll', 'h:tor-vayikra|ויקרא|Vayikra;h:tor-tzav|צו|Tzav;h:tor-shmini|שמיני|Shmini;h:tor-tazria|תזריע־מצורע|Tazria;h:tor-kedoshim|קדושים|Kedoshim;h:tor-emor|אמור־בהר|Emor'],
      ['navi', '🏹', 'נביא', 'Prophets', 'violet', 0, 'harp', 'h:nav-yehoshua|יהושע|Joshua;h:nav-yericho|יריחו|Jericho;h:nav-chaluka|חלוקת הארץ|The tribes;h:nav-shoftim1|השופטים הראשונים|First judges;h:nav-gideon|גדעון|Gideon;h:nav-yiftach|אבימלך ויפתח|Jephthah;h:nav-shimshon|שמשון|Samson'],
      ['mishna', '📚', 'משנה', 'Mishna', 'sky', 0, 'books', 'h:mis-berachot|ברכות|Berachot;h:mis-shabbat|שבת|Shabbat;h:mis-sukka|סוכה|Sukka;h:mis-baba|השבת אבדה|Lost property'],
      ['halacha', '⚖️', 'הלכה', 'Halacha', 'lime', 0, 'candle', 'h:hal-brachot|ברכות|Blessings;h:hal-shabbat|שבת בבית|Shabbat at home;h:hal-kashrut|כשרות|Kashrut;h:hal-chagim|חגים|Holidays'],
      ['tefilla', '🙏', 'תפילה', 'Prayer', 'blue', 0, 'shofar', 'h:tef-shacharit|ברכות השחר|Morning blessings;h:tef-amida|שמונה עשרה|Amida;h:tef-shabbat|שבת ומועדים|Shabbat and holidays'],
      ['hebrew', '✏️', 'עברית', 'Hebrew', 'pink', 7, 'pencil', 'h:heb-read1|הבנת סיפור|Reading a story;h:heb-pos|חלקי הדיבור|Parts of speech;h:heb-vocab|אוצר מילים|Vocabulary;h:heb-roots|שורשים|Roots;h:heb-write|כתיבה נכונה|Correct writing;h:heb-read2|טקסט מידעי|Information text'],
      ['science', '🔬', 'מדעים', 'Science', 'green', 5, 'flask', 'h:sci-body|גוף האדם|Human body;h:sci-animals|בעלי חיים|Animals;h:sci-plants|הצמח|Plants;h:sci-materials|חומרים|Materials;h:sci-water|מים ואוויר|Water and air'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', 'h:eng-g4-vocab1|Home & Family|Home & Family;h:eng-g4-vocab2|Animals & Food|Animals & Food;h:eng-g4-present|Present Simple|Present Simple;h:eng-g4-havecan|Have Got & Can|Have Got & Can;h:eng-g4-reading|Reading|Reading;' + level(4)], puz(4)] },
    5: { name: ['אי התעלומות', 'Mystery island'], who: '🚴', gift: ['פנס חדש שמאיר את הדרך', 'a new lantern'], gifts: ['פנסים', 'lanterns'], home: 'grade5-learning/', hub: 'hub5ProgV1', kit: 'myst', key: 'path5V1', path: 'grade5-math/', S: [
      ['num', '🔢', 'מספרים שלמים', 'Whole numbers', 'amber', 0, 'abacus', 's:n1|סדר פעולות|Order of operations;s:n2|כפל במאונך|Long multiplication;s:n3|חילוק ארוך|Long division;s:n4|עיגול ואומדן|Rounding;s:n5|מספרים ראשוניים|Prime numbers;lab:storyLabV1|מסיפור לציור|Story to drawing'],
      ['frac', '🍰', 'שברים', 'Fractions', 'pink', 1, 'cake', 's:f1|שבר ומספר מעורב|Mixed numbers;s:f2|הרחבה וצמצום|Equal fractions;s:f3|השוואת שברים|Compare;s:f4|חיבור שברים|Add;s:f5|חיסור שברים|Subtract;s:f6|מספרים מעורבים|Mixed numbers;f:|מעבדת שברים|Fraction lab'],
      ['dec', '🔟', 'מספרים עשרוניים', 'Decimals', 'blue', 7, 'dots', 's:d1|אחרי הנקודה|After the point;s:d2|משבר לעשרוני|Fraction to decimal;s:d3|השוואה ועיגול|Compare and round;s:d4|חיבור וחיסור|Add and subtract;s:d5|כפל ב־10, 100|Times 10, 100;s:d6|אחוזים ראשונים|First percents'],
      ['geo', '📐', 'גאומטריה', 'Geometry', 'teal', 3, 'shapes', 's:g1|זוויות|Angles;s:g2|מרובעים|Quadrilaterals;s:g3|גבהים|Heights;s:g4|שטח מקבילית|Parallelogram;s:g5|שטח משולש|Triangle area;s:g6|צורות מורכבות|Composite shapes'],
      ['data', '📊', 'חקר נתונים', 'Data', 'green', 0, 'chart', 's:a1|ממוצע|Average;s:a2|דיאגרמות|Charts;s:w1|בעיות רב־שלביות|Multi-step;s:z1|הסיכום הגדול|The big review'],
      ['hebrew', '✏️', 'עברית', 'Hebrew', 'red', 7, 'pencil', 'h:g5h-binyan|שורשים ובניינים|Roots and verb forms;h:g5h-verb|הפועל: זמן וגוף|Tense and person;h:g5h-noun|שם העצם|Nouns;h:g5h-syntax|המשפט וחלקיו|Sentence parts;h:g5h-conn|קישור ופיסוק|Connectives and punctuation;h:g5h-words|אוצר מילים|Vocabulary and idioms;h:g5h-spell|כתיב|Spelling;h:g5h-read|הבנת הנקרא|Reading'],
      ['torah', '📜', 'תורה', 'Torah', 'sand', 0, 'scroll', 'h:g5t-camp|המחנה והמשכן|The camp;h:g5t-journey|יוצאים מסיני|Leaving Sinai;h:g5t-spies|המרגלים|The spies;h:g5t-korach|מחלוקת קורח|Korach;h:g5t-meriva|מי מריבה|The waters of Meriva;h:g5t-balaam|בלק ובלעם|Balak and Balaam;h:g5t-heirs|מנהיגים ויורשים|Heirs and leaders;h:g5t-gates|על סף הארץ|At the gates of the land'],
      ['navi', '👑', 'נביא', 'Prophets', 'violet', 0, 'harp', 'h:g5n-hana|חנה ושמואל|Hannah and Samuel;h:g5n-ark|הארון בשבי|The captured Ark;h:g5n-king|ישראל מבקשים מלך|Israel asks for a king;h:g5n-saul|שאול מאבד את המלוכה|Saul loses the kingdom;h:g5n-david|דוד וגוליית|David and Goliath;h:g5n-flight|דוד ויונתן|David and Jonathan;h:g5n-desert|דוד במדבר|David in the desert;h:g5n-gilboa|הר הגלבוע|Mount Gilboa'],
      ['science', '🔬', 'מדעים', 'Science', 'lime', 5, 'flask', 'h:g5s-metals|מתכות|Metals;h:g5s-ores|ממחצב למוצר|From ore to product;h:g5s-salts|מלחים ותמיסות|Salts and solutions;h:g5s-food|תזונה|Nutrition;h:g5s-digest|מערכת העיכול|Digestion;h:g5s-breath|נשימה|Breathing;h:g5s-space|מערכת השמש|The solar system;h:g5s-design|מתכננים מוצר|Product design'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', eng(5)], puz(5)] },
    6: { name: ['מושבת החלל', 'Space colony'], who: '🛸', gift: ['לוויין חדש במסלול', 'a new satellite in orbit'], gifts: ['לוויינים', 'satellites'], home: 'grade6-learning/', kit: 'space', hub: 'hubProgV1', key: 'path6V1', path: 'grade6-path/', S: [
      ['frac', '🍰', 'שברים', 'Fractions', 'red', 0, 'cake', 's:f1+f2|שברים שווים|Equal fractions;s:f3|השוואה|Compare;s:f4+f5+f6|חיבור וחיסור|Add and subtract;s:f7+f8|כפל שברים|Multiply;s:f9+f10|חילוק שברים|Divide;s:f11|סדר פעולות|Order of operations;s:w1+w2|בעיות מילוליות|Word problems;f:|מעבדת שברים|Fraction lab;m:|תרגול מהחוברות|Workbook practice'],
      ['dec', '💯', 'עשרוניים ואחוזים', 'Decimals and percents', 'teal', 7, 'dots', 's:d1+d2|עשרוניים|Decimals;s:d3|כפל ב־10, 100|Times 10, 100;s:d4+d5|כפל וחילוק|Multiply and divide;s:p1+p2|אחוזים|Percents;s:p3+p4|הנחה והתייקרות|Discount and raise;s:r1+r2|יחס וקנה מידה|Ratio and scale;s:r3|ממוצע|Average;lab:percentLabV1|מעבדת אחוזים|Percent lab'],
      ['torah', '📜', 'תורה', 'Torah', 'amber', 0, 'scroll', 'h:tor-devarim+tz-devarim|דברים|Devarim;h:tor-vaeth+tz-vaeth|ואתחנן|Vaetchanan;h:tor-ekev+tz-ekev|עקב וראה|Ekev and Reeh;h:tor-shoftim+tz-reeh|שופטים וכי תצא|Shoftim;h:tor-tavo+tz-tavo|כי תבוא ונצבים|Ki Tavo;h:tor-end+tz-end|וזאת הברכה|The blessing'],
      ['navi', '🏹', 'נביא', 'Prophets', 'violet', 0, 'harp', 'h:nav-shmuel|חנה ושמואל|Samuel;h:nav-shaul|שאול|Saul;h:nav-goliat|דוד וגוליית|David and Goliath;h:nav-king|דוד המלך|King David;h:nav-end|סוף ימי דוד|David’s last days'],
      ['mishna', '📚', 'משנה', 'Mishna', 'sky', 0, 'books', 'h:mish-berachot|ברכות|Berachot;h:mish-shabbat|שבת|Shabbat;h:mish-avot|אבות|Avot;h:mish-aveida|השבת אבידה|Lost property'],
      ['halacha', '⚖️', 'הלכה', 'Halacha', 'lime', 0, 'candle', 'h:hal-berachot|ברכות הנהנין|Blessings;h:hal-shabbat|שבת|Shabbat;h:hal-tefilla|תפילה|Prayer;h:hal-tishrei|חגי תשרי|Tishrei;h:hal-kashrut|כשרות וצדקה|Kashrut;h:halw-chayei-sarah|נטילת ידיים|Washing hands'],
      ['tefilla', '🙏', 'תפילה', 'Prayer', 'blue', 0, 'shofar', 'h:tef-shachar|ברכות השחר|Morning blessings;h:tef-shacharit|סדר שחרית|Shacharit;h:tef-birkas|ברכת המזון|Grace after meals'],
      ['hebrew', '✏️', 'עברית', 'Hebrew', 'pink', 7, 'pencil', 'h:heb-reading|הבנת הנקרא|Reading;h:heb-pos|חלקי הדיבור|Parts of speech;h:heb-tense|זמני הפועל|Tenses;h:heb-root|שורש ומשפחה|Roots;h:heb-syn|נרדפות והפכים|Synonyms;h:heb-punct|פיסוק וכתיב|Punctuation;hp:s1+s2+s3+t1+t2+r1+r2+r3+v1+v2+v3+p1+p2+p3+z1|אתגרי עברית|Hebrew challenges'],
      ['science', '🔬', 'מדעים', 'Science', 'green', 2, 'flask', 'h:sci-earth|מערכת השמש|Solar system;h:sci-energy|אנרגיה וחשמל|Energy;h:sci-matter|חומרים|Materials;h:sci-body|גוף האדם|Human body;h:sci-eco|אקולוגיה|Ecology;sp:|מעבדת החלל|Space lab'],
      ['history', '🏛️', 'היסטוריה', 'History', 'sand', 0, 'temple', 'h:hist-hasmon|החשמונאים|Hasmoneans;h:hist-rome|המרד הגדול|The great revolt;h:hist-yavne|יבנה|Yavne;h:hist-barkoch|בר כוכבא|Bar Kochba'],
      ['eng', '🌍', 'אנגלית', 'English', 'sea', 4, 'talk', 'h:eng-vocab-home+eng-vocab-school+eng-vocab-nature|Words|Words;h:eng-reading|Reading|Reading;h:eng-be|am / is / are|am / is / are;h:eng-order+eng-spell|Order & Spelling|Order & Spelling;h:eng-pres+eng-prog|Present|Present;h:eng-past+eng-future|Past & Future|Past & Future;h:eng-comp|Comparatives|Comparatives;' + level(6)], puz(6)] }
  };
  var LABN = { tensLabV1: 'tens-lab/', tilesLabV1: 'tiles-lab/', stepsLabV1: 'steps-lab/', storyLabV1: 'story-lab/', percentLabV1: 'percent-lab/' };

  /* נושאים כאובייקטים: {id, r: מקצוע, src, ids, he, en} */
  function grade(g) {
    var d = GR[g]; if (!d || d.R) return d || null; d.g = +g; d.all = [];
    d.R = d.S.map(function (s, r) { var o = { id: s[0], icon: s[1], n: [s[2], s[3]], col: C[s[4]], land: s[5], mark: s[6], r: r };
      o.t = s[7].split(';').map(function (x) { var p = x.split('|'), i = p[0].indexOf(':'), src = p[0].slice(0, i), ids = p[0].slice(i + 1).split('+').filter(Boolean), t = { id: s[0] + '.' + (ids[0] || src), r: r, src: src, ids: ids, n: [p[1], p[2]] }; d.all.push(t); return t; }); return o; });
    return d;
  }
  function find(g, id) { return grade(g).all.filter(function (t) { return t.id === id; })[0] || null; }

  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x) { x = +x; return x > 0 && x < 1e6 ? x : 0; }
  function cap(x) { return Math.min(1, x); }
  /* כמה מהנושא כבר נבנה. שלבים: 1 יסודות (התחלתי), 2 קירות, 3 גג, 4 כוכב זהב (הכול) */
  function stage(k) { return k >= .995 ? 4 : k >= .6 ? 3 : k >= .3 ? 2 : k > 0 ? 1 : 0; }

  function read(get, g) {
    var d = grade(g), memo = {}; if (!d) return null;
    function J(k) { if (memo[k]) return memo[k]; var o; try { o = obj(JSON.parse(get(k) || '{}')); } catch (e) { o = {}; } return memo[k] = o; }
    var pid = d.hub && J(d.hub + ':profiles').active, one = {
      p: function (id) { var x = obj(obj(J(d.key).pages)[id]); return x.mastered ? 1 : Object.keys(x).length ? .1 : 0; },
      t: function (id) { var s = J(d.key), c = obj(s.correct)[id], n = Array.isArray(c) ? c.length : 0, f = obj(obj(s.fox).stops)[id] ? .3 : 0; return Math.max(f, n >= 40 ? 1 : n >= 20 ? .6 + (n - 20) / 20 * .39 : n >= 8 ? .3 + (n - 8) / 12 * .3 : n / 8 * .3); },
      s: function (id) { return station(J(d.key), id); }, hp: function (id) { return station(J('path6hV1'), id); },
      h: function (id) { var x = pid ? obj(obj(J(d.hub + ':' + pid).prog)[id]) : {}, m = num(x.mastery); return m ? cap(.08 + m / 7 * .92) : num(x.rounds) ? .08 : 0; },
      e: function (id) { var x = obj(obj(J('engV1_g' + g).u)[id]); return num(x.j) ? 1 : cap(num(x.s) / 3); },
      z: function (id) { return cap(num(obj(obj(obj(J('puzzlesV1').g)['g' + g])[id]).n) / 9); } },
    lock = { tx: function () { var c = obj(obj(J(d.key).fox).gates); if (c[3]) return false; return !d.all.some(function (t) { return t.src === 'tx' && one.t(t.ids[0]) >= .3; }); } },   /* כיתה ב׳: נושאי ההמשך נפתחים אחרי השער הרביעי (journey.js) */
    all = {
      lab: function (t) { return stars(J(t.ids[0]), 4); }, f: function () { return stars(J('fracLabV1'), 4); },
      m: function () { var o = pid ? J('mathProgV1:' + d.hub + ':' + pid) : {}, n = 0; for (var k in o) n += Math.min(8, num(obj(o[k]).level)) + (num(obj(o[k]).answered) ? 1 : 0); return cap(n / 24); },
      sp: function () { return cap(Object.keys(obj(J('spaceLabV1').done)).length / 16); } };
    one.tx = one.t;
    function station(o, id) { var x = obj(obj(o.st)[id]), n = Array.isArray(x.stars) ? x.stars.filter(Boolean).length : 0; return n ? n / 3 : num(x.seen) ? .1 : 0; }
    function stars(o, n) { var s = obj(obj(o.stars)['g' + g]), c = 0; for (var k in s) c += Math.min(5, num(s[k])); return cap(c / 5 / Math.max(n, Object.keys(s).length)); }
    var out = { g: +g, t: {}, r: [], done: 0, all: d.all.length };
    d.R.forEach(function (R) { var sum = 0; R.t.forEach(function (t) {
      var L = t.ids.map(function (id) { return one[t.src] ? one[t.src](id) : 0; }), k = all[t.src] ? all[t.src](t) : L.reduce(function (a, b) { return a + b; }, 0) / L.length, i = 0; k = Math.round(k * 1000) / 1000;
      while (i < L.length - 1 && L[i] >= .99) i++;
      out.t[t.id] = { k: k, s: stage(k), at: t.ids[i] || '' }; if (lock[t.src] && lock[t.src]()) out.t[t.id].lock = 1; sum += k; if (stage(k) === 4) out.done++; }); out.r.push(sum / R.t.length); });
    return out;
  }
  /* הקישור לנושא, ביחס לתיקייה הראשית של האתר. at = החלק הבא בנושא שיש בו כמה חלקים */
  function link(g, t, at) {
    var d = grade(g), id = at || t.ids[0];
    return { p: d.home + '#t=' + encodeURIComponent(id), t: d.math + '#t=' + id, tx: d.math + '#t=' + id, s: d.path + '#st=' + id, hp: 'grade6-hebrew/#st=' + id, h: d.home + '#t=' + id, m: d.home + '#t=math', lab: LABN[t.ids[0]], f: 'frac-lab/?g=' + g, e: 'english/?g=' + g, z: 'puzzles/?g=' + g, sp: 'space-lab/' }[t.src];
  }

  /* ---------- המסע: 3 תחנות ב-3 מקצועות ---------- */
  var NEED = 5, STOPS = 3, NO = { lab: 1, f: 1, z: 1, sp: 1 };   /* שם לא סופרים שאלות עם ניצוץ, ולכן הם לא תחנות במסע */
  function next(d, P, r) { var L = d.R[r].t.filter(function (t) { return !NO[t.src] && !P.t[t.id].lock; }); return L.filter(function (t) { var x = P.t[t.id]; return x.k > 0 && x.s < 4; })[0] || L.filter(function (t) { return P.t[t.id].s < 4; })[0] || null; }
  /* תחנה ראשונה: ממשיכים משהו שכבר התחיל, וילד חדש מתחיל מהמקצוע הראשון. אחריה: המקצועות שהכי פחות נגעו בהם. seed מחליף בין מקצועות שווים מיום ליום */
  function plan(g, P, seed) {
    var d = grade(g), L = d.R.map(function (R, r) { return { r: r, t: next(d, P, r), k: P.r[r], x: ((r + 1) * 7919 + seed * 104729) % 997 / 997 }; }).filter(function (x) { return x.t; }), out = [];
    var a = L.filter(function (x) { return P.t[x.t.id].k > 0; }).sort(function (p, q) { return P.t[q.t.id].k - P.t[p.t.id].k || p.x - q.x; })[0] || (!P.r.some(Boolean) && L[0]); if (a) out.push(a);
    L.filter(function (x) { return x !== a; }).sort(function (p, q) { return p.k + p.x * .25 - q.k - q.x * .25; }).forEach(function (x) { if (out.length < STOPS) out.push(x); });
    if (!out.length) d.all.filter(function (t) { return !NO[t.src] && !P.t[t.id].lock; }).forEach(function (t, i, l) { if (out.length < STOPS && i % Math.ceil(l.length / STOPS) === 0) out.push({ t: t }); });   /* הכול נבנה: חוזרים על מה שלמדנו */
    return out.map(function (x) { return x.t.id; });
  }
  function clean(o) { o = obj(o); var s = { v: 1, g: {} }, k, r, x; for (k in obj(o.g)) if (GR[+k.slice(1)]) { x = obj(o.g[k]); s.g[k] = { trips: Math.floor(num(x.trips)), seen: {}, run: {}, br: {} };
    for (r in obj(x.br)) { var b = obj(x.br[r]), R = grade(+k.slice(1)).R, on = function (id) { return R.some(function (q) { return q.id === id; }); }; if (on(r) && on(b.f) && r !== R[0].id) s.g[k].br[r] = { f: b.f, k: /^(arch|hang|wood)$/.test(b.k) ? b.k : 'wood', s: Math.min(3, num(b.s)) }; }
    for (r in obj(x.seen)) s.g[k].seen[r] = Math.min(4, num(x.seen[r])); for (r in obj(x.run)) { var q = obj(x.run[r]); if (typeof q.s === 'string' && /^\d{4}-\d\d-\d\d\.\d+$/.test(r)) s.g[k].run[r] = { s: q.s, i: Math.min(STOPS, num(q.i)), from: num(q.from), go: num(q.go) }; } } return s; }
  function mine(Q, g) { return Q.g['g' + g] = Q.g['g' + g] || { trips: 0, seen: {}, run: {}, br: {} }; }
  /* הגשרים: מתחילים מהמקצוע הראשון, וכל גשר מחבר מקצוע אחד נוסף. near(a, b) = המרחק בין שני אזורים בכוכב */
  function linked(Q, g) { var o = {}; o[grade(g).R[0].id] = 1; for (var k in mine(Q, g).br) o[k] = 1; return o; }
  function built(Q, g) { return Object.keys(mine(Q, g).br).length; }
  function kits(Q, g) { return Math.max(0, Math.min(grade(g).R.length - 1, mine(Q, g).trips) - built(Q, g)); }
  function sites(Q, g, near) { var on = linked(Q, g), R = grade(g).R, L = []; R.forEach(function (u) { if (on[u.id]) return; var best = null; R.forEach(function (c) { if (!on[c.id]) return; var d = near(c.r, u.r); if (!best || d < best.d) best = { from: c, to: u, d: d }; }); L.push(best); }); return L.sort(function (a, b) { return a.d - b.d; }).slice(0, 3); }
  /* המסע של עכשיו. נשארים במסע שלא נגמר גם למחרת, כדי שילד לא יאבד תחנה שכבר סיים */
  function trip(Q, g, P, day) {
    var m = mine(Q, g), ks = Object.keys(m.run).sort(function (a, b) { return a.slice(0, 10) < b.slice(0, 10) ? -1 : a.slice(0, 10) > b.slice(0, 10) ? 1 : a.split('.')[1] - b.split('.')[1]; }), last = ks[ks.length - 1], x = m.run[last], ok = x && x.s.split(',').every(function (id) { return find(g, id); });
    if (ok && x.i < x.s.split(',').length) return { id: last, run: x, stops: x.s.split(',') };
    var n = last && last.slice(0, 10) === day ? +last.split('.')[1] + 1 : 1, s = plan(g, P, day.replace(/-/g, '') % 9973 + n * 31 + m.trips), id = day + '.' + n;
    ks.slice(0, -3).forEach(function (k) { delete m.run[k]; }); m.run[id] = { s: s.join(','), i: 0, from: 0, go: 0 }; return { id: id, run: m.run[id], stops: s };
  }
  function start(T, asked) { if (T.run.go !== T.run.i + 1) { T.run.go = T.run.i + 1; T.run.from = asked; } }
  function answered(T, asked) { return T.run.go === T.run.i + 1 ? Math.max(0, Math.min(NEED, asked - T.run.from)) : 0; }
  /* מחזיר כמה תחנות הושלמו עכשיו (0 או 1), ואם המסע נגמר */
  function advance(Q, g, T, asked) { if (answered(T, asked) < NEED) return null; T.run.i++; var end = T.run.i >= T.stops.length; if (end) mine(Q, g).trips++; return { stop: T.run.i - 1, end: end }; }
  /* מה גדל מאז הפעם האחרונה: [{id, from, to}]. בפעם הראשונה לא חוגגים על כל מה שכבר היה */
  function grown(Q, g, P) { var m = mine(Q, g), first = !Object.keys(m.seen).length, L = [], id; for (id in P.t) { var a = m.seen[id] || 0, b = P.t[id].s; if (b > a) { if (!first) L.push({ id: id, from: a, to: b }); m.seen[id] = b; } } if (first) m.seen._ = 1; return L; }

  var A = { grade: grade, find: find, read: read, link: link, stage: stage, plan: plan, clean: clean, mine: mine, trip: trip, start: start, answered: answered, advance: advance, grown: grown, linked: linked, built: built, kits: kits, sites: sites, NEED: NEED, STOPS: STOPS, NO: NO };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else G.LEARN = A;
})(this);
