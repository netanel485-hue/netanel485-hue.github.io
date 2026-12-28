/* משווה את המרכזים של כיתות ד׳ ו־ו׳ בין שתי גרסאות, מסך אחרי מסך: node tools/hub-diff.cjs [origin/main]
   אותו "ילד" (אותו שעון, אותה הגרלה, אותן תשובות) משתמש בשתי הגרסאות, ומשווים אחרי כל צעד מה מוצג, מה נשמר ואיך זה מעוצב.
   לשינוי שלא אמור לשנות התנהגות (רפקטורינג). כשמשנים התנהגות בכוונה, ההבדלים שיודפסו הם בדיוק השינוי. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), ref = process.argv[2] || 'origin/main', only = process.argv[3] || '', old = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-old-'));
execFileSync('bash', ['-c', 'git -C "$1" archive "$2" | tar -x -C "$3"', '-', root, ref, old]);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const serve = dir => http.createServer((q, r) => { let p = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const A = serve(old), B = serve(root);

/* רץ בתוך הדף */
function kit() {
  let s = 1; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; window.seed = n => { s = n; };
  window.requestIdleCallback = undefined; window.setInterval = () => 0; Element.prototype.animate = undefined;
  navigator.share = undefined; window.speechSynthesis && (speechSynthesis.speak = () => {});
  const norm = h => h.replace(/\bg[46]-?(tap|opts|enddetail|toast|fly|conf|SoundBtn|OptsBtn|EndStars|EndBest|EndDetailBtn)/g, 'hub-$1').replace(/\bhub(SoundBtn|OptsBtn|EndStars|EndBest|EndDetailBtn)/g, 'hub-$1').replace(/localhost:\d+/g, 'localhost').replace(/ style=""/g, '').replace(/>\s+</g, '><').replace(/\?v=\w+/g, '');
  const V = ['hubHome', 'hubSubject', 'hubQuiz', 'hubEnd', 'hubLearn', 'hubCards', 'hubMatch', 'hubDict', 'hubType', 'mathWrap', 'hubMap', 'hubParent', 'hubProfiles'];
  const cut = r => { r = r.cloneNode(true); r.querySelectorAll('#hmWorld,script,style,.h-burst').forEach(e => e.remove()); return r; };
  window.snap = css => { const v = V.filter(x => !document.getElementById(x).classList.contains('h-hidden')), els = v.map(x => document.getElementById(x)), o = { v, body: norm(document.body.className) };
    o.html = els.map(e => norm(cut(e).outerHTML)).join('\n'); const ls = {}; for (const k of Object.keys(localStorage).sort()) if (!/^cloud|^worldV1|^questV1/.test(k)) ls[k] = localStorage[k].replace(/"stickers":\[[^\]]*\]/, ''); /* המדבקה נבחרת בטיימר של play.js */ o.ls = JSON.stringify(ls);
    if (css) { o.css = []; const all = [document.body, ...document.querySelectorAll('header.h-top,header.h-top *'), ...els.flatMap(e => [e, ...e.querySelectorAll('*')])].filter(e => !e.closest('#hmWorld,.h-burst'));
      for (const e of all) for (const ps of [null, '::before', '::after']) { const c = getComputedStyle(e, ps); if (ps && c.content === 'none') continue; let t = ''; for (let i = 0; i < c.length; i++) { const n = c[i]; if (n.startsWith('--')) continue; t += n + ':' + c.getPropertyValue(n) + ';'; }
        o.css.push(norm(e.tagName + '#' + e.id + '.' + e.getAttribute('class') + (ps || '')) + '¦' + t.replace(/\bg[46](?=[a-z])/g, 'hub').replace(/localhost:\d+/g, '')); } }
    return o; };
  window.click = i => { const O = document.querySelectorAll('#hubOpts .opt'); if (O[i % O.length].disabled) i++; O[i % O.length].click(); hubCheck(); };
}
/* הצעדים: [שם, פונקציה בדף, בודקים עיצוב?, הדף נטען מחדש?] */
function steps(topics, books) {
  const S = [], add = (n, f, a, css) => S.push({ n, f, a, css });
  const open = `const op=([s,b,t])=>{hubOpenSubject(s);hubSetBook(b);hubPickTopic(t);};`;
  add('בית', '()=>LEARN_HOME()', 0, 1); add('נושא יומי', '()=>hubToggleDaily()', 0, 1); add('מפה', '()=>hubOpenMap()', 0, 1); add('הורים', '()=>hubOpenParent()', 0, 1);
  topics.forEach((t, i) => {
    const css = i % 6 === 0;
    add('מקצוע ' + t, `t=>{${open}op(t)}`, t, css);
    add('אימון ' + t, `t=>{${open}op(t);hubStart('train');for(let i=0;i<5;i++){click(i);if(i%2)click(i+1);if(i<4)hubNext()}}`, t, css);
    add('סוף אימון ' + t, `()=>{for(let i=0;i<14&&!document.getElementById('hubQuiz').classList.contains('h-hidden');i++){click(i*3);click(i*3+1);click(i*3+2);hubNext()}}`, 0, css);
    if (i % 2 === 0) add('ממוקד ' + t, `()=>{hubStartFocus();if(!document.getElementById('hubQuiz').classList.contains('h-hidden')){click(0);click(1)}}`);
    add('מבחן ' + t, `t=>{${open}op(t);hubStart('test');for(let i=0;i<10;i++){click(i%3);hubNext()}}`, t);
    add('מעורב ' + t, `t=>{${open}op(t);hubStart('mixed');click(2)}`, t);
    add('חיזוק ' + t, `t=>{${open}op(t);hubStart('review');for(let i=0;i<10&&!document.getElementById('hubQuiz').classList.contains('h-hidden');i++){click(i);click(i+1);click(i+2);hubNext()}}`, t);
    if (i % 3 === 0) add('הכנה כוללת ' + t, `t=>{${open}op(t);hubStart('prep');for(let i=0;i<15;i++){click(i);hubNext()}}`, t);
    add('לימוד ' + t, `t=>{${open}op(t);if(!document.getElementById('hubLearnBtn').classList.contains('h-hidden')){hubOpenLearn();try{hubLearnNav(1)}catch(e){}}}`, t, css);
    add('כרטיסיות ' + t, `t=>{${open}op(t);hubOpenCards();hubFlipCard();hubMarkCard(true);hubFlipCard();hubMarkCard(false)}`, t, css);
    add('זוגות והקלדה ' + t, `t=>{${open}op(t);for(const [b,f] of [['hubMatchBtn',hubOpenMatch],['hubTypeBtn',hubOpenType],['hubDictBtn',hubOpenDict]])if(!document.getElementById(b).classList.contains('h-hidden')){f();return}}`, t, css);
    add('בחירה ' + t, `t=>{LEARN_GO(t[2]);const b=document.getElementById('hubPickBox');const h=b?b.innerHTML:'';if(b)b.querySelector('[data-do=train]').click();return h}`, t);
  });
  add('בית אחרי למידה', '()=>LEARN_HOME()', 0, 1); add('יעד', '()=>{hubSetGoal("rounds");hubGoalSwap();hubSetGoal("grads")}', 0, 1);
  add('מפה אחרי', '()=>hubOpenMap()', 0, 1); add('הורים אחרי', '()=>hubOpenParent()', 0, 1); add('סיכום שבועי', '()=>hubShareWeek()'); add('שיתוף', '()=>{LEARN_HOME();hubShare()}');
  if (topics.some(t => t[2] === 'nav-gideon')) { add('הכנה למבחן', '()=>hubOpenPrep()', 0, 1); add('פרק', '()=>{const t=hubPT();hubChapter(t.id,0);for(let i=0;i<8;i++){click(i);click(i+1);click(i+2);hubNext()}}', 0, 1); add('מבחן לדוגמה', '()=>{hubExam(hubPT().id);for(let i=0;i<20;i++){click(i);hubNext()}}', 0, 1); }
  books.forEach(([b, t, n]) => {
    const css = n % 6 === 0;
    add('חשבון ' + t, `([b,t])=>{hubMathStartTopic(t);for(let L=0;L<NUM_LEVELS;L+=2){S.level=L;seed(L+5);nextTrainQ();const o=[...document.querySelectorAll('#tQ .opt')];if(o.length){o[L%o.length].click();o[(L+1)%o.length].click()}}}`, [b, t], css);
    add('חשבון ברצף ' + t, `([b,t])=>{hubMathStartTopic(t);for(let i=0;i<6;i++){seed(i+9);nextTrainQ();const o=[...document.querySelectorAll('#tQ .opt')].find(o=>(o.dataset.v??o.textContent)===tCurrent.answer);if(o)o.click()}}`, [b, t]);
    add('מבחן בחשבון ' + t, `([b,t])=>{hubMathStartTopic(t);showTest();seed(3);newTest();document.querySelectorAll('#test .opt,.qcard .opt').forEach((o,i)=>i%4===1&&o.click());grade()}`, [b, t], css);
  });
  add('עמודים', `()=>{const k=Object.keys(BOOKLETS)[1];setBooklet(isNaN(+k)?k:+k);showSharePanel('א','http://x');updatePagesPreview();updateCumPreview();return document.body.lastElementChild.outerHTML}`, 0, 1);
  add('דף הבית בסוף', '()=>LEARN_HOME()', 0, 1);
  return S;
}
let bad = 0;
async function job(b, g, lang, w, part) {   /* part: חצי מהנושאים, כדי שהבדיקה המלאה תרוץ במקביל */
  const name = `כיתה ${g} ${lang} ${w}${part === undefined ? '' : ' חלק ' + (part + 1)}`, errs = [[], []];
  const open = async (srv, i) => { const x = await b.newContext({ timezoneId: 'UTC', viewport: { width: w, height: 812 }, serviceWorkers: 'block', reducedMotion: 'reduce' }); await x.route(u => u.hostname !== 'localhost' || /shared\/(world|cloud)\.js/.test(u.pathname), r => r.abort());
    await x.addInitScript(kit); const p = await x.newPage(); p.on('pageerror', e => errs[i].push(e.message.split('\n')[0])); p.on('dialog', d => d.accept());
    await p.clock.setFixedTime(Date.parse('2026-12-01T14:00:00Z')); const base = g === 4 ? 'hub4ProgV1' : 'hubProgV1', U = `http://localhost:${srv.address().port}/grade${g}-learning/`;
    await x.addInitScript(([k, g, l]) => { if (!localStorage[k]) { localStorage['g' + g + 'lang'] = l; localStorage[k] = JSON.stringify({ v: 1, active: 'a', list: [{ id: 'a', name: 'א', emoji: '🦊' }] }); } }, [base + ':profiles', g, lang]);
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.hubDataReady && window.Play);
    await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}'; document.head.append(s); if (typeof DATA_NAVI !== 'undefined') window.hubPT = () => DATA_NAVI.topics.find(t => t.prep); });
    return p; };
  const [p, q] = await Promise.all([open(A, 0), open(B, 1)]);
  const meta = p => p.evaluate(() => { const t = []; document.querySelectorAll('.h-scard[onclick*="hubOpenSubject("]').forEach(c => { const s = /hubOpenSubject\('([^']+)'/.exec(c.getAttribute('onclick'))[1]; hubOpenSubject(s); const n = Math.max(1, document.querySelectorAll('#hubBookTabs button').length); for (let b = 0; b < n; b++) { hubSetBook(b); [...document.getElementById('hubTopicSel').options].forEach(o => t.push([s, b, o.value])); } });
    let i = 0; return [t, Object.entries(BOOKLETS).flatMap(([k, b]) => b.topics.map(x => [k, x.id, i++]))]; });
  const [mp, mq] = await Promise.all([meta(p), meta(q)]); if (JSON.stringify(mp) !== JSON.stringify(mq)) { bad++; console.log('✗', name, 'רשימת הנושאים שונה'); }
  const every = w === 375 && lang === 'he' ? 1 : 8, mine = i => part === undefined ? i % every === 0 : i % 3 === part, S = steps(mp[0].filter((t, i) => mine(i) || t[2] === 'nav-gideon'), mp[1].filter((t, i) => mine(i))); let diff = 0;
  const run = (p, s, i) => p.evaluate(async ([f, a, i, css, slow]) => { seed(i * 7919 + 13); let r, er; try { r = (0, eval)('(' + f + ')')(a); } catch (e) { er = e.message; } if (slow) await new Promise(r => setTimeout(r, 150)); /* התרגום לאנגלית מגיע רגע אחרי הציור */ const o = snap(css); o.r = typeof r === 'string' ? r.replace(/localhost:\d+/g, '') : ''; o.er = er; return o; }, [s.f, s.a, i, !!s.css, lang !== 'he']);
  for (let i = 0; i < S.length; i++) { const [a, c] = await Promise.all([run(p, S[i], i), run(q, S[i], i)]), out = [];
    if (i % 25 === 0 && a.er) console.log('  הצעד נכשל בשתי הגרסאות:', S[i].n, a.er);
    for (const k of ['v', 'body', 'html', 'ls', 'r', 'er']) { const x = JSON.stringify(a[k]) || '', y = JSON.stringify(c[k]) || ''; if (x !== y) { let d = 0; while (x[d] === y[d]) d++; out.push(`${k}: …${x.slice(Math.max(0, d - 60), d + 120)}\n      ↔ …${y.slice(Math.max(0, d - 60), d + 120)}`); } }
    if (a.css) { let n = 0; if (a.css.length !== c.css.length) out.push(`מספר הרכיבים ${a.css.length} ↔ ${c.css.length}`); else a.css.forEach((x, j) => { if (x === c.css[j]) return; if (n++ > 2) return; const [h, s1] = x.split('¦'), P = s1.split(';'), Q = c.css[j].split('¦')[1].split(';'); out.push(`עיצוב ${h.slice(0, 90)}: ` + P.map((z, k) => z !== Q[k] ? z.slice(0, 80) + ' ↔ ' + (Q[k] || '').slice(0, 80) : '').filter(Boolean).slice(0, 4).join(' ; ')); }); }
    if (out.length) { bad++; if (diff++ < (+process.env.MAX || 3)) console.log('✗', name, '·', S[i].n, '\n     ', out.join('\n      ')); } }
  if (JSON.stringify([...new Set(errs[0])]) !== JSON.stringify([...new Set(errs[1])])) { bad++; console.log('✗', name, 'שגיאות בדף', errs.map(e => [...new Set(e)])); }
  console.log(diff ? '✗' : '✓', name, S.length, 'צעדים', diff ? diff + ' שונים' : 'זהים'); await p.context().close(); await q.context().close();
}
(async () => { const b = await chromium.launch(), J = [...[0, 1, 2].flatMap(i => [[6, 'he', 375, i], [4, 'he', 375, i]]), [4, 'en', 375], [6, 'en', 375], [4, 'bi', 375], [6, 'bi', 375], [4, 'he', 1024], [6, 'he', 1024]].filter(j => !only || j.join('-').startsWith(only));
  const one = async () => { while (J.length) { const j = J.shift(); await job(b, ...j).catch(e => { bad++; console.log('✗', ...j, e.message.split('\n').slice(0, 3).join(' ')); }); } }; await Promise.all([one(), one(), one(), one()]);
  await b.close(); A.close(); B.close(); fs.rmSync(old, { recursive: true }); console.log(bad ? bad + ' הבדלים' : 'אין הבדלים מול ' + ref); process.exit(bad ? 1 : 0); })();
