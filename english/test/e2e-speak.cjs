/* בדיקת דפדפן לתרגול הדיבור, עם זיהוי דיבור מדומה: שום קול לא נשלח בלי אישור הורה.
   הרצה: python3 -m http.server 8123 ואז node english/test/e2e-speak.cjs [תיקייה לצילומים] */
const { chromium } = require('playwright'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('❌', m); } };
  /* kind: none = אין זיהוי, cloud = רק דרך היצרן, local = חבילה במכשיר, dl = אפשר להוריד */
  const open = async (kind, g) => {
    const c = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: out ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => ok(false, kind + ' ' + e.message));
    await c.addInitScript(kind => {
      const syn = { getVoices: () => [{ lang: 'en-US', name: 'Test' }], cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 5); }, addEventListener() {} }; Object.defineProperty(window, 'speechSynthesis', { value: syn }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      window.__starts = []; let st = kind === 'local' ? 'available' : kind === 'nolocal' ? 'unavailable' : 'downloadable'; window.__probes = 0; if (kind === 'local') localStorage.setItem('cloud.dev.engMic', 'local');
      class SR { start() { window.__starts.push(!!this.processLocally); const r = window.__reply; setTimeout(() => { if (r.error) this.onerror({ error: r.error }); else if (r.text) this.onresult({ results: [[].concat(r.text).map(t => ({ transcript: t }))] }); this.onend(); }, r.wait || 30); } stop() {} abort() {} }
      if (['local', 'dl', 'nolocal', 'crash', 'slow'].includes(kind)) { SR.prototype.processLocally = false; SR.available = async () => { window.__probes++; return kind === 'crash' ? new Promise(() => {}) : st; }; SR.install = async () => { if (kind === 'slow') return new Promise(() => {}); st = 'available'; return true; }; }
      window.SpeechRecognition = window.webkitSpeechRecognition = kind === 'none' ? undefined : SR;
    }, kind);
    await p.goto(`http://localhost:8123/english/?g=${g}`); await p.waitForTimeout(300); return p;
  };
  const shot = async (p, n) => { ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 375, n + ' גלישה לרוחב'); if (out) await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); };
  const answer = async (p, r) => { await p.evaluate(r => { window.__reply = r; }, r); await p.click('.mic'); await p.waitForTimeout(150); return p.evaluate(() => document.querySelector('.said').textContent); };
  const say = p => p.evaluate(() => EnglishApp.view().q.say);

  let p = await open('none', 3); await p.click('[data-a=talk]'); ok(!await p.$('.mic'), 'none: אין כפתור הקשבה'); ok(await p.$('[data-a=rec]'), 'none: נשארת הקלטה להשוואה');

  p = await open('cloud', 4); await p.click('[data-a=talk]'); ok(!await p.$('.mic'), 'cloud: כבוי בלי אישור'); await shot(p, 'cloud-off');
  await p.click('[data-a=home]'); await p.click('.par summary'); await shot(p, 'parents'); await p.click('[data-a=micon]'); ok(await p.$('[data-a=micoff]'), 'cloud: נדלק');
  await p.click('[data-a=talk]'); ok(/הבנתי הכול/.test(await answer(p, { text: await say(p) })), 'cloud: הצלחה'); ok((await p.evaluate(() => window.__starts)).join() === 'false', 'cloud: הופעל פעם אחת');
  await p.click('[data-a=home]'); await p.click('.par summary'); await p.click('[data-a=micoff]'); await p.click('[data-a=talk]'); ok(!await p.$('.mic'), 'cloud: אפשר לכבות');

  p = await open('dl', 5); ok(await p.evaluate(() => window.__probes) === 0, 'dl: אין בדיקה בטעינה'); await p.click('.par summary'); await p.click('[data-a=dl]'); await p.waitForTimeout(200); ok(/פועלת, והקול נשאר במכשיר/.test(await p.textContent('.par')), 'dl: החבילה הופעלה'); await p.click('[data-a=micoff]'); ok(await p.$('[data-a=dl]'), 'dl: אפשר לכבות');
  p = await open('nolocal', 5); await p.click('.par summary'); await p.click('[data-a=dl]'); await p.waitForTimeout(200); ok(await p.$('[data-a=micon]') && !await p.$('[data-a=micoff]'), 'nolocal: לא עובר לשרת בלי אישור נפרד');
  p = await open('slow', 5); await p.clock.install(); await p.click('.par summary'); await p.click('[data-a=dl]'); await p.clock.runFor(61000); ok(/לנסות שוב/.test(await p.textContent('.par')) && !await p.$('[data-a=micon]'), 'slow: אפשר לנסות שוב');
  p = await open('crash', 5); await p.click('.par summary'); await p.click('[data-a=dl]'); await p.reload(); await p.waitForTimeout(200); ok(await p.evaluate(() => window.__probes) === 0, 'crash: לא מנסים שוב'); ok(await p.$('[data-a=micon]'), 'crash: נשארת הבחירה להורה');

  for (const g of [1, 3, 6]) {
    p = await open('local', g); const before = await p.evaluate(() => JSON.stringify(EnglishApp.state())); await p.click('[data-a=talk]');
    ok(/עוד פעם/.test(await answer(p, { text: 'banana split' })), g + ' טעות'); await shot(p, `g${g}-try`);
    ok(/אפשר להמשיך/.test(await answer(p, { text: 'banana split' })), g + ' טעות שנייה לא חוסמת');
    ok(/לא שמעתי/.test(await answer(p, {})), g + ' שקט'); ok(/הבנתי הכול/.test(await answer(p, { text: await say(p) })), g + ' הצלחה');
    ok((await p.evaluate(() => window.__starts)).every(Boolean), g + ' תמיד במכשיר');
    for (let i = 0; i < 3; i++) { await p.waitForTimeout(260); await p.click('[data-a=next]'); }
    const t = (await say(p)).split(' '); await answer(p, { text: t.slice(0, -1).join(' ') }); await shot(p, `g${g}-sentence`);
    await p.evaluate(() => { window.__reply = { text: 'x', wait: 400 }; }); await p.click('.mic'); await p.click('[data-a=next]'); await p.waitForTimeout(600); ok(!await p.textContent('.said'), g + ' תשובה מאוחרת לא מופיעה בשאלה הבאה');
    ok(/אין גישה למיקרופון/.test(await answer(p, { error: 'not-allowed' })), g + ' מיקרופון חסום'); await p.click('[data-a=next]'); await p.waitForTimeout(100); ok(/דיברתם/.test(await p.textContent('#app')), g + ' סיום');
    ok(before === await p.evaluate(() => JSON.stringify(EnglishApp.state())), g + ' ההתקדמות לא השתנתה');
  }
  p = await open('local', 3); await p.evaluate(() => { const u = ENG.UNITS.find(u => u.id === 'L3u6'), s = EnglishApp.state(); s.u.L3u1 = { s: 2, best: 0, j: 0, t: 0 }; }); await p.click('.nextc [data-a=go]');
  await p.evaluate(() => { const v = EnglishApp.view(); v.i = v.items.findIndex(q => q.other) - 1; }); ok(await p.evaluate(() => EnglishApp.view().i >= 0), 'זוג דומה קיים בסבב');
  await p.waitForTimeout(260); await p.evaluate(() => { const x = document.createElement('button'); x.dataset.a = 'next'; x.id = 'nx'; document.querySelector('.en').append(x); x.click(); });
  const o = await p.evaluate(() => EnglishApp.view().q.other); ok((await answer(p, { text: o })).includes('שמעתי ' + o), 'זוג דומה מזוהה'); await shot(p, 'pair');
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
