/* דף ההורים בטלפון: ריק, עם נתונים מכל הכיתות, אנגלית ומחשב. node parents/test/e2e-phone.cjs [תיקיית צילומים]. צריך שרת על 8123 */
const { chromium } = require('playwright'), out = process.argv[2], U = 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const is = (c, m) => { if (!c) { bad++; console.log('❌', m); } };
  const open = async (w, data, en) => { const c = await b.newContext({ viewport: { width: w, height: 812 }, serviceWorkers: 'block' }); await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => is(0, e.message)); await p.goto(U + 'favicon.png'); await p.evaluate(([d, e]) => { for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); if (e) localStorage.setItem('parentslang', 'en'); }, [data, en]); await p.goto(U + 'parents/'); const o = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.body.innerText, [...document.querySelectorAll('a,summary')].filter(x => x.offsetHeight && x.offsetHeight < 44).length]); is(o[0] <= 0, w + ' רוחב ' + o[0]); is(!/undefined|NaN|null/.test(o[1]), 'טקסט שבור'); is(!o[2], w + ' כפתור קטן ' + o[2]); return [p, o[1]]; };
  let [p, t] = await open(375, {}); is(/עוד אין מה להציג/.test(t) && await p.locator('nav a').count() === 6, 'דף ריק'); if (out) await p.screenshot({ path: out + '/par-empty.png' });
  const I = await p.evaluate(() => { const o = {}; for (const k in LABINFO) { const L = LABINFO[k], st = {}, bg = {}; Object.keys(L.topics).forEach((x, i) => st[x] = 5 - i); Object.keys(L.bugs).slice(0, 5).forEach((x, i) => bg[x] = { n: i + 1, ok: i === 4 ? 0 : 1 }); o[k] = { v: 1, stars: { ['g' + L.grade]: st }, bugs: bg }; } o.fracLabV1 = { v: 1, stars: { g4: { eq: 3 }, g6: { mul: 2 } }, bugs: Object.fromEntries(Object.keys(FRTEXT.NAMES).map(x => [x, { n: 2, ok: 0 }])) }; o.story1V1 = { v: 1, n: 3, books: {}, miss: { 'דג': 2 } }; return o; });
  for (const [w, en] of [[375], [320], [375, 1], [1280]]) {
    [p, t] = await open(w, I, en); is(await p.locator('section:not(.none)').count() === 6 && await p.locator('nav a').count() === 0, 'כל הכיתות'); is(await p.locator('article').count() === 8, 'כרטיסים ' + await p.locator('article').count()); if (en) is(!/[א-ת]/.test(t.replace('דג', '').replace('כיתות', '')), 'עברית באנגלית: ' + (t.match(/.*[א-ת].*/) || ''));
    await p.locator('summary').first().click(); is(await p.locator('details[open] li').first().isVisible(), 'עוד טעויות'); is(await p.locator('.bg p').count() === await p.locator('.bg li').count(), 'טעות בלי עצה לבית');
    if (out) await p.screenshot({ path: `${out}/par-${w}${en ? 'en' : ''}.png`, fullPage: w > 400 });
    for (const h of await p.locator('.go').evaluateAll(l => l.map(x => x.href))) is((await p.request.get(h)).ok(), 'קישור ' + h);
  }
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
