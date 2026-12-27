/* הכוכב שלי בדפדפן, בגודל טלפון: node shared/test/world-e2e.cjs [תיקייה לתמונות] (מתוך תיקיית האתר, שרת עולה לבד) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), out = process.argv[2], T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const ok = (c, m) => { if (!c) throw new Error(m); console.log('✓', m); };
(async () => {
  const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  const page = async (url, play, lang) => { const x = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' });
    await x.route(u => u.hostname !== 'localhost', r => r.abort()); const p = await x.newPage(); p.on('pageerror', e => errs.push(url + ': ' + e.message));
    await p.addInitScript(([s, l]) => { if (s && !localStorage.playV1) localStorage.playV1 = JSON.stringify(s); if (l) for (const k in l) if (!localStorage[k]) localStorage[k] = l[k]; }, [play, lang]);
    await p.goto(U + url); await p.waitForFunction(() => window.Play && document.getElementById('pl-root')); return p; };
  const shot = (p, n) => out && p.screenshot({ path: out + '/' + n + '.png' }), J = (p, k) => p.evaluate(k => JSON.parse(localStorage[k + ':' + Play._w.who] || '{}'), k);
  const S = (stickers, o) => Object.assign({ stars: 120, mission: 2, stickers, goal: '' }, o);
  const at = (p, e) => p.evaluate(x => { const r = document.querySelector('.wd-cv').getBoundingClientRect(), a = PlayWorld._p().at(x); return { x: r.left + a.x, y: r.top + a.y, ok: a.ok }; }, e);
  const calm = p => p.waitForFunction(() => PlayWorld._p() && !PlayWorld._p().busy(), null, { timeout: 25000 }), quiet = p => p.waitForTimeout(500);
  const openAt = async (p, id) => { await p.evaluate(i => Play.openWorld(i), id); await p.locator('.wd-cv').waitFor(); };
  /* התסריטים לא תלויים זה בזה, ורצים במקביל */
  const one = async () => { // לומדים, הביצה בוקעת באזור שנבחר, והדמות נולדת
    const p = await page('grade4-path/', S(['🐢'], { mission: 4, goal: 'sport' }));
    await p.evaluate(() => Play.answer(true, true)); await p.locator('.pl-gift').click(); await quiet(p); await shot(p, 'prize');
    const won = (await J(p, 'playV1')).stickers[1]; ok(['⚽', '🏀', '🎾', '🛹', '🏓', '🥇', '🚴', '🏆'].includes(won), 'התיבה מביאה מדבקה מהאזור שנבחר');
    await p.locator('.pl-modal [data-world]').click(); await p.locator('.wd-cv').waitFor(); await p.waitForTimeout(700); await shot(p, 'hatch');
    await p.waitForFunction(e => (document.querySelector('.wd-face') || {}).textContent === e, won, { timeout: 25000 }); await p.waitForTimeout(900); await shot(p, 'born'); ok(true, 'הביצה בקעה והדמות נבחרה');
  };
  const two = async () => { // גרירה, קריאה לחבר, מפגש סודי, ושמירה. גם שמירה מהגרסה הקודמת
    const p = await page('grade4-path/', S(['🐢', '🛹', '🦉', '🦊', '🐼']), { worldV1: JSON.stringify({ put: { animals: { '🐢': '50,50,1,0' } }, found: { owl: 1 } }) });
    await p.locator('.pl-hud').click(); await p.locator('[data-world]').click(); await p.locator('.wd-cv').waitFor(); ok(await p.locator('.wd-meets').innerText().then(t => /1\/16/.test(t)), 'מפגש שנמצא בגרסה הקודמת נשמר');
    await p.locator('[data-tab=animals]').click(); await p.waitForTimeout(400); await p.locator('[data-add="🦊"]').click(); await p.waitForTimeout(3500); await shot(p, 'world');
    const A = await at(p, '🦊'), box = await p.locator('.wd-cv').boundingBox(); await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(box.x + 110, box.y + box.height * .7, { steps: 8 }); await p.waitForTimeout(500); await p.mouse.up();
    const put = (await J(p, 'worldV1')).put.planet['🦊']; ok(put && put.split(',').length === 3, 'גוררים דמות והמקום נשמר');
    ok(await p.evaluate(() => document.querySelector('.wd .pl-card').scrollWidth <= innerWidth), 'אין גלילה לצדדים');
    ok(await p.evaluate(() => [...document.querySelectorAll('.wd button')].filter(e => e.offsetParent).every(e => { const r = e.getBoundingClientRect(); return r.height >= 43.5 && r.width >= 43.5; })), 'כל הכפתורים בגודל אצבע');
    await p.locator('[data-add="🛹"]').click(); await p.locator('.wd-call').click(); await p.locator('[data-add="🐢"]').click();
    await p.waitForFunction(() => JSON.parse(localStorage['worldV1:' + Play._w.who]).found.turtle === 1, null, { timeout: 40000 }); await p.waitForTimeout(500); await shot(p, 'meet'); ok(true, 'קוראים לחבר, הוא מגיע, והמפגש הסודי מתגלה');
    await p.reload(); await p.waitForFunction(() => window.Play && document.getElementById('pl-root')); await openAt(p, 'animals'); const w = await J(p, 'worldV1'); ok(w.found.turtle && w.found.owl && w.put.planet['🦊'], 'הכול נשמר אחרי טעינה מחדש');
    await p.locator('[data-tab=sea]').click(); await p.locator('[data-goal]').click(); ok((await J(p, 'playV1')).goal === 'sea', 'מעבירים את הביצה לאזור אחר'); await p.waitForTimeout(3500); await shot(p, 'gray');
    await p.locator('.wd-x').click(); await quiet(p); ok(await p.locator('canvas.wd-cv').count() === 0, 'סגירה');
  };
  const three = async () => { // כוכב מלא
    const p = await page('grade6-path/', S([], { mission: 4 })); await p.evaluate(() => { Play._w.S.stickers = Play._t.ALL.slice(); Play._w.S.mute = false; Play._w.save(); }); await openAt(p); await p.waitForTimeout(3500); await shot(p, 'full');
    const n = await p.locator('.wd-night').textContent(); await p.locator('.wd-night').click(); ok(await p.locator('.wd-night').textContent() !== n, 'יום ולילה');
    await p.locator('.wd-song').click(); ok(await p.locator('.wd-song').textContent() === '⏸️', 'השיר מנגן'); await p.waitForTimeout(1200); await p.locator('.wd-song').click(); await shot(p, 'full2');
    const b0 = await p.locator('.wd-cv').boundingBox(), v = await p.evaluate(() => PlayWorld._p().cam.lon); await p.mouse.move(b0.x + 20, b0.y + 300); await p.mouse.down(); await p.mouse.move(b0.x + 150, b0.y + 300, { steps: 5 }); await p.mouse.up(); ok(await p.evaluate(() => PlayWorld._p().cam.lon) !== v, 'מסובבים באצבע');
    await p.locator('.wd-x').click(); await p.evaluate(() => Play.answer(true, true)); await p.locator('.pl-gift').click(); ok(await p.locator('.pl-modal [data-alb]').count() === 1, 'אלבום מלא: התיבה נפתחת כרגיל');
  };
  const four = async () => { // כיתות צעירות: צלליות במקום סימני שאלה
    for (const g of ['grade1-learning/', 'grade4-learning/', 'grade6-learning/', 'grade2-math/', 'english/?g=2']) { const p = await page(g, S(['🐢', '🦊'])); await openAt(p, 'animals'); await p.locator('.wd-m').first().waitFor();
      const yo = /grade[12]-|g=2/.test(g); ok((await p.locator('.wd-q').count() === 0) === yo, g + (yo ? ' צלליות' : ' חידות')); await p.close(); }
  };
  await Promise.all([one(), two(), three(), four()]); let p;
  p = await page('grade3-math/', S(['🐢', '🦊']), { g3lang: 'en' }); await p.evaluate(() => Play.openWorld('animals')); await p.locator('.wd-m').first().waitFor(); await shot(p, 'en');
  const en = await p.evaluate(() => [document.documentElement.lang, document.querySelector('.wd').innerText]); ok(en[0] === 'en' && !/[א-ת]/.test(en[1]), 'באנגלית אין עברית');
  // 5. בלי רשת: הודעה ולא מסך תקוע
  p = await page('grade4-path/', S(['🐢'])); await p.route('**/world.js*', r => r.abort()); await p.evaluate(() => Play.openWorld()); await p.locator('.pl-modal h3').waitFor(); ok(await p.locator('.wd').count() === 0, 'בלי רשת מופיעה הודעה');
  p = await page('grade4-path/', S(['🐢'])); await p.evaluate(() => { HTMLCanvasElement.prototype.getContext = () => null; Play.openWorld(); }); await p.locator('.wd-flat').waitFor(); await p.locator('[data-add="🐢"]').click(); ok(await p.locator('.wd-sel').isVisible(), 'מכשיר בלי תלת־ממד: הודעה, והמדבקות נשארות');
  ok(!errs.length, 'אין שגיאות בדף ' + errs.join(' | ')); await b.close(); srv.close();
})().catch(e => { console.error('✗', e.message); process.exit(1); });
