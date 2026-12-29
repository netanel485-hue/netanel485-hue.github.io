/* מכשיר שכבר ביקר באתר מקבל גרסה חדשה של המרכז, גם כשעותק ישן שמור במטמון של כל האתר, ואחר כך עובד בלי רשת.
   הרצה: node shared/test/update-e2e.cjs [כיתות, למשל 6 או 2,4] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all((process.argv[2] || '2,3,4,5,6').split(',').map(async g => {
    let fresh = false, down = false; const dir = `/grade${g}-learning/`;
    const srv = http.createServer((q, r) => {
      if (down) return q.socket.destroy();
      let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const p = path.join(root, u);
      if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
      let d = fs.readFileSync(p); r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      if (fresh && u === dir + 'index.html') d = String(d).replace('</body>', '<i id="fresh"></i></body>');   /* הגרסה החדשה */
      if (fresh && u === dir + 'sw.js') d = String(d).replace(/const C='(g\d-|hub-)?/, m => m + 'new');
      r.end(d);
    }).listen(0);
    const x = await b.newContext({ viewport: { width: 375, height: 812 } }), p = await x.newPage(), U = `http://localhost:${srv.address().port}`;
    const go = async () => { await p.goto(U + dir); await p.waitForFunction(() => window.hubDataReady, null, { timeout: 20000 }); }, isNew = () => p.evaluate(() => !!document.getElementById('fresh'));
    const is = (ok, m) => { if (!ok) bad++; console.log(ok ? '✓' : '✗', `כיתה ${g}:`, m); };
    try {
      /* שני המטמונים מלאים בגרסה הישנה */
      await p.goto(U + '/'); await p.evaluate(async d => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; const n = (await caches.keys()).find(k => k.startsWith('site-')); await (await caches.open(n)).add(d); }, dir);
      await go(); await p.waitForFunction(async d => { const r = await navigator.serviceWorker.getRegistration(d); return r && r.scope.endsWith(d) && r.active && r.active.state === 'activated'; }, dir, { timeout: 20000 });
      await go(); fresh = true;
      await p.evaluate(async d => { const r = await navigator.serviceWorker.getRegistration(d); const done = new Promise(k => navigator.serviceWorker.addEventListener('controllerchange', k, { once: true })); await r.update(); await done; }, dir).catch(() => {});   /* הדף נטען מחדש לבד כשהוא במסך הבית */
      await p.waitForTimeout(500); await go(); is(await isNew(), 'הגרסה החדשה מגיעה למכשיר שכבר ביקר');
      down = true; await go(); is(await isNew(), 'והיא עובדת גם בלי רשת');
    } catch (e) { is(false, e.message.slice(0, 200)); }
    await x.close(); srv.close();
  }));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
