/* ילד בחידות למתקדמים, ברוחב טלפון: כל 36 הנושאים בכל הרמות נפתרים בלחיצות, טעות, רמזים, "להראות לי", קפיצת רמה, שמירה, אנגלית, והכניסה מכל כיתה.
   הרצה: python3 -m http.server 8123 ואז node puzzles/test/e2e-phone.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2], B = 'http://localhost:8123/', U = B + 'puzzles/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); }, is = (c, m) => c || fail(m);
  const open = async (h, o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 375, height: o.h || 812 }, deviceScaleFactor: o.dpr || 1, serviceWorkers: 'block' }), p = await c.newPage();
    await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); if (o.init) await c.addInitScript(o.init);
    p.setDefaultTimeout(8000); p.on('pageerror', e => fail(h + ' ' + e.message)); await p.goto(o.full ? h : U + h); return p;
  };
  const st = p => p.evaluate(() => { const s = PZ.state(); return JSON.parse(JSON.stringify(s)); });
  const shot = async (p, n) => { if (out) await p.screenshot({ path: `${out}/${n}.png` }); };
  const tall = {}, fit = async (p, n) => { const r = await p.evaluate(() => { const w = innerWidth, x = [...document.querySelectorAll('.pz *')].find(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > w + 1 || q.left < -1); }), small = [...document.querySelectorAll('.pz button:not(:disabled)')].find(e => { const q = e.getBoundingClientRect(); return q.width < 34 || q.height < 44; }); return [x && x.className, small && small.outerHTML.slice(0, 90), document.documentElement.scrollHeight - innerHeight]; }); if (r[0]) fail(n + ' גולש לצד ' + r[0]); if (r[1]) fail(n + ' כפתור קטן ' + r[1]); if (r[2] > 0) tall[n] = r[2]; };
  const tap = (p, a) => p.click(`[data-a="${a}"]`);
  const solve = async p => {
    const s = await st(p), q = s.p;
    if (q.type === 'num') { for (const c of String(q.ans)) await tap(p, 'd:' + c); await tap(p, 'check'); }
    else if (q.type === 'pick') await tap(p, 'p:' + q.opts.indexOf(q.ans));
    else if (q.type === 'fill') { for (let i = 0; i < q.cells.length; i++) if (q.cells[i].v === null) { await tap(p, 'c:' + i); if (q.syms) await tap(p, 'y:' + q.syms.indexOf(q.sol[i])); else for (const c of String(q.sol[i])) await tap(p, 'd:' + c); } await tap(p, 'check'); }
    else if (q.type === 'target') { for (const t of q.steps) { const [, a, o, c] = t.replace(/<[^>]+>/g, '').match(/(\d+) (.) (\d+)/); let v = (await st(p)).v; if (await p.locator('.nums .on').count()) await p.click('.nums .on'); let i = v.indexOf(+a); await tap(p, 'n:' + i); await tap(p, 'o:' + o); let j = v.findIndex((x, k) => x === +c && k !== i); await tap(p, 'n:' + j); } }
    else { const src = q.type === 'order' ? q.items : q.pool, used = []; for (const c of q.ans) { const k = src.findIndex((x, i) => x === c && !used.includes(i)); used.push(k); await tap(p, 't:' + k); } await tap(p, 'check'); }
  };
  const topic = async (g, id, o = {}) => {
    const n = `${g}-${id}` + (o.w ? '-' + o.w : ''), p = await open(`?g=${g}#${id}`, o);
    for (let i = 0; i < 9; i++) { const s = await st(p); is(s.p.topic === id && s.p.L === Math.floor(i / 3), n + ' רמה ' + s.p.L); await fit(p, n + ' ' + s.p.L); if (i % 3 === 0) await shot(p, n + '-' + i / 3); await solve(p); const e = await st(p); is(e.st === 'good' && e.S.g['g' + g][id].n === i + 1, n + ' לא נפתר ' + JSON.stringify(s.p).slice(0, 300)); await fit(p, n + ' פתור'); if (i === 1) await shot(p, n + '-done'); await tap(p, 'next'); }
    let s = await st(p);   /* רמזים ולהראות לי: בלי כוכב נוסף */
    if (s.p.type === 'num') { await tap(p, 'd:9'); await tap(p, 'd:9'); await tap(p, 'd:9'); await tap(p, 'd:9'); await tap(p, 'check'); is((await st(p)).tries === 1, n + ' טעות'); }
    if (s.p.type === 'pick') { await tap(p, 'p:' + s.p.opts.findIndex(x => x !== s.p.ans)); is(await p.locator('.msg.no').count() === 1, n + ' משוב טעות'); }
    for (let i = 0; i < s.p.hints.length; i++) { await tap(p, 'hint'); await fit(p, n + ' רמז'); } await tap(p, 'show'); await fit(p, n + ' פתרון'); is((await st(p)).st === 'shown', n + ' להראות'); await p.reload(); is((await st(p)).S.g['g' + g][id].n === 9, n + ' נעלם אחרי רענון');
    await tap(p, 'home'); is(await p.locator('.tiles .full').count() === 1, n + ' אין סימן סיום'); await p.context().close();
  };
  const ids = {}; const p0 = await open('?g=1'); Object.assign(ids, await p0.evaluate(() => PUZ.TOPICS)); await p0.context().close();
  const only = process.env.G ? process.env.G.split(',') : Object.keys(ids), jobs = [];
  for (const g of only) { for (const [id] of ids[g]) jobs.push(() => topic(g, id), () => topic(g, id, { w: 320, h: 640 })); jobs.push(async () => { const p = await open('?g=' + g); await fit(p, 'home' + g); await shot(p, 'home' + g); is(await p.locator('.tiles button').count() === 6, 'home' + g); const t = ids[g].find(x => !['riddle', 'fair', 'link', 'proof', 'claims'].includes(x[0]))[0]; await tap(p, 'open:' + t); await tap(p, 'harder'); is((await st(p)).p.L === 1, 'קפיצת רמה'); is((await st(p)).S.g['g' + g][t].n === 0, 'כוכב בלי לפתור'); await p.goBack(); is(await p.locator('.tiles').count() === 1, 'חזרה בדפדפן'); }); }
  if (!process.env.G) {
    for (const g of [1, 3, 4, 5, 6]) jobs.push(async () => { const p = await open('?g=' + g, { init: `localStorage.setItem('g${g}lang','en')` }); for (const id of await p.evaluate(() => [...document.querySelectorAll('.tiles button')].map(e => e.dataset.a.slice(5)))) for (const L of [0, 1, 2]) for (let i = 0; i < 4; i++) { await p.evaluate(a => PZ.put(...a), [id, L, i * 3 + L]); const s = await st(p); for (const h of s.p.hints) await tap(p, 'hint'); if (i % 2) await tap(p, 'show'); else await solve(p); const t = (await p.innerText('.pz')).replace('כיתות', ''); is(!/[א-ת]/.test(t + JSON.stringify([s.p.hints, s.p.trap, s.p.steps])), 'עברית באנגלית ' + g + id + ' ' + (JSON.stringify([t, s.p.hints, s.p.trap, s.p.steps]).match(/.{0,30}[א-ת].{0,30}/) || [''])[0]); await fit(p, 'en' + g + id); } });
    for (const [g, u] of [[1, 'grade1-learning/'], [2, 'grade2-learning/'], [3, 'grade3-learning/'], [4, 'grade4-learning/'], [5, 'grade5-learning/'], [6, 'grade6-learning/']]) jobs.push(async () => { const p = await open(B + u, { full: 1 }); const l = p.locator(`a[href="../puzzles/?g=${g}"]`); await l.waitFor({ state: 'attached' }); is(await l.count() === 1, u + ' אין כניסה'); if (await l.isVisible()) { await l.scrollIntoViewIfNeeded(); await shot(p, 'entry' + g); await l.click(); } else { console.log('  ' + u + ': הכניסה מאחורי מסך פתיחה'); await l.evaluate(e => e.click()); } await p.waitForSelector('.tiles'); is(p.url().endsWith('puzzles/?g=' + g), u + ' ' + p.url()); });
  }
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while ((j = jobs.shift())) await j().catch(e => fail(e.message.slice(0, 400))); }));
  await b.close(); if (process.env.TALL) console.log('גלילה:', JSON.stringify(tall)); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
