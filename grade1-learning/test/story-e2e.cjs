/* ספר הסיפורים של כיתה א׳, ברוחב טלפון: רק מילים שנלמדו בכל שיעור, סיפור שלם, טעות, מדף, שמירה ואנגלית.
   הרצה: python3 -m http.server 8123 ואז node grade1-learning/test/story-e2e.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2], U = 'http://localhost:8123/grade1-learning/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); }, is = (c, m) => c || fail(m);
  const open = async (place, w, h, en) => { const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); await c.addInitScript(([pl, en]) => { if (!localStorage.hub1ProgV1) localStorage.hub1ProgV1 = JSON.stringify({ place: pl }); if (en) localStorage.g1lang = 'en'; }, [place, en]); p.setDefaultTimeout(6000); p.on('pageerror', e => fail(place + ' ' + e.message)); await p.goto(U); await p.waitForTimeout(400); return p; };
  const shot = async (p, n) => { if (out) { await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/st-${n}.png` }); } };
  const fit = async (p, n) => { const r = await p.evaluate(() => { const s = document.querySelector('.st'), w = innerWidth; const x = [...s.querySelectorAll('button,p')].find(e => { const q = e.getBoundingClientRect(); return q.right > w + 1 || q.left < -1 || e.scrollWidth > e.clientWidth + 2; }); return [s.scrollHeight - s.clientHeight, x && x.textContent]; }); is(r[0] <= 0 && !r[1], n + ' לא נכנס במסך ' + r); };
  const p = await open('ב10', 375, 812);
  const words = await p.evaluate(() => {      /* כל שיעור: אין מילה שעוד לא נלמדה */
    const r = { bad: [], first: null, n: 0 }; let last = DATA.PAGES.findIndex(q => q.math);
    for (let i = 0; i < last; i++) { if (!STORY.ready(i)) { if (r.first !== null) r.bad.push('נסגר ב' + i); continue; } if (r.first === null) r.first = DATA.PAGES[i].title; const k = FLOW.known(i);
      for (let j = 0; j < 40; j++) { const q = STORY.plan(i), P = q.pool, pick = l => l[Math.floor(Math.random() * l.length)], h = pick(q.who), g = pick(q.good.filter(x => x !== h)), s = { h, g, f: pick(P.food), a: pick(P.act(g)) }; if (q.where) s.p = pick(q.where); const L = STORY.lines(s); r.n++; if (!s.p) L.shift(); for (const w of L.join(' ').replace(/\./g, '').split(' ')) if (!k(w)) r.bad.push(i + ' ' + w); if (/undefined/.test(L.join())) r.bad.push(L.join()); } }
    return r; });
  is(!words.bad.length, 'מילה שלא נלמדה: ' + [...new Set(words.bad)].slice(0, 6)); console.log('נפתח ב' + words.first + ' · ' + words.n + ' סיפורים נבדקו');
  is(await (await open('א7', 375, 812)).locator('.st-c').count() === 0, 'הסיפור נפתח מוקדם מדי');
  const run = async (place, w, h, en) => {
    const p = await open(place, w, h, en), n = place + '-' + w + (en ? 'en' : ''); await p.click('.st-c'); let k = 0;
    for (let i = 0; i < 5; i++) {
      await fit(p, n + i); await shot(p, n + '-' + i);
      if (await p.locator('.st-word').count()) await p.click('.st-word >> nth=1');
      else { const line = (await p.innerText('.st-say')).replace(/[\s.]+/g, ' ').trim(), id = await p.evaluate(l => { const all = { ...STORY.FOOD, ...STORY.ACT }, w = l.split(' ').pop(); return Object.keys(all).find(x => all[x][0] === w || (STORY.ACT[x] && all[x][2] === w)); }, line); if (!k++) { await p.click(`.st-pics button:not([data-id="${id}"])`); is(await p.locator('.st-say .look').count() === 1, n + ' אין הדגשה אחרי טעות'); } await p.click(`.st-pics [data-id="${id}"]`); await p.waitForSelector('.st-go'); }
      await fit(p, n + i + ' אחרי'); if (i === 2) await shot(p, n + '-after'); const last = await p.locator('.st-dots i').count() === i + 1; await p.click('.st-go'); if (last) break;
    }
    await fit(p, n + ' סוף'); await shot(p, n + '-end'); if (en) is(!/[א-ת]/.test(await p.innerText('.st-end')), 'עברית בכפתורים'); is(await p.locator('.st-text .st-say').count() === 4, n + ' אין 4 משפטים');
    await p.click('.st-shelfgo'); is(await p.locator('.st-book').count() === 1, n + ' אין ספר במדף'); await shot(p, n + '-shelf'); await p.click('.st-book'); is(await p.locator('.st-text').count() === 1, n + ' הספר לא נפתח'); await p.keyboard.press('Escape'); await p.reload(); await p.waitForTimeout(300); const s = await p.evaluate(() => JSON.parse(localStorage.story1V1)); is(s.n === 1 && Object.keys(s.miss).length === 1, n + ' לא נשמר'); await shot(p, n + '-home');
  };
  await Promise.all([run('ב10', 375, 812), run('ב10', 390, 664), run('ב10', 320, 568), run('א17', 375, 667), run('ב10', 375, 812, true)].map(x => x.catch(e => fail(e.message.slice(0, 300)))));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
