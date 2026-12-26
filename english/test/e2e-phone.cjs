/* בדיקת דפדפן בגודל טלפון: משחק יחידה שלמה בכל כיתה, בודק טעות, קפיצת רמה, גלישה לרוחב ושגיאות.
   הרצה: python3 -m http.server 8123 ואז node english/test/e2e-phone.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2], fs = require('fs');
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); };
  await Promise.all([1, 2, 3, 4, 5, 6].map(async g => {
    const c = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 }), p = await c.newPage(), shots = {};
    await c.addInitScript(() => { window.__said = []; const v = { lang: 'en-US', name: 'Test', localService: true }; const s = { getVoices: () => [v], cancel() {}, speak(u) { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 5); }, addEventListener() {} }; Object.defineProperty(window, 'speechSynthesis', { value: s }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; });
    p.setDefaultTimeout(6000); await c.addInitScript(() => addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#pl-modal{display:none!important}'; document.head.appendChild(st); }));   /* חלונות הפרסים של play.js נבדקים שם */
    p.on('pageerror', e => fail(g + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) fail(g + ' ' + m.text()); });
    const snap = async n => { const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 375) fail(`${g} ${n} רוחב ${w}`); const small = await p.evaluate(() => [...document.querySelectorAll('#app button,#app a')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 40); }).map(e => e.outerHTML.slice(0, 90))); if (small.length) fail(`${g} ${n} כפתור קטן ${small[0]}`); if (out && !shots[n]) { shots[n] = 1; await p.screenshot({ path: `${out}/g${g}-${n}.png` }); } };
    const play = async wrongFirst => { for (let k = 0; k < 90; k++) {
      const q = await p.evaluate(() => { const v = EnglishApp.view(); return v && document.querySelector('.qh') ? { ...v.q, over: v.over, ts: v.ts, i: v.i } : null; }); if (!q) return;
      if (q.over || ['teach', 'x', 'letters', 'say'].includes(q.kind)) { await snap(q.over ? 'fb-' + q.t : q.t); await p.waitForTimeout(255); const nx = await p.$('[data-a=next]'); if (nx) await nx.click({ timeout: 2000 }).catch(() => {}); continue; }
      await snap(q.t);
      if (q.kind === 'choice') { if (wrongFirst && k % 3 === 0) { await p.click(`[data-a=op][data-i="${(q.a + 1) % q.opts.length}"]`); if (await p.evaluate(() => EnglishApp.view().over)) continue; await snap('try'); } await p.click(`[data-a=op][data-i="${q.a}"]`); }
      else if (q.kind === 'type') { await p.fill('.inp', q.ans); await p.press('.inp', 'Enter'); }
      else { const used = []; for (const t of q.ans) { const i = q.ts.findIndex((x, j) => x === t && !used.includes(j)); used.push(i); await p.click(`.tiles [data-i="${i}"]`); } }
      if (!await p.evaluate(() => EnglishApp.view().over)) fail(g + ' תשובה נכונה לא התקבלה ' + JSON.stringify(q)); } fail(g + ' סבב לא נגמר'); };
    await p.goto(`http://localhost:8123/english/?g=${g}`); await p.waitForTimeout(300); await snap('home');
    await p.click('[data-a=go]'); await play(true); await snap('end');
    for (let r = 0; r < 2; r++) { await p.click('[data-a=home]'); await p.click('.nextc [data-a=go]'); await play(false); }
    await snap('unit-done'); const st = await p.evaluate(() => EnglishApp.state()); const id = `L${g}u1`; if (!st.u[id] || st.u[id].s !== 3) fail(g + ' היחידה לא הושלמה ' + JSON.stringify(st.u));
    const j = await p.$('[data-a=jump]'); if (!j && g < 7) fail(g + ' אין הצעת קפיצה'); if (j) { await j.click(); await play(false); await snap('jumped'); const L = await p.evaluate(() => ENGR.levelNow(EnglishApp.state())); if (L !== g + 1) fail(`${g} קפיצה הגיעה לרמה ${L}`); }
    await p.reload(); await p.waitForTimeout(300); await snap('home2'); await p.click(`[data-a=lv][data-i="${g}"]`); await p.waitForTimeout(100); if (out) await p.screenshot({ path: `${out}/g${g}-home-done.png`, fullPage: true });
    await p.click('.pr summary'); await snap('parents');
    await p.click('.pr [data-a=place]'); await play(false); await snap('placed');
    console.log('כיתה', g, 'נבדקה'); await c.close();
  }).map(x => x.catch(e => fail(e.message.split('\n').slice(0, 3).join(' ')))));
  /* אין קול: המכשיר לא מתחיל להקריא, ואז מופיעה עזרה בתוך השאלה. */
  { const c = await b.newContext({ viewport: { width: 375, height: 812 } }), p = await c.newPage();
    await c.addInitScript(() => { Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], cancel() {}, speak() {}, addEventListener() {} } }); Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }); });
    await p.goto('http://localhost:8123/english/?g=5'); await p.click('.nosnd summary'); if (!await p.isVisible('.nosnd [data-a=say]')) fail('אין בדיקת קול בדף הבית');
    await p.click('[data-a=go]'); await p.waitForTimeout(4600); if (!await p.isVisible('main .nosnd')) fail('אין עזרה כשהמכשיר שותק');
    if (await p.evaluate(() => navigator.audioSession.type) !== 'playback') fail('לא ביקשנו השמעה במצב שקט'); const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 375) fail('עזרת קול רחבה ' + w);
    if (out) await p.screenshot({ path: out + '/no-sound.png' }); await c.close(); }
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
