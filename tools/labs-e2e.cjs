/* ילד בכל אחת מהמעבדות שבנויות על shared/lab.js, ברוחב טלפון: כל נושא, חמישה כוכבים, טעות מזוהה, שאלה דומה, "להראות לי", הורים, שמירה, אנגלית, גלילה.
   הרצה: python3 -m http.server 8123 ואז node tools/labs-e2e.cjs [שם מעבדה] [תיקייה לצילומים] */
const { chromium } = require('playwright'), only = process.argv[2] || '', out = process.argv[3], U = 'http://localhost:8123/';
const LABS = {
  'tens-lab': { key: 'tensLabV1', g: 2, lang: 'g2lang', topics: ['build', 'add', 'sub', 'fox'],
    board: async (p, a) => { for (const k of ['t', 'u']) { const c = async () => +(await p.innerText(`.c${k} .hd span`)), want = a[k.toUpperCase()]; while (await c() < want) await p.locator('.t' + k).dispatchEvent('click'); while (await c() > want) await p.click(`[data-t=l${k}]`); } } },
  'tiles-lab': { key: 'tilesLabV1', g: 3, lang: 'g3lang', topics: ['split', 'div', 'big', 'same'] },
  'steps-lab': { key: 'stepsLabV1', g: 4, lang: 'g4lang', topics: ['mul1', 'mul2', 'div', 'spot'], board: (p, a) => p.click(`.blank[data-f="${a}"]`), miss: 1 },
  'percent-lab': { key: 'percentLabV1', g: 6, lang: 'g6lang', topics: ['pct', 'price', 'ratio', 'avg'] },
  'story-lab': { key: 'storyLabV1', g: 5, lang: 'g5lang', topics: ['diff', 'times', 'frac', 'mix'], steps: 1, board: async (p, a) => {
    const c = async x => p.click(`[data-t="${x}"]`), n = s => p.locator(s).count(); await c('tag:' + a.tag);
    if (a.d) { while (await n('.bar .seg') < a.d) await c('d:1'); await c('seg:' + (a.k - 1)); } else for (const r of [0, 1]) { while (await n(`.w${r} .seg:not(.plus)`) < a.u[r]) await c('more:' + r); if (a.e[r]) await c('plus:' + r); } } }
};
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); }, is = (c, m) => c || fail(m), jobs = [];
  for (const [dir, C] of Object.entries(LABS)) {
    if (only && !dir.includes(only)) continue;
    const open = async (h, w, ht, init) => { const c = await b.newContext({ viewport: { width: w, height: ht }, serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort()); await c.addInitScript(`window.LAB_FAST=60;` + (init || '')); p.setDefaultTimeout(8000); p.on('pageerror', e => fail(dir + h + ' ' + e.message)); await p.goto(U + dir + '/' + h); return p; };
    const st = p => p.evaluate(() => LAB.state()), shot = async (p, n) => { if (out) { await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${dir}-${n}.png` }); } };
    const fit = async (p, n, w) => { const r = await p.evaluate(() => { const w = innerWidth, x = [...document.querySelectorAll('.lab *')].find(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > w + 1 || q.left < -1); }), cut = [...document.querySelectorAll('.lab button,.lab h1')].find(e => e.offsetParent && e.scrollWidth > e.clientWidth + 2); return [document.documentElement.scrollWidth - w, x && (x.id || x.className), cut && cut.textContent, document.documentElement.scrollHeight - innerHeight]; }); is(r[0] <= 0 && !r[1] && !r[2], `${dir} ${n} רוחב ` + r); if (w > 350) is(r[3] <= 0, `${dir} ${n} צריך לגלול ` + r[3]); };
    const type = async (p, v) => { const l = [].concat(v), q = await st(p), one = q.t.len === 1; for (let i = one ? q.vals.filter(x => x !== undefined && x !== '').length : 0; i < l.length; i++) { for (const c of String(l[i])) await p.click(`[data-a="d:${c}"]`); if (i < l.length - 1 && !one) await p.click('[data-a=check]'); } await p.click('[data-a=check]'); };
    const right = async p => { for (let i = 0; i < 4; i++) { const s = await st(p); if (s.st !== 'ask') return; if (s.t.ask === 'pick') await p.click(`[data-a="v:${await p.evaluate(() => { const t = LAB.state().t; return t.picks.findIndex(x => LAB.judge(t, x[0]).ok); })}"]`); else if (s.t.ask === 'board') { await C.board(p, s.t.ans); await p.click('[data-a=board]'); } else await type(p, s.t.ans); } };
    for (const [w, ht] of [[375, 812], [390, 664], [320, 640]]) for (const k of C.topics) jobs.push(async () => {
      const n = k + '-' + w, p = await open('#' + k, w, ht);
      for (let i = 0; i < 5; i++) { await fit(p, n, w); if (i % 2 === 0) await shot(p, n + '-' + i); await right(p); const s = await st(p); is(s.st === 'good' && s.S.stars['g' + C.g][k] === i + 1, `${dir} ${n} אין כוכב ` + JSON.stringify(s.t)); await fit(p, n + ' אחרי', w); if (i < 4) await p.click('[data-a=next]'); }
      if (C.miss && (await st(p)).t.ask === 'board') {   /* שאלת "איפה הטעות": בחירה לא נכונה, ואז תיקון */
        await p.click(`[data-a="tab:${k}"]`); let s = await st(p); await p.click(`.blank[data-f="${s.t.ans ? 0 : 1}"]`); await p.click('[data-a=board]'); is((await st(p)).st === 'bad', `${dir} ${n} בחירה שגויה התקבלה`); await fit(p, n + ' טעות', w); await shot(p, n + '-wrong'); await p.click('[data-a=retry]'); await right(p); await fit(p, n + ' תיקון', w); await shot(p, n + '-solved'); return is((await st(p)).st === 'good', `${dir} ${n} תיקון`);
      }
      let v; for (let i = 0; i < 40 && v === undefined; i++) { await p.click(`[data-a="tab:${k}"]`); if (C.steps) { await C.board(p, (await st(p)).t.ans); await fit(p, n + ' ציור', w); await p.click('[data-a=board]'); await fit(p, n + ' חישוב', w); if (!i) await shot(p, n + '-calc'); } v = await p.evaluate(() => { const s = LAB.state(), t = s.t; if (t.ask === 'pick') { const i = t.picks.findIndex(x => LABINFO[LAB.key].bugs[LAB.judge(t, x[0]).bug]); return i < 0 ? undefined : { pick: i }; } const x = LAB.wrong && LAB.wrong(t); return x ? { v: x[1] } : undefined; }); }
      if (v === undefined) return fail(`${dir} ${n} לא נמצאה טעות`);
      if (v.pick !== undefined) await p.click(`[data-a="v:${v.pick}"]`); else await type(p, v.v); let s = await st(p); const id = s.bug; is(s.st === 'bad' && s.S.bugs[id].n === 1, `${dir} ${n} הטעות לא נרשמה`); await fit(p, n + ' טעות', w); await shot(p, n + '-wrong');
      if (s.t.ask !== 'pick') { await p.click('[data-a=retry]'); await type(p, v.v); } await p.click('[data-a=solve]'); await p.waitForSelector('.msg.good'); await fit(p, n + ' פתרון', w); await shot(p, n + '-solved'); await p.click('[data-a=similar]');
      s = await st(p); is(s.follow === id, `${dir} ${n} אין שאלה דומה`); await fit(p, n + ' דומה', w); await right(p); s = await st(p); is(s.S.bugs[id].ok === 1, `${dir} ${n} התיקון לא נרשם ` + JSON.stringify(s.t)); await p.click('#par'); is((await p.innerText('#dlg')).includes('🏡'), n + ' הורים'); await p.reload(); s = await st(p); is(s.S.stars['g' + C.g][k] === 5 && s.S.bugs[id].ok === 1, `${dir} ${n} נעלם אחרי רענון`); await p.context().close();
    });
    if (C.lang) jobs.push(async () => { const p = await open('', 375, 812, `localStorage.setItem('${C.lang}','en')`); for (const k of C.topics) { await p.click(`[data-a="tab:${k}"]`); if (await p.locator('[data-a=hint]').count()) await p.click('[data-a=hint]'); const t = (await p.innerText('body')).replace('כיתות', ''); is(!/[א-ת]/.test(t), dir + ' עברית באנגלית ' + (t.match(/.*[א-ת].*/) || [''])[0]); await fit(p, 'en-' + k, 375); } await shot(p, 'en'); });
    jobs.push(async () => { const p = await open('', 1200, 760); await fit(p, 'desk', 1200); await shot(p, 'desk'); });
  }
  await Promise.all([0, 1, 2, 3, 4].map(async () => { let j; while ((j = jobs.shift())) await j().catch(e => fail(e.message.slice(0, 260))); }));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
