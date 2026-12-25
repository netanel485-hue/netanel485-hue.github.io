/* Service worker של כל האתר (13/11/2026): האתר עובד גם בלי אינטרנט.
   כשיש רשת — תמיד הגרסה החדשה (רשת קודם); בלי רשת או ברשת איטית — העותק השמור.
   מוחק רק מטמונים שמתחילים ב-"site-", כדי לא לפגוע במטמונים של כיתה ד׳ ו־ו׳. */
const C='site-33';
const CORE=['./','index.html','manifest.webmanifest','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','shared/site-bar.js','shared/cloud.js','shared/kit-theme.css'];
const PAGES=['grade1-learning/','grade1-learning/sheets/','grade1-learning/gen1.js','grade1-learning/test-spec.js','grade1-learning/hands.js','grade1-learning/hands-he.js','grade1-learning/hands.css','grade1-learning/en/g1.js','grade1-learning/en/g1.css','grade1-learning/vocab/math.json','grade1-learning/vocab/heb.json','grade1-learning/gloss/math.json','grade1-learning/gloss/heb.json','shared/lang.js','shared/lang.css','shared/play-en.js','shared/play.js','shared/play.css','adi-english-game/','grade2-math/','grade2-math/gen2.js','grade2-math/sheets/','grade2-math/test-spec.js','grade4-learning/','grade4-mivdak/','grade6-learning/','grade6-path/','grade6-path/test/','grade6-path/sheets/','grade6-path/test-spec.js','grade6-path/course.js','grade6-path/gen-fr.js','grade6-path/gen-prep.js','grade6-path/gen-hub.js','grade6-path/lang-init.js','grade6-path/vocab.json','grade6-path/gloss.json','grade3-math/','grade3-math/test/','grade3-math/sheets/','grade3-math/test-spec.js','grade3-math/gen3.js','grade3-math/tools3.js','grade3-math/course.js','grade3-math/lang-init.js','grade3-math/vocab.json','grade3-math/gloss.json','grade5-math/','grade5-math/test/','grade5-math/sheets/','grade5-math/test-spec.js','shared/testkit.js','shared/testkit.css','shared/sheetkit.js','shared/sheetkit.css','grade5-math/gen-num.js','grade5-math/gen-geo.js','grade5-math/tools5.js','grade5-math/course.js','grade5-math/lang-init.js','grade5-math/vocab.json','grade5-math/gloss.json','grade6-hebrew/','grade6-hebrew/content.js','grade6-hebrew/tools.js','grade6-hebrew/tools.css','grade6-hebrew/course.js','grade6-hebrew/lang-init.js','grade6-hebrew/vocab.json','grade6-hebrew/gloss.json','shared/path.js','shared/path.css','shared/mathwidgets.js','shared/mathwidgets.css','shared/mathwidgets6.js','shared/mathwidgets6.css','shared/mathwidgets5.js','shared/mathwidgets5.css','math-test-prep/','math-test-prep/en.js','math-test-prep/lang-init.js','math-test-prep/vocab.json','math-test-prep/gloss.json','math-test-fractions/','math-test-fractions/en.js','math-test-fractions/lang-init.js','math-test-fractions/vocab.json','math-test-fractions/gloss.json','shared/tr.js','dvir-melachim/','reading/','english-boost/','english-boost/engine.js','english-boost/activities.js','english-boost/content/editor.json','english-boost/content/topic-past-continuous.json','english-boost/content/topic-comparatives.json','english-boost/content/topic-gerund-infinitive.json','english-boost/content/topic-modals.json','english-boost/content/topic-second-conditional.json','english-boost/content/topic-relative-clauses.json','english-boost/content/topic-passive.json','english-boost/content/topic-word-order.json','english-boost/content/topic-word-choice.json','english-boost/content/topic-there-is.json','english-boost/platform.js','english-boost/manifest.webmanifest','english-boost/icon-192.png','english-boost/apple-touch-icon.png','english-boost/content/topic-present-simple-continuous.json','english-boost/content/topic-present-perfect.json','english-boost/content/topic-articles.json','english-boost/content/topic-past-vs-present-perfect.json','english-boost/content/topic-future.json','english-boost/content/topic-time-conditional-clauses.json','english-boost/content/topic-questions.json','english-boost/content/topic-subject-verb.json','english-boost/content/topic-countable-uncountable.json','english-boost/content/topic-prepositions.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>
  c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).then(()=>
  Promise.allSettled(PAGES.map(u=>c.add(new Request(u,{cache:'reload'})))))
  // ההקלטות של כיתה א׳ (קבצים נפרדים מאז 14/11/2026) — נשמרות ברקע לשימוש בלי אינטרנט
  .then(()=>fetch('grade1-learning/audio/list.json',{cache:'reload'}).then(r=>r.json()).then(list=>
    Promise.allSettled(list.map(u=>c.add(new Request(u,{cache:'reload'}))))).catch(()=>{}))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('site-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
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
  if(r.headers.get('range')&&/\.mp3$/.test(u.pathname)){
    e.respondWith(caches.open(C).then(c=>c.match(u.pathname,{ignoreSearch:true})).then(saved=>saved?partial(saved,r.headers.get('range')):fetch(r)));
    return;
  }
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const net=fetch(r).then(n=>{if(n.ok&&n.type==='basic')cache.put(r,n.clone()).catch(()=>{});return n;});
    const saved=await cache.match(r,{ignoreSearch:true});
    net.catch(()=>{});
    if(!saved)return net.catch(()=>r.mode==='navigate'?cache.match('./'):Response.error());
    // יש עותק שמור: מחכים לרשת עד 4 שניות, ואז מגישים את העותק
    const slow=new Promise(res=>setTimeout(()=>res(saved),4000));
    try{return await Promise.race([net,slow]);}catch(_){return saved;}
  })());
});
