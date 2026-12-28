/* שכבות הממשק של המרכזים של כיתות ד׳ ו־ו׳, מעל המנוע (hub.js): לחיצה אחת, צלילים, חגיגת סיום, אפשרויות, ומסך ההורה.
   נטען אחרי hub-math.js. ההבדלים בין הכיתות: HUB_CFG.ui = {sound: צלילים דולקים מההתחלה, combo: באיזה רצף חוגגים}.
   כל שכבה עטופה ב-try: אם היא נכשלת, הדף ממשיך לעבוד. */
(function(){
var CFG=window.HUB_CFG;
/* FUN: תשובה בלחיצה אחת, צלילים, כוכב מעופף, הודעת רצף.
   עוטפת את המנוע הקיים בלי לשנות אותו. כל כשל כאן משאיר את האתר כמו שהיה. */
(function(){
  'use strict';
  try{
    var opts=document.getElementById('hubOpts');
    if(!opts||typeof window.hubCheck!=='function')return;
    var KEY='g'+CFG.grade+'fun.sound';
    function soundOn(){try{var v=localStorage.getItem(KEY);return CFG.ui.sound?v!=='0':v==='1';}catch(e){return CFG.ui.sound;}}
    var AC=null;
    function tone(seq,step,type,vol){
      if(!soundOn())return;
      try{
        AC=AC||new (window.AudioContext||window.webkitAudioContext)();
        if(AC.state==='suspended')AC.resume();
        var t=AC.currentTime+0.01;
        seq.forEach(function(f,i){
          var o=AC.createOscillator(),g=AC.createGain(),s=t+i*step;
          o.type=type||'triangle';o.frequency.value=f;
          g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(vol||0.16,s+0.015);
          g.gain.exponentialRampToValueAtTime(0.0001,s+step*1.6);
          o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+step*1.7);
        });
      }catch(e){}
    }
    var sGood=function(){tone([784,1047],.085);},
        sBad=function(){tone([330,262],.13,'sine',0.12);},
        sCombo=function(){tone([523,659,784,1047,1319],.07);};

    // כפתור צליל בסרגל העליון
    var nav=document.querySelector('#hubTopbar .h-top-nav');
    if(nav){
      var sb=document.createElement('button');
      sb.id='hubSoundBtn';sb.className='h-top-btn';sb.type='button';
      var paint=function(){var on=soundOn();sb.textContent=on?'🔊':'🔇';sb.setAttribute('aria-label',on?'צלילים פועלים — לחיצה להשתקה':'צלילים מושתקים — לחיצה להפעלה');};
      sb.onclick=function(){try{localStorage.setItem(KEY,soundOn()?'0':'1');}catch(e){}paint();if(soundOn())sGood();};
      paint();nav.appendChild(sb);
    }

    function fly(el,txt){
      try{
        var r=el.getBoundingClientRect(),d=document.createElement('div');
        d.className='hub-fly';d.textContent=txt;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+4)+'px';
        document.body.appendChild(d);setTimeout(function(){d.remove();},1000);
      }catch(e){}
    }
    function toast(txt){
      var old=document.querySelector('.hub-toast');if(old)old.remove();
      var d=document.createElement('div');d.className='hub-toast';d.setAttribute('role','status');d.textContent=txt;
      document.body.appendChild(d);setTimeout(function(){d.remove();},1900);
    }

    document.body.classList.add('hub-tap');
    var streak=0;
    opts.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('.opt');
      if(!b||!opts.contains(b)||b.disabled)return;
      var cb=document.getElementById('hubCheckBtn');
      if(!cb||cb.classList.contains('h-hidden')||!b.classList.contains('sel'))return;
      if(/(?:שאלה|Question) 1 (?:מתוך|of) /.test((document.getElementById('hubQNum')||{}).textContent||''))streak=0;
      window.hubCheck();
      if(!b.disabled)return; // הבדיקה לא רצה
      var ok=b.classList.contains('correct');
      if(ok){
        streak++;fly(b,'+⭐');
        if(CFG.ui.combo.indexOf(streak)>=0){sCombo();toast('🔥 '+streak+' ברצף!');}else sGood();
        try{if(navigator.vibrate)navigator.vibrate(15);}catch(e){}
      }else{
        streak=0;sBad();
      }
      var nb=document.getElementById('hubNextBtn');
      if(nb&&nb.getBoundingClientRect().top>innerHeight)nb.scrollIntoView({block:'nearest',behavior:'smooth'});
    });
  }catch(e){/* השכבה כשלה — האתר ממשיך לעבוד כרגיל */}
})();
/* מסך הורה — גרפים: ימי למידה (14 יום), דיוק לפי מקצוע, נושאים לחיזוק.
   hubRenderParent קורא ל-window.hubParentViz עם הנתונים (קריאה בלבד). כל כשל משאיר את המסך כמו שהיה. */
(function(){
  'use strict';

  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  // ימים נגזרים מ-hubToday של המנוע (כמו hubWeekDays), כדי שלא יהיו פערי אזור זמן
  function dayStr(today,off){var d=new Date((today||new Date().toISOString().slice(0,10))+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-off);
    return {ds:d.toISOString().slice(0,10),dow:d.getUTCDay(),dm:d.getUTCDate()+'.'+(d.getUTCMonth()+1)};}
  var DN=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
  function build(D){
    var days=D.days||{},prog=D.prog||{},miss=D.miss||{},subs=D.subjects||[];
    // ---- 14 days ----
    var arr=[];for(var i=13;i>=0;i--){var x=dayStr(D.today,i);arr.push({ds:x.ds,dn:DN[x.dow],dm:x.dm,n:+days[x.ds]||0,today:i===0});}
    var mx=Math.max.apply(null,arr.map(function(a){return a.n;}).concat([1]));
    var active7=arr.slice(7).filter(function(a){return a.n>0;}).length;
    // ---- subjects ----
    var rows=[],totC=0,totT=0,weak=[];
    subs.forEach(function(s){
      if(s.special==='math')return;var c=0,t=0;
      (s.books||[]).forEach(function(b){(b.topics||[]).forEach(function(tp){
        var p=prog[tp.id];if(p){c+=p.correct||0;t+=p.total||0;}
        var m=miss[tp.id];if(m){var k=Object.keys(m).length;if(k)weak.push({name:tp.name,emoji:tp.emoji||'',sub:s.name,n:k});}
      });});
      totC+=c;totT+=t;if(t>0)rows.push({name:s.name,acc:Math.round(c/t*100),t:t});
    });
    weak.sort(function(a,b){return b.n-a.n;});
    var missTotal=weak.reduce(function(a,w){return a+w.n;},0);
    var html='';
    // KPI row
    html+='<div class="pv-kpis">'
      +'<div class="pv-kpi"><div class="v">'+active7+' <small>/ 7</small></div><div class="l">ימי למידה ב-7 הימים האחרונים</div></div>'
      +'<div class="pv-kpi"><div class="v">'+(totT?Math.round(totC/totT*100)+'%':'—')+'</div><div class="l">תשובות נכונות (כל המקצועות)</div></div>'
      +'<div class="pv-kpi"><div class="v">'+totT+'</div><div class="l">שאלות שנענו</div></div>'
      +'<div class="pv-kpi"><div class="v">'+missTotal+'</div><div class="l">שאלות שמחכות לחיזוק</div></div>'
      +'</div>';
    // columns
    html+='<div class="pv"><h3>פעילות ב-14 הימים האחרונים</h3><div class="pv-sub">כמה פעולות למידה נרשמו בכל יום</div><div class="pv-cols" role="img" aria-label="'+esc('פעילות לפי יום: '+arr.map(function(a){return a.dm+' '+a.n;}).join(', '))+'">';
    arr.forEach(function(a){html+='<div class="pv-col'+(a.n?'':' zero')+'" tabindex="0" data-tip="'+esc('יום '+a.dn+' '+a.dm+': '+a.n+(a.n===1?' פעולה':' פעולות'))+'"><div class="b" style="height:'+Math.round(a.n/mx*100)+'%"></div></div>';});
    html+='</div><div class="pv-xl">';
    arr.forEach(function(a){html+='<span'+(a.today?' class="today"':'')+'>'+(a.today?'היום':a.dn)+'</span>';});
    html+='</div><details><summary>הצגה כטבלה</summary><table><tr><th>תאריך</th><th>פעולות</th></tr>'
      +arr.map(function(a){return '<tr><td>'+a.dn+' '+a.dm+'</td><td>'+a.n+'</td></tr>';}).join('')+'</table></details></div>';
    // meter list
    html+='<div class="pv"><h3>דיוק לפי מקצוע</h3><div class="pv-sub">אחוז התשובות הנכונות מכל מה שנענה (בלי חשבון, שמוצג למטה)</div>';
    if(rows.length)rows.forEach(function(r){html+='<div class="pv-meter"><span class="n">'+esc(r.name)+'</span><div class="t" role="img" aria-label="'+esc(r.name+' '+r.acc+'%')+'"><div style="width:'+r.acc+'%"></div></div><span class="f">'+r.acc+'% <small>· '+r.t+' שאלות</small></span></div>';});
    else html+='<div class="pv-empty">עדיין אין תשובות. אחרי הסבב הראשון יופיע כאן הדיוק בכל מקצוע.</div>';
    html+='</div>';
    // weak topics
    html+='<div class="pv"><h3>לחזק השבוע</h3><div class="pv-sub">הנושאים עם הכי הרבה שאלות שטעו בהן ועוד לא חוזקו</div>';
    if(weak.length)weak.slice(0,5).forEach(function(w){html+='<div class="pv-weak"><span>'+esc(w.emoji+' '+w.name)+' <small style="color:var(--muted)">· '+esc(w.sub)+'</small></span><b>'+w.n+'</b></div>';});
    else html+='<div class="pv-empty">אין כרגע שאלות לחיזוק 👏</div>';
    html+='</div>';
    var box=document.createElement('div');box.id='hubParentViz';box.innerHTML=html;
    // tooltip
    var cols=box.querySelector('.pv-cols'),tip=null;
    function show(el){hide();var r=el.getBoundingClientRect(),cr=cols.getBoundingClientRect();tip=document.createElement('div');tip.className='pv-tip';tip.textContent=el.getAttribute('data-tip');
      tip.style.left=(r.left-cr.left+r.width/2)+'px';tip.style.top=(el.querySelector('.b').getBoundingClientRect().top-cr.top-6)+'px';cols.appendChild(tip);el.classList.add('on');}
    function hide(){if(tip){tip.remove();tip=null;}var o=cols.querySelector('.on');if(o)o.classList.remove('on');}
    Array.prototype.forEach.call(cols.children,function(c){c.addEventListener('pointerenter',function(){show(c);});c.addEventListener('focus',function(){show(c);});c.addEventListener('click',function(){show(c);});});
    cols.addEventListener('pointerleave',hide);
    return box;
  }
  window.hubParentViz=function(D){
    try{
      var body=document.getElementById('hubParentBody');if(!body)return;
      var old=document.getElementById('hubParentViz');if(old)old.remove();
      var v=build(D),bank=body.querySelector('.h-bankcard');
      if(bank&&bank.parentNode)bank.parentNode.insertBefore(v,bank);else body.insertBefore(v,body.firstChild);
    }catch(e){}
  };
})();
/* מבקש מהדפדפן אחסון קבוע, כדי שההתקדמות לא תימחק כשהמכשיר מפנה מקום (11/11/2026). */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}
/* SIMPLE: כפתור "אפשרויות" במסך הנושא, חגיגת סיום (כוכבים, קונפטי, שיא אישי) ופירוט מקופל להורה.
   מאזין למסכים בלבד ולא משנה את המנוע. כל כשל משאיר את האתר כמו שהיה. */
(function(){
  'use strict';
  try{
    var subj=document.getElementById('hubSubject'),end=document.getElementById('hubEnd');
    if(!subj||!end||!window.MutationObserver)return;
    // ---- מסך הנושא: "אפשרויות" ----
    var card=subj.querySelector('.card');
    if(card){
      var ob=document.createElement('button');ob.id='hubOptsBtn';ob.type='button';
      var paintO=function(){ob.textContent=document.body.classList.contains('hub-opts')?'סגירת האפשרויות':'⚙️ בחירת רמה ועוד דרכים לתרגל';};
      ob.onclick=function(){document.body.classList.toggle('hub-opts');
        if(document.body.classList.contains('hub-opts')){var mm=document.getElementById('hubMoreModes');if(mm)mm.classList.remove('h-hidden');}
        paintO();};
      paintO();card.appendChild(ob);
    }
    // לחיצה על נושא מתחילה אימון מיד (פעולה אחת). כשה"אפשרויות" פתוחות — רק בוחרת נושא, כמו קודם.
    var grid=document.getElementById('hubTopicGrid');
    if(grid&&typeof window.hubStart==='function')grid.addEventListener('click',function(e){
      if(document.body.classList.contains('hub-opts'))return;
      if(!(e.target.closest&&e.target.closest('[data-tid]')))return;
      setTimeout(function(){try{if(!subj.classList.contains('h-hidden')&&!window.hubPickHow())window.hubStart('train');}catch(err){}},0);
    });
    // ---- מסך הסיום ----
    var scoreEl=document.getElementById('hubEndScore'),emoji=document.getElementById('hubEndEmoji');
    var stars=document.createElement('div');stars.id='hubEndStars';stars.setAttribute('role','img');
    var best=document.createElement('div');best.id='hubEndBest';
    scoreEl.parentNode.insertBefore(stars,scoreEl);
    scoreEl.parentNode.insertBefore(best,scoreEl.nextSibling);
    var db=document.createElement('button');db.id='hubEndDetailBtn';db.type='button';
    var paintD=function(){db.textContent=document.body.classList.contains('hub-enddetail')?'הסתרת הפירוט':'📊 פירוט להורה';};
    db.onclick=function(){document.body.classList.toggle('hub-enddetail');paintD();};
    paintD();end.querySelector('.card').appendChild(db);
    function profileId(){try{var r=JSON.parse(localStorage.getItem(CFG.base+':profiles')||'null');return (!window.hubGuest&&r&&r.active)||null;}catch(e){return null;}}
    function confetti(){
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      var cols=['#F59E0B','#3B6FE0','#DB2777','#059669','#7C3AED'];
      for(var i=0;i<36;i++){var c=document.createElement('div');c.className='hub-conf';
        c.style.left=(Math.random()*100)+'vw';c.style.background=cols[i%cols.length];
        c.style.animationDuration=(1.6+Math.random()*1.4)+'s';c.style.animationDelay=(Math.random()*.5)+'s';
        document.body.appendChild(c);(function(x){setTimeout(function(){x.remove();},3800);})(c);}
    }
    var wasHidden=true;
    new MutationObserver(function(){
      var hidden=end.classList.contains('h-hidden');
      if(hidden){wasHidden=true;return;}
      if(!wasHidden)return;wasHidden=false;
      document.body.classList.remove('hub-enddetail');paintD();
      var m=/(\d+)\s+(?:מתוך|of|out of)\s+(\d+)/.exec(scoreEl.textContent||'');if(!m){stars.innerHTML='';best.style.display='none';return;}
      var got=+m[1],tot=+m[2],pct=tot?got/tot:0,n=pct>=.9?3:pct>=.6?2:pct>=.3?1:0;
      stars.innerHTML=[0,1,2].map(function(i){return '<span'+(i<n?'':' class="off"')+'>⭐</span>';}).join('');
      stars.setAttribute('aria-label',n+' כוכבים מתוך 3');
      if(n===0)emoji.textContent='💪';
      // שיא אישי לנושא (לפי כותרת הסבב), לפרופיל הפעיל בלבד
      best.style.display='none';
      var pid=profileId(),topic=(document.getElementById('hubQuizTitle')||{}).textContent||'';
      if(pid&&topic&&topic!=='🔁 חזרת היום'){ // מספר השאלות בחזרה משתנה, ואין מה להשוות
        var key='g'+CFG.grade+'fun.best:'+pid,all={};try{all=JSON.parse(localStorage.getItem(key)||'{}');}catch(e){}
        var prev=all[topic];
        if(prev===undefined){/* פעם ראשונה — בלי השוואה */}
        else if(got>prev){best.textContent='🏅 שיא חדש! בפעם הקודמת '+prev+', עכשיו '+got;best.style.display='inline-block';}
        else if(got===prev&&got>0){best.textContent='👍 כמו השיא שלך: '+prev;best.style.display='inline-block';}
        else{best.textContent='השיא שלך: '+prev+' — בסבב הבא עוקפים אותו';best.style.display='inline-block';}
        if(prev===undefined||got>prev){all[topic]=got;try{localStorage.setItem(key,JSON.stringify(all));}catch(e){}}
      }
      if(pct>=.7)setTimeout(confetti,250);
    }).observe(end,{attributes:true,attributeFilter:['class']});
  }catch(e){}
})();
/* HUB-UNIFY: זוכר איזה מקצוע פתוח, כדי לצבוע את מסך המקצוע בצבע שלו. אם נכשל — הצבע הכללי נשאר. */
try{(function(){
  var o=window.hubOpenSubject;
  if(typeof o==='function'){window.hubOpenSubject=function(id){try{document.body.setAttribute('data-subj',id)}catch(e){}return o.apply(this,arguments)}}
})()}catch(e){}
/* HUB-KIDCLEAN: כפתור "עוד דרכים לתרגל" בחשבון. אם נכשל — רק "לפי נושאים" מוצג, והכול עובד. */
try{(function(){
  var pane=document.getElementById('topicPane');if(!pane)return;
  var b=document.createElement('button');b.type='button';b.id='kcMore';
  function label(){b.textContent=document.body.classList.contains('kc-opts')?'⬆️ פחות אפשרויות':'⚙️ עוד דרכים לתרגל'}
  b.onclick=function(){var on=document.body.classList.toggle('kc-opts');
    if(!on&&typeof window.setMode==='function'){try{window.setMode('topics')}catch(e){}}
    label();if(on){var t=pane.querySelector('.tabs:has(#modeTopics)')||document.getElementById('modeTopics');if(t&&t.scrollIntoView)t.scrollIntoView({block:'center',behavior:'smooth'})}};
  label();pane.appendChild(b);
})()}catch(e){}
try{(function(){
  var g=document.getElementById("hubGrid"); if(!g||CFG.noReading) return;
  var html='<a id="hubReadTile" class="h-scard" href="../reading/?g='+CFG.grade+'"><svg class="h-art" data-art="reading" viewBox="0 0 100 100" role="img" aria-label="הבנת הנקרא בכתיבה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><rect x="24" y="20" width="44" height="58" rx="5" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><path d="M32 34 h28 M32 43 h28 M32 52 h20 M32 61 h24" stroke="#7A8B7F" stroke-width="2.5" stroke-linecap="round"/><path d="M62 74 L78 46 L86 50 L70 78 Z" fill="#F59E0B" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/><path d="M62 74 L64 82 L70 78 Z" fill="#1E4634"/></svg><div class="h-sname">הבנת הנקרא בכתיבה</div><div class="h-ssub">קוראים ועונים במילים שלכם</div></a>';
  var add=function(){ if(!document.getElementById("hubReadTile")) g.insertAdjacentHTML("beforeend",html); };
  add(); new MutationObserver(add).observe(g,{childList:true});
})()}catch(e){}
})();
