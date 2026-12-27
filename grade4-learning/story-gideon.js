/* סיפור אינטראקטיבי: גדעון, שופטים ו׳–ז׳ (כיתה ד׳, נביא).
   הילד פועל בתוך הסיפור: מחביא, עונה, מרטיב, בוחר לוחמים, מתקיף. כל סצנה = פונקציה אחת ב-SCENES.
   נטען רק כשפותחים אותו (hubOpenStory ב-index.html). window.NaviStory.open({save,load,speak,onChapter,onExam}).
   מלאך ודבר ה׳ מוצגים כאור ובמילים בלבד, בלי דמות. בלי פגיעה באנשים על המסך. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg',api={},root,stage,panel,foot,tok=0,run=0,AC=null;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- עזרים ----------
function h(tag,cls,txt,par){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e;}
function s(tag,at,par){var e=document.createElementNS(NS,tag);for(var k in at)if(k==='t')e.textContent=at[k];else e.setAttribute(k,at[k]);(par||stage).appendChild(e);return e;}
function g(x,y,par,sc){var o=s('g',{},par),i=s('g',{'class':'ns-mv'},o);o.setAttribute('transform','translate('+x+' '+y+') scale('+(sc||1)+')');i.outer=o;return i;}
function mv(e,x,y,rot,ms){e.style.transition='transform '+(calm?1:(ms||900))+'ms ease-in-out, opacity 500ms';e.style.transform='translate('+x+'px,'+y+'px) rotate('+(rot||0)+'deg)';}
function fade(e,on){e.style.transition='opacity 500ms, transform 900ms';e.style.opacity=on?1:0;}
// ממתין, וממשיך רק אם עדיין באותה סצנה: מי שיצא באמצע לא יקבל ציורים של סצנה ישנה על החדשה
function wait(ms){var my=run;return new Promise(function(r){setTimeout(function(){if(my===run)r();},calm?Math.min(ms,250):ms);});}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,x=a[i];a[i]=a[j];a[j]=x;}return a;}
function emo(t,x,y,size,par){return s('text',{x:x,y:y,'font-size':size||26,'text-anchor':'middle',t:t},par);}
function label(t,x,y,par,dark){var w=t.length*8.4+16,o=s('g',{},par);s('rect',{x:x-w/2,y:y-15,width:w,height:22,rx:11,fill:dark?'#1E2A4A':'#fff',opacity:.92},o);s('text',{x:x,y:y+1,'font-size':14,'font-weight':800,'text-anchor':'middle',fill:dark?'#fff':'#1E4634',t:t},o);return o;}
// אזור לחיצה בציור: גדול מספיק לאצבע, ועובד גם במקלדת
function hot(e,name,fn,box){
  box=box||[-28,-52,56,64];
  var r=s('rect',{x:box[0],y:box[1],width:box[2],height:box[3],rx:12,'class':'ns-hot'},e);
  e.setAttribute('role','button');e.setAttribute('tabindex','0');e.setAttribute('aria-label',name);e.style.cursor='pointer';
  var f=function(ev){if(ev.type==='keydown'){if(ev.key!=='Enter'&&ev.key!==' ')return;ev.preventDefault();}if(e.dataset.off)return;fn(e);};
  e.addEventListener('click',f);e.addEventListener('keydown',f);
  e.off=function(){e.dataset.off=1;r.style.display='none';e.removeAttribute('tabindex');e.style.cursor='';};
  return e;
}
function tone(list,type,vol){
  try{if(localStorage.getItem('g4fun.sound')==='0')return;AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    list.forEach(function(n){var o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime+n[1];o.type=type||'sine';o.frequency.setValueAtTime(n[0],t);if(n[3])o.frequency.linearRampToValueAtTime(n[3],t+n[2]);
      v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol||.12,t+.03);v.gain.exponentialRampToValueAtTime(.001,t+n[2]);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+n[2]+.05);});}catch(e){}
}
var snd={ok:function(){tone([[660,0,.15],[880,.1,.25]]);},no:function(){tone([[220,0,.2]],'triangle');},tap:function(){tone([[500,0,.07]]);},
  crash:function(){tone([[130,0,.25,60],[900,0,.12,300],[1400,.04,.1,500]],'square',.06);},horn:function(){tone([[233,0,.35],[349,.33,.9,370]],'sawtooth',.09);}};

// ---------- ציורים ----------
function sky(kind){
  var id='nsg'+(++tok%1000),c={day:['#BFE3F5','#FDF3DC'],night:['#111B3C','#33456F'],dawn:['#F7B27A','#FCE8C5']}[kind],d=s('defs',{}),l=s('linearGradient',{id:id,x1:0,y1:0,x2:0,y2:1},d);
  s('stop',{offset:0,'stop-color':c[0]},l);s('stop',{offset:1,'stop-color':c[1]},l);s('rect',{x:0,y:0,width:360,height:270,fill:'url(#'+id+')'});
  if(kind==='night'){for(var i=0;i<26;i++)s('circle',{cx:(i*83)%360,cy:(i*47)%120+6,r:i%4?1:1.8,fill:'#FFF6D6',opacity:.8});s('circle',{cx:305,cy:42,r:17,fill:'#FFF1C2'});s('circle',{cx:312,cy:37,r:15,fill:c[0]});}
  else s('circle',{cx:310,cy:kind==='dawn'?112:40,r:20,fill:'#FFC83D'});
}
function hills(a,b){s('path',{d:'M0 150 Q80 95 170 145 T360 125 V270 H0Z',fill:a});s('path',{d:'M0 185 Q120 150 230 182 T360 172 V270 H0Z',fill:b});}
function person(x,y,col,o){
  o=o||{};var p=g(x,y,o.par,o.sc||1);
  s('ellipse',{cx:0,cy:2,rx:14,ry:4,fill:'#000',opacity:.15},p);
  s('path',{d:'M-13 0 Q-12 -30 0 -33 Q12 -30 13 0Z',fill:col},p);
  s('path',{d:'M-11.5 -13 H11.5',stroke:'#fff',opacity:.55,'stroke-width':3},p);
  s('circle',{cx:0,cy:-40,r:9.5,fill:'#E9B98A'},p);
  s('path',{d:'M-11 -39 Q-11 -53 0 -53 Q11 -53 11 -39 L8 -43 Q0 -47 -8 -43Z',fill:o.cap||'#F7EFD9'},p);
  s('circle',{cx:-3.2,cy:-40,r:1.2,fill:'#3a2a1a'},p);s('circle',{cx:3.2,cy:-40,r:1.2,fill:'#3a2a1a'},p);
  if(o.beard)s('path',{d:'M-7 -37 Q0 -22 7 -37 Q0 -33 -7 -37Z',fill:o.beard},p);else s('path',{d:'M-3 -35.5 Q0 -33.5 3 -35.5',stroke:'#8a4b2a',fill:'none'},p);
  return p;
}
function gideon(x,y,sc){return person(x,y,'#2F7D6B',{cap:'#F59E0B',beard:'#5b3a21',sc:sc});}
function tent(x,y,c,sc){var t=g(x,y,null,sc);s('path',{d:'M-34 0 L0 -44 L34 0Z',fill:c||'#A8503A'},t);s('path',{d:'M-9 0 L0 -26 L9 0Z',fill:'#3b1d16'},t);s('path',{d:'M-34 0 L0 -44 L34 0',fill:'none',stroke:'#fff',opacity:.35,'stroke-width':2},t);return t;}
function glow(x,y,r){var e=s('g',{'class':'ns-glow'});[1,.7,.4].forEach(function(k,i){s('circle',{cx:x,cy:y,r:r*k,fill:'#FFF3B0',opacity:.25+i*.25},e);});return e;}
function tree(x,y){var t=g(x,y);s('path',{d:'M-7 0 Q-4 -40 -10 -58 H10 Q4 -40 7 0Z',fill:'#7A5230'},t);[[-26,-66,26],[24,-68,27],[0,-88,30],[0,-60,24]].forEach(function(c){s('circle',{cx:c[0],cy:c[1],r:c[2],fill:'#4E8B47'},t);});return t;}
function wheat(x,y,sc){var w=g(x,y,null,sc);for(var i=-3;i<4;i++){s('path',{d:'M0 0 Q'+i*3+' -16 '+i*5.5+' -32',stroke:'#C98A1B',fill:'none','stroke-width':2.5},w);s('ellipse',{cx:i*5.7,cy:-36,rx:3,ry:7,fill:'#EFB73E',transform:'rotate('+i*8+' '+i*5.7+' -36)'},w);}s('rect',{x:-6,y:-13,width:12,height:4,rx:2,fill:'#A8503A'},w);return w;}
function rock(x,y,w){return s('path',{d:'M'+(x-w)+' '+y+' Q'+(x-w*.8)+' '+(y-26)+' '+(x-w*.2)+' '+(y-28)+' T'+(x+w)+' '+y+'Z',fill:'#8E8A83'});}
function altar(x,y,c){var a=g(x,y);for(var r=0;r<3;r++)for(var i=0;i<3;i++)s('rect',{x:-33+i*22,y:-16-r*15,width:21,height:14,rx:3,fill:c,opacity:.8+((i+r)%2)*.2},a);return a;}

// ---------- המסך ----------
function say(t,verse,ref){
  panel.innerHTML='';var p=h('p','ns-say',t,panel);
  if(verse){var v=h('div','ns-verse',null,panel);h('b',null,'"'+verse+'"',v);h('span',null,' ('+ref+')',v);}
  h('div','ns-fb','',panel).setAttribute('aria-live','polite');panel.scrollTop=0;return p;
}
function fb(t,good){var e=panel.querySelector('.ns-fb');if(!e)return;e.textContent=t;e.className='ns-fb '+(good?'ok':'no');(good?snd.ok:snd.no)();e.scrollIntoView({block:'nearest'});}
// בחירה: תשובה שגויה מסבירה ונשארת פתוחה. אחרי הנכונה יש כפתור המשך, כדי שיהיה זמן לקרוא. הראשונה ברשימה היא הנכונה
function choose(list){
  return new Promise(function(res){
    var b=h('div','ns-opts',null,panel);
    shuffle(list).forEach(function(o){var x=h('button','ns-opt',o[0],b);x.type='button';x.onclick=function(){
      if(o===list[0]){[].forEach.call(b.children,function(c){c.disabled=true;});x.classList.add('ok');if(o[1])fb(o[1],1);else snd.ok();button('ממשיכים').then(res);}
      else{x.disabled=true;x.classList.add('no');fb(o[1],0);}};});
    var f=panel.querySelector('.ns-fb');panel.appendChild(f);
  });
}
function button(t){return new Promise(function(res){var b=h('button','ns-go',t,panel);b.type='button';b.onclick=function(){snd.tap();b.remove();res();};b.scrollIntoView({block:'nearest'});});}
function taps(e,name,n,each,box){return new Promise(function(res){var k=0;hot(e,name,function(){k++;snd.tap();each(k);if(k>=n){e.off();res();}},box);});}

// ---------- הסצנות ----------
// heart: כמה אומץ יש לגדעון בסוף הסצנה (1–10), כדי שרואים איך הוא משתנה
var SCENES=[
{ch:'פרק ו׳',ref:'ו׳, א׳–י״א',t:'מחביאים את החיטים',heart:1,learn:'מדין ועמלק לקחו לישראל את האוכל שבע שנים. גדעון חבט חיטים בגת, כי שם לא רואים אותו.',run:async function(){
  sky('day');hills('#CBB26A','#B79A4E');
  var gor=g(82,150);s('ellipse',{cx:0,cy:0,rx:52,ry:14,fill:'#E8CF8A'},gor);var l1=label('גורן על הגבעה',0,-24,gor);
  var gat=g(268,228);s('path',{d:'M-54 -8 H54 L44 26 H-44Z',fill:'#6F5A46'},gat);s('path',{d:'M-46 -8 H46 L40 6 H-40Z',fill:'#3F3126'},gat);emo('🍇',-60,-8,24,gat);emo('🍇',62,-8,24,gat);var l2=label('גת חצובה בסלע',0,-28,gat);
  var w=wheat(178,232),gd=gideon(140,240),cam=g(-90,132);['🐪','🐪','🐪'].forEach(function(c,i){emo(c,i*34,i%2*6,32,cam);});
  say('אתם גדעון. שבע שנים באים מדין ועמלק ולוקחים את כל האוכל. נשארה לכם ערמת חיטים אחת. איפה כדאי לחבוט אותה? לחצו על מקום בציור.');
  await new Promise(function(res){
    var busy=0;
    hot(gor,'הגורן שעל הגבעה',async function(){if(busy)return;busy=1;mv(w,-96,-84);mv(gd,-90,-88);await wait(900);mv(cam,150,4,0,1100);await wait(1100);fade(w,0);fb('המדיינים ראו אתכם ולקחו הכול! הגורן גבוהה ופתוחה. נסו מקום נסתר.',0);await wait(1500);mv(cam,0,0);mv(w,0,0);mv(gd,0,0);fade(w,1);await wait(700);busy=0;},[-60,-44,120,66]);
    hot(gat,'הגת החצובה בסלע',async function(){if(busy)return;busy=1;gat.off();gor.off();fade(l1,0);fade(l2,0);mv(w,92,-4);mv(gd,96,-14);await wait(900);mv(cam,520,8,0,2200);fb('מצוין! המדיינים עוברים ולא רואים. גת היא מקום לדריכת ענבים, ואיש לא מחפש שם חיטים.',1);await wait(1500);res();},[-70,-46,140,78]);
  });
  await button('לחבוט את החיטים');
  say('עכשיו חובטים כדי להוציא את הגרעינים. לחצו על החיטים שלוש פעמים.','וגדעון בנו חובט חיטים בגת להניס מפני מדין','ו׳, י״א');
  var spot=g(270,228);await taps(spot,'חיטים',3,function(k){w.style.transition='transform 90ms';w.style.transform='translate(92px,'+(k%2?4:-4)+'px) rotate('+(k%2?12:-12)+'deg)';for(var i=0;i<5;i++)s('circle',{cx:236+Math.random()*70,cy:228+Math.random()*14,r:2.5,fill:'#EFB73E'});},[-50,-44,100,66]);
}},
{ch:'פרק ו׳',ref:'ו׳, י״א–ט״ז',t:'השיחה מתחת לאלה',heart:3,learn:'גדעון שאל שאלות קשות ואמר שהוא קטן וחלש. ה׳ לא כעס, אלא הבטיח: "כי אהיה עמך".',run:async function(){
  sky('day');hills('#9CC184','#7FAE6C');tree(95,226);var gl=glow(95,196,38);gideon(262,236,1.25);
  var log=[];
  async function turn(who,v,ref,q,opts){say(who+' אתם גדעון. '+q,v,ref);await choose(opts);log.push(1);}
  await turn('מלאך ה׳ מתחת לאלה פונה אליכם.','ה׳ עמך גיבור החיל','ו׳, י״ב','מה תענו?',[
    ['אם ה׳ איתנו, למה קורה לנו כל זה?','כך שאל גדעון: "ויש ה׳ עמנו, ולמה מצאתנו כל זאת". מותר לשאול.'],
    ['נכון, אני הכי חזק בארץ!','גדעון לא הרגיש חזק. הרגע הוא הסתתר בגת.'],
    ['אין לי זמן, אני עובד','גדעון עצר והקשיב. היה לו אכפת מהעם.']]);
  gl.style.opacity=1;
  await turn('ה׳ שולח אתכם.','לך בכוחך זה והושעת את ישראל','ו׳, י״ד','מה תענו עכשיו?',[
    ['איך אושיע? המשפחה שלי דלה ואני הצעיר','כך ענה גדעון: "אלפי הדל במנשה, ואנוכי הצעיר בבית אבי".'],
    ['בסדר, אבל רק אם אהיה מלך','גדעון לא ביקש כבוד. בפרק ח׳ הוא אפילו מסרב למלוך.'],
    ['תשלח את אבא שלי במקומי','גדעון לא ביקש לשלוח אחר. הוא הסביר למה הוא מרגיש חלש.']]);
  say('זו ההבטחה שה׳ נותן לגדעון. מה היא אומרת?','כי אהיה עמך והכית את מדין כאיש אחד','ו׳, ט״ז');
  await choose([['הכוח יבוא מה׳, גם אם אני קטן','נכון. לא "אתה חזק", אלא "אני איתך".'],['גדעון יילחם לבד, בלי אף אחד','"כאיש אחד" אומר שיהיה קל לנצח, כאילו מדין הם אדם אחד.'],['גדעון חזק יותר מכולם','ה׳ לא אמר שגדעון חזק. הוא אמר שיהיה איתו.']]);
}},
{ch:'פרק ו׳',ref:'ו׳, י״ז–כ״ד',t:'האש מהסלע',heart:4,learn:'גדעון ביקש אות. האש עלתה מהצור ואכלה את המנחה. הוא נבהל, וה׳ אמר "שלום לך". לכן קרא למזבח "ה׳ שלום".',run:async function(){
  sky('day');hills('#9CC184','#7FAE6C');tree(60,220);glow(60,190,34);rock(215,226,62);gideon(320,240,1.1);
  say('גדעון מבקש אות והכין מנחה. שימו את האוכל על הסלע. קודם מניחים את הבשר והמצות, ובסוף שופכים את המרק.','קח את הבשר ואת המצות והנח אל הסלע הלז ואת המרק שפוך','ו׳, כ׳');
  var its=[['🍖','בשר',120],['🫓','מצות',172],['🍲','מרק',224]].map(function(i){var e=g(i[2],258);emo(i[0],0,0,30,e);s('text',{x:0,y:-32,'font-size':12,'font-weight':800,'text-anchor':'middle',fill:'#1E4634',t:i[1]},e);e.nm=i[1];e.x=i[2];return e;}),n=0;
  await new Promise(function(res){its.forEach(function(e,i){hot(e,e.nm,function(){
    if(i===2&&n<2){fb('עוד לא. המרק בסוף: קודם מניחים את הבשר ואת המצות.',0);return;}
    n++;e.off();snd.tap();fade(e.querySelectorAll('text')[1],0);mv(e,[190,215,236][i]-e.x,[-58,-60,-62][i],i===2?-35:0);if(n===3)wait(1000).then(res);
  },[-25,-46,50,56]);});});
  say('הכול על הסלע. מלאך ה׳ נוגע במנחה בקצה המשענת שבידו. לחצו על המשענת כדי לראות מה קורה.');
  var st=g(130,205);s('path',{d:'M0 0 L-40 -44',stroke:'#7A5230','stroke-width':6,'stroke-linecap':'round'},st);
  await taps(st,'משענת',1,function(){mv(st,58,-8,8,500);},[-62,-66,80,84]);
  await wait(500);var fr=g(214,200);['🔥','🔥','🔥'].forEach(function(f,i){emo(f,(i-1)*24,i%2*-10,40,fr);});fr.setAttribute('class','ns-mv ns-fire');snd.crash();its.forEach(function(e){fade(e,0);});
  say('אש עלתה מהצור! גדעון מבין שראה מלאך, והוא נבהל. ה׳ מרגיע אותו. איזה שם ייתן גדעון למזבח שהוא בונה כאן?','שלום לך אל תירא לא תמות','ו׳, כ״ג');
  await choose([['ה׳ שלום','נכון! השם מזכיר את המילים "שלום לך".'],['ה׳ ניסי','כך קרא משה למזבח שלו אחרי המלחמה בעמלק.'],['בית אל','כך קרא יעקב למקום שבו חלם על הסולם.']]);
}},
{ch:'פרק ו׳',ref:'ו׳, כ״ה–ל״ב',t:'הלילה של המזבח',heart:5,learn:'גדעון פחד, ולכן הרס את מזבח הבעל בלילה עם עשרה אנשים. יואש אביו הגן עליו, ומשם השם ירובעל: יריב בו הבעל.',run:async function(){
  var self=this;sky('day');hills('#9CC184','#7FAE6C');altar(120,226,'#9A6B55');tree(210,226);[280,312,342].forEach(function(x,i){person(x,240,['#7B5EA7','#B5563C','#3D6FA5'][i],{beard:i%2?'#444':0});});
  say('ה׳ מצווה להרוס את מזבח הבעל של אביכם, לכרות את האשרה ולבנות מזבח לה׳. אנשי העיר מסתובבים כאן. מתי תעשו את זה?');
  await choose([['בלילה, עם עשרה אנשים','נכון. "ויהי כאשר ירא... מעשות יומם, ויעש לילה". הוא פחד, ובכל זאת עשה.'],['עכשיו, לבד, מול כולם','אנשי העיר עומדים שם ויעצרו אתכם. גדעון פחד מהם.'],['אף פעם, זה מסוכן מדי','גדעון פחד, אבל לא ויתר. חשבו איך בכל זאת.']]);
  stage.innerHTML='';sky('night');hills('#2E4A45','#243B38');
  var al=altar(105,228,'#B98A72'),tr=tree(205,226);var lb=label('מזבח הבעל',105,166,null,1),la=label('אשרה',205,120,null,1);gideon(290,242,1.1);[325,345].forEach(function(x){person(x,246,'#4B5B7A',{sc:.8});});
  say('לילה. שקט. לחצו על מזבח הבעל שלוש פעמים כדי להרוס אותו.');
  await taps(al,'מזבח הבעל',3,function(k){snd.crash();[].slice.call(al.querySelectorAll('rect:not(.ns-hot)')).slice(9-3*k,12-3*k).forEach(function(r,i){r.style.transition='transform .6s,opacity .6s';r.style.transform='translate('+(i*26-26)+'px,40px) rotate('+(i*40-40)+'deg)';r.style.opacity=0;});},[-42,-62,84,76]);fade(lb,0);
  say('עכשיו האשרה, עץ של עבודה זרה. לחצו עליה פעמיים כדי לכרות.');
  await taps(tr,'אשרה',2,function(k){mv(tr,0,0,k===1?-10:-88,700);},[-52,-118,104,122]);
  fade(la,0);await wait(800);fade(tr,0);
  say('בונים מזבח חדש לה׳, ומבעירים אותו בעצי האשרה. לחצו שלוש פעמים כדי לבנות.','ובנית מזבח לה׳ אלוהיך','ו׳, כ״ו');
  var nw=g(150,228);await taps(nw,'מקום המזבח החדש',3,function(k){for(var i=0;i<3;i++)s('rect',{x:-33+i*22,y:-16-(k-1)*15,width:21,height:14,rx:3,fill:'#E9DFC8'},nw);if(k===3)emo('🔥',0,-46,34,nw);},[-44,-64,88,78]);
  await wait(900);
  stage.innerHTML='';sky('dawn');hills('#B9A768','#8FAE6C');[40,72,104].forEach(function(x,i){person(x,240,['#7B5EA7','#B5563C','#3D6FA5'][i],{beard:'#444'});});emo('😠',72,176,28);person(230,240,'#8A6A2F',{beard:'#ddd',sc:1.25});label('יואש',230,172);gideon(312,244,.95);
  say('בוקר. אנשי העיר כועסים. עכשיו אתם יואש, אבא של גדעון. מה תענו להם?','הוצא את בנך וימות כי נתץ את מזבח הבעל','ו׳, ל׳');
  await choose([['אם הבעל אלוהים, שיריב בעצמו!','כך אמר יואש: "אם אלוהים הוא, ירב לו". הוא הציל את בנו.'],['קחו אותו, הוא אשם','יואש לא מסר את בנו, אף שהמזבח היה שלו.'],['זה לא הוא, זה השכן','יואש לא שיקר. הוא אמר להם לחשוב: איזה אל לא יכול להגן על עצמו?']]);
  say('מאותו יום קיבל גדעון שם נוסף: "ירב" + "בעל". מה השם?');
  await choose([['ירובעל','נכון: "ירב בו הבעל, כי נתץ את מזבחו" (ו׳, ל״ב).'],['ירושלים','זו עיר. חברו את שתי המילים: ירב, בעל.'],['ישראל','זה השם שקיבל יעקב. חברו: ירב, בעל.']]);
}},
{ch:'פרק ו׳',ref:'ו׳, ל״ו–מ׳',t:'הטל והגיזה',heart:6,learn:'אות ראשון: טל רק על הגיזה. אות שני, הפוך: הגיזה יבשה וטל על כל הארץ. צמר סופג מים, ולכן השני מפתיע עוד יותר.',run:async function(){
  for(var night=1;night<=2;night++){
    stage.innerHTML='';sky('dawn');hills('#C9B36F','#B99B58');gideon(322,238,1.05);
    var gr=g(150,222),gd=[],fd=[];s('ellipse',{cx:0,cy:12,rx:140,ry:34,fill:'#D9BC74'},gr);
    [[-110,14],[-80,30],[-95,-2],[100,28],[118,8],[-40,40],[40,40],[84,-8]].forEach(function(p){gd.push(emo('💧',p[0],p[1],18,gr));});label('האדמה',-88,-26,gr);
    var fl=g(150,222);[[-24,0],[0,-8],[24,0],[-12,10],[14,10],[0,4]].forEach(function(c){s('circle',{cx:c[0],cy:c[1],r:17,fill:'#FFFDF4',stroke:'#E3DAC0'},fl);});[[-20,0],[4,-8],[22,6],[-2,12]].forEach(function(p){fd.push(emo('💧',p[0],p[1]+4,18,fl));});label('גיזת הצמר',0,-34,fl);
    var wet={g:false,f:false},draw=function(){gd.forEach(function(d){d.style.opacity=wet.g?1:0;});fd.forEach(function(d){d.style.opacity=wet.f?1:0;});};draw();
    if(night===1)say('בלילה ירד טל. סדרו את הבוקר כמו שביקש גדעון באות הראשון. לחיצה מרטיבה, לחיצה נוספת מייבשת. לחצו על הגיזה או על האדמה.','טל יהיה על הגיזה לבדה ועל כל הארץ חורב','ו׳, ל״ז');
    else say('גדעון מבקש אות נוסף, הפוך. סדרו גם את הבוקר הזה. חורב פירושו יובש.','יהי נא חורב אל הגיזה לבדה ועל כל הארץ יהיה טל','ו׳, ל״ט');
    hot(gr,'האדמה',function(){wet.g=!wet.g;snd.tap();draw();},[-142,-40,284,90]);hot(fl,'גיזת הצמר',function(){wet.f=!wet.f;snd.tap();draw();},[-46,-46,92,76]);
    await new Promise(function(res){var b=h('button','ns-go','בדיקה',panel);b.type='button';b.onclick=function(){
      var ok=night===1?(wet.f&&!wet.g):(!wet.f&&wet.g);
      if(ok){b.remove();gr.off();fl.off();fb(night===1?'בדיוק! רק הצמר רטוב.':'בדיוק! הפעם הצמר נשאר יבש, וכל הארץ רטובה.',1);button('ממשיכים').then(res);}
      else fb(night===1?'קראו שוב: טל על הגיזה לבדה, והארץ יבשה.':'קראו שוב: הגיזה יבשה, והארץ רטובה.',0);};});
    if(night===1){
      var bowl=g(240,250),lvl=s('rect',{x:-18,y:-4,width:36,height:0,fill:'#5AA9E6'},bowl);s('path',{d:'M-24 -22 Q-20 4 0 4 Q20 4 24 -22',fill:'none',stroke:'#8A5A2B','stroke-width':5},bowl);
      say('סחטו את הצמר לתוך הספל: לחצו על הגיזה שלוש פעמים.','וימץ טל מן הגיזה מלוא הספל מים','ו׳, ל״ח');
      var sq=g(150,222);await taps(sq,'סחיטת הגיזה',3,function(k){fl.style.transition='transform .15s';fl.style.transform='scale('+(k%2?.85:1.05)+')';lvl.setAttribute('height',k*6);lvl.setAttribute('y',2-k*6);fd[k]&&(fd[k].style.opacity=0);},[-46,-46,92,76]);
      fb('הספל מלא עד הסוף!',1);await wait(1100);
    }
  }
}},
{ch:'פרק ז׳',ref:'ז׳, א׳–ח׳',t:'מי נשאר בצבא?',heart:7,learn:'32,000 באו. 22,000 מפחדים חזרו הביתה ונשארו 10,000. ליד המים נבחרו 300. כך כולם יבינו שהישועה מה׳.',run:async function(){
  sky('day');hills('#9CC184','#7FAE6C');var men=[],cnt=label('32,000 לוחמים',180,28);
  for(var i=0;i<32;i++){var m=person(30+(i%8)*43,128+(i/8|0)*38,['#3D6FA5','#7B5EA7','#B5563C','#2F7D6B'][(i*7)%4],{sc:.62});m.afraid=(i*13)%32<22;men.push(m);}
  say('כל איש בציור הוא אלף לוחמים. ה׳ אומר שיש יותר מדי! למה?','רב העם אשר איתך','ז׳, ב׳');
  await choose([['כדי שלא יתפארו שניצחו בכוחם','נכון: "פן יתפאר עליי ישראל לאמור ידי הושיעה לי".'],['כי אין מספיק אוכל לכולם','לא כתוב שחסר אוכל. הסיבה קשורה למה שיחשבו אחרי הניצחון.'],['כי מדין היו מעטים','להפך, מדין היו רבים כמו חול הים.']]);
  say('קראו ללוחמים את מה שה׳ אמר, וראו כמה יחזרו הביתה.','מי ירא וחרד ישוב','ז׳, ג׳');await button('📣 "מי ירא וחרד ישוב!"');
  var gone=men.filter(function(m){return m.afraid;});gone.forEach(function(m,k){setTimeout(function(){mv(m,k%2?420:-420,20,0,1600);fade(m,0);m.style.transition='transform 1600ms ease-in, opacity 1600ms';},calm?0:k*60);});await wait(2600);
  cnt.remove();label('10,000 לוחמים',180,28);
  say('כמה חזרו הביתה? חשבו: היו 32,000, ונשארו 10,000.');
  await choose([['22,000','נכון. 32,000 פחות 10,000. מותר היה להגיד "אני מפחד".'],['12,000','בדקו שוב: 10,000 ועוד 12,000 הם רק 22,000.'],['300','300 יהיה המספר בסוף, אחרי המבחן הבא.']]);
  stage.innerHTML='';sky('day');hills('#9CC184','#7FAE6C');s('path',{d:'M0 236 Q90 222 180 238 T360 232 V270 H0Z',fill:'#5AA9E6'});label('עין חרוד',180,28);
  say('עכשיו מבחן המים. מי נשאר עם גדעון? לחצו על שלושת הלוחמים ששותים מהיד. מי שכורע על הברכיים חוזר הביתה.','כל אשר ילוק בלשונו מן המים','ז׳, ה׳');
  await new Promise(function(res){var ok=0;[0,1,0,1,1,0].forEach(function(lap,i){
    var x=32+i*59,p=person(x,lap?226:232,['#3D6FA5','#7B5EA7','#B5563C'][i%3],{sc:.95});
    if(lap){s('path',{d:'M8 -24 Q18 -30 7 -36',stroke:'#E9B98A','stroke-width':5,fill:'none','stroke-linecap':'round'},p);emo('💧',11,-34,11,p);}
    else{p.style.transform='translate(-14px,2px) rotate(38deg) scale(.82)';s('path',{d:'M-13 0 Q-30 4 -34 16 L-24 20 Q-10 14 6 0Z',fill:'#5b3a21'},p);s('path',{d:'M8 -22 Q20 -20 24 -6',stroke:'#E9B98A','stroke-width':5,fill:'none','stroke-linecap':'round'},p);}
    var o=g(x,230);hot(o,lap?'לוחם שותה מהיד':'לוחם כורע על הברכיים',function(){if(lap){o.off();ok++;snd.ok();emo('⭐',x,166,24);if(ok===3)wait(900).then(res);}else fb('הוא כורע על הברכיים. חפשו מי עומד ומביא את המים אל הפה.',0);},[-27,-62,54,72]);
  });});
  label('300 לוחמים',180,60);fb('נשארו 300 בלבד. מ־32,000!',1);await wait(1500);
}},
{ch:'פרק ז׳',ref:'ז׳, ט׳–ט״ו',t:'החלום של המדייני',heart:8,learn:'גדעון עדיין פחד, ולכן ירד עם פורה לשמוע. החלום על לחם השעורים שהפיל אוהל חיזק אותו, והוא השתחווה לה׳.',run:async function(){
  sky('night');hills('#2E4A45','#243B38');tent(250,206,'#8C4A3A',.9);tent(316,214,'#74506E',.8);s('path',{d:'M0 270 Q20 214 84 220 Q110 236 120 270Z',fill:'#16282A'});gideon(42,248,.95);person(80,254,'#4B6FA5',{sc:.8});label('גדעון ופורה',62,192,null,1);
  var a=person(188,240,'#A8503A',{cap:'#D8C9A0',beard:'#333'}),b=person(226,244,'#8A6A2F',{cap:'#D8C9A0'});
  say('לילה. גדעון עדיין פחד, וה׳ הציע לו לרדת אל המחנה עם פורה נערו. לחצו על החייל המדייני כדי להקשיב לו בשקט.','ושמעת מה ידברו ואחר תחזקנה ידיך','ז׳, י״א');
  await taps(a,'חייל מדייני',1,function(){});
  stage.innerHTML='';sky('night');s('rect',{x:0,y:0,width:360,height:270,fill:'#6D4BA3',opacity:.35});s('path',{d:'M0 120 Q130 150 230 214 L360 222 V270 H0Z',fill:'#4A3A6E'});
  var tn=tent(258,216,'#C2583F',1.25),lf=g(50,112);s('circle',{cx:0,cy:0,r:22,fill:'#C98A3A'},lf);s('path',{d:'M-14 -8 Q0 -16 14 -8 M-16 2 Q0 -6 16 2 M-12 11 Q0 5 12 11',stroke:'#8A5A1E','stroke-width':3,fill:'none'},lf);
  say('"הנה חלום חלמתי!" זה החלום שלו. גלגלו את כיכר לחם השעורים: לחצו עליה שלוש פעמים.','צליל לחם שעורים מתהפך במחנה מדין','ז׳, י״ג');
  var pos=[[58,22,200],[116,50,420],[176,80,680]],o=g(50,112);
  await new Promise(function(res){var k=0;hot(o,'כיכר לחם',function(){var p=pos[k++];snd.tap();mv(lf,p[0],p[1],p[2],600);o.outer.setAttribute('transform','translate('+(50+p[0])+' '+(112+p[1])+')');if(k===3){o.off();wait(550).then(function(){snd.crash();mv(tn,22,6,96,700);return wait(1100);}).then(res);}},[-32,-32,64,64]);});
  say('הלחם הפיל את האוהל! עכשיו פותרים את החלום. מה מסמל הלחם הפשוט?');
  await choose([['את גדעון וישראל','נכון. שעורים הם אוכל פשוט, כמו ישראל שנחלשו. ובכל זאת הוא מפיל אוהל.'],['את מלך מדין','הלחם הוא מי שמנצח בחלום. מי ניצח את מדין?'],['את הארוחה של החיילים','זה חלום עם משמעות. חברו של החולם הבין אותה מיד.']]);
  say('ומה מסמל האוהל שנפל?');
  await choose([['את מחנה מדין','כך אמר החבר: "אין זאת בלתי אם חרב גדעון".'],['את הבית של גדעון','האוהל עומד במחנה מדין. של מי הוא?'],['את המשכן בשילה','החלום קרה במחנה מדין, ולא בשילה.']]);
  say('גדעון שמע שהאויב עצמו מפחד ממנו. מה הוא עשה מיד?');
  await choose([['השתחווה לה׳ וחזר לעודד את הלוחמים','נכון: "וישתחו... ויאמר קומו, כי נתן ה׳ בידכם".'],['ברח הביתה מהר','דווקא להפך. החלום נתן לו אומץ.'],['נכנס לבד לאוהל המלך','הוא חזר קודם אל הלוחמים שלו.']]);
}},
{ch:'פרק ז׳',ref:'ז׳, ט״ז–כ״ב',t:'ליל ההתקפה',heart:10,learn:'שלוש קבוצות הקיפו את המחנה. שופר ביד ימין, לפיד ביד שמאל, ואף אחד לא זז ממקומו. מדין נבהלו, נלחמו זה בזה וברחו.',run:async function(){
  sky('night');hills('#2E4A45','#243B38');
  [40,85,275,320].forEach(function(x,i){person(x,236+i%2*8,'#2F7D6B',{beard:i%2?'#444':0});});gideon(180,246,1.5);
  say('גדעון נותן לכל לוחם שלושה דברים. מה הם? לחצו על שלושה.');
  await new Promise(function(res){var ok=0,b=h('div','ns-items',null,panel);
    shuffle([['📯','שופר',1],['🏺','כד ריק',1],['🔥','לפיד',1],['🗡️','חרב',0],['🛡️','מגן',0],['🎒','תיק',0]]).forEach(function(i){var x=h('button','ns-item',null,b);x.type='button';h('span',null,i[0],x);h('b',null,i[1],x);x.onclick=function(){x.disabled=true;if(i[2]){x.classList.add('ok');ok++;snd.ok();if(ok===3)wait(800).then(res);}else{x.classList.add('no');fb(i[1]==='חרב'?'כתוב שגדעון חילק רק שופרות, כדים ולפידים. שתי הידיים כבר תפוסות!':'לא כתוב שגדעון חילק '+i[1]+'.',0);}};});
    panel.appendChild(panel.querySelector('.ns-fb'));});
  stage.innerHTML='';sky('night');hills('#2E4A45','#243B38');
  var camp=[tent(150,196,'#8C4A3A',.7),tent(196,182,'#74506E',.7),tent(214,210,'#8A6A2F',.7),tent(168,216,'#8C4A3A',.6)],cam=g(180,232);emo('🐪',-22,0,22,cam);emo('🐪',22,2,22,cam);label('מחנה מדין',180,140,null,1);
  say('הלפיד מוסתר בתוך הכד. עכשיו מקיפים את המחנה: הציבו את שלוש הקבוצות. לחצו על שלושת העיגולים.','ויחץ את שלוש מאות האיש שלושה ראשים','ז׳, ט״ז');
  var spots=[[58,232],[302,236],[262,152]],grp=[],n=0;
  await new Promise(function(res){spots.forEach(function(p){var o=g(p[0],p[1]);s('circle',{cx:0,cy:-14,r:24,fill:'none',stroke:'#FFE08A','stroke-width':3,'stroke-dasharray':'6 5'},o);
    hot(o,'מקום לקבוצה',function(){o.off();snd.tap();o.firstChild.style.display='none';var q=g(p[0],p[1]);[-15,0,15].forEach(function(dx,i){person(dx,i%2*5,'#2F7D6B',{par:q,sc:.6});});q.lights=[-15,0,15].map(function(dx){var l=s('g',{opacity:0},q);s('circle',{cx:dx,cy:-34,r:17,fill:'#FFD25A',opacity:.45},l);emo('🔥',dx,-28,17,l);return l;});label('100',0,22,q,1);grp.push(q);if(++n===3)wait(700).then(res);},[-32,-46,64,64]);});});
  say('תחילת האשמורת התיכונה, אמצע הלילה. עכשיו בצעו את ההתקפה לפי הסדר. מה עושים קודם?','ממני תראו וכן תעשו','ז׳, י״ז');
  var steps=[['📯 תוקעים בשופרות',function(){snd.horn();setTimeout(snd.horn,250);camp.forEach(function(t,i){t.classList.add('ns-shake');});}],['🏺 שוברים את הכדים',function(){snd.crash();grp.forEach(function(q){q.lights.forEach(function(l){l.style.transition='opacity .3s';l.style.opacity=1;});});}],['🗣️ קוראים: חרב לה׳ ולגדעון!',function(){snd.horn();label('חרב לה׳ ולגדעון!',180,60);}]];
  await new Promise(function(res){var k=0,b=h('div','ns-opts',null,panel);shuffle(steps).forEach(function(st){var x=h('button','ns-opt',st[0],b);x.type='button';x.onclick=function(){if(st===steps[k]){x.disabled=true;x.classList.add('ok');st[1]();k++;if(k===3)wait(1600).then(res);else fb(k===1?'כל המחנה מתעורר! ומה אחר כך?':'האור נראה פתאום מכל הצדדים! ועכשיו?',1);}else fb(k===0?'קודם מעירים אותם ברעש: "ויתקעו בשופרות, ונפוץ הכדים".':'עוד רגע. קודם צריך שהאור ייצא מהכדים.',0);};});panel.appendChild(panel.querySelector('.ns-fb'));});
  mv(cam,-20,-190,0,2200);fade(cam,0);camp.forEach(function(t,i){mv(t,0,4,i%2?18:-16,900);});
  say('המדיינים בורחים בבלבול. מה עשו הלוחמים של גדעון באותו רגע?');
  await choose([['כל אחד נשאר לעמוד במקומו','נכון: "ויעמדו איש תחתיו סביב למחנה".'],['רצו פנימה לתוך האוהלים','הם לא נכנסו. גם לעמוד במקום דורש אומץ.'],['ברחו גם הם','אף אחד לא ברח. כל אחד סמך על חבריו ועל ה׳.']]);
}},
{ch:'פרק ז׳',ref:'ז׳, כ״ג–כ״ה',t:'המרדף אל הירדן',heart:10,learn:'נפתלי, אשר ומנשה רדפו אחרי מדין. אפרים תפסו את מעברות המים ולכדו את עורב וזאב, שרי מדין.',run:async function(){
  s('rect',{x:0,y:0,width:360,height:270,fill:'#E4D3A0'});s('path',{d:'M280 0 Q250 60 286 120 T272 270',stroke:'#5AA9E6','stroke-width':20,fill:'none'});label('נהר הירדן',282,24);label('עמק יזרעאל',76,46);
  s('path',{d:'M20 250 Q90 190 150 236 T240 250',fill:'#B9A768'});var cam=g(80,110);[0,30,60].forEach(function(x,i){emo('🐪',x,i%2*10,28,cam);});[20,50,80].forEach(function(x,i){person(x,182,'#2F7D6B',{sc:.6});});label('נפתלי, אשר ומנשה',74,206);
  mv(cam,70,20,0,1500);
  say('מדין בורחים מזרחה, אל הירדן. מישהו צריך להגיע לפניהם אל המעברות. לאיזה שבט שולח גדעון שליחים?','רדו לקראת מדין ולכדו להם את המים','ז׳, כ״ד');
  await choose([['אפרים','נכון. הר אפרים קרוב למעברות הירדן.'],['יהודה','יהודה גרים רחוק, בדרום. השליחים הלכו אל ההר שליד הירדן.'],['ראובן','ראובן גרים מעבר לירדן ולא נזכרים כאן.']]);
  [150,205,255].forEach(function(y,i){var p=person(236,320,'#7B5EA7',{sc:.8});mv(p,0,y-320,0,900);});label('אפרים',226,262);await wait(900);
  say('אפרים חסמו את המעברות ותפסו שני שרים של מדין. מי הם? לחצו על שניהם.');
  await new Promise(function(res){var k=0,b=h('div','ns-items two',null,panel);shuffle([['🐦‍⬛','עורב',1],['🐺','זאב',1],['⚔️','סיסרא',0],['👑','עגלון',0]]).forEach(function(i){var x=h('button','ns-item',null,b);x.type='button';h('span',null,i[0],x);h('b',null,i[1],x);x.onclick=function(){x.disabled=true;if(i[2]){x.classList.add('ok');snd.ok();if(++k===2)wait(900).then(res);}else{x.classList.add('no');fb(i[1]==='סיסרא'?'סיסרא היה שר צבא כנען, בימי דבורה וברק.':'עגלון היה מלך מואב, בימי אהוד.',0);}};});panel.appendChild(panel.querySelector('.ns-fb'));});
}},
{ch:'פרקים ו׳–ז׳',ref:'ו׳–ז׳',t:'עכשיו אתם מספרים',heart:10,learn:'סידרתם את כל הסיפור. נסו לספר אותו בקול למישהו בבית, בלי להסתכל.',run:async function(){
  sky('dawn');hills('#B9A768','#8FAE6C');gideon(180,246,1.8);
  var ev=['🌾 גדעון חובט חיטים בגת','🔥 אש עולה מהצור','🌙 הורסים את מזבח הבעל','💧 טל על גיזת הצמר','🏠 המפחדים חוזרים הביתה','🖐️ 300 שותים מהיד','🍞 החלום על הלחם','📯 שופרות, כדים ולפידים'];
  say('סדרו את הסיפור מההתחלה עד הסוף. לחצו על מה שקרה ראשון, ואז על מה שקרה אחריו.');
  await new Promise(function(res){var k=0,miss=0,b=h('div','ns-opts',null,panel);shuffle(ev).forEach(function(t){var x=h('button','ns-opt',t,b);x.type='button';x.onclick=function(){if(t===ev[k]){k++;x.disabled=true;x.classList.add('ok');x.textContent=k+'. '+t;snd.ok();miss=0;if(k===ev.length)wait(1000).then(res);}else{miss++;fb(miss>1?'רמז: עכשיו מחפשים "'+ev[k].split(' ').slice(1).join(' ')+'".':'זה קרה אחר כך. מה היה לפני זה?',0);}};});panel.insertBefore(panel.querySelector('.ns-fb'),b);});
}}];

// ---------- מסגרת ----------
var CSS='#ns{position:fixed;inset:0;z-index:9000;background:#FAF6EB;color:#1E4634;display:flex;flex-direction:column;direction:rtl;font-family:inherit}'
+'#ns *{box-sizing:border-box}#ns button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}'
+'.ns-top{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#FFFDF7;border-bottom:2px solid #D8E4D4}.ns-top b{flex:1;font-size:17px;line-height:1.3}.ns-top small{display:block;font-weight:600;font-size:13px;color:#4F6B5D}'
+'.ns-ic{min-width:46px;min-height:46px;border:2px solid #D8E4D4;border-radius:14px;background:#fff;font-size:19px!important}'
+'.ns-heart{display:flex;align-items:center;gap:8px;padding:6px 14px;font-size:14px;font-weight:700;background:#FFFDF7}.ns-heart i{flex:1;height:10px;border-radius:9px;background:#E7EDE6;overflow:hidden}.ns-heart i span{display:block;height:100%;background:#F59E0B;border-radius:9px;transition:width 1s}'
+'.ns-stage{width:100%;max-width:620px;margin:0 auto;flex:0 1 auto;max-height:46vh;display:block;background:#dfe9d8;touch-action:manipulation;user-select:none;-webkit-user-select:none}'
+'.ns-panel{flex:1 1 0;min-height:0;overflow-y:auto;width:100%;max-width:620px;margin:0 auto;padding:12px 16px calc(18px + env(safe-area-inset-bottom))}'
+'.ns-say{font-size:18px;line-height:1.6;font-weight:600;margin:0 0 8px}.ns-verse{background:#FDF3DC;border-radius:12px;padding:9px 13px;font-size:17px;line-height:1.6;margin:0 0 10px}.ns-verse span{font-size:14px;color:#4F6B5D}'
+'.ns-fb{font-size:16.5px;line-height:1.55;border-radius:12px;font-weight:600}.ns-fb.ok,.ns-fb.no{padding:9px 13px;margin:8px 0}.ns-fb.ok{background:#DFF0E3;color:#1F5C39}.ns-fb.no{background:#FBE7E3;color:#8E2A22}'
+'.ns-opts{display:grid;gap:9px;margin:4px 0}.ns-opt{min-height:52px;padding:10px 14px;border:2px solid #D8E4D4;border-radius:16px;background:#fff;font-size:17px!important;font-weight:700!important;text-align:right;box-shadow:0 3px 0 #D8E4D4}.ns-opt.ok,.ns-item.ok{border-color:#2E7D4F;background:#DFF0E3}.ns-opt.no,.ns-item.no{opacity:.55}'
+'.ns-go{display:block;width:100%;min-height:56px;margin:10px 0 0;border:0;border-radius:18px;background:#B8560A;color:#fff!important;font-size:19px!important;font-weight:800!important;box-shadow:0 4px 0 #8A3F06}'
+'.ns-items{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.ns-items.two{grid-template-columns:1fr 1fr}.ns-item{min-height:78px;border:2px solid #D8E4D4;border-radius:16px;background:#fff}.ns-item span{display:block;font-size:30px;line-height:1.2}.ns-item b{font-size:16px}'
+'.ns-hot{fill:#fff;fill-opacity:.001;stroke:#F59E0B;stroke-width:2.5;stroke-dasharray:7 6;stroke-opacity:.85;animation:nsp 1.6s infinite}@keyframes nsp{50%{stroke-opacity:.25}}#ns g[role=button]:focus{outline:none}#ns g[role=button]:focus-visible .ns-hot{stroke-width:5;stroke-opacity:1}'
+'.ns-mv{transform-box:view-box}.ns-glow{animation:nsg 2.4s infinite}@keyframes nsg{50%{opacity:.6}}.ns-shake{animation:nss .16s 9}@keyframes nss{50%{transform:translateX(4px)}}.ns-fire{animation:nsg .5s infinite}'
+'.ns-list{flex:1;overflow-y:auto;padding:14px 16px calc(24px + env(safe-area-inset-bottom));width:100%;max-width:620px;margin:0 auto}.ns-list h3{margin:16px 0 8px;font-size:18px}.ns-row{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;margin:0 0 9px;padding:9px 14px;border:2px solid #D8E4D4;border-radius:16px;background:#fff;text-align:right}.ns-row i{font-style:normal;font-weight:800;min-width:34px;height:34px;line-height:34px;text-align:center;border-radius:50%;background:#EAF4E6}.ns-row.done i{background:#2E7D4F;color:#fff}.ns-row b{font-size:17px}.ns-row small{display:block;font-size:13.5px;color:#4F6B5D}'
+'@media (prefers-reduced-motion:reduce){#ns *{animation:none!important}}@media (orientation:landscape) and (max-height:520px){.ns-heart{display:none}.ns-stage{position:absolute;left:0;top:66px;width:50%;height:calc(100% - 66px);max-height:none}.ns-stage~.ns-panel{width:50%;margin:0;align-self:flex-start}}';
function done(){var d=api.load()||{};return d;}
function top(title,sub,back){
  var t=h('div','ns-top',null,root),x=h('button','ns-ic',back?'☰':'✕',t);x.type='button';x.setAttribute('aria-label',back?'כל הסצנות':'סגירה');x.onclick=back||close;
  var b=h('b',null,title,t);h('small',null,sub,b);return t;
}
function reset(){run++;root.innerHTML='';try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}}
function list(){
  reset();top('גדעון: נכנסים לסיפור','שופטים ו׳–ז׳ · 10 סצנות');
  var l=h('div','ns-list',null,root),d=done(),next=SCENES.findIndex(function(x,i){return !d['s'+i];});
  h('p','ns-say','בסיפור הזה אתם פועלים: מחביאים, עונים, בוחרים ומתקיפים. אפשר לעצור ולחזור מתי שרוצים.',l);
  var b=h('button','ns-go',next<0?'▶️ משחקים שוב מההתחלה':next?'▶️ ממשיכים: '+SCENES[next].t:'▶️ מתחילים',l);b.type='button';b.onclick=function(){play(next<0?0:next);};
  var ch='';SCENES.forEach(function(x,i){if(x.ch!==ch){ch=x.ch;h('h3',null,ch,l);}var r=h('button','ns-row'+(d['s'+i]?' done':''),null,l);r.type='button';h('i',null,d['s'+i]?'✓':i+1,r);var t=h('span',null,null,r);h('b',null,x.t,t);h('small',null,x.ref,t);r.onclick=function(){play(i);};});
  if(next<0)tail(l);
}
function tail(par){
  h('h3',null,'ועכשיו בודקים שזוכרים',par);
  [['✍️ תרגול פרק ו׳',function(){api.onChapter(0);}],['✍️ תרגול פרק ז׳',function(){api.onChapter(1);}],['🎯 מבחן לדוגמה',function(){api.onExam();}]].forEach(function(a){var b=h('button','ns-opt',a[0],par);b.type='button';b.style.cssText='width:100%;margin:0 0 9px';b.onclick=function(){close();a[1]();};});
}
async function play(i){
  reset();var sc=SCENES[i],t=top((i+1)+'. '+sc.t,sc.ref,list),sp=h('button','ns-ic','🔊',t);sp.type='button';sp.setAttribute('aria-label','הקראה');
  sp.onclick=function(){var a=[].map.call(panel.querySelectorAll('.ns-say,.ns-verse b,.ns-opt'),function(e){return e.textContent;});api.speak(a.join('. '));};
  var hb=h('div','ns-heart',null,root);h('span',null,'האומץ של גדעון',hb);var bar=h('span',null,null,h('i',null,null,hb));bar.style.width=(i?SCENES[i-1].heart*10:4)+'%';var face=h('span',null,i&&SCENES[i-1].heart>7?'💪':i&&SCENES[i-1].heart>4?'🙂':'😟',hb);
  stage=document.createElementNS(NS,'svg');stage.setAttribute('viewBox','0 0 360 270');stage.setAttribute('class','ns-stage');root.appendChild(stage);
  panel=h('div','ns-panel',null,root);
  var pn=panel;
  await sc.run();
  if(!root||pn!==panel||!pn.isConnected)return;
  [].forEach.call(stage.querySelectorAll('[role=button]'),function(e){if(e.off)e.off();});
  var d=done();d['s'+i]=1;api.save(d);
  bar.style.width=sc.heart*10+'%';face.textContent=sc.heart>7?'💪':sc.heart>4?'🙂':'😟';snd.ok();
  panel.innerHTML='';h('p','ns-say','💡 מה למדנו',panel);h('div','ns-verse',sc.learn,panel);
  if(i<SCENES.length-1){var b=h('button','ns-go','הסצנה הבאה: '+SCENES[i+1].t,panel);b.type='button';b.onclick=function(){play(i+1);};}
  else{h('p','ns-say','🏆 סיימתם את כל הסיפור! תראו את האומץ: בהתחלה גדעון הסתתר, ובסוף אמר "ממני תראו וכן תעשו".',panel);tail(panel);}
  panel.scrollTop=0;
}
function close(){run++;if(root){root.remove();root=null;}document.body.style.overflow='';document.removeEventListener('keydown',esc);if(api.onClose)api.onClose();}
function esc(e){if(e.key==='Escape')close();}
window.NaviStory={scenes:SCENES.length,open:function(a){
  api=a;if(!document.getElementById('ns-css')){var c=document.createElement('style');c.id='ns-css';c.textContent=CSS;document.head.appendChild(c);}
  if(root)root.remove();root=h('div',null,null,document.body);root.id='ns';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','גדעון: סיפור אינטראקטיבי');document.body.style.overflow='hidden';document.addEventListener('keydown',esc);list();
}};
})();
