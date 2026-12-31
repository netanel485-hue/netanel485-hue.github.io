/* מנוע המרכזים של כיתות ב׳, ד׳ ו־ו׳: מקצועות, שאלות, סבבים, מטבעות, רמות, חיזוק, מבחן, פרופילים, אורח ומסך להורה.
   אותו קוד לכל כיתה. מה ששונה מגיע מ-window.HUB_CFG, שהדף מגדיר לפני שהקובץ נטען:
     grade, letter, url   הכיתה, האות שלה והכתובת        base   תחילית מפתחות השמירה. לא משנים: זו ההתקדמות של הילדים
     subjects             המקצועות והספרים                 vocab  אילו נושאים הם אוצר מילים (זוגות והכתבה)
     daily                מציעים נושא יומי למי שעוד לא התחיל  contSubj, weekStrip, parentSwitch  מה מופיע בדף הבית ובמסך להורה
     mathNote, noRounds, lvlHint                            ניסוחים                stories  סיפורים אינטראקטיביים
     noReading            בלי האריח של הבנת הנקרא בכתיבה (reading/ מיועד לד׳ ו־ו׳)
     single               ילד אחד בלי פרופילים ובלי מסך "מי לומד?" (כיתה ב׳). נשמר כפרופיל קבוע 'me', כדי שהכול יעבוד אותו דבר
     links                אריחים של מקצועות שיושבים בתיקייה אחרת: [{id,name,sub,href}]. חשבון בתיקייה אחרת: href במקצוע עצמו
   שאר המרכז: hub-review.js (מתי כל שאלה חוזרת), hub-math.js (חשבון), hub-ui.js (צלילים, חגיגות ואפשרויות), hub.css (עיצוב).
   ההתקדמות נשמרת לכל פרופיל ב-localStorage (base + ':' + id), וחשבון ב-mathProgV1:<base>:<id>.
   בדיקות: node shared/test/hub-e2e.cjs, ולשינוי מבנה: node tools/hub-diff.cjs. */
(function(){
'use strict';
// ---------- registry ----------
const CFG=window.HUB_CFG,HUB_SUBJECTS=CFG.subjects;
// ---------- illustrations (flat, warm; inline SVG, no external assets) ----------
const HUB_ART={
  'math':'<svg class="h-art" data-art="math" viewBox="0 0 100 100" role="img" aria-label="חשבון"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><rect x="22" y="24" width="22" height="22" rx="6" fill="#F59E0B"/><text x="33" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#1E4634">3</text><circle cx="68" cy="35" r="12" fill="#2E7D4F"/><text x="68" y="40" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">7</text><path d="M46 56 L64 80 L28 80 Z" fill="#fff" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/><text x="46" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#1E4634">5</text><path d="M72 62 v12 M66 68 h12" stroke="#D97706" stroke-width="3.5" stroke-linecap="round"/></svg>',
  'torah':'<svg class="h-art" data-art="torah" viewBox="0 0 100 100" role="img" aria-label="תורה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M42 30 L45 21 L50 27 L55 21 L58 30 Z" fill="#F59E0B"/><rect x="20" y="36" width="60" height="30" rx="5" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><rect x="16" y="32" width="6" height="38" rx="3" fill="#D97706"/><rect x="78" y="32" width="6" height="38" rx="3" fill="#D97706"/><path d="M28 46 h44 M28 54 h44 M28 62 h28" stroke="#7A8B7F" stroke-width="2" stroke-linecap="round"/></svg>',
  'navi':'<svg class="h-art" data-art="navi" viewBox="0 0 100 100" role="img" aria-label="נביא"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><circle cx="70" cy="30" r="10" fill="#F59E0B"/><path d="M70 16 v4 M70 40 v4 M56 30 h4 M80 30 h4" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/><path d="M16 72 L38 44 L52 62 L64 48 L84 72 Z" fill="#2E7D4F" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 72 h72" stroke="#1E4634" stroke-width="2.5" stroke-linecap="round"/></svg>',
  'mishna':'<svg class="h-art" data-art="mishna" viewBox="0 0 100 100" role="img" aria-label="משנה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M50 34 C40 26 28 26 22 30 L22 68 C28 64 40 64 50 72 C60 64 72 64 78 68 L78 30 C72 26 60 26 50 34 Z" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 34 L50 72" stroke="#1E4634" stroke-width="2.5"/><path d="M28 40 C34 38 40 38 45 41 M28 50 C34 48 40 48 45 51 M55 41 C60 38 66 38 72 40 M55 51 C60 48 66 48 72 50" stroke="#7A8B7F" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  'halacha':'<svg class="h-art" data-art="halacha" viewBox="0 0 100 100" role="img" aria-label="הלכה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><rect x="24" y="76" width="52" height="5" rx="2.5" fill="#D97706"/><rect x="34" y="46" width="8" height="30" rx="3" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><rect x="58" y="46" width="8" height="30" rx="3" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><path d="M38 33 C34 39 34 44 38 44 C42 44 42 39 38 33 Z" fill="#F59E0B"/><path d="M62 33 C58 39 58 44 62 44 C66 44 66 39 62 33 Z" fill="#F59E0B"/><circle cx="38" cy="41" r="2" fill="#D97706"/><circle cx="62" cy="41" r="2" fill="#D97706"/></svg>',
  'hal-weekly':'<svg class="h-art" data-art="hal-weekly" viewBox="0 0 100 100" role="img" aria-label="הלכה שבועית"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M34 24 v8 M66 24 v8" stroke="#1E4634" stroke-width="3" stroke-linecap="round"/><rect x="24" y="28" width="52" height="46" rx="8" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><path d="M24 42 h52" stroke="#1E4634" stroke-width="2"/><circle cx="34" cy="53" r="2.5" fill="#2E7D4F"/><circle cx="46" cy="53" r="2.5" fill="#7A8B7F"/><circle cx="58" cy="53" r="2.5" fill="#7A8B7F"/><circle cx="34" cy="64" r="2.5" fill="#7A8B7F"/><circle cx="46" cy="64" r="2.5" fill="#7A8B7F"/><path d="M64 56 l2 4 4 .5 -3 3 .8 4 -3.8-2 -3.8 2 .8-4 -3-3 4-.5 Z" fill="#F59E0B"/></svg>',
  'tefilla':'<svg class="h-art" data-art="tefilla" viewBox="0 0 100 100" role="img" aria-label="תפילה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M32 78 V54 a18 18 0 0 1 36 0 V78 Z" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><path d="M50 44 L56 55 L44 55 Z M50 63 L44 52 L56 52 Z" fill="none" stroke="#D97706" stroke-width="2" stroke-linejoin="round"/><path d="M24 78 h52" stroke="#1E4634" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="26" r="3" fill="#F59E0B"/></svg>',
  'hebrew':'<svg class="h-art" data-art="hebrew" viewBox="0 0 100 100" role="img" aria-label="עברית"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><circle cx="34" cy="46" r="16" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><circle cx="68" cy="56" r="16" fill="#F59E0B"/><text x="34" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1E4634">א</text><text x="68" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">ב</text><circle cx="24" cy="76" r="3" fill="#2E7D4F"/><circle cx="78" cy="28" r="3" fill="#2E7D4F"/></svg>',
  'science':'<svg class="h-art" data-art="science" viewBox="0 0 100 100" role="img" aria-label="מדע"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M50 32 C50 24 46 19 40 19 C40 25 44 29 50 32 Z" fill="#2E7D4F"/><path d="M50 32 C50 24 54 19 60 19 C60 25 56 29 50 32 Z" fill="#7BAF8A"/><path d="M44 30 h12 M46 30 v16 L34 66 a6 6 0 0 0 5 9 h22 a6 6 0 0 0 5-9 L54 46 V30" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 60 h22 l3 5 a5 5 0 0 1-4 7 H40 a5 5 0 0 1-4-7 Z" fill="#2E7D4F"/><circle cx="46" cy="66" r="2" fill="#fff"/><circle cx="55" cy="68" r="1.6" fill="#fff"/></svg>',
  'history':'<svg class="h-art" data-art="history" viewBox="0 0 100 100" role="img" aria-label="היסטוריה"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><rect x="22" y="30" width="56" height="40" rx="5" fill="#FFFDF7" stroke="#1E4634" stroke-width="2.5"/><path d="M28 44 C36 38 44 50 52 44 S66 40 70 46" stroke="#D97706" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="4 3"/><circle cx="30" cy="62" r="3" fill="#2E7D4F"/><circle cx="64" cy="60" r="9" fill="#EAF4E6" stroke="#1E4634" stroke-width="2"/><path d="M64 53 L67 60 L64 67 L61 60 Z" fill="#D97706"/><circle cx="64" cy="60" r="1.5" fill="#1E4634"/></svg>',
  'english':'<svg class="h-art" data-art="english" viewBox="0 0 100 100" role="img" aria-label="אנגלית"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><text x="20" y="28" font-size="15" font-weight="800" fill="#D97706">A</text><text x="70" y="28" font-size="15" font-weight="800" fill="#2E7D4F">B</text><text x="76" y="82" font-size="15" font-weight="800" fill="#D97706">C</text><circle cx="50" cy="52" r="24" fill="#7FB3D5" stroke="#1E4634" stroke-width="2.5"/><path d="M32 44 a24 24 0 0 1 12-9 a10 10 0 0 1 5 9 a8 8 0 0 1-8 6 Z" fill="#2E7D4F"/><path d="M56 62 a24 24 0 0 0 12 3 a8 8 0 0 0 2-8 a10 10 0 0 0-9-4 Z" fill="#2E7D4F"/><ellipse cx="50" cy="52" rx="24" ry="9" fill="none" stroke="#1E4634" stroke-width="1.5"/></svg>',
};
const HUB_MASCOT='<svg class="h-mascot" data-art="mascot" viewBox="0 0 120 120" role="img" aria-label="הינשוף שלנו"><path d="M44 34 L48 22 L55 32 Z" fill="#7BAF8A" stroke="#1E4634" stroke-width="2" stroke-linejoin="round"/><path d="M65 32 L72 22 L76 34 Z" fill="#7BAF8A" stroke="#1E4634" stroke-width="2" stroke-linejoin="round"/><path d="M30 58 C16 50 12 38 20 30" fill="none" stroke="#1E4634" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="60" cy="66" rx="34" ry="36" fill="#7BAF8A" stroke="#1E4634" stroke-width="3"/><ellipse cx="60" cy="80" rx="20" ry="17" fill="#FFFDF7"/><circle cx="48" cy="52" r="11" fill="#fff" stroke="#1E4634" stroke-width="2.5"/><circle cx="72" cy="52" r="11" fill="#fff" stroke="#1E4634" stroke-width="2.5"/><circle cx="50" cy="54" r="5" fill="#1E4634"/><circle cx="74" cy="54" r="5" fill="#1E4634"/><circle cx="52" cy="52" r="1.8" fill="#fff"/><circle cx="76" cy="52" r="1.8" fill="#fff"/><path d="M56 62 L64 62 L60 69 Z" fill="#F59E0B" stroke="#1E4634" stroke-width="2" stroke-linejoin="round"/><rect x="80" y="78" width="22" height="16" rx="3" fill="#F59E0B" stroke="#1E4634" stroke-width="2"/><path d="M86 82 h10 M86 87 h10" stroke="#1E4634" stroke-width="1.8" stroke-linecap="round"/><path d="M48 102 v4 M58 102 v4 M68 102 v4" stroke="#D97706" stroke-width="3" stroke-linecap="round"/></svg>';
const HUB_ART_EMPTY='<svg class="h-art h-empty-art" data-art="empty-done" viewBox="0 0 100 100" role="img" aria-label="הכל בוצע"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><circle cx="72" cy="28" r="9" fill="#F59E0B"/><path d="M72 14 v4 M72 38 v4 M58 28 h4 M82 28 h4" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/><path d="M16 76 a34 34 0 0 1 68 0 Z" fill="#2E7D4F"/><circle cx="50" cy="50" r="16" fill="#fff" stroke="#1E4634" stroke-width="2.5"/><path d="M43 50 l5 5 l9 -10" stroke="#2E7D4F" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HUB_ART_CELEB='<svg class="h-art h-empty-art" data-art="week-done" viewBox="0 0 100 100" role="img" aria-label="היעד הושג"><circle cx="50" cy="50" r="46" fill="#EAF4E6"/><path d="M38 34 h24 v10 a12 12 0 0 1-24 0 Z" fill="#F59E0B" stroke="#1E4634" stroke-width="2.5"/><path d="M38 38 h-8 a6 6 0 0 0 6 8 M62 38 h8 a6 6 0 0 1-6 8" fill="none" stroke="#1E4634" stroke-width="2.5"/><path d="M50 66 v8 M42 78 h16" stroke="#1E4634" stroke-width="2.5" stroke-linecap="round"/><path d="M26 30 l2 4 4 .5 -3 3 .8 4 -3.8-2 -3.8 2 .8-4 -3-3 4-.5 Z" fill="#2E7D4F"/><path d="M74 26 l1.6 3.2 3.4 .5 -2.5 2.4 .6 3.4 -3.1-1.6 -3.1 1.6 .6-3.4 -2.5-2.4 3.4-.5 Z" fill="#D97706"/><circle cx="24" cy="62" r="2.5" fill="#D97706"/><circle cx="78" cy="58" r="2.5" fill="#2E7D4F"/><circle cx="70" cy="84" r="2.5" fill="#F59E0B"/></svg>';
function hubArt(id){return HUB_ART[id]||'';}
function hubArtMini(id){return hubArt(id).replace('class="h-art"','class="h-art h-art-mini"');}

const LV_NAMES={1:'🌱 מתחילים',2:'🌿 צומחים',3:'🌳 מתחזקים',4:'⭐ כוכבים',5:'🔥 מתקדמים',6:'💎 יהלומים',7:'🏆 אתגר מתקדם',8:'👑 שיא האתגר'};
function hubFamily(q){const t=q.type||'כללי';
  if(/פיסוק|כתיב/.test(t))return 'פיסוק וכתיב';
  if(/מי אמר/.test(t))return 'מי אמר למי';
  if(/מבנה/.test(t))return 'מבנה וסדר';
  if(/סדר/.test(t))return 'סדר אירועים';
  if(/זיהוי|יזכור|פרטים|דיוק|פסוק/.test(t))return 'ידע וזיהוי';
  if(/יישום/.test(t))return 'יישום';
  if(/המרה/.test(t))return 'המרה';
  if(/נרדפות|הפכים|משמעות|ביטוי|ניב/.test(t))return 'אוצר מילים';
  if(/השוואה|הבחנה/.test(t))return 'השוואה והבחנה';
  if(/התאמה|מיון|סיווג|מושגים/.test(t))return 'התאמה ומיון';
  if(/הבנה/.test(t))return 'הבנה';
  if(/הסקה|ניתוח|עומק|הערכה|סיכום|חשיבה/.test(t))return 'חשיבה והסקה';
  return t;}
// ---------- helpers ----------
function hEl(id){return document.getElementById(id);}
function hEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function hShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
function hStars(n){if(n>=8)return '<span class="st on">★</span>'.repeat(8)+' <span style="font-size:12px">שיא האתגר!</span>';let s='';for(let i=1;i<=n;i++)s+='<span class="st on">★</span>';return (s||'<span class="st">★</span>')+' <span style="font-size:12px;color:#5b6472">הבא: רמה '+(n+1)+'</span>';}
// ---------- pools ----------
const hubPools={};
function hubBuildPool(topic){
  if(hubPools[topic.id])return hubPools[topic.id];
  const byLvl={};for(let L=1;L<=8;L++)byLvl[L]=[];
  if(topic.questions){for(const q of topic.questions)if(byLvl[q.lvl]&&!q.dup&&!q.ex)byLvl[q.lvl].push(q);} // dup: כמעט זהה לשאלה אחרת, נשארת רק לחיזוק. ex: מופיעה רק במבחן לדוגמה, ואחר כך בחיזוק
  else if(topic.gens){
    const quota={1:15,2:15,3:15,4:15,5:15,6:15,7:30,8:30};const seen=new Set();
    for(let L=1;L<=8;L++){
      const fns=topic.gens.filter(g=>g.lvl===L);let att=0;
      while(byLvl[L].length<quota[L]&&att<2500&&fns.length){
        att++;const g=fns[(Math.random()*fns.length)|0];let q=null;
        try{q=g.fn();}catch(e){}
        if(!q||!Array.isArray(q.opts)||q.opts.length!==4)continue;
        const key=q.q+'|'+q.opts[q.a];
        if(seen.has(key))continue;seen.add(key);
        byLvl[L].push({lvl:L,type:q.type,q:q.q,opts:q.opts,a:q.a,exp:q.exp});
      }
    }
  }
  const all=[];for(let L=1;L<=8;L++)for(const q of byLvl[L])all.push(q);
  if(topic.questions)for(const q of topic.questions)if(q.dup||q.ex)all.push(q);
  const P={byLvl,all};hubPools[topic.id]=P;return P;
}
function hubTopicCount(topic){return hubBuildPool(topic).all.length;}
// ---------- decks: no-repeat draw until the pool cycles ----------
// מתי כל שאלה הוצגה לאחרונה (שניות), לפי נושא. נשמר לכל ילד, ומשותף לכל סוגי הסבבים:
// שאלה חוזרת רק אחרי שכל השאלות המתאימות כבר הופיעו, גם אחרי סגירת הדף.
let hubSeen={};
function hubSeenKey(){return hubProfileKey(hubActiveId)+':seen';}
function hubSeenLoad(){hubSeen={};try{hubSeen=JSON.parse(localStorage.getItem(hubSeenKey())||'null')||{};}catch(e){}}
function hubQKey(q){let h=5381;for(let i=0;i<q.q.length;i++)h=((h*33)^q.q.charCodeAt(i))>>>0;return h.toString(36);}
function hubSeenAt(t,q){return (hubSeen[t.id]||{})[hubQKey(q)]||0;}
function hubMarkSeen(t,q){
  (hubSeen[t.id]=hubSeen[t.id]||{})[hubQKey(q)]=Math.floor(Date.now()/1000);
  if(!t.questions||window.hubGuest||!hubActiveId)return; // שאלות שנוצרות במקום (חשבון) לא נשמרות
  try{const o={};for(const k in hubSeen){const f=hubFindTopic(k);if(f&&(f.topic.questions||!window.hubDataReady))o[k]=hubSeen[k];} /* מקצוע שעוד לא נטען: לא מוחקים את מה שנראה בו */localStorage.setItem(hubSeenKey(),JSON.stringify(o));}catch(e){}
}
function hubPick(t,cand,count){
  const o=hShuffle(cand).sort((a,b)=>hubSeenAt(t,a)-hubSeenAt(t,b));
  const n=o.filter(q=>!hubSeenAt(t,q)).length,pool=o.slice(0,Math.max(n,count*2));
  return hubGroupByPassage(pool,count)||o.slice(0,count);
}
function hubDraw(topic,wantLvls,count,extraExclude,top){ // top: אחרי טעות לא משלימים בשאלות מעל הרמה הזאת
  top=top||8;
  const P=hubBuildPool(topic);
  let cand=[];
  for(const L of wantLvls)for(const q of P.byLvl[L])cand.push(q);
  if(cand.length<count){ // מעט שאלות ברמה: משלימים מהרמות הקרובות, ורק עד שיש מספיק (אחרת מתחיל מקבל שאלות מרמה 8)
    const rest=[];for(let L=1;L<=top;L++)if(!wantLvls.includes(L))rest.push(L);
    rest.sort((a,b)=>Math.abs(a-wantLvls[0])-Math.abs(b-wantLvls[0]));
    for(const L of rest){if(cand.length>=count)break;for(const q of P.byLvl[L])cand.push(q);}
  }
  const ex=extraExclude||new Set(),isNew=q=>!hubSeenAt(topic,q)&&!ex.has(q.q);
  // נגמרו השאלות החדשות ברמה הזאת: קודם משלימים בחדשות מרמה סמוכה, ורק אז חוזרים על ישנות
  const fresh=cand.filter(isNew);
  if(topic.questions&&fresh.length<count){
    const near=[];for(const L of [Math.min(...wantLvls)-1,Math.max(...wantLvls)+1])if(L<=top)for(const q of P.byLvl[L]||[])if(isNew(q)&&!cand.includes(q))near.push(q);
    const add=hShuffle(near).slice(0,count-fresh.length);
    if(add.length)return hShuffle(fresh.concat(add,hubPick(topic,cand.filter(q=>!ex.has(q.q)&&!fresh.includes(q)),count-fresh.length-add.length)));
  }
  const ok=cand.filter(q=>!ex.has(q.q));
  return hubPick(topic,ok.length<count?cand:ok,count);
}
// הבנת הנקרא: סיפור אחד ועליו כמה שאלות ברצף, במקום סיפור חדש בכל שאלה.
// פועל רק כשרוב השאלות נושאות קטע (psg); אחרת מחזיר null והמשיכה רגילה.
function hubGroupByPassage(fresh,count){
  const withP=fresh.filter(q=>typeof q.psg==='string'&&q.psg);
  if(withP.length<fresh.length/2||withP.length<count)return null;
  const groups=new Map();
  for(const q of hShuffle(withP)){if(!groups.has(q.psg))groups.set(q.psg,[]);groups.get(q.psg).push(q);}
  const per=count>=8?4:3,out=[];
  for(const g of hShuffle([...groups.values()])){
    if(out.length>=count)break;
    g.sort((x,y)=>x.lvl-y.lvl);
    out.push(...g.slice(0,Math.min(per,count-out.length)));
  }
  return out.length===count?out:null;
}
function hubDrawType(topic,family,count,maxLvl){
  const P=hubBuildPool(topic);
  let cand=P.all.filter(q=>hubFamily(q)===family);
  cand.sort((a,b)=>(Math.abs(a.lvl-maxLvl))-(Math.abs(b.lvl-maxLvl)));
  return hubPick(topic,cand.filter(q=>!q.dup&&!q.ex),count);
}
let hubFocusCtx=null;
function hubStartFocus(){
  if(!hubFocusCtx)return;
  let t=null;
  for(const b of hubSubj.books){t=b.topics.find(x=>x.id===hubFocusCtx.topicId);if(t)break;}
  if(!t)return;
  const qs=hubDrawType(t,hubFocusCtx.family,10,hubFocusCtx.level);
  if(!qs.length)return;
  hubS={mode:'focus',topic:t,level:hubFocusCtx.level,qs,idx:0,correct:0,selected:-1,checked:false,answers:[],_c0:hubBank.coins,_awards:[]};
  hEl('hubQuizTitle').innerHTML=hubArtMini(hubSubj?hubSubj.id:'torah')+hEsc(t.name);
  hEl('hubQuizMode').textContent='סבב ממוקד · '+hubFocusCtx.family;
  hubShow('hubQuiz');hubRenderQ();
}
// ---------- progress (session only) ----------
const hubProg={}; // topicId -> {mastery:0..8, rounds:int, correct:int, total:int}
function hubTopicProg(id){if(!hubProg[id])hubProg[id]={mastery:0,rounds:0,correct:0,total:0};return hubProg[id];}
const hubLastTest={}; // topicId -> Set of last test question texts
// ---------- persistence: per-profile, this device only (no login, no server) ----------
window.hubProfileBase=CFG.base;
const HUB_BASE=CFG.base;
const HUB_REG_KEY=HUB_BASE+':profiles';
let hubMiss={}; // topicId -> {qtext: {n,st,due,ld}} — Leitner: stage advances on successes on DIFFERENT days
let hubLast=null; // {subj, book, topic}
let hubDays={}; // dateStr -> finished rounds that day
function hubToday(){return new Date().toISOString().slice(0,10);}
function hubDayPlusMs(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.getTime();}
let hubProfiles=[]; // [{id,name,emoji}]
let hubActiveId=null;
function hubNewId(){return 'p'+Date.now().toString(36)+Math.floor(Math.random()*46656).toString(36);}
function hubProfileKey(id){return HUB_BASE+':'+id;}
function hubMathKeyFor(pid){return 'mathProgV1:'+HUB_BASE+':'+pid;}
function hubRegLoad(){try{const r=JSON.parse(localStorage.getItem(HUB_REG_KEY)||'null');if(r&&Array.isArray(r.list)){hubProfiles=r.list;hubActiveId=r.active||null;}}catch(e){}}
function hubRegSave(){try{localStorage.setItem(HUB_REG_KEY,JSON.stringify({v:1,active:hubActiveId,list:hubProfiles}));}catch(e){}}
function hubActiveProfile(){return hubProfiles.find(p=>p.id===hubActiveId)||null;}
function hubResetState(){hubSrs={done:0,t:{}};for(const k in hubProg)delete hubProg[k];for(const k in hubLastTest)delete hubLastTest[k];hubMiss={};hubLast=null;hubDays={};hubBank={coins:0,log:[],reqs:[]};hubGoal=null;hubWk=null;}
function hubMigrateLegacy(){ // one-time: the old single key becomes the first profile, nothing lost
  try{
    if(localStorage.getItem(HUB_REG_KEY))return;
    const raw=localStorage.getItem(HUB_BASE);if(!raw)return;
    const d=JSON.parse(raw);if(!d||typeof d!=='object')return;
    const id=hubNewId();hubProfiles=[{id:id,name:'הפרופיל שלי',emoji:'👤'}];hubActiveId=id;
    localStorage.setItem(hubProfileKey(id),JSON.stringify(d));
    if(localStorage.getItem(hubProfileKey(id)))localStorage.removeItem(HUB_BASE);
    hubRegSave();
  }catch(e){}
}
function hubSave(){try{if(!hubActiveId)return;localStorage.setItem(hubProfileKey(hubActiveId),JSON.stringify({prog:hubProg,miss:hubMiss,last:hubLast,days:hubDays,bank:hubBank,goal:hubGoal,wk:hubWk}));}catch(e){}}
function hubLoad(){try{if(!hubActiveId)return;hubSeenLoad();hubSrsLoad();const d=JSON.parse(localStorage.getItem(hubProfileKey(hubActiveId))||'null');if(d){for(const k in (d.prog||{}))hubProg[k]=d.prog[k];hubMiss=d.miss||{};hubLast=d.last||null;hubDays=d.days||{};if(d.bank)hubBank=d.bank;if(d.goal)hubGoal=d.goal;if(d.wk)hubWk=d.wk;
  for(const tid in hubMiss)for(const q in hubMiss[tid]){const v=hubMiss[tid][q];if(typeof v==='number')hubMiss[tid][q]={n:v,st:0,due:0,ld:''};}}}catch(e){}}

// ---------- bank, weekly goal, parent view (v2.3) ----------
const HUB_COLORS={math:'#dc2626',torah:'#d97706',navi:'#7c3aed',mishna:'#0284c7',halacha:'#0891b2',tefilla:'#6366f1',hebrew:'#db2777',science:'#16a34a',history:'#92400e',english:'#2563eb'};
let hubBank={coins:0,log:[],reqs:[]};
let hubGoal=null;
let hubGoalPick=false;
let hubWk=null;
function hubWeekStart(ds){const d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-d.getUTCDay());return d.toISOString().slice(0,10);}
function hubWeekKey(){return hubWeekStart(hubToday());}
function hubWkReset(){const k=hubWeekKey();if(!hubWk||hubWk.key!==k)hubWk={key:k,rounds:0,grads:0,reviews:0,coins:0,mastery:[],missTop:{},bonus:false,mathDays:{},mathQ:0};}
function hubWeekDays(){const ws=hubWeekStart(hubToday());const out=[];for(let i=0;i<7;i++){const d=new Date(ws+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+i);const ds=d.toISOString().slice(0,10);out.push({ds,n:hubDays[ds]||0,future:ds>hubToday()});}return out;}
function hubActiveDays(){return hubWeekDays().filter(x=>x.n>0).length;}
function hubAward(amt,why){hubWkReset();hubBank.coins+=amt;hubWk.coins+=amt;hubBank.log.unshift({d:hubToday(),amt,why});if(hubBank.log.length>60)hubBank.log.length=60;if(hubS&&hubS._awards)hubS._awards.push({amt:amt,why:why});}
function hubMathAnswered(){
  if(window.hubGuest||!hubActiveId)return;
  try{
    hubWkReset();if(!hubWk.mathDays)hubWk.mathDays={};if(hubWk.mathQ==null)hubWk.mathQ=0;
    const td=hubToday();
    if(!hubMathDayMarked||hubMathDayMarked!==td){hubMathDayMarked=td;hubDays[td]=(hubDays[td]||0)+1;}
    hubWk.mathDays[td]=(hubWk.mathDays[td]||0)+1;hubWk.mathQ++;
    if(!hubWk.bonus&&hubActiveDays()>=4){hubWk.bonus=true;hubAward(20,'בונוס שבועי — 4 ימי למידה');}
    hubSave();
  }catch(e){}
}
function hubMathTestDone(){
  if(window.hubGuest||!hubActiveId)return;
  try{
    hubMathAnswered();
    hubWkReset();hubWk.rounds++;
    hubSave();
  }catch(e){}
}
let hubMathDayMarked=null;
function hubGoalInfo(){
  if(!hubGoal||hubGoal.wk!==hubWeekKey())return null;
  hubWkReset();const g=hubGoal;let cur=0;
  if(g.kind==='topic')cur=Math.max(0,hubTopicProg(g.topicId).mastery-g.base);
  else if(g.kind==='grads')cur=hubWk.grads;
  else if(g.kind==='rounds')cur=hubWk.rounds;
  return {g,cur,done:cur>=g.target};
}
function hubGoalSwap(){hubGoalPick=true;hubRenderHome();}
function hubGoalCancel(){hubGoalPick=false;hubRenderHome();}
function hubSetGoal(kind,topicId){
  hubGoalPick=false;hubWkReset();const wk=hubWeekKey();
  if(kind==='topic'){const f=hubFindTopic(topicId);if(!f)return;hubGoal={wk,kind,topicId,base:hubTopicProg(topicId).mastery,target:1,label:'לעלות רמה בנושא '+f.topic.name};}
  else if(kind==='grads')hubGoal={wk,kind,target:15,label:'15 שאלות שיסיימו חיזוק'};
  else hubGoal={wk,kind:'rounds',target:8,label:'8 סבבי למידה השבוע'};
  hubSave();hubRenderHome();
}
function hubReqReward(){
  if(hubBank.coins<50||hubBank.reqs.some(r=>r.st==='pending'))return;
  hubBank.reqs.unshift({d:hubToday(),st:'pending'});hubSave();hubRenderHome();
}
function hubApproveReq(i){if(window.hubGuest)return;const r=hubBank.reqs[i];if(!r||r.st!=='pending'||hubBank.coins<50)return;r.st='done';hubBank.coins-=50;hubSave();hubRenderParent();}
function hubBurst(){
  const host=hEl('hubEnd');if(!host)return;const em=['🎉','⭐','🪙','🎊','✨'];
  for(let i=0;i<22;i++){const s=document.createElement('span');s.className='h-burst';s.textContent=em[i%em.length];
    s.style.left=(8+Math.random()*84)+'%';s.style.animationDelay=(Math.random()*0.35)+'s';s.style.fontSize=(16+Math.random()*16)+'px';
    host.appendChild(s);setTimeout(()=>{try{s.remove();}catch(e){}},2400);}
}
function hubShareWeek(){
  hubWkReset();const ad=hubActiveDays();const gi=hubGoalInfo();
  const mg=hubWk.mastery.length?hubWk.mastery.join(', '):'—';
  const txt='📊 הסיכום השבועי שלי — מרכז הלמידה כיתה '+CFG.letter+'\n'
    +'• ימי למידה השבוע: '+ad+'\n• סבבים שסיימתי: '+hubWk.rounds+'\n• שאלות שסיימו חיזוק: '+hubWk.grads+'\n'
    +'• עליות רמה: '+mg+'\n• בבנק הידע: '+hubBank.coins+' מטבעות (+'+hubWk.coins+' השבוע)\n'
    +(gi?('• היעד השבועי שלי: '+gi.g.label+' — '+(gi.done?'הושג! ✔':'התקדמות '+Math.min(gi.cur,gi.g.target)+'/'+gi.g.target))+'\n':'')
    +((hubWk.mathQ||0)>0?('• חשבון השבוע: '+Object.keys(hubWk.mathDays||{}).length+' ימי חשבון · '+hubWk.mathQ+' שאלות\n'):'')
    +CFG.url;
  if(navigator.share){navigator.share({title:'הסיכום השבועי שלי',text:txt}).catch(()=>hubWeekPanel(txt));}
  else hubWeekPanel(txt);
}
function hubWeekPanel(txt){hubRenderParent();hubShow('hubParent');const p=hEl('hubWeekPanel');if(!p)return;hEl('hubWeekText').value=txt;hEl('hubWeekWa').href='https://wa.me/?text='+encodeURIComponent(txt);p.classList.remove('h-hidden');}
function hubCopyWeek(){const i=hEl('hubWeekText');i.select();i.setSelectionRange(0,9999);try{navigator.clipboard.writeText(i.value);}catch(e){try{document.execCommand('copy');}catch(e2){}}hEl('hubWeekCopyBtn').textContent='✓ הועתק';setTimeout(()=>{hEl('hubWeekCopyBtn').textContent='📋 העתקת הסיכום';},1800);}
function hubOpenMap(){hubRenderMap();hubShow('hubMap');}
function hubMathProgress(){
  const out={rows:[],pages:[]};
  try{
    if(window.hubGuest||!hubActiveId)return out;
    const raw=localStorage.getItem(hubMathKeyFor(hubActiveId));
    if(!raw)return out;
    const d=JSON.parse(raw);if(!d||typeof d!=='object')return out;
    for(const k in d){
      const v=d[k]||{};const lvl=(typeof v.level==='number'?v.level:0);
      const ans=(typeof v.answered==='number'?v.answered:0);
      let def=null;try{def=(typeof findTopicDef==='function')?findTopicDef(k):null;}catch(e){}
      if(def){out.rows.push({key:k,label:(def.emoji||'🔢')+' '+def.name,level:lvl,answered:ans,mastered:!!v.mastered});}
      else{
        let label=k;
        const pm=k.match(/^pages_(\d+)_(\d+)_(\d+)$/);
        const cm=k.match(/^cum_(\d+)_(.*)$/);
        if(pm)label='📄 לפי עמודים '+pm[2]+'–'+pm[3]+' · חוברת '+pm[1];
        else if(cm)label='🎓 הכנה כוללת · חוברת '+cm[1];
        out.pages.push({key:k,label:label,level:lvl,answered:ans,mastered:!!v.mastered});
      }
    }
  }catch(e){}
  return out;
}
function hubRenderMap(){
  let html='';
  for(const s of HUB_SUBJECTS){
    if(s.special==='math'){
      html+='<div class="h-mapsec"><div class="h-maphead">🔢 חשבון</div>';
      const md=hubMathProgress();
      if(!md.rows.length&&!md.pages.length){
        html+='<div class="center">'+HUB_ART_EMPTY+'</div><div class="h-mapnote">ההתקדמות בחשבון מתנהלת בתוך ערכת החשבון עצמה ('+CFG.mathNote+').</div><div class="h-rowbtns"><button class="btn-secondary" onclick="hubOpenMath()">פתיחת ערכת החשבון 🔢</button></div>';
      }else{
        const all=md.rows.concat(md.pages);
        for(const r of all){
          html+='<button class="h-maprow" onclick="hubOpenMath()"><span>'+hEsc(r.label)+'</span><span>'+hStars(r.level)+'</span><span class="h-mapst">'+(r.mastered?'👑 הושלם':r.answered>0?'רמה '+(r.level+1)+' מתוך 8':'לא התחיל')+'</span></button>';
        }
        if(md.pages.length)html+='<div class="h-mapnote">📄 לפי עמודים והכנה כוללת הם התקדמות נפרדת מאותו נושא — מסומנים בנפרד למעלה.</div>';
      }
      html+='</div>';continue;
    }
    html+='<div class="h-mapsec"><div class="h-maphead">'+s.emoji+' '+hEsc(s.name)+'</div>';
    for(const b of s.books)for(const t of b.topics){
      const p=hubTopicProg(t.id);
      html+='<button class="h-maprow" onclick="hubMapGo(\''+t.id+'\')"><span>'+t.emoji+' '+hEsc(t.name)+'</span><span>'+hStars(p.mastery)+'</span><span class="h-mapst">'+(p.mastery>=8?'👑 הושלם':p.mastery?'רמה '+(p.mastery+1)+' מתוך 8':'לא התחיל')+'</span></button>';
    }
    html+='</div>';
  }
  hEl('hubMapBody').innerHTML=html;
}
function hubMapGo(tid){hEl('hubSubject').classList.remove('h-prepview');const f=hubFindTopic(tid);if(!f)return;hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();hEl('hubTopicSel').value=tid;hubTopicChanged();hubShow('hubSubject');}
function hubOpenParent(){if(window.hubGuest){alert('מסך ההורה זמין רק עם פרופיל.');return;}hubRenderParent();hubShow('hubParent');}
function hubRenderParent(){
  hubWkReset();const ad=hubActiveDays();
  const profMsg=hubProfMsg;hubProfMsg='';
  const profRows=hubProfiles.map(p=>{
    let coins=0;try{const d=JSON.parse(localStorage.getItem(hubProfileKey(p.id))||'null');coins=(d&&d.bank&&d.bank.coins)||0;}catch(e){}
    return '<div class="h-typerow"><span>'+p.emoji+' '+hEsc(p.name)+(p.id===hubActiveId?' · פעיל עכשיו':'')+' · '+coins+' 🪙</span><span>'
      +'<button class="btn-secondary" onclick="hubRenameProfile(\''+p.id+'\')">✏️ שינוי שם</button>'
      +(hubProfiles.length>1?'<button class="btn-danger" onclick="hubDeleteProfile(\''+p.id+'\')">🗑️ מחיקה</button>':'')
      +'<button class="btn-secondary" onclick="hubExportProfile(\''+p.id+'\')">📤 קוד העברה</button></span></div>';
  }).join('');
  const mg=hubWk.mastery.length?hubWk.mastery.map(m=>'<div class="h-typerow"><span>🏆 '+hEsc(m)+'</span></div>').join(''):'<div class="h-ssub">עדיין לא השבוע</div>';
  let talk=null,mx=0;for(const k in hubWk.missTop)if(hubWk.missTop[k]>mx){mx=hubWk.missTop[k];talk=k;}
  const gi=hubGoalInfo();
  let progRows='';
  for(const s of HUB_SUBJECTS){
    if(s.special==='math')continue;
    for(const b of s.books||[])for(const t of b.topics){
      const p=hubProg[t.id];if(!p||(!p.rounds&&!p.mastery))continue;
      const acc=p.total?Math.round(p.correct/p.total*100):0;
      progRows+='<div class="h-typerow"><span>'+t.emoji+' '+hEsc(t.name)+'</span><span>רמה '+Math.min(8,p.mastery+1)+'/8 · '+p.rounds+' סבבים · '+acc+'% נכון</span></div>';
    }
  }
  const mdP=hubMathProgress();
  let mathRows='';
  for(const r of mdP.rows.concat(mdP.pages))mathRows+='<div class="h-typerow"><span>🔢 '+hEsc(r.label)+'</span><span>'+(r.mastered?'👑 הושלם':r.answered>0?'רמה '+(r.level+1)+'/8':'לא התחיל')+'</span></div>';
  const reqs=hubBank.reqs.map((r,i)=>'<div class="h-typerow"><span>🎁 בקשת צ׳ופר · '+r.d+'</span>'+(r.st==='pending'?'<button class="btn-secondary" onclick="hubApproveReq('+i+')">✔ אישור ומימוש (50 מטבעות)</button>':'<span>✔ מומש</span>')+'</div>').join('');
  const log=hubBank.log.slice(0,8).map(l=>'<div class="h-typerow"><span>'+hEsc(l.why)+'</span><span>+'+l.amt+' 🪙</span></div>').join('');
  hEl('hubParentBody').innerHTML=
    (CFG.single?'':'<div class="h-lab">פרופילים במכשיר הזה</div>'+profRows
    +'<div class="h-rowbtns">'+(CFG.parentSwitch?'<button class="btn-secondary" onclick="hubOpenProfiles()">👤 החלפת פרופיל / פרופיל חדש</button>':'')+'<button class="btn-secondary" onclick="hubImportPanel()">📥 ייבוא פרופיל מקוד</button></div>')
    +(profMsg?'<div class="fb good">'+hEsc(profMsg)+'</div>':'')
    +'<div id="hubProfPanel" class="h-sharebox h-hidden"></div>'
    +'<div class="h-bankcard"><div style="font-size:19px;font-weight:800">🏦 בנק הידע</div><div style="font-size:30px;font-weight:800;margin:4px 0">'+hubBank.coins+' מטבעות</div>'
    +'<div class="h-ssub">השבוע נכנסו +'+hubWk.coins+' מטבעות. מטבעות נצברים רק על למידה מאומתת: שאלה שסיימה חיזוק (+3), עליית רמה (+15), סבב אימון שהושלם (+2), סבב חיזוק או חזרת היום שהושלמו בציון 50%+ (+5), מבחן מעל 80% (+10), בונוס 4 ימי למידה בשבוע (+20). צ׳ופר אחד = 50 מטבעות, והמימוש באישורכם כאן במסך.</div></div>'
    +'<div class="h-lab">השבוע (ראשון–שבת)</div>'
    +'<div class="h-typerow"><span>ימי למידה</span><span><b>'+ad+'</b> מתוך 7</span></div>'
    +'<div class="h-typerow"><span>סבבים שהושלמו</span><span><b>'+hubWk.rounds+'</b></span></div>'
    +'<div class="h-typerow"><span>שאלות שסיימו חיזוק (נזכרו נכון גם אחרי ימים)</span><span><b>'+hubWk.grads+'</b></span></div>'
    +'<div class="h-typerow"><span>תשובות נכונות בסבבי חיזוק</span><span><b>'+hubWk.reviews+'</b></span></div>'
    +((hubWk.mathQ||0)>0?'<div class="h-typerow"><span>שאלות חשבון שנענו השבוע</span><span><b>'+hubWk.mathQ+'</b></span></div><div class="h-typerow"><span>ימי חשבון השבוע</span><span><b>'+Object.keys(hubWk.mathDays||{}).length+'</b></span></div>':'')
    +(gi?'<div class="h-typerow"><span>היעד השבועי שהוא בחר</span><span>'+hEsc(gi.g.label)+' · '+Math.min(gi.cur,gi.g.target)+'/'+gi.g.target+(gi.done?' ✔':'')+'</span></div>':'')
    +'<div class="h-lab">עליות רמה השבוע</div>'+mg
    +'<div class="h-lab">התקדמות לפי נושא (נושאים שהתחילו)</div>'
    +(progRows||('<div class="center">'+HUB_ART_EMPTY+'<div class="h-ssub">'+CFG.noRounds+'</div></div>'))
    +(mathRows?'<div class="h-lab">חשבון (מערכת החשבון)</div>'+mathRows:'')
    +'<div class="h-next">💬 לדבר עליו: '+(talk?('בנושא "'+hEsc(talk)+'" היו השבוע '+mx+' טעויות — שווה לשאול מה היה שם קשה, בלי לחץ.'):'לא נרשמו השבוע טעויות בנושא מסוים.')+'</div>'
    +(reqs?'<div class="h-lab">בקשות צ׳ופר</div>'+reqs:'')
    +(log?'<div class="h-lab">תנועות אחרונות בבנק</div>'+log:'')
    +'<div class="h-ssub" style="margin-top:10px">המידע נשמר במכשיר הזה בלבד. הילד רואה בדיוק את אותם נתונים — אין מעקב נסתר.</div>';
  // גרפים להורה (שכבת hub-parent-viz) — קריאה בלבד
  try{if(typeof window.hubParentViz==='function')window.hubParentViz({days:hubDays,prog:hubProg,miss:hubMiss,subjects:HUB_SUBJECTS,today:hubToday()});}catch(e){}
}
// ---------- profiles: picker, switch, parent management, transfer code ----------
const HUB_EMOJIS=['😊','😎','🤩','🦁','🐯','🦊','🐼','🦄','⚽','🎸','🚀','🌸'];
let hubProfEmoji='😊';
let hubProfMsg='';
function hubProfilesInit(){
  try{if(sessionStorage.getItem(HUB_BASE+':guest')){window.hubGuest=true;hubResetState();hubRenderHome();hubShow('hubHome');return;}}catch(e){}
  hubRegLoad();hubMigrateLegacy();
  if(!hubActiveProfile()&&hubProfiles.length){hubActiveId=hubProfiles[0].id;hubRegSave();}
  if(CFG.single&&!hubActiveProfile()){hubProfiles=[{id:'me',name:'',emoji:'🎒'}];hubActiveId='me';hubRegSave();}
  if(hubActiveProfile()){hubLoad();hubRenderHome();}
  else{hubRenderProfiles();hubShow('hubProfiles');}
}
function hubOpenProfiles(){hubSave();hubRenderProfiles();hubShow('hubProfiles');}
function hubProfilesHome(){if(hubActiveProfile()){hubRenderHome();hubShow('hubHome');}else{hubRenderProfiles();hubShow('hubProfiles');}}
function hubSelectProfile(id){const p=hubProfiles.find(x=>x.id===id);if(!p)return;hubActiveId=id;hubRegSave();location.reload();}
function hubEnterGuest(){try{sessionStorage.setItem(HUB_BASE+':guest','1');}catch(e){}location.reload();}
function hubExitGuest(){try{sessionStorage.removeItem(HUB_BASE+':guest');}catch(e){}window.hubGuest=false;location.reload();}
function hubSetProfEmoji(e){hubProfEmoji=e;hubRenderProfiles();}
function hubCreateProfile(){
  const inp=hEl('hubProfName');const name=(inp?inp.value.trim():'');
  if(!name){if(inp)inp.focus();return;}
  const id=hubNewId();hubProfiles.push({id:id,name:name.slice(0,20),emoji:hubProfEmoji});hubActiveId=id;hubRegSave();location.reload();
}
// ---------- מסך בית פשוט: כפתור אחד, והמערכת בוחרת מה לומדים (11/11/2026) ----------
// החזרה על מה שהגיע זמנו מופיעה מעל הכוכב, פעם ביום (hubDayHome). כאן: סבב שנעצר באמצע → הנושא האחרון → הנושא היומי (רק עם CFG.daily).
// בלי אף אחד מאלה אין כפתור: קודם הוא פתח בכיתה ו׳ נושא אקראי ולא היה ברור למה (26/12/2026).
function hubSmartPlan(){
  const rr=hubRoundPeek();
  if(rr)return {kind:'resume',label:rr._f.topic.name+' · שאלה '+(rr.idx+1)+' מתוך '+rr.qs.length};
  if(hubLast&&hubFindTopic(hubLast.topic)){const f=hubFindTopic(hubLast.topic);return {kind:'cont',label:(CFG.contSubj?f.subj.name+' · ':'')+f.topic.name};}
  if(!CFG.daily)return {kind:'none',label:'מה לומדים היום?'};
  let d=null;try{d=hubDailyTopics()[0];}catch(e){}
  return {kind:'daily',label:d?d.name:''};
}
function hubSmart(){
  const p=hubSmartPlan();
  if(p.kind==='resume')hubRoundResume();
  else if(p.kind==='cont')hubContinue();
  else if(p.kind==='daily')hubStartDaily();
}
function hubSmartCard(){
  const p=hubSmartPlan(),pr=hubActiveProfile();
  let mini='';
  if(window.hubGuest)mini+='<button onclick="hubExitGuest()">🎭 יציאה ממצב אורח</button>';
  else if(hubBank.reqs.some(r=>r.st==='pending'))mini+='<span class="h-ssub" style="align-self:center">🎁 בקשת הצ׳ופר ממתינה להורה</span>';
  else if(hubBank.coins>=50)mini+='<button onclick="hubReqReward()">🎁 בקש צ׳ופר</button>';
  // הכוכב שמעל הוא כפתור ההתחלה. כאן נשאר רק מה שהוא לא יודע: חזרה לסבב שנעצר, חיזוק ונושא אחרון
  return '<div class="hs-slim">'+(p.kind==='daily'||p.kind==='none'?'':'<button class="hs-go" onclick="hubSmart()">▶️ ממשיכים<small>'+hEsc(p.label)+'</small></button>')
    +(mini?'<div class="hs-mini">'+mini+'</div>':'')+'</div>'
    +'<div class="hs-lab">בוחרים מקצוע:</div>';
}
window.hubSmart=hubSmart;
let hubProfNewOpen=false;
function hubProfToggleNew(){hubProfNewOpen=!hubProfNewOpen;hubRenderProfiles();const i=hEl('hubProfName');if(i&&hubProfNewOpen)i.focus();}
window.hubProfToggleNew=hubProfToggleNew;
function hubRenderProfiles(){
  const body=hEl('hubProfilesBody');if(!body)return;
  const typed=(hEl('hubProfName')||{}).value||'';
  let html='';
  if(hubProfiles.length){
    html+='<div class="h-lab">בחרו מי לומד עכשיו:</div><div class="h-tgrid">';
    for(const p of hubProfiles){
      let coins=0;try{const d=JSON.parse(localStorage.getItem(hubProfileKey(p.id))||'null');coins=(d&&d.bank&&d.bank.coins)||0;}catch(e){}
      html+='<button class="h-tcard'+(p.id===hubActiveId?' h-active':'')+'" onclick="hubSelectProfile(\''+p.id+'\')"><div class="h-temoji">'+p.emoji+'</div><div class="h-tname">'+hEsc(p.name)+'</div><div class="h-ssub">'+coins+' 🪙</div></button>';
    }
    html+='</div>';
    if(hubActiveProfile())html+='<div class="h-rowbtns"><button class="btn-ghost" onclick="hubProfilesHome()">↩️ חזרה למסך הבית</button></div>';
  }
  const showNew=!hubProfiles.length||hubProfNewOpen;
  if(!showNew)html+='<button class="hs-new" onclick="hubProfToggleNew()">➕ ילד/ה נוסף/ת</button>';
  if(showNew)html+='<div class="h-lab">'+(hubProfiles.length?'ילד/ה נוסף/ת:':'איך קוראים לך?')+'</div>'
    +'<input class="h-sel" id="hubProfName" maxlength="20" placeholder="השם שלי..." autocomplete="off">'
    +'<div class="hs-emos">'+HUB_EMOJIS.map(e=>'<button class="hs-emo'+(e===hubProfEmoji?' on':'')+'" aria-label="בחירת אימוג׳י '+e+'"'+(e===hubProfEmoji?' aria-pressed="true"':'')+' onclick="hubSetProfEmoji(\''+e+'\')">'+e+'</button>').join('')+'</div>'
    +'<div class="h-rowbtns"><button class="btn-primary h-primary-full" onclick="hubCreateProfile()">▶️ מתחילים</button></div>';
  html+='<div class="hs-guest">רק להציץ בלי לשמור? <button onclick="hubEnterGuest()">כניסה כאורח</button></div>';
  body.innerHTML=html;
  const ni=hEl('hubProfName');if(ni&&typed)ni.value=typed;
}
function hubB64enc(str){const bytes=new TextEncoder().encode(str);let bin='';const CH=32768;for(let i=0;i<bytes.length;i+=CH){bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));}return btoa(bin);}
function hubB64dec(b64){const bin=atob(b64);const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes);}
function hubExportProfile(id){
  if(window.hubGuest)return;
  const p=hubProfiles.find(x=>x.id===id);if(!p)return;
  let data=null,math=null;
  try{data=JSON.parse(localStorage.getItem(hubProfileKey(id))||'null');}catch(e){}
  try{math=localStorage.getItem(hubMathKeyFor(id));}catch(e){}
  if(!data){hubProfMsg='אין נתונים שמורים לפרופיל הזה.';hubRenderParent();return;}
  const code=hubB64enc(JSON.stringify({v:1,base:HUB_BASE,name:p.name,emoji:p.emoji,data:data,math:math}));
  hubProfMsg='';
  hubRenderParent();
  const panel=hEl('hubProfPanel');if(!panel)return;
  panel.innerHTML='<div class="h-lab">קוד העברה של '+hEsc(p.name)+' — מעתיקים אותו, ובמכשיר השני מדביקים במסך להורה ← ייבוא פרופיל מקוד:</div>'
    +'<textarea id="hubProfCode" readonly rows="4" style="width:100%;padding:9px;border:1.5px solid #d7dce6;border-radius:10px;font-size:12px;font-family:inherit;direction:ltr">'+code+'</textarea>'
    +'<div class="h-rowbtns"><button class="btn-secondary" id="hubProfCopyBtn" onclick="hubCopyProfCode()">📋 העתקת הקוד</button></div>';
  panel.classList.remove('h-hidden');
}
function hubCopyProfCode(){const i=hEl('hubProfCode');if(!i)return;i.select();i.setSelectionRange(0,99999);try{navigator.clipboard.writeText(i.value);}catch(e){try{document.execCommand('copy');}catch(e2){}}const b=hEl('hubProfCopyBtn');if(b){b.textContent='✓ הועתק';setTimeout(()=>{b.textContent='📋 העתקת הקוד';},1800);}}
function hubImportPanel(){
  hubRenderParent();
  const panel=hEl('hubProfPanel');if(!panel)return;
  panel.innerHTML='<div class="h-lab">הדביקו כאן קוד העברה שהועתק ממכשיר אחר (מאותה כיתה):</div>'
    +'<textarea id="hubProfImport" rows="4" style="width:100%;padding:9px;border:1.5px solid #d7dce6;border-radius:10px;font-size:12px;font-family:inherit;direction:ltr"></textarea>'
    +'<div class="h-rowbtns"><button class="btn-primary" onclick="hubImportProfile()">📥 ייבוא כפרופיל חדש</button></div>';
  panel.classList.remove('h-hidden');
}
function hubImportProfile(){
  const i=hEl('hubProfImport');if(!i)return;const code=i.value.trim();if(!code)return;
  let pay=null;try{pay=JSON.parse(hubB64dec(code));}catch(e){}
  if(!pay||pay.v!==1||pay.base!==HUB_BASE||!pay.data||typeof pay.data.prog!=='object'){hubProfMsg='הקוד לא תקין או מכיתה אחרת — הייבוא לא בוצע.';hubRenderParent();return;}
  let name=String(pay.name||'פרופיל מיובא').slice(0,20);
  if(hubProfiles.some(p=>p.name===name))name=(name+' (מיובא)').slice(0,20);
  const id=hubNewId();hubProfiles.push({id:id,name:name,emoji:pay.emoji||'👤'});
  try{localStorage.setItem(hubProfileKey(id),JSON.stringify(pay.data));}catch(e){}
  if(pay.math){try{localStorage.setItem(hubMathKeyFor(id),pay.math);}catch(e){}}
  hubRegSave();hubProfMsg='פרופיל "'+name+'" נוסף בהצלחה ✅';hubRenderParent();
}
function hubRenameProfile(id){
  if(window.hubGuest)return;
  const p=hubProfiles.find(x=>x.id===id);if(!p)return;
  const name=prompt('שם חדש לפרופיל:',p.name);if(name===null)return;const t=name.trim();if(!t)return;
  p.name=t.slice(0,20);hubRegSave();hubRenderParent();hubRenderHome();
}
function hubDeleteProfile(id){
  if(window.hubGuest)return;
  if(hubProfiles.length<2)return;const p=hubProfiles.find(x=>x.id===id);if(!p)return;
  if(!confirm('למחוק את הפרופיל "'+p.name+'" וכל ההתקדמות שלו במכשיר הזה? אי אפשר לבטל.'))return;
  try{localStorage.removeItem(hubProfileKey(id));localStorage.removeItem(hubMathKeyFor(id));localStorage.removeItem('playV1:g'+CFG.grade+':'+id);['worldV1','questV1','dayV1','albumV1','moadimV1','reading-v1','reading-replies'].forEach(k=>localStorage.removeItem(k+':g'+CFG.grade+':'+id));localStorage.removeItem(hubProfileKey(id)+':seen');localStorage.removeItem(hubProfileKey(id)+':mseen');localStorage.removeItem(hubProfileKey(id)+':srs');if(CFG.exam)localStorage.removeItem(hubProfileKey(id)+':'+CFG.exam.id);localStorage.removeItem(hubProfileKey(id)+':story');}catch(e){}
  hubProfiles=hubProfiles.filter(x=>x.id!==id);
  if(hubActiveId===id){hubActiveId=hubProfiles.length?hubProfiles[0].id:null;}
  hubRegSave();
  if(hubActiveId)location.reload();else{hubRenderParent();}
}
function hubMissCount(tid){const m=hubMiss[tid];return m?Object.keys(m).length:0;}
// "מחר" הוא מהבוקר. קודם השוו לשעה, וילד שתרגל בבוקר לא ראה את החיזוק שהגיע זמנו (28/12/2026)
function hubMissDue(m){return !m.due||HubReview.day(m.due)<=HubReview.day(Date.now());}
function hubDueCount(tid){const m=hubMiss[tid];if(!m)return 0;let n=0;for(const q in m)if(hubMissDue(m[q]))n++;return n;}
// נושאים עם מחולל (אנגלית): לשאלות רבות אותו נוסח ("Which sentence is correct?"), והן נבנות מחדש בכל כניסה.
// לכן שם המפתח הוא הנוסח + התשובה, והשאלה עצמה נשמרת לצד הטעות (26/12/2026).
function hubMissKey(tid,q){const f=hubFindTopic(tid);return f&&f.topic.gens?q.q+'|'+q.opts[q.a]:q.q;}
function hubMissSnap(q){return {lvl:q.lvl,type:q.type,q:q.q,opts:q.opts,a:q.a,exp:q.exp};}
function hubMissQs(t){const m=hubMiss[t.id]||{};return t.gens?Object.keys(m).filter(k=>m[k].q).map(k=>m[k].q):hubBuildPool(t).all.filter(q=>m[q.q]);}
function hubMissFix(t){ // טעויות שנשמרו לפני התיקון, בלי השאלה: מחליפים בשאלה עם אותו נוסח, ומה שאי אפשר להציג יורד מהמונה
  const m=t.gens&&hubMiss[t.id];if(!m)return;
  const old=Object.keys(m).filter(k=>!m[k].q);if(!old.length)return;
  const all=hubBuildPool(t).all;
  for(const k of old){const v=m[k];delete m[k];const q=all.find(x=>x.q===k);if(q){v.q=hubMissSnap(q);m[hubMissKey(t.id,q)]=v;}}
  if(!Object.keys(m).length)delete hubMiss[t.id];
  hubSave();
}
function hubAddMiss(tid,q){if(!hubMiss[tid])hubMiss[tid]={};const k=hubMissKey(tid,q);const it=hubMiss[tid][k];const tmr=hubDayPlusMs(1);
  if(it){it.n++;it.due=Math.min(it.due||tmr,tmr);}else{hubMiss[tid][k]={n:1,st:0,due:tmr,ld:''};if(k!==q.q)hubMiss[tid][k].q=hubMissSnap(q);}}
function hubReviewSuccess(tid,qtext){const m=hubMiss[tid];if(!m||!m[qtext])return;const it=m[qtext];const td=hubToday();
  if(it.ld===td)return; // same-day repeats do not advance the stage — real spacing
  it.ld=td;it.st=(it.st||0)+1;
  if(it.st>=2){hubWkReset();hubWk.grads++;hubAward(3,'שאלה סיימה חיזוק');delete m[qtext];if(!Object.keys(m).length)delete hubMiss[tid];}
  else it.due=hubDayPlusMs(it.st===1?3:7);}
function hubReviewFail(tid,qtext){const m=hubMiss[tid];if(!m||!m[qtext])return;const it=m[qtext];it.st=0;it.ld=hubToday();it.due=hubDayPlusMs(1);}
function hubClearMiss(tid,qtext){hubReviewSuccess(tid,qtext);}
// ---------- חזרה מרווחת: כל שאלה שנענתה מקבלת מועד חזרה (28/12/2026) ----------
// הכללים ב-hub-review.js. נשמר לכל ילד ב-<base>:<id>:srs = {done: היום שבו הושלמה "חזרת היום", t: {נושא: {שאלה: מספר}}}.
// הטעויות עצמן, והמטבעות עליהן, נשארות ב-hubMiss כמו קודם. חשבון נכנס כנושא 'm:<מזהה>', וכל סוג תרגיל ברמה שלו הוא פריט אחד.
let hubSrs={done:0,t:{}};
function hubSrsKey(){return hubProfileKey(hubActiveId)+':srs';}
function hubSrsLoad(){hubSrs={done:0,t:{}};try{const d=JSON.parse(localStorage.getItem(hubSrsKey())||'null');if(d&&d.t)hubSrs={done:d.done||0,t:d.t};}catch(e){}}
function hubSrsSave(){try{if(hubActiveId&&!window.hubGuest)localStorage.setItem(hubSrsKey(),JSON.stringify(hubSrs));}catch(e){}}
function hubDayNo(){return HubReview.day(Date.now());}
// שאלות שנוצרות במקום (אנגלית) לא חוזרות באותו נוסח, ולכן מתזמנים את הסוג והרמה
function hubSrsItem(t,q){return t.gens?hubQKey({q:q.type+'|'+q.lvl}):hubQKey(q);}
function hubReviewed(tid,key,ok){
  if(window.hubGuest||!hubActiveId)return;
  const m=hubSrs.t[tid]||(hubSrs.t[tid]={}),v=HubReview.next(m[key],ok,hubDayNo());
  if(v!==m[key]){m[key]=v;hubSrsSave();}
}
// מה הגיע זמנו היום, בכל המקצועות, לפי סדר החשיבות. רק מהשמירה, בלי לבנות את מאגרי השאלות
function hubDayDue(){
  const out=[],today=hubDayNo();
  if(window.hubGuest||!hubActiveId||hubSrs.done>=today)return out;
  const add=(t,v,k,skip)=>{if(!skip&&HubReview.due(v)<=today)out.push({t,key:k,box:HubReview.box(v),due:HubReview.due(v)});};
  for(const s of HUB_SUBJECTS)for(const b of s.books||[])for(const t of b.topics){
    const m=hubMiss[t.id]||{},dup=new Set();
    for(const k in m){dup.add(hubSrsItem(t,m[k].q||{q:k}));if(hubMissDue(m[k])&&!(t.gens&&!m[k].q))out.push({t:t.id,miss:k,due:m[k].due||0});}
    const r=hubSrs.t[t.id];for(const k in r||{})add(t.id,r[k],k,dup.has(k));
  }
  for(const id in hubSrs.t)if(id.startsWith('m:')&&typeof findTopicDef==='function'&&findTopicDef(id.slice(2)))for(const k in hubSrs.t[id])add(id,hubSrs.t[id][k],k);
  return HubReview.order(out);
}
function hubDayMath(x){ // תרגיל חדש מאותו סוג ומאותה רמה, בצורה שמסך השאלות מכיר
  const id=x.t.slice(2),def=findTopicDef(id),i=x.key.lastIndexOf('.'),gen=x.key.slice(0,i),L=+x.key.slice(i+1);
  const c=(getBank(id)[L]||[]).filter(q=>q.gen===gen&&!q.widget&&q.options.length>1);if(!c.length)return null;
  const q=c[(Math.random()*c.length)|0];
  return {q:String(q.text).replace(/<[^>]+>/g,' '),opts:q.options.map(String),a:q.options.indexOf(q.answer),exp:q.explain,lvl:L+1,type:'חשבון',_m:q,_key:x.key,_topic:{id:x.t,name:def.name}};
}
function hubDayQs(){
  const out=[],psg=new Set(),pools={};
  for(const x of hubDayDue()){
    if(out.length>=HubReview.MAX)break;
    let q=null;
    if(x.t.startsWith('m:'))q=hubDayMath(x);
    else{
      const t=hubFindTopic(x.t).topic,all=(pools[x.t]=pools[x.t]||hubBuildPool(t).all);
      if(!all.length)continue; // התוכן עוד לא נטען
      if(x.miss)q=t.gens?hubMiss[x.t][x.miss].q:all.find(y=>y.q===x.miss);
      else{const c=all.filter(y=>hubSrsItem(t,y)===x.key);q=c[(Math.random()*c.length)|0];}
      if(q){
        if(q.psg!==undefined&&q.psg!==''){const k=x.t+q.psg;if(!psg.has(k)&&psg.size>=2)continue;psg.add(k);} // עד שני קטעי קריאה בחזרה אחת. השאר מחר
        q=Object.assign({},q,{_topic:t});
      }
    }
    if(q&&out.some(y=>y.q===q.q))continue;
    if(q)out.push(q);
    else if(!x.miss){hubSrs.t[x.t][x.key]=HubReview.enc(hubDayNo(),HubReview.GAP.length-1);hubSrsSave();} // השאלה ירדה מהאתר: לא מציעים אותה שוב בקרוב
  }
  const at={},k=q=>q._topic.id+(q.psg!==undefined&&q.psg!==''?'|'+q.psg:'|'+q.q); // שאלות על אותו קטע ברצף, והשאר מעורבב
  hShuffle(out).forEach((q,i)=>{if(at[k(q)]===undefined)at[k(q)]=i;q._o=at[k(q)];});
  return out.sort((a,b)=>a._o-b._o);
}
let hubDayAsked=0; // הכוכב מתחיל בחזרה פעם אחת. מי שיצא ממנה באמצע לא נשלח אליה שוב
let hubDayThen=null; // הנושא שהילד ביקש לפני החזרה, וממשיכים אליו אחריה
function hubStartDay(then){
  const qs=hubDayQs();hubDayThen=typeof then==='string'?then:null;
  if(!qs.length){hubRenderHome();return false;}
  hubSubj=null;hubDayAsked=hubDayNo();
  hubS={mode:'daily',topic:qs[0]._topic,level:1,qs,idx:0,correct:0,selected:-1,checked:false,answers:[],testTop:0,_lastPsg:-1,_psgOpen:false,_spoke:-1,_c0:hubBank.coins,_awards:[]};
  const f=hubDayThen&&hubFindTopic(hubDayThen);
  hEl('hubQuizTitle').textContent='🔁 חזרת היום';
  hEl('hubQuizMode').textContent='שאלות שכבר ענית עליהן, כדי לזכור לאורך זמן'+(f?' · אחר כך ממשיכים ל'+f.topic.name:'');
  hubShow('hubQuiz');hubRenderQ();return true;
}
function hubDayNext(){const id=hubDayThen;hubDayThen=null;if(id&&window.LEARN_GO(id))return;if(hubSmartPlan().kind==='none'){hubRenderHome();hubShow('hubHome');}else hubSmart();}
// הכרטיס בראש דף הבית, מעל הכוכב. מופיע פעם ביום, ורק כשיש מה לחזור עליו
function hubDayHome(){
  const w=hEl('hmWorld')||hEl('hubHomeTop');let b=hEl('hubDayHome');
  if(!b){b=document.createElement('button');b.type='button';b.id='hubDayHome';b.className='hx-top';b.onclick=()=>hubStartDay();w.parentNode.insertBefore(b,w);}
  const n=Math.min(HubReview.MAX,hubDayDue().length);b.classList.toggle('h-hidden',!n);if(!n)return;
  b.innerHTML='<span class="hx-em" aria-hidden="true">🔁</span><span><b>מתחילים בחזרת היום</b><small>'+(n===1?'שאלה אחת':n+' שאלות')+' ממה שכבר למדת, ואז ממשיכים לחדש</small></span><i class="hx-ar" aria-hidden="true">←</i>';
}
window.LEARN_DAY={now:()=>!!hubS&&hubS.mode==='daily'&&!hEl('hubQuiz').classList.contains('h-hidden'),due:()=>Math.min(HubReview.MAX,hubDayDue().length)}; // משימת היום בכוכב (world.js) וספירת היום (play.js)
window.hubStartDay=hubStartDay;window.hubDayNext=hubDayNext;window.hubReviewed=hubReviewed;
// ---------- navigation ----------
let hubSubj=null,hubBookIdx=0;
function hubShow(view){
  for(const v of ['hubHome','hubSubject','hubQuiz','hubEnd','hubLearn','hubCards','hubMatch','hubDict','hubType','mathWrap','hubMap','hubParent','hubProfiles']){const e=hEl(v);if(e)e.classList.add('h-hidden');}
  const t=hEl(view);if(!t)return;
  t.classList.remove('h-hidden');
  if(view==='hubHome')hEl('hubSubject').classList.remove('h-prepview');
  window.scrollTo(0,0);
}
function hubFindTopic(tid){
  for(const s of HUB_SUBJECTS){if(!s.books)continue;for(let bi=0;bi<s.books.length;bi++){const t=s.books[bi].topics.find(x=>x.id===tid);if(t)return{subj:s,bookIdx:bi,topic:t};}}
  return null;
}
function hubDailyTopics(){
  const all=[];
  for(const s of HUB_SUBJECTS){if(!s.books)continue;for(const b of s.books)for(const t of b.topics)all.push(t);}
  const seed=parseInt(new Date().toISOString().slice(0,10).replace(/-/g,''),10);
  const scored=all.map(t=>{const p=hubTopicProg(t.id);return{t,score:p.mastery*10-hubDueCount(t.id)*2-(hubMissCount(t.id)>0?3:0)-(p.rounds?0:2)};});
  scored.sort((a,b)=>a.score-b.score);
  const weak=scored.slice(0,6);
  const a=weak[seed%weak.length].t;let b=weak[(seed+2)%weak.length].t;
  if(b.id===a.id)b=weak[(seed+3)%weak.length].t;
  return [a,b];
}
function hubDailyTopic(){return hubDailyTopics()[0];}
let hubDailyOpen=false;
function hubToggleDaily(){hubDailyOpen=!hubDailyOpen;hubRenderHome();}
let hubMoreOpen=false;
function hubToggleMore(){hubMoreOpen=!hubMoreOpen;const m=hEl('hubMoreModes');if(m)m.classList.toggle('h-hidden',!hubMoreOpen);const b=hEl('hubMoreBtn');if(b)b.textContent=hubMoreOpen?'➖ פחות דרכים לתרגל':'➕ עוד דרכים לתרגל';}
function hubStartDue(){
  let best=null,bn=0;
  for(const s of HUB_SUBJECTS){if(!s.books)continue;for(const b of s.books)for(const t of b.topics){const d=hubDueCount(t.id);if(d>bn){bn=d;best=t;}}}
  if(!best)return;const f=hubFindTopic(best.id);if(!f)return;
  hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();
  hEl('hubTopicSel').value=best.id;hubTopicChanged();hubStart('review');
}
// ---------- math continuity (stage 3.2): read-only from math progress data ----------
// The math kit keeps its own progress (mathProgV1:<base>:<profile>); the hub only
// reads it here — no math storage or rules change.
function hubMathCont(){
  const md=hubMathProgress();
  const cands=md.rows.filter(r=>r.answered>0&&!r.mastered);
  if(!cands.length)return null;
  cands.sort((a,b)=>(b.level-a.level)||(b.answered-a.answered));
  return cands[0];
}
function hubMathDaily(){
  let all=[];try{all=Object.values(BOOKLETS).flatMap(b=>b.topics);}catch(e){return null;}
  if(!all.length)return null;
  const seed=parseInt(new Date().toISOString().slice(0,10).replace(/-/g,''),10);
  const md=hubMathProgress();const done=new Set(md.rows.filter(r=>r.mastered).map(r=>r.key));
  const open=all.filter(d=>!done.has(d.id));
  const pool=open.length?open:all;
  return pool[seed%pool.length];
}
function hubMathStartTopic(id){
  if(typeof selectTopic!=='function')return;
  try{
    for(const k of Object.keys(BOOKLETS)){
      if(BOOKLETS[k].topics.some(t=>t.id===id)){
        const kk=isNaN(+k)?k:+k;
        if(typeof curBooklet!=='undefined'&&curBooklet!==kk&&typeof setBooklet==='function')setBooklet(kk);
        break;
      }
    }
  }catch(e){}
  hubOpenMath();selectTopic(id);
}
function hubHomeReq(){return window.hubGuest?'':(hubBank.reqs.some(r=>r.st==='pending')?'<span class="h-ssub" style="align-self:center">🎁 בקשת הצ׳ופר ממתינה לאישור הורה</span>':(hubBank.coins>=50?'<button class="btn-ghost" onclick="hubReqReward()">🎁 בקש צ׳ופר (50 🪙)</button>':''));}
function hubHomeGuest(){return window.hubGuest?'<div style="margin-top:8px" class="h-ssub">🎭 מצב אורח — ההתקדמות, המטבעות והחשבון לא נשמרים. כדי לשמור התקדמות, צרו פרופיל. מסך להורה, סיכום שבועי ובקשת צ׳ופר זמינים רק עם פרופיל.</div>':'';}
// רצועת השבוע והיעד בדף הבית (CFG.weekStrip)
function hubWeekStrip(gi){
  const ad=hubActiveDays(),dailies=hubDailyTopics();
  return '<div class="h-weekstrip">'
    +'<div style="margin-top:6px"><span class="h-ssub">'+ad+' ימי למידה השבוע'+(ad>=4?' · הבונוס השבועי (+20) כבר נכנס ✔':' · עוד '+(4-ad)+' ימי למידה לבונוס +20')+'</span></div>'
    +((gi&&!hubGoalPick)?'<div style="margin-top:8px">🎯 היעד שלי השבוע: <b>'+hEsc(gi.g.label)+'</b><div class="h-goalbar"><div style="width:'+Math.min(100,Math.round(gi.cur/gi.g.target*100))+'%"></div></div><span class="h-ssub">'+Math.min(gi.cur,gi.g.target)+'/'+gi.g.target+(gi.done?' · הושג! 🎉':'')+'</span> <button class="btn-secondary" onclick="hubGoalSwap()">🔄 החלף יעד</button></div>'
       :'<div style="margin-top:8px"><span class="h-ssub">🎯 '+((hubGoal&&hubGoal.wk===hubWeekKey())?'בחירת יעד אחר:':'יעד לשבוע הזה:')+'</span> <span class="h-rowbtns" style="display:inline-flex;margin-top:0;vertical-align:middle">'+((hubGoal&&hubGoal.wk===hubWeekKey())?'<button class="btn-secondary" onclick="hubGoalCancel()">↩️ בלי שינוי</button>':'')+dailies.slice(0,1).map(dt=>'<button class="btn-secondary" onclick="hubSetGoal(\'topic\',\''+dt.id+'\')">לעלות רמה ב'+hEsc(dt.name)+'</button>').join('')+'<button class="btn-secondary" onclick="hubSetGoal(\'grads\')">15 שאלות שיסיימו חיזוק</button><button class="btn-secondary" onclick="hubSetGoal(\'rounds\')">8 סבבים</button></span></div>')
    +hubHomeGuest()
    +'<div class="h-rowbtns">'+(window.hubGuest?'<button class="btn-ghost" onclick="hubExitGuest()">🎭 מצב אורח · סיום וחזרה</button>':'')+hubHomeReq()
    +'</div></div>';
}
function hubRenderHome(){
  setTimeout(hubPrepHome,0); // אחרי שהמסך הוצג
  hubDayHome();
  const cont=hEl('hubHomeTop');let th='';
  var ms=hEl('hubMascot');if(ms&&!ms.innerHTML)ms.innerHTML=HUB_MASCOT;
  var fp=document.querySelector('#hubHome .h-foot-parent');if(fp)fp.classList.toggle('h-hidden',!!window.hubGuest);
  hubWkReset();
  let dueTot=0;for(const s2 of HUB_SUBJECTS){if(!s2.books)continue;for(const b2 of s2.books)for(const t2 of b2.topics)dueTot+=hubDueCount(t2.id);}
  const hasCont=!!(hubLast&&hubFindTopic(hubLast.topic));
  // 2026-11-03: home bank card removed (user: irrelevant/long); level-up goal option removed with it — chips row only.
  // 2026-11-09 redesign: continue card + quiet row; profiles entry-only (no switcher chip here);
  // map/parent moved to the top bar / home footer; weekly summary stays in the parent screen only.
  const rr=hubRoundPeek();
  if(rr){th+='<div class="h-cont">'+HUB_MASCOT.replace('h-mascot','h-mascot h-mascot-small')+'<div style="font-size:20px;font-weight:800">▶️ הסבב שלך מחכה</div><div class="h-ssub" style="margin-top:4px">'+hEsc(rr._f.topic.name)+' · שאלה '+(rr.idx+1)+' מתוך '+rr.qs.length+' · '+hEsc(rr._f.subj.name)+'</div><div class="h-rowbtns"><button class="btn-primary h-primary-full" onclick="hubRoundResume()">▶️ ממשיכים מהשאלה שעצרת בה</button></div></div>';}
  else if(hasCont){const f=hubFindTopic(hubLast.topic);const cp=hubTopicProg(f.topic.id);
    th+='<div class="h-cont">'+HUB_MASCOT.replace('h-mascot','h-mascot h-mascot-small')+'<div style="font-size:20px;font-weight:800">▶️ ממשיכים מאיפה שהפסקת</div><div class="h-ssub" style="margin-top:4px">'+hEsc(f.topic.name)+' · רמה '+Math.min(8,cp.mastery+1)+' · '+hEsc(f.subj.name)+'</div><div class="h-rowbtns"><button class="btn-primary h-primary-full" onclick="hubContinue()">▶️ המשך: '+hEsc(f.topic.name)+'</button></div></div>';}
  let quiet='<div class="h-rowbtns"><button class="btn-ghost" onclick="hubToggleDaily()">🎯 נושא יומי</button>';
  if(dueTot>0)quiet+='<button class="btn-ghost" onclick="hubStartDue()">🔁 '+dueTot+' שאלות לחיזוק היום</button>';
  if(!CFG.weekStrip)quiet+=(window.hubGuest?'<button class="btn-ghost" onclick="hubExitGuest()">🎭 מצב אורח · סיום וחזרה</button>':'')+hubHomeReq();
  quiet+='</div>';
  th+=quiet;
  if(!window.hubGuest){const toGo=Math.max(0,50-hubBank.coins);th+='<div class="h-tip">🪙 יש לך <b>'+hubBank.coins+' מטבעות</b>'+(toGo>0?' — עוד '+toGo+' מטבעות לצ׳ופר 🎁':' — אפשר לבקש צ׳ופר! 🎁')+' · איך מרוויחים: אימון +2, חיזוק +5 (מציון 50% ומעלה), מבחן מעל 80% +10, עליית רמה +15.</div>';}
  if(hubDailyOpen){const dailies=hubDailyTopics();const d0=dailies[0],d1=dailies[1];const f0=hubFindTopic(d0.id),f1=hubFindTopic(d1.id);
    th+='<div class="h-tip" style="background:#eef7ee;border-color:#9fd8ae">🎯 <b>הנושא היומי:</b> '+hEsc(d0.name)+' · '+hEsc(f0.subj.name)+' · רמה '+Math.min(8,hubTopicProg(d0.id).mastery+1)+'<div class="h-rowbtns"><button class="btn-primary" onclick="hubStartDaily(\''+d0.id+'\')">▶️ התחל אימון בנושא היומי</button></div>'
    +'<div style="margin-top:8px">📌 <b>גם כדאי היום:</b> '+hEsc(d1.name)+' · '+hEsc(f1.subj.name)+' · רמה '+Math.min(8,hubTopicProg(d1.id).mastery+1)+'</div><div class="h-rowbtns"><button class="btn-ghost" onclick="hubStartDaily(\''+d1.id+'\')">▶️ התחל אימון</button><button class="btn-ghost" onclick="hubToggleDaily()">✖️ לא עכשיו</button></div></div>';}
  const gi=hubGoalInfo();
  if(CFG.weekStrip)th+=hubWeekStrip(gi);
  if(gi&&gi.done)th+='<div class="center">'+HUB_ART_CELEB+'<div class="h-ssub">🎉 היעד השבועי הושג!</div></div>';
  if(!CFG.weekStrip)th+=hubHomeGuest();
  th=hubSmartCard()+'<div class="hs-rest">'+th+'</div>';
  cont.innerHTML=th;
  const grid=hEl('hubGrid');let html='';
  for(const s of HUB_SUBJECTS){
    if(s.special==='math'){
      const mc=hubMathCont();const md2=hubMathDaily();
      let mathExtra='';
      if(mc)mathExtra+='<div class="h-rowbtns" style="margin-top:6px"><button class="btn-primary" onclick="hubMathStartTopic(\''+mc.key+'\')">▶️ המשך בחשבון: '+hEsc(mc.label)+' · רמה '+(mc.level+1)+'</button></div>';
      if(md2)mathExtra+='<div class="h-rowbtns" style="margin-top:6px"><button class="btn-ghost" onclick="hubMathStartTopic(\''+md2.id+'\')">🎯 הנושא היומי בחשבון: '+hEsc(md2.name)+'</button></div>';
      html+='<div style="display:flex;flex-direction:column;gap:8px"><button class="h-scard" style="width:100%" onclick="hubOpenMath()">'+hubArt('math')+'<div class="h-sname">חשבון</div><div class="h-ssub">'+hEsc(s.sub)+'</div></button>'+mathExtra+'</div>';
      continue;
    }
    const books=s.books.length;
    const topics=s.books.reduce((n,b)=>n+b.topics.length,0);
    let started=0,maxLv=0;
    for(const b of s.books)for(const t of b.topics){const p=hubTopicProg(t.id);if(p.rounds||p.mastery){started++;maxLv=Math.max(maxLv,Math.min(8,p.mastery+1));}}
    const progLine=started?('התחלת '+started+' מתוך '+topics+' נושאים · רמה '+maxLv):'עדיין לא התחלת';
    html+='<button class="h-scard" onclick="hubOpenSubject(\''+s.id+'\')">'+hubArt(s.id)+'<div class="h-sname">'+hEsc(s.name)+'</div><div class="h-ssub">'+(books>1?books+' ספרים · ':'')+topics+' נושאים</div><div class="h-sprog">'+progLine+'</div></button>';
  }
  for(const l of CFG.links||[])html+='<button class="h-scard" onclick="location.href=\''+l.href+'\'">'+hubArt(l.id)+'<div class="h-sname">'+hEsc(l.name)+'</div><div class="h-ssub">'+hEsc(l.sub)+'</div></button>';
  grid.innerHTML=html;
  var tc=document.getElementById('hubTopCoins');if(tc){tc.classList.toggle('h-hidden',!!window.hubGuest);tc.textContent=window.hubGuest?'🎭 אורח':'🪙 '+hubBank.coins+'/50';}
}

function hubContinue(){
  if(!hubLast)return;const f=hubFindTopic(hubLast.topic);if(!f)return;
  hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();
  hEl('hubTopicSel').value=f.topic.id;hubTopicChanged();hubStart('train'); // stage 3.2: continue starts the training round itself
}
function hubStartDaily(tid){
  hubDailyOpen=false;
  const t=tid?hubFindTopic(tid).topic:hubDailyTopic();const f=hubFindTopic(t.id);if(!f)return;
  hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();
  hEl('hubTopicSel').value=t.id;hubTopicChanged();
  const p=hubTopicProg(t.id);
  hEl('hubLvlSel').value=String(Math.min(8,p.mastery+1));
  hubStart('train');
}
function hubOpenMath(){const m=HUB_SUBJECTS.find(s=>s.special==='math');if(m&&m.href)location.href=m.href;else hubShow('mathWrap');}
function hubCloseMath(){hubRenderHome();hubShow('hubHome');}
function hubOpenSubject(id,prep){
  hEl('hubSubject').classList.toggle('h-prepview',!!prep); // מסך ההכנה למבחן מציג רק אותה
  hubSubj=HUB_SUBJECTS.find(s=>s.id===id);hubBookIdx=0;
  hubRenderSubject();hubShow('hubSubject');
}
function hubSetBook(i){hubBookIdx=i;hubRenderSubject();}
function hubBook(){return hubSubj.books[hubBookIdx];}
function hubRenderSubject(){
  const b=hubBook();b.topics.forEach(hubMissFix);
  hEl('hubSubjTitle').textContent=hubSubj.emoji+' '+hubSubj.name;
  hEl('hubSubjBook').textContent=b.book||'';
  let any=false;for(const a of document.querySelectorAll('#subjTools a')){const on=a.dataset.s===hubSubj.id;a.classList.toggle('h-hidden',!on);any=any||on;}
  hEl('subjTools').classList.toggle('h-hidden',!any);
  const tabs=hEl('hubBookTabs');
  if(hubSubj.books.length>1){
    tabs.innerHTML=hubSubj.books.map((bk,i)=>'<button class="tab'+(i===hubBookIdx?' active':'')+'" onclick="hubSetBook('+i+')">'+hEsc(bk.book)+'</button>').join('');
    tabs.classList.remove('h-hidden');
  }else{tabs.innerHTML='';tabs.classList.add('h-hidden');}
  // topic select (kept, hidden) + visible cards grid
  const sel=hEl('hubTopicSel');
  sel.innerHTML=b.topics.map(t=>{
    const p=hubTopicProg(t.id);
    return '<option value="'+t.id+'">'+t.emoji+' '+hEsc(t.name)+(p.mastery?' · הגעת לרמה '+Math.min(8,p.mastery+1):'')+'</option>';
  }).join('');
  hEl('hubTopicGrid').innerHTML=b.topics.map(t=>{
    const p=hubTopicProg(t.id);const mc=hubMissCount(t.id);const dc=hubDueCount(t.id);
    return '<button class="h-tcard" data-tid="'+t.id+'" onclick="hubPickTopic(\''+t.id+'\')"><div class="h-temoji">'+t.emoji+'</div><div class="h-tname">'+hEsc(t.name)+'</div>'+(t.chap?'<div class="h-tchap">📖 '+hEsc(t.chap)+'</div>':'')+'<div class="h-tstars">'+hStars(p.mastery)+'</div>'+(dc?'<div class="h-tmiss">🔁 '+dc+' לחיזוק</div>':(mc?'<div class="h-tmiss">🔁 '+mc+' לחיזוק</div>':''))+'</button>';
  }).join('');
  hubRenderSum();
  hubTopicChanged();
}
function hubPickTopic(tid){hEl('hubTopicSel').value=tid;hubTopicChanged();}
function hubCurTopic(){
  const id=hEl('hubTopicSel').value;
  return hubBook().topics.find(t=>t.id===id);
}
function hubTopicChanged(){
  const t=hubCurTopic();if(!t)return;
  for(const c of hEl('hubTopicGrid').children)c.classList.toggle('h-active',c.getAttribute('data-tid')===t.id);
  hEl('hubReviewBtn').classList.toggle('h-hidden',hubMissCount(t.id)===0);
  hEl('hubReviewBtn').textContent='🔁 חיזוק — שאלות ששווה לראות שוב ('+hubMissCount(t.id)+')';
  hEl('hubLearnBtn').classList.toggle('h-hidden',!(t.learn&&t.learn.length));
  const isVocab=CFG.vocab.test(t.id);
  hEl('hubMatchBtn').classList.toggle('h-hidden',!isVocab);
  hEl('hubDictBtn').classList.toggle('h-hidden',!isVocab);
  hEl('hubTypeBtn').classList.toggle('h-hidden',!(t.id==='heb-root'||t.id==='heb-syn'));
  const p=hubTopicProg(t.id);
  hEl('hubMixedBtn').classList.toggle('h-hidden',p.mastery===0); // stage 3.1: mixed == train while mastery is 0, so it is not offered
  hEl('hubTopicDesc').textContent=t.desc||'';
  hEl('hubTopicTips').innerHTML=t.tips||'';
  hEl('hubTopicStars').innerHTML=hStars(p.mastery);
  const startLvl=Math.min(8,p.mastery+1);
  const maxL=Math.min(8,p.mastery+2);
  for(const o of hEl('hubLvlSel').options)o.disabled=(+o.value)>maxL;
  hEl('hubLvlSel').value=String(startLvl);
  hEl('hubLvlHint').textContent=maxL<8?CFG.lvlHint[0].replace('#',maxL):CFG.lvlHint[1];
  const up=hEl('hubPrepUpTo');
  up.innerHTML=hubBook().topics.map(x=>'<option value="'+x.id+'"'+(x.id===t.id?' selected':'')+'>עד וכולל: '+x.emoji+' '+hEsc(x.name)+'</option>').join('');
}
// ---------- תקציר לפי פרקים (27/12/2026): chap יושב בשלד הנושא, sum בקובץ data. נושא בלי sum לא מציג כלום ----------
// לחיצה על כרטיס נושא מתחילה אימון מיד, ולכן התקצירים של כל הנושאים מוצגים יחד מתחת לכרטיסים
function hubRenderSum(){
  const box=hEl('hubTopicSum');if(!box)return; // מרכז בלי תקצירים
  const list=hubBook().topics.filter(t=>t.sum);
  box.classList.toggle('h-hidden',!list.length);
  const pt=list.find(t=>t.prep),j=hEl('hubSumJump');j.classList.toggle('h-hidden',!pt);if(pt)j.textContent='📝 '+pt.prep.t;
  box.innerHTML=list.length?list.filter(t=>t.prep).map(hubPrepHtml).join('')+'<details class="h-sum h-sumall"><summary>📜 כל התקצירים, ותרגול לפי פרק</summary>'+list.map(hubSumHtml).join('')+'</details>':'';
}
// הכנה למבחן על כמה פרקים: לומדים לפי הפסוקים, מתרגלים, עונים בכתב, ומבחן לדוגמה (t.prep בקובץ הנתונים)
function hubPrepHtml(t){
  const m=t.prep,sec=(n,ti,html)=>'<details class="h-sum"><summary>'+n+' '+ti+'</summary>'+html+'</details>';
  const li=a=>'<section><ul>'+a.map(w=>'<li><b>'+hEsc(w[0])+'</b>: '+hEsc(w[1])+'</li>').join('')+'</ul></section>';
  const btn=(f,x)=>'<button class="btn-secondary" onclick="'+f+'">'+x+'</button>';
  return '<div class="h-prep" id="hubPrepBox"><div class="h-preph">📝 '+hEsc(m.t)+'</div><p>קודם לומדים, אחר כך מתרגלים, ובסוף עושים מבחן לדוגמה.</p>'+hubStoryBtn(t.id)
    +sec('1.','📖 לומדים את הסיפור לפי הפסוקים',m.steps.map((g,gi)=>g.rows.map((x,i)=>'<section><h3><span class="h-sumch">'+hEsc(g.h+', '+x[0])+'</span> '+hEsc(x[1])+'</h3><p>'+hEsc(x[2])+'</p><div class="h-sumbtns"><button class="btn-ghost" aria-label="הקראת '+hEsc(x[1])+'" onclick="hubPrepSpeak(\''+t.id+'\','+gi+','+i+')">🔊 הקראה</button></div></section>').join('')).join(''))
    +sec('2.','💬 מי אמר למי',li(m.who.map(w=>['"'+w[0]+'"',w[1]])))
    +sec('3.','🔑 מילים קשות',li(m.words))
    +'<div class="h-sumbtns">'+m.chs.map(i=>btn("hubChapter('"+t.id+"',"+i+")",'✍️ 4. תרגול '+hEsc(t.sum.parts[i].c))).join('')+'</div>'
    +sec('5.','✏️ שאלות לכתיבה, עם תשובות',m.open.map((x,i)=>'<section><h3>'+(i+1)+'. '+hEsc(x[0])+'</h3><details class="h-ans"><summary>קודם כותבים לבד, ואז בודקים כאן</summary><p>'+hEsc(x[1])+'</p></details></section>').join(''))
    +'<button class="btn-primary h-primary-full" onclick="hubExam(\''+t.id+'\')">6. 🎯 מבחן לדוגמה (20 שאלות חדשות)</button></div>';
}
// כפתור ההכנה למבחן בדף הבית, וקישור ישיר: #prep
function hubPrepTopic(){const s=HUB_SUBJECTS.find(x=>x.id==='navi');return s&&s.books.flatMap(b=>b.topics).find(t=>t.prep);}
function hubPast(until){const d=new Date();return !!until&&until<d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function hubPrepHome(){
  const x=CFG.exam,b=hEl('hubPrepHome');if(!b)return;
  if(x&&!hubPast(x.until)){ // מבחן עם מסך הכנה משלו קודם להכנה בנביא
    b.classList.remove('h-hidden');
    b.innerHTML='<span class="hx-em" aria-hidden="true">📝</span><span><b>'+hEsc(x.t)+'</b><small>'+hEsc(x.s)+'</small></span><i class="hx-ar" aria-hidden="true">←</i>';
    if(location.hash==='#prep'&&!hEl('hubHome').classList.contains('h-hidden')){history.replaceState(null,'',location.pathname+location.search);hubOpenExamPrep();}
    return;
  }
  const t=hubPrepTopic();if(!t){b.classList.add('h-hidden');return;}
  // עד יום המבחן (prep.until) הכפתור בראש הדף. אחרי המבחן הוא נשאר רק בתוך נביא
  b.classList.toggle('h-hidden',hubPast(t.prep.until));
  b.innerHTML='<span class="hx-em" aria-hidden="true">📝</span><span><b>'+hEsc(t.prep.t)+'</b><small>נביא · לומדים, מתרגלים ומבחן לדוגמה</small></span><i class="hx-ar" aria-hidden="true">←</i>';
  if(location.hash==='#prep'&&!hEl('hubHome').classList.contains('h-hidden')){history.replaceState(null,'',location.pathname+location.search);hubOpenPrep();}
}
// הכפתור בראש דף הבית: ההכנה של CFG.exam עד יום המבחן, ואחריו ההכנה בנביא
function hubPrepGo(){if(CFG.exam&&!hubPast(CFG.exam.until))hubOpenExamPrep();else hubOpenPrep();}
// הכנה עם מסך משלה (CFG.exam). הקבצים נטענים רק כשפותחים, וההתקדמות נשמרת לכל ילד ב-<מפתח הפרופיל>:<id>
let hubExamMem=null,hubExamBusy=false;
function hubOpenExamPrep(){
  const x=CFG.exam;if(!x||hubExamBusy)return;
  const key=()=>window.hubGuest||!hubActiveId?null:hubProfileKey(hubActiveId)+':'+x.id;
  const go=()=>window.TnufaPrep.open({until:x.until,speak:hubSpeak,
    load:()=>{const k=key();if(!k)return hubExamMem;try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}},
    save:o=>{const k=key();if(!k){hubExamMem=o;return;}try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}},
    onRound:(ok,n,test)=>{if(!key())return;const td=hubToday();hubDays[td]=(hubDays[td]||0)+1;hubWkReset();hubWk.rounds++;hubAward(test&&ok>=n*0.8?10:2,(test?'מבחן לדוגמה':'סבב הושלם')+' · '+x.t);hubSave();},
    onTopic:id=>window.LEARN_GO(id),onClose:()=>{if(!hEl('hubHome').classList.contains('h-hidden'))hubRenderHome();}});
  if(window.TnufaPrep)return go();
  hubExamBusy=true;
  x.src.reduce((p,u)=>p.then(()=>new Promise((ok,no)=>{const c=document.createElement('script');c.src=u;c.onload=ok;c.onerror=()=>{c.remove();no();};document.head.appendChild(c);})),Promise.resolve())
    .then(()=>{hubExamBusy=false;go();},()=>{hubExamBusy=false;alert('ההכנה לא נטענה. בדקו שיש חיבור לאינטרנט ונסו שוב.');});
}
function hubOpenPrep(){
  if(!hubPrepTopic())return;
  hubOpenSubject('navi',true);hEl('hubPrepBox').querySelector('details').open=true;
}
window.addEventListener('hub-data-ready',hubPrepHome);
function hubPrepSpeak(id,g,i){const f=hubFindTopic(id);const x=f&&f.topic.prep.steps[g].rows[i];if(x)hubSpeak(x[1]+'. '+x[2]);}
function hubExam(id){hubGoTopic(id);hubStart('exam');}
function hubChDraw(t,pool,n){return hubPick(t,pool.filter(q=>!q.dup&&!q.ex),n).sort((a,b)=>a.lvl-b.lvl);}
// מבחן: קודם שאלות שנכתבו רק למבחן ועוד לא הופיעו, ורק כשהן נגמרות משלימים מהשאר
function hubExDraw(t,pool,n){const ex=hubPick(t,pool.filter(q=>q.ex&&!hubSeenAt(t,q)),n);return (ex.length<n?ex.concat(hubPick(t,pool.filter(q=>!q.dup&&!ex.includes(q)),n-ex.length)):ex).sort((a,b)=>a.lvl-b.lvl);}
function hubSumHtml(t){
  const m=t.sum,say=i=>'onclick="hubSumSpeak(\''+t.id+'\','+i+')"',go=i=>'onclick="hubChapter(\''+t.id+'\','+i+')"';
  return '<details class="h-sum" data-sum="'+t.id+'"><summary>'+t.emoji+' '+hEsc(t.name)+' <span class="h-sumch">'+hEsc(t.chap||'')+'</span></summary>'
    +'<p class="h-sumbig">'+hEsc(m.big)+'</p>'
    +m.parts.map((p,i)=>'<section><h3><span class="h-sumch">'+hEsc(p.c)+'</span> '+hEsc(p.t)+'</h3><p>'+hEsc(p.b)+'</p><div class="h-sumbtns"><button class="btn-secondary" aria-label="תרגול '+hEsc(p.c)+'" '+go(i)+'>✍️ תרגול הפרק</button><button class="btn-ghost" aria-label="הקראת '+hEsc(p.c)+'" '+say(i)+'>🔊 הקראה</button></div></section>').join('')
    +'<section><h3>🔑 מילים שכדאי להכיר</h3><ul>'+m.words.map(w=>'<li><b>'+hEsc(w[0])+'</b>: '+hEsc(w[1])+'</li>').join('')+'</ul></section>'
    +'<section><h3>💡 מה לומדים מזה</h3><p>'+hEsc(m.learn)+'</p></section></details>';
}
function hubSumSpeak(id,i){const f=hubFindTopic(id);const p=f&&f.topic.sum&&f.topic.sum.parts[i];if(p)hubSpeak(p.c+'. '+p.t+'. '+p.b);}
// תרגול פרק אחד: השאלות שסומנו ב-ch (מקום הפרק ב-sum.parts), מהקל לקשה
// סיפור אינטראקטיבי לתת־נושא: הקובץ נטען רק כשפותחים. ההתקדמות נשמרת לכל ילד ב-<מפתח הפרופיל>:story
const HUB_STORIES=CFG.stories||{};
let hubStoryMem={};
function hubStoryAll(){if(window.hubGuest||!hubActiveId)return hubStoryMem;try{return JSON.parse(localStorage.getItem(hubProfileKey(hubActiveId)+':story')||'null')||{};}catch(e){return {};}}
function hubStoryDone(id){return Object.keys(hubStoryAll()[id]||{}).length;}
function hubStoryBtn(id){const st=HUB_STORIES[id];if(!st)return '';const d=hubStoryDone(id);return '<button class="h-story" data-story="'+id+'" onclick="hubOpenStory(\''+id+'\')"><span class="hx-em" aria-hidden="true">🎭</span><span><b>'+hEsc(st.t)+'</b><small>'+(d?'עשיתם '+d+' מתוך '+st.n+' סצנות':'לומדים כשפועלים בתוך הסיפור · '+st.n+' סצנות')+'</small></span><i class="hx-ar" aria-hidden="true">←</i></button>';}
function hubOpenStory(id){
  hubPickClose();
  const go=()=>window.NaviStory.open({
    load:()=>hubStoryAll()[id],
    save:o=>{const a=hubStoryAll();a[id]=o;hubStoryMem=a;if(!window.hubGuest&&hubActiveId)try{localStorage.setItem(hubProfileKey(hubActiveId)+':story',JSON.stringify(a));}catch(e){}},
    speak:hubSpeak,onChapter:i=>hubChapter(id,i),onExam:()=>hubExam(id),
    onClose:()=>document.querySelectorAll('[data-story="'+id+'"]').forEach(b=>{b.outerHTML=hubStoryBtn(id);})});
  if(window.NaviStory)return go();
  const c=document.createElement('script');c.src=HUB_STORIES[id].src;c.onload=go;c.onerror=()=>{c.remove();alert('הסיפור לא נטען. בדקו שיש חיבור לאינטרנט ונסו שוב.');};document.head.appendChild(c);
}
// לחיצה על תת־נושא שיש לו לימוד: קודם בוחרים אם לומדים או מתרגלים
function hubPickClose(){const x=document.getElementById('hubPickBox');if(x)x.remove();}
function hubPickHow(){
  const t=hubCurTopic();if(!t||!t.sum)return false;
  hubPickClose();const d=document.createElement('div');d.id='hubPickBox';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',t.name);
  d.innerHTML='<div class="h-pick"><h2>'+t.emoji+' '+hEsc(t.name)+'</h2><p>'+hEsc(t.chap||'')+'</p>'+hubStoryBtn(t.id)
    +'<button class="'+(HUB_STORIES[t.id]?'btn-secondary':'btn-primary')+'" data-do="sum">📖 קוראים את התקציר</button><button class="btn-secondary" data-do="train">✍️ עונים על שאלות</button><button class="btn-ghost" data-do="x">חזרה</button></div>';
  d.onclick=e=>{const b=e.target.closest('[data-do]'),k=b?b.dataset.do:e.target===d?'x':'';if(!k)return;hubPickClose();
    if(k==='train')hubStart('train');
    if(k==='sum'){const x=document.querySelector('#hubTopicSum [data-sum="'+t.id+'"]');if(x){x.closest('.h-sumall').open=true;x.open=true;x.scrollIntoView();}}};
  d.onkeydown=e=>{if(e.key==='Escape')hubPickClose();};
  document.body.appendChild(d);d.querySelector('button').focus();return true;
}
function hubGoTopic(id){
  const f=hubFindTopic(id);if(f&&(!hubSubj||hubCurTopic()!==f.topic)){hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();hEl('hubTopicSel').value=id;hubTopicChanged();}
}
function hubChapter(id,i){hubGoTopic(id);hubStart('chapter',i);}
// ---------- learn mode ----------
let hubL=null;
function hubOpenLearn(){
  const t=hubCurTopic();if(!t||!t.learn||!t.learn.length)return;
  const checks=[];
  for(const c of t.learn)if(c.check){
    const order=hShuffle(c.check.opts.map((o,i)=>({o,ok:i===c.check.a})));
    checks.push({q:c.check.q,opts:order.map(x=>x.o),a:order.findIndex(x=>x.ok)});
  }
  hubL={topic:t,idx:0,phase:'cards',checks:hShuffle(checks),ci:0};
  hubShow('hubLearn');hubRenderLearn();
}
function hubRenderLearn(){
  const L=hubL;const box=hEl('hubLearnCheck');box.innerHTML='';
  hEl('hubLearnTitle').innerHTML=hubArtMini(hubSubj?hubSubj.id:'torah')+hEsc(L.topic.name)+' · לימוד';
  {const lf=hubFindTopic(L.topic.id);if(lf)hEl('hubLearnCardT').style.borderColor='';}
  if(L.phase==='cards'){
    const c=L.topic.learn[L.idx];
    hEl('hubLearnCount').textContent='כרטיס '+(L.idx+1)+' מתוך '+L.topic.learn.length;
    hEl('hubLearnCardT').textContent=c.t||'';
    hEl('hubLearnBody').innerHTML=c.b||'';
    hEl('hubLearnDots').innerHTML=L.topic.learn.map((_,i)=>'<span class="h-dot'+(i===L.idx?' on':'')+'"></span>').join('');
    hEl('hubLearnPrev').classList.remove('h-hidden');hEl('hubLearnNext').classList.remove('h-hidden');
    hEl('hubLearnPrev').disabled=L.idx===0;
    const last=L.idx===L.topic.learn.length-1;
    hEl('hubLearnNext').textContent=last?(L.checks.length?'סיימתי ללמוד — לבדיקת הבנה ✍️':'סיימתי ללמוד 🎉'):'הכרטיס הבא ←';
    hEl('hubLearnDone').classList.toggle('h-hidden',!(last&&!L.checks.length));
  }else{
    const ch=L.checks[L.ci];
    hEl('hubLearnCount').textContent='בדיקת הבנה '+(L.ci+1)+' מתוך '+L.checks.length+' · לא נמדד';
    hEl('hubLearnCardT').textContent='🤔 '+ch.q;
    hEl('hubLearnBody').innerHTML='';
    hEl('hubLearnDots').innerHTML=L.checks.map((_,i)=>'<span class="h-dot'+(i===L.ci?' on':'')+'"></span>').join('');
    hEl('hubLearnPrev').classList.add('h-hidden');hEl('hubLearnNext').classList.add('h-hidden');
    hEl('hubLearnDone').classList.add('h-hidden');
    const div=document.createElement('div');div.className='h-check';
    const opts=document.createElement('div');opts.className='opts';
    ch.opts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';b.setAttribute('dir','auto');b.innerHTML='<span>'+hEsc(o)+'</span>';
      b.onclick=()=>{if(i===ch.a){b.classList.add('correct');div.insertAdjacentHTML('beforeend','<div class="fb good">✅ נכון!</div>');
        setTimeout(()=>{L.ci++;if(L.ci>=L.checks.length)hubRenderLearnDone();else hubRenderLearn();},700);}
        else{b.classList.add('wrong');b.disabled=true;}};
      opts.appendChild(b);});
    div.appendChild(opts);box.appendChild(div);
  }
  window.scrollTo(0,0);
}
function hubRenderLearnDone(){
  const L=hubL;L.phase='done';
  hEl('hubLearnCount').textContent='סיימתם את הלימוד ✓';
  hEl('hubLearnCardT').textContent='🎉 עברתם את כל בדיקות ההבנה!';
  hEl('hubLearnBody').innerHTML='<p>🗣️ לפני שממשיכים: נסו להסביר בקול רם, במשפט אחד, מה למדתם בנושא הזה — הסבר בקול נועל את החומר בזיכרון.</p><p>עכשיו בודקים שהחומר נקלט באמת — באימון קצר, או ישר במבחן.</p><p>🎈 הלימוד עצמו הוא רק לכיף — בלי מטבעות ובלי יום למידה. סיימת '+L.topic.learn.length+' כרטיסים ו־'+L.checks.length+' בדיקות הבנה.</p>';
  hEl('hubLearnCheck').innerHTML='';hEl('hubLearnDots').innerHTML='';
  hEl('hubLearnPrev').classList.add('h-hidden');hEl('hubLearnNext').classList.add('h-hidden');
  hEl('hubLearnDone').classList.remove('h-hidden');
  window.scrollTo(0,0);
}
function hubLearnNav(d){
  if(!hubL||hubL.phase!=='cards')return;
  if(d>0&&hubL.idx===hubL.topic.learn.length-1){
    if(hubL.checks.length){hubL.phase='quiz';hubL.ci=0;hubRenderLearn();}
    return;
  }
  hubL.idx=Math.max(0,Math.min(hubL.topic.learn.length-1,hubL.idx+d));
  hubRenderLearn();
}
function hubLearnSpeak(){
  if(!hubL)return;
  if(hubL.phase==='cards'){const c=hubL.topic.learn[hubL.idx];hubSpeak((c.t||'')+'. '+String(c.b||'').replace(/<[^>]+>/g,' '));}
  else if(hubL.phase==='quiz')hubSpeak(hubL.checks[hubL.ci].q);
}
function hubLearnToTrain(){hubShow('hubSubject');hubStart('train');}
function hubLearnToTest(){hubShow('hubSubject');hubStart('test');}
// ---------- sessions ----------
let hubS=null;
function hubStart(mode,ch){
  const t=hubCurTopic();if(!t)return;
  const lvl=parseInt(hEl('hubLvlSel').value,10)||1;
  let qs=[],label='',testTop=0;
  if(mode==='review'){
    const miss=hubMiss[t.id]||{};const due=q=>(miss[hubMissKey(t.id,q)]||{}).due||0;
    qs=hubMissQs(t);
    qs.sort((a,b)=>due(a)-due(b));
    qs=qs.slice(0,10);
    label='חיזוק · '+qs.length+' שאלות ששווה לראות שוב';
    if(!qs.length){hEl('hubTopicDesc').innerHTML='<div class="center">'+HUB_ART_EMPTY+'<div>🎉 אין שאלות לחיזוק — הכול הושלם!</div></div>';window.scrollTo(0,0);return;}
  }else if(mode==='train'){
    qs=hubDraw(t,[lvl],10);
    const widened=qs.some(q=>q.lvl!==lvl);
    label='אימון · רמה '+lvl+' '+LV_NAMES[lvl]+(widened?' · חלק מהשאלות מרמות סמוכות':'');
  }else if(mode==='chapter'){
    qs=hubChDraw(t,hubBuildPool(t).all.filter(q=>q.ch===ch),8);
    label='תרגול · '+t.sum.parts[ch].c+' · מהקל לקשה';
  }else if(mode==='exam'){
    const all=hubBuildPool(t).all,C=t.prep.chs;
    // 10 מכל פרק: 7 שאלות ידע והבנה (רמות 1–3) ו-3 שאלות העמקה (רמות 4–5)
    qs=C.flatMap(c=>hubExDraw(t,all.filter(q=>q.ch===c&&q.lvl<4),7).concat(hubExDraw(t,all.filter(q=>q.ch===c&&(q.lvl===4||q.lvl===5)),3)));
    label='מבחן לדוגמה · '+t.prep.t.split(': ')[1];
  }else if(mode==='mixed'){
    const m=hubTopicProg(t.id).mastery;const lo=Math.max(1,m),hi=Math.min(8,m+1);
    qs=hubDraw(t,[lo,hi],10);
    label='סבב מעורב · רמות '+lo+'–'+hi;
  }else if(mode==='test'){
    const ex=hubLastTest[t.id]||new Set();
    testTop=Math.min(8,Math.max(2,hubTopicProg(t.id).mastery+2));
    if(testTop>3){
      const band=hubDrawLevels(t,[testTop-1,testTop],8,ex);
      const lowLv=[];for(let L=1;L<=testTop-2;L++)lowLv.push(L);
      const used=new Set(band.map(q=>q.q));const exAll=new Set([...ex,...used]);
      const spot=hubDrawLevels(t,lowLv,2,exAll);
      qs=band.concat(spot);
      label='מבחן · 8 שאלות מאתגרות + 2 בדיקות בסיס';
    }else{
      qs=hubDrawLevels(t,[testTop-1,testTop],10,ex);
      label='מבחן · שאלות מאתגרות מהרמות שנפתחו ('+(testTop-1)+'–'+testTop+')';
    }
    hubLastTest[t.id]=new Set(qs.map(q=>q.q));
  }else if(mode==='prep'){
    const upTo=hEl('hubPrepUpTo').value;
    const topics=[];for(const x of hubBook().topics){topics.push(x);if(x.id===upTo)break;}
    qs=hubDrawMulti(topics,[4,5,6,7,8],15);
    label='הכנה כוללת · '+topics.length+' נושאים · רמות 4–8';
    hubS_prepTopics=topics;
  }
  if(!qs.length){hEl('hubTopicDesc').textContent='⚠️ אין עדיין שאלות במצב הזה בנושא הזה — נסו רמה אחרת או מצב אחר.';window.scrollTo(0,0);return;}
  hubS={mode,topic:t,level:lvl,base:lvl,run:0,qs,idx:0,correct:0,selected:-1,checked:false,answers:[],testTop,_lastPsg:-1,_psgOpen:false,_spoke:-1,_c0:hubBank.coins,stars:0,_awards:[]};
  hEl('hubQuizTitle').innerHTML=hubArtMini(hubSubj?hubSubj.id:'torah')+hEsc(t.name);
  hEl('hubQuizMode').textContent=label;
  hubShow('hubQuiz');hubRenderQ();
}
// ---------- המשך סבב מאיפה שהפסקת (11/11/2026) ----------
// הסבב הפעיל נשמר אחרי כל שאלה. יציאה באמצע (או סגירת הדפדפן) לא מאפסת אותו.
function hubRoundKey(){return hubProfileKey(hubActiveId)+':round';}
function hubRoundClear(){try{if(hubActiveId&&!window.hubGuest)localStorage.removeItem(hubRoundKey());}catch(e){}}
function hubRoundSave(){
  try{
    const S=hubS;if(!S||window.hubGuest||!hubActiveId||S.mode==='prep'||S.mode==='daily'||!S.topic)return;
    const next=S.checked?S.idx+1:S.idx;
    if(next>=S.qs.length){hubRoundClear();return;}
    localStorage.setItem(hubRoundKey(),JSON.stringify({v:1,ts:Date.now(),mode:S.mode,topic:S.topic.id,level:S.level,label:hEl('hubQuizMode').textContent,idx:next,correct:S.correct,stars:S.stars||0,streak:S.streak||0,base:S.base,run:S.run||0,testTop:S.testTop||0,qs:S.qs.map(q=>q.q),ans:S.answers.map(a=>[a.q.q,a.ok?1:0,a.sel])}));
  }catch(e){}
}
function hubRoundPeek(){
  try{
    if(window.hubGuest||!hubActiveId)return null;
    const d=JSON.parse(localStorage.getItem(hubRoundKey())||'null');
    if(!d||d.v!==1||!Array.isArray(d.qs)||Date.now()-d.ts>14*864e5)return null;
    const f=hubFindTopic(d.topic);if(!f)return null;
    d._f=f;return d;
  }catch(e){return null;}
}
function hubRoundResume(){
  const d=hubRoundPeek();if(!d){hubRenderHome();return;}
  const f=d._f,by=new Map(hubBuildPool(f.topic).all.map(q=>[q.q,q]));
  const qs=d.qs.map(t=>by.get(t));
  if(qs.some(q=>!q)||d.idx>=qs.length){hubRoundClear();hubRenderHome();return;} // התוכן השתנה מאז — מתחילים סבב חדש
  hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();
  try{hEl('hubTopicSel').value=f.topic.id;hubTopicChanged();}catch(e){}
  hubS={mode:d.mode,topic:f.topic,level:d.level,qs,idx:d.idx,correct:d.correct||0,selected:-1,checked:false,
    answers:(d.ans||[]).map(a=>({q:by.get(a[0])||{q:a[0],type:'',lvl:1,opts:[],a:0},topic:f.topic,ok:!!a[1],sel:a[2]})),
    testTop:d.testTop||0,_lastPsg:-1,_psgOpen:false,_spoke:-1,_c0:hubBank.coins,stars:d.stars||0,streak:d.streak||0,base:d.base||d.level,run:d.run||0,_awards:[]};
  hEl('hubQuizTitle').innerHTML=hubArtMini(hubSubj?hubSubj.id:'torah')+hEsc(f.topic.name);
  hEl('hubQuizMode').textContent=d.label||'';
  hubShow('hubQuiz');hubRenderQ();
}
window.hubRoundResume=hubRoundResume;
let hubS_prepTopics=null;
function hubDrawLevels(topic,lvls,count,ex){
  const P=hubBuildPool(topic);let cand=[];
  for(const L of lvls)for(const q of P.byLvl[L])cand.push(q);
  let fresh=cand.filter(q=>!ex.has(q.q));
  if(fresh.length<count)fresh=cand;
  if(fresh.length<count){const more=hubDraw(topic,[6,5],count-fresh.length,ex);fresh=fresh.concat(more);}
  return hubPick(topic,fresh,count).map(q=>{q._topic=topic;return q;});
}
function hubDrawMulti(topics,lvls,count){
  const per=Math.max(2,Math.round(count/topics.length));const out=[];const used=new Set();
  for(const t of topics){for(const q of hubDraw(t,lvls,per))if(!used.has(q.q)){used.add(q.q);q._topic=t;out.push(q);}}
  let i=0;while(out.length<count&&i<60){for(const q of hubDraw(topics[i%topics.length],[3,4,5,6,7,8],2))if(!used.has(q.q)){used.add(q.q);q._topic=topics[i%topics.length];out.push(q);}i++;}
  return hShuffle(out).slice(0,count);
}
function hubRenderStarsBar(){
  const el=hEl('hubStarsBar');if(!el)return;
  const S=hubS;if(!S||S.mode!=='train'){el.innerHTML='';el.classList.add('h-hidden');return;}
  el.classList.remove('h-hidden');
  const stars=S.stars||0,streak=S.streak||0;let hint='';
  if(streak===2)hint='🔥 עוד תשובה נכונה אחת ועולים רמה!';
  else if(stars===4)hint='⭐ עוד כוכב אחד ועולים רמה!';
  el.innerHTML='<span style="font-size:17px">'+'⭐'.repeat(stars)+'☆'.repeat(5-stars)+'</span> <span style="font-size:14px">· 🔥 רצף '+streak+'/3</span>'+(hint?' <span style="font-size:13px;font-weight:700">'+hint+'</span>':'');
}
function hubRenderQ(){
  const S=hubS,q=S.qs[S.idx];
  S.checked=false;hubRoundSave();hubMarkSeen(q._topic||S.topic,q);
  S.selected=-1;S.checked=false;S._justLeveledUp=null;
  hEl('hubQNum').textContent='שאלה '+(S.idx+1)+' מתוך '+S.qs.length;
  hEl('hubQBar').style.width=Math.round(S.idx/S.qs.length*100)+'%';
  hEl('hubQType').textContent=(q._topic&&/^(prep|daily)$/.test(S.mode)?'📌 '+q._topic.name+' · ':'')+(q.type||'')+' · רמה '+q.lvl;
  const qt=hEl('hubQText');if(q._m)qt.innerHTML=dispMath(q._m.text,q._m)+dispMath(q._m.viz||'',q._m);else qt.textContent=q.q;qt.setAttribute('dir',q._m?'rtl':'auto');
  const tpc=q._topic||S.topic;const psg=hEl('hubQPsg');const tg=hEl('hubPsgToggle');
  // psg יכול להיות אינדקס ל-passages של הנושא, או טקסט הקטע עצמו (כך בנויות 450 שאלות הבנת הנקרא בכיתה ד׳)
  const psgText=typeof q.psg==='string'?q.psg:(q.psg!==undefined&&tpc.passages?tpc.passages[q.psg]:'');
  if(psgText){
    psg.textContent=psgText;psg.classList.remove('h-hidden');
    const same=S._lastPsg===psgText;S._lastPsg=psgText;
    if(same&&!S._psgOpen){psg.classList.add('closed');tg.classList.remove('h-hidden');tg.textContent='📖 הצגת הקטע';}
    else{psg.classList.remove('closed');tg.classList.add('h-hidden');S._psgOpen=false;}
  }else{psg.classList.add('h-hidden');tg.classList.add('h-hidden');S._lastPsg=-1;}
  hEl('hubReportPanel').classList.add('h-hidden');
  const box=hEl('hubOpts');box.innerHTML='';
  q.opts.forEach((o,i)=>{
    const b=document.createElement('button');b.className='opt';b.setAttribute('dir','auto');
    b.innerHTML='<span>'+(q._m?optHtml(o,q._m):hEsc(o))+'</span>';
    b.onclick=()=>hubSelect(i,b);
    box.appendChild(b);
  });
  S._try=0;hEl('hubQFb').innerHTML='';if(q===S._like)hEl('hubQType').textContent='🔁 '+(S._easier?'שאלה דומה, קצת יותר קלה':'שאלה מאותו סוג, בלי רמז')+' · רמה '+q.lvl;
  hEl('hubCheckBtn').classList.remove('h-hidden');
  hEl('hubNextBtn').classList.add('h-hidden');
  hEl('hubScore').textContent='נכונות: '+S.correct+'/'+S.idx;
  hubRenderStarsBar();
}
function hubSelect(i,btn){
  if(!hubS||hubS.checked||btn.disabled)return;
  hubS.selected=i;
  const opts=hEl('hubOpts').children;
  for(let k=0;k<opts.length;k++)opts[k].classList.toggle('sel',k===i);
}
// טעות ראשונה בתרגול (לא במבחן): עוד ניסיון, ו"מה הטעות שלי?" למי שרוצה (shared/hint.js). לניקוד נחשב רק הניסיון הראשון
function hubTryAgain(S,q){
  const opts=hEl('hubOpts').children,b=opts[S.selected],tpc=q._topic||S.topic;
  S._try=1;S._first=S.selected;S.selected=-1;b.classList.remove('sel');b.classList.add('wrong');b.disabled=true;
  const f=hEl('hubQFb');f.innerHTML='<div class="fb">עוד לא. בחרו תשובה אחרת ובדקו שוב.</div>';
  if(window.Play&&Play.help)Play.help(f,{text:q.q,pick:q.opts[S._first],ans:q.opts[q.a],read:q.psg!==undefined&&q.psg!=='',
    out:()=>{const w=[...opts].filter((x,i)=>!x.disabled&&i!==q.a);if(w.length<2)return false;const x=w[(Math.random()*w.length)|0];x.disabled=true;x.style.opacity=.35;if(x.classList.contains('sel')){x.classList.remove('sel');S.selected=-1;}return true;}});
}
// ---------- קושי שמתאים את עצמו בתוך סבב אימון (28/12/2026) ----------
// שתי תשובות נכונות ברצף: רמה למעלה בסבב הזה. טעות: רמה למטה, ומיד שאלה דומה וקלה יותר.
// S.level = הרמה של הסבב כרגע, S.base = הרמה שהילד מתאמן בה. הרמה השמורה (mastery) עולה באותם כללים כמו קודם,
// ושאלה שירדה מתחת ל-S.base לא נספרת לכוכבים ולרצף: עולים רמה רק על שאלות ברמה הזאת.
function hubRetail(S,first){ // מחליף את שאר הסבב בשאלות מהרמה הנוכחית. שאלות שנשארו על אותו קטע קריאה נשארות
  const cur=S.qs[S.idx];let keep=S.idx+1;
  if(cur.psg!==undefined&&cur.psg!=='')while(keep<S.qs.length&&S.qs[keep].psg===cur.psg)keep++;
  if(keep>S.idx+1)first=null;
  let left=S.qs.length-keep;if(left<1)return false;
  const head=S.qs.slice(0,keep);if(first){head.push(first);left--;}
  const no=new Set(head.map(q=>q.q));let add=left?hubDraw(S.topic,[S.level],left,no,S.level<S.base?S.level:8):[];
  if(add.length!==left)add=hubDraw(S.topic,[S.level],left,no);
  if(add.length!==left)return false;
  S.qs=head.concat(add);return true;
}
function hubLike(S,q){ // שאלה מאותו סוג: קודם רמה אחת פחות, אחר כך קלה יותר, ואם אין, באותה רמה (לא פעמיים ברצף)
  const has=new Set(S.qs.slice(0,S.idx+1).map(x=>x.q)),fam=hubFamily(q),P=hubBuildPool(S.topic).byLvl;
  for(const L of [...Array(q.lvl).keys()].reverse().concat(q===S._like?[]:q.lvl)){
    const c=(P[L]||[]).filter(x=>!has.has(x.q)&&hubFamily(x)===fam);if(c.length)return hubPick(S.topic,c,1)[0];
  }
  return null;
}
function hubAdapt(S,q,ok){ // מחזיר את המשפט שהילד רואה, או ריק
  if(S.mode!=='train')return '';
  const was=S.level;
  if(ok){
    S.run=(S.run||0)+1;if(S.run<2||S.level>=8)return '';
    S.run=0;S.level++;if(!hubRetail(S)){S.level=was;return '';}
  }else{
    S.run=0;S.level=Math.max(1,S.base-2,S.level-1);const like=hubLike(S,q);
    if(!hubRetail(S,like)){S.level=was;return '';}
    if(S.qs[S.idx+1]===like){S._like=like;S._easier=like.lvl<q.lvl;}
  }
  hEl('hubQuizMode').textContent='אימון · רמה '+S.level+' '+LV_NAMES[S.level]+(S.level<S.base?' · מתחזקים. הרמה שלך נשמרת':'');
  return ok?'📈 שתיים ברצף! השאלות הבאות קצת יותר מאתגרות.':S._like===S.qs[S.idx+1]&&S._easier?'🌱 עכשיו שאלה דומה, קצת יותר קלה.':'';
}
function hubCheck(){
  const S=hubS;if(!S||S.selected<0||S.checked)return;
  const q=S.qs[S.idx],right=S.selected===q.a;
  if(!right&&!S._try&&q.opts.length>2&&!/^(test|exam|prep)$/.test(S.mode))return hubTryAgain(S,q);
  S.checked=true;const ok=right&&!S._try,easy=S.mode==='train'&&S.level<S.base&&q.lvl<S.base;
  if(ok){S.correct++;if(!easy)S.streak=(S.streak||0)+1;}else S.streak=0;
  if(window.Play)Play.answer(ok,true);
  if(ok&&S.mode==='train'&&!easy){
    S.stars=(S.stars||0)+1;
    if(S.streak>=3||S.stars>=5){
      const fast=S.streak>=3;S.streak=0;S.stars=0;
      const p=hubTopicProg(S.topic.id);
      if(p.mastery<8){
        p.mastery=Math.min(8,p.mastery+1);
        hubAward(15,'עליית רמה · '+S.topic.name+' לרמה '+(p.mastery+1));
        hubWkReset();hubWk.mastery.push(S.topic.name+' — רמה '+(p.mastery+1));
        S._leveledUp=true;
        S.level=Math.min(8,Math.max(S.level,p.mastery+1));hEl('hubQuizMode').textContent='אימון · רמה '+S.level+' '+LV_NAMES[S.level];
        S.base=S.level;S.run=0;hubRetail(S);
        S._justLeveledUp=fast?'fast':'stars';
        hubSave();
      }else{
        S._justLeveledUp='max';
      }
    }
  }
  S.answers.push({q,topic:q._topic||S.topic,ok,sel:S._try?S._first:S.selected});
  const tp=q._topic||S.topic,adapt=S._justLeveledUp&&S._justLeveledUp!=='max'?'':hubAdapt(S,q,ok);
  hubRoundSave();
  hubReviewed(tp.id,q._key||hubSrsItem(tp,q),ok);
  if(!q._m){ // טעויות בחשבון נשארות במתזמן בלבד
    const k=hubMissKey(tp.id,q),inMiss=(hubMiss[tp.id]||{})[k],rev=S.mode==='review'||S.mode==='daily'&&inMiss;
    if(ok){if(rev)hubReviewSuccess(tp.id,k);}else if(rev)hubReviewFail(tp.id,k);else hubAddMiss(tp.id,q);
    if(S.mode==='daily')hubSave();
  }
  const opts=hEl('hubOpts').children;
  for(let k=0;k<opts.length;k++){
    opts[k].disabled=true;
    if(k===q.a)opts[k].classList.add('correct');
    else if(k===S.selected)opts[k].classList.add('wrong');
  }
  const PRAISE=['✅ נכון מאוד! 🎉','✅ קראת עד הסוף — וזה עבד 💪','✅ ההתמדה משתלמת 🌟','✅ בול! 🎯','✅ חשבת עד הסוף ✨','✅ לא ויתרת באמצע הדרך 💪'];
  const streakTxt=(ok&&S.streak>=3)?' 🔥 רצף של '+S.streak+' נכונות!':'';
  hEl('hubQFb').innerHTML='<div class="fb '+(right?'good':'bad')+'">'+(ok?PRAISE[(Math.random()*PRAISE.length)|0]+streakTxt:right?'🌱 תיקנתם לבד! ככה לומדים.':'❌ לא בדיוק — התשובה הנכונה מסומנת בירוק.')+'</div>'+(q.exp?'<div class="explain">💡 '+(q._m?dispMath(q.exp,q._m):hEsc(q.exp))+'</div>':'')+(adapt?'<div class="hx-adapt">'+adapt+'</div>':'');
  if(S._justLeveledUp==='fast'||S._justLeveledUp==='stars'){
    const pm=hubTopicProg(S.topic.id).mastery;
    hEl('hubQFb').innerHTML+='<div class="fb good">🎉 עלית לרמה '+(pm+1)+'! '+(S._justLeveledUp==='fast'?'רצף של 3 נכונות! 🔥':'אספת 5 כוכבים! ⭐')+'</div>';
  }
  else if(S._justLeveledUp==='max'){
    hEl('hubQFb').innerHTML+='<div class="fb good">👑 כבר בשיא הרמות — ממשיכים להתאמן!</div>';
  }
  hEl('hubQBar').style.width=Math.round((S.idx+1)/S.qs.length*100)+'%';
  hEl('hubCheckBtn').classList.add('h-hidden');
  hEl('hubNextBtn').classList.remove('h-hidden');
  hEl('hubNextBtn').textContent=(S.idx===S.qs.length-1)?'סיום 🏁':(S._justLeveledUp?'ממשיכים ברמה החדשה! 🚀':'הבא ←');
  hEl('hubScore').textContent='נכונות: '+S.correct+'/'+(S.idx+1);
  hubRenderStarsBar();
}
function hubNext(){
  const S=hubS;if(!S)return;
  if(S.idx<S.qs.length-1){hubMaybeAdapt();S.idx++;hubRenderQ();}
  else hubFinish();
}
function hubMaybeAdapt(){ // סבב ממוקד: 3 טעויות ברצף מורידות רמה. באימון: hubAdapt
  const S=hubS;if(!S||S.mode!=='focus')return;
  const done=S.answers;if(done.length<3)return;
  const last3=done.slice(-3),last5=done.slice(-5);
  const remaining=S.qs.length-(S.idx+1);if(remaining<2)return;
  const seen=new Set(S.qs.slice(0,S.idx+1).map(q=>q.q));
  if(last3.every(a=>!a.ok)&&S.level>1&&!S._down){
    const repl=hubDraw(S.topic,[S.level-1],remaining,seen);
    if(repl.length===remaining){S.qs=S.qs.slice(0,S.idx+1).concat(repl);S.level--;S._down=true;
      hEl('hubQuizMode').textContent+=' · ירדנו רמה בסבב הזה כדי להתחזק 💪 — הרמה שנצברה נשמרת';}
  }
}
// ---------- smart feedback ----------
function hubAnalyze(S){
  const byType={};
  for(const a of S.answers){
    const ty=/^(prep|daily)$/.test(S.mode)?('📌 '+a.topic.name):hubFamily(a.q);
    if(!byType[ty])byType[ty]={n:0,w:0};
    byType[ty].n++;if(!a.ok)byType[ty].w++;
  }
  const types=Object.keys(byType).map(k=>({type:k,n:byType[k].n,w:byType[k].w,rate:byType[k].w/byType[k].n}));
  const weak=types.filter(t=>(t.n>=3&&t.rate>=0.4)||t.w>=3).sort((a,b)=>b.rate-a.rate||b.w-a.w)[0];
  const strong=types.filter(t=>t.w===0&&t.n>=2).sort((a,b)=>b.n-a.n)[0];
  const score=S.qs.length?Math.round(S.correct/S.qs.length*100):0;
  const tips=[];
  if(weak&&/^(prep|daily)$/.test(S.mode))tips.push('הנושא "'+weak.type.replace('📌 ','')+'" היה הכי מאתגר בסבב הזה ('+weak.w+' טעויות מתוך '+weak.n+') — שווה לפתוח אותו בנפרד ולעשות בו אימון קצר.');
  else if(weak)tips.push('בשאלות מסוג "'+weak.type+'" היו '+weak.w+' טעויות מתוך '+weak.n+' — למטה יש כפתור לסבב ממוקד בדיוק בסוג הזה.');
  const highLvlErr=S.answers.filter(a=>!a.ok&&a.q.lvl>=7).length;
  const lowLvlErr=S.answers.filter(a=>!a.ok&&a.q.lvl<=3).length;
  if(!weak&&highLvlErr>=2&&lowLvlErr===0)tips.push('הטעויות היו רק ברמות הגבוהות — הבסיס חזק! עוד סבב אחד ברמה הזו, לאט ובריכוז, יסגור את הפער.');
  if(lowLvlErr>=2)tips.push('כמה טעויות היו בשאלות בסיסיות — שווה לבדוק יחד: חוסר תשומת לב, או חומר שכדאי לחזור עליו רמה אחת נמוך יותר? בכל מקרה: קוראים כל שאלה עד הסוף, ורק אז בוחרים.');
  if(score===100)tips.push('סבב מושלם! 🎉 אפשר לעלות רמה או לנסות את הנושא הבא.');
  else if(score>=80&&tips.length<2)tips.push('כמעט שם — כדאי לעבור שוב על ההסברים של השאלות שהתפספסו, ולנסות סבב קצר נוסף.');
  if(!tips.length)tips.push('המשך כך — אימון קבוע קצר עדיף על מרתון חד־פעמי.');
  return {byType,types,weak,strong,score,tips:tips.slice(0,2)};
}
function hubRenderCoinsBreakdown(S,bankDelta){
  const el=hEl('hubEndCoins');if(!el)return;
  const toGo=Math.max(0,50-hubBank.coins);
  const balRow='<div class="h-typerow"><span>יתרה עכשיו</span><span><b>'+hubBank.coins+' 🪙</b>'+(window.hubGuest?' · מצב אורח — לא נשמר':(toGo>0?' · עוד '+toGo+' לצ׳ופר 🎁':' · אפשר לבקש צ׳ופר! 🎁'))+'</span></div>';
  const aw=(S._awards||[]);
  if(aw.length){
    el.innerHTML='<div style="font-weight:800;margin-top:12px">🪙 מטבעות בסבב הזה: +'+bankDelta+'</div>'
      +aw.map(a=>'<div class="h-typerow"><span>'+hEsc(a.why)+'</span><span>+'+a.amt+' 🪙</span></div>').join('')
      +balRow;
  }else{
    const why=S.mode==='mixed'?'סבב מעורב הוא תרגול בלי מטבעות — אבל הוא נחשב יום למידה.'
      :S.mode==='prep'?'ההכנה הכוללת היא תרגול בלי מטבעות — אבל היא נחשבת יום למידה.'
      :S.mode==='chapter'?'תרגול פרק הוא בלי מטבעות — אבל הוא נחשב יום למידה.'
      :S.mode==='exam'?'מבחן לדוגמה הוא בלי מטבעות — אבל הוא נחשב יום למידה.'
      :S.mode==='focus'?'סבב ממוקד הוא תרגול בלי מטבעות — אבל הוא נחשב יום למידה.'
      :S.mode==='test'?'מבחן נותן +10 מטבעות רק מציון 80% ומעלה.'
      :S.mode==='daily'?'חזרת היום נותנת +5 מטבעות רק מציון 50% ומעלה.'
      :S.mode==='review'?'סבב חיזוק נותן +5 מטבעות רק מציון 50% ומעלה.'
      :'אין מטבעות בסבב הזה.';
    el.innerHTML='<div class="h-tip">🪙 '+why+'</div>'+balRow;
  }
}
function hubFinish(){
  const S=hubS,daily=S.mode==='daily',multi=daily||S.mode==='prep';if(!daily)hubRoundClear(); // חזרת היום לא נוגעת בסבב שנעצר
  const an=hubAnalyze(S);
  const td=hubToday();hubDays[td]=(hubDays[td]||0)+1;
  hubWkReset();hubWk.rounds++;
  for(const a of S.answers)if(!a.ok){const nm=multi?(a.topic?a.topic.name:''):S.topic.name;if(nm)hubWk.missTop[nm]=(hubWk.missTop[nm]||0)+1;}
  if(daily){hubSrs.done=hubDayNo();hubSrsSave();}
  if(S.mode==='review'||daily){hubWk.reviews+=S.correct;if(an.score>=50)hubAward(5,daily?'חזרת היום הושלמה':'סבב חיזוק הושלם · '+S.topic.name);}
  if(S.mode==='train')hubAward(2,'סבב אימון הושלם · '+S.topic.name);
  if(S.mode==='test'&&an.score>=80)hubAward(10,'מבחן מעל 80% · '+S.topic.name);
  if(!hubWk.bonus&&hubActiveDays()>=4){hubWk.bonus=true;hubAward(20,'בונוס שבועי — 4 ימי למידה');}
  if(!multi&&hubSubj)hubLast={subj:hubSubj.id,book:hubBookIdx,topic:S.topic.id};
  hubSave();
  // record progress
  if(S.mode==='prep'){
    const seen=new Set();
    for(const a of S.answers){if(a.topic&&!seen.has(a.topic.id)){seen.add(a.topic.id);hubTopicProg(a.topic.id).rounds++;}}
  }else if(!daily){ // חזרת היום היא מכמה נושאים, ולא נספרת כסבב באף אחד מהם
    const p=hubTopicProg(S.topic.id);
    p.rounds++;p.correct+=S.correct;p.total+=S.qs.length;
    const prevMastery=p.mastery;
    if(S.mode==='test'&&an.score>=80)p.mastery=Math.max(p.mastery,Math.min(8,S.testTop||8));
    p._leveledUp=!!S._leveledUp||p.mastery>prevMastery;
    if(p.mastery>prevMastery){hubAward(15*(p.mastery-prevMastery),'עליית רמה · '+S.topic.name+' לרמה '+(p.mastery+1));hubWk.mastery.push(S.topic.name+' — רמה '+(p.mastery+1));}
  }
  hubSave(); // שמירת ההתקדמות שנרשמה בסיום הסבב (סבבים/שליטה/קיצור מבחן) — אחרת היא נשמרת רק בקליק הבא על נושא
  hubFocusCtx=null;
  hEl('hubEndFocus').innerHTML='';
  if(an.weak&&!multi){
    hubFocusCtx={topicId:S.topic.id,family:an.weak.type,level:S.level};
    hEl('hubEndFocus').innerHTML='<button class="btn-primary" onclick="hubStartFocus()">🎯 סבב ממוקד: '+hEsc(an.weak.type)+'</button>';
  }
  let rows='';
  for(const t of an.types.sort((a,b)=>a.type<b.type?-1:1)){
    rows+='<div class="h-typerow"><span>'+hEsc(t.type)+'</span><span>'+(t.n-t.w)+'/'+t.n+' נכון</span></div>';
  }
  let nextHtml='';
  if(S.mode==='prep'){
    if(an.weak)nextHtml='<div class="h-next">👉 הצעד הבא: אימון קצר בנושא '+hEsc(an.weak.type.replace('📌 ',''))+' — שם היה הכי קשה הפעם.</div>';
    else nextHtml='<div class="h-next">👉 עבודה יפה בהכנה הכוללת! אפשר לנסות מבחן באחד הנושאים.</div>';
  }else if(S.mode==='test'&&an.score<50){
    const recL=Math.max(1,Math.min(6,hubTopicProg(S.topic.id).mastery||3));
    nextHtml='<div class="h-next">👉 הצעד הבא: לחזור לאימון ב«'+hEsc(S.topic.name)+'» ברמה '+recL+' ולבנות את הבסיס, ואז לנסות מבחן שוב.</div>';
  }
  if(!multi&&!(S.mode==='test'&&an.score<50)&&hubSubj){
    const allTopics=hubSubj.books.flatMap(b=>b.topics);const ix=allTopics.findIndex(t=>t.id===S.topic.id);
    const nxt=allTopics.slice(ix+1).find(t=>hubTopicProg(t.id).mastery<8)||allTopics.find(t=>hubTopicProg(t.id).mastery<8);
    if(an.score>=80&&nxt&&nxt.id!==S.topic.id)nextHtml='<div class="h-next">👉 הצעד הבא המומלץ: <b>'+nxt.emoji+' '+hEsc(nxt.name)+'</b></div>';
    else if(an.score>=80)nextHtml='<div class="h-next">👉 הצעד הבא: לעלות רמה ב«'+hEsc(S.topic.name)+'» או לנסות מבחן!</div>';
    else nextHtml='<div class="h-next">👉 הצעד הבא: סבב נוסף ב«'+hEsc(S.topic.name)+'»'+(S.mode==='train'?' ברמה '+Math.max(1,S.level-(an.score<50?1:0)):'')+' — בקצב רגוע.</div>';
  }
  if(daily){
    const f=hubDayThen&&hubFindTopic(hubDayThen),p=f?null:hubSmartPlan(),to=f?f.topic.name:hubDayThen==='math'?'חשבון':p&&p.kind!=='none'?p.label:'';
    nextHtml='<button class="btn-primary h-primary-full" onclick="hubDayNext()">👉 '+(to?'ממשיכים: '+hEsc(to):'בוחרים מה ללמוד עכשיו')+'</button>';
  }
  if(S.mode==='exam'){
    const by=S.topic.prep.chs.map(c=>{const a=S.answers.filter(x=>x.q.ch===c);return {c,ok:a.filter(x=>x.ok).length,n:a.length};});
    const w=by.slice().sort((a,b)=>a.ok/a.n-b.ok/b.n)[0],P=S.topic.sum.parts;
    nextHtml='<div class="h-next">'+by.map(x=>hEsc(P[x.c].c)+': '+x.ok+' מתוך '+x.n).join(' · ')+'</div>'
      +(w.ok<w.n?'<button class="btn-primary" onclick="hubChapter(\''+S.topic.id+'\','+w.c+')">👉 לחזק את '+hEsc(P[w.c].c)+'</button>':'');
  }
  if(S.mode==='chapter'){
    const i=S.qs[0].ch,parts=S.topic.sum.parts,j=an.score<60?i:i+1;
    nextHtml=j<parts.length?'<button class="btn-primary" onclick="hubChapter(\''+S.topic.id+'\','+j+')">'+(j===i?'🔁 עוד פעם: ':'👉 הפרק הבא: ')+hEsc(parts[j].c)+'</button>'
      :'<div class="h-next">🏁 עברתם על כל הפרקים בנושא! עכשיו אפשר לנסות מבחן.</div>';
  }
  hEl('hubEndTitle').textContent=S.mode==='test'||S.mode==='exam'?'סיימת את המבחן!':(daily?'סיימת את חזרת היום!':S.mode==='prep'?'סיימת את ההכנה הכוללת!':'סיימת את הסבב!');
  hEl('hubEndScore').textContent=S.correct+' מתוך '+S.qs.length+' נכון'+(S.mode==='test'||S.mode==='exam'?' ('+an.score+'%)':'');
  hEl('hubEndEmoji').textContent=an.score===100?'🏆':an.score>=80?'🎉':an.score>=60?'💪':'🌱';
  hEl('hubEndTypes').innerHTML=rows||'';
  const lvlUp=(!multi&&hubTopicProg(S.topic.id)._leveledUp)?'<div class="h-tip" style="background:#e4f8e9;border-color:#9fd8ae">🎉 עלית לרמה '+(hubTopicProg(S.topic.id).mastery+1)+' בנושא הזה!</div>':'';
  const bankDelta=hubBank.coins-(S._c0||0);
  hEl('hubEndTips').innerHTML=lvlUp+an.tips.map(t=>'<div class="h-tip">💡 '+hEsc(t)+'</div>').join('')+(an.strong?'<div class="h-tip">⭐ חזק במיוחד: "'+hEsc(an.strong.type)+'" — כל התשובות נכונות!</div>':'');
  hubRenderCoinsBreakdown(S,bankDelta);
  hEl('hubEndNext').innerHTML=nextHtml;
  if((hubDays[td]||0)>=3)hEl('hubEndTips').innerHTML+='<div class="h-tip">🌙 זהו הסבב ה־'+hubDays[td]+' היום — מנוחה ושינה עוזרות לזיכרון. אפשר לעצור כאן בכיף ולחזור מחר.</div>';
  const celeb=(!multi&&hubTopicProg(S.topic.id)._leveledUp&&hubTopicProg(S.topic.id).mastery>=8)||an.score===100;
  hEl('hubEnd').classList.toggle('hx-dayend',daily);
  hubS=null;hubShow('hubEnd');
  if(celeb)hubBurst();
}
function hubAgain(){
  if(hubSubj){hubRenderSubject();hubShow('hubSubject');}
  else{hubRenderHome();hubShow('hubHome');}
}
function hubAgainTrain(){
  if(!hubLast)return;const f=hubFindTopic(hubLast.topic);if(!f)return;
  hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();
  hEl('hubTopicSel').value=f.topic.id;hubTopicChanged();hubStart('train');
}
function hubHomeFromEnd(){hubRenderHome();hubShow('hubHome');}
function hubShare(){
  const url=CFG.url;
  if(navigator.share){navigator.share({title:'מרכז הלמידה — כיתה '+CFG.letter,text:'מרכז למידה אינטראקטיבי לכל מקצועות כיתה '+CFG.letter,url}).catch(()=>hubSharePanel(url));}
  else hubSharePanel(url);
}
function hubSharePanel(url){
  const p=hEl('hubSharePanel');
  hEl('hubShareLink').value=url;
  hEl('hubShareWa').href='https://wa.me/?text='+encodeURIComponent('מרכז הלמידה — כיתה '+CFG.letter+': '+url);
  hEl('hubShareMail').href='mailto:?subject='+encodeURIComponent('מרכז הלמידה — כיתה '+CFG.letter)+'&body='+encodeURIComponent(url);
  p.classList.remove('h-hidden');
}
function hubCopyShare(){
  const i=hEl('hubShareLink');i.select();i.setSelectionRange(0,999);
  try{navigator.clipboard.writeText(i.value);}catch(e){try{document.execCommand('copy');}catch(e2){}}
  hEl('hubCopyBtn').textContent='✓ הועתק';
  setTimeout(()=>{hEl('hubCopyBtn').textContent='📋 העתקת קישור';},1800);
}
// ---------- speech ----------
// הקראה: קודם הקול של Google (עברית טבעית), ואם נכשל — קול המכשיר, רק אם יש בו קול מתאים.
let hubTtsAudio=null,hubTtsSeq=0;
function hubSpeakDevice(clean,lang){
  try{
    if(!window.speechSynthesis)return;
    const u=new SpeechSynthesisUtterance(clean);u.lang=lang==='en'?'en-US':'he-IL';u.rate=0.95;
    const vs=speechSynthesis.getVoices()||[];const v=vs.find(x=>new RegExp('^'+(lang==='en'?'en':'(he|iw)'),'i').test(x.lang||''));
    if(v)u.voice=v;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }catch(e){}
}
/* הקלטה מוכנה, אם יש לכיתה (HUB_CFG.voice). text יכול להיות רשימה: כל תשובה היא הקלטה נפרדת */
function hubSpeak(text){
  const L=(Array.isArray(text)?text:[text]).filter(x=>String(x).trim());
  if(!CFG.voice||!window.VOICE){hubSpeakNet(L.join('. '));return;}
  const seq=++hubTtsSeq;try{if(hubTtsAudio){hubTtsAudio.pause();hubTtsAudio=null;}if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
  VOICE.play(L,{live:()=>seq===hubTtsSeq,fail:i=>hubSpeakNet(L.slice(i).join('. '))});
}
function hubSpeakNet(text){
  try{
    const raw=String(text).replace(/<[^>]+>/g,' ');
    const heN=(raw.match(/[\u0590-\u05FF]/g)||[]).length,laN=(raw.match(/[a-zA-Z]/g)||[]).length;
    const lang=laN>heN?'en':'he';
    const clean=raw.replace(/_{2,}/g,' ... ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}]/gu,' ').replace(/\s+/g,' ').trim();
    if(!clean)return;
    const seq=++hubTtsSeq;
    try{if(hubTtsAudio){hubTtsAudio.pause();hubTtsAudio=null;}if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
    // פיצול למקטעים קצרים (מגבלת השירות)
    const chunks=[];let cur='';
    for(const w of clean.split(' ')){if((cur+' '+w).trim().length>170){if(cur)chunks.push(cur);cur=w;}else cur=(cur+' '+w).trim();}
    if(cur)chunks.push(cur);
    let i=0;
    const fallback=()=>{if(seq===hubTtsSeq)hubSpeakDevice(chunks.slice(i).join(' '),lang);};
    const next=()=>{
      if(seq!==hubTtsSeq||i>=chunks.length)return;
      const a=new Audio();hubTtsAudio=a;
      let dead=false;const wd=setTimeout(()=>{if(dead)return;dead=true;try{a.pause();}catch(e){}fallback();},8000);
      a.onplaying=()=>clearTimeout(wd);
      a.onended=()=>{if(dead)return;dead=true;clearTimeout(wd);i++;next();};
      a.onerror=()=>{if(dead)return;dead=true;clearTimeout(wd);fallback();};
      a.src='https://translate.google.com/translate_tts?ie=UTF-8&tl='+lang+'&client=tw-ob&q='+encodeURIComponent(chunks[i]);
      const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{if(dead)return;dead=true;clearTimeout(wd);fallback();});
    };
    next();
  }catch(e){}
}
function hubSpeakQ(){
  if(!hubS)return;const q=hubS.qs[hubS.idx];
  if(hubS._spoke===hubS.idx){hubSpeak(q.opts);hubS._spoke=-1;}
  else{hubSpeak(q.q);hubS._spoke=hubS.idx;}
}
function hubPsgToggle(){
  const psg=hEl('hubQPsg');const tg=hEl('hubPsgToggle');
  const closed=psg.classList.toggle('closed');
  if(hubS)hubS._psgOpen=!closed;
  tg.textContent=closed?'📖 הצגת הקטע':'📖 הסתרת הקטע';
  tg.classList.remove('h-hidden');
}
// ---------- report a question ----------
function hubReportToggle(){
  const p=hEl('hubReportPanel');
  if(!hubS){p.classList.add('h-hidden');return;}
  const q=hubS.qs[hubS.idx];const t=q._topic||hubS.topic;
  const body='נושא: '+t.name+'\nשאלה: '+q.q+'\nהתשובה המסומנת: '+q.opts[q.a]+'\nמה לא נכון? ';
  hEl('hubReportMail').href='mailto:netanel485@gmail.com?subject='+encodeURIComponent('דיווח על שאלה — מרכז הלמידה')+'&body='+encodeURIComponent(body);
  p.classList.toggle('h-hidden');
}
function hubReportCopy(){
  if(!hubS)return;const q=hubS.qs[hubS.idx];
  const txt='נושא: '+(q._topic||hubS.topic).name+' | שאלה: '+q.q+' | תשובה מסומנת: '+q.opts[q.a];
  try{navigator.clipboard.writeText(txt);}catch(e){}
  hEl('hubReportCopyBtn').textContent='✓ הועתק';
  setTimeout(()=>{hEl('hubReportCopyBtn').textContent='📋 העתקת פרטי השאלה';},1600);
}
// ---------- flashcards ----------
let hubC=null;
function hubOpenCards(){
  const t=hubCurTopic();if(!t)return;
  const lvl=parseInt(hEl('hubLvlSel').value,10)||1;
  const miss=hubMissQs(t);
  const first=hShuffle(miss).slice(0,5);
  const rest=hubDraw(t,[lvl],10,new Set(first.map(q=>q.q)));
  const qs=first.concat(rest).slice(0,10);if(!qs.length){hEl('hubTopicDesc').textContent='⚠️ אין עדיין שאלות במצב הזה בנושא הזה — נסו רמה אחרת או מצב אחר.';window.scrollTo(0,0);return;}
  hubC={topic:t,qs,idx:0,stage:0,known:0,_c0:hubBank.coins};
  hubShow('hubCards');hubRenderCard();
}
function hubRenderCard(){
  const C=hubC,q=C.qs[C.idx];
  const ce=hEl('hubCardEnd');if(ce)ce.classList.add('h-hidden');
  hEl('hubCardCount').textContent='כרטיס '+(C.idx+1)+' מתוך '+C.qs.length+' · ידעתי: '+C.known+' · קודם עונים בלב 🧠, ורק אז הופכים';
  hEl('hubCardFront').textContent=q.q;
  hEl('hubCardBack').textContent=q.opts[q.a];
  hEl('hubCardExp').textContent=q.exp||'';
  hEl('hubCardBack').classList.add('h-hidden');
  hEl('hubCardExp').classList.add('h-hidden');
  hEl('hubCardFlipBtn').classList.remove('h-hidden');
  hEl('hubCardFlipBtn').textContent='🧠 עניתי בלב — הראו את התשובה';
  hEl('hubCardWhyBtn').classList.add('h-hidden');
  hEl('hubCardMark').classList.add('h-hidden');
  C.stage=0;
}
function hubFlipCard(){
  if(!hubC||hubC.stage!==0)return;hubC.stage=1;
  hEl('hubCardBack').classList.remove('h-hidden');
  hEl('hubCardFlipBtn').classList.add('h-hidden');
  const q=hubC.qs[hubC.idx];
  if(q.exp)hEl('hubCardWhyBtn').classList.remove('h-hidden');
  else hEl('hubCardMark').classList.remove('h-hidden');
}
function hubCardWhy(){
  if(!hubC||hubC.stage!==1)return;hubC.stage=2;
  hEl('hubCardExp').classList.remove('h-hidden');
  hEl('hubCardWhyBtn').classList.add('h-hidden');
  hEl('hubCardMark').classList.remove('h-hidden');
}
function hubMarkCard(known){
  const C=hubC,q=C.qs[C.idx];
  if(known){C.known++;hubReviewSuccess(C.topic.id,hubMissKey(C.topic.id,q));}
  else hubAddMiss(C.topic.id,q);
  hubSave();
  if(C.idx<C.qs.length-1){C.idx++;hubRenderCard();}
  else{const delta=hubBank.coins-(C._c0||0);
    hEl('hubCardFront').textContent='🎉 סיימת את הכרטיסיות! ידעת '+C.known+' מתוך '+C.qs.length;
    hEl('hubCardBack').classList.add('h-hidden');hEl('hubCardExp').classList.add('h-hidden');hEl('hubCardWhyBtn').classList.add('h-hidden');hEl('hubCardMark').classList.add('h-hidden');hEl('hubCardFlipBtn').classList.add('h-hidden');
    hEl('hubCardCount').textContent='🎈 רק לכיף, בלי קרדיט — לא מטבעות ולא יום למידה'+(delta>0?' · בונוס חיזוק: +'+delta+' 🪙 (שאלה שסיימה חיזוק)':'');
    const ce=hEl('hubCardEnd');if(ce)ce.classList.remove('h-hidden');}
}
function hubCardsToTrain(){if(!hubC)return;const f=hubFindTopic(hubC.topic.id);if(!f)return;hubSubj=f.subj;hubBookIdx=f.bookIdx;hubRenderSubject();hEl('hubTopicSel').value=f.topic.id;hubTopicChanged();hubStart('train');}
// ---------- english vocab: matching + dictation ----------
// HUB_VOCAB_BANKS is defined by the english data file (grade-specific word banks)
let hubM=null;
function hubVocabBank(){const t=hubCurTopic();if(!t||!HUB_VOCAB_BANKS[t.id])return null;try{return HUB_VOCAB_BANKS[t.id]();}catch(e){return null;}}
function hubOpenMatch(){
  const bank=hubVocabBank();if(!bank)return;
  const words=hShuffle(bank).slice(0,6);
  hubM={words,picked:null,done:0};
  hubShow('hubMatch');hubRenderMatch();
}
function hubRenderMatch(){
  const M=hubM;
  const me0=hEl('hubMatchEnd');if(me0&&M.done<M.words.length)me0.classList.add('h-hidden');
  hEl('hubMatchScore').textContent='הותאמו: '+M.done+' מתוך '+M.words.length;
  const wl=hEl('hubMatchWords'),ml=hEl('hubMatchMeanings');wl.innerHTML='';ml.innerHTML='';
  for(const w of M.words){const b=document.createElement('button');b.className='opt';b.textContent=w.en;b.setAttribute('dir','ltr');
    if(w._done)b.classList.add('correct');b.disabled=!!w._done;
    b.onclick=()=>{M.picked=w;for(const c of wl.children)c.classList.remove('sel');b.classList.add('sel');};
    wl.appendChild(b);}
  for(const w of hShuffle(M.words)){const b=document.createElement('button');b.className='opt';b.textContent=w.he;
    if(w._done)b.classList.add('correct');b.disabled=!!w._done;
    b.onclick=()=>{if(!M.picked)return;
      if(M.picked===w){w._done=true;M.done++;M.picked=null;hubRenderMatch();
        if(M.done===M.words.length){hEl('hubMatchScore').textContent='🎉 כל הזוגות הותאמו!';const me=hEl('hubMatchEnd');if(me)me.classList.remove('h-hidden');}}
      else{b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),600);}};
    ml.appendChild(b);}
}
let hubD=null;
function hubOpenDict(){
  const bank=hubVocabBank();if(!bank)return;
  hubD={bank,word:null,score:0,total:0};
  hubShow('hubDict');hubNextDictWord();
}
function hubNextDictWord(){
  const D=hubD;D.word=D.bank[(Math.random()*D.bank.length)|0];
  hEl('hubDictMsg').textContent='המילה פירושה: '+D.word.he+' · לחצו 🔊 ושמעו, ואז כתבו אותה באנגלית';
  hEl('hubDictInput').value='';hEl('hubDictFb').innerHTML='';
  hEl('hubDictScore').textContent='נכון: '+D.score+' מתוך '+D.total;
  hubSpeak(D.word.en);
}
function hubCheckDict(){
  const D=hubD;const v=hEl('hubDictInput').value.trim().toLowerCase();
  D.total++;
  if(v===D.word.en.toLowerCase()){D.score++;hEl('hubDictFb').innerHTML='<div class="fb good">✅ נכון! '+D.word.en+'</div>';}
  else hEl('hubDictFb').innerHTML='<div class="fb bad">הכתיב הנכון: <b dir="ltr">'+D.word.en+'</b></div>';
  hEl('hubDictScore').textContent='נכון: '+D.score+' מתוך '+D.total;
}
function hubDictFinish(){const D=hubD;if(!D)return;hEl('hubDictEndScore').textContent='כתבת נכון '+D.score+' מתוך '+D.total+' מילים';hEl('hubDictInput').classList.add('h-hidden');hEl('hubDictBtns').classList.add('h-hidden');hEl('hubDictEnd').classList.remove('h-hidden');}
function hubDictResume(){hEl('hubDictEnd').classList.add('h-hidden');hEl('hubDictInput').classList.remove('h-hidden');hEl('hubDictBtns').classList.remove('h-hidden');hubNextDictWord();}
// ---------- hebrew free-typing (roots & synonyms) ----------
let hubT=null;
function hubTypeData(){const t=hubCurTopic();if(!t)return null;try{return t.id==='heb-root'?HEB_TYPE.root:HEB_TYPE.syn;}catch(e){return null;}}
function hubNormType(v){return String(v||'').replace(/[\u0591-\u05C7]/g,'').replace(/[-\s·׳״'"]/g,'').trim();}
function hubOpenType(){
  const data=hubTypeData();if(!data||!data.length)return;
  const t=hubCurTopic();
  hubT={data,item:null,score:0,total:0,kind:t.id==='heb-root'?'root':'syn',used:new Set(),_done:false};
  hEl('hubTypeTitle').textContent=t.id==='heb-root'?'⌨️ הקלידו את השורש':'⌨️ הקלידו מילה נרדפת';
  hubShow('hubType');hubNextTypeItem();
}
function hubNextTypeItem(){
  const D=hubT;if(!D||D._done)return;let it=null,tries=0;
  do{it=D.data[(Math.random()*D.data.length)|0];tries++;}while(D.used.has(it.w)&&tries<30&&D.used.size<D.data.length);
  D.item=it;D.used.add(it.w);
  hEl('hubTypeMsg').innerHTML=D.kind==='root'
    ?'מהו השורש של המילה: <b style="font-size:20px">'+hEsc(it.w)+'</b><br><span style="font-size:13.5px">כתבו שלוש אותיות שורש, למשל ש־מ־ע או שמע</span>'
    :'כתבו מילה נרדפת ל: <b style="font-size:20px">'+hEsc(it.w)+'</b>';
  hEl('hubTypeInput').value='';hEl('hubTypeFb').innerHTML='';
  hEl('hubTypeScore').textContent='נכון: '+D.score+' מתוך '+D.total;
  try{hEl('hubTypeInput').focus();}catch(e){}
}
function hubCheckType(){
  const D=hubT;if(!D||!D.item)return;const v=hubNormType(hEl('hubTypeInput').value);
  if(!v)return;D.total++;
  const ok=D.item.a.some(a=>hubNormType(a)===v);
  if(ok){D.score++;hEl('hubTypeFb').innerHTML='<div class="fb good">✅ נכון! '+hEsc(D.item.w)+' ← '+hEsc(D.item.a[0])+'</div>';}
  else hEl('hubTypeFb').innerHTML='<div class="fb bad">התשובה: <b>'+hEsc(D.item.a.join(' · '))+'</b> — נסו לזכור לפעם הבאה</div>';
  hEl('hubTypeScore').textContent='נכון: '+D.score+' מתוך '+D.total;
  setTimeout(()=>{if(hubT===D&&!D._done)hubNextTypeItem();},1600);
}
function hubTypeFinish(){const D=hubT;if(!D)return;D._done=true;hEl('hubTypeEndScore').textContent='ענית נכון על '+D.score+' מתוך '+D.total+' מילים';hEl('hubTypeInput').classList.add('h-hidden');hEl('hubTypeBtns').classList.add('h-hidden');hEl('hubTypeEnd').classList.remove('h-hidden');}
function hubTypeResume(){const D=hubT;if(!D)return;D._done=false;hEl('hubTypeEnd').classList.add('h-hidden');hEl('hubTypeInput').classList.remove('h-hidden');hEl('hubTypeBtns').classList.remove('h-hidden');hubNextTypeItem();}
// expose
/* כוכב הכיתה (shared/world.js): פותח נושא ישר לתרגול, וחוזר לדף הבית. גם בקישור: #t=מזהה */
window.LEARN_GO=function(id){
  // הדבר הראשון ביום מהכוכב: חזרה קצרה, ואחריה הנושא שנבחר
  if(window.hubDataReady&&hubDayAsked!==hubDayNo()&&hubDayDue().length&&hubStartDay(id))return true;
  if(id==='math'){hubOpenMath();return true;}
  const f=hubFindTopic(id);if(!f)return false;
  hubOpenSubject(f.subj.id);hubBookIdx=f.bookIdx;hubRenderSubject();hEl('hubTopicSel').value=id;hubTopicChanged();
  if(!(window.hubPickHow&&window.hubPickHow()))hubStart('train');return true;
};
window.LEARN_HOME=function(){hubRenderHome();hubShow('hubHome');};
window.hubOpenMath=hubOpenMath;window.hubCloseMath=hubCloseMath;window.hubMathStartTopic=hubMathStartTopic;
window.hubOpenSubject=hubOpenSubject;window.hubNow=function(){return hubSubj;};window.hubSetBook=hubSetBook;
window.hubTopicChanged=hubTopicChanged;window.hubStart=hubStart;window.hubSumSpeak=hubSumSpeak;window.hubChapter=hubChapter;window.hubExam=hubExam;window.hubOpenPrep=hubOpenPrep;window.hubPrepGo=hubPrepGo;window.hubOpenExamPrep=hubOpenExamPrep;window.hubOpenStory=hubOpenStory;window.hubPickHow=hubPickHow;window.hubPrepSpeak=hubPrepSpeak;
window.hubSelect=hubSelect;window.hubCheck=hubCheck;window.hubNext=hubNext;
window.hubAgain=hubAgain;window.hubAgainTrain=hubAgainTrain;window.hubMathAnswered=hubMathAnswered;window.hubMathTestDone=hubMathTestDone;window.hubStartFocus=hubStartFocus;
window.hubPickTopic=hubPickTopic;window.hubContinue=hubContinue;window.hubStartDaily=hubStartDaily;window.hubToggleDaily=hubToggleDaily;window.hubToggleMore=hubToggleMore;
window.hubOpenLearn=hubOpenLearn;window.hubLearnNav=hubLearnNav;window.hubLearnToTrain=hubLearnToTrain;window.hubLearnToTest=hubLearnToTest;
window.hubSpeakQ=hubSpeakQ;window.hubSpeak=hubSpeak;window.hubReportToggle=hubReportToggle;window.hubReportCopy=hubReportCopy;
window.hubOpenCards=hubOpenCards;window.hubFlipCard=hubFlipCard;window.hubMarkCard=hubMarkCard;window.hubCardWhy=hubCardWhy;window.hubCardsToTrain=hubCardsToTrain;
window.hubLearnSpeak=hubLearnSpeak;window.hubPsgToggle=hubPsgToggle;window.hubStartDue=hubStartDue;
window.hubOpenMatch=hubOpenMatch;window.hubOpenDict=hubOpenDict;window.hubNextDictWord=hubNextDictWord;window.hubCheckDict=hubCheckDict;window.hubDictFinish=hubDictFinish;window.hubDictResume=hubDictResume;window.hubHomeFromEnd=hubHomeFromEnd;
window.hubOpenType=hubOpenType;window.hubNextTypeItem=hubNextTypeItem;window.hubCheckType=hubCheckType;window.hubTypeFinish=hubTypeFinish;window.hubTypeResume=hubTypeResume;
window.hubShare=hubShare;window.hubCopyShare=hubCopyShare;
window.hubSetGoal=hubSetGoal;window.hubGoalSwap=hubGoalSwap;window.hubGoalCancel=hubGoalCancel;window.hubReqReward=hubReqReward;window.hubApproveReq=hubApproveReq;window.hubOpenMap=hubOpenMap;window.hubMapGo=hubMapGo;window.hubOpenParent=hubOpenParent;window.hubShareWeek=hubShareWeek;window.hubCopyWeek=hubCopyWeek;
window.hubOpenProfiles=hubOpenProfiles;window.hubEnterGuest=hubEnterGuest;window.hubExitGuest=hubExitGuest;window.hubProfilesHome=hubProfilesHome;window.hubSelectProfile=hubSelectProfile;window.hubSetProfEmoji=hubSetProfEmoji;window.hubCreateProfile=hubCreateProfile;window.hubRenameProfile=hubRenameProfile;window.hubDeleteProfile=hubDeleteProfile;window.hubExportProfile=hubExportProfile;window.hubImportPanel=hubImportPanel;window.hubImportProfile=hubImportProfile;window.hubCopyProfCode=hubCopyProfCode;
document.addEventListener('DOMContentLoaded',function(){hubProfilesInit();});
})();
