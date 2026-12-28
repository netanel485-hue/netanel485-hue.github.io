/* משימת היום, הרצף ואלבום הנושאים בדפדפן, ברוחב טלפון: node shared/test/day-e2e.cjs [כיתות, למשל 1,4] (מתוך תיקיית האתר, שרת עולה לבד) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), C = require('../cal.js');
const root = path.join(__dirname, '../..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const ok = (c, m) => { if (!c) throw new Error(m); console.log('✓', m); }, prof = JSON.stringify({ v: 1, active: 'a', list: [{ id: 'a', name: 'א', emoji: '😊' }] });
(async () => {
  const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const open = async (g, day, ls, guest) => { const x = await b.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, serviceWorkers: 'block' }); await x.route(u => u.hostname !== 'localhost', r => r.abort());
    await x.clock.install({ time: new Date(day + 'T16:00:00') }); const p = await x.newPage(); p.on('pageerror', e => errs.push(g + ': ' + e.message));
    await p.addInitScript(([l, h]) => { if (localStorage.t) return; localStorage.t = 1; for (const k in l) localStorage[k] = JSON.stringify(l[k]); if (h) sessionStorage[h + ':guest'] = '1'; }, [ls, guest]);
    if (g === 4 || g === 6) await x.addInitScript(v => { localStorage['hub4ProgV1:profiles'] = localStorage['hub4ProgV1:profiles'] || v; localStorage['hubProgV1:profiles'] = localStorage['hubProgV1:profiles'] || v; }, prof);
    await p.goto(U + 'grade' + g + '-learning/'); await p.waitForFunction(() => window.PlayWorld && PlayWorld._h(), null, { timeout: 30000 }); return p; };
  const J = (p, k) => p.evaluate(k => JSON.parse(localStorage[k + ':' + Play._w.who] || 'null'), k), txt = p => p.locator('.qh-day').innerText().then(t => t.replace(/\s+/g, ' '));
  const n = C.today(new Date('2026-12-30T12:00:00')), d = { [n - 1]: { t: 5, r: 0 }, [n - 2]: { t: 5, r: 0 } };
  for (const g of (process.argv[2] || '1,2,3,4,5,6').split(',').map(Number)) {
    const w = 'g' + g + (g === 4 || g === 6 ? ':a' : ''), p = await open(g, '2026-12-30', { ['dayV1:' + w]: { v: 1, d }, ['albumV1:' + w]: { v: 1 } });
    ok(/0\/5/.test(await txt(p)) && /2 ימי/.test(await txt(p)), 'כיתה ' + g + ': המשימה והרצף מופיעים'); const coins = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /bank|coin/i.test(k)).map(k => localStorage[k])));
    await p.evaluate(() => { for (let i = 0; i < 5; i++) Play.answer(i !== 1, true); }); await p.waitForTimeout(1200); await p.evaluate(() => Play._w.close());
    await p.waitForFunction(() => /הושלמה/.test(document.querySelector('.qh-day').innerText), null, { timeout: 15000 }); ok(/3 ימי/.test(await txt(p)), 'כיתה ' + g + ': 5 תשובות מסיימות את המשימה והרצף עולה');
    const D = await J(p, 'dayV1'); ok(D.d[n].t === 5 && D.d[n].k === 1, 'כיתה ' + g + ': היום נשמר לילד הזה'); ok(coins === await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /bank|coin/i.test(k)).map(k => localStorage[k]))), 'כיתה ' + g + ': בלי מטבעות');
    for (let i = 0; i < 8; i++) { await p.evaluate(() => Play._w.close()); await p.waitForTimeout(400); } await p.evaluate(() => PlayWorld.album()); await p.waitForTimeout(600);
    /* מודדים רק אחרי שהאנימציה של פתיחת החלון נגמרה: באמצע שלה הכול קטן יותר */ await p.waitForFunction(() => { const c = document.querySelector('.tk-m .pl-card'); return c && !c.getAnimations().some(a => a.playState !== 'finished'); }, null, { timeout: 15000 });
    const L = await p.evaluate(() => ({ n: document.querySelectorAll('.tk-m .tk').length, all: LEARN.grade(PlayWorld.grade).all.length, over: document.querySelector('.tk-m .pl-card').scrollWidth - document.querySelector('.tk-m .pl-card').clientWidth, page: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('.tk-m button, .qh-day button')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map(e => { const r = e.getBoundingClientRect(); return e.className + ' ' + r.width.toFixed(1) + '×' + r.height.toFixed(1); }).slice(0, 4) }));
    ok(L.n > L.all && L.over <= 0 && L.page <= 0 && !L.small.length, 'כיתה ' + g + ': האוסף מלא, בלי גלילה לצדדים, וכל כפתור בגודל אצבע' + (L.n > L.all && L.over <= 0 && L.page <= 0 && !L.small.length ? '' : ' ' + JSON.stringify(L))); await p.context().close();
  }
  const s = await open(4, '2027-01-02', { 'dayV1:g4:a': { v: 1, d: { [n]: { t: 5 }, [n + 1]: { t: 5 }, [n + 2]: { t: 5 } } } }); ok(/שבת שלום/.test(await txt(s)) && /3 ימי/.test(await txt(s)), 'בשבת: מנוחה, והרצף נשמר'); await s.context().close();
  const q = await open(4, '2026-12-30', {}, 'hub4ProgV1'); await q.evaluate(() => { for (let i = 0; i < 6; i++) Play.answer(true, true); }); await q.waitForTimeout(1500);
  ok(await q.evaluate(() => !Object.keys(localStorage).some(k => /^(dayV1|albumV1)/.test(k))), 'אורח: שום יום ושום מדבקה לא נשמרים'); await q.context().close();
  ok(!errs.length, 'אין שגיאות בדף ' + errs.join(' | ')); await b.close(); srv.close();
})().catch(e => { console.log('✗', e.message.split('\n')[0]); process.exit(1); });
