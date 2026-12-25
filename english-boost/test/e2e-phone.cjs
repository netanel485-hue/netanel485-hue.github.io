// בדיקת דפדפן ל-English Boost בגודל טלפון (375×812): שיעור מלא, מחברת טעויות, גיבוי ושחזור, והגנה על נתונים.
// הרצה מתיקיית השורש של האתר:
//   npm i --no-save playwright@1.49.1 && npx playwright install chromium
//   node english-boost/test/e2e-phone.cjs
// רץ גם ב-GitHub Actions (.github/workflows/checks.yml).
'use strict';
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const ROOT = path.join(__dirname, '..', '..');
const CONTENT = path.join(__dirname, '..', 'content');
const PORT = 8765 + Math.floor(Math.random() * 200);
const URL = `http://127.0.0.1:${PORT}/english-boost/`;
const EXS = fs.readdirSync(CONTENT).filter(f => /^topic-.*\.json$/.test(f))
  .flatMap(f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')).exercises);

function step(name) { console.log('▶ ' + name); }
async function waitServer() {
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(URL); await r.text(); if (r.ok) return; } catch (e) {}
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('server did not start');
}
/* התרגיל שמוצג עכשיו, לפי הטקסט שעל המסך */
async function currentExercise(page) {
  const he = await page.locator('.prompt').first().textContent();
  // בלי לחכות 30 שניות כשאין בתרגיל שורה באנגלית
  const en = await page.locator('.prompt-en').count() ? await page.locator('.prompt-en').first().textContent() : null;
  const ex = EXS.find(e => (en && e.promptEn === en.trim()) || (!e.promptEn && e.promptHe === he.trim()));
  assert.ok(ex, `exercise not found for: ${he} ${en || ''}`);
  return ex;
}
async function answer(page, ex, text) {
  if (ex.type === 'choose') await page.locator('[data-opt]', { hasText: new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).click();
  else { await page.fill('#ans', text); await page.click('#check'); }
}

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const browser = await chromium.launch();
  let failed = false;
  try {
    await waitServer();
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'he-IL' });
    // בלי רשת חיצונית: הסנכרון בענן נכשל בשקט, והערכה ממשיכה לעבוד במכשיר
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const page = await ctx.newPage();
    await page.addInitScript(() => { try { speechSynthesis.speak = u => { window.__said = u.text; }; } catch (e) {} });
    // זיהוי דיבור מדומה: מחזיר את מה שהבדיקה שמה ב-__hear
    await page.addInitScript(() => {
      window.SpeechRecognition = window.webkitSpeechRecognition = class {
        start() { window.__recs = (window.__recs || 0) + 1; const h = window.__hear; setTimeout(() => { if (h.error) this.onerror({ error: h.error }); else this.onresult({ results: [[{ transcript: h.text }]] }); this.onend(); }, 30); }
        abort() {}
      };
    });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('dialog', d => d.accept());

    step('מסך היום: צעד הבא אחד ברור, וכל הנושאים מאחורי "לבחור נושא אחר"');
    await page.goto(URL);
    await page.getByRole('heading', { name: 'האימון של היום' }).waitFor();
    const files = fs.readdirSync(CONTENT).filter(f => /^topic-.*\.json$/.test(f)).length;
    assert.equal(await page.locator('[data-free]').count(), files);
    assert.equal(await page.locator('#nextTask').count(), 1, 'exactly one primary next step');
    assert.equal(await page.locator('.pick[open]').count(), 0, 'topic list collapsed');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll at 375px');

    step('כפתור הניצוצות יושב בכותרת ולא מכסה את התוכן');
    assert.equal(await page.locator('.kit-hero #pl-chip').count(), 1);
    assert.equal(await page.locator('#pl-mas').count(), 0);
    const over = await page.evaluate(() => { const c = document.getElementById('pl-chip').getBoundingClientRect(), t = document.querySelector('.kh-title').getBoundingClientRect(), h = document.querySelector('.kh-home').getBoundingClientRect(); const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return hit(c, t) || hit(c, h); });
    assert.equal(over, false, 'chip does not overlap title or home');

    step('בדיקת פתיחה: שאלה לכל נושא, ונושא שנענה "לא יודע" הוא השיעור הראשון');
    await page.click('#nextTask');
    await page.click('#ago');
    for (let i = 0; i < files; i++) {
      await page.getByText(`שאלה ${i + 1} מתוך ${files}`).waitFor();
      const ex = await currentExercise(page);
      assert.equal(await page.locator('#live').textContent(), '', 'no feedback during placement');
      if (i === 4) await page.click('[data-k="-1"]');
      else await page.locator('[data-k]', { hasText: new RegExp('^\\s*' + ex.tests.accept[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).click();
    }
    await page.getByText('מצאנו מאיפה להתחיל').waitFor();
    assert.equal(await page.locator('.first-topics li').count(), 1);
    const weakest = (await page.locator('.first-topics li').textContent()).trim();
    await page.click('#cont');
    assert.equal((await page.locator('h1').textContent()).trim(), weakest);
    assert.equal(await page.locator('.kit-hero').isVisible(), false, 'lesson is not covered by the site header');
    assert.equal(await page.evaluate(() => { const r = document.getElementById('pl-root'); return !r || !r.offsetParent; }), true, 'mascot hidden while practicing');
    await page.click('#exit');

    step('כלי פיתוח מוסתרים, גיבוי מוצג');
    await page.click('[data-tab="progress"]');
    await page.locator('summary', { hasText: 'גיבוי' }).waitFor();
    assert.equal(await page.locator('#dayPlus').count(), 0, 'dev tools hidden without ?dev');

    step('שיעור מלא: טעות מכוונת בתרגיל הראשון, תיקון, ואז תשובות נכונות');
    await page.click('[data-tab="today"]');
    await page.click('#nextTask');
    await page.click('#go');
    let first = true, n = 0;
    while (await page.locator('.prompt').count()) {
      const ex = await currentExercise(page);
      const wrong = Object.keys((ex.tests || {}).flag || {})[0];
      if (first && wrong) {
        await answer(page, ex, wrong);
        await page.locator('.fb.warn').waitFor();
        const hint = await page.locator('.fb.warn').textContent();
        if (ex.type === 'choose') assert.ok(hint.includes('תשובה אחרת'), 'choose retry hint');
        else {
          assert.ok(hint.includes('בדיקה'), 'write retry hint');
          assert.ok(hint.includes('רמז:'), 'first try shows a hint, not the full explanation');
          // רמז "עט אדום": מסמן איפה הבעיה בלי לגלות את התשובה
          assert.ok(await page.locator('.fb.warn .diff .hint, .fb.warn .diff .gap').count() > 0, 'hint marks the problem');
          assert.equal(await page.locator('.fb.warn .diff .ins').count(), 0, 'hint does not reveal the answer');
        }
        assert.equal(await page.locator('#pl-modal').count(), 0);
        first = false;
      }
      await answer(page, ex, ex.tests.accept[0]);
      await page.locator('.fb.ok').waitFor();
      await page.click('#next'); n++;
      if (await page.getByRole('heading', { name: 'סיכום' }).count()) break;
    }
    assert.ok(!first, 'made one deliberate mistake');
    await page.getByRole('heading', { name: 'סיכום' }).waitFor();
    assert.ok(n >= 3, `answered ${n} exercises`);
    // "המשך" מעביר ישר למשימה הבאה, בלי לחזור למסך הראשי
    assert.equal(await page.locator('#cont').count(), 1, 'continue to the next task');
    await page.click('#cont');
    assert.ok(await page.locator('#go, .prompt, #rans').count() > 0, 'next task opened');
    await page.click('#exit');
    if (await page.locator('#exit').count()) await page.click('#exit');


    step('הטעות נכנסה למחברת, במצב "בתיקון" (תוקנה בניסיון השני)');
    await page.click('[data-tab="mistakes"]');
    await page.locator('.mist.st-fixing').waitFor();
    assert.equal(await page.locator('.mist').count(), 1);
    assert.equal(await page.locator('#practice').count(), 0, 'proof waits for another day');

    step('מצב כהה: רקע כהה וטקסט בהיר');
    await page.emulateMedia({ colorScheme: 'dark' });
    const dark = await page.evaluate(() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).color]);
    assert.notEqual(dark[0], 'rgb(250, 246, 235)', 'dark background'); assert.ok(/^rgb\((2[0-9]{2}|1[5-9][0-9])/.test(dark[1]), 'light text ' + dark[1]);
    await page.emulateMedia({ colorScheme: 'light' });

    step('שמירת גיבוי, מחיקה ושחזור');
    await page.click('[data-tab="progress"]');
    await page.locator('summary', { hasText: 'גיבוי' }).click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bkSave')]);
    const file = await dl.path();
    assert.match(dl.suggestedFilename(), /^english-boost-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(backup.app, 'english-boost'); assert.ok(backup.data.attempts.length >= n);
    await page.locator('summary', { hasText: 'מחיקת כל ההתקדמות' }).click();
    await page.click('#wipe');
    await page.click('[data-tab="mistakes"]');
    await page.getByText('עוד אין טעויות').waitFor();
    await page.click('[data-tab="progress"]');
    await page.setInputFiles('#bkFile', file);
    await page.getByText('הגיבוי שוחזר.').waitFor();
    await page.click('[data-tab="mistakes"]');
    await page.locator('.mist.st-fixing').waitFor();

    step('למחרת: משפט חדש עם אותו כלל, והכרטיס עובר להוכחה 1/3');
    await page.evaluate(() => localStorage.setItem('eb.dayOffset', '1'));
    await page.reload();
    await page.getByRole('heading', { name: 'האימון של היום' }).waitFor();
    await page.click('[data-tab="mistakes"]');
    await page.click('#practice');
    const proofEx = await currentExercise(page);
    const lastWrong = JSON.parse(await page.evaluate(() => localStorage.getItem('eb.data'))).attempts.find(a => a.outcome === 'error');
    assert.notEqual(proofEx.id, lastWrong.ex, 'proof uses a new sentence');
    await answer(page, proofEx, proofEx.tests.accept[0]);
    await page.locator('.fb.ok').waitFor();
    await page.click('#next');
    while (await page.locator('.prompt').count()) {
      const e2 = await currentExercise(page); await answer(page, e2, e2.tests.accept[0]); await page.locator('.fb.ok').waitFor(); await page.click('#next');
      if (await page.getByRole('heading', { name: 'סיכום' }).count()) break;
    }
    await page.click('#done');
    await page.click('[data-tab="mistakes"]');
    await page.locator('.mist.st-proving').waitFor();
    assert.match(await page.locator('.mist.st-proving .pill').textContent(), /1\/3/);
    await page.evaluate(() => localStorage.removeItem('eb.dayOffset'));

    step('העט האדום אצלך: מוצאים, מתקנים, שאלת הבנה, סיכום');
    const noX = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    await page.evaluate(() => localStorage.setItem('eb.dayOffset', '1')); await page.reload();
    await page.locator('summary', { hasText: 'לבחור נושא אחר' }).click();
    await page.click('[data-skill="editor"]');
    const P1 = JSON.parse(fs.readFileSync(path.join(CONTENT, 'editor.json'), 'utf8')).passages[0];
    await page.locator('.w[data-w="0"]').first().click();
    await page.getByText('תקין כאן').waitFor();
    for (const f of P1.fixes) {
      if (f.n === 3) await page.click('#ehelp'); else await page.click(`.w[data-w="${f.n}"]`);
      if (f.n === 1) { await page.click('#echeck'); await page.getByText('עוד לא').waitFor(); }
      await page.fill('#efix', f.right); await page.click('#echeck');
    }
    assert.ok(await noX(), 'editor: no horizontal scroll');
    await page.click('#eq');
    await page.click(`[data-o="${P1.answer}"]`); await page.click('#equest');
    await page.getByText(`${P1.fixes.length - 1} מתוך ${P1.fixes.length} טעויות`).waitFor();
    await page.click('#done');

    step('הכתבה: ניסיון שגוי מסמן איפה, תיקון מתקבל');
    await page.locator('summary', { hasText: 'לבחור נושא אחר' }).click();
    await page.click('[data-skill="dict"]');
    const models = EXS.map(e => e.modelAnswer);
    const spoken = () => page.evaluate(() => window.__said);
    for (let i = 0; i < 4; i++) {
      const m = await spoken(); assert.ok(models.includes(m), 'spoken sentence is a model answer: ' + m);
      if (i === 0) {
        await page.fill('#dans', 'xx ' + m.split(' ').slice(1).join(' ')); await page.click('#dcheck');
        await page.locator('.fb.warn .hint').waitFor(); assert.equal(await page.locator('.fb.warn .ins').count(), 0);
      }
      await page.fill('#dans', m.toLowerCase().replace(/[.?!]$/, '')); await page.click('#dcheck');
      await page.locator('.fb.ok').waitFor(); await page.click('#dnext');
    }
    await page.getByText('4 מתוך 4 משפטים').waitFor();
    await page.click('#done');
    const ex2 = JSON.parse(await page.evaluate(() => localStorage.getItem('eb.data'))).extra;
    assert.deepEqual(ex2.map(x => [x.kind, x.correct, x.total]), [['editor', P1.fixes.length - 1, P1.fixes.length], ['dict', 4, 4]]);
    await page.evaluate(() => localStorage.removeItem('eb.dayOffset'));

    step('לומר בקול: הסכמה, מיקרופון חסום, ניסיון חלקי, ואז הצלחה');
    await page.reload(); // skill-of-the-day לא תלוי בזה: פותחים ידנית
    await page.locator('summary', { hasText: 'לבחור נושא אחר' }).click();
    await page.click('[data-skill="say"]');
    await page.getByText('Google או Apple').waitFor();
    assert.equal(await page.evaluate(() => window.__recs || 0), 0, 'no microphone before consent');
    await page.click('#micok');
    await page.evaluate(() => { window.__hear = { error: 'not-allowed' }; });
    await page.click('#mic'); await page.getByText('אין לדפדפן הרשאה').waitFor();
    for (let i = 0; i < 4; i++) {
      const m = await spoken();
      if (i === 0) {
        await page.evaluate(t => { window.__hear = { text: t }; }, m.split(' ').slice(1).join(' '));
        await page.click('#mic'); await page.getByText('מה שהטלפון שמע').waitFor();
        assert.equal((await page.locator('#app').textContent()).includes(m), false, 'sentence stays hidden after the first try');
      }
      await page.evaluate(t => { window.__hear = { text: t }; }, m.toLowerCase().replace(/[.?!]$/, ''));
      await page.click('#mic'); await page.locator('.fb.ok').waitFor(); await page.click('#snext');
    }
    await page.getByText('4 מתוך 4 משפטים').waitFor(); assert.ok(await noX(), 'say: no horizontal scroll');
    await page.click('#done');
    assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('eb.data'))).extra.pop().kind, 'say');

    step('המורה: קישור מבחוץ לא שומר כלום בלי אישור, ואחרי אישור הביטויים והקישור נשמרים');
    const tlink = '#from-teacher=' + Buffer.from(JSON.stringify({ t: 'ABCdef1234567890abcdef', p: [['give up', 'לוותר', '<img src=x onerror=alert(1)>']] })).toString('base64url');
    assert.equal(await page.locator('#teacher').count(), 0, 'no teacher card before connecting');
    await page.goto(URL + '?t=1' + tlink); await page.locator('#teacherIn').waitFor();
    assert.equal(await page.evaluate(() => location.hash), '', 'link is removed from the address');
    assert.ok(!/ABCdef/.test(await page.evaluate(() => JSON.stringify(localStorage))), 'nothing saved before approval');
    await page.click('#tYes'); await page.locator('#teacher').waitFor();
    assert.match(await page.getAttribute('#tGo', 'href'), /^https:\/\/claude\.ai\/artifact\/ABCdef1234567890abcdef#kit--[a-z0-9-]+$/);
    await page.click('[data-tab="vocab"]'); await page.getByText('לוותר').waitFor();
    assert.equal(await page.locator('#app img').count(), 0, 'incoming text is not HTML');
    await page.goto(URL + '?t=2' + tlink); await page.getByText('כבר נמצאים').waitFor();
    await page.goto(URL); await page.locator('#teacher').waitFor();
    const where = await page.evaluate(() => Object.keys(localStorage).filter(k => /ABCdef/.test(localStorage[k])));
    assert.deepEqual(where, ['cloud.here-only.teacher'], 'page id only in the device-only key');
    assert.ok(!/onerror/.test(await page.evaluate(() => localStorage.getItem('eb.data'))), 'example sentence from outside is not stored');
    await page.click('#tOff'); await page.getByText('הוסר מהמכשיר').waitFor(); assert.equal(await page.locator('#teacher').count(), 0);
    const blocked = await page.evaluate(() => new Promise(r => { document.addEventListener('securitypolicyviolation', e => r(e.effectiveDirective), { once: true }); fetch('https://api.anthropic.com/').catch(() => {}); setTimeout(() => r('none'), 2000); }));
    assert.equal(blocked, 'connect-src', 'the browser blocks unlisted hosts');

    step('נתונים מגרסה חדשה יותר לא נדרסים');
    await page.evaluate(() => localStorage.setItem('eb.data', JSON.stringify({ v: 99, attempts: [{ keep: 1 }] })));
    await page.reload();
    await page.getByText('נשמרה בגרסה חדשה יותר').waitFor();
    await page.locator('summary', { hasText: 'לבחור נושא אחר' }).click();
    await page.click('[data-free]');
    await page.click('#go');
    const ex = await currentExercise(page);
    await answer(page, ex, ex.tests.accept[0]);
    await page.locator('.fb.ok').waitFor();
    const kept = JSON.parse(await page.evaluate(() => localStorage.getItem('eb.data')));
    assert.equal(kept.v, 99, 'newer data left untouched');

    step('כלי פיתוח עם ?dev');
    await page.evaluate(() => localStorage.clear());
    await page.goto(URL + '?dev');
    await page.getByRole('heading', { name: 'האימון של היום' }).waitFor(); // התוכן נטען לפני שעוברים מסך (אחרת הציור מחדש סוגר את ה-details)
    await page.click('[data-tab="progress"]');
    await page.locator('summary', { hasText: 'כלי פיתוח' }).click();
    await page.locator('#dayPlus').waitFor();

    assert.deepEqual(errors, [], 'no page errors');
    console.log('✓ כל הבדיקות עברו');
  } catch (e) {
    failed = true;
    console.error('✗ ' + (e && e.stack || e));
  } finally {
    await browser.close();
    server.kill();
    process.exit(failed ? 1 : 0);
  }
})();
