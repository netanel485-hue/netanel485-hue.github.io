/* בדיקת דפדפן לתקלות שנמצאו ב-QA של 26/12/2026:
   1. מרכזים ד׳ ו־ו׳, חשבון: בכל נושא יש שאלה בכל רמה, ומבחן של 10 שאלות שונות (סימטריה נתקעה ברמה 3).
   2. כיתה א׳, חשבון: שום שאלה לא רחבה מהמסך (שורת כוכבים ארוכה דחפה את התשובות החוצה).
   3. כיתה ב׳, מסלול השבוע: שיעור יומי עד כ־30 דקות (עד 26/12/2026 הגיע ל־47), וכל 12 הנושאים מספיקים להיבדק גם במסלול קצר.
   הרצה: python3 -m http.server 8123 ואז node tools/e2e-qa.cjs */
const { chromium } = require('playwright'), U = 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const fail = m => { bad++; console.log('❌', m); };
  const open = async u => {
    const c = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }), p = await c.newPage();
    await c.route(/^(?!http:\/\/localhost|data:|blob:)/, r => r.abort());   /* לא נוגעים בענן האמיתי */
    p.on('pageerror', e => fail(u + ' ' + e.message)); await p.goto(U + u); await p.waitForTimeout(700); return p;
  };
  const hub = async g => {
    const p = await open(`grade${g}-learning/`);
    await p.fill('input[placeholder*="השם"]', 'בדיקה'); await p.click('text=▶️ מתחילים'); await p.waitForTimeout(400); await p.waitForFunction(() => typeof BOOKLETS !== 'undefined' && typeof hubMathStartTopic === 'function');
    const r = await p.evaluate(() => {
      const out = [], ids = Object.values(BOOKLETS).flatMap(b => b.topics.map(t => t.id));
      for (const id of ids) {
        hubMathStartTopic(id);
        for (let L = 0; L < NUM_LEVELS; L++) { S.level = L; for (let i = 0; i < 6; i++) { nextTrainQ(); if (document.documentElement.scrollWidth > 375) out.push(id + ' רחב מהמסך, רמה ' + (L + 1)); } }
        S.level = 0; showTest(); newTest(); const n = new Set(questions.map(qkey)).size; if (n !== 10) out.push(id + ' מבחן עם ' + n + ' שאלות שונות');
      }
      return { n: ids.length, out: [...new Set(out)] };
    });
    r.out.forEach(x => fail(`כיתה ${g} ${x}`)); console.log('מרכז כיתה', g, r.n, 'נושאים');
  };
  const g1 = async () => {
    const p = await open('grade1-learning/');
    const r = await p.evaluate(() => { const o = {}; DATA.PAGES.forEach((pg, i) => { if (pg.math) for (let r = 0; r < 12; r++) { startRound(i, false); for (let k = 0; k < round.length; k++) { roundIdx = k; renderQ(); if (document.documentElement.scrollWidth > innerWidth) o[pg.id + ' ' + (round[k].inst || round[k].act)] = 1; } } }); return Object.keys(o); });
    r.forEach(x => fail('כיתה א׳ רחב מהמסך: ' + x)); console.log('כיתה א׳ נבדקה');
  };
  const g2 = async days => {   /* ילד שטועה בכל שאלה תשיעית */
    const p = await open('grade2-math/');
    const r = await p.evaluate(days => {
      openPlan(); $('examDateInput').value = isoOfEpochDay(epochDay() + days - 1); beginDiagnostic(); diagRun.items.forEach((it, i) => { diagRun.results[it.tid] = i % 4 !== 0; }); finishDiagnostic();
      const out = [], today = epochDay(); let off = 0; window.epochDay = () => today + off;
      for (let d = 1; d <= store.plan.totalDays; d++) {
        off = d - 1; startSession(d); out.push(sess.minutes); if (document.documentElement.scrollWidth > innerWidth) out.push('רחב מהמסך'); let n = 0, g = 0;
        while (sess && g++ < 200) { const b = sess.blocks[sess.pos]; if (b && b.type === 'q' && b.purpose !== 'exampleFull') { const ok = ++n % 9 !== 0; onSessAnswer(b, ok, ok); } sessAdvance(); }
      }
      return { out, green: greenCount(), all: BASE.length };
    }, days);
    const top = days >= 7 ? 35 : 50; if (r.out.some(m => !(m <= top))) fail(`כיתה ב׳ שיעור ארוך מדי, ${days} ימים: ${r.out}`); if (r.green !== r.all) fail(`כיתה ב׳ רק ${r.green} נושאים נבדקו, ${days} ימים`);
    console.log('מסלול השבוע,', days, 'ימים, דקות ביום:', r.out.join(' '));
  };
  await Promise.all([hub(4), hub(6), g1(), g2(7), g2(4)].map(x => x.catch(e => fail(e.message.slice(0, 200)))));
  await b.close(); console.log(bad ? bad + ' כשלים' : 'הכול עבר'); process.exit(bad ? 1 : 0);
})();
