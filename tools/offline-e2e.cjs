/* כל האתר בלי אינטרנט, בדפדפן אמיתי: נכנסים פעם אחת לדף הראשי, מחכים שההורדה ברקע תסתיים, מכבים את הרשת ופותחים את כל הדפים.
   node tools/offline-e2e.cjs            האתר, עם ה-service worker
   node tools/offline-e2e.cjs app www    העותק של האפליקציה (אחרי node app/build.cjs www): כל הדפים, בלי שום פנייה החוצה, שער הורים ותזכורת */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const APP = process.argv[2] === 'app', REPO = path.join(__dirname, '..'), ROOT = APP ? path.resolve(process.argv[3]) : REPO;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
let bad = 0; const ok = (c, m, x) => { if (!c) bad++; console.log(c ? '✓' : '✗', m, c ? '' : (x || '')); };
/* הניתוב כמו ב-app/ios-files/CapacitorView.swift: נתיב בלי סיומת הוא תיקייה */
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (!path.extname(p)) p = (p.endsWith('/') ? p : p + '/') + 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const pages = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() && !/^(\.|node_modules|app|docs|tools)/.test(e.name) ? pages(d + e.name + '/') : e.name === 'index.html' ? [d] : []);
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = `http://localhost:${srv.address().port}/`, L = pages('').filter(d => d !== ''), b = await chromium.launch();
  const x = await b.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce', serviceWorkers: APP ? 'block' : 'allow' }), out = new Set();
  await x.route(u => u.hostname !== 'localhost', r => { out.add(r.request().url().slice(0, 90)); r.abort(); });
  const p = await x.newPage(); let miss = [], err = []; p.on('pageerror', e => err.push(e.message.slice(0, 120)));
  p.on('requestfailed', r => { if (r.url().startsWith(U) && !/ERR_ABORTED/.test(r.failure().errorText)) miss.push(r.url().slice(U.length)); }); p.on('response', r => { if (r.url().startsWith(U) && r.status() >= 400) miss.push(r.status() + ' ' + r.url().slice(U.length)); });
  await p.goto(U); if (!APP) {
    const full = () => p.evaluate(async () => { for (const k of await caches.keys()) if (k.startsWith('site-') && await (await caches.open(k)).match('fill-done')) return true; return false; });
    for (let i = 0; i < 180 && !await full(); i++) await p.waitForTimeout(1000); if (!await full()) throw new Error('ההורדה ברקע לא הסתיימה');
    ok(true, 'ההורדה ברקע הסתיימה'); const n = await p.evaluate(async () => { let n = 0, s = 0; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) { n++; s += (await (await (await caches.open(k)).match(r)).blob()).size; } return [n, (s / 1048576).toFixed(1)]; }); console.log('  ', n[0], 'קבצים,', n[1] + 'MB לפני דחיסה');
    await new Promise(r => { srv.close(r); srv.closeAllConnections(); });   // השרת סגור: כל מה שמגיע הוא מהעותק השמור
  }
  for (const d of L) {
    miss = []; err = []; const g = +(/^grade([2-6])-learning\/$/.exec(d) || [])[1];
    try { await p.goto(U + d + (/^(english|puzzles|moadim|frac-lab)\/$/.test(d) ? '?g=4' : ''), { waitUntil: 'load' }); if (g) await p.waitForFunction(() => window.hubDataReady, null, { timeout: 20000 }); if (await p.locator('#hmWorld').count()) await p.waitForFunction(() => window.PlayWorld && PlayWorld._h(), null, { timeout: 30000 }); await p.waitForTimeout(250); } catch (e) { err.push(e.message.split('\n')[0]); }
    const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.body.innerText.trim().length]).catch(() => [0, 0]);
    ok(!miss.length && !err.length && w[0] <= 375 && w[1] > 20, d, JSON.stringify([miss.slice(0, 4), err.slice(0, 2), w]));
  }
  if (APP) {
    const alien = [...out].filter(u => !/^https:\/\/(identitytoolkit|securetoken|firestore)\.googleapis\.com\//.test(u)); ok(!alien.length, 'שום פנייה החוצה בפתיחת הדפים, חוץ מהסנכרון', alien.slice(0, 5).join(' '));
    /* התראות מדומות: מה שנשלח לטלפון */
    await x.addInitScript(() => { let v; Object.defineProperty(window, 'capacitorLocalNotifications', { get: () => v, set: () => { window.__s = []; v = { LocalNotifications: { getPending: async () => ({ notifications: window.__s }), cancel: async o => { const c = new Set(o.notifications.map(n => n.id)); window.__s = window.__s.filter(n => !c.has(n.id)); }, schedule: async o => { window.__s = window.__s.concat(o.notifications); }, requestPermissions: async () => ({ display: window.__deny ? 'denied' : 'granted' }) } }; } }); });
    await p.goto(U + 'parents/'); const btn = p.locator('#appRemind button'), solve = async good => { const t = await p.locator('#appGate label').textContent(), [a, c] = t.match(/\d+/g).map(Number); await p.locator('#appGate input').fill(String(good ? a * c : 7)); await p.locator('#appGate button').first().click(); };
    ok(await btn.textContent() === 'הפעלה', 'התזכורת כבויה עד שהורה מפעיל'); await btn.click(); await solve(false); ok(await p.locator('#appGate').count() === 1 && !(await p.evaluate(() => localStorage['cloud.appRemind'])), 'תשובה לא נכונה לא פותחת');
    if (process.argv[4]) await p.screenshot({ path: path.join(process.argv[4], 'gate.png') });
    await solve(true); await p.waitForFunction(() => window.__s.length > 20); ok(await p.evaluate(() => window.__s.length < 60 && window.__s.every(n => n.schedule.at.getDay() !== 6)), 'אחרי שער ההורים: תזכורות לחודש, בלי שבתות');
    if (process.argv[4]) await p.screenshot({ path: path.join(process.argv[4], 'remind.png') });
    ok(await p.evaluate(() => document.documentElement.scrollWidth) === 375, 'דף ההורים לא רחב מהטלפון'); await btn.click(); await p.waitForFunction(() => window.__s.length === 0); ok(true, 'כיבוי בלחיצה אחת, בלי שער'); 
    await p.evaluate(() => { window.__deny = 1; }); await btn.click(); await solve(true); await p.waitForFunction(() => /חסומות/.test(document.getElementById('appRemind').innerText)); ok(await btn.textContent() === 'הפעלה', 'ההתראות חסומות במכשיר: נשאר כבוי, עם הסבר');
    await p.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; a.id = 'xx'; a.textContent = 'x'; document.body.appendChild(a); const f = document.createElement('iframe'); f.src = 'https://www.youtube.com/embed/abc'; document.body.appendChild(f); });
    await p.evaluate(() => document.getElementById('xx').click()); ok(await p.locator('#appGate').count() === 1 && p.url().startsWith(U), 'קישור החוצה עובר דרך הורה'); ok(await p.locator('iframe').count() === 0, 'סרטון חיצוני הופך לכפתור');
    ok(await p.evaluate(() => !window.SpeechRecognition && !window.webkitSpeechRecognition), 'בלי מיקרופון');
  }
  console.log(bad ? bad + ' כשלים' : 'הכול עבר'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
