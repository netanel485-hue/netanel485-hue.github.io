/* G1-EN — שכבת השפה של כיתה א׳ (24/12/2026): עב | עב+EN | EN (המפתח g1lang, המנוע shared/lang.js).
   T(he,en) בוחר את הטקסט לפי המצב. במצב EN ההוראות והמספרים נאמרים בקול אנגלי של המכשיר;
   צלילי האותיות והמילים בשיעורי הקריאה נשארים ההקלטות בעברית. בעב+EN נגיעה במילה אומרת אותה באנגלית.
   נטען ב-head, אחרי shared/lang.js. */
(function(){
  'use strict';
  var W=window,D=document,LH=W.LH,MODE=LH?LH.mode:'he',EN=MODE==='en';
  W.EN=EN;
  W.T=function(he,en){if(EN)return en;if(LH&&MODE==='bi')LH.pair(he,en);return he;};
  var G=W.G1={},SAY={};
  if(EN){D.documentElement.lang='en';D.documentElement.dir='ltr';D.title='Learning Center: Grade 1';}

  /* ---------- names ---------- */
  var LET={'א':'Alef','ב':'Bet','ג':'Gimel','ד':'Dalet','ה':'He','ו':'Vav','ז':'Zayin','ח':'Het','ט':'Tet','י':'Yod','כ':'Kaf','ל':'Lamed','מ':'Mem','נ':'Nun','ס':'Samekh','ע':'Ayin','פ':'Pe','צ':'Tsadi','ק':'Kof','ר':'Resh','ש':'Shin','ת':'Tav'};
  G.letter=function(l){return LET[l]||l;};
  var TITLE={m0:'Count to 10',m1:'Which number did I hear?',m2:'Numbers to 20',m3:'Adding to 10',m4:'Subtracting to 10',m5:'Add and subtract to 20',m6:'Which is bigger?',m7:'Shapes',m8:'Adding to 20',m9:'Subtracting to 20',m10:'Which number did I hear? Up to 100',m11:'Tens to 100',m12:'Before and after, to 100',m13:'Measuring length',m14:'Polygons',m15:'Which is bigger? Up to 100',m16:'The missing number',m17:'Adding three numbers',m18:'Tens and ones',m19:'Adding to 100',m20:'Subtracting to 100',m21:'Math stories',
    'ב6':'Final letters','ב11':'Shva and hataf-patah','א18':'Book 1 review','ב14':'Book 2 review','ב7':'The hirik vowel (ee)','ב9':'The holam vowel (oh)','ב8':'Sounds: tsere and segol (eh)','ב10':'Sounds: shuruk and kubuts (oo)','ב12':'Reading sentences','ב13':'Reading sentences'};
  function titleEn(p){
    if(TITLE[p.id])return TITLE[p.id];
    if(p.kind==='letter')return 'The letter '+G.letter(p.letters[0]);
    var syl=p.title.split(':')[1];
    return (/^hi/.test(p.id)?'Hirik (ee)':'Holam (oh)')+(syl?': '+syl.trim():'');
  }
  /* English for the picture words of the reading lessons */
  var WORD={'חם':'hot','חלש':'weak','חנה':'Hannah','נחה':'resting','חנן':'Hanan','רן':'Ran','ברח':'ran away','לגן':'to the garden','חלב':'milk','בננה':'banana','נחש':'snake','נחל':'stream','גן':'garden','הר':'mountain','שם':'there','שנה':'year','לבן':'white','חלה':'challah','בנה':'built','מנה':'portion','גמל':'camel','חסה':'lettuce','למה':'llama','חלל':'space','קטן':'small','דג':'fish','אבא':'dad','סבא':'grandpa','קפה':'coffee','פרה':'cow','צב':'turtle','ענן':'cloud','נהר':'river','ים':'sea','יד':'hand','אדם':'person','אננס':'pineapple','בשר':'meat','שבת':'Shabbat','נגן':'musician','חג':'holiday','לילה':'night','גג':'roof','אח':'brother','אגס':'pear','תמר':'date palm','בצל':'onion','לחם':'bread','שמש':'sun','גשם':'rain','שלג':'snow','רגל':'leg','חבל':'rope','מחנה':'camp','מבנה':'building','נר':'candle','חבר':'friend','שלם':'whole','ירח':'moon','משה':'Moses','שלום':'peace','חלון':'window','חלום':'dream','מים':'water','חנות':'store','תפוח':'apple','כדור':'ball','סוס':'horse','חתול':'cat','רוח':'wind','שועל':'fox','דבורה':'bee','נמלה':'ant','פרפר':'butterfly','סתיו':'fall','סבתא':'grandma','גמבה':'bell pepper','בטטה':'sweet potato','גבינה':'cheese','מלפפון':'cucumber','עגבניה':'tomato','עדש':'lentil','אמא':'mom','ילד':'boy','מטה':'bed','ספר':'book','כסא':'chair','כובע':'hat','בלון':'balloon','מנורה':'lamp','גזר':'carrot','גינה':'garden','פיל':'elephant','ציפור':'bird','תנין':'crocodile','ראש':'head','כוכב':'star','דוב':'bear','קוף':'monkey','חוף':'beach','אריה':'lion','זאב':'wolf','צפרדע':'frog','כלב':'dog','עץ':'tree','פה':'mouth','דלת':'door','בית':'house','עין':'eye','קיץ':'summer','שמים':'sky','ארץ':'land','אדמה':'soil','מלך':'king','אביב':'spring','חורף':'winter','בריכה':'pool','גדול':'big','ארוך':'long','מתוק':'sweet','שמח':'happy','נמר':'leopard','קיר':'wall','חדר':'room','תה':'tea','דבש':'honey','חמאה':'butter','ביצה':'egg','אורז':'rice','סוכר':'sugar','מלח':'salt','פלפל':'pepper','תות':'strawberry','ענבים':'grapes','לימון':'lemon','מנגו':'mango','אבטיח':'watermelon','זית':'olive','חיטה':'wheat','אחות':'sister','תינוק':'baby'};
  G.words=WORD;
  G.wordEn=function(p){return MODE!=='he'&&WORD[p]?'<span class="g1-wen" dir="ltr" lang="en">'+WORD[p]+'</span>':'';};

  G.data=function(DATA,AUDIO){

    DATA.PAGES.forEach(function(p){p.titleHe=p.title;p.titleEn=titleEn(p);p.title=W.T(p.titleHe,p.titleEn);if(MODE==='bi'&&LH)LH.pair(p.titleHe,p.titleEn);});
    if(MODE==='bi')D.querySelectorAll('[data-en]').forEach(function(e){LH.pair(e.textContent,e.getAttribute('data-en'));});
    if(EN)D.querySelectorAll('[data-en]').forEach(function(e){e.textContent=e.getAttribute('data-en');});
    if(EN)D.querySelectorAll('[data-en-label]').forEach(function(e){e.setAttribute('aria-label',e.getAttribute('data-en-label'));});
  };

  /* ---------- parent screen ---------- */
  var SHP={circle:['עיגול','circle'],square:['ריבוע','square'],triangle:['משולש','triangle'],rect:['מלבן','rectangle'],star:['כוכב','star'],heart:['לב','heart'],penta:['מחומש','pentagon'],hexa:['משושה','hexagon']};
  function mathItem(k,i){
    var m=/^M:([a-z0-9]+):(.*)$/.exec(k);if(!m)return k;
    var a=m[2],p=function(he,en){return i?en:he;},v=a.replace('v',p(' או ',' or ')),sh=SHP[a]?SHP[a][i]:a;
    switch(m[1]){
      case 'count':return p('ספירה עד ','Counting to ')+a;
      case 'hear':case 'hear100':case 'hten':return p('שמיעת המספר ','Hearing the number ')+a;
      case 'next':case 'next100':return p('המספר אחרי ','The number after ')+a;
      case 'prev100':return p('המספר לפני ','The number before ')+a;
      case 'add':case 'sub':return '\u2066'+a.replace(/\+/g,' + ').replace('-',' \u2212 ')+'\u2069';
      case 'miss':return p('המספר החסר: ','The missing number: ')+'\u2066'+a+'\u2069';
      case 'story':return p('סיפור חשבון','A math story');
      case 'big':case 'big100':return p('מה גדול יותר: ','Which is bigger: ')+v;
      case 'more':return p('איפה יש יותר: ','Which side has more: ')+v;
      case 'tens':return p('סדרת עשרות','Counting by tens');
      case 'lenc':return p('השוואת אורכים','Comparing lengths');
      case 'lenm':return p('מדידה בקוביות: ','Measuring with cubes: ')+a;
      case 'shp':case 'shp2':return p('הצורה ','The shape: ')+sh;
      case 'sides':return p('צלעות: ','Sides: ')+sh;
      case 'cor':return p('פינות: ','Corners: ')+sh;
    }
    return k;
  }
  G.weakHe=function(k){return mathItem(k,0);};
  G.weak=function(k){
    if(/^M:/.test(k))return mathItem(k,1);
    return k.replace(/^L:/,'The letter ').replace(/^W:/,'The word ').replace(/^Y:/,'The syllable ').replace(/^FINW?:/,'Final letter: ').replace(/^[SR]:/,'Sentence ');
  };
  G.why=function(s){
    s=String(s);
    if(/^סיימתי שיעור: /.test(s)){var t=s.slice(13).trim(),p=(W.DATA&&DATA.PAGES||[]).filter(function(x){return x.titleHe===t;})[0];return 'Finished a lesson: '+(p?p.titleEn:t);}
    if(/^בונוס שבועי/.test(s))return 'Weekly bonus: 4 learning days!';
    if(s==='סבב חזרה מוצלח')return 'Good review round';
    if(/^צ׳ופר: /.test(s))return 'Treat: '+s.slice(7);
    return s;
  };

  /* ---------- English speech ---------- */
  var FIX={'min|next':'Which number comes after','min|prev':'Which number comes before','msc|plus':'plus','msc|minus':'minus',
    'praise|0':'Great job!','praise|1':'Well done!','praise|2':'Excellent!','praise|3':'Good work!'};
  G.inst=function(I){for(var k in I)SAY[k]=I[k][1];for(var j in FIX)SAY[j]=FIX[j];for(var s in SHP)SAY['shp|'+s]=SHP[s][1];};
  function enOf(key){
    if(typeof key!=='string')return null;
    if(key.indexOf('en|')===0)return key.slice(3);
    if(key.indexOf('num|')===0)return key.slice(4);
    if(FIX[key])return FIX[key];
    return SAY[key]||null;
  }
  var seq=0,gAudio=null,live=null;
  G.stop=function(){
    seq++;if(gAudio){try{gAudio.pause();}catch(e){}gAudio=null;}
    try{if(live&&W.speechSynthesis)speechSynthesis.cancel();}catch(e){}live=null;
  };
  function voice(){
    var vs=[];try{vs=speechSynthesis.getVoices()||[];}catch(e){}
    var en=vs.filter(function(v){return /^en[-_]US/i.test(v.lang||'');});
    return en.filter(function(v){return /Samantha|Ava|Allison|Google US|Aria|Jenny/i.test(v.name);})[0]||en.filter(function(v){return v.default;})[0]||null;
  }
  try{if(MODE!=='he'&&W.speechSynthesis)speechSynthesis.getVoices();}catch(e){}
  /* device voice first; if it never starts (no English voice, blocked) — Google TTS in English. done() always runs once. */
  G.say=function(text,done){
    G.stop();
    var my=seq,over=false,t=String(text).replace(/<[^>]*>/g,' ').replace(/[\u0590-\u05FF]+/g,' ').replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\u{FE0F}\u{200D}\u2066-\u2069]/gu,' ').replace(/\s+/g,' ').replace(/[\s:]+$/,'').trim();
    function end(){if(over)return;over=true;if(done)done();}
    if(!/[A-Za-z0-9]/.test(t)){end();return;}
    setTimeout(end,3000+t.length*110);
    function net(){
      if(my!==seq||over)return;
      try{var a=new Audio();a.referrerPolicy='no-referrer';a.src='https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q='+encodeURIComponent(t.slice(0,190));gAudio=a;
        a.onended=end;a.onerror=end;var p=a.play();if(p&&p.catch)p.catch(end);}catch(e){end();}
    }
    if(!('speechSynthesis' in W)){net();return;}
    try{
      var u=new SpeechSynthesisUtterance(t),started=false,fell=false;u.lang='en-US';u.rate=.9;var v=voice();if(v)u.voice=v;
      var fall=function(){if(started||fell||my!==seq)return;fell=true;live=null;try{speechSynthesis.cancel();}catch(e){}net();};
      u.onstart=function(){started=true;};
      var t0=Date.now();u.onend=function(){if(fell)return;if(!started&&Date.now()-t0<150){fall();return;}end();}; // נגמר בלי להתחיל = אין קול במכשיר
      u.onerror=function(){if(my!==seq){end();return;}if(started)end();else fall();};
      live=u;speechSynthesis.speak(u);setTimeout(fall,1800);
    }catch(e){net();}
  };
  /* hook of speak(): true = handled here in English */
  G.speakKey=function(key,delay,onend){
    if(!EN)return false;var t=enOf(key);if(t==null)return false;
    if(!onend)W.seqToken++;
    var my=W.seqToken,go=function(){
      if(my!==W.seqToken){if(onend)onend();return;}
      try{if(W.curAudio)W.curAudio.pause();}catch(e){}
      G.say(t,onend);};
    if(delay)setTimeout(go,delay);else go();
    return true;
  };
  /* question read-aloud: join neighbouring English parts into one natural sentence */
  G.group=function(keys){
    if(!EN)return keys;var out=[],buf='',prev='';
    function flush(){if(buf){out.push('en|'+buf);buf='';}prev='';}
    keys.forEach(function(k){
      var t=enOf(k);if(t==null){flush();out.push(k);return;}
      if(prev==='num'&&k.indexOf('num|')===0)buf+=' or '+t;else buf+=(buf?' ':'')+t;
      prev=k.slice(0,3);
    });
    flush();return out;
  };

  /* ---------- init: switch, tap-a-word, words list ---------- */
  G.init=function(o){
    if(!LH)return;
    function shown(id){var e=D.getElementById(id);return !!e&&!e.classList.contains('hidden');}
    o.hub='g1';o.key='g1lang';o.mount='#g1Lang';o.pairSubjects=['math','heb'];o.skip='.wcard,button';
    o.roots={q:'#qInstT',opts:'',fb:'#endMsg',learn:'#learnBody',learnTitle:'',extra:''};
    o.topicOf=function(){
      var i=shown('screen-learn')?W.curPage:(shown('screen-quiz')||shown('screen-end'))?W.roundPage:-1,p=W.DATA&&DATA.PAGES[i];
      return p?{subject:p.math?'math':'heb',topic:p.id,name:p.title}:null;};
    o.say=function(text,lang){
      try{W.seqToken++;if(W.curAudio)W.curAudio.pause();}catch(e){}
      if(lang==='he'){G.sayHe(text);return;}
      G.say(String(text).replace(/\([^)]*\)/g,' ').split('/')[0]);};
    LH.init(o);
    var host=D.getElementById('g1Words');
    if(host){var b=LH.wordsButton(null,null,'bigbtn ghost');host.appendChild(b);}
  };
  G.sayHe=function(text){
    G.stop();var a=new Audio();try{a.referrerPolicy='no-referrer';}catch(e){}
    a.src='https://translate.google.com/translate_tts?ie=UTF-8&tl=he&client=tw-ob&q='+encodeURIComponent(text);gAudio=a;
    var p=a.play();if(p&&p.catch)p.catch(function(){});
  };
})();
