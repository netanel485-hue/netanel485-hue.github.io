/* דפדפן: "מה הטעות שלי?" בכל התרגולים. שום דבר לא נטען ושום רמז לא מוצג לפני טעות, השלבים נפתחים רק בלחיצה, אפשר לתקן, והמסך לא גולש.
   python3 -m http.server 8123 ואז node tools/hint-e2e.cjs [תיקייה לצילומים] [מה לבדוק: 4 או g2] */
const { chromium } = require('playwright'), U = 'http://localhost:8123/', out = process.argv[2], only = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); };
  const open = async (u, name, lang) => {
    const c = await b.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: out ? 2 : 1, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.hints = 0;
    await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort());
    await c.addInitScript(l => { if (location.protocol === 'http:' && l) for (const k of l) localStorage.setItem(k[0], k[1]); addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#pl-modal{display:none!important}'; document.head.appendChild(s); }); }, lang);
    p.on('request', r => { if (/shared\/hint\.js/.test(r.url())) p.hints++; }); p.on('pageerror', e => fail(name + ' ' + e.message));
    await p.goto(U + u); await p.waitForTimeout(600); return p;
  };
  /* אחרי טעות: הכפתור מופיע, פותחים את כל השלבים */
  const stages = async (p, name) => {
    await p.waitForSelector('.hx-b:visible'); if (await p.locator('.hx-s:visible').count()) fail(name + ': הרמז קפץ לבד');
    const seen = []; for (let k = 0; k < 5 && await p.locator('.hx-b:visible').count(); k++) { seen.push((await p.locator('.hx-b:visible').innerText()).trim()); await p.click('.hx-b:visible'); if (out && !k) { await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${name}.png` }); } }
    const r = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, t: [...document.querySelectorAll('.hx-s')].filter(e => e.offsetParent).map(e => e.innerText) }));
    if (r.w > 375) fail(name + ': רוחב ' + r.w); if (/undefined|NaN|\[object/.test(r.t.join())) fail(name + ': טקסט שבור ' + r.t); if (p.hints !== 1) fail(name + ': hint.js נטען ' + p.hints); if (!r.t.length) fail(name + ': אין רמז');
    console.log('✓', name, '·', seen.join(' > '), '·', r.t[0].replace(/\s+/g, ' ').slice(0, 90));
  };
  const before = (p, name) => { if (p.hints) fail(name + ': hint.js נטען לפני טעות'); };
  const path = async (dir, st, name, lang) => {
    const p = await open(`${dir}/#st=${st}`, name, lang); await p.click('[data-act=practice]'); let done = false, like = 0;
    for (let q = 0; q < 12; q++) {
      if (/🔁 (שאלה דומה|A similar)/.test(await p.evaluate(() => (document.querySelector('.pa-tag') || {}).innerText || ''))) like++;
      if (!await p.locator('.pa-opt').count()) { if (!await p.locator('.pa-mw').count()) break; await p.evaluate(() => { }); if (!q) await p.reload(); break; }
      if (!done) before(p, name); await p.locator('.pa-opt').first().click();
      if (!await p.locator('[data-act=next]').count()) { if (!done) { await stages(p, name); done = true; } while (!await p.locator('[data-act=next]').count()) await p.locator('.pa-opt:not([disabled])').first().click(); }
      await p.waitForTimeout(60); await p.click('[data-act=next]');
    }
    await p.context().close(); return { done, like };
  };
  const paths = async (dir, g, name, lang) => {
    const p = await open(dir + '/', name, lang), ids = await p.evaluate(() => COURSE.stations.map(s => s.id)); await p.context().close(); let d = 0, l = 0;
    for (const id of ids) { const r = await path(dir, id, name + '-' + id, lang); d += r.done; l += r.like; if (d >= 3 && l) break; } if (!d) fail(name + ': לא נמצאה שאלה לבדיקה'); if (!l) fail(name + ': לא הופיעה שאלה דומה');
  };
  const hub = async g => {
    const n = 'מרכז-' + g, p = await open(`grade${g}-learning/`, n); await p.fill('input[placeholder*="השם"]', 'בדיקה'); await p.click('text=▶️ מתחילים'); await p.waitForFunction(() => typeof hubStart === 'function' && typeof hubMathStartTopic === 'function' && typeof BOOKLETS !== 'undefined' && window.hubDataReady);
    await p.evaluate(() => { const id = DATA_NAVI.topics[1].id; LEARN_GO(id); }); await p.waitForTimeout(900); if (await p.locator('#hubPickBox').isVisible()) await p.locator('#hubPickBox button:has-text("שאלות")').click(); else if (!await p.isVisible('#hubOpts .opt')) await p.evaluate(() => hubStart('train')); await p.waitForSelector('#hubOpts .opt'); before(p, n);
    /* המצב נקרא מהמסך: מה נכון לפי נתוני השאלות, וכמה נספרו */
    const pick = right => p.evaluate(r => { const t = document.getElementById('hubQText').textContent, os = [...document.querySelectorAll('#hubOpts .opt')], q = DATA_NAVI.topics.flatMap(t => t.questions).find(q => q.q === t && q.opts.every((o, i) => os[i] && os[i].textContent === o)); os[r ? q.a : os.findIndex((x, i) => i !== q.a && !x.disabled)].click(); hubCheck(); return { ck: !document.getElementById('hubNextBtn').classList.contains('h-hidden'), s: document.getElementById('hubScore').textContent.match(/\d+/g).join('/') }; }, right);
    let r = await pick(false); if (r.ck || r.s !== '0/0') fail(n + ': הטעות הראשונה סגרה את השאלה'); await stages(p, n + '-נביא'); r = await pick(true); if (!r.ck || r.s !== '0/1') fail(n + ': תיקון נספר כהצלחה ראשונה ' + JSON.stringify(r)); if (!/תיקנתם לבד/.test(await p.innerText('#hubQFb'))) fail(n + ': אין "תיקנתם לבד"');
    if (out) await p.screenshot({ path: `${out}/${n}-fixed.png` });
    await p.evaluate(() => hubNext()); if (!/🔁/.test(await p.innerText('#hubQType'))) console.log('  (אין שאלה נוספת מאותו סוג ברמה הזאת)');
    r = await pick(true); if (r.s !== '1/2') fail(n + ': תשובה נכונה לא נספרה'); await p.evaluate(() => hubNext()); await pick(false); r = await pick(false); if (!r.ck) fail(n + ': טעות שנייה לא סוגרת');
    await p.evaluate(() => hubStart('test')); await p.waitForTimeout(400); r = await pick(false); if (!r.ck) fail(n + ': במבחן יש ניסיון שני');
    const m = await p.evaluate(() => { const id = Object.values(BOOKLETS).flatMap(b => b.topics.map(t => t.id))[0]; LEARN_HOME(); hubOpenMath(); hubMathStartTopic(id); showTrain(); ['tMain', 'dPane', 'diagPane'].forEach((x, i) => { const e = document.getElementById(x); if (e) e.style.display = i ? 'none' : 'block'; }); return id; }); await p.waitForTimeout(400);
    for (let k = 0; k < 2; k++) {
      const st = await p.evaluate(() => { S.level = 1; nextTrainQ(); const v = b => b.dataset.v !== undefined ? b.dataset.v : b.textContent, o = [...document.querySelectorAll('#tQ .opt')]; const s0 = S.stars; o.find(b => v(b) !== tCurrent.answer).click(); return { l: tLocked, s0 }; });
      if (k && !/🔁/.test(await p.innerText('#tQ .qnum'))) fail(n + ' חשבון: אין שאלה דומה');
      if (st.l) fail(n + ' חשבון: הטעות הראשונה סגרה'); if (!k) await stages(p, n + '-חשבון-' + m);
      const s1 = await p.evaluate(() => { const v = b => b.dataset.v !== undefined ? b.dataset.v : b.textContent; [...document.querySelectorAll('#tQ .opt')].find(b => v(b) === tCurrent.answer).click(); return { l: tLocked, s: S.stars, t: document.getElementById('tExp').innerText }; });
      if (!s1.l || s1.s !== st.s0 || !/תיקנתם לבד/.test(s1.t)) fail(n + ' חשבון: תיקון ' + JSON.stringify(s1));
    }
    await p.context().close();
  };
  const g2 = async () => {
    const p = await open('grade2-math/', 'כיתה-ב'); before(p, 'כיתה-ב');
    await p.evaluate(() => { const h = document.createElement('div'); h.id = 'hxt'; document.body.prepend(h); window.R2 = null; let t = TOPICS.find(t => t.gen), q = t.gen(1); mountQuestion(h, q, {}, (a, c) => { window.R2 = [a, c]; }); window.Q2 = q; scrollTo(0, 0); });
    if (await p.locator('#hxt .hintbtn').count()) fail('כיתה ב: כפתור רמז לפני ניסיון');
    await p.evaluate(() => { [...document.querySelectorAll('#hxt .opt')].find(b => b.__op !== Q2.ans).click(); }); await stages(p, 'כיתה-ב');
    await p.evaluate(() => { [...document.querySelectorAll('#hxt .opt')].find(b => b.__op === Q2.ans).click(); }); if (JSON.stringify(await p.evaluate(() => R2)) !== '[false,true]') fail('כיתה ב: תיקון לא נספר נכון'); await p.context().close();
  };
  const eng = async () => {
    const p = await open('english/?g=5', 'אנגלית'); await p.click('[data-a=go]'); const did = {};
    for (let k = 0; k < 80; k++) {
      const q = await p.evaluate(() => { const v = EnglishApp.view(); return v && document.querySelector('.qh') ? { ...v.q, over: v.over, ts: v.ts } : null; }); if (!q) { if (Object.keys(did).length > 2 || k > 70) break; await p.click('[data-a=home]').catch(() => { }); const n = await p.$('.nextc [data-a=go]'); if (!n) break; await n.click(); continue; }
      if (q.over || ['teach', 'x', 'letters', 'say'].includes(q.kind)) { await p.waitForTimeout(260); const nx = await p.$('[data-a=next]'); if (nx) await nx.click({ timeout: 1500 }).catch(() => { }); continue; }
      const put = async l => { const used = []; for (const t of l) { const i = q.ts.findIndex((x, j) => x === t && !used.includes(j)); used.push(i); await p.click(`.tiles [data-i="${i}"]`); } };
      const first = !did[q.kind] && !(q.kind === 'choice' && q.opts.length < 3); if (first) { did[q.kind] = 1; const loaded = p.hints;
        if (q.kind === 'choice') await p.click(`[data-a=op][data-i="${(q.a + 1) % q.opts.length}"]`); else if (q.kind === 'type') { await p.fill('.inp', q.ans.slice(0, -1) + (q.ans.length > 1 ? '' : 'zz')); await p.press('.inp', 'Enter'); } else { const w = q.ans.slice(); w.push(w.shift()); if (w.join() === q.ans.join()) { did[q.kind] = 0; } await put(w); }
        if (!await p.evaluate(() => EnglishApp.view().over)) { await stages(p, 'אנגלית-' + q.kind); await p.waitForTimeout(800); } else continue; }
      if (q.kind === 'choice') await p.click(`[data-a=op][data-i="${q.a}"]`); else if (q.kind === 'type') { await p.fill('.inp', q.ans); await p.press('.inp', 'Enter'); } else await put(q.ans);
      if (!await p.evaluate(() => EnglishApp.view().over)) fail('אנגלית: תשובה נכונה לא התקבלה ' + q.t);
    }
    if (Object.keys(did).length < 2) fail('אנגלית: נבדקו רק ' + Object.keys(did)); await p.context().close();
  };
  /* בלי רשת לקובץ הרמזים: הרמז הרגיל מופיע */
  const off = async () => { const p = await open('grade3-math/', 'בלי-קובץ'); await p.route(/shared\/hint\.js/, r => r.abort()); await p.evaluate(() => { const h = document.createElement('div'); h.id = 'hxo'; document.body.prepend(h); Play.help(h, { hint: 'רמז רגיל' }); }); await p.waitForTimeout(300); if (!/רמז רגיל/.test(await p.innerText('#hxo'))) fail('בלי הקובץ אין רמז'); else console.log('✓ בלי הקובץ: הרמז הרגיל'); await p.context().close(); };
  const J = only ? [only === 'g2' ? g2 : () => hub(+only)] : [() => paths('grade3-math', 3, 'מפה-ג'), () => paths('grade4-path', 4, 'מפה-ד'), () => paths('grade5-math', 5, 'מפה-ה'), () => paths('grade6-path', 6, 'מפה-ו'), () => paths('grade5-math', 5, 'map-5-en', [['g5lang', 'en']]), () => paths('grade5-math', 5, 'map-5-bi', [['g5lang', 'bi']]), () => hub(4), () => hub(6), g2, eng, off];
  for (let i = 0; i < J.length; i += 4) await Promise.all(J.slice(i, i + 4).map(f => f().catch(e => fail(e.message.split('\n').slice(0, 3).join(' ')))));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
