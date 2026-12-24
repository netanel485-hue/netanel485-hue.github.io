/* LH — language layer for the learning hubs (23/12/2026).
   Three modes per hub, per device (localStorage <key>):  absent = "he" (Hebrew), "bi" (Hebrew + live English), "en".
   - bi: key terms in Hebrew content are underlined (tap → bubble with the English term), and a 🇬🇧 button next to the
         question, the options, the explanation and each learn card shows the English below it (tap again hides).
   - en: English key terms are underlined (tap → bubble with the Hebrew school word).
   - every mode: 📖 Words sheet (list + 8-card flashcards) via LH.openWords / LH.wordsButton.
   Load synchronously in <head>:  <script src="../shared/lang.js?v=…" data-key="g6lang"></script>  (+ shared/lang.css).
   Then, after the page scripts:  LH.init({...}).  No network except the hub's own vocab/data JSON files. */
(function(){
  'use strict';
  var W=window,D=document,DE=D.documentElement;
  var HEBL=/[\u05D0-\u05EA]/;
  var NIK=/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/;
  var NIKG=/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
  var PREFIX='\u05D5\u05D4\u05D1\u05DC\u05DE\u05E9\u05DB'; // ו ה ב ל מ ש כ

  /* ---------- mode (works in <head>) ---------- */
  function guessKey(){
    var s=D.currentScript,k=s&&(s.getAttribute('data-key')||(s.getAttribute('data-hub')?s.getAttribute('data-hub')+'lang':''));
    if(k)return k;
    var m=/grade(\d+)/.exec(location.pathname);return m?'g'+m[1]+'lang':'lhlang';
  }
  function readMode(key){try{var v=localStorage.getItem(key);return v==='bi'||v==='en'?v:'he';}catch(e){return 'he';}}
  var cfg={key:guessKey(),hub:'',vocab:{},gloss:{},data:{},topicOf:null,roots:null,mount:'#hubTopbar .h-top-nav',fmt:null};
  var MODE=readMode(cfg.key);
  function setHtmlClass(){DE.classList.remove('lh-he','lh-bi','lh-en');DE.classList.add('lh-'+MODE);}
  setHtmlClass();

  var LH={mode:MODE,version:'1'};
  W.LH=LH;
  function L(he,en){return MODE==='en'?en:he;}
  function onReady(f){if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',f);else f();}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function stop(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
  /* optional speech (young hubs): LH.init({say:function(text,'en'|'he'){}}) */
  function say(t,l){if(typeof cfg.say==='function'&&t)try{cfg.say(t,l||'en');}catch(e){}}
  function raf(f){ // rAF, with a timer fallback (rAF does not run in background tabs)
    var done=false;function g(){if(done)return;done=true;f();}
    if(W.requestAnimationFrame)W.requestAnimationFrame(g);setTimeout(g,100);
  }

  /* ---------- pairs (Hebrew → English) for the 🇬🇧 reveal ---------- */
  var MAXP=60000,RAW=new Map(),IDX=new Map(),PEND=[],PI=0;
  var TAG=/<\/?[a-zA-Z][^<>]*>/g;
  function decode(s){return s.replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&#(\d+);/g,function(_,n){return String.fromCharCode(+n);}).replace(/&amp;/g,'&');}
  function clean(s){return String(s).replace(/[\u200E\u200F\u2066-\u2069\u00AD]/g,'').replace(/\s+/g,' ').trim();}
  function keyOf(s,html){s=String(s);return clean(html?decode(s.replace(TAG,'')):s);}
  function addPair(he,en,html){
    if(he==null||en==null)return;he=String(he);en=String(en);
    if(he===en||!HEBL.test(he)||RAW.has(he))return;
    if(RAW.size>=MAXP){var n=0,it=RAW.keys();while(n++<5000){var k=it.next();if(k.done)break;RAW.delete(k.value);}IDX=new Map();PEND=Array.from(RAW.keys());PI=0;}
    RAW.set(he,{he:he,en:en,html:!!html});PEND.push(he);
    if(!idleSched&&PEND.length-PI>400){idleSched=true;(W.requestIdleCallback||function(f){return setTimeout(f,300);})(idleFlush);}
  }
  var idleSched=false;
  function idleFlush(dl){ // index pairs in the background so the first 🇬🇧 tap is instant
    idleSched=false;var n=0;
    while(PI<PEND.length&&n<800&&(!dl||!dl.timeRemaining||dl.timeRemaining()>2)){var r=RAW.get(PEND[PI++]);n++;if(!r)continue;var k=keyOf(r.he,r.html);if(k&&!IDX.has(k))IDX.set(k,r);}
    if(PI>=PEND.length){PEND=[];PI=0;}
    if(PEND.length){idleSched=true;(W.requestIdleCallback||function(f){return setTimeout(f,300);})(idleFlush);}
  }
  /* public: math tr() calls LH.pair(he,en) (HTML allowed). Cheap no-op outside bi mode. */
  LH.pair=function(he,en,opt){if(MODE!=='bi')return;addPair(he,en,!(opt&&opt.text));};
  function flushIdx(){
    for(;PI<PEND.length;PI++){var r=RAW.get(PEND[PI]);if(!r)continue;var k=keyOf(r.he,r.html);if(k&&!IDX.has(k))IDX.set(k,r);}
    PEND=[];PI=0;
  }
  function looksHtml(s){return /<\/?[a-zA-Z][^<>]*>/.test(s);}
  function pairWalk(a,b){
    if(typeof a==='string'){if(typeof b==='string')addPair(a,b,looksHtml(a)||looksHtml(b));return;}
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return;
    if(Array.isArray(a)){if(!Array.isArray(b))return;for(var i=0;i<a.length&&i<b.length;i++)pairWalk(a[i],b[i]);return;}
    for(var k in a)if(Object.prototype.hasOwnProperty.call(a,k)&&Object.prototype.hasOwnProperty.call(b,k))pairWalk(a[k],b[k]);
  }
  var DATAP={};
  function getJSON(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  function loadOne(id){
    if(DATAP[id])return DATAP[id];
    var m=cfg.data&&cfg.data[id];if(!m||!m.he||!m.en)return Promise.resolve();
    DATAP[id]=Promise.all([getJSON(m.he),getJSON(m.en)]).then(function(x){pairWalk(x[0],x[1]);}).catch(function(){DATAP[id]=null;});
    return DATAP[id];
  }
  /* only the subject the child is in: all subjects together are too many pairs (and megabytes) for a phone */
  function loadData(){
    var c=ctxNow();if(!c)return Promise.resolve();
    if(c.subject)return loadOne(c.subject);
    return loadAllVocab().then(function(){var d=ctxNow();return d&&d.subject?loadOne(d.subject):null;});
  }

  /* ---------- translating an element ---------- */
  function fmt(en,anchor){
    if(typeof cfg.fmt==='function'){try{return cfg.fmt(en,anchor);}catch(e){}}
    if(typeof W.mathHtml==='function'&&anchor&&anchor.closest&&anchor.closest('#mathWrap')){try{return W.mathHtml(en);}catch(e){}}
    return en;
  }
  function heVariants(rec,anchor){
    if(!rec.html)return [esc(rec.he)];
    var out=[rec.he],f=fmt(rec.he,anchor);if(f!==rec.he)out.push(f);
    return out;
  }
  var TPL=D.createElement('template');
  function normHtml(h){TPL.innerHTML=h;return TPL.innerHTML.replace(/\s+/g,' ');}
  function cleanClone(node){
    var c=node.cloneNode(true);
    var ui=c.querySelectorAll('.lh-ui'+(cfg.skip?','+cfg.skip:''));for(var i=0;i<ui.length;i++)ui[i].remove();
    var ts=c.querySelectorAll('.lh-term');for(var j=0;j<ts.length;j++)ts[j].replaceWith(D.createTextNode(ts[j].textContent));
    c.normalize();return c;
  }
  /* replace known Hebrew fragments (longest first) inside an HTML string h whose text is t.
     dom=true: h is rendered DOM HTML (result fully formatted); false: h is a raw English template. null if nothing known. */
  function replaceIn(h,t,anchor,depth,dom){
    var cand=[];IDX.forEach(function(r,k){if(k.length>=3&&HEBL.test(k)&&t.indexOf(k)>=0)cand.push(k);});
    if(!cand.length)return null;
    cand.sort(function(a,b){return b.length-a.length;});
    h=h.replace(/\s+/g,' ');var reps=[],used=0;
    for(var i=0;i<cand.length&&i<60;i++){
      var r=IDX.get(cand[i]),vs=heVariants(r,anchor);
      for(var v=vs.length-1;v>=0;v--){var nv=normHtml(vs[v]).trim();
        if(nv&&h.indexOf(nv)>=0){var raw=enRaw(r,anchor,depth+1);
          h=h.split(nv).join('\u0001'+reps.length+'\u0002');reps.push(!r.html?esc(raw):(v===0&&!dom)?raw:fmt(raw,anchor));used++;}}
    }
    if(!used)return null;
    if(dom){var rest=(h.replace(TAG,'').match(/[\u05D0-\u05EA]/g)||[]).length,all=(t.match(/[\u05D0-\u05EA]/g)||[]).length;if(rest>all*0.3)return null;} // mostly still Hebrew: no half-translated sentence
    return h.replace(/\u0001(\d+)\u0002/g,function(_,n){return reps[+n];});
  }
  /* raw English of a pair; English built by nested tr() calls can hold Hebrew pieces (inner tr() returned Hebrew): translate those */
  function enRaw(rec,anchor,depth){
    if(!rec.html||depth>3)return rec.en;
    var t=keyOf(rec.en,true);if(!HEBL.test(t))return rec.en;
    var r=replaceIn(normHtml(rec.en),t,anchor,depth,false);return r==null?rec.en:r;
  }
  function enOut(rec,anchor){var raw=enRaw(rec,anchor,1);return rec.html?fmt(raw,anchor):esc(raw);}
  /* returns HTML string (English) or null */
  function trNode(node,anchor){
    flushIdx();
    var c=cleanClone(node),t=clean(c.textContent);
    if(!t||!HEBL.test(t))return null;
    var rec=IDX.get(t);if(rec)return enOut(rec,anchor);
    var m=/^([^\u0590-\u05FFA-Za-z0-9"«(“]+)(\S[\s\S]*)$/.exec(t);
    if(m){rec=IDX.get(m[2]);if(rec)return esc(m[1])+enOut(rec,anchor);}
    return replaceIn(c.innerHTML,t,anchor,1,true);
  }
  function trOpts(box,anchor){
    var kids=box.querySelectorAll('.opt,button'),lines=[],any=false;
    for(var i=0;i<kids.length;i++){var k=kids[i];if(k.closest('.lh-ui'))continue;
      var r=trNode(k,anchor);if(r!=null)any=true;lines.push('<li>'+(r!=null?r:esc(clean(cleanClone(k).textContent)))+'</li>');}
    return any?'<ul class="lh-enopts">'+lines.join('')+'</ul>':null;
  }
  function revealHtml(anchor,kind){
    if(kind==='opts')return trOpts(anchor,anchor);
    var parts=[];
    if(kind==='learn'&&cfg.roots.learnTitle){var tt=D.querySelector(cfg.roots.learnTitle);if(tt&&clean(tt.textContent)){var a=trNode(tt,anchor);if(a!=null)parts.push('<div class="lh-ent">'+a+'</div>');}}
    if(clean(anchor.textContent)){var b=trNode(anchor,anchor);if(b!=null)parts.push('<div>'+b+'</div>');}
    return parts.length?parts.join(''):null;
  }
  /* public: English for an element — returns a Promise of HTML or null */
  LH.translate=function(node,kind){return loadData().then(function(){return kind?revealHtml(node,kind):trNode(node,node);});};

  /* ---------- 🇬🇧 reveal rows (bi mode) ---------- */
  var ROWS=new WeakMap();
  function sigOf(anchor,kind){
    var s=clean(cleanClone(anchor).textContent);
    if(kind==='learn'&&cfg.roots.learnTitle){var tt=D.querySelector(cfg.roots.learnTitle);if(tt)s=clean(tt.textContent)+'|'+s;}
    return s;
  }
  function isShown(e){return !!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);}
  function revealTargets(){
    var R=cfg.roots,out=[],c=ctxNow();
    /* no 🇬🇧 buttons in a subject that has no English yet (they would only say "No translation yet") */
    if(c&&c.topic&&(!c.subject||(!cfg.data[c.subject]&&(cfg.pairSubjects||['math']).indexOf(c.subject)<0)))return out; /* topic with no vocab = not translated yet */
    [['q',R.q],['opts',R.opts],['fb',R.fb],['learn',R.learn]].forEach(function(p){
      if(!p[1])return;var list=D.querySelectorAll(p[1]);
      for(var i=0;i<list.length;i++)if(!list[i].closest('.lh-ui'))out.push([list[i],p[0]]);});
    return out;
  }
  function ensureRow(anchor,kind){
    var row=ROWS.get(anchor);
    if(!row||row.previousElementSibling!==anchor){
      if(row&&row.isConnected)row.remove();
      row=el('div','lh-rvrow lh-ui');row.setAttribute('translate','no');row._lhA=anchor;row._lhK=kind;
      var b=el('button','lh-rv');b.type='button';b.setAttribute('data-lh-act','rv');b.setAttribute('aria-expanded','false');
      b.setAttribute('aria-label','English');b.setAttribute('lang','en');b.innerHTML='<span aria-hidden="true">🇬🇧</span><span class="lh-rvt">EN</span>';
      var box=el('div','lh-en');box.hidden=true;box.setAttribute('dir','ltr');box.setAttribute('lang','en');box.setAttribute('aria-live','polite');
      row.appendChild(b);row.appendChild(box);anchor.insertAdjacentElement('afterend',row);
      ROWS.set(anchor,row);row._sig=null;
    }
    var sig=sigOf(anchor,kind),show=!!sig&&HEBL.test(sig)&&isShown(anchor);
    if(sig!==row._sig){row._sig=sig;closeRow(row);}
    if(row.hidden===show)row.hidden=!show;
  }
  function closeRow(row){var b=row.firstChild,box=row.lastChild;if(!box.hidden){box.hidden=true;box.innerHTML='';}b.setAttribute('aria-expanded','false');b.classList.remove('lh-on');}
  function toggleRow(btn){
    var row=btn.parentNode,box=row.lastChild,anchor=row._lhA;
    if(!box.hidden){closeRow(row);return;}
    btn.setAttribute('aria-expanded','true');btn.classList.add('lh-on');box.hidden=false;box.textContent='…';
    var sig=row._sig;
    LH.translate(anchor,row._lhK).then(function(h){
      if(row._sig!==sig||box.hidden)return;
      if(h==null){box.innerHTML='<span class="lh-none">No translation yet</span>';}else{box.innerHTML=h;say(box.textContent);}
      box.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id');});
    });
  }
  function sweepRows(){
    var rows=D.querySelectorAll('.lh-rvrow');
    for(var i=0;i<rows.length;i++){var r=rows[i];if(r.previousElementSibling!==r._lhA||!r._lhA.isConnected)r.remove();}
  }

  /* ---------- vocabulary ---------- */
  var VOC={},VOCP={};
  function loadVocab(subj){
    if(VOCP[subj])return VOCP[subj];
    var u=cfg.vocab&&cfg.vocab[subj];
    if(!u){VOCP[subj]=Promise.resolve(null);return VOCP[subj];}
    VOCP[subj]=getJSON(u).then(function(j){VOC[subj]=j&&j.topics?j:{topics:{}};return VOC[subj];}).catch(function(){VOCP[subj]=null;return null;});
    return VOCP[subj];
  }
  function loadAllVocab(){return Promise.all(Object.keys(cfg.vocab||{}).map(loadVocab));}
  function subjTerms(subj,topic){
    var v=VOC[subj];if(!v)return [];
    var seen={},out=[],tops=Object.keys(v.topics);
    if(topic&&v.topics[topic])tops=[topic].concat(tops.filter(function(x){return x!==topic;}));
    tops.forEach(function(tid){(v.topics[tid]||[]).forEach(function(e){if(!e||!e.he||!e.en)return;var k=e.he.replace(NIKG,'');if(seen[k])return;seen[k]=1;e._t=tid;out.push(e);});});
    return out;
  }
  function reEsc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  var RX={};
  function matcher(subj,topic){
    var ck=subj+'|'+(topic||'')+'|'+MODE;if(RX[ck])return RX[ck];
    var list=subjTerms(subj,topic);if(!list.length)return null;
    var map={},keys=[];
    list.forEach(function(e,i){
      var k=MODE==='en'?String(e.en).toLowerCase().trim():String(e.he).replace(NIKG,'').trim();
      if(!k||map[k]!=null)return;map[k]=i;keys.push(k);
    });
    keys.sort(function(a,b){return b.length-a.length;});
    var alt=keys.map(function(k){return reEsc(k).replace(/ /g,'\\s+');}).join('|'),re;
    if(MODE==='en')re=new RegExp('(^|[^A-Za-z0-9\\u00C0-\\u024F])('+alt+')(?:s|es)?(?![A-Za-z0-9\\u00C0-\\u024F])','gi');
    else re=new RegExp('(^|[^\\u05D0-\\u05EA])(['+PREFIX+']?)('+alt+')(?![\\u05D0-\\u05EA])','g');
    RX[ck]={re:re,map:map,list:list,subj:subj};
    return RX[ck];
  }

  /* ---------- term highlighting (bi: Hebrew terms; en: English terms) ---------- */
  var TERMENT=new WeakMap(),DONE=new WeakSet(),QUEUE=[],qset=new Set(),scanSched=false,hlSched=false;
  var REJECT='script,style,textarea,input,select,option,svg,math,code,.lh-ui,.lh-term,[contenteditable],[translate="no"]';
  function hlRoots(){var R=cfg.roots;return [R.q,R.opts,R.fb,R.learn,R.learnTitle,R.extra].filter(Boolean).join(',');}
  function defaultTopicOf(){
    var mw=D.getElementById('mathWrap');
    if(mw&&!mw.classList.contains('h-hidden')){var id=null,name='';try{var d=W.curDef&&W.curDef();if(d){id=d.id;name=d.name;}}catch(e){}
      return {subject:'math',topic:id,name:name};}
    var sel=D.getElementById('hubTopicSel'),tid=sel&&sel.value;if(!tid)return null;
    var name='';try{name=sel.options[sel.selectedIndex].textContent.split(' · ')[0].replace(/^\S+\s/,'');}catch(e){}
    for(var s in VOC)if(VOC[s]&&VOC[s].topics&&VOC[s].topics[tid])return {subject:s,topic:tid,name:name};
    return {subject:null,topic:tid,name:name};
  }
  function ctxNow(){try{return (cfg.topicOf||defaultTopicOf)()||null;}catch(e){return null;}}
  function collect(root){
    if(!root||root.nodeType!==1||root.closest('.lh-ui,.lh-term'))return;
    var w=D.createTreeWalker(root,5,{acceptNode:function(n){
      if(n.nodeType===1)return n.matches(REJECT)?2:3;
      if(DONE.has(n))return 2;
      return /[A-Za-z\u05D0-\u05EA]/.test(n.nodeValue)?1:2;}});
    var n;while((n=w.nextNode())){if(!qset.has(n)){qset.add(n);QUEUE.push(n);}}
  }
  function wrapText(node,mx){
    DONE.add(node);
    var v=node.nodeValue,s=v,map=null;
    if(MODE!=='en'&&NIK.test(v)){s='';map=[];for(var i=0;i<v.length;i++){var ch=v[i];if(NIK.test(ch))continue;map.push(i);s+=ch;}map.push(v.length);}
    mx.re.lastIndex=0;var m,hits=[];
    while((m=mx.re.exec(s))){
      var term=MODE==='en'?m[2]:m[3],start=m.index+m[1].length+(MODE==='en'?0:m[2].length),end=start+term.length;
      var k=MODE==='en'?term.toLowerCase().replace(/\s+/g,' '):term.replace(/\s+/g,' ');
      var idx=mx.map[k];if(idx==null)continue;
      if(map){start=map[start];end=map[end];while(end<v.length&&NIK.test(v[end]))end++;}
      hits.push([start,end,idx]);
      if(m[0].length===0)mx.re.lastIndex++;
    }
    if(!hits.length)return;
    var frag=D.createDocumentFragment(),pos=0,inBtn=!!(node.parentNode&&node.parentNode.closest&&node.parentNode.closest('button'));
    hits.forEach(function(h){
      if(h[0]>pos){var t=D.createTextNode(v.slice(pos,h[0]));DONE.add(t);frag.appendChild(t);}
      var sp=el('span','lh-term');sp.setAttribute('data-lhs',mx.subj);TERMENT.set(sp,mx.list[h[2]]);
      if(!inBtn){sp.setAttribute('role','button');sp.tabIndex=0;}
      var tt=D.createTextNode(v.slice(h[0],h[1]));DONE.add(tt);sp.appendChild(tt);frag.appendChild(sp);pos=h[1];
    });
    if(pos<v.length){var t2=D.createTextNode(v.slice(pos));DONE.add(t2);frag.appendChild(t2);}
    if(node.parentNode)node.parentNode.replaceChild(frag,node);
  }
  var curMx=null;
  function hlWork(){
    hlSched=false;
    var t0=Date.now(),n=0;
    while(QUEUE.length){
      var node=QUEUE.shift();qset.delete(node);
      if(!node.isConnected||DONE.has(node))continue;
      if(curMx)wrapText(node,curMx);else DONE.add(node);
      if((++n&7)===0&&Date.now()-t0>6)break; // cap work per frame
    }
    if(QUEUE.length){hlSched=true;raf(hlWork);}
  }
  /* ---------- bi mode: small English under every button, card and heading (24/12/2026) ----------
     Questions, answers, explanations and lessons keep their own 🇬🇧 button; here only navigation text. */
  var SUBCAND='button,a[href],summary,[role=button],[onclick],label,h1,h2,h3,h4,.hs-lab',SUBS=new WeakMap();
  var SUBSKIP='.lh-ui,.lh-term,[translate=no],script,style,textarea,select,svg,.pl-root,[class^="pl-"],#hubTopbar,.site-bar';
  function labelEn(b){
    var c=cleanClone(b),t=clean(c.textContent),hid=[],q=b.querySelectorAll('*');
    for(var i=0;i<q.length;i++)if(HEBL.test(q[i].textContent)&&!isShown(q[i])&&!q[i].closest('.lh-ui'))hid.push(q[i].outerHTML);
    if(hid.length){[].slice.call(c.querySelectorAll('*')).forEach(function(x){if(hid.indexOf(x.outerHTML)>=0)x.remove();});t=clean(c.textContent);}
    if(!t||t.length>110||!HEBL.test(t))return null;
    var r=IDX.get(t),m,fin=function(x){x=x.replace(/^[^A-Za-z0-9(“"$%+\-−]+/,'').trim();return x?x.charAt(0).toUpperCase()+x.slice(1):null;};
    if(!r&&(m=/^([^\u0590-\u05FFA-Za-z0-9"«(“]+)(\S[\s\S]*)$/.exec(t)))r=IDX.get(m[2]);
    if(r){var en=clean(keyOf(enRaw(r,b,1),r.html));if(en&&!HEBL.test(en))return fin(en);}
    [].slice.call(c.querySelectorAll('br')).forEach(function(x){x.replaceWith(D.createTextNode(' '));});
    var w=D.createTreeWalker(c,4),n,ui=W.G6UI&&W.G6UI.tr;
    while((n=w.nextNode())){
      var v=n.nodeValue;if(!HEBL.test(v))continue;
      if(/^\s*(עמ[׳']|שיעור)\s[\d\s–,-]+$/.test(v)){n.nodeValue=' ';continue;} // page numbers need no English
      var k=clean(v),p=IDX.get(k),e=p?keyOf(enRaw(p,b,1),p.html):null;
      if(e==null&&(m=/^([^\u0590-\u05FFA-Za-z0-9"«(“]+)(\S[\s\S]*)$/.exec(k))){p=IDX.get(m[2]);if(p)e=keyOf(enRaw(p,b,1),p.html);}
      if(e==null&&ui)e=ui(k,/^\s/.test(v)&&!!n.previousSibling);
      if(e==null||HEBL.test(e))return null;
      n.nodeValue=/^\s*/.exec(v)[0]+e+/\s*$/.exec(v)[0];
    }
    return fin(clean(c.textContent));
  }
  function subLabels(){
    flushIdx();
    var R=cfg.roots||{},no=[SUBSKIP,R.q,R.opts,R.fb,R.learn,cfg.noLabels,'.lh-lang'].filter(Boolean).join(','),seen=new Set(),todo=[];
    var l=D.body.querySelectorAll(SUBCAND);
    for(var i=0;i<l.length;i++){
      var x=l[i];if(!HEBL.test(x.textContent)||!isShown(x)||x.closest(no))continue;
      var w=D.createTreeWalker(x,4),n;
      while((n=w.nextNode())){
        if(!HEBL.test(n.nodeValue))continue;
        var b=n.parentElement;if(b.closest(no))continue;
        while(b!==x&&getComputedStyle(b).display.indexOf('inline')===0)b=b.parentElement;
        if(!seen.has(b)){seen.add(b);todo.push(b);}
      }
    }
    for(var j=0;j<todo.length;j++){
      var o=todo[j],src=clean(cleanClone(o).textContent),was=SUBS.get(o);
      if(was&&was.src===src&&was.el.parentNode===o)continue;
      if(was)was.el.remove();
      var en=labelEn(o);if(!en){SUBS.delete(o);continue;}
      var s=el('span','lh-sub lh-ui',en),cs=getComputedStyle(o);s.setAttribute('dir','ltr');s.setAttribute('lang','en');
      if(/flex/.test(cs.display)&&cs.flexDirection.indexOf('row')===0)o.classList.add('lh-subrow');
      o.appendChild(s);SUBS.set(o,{src:src,el:s});
    }
  }
  function scan(){
    scanSched=false;
    if(MODE==='bi'){sweepRows();var T=revealTargets();for(var i=0;i<T.length;i++)ensureRow(T[i][0],T[i][1]);markZones();maybeHint();subLabels();}
    var ctx=ctxNow(),subj=ctx&&ctx.subject;
    if(MODE==='bi'&&subj&&cfg.data&&cfg.data[subj]&&!DATAP[subj])loadOne(subj); // lazy: on entering a subject
    if(MODE==='bi'&&subj&&cfg.gloss&&cfg.gloss[subj]&&!GLP[subj])loadGloss(subj); // lazy: on entering a subject
    if(!subj){curMx=null;return;}
    if(!VOC[subj]){if(cfg.vocab[subj]&&!VOCP[subj])loadVocab(subj).then(function(v){if(v){DONE=new WeakSet();schedScan();}});curMx=null;return;}
    var mx=matcher(subj,ctx.topic);
    if(mx!==curMx){curMx=mx;DONE=new WeakSet();}
    if(!mx)return;
    var roots=D.querySelectorAll(hlRoots());
    for(var j=0;j<roots.length;j++)collect(roots[j]);
    if(QUEUE.length&&!hlSched){hlSched=true;raf(hlWork);}
  }
  function schedScan(){if(!scanSched){scanSched=true;raf(scan);}}
  function ours(n){
    if(!n)return true;
    if(n.nodeType===3)return DONE.has(n)||!!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('.lh-ui'));
    return n.nodeType===1&&(n.classList.contains('lh-term')||n.classList.contains('lh-ui')||!!n.closest('.lh-ui'));
  }
  var MO=null;
  function observe(){
    if(MO||MODE==='he')return;
    MO=new MutationObserver(function(recs){
      for(var i=0;i<recs.length;i++){var r=recs[i],t=r.target;
        if(t.nodeType===3){if(!ours(t)){DONE.delete(t);schedScan();return;}continue;}
        if(t.closest&&t.closest('.lh-ui'))continue;
        if(r.type==='attributes'){if(MODE==='bi'){schedScan();return;}continue;}
        var add=r.addedNodes,rem=r.removedNodes,mine=true;
        for(var k=0;k<add.length;k++)if(!ours(add[k])){mine=false;break;}
        if(mine)for(var q=0;q<rem.length;q++){var x=rem[q];if(!(x.nodeType===3&&DONE.has(x))&&!(x.nodeType===1&&(x.classList.contains('lh-ui')||x.classList.contains('lh-term')))){mine=false;break;}}
        if(!mine){schedScan();return;}
      }
    });
    MO.observe(D.body,{childList:true,subtree:true,characterData:true,attributes:MODE==='bi',attributeFilter:MODE==='bi'?['class','style','hidden']:undefined});
  }

  /* ---------- bubble ---------- */
  var BUB=null,BUBterm=null,swallowUntil=0,FLASH=null;
  function entryOf(span){return TERMENT.get(span)||null;}
  function closeBubble(){if(FLASH){FLASH.remove();FLASH=null;}if(BUB){BUB.remove();BUB=null;}if(BUBterm){BUBterm.classList.remove('lh-act');BUBterm=null;}}
  function openBubble(span){
    var e=entryOf(span);if(!e)return;
    if(BUBterm===span){closeBubble();return;}
    closeBubble();
    var b=el('div','lh-bubble lh-ui');b.setAttribute('translate','no');b.setAttribute('role','dialog');
    b.setAttribute('dir',MODE==='en'?'ltr':'rtl');b.setAttribute('aria-label',MODE==='en'?'Hebrew word':'English word');
    var h='';
    if(MODE==='en'){
      h+='<div class="lh-bh"><span class="lh-bhe" dir="rtl" lang="he">'+esc(e.he)+'</span>'+(e.tr?'<span class="lh-btr">'+esc(e.tr)+'</span>':'')+'</div>'
        +'<div class="lh-bsub">The Hebrew school word for <b>'+esc(e.en)+'</b></div>'
        +(e.ex_he?'<div class="lh-bex" dir="rtl" lang="he">'+esc(e.ex_he)+'</div>':'');
    }else{
      h+='<div class="lh-bh"><span class="lh-ben" dir="ltr" lang="en">'+esc(e.en)+'</span></div>'
        +'<div class="lh-bsub"><b lang="he">'+esc(e.he)+'</b>'+(e.tr?' · <bdi dir="ltr" lang="en" class="lh-btr">'+esc(e.tr)+'</bdi>':'')+'</div>'
        +(e.def?'<div class="lh-bdef" dir="ltr" lang="en">'+esc(e.def)+'</div>':'')
        +(e.ex_en?'<div class="lh-bex" dir="ltr" lang="en">'+esc(e.ex_en)+'</div>':'');
    }
    b.innerHTML='<button type="button" class="lh-x" data-lh-act="bclose" aria-label="'+L('סגירה','Close')+'">✕</button>'+h;
    D.body.appendChild(b);BUB=b;BUBterm=span;span.classList.add('lh-act');
    place(b,span.getBoundingClientRect());
    if(MODE==='en')say(e.he,'he');else say(e.en);
  }
  function place(b,r){
    var vw=DE.clientWidth||W.innerWidth,vh=W.innerHeight,bw=b.offsetWidth,bh=b.offsetHeight;
    var left=Math.max(8,Math.min(vw-8-bw,r.left+r.width/2-bw/2)),top=r.bottom+8;
    if(top+bh>vh-8)top=r.top-8-bh;
    if(top<8)top=Math.max(8,Math.min(vh-8-bh,r.bottom+8));
    b.style.left=Math.round(left)+'px';b.style.top=Math.round(top)+'px';
  }

  /* ---------- tap any Hebrew word (bi mode): word glosses ---------- */
  var GL={},GLP={};
  function loadGloss(subj){
    if(!subj||!cfg.gloss||!cfg.gloss[subj])return Promise.resolve(null);
    if(GLP[subj])return GLP[subj];
    GLP[subj]=getJSON(cfg.gloss[subj]).then(function(j){GL[subj]=(j&&j.words)||{};return GL[subj];}).catch(function(){GLP[subj]=null;return null;});
    return GLP[subj];
  }
  function zoneSel(){var R=cfg.roots;return [R.q,R.fb,R.learn,R.learnTitle].filter(Boolean).join(',');}
  var WCH=/[\u05D0-\u05EA\u0591-\u05BD\u05BF-\u05C7\u05F3\u05F4"'`]/; // letters (not the maqaf), nikud, geresh/gershayim, quotes
  function normWord(w){return w.replace(NIKG,'').replace(/^[\u05F3\u05F4"'`\u05BE-]+|[\u05F3\u05F4"'`\u05BE-]+$/g,'');}
  function caretAt(x,y){
    if(D.caretPositionFromPoint){var p=D.caretPositionFromPoint(x,y);return p&&{node:p.offsetNode,off:p.offset};}
    if(D.caretRangeFromPoint){var r=D.caretRangeFromPoint(x,y);return r&&{node:r.startContainer,off:r.startOffset};}
    return null;
  }
  function inRect(r,x,y){return x>=r.left-2&&x<=r.right+2&&y>=r.top-2&&y<=r.bottom+2;}
  /* the Hebrew word under (x,y) as {word, range} or null */
  function wordAt(x,y){
    var c=caretAt(x,y);if(!c||!c.node||c.node.nodeType!==3)return null;
    var v=c.node.nodeValue,a=c.off,b=c.off;
    while(a>0&&WCH.test(v[a-1]))a--;
    while(b<v.length&&WCH.test(v[b]))b++;
    var w=v.slice(a,b);if(!HEBL.test(w))return null;
    var rg=D.createRange();rg.setStart(c.node,a);rg.setEnd(c.node,b);
    var rs=rg.getClientRects(),hit=false;for(var i=0;i<rs.length;i++)if(inRect(rs[i],x,y))hit=true;
    return hit?{word:w,range:rg}:null;
  }
  function glossOf(w,subj){
    var g=GL[subj]||{},n=normWord(w),forms=[n,n.replace(/\u05F4/g,'"'),n.replace(/"/g,'\u05F4')];
    for(var i=0;i<forms.length;i++)if(g[forms[i]])return {he:n,en:g[forms[i]]};
    // vocab term (single word) or gloss without 1 / 2 prefix letters
    var cands=[n];if(PREFIX.indexOf(n[0])>=0&&n.length>2){cands.push(n.slice(1));if(PREFIX.indexOf(n[1])>=0&&n.length>3)cands.push(n.slice(2));}
    for(var k=0;k<cands.length;k++){
      if(curMx&&curMx.map[cands[k]]!=null)return {he:n,entry:curMx.list[curMx.map[cands[k]]]};
      if(k&&g[cands[k]])return {he:n,en:g[cands[k]],base:cands[k]};
    }
    return null;
  }
  function flash(rect){
    if(FLASH)FLASH.remove();
    var f=el('div','lh-wflash lh-ui');f.style.left=Math.round(rect.left-2)+'px';f.style.top=Math.round(rect.top-1)+'px';
    f.style.width=Math.round(rect.width+4)+'px';f.style.height=Math.round(rect.height+2)+'px';D.body.appendChild(f);FLASH=f;
  }
  function wordBubble(res,rect){
    var b=el('div','lh-bubble lh-wbub lh-ui');b.setAttribute('translate','no');b.setAttribute('role','dialog');b.setAttribute('dir','rtl');
    b.setAttribute('aria-label','English word');
    if(res.entry){var e=res.entry;
      b.innerHTML='<button type="button" class="lh-x" data-lh-act="bclose" aria-label="סגירה">✕</button><div class="lh-bh"><span class="lh-ben" dir="ltr" lang="en">'+esc(e.en)+'</span></div>'
        +'<div class="lh-bsub"><b lang="he">'+esc(e.he)+'</b>'+(e.tr?' · <bdi dir="ltr" lang="en" class="lh-btr">'+esc(e.tr)+'</bdi>':'')+'</div>'
        +(e.def?'<div class="lh-bdef" dir="ltr" lang="en">'+esc(e.def)+'</div>':'')+(e.ex_en?'<div class="lh-bex" dir="ltr" lang="en">'+esc(e.ex_en)+'</div>':'');
    }else if(res.en){
      b.innerHTML='<span class="lh-whe2" lang="he">'+esc(res.he)+'</span>'+(res.base?'<span class="lh-wbase" lang="he">('+esc(res.base)+')</span>':'')+'<span class="lh-wsep">=</span><bdi class="lh-wen2" dir="ltr" lang="en">'+esc(res.en)+'</bdi>';
    }else{
      b.innerHTML='<span class="lh-whe2" lang="he">'+esc(res.he)+'</span> <bdi class="lh-wmiss" dir="ltr" lang="en">'+esc(res.msg)+'</bdi>';
    }
    D.body.appendChild(b);BUB=b;place(b,rect);
    say(res.entry?res.entry.en:res.en);
  }
  function rowFor(zone){
    var R=cfg.roots,a=zone;
    if(R.learnTitle&&zone.matches(R.learnTitle)&&R.learn)a=D.querySelector(R.learn)||zone;
    var row=ROWS.get(a);return row&&row.isConnected&&!row.hidden?row:null;
  }
  /* returns true when the tap was handled */
  function wordTap(e){
    if(MODE!=='bi'||!cfg.roots)return false;
    var t=e.target,zs=zoneSel();if(!zs||!t.closest)return false;
    var zone=t.closest(zs);if(!zone||t.closest('.lh-ui,button,a,input,select,textarea,label,.opt'))return false;
    var sel=W.getSelection&&W.getSelection();if(sel&&!sel.isCollapsed&&String(sel).trim())return false; // user is selecting text
    var w=wordAt(e.clientX,e.clientY);if(!w)return false;
    stop(e);closeBubble();hideHint(true);
    var rect=w.range.getBoundingClientRect(),ctx=ctxNow(),subj=ctx&&ctx.subject;
    flash(rect);
    var go=function(){
      if(!FLASH)return; // closed meanwhile
      var res=glossOf(w.word,subj);
      if(res){wordBubble(res,rect);return;}
      var row=rowFor(zone);
      if(row){if(row.lastChild.hidden)toggleRow(row.firstChild);setTimeout(function(){if(FLASH){FLASH.remove();FLASH=null;}},900);
        try{row.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(x){}}
      else wordBubble({he:normWord(w.word),msg:'Tap 🇬🇧 for the whole sentence'},rect);
    };
    if(subj&&cfg.gloss&&cfg.gloss[subj]&&!GL[subj])loadGloss(subj).then(go);else go();
    return true;
  }
  function markZones(){
    var zs=zoneSel();if(!zs)return;var l=D.querySelectorAll(zs);
    for(var i=0;i<l.length;i++)if(!l[i].classList.contains('lh-wz'))l[i].classList.add('lh-wz');
  }
  /* hint: first 3 times per device, under the first question shown */
  var HINT=null,hintDone=false;
  function maybeHint(){
    if(hintDone||MODE!=='bi')return;
    var qs=cfg.roots.q?D.querySelectorAll(cfg.roots.q):[],q=null;
    for(var i=0;i<qs.length;i++)if(isShown(qs[i])&&HEBL.test(qs[i].textContent)){q=qs[i];break;}
    if(!q)return;
    hintDone=true;var n=0;try{n=+localStorage.getItem('lh-taphint')||0;}catch(e){}
    if(n>=3)return;
    try{localStorage.setItem('lh-taphint',String(n+1));}catch(e){}
    HINT=el('div','lh-hint lh-ui','👆 נגעו בכל מילה — English');HINT.setAttribute('translate','no');HINT.setAttribute('role','status');
    var after=ROWS.get(q);(after&&after.previousElementSibling===q?after:q).insertAdjacentElement('afterend',HINT);
    setTimeout(function(){hideHint();},7000);
  }
  function hideHint(){if(HINT){HINT.remove();HINT=null;}}

  /* ---------- language switch ---------- */
  var MODES=[['he','עב','עברית'],['bi','עב+EN','עברית עם אנגלית'],['en','EN','English']];
  function setMode(m){
    try{if(m==='he')localStorage.removeItem(cfg.key);else localStorage.setItem(cfg.key,m);}catch(e){}
    if(m===MODE)return;
    location.reload();
  }
  function buildSwitch(){
    var wrap=el('div','lh-lang lh-ui');wrap.setAttribute('translate','no');wrap.setAttribute('role','group');
    wrap.setAttribute('aria-label',L('שפה','Language'));
    var cur=MODES.filter(function(x){return x[0]===MODE;})[0];
    var cb=el('button','lh-lang-cur');cb.type='button';cb.setAttribute('data-lh-act','langmenu');cb.setAttribute('aria-expanded','false');
    cb.setAttribute('aria-label',L('שפה: ','Language: ')+cur[2]);cb.innerHTML='<span class="lh-glb" aria-hidden="true">🌐</span><span>'+esc(cur[1])+'</span>';
    var seg=el('div','lh-lang-seg');
    MODES.forEach(function(x){var b=el('button','lh-seg',x[1]);b.type='button';b.setAttribute('data-lh-act','lang');b.setAttribute('data-m',x[0]);
      b.setAttribute('aria-pressed',x[0]===MODE?'true':'false');b.setAttribute('aria-label',x[2]);b.setAttribute('lang',x[0]==='en'?'en':'he');seg.appendChild(b);});
    wrap.appendChild(cb);wrap.appendChild(seg);return wrap;
  }
  function mountSwitch(){
    if(D.querySelector('.lh-lang'))return;
    var old=D.getElementById('g6LangBtn');if(old&&!old.closest('.lh-lang'))old.remove();
    var sw=buildSwitch(),nav=cfg.mount&&D.querySelector(cfg.mount);
    if(nav)nav.insertBefore(sw,nav.firstChild);else{sw.classList.add('lh-fixed');D.body.appendChild(sw);}
  }

  /* ---------- 📖 Words sheet ---------- */
  var SH=null,shFocus=null,shState=null;
  function closeSheet(){if(!SH)return;SH.remove();SH=null;shState=null;DE.classList.remove('lh-noscroll');try{if(shFocus&&shFocus.focus)shFocus.focus();}catch(e){}}
  function sheetShell(title){
    closeSheet();closeBubble();
    shFocus=D.activeElement;
    var s=el('div','lh-sheet lh-ui');s.setAttribute('translate','no');s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
    s.setAttribute('dir',MODE==='en'?'ltr':'rtl');s.setAttribute('lang',MODE==='en'?'en':'he');s.setAttribute('aria-label',title);
    s.innerHTML='<div class="lh-shead"><div class="lh-stitle"></div><button type="button" class="lh-x" data-lh-act="sclose" aria-label="'+L('סגירה','Close')+'">✕</button></div><div class="lh-sbody"></div>';
    s.querySelector('.lh-stitle').textContent=title;
    D.body.appendChild(s);SH=s;DE.classList.add('lh-noscroll');
    try{s.querySelector('.lh-x').focus();}catch(e){}
    return s.querySelector('.lh-sbody');
  }
  function wordRow(e){
    var he='<span class="lh-whe" dir="rtl" lang="he">'+esc(e.he)+'</span>'+(e.tr?'<span class="lh-wtr" dir="ltr" lang="en">'+esc(e.tr)+'</span>':'');
    var en='<span class="lh-wen" dir="ltr" lang="en">'+esc(e.en)+'</span>';
    var top=MODE==='en'?'<div class="lh-wtop">'+en+'<span class="lh-wsep">=</span>'+he+'</div>':'<div class="lh-wtop">'+he+'<span class="lh-wsep">=</span>'+en+'</div>';
    if(e.ic)top=top.replace('<div class="lh-wtop">','<div class="lh-wtop"><span class="lh-ic1" aria-hidden="true">'+esc(e.ic)+'</span>');
    if(cfg.say)top=top.replace(/<\/div>$/,'<button type="button" class="lh-say" data-lh-act="say" data-t="'+esc(MODE==='en'?e.he:e.en)+'" data-l="'+(MODE==='en'?'he':'en')+'" aria-label="'+L('השמעה','Listen')+'">🔊</button></div>');
    return '<li class="lh-word">'+top+(e.def?'<div class="lh-wdef" dir="ltr" lang="en">'+esc(e.def)+'</div>':'')
      +(e.ex_he?'<div class="lh-wex" dir="rtl" lang="he">'+esc(e.ex_he)+'</div>':'')
      +(e.ex_en?'<div class="lh-wex" dir="ltr" lang="en">'+esc(e.ex_en)+'</div>':'')+'</li>';
  }
  function renderList(){
    var st=shState,body=SH&&SH.querySelector('.lh-sbody');if(!body)return;
    var list=st.list;
    if(!list.length){body.innerHTML='<p class="lh-empty">'+L('עוד אין כאן מילים. בקרוב!','No words here yet. Coming soon!')+'</p>';return;}
    var canPlay=st.pool.length>=4;
    body.innerHTML=(st.whole?'<p class="lh-note">'+L('מילים מכל הנושאים במקצוע','Words from all topics in this subject')+'</p>':'')
      +(canPlay?'<button type="button" class="lh-primary" data-lh-act="fstart">🃏 '+L('תרגול: '+Math.min(8,st.pool.length)+' כרטיסים','Practice: '+Math.min(8,st.pool.length)+' cards')+'</button>':'')
      +'<ul class="lh-words-list">'+list.map(wordRow).join('')+'</ul>';
    body.scrollTop=0;
  }
  function startRound(){
    var st=shState,pool=st.pool;
    var cards=shuffle(pool).slice(0,Math.min(8,pool.length)).map(function(e,i){
      var dir=Math.random()<0.5?'he':'en'; // he: show Hebrew, pick English
      var seen={},f=dir==='he'?'en':'he';seen[e[f]]=1;
      var others=shuffle(pool).filter(function(x){if(seen[x[f]])return false;seen[x[f]]=1;return true;}).slice(0,3);
      return {e:e,dir:dir,opts:shuffle([e].concat(others))};
    });
    st.round={cards:cards,i:0,ok:0,done:false};renderCard();
  }
  function renderCard(){
    var st=shState,R=st.round,body=SH&&SH.querySelector('.lh-sbody');if(!body)return;
    if(R.i>=R.cards.length){
      body.innerHTML='<div class="lh-fend"><div class="lh-fbig">'+(R.ok>=R.cards.length-1?'🌟':'👍')+'</div><p class="lh-fscore">'
        +L('ענית נכון על '+R.ok+' מתוך '+R.cards.length,'You got '+R.ok+' of '+R.cards.length+' right')+'</p>'
        +'<button type="button" class="lh-primary" data-lh-act="fstart">🔁 '+L('עוד סבב','Another round')+'</button>'
        +'<button type="button" class="lh-secondary" data-lh-act="flist">📖 '+L('לרשימת המילים','Back to the word list')+'</button></div>';
      return;
    }
    var c=R.cards[R.i],showHe=c.dir==='he';
    var q=showHe?'<div class="lh-fq" dir="rtl" lang="he">'+esc(c.e.he)+'</div>'+(c.e.tr?'<div class="lh-wtr" dir="ltr">'+esc(c.e.tr)+'</div>':'')
                :'<div class="lh-fq" dir="ltr" lang="en">'+esc(c.e.en)+'</div>';
    var ask=showHe?L('מה זה באנגלית?','What is it in English?'):L('איך אומרים בעברית?','How do you say it in Hebrew?');
    body.innerHTML='<div class="lh-fcount">'+L('כרטיס '+(R.i+1)+' מתוך '+R.cards.length,'Card '+(R.i+1)+' of '+R.cards.length)+'</div>'
      +'<div class="lh-fcard">'+q+'<div class="lh-fask">'+ask+'</div></div>'
      +'<div class="lh-fopts">'+c.opts.map(function(o,i){var t=showHe?o.en:o.he;
        return '<button type="button" class="lh-fopt" data-lh-act="fpick" data-i="'+i+'" dir="'+(showHe?'ltr':'rtl')+'" lang="'+(showHe?'en':'he')+'">'+esc(t)+'</button>';}).join('')+'</div>'
      +'<div class="lh-ffb" aria-live="polite"></div>';
    c.answered=false;
    say(showHe?c.e.he:c.e.en,showHe?'he':'en');
  }
  function pick(btn){
    var st=shState,R=st&&st.round;if(!R)return;var c=R.cards[R.i];if(!c||c.answered)return;
    c.answered=true;var i=+btn.getAttribute('data-i'),o=c.opts[i],ok=o===c.e,showHe=c.dir==='he';
    if(ok)R.ok++;
    try{if(W.Play&&typeof W.Play.answer==='function')W.Play.answer(ok,true);}catch(e){}
    var bs=SH.querySelectorAll('.lh-fopt');
    for(var k=0;k<bs.length;k++){bs[k].disabled=true;var oo=c.opts[k];
      if(oo===c.e){bs[k].classList.add('lh-good');bs[k].insertAdjacentHTML('afterbegin','<span class="lh-ic" aria-hidden="true">✓ </span>');}
      else if(k===i){bs[k].classList.add('lh-bad');bs[k].insertAdjacentHTML('afterbegin','<span class="lh-ic" aria-hidden="true">✗ </span>');}}
    var ans=showHe?c.e.en:c.e.he;say(ans,showHe?'en':'he');
    var fb=SH.querySelector('.lh-ffb');
    fb.innerHTML='<div class="lh-fbmsg '+(ok?'lh-good':'lh-bad')+'">'+(ok?'✓ '+L('נכון!','Correct!'):'✗ '+L('לא בדיוק. התשובה:','Not quite. The answer:'))
      +' <b dir="'+(showHe?'ltr':'rtl')+'">'+esc(ans)+'</b></div>'
      +'<button type="button" class="lh-primary" data-lh-act="fnext">'+(R.i===R.cards.length-1?L('סיום 🏁','Finish 🏁'):L('הבא ←','Next →'))+'</button>';
    try{fb.querySelector('.lh-primary').focus({preventScroll:true});}catch(e){}
  }
  LH.openWords=function(subject,topic,title){
    var ctx=ctxNow()||{};
    subject=subject||ctx.subject;topic=topic||ctx.topic;
    var name=title||(topic===ctx.topic?ctx.name:'')||'';
    var body=sheetShell('📖 '+L('אוצר מילים','Words')+(name?' · '+name:''));
    body.innerHTML='<p class="lh-empty">…</p>';
    var sh=SH;
    (subject?loadVocab(subject):loadAllVocab().then(function(){ // topic → subject needs the vocab files
      var c2=ctxNow()||{};subject=c2.subject;topic=topic||c2.topic;return subject?loadVocab(subject):null;
    })).then(function(v){
      if(!SH||SH!==sh)return;
      if(!subject){shState={list:[],pool:[]};renderList();return;}
      var all=v?subjTerms(subject,null):[],tl=(v&&topic&&v.topics[topic])||[];
      tl=tl.filter(function(e){return e&&e.he&&e.en;});
      var list=tl.length?tl:all;
      shState={subject:subject,topic:topic,list:list,whole:!tl.length&&all.length>0,pool:list.length>=4?list:all};
      renderList();
    });
  };
  /* returns a ready <button>; subject/topic may be omitted (resolved at tap time via topicOf) */
  LH.wordsButton=function(subject,topic,cls){
    var b=el('button',(cls==null?'btn-ghost ':cls+' ')+'lh-words lh-ui');b.type='button';b.setAttribute('translate','no');
    b.setAttribute('data-lh-act','words');if(subject)b.setAttribute('data-lhs',subject);if(topic)b.setAttribute('data-lht',topic);
    b.textContent='📖 '+L('אוצר מילים','Words');return b;
  };

  /* ---------- one delegated handler, window capture (runs before the hub data-loader click blocker) ---------- */
  function onClick(e){
    var t=e.target;if(!t||!t.closest)return;
    if(swallowUntil&&Date.now()<swallowUntil){swallowUntil=0;stop(e);return;}
    swallowUntil=0;
    var term=t.closest('.lh-term');
    if(term&&!t.closest('.lh-ui')){stop(e);openBubble(term);return;}
    if(wordTap(e))return;
    var ui=t.closest('.lh-ui');if(!ui)return;
    var a=t.closest('[data-lh-act]');
    if(a&&ui.contains(a)){
      var act=a.getAttribute('data-lh-act');
      stop(e);
      if(act==='lang')setMode(a.getAttribute('data-m'));
      else if(act==='langmenu'){var w=a.closest('.lh-lang'),open=!w.classList.contains('lh-open');w.classList.toggle('lh-open',open);a.setAttribute('aria-expanded',open?'true':'false');}
      else if(act==='rv')toggleRow(a);
      else if(act==='say')say(a.getAttribute('data-t'),a.getAttribute('data-l'));
      else if(act==='bclose')closeBubble();
      else if(act==='sclose')closeSheet();
      else if(act==='words')LH.openWords(a.getAttribute('data-lhs'),a.getAttribute('data-lht'));
      else if(act==='fstart')startRound();
      else if(act==='flist')renderList();
      else if(act==='fpick')pick(a);
      else if(act==='fnext'){shState.round.i++;renderCard();}
      return;
    }
    if(ui.classList.contains('lh-sheet')||ui.classList.contains('lh-bubble'))e.stopPropagation();
  }
  function onDown(e){
    var t=e.target;
    if(BUB&&t&&t.closest&&!BUB.contains(t)){
      if(t.closest('.lh-term'))return; // click will switch/close
      var zs=MODE==='bi'&&cfg.roots&&zoneSel(),inZone=zs&&t.closest(zs)&&!t.closest('button,a,.opt');
      closeBubble();if(!inZone)swallowUntil=Date.now()+700; // a tap on another word opens it at once
    }
    var lw=D.querySelector('.lh-lang.lh-open');
    if(lw&&!(t&&t.closest&&lw.contains(t))){lw.classList.remove('lh-open');var cb=lw.querySelector('.lh-lang-cur');if(cb)cb.setAttribute('aria-expanded','false');}
  }
  function onUp(e){ // terms inside a disabled (already answered) option: browsers send no click there
    var t=e.target,term=t&&t.closest&&t.closest('.lh-term');
    if(term&&term.closest('button:disabled')){openBubble(term);}
  }
  function onKey(e){
    if(e.key==='Escape'){if(BUB){closeBubble();return;}if(SH){closeSheet();return;}var lw=D.querySelector('.lh-lang.lh-open');if(lw)lw.classList.remove('lh-open');return;}
    if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('lh-term')){stop(e);openBubble(e.target);}
  }
  W.addEventListener('click',onClick,true);
  W.addEventListener('pointerdown',onDown,true);
  W.addEventListener('pointerup',onUp,true);
  W.addEventListener('keydown',onKey,true);
  W.addEventListener('scroll',function(){if(BUB)closeBubble();},{passive:true});
  W.addEventListener('resize',function(){if(BUB)closeBubble();});
  /* back/forward shows a frozen copy of the page: if the language was changed meanwhile, load it again */
  W.addEventListener('pageshow',function(e){if(e.persisted&&readMode(cfg.key)!==MODE)location.reload();});

  /* ---------- init ---------- */
  var DEF_ROOTS={ // grade 6 hub + math kit
    q:'#hubQText,#hubCardFront,#mathWrap .qtext',
    opts:'#hubOpts,#hubLearnCheck .opts,#mathWrap .opts',
    fb:'#hubQFb .explain,#hubCardBack,#hubCardExp,#mathWrap .explain',
    learn:'#hubLearnBody',learnTitle:'#hubLearnCardT',extra:''
  };
  var inited=false;
  LH.init=function(o){
    o=o||{};
    if(o.key&&o.key!==cfg.key){cfg.key=o.key;MODE=readMode(cfg.key);LH.mode=MODE;setHtmlClass();}
    if(o.hub)cfg.hub=o.hub;
    if(o.vocab)cfg.vocab=o.vocab;
    if(o.gloss)cfg.gloss=o.gloss;
    if(o.data)cfg.data=o.data;
    if(o.topicOf)cfg.topicOf=o.topicOf;
    if(o.mount!==undefined)cfg.mount=o.mount;
    if(o.fmt)cfg.fmt=o.fmt;
    if(o.say)cfg.say=o.say;
    if(o.skip)cfg.skip=o.skip; /* parts of a zone that are not translated (cards, buttons) */
    if(o.noLabels)cfg.noLabels=o.noLabels; /* bi: no small English labels inside these */
    if(o.pairSubjects)cfg.pairSubjects=o.pairSubjects;
    cfg.roots=Object.assign({},DEF_ROOTS,o.roots||{});
    if(inited)return LH;inited=true;
    onReady(function(){
      mountSwitch();setTimeout(mountSwitch,0);
      if(MODE==='he')return;
      observe();schedScan();
      loadAllVocab().then(function(){RX={};curMx=null;DONE=new WeakSet();schedScan();});
    });
    return LH;
  };
  LH.setMode=setMode;
  LH.closeAll=function(){closeBubble();closeSheet();};
  LH._debug={find:function(sub){flushIdx();var o=[];IDX.forEach(function(r,k){if(k.indexOf(sub)>=0&&o.length<5)o.push([k,r.he]);});return o;},pairs:function(){flushIdx();return IDX.size;},queue:function(){return QUEUE.length;},state:function(){return {mx:curMx&&String(curMx.re),voc:Object.keys(VOC),rx:Object.keys(RX)};},ctx:ctxNow};
})();
