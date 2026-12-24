/* אנגלית לשכבת המשחק (shared/play.js), כשהדף במצב EN (html lang="en"). נטען ב-head לפני play.js; בעברית לא עושה כלום.
   כיתה ו׳ לא צריכה אותו (יש לה en/ui.js). */
(function(){
  'use strict';
  if(document.documentElement.lang!=='en')return;
  /* English punctuation goes on the right side ("Wow!" and not "!Wow") */
  var st=document.createElement('style');st.id='play-en-css';st.textContent='html body #pl-root .pl-bub,html body .pl-modal{direction:ltr}';document.head.appendChild(st);
  var P=[['אלבום המדבקות שלי','My sticker album'],['ניצוץ — פותחים את אלבום המדבקות','Sparky: open the sticker album'],['הניצוצות שלי — אלבום','My sparks: album'],
  ['היי! אני ניצוץ — כל תשובה נכונה = ניצוצות ✨',"Hi! I'm Sparky. Every correct answer = sparks ✨"],['יוצאים לדרך? 🚀','Ready to go? 🚀'],['כל 5 שאלות = תיבת הפתעה 🎁','Every 5 questions = a surprise box 🎁'],
  ['יש! ✨','Yes! ✨'],['אלוף! 🏆','Champion! 🏆'],['בול! 🎯','Spot on! 🎯'],['וואו! 🤩','Wow! 🤩'],['מעולה! 💪','Excellent! 💪'],['צדקת! ✨','You got it! ✨'],
  ['כמעט! נסו שוב 💪','Almost! Try again 💪'],['לא נורא — טעויות עוזרות ללמוד 🌱',"It's OK. Mistakes help you learn 🌱"],['הצצה ברמז? 💡','Peek at a hint? 💡'],['אני איתך! 🤝',"I'm with you! 🤝"],
  ['פותחים את התיבה','Open the box'],['משימה הושלמה!','Mission complete!'],['לוחצים על התיבה כדי לפתוח','Tap the box to open it'],['מדבקה חדשה לאלבום!','A new sticker for the album!'],['האלבום מלא! קיבלת 10 ניצוצות','The album is full! You got 10 sparks'],
  ['לאלבום 📒','To the album 📒'],['יאללה ממשיכים ▶️',"Let's keep going ▶️"],['ממשיכים ▶️','Keep going ▶️'],['עלית לדרגה ','You reached rank '],['ניצוץ קיבל ','Sparky got a new '],[' חדש!','!'],['עוד ניצוצות — עוד הפתעות','More sparks, more surprises'],
  ['סגירה','Close'],['האלבום שלי','My album'],['כובעים לניצוץ','Hats for Sparky'],[' — נפתח בדרגה ',', unlocks at rank '],[' ✨ לדרגה ',' more ✨ to rank '],['עוד ',''],
  ['✨ תשובה נכונה בניסיון הראשון = 3 · בניסיון נוסף = 1 · 3 ברצף = בונוס · כל 5 שאלות = 🎁 · מבחן ושיעור = עוד ניצוצות','✨ Right on the first try = 3 · on another try = 1 · 3 in a row = bonus · every 5 questions = 🎁 · tests and lessons = more sparks'],
  ['🔇 הצלילים כבויים','🔇 Sounds off'],['🔊 הצלילים פועלים','🔊 Sounds on'],['סיימת שיעור! +5 ✨','Lesson finished! +5 ✨'],[' ברצף! בונוס +',' in a row! Bonus +'],['מבחן מעולה! +','Great test! +'],['יפה מאוד! +','Very nice! +'],['כל תרגול מקדם! +','Practice makes you better! +'],
  ['כובע מצחייה','cap'],['מגבעת','top hat'],['כתר','crown'],['קסדת חלל','space helmet'],['חיות','Animals'],['טעים','Yummy'],['חלל','Space'],['ספורט','Sports'],['ניצוצות','sparks'],['דרגה','Rank'],['מדבקות','stickers'],['משימה','Mission']]
  .sort(function(a,b){return b[0].length-a[0].length;});
  var HE=/[\u05D0-\u05EA]/;
  function tr(s){for(var i=0;i<P.length;i++)if(s.indexOf(P[i][0])>=0)s=s.split(P[i][0]).join(P[i][1]);return s;}
  function walk(n){
    if(n.nodeType===3){if(HE.test(n.nodeValue)&&n.parentNode&&n.parentNode.closest&&n.parentNode.closest('[class^="pl-"],[id^="pl-"]')){var t=tr(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t;}return;}
    if(n.nodeType!==1)return;
    var a=n.getAttribute('aria-label');if(a&&HE.test(a)&&/(^| )pl-/.test(n.className||''))n.setAttribute('aria-label',tr(a));
    for(var c=n.firstChild;c;c=c.nextSibling)walk(c);
  }
  new MutationObserver(function(ms){ms.forEach(function(m){
    if(m.type==='characterData')walk(m.target);else for(var i=0;i<m.addedNodes.length;i++)walk(m.addedNodes[i]);
  });}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
})();
