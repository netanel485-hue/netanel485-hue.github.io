/* כפתור "🏫 כיתות" (25/12/2026): חזרה לבחירת הכיתה מכל דף, באותו מראה בכל הכיתות.
   שימוש: <script src="../shared/grades.js?v=…" defer></script>
   - דף שה-🏠 שלו כבר מוביל לדף הבית: ה-🏠 הופך לכפתור הזה (לא שני כפתורים לאותו מקום).
   - דף שה-🏠 שלו מוביל למרכז של הכיתה: ה-🏠 נשאר, והכפתור נוסף לידו.
   - מרכזים (כיתות ד׳ ו־ו׳): הכפתור נכנס לסרגל העליון.
   אם הקובץ לא נטען, הדף עובד כרגיל. */
(function(){
  'use strict';
  try{
    var D=document,me=D.currentScript;
    if(!me||D.querySelector('.grades-btn'))return;
    var root=new URL('../',me.src).href;
    var en=D.documentElement.classList.contains('lh-en');
    var home=D.querySelector('.g1-home,.kh-home,.path-top a,.sk-top a,.rs-top a,.lab .top>a');
    var nav=D.querySelector('#hubTopbar .h-top-nav');
    if(!home&&!nav)return;
    var st=D.createElement('style');
    st.textContent='a.grades-btn{flex:0 0 auto;display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;'
      +'box-sizing:border-box;width:auto;min-width:54px;height:50px;min-height:48px;padding:3px 7px;white-space:nowrap;line-height:1;font-size:21px;text-decoration:none}'
      +'a.grades-btn b{display:block;font-size:13px;line-height:1.1;font-weight:800;color:#1E4634}'
      +'#hubTopbar a.grades-btn{flex-direction:row;gap:5px;height:44px;min-height:44px;padding:0 10px;border-radius:14px;background:#EAF4E6;font-size:18px}'
      +'#hubTopbar a.grades-btn b{font-size:14px}'
      // מסך צר: בכותרת צבעונית שני הכפתורים זה מעל זה, ובסרגל העליון הכול מצטופף כדי שהמטבעות יישארו גלויים. עד 350 ה-🏠 במרכזים מוסתר, כי הלוגו עושה אותו דבר
      +'.grades-pair{flex:0 0 auto;display:flex;align-items:center;gap:8px}'
      +'@media(max-width:480px){.grades-pair{flex-direction:column}.grades-pair .kh-home:not(.grades-btn){width:54px;height:44px}'
      +'#hubTopbar .h-top-inner{gap:4px;padding:0 8px}#hubTopbar .h-top-nav{gap:2px}#hubTopbar .h-top-btn{padding-inline:6px}'
      +'#hubTopbar a.grades-btn{flex-direction:column;gap:1px;min-width:48px;padding:0 5px;font-size:17px}#hubTopbar a.grades-btn b{font-size:12.5px}'
      +'.lab .top{flex-wrap:wrap}.lab .top h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.lab .modes{margin-inline-start:auto}}'
      +'@media(max-width:350px){#hubTopbar .h-top-btn[onclick="hubHomeFromEnd()"]{display:none}#screen-home .g1-hero{gap:6px;padding-inline:10px}#screen-home .g1-hero h1{font-size:24px}#screen-home .g1-pal{font-size:36px}}'
      +'a.grades-btn:focus-visible{outline:3px solid #F59E0B;outline-offset:2px}';
    D.head.appendChild(st);
    var a;
    if(home&&home.href===root)a=home;
    else{
      a=D.createElement('a');a.href=root;
      if(home){a.className=home.className;home.insertAdjacentElement('afterend',a);
        if(home.classList.contains('kh-home')){var w=D.createElement('span');w.className='grades-pair';home.parentNode.insertBefore(w,home);w.appendChild(home);w.appendChild(a);}}
      else nav.insertBefore(a,nav.firstChild);
    }
    a.classList.add('grades-btn');
    a.setAttribute('translate','no');   // שכבת השפה לא מוסיפה לו כתובית
    a.removeAttribute('data-en-label');
    a.setAttribute('aria-label',en?'Grades: back to choosing a grade':'כיתות: חזרה לבחירת כיתה');
    var i=D.createElement('span'),b=D.createElement('b');
    i.setAttribute('aria-hidden','true');i.textContent='🏫';b.textContent=en?'Grades':'כיתות';
    a.textContent='';a.appendChild(i);a.appendChild(b);
  }catch(e){}
})();
