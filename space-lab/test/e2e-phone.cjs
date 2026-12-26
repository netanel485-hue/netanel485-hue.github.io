/* ילד במעבדת החלל, ברוחב טלפון: כל 16 המשימות, תשובה שגויה, רמז, שמירה, אנגלית, ומכשיר בלי תלת־ממד.
   הרצה: python3 -m http.server 8123 ואז node space-lab/test/e2e-phone.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2], U = 'http://localhost:8123/space-lab/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; const fail = m => { bad++; console.log('❌', m); };
  const open = async (h, o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 375, height: o.h || 812 }, serviceWorkers: 'block' }), p = await c.newPage();
    await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); if (o.init) await c.addInitScript(o.init);
    p.setDefaultTimeout(8000); p.on('pageerror', e => fail(h + ' ' + e.message)); await p.goto(U + h); await p.waitForTimeout(400); return p;
  };
  const st = p => p.evaluate(() => SPACELAB.state());
  const set = async (p, v) => { await p.evaluate(v => { const s = document.getElementById('t'); s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }, v); await p.waitForTimeout(600); };
  const shot = async (p, n) => { if (out) { await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${n}.png` }); } };
  const wide = async (p, n) => { const r = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, Math.round(document.querySelector('.stage').clientHeight)]); if (r[0] > 0) fail(n + ' רחב מהמסך ' + r[0]); if (r[2] < 230) fail(n + ' הדגם קטן מדי ' + r[2]); };
  const won = async (p, n) => { await p.waitForFunction(() => SPACELAB.state().state === 'ok', null, { timeout: 6000 }).catch(() => {}); const s = await st(p); if (s.state !== 'ok') return fail(n + ' לא זוהתה הצלחה ' + JSON.stringify(s)); await wide(p, n); await shot(p, n); await p.click('[data-a=go]'); };
  const why = async (p, n, r) => { await p.click(`[data-a="o:${(r + 1) % 3}"]`); if ((await st(p)).state !== 'ask') fail(n + ' תשובה שגויה התקבלה'); await wide(p, n); await shot(p, n + '-wrong'); await p.click(`[data-a="o:${r}"]`); await won(p, n); };
  const slide = async (k, steps, r, no) => { const p = await open('#' + k); await p.click('[data-a=hint]'); await wide(p, k); await set(p, no); await p.waitForTimeout(900); if ((await st(p)).state !== 'ask') fail(k + ' הצליח במקום לא נכון');
    for (let i = 0; i < 3; i++) { for (const v of [].concat(steps[i])) v === 'tilt' ? (await p.click('[data-a=tilt]'), await p.waitForTimeout(500)) : await set(p, v); await won(p, k + (i + 1)); } await why(p, k + '4', r); await shot(p, k + '-end');
    if (Object.keys((await st(p)).done).length !== 4) fail(k + ' לא נשמר'); await p.reload(); await p.waitForTimeout(300); if (Object.keys((await st(p)).done).length !== 4) fail(k + ' נעלם אחרי רענון'); };
  await Promise.all([
    slide('day', [6, 15, 7], 1, 12), slide('year', [172, 355, ['tilt', 100, 330]], 0, 355), slide('moon', [15, 1, 8], 2, 22),
    (async () => { const p = await open('#sys'); await shot(p, 'sys0'); await p.click('[data-a=nxt]'); await p.click('[data-a=this]'); if ((await st(p)).state !== 'ask') fail('sys כוכב לא נכון התקבל'); await wide(p, 'sys');
      let at = 0; if (out) { for (; at < 5; at++) await p.click('[data-a=nxt]'); await shot(p, 'saturn'); } for (const [i, w] of [[1, 4], [2, 1], [3, 6]]) { while (at !== w) { await p.click('[data-a=nxt]'); at = (at + 1) % 8; } await p.click('[data-a=this]'); await won(p, 'sys' + i); } await why(p, 'sys4', 1); })(),
    (async () => { const p = await open('#day', { w: 320, h: 640 }); for (const k of ['day', 'year', 'moon', 'sys']) { await p.click(`[data-tab=${k}]`); if (k === 'sys') await p.click('[data-a=nxt]'); await p.waitForTimeout(200); await wide(p, '320 ' + k); await shot(p, 'w320-' + k); } await p.click('[data-tab=moon]'); await p.click('#play'); await p.waitForTimeout(900); const a = (await st(p)).t; if (a <= 4) fail('ההפעלה לא מזיזה'); await p.click('#play'); })(),
    (async () => { const p = await open('#moon', { init: () => localStorage.setItem('g6lang', 'en') }); const t = await p.evaluate(() => document.body.innerText); if (/[א-ת]/.test(t)) fail('עברית במצב אנגלית: ' + t.match(/.*[א-ת].*/)[0]); await wide(p, 'en'); await shot(p, 'en'); })(),
    (async () => { const p = await open('#moon', { init: () => { HTMLCanvasElement.prototype.getContext = () => null; } }); await set(p, 15); await won(p, 'בלי-תלת-ממד'); })(),
    (async () => { const p = await open('#year', { w: 1200, h: 760 }); await set(p, 172); await shot(p, 'desk'); })()
  ].map(x => x.catch(e => fail(e.message.slice(0, 300)))));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
