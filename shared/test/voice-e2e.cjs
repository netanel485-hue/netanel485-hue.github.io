/* הקראה בהקלטות, בכיתות א׳ ו־ב׳: לחיצה מנגנת את הקובץ הנכון לפי הסדר, שום דבר לא יורד לפני הלחיצה, ומשפט בלי הקלטה עובר לקול הגיבוי.
   הרצה: node shared/test/voice-e2e.cjs */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), V = require('../voice.js');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', mp3: 'audio/mpeg' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p += '/index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '✓' : '✗', m); }, file = s => V.key(V.clean(s)) + '.mp3';
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--disable-gpu', '--disable-3d-apis'] }), U = 'http://localhost:' + srv.address().port + '/';
  const open = async url => { const x = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block', reducedMotion: 'reduce' }), got = [], net = [];
    await x.route(u => u.hostname !== 'localhost', r => { if (/translate/.test(r.request().url())) net.push(r.request().url()); r.abort(); });
    const p = await x.newPage(); p.on('pageerror', e => ok(false, 'שגיאה בדף: ' + e.message)); p.on('request', q => { if (q.url().endsWith('.mp3')) got.push(q.url().split('/').pop()); }); await p.goto(U + url);
    const wait = async n => { for (let i = 0; i < 150 && got.length < n; i++) await p.waitForTimeout(100); }; return { p, got, net, wait, x }; };

  { const { p, got, net, wait, x } = await open('grade2-learning/#t=g2s-teeth'); await p.waitForFunction(() => window.Play && !document.getElementById('hubQuiz').classList.contains('h-hidden')); await p.waitForTimeout(1000); ok(!got.length, 'כיתה ב׳: שום הקלטה לא יורדת לפני לחיצה');
    const q = await p.locator('#hubQText').textContent(), say = p.locator('#hubQuiz button', { hasText: 'הקראת השאלה' }), D = require('../../grade2-learning/data/data_science.json'); let Q; for (const t of Object.values(D)) for (const y of t.questions) if (y.q === q) Q = y;
    await say.click(); await wait(1); ok(got.join() === file(q), 'לחיצה ראשונה: השאלה'); got.length = 0; await say.click(); await wait(4); ok(got.join() === Q.opts.map(file).join(), 'לחיצה שנייה: ארבע התשובות, לפי הסדר');
    got.length = 0; await say.click(); await wait(1); await say.click(); await p.waitForTimeout(3000); ok(got[0] === file(q) && got[1] === file(Q.opts[0]), 'לחיצה באמצע עוצרת את הקודמת'); ok(!net.length, 'בלי פנייה לשירות חיצוני');
    await p.waitForTimeout(6000); got.length = 0; await x.route('**/*.mp3', r => r.fulfill({ status: 404 })); await say.click(); for (let i = 0; i < 50 && !net.length; i++) await p.waitForTimeout(100); ok(net.length === 1, 'משפט בלי הקלטה עובר לקול הגיבוי'); await x.close(); }
  { const { p, got, net, wait, x } = await open('grade2-learning/#t=g2t-rivka'); await p.waitForFunction(() => window.Play && !document.getElementById('hubQuiz').classList.contains('h-hidden')); await p.evaluate(() => { hubOpenLearn(); }); const D = require('../../grade2-learning/data/data_torah.json')['g2t-rivka'].learn[0]; await p.locator('#hubLearn button', { hasText: '🔊' }).first().click(); await wait(1);
    ok(got[0] === file((D.t || '') + '. ' + (D.b || '')) && !net.length, 'כרטיס לימוד מוקלט'); await x.close(); }
  { const { p, got, net, wait, x } = await open('grade1-learning/'); await p.waitForTimeout(1500); ok(!got.length, 'כיתה א׳: שום הקלטה לא יורדת לפני לחיצה'); await p.evaluate(() => document.getElementById('tabMath').click()); await wait(1); ok(got.length === 1 && fs.existsSync(path.join(root, 'shared/voice', got[0])), 'כיתה א׳: לשונית מוקלטת'); await p.waitForTimeout(300); ok(!net.length, 'כיתה א׳: בלי פנייה לשירות חיצוני'); await x.close(); }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('✗', e.message); process.exit(1); });
