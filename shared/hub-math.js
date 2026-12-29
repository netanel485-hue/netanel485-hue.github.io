/* חשבון בתוך המרכזים של כיתות ד׳ ו־ו׳: בחירת נושא, לפי עמודים, הכנה כוללת, אימון ברמות ומבחן. אותו קוד לכל כיתה.
   הדף מגדיר לפני הטעינה: BOOKLETS (חוברות, נושאים ועמודים), TIPS (טיפים להורה), המחוללים, ואת התצוגה של שאלה:
     tr(עברית, אנגלית), E, dispMath(טקסט, שאלה), optHtml(תשובה, שאלה), optAttr(תשובה), optVal(כפתור).
   HUB_CFG.math: booklet ו-topic (מה פתוח בהתחלה), en (ניסוחים באנגלית), ready ו-onSession (רישום תרגומים, כיתה ד׳).
   השמירה: mathProgV1:<base>:<פרופיל>, ומה שכבר הוצג: <base>:<פרופיל>:mseen (mathPick: קודם מה שהילד לא ראה). אורח לא נשמר. */
// Each booklet's page span is DERIVED from its own topic->page map (single source
// of truth): validation, input limits and every label in the UI follow the map.
for(const k of Object.keys(BOOKLETS)){
  const rs=Object.values(BOOKLETS[k].pageMap);
  BOOKLETS[k].minPage=Math.min(...rs.map(r=>r[0]));
  BOOKLETS[k].maxPage=Math.max(...rs.map(r=>r[1]));
}
let curBooklet=HUB_CFG.math.booklet;
function topicDefs(){return BOOKLETS[curBooklet].topics;}
function curPageMap(){return BOOKLETS[curBooklet].pageMap;}
function findTopicDef(id){return Object.values(BOOKLETS).flatMap(b=>b.topics).find(t=>t.id===id);}
function topicsForPagesIn(b,from,to){
  const bk=BOOKLETS[b];
  // Clamp the requested range into the booklet's span for SELECTION, so a range
  // that reaches past either end still returns its topics — never an empty set.
  const f=Math.max(bk.minPage,Math.min(from,bk.maxPage));
  const t=Math.max(bk.minPage,Math.min(to,bk.maxPage));
  return bk.topics.filter(d=>{const r=bk.pageMap[d.id];return r&&r[0]<=t&&r[1]>=f;}).map(d=>d.id);
}
function topicsForPages(from,to){return topicsForPagesIn(curBooklet,from,to);}
// ---- session: one topic | page range | cumulative review ----
let session={kind:'topic',id:HUB_CFG.math.topic,booklet:HUB_CFG.math.booklet};
function sessKey(){
  if(session.kind==='topic')return session.id;
  if(session.kind==='pages')return `pages_${session.booklet}_${session.from}_${session.to}`;
  return `cum_${session.booklet}_${session.tag}`;
}
function curBank(){
  if(session.kind==='topic')return getBank(session.id);
  return getMultiBank(session.topicIds,'mb_'+sessKey());
}
function curDef(){
  if(session.kind==='topic')return findTopicDef(session.id);
  return {id:session.kind,emoji:session.kind==='pages'?'📄':'🎓',name:session.label};
}
const MULTI_BANK_CACHE={};
function getMultiBank(ids,cacheKey){
  if(!MULTI_BANK_CACHE[cacheKey]){
    const banks=ids.map(getBank);
    const merged=[];
    for(let L=0;L<NUM_LEVELS;L++)merged.push([].concat(...banks.map(b=>b[L])));
    MULTI_BANK_CACHE[cacheKey]=merged;
    const total=merged.reduce((s,l)=>s+l.length,0);
    console.log('%c[bank:'+cacheKey+'] total='+total,'color:#43b581;font-weight:bold');
  }
  return MULTI_BANK_CACHE[cacheKey];
}
// ---- landing-page booklet + mode switch ----
let landingMode='topics';
function syncBookletChrome(){
  for(const k of Object.keys(BOOKLETS)){
    const b=BOOKLETS[k],el=document.getElementById('bkSpan'+k);
    if(el)el.textContent=b.spanText?`(${b.spanText})`:tr(`(עמ׳ ${b.minPage}–${b.maxPage})`,`(pp. ${b.minPage}–${b.maxPage})`);
  }
  const bk=BOOKLETS[curBooklet];
  const hint=tr(`טווח העמודים בחוברת: ${bk.minPage}–${bk.maxPage}`,`Page range in the booklet: ${bk.minPage}–${bk.maxPage}`);
  const h1=document.getElementById('pagesSpanHint'); if(h1)h1.textContent=hint;
  const h2=document.getElementById('cumSpanHint'); if(h2)h2.textContent=hint;
  const pf=document.getElementById('pageFrom'),pt=document.getElementById('pageTo'),cp=document.getElementById('cumPage');
  if(pf&&pf.value===''){pf.min=bk.minPage;pf.max=bk.maxPage;pf.value=bk.minPage;}
  if(pt&&pt.value===''){pt.min=bk.minPage;pt.max=bk.maxPage;pt.value=bk.maxPage;}
  if(cp&&cp.value===''){cp.min=bk.minPage;cp.max=bk.maxPage;cp.value=bk.maxPage;}
}
function setBooklet(b){
  curBooklet=b;
  for(const k of Object.keys(BOOKLETS))document.getElementById('book'+k).classList.toggle('active',String(k)===String(b));
  const bk=BOOKLETS[b];
  const pf=document.getElementById('pageFrom'),pt=document.getElementById('pageTo'),cp=document.getElementById('cumPage');
  pf.min=bk.minPage;pf.max=bk.maxPage;pf.value=bk.minPage;
  pt.min=bk.minPage;pt.max=bk.maxPage;pt.value=bk.maxPage;
  cp.min=bk.minPage;cp.max=bk.maxPage;cp.value=bk.maxPage;
  syncBookletChrome();
  fillCumTopics();
  renderTopicGrid();
  updatePagesPreview();
  updateCumPreview();
}
function setMode(m){
  landingMode=m;
  document.getElementById('modeTopics').classList.toggle('active',m==='topics');
  document.getElementById('modePages').classList.toggle('active',m==='pages');
  document.getElementById('modeCum').classList.toggle('active',m==='cum');
  document.getElementById('topicsMode').style.display=m==='topics'?'block':'none';
  document.getElementById('pagesMode').style.display=m==='pages'?'block':'none';
  document.getElementById('cumMode').style.display=m==='cum'?'block':'none';
  if(m==='pages')updatePagesPreview();
  if(m==='cum')updateCumPreview();
  window.scrollTo({top:0,behavior:'smooth'});
}
function validRange(){
  // Any ordered, positive page range is accepted; topic selection adapts to the
  // booklet's edges instead of rejecting the input.
  const f=Math.floor(+document.getElementById('pageFrom').value),
        t=Math.floor(+document.getElementById('pageTo').value);
  return {f,t,ok:Number.isFinite(f)&&Number.isFinite(t)&&f>=1&&t>=f&&t<=200};
}
function pagesPreset(which){
  const bk=BOOKLETS[curBooklet];
  const pf=document.getElementById('pageFrom'),pt=document.getElementById('pageTo');
  const mid=Math.floor((bk.minPage+bk.maxPage)/2);
  if(which==='all'){pf.value=bk.minPage;pt.value=bk.maxPage;}
  else if(which==='first'){pf.value=bk.minPage;pt.value=mid;}
  else{pf.value=mid+1;pt.value=bk.maxPage;}
  updatePagesPreview();
}
// On blur, only sanity-clamp (positive, sane size) — never reject a page just
// because it sits past the booklet's mapped end.
function clampPageInputs(){
  for(const id of ['pageFrom','pageTo']){
    const el=document.getElementById(id);
    if(el.value!==''){const v=Math.floor(+el.value);if(Number.isFinite(v))el.value=Math.min(200,Math.max(1,v));}
  }
  updatePagesPreview();
}
function clampCumInput(){
  const el=document.getElementById('cumPage');
  if(el.value!==''){const v=Math.floor(+el.value);if(Number.isFinite(v))el.value=Math.min(200,Math.max(1,v));}
  updateCumPreview();
}
function updatePagesPreview(){
  const bk=BOOKLETS[curBooklet];
  const pv=document.getElementById('pagesPreview'),btn=document.getElementById('pagesStart');
  if(!topicDefs().length){pv.innerHTML=tr('<span style="color:#e05252">אין עדיין נושאים בחוברת זו.</span>','<span style="color:#e05252">There are no topics in this booklet yet.</span>');btn.disabled=true;return;}
  if(document.getElementById('pageFrom').value===''||document.getElementById('pageTo').value===''){
    pv.innerHTML=tr('<span style="color:#8a97a8">הקלידו את שני העמודים — וכאן יופיעו הנושאים שבטווח.</span>','<span style="color:#8a97a8">Type both pages — the topics in that range will show up here.</span>');btn.disabled=true;return;
  }
  const {f,t,ok}=validRange();
  if(!ok){pv.innerHTML=tr(`<span style="color:#c77400">טווח תקין: ״מ־עמוד״ קטן או שווה ל״עד עמוד״.</span>`,`<span style="color:#c77400">Valid range: "from page" must be less than or equal to "to page".</span>`);btn.disabled=true;return;}
  const ids=topicsForPages(f,t);
  if(!ids.length){pv.innerHTML=tr('<span style="color:#e05252">הטווח לא מכסה אף נושא — בדקו את העמודים מול החוברת.</span>',`<span style="color:#e05252">This range doesn't cover any topic — check the pages against the booklet.</span>`);btn.disabled=true;return;}
  btn.disabled=false;
  const over=(f<bk.minPage||t>bk.maxPage)?tr('<span style="color:#8a97a8">הטווח חורג מגבולות החוברת — הותאם לקצוות שלה.</span><br>',`<span style="color:#8a97a8">The range goes past the booklet's edges — it was adjusted to fit.</span><br>`):'';
  pv.innerHTML=over+tr('<b>הטווח כולל את הנושאים:</b><br>','<b>The range includes these topics:</b><br>')+ids.map(id=>{
    const d=findTopicDef(id),r=bk.pageMap[id];
    return tr(`${d.emoji} ${d.name} <span style="color:#8a97a8">(עמ׳ ${r[0]}–${r[1]})</span>`,`${d.emoji} ${d.name} <span style="color:#8a97a8">(pp. ${r[0]}–${r[1]})</span>`);
  }).join('<br>');
}
function startPagesSession(){
  const {f,t,ok}=validRange();
  if(!ok||!topicsForPages(f,t).length){updatePagesPreview();return;}
  selectPages(f,t);
}
// ---- cumulative review (הכנה כוללת): everything from the start up to a topic/page ----
let cumKind='topic';
function setCumKind(k){
  cumKind=k;
  document.getElementById('cumByTopic').classList.toggle('active',k==='topic');
  document.getElementById('cumByPage').classList.toggle('active',k==='page');
  document.getElementById('cumTopicPick').style.display=k==='topic'?'block':'none';
  document.getElementById('cumPagePick').style.display=k==='page'?'block':'none';
  updateCumPreview();
}
function fillCumTopics(){
  const sel=document.getElementById('cumTopicSel');
  if(!sel)return;
  const defs=topicDefs();
  sel.innerHTML=defs.map(d=>`<option value="${d.id}">${d.emoji} ${d.name}</option>`).join('');
  if(defs.length)sel.value=defs[defs.length-1].id;
}
function cumSelection(){
  const defs=topicDefs();
  if(!defs.length)return{ids:[],label:'',tag:''};
  if(cumKind==='topic'){
    const sel=document.getElementById('cumTopicSel').value;
    const idx=defs.findIndex(d=>d.id===sel);
    if(idx<0)return{ids:[],label:'',tag:''};
    return{ids:defs.slice(0,idx+1).map(d=>d.id),label:tr('הכנה כוללת עד הנושא: '+defs[idx].name,HUB_CFG.math.en.upTo(defs[idx].name)),tag:'topic_'+defs[idx].id};
  }
  const bk=BOOKLETS[curBooklet];
  const p=Math.floor(+document.getElementById('cumPage').value);
  if(!Number.isFinite(p)||p<1)return{ids:[],label:'',tag:''};
  const effP=Math.max(p,bk.minPage); // a page before the first topic still means "from the start"
  const ids=defs.filter(d=>{const r=bk.pageMap[d.id];return r&&r[0]<=effP;}).map(d=>d.id);
  return{ids,label:tr('הכנה כוללת עד עמוד '+p,`Full review up to page ${p}`),tag:'page_'+p};
}
function updateCumPreview(){
  const pv=document.getElementById('cumPreview'),btn=document.getElementById('cumStart');
  if(!pv||!btn)return;
  if(!topicDefs().length){pv.innerHTML=tr('<span style="color:#e05252">אין עדיין נושאים בחוברת זו.</span>','<span style="color:#e05252">There are no topics in this booklet yet.</span>');btn.disabled=true;return;}
  if(cumKind==='page'&&document.getElementById('cumPage').value===''){
    pv.innerHTML=tr('<span style="color:#8a97a8">הקלידו עמוד — וכאן יופיעו כל הנושאים מתחילת החוברת עד אליו.</span>','<span style="color:#8a97a8">Type a page — all the topics from the start of the booklet up to it will show up here.</span>');btn.disabled=true;return;
  }
  const {ids}=cumSelection();
  if(!ids.length){pv.innerHTML=tr('<span style="color:#e05252">הבחירה לא מכסה אף נושא עדיין.</span>',`<span style="color:#e05252">This choice doesn't cover any topic yet.</span>`);btn.disabled=true;return;}
  btn.disabled=false;
  pv.innerHTML=tr('<b>ההכנה תכלול את הנושאים:</b><br>','<b>The review will include these topics:</b><br>')+ids.map(id=>{
    const d=findTopicDef(id);
    return `${d.emoji} ${d.name}`;
  }).join('<br>');
}
function startCumSession(){
  const {ids,label,tag}=cumSelection();
  if(!ids.length){updateCumPreview();return;}
  selectCum(ids,label,tag);
}
const TRAIN_TIP=tr(`<li>🌱 <b>אימון הרמות:</b> 8 רמות, מאות שאלות (בעיות מילוליות ותרגילים). כל תשובה נכונה = כוכב ⭐, <b>5 כוכבים</b> מעלים רמה, ו־<b>3 נכונות ברצף</b> מעלות רמה מיד! 🚀 טעות מאפסת רק את הרצף — הרמה <b>אף פעם לא יורדת</b>.</li>`,`<li>🌱 <b>Level training:</b> 8 levels, hundreds of questions (word problems and exercises). Every correct answer = a star ⭐, <b>5 stars</b> move you up a level, and <b>3 correct in a row</b> move you up right away! 🚀 A mistake only resets the streak — your level <b>never goes down</b>.</li>`);
function renderParentTips(){
  let html;
  if(session.kind==='topic'){html=TIPS[session.id]||'';}
  else{
    html=session.topicIds.map(id=>{
      const d=findTopicDef(id);
      return `<div style="font-weight:800;margin:10px 0 2px">${d.emoji} ${d.name}</div>`+(TIPS[id]||'');
    }).join('');
  }
  document.getElementById('parentsTips').innerHTML=html+'<ul>'+TRAIN_TIP+'</ul>';
  document.getElementById('parentsBox').style.display='block';
}

// ================= training mode =================
const PRAISE=[tr('כל הכבוד! 🎉','Great job! 🎉'),tr('נכון מאוד! ⭐','Exactly right! ⭐'),tr('מעולה! 💪','Excellent! 💪'),tr('איזה יופי! 🌟','Wonderful! 🌟'),tr('תשובה נכונה! 👏','Correct answer! 👏')];
const OOPS=[tr('לא נורא, קורה! 💚','No worries, it happens! 💚'),tr('טעות קטנה — בואו נלמד ממנה 🌱',"A small mistake — let's learn from it 🌱"),tr('כמעט! שווה לקרוא שוב את ההסבר 💡','Almost! Read the explanation again 💡')];
const PROG={};
let S=null;
function loadTopicProgress(){
  const k=sessKey();
  if(!PROG[k])PROG[k]={level:0,streak:0,stars:0,correct:0,answered:0,mastered:0,introSeen:0};
  S=PROG[k];
}
let lvlCount=[0,0,0,0,0,0,0,0],tLocked=false,tCurrent=null;
// ---- topic picker ----
function renderTopicGrid(){
  const g=document.getElementById('topicGrid');
  const defs=topicDefs();
  if(!defs.length){
    g.innerHTML=tr(`<div class="card center" style="grid-column:1/-1">
      <div style="font-size:36px">📗</div>
      <div style="font-weight:800;margin:6px 0">${BOOKLETS[curBooklet].label} — בבנייה</div>
      <div style="color:#5a6b7d">כדי לבנות את מאגר השאלות של חוברת זו באותו אופן בדיוק,<br>צריך את רשימת הנושאים מתוכן העניינים של החוברת (ואם אפשר — גם טווחי עמודים לכל נושא).</div>
    </div>`,`<div class="card center" style="grid-column:1/-1">
      <div style="font-size:36px">📗</div>
      <div style="font-weight:800;margin:6px 0">${BOOKLETS[curBooklet].label} — coming soon</div>
      <div style="color:#5a6b7d">To build this booklet's question bank the same way,<br>we need the list of topics from the booklet's table of contents (and, if possible, the page range of each topic).</div>
    </div>`);
    return;
  }
  g.innerHTML=defs.map(d=>{
    const total=getBank(d.id).reduce((s,l)=>s+l.length,0);
    return tr(`<button type="button" class="tcard" onclick="selectTopic('${d.id}')">
      <div class="em">${d.emoji}</div><div class="nm">${d.name}</div>
      <div class="ds">${d.desc}</div><div class="ct">${total} שאלות · ${NUM_LEVELS} רמות</div></button>`,`<button type="button" class="tcard" onclick="selectTopic('${d.id}')">
      <div class="em">${d.emoji}</div><div class="nm">${d.name}</div>
      <div class="ds">${d.desc}</div><div class="ct">${total} questions · ${NUM_LEVELS} levels</div></button>`);
  }).join('');
}
function showTopics(){
  document.getElementById('topicPane').style.display='block';
  document.getElementById('mainPane').style.display='none';
  document.getElementById('parentsBox').style.display='none';
  syncBookletChrome();
  renderTopicGrid();
  fillCumTopics();
  window.scrollTo({top:0,behavior:'smooth'});
}
function selectTopic(id){startSession({kind:'topic',id});}
function selectPages(from,to){startSession({kind:'pages',from,to,topicIds:topicsForPages(from,to),label:tr(`עמודים ${from}–${to}`,`Pages ${from}–${to}`)});}
function selectCum(ids,label,tag){startSession({kind:'cum',topicIds:ids,label,tag});}
if(HUB_CFG.math.ready)HUB_CFG.math.ready();
function startSession(s){if(HUB_CFG.math.onSession)HUB_CFG.math.onSession();
  s.booklet=curBooklet;
  session=s;
  loadTopicProgress();
  lvlCount=[0,0,0,0,0,0,0,0];tLocked=false;tCurrent=null;tLike=null;tAdj=0;tRun=0;
  document.getElementById('topicPane').style.display='none';
  document.getElementById('mainPane').style.display='block';
  const d=curDef();
  document.getElementById('curTopicName').textContent=d.emoji+' '+d.name;
  document.getElementById('backBtn').textContent=s.kind==='topic'?tr('← לכל הנושאים','← All topics'):tr('← לבחירה מחדש','← Choose again');
  document.getElementById('tIntroTitle').textContent=tr('ברוכים הבאים לאימון '+d.name+'!',HUB_CFG.math.en.intro(d.name));
  document.getElementById('tIntroMaster').innerHTML=tr(`🏆 יש <b>${NUM_LEVELS} רמות</b>, ובסוף מחכה התואר <b>״אלוף ${d.name}״</b>!`,`🏆 There are <b>${NUM_LEVELS} levels</b>, and at the end the title <b>"Champion of ${d.name}"</b> is waiting for you!`);
  document.getElementById('tMasteryTitle').textContent=tr('אלוף '+d.name+'!',HUB_CFG.math.en.champ(d.name));
  renderParentTips();
  newTest();
  showTrain();
}
let mathLoadedFor=null;
function mathProfKey(){
  try{
    const base=window.hubProfileBase;
    if(base){
      const r=JSON.parse(localStorage.getItem(base+':profiles')||'null');
      if(r&&r.active)return 'mathProgV1:'+base+':'+r.active;
    }
  }catch(e){}
  return 'mathProgV1:solo';
}
function loadS(){
  if(window.hubGuest)return;
  try{
    const k=mathProfKey();if(mathLoadedFor===k)return;
    const raw=localStorage.getItem(k);if(!raw)return;
    const d=JSON.parse(raw);if(!d||typeof d!=='object')return;
    for(const x in PROG)delete PROG[x];
    for(const x in d)PROG[x]=d[x];
    mathLoadedFor=k;
  }catch(e){}
}
function saveS(){
  if(window.hubGuest)return;
  try{const k=mathProfKey();localStorage.setItem(k,JSON.stringify(PROG));mathLoadedFor=k;}catch(e){}
}
function shuffled(n){const a=[];for(let i=0;i<n;i++)a.push(i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
// ---- בחירת שאלה בלי חזרות ----
// mSeen = {נושא: {שאלה: מתי הוצגה, בשניות}}, לכל ילד. עד 29/12/2026 הבחירה התחילה מחדש בכל כניסה לנושא, ולכן אותן שאלות חזרו.
const MSEEN_MAX=240;
let mSeen={},mSeenFor=null,mUsed={},mUsedN=0,mLastGen='';
function mathSeenKey(){const k=mathProfKey();return window.hubGuest||!k.startsWith('mathProgV1:')||k==='mathProgV1:solo'?'':k.slice(11)+':mseen';}
function mathSeenLoad(){
  const k=mathSeenKey();if(mSeenFor===k)return;
  mSeenFor=k;mSeen={};mUsed={};mLastGen='';
  if(k)try{const d=JSON.parse(localStorage.getItem(k)||'null');if(d&&typeof d==='object'&&!Array.isArray(d))mSeen=d;}catch(e){}
}
function mathHash(q){const t=qkey(q);let h=5381;for(let i=0;i<t.length;i++)h=((h*33)^t.charCodeAt(i))>>>0;return h.toString(36);}
function mathSeenAt(q){mathSeenLoad();return (mSeen[q.topic]||{})[mathHash(q)]||0;}
function mathStem(q){return q.topic+'|'+q.gen+'|'+q.text.replace(/<[^>]*>/g,'').replace(/[\d.,]+/g,'#');}
function mathMark(qs){
  mathSeenLoad();const now=Math.floor(Date.now()/1000);
  for(const q of qs){
    const t=mSeen[q.topic]=mSeen[q.topic]||{};t[mathHash(q)]=now;
    const ks=Object.keys(t);if(ks.length>MSEEN_MAX)ks.sort((a,b)=>t[a]-t[b]).slice(0,ks.length-MSEEN_MAX).forEach(k=>delete t[k]);
    mUsed[q.gen+'|'+q.kind]=mUsed[mathStem(q)]=++mUsedN;mLastGen=q.gen;
  }
  if(mSeenFor)try{localStorage.setItem(mSeenFor,JSON.stringify(mSeen));}catch(e){}
}
// קודם שאלות שלא הוצגו (וכשנגמרו, השליש שהוצג הכי מזמן). מתוכן: לא אותו סוג פעמיים ברצף, ואז הניסוח שלא היה הכי הרבה זמן
function mathPick(cands){
  if(!cands.length)return null;
  let c=shuffled(cands.length).map(i=>cands[i]);
  const fresh=c.filter(q=>!mathSeenAt(q));
  if(fresh.length)c=fresh;
  else{const at=new Map(c.map(q=>[q,mathSeenAt(q)]));c.sort((a,b)=>at.get(a)-at.get(b));c=c.slice(0,Math.ceil(c.length/3));}
  const other=c.filter(q=>q.gen!==mLastGen);if(other.length)c=other;
  const used=q=>mUsed[q.gen+'|'+q.kind]||0,forms=[...new Set(c.map(used))].sort((a,b)=>a-b),top=forms[Math.floor(forms.length/2)];
  c=c.filter(q=>used(q)<=top);
  return c.reduce((m,q)=>(mUsed[mathStem(q)]||0)<(mUsed[mathStem(m)]||0)?q:m,c[0]);
}
function drawQ(level){return mathPick(curBank()[level]);}
function renderStatus(){
  const L=LEVELS[S.level];
  document.getElementById('tLevel').innerHTML=tr(`רמה ${S.level+1} מתוך ${LEVELS.length} · <b>${L.e} ${L.n}</b>`,`Level ${S.level+1} of ${LEVELS.length} · <b>${L.e} ${L.n}</b>`);
  document.getElementById('tStars').innerHTML=LEVELS.map((l,i)=>`<span class="st${i<=S.level?' on':''}">★</span>`).join('');
  document.getElementById('tDots').innerHTML=[0,1,2].map(i=>`<span class="dot${i<S.streak?' on':''}"></span>`).join('');
  document.getElementById('tProgStars').innerHTML=[0,1,2,3,4].map(i=>i<S.stars?'⭐':'☆').join('');
  document.getElementById('tTotal').textContent=tr(`נכונות בסך הכל: ${S.correct} ✅`,`Total correct: ${S.correct} ✅`);
}
function hubReducedMotion(){try{return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
function confetti(n){if(hubReducedMotion())return;
  const em=['🎉','⭐','🎊','✨','🌟','💪'];
  for(let i=0;i<n;i++){
    const s=document.createElement('span');s.className='confetti';
    s.textContent=em[i%em.length];
    s.style.left=(Math.random()*100)+'vw';
    s.style.animationDuration=(2+Math.random()*2)+'s';
    s.style.animationDelay=(Math.random()*0.8)+'s';
    s.style.fontSize=(20+Math.random()*24)+'px';
    document.body.appendChild(s);
    setTimeout(()=>{if(s.parentNode)s.parentNode.removeChild(s);},4500);
  }
}
// טעות ראשונה: עוד ניסיון, ו"מה הטעות שלי?" למי שרוצה. לכוכבים ולרצף נחשב רק הניסיון הראשון
let tTry=0,tLike=null;
// קושי שמתאים את עצמו: tAdj = כמה רמות מעל או מתחת לרמה השמורה (S.level), רק עד סוף התרגול. שתיים נכונות ברצף מעלות, טעות מורידה.
let tAdj=0,tRun=0;
function trainLevel(){return Math.max(0,Math.min(NUM_LEVELS-1,S.level+tAdj));}
function trainTryAgain(btn,pick){
  const q=tCurrent,M=x=>dispMath(E(x),q),e=document.getElementById('tExp'),like=curBank()[q.level].filter(x=>x.gen===q.gen&&x.text!==q.text&&x.explain);
  tTry=1;btn.classList.add('wrong');btn.disabled=true;e.style.display='block';e.innerHTML='<b>'+tr('עוד לא. נסו שוב.','Not yet. Try again.')+'</b><div></div>';
  if(window.Play&&Play.help)Play.help(e.lastChild,{text:q.text,pick,ans:q.answer,
    example:()=>{const x=mathPick(like);if(x)mathMark([x]);return x&&{q:'<div>'+M(x.text)+'</div>',steps:[M(x.explain)]};},
    out:()=>{const w=[...document.querySelectorAll('#tQ .opt')].filter(x=>!x.disabled&&optVal(x)!==q.answer);if(w.length<2)return false;w[0].disabled=true;w[0].style.opacity=.35;return true;}});
}
function trainLike(q){ // תרגיל דומה, קודם רמה אחת פחות, ואם אין כזה, באותה רמה. מה שהוצג בחצי השעה האחרונה לא חוזר
  const old=Date.now()/1000-1800,pools=[q.level-1,q.level].map(L=>(curBank()[L]||[]).filter(x=>x.gen===q.gen&&x.text!==q.text));
  for(const ok of [x=>!mathSeenAt(x),x=>mathSeenAt(x)<old])for(const c of pools){const l=c.filter(ok);if(l.length){tLike=mathPick(l);tLike._next=1;return;}}
}
function nextTrainQ(){
  tLocked=false;tTry=0;
  const again=tLike&&tLike._next,easier=again&&tCurrent&&tLike.level<tCurrent.level;if(again)delete tLike._next;
  const q=again?tLike:drawQ(trainLevel()),lv=q.level;tCurrent=q;mathMark([q]);lvlCount[lv]++;
  document.getElementById('tNext').style.display='none';
  const box=document.getElementById('tQ'),L=LEVELS[lv];
  const qhead='<div class="qnum">'+tr(`${L.e} רמה ${lv+1}: ${L.n} · שאלה ${lvlCount[lv]} ברמה${again?(easier?' · 🔁 שאלה דומה, קצת יותר קלה':' · 🔁 שאלה דומה, בלי רמז'):''}`,`${L.e} Level ${lv+1}: ${L.n} · ${HUB_CFG.math.en.q} ${lvlCount[lv]} in this level${again?(easier?' · 🔁 a similar one, a bit easier':' · 🔁 a similar one, no hint'):''}`)+`</div><div class="qtext">${dispMath(q.text,q)}</div>${dispMath(q.viz||'',q)}`;
  if(q.widget){renderTpWidget(box,qhead,q);}
  else{
    box.innerHTML=`<div class="card">${qhead}`+
      `<div class="opts">${q.options.map(o=>`<button type="button" class="opt"${optAttr(o)}>${optHtml(o,q)}</button>`).join('')}</div>`+
      `<div class="explain" id="tExp"></div></div>`;
    const btns=box.querySelectorAll('.opt');
    btns.forEach(b=>b.addEventListener('click',()=>onTrainAnswer(b)));
  }
  renderStatus();
}
let tpPaint=[];
function renderTpWidget(box,qhead,q){
  const w=q.widget;
  tpPaint=new Array(w.cells).fill(null);
  const picker=w.parts.length>1?`<div class="tppick">${w.parts.map((p,i)=>`<button type="button" class="tppickbtn${i===0?' sel':''}" data-c="${p.color}">🖍️ ${p.label}</button>`).join('')}</div>`:'';
  let cells='';
  for(let i=0;i<w.cells;i++)cells+=tr(`<button type="button" class="tpcell" data-i="${i}" aria-label="משבצת ${i+1}"></button>`,`<button type="button" class="tpcell" data-i="${i}" aria-label="Square ${i+1}"></button>`);
  box.innerHTML=tr(`<div class="card">${qhead}${picker}<div class="tpgrid" style="width:${w.cols*46}px">${cells}</div><div class="tpcount" id="tpCount"></div><button type="button" class="btn-primary" id="tpCheck">בדיקה ✓</button><div class="explain" id="tExp"></div></div>`,`<div class="card">${qhead}${picker}<div class="tpgrid" style="width:${w.cols*46}px">${cells}</div><div class="tpcount" id="tpCount"></div><button type="button" class="btn-primary" id="tpCheck">Check ✓</button><div class="explain" id="tExp"></div></div>`);
  let sel=w.parts[0].color;
  const countEl=document.getElementById('tpCount');
  const refresh=()=>{
    const c={};for(const p of tpPaint)if(p)c[p]=(c[p]||0)+1;
    countEl.textContent=w.parts.length>1
      ?tr(`כחול: ${c.blue||0} · אדום: ${c.red||0}`,`Blue: ${c.blue||0} · Red: ${c.red||0}`)
      :tr(`צבעת ${c.blue||0} מתוך ${w.cells} משבצות`,`You colored ${c.blue||0} of ${w.cells} squares`);
  };
  box.querySelectorAll('.tppickbtn').forEach(b=>b.addEventListener('click',()=>{
    sel=b.dataset.c;
    box.querySelectorAll('.tppickbtn').forEach(x=>x.classList.toggle('sel',x===b));
  }));
  box.querySelectorAll('.tpcell').forEach(cell=>cell.addEventListener('click',()=>{
    const i=+cell.dataset.i,cur=tpPaint[i];
    const next=w.parts.length===1?(cur?null:'blue'):(cur===sel?null:sel);
    tpPaint[i]=next;
    cell.classList.remove('on-blue','on-red');
    if(next)cell.classList.add('on-'+next);
    refresh();
  }));
  document.getElementById('tpCheck').addEventListener('click',onWidgetCheck);
  refresh();
}
function onWidgetCheck(){
  if(tLocked)return;tLocked=true;
  const q=tCurrent;
  const box=document.getElementById('tQ');
  box.querySelectorAll('.tpcell,.tppickbtn,#tpCheck').forEach(x=>x.disabled=true);
  finishTrainAnswer(tpWidgetOk(q.widget,tpPaint),q,null);
}
function onTrainAnswer(btn){
  if(tLocked)return;const v=optVal(btn),right=v===tCurrent.answer;
  if(!right&&!tTry&&tCurrent.options.length>2)return trainTryAgain(btn,v);
  tLocked=true;finishTrainAnswer(right&&!tTry,tCurrent,btn,right);
}
function finishTrainAnswer(ok,q,btn,fixed){
  const easy=q.level<S.level; // תרגיל קל יותר אחרי טעות: נותן כוכב ולא נחשב לרצף. בלי הכוכב, מי שטועה מדי פעם נשאר באותה רמה בלי סוף (29/12/2026)
  if(ok){if(++tRun>=2){tRun=0;tAdj=Math.min(tAdj+1,NUM_LEVELS-1-S.level);}}else{tRun=0;tAdj=Math.max(tAdj-1,-2,-S.level);if(!q.widget)trainLike(q);}
  if(window.hubReviewed&&!q.widget)hubReviewed('m:'+q.topic,q.gen+'.'+q.level,ok);
  S.answered++;
  if(window.Play)Play.answer(ok,true);
  if(window.hubMathAnswered)window.hubMathAnswered();
  const box=document.getElementById('tQ');
  const btns=box.querySelectorAll('.opt');
  btns.forEach(x=>{x.disabled=true;if(optVal(x)===q.answer)x.classList.add('right');});
  const e=document.getElementById('tExp');e.style.display='block';
  if(ok){
    S.correct++;S.stars++;if(!easy)S.streak++;
    if(btn)btn.classList.add('right');
    if(S.streak>=3||S.stars>=5){
      const fast=S.streak>=3;
      S.streak=0;S.stars=0;
      if(S.level<NUM_LEVELS-1){
        S.level++;tAdj=0;tRun=0;
        saveS();renderStatus();
        celebrateLevelUp(fast);
        return;
      }
      saveS();renderStatus();
      if(!S.mastered){S.mastered=1;saveS();showMastery();}
      else{const pr=pick(PRAISE);e.innerHTML=tr(`✅ <b>${pr}</b> אתה כבר אלוף ${curDef().name} — ממשיכים להתאמן! 🏆<br>${dispMath(q.explain,q)}`,`✅ <b>${pr}</b> ${HUB_CFG.math.en.already(curDef().name)} 🏆<br>${dispMath(E(q.explain),q)}`);
        document.getElementById('tNext').style.display='inline-block';}
      return;
    }
    let extra='';
    if(S.streak===2&&!easy)extra=tr('<br>🔥 עוד תשובה נכונה אחת ועולים רמה!','<br>🔥 One more correct answer and you move up a level!');
    else if(S.stars===4)extra=tr('<br>⭐ עוד כוכב אחד ועולים רמה!','<br>⭐ One more star and you move up a level!');
    else if(easy)extra=tr('<br>🌱 מתחזקים, וגם כאן קיבלת כוכב ⭐','<br>🌱 Getting stronger, and you got a star here too ⭐');
    e.innerHTML=`✅ <b>${pick(PRAISE)}</b>${extra}<br>${dispMath(q.explain,q)}`;
  }else{
    S.streak=0;
    if(btn&&!fixed)btn.classList.add('wrong');
    if(fixed)e.innerHTML=tr(`🌱 <b>תיקנתם לבד! ככה לומדים.</b><br>${dispMath(q.explain,q)}`,`🌱 <b>You fixed it yourself!</b><br>${dispMath(E(q.explain),q)}`);
    else{const oo=pick(OOPS);e.innerHTML=tr(`❌ <b>${oo}</b> התשובה הנכונה: <b>${dispMath(q.answer,q)}</b>.<br>${dispMath(q.explain,q)}`,`❌ <b>${oo}</b> The correct answer: <b>${dispMath(E(q.answer),q)}</b>.<br>${dispMath(E(q.explain),q)}`);}
  }
  saveS();renderStatus();
  document.getElementById('tNext').style.display='inline-block';
}
function celebrateLevelUp(fast){
  const c=document.getElementById('celebrate'),L=LEVELS[S.level];
  document.getElementById('celebEmoji').textContent=fast?'🔥':'⭐';
  document.getElementById('celebText').innerHTML=tr(`עלית לרמה ${S.level+1}!<br>${fast?'רצף מטורף של 3 נכונות! 🔥':'אספת 5 כוכבים! ⭐'}<br>${L.e} ${L.n} ${L.e}`,`You reached level ${S.level+1}!<br>${fast?'An amazing streak of 3 correct answers! 🔥':'You collected 5 stars! ⭐'}<br>${L.e} ${L.n} ${L.e}`);
  c.style.display='flex';
  confetti(45);
  document.getElementById('celebBtn').onclick=()=>{c.style.display='none';nextTrainQ();};
}
function showMastery(){
  document.getElementById('tMain').style.display='none';
  const m=document.getElementById('tMastery');m.style.display='block';
  const acc=S.answered?Math.round(S.correct/S.answered*100):0;
  const scopeTxt=session.kind==='topic'?tr('בנושא '+curDef().name,HUB_CFG.math.en.scope(curDef().name)):(session.kind==='pages'?tr('בטווח '+curDef().name,`in ${curDef().name}`):tr('ב'+curDef().name,`in ${curDef().name}`));
  document.getElementById('tMasteryMsg').textContent=tr(`סיימת את כל ${NUM_LEVELS} הרמות ${scopeTxt}! 🎉`,`You finished all ${NUM_LEVELS} levels ${scopeTxt}! 🎉`);
  document.getElementById('masteryStats').innerHTML=tr(`ענית נכון על <b>${S.correct}</b> שאלות מתוך ${S.answered} (${acc}% הצלחה).`,`You answered <b>${S.correct}</b> questions correctly out of ${S.answered} (${acc}% success).`);
  confetti(70);
  m.scrollIntoView({behavior:hubReducedMotion()?'auto':'smooth'});
}
function continueTraining(){
  document.getElementById('tMastery').style.display='none';
  document.getElementById('tMain').style.display='block';
  nextTrainQ();
}
function enterTrain(){
  document.getElementById('tMastery').style.display='none';
  if(!S.introSeen){
    document.getElementById('tIntro').style.display='block';
    document.getElementById('tMain').style.display='none';
  }else if(!tCurrent){
    startTrain();
  }else{
    document.getElementById('tIntro').style.display='none';
    document.getElementById('tMain').style.display='block';
  }
}
function acceptIntro(){S.introSeen=1;saveS();startTrain();}
function showIntroAgain(){
  document.getElementById('tMain').style.display='none';
  document.getElementById('tMastery').style.display='none';
  document.getElementById('tIntro').style.display='block';
}
function startTrain(){
  document.getElementById('tIntro').style.display='none';
  document.getElementById('tMastery').style.display='none';
  document.getElementById('tMain').style.display='block';
  renderStatus();nextTrainQ();
}
function resetProgress(){
  const k=sessKey();
  PROG[k]={level:0,streak:0,stars:0,correct:0,answered:0,mastered:0,introSeen:0};
  S=PROG[k];
  saveS();
  lvlCount=[0,0,0,0,0,0,0,0];tCurrent=null;
  document.getElementById('tMastery').style.display='none';
  showTrain();
  alert(session.kind==='topic'?tr('ההתקדמות בנושא אופסה 🌱 מתחילים מהתחלה!','Your progress in this topic was reset 🌱 Starting over!'):tr('ההתקדמות בטווח העמודים אופסה 🌱 מתחילים מהתחלה!','Your progress for this page range was reset 🌱 Starting over!'));
}

// ================= classic test mode: 10 HARD questions (top levels only) =================
let questions=[], chosen=[];
const TEST_EXCLUDE=new Set(['tMissingValue','dcMissing','avMissingValue','tpColor']); // no unknowns in tests (his rule)
const lastTestKeys={}; // topicId -> qkeys of the previous test (never repeat a test)
function newTest(){
  const bank=curBank();
  // hard pool: the two top levels only; fall back one level if thin
  // (missing-value / unknown questions are training-only, never in tests)
  let pool=bank[NUM_LEVELS-2].concat(bank[NUM_LEVELS-1]).filter(q=>!TEST_EXCLUDE.has(q.gen));
  if(pool.length<12)pool=pool.concat(bank[NUM_LEVELS-3].filter(q=>!TEST_EXCLUDE.has(q.gen)));
  const once=new Set();pool=pool.filter(q=>!once.has(qkey(q))&&once.add(qkey(q)));
  const prev=new Set(lastTestKeys[sessKey()]||[]);
  let cands=pool.filter(q=>!prev.has(qkey(q)));
  if(cands.length<10)cands=pool.slice(); // reuse only if the pool is exhausted
  const order=shuffled(cands.length),picked=[],genCount={},stems=new Set(),at=cands.map(mathSeenAt);order.sort((a,b)=>at[a]-at[b]); // קודם שאלות שעוד לא הוצגו
  const nGens=new Set(cands.map(q=>q.gen||'?')).size;
  const genCap=Math.max(2,Math.ceil(10/Math.max(1,nGens))); // even spread: no generator dominates
  for(const i of order){
    if(picked.length>=10)break;
    const q=cands[i],g=q.gen||'?';
    if((genCount[g]||0)>=genCap||stems.has(mathStem(q)))continue; // כל ניסוח פעם אחת, ומשלימים רק אם חסר
    stems.add(mathStem(q));
    genCount[g]=(genCount[g]||0)+1;
    picked.push(q);
  }
  for(const i of order){ // safety fill (shouldn't trigger)
    if(picked.length>=10)break;
    const q=cands[i];
    if(picked.indexOf(q)<0)picked.push(q);
  }
  questions=picked;
  lastTestKeys[sessKey()]=picked.map(qkey);
  chosen=new Array(questions.length).fill(null);
  const box=document.getElementById('quiz'); box.innerHTML='';
  questions.forEach((q,i)=>{
    const card=document.createElement('div'); card.className='card';
    card.innerHTML=tr(`<div class="qnum">שאלה ${i+1} מתוך ${questions.length}</div><div class="qtext">${dispMath(q.text,q)}</div>${dispMath(q.viz||'',q)}
      <div class="opts">${q.options.map(o=>`<div class="opt" data-q="${i}" data-v="${o}">${optHtml(o,q)}</div>`).join('')}</div>
      <div class="explain" id="exp${i}"></div>`,`<div class="qnum">Question ${i+1} of ${questions.length}</div><div class="qtext">${dispMath(q.text,q)}</div>${dispMath(q.viz||'',q)}<div class="opts">${q.options.map(o=>`<div class="opt" data-q="${i}" data-v="${o}">${optHtml(o,q)}</div>`).join('')}</div><div class="explain" id="exp${i}"></div>`);
    box.appendChild(card);
  });
  const quizBox=document.getElementById('quiz');
  quizBox.querySelectorAll('.opt').forEach(el=>el.addEventListener('click',()=>{
    const qi=+el.dataset.q;
    if(document.getElementById('result').style.display!=='none')return;
    chosen[qi]=el.dataset.v;
    quizBox.querySelectorAll(`.opt[data-q="${qi}"]`).forEach(x=>x.classList.toggle('sel',x===el));
    updateBar();
  }));
  document.getElementById('result').style.display='none';
  document.getElementById('submitBtn').disabled=true;
  updateBar();
  window.scrollTo({top:0,behavior:'smooth'});
}
function updateBar(){
  const done=chosen.filter(x=>x!==null).length;
  document.getElementById('counter').textContent=tr(`ענית על ${done} מתוך ${questions.length} שאלות`,`You answered ${done} of ${questions.length} questions`);
  document.getElementById('pfill').style.width=(done/questions.length*100)+'%';
  document.getElementById('submitBtn').disabled = done<questions.length;
}
function grade(){
  mathMark(questions);
  let score=0;
  questions.forEach((q,i)=>{
    const ok = chosen[i]===q.answer; if(ok)score+=10;
    if(window.hubReviewed)hubReviewed('m:'+q.topic,q.gen+'.'+q.level,ok);
    document.getElementById('quiz').querySelectorAll(`.opt[data-q="${i}"]`).forEach(x=>{
      if(x.dataset.v===q.answer)x.classList.add('right');
      else if(x.dataset.v===chosen[i])x.classList.add('wrong');
    });
    const e=document.getElementById('exp'+i);
    e.style.display='block';
    e.innerHTML=(ok?tr('✅ <b>נכון!</b> ','✅ <b>Correct!</b> '):tr('❌ <b>לא נכון.</b> התשובה הנכונה: <b>'+dispMath(q.answer,q)+'</b>. ',`❌ <b>Not correct.</b> The correct answer: <b>${dispMath(E(q.answer),q)}</b>. `))+dispMath(q.explain,q);
  });
  document.getElementById('scoreNum').textContent=score+' / 100';
  document.getElementById('scoreMsg').textContent =
    score===100?tr('מושלם! 🏆 הגעת לרמה הכי גבוהה','Perfect! 🏆 You reached the highest level') :
    score>=80?tr('מצוין! 💪 כמעט שם','Excellent! 💪 Almost there') :
    score>=60?tr('יפה! 👍 עוד קצת תרגול וזה נסגר',"Nice! 👍 A little more practice and you've got it") :
    score>=40?tr('התחלה טובה — קראו את ההסברים ונסו מבחן חדש 🌱','A good start — read the explanations and try a new test 🌱') :
    tr('לא נורא — ההסברים ליד כל שאלה הם בדיוק בשביל זה. נסו שוב! 🌱',"No worries — that's exactly what the explanations next to each question are for. Try again! 🌱");
  const r=document.getElementById('result'); r.style.display='block';
  r.scrollIntoView({behavior:hubReducedMotion()?'auto':'smooth'});
  if(window.hubMathTestDone)window.hubMathTestDone();
}

// ================= tabs + init =================
function shareApp(){
  const d=curDef();
  const url=HUB_CFG.url; // canonical public link (GitHub Pages project path, open to everyone)
  const text=tr(`בואו נתאמן על ${d.name}! 🧮 מתמטיקה לכיתה ${HUB_CFG.letter} — ${NUM_LEVELS} רמות ומאות שאלות`,`Let's practice ${d.name}! ${HUB_CFG.math.en.share} ${NUM_LEVELS} levels and hundreds of questions`);
  if(navigator.share){ // native share sheet — the user picks WhatsApp / mail / anything
    navigator.share({title:tr('🧮 מתמטיקה לכיתה '+HUB_CFG.letter,HUB_CFG.math.en.title),text,url}).catch(()=>showSharePanel(text,url));
  } else { showSharePanel(text,url); }
}
// In-page share panel: pure DOM, so a click ALWAYS produces a visible result —
// even inside sandboxed previews where popups/clipboard/share are blocked.
function showSharePanel(text,url){
  let p=document.getElementById('sharePanel');
  if(!p){
    p=document.createElement('div');p.id='sharePanel';
    p.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99;background:#fff;border-top:3px solid #ffd166;border-radius:18px 18px 0 0;box-shadow:0 -6px 30px rgba(20,30,50,.25);padding:16px;direction:rtl;max-width:640px;margin:0 auto';
    if(HUB_CFG.math.en.ltr)p.style.direction='ltr';
    document.body.appendChild(p);
  }
  const wa='https://wa.me/?text='+encodeURIComponent(text+'\n'+url);
  const mail='mailto:?subject='+encodeURIComponent(tr('🧮 מתמטיקה לכיתה '+HUB_CFG.letter,HUB_CFG.math.en.title))+'&body='+encodeURIComponent(text+'\n'+url);
  p.innerHTML=tr(`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🔗 שיתוף הערכה</b>
  <button class="btn-ghost" aria-label="סגירת חלונית השיתוף" onclick="document.getElementById('sharePanel').style.display='none'" style="border-radius:50%;width:40px;height:40px;padding:0;min-height:40px">✖</button></div>
  <div style="display:flex;gap:8px;margin:12px 0"><input id="shareUrlBox" readonly value="${url}" style="flex:1;padding:10px;border:2px solid #dfe6ef;border-radius:10px;font-size:14px;direction:ltr;text-align:left;min-width:0">
  <button class="btn-primary" onclick="copyShareLink()">📋 העתק</button></div>
  <div id="shareMsg" style="min-height:20px;color:#2e7d32;font-weight:700"></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
  <a href="${wa}" target="_blank" rel="noopener" style="background:#25d366;color:#fff;font-weight:800;padding:10px 16px;border-radius:10px;text-decoration:none">💬 וואטסאפ</a>
  <a href="${mail}" style="background:#eef2f7;color:#22304a;font-weight:800;padding:10px 16px;border-radius:10px;text-decoration:none">✉️ מייל</a></div>`,`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🔗 Share the kit</b>
  <button class="btn-ghost" aria-label="Close the share panel" onclick="document.getElementById('sharePanel').style.display='none'" style="border-radius:50%;width:40px;height:40px;padding:0;min-height:40px">✖</button></div>
  <div style="display:flex;gap:8px;margin:12px 0"><input id="shareUrlBox" readonly value="${url}" style="flex:1;padding:10px;border:2px solid #dfe6ef;border-radius:10px;font-size:14px;direction:ltr;text-align:left;min-width:0">
  <button class="btn-primary" onclick="copyShareLink()">📋 Copy</button></div>
  <div id="shareMsg" style="min-height:20px;color:#2e7d32;font-weight:700"></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
  <a href="${wa}" target="_blank" rel="noopener" style="background:#25d366;color:#fff;font-weight:800;padding:10px 16px;border-radius:10px;text-decoration:none">💬 WhatsApp</a>
  <a href="${mail}" style="background:#eef2f7;color:#22304a;font-weight:800;padding:10px 16px;border-radius:10px;text-decoration:none">✉️ Email</a></div>`);
  p.style.display='block';
}
function copyShareLink(){
  const box=document.getElementById('shareUrlBox'),msg=document.getElementById('shareMsg');
  const done=()=>{msg.textContent=tr('הקישור הועתק! אפשר להדביק אותו בכל מקום 📋','The link was copied! You can paste it anywhere 📋');};
  const manual=()=>{box.focus();box.select();msg.textContent=tr('סמנו את הקישור למעלה והעתיקו אותו','Select the link above and copy it');};
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(box.value).then(done).catch(()=>{try{document.execCommand('copy');done();}catch(e){manual();}});
  } else { try{document.execCommand('copy');done();}catch(e){manual();} }
}
function showTrain(){
  document.getElementById('trainPane').style.display='block';
  document.getElementById('testPane').style.display='none';
  document.getElementById('tabTrain').classList.add('active');
  document.getElementById('tabTest').classList.remove('active');
  enterTrain();
  window.scrollTo({top:0,behavior:'smooth'});
}
function showTest(){
  document.getElementById('testPane').style.display='block';
  document.getElementById('trainPane').style.display='none';
  document.getElementById('tabTest').classList.add('active');
  document.getElementById('tabTrain').classList.remove('active');
  window.scrollTo({top:0,behavior:'smooth'});
}
loadS();
showTopics();

