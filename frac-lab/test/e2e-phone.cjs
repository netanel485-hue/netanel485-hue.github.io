/* ילד במעבדת השברים, ברוחב טלפון: כל הנושאים בכל כיתה, תשובה שגויה ושאלה דומה, גרירה, הצצה, שמירה, אנגלית.
   הרצה: python3 -m http.server 8123 ואז node frac-lab/test/e2e-phone.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2], U = 'http://localhost:8123/frac-lab/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); }, is = (c, m) => c || fail(m);
  const open = async (h, o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 375, height: o.h || 812 }, serviceWorkers: 'block' }), p = await c.newPage();
    await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); if (o.init) await c.addInitScript(o.init);
    p.setDefaultTimeout(8000); p.on('pageerror', e => fail(h + ' ' + e.message)); await p.goto(U + h); return p;
  };
  const st = p => p.evaluate(() => FRACLAB.state()), shot = async (p, n) => { if (out) { await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${n}.png` }); } };
  const fit = async (p, n) => { const r = await p.evaluate(() => { const w = innerWidth, bad = [...document.querySelectorAll('.fl *')].find(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > w + 1 || q.left < -1); }), cut = [...document.querySelectorAll('#tabs button,.row button,.pick button,.head')].find(e => e.scrollWidth > e.clientWidth + 1); return [document.documentElement.scrollWidth - w, bad && bad.className, cut && cut.textContent, document.documentElement.scrollHeight - innerHeight]; }); is(r[0] <= 0 && !r[1] && !r[2], n + ' רחב מהמסך ' + r); return r[3]; };
  const type = async (p, v) => { for (const c of String(typeof v === 'number' ? +v.toFixed(6) : v)) await p.click(`[data-a="d:${c}"]`); };
  const give = async (p, v) => { if (typeof v === 'string') return p.click(`[data-a="v:${v}"]`); await type(p, Array.isArray(v) ? v[0] : v); await p.click('[data-a=check]'); if (Array.isArray(v)) { await type(p, v[1]); await p.click('[data-a=check]'); } };
  const topic = async (g, k, o) => {   /* חמש תשובות נכונות = חמישה כוכבים, ואז טעות ושאלה דומה */
    const p = await open(`?g=${g}#${k}`, o), n = `${g}-${k}` + (o ? '-' + o.w : ''); let over = 0;
    for (let i = 0; i < 5; i++) { over = Math.max(over, await fit(p, n)); if (!i) await shot(p, n); const s = await st(p); is(s.tab === k && s.t.topic === k, n + ' נושא לא נכון'); await give(p, s.t.ans); const e = await st(p); is(e.st === 'good' && e.S.stars['g' + g][k] === i + 1, n + ' אין כוכב ' + JSON.stringify(s.t)); await fit(p, n); if (i < 4) await p.click('[data-a=next]'); }
    if ((!o || o.w > 350) && over > 0) fail(n + ' צריך לגלול ' + over);
    await p.click('.row .go'); await p.click(`[data-a="tab:${k}"]`); let s, v, bug; for (let i = 0; i < 40; i++) { s = await st(p); [bug, v] = s.t.ask === 'pick' ? await p.evaluate(() => { const t = FRACLAB.state().t; return ['a', 'eq', 'b'].map(x => [FRAC.judge(t, x).bug, x]).find(x => FRTEXT.NAMES[x[0]]) || []; }) : await p.evaluate(() => FRAC.bugs(FRACLAB.state().t).find(x => { const j = FRAC.judge(FRACLAB.state().t, x[1]); return j.bug === x[0] && !j.soft && !(FRACLAB.state().t.unit && x[1] % 1) && FRTEXT.NAMES[x[0]]; }) || []); if (v) break; await p.click(`[data-a="tab:${k}"]`); }
    if (!v) return fail(n + ' לא נמצאה טעות'); await give(p, v); s = await st(p); is(s.st === 'bad' && s.S.bugs[s.m.bug], n + ' הטעות לא נרשמה ' + bug); const id = s.m.bug; await fit(p, n + ' טעות'); await shot(p, n + '-wrong');
    if (s.t.ask === 'pick') await p.click('[data-a=similar]'); else { await p.click('[data-a=retry]'); await give(p, s.t.ans); is((await st(p)).st === 'good', n + ' תיקון לא התקבל'); await p.click('[data-a=next]'); }
    s = await st(p); is(s.follow === id, n + ' אין שאלה דומה'); is((await p.innerText('#q')).includes('שאלה דומה'), n + ' לא כתוב שאלה דומה'); await give(p, s.t.ans); s = await st(p); is(s.S.bugs[id].ok === 1, n + ' התיקון לא נרשם');
    await p.click('#par'); is(/קרה 1 פעם/.test(await p.innerText('#dlg')), n + ' להורים'); await p.reload(); s = await st(p); is(s.S.stars['g' + g][k] === 5 && s.S.bugs[id].ok === 1, n + ' נעלם אחרי רענון');
  };
  const add = { topic: 'add', kind: 'add', op: '+', a: [1, 2], b: [1, 3], M: 6, ask: 'frac', ans: [5, 6], raw: [5, 6] };
  const jobs = []; for (const [g, ks] of [[4, ['eq', 'cmp', 'add']], [5, ['eq', 'cmp', 'add', 'name']], [6, ['eq', 'add', 'mul', 'name']]]) for (const k of ks) { jobs.push(() => topic(g, k)); if (g > 4) jobs.push(() => topic(g, k, { w: 320, h: 640 }), () => topic(g, k, { w: 390, h: 664 })); }
  jobs.push(async () => {   /* גרירה, חיתוך, מקלדת */
    const p = await open('?g=6#add'); await p.evaluate(t => FRACLAB.put(t), add); const q = await p.locator('#bb').boundingBox(), t = await p.locator('#tray').boundingBox();
    await p.mouse.move(q.x + 40, q.y + 20); await p.mouse.down(); await p.mouse.move(q.x + 60, t.y + 20, { steps: 5 }); await p.mouse.up(); is((await st(p)).m.pour, 'הגרירה לא חיברה'); is((await p.innerText('.note')).includes('לא באותו גודל'), 'אין אזהרה על גודל');
    for (const x of ['k:1', 'k:1', 'j:1']) await p.click(`[data-a="${x}"]`); is((await p.innerText('.note')).includes('אפשר לספור'), 'אותו גודל לא זוהה'); is(await p.locator('#tray s').count() === 5, 'לא 5 חלקים');
    await p.locator('body').focus(); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.type('5'); await p.keyboard.press('Enter'); await p.keyboard.type('6'); await p.keyboard.press('Enter'); is((await st(p)).st === 'good', 'מקלדת לא עובדת');
  }, async () => { const p = await open('?g=4#cmp'); await p.click('[data-a=peek]'); await give(p, (await st(p)).t.ans); is(!(await st(p)).S.stars.g4.cmp, 'כוכב אחרי הצצה'); },
  async () => { const p = await open('?g=6#name'); await p.evaluate(() => FRACLAB.put({ topic: 'name', kind: 'f2p', a: [3, 5], p: 60, ask: 'dec', unit: '%', ans: 60 })); const q = await p.locator('#g100').boundingBox(); await p.mouse.click(q.x + q.width * .55, q.y + q.height * .95); is((await st(p)).m.p === 60 && await p.innerText('#cnt') === '60', 'צביעת 60 ' + (await st(p)).m.p); for (let i = 0; i < 3; i++) { await give(p, 35); await p.click('[data-a=retry]'); } await give(p, 35); await p.click('[data-a=solve]'); is(!(await st(p)).S.stars.g6.name, 'כוכב אחרי פתרון'); },
  async () => { for (const g of [4, 5, 6]) { const p = await open('?g=' + g, { init: `localStorage.setItem('g${g}lang','en')` }); for (const k of (await p.evaluate(g => FRAC.TOPICS[g], g))) { await p.click(`[data-a="tab:${k}"]`); if (await p.locator('[data-a=hint]').count()) await p.click('[data-a=hint]'); const t = (await p.innerText('body')).replace('כיתות', ''); is(!/[א-ת]/.test(t), 'עברית באנגלית ' + (t.match(/.*[א-ת].*/) || [''])[0]); await fit(p, 'en' + g + k); } await shot(p, 'en' + g); } },
  async () => { const p = await open('?g=6#mul', { w: 1200, h: 760 }); await fit(p, 'desk'); await shot(p, 'desk'); });
  await Promise.all([0, 1, 2, 3, 4].map(async () => { let j; while ((j = jobs.shift())) await j().catch(e => fail(e.message.slice(0, 300))); }));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
