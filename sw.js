/* Service worker של כל האתר (13/11/2026): האתר עובד גם בלי אינטרנט.
   כשיש רשת — תמיד הגרסה החדשה (רשת קודם); בלי רשת או ברשת איטית — העותק השמור.
   מוחק רק מטמונים שמתחילים ב-"site-", כדי לא לפגוע במטמונים של כיתה ד׳ ו־ו׳. */
const C='site-102';
const CORE=['./','index.html','manifest.webmanifest','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','shared/site-bar.js','shared/cloud.js','shared/kit-theme.css','shared/home.css'];
const PAGES=['moadim/','moadim/moadim.css','moadim/moadim.js','moadim/data/bereshit.json','moadim/data/shemot.json','moadim/data/vayikra.json','moadim/data/bamidbar.json','moadim/data/devarim.json','moadim/data/hagim.json','puzzles/','puzzles/puzzles.css','puzzles/text.js','puzzles/logic.js','puzzles/puzzles.js','backup/','backup/backup.css','backup/backup.js','parents/','parents/parents.css','parents/parents.js','story-lab/','story-lab/story.css','story-lab/logic.js','story-lab/story.js','percent-lab/','percent-lab/percent.css','percent-lab/logic.js','percent-lab/percent.js','english/','english/app.css','english/content.js','english/rules.js','english/speak.js','english/app.js','lab3d/','lab3d/logic.js','lab3d/gl.js','lab3d/lab.js','grade6-station/','grade6-station/station.css','grade6-station/gl.js','grade6-station/rules.js','grade6-station/model.js','grade6-station/station.js','tiles-lab/','tiles-lab/tiles.css','tiles-lab/logic.js','tiles-lab/tiles.js','steps-lab/','steps-lab/steps.css','steps-lab/logic.js','steps-lab/steps.js','tens-lab/','tens-lab/tens.css','tens-lab/logic.js','tens-lab/tens.js','shared/lab.js','shared/lab.css','shared/labinfo.js','frac-lab/','frac-lab/frac.css','frac-lab/logic.js','frac-lab/text.js','frac-lab/frac.js','space-lab/','space-lab/space.css','space-lab/world.js','space-lab/logic.js','space-lab/gl.js','space-lab/space.js','grade1-learning/','grade1-learning/sheets/','grade1-learning/gen1.js','grade1-learning/test-spec.js','grade1-learning/hands.js','grade1-learning/hands-he.js','grade1-learning/flow.js','grade1-learning/flow.css','grade1-learning/train.js','grade1-learning/story.js','grade1-learning/story.css','grade1-learning/train.css','grade1-learning/hands.css','grade1-learning/en/g1.js','grade1-learning/en/g1.css','grade1-learning/vocab/math.json','grade1-learning/vocab/heb.json','grade1-learning/gloss/math.json','grade1-learning/gloss/heb.json','shared/lang.js','shared/lang.css','shared/voice.js','shared/hub-review.js','shared/hub.js','shared/hub-math.js','shared/hub-ui.js','shared/hub.css','shared/play-en.js','shared/play.js','shared/hint.js','shared/planet-models.js','shared/learn.js','shared/learn-models.js','shared/planet.js','shared/bridge.js','shared/cal.js','shared/season.js','shared/days.js','shared/world.js','shared/world.css','shared/play.css','adi-english-game/','grade2-learning/','grade2-learning/nest.js','grade2-learning/data/data_hebrew.json','grade2-learning/data/data_torah.json','grade2-learning/data/data_science.json','grade2-math/','grade2-math/gen2.js','grade2-math/journey.js','grade2-math/gen2b.js','grade2-math/journey.css','grade2-math/sheets/','grade2-math/test-spec.js','grade4-learning/','grade4-mivdak/','grade4-math-test/','grade4-math-test/gen.js','grade4-path/','grade4-path/course.js','grade4-path/city.js','grade4-path/city.css','grade4-path/lang-init.js','grade4-path/vocab.json','grade4-path/gloss.json','grade6-learning/','grade6-path/','grade6-path/test/','grade6-path/sheets/','grade6-path/test-spec.js','grade6-path/records.js','grade6-path/records.css','grade6-path/course.js','grade6-path/gen-fr.js','grade6-path/gen-prep.js','grade6-path/gen-hub.js','grade6-path/lang-init.js','grade6-path/vocab.json','grade6-path/gloss.json','grade3-learning/','grade3-learning/machine.js','grade3-learning/data/data_hebrew.json','grade3-learning/data/data_torah.json','grade3-learning/data/data_navi.json','grade3-learning/data/data_science.json','grade5-learning/','grade5-learning/paper.js','grade5-learning/data/data_hebrew.json','grade5-learning/data/data_torah.json','grade5-learning/data/data_navi.json','grade5-learning/data/data_science.json','grade3-math/','grade3-math/test/','grade3-math/sheets/','grade3-math/test-spec.js','grade3-math/gen3.js','grade3-math/tools3.js','grade3-math/course.js','grade3-math/milestones.js','grade3-math/milestones.css','grade3-math/lang-init.js','grade3-math/vocab.json','grade3-math/gloss.json','grade5-math/','grade5-math/test/','grade5-math/sheets/','grade5-math/test-spec.js','shared/testkit.js','shared/testkit.css','shared/sheetkit.js','shared/sheetkit.css','grade5-math/gen-num.js','grade5-math/gen-geo.js','grade5-math/tools5.js','grade5-math/course.js','grade5-math/mysteries.js','grade5-math/lesson-dec.css','grade5-math/lesson-dec.js','grade5-math/cases.js','grade5-math/cases.css','grade5-math/lang-init.js','grade5-math/vocab.json','grade5-math/gloss.json','grade6-hebrew/','grade6-hebrew/content.js','grade6-hebrew/tools.js','grade6-hebrew/tools.css','grade6-hebrew/course.js','grade6-hebrew/lang-init.js','grade6-hebrew/vocab.json','grade6-hebrew/gloss.json','shared/grades.js','shared/path.js','shared/think.js','shared/explain.js','shared/explain.css','shared/path.css','shared/mathwidgets.js','shared/mathwidgets.css','shared/mathwidgets6.js','shared/mathwidgets6.css','shared/mathwidgets5.js','shared/mathwidgets5.css','math-test-prep/','math-test-prep/en.js','math-test-prep/lang-init.js','math-test-prep/vocab.json','math-test-prep/gloss.json','math-test-fractions/','math-test-fractions/en.js','math-test-fractions/lang-init.js','math-test-fractions/vocab.json','math-test-fractions/gloss.json','shared/tr.js','dvir-melachim/','reading/','english-boost/','english-boost/engine.js','english-boost/roots.js','english-boost/activities.js','english-boost/content/editor.json','english-boost/content/topic-past-continuous.json','english-boost/content/topic-comparatives.json','english-boost/content/topic-gerund-infinitive.json','english-boost/content/topic-modals.json','english-boost/content/topic-second-conditional.json','english-boost/content/topic-relative-clauses.json','english-boost/content/topic-passive.json','english-boost/content/topic-word-order.json','english-boost/content/topic-word-choice.json','english-boost/content/topic-there-is.json','english-boost/platform.js','english-boost/manifest.webmanifest','english-boost/icon-192.png','english-boost/apple-touch-icon.png','english-boost/content/topic-present-simple-continuous.json','english-boost/content/topic-present-perfect.json','english-boost/content/topic-articles.json','english-boost/content/topic-past-vs-present-perfect.json','english-boost/content/topic-future.json','english-boost/content/topic-time-conditional-clauses.json','english-boost/content/topic-questions.json','english-boost/content/topic-subject-verb.json','english-boost/content/topic-countable-uncountable.json','english-boost/content/topic-prepositions.json','grade4-learning/en/ui.js','grade4-learning/data/data_eng.json','grade4-learning/data/data_halacha.json','grade4-learning/data/data_hebrew_a.json','grade4-learning/data/data_hebrew_b.json','grade4-learning/data/data_mishna.json','grade4-learning/data/data_navi.json','grade4-learning/data/data_science.json','grade4-learning/data/data_tefilla.json','grade4-learning/data/data_torah.json','grade6-learning/en/ui.js','grade6-learning/data/data_hal_weekly.json','grade6-learning/data/data_halacha.json','grade6-learning/data/data_hebrew.json','grade6-learning/data/data_history.json','grade6-learning/data/data_mishna.json','grade6-learning/data/data_navi.json','grade6-learning/data/data_science.json','grade6-learning/data/data_tefilla.json','grade6-learning/data/data_torah.json','grade6-learning/data/data_torah2.json','grade4-math-test/en.js','grade4-math-test/sheets/','review-sheets/','mdryk-claude-code.html'];
/* 25/12/2026: ההתקנה מחכה רק ל-CORE, כדי שהאתר יהיה מוכן מיד. הדפים וההקלטות יורדים אחר כך ברקע (fill),
   וממשיכים מאותו מקום אם סגרו באמצע. הגרסה הקודמת נמחקת רק אחרי שכל הדפים החדשים שמורים.
   שמות ההקלטות נגזרים מהתוכן, ולכן יש להן מטמון קבוע שלא מתאפס בעדכון של האתר. */
const AUDIO='lh-audio',LIST='grade1-learning/audio/list.json';
const isAudio=p=>/\/grade1-learning\/audio\/[^/]+\.mp3$/.test(p);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>
  c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil(fill())});
const oldCaches=async()=>(await caches.keys()).filter(k=>k.startsWith('site-')&&k!==C);
// מוריד מה שחסר, 6 בכל פעם. מחזיר false אם הרשת נפלה באמצע (קובץ שלא קיים בשרת לא עוצר)
async function get(c,urls,opt){
  let i=0,ok=true;
  await Promise.all(Array.from({length:6},async()=>{while(ok&&i<urls.length){const u=urls[i++];
    try{if(await c.match(u))continue;const n=await fetch(new Request(u,opt));if(n.status===200)await c.put(u,n);}catch(_){ok=false;}}}));
  return ok;
}
let filling=null;
function fill(){return filling||(filling=work().catch(()=>{}).then(()=>{filling=null;}));}
async function work(){
  const c=await caches.open(C);
  if(await c.match('fill-done'))return;
  if(!await get(c,PAGES,{cache:'reload'}))return;
  const a=await caches.open(AUDIO);
  for(const k of await oldCaches()){
    const o=await caches.open(k);
    for(const r of await o.keys()){const p=new URL(r.url).pathname;if(isAudio(p)&&!await a.match(p)){const v=await o.match(r);if(v&&v.status===200)await a.put(p,v);}}
    await caches.delete(k);
  }
  const res=await fetch(LIST,{cache:'reload'});if(!res.ok)return;
  const list=await res.json();
  if(!await get(a,list,{}))return;
  const keep=new Set(list.map(u=>new URL(u,self.registration.scope).pathname));
  for(const r of await a.keys())if(!keep.has(new URL(r.url).pathname))await a.delete(r);
  await c.put('fill-done',new Response('1'));
}
// העותק השמור: קודם מהגרסה הזאת, ואם היא עוד יורדת — מהקודמת
async function find(r){
  for(const k of [C,...await oldCaches()]){const s=await (await caches.open(k)).match(r,{ignoreSearch:true});if(s)return s;}
}
// הקלטה שמורה כשהדפדפן מבקש חלק מהקובץ (Range) — Safari מנגן אודיו רק עם תשובה 206
async function partial(saved,range){
  const buf=await saved.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range)||[];
  const start=+(m[1]||0),end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
  return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':saved.headers.get('Content-Type')||'audio/mpeg',
    'Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==self.location.origin)return;
  if(u.pathname.includes('/shared/voice/'))return;   // הקלטות של ההקראה: לא נשמרות, כדי לא לתפוס מקום בטלפון
  if(r.mode==='navigate')e.waitUntil(fill());
  if(isAudio(u.pathname)){
    const range=r.headers.get('range');
    e.respondWith((async()=>{const saved=await (await caches.open(AUDIO)).match(u.pathname)||await find(u.pathname);
      return saved?(range?partial(saved,range):saved):fetch(r);})());
    return;
  }
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    // קובץ עם גרסה (?v=) לא משתנה אף פעם: אם בדיוק הוא שמור, לא מורידים שוב
    if(/[?&]v=[0-9a-f]{8}\b/.test(u.search)){const same=await cache.match(r);if(same)return same;}
    const net=fetch(r).then(n=>{if(n.ok&&n.type==='basic')cache.put(r,n.clone()).catch(()=>{});return n;});
    const saved=await find(r);
    net.catch(()=>{});
    if(!saved)return net.catch(()=>r.mode==='navigate'?find('./'):Response.error());
    // יש עותק שמור: מחכים לרשת עד 4 שניות, ואז מגישים את העותק
    const slow=new Promise(res=>setTimeout(()=>res(saved),4000));
    try{return await Promise.race([net,slow]);}catch(_){return saved;}
  })());
});
