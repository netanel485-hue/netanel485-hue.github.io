/* שני ילדים, מכשיר אחד: node shared/test/switch-e2e.cjs. עוברים בין כיתות וילדים הלוך וחזור, גם ב"אחורה", ובודקים שלא נרשם דבר אצל הילד הלא נכון. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '✓' : '✗', m); };
(async () => {
  const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ ignoreDefaultArgs: ['--disable-back-forward-cache'] }), errs = [];
  const x = await b.newContext({ viewport: { width: 768, height: 1024 }, serviceWorkers: 'block' });
  await x.addInitScript(() => { window.requestIdleCallback = undefined; addEventListener('pageshow', e => { window._bf = e.persisted; }); });
  await x.route(u => u.hostname !== 'localhost', r => r.abort());
  const p = await x.newPage(); p.on('pageerror', e => errs.push(p.url() + ' ' + e.message));
  const ready = () => p.waitForFunction(() => window.Play && document.getElementById('pl-root')), go = async u => { await p.goto(U + u); await ready(); };
  const all = () => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => !/^cloud\./.test(k)).map(k => [k, localStorage[k]])));
  const win = n => p.evaluate(n => { for (let i = 0; i < n; i++) Play.answer(true, true); }, n), stars = w => p.evaluate(w => (JSON.parse(localStorage['playV1:' + w] || '{}').stars || 0), w);
  await p.goto(U + 'parents/'); await p.evaluate(() => { const r = (a, ...l) => JSON.stringify({ v: 1, active: a, list: l.map(id => ({ id, name: id, emoji: '🦊' })) });
    localStorage['hub4ProgV1:profiles'] = r('a', 'a', 'c'); localStorage['hubProgV1:profiles'] = r('b', 'b'); });
  /* 1. הלוך וחזור: מה נכתב בכל כיתה */
  const wrote = {}, who = { 4: 'g4:a', 6: 'g6:b' };
  for (const [g, u] of [[4, 'grade4-learning/'], [6, 'grade6-learning/'], [4, 'grade4-path/'], [6, 'grade6-path/'], [4, 'reading/?g=4'], [6, 'reading/?g=6'], [4, 'english/?g=4'], [6, 'english/?g=6'], [4, 'grade4-learning/'], [6, 'grade6-learning/']]) {
    const s0 = await all(), other = await stars(who[10 - g]); await go(u);
    await win(1); if (/reading/.test(u)) await p.locator('[data-tab=lv]').click();
    await p.evaluate(() => Play.openWorld()); await p.locator('.wd').waitFor(); await p.waitForTimeout(400);
    const s1 = await all(); Object.keys(s1).filter(k => s0[k] !== s1[k]).forEach(k => (wrote[k] = wrote[k] || new Set()).add(g));
    ok(await stars(who[10 - g]) === other, u + ' לא נוגע בילד השני');
  }
  const shared = Object.keys(wrote).filter(k => wrote[k].size > 1); ok(!shared.length, 'אין מפתח ששתי הכיתות כותבות בו ' + shared); console.log('  ', Object.keys(wrote).join(', '));
  /* 2. קריאה: טיוטה של ילד אחד לא מופיעה אצל השני */
  await go('reading/?g=4'); const id = await p.locator('.pc').first().getAttribute('data-p'), mark = () => p.locator('.pc[data-p="' + id + '"] .st').textContent();
  await p.evaluate(id => { const k = 'reading-v1:g4:a', o = JSON.parse(localStorage[k]); o.done[id] = { t: 1, score: 9, max: 10 }; localStorage[k] = JSON.stringify(o); }, id);
  await go('reading/?g=6'); await p.locator('[data-tab=lv]').click(); const m6 = await mark(); await go('reading/?g=4'); ok(m6 === '▶️' && await mark() !== m6, 'טקסט שסיימו בכיתה ד׳ לא מסומן בכיתה ו׳');
  /* 3. החלפת ילד ואז "אחורה" לדף שנשאר בזיכרון */
  await go('grade4-path/'); await p.locator('a[href*="grade4-learning"]').first().evaluate(a => a.click()); await p.waitForURL(/grade4-learning/); await ready();
  const a0 = await stars('g4:a'); await p.evaluate(() => { const r = JSON.parse(localStorage['hub4ProgV1:profiles']); r.active = 'c'; localStorage['hub4ProgV1:profiles'] = JSON.stringify(r); });
  await p.goBack(); await p.waitForTimeout(1500); await ready(); const bf = await p.evaluate(() => window._bf);
  if (!process.env.REAL) await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))); await p.waitForTimeout(800); await ready();
  await win(1); ok(await stars('g4:a') === a0 && await stars('g4:c') === 3, 'אחרי "אחורה" הניצוצות הולכים לילד שמשחק עכשיו (מהזיכרון: ' + bf + ')');
  /* 4. דף פתוח שהילד בו הוחלף בלשונית אחרת */
  const q = await x.newPage(); await q.goto(U + 'parents/'); await q.evaluate(() => { const r = JSON.parse(localStorage['hub4ProgV1:profiles']); r.active = 'a'; localStorage['hub4ProgV1:profiles'] = JSON.stringify(r); }); await q.close();
  await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(1200); await ready(); ok(await p.evaluate(() => Play._w.who) === 'g4:a', 'לשונית ישנה עוברת לילד הנוכחי');
  /* 5. דף ישן של אותו ילד לא מוחק את מה שהרוויח בינתיים */
  await p.evaluate(() => { const k = 'playV1:g4:a', o = JSON.parse(localStorage[k]); o.stars += 500; localStorage[k] = JSON.stringify(o); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await p.waitForTimeout(1200); await ready();
  const s5 = await stars('g4:a'); await win(1); ok(await stars('g4:a') >= s5 + 3 && s5 > 500, 'דף מהזיכרון לא דורס ניצוצות חדשים');
  ok(!errs.length, 'אין שגיאות ' + errs.join(' | ')); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗', e.message); process.exit(1); });
