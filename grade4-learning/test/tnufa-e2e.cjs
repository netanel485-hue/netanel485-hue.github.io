/* הכנה למבחן תנופה בדפדפן, ברוחב טלפון: הכפתור, הבדיקה, כל סוגי השאלות, רמזים, מבחן שנעצר, שמירה, והיום שאחרי המבחן.
   node grade4-learning/test/tnufa-e2e.cjs [תיקייה לצילומים או -] [flow / a / b / c / d / exam]. בלי חלק: הכול. אפשר להריץ את החלקים במקביל. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), out = process.argv[2] === '-' ? '' : process.argv[2], only = process.argv[3], want = k => !only || only === k, T = require('../tnufa-text.js'), R = require('../tnufa.js');
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': M[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
let bad = 0; const is = (a, e, m) => { const ok = JSON.stringify(a) === JSON.stringify(e); if (!ok) bad++; console.log(ok ? '✓' : '✗', m, ok ? '' : `יצא ${JSON.stringify(a)}, צריך ${JSON.stringify(e)}`); };
(async () => {
  const b = await chromium.launch(), U = `http://localhost:${srv.address().port}/grade4-learning/`, x = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, serviceWorkers: 'block', timezoneId: 'Asia/Jerusalem', reducedMotion: 'reduce' });
  await x.route(u => u.hostname !== 'localhost', r => r.abort());
  await x.addInitScript(() => { if (location.protocol === 'http:' && !localStorage['hub4ProgV1:profiles']) localStorage['hub4ProgV1:profiles'] = JSON.stringify({ v: 1, active: 'a', list: [{ id: 'a', name: 'א', emoji: '🦊' }] }); });
  const p = global.P = await x.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => is(e.message, '', 'שגיאה בדף')); await p.clock.setFixedTime(new Date('2026-12-28T15:00:00+02:00'));
  const ready = () => p.waitForFunction(() => window.hubDataReady && window.Play), go = async h => { await p.goto('about:blank'); await p.goto(U + h); await ready(); };
  const save = () => p.evaluate(() => JSON.parse(localStorage['hub4ProgV1:a:tnufa'] || 'null')), shot = async n => { if (!out) return; await p.screenshot({ path: path.join(out, n + '.png') }); };
  const wide = async n => { const w = await p.evaluate(() => { const r = document.getElementById('tnRoot'); return r.scrollWidth - r.clientWidth; }); if (w > 0) is(w, 0, 'גלישה לרוחב: ' + n); };
  const go1 = () => p.locator('#tnRoot .tn-go').last().click(), title = () => p.locator('#tnRoot h1').first().textContent();
  /* מזהים את השאלה לפי מה שעל המסך, ועונים */
  const cur = async () => { const t = await p.locator('#tnRoot').evaluate(r => r.textContent.replace(/\s+/g, ' ')); const c = T.Q.filter(q => t.includes(q.q.replace(/___/g, '______').replace(/\s+/g, ' ')) || t.includes(q.q.replace(/\s+/g, ' ')));
    const f = c.filter(q => (q.y !== 'mc' || q.o.every(o => t.includes(o))) && (!q.ps || (q.y === 'bank' ? q.ps.split(/\{[^}]+\}/) : [q.ps.replace(/\*/g, '').replace(/___/g, '______')]).every(s => t.includes(s.replace(/\s+/g, ' ').trim())))); if (f.length !== 1) throw Error(f.length + ' התאמות: ' + t.slice(0, 200)); return f[0]; };
  const click = async t => p.locator('#tnRoot .tn-o:not(:disabled)').filter({ has: p.locator('xpath=self::*') }).evaluateAll((B, t) => B.find(b => b.textContent.replace(/^\s*\d?\s*/, '') === t || b.textContent === t).click(), t);
  const answer = async (q, ok) => { if (q.y === 'mc') await click(ok ? q.o[0] : q.o[1]); if (q.y === 'mc2') for (const o of ok ? q.ok : [q.ok[0], q.o[0]]) await click(o);
    if (q.y === 'order') for (const o of ok ? q.o : q.o.slice().reverse()) await click(o);
    if (q.y === 'write') await p.fill('#tnRoot input[type=text]', ok ? q.a[0] : 'טעות'); if (q.y === 'open') await p.fill('#tnRoot textarea', 'תשובה שלי');
    if (q.y === 'tap') { const W = R.words(q), S = p.locator('#tnRoot .tn-tap span'); for (let i = 0; i < W.length; i++) if (W[i].ok ? (await S.nth(i).getAttribute('class')) !== 'on' : (!ok && i === 0)) await S.nth(i).click(); if (ok && (await S.nth(0).getAttribute('class')) === 'on') await S.nth(0).click(); }
    if (q.y === 'bank') { const s = R.slots(q), left = ok ? s : s.slice().reverse(); for (const w of left) { const c = p.locator('#tnRoot .tn-ch button', { hasText: new RegExp('^' + w.replace(/[?.]/g, '\\$&') + '$') }); if (await c.isEnabled()) await c.click(); } } };
  const step = async how => { if (/קראתי/.test(await p.locator('#tnRoot .tn-go').last().textContent())) { await wide('טקסט'); await go1(); } const q = await cur(); await wide(q.id);
    if (q.y === 'open') { await answer(q); await go1(); for (const c of await p.locator('.tn-ck input').all()) await c.check(); await go1(); return q; }
    if (how === 'bad') { await answer(q, false); await go1(); const h = p.locator('.tn-fb .tn-2'); if (await h.count()) { let n = 0; while (await h.count()) { await h.click(); n++; } if (n < 2) is(n, 2, q.id + ': לפחות שני רמזים'); if (q.y === 'order') await p.locator('#tnRoot .tn-o.on').first().evaluate(() => { [...document.querySelectorAll('#tnRoot .tn-o.on')].find(b => /^1/.test(b.textContent)).click(); }); await answer(q, true); await go1(); } }
    else { await answer(q, true); await go1(); }
    if (!(await p.locator('.tn-fb.ok').count()) && how !== 'bad') is(await p.locator('.tn-fb').textContent(), 'נכון', q.id + ': תשובה נכונה לא התקבלה'); await go1(); return q; };
  const inQ = () => p.locator('#tnRoot .tn-q, #tnRoot .tn-txt').count(), run = async how => { const l = []; for (let i = 0; i < 30 && await inQ(); i++) l.push(await step(how)); return l; };

  if (want('flow')) {
  await go(''); is(/תנופה/.test(await p.locator('#hubPrepHome').textContent()), true, 'הכפתור בראש כיתה ד׳ הוא תנופה'); is(await p.evaluate(() => !!window.TNUFA), false, 'הקבצים לא נטענים לפני שפותחים'); await shot('1-home');
  await p.click('#hubPrepHome'); await p.waitForSelector('#tnRoot h1'); is(/בעוד 2 ימים/.test(await p.locator('#tnRoot').textContent()), true, 'סופרים את הימים עד המבחן'); await wide('בית'); await shot('2-prep');
  await go1(); const c = await run('ok'); is(c.length, 8, 'בדיקה קצרה: 8 שאלות'); is((await save()).l.check, 1, 'הבדיקה נשמרה'); await shot('3-check');
  await go1(); is(/קוראים ומבינים/.test(await title()), true, 'אחרי הבדיקה מתחילים בקריאה');
  for (let i = 0; i < 5; i++) { const st = T.LEARN.e[i]; await click(st.o[1][0]); await click(st.o[0][0]); if (i === 1) await shot('4-learn'); await wide('לומדים'); await go1(); }
  await shot('5-text'); is((await run('bad')).length, 6, 'סבב קריאה: המודעה');
  for (const P of ['a', 'b', 'c', 'd', 'e']) { await p.evaluate(() => { document.querySelector('#tnRoot .tn-x').click(); }); if (!(await p.locator(`[data-p=${P}]`).count())) await p.locator('#tnRoot .tn-x').first().click(); await p.click(`[data-p=${P}]`); await p.locator('#tnRoot button', { hasText: '💡' }).click(); for (const st of T.LEARN[P]) { await click(st.o[0][0]); await go1(); } await run(P === 'c' ? 'bad' : 'ok'); is((await save()).l[P], 1, 'לומדים ומתרגלים: ' + T.PARTS[P].n); }
  }
  /* כל שאלת לשון לתרגול לפחות פעם אחת, נכון או שגוי */
  for (const P of ['a', 'b', 'c', 'd'].filter(want)) {
    const seen = new Set(), all = T.Q.filter(q => q.p === P && !q.x).length; await go('');
    for (let i = 0; i < 9 && seen.size < all; i++) {
      await p.evaluate(() => { while (document.getElementById('tnRoot')) document.querySelector('#tnRoot .tn-x').click(); const k = 'hub4ProgV1:a:tnufa', d = JSON.parse(localStorage[k] || '{"q":{}}'); for (const i in d.q) d.q[i] += 2 - d.q[i] % 10; localStorage[k] = JSON.stringify(d); hubOpenExamPrep(); });
      await p.click(`[data-p=${P}]`); await p.locator('#tnRoot button', { hasText: 'מתרגלים' }).click(); (await run(i % 2 ? 'ok' : 'bad')).forEach(q => seen.add(q.id)); }
    is(seen.size, all, `כל שאלות התרגול הופיעו ועבדו: ${T.PARTS[P].n}`); }
  if (want('exam')) {
  /* מבחן: מדלגים, יוצאים באמצע, חוזרים */
  await go('#prep'); await p.waitForSelector('#tnRoot h1'); is(await p.evaluate(() => location.hash), '', 'קישור ישיר #prep'); await p.click('[data-ex=read]'); await go1();
  let q = await cur(); await answer(q, true); await go1(); await go1(); q = await cur(); await answer(q, true); await shot('6-exam'); await go('#prep'); await p.waitForSelector('#tnRoot h1'); is(/ממשיכים במבחן/.test(await p.locator('.tn-go').first().textContent()), true, 'מבחן שנעצר ממתין'); await p.locator('.tn-go').first().click(); is((await cur()).id, q.id, 'חוזרים לאותה שאלה'); is(await p.locator('.tn-o.on').count(), 1, 'והתשובה נשמרה'); is(await p.locator('text=מה הטעות שלי').count(), 0, 'במבחן אין רמזים'); await go1();
  while (await inQ()) { if (/קראתי/.test(await p.locator('.tn-go').last().textContent())) { await go1(); continue; } q = await cur(); await answer(q, q.id !== 'g2'); await wide(q.id); await go1(); }
  is(/שאלה אחת ריקה/.test(await p.locator('#tnRoot').textContent()), true, 'מזהירים על שאלה שדילגו עליה'); await go1(); is(/13 מתוך 15/.test(await p.locator('#tnRoot').textContent()), true, 'הציון נכון'); for (const k of await p.locator('.tn-ck input').all()) await k.check(); await wide('תוצאה'); await shot('7-result'); is([(await save()).ex.read, (await save()).run], [87, ''], 'הציון נשמר והמבחן נסגר');
  await p.locator('#tnRoot .tn-x').first().click(); await p.click('[data-ex=lang]'); for (let i = 0; await inQ(); i++) { q = await cur(); await answer(q, true); await wide(q.id); await go1(); } await go1(); is((await save()).ex.lang, 100, 'מבחן לשון מושלם: 100'); await p.locator('#tnRoot .tn-x').first().click(); await shot('8-later');
  await p.locator('text=בודקים את הדף מבית הספר').click(); is(await p.locator('.tn-d').count(), 13, 'תשובות ל־13 שאלות הדף'); await wide('הדף'); await p.keyboard.press('Escape'); await p.waitForTimeout(50);
  /* מקומות נוספים */
  await go(''); await p.evaluate(() => hubOpenSubject('hebrew')); is(await p.locator('#subjTools a[data-s=hebrew]').isVisible(), true, 'ההכנה נמצאת גם בתוך עברית'); await shot('9-hebrew'); await p.evaluate(() => { hubOpenSubject('navi'); hubOpenPrep(); }); is(await p.locator('#hubPrepBox').isVisible(), true, 'ההכנה בנביא נשארה');
  await p.clock.setFixedTime(new Date('2026-12-30T09:00:00+02:00')); await go(''); is(await p.locator('#hubPrepHome').isVisible(), true, 'ביום המבחן הכפתור עוד בראש'); await p.clock.setFixedTime(new Date('2026-12-31T09:00:00+02:00')); await go(''); is(await p.locator('#hubPrepHome').isVisible(), false, 'למחרת הכפתור יורד');
  }
  await b.close(); srv.close(); console.log(bad ? `✗ ${bad} כשלים` : '✓ הכול עבר'); process.exit(bad ? 1 : 0);
})().catch(async e => { if (global.P) { console.error(await global.P.locator('#tnRoot').innerText().catch(() => '')); } console.error('✗', e.message.split('\n').slice(0, 6).join('\n')); process.exit(1); });
