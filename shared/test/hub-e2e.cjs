/* המרכזים של כיתות ב׳, ג׳, ד׳ ו־ו׳: בדיקות שמקבעות את ההתנהגות של המנוע.
   בחירת שאלות, מטבעות, רמות, חיזוק, מבחן, סבב שנעצר, פרופילים, אורח וחשבון.
   הרצה: node shared/test/hub-e2e.cjs [תיקיית אתר אחרת]. הבדיקה מפעילה את הדף כמו ילד ובודקת מה נשמר.
   השוואה מלאה של שתי גרסאות של המנוע: node tools/hub-diff.cjs <גרסה>. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const DAY = 864e5, T0 = Date.parse('2026-11-01T14:00:00Z');   /* יום ראשון, אחר הצהריים. הבדיקה כולה בתוך שבוע אחד */
const HUBS = {
  4: { base: 'hub4ProgV1', topic: 'sci-', subj: 'science', seen: true, dup: true },
  6: { base: 'hubProgV1', topic: 'sci-', subj: 'science', seen: true, gens: 'english' }
};
let bad = 0;

async function hub(b, g) {
  const H = HUBS[g], U = `http://localhost:${srv.address().port}/grade${g}-learning/`;
  const is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', `כיתה ${g}:`, m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
  const x = await b.newContext({ timezoneId: 'UTC', viewport: { width: 375, height: 812 }, serviceWorkers: 'block' });
  await x.route(u => u.hostname !== 'localhost', r => r.abort());   /* לא נוגעים בענן האמיתי */
  const p = await x.newPage(); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף')); p.on('dialog', d => d.accept(d.type() === 'prompt' ? 'שם חדש' : undefined));
  let now = T0; const day = async n => { now += n * DAY; await p.clock.setFixedTime(now); };
  const ready = () => p.waitForFunction(() => window.hubDataReady && window.Play);
  const go = async (h = '') => { await p.goto('about:blank'); await p.goto(U + h); await ready(); };
  const reload = async f => { await Promise.all([p.waitForNavigation(), p.evaluate(f)]); await ready(); };
  const reg = () => p.evaluate(k => JSON.parse(localStorage[k + ':profiles'] || 'null'), H.base);
  const save = () => p.evaluate(k => { const r = JSON.parse(localStorage[k + ':profiles']); return JSON.parse(localStorage[k + ':' + r.active] || 'null'); }, H.base);
  const patch = f => p.evaluate(([k, f]) => { const r = JSON.parse(localStorage[k + ':profiles']), key = k + ':' + r.active, d = JSON.parse(localStorage[key]); (0, eval)('(' + f + ')')(d); localStorage[key] = JSON.stringify(d); }, [H.base, f.toString()]);
  const view = () => p.evaluate(() => (['hubHome', 'hubSubject', 'hubQuiz', 'hubEnd', 'hubLearn', 'hubCards', 'mathWrap', 'hubMap', 'hubParent', 'hubProfiles'].find(v => !document.getElementById(v).classList.contains('h-hidden'))));
  /* כל השאלות של המקצוע, כדי לדעת מה התשובה הנכונה */
  const boot = () => p.evaluate(() => { window.QS = {}; for (const t of DATA_SCIENCE.topics) for (const q of t.questions) (QS[q.q] = QS[q.q] || []).push({ ...q, t: t.id });
    window.now = () => { const q = document.getElementById('hubQText').textContent, o = [...document.querySelectorAll('#hubOpts .opt')].map(x => x.textContent).join('|'); return (QS[q] || []).find(x => x.opts.join('|') === o); };
    /* עונים על שאלה: ok = נכון, fix = טעות ואז תיקון, bad = טועים עד הסוף */
    window.ans = how => { const q = now(), O = document.querySelectorAll('#hubOpts .opt'), w = [...O].map((_, i) => i).filter(i => i !== q.a);
      const c = i => { O[i].click(); hubCheck(); };
      if (how === 'ok') c(q.a); else { c(w[0]); if (O[q.a].disabled) return q; c(how === 'fix' ? q.a : w[1]); } return q; }; });
  const open = (mode, t) => p.evaluate(([s, t, mode]) => { hubOpenSubject(s); if (t) hubPickTopic(t); if (mode) hubStart(mode); }, [H.subj, t, mode]);
  const round = how => p.evaluate(how => { const out = []; for (let i = 0; i < 40 && !document.getElementById('hubQuiz').classList.contains('h-hidden'); i++) { const h = Array.isArray(how) ? how[i % how.length] : how; const q = ans(h); out.push({ q: q.q, lvl: q.lvl, type: q.type, how: h }); hubNext(); } return out; }, how);
  const lvl = L => p.evaluate(L => { document.getElementById('hubLvlSel').value = String(L); }, L);

  /* ---------- פרופילים ---------- */
  await p.clock.setFixedTime(now); await go(); is(await view(), 'hubProfiles', 'כניסה ראשונה: בוחרים שם');
  await p.fill('#hubProfName', 'בדיקה א'); await reload(() => hubCreateProfile());
  const A = (await reg()).active; is([(await reg()).list.length, await view()], [1, 'hubHome'], 'פרופיל ראשון נוצר ונפתח דף הבית');
  await boot(); const ids = await p.evaluate(() => DATA_SCIENCE.topics.map(t => t.id)), [t1, t2, t3, t4] = ids;

  /* ---------- בחירת שאלות ---------- */
  await open('train', t1); let r = await round('bad'); let d = await save();
  is([r.length, new Set(r.map(x => x.q)).size], [10, 10], 'סבב אימון: 10 שאלות שונות'); is(r[0].lvl, 1, 'מתחילים ברמה 1');
  is(d.bank.coins, 2, 'סבב אימון שהכול בו שגוי: 2 מטבעות'); is([d.prog[t1].mastery, d.prog[t1].rounds, d.prog[t1].correct, d.prog[t1].total], [0, 1, 0, 10], 'הרמה לא יורדת, והסבב נרשם');
  is(Object.keys(d.miss[t1]).sort(), r.map(x => x.q).sort(), 'כל טעות נכנסת לחיזוק'); is(d.days['2026-11-01'], 1, 'נרשם יום למידה');
  is(d.last, { subj: H.subj, book: 0, topic: t1 }, 'הנושא האחרון נשמר');
  await p.evaluate(() => hubAgainTrain()); const r2 = await round('bad'); const again = r2.filter(x => r.some(y => y.q === x.q)).length; is(again <= (H.seen ? 4 : 9), true, `בסבב הבא כמעט כל השאלות חדשות (${again} חזרו)`);
  if (H.seen) is(await p.evaluate(k => Object.keys(JSON.parse(localStorage[k])).length > 0, `${H.base}:${A}:seen`), true, 'מה שהילד כבר ראה נשמר לו');

  /* ---------- רמות ומטבעות ---------- */
  const c0 = (await save()).bank.coins; await open('train', t2);
  await p.evaluate(() => { ans('ok'); hubNext(); ans('ok'); hubNext(); }); is((await save()).prog[t2]?.mastery || 0, 0, 'שתי תשובות נכונות: עוד לא עולים');
  await p.evaluate(() => ans('ok')); d = await save(); is([d.prog[t2].mastery, d.bank.coins - c0], [1, 15], 'רצף של 3 נכונות: רמה אחת ו־15 מטבעות');
  is(await p.evaluate(() => { hubNext(); return now().lvl; }), 2, 'השאלה הבאה כבר מהרמה החדשה');
  await round(['ok', 'bad']); d = await save(); is(d.bank.coins - c0, 17, 'סוף הסבב: עוד 2 מטבעות'); is(d.prog[t2].mastery, 1, 'נכון ושגוי לסירוגין: בלי עלייה נוספת');
  await open('train', t3); await round(['ok', 'ok', 'bad']); is((await save()).prog[t3].mastery, 1, '5 כוכבים בלי רצף: עולים רמה');
  await open('train', t4); r = await round('fix'); d = await save(); is([d.prog[t4].mastery, d.prog[t4].correct, Object.keys(d.miss[t4]).length], [0, 0, 10], 'תיקון אחרי טעות: לא נחשב נכון, ונכנס לחיזוק');

  /* ---------- יורדים רמה בתוך הסבב בלבד ---------- */
  await open('', t2); await lvl(2); await p.evaluate(() => { hubStart('train'); for (let i = 0; i < 3; i++) { ans('bad'); hubNext(); } }); is(await p.evaluate(() => now().lvl), 1, '3 טעויות ברצף: יורדים רמה בתוך הסבב'); await round('bad'); is((await save()).prog[t2].mastery, 1, 'הרמה שנצברה נשארת');

  /* ---------- מבחן וסבב מעורב ---------- */
  let c1 = (await save()).bank.coins; await open('test', t4); const e1 = await round('ok'); d = await save();
  is([e1.length, d.prog[t4].mastery, d.bank.coins - c1], [10, 2, 10 + 30], 'מבחן מושלם: 10 מטבעות, ועולים לשתי הרמות שנבחנו');
  c1 = d.bank.coins; await open('test', t4); const e2 = await round(['ok', 'bad']); d = await save(); is([d.prog[t4].mastery, d.bank.coins - c1], [2, 0], 'מבחן של 50%: בלי מטבעות ובלי עלייה');
  is(e2.filter(x => e1.some(y => y.q === x.q)).length < 10, true, 'מבחן שני הוא לא אותו מבחן');
  is(await p.evaluate(t => { hubOpenSubject('science'); hubPickTopic(t); hubStart('test'); const O = document.querySelectorAll('#hubOpts .opt'), q = now(); O[(q.a + 1) % O.length].click(); hubCheck(); return document.getElementById('hubNextBtn').classList.contains('h-hidden'); }, t4), false, 'במבחן אין ניסיון שני'); await p.evaluate(() => hubNext()); await round('bad');
  c1 = (await save()).bank.coins; await open('mixed', t4); await round('ok'); is((await save()).bank.coins - c1, 0, 'סבב מעורב: בלי מטבעות');
  await open('', t1); c1 = (await save()).bank.coins; r = await p.evaluate(() => { hubStart('prep'); return document.getElementById('hubQNum').textContent; }); is(/15$/.test(r), true, 'הכנה כוללת: 15 שאלות'); await round('ok'); is((await save()).bank.coins - c1, 0, 'הכנה כוללת: בלי מטבעות');

  /* ---------- חיזוק: שני ימים שונים ---------- */
  await patch(d => { d.miss = {}; }); await go(); await boot(); await open('train', t1); await round('bad'); const m0 = Object.keys((await save()).miss[t1]);
  is(await p.evaluate(() => /ממשיכים/.test(document.querySelector('.hs-go')?.textContent || '')), true, 'בדף הבית יש כפתור המשך');
  await day(1); await go(); await boot(); is(await p.evaluate(() => /חזרת היום.*10 שאלות/.test(document.getElementById('hubDayHome').innerText.replace(/\s+/g, ' '))), true, 'למחרת דף הבית פותח בחזרת היום');
  c1 = (await save()).bank.coins; await p.evaluate(() => hubStartDue()); r = await round('ok'); d = await save();
  is(r.map(x => x.q).sort(), m0.slice().sort(), 'החיזוק שואל בדיוק את מה שנשמר'); is(d.bank.coins - c1, 5, 'סבב חיזוק: 5 מטבעות'); is(Object.values(d.miss[t1]).every(v => v.st === 1), true, 'הצלחה ראשונה: שלב 1');
  is(Object.values(d.miss[t1]).every(v => Math.round((v.due - now) / DAY) === 3), true, 'חוזרת בעוד 3 ימים');
  await open('review', t1); await round('ok'); is(Object.values((await save()).miss[t1]).every(v => v.st === 1), true, 'חזרה באותו יום לא מקדמת');
  await open('review', t1); await round('bad'); is(Object.values((await save()).miss[t1]).every(v => v.st === 0), true, 'טעות בחיזוק מחזירה להתחלה');
  await day(1); await go(); await boot(); await open('review', t1); await round('ok'); await day(3); c1 = (await save()).bank.coins; await go(); await boot(); await open('review', t1); await round('ok'); d = await save();
  is([d.miss[t1], d.wk.grads], [undefined, 10], 'הצלחה ביום נוסף: השאלות סיימו חיזוק'); is(d.bank.coins - c1, 10 * 3 + 5 + (d.wk.bonus ? 20 : 0), '3 מטבעות לכל שאלה שסיימה, 5 לסבב, ובונוס שבועי ביום הרביעי'); is(d.wk.bonus, true, '4 ימי למידה בשבוע: בונוס שבועי');

  /* ---------- חזרת היום ---------- */
  const srs = () => p.evaluate(k => JSON.parse(localStorage[k] || 'null'), `${H.base}:${A}:srs`), setSrs = o => p.evaluate(([k, o]) => { localStorage[k] = JSON.stringify(o); }, [`${H.base}:${A}:srs`, o]);
  const card = () => p.evaluate(() => { const e = document.getElementById('hubDayHome'); return e && e.offsetParent ? e.innerText.replace(/\s+/g, ' ') : ''; }), dn = () => p.evaluate(() => HubReview.day(Date.now()));
  is(Object.keys((await srs()).t).filter(t => ids.includes(t)).length >= 4, true, 'כל שאלה שנענתה קיבלה מועד חזרה');
  const keep = JSON.stringify(await srs()), kd = JSON.stringify(await save()), t9 = now;
  await patch(d => { d.miss = {}; }); await setSrs({ done: 0, t: {} }); await go(); await boot(); is(await card(), '', 'אין מה לחזור: אין כרטיס');
  now = Date.parse('2026-11-06T20:00:00Z'); await p.clock.setFixedTime(now); await go(); await boot(); await open('train', t1); await round('bad'); await open('train', t2); await round('bad'); await open('train', t3); await round('bad');
  is(await card(), '', 'מה שנענה היום לא חוזר היום'); now = Date.parse('2026-11-07T07:00:00Z'); await p.clock.setFixedTime(now); await go(); await boot();
  is(/10 שאלות/.test(await card()), true, 'טעות מאתמול בערב מחכה כבר בשבע בבוקר, ולא יותר מ־10 שאלות');
  await open('train', t4); await p.evaluate(() => { ans('ok'); hubNext(); }); const rk = await p.evaluate(k => localStorage[k], `${H.base}:${A}:round`);
  const b0 = await save(); await p.evaluate(id => { LEARN_HOME(); LEARN_GO(id); }, t1); is(await p.evaluate(() => document.getElementById('hubQuizTitle').textContent), '🔁 חזרת היום', 'הדבר הראשון מהכוכב: חזרת היום');
  is(await p.evaluate(() => document.documentElement.scrollWidth), 375, 'מסך החזרה לא רחב מהטלפון');
  r = await round('ok'); d = await save(); is([r.length, new Set(r.map(x => x.q)).size, d.bank.coins - b0.bank.coins - (d.wk.bonus && !b0.wk.bonus ? 20 : 0)], [10, 10, 5], 'חזרת היום: 10 שאלות שונות ו־5 מטבעות, כמו חיזוק');
  is(d.days['2026-11-07'], 1, 'חזרת היום נחשבת יום למידה'); is([d.prog[t1], d.last], [b0.prog[t1], b0.last], 'היא לא משנה רמות ולא את הנושא האחרון'); is(await p.evaluate(k => localStorage[k], `${H.base}:${A}:round`), rk, 'ולא מוחקת סבב שנעצר');
  is(Object.values(d.miss).flatMap(Object.values).filter(v => v.st === 1).length, 10, 'טעות שנענתה נכון מתקדמת בחיזוק'); is([(await srs()).done, await p.evaluate(() => { LEARN_HOME(); return document.getElementById('hubDayHome').offsetParent; })], [await dn(), null], 'פעם אחת ביום');
  await p.evaluate(id => LEARN_GO(id), t1); is(await p.evaluate(() => document.getElementById('hubQuizTitle').textContent.includes('חזרת') && !document.getElementById('hubQuiz').classList.contains('h-hidden')), false, 'אחריה הכוכב פותח את הנושא');
  await day(1); await patch(d => { d.miss = {}; }); const td = await dn();
  await p.evaluate(([k, td]) => { const t = Object.values(BOOKLETS)[0].topics[0].id, q = getBank(t)[1].find(q => !q.widget); localStorage[k] = JSON.stringify({ done: 0, t: { ['m:' + t]: { [q.gen + '.1']: HubReview.enc(td - 9, 2) }, 'no-topic': { x: 1 } } }); }, [`${H.base}:${A}:srs`, td]);
  await go(); is(/שאלה אחת/.test(await card()), true, 'גם חשבון חוזר, ונושא שלא קיים לא מפריע'); await p.click('#hubDayHome');
  is(await p.evaluate(() => { const O = [...document.querySelectorAll('#hubOpts .opt')]; for (const o of O) { if (document.getElementById('hubNextBtn').classList.contains('h-hidden')) { o.click(); hubCheck(); } } return [O.length > 1, document.querySelectorAll('#hubOpts .correct').length, /undefined|<span/.test(document.getElementById('hubQuiz').innerText)]; }), [true, 1, false], 'תרגיל בחשבון מוצג ונבדק בחזרת היום');
  await p.evaluate(() => hubNext()); is(await view(), 'hubEnd', 'החזרה מסתיימת');
  now = t9; await p.clock.setFixedTime(now); await p.evaluate(([k, a, b]) => { localStorage[k + ':srs'] = a; localStorage[k] = b; localStorage.removeItem(k + ':round'); }, [`${H.base}:${A}`, keep, kd]); await go(); await boot();

  /* ---------- קושי שמתאים את עצמו בסבב ---------- */
  await open('', t4); await lvl(4); await p.evaluate(() => hubStart('train'));
  /* הרמה של הסבב כתובה מעל השאלה. שאלה בודדת יכולה לבוא מרמה סמוכה, כשנגמרו החדשות */
  const RL = `window.rl = () => +/רמה (\\d)/.exec(document.getElementById('hubQuizMode').textContent)[1]`; await p.evaluate(RL);
  is(await p.evaluate(() => { const o = [rl()]; ans('ok'); hubNext(); ans('ok'); hubNext(); o.push(rl()); return o; }), [4, 5], 'שתיים נכונות ברצף: רמה למעלה בסבב');
  await open('', t4); await lvl(4); const m4 = (await save()).prog[t4]?.mastery || 0, sim = await p.evaluate(() => { hubStart('train'); const a = ans('bad'), ex = document.querySelector('#hubQFb .explain')?.innerText.length > 5, o = [rl()]; hubNext(); const b = now(), hd = document.getElementById('hubQType').textContent; ans('ok'); hubNext(); const c = now(); ans('ok'); o.push(rl()); return [o, ex, b.lvl <= a.lvl, /שאלה דומה|מאותו סוג/.test(hd), c.lvl <= 3]; });
  is(sim, [[3, 4], true, true, true, true], 'טעות: הסבר, שאלה דומה שלא קשה יותר, רמה למטה, ואחרי שתיים נכונות חוזרים'); is((await save()).prog[t4]?.mastery || 0, m4, 'שאלות קלות אחרי טעות לא מעלות את הרמה השמורה'); await round('bad');

  /* ---------- סבב שנעצר באמצע ---------- */
  await open('train', t3); await p.evaluate(() => { ans('ok'); hubNext(); ans('bad'); hubNext(); }); const at = await p.evaluate(() => [document.getElementById('hubQText').textContent, document.getElementById('hubQNum').textContent]);
  await go(); await boot(); await p.evaluate(() => hubSmart()); is(await p.evaluate(() => [document.getElementById('hubQText').textContent, document.getElementById('hubQNum').textContent]), at, 'סבב שנעצר ממשיך באותה שאלה'); await round('ok');
  is(await p.evaluate(k => localStorage[k] === undefined, `${H.base}:${A}:round`), true, 'סוף הסבב מוחק את נקודת העצירה');

  /* ---------- צ׳ופר באישור הורה ---------- */
  await patch(d => { d.bank.coins = 49; d.bank.reqs = []; }); await go(); await p.evaluate(() => hubReqReward()); is((await save()).bank.reqs.length, 0, '49 מטבעות: אי אפשר לבקש צ׳ופר');
  await patch(d => { d.bank.coins = 60; }); await go(); await p.evaluate(() => { hubReqReward(); hubReqReward(); }); d = await save(); is([d.bank.coins, d.bank.reqs.map(r => r.st)], [60, ['pending']], 'בקשה אחת, והמטבעות לא יורדים לפני אישור');
  await p.evaluate(() => { hubOpenParent(); hubApproveReq(0); }); d = await save(); is([d.bank.coins, d.bank.reqs[0].st], [10, 'done'], 'אישור הורה מוריד 50');

  /* ---------- שאלות מיוחדות ---------- */
  if (H.dup) is(await p.evaluate(() => { const sp = new Set(DATA_NAVI.topics.flatMap(t => t.questions.filter(q => q.dup || q.ex).map(q => q.q))), ok = new Set(DATA_NAVI.topics.flatMap(t => t.questions.filter(q => !q.dup && !q.ex).map(q => q.q))); let hit = 0;
    for (const t of DATA_NAVI.topics) for (let i = 0; i < 6; i++) { hubOpenSubject('navi'); hubPickTopic(t.id); hubStart('train'); const S = JSON.parse(localStorage[Object.keys(localStorage).find(k => /:round$/.test(k))]); hit += S.qs.filter(q => sp.has(q) && !ok.has(q)).length; } return [sp.size > 0, hit]; }), [true, 0], 'שאלות שסומנו dup או ex לא נשלפות לאימון');
  if (H.gens) { await p.evaluate(() => { hubOpenSubject('english'); hubStart('test'); document.querySelectorAll('#hubOpts .opt')[0].click(); hubCheck(); hubNext(); for (let i = 0; i < 9; i++) { document.querySelectorAll('#hubOpts .opt')[i % 4].click(); hubCheck(); hubNext(); } });
    d = await save(); const en = Object.entries(d.miss).filter(([k]) => /^eng/.test(k)).flatMap(([, v]) => Object.values(v)); is(en.length > 0 && en.every(v => v.q && v.q.opts.length === 4), true, 'טעות בשאלה שנוצרה במקום נשמרת עם השאלה עצמה'); }

  /* ---------- חשבון ---------- */
  await p.evaluate(() => { const t = Object.values(BOOKLETS)[0].topics[0].id; hubMathStartTopic(t); S.level = 0; nextTrainQ(); }); is(await view(), 'mathWrap', 'חשבון נפתח מתוך המרכז');
  const mk = `mathProgV1:${H.base}:${A}`, q0 = (await save()).wk.mathQ || 0;
  await p.evaluate(async () => { for (let i = 0; i < 3; i++) { const b = [...document.querySelectorAll('#tQ .opt')].find(o => (o.dataset.v ?? o.textContent) === tCurrent.answer); b.click(); if (i < 2) nextTrainQ(); } });
  is([await p.evaluate(k => Object.keys(JSON.parse(localStorage[k])).length, mk), (await save()).wk.mathQ - q0], [1, 3], 'חשבון נשמר לפרופיל, וכל תשובה נספרת בשבוע');
  /* שתי טעויות על כל שלוש נכונות: כל נכונה נותנת כוכב, גם על תרגיל קל יותר אחרי טעות, ולכן חמש נכונות מעלות רמה */
  is(await p.evaluate(() => { const c = document.getElementById('celebrate'), out = []; S.level = 3; S.stars = S.streak = 0; tAdj = tRun = 0; tLike = null; nextTrainQ();
    for (const how of 'xvxvvxvxv') { const q = tCurrent, O = [...document.querySelectorAll('#tQ .opt')], g = O.find(o => optVal(o) === q.answer); if (how === 'x') O.find(o => o !== g).click(); if (!g.disabled) g.click(); out.push(q.level < 3); if (c.style.display === 'flex') document.getElementById('celebBtn').click(); else nextTrainQ(); }
    return [out.includes(true), S.level, S.stars]; }), [true, 4, 0], 'חשבון: גם עם טעויות באמצע, 5 תשובות נכונות מעלות רמה');
  is(await p.evaluate(() => { showTest(); newTest(); return [questions.length, new Set(questions.map(qkey)).size]; }), [10, 10], 'מבחן בחשבון: 10 שאלות שונות');

  /* נושא עם מעט שאלות, 4 כניסות של 6 שאלות עם טעויות, וסגירה של הדף באמצע: שום שאלה לא חוזרת, ואין אותו סוג פעמיים ברצף (חוץ משאלה דומה אחרי טעות) */
  const shown = []; let twice = 0;
  for (let n = 0; n < 4; n++) { if (n === 2) { await reload(() => location.reload()); await boot(); }
    const r = await p.evaluate(id => { const out = []; let twice = 0, last = ''; hubMathStartTopic(id); S.level = 1;
      for (let i = 0; i < 6; i++) { const like = !!(tLike && tLike._next); nextTrainQ(); if (!like && tCurrent.gen === last) twice++; last = tCurrent.gen; out.push(qkey(tCurrent)); tLocked = true; S.stars = S.streak = 0; finishTrainAnswer(i % 3 !== 1, tCurrent, null, false); }
      return { out, twice }; }, g === 4 ? 'geosym' : 's18pow'); shown.push(...r.out); twice += r.twice; }
  is([shown.length, new Set(shown).size, twice], [24, 24, 0], 'חשבון: שאלות לא חוזרות גם אחרי יציאה מהנושא וסגירת הדף');

  /* ---------- פרופיל שני, העברה, מחיקה ---------- */
  const a0 = JSON.stringify(await save()); await p.evaluate(() => { hubOpenProfiles(); hubProfToggleNew(); }); await p.fill('#hubProfName', 'בדיקה ב'); await reload(() => hubCreateProfile()); await boot();
  const B = (await reg()).active; is([B !== A, await save()], [true, null], 'ילד שני מתחיל נקי'); await open('train', t1); await round('ok');
  is(await p.evaluate(k => localStorage[k], `${H.base}:${A}`) === a0, true, 'הלמידה של הילד השני לא נוגעת בראשון');
  await p.evaluate(id => { hubOpenParent(); hubExportProfile(id); }, A); const code = await p.inputValue('#hubProfCode'); await p.evaluate(() => hubImportPanel()); await p.fill('#hubProfImport', code); await p.evaluate(() => hubImportProfile());
  let R = await reg(); is([R.list.length, R.list[2].name, await p.evaluate(k => localStorage[k], `${H.base}:${R.list[2].id}`) === a0], [3, 'בדיקה א (מיובא)', true], 'קוד העברה מעתיק הכול');
  await p.evaluate(id => hubRenameProfile(id), A); is((await reg()).list[0].name, 'שם חדש', 'שינוי שם');
  await p.evaluate(id => hubDeleteProfile(id), R.list[2].id); await p.waitForTimeout(600); await ready(); is([(await reg()).list.length, await p.evaluate(id => Object.keys(localStorage).filter(k => k.includes(id) && !/^cloud/.test(k)), R.list[2].id)], [2, []], 'מחיקת פרופיל מוחקת רק אותו');

  /* ---------- אורח ---------- */
  const keys = () => p.evaluate(h => JSON.stringify(Object.keys(localStorage).filter(k => k.includes(h) || /^(mathProg|playV1|questV1|worldV1)/.test(k)).sort().map(k => [k, localStorage[k]])), H.base);
  const before = await keys(); await reload(() => hubEnterGuest()); await boot(); is(await view(), 'hubHome', 'אורח נכנס בלי ליצור פרופיל');
  is(await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && /hubOpenParent|hubReqReward/.test(b.getAttribute('onclick') || '')).length), 0, 'לאורח אין מסך הורים ואין בקשת צ׳ופר');
  await open('train', t1); await round('ok'); await p.evaluate(() => { hubMathStartTopic(Object.values(BOOKLETS)[0].topics[0].id); S.level = 0; nextTrainQ(); document.querySelector('#tQ .opt')?.click(); }); is(await keys() === before, true, 'אורח לא שומר כלום');
  await reload(() => hubExitGuest()); is((await reg()).active, B, 'אחרי אורח חוזרים לאותו ילד');

  /* ---------- שמירה ישנה של ילד אחד ---------- */
  await p.evaluate(k => { const r = JSON.parse(localStorage[k + ':profiles']), d = localStorage[k + ':' + r.list[0].id]; localStorage.clear(); localStorage[k] = d; }, H.base); await go(); R = await reg();
  is([R.list.length, await p.evaluate(k => localStorage[k], `${H.base}:${R.active}`) === a0], [1, true], 'שמירה מהגרסה הראשונה הופכת לפרופיל, ולא נמחק כלום');
  is(await p.evaluate(() => document.documentElement.scrollWidth), 375, 'דף הבית לא רחב מהטלפון'); await x.close();
}
/* כיתה ב׳: ילד אחד בלי פרופילים, חשבון ואנגלית בתיקיות משלהם, והקן */
async function single(b) {
  const U = `http://localhost:${srv.address().port}/`, is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', 'כיתה 2:', m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
  const x = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); await x.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await x.newPage(); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף'));
  const go = async (h = '') => { await p.goto('about:blank'); await p.goto(U + 'grade2-learning/' + h); await p.waitForFunction(() => window.hubDataReady && window.Play); }, wide = m => p.evaluate(() => document.documentElement.scrollWidth).then(w => is(w, 375, m + ': לא רחב מהטלפון'));
  const seen = id => p.evaluate(id => { const e = document.getElementById(id); return !!e && !e.classList.contains('h-hidden'); }, id), save = () => p.evaluate(() => JSON.parse(localStorage['hub2ProgV1:me'] || 'null'));
  await go(); is([await seen('hubHome'), await p.evaluate(() => JSON.parse(localStorage['hub2ProgV1:profiles']).active)], [true, 'me'], 'נכנסים ישר לדף הבית, בלי לשאול מי לומד'); await wide('דף הבית');
  is(await p.locator('#nest .ns-e').count(), 8, 'ביצה לכל נושא בעברית'); await p.locator('#nest [data-s="torah"]').click(); is(await p.locator('#nest .ns-e').count(), 9, 'ביצה לכל נושא בתורה'); await p.locator('#nest [data-s="science"]').click(); is(await p.locator('#nest .ns-e').count(), 8, 'ביצה לכל נושא במדעים'); await p.locator('#nest [data-s="hebrew"]').click();
  await p.locator('#nest [data-t="g2h-words"]').click(); is(await seen('hubQuiz'), true, 'לחיצה על ביצה פותחת את הנושא'); await wide('שאלה');
  await p.evaluate(() => { const Q = {}; for (const t of DATA_HEBREW.topics) for (const q of t.questions) Q[q.q] = q; for (let i = 0; i < 40 && !document.getElementById('hubQuiz').classList.contains('h-hidden'); i++) { document.querySelectorAll('#hubOpts .opt')[Q[document.getElementById('hubQText').textContent].a].click(); hubCheck(); hubNext(); } });
  const d = await save(); is([d.prog['g2h-words'].rounds, d.prog['g2h-words'].mastery > 2], [1, true], 'הסבב נשמר והרמה עלתה');
  await p.evaluate(() => hubHomeFromEnd()); await p.waitForFunction(() => document.querySelector('#nest .up')); is([await p.locator('#nest .up').getAttribute('data-t'), await p.evaluate(() => JSON.parse(localStorage['nestV1:g2'])['g2h-words'] > 1)], ['g2h-words', true], 'הביצה של הנושא התקדמה');
  await go(); is(await p.locator('#nest .up').count(), 0, 'חוגגים רק פעם אחת');
  await p.evaluate(() => hubOpenParent()); is(await p.evaluate(() => /פרופיל/.test(document.getElementById('hubParent').innerText)), false, 'מסך ההורה בלי פרופילים'); await wide('מסך הורה');
  await p.evaluate(() => hubOpenMap()); await wide('מפה'); for (const s of ['hebrew', 'torah', 'science']) { await p.evaluate(s => hubOpenSubject(s), s); await wide('מקצוע ' + s); }
  await go('#t=g2t-rivka'); await p.waitForFunction(() => !document.getElementById('hubQuiz').classList.contains('h-hidden')); await wide('שאלה בתורה'); await go('#t=g2s-teeth'); await p.waitForFunction(() => !document.getElementById('hubQuiz').classList.contains('h-hidden')); await wide('שאלה במדעים');
  await go('#t=g2h-read'); await p.waitForFunction(() => !document.getElementById('hubQuiz').classList.contains('h-hidden')); is(await p.locator('#hubQPsg').isVisible(), true, 'קישור ישר לנושא: הקטע לקריאה מופיע'); await wide('קטע לקריאה');
  await go(); await p.locator('#hubGrid .h-scard', { hasText: 'חשבון' }).click(); await p.waitForURL(/grade2-math/); is(await p.locator('.kh-home[href="../grade2-learning/"]').count(), 1, 'חשבון נפתח, ויש ממנו חזרה למרכז'); await x.close();
}
/* כיתה ג׳: כמו ב׳, ומכונת הפלא במקום הקן */
async function machine(b) {
  const U = `http://localhost:${srv.address().port}/`, is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', 'כיתה 3:', m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
  const x = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); await x.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await x.newPage(); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף'));
  await p.addLocatorHandler(p.locator('#pl-modal'), () => p.evaluate(() => { const m = document.getElementById('pl-modal'); if (m) m.click(); }));   // חלון "עלית לדרגה" נפתח רגע אחרי הסבב, וסוגרים בלחיצה מחוץ לכרטיס: בתיבת ההפתעה הכפתור הראשון רק פותח אותה
  const go = async (h = '') => { await p.goto('about:blank'); await p.goto(U + 'grade3-learning/' + h); await p.waitForFunction(() => window.hubDataReady && window.Play); }, wide = m => p.evaluate(() => document.documentElement.scrollWidth).then(w => is(w, 375, m + ': לא רחב מהטלפון')), quiz = () => p.waitForFunction(() => !document.getElementById('hubQuiz').classList.contains('h-hidden'));
  await go(); await wide('דף הבית'); for (const [s, n] of [['torah', 9], ['navi', 8], ['science', 8], ['hebrew', 8]]) { await p.locator(`#machine [data-s="${s}"]`).click(); is(await p.locator('#machine .mc-r').count(), n, 'חלק לכל נושא: ' + s); }
  await p.locator('#machine .mc-go').click(); await p.waitForFunction(() => document.querySelector('#machine .mc-r.ring')); is(await p.locator('#machine .ring').getAttribute('data-t'), 'g3h-noun', 'בלי חלקים הכדור נעצר בנושא הראשון');
  await p.locator('#machine [data-t="g3h-noun"]').click(); await quiz(); await wide('שאלה');
  await p.evaluate(() => { const Q = {}; for (const t of DATA_HEBREW.topics) for (const q of t.questions) Q[q.q] = q; for (let i = 0; i < 40 && !document.getElementById('hubQuiz').classList.contains('h-hidden'); i++) { document.querySelectorAll('#hubOpts .opt')[Q[document.getElementById('hubQText').textContent].a].click(); hubCheck(); hubNext(); } });
  await p.evaluate(() => hubHomeFromEnd()); await p.waitForFunction(() => document.querySelector('#machine .up')); is(await p.locator('#machine .up').getAttribute('data-t'), 'g3h-noun', 'אחרי סבב החלק נכנס למכונה');
  await p.locator('#machine .mc-go').click(); await p.waitForFunction(() => document.querySelector('#machine .mc-r.ring')); is(await p.locator('#machine .ring').getAttribute('data-t'), 'g3h-num', 'הכדור עובר את החלק החדש ונעצר בבא');
  await go(); is(await p.locator('#machine .up').count(), 0, 'חוגגים רק פעם אחת');
  await p.evaluate(() => { const o = JSON.parse(localStorage['hub3ProgV1:me']); for (const t of DATA_HEBREW.topics) o.prog[t.id] = { mastery: 8, rounds: 3 }; localStorage['hub3ProgV1:me'] = JSON.stringify(o); }); await p.emulateMedia({ reducedMotion: 'reduce' }); await go(); await p.locator('#machine .mc-go').click(); await p.waitForFunction(() => document.querySelector('#machine .mc-end.ring'), null, { timeout: 15000 }); is(/שלמה/.test(await p.locator('#machine p').textContent()), true, 'מכונה שלמה: הפעמון מצלצל'); await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.evaluate(() => hubOpenParent()); await wide('מסך הורה'); await p.evaluate(() => hubOpenMap()); await wide('מפה'); for (const s of ['hebrew', 'torah', 'navi', 'science']) { await p.evaluate(s => hubOpenSubject(s), s); await wide('מקצוע ' + s); }
  for (const t of ['g3t-sea', 'g3n-jericho', 'g3s-electric', 'g3h-read']) { await go('#t=' + t); await quiz(); await wide('שאלה ' + t); } is(await p.locator('#hubQPsg').isVisible(), true, 'הקטע לקריאה מופיע');
  await go(); await p.locator('#hubGrid .h-scard', { hasText: 'חשבון' }).click(); await p.waitForURL(/grade3-math/); is([await p.locator('.path-top a[href="../grade3-learning/"]').count(), await p.locator('#hmWorld').count()], [1, 0], 'חשבון נפתח, יש חזרה למרכז, והכוכב רק במרכז'); await wide('חשבון'); await x.close();
}
/* טעינה לפי מקצוע (28/12/2026): לחיצה מחכה רק לקובץ של המקצוע, גם כשכל האחרים תקועים */
async function lazy(b) {
  const U = `http://localhost:${srv.address().port}/`, is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', 'טעינה:', m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
  const x = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); await x.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await x.newPage(), order = []; await p.addInitScript(() => { localStorage['hub3ProgV1:me:seen'] = '{"g3t-sea":{"abc":1}}'; }); let open; const wait = new Promise(r => { open = r; }); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף'));
  await x.route(/data\/data_\w+\.json/, async r => { const n = /data_(\w+)\.json/.exec(r.request().url())[1]; order.push(n); if (n === 'torah' || n === 'navi') await wait; await r.continue(); });
  await p.goto(U + 'grade3-learning/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.hubNow && document.querySelector('.h-scard')); for (let i = 0; i < 100 && order.length < 3; i++) await p.waitForTimeout(100); is(order.includes('science'), false, 'שני קבצים תקועים, והשלישי מחכה בתור');
  await p.evaluate(() => { [...document.querySelectorAll('.h-scard')].find(e => (e.getAttribute('onclick') || '').includes("'science'")).click(); });
  await p.waitForFunction(() => !document.getElementById('hubSubject').classList.contains('h-hidden')); is(await p.evaluate(() => !!window.hubDataReady), false, 'המקצוע נפתח לפני שכולם נטענו');
  await p.evaluate(() => hubStart('train')); is(await p.locator('#hubOpts .opt').count() > 1, true, 'ומתחילים בו סבב'); await p.locator('#hubOpts .opt').first().click(); is(await p.locator('#hubOpts .opt.wrong, #hubOpts .opt.right, #hubOpts .opt.correct, #hubOpts .opt.sel').count() > 0, true, 'והלחיצות בו עובדות');
  is(await p.evaluate(() => { const k = Object.keys(localStorage).find(k => /^hub3ProgV1:me:seen$/.test(k)); return !!JSON.parse(localStorage[k])['g3t-sea']; }), true, 'מה שנראה במקצוע שעוד לא נטען לא נמחק');
  open(); await p.waitForFunction(() => window.hubDataReady); is(order.length, 4, 'כל קובץ יורד פעם אחת'); await x.close();
}
/* כיתה ה׳: כמו ג׳, והעיתון במקום המכונה */
async function paper(b) {
  const U = `http://localhost:${srv.address().port}/`, is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', 'כיתה 5:', m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
  const x = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); await x.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await x.newPage(); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף'));
  await p.addLocatorHandler(p.locator('#pl-modal'), () => p.evaluate(() => { const m = document.getElementById('pl-modal'); if (m) m.click(); }));
  const go = async (h = '') => { await p.goto('about:blank'); await p.goto(U + 'grade5-learning/' + h); await p.waitForFunction(() => window.hubDataReady && window.Play); }, wide = m => p.evaluate(() => document.documentElement.scrollWidth).then(w => is(w, 375, m + ': לא רחב מהטלפון')), quiz = () => p.waitForFunction(() => !document.getElementById('hubQuiz').classList.contains('h-hidden'));
  await go(); await wide('דף הבית'); is(await p.locator('#paper .pp-lead').count(), 0, 'עיתון ריק: אין שער'); for (const s of ['torah', 'navi', 'science', 'hebrew']) { await p.locator(`#paper [data-s="${s}"]`).click(); is(await p.locator('#paper .pp-row').count(), 8, 'ידיעה לכל נושא: ' + s); }
  await p.locator('#paper .pp-go[data-t="g5h-binyan"]').click(); await quiz(); await wide('שאלה');
  await p.evaluate(() => { const Q = {}; for (const t of DATA_HEBREW.topics) for (const q of t.questions) Q[q.q] = q; for (let i = 0; i < 40 && !document.getElementById('hubQuiz').classList.contains('h-hidden'); i++) { document.querySelectorAll('#hubOpts .opt')[Q[document.getElementById('hubQText').textContent].a].click(); hubCheck(); hubNext(); } });
  await p.evaluate(() => hubHomeFromEnd()); await p.waitForFunction(() => document.querySelector('#paper .up')); is(await p.locator('#paper .pp-lead').getAttribute('data-t'), 'g5h-binyan', 'אחרי סבב הידיעה נכתבת ועולה לשער');
  await p.evaluate(() => { const o = JSON.parse(localStorage['hub5ProgV1:me']); o.prog['g5t-spies'] = { mastery: 8, rounds: 3 }; o.prog['g5h-verb'] = { mastery: 1, rounds: 1 }; localStorage['hub5ProgV1:me'] = JSON.stringify(o); }); await go(); is(await p.locator('#paper .pp-lead').getAttribute('data-t'), 'g5t-spies', 'בלי בחירה: הידיעה המפותחת בשער');
  await p.locator('#paper [data-s="hebrew"]').click(); await p.locator('#paper [data-lead="g5h-verb"]').click(); await go(); is([await p.locator('#paper .pp-lead').getAttribute('data-t'), await p.locator('#paper .up').count()], ['g5h-verb', 0], 'הבחירה של העורך נשמרת, וחוגגים רק פעם אחת'); await wide('עיתון');
  await p.evaluate(() => hubOpenParent()); await wide('מסך הורה'); await p.evaluate(() => hubOpenMap()); await wide('מפה'); for (const s of ['hebrew', 'torah', 'navi', 'science']) { await p.evaluate(s => hubOpenSubject(s), s); await wide('מקצוע ' + s); }
  for (const t of ['g5t-korach', 'g5n-david', 'g5s-space', 'g5h-read']) { await go('#t=' + t); await quiz(); await wide('שאלה ' + t); } is(await p.locator('#hubQPsg').isVisible(), true, 'הקטע לקריאה מופיע');
  await go(); await p.locator('#hubGrid .h-scard', { hasText: 'חשבון' }).click(); await p.waitForURL(/grade5-math/); is([await p.locator('.path-top a[href="../grade5-learning/"]').count(), await p.locator('#hmWorld').count()], [1, 0], 'חשבון נפתח, יש חזרה למרכז, והכוכב רק במרכז'); await wide('חשבון'); await x.close();
}
/* בלי תלת־ממד: ציור הכוכב בלי כרטיס מסך מאט את המחשבים של GitHub עד שהדפים לא נטענים בזמן. הכוכב נבדק ב-world-e2e וב-day-e2e */
(async () => { const b = await chromium.launch({ args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] }); await lazy(b).catch(e => { bad++; console.log('✗ טעינה', e.message.split('\n')[0]); }); await Promise.all([2, 3, 4, 5, 6].map(g => (g === 2 ? single(b) : g === 3 ? machine(b) : g === 5 ? paper(b) : hub(b, g)).catch(e => { bad++; console.log('✗ כיתה', g, e.message.split('\n').slice(0, 4).join(' ')); })));
  await b.close(); srv.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0); })();
