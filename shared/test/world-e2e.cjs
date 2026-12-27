/* העולם שלי בדפדפן, בגודל טלפון: node shared/test/world-e2e.cjs [תיקייה לתמונות] (מתוך תיקיית האתר, שרת עולה לבד) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), out = process.argv[2], T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const ok = (c, m) => { if (!c) throw new Error(m); console.log('✓', m); };
(async () => {
  const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch(), errs = [];
  const page = async (url, play, lang) => { const x = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' });
    await x.route(u => u.hostname !== 'localhost', r => r.abort()); const p = await x.newPage(); p.on('pageerror', e => errs.push(url + ': ' + e.message));
    await p.addInitScript(([s, l]) => { if (s && !localStorage.playV1) localStorage.playV1 = JSON.stringify(s); if (l) Object.assign(localStorage, l); }, [play, lang]);
    await p.goto(U + url); await p.waitForFunction(() => window.Play && document.getElementById('pl-root')); return p; };
  const shot = (p, n) => out && p.screenshot({ path: out + '/' + n + '.png' }), J = (p, k) => p.evaluate(k => JSON.parse(localStorage[k] || '{}'), k);
  const S = (stickers, o) => Object.assign({ stars: 120, mission: 2, stickers, goal: '' }, o);
  const drag = async (p, a, bb) => { const A = await p.locator(`.wd-s[data-s="${a}"]`).boundingBox(), B = await p.locator(`.wd-s[data-s="${bb}"]`).boundingBox();
    await p.mouse.move(A.x + A.width / 2, A.y + A.height / 2); await p.mouse.down(); await p.mouse.move(B.x + B.width / 2 - 50, B.y + B.height / 2, { steps: 8 }); await p.mouse.up(); };
  const quiet = p => p.waitForTimeout(500);

  // 1. לומדים, מקבלים תיבה מהעולם שנבחר, ושמים את המדבקה בעולם
  let p = await page('grade4-path/', S(['🐢'], { mission: 4, goal: 'sport' }));
  await p.evaluate(() => Play.answer(true, true)); await p.locator('.pl-gift').click(); await quiet(p); await shot(p, 'prize');
  const won = (await J(p, 'playV1')).stickers[1]; ok(['⚽', '🏀', '🎾', '🛹', '🏓', '🥇', '🚴', '🏆'].includes(won), 'התיבה מביאה מדבקה מהעולם שנבחר');
  await p.locator('.pl-modal [data-world]').click(); await p.locator(`.wd-s[data-s="${won}"]`).waitFor(); ok((await J(p, 'worldV1')).put.sport[won], 'המדבקה החדשה נכנסה לעולם ונשמרה');
  // 2. גרירה, מפגש סודי, כלים, ושמירה אחרי טעינה מחדש
  p = await page('grade4-path/', S(['🐢', '🛹', '🦉', '🦊', '🐼']));
  await p.locator('.pl-hud').click(); await p.locator('[data-world]').click(); await p.locator('[data-tab=animals]').click();
  for (const e of ['🐢', '🛹', '🦉', '🦊']) await p.locator(`[data-add="${e}"]`).click();
  await shot(p, 'world'); await drag(p, '🐢', '🛹'); await p.waitForTimeout(450); await shot(p, 'meet');
  let w = await J(p, 'worldV1'); ok(w.found.turtle === 1, 'קירוב שתי מדבקות מגלה מפגש'); 
  const was = w.put.animals['🐢']; await p.locator('[data-t=big]').click(); await p.locator('[data-t=flip]').click(); w = await J(p, 'worldV1'); ok(w.put.animals['🐢'] !== was && /1\.2,1$/.test(w.put.animals['🐢']), 'הגדלה והיפוך');
  await p.locator('.wd-s[data-s="🦊"]').click(); await p.locator('[data-t=off]').click(); ok(await p.locator('.wd-s').count() === 3, 'הוצאה מהעולם');
  ok(await p.evaluate(() => document.querySelector('.wd .pl-card').scrollWidth <= innerWidth), 'אין גלילה לצדדים');
  ok(await p.evaluate(() => [...document.querySelectorAll('.wd button')].filter(e => e.offsetParent).every(e => { const r = e.getBoundingClientRect(); return r.height >= 43.5 && r.width >= 43.5; })), 'כל הכפתורים בגודל אצבע');
  await p.locator('.wd-next').scrollIntoViewIfNeeded(); await p.waitForTimeout(2700); await shot(p, 'below');
  await p.reload(); await p.waitForFunction(() => window.Play && document.getElementById('pl-root')); await p.evaluate(() => Play.openWorld('animals')); await p.locator('.wd-s').first().waitFor(); ok(await p.locator('.wd-s').count() === 3, 'העולם נשמר אחרי טעינה מחדש');
  await p.locator('[data-tab=sea]').click(); await p.locator('[data-goal]').click(); ok((await J(p, 'playV1')).goal === 'sea', 'בוחרים איזה עולם לאסוף'); await shot(p, 'gray');
  // 3. עולם מלא מתעורר, ואלבום מלא לא נתקע
  const all = await p.evaluate(() => Play._t.ALL); p = await page('grade6-path/', S(all, { mission: 4 }));
  for (const id of ['animals', 'food', 'space', 'sport', 'sea', 'dino', 'city', 'music']) { await p.evaluate(i => { Play.openWorld(i); }, id); await p.waitForSelector('.wd-night');
    const own = await p.evaluate(i => Play._w.PAGES.find(x => x.id === i).e.slice(0, 7), id); for (const e of own) await p.locator(`[data-add="${e}"]`).click(); await p.evaluate(() => document.querySelector('.wd-stage').dispatchEvent(new PointerEvent('pointerdown'))); await p.waitForTimeout(2700); if (out) await p.locator('.wd-stage').screenshot({ path: `${out}/full-${id}.png` }); }
  await p.locator('.wd-night').click(); ok(await p.locator('.wd-dark').count() === 1, 'יום ולילה בעולם מלא'); await p.locator('.wd-x').click();
  await p.evaluate(() => Play.answer(true, true)); await p.locator('.pl-gift').click(); ok(await p.locator('.pl-modal [data-alb]').count() === 1, 'אלבום מלא: התיבה נפתחת כרגיל');
  // 4. כיתות צעירות: צלליות במקום סימני שאלה. המרכזים, ואנגלית
  for (const g of ['grade1-learning/', 'grade4-learning/', 'grade6-learning/', 'grade2-math/', 'english/?g=2']) { p = await page(g, S(['🐢', '🦊'])); await p.evaluate(() => Play.openWorld('animals')); await p.locator('.wd-m').first().waitFor(); await quiet(p); await shot(p, 'g-' + g.replace(/\W/g, ''));
    const yo = /grade[12]-|g=2/.test(g); ok((await p.locator('.wd-q').count() === 0) === yo, g + (yo ? ' צלליות' : ' חידות')); }
  p = await page('grade3-math/', S(['🐢', '🦊']), { g3lang: 'en' }); await p.evaluate(() => Play.openWorld('animals')); await p.locator('.wd-m').first().waitFor(); await shot(p, 'en');
  const en = await p.evaluate(() => [document.documentElement.lang, document.querySelector('.wd').innerText]); ok(en[0] === 'en' && !/[א-ת]/.test(en[1]), 'באנגלית אין עברית');
  // 5. בלי רשת: הודעה ולא מסך תקוע
  p = await page('grade4-path/', S(['🐢'])); await p.route('**/world.js*', r => r.abort()); await p.evaluate(() => Play.openWorld()); await p.locator('.pl-modal h3').waitFor(); ok(await p.locator('.wd').count() === 0, 'בלי רשת מופיעה הודעה');
  ok(!errs.length, 'אין שגיאות בדף ' + errs.join(' | ')); await b.close(); srv.close();
})().catch(e => { console.error('✗', e.message); process.exit(1); });
