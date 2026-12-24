/* מסלול העברית — כיתה ו׳ (24/12/2026). סדר התחנות והשיעורים. הפעילויות: tools.js, המשפטים והמילים: content.js.
   אין כאן שאלות אמריקאיות: כל שאלה היא פעילות. התרגול הרגיל נשאר במרכז הלמידה (grade6-learning, עברית). */
(function(){
  var tr=TR.tr;
  function w(s){return '<bdi lang="he" class="hx-w">'+s+'</bdi>';}
  function card(t,x,e,tool){return {t:t,x:x,e:e||"",tool:tool};}
  function st(id,emoji,name,desc,tasks,learn,over){
    var last="",s={id:id,emoji:emoji,name:name,desc:desc,learn:learn,tasks:tasks,gen:function(L){
      var a=tasks.length>1?tasks.filter(function(t){return t!==last;}):tasks; last=a[Math.floor(Math.random()*a.length)]; return MW.make(last,L);
    }};
    for(var k in over||{}) s[k]=over[k];
    return s;
  }
  var ALL=MW.types.filter(function(t){return /^he-/.test(t);});
  window.COURSE={
    id:"g6h",
    title:tr("מסלול העברית — כיתה ו׳","Hebrew path, grade 6"),
    stations:[
      st("s1","🧩",tr("שם עצם, פועל ושם תואר","Noun, verb and adjective"),tr("לכל מילה במשפט יש תפקיד","Every word in a sentence has a job"),["he-pos","he-possort"],[
        card(tr("שלוש שאלות קטנות","Three small questions"),tr("שם עצם: מי או מה? פועל: מה עשו? שם תואר: איזה או איזו?","Noun: who or what? Verb: what did they do? Adjective: what kind?"),tr(w("הכלב השחור נובח")+"<br>"+w("הכלב")+" שם עצם · "+w("השחור")+" שם תואר · "+w("נובח")+" פועל",w("הכלב השחור נובח")+"<br>"+w("הכלב")+" noun · "+w("השחור")+" adjective · "+w("נובח")+" verb"),"he-pos"),
        card(tr("גם מה שלא רואים","Things you cannot see, too"),tr("רעיון, רגש ופעולה יכולים להיות שמות עצם. "+w("הליכה")+" היא שם של פעולה, ו"+w("הלכנו")+" הוא פועל.","An idea, a feeling and an action can be nouns. "+w("הליכה")+" is the name of an action, and "+w("הלכנו")+" is a verb."),tr("שמות עצם: "+w("אומץ, חלום, שחייה"),"Nouns: "+w("אומץ, חלום, שחייה")),"he-possort")
      ],{open:true,chap:tr("מילים במשפט","Words in a sentence"),chapE:"🧩"}),
      st("s2","🔗",tr("המילים הקטנות","The small words"),tr("מילות יחס, כינויי גוף ומילות קישור","Prepositions, pronouns and linking words"),["he-small","he-smallsort"],[
        card(tr("כינוי גוף ומילת יחס","Pronoun and preposition"),tr("כינוי גוף בא במקום שם: "+w("הוא, אנחנו")+". מילת יחס מקשרת אל שם עצם: "+w("על, ליד")+".","A pronoun replaces a name: "+w("הוא, אנחנו")+". A preposition links to a noun: "+w("על, ליד")+"."),tr(w("הוא יושב ליד החלון")+"<br>"+w("הוא")+" כינוי גוף · "+w("ליד")+" מילת יחס",w("הוא יושב ליד החלון")+"<br>"+w("הוא")+" pronoun · "+w("ליד")+" preposition"),"he-small"),
        card(tr("מילת קישור","Linking word"),tr("מילת קישור מחברת שני חלקים של משפט: "+w("כי, אבל, או, אם, לכן")+".","A linking word joins two parts of a sentence: "+w("כי, אבל, או, אם, לכן")+"."),w("רצינו לצאת אבל ירד גשם"),"he-smallsort")]),
      st("s3","🎯",tr("נושא ונשוא","Subject and predicate"),tr("מי עשה, ומה הוא עשה?","Who did it, and what did they do?"),["he-subj","he-agree"],[
        card(tr("מוצאים את הנושא","Finding the subject"),tr("קודם מוצאים את הפועל. אחר כך שואלים: מי או מה עשה את זה? התשובה היא הנושא.","First find the verb. Then ask: who or what did it? The answer is the subject."),tr(w("את החלון שבר הכדור")+"<br>מה שבר? "+w("הכדור")+" הוא הנושא",w("את החלון שבר הכדור")+"<br>What broke it? "+w("הכדור")+" is the subject"),"he-subj"),
        card(tr("הנשוא מתאים לנושא","The predicate fits the subject"),tr("נושא בנקבה? גם הנשוא בנקבה. נושא ברבים? גם הנשוא ברבים.","Is the subject feminine? So is the predicate. Is the subject plural? So is the predicate."),w("השחקנית מתאמנת")+"<br>"+w("השחקנים מתאמנים"),"he-agree")]),

      st("t1","⏰",tr("עבר, הווה ועתיד","Past, present and future"),tr("מתי זה קורה?","When does it happen?"),["he-tense","he-time"],[
        card(tr("אתמול, עכשיו, מחר","Yesterday, now, tomorrow"),tr("שמים מילת זמן לפני הפועל ומקשיבים: מה נשמע נכון?","Put a time word before the verb and listen: what sounds right?"),w("אתמול כתבתי")+"<br>"+w("עכשיו אני כותב")+"<br>"+w("מחר אכתוב"),"he-tense"),
        card(tr("סימן לעתיד","A sign of the future"),tr("פועל בעתיד נפתח באחת מארבע אותיות: א, י, ת, נ. ביחד: אית״ן.","A verb in the future starts with one of four letters: א, י, ת, נ."),w("<b>א</b>שמור · <b>י</b>שמור · <b>ת</b>שמור · <b>נ</b>שמור"),"he-time")
      ],{open:true,chap:tr("הפועל","The verb"),chapE:"⏰"}),
      st("t2","⚙️",tr("מכונת הפועל","The verb machine"),tr("בונים פועל מהתחלה, שורש וסיומת","Build a verb from a beginning, a root and an ending"),["he-verb","he-person"],[
        card(tr("בעבר: הסיומת מגלה מי","Past: the ending tells who"),tr("השורש נשאר, והסיומת מתחלפת לפי מי שעשה.","The root stays, and the ending changes with the person who did it."),w("שמר<b>תי</b>")+" "+w("אני")+" · "+w("שמר<b>נו</b>")+" "+w("אנחנו")+" · "+w("שמר<b>ה</b>")+" "+w("היא"),"he-person"),
        card(tr("בעתיד: גם ההתחלה חשובה","Future: the beginning matters too"),tr("אות בהתחלה, ולפעמים גם סיומת.","A letter at the beginning, and sometimes an ending too."),w("<b>ת</b>שמר<b>ו</b>")+" "+w("אתם")+" · "+w("<b>י</b>שמר<b>ו</b>")+" "+w("הם"),"he-verb")]),

      st("r1","🌱",tr("מוצאים את השורש","Finding the root"),tr("שלוש אותיות שמחזיקות את המשמעות","Three letters that hold the meaning"),["he-root"],[
        card(tr("מה זה שורש?","What is a root?"),tr("שלוש אותיות שמשותפות לכל המילים במשפחה, ומחזיקות את המשמעות.","Three letters that all the words in a family share. They hold the meaning."),w("<b>כת</b>ו<b>ב</b>ת, <b>כת</b>י<b>ב</b>ה, מ<b>כתב</b>"),"he-root"),
        card(tr("מורידים תוספות","Take off the additions"),tr("בהתחלה מופיעות הרבה פעמים מ, ת, ה או נ. בסוף: ה, ת, ים, ות.","At the beginning you often see מ, ת, ה or נ. At the end: ה, ת, ים, ות."),w("ת<b>למ</b>י<b>ד</b>")+" ← "+w("ל־מ־ד"),"he-root")
      ],{open:true,chap:tr("שורש ומשפחה","Root and family"),chapE:"🌱"}),
      st("r2","👨‍👩‍👧‍👦",tr("משפחות מילים","Word families"),tr("מי שייך למשפחה, ומי רק דומה?","Who belongs to the family, and who only looks alike?"),["he-family","he-famsort"],[
        card(tr("אותו שורש, אותה משפחה","Same root, same family"),tr("בודקים שני דברים: אותיות השורש באותו סדר, ומשמעות קרובה.","Check two things: the root letters in the same order, and a close meaning."),tr(w("שומר, שמירה, משמרת")+" כן · "+w("שמש")+" לא",w("שומר, שמירה, משמרת")+" yes · "+w("שמש")+" no"),"he-family"),
        card(tr("הסדר חשוב","The order matters"),tr("אותן אותיות בסדר אחר הן שורש אחר.","The same letters in another order are a different root."),w("חבר")+": "+w("ח־ב־ר")+"<br>"+w("בחירה")+": "+w("ב־ח־ר"),"he-famsort")]),
      st("r3","🫥",tr("אותיות שנעלמות","Letters that disappear"),tr("יש שורשים שאות אחת מהם מתחבאת","Some roots have a letter that hides"),["he-weak","he-weakfam"],[
        card(tr("אות אחת התחבאה","One letter is hiding"),tr("אם נשארו רק שתי אותיות, אולי נעלמה נ׳ או י׳ בהתחלה, ו׳ באמצע או ה׳ בסוף.","If only two letters are left, maybe נ or י disappeared at the beginning, ו in the middle, or ה at the end."),w("מתנה")+" ← "+w("נ־ת־ן")+"<br>"+w("ריצה")+" ← "+w("ר־ו־ץ"),"he-weak"),
        card(tr("המשמעות עוזרת","The meaning helps"),tr("חושבים על פועל קרוב: "+w("הודעה")+" היא משהו שרוצים שכולם יֵדעו.","Think of a verb with a close meaning: "+w("הודעה")+" is something you want everyone to know."),w("הודעה, ידיעה, מודעה")+" ← "+w("י־ד־ע"),"he-weakfam")]),

      st("v1","🤝",tr("מילים נרדפות","Synonyms"),tr("מילים שונות, משמעות דומה","Different words, similar meaning"),["he-syn","he-synctx"],[
        card(tr("מחליפים ובודקים","Swap and check"),tr("אם אפשר להחליף מילה אחת באחרת והמשפט נשאר דומה, הן נרדפות.","If you can swap one word for another and the sentence stays similar, they are synonyms."),w("קיבלתי מתנה")+" = "+w("קיבלתי שי"),"he-synctx"),
        card(tr("אוצר מילים עשיר","A rich vocabulary"),tr("נרדפות עוזרות לכתוב בלי לחזור על אותה מילה.","Synonyms help you write without repeating the same word."),w("הביט, הסתכל, צפה"),"he-syn")
      ],{open:true,chap:tr("אוצר מילים","Vocabulary"),chapE:"📚"}),
      st("v2","↔️",tr("הפכים","Opposites"),tr("מה בדיוק הצד השני?","What exactly is the other side?"),["he-ant","he-antctx"],[
        card(tr("אותו נושא, קצה אחר","Same topic, other end"),tr("הפכים מדברים על אותו דבר, אבל משני הקצוות.","Opposites talk about the same thing, but from the two ends."),w("ניצחון")+" ↔ "+w("הפסד")+"<br>"+w("נדיר")+" ↔ "+w("נפוץ"),"he-ant"),
        card(tr("בתוך משפט","Inside a sentence"),tr("מחליפים מילה, וכל המשפט מתהפך.","Change one word, and the whole sentence turns around."),w("הרחוב היה ריק")+" ↔ "+w("הרחוב היה מלא"),"he-antctx")]),
      st("v3","💬",tr("ביטויים","Expressions"),tr("לא מבינים מילה במילה","Not to be taken word by word"),["he-idiom","he-idfill"],[
        card(tr("הביטוי הוא יחידה אחת","An expression is one unit"),tr("מי ששבר את הראש לא נפצע. הוא פשוט חשב הרבה!","Someone who broke his head was not hurt. He just thought a lot!"),tr(w("החזיק אצבעות")+": קיווה להצלחה",w("החזיק אצבעות")+": hoped for success"),"he-idiom"),
        card(tr("המשפט מגלה","The sentence tells you"),tr("לא מכירים ביטוי? קוראים מה קרה לפניו ואחריו.","Don't know an expression? Read what happened before it and after it."),w("השיר הצליח והזמר התפרסם <b>בן לילה</b>"),"he-idfill")]),

      st("p1","✏️",tr("סימני פיסוק","Punctuation marks"),tr("נקודה, פסיק, שאלה וקריאה","Period, comma, question and exclamation"),["he-punct"],[
        card(tr("מה עושה המשפט?","What does the sentence do?"),tr("מספר? נקודה. שואל? סימן שאלה. מתרגש או קורא בקול? סימן קריאה.","Tells? A period. Asks? A question mark. Excited or calling out? An exclamation mark."),w("איזה יופי של שקיעה!"),"he-punct"),
        card(tr("איפה שמים פסיק?","Where does a comma go?"),tr("ברשימה, אחרי שפונים למישהו, ולפני "+w("אבל")+". לפני ו׳ ברשימה אין פסיק.","In a list, after you call someone, and before "+w("אבל")+". There is no comma before the last ו in a list."),w("ראינו פרפרים, דבורים וציפורים.")+"<br>"+w("סבתא, מתי תבואי?"),"he-punct")
      ],{open:true,chap:tr("פיסוק וכתיב","Punctuation and spelling"),chapE:"✏️"}),
      st("p2","🗨️",tr("דיבור ישיר","Direct speech"),tr("מצטטים בדיוק מה אמרו","Quote exactly what was said"),["he-speech"],[
        card(tr("נקודתיים ומרכאות","Colon and quotation marks"),tr("אחרי מי שמדבר: נקודתיים. סביב מה שאמר: מרכאות.","After the speaker: a colon. Around the words: quotation marks."),w("אמא אמרה: ״הארוחה מוכנה.״"),"he-speech"),
        card(tr("כשהדברים באים קודם","When the spoken words come first"),tr("אין נקודתיים. שמים פסיק אחרי המרכאות הסוגרות, אלא אם יש שם סימן שאלה או קריאה.","No colon. Put a comma after the closing quotation marks, unless there is a question mark or an exclamation mark."),w("״הים סוער היום״, אמר המציל."),"he-speech")]),
      st("p3","🔤",tr("כתיב נכון","Correct spelling"),tr("אותיות שנשמעות אותו דבר","Letters that sound the same"),["he-spell","he-homo","he-find"],[
        card(tr("משפחה שומרת על האות","A family keeps the letter"),tr("לא בטוחים? חושבים על עוד מילה מאותו שורש.","Not sure? Think of another word from the same root."),w("מכ<b>ת</b>ב")+" ← "+w("כ<b>ת</b>יבה, כ<b>ת</b>ובת"),"he-spell"),
        card(tr("נשמע אותו דבר, אבל שונה","Sounds the same, but different"),tr("כאן רק המשמעות מגלה איך כותבים.","Here only the meaning tells you how to write."),tr(w("אם")+" ירד גשם · הלכתי "+w("עם")+" חבר",w("אם")+" = if · "+w("עם")+" = with"),"he-homo")]),
      st("z1","🏆",tr("הכול ביחד","Everything together"),tr("כל הפעילויות מכל הפרקים","All the activities from all the chapters"),ALL,[
        card(tr("משימה מעורבת","A mixed mission"),tr("כאן כל שאלה היא מנושא אחר. קראו קודם מה מבקשים, ורק אז התחילו.","Here every question is from a different topic. First read what is asked, and only then start."),"")
      ],{open:true,chap:tr("חזרה גדולה","Big review"),chapE:"🏆"})
    ]
  };
  TR.keep();
})();
