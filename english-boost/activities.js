/* English Boost — פעילויות מעבר לתרגילי הדקדוק (24/12/2026):
     place  = בדיקת פתיחה (מאיפה מתחילים)
     dict   = הכתבה (שומעים משפט וכותבים)
     say    = דיבור (שומעים משפט, חוזרים עליו בקול, והדפדפן מתמלל)
     roots  = מאיפה באות הטעויות (משפטים בלי משוב, בדיקת השערה, ומסקנה; הלוגיקה ב-roots.js)
     editor = "העט האדום אצלך" (מוצאים ומתקנים טעויות בטקסט, ואז שאלת הבנה)
   הכללים ב-engine.js. כאן רק הממשק. הדף (index.html) מעביר ctx עם הפונקציות המשותפות.
   אם הקובץ לא נטען, הערכה ממשיכה לעבוד בלי הפעילויות האלה. */
(function (root) {
  'use strict';
  root.EBActivities = function (ctx) {
    var EB = root.EB, P = root.Platform, esc = ctx.esc, bidi = ctx.bidi, en = ctx.en;
    var A = null;
    function $(id) { return document.getElementById(id); }
    function on(id, f) { var e = $(id); if (e) e.onclick = f; }
    function top(title) { return '<div class="top"><h1 tabindex="-1">' + bidi(title) + '</h1><button type="button" class="x" id="aexit" aria-label="יציאה">✕</button></div>'; }
    function bar(i, n, label) {
      return '<div class="muted small">' + label + ' ' + (i + 1) + ' מתוך ' + n + '</div><div class="progressbar" aria-hidden="true"><i style="width:' + Math.round(100 * i / n) + '%"></i></div>';
    }
    function focus(id) { var e = $(id); if (e) try { e.focus({ preventScroll: true }); } catch (x) {} }
    function speak(slow) { P.speech.speak(A.items[A.i].ex.modelAnswer, { slow: slow }); }
    function close() { try { P.speech.stop(); P.listen.stop(); } catch (e) {} A = null; ctx.done(); }
    function say() { var f = ctx.app.querySelector('.fb'); if (f) ctx.announce(f.textContent); }
    function record(rec) {
      var t = ctx.now(); rec.date = t; rec.day = EB.dayKey(t);
      ctx.state().extra.push(rec); ctx.save();
    }
    function endButtons() {
      return ctx.hasNext()
        ? '<div class="row"><button type="button" class="btn" id="cont">המשך ←</button></div><div class="row"><button type="button" class="btn quiet" id="done">מספיק להיום</button></div>'
        : '<p class="small muted" style="margin:12px 0 0">סיימת את האימון של היום ✓</p><div class="row"><button type="button" class="btn" id="done">סיום</button></div>';
    }
    function wireEnd() { on('done', close); on('cont', function () { A = null; ctx.next(); }); }

    // ---------- בדיקת פתיחה ----------
    function startPlacement() {
      A = { type: 'place', items: EB.placementItems(ctx.topics()), i: 0, results: {}, phase: 'intro' };
      ctx.draw(); root.scrollTo(0, 0);
    }
    function drawPlacement() {
      var h = top('מאיפה מתחילים?'), n = A.items.length;
      if (A.phase === 'intro') {
        h += '<div class="card"><p style="margin-top:0">' + n + ' שאלות קצרות, בערך 4 דקות. בסוף האימון יתחיל מהנושאים שהכי יעזרו לך.</p>'
          + '<p class="muted">זה לא מבחן ואין ציון. לא בטוחים? עדיף "לא יודע" מניחוש.</p><button type="button" class="btn" id="ago">להתחיל ←</button></div>';
      } else if (A.phase === 'end') {
        var order = EB.orderTopics(ctx.topics(), { results: A.results });
        var weak = order.filter(function (t) { return A.results[t.id] === false; });
        h += '<div class="card"><h2 style="margin-top:0">' + (weak.length ? 'מצאנו מאיפה להתחיל' : 'בסיס חזק') + '</h2>';
        h += weak.length
          ? '<p class="muted" style="margin-top:0">אלה הנושאים הראשונים שלך:</p><ol class="first-topics">' + weak.slice(0, 3).map(function (t) { return '<li>' + bidi(t.titleHe) + '</li>'; }).join('') + '</ol>'
            + '<p class="small muted">' + (weak.length > 3 ? 'אחריהם יגיעו שאר הנושאים. ' : '') + 'שאלה אחת לא מוכיחה שליטה, ולכן גם מה שהצליח יגיע לתרגול בכתיבה, רק אחר כך.</p>'
          : '<p>ענית נכון על הכול. בכתיבה זה קשה יותר מאשר בבחירה, ולכן נתחיל לתרגל משפטים שלמים.</p>';
        h += '<button type="button" class="btn" id="cont">לשיעור הראשון ←</button></div>';
      } else {
        var ex = A.items[A.i].ex;
        h += bar(A.i, n, 'שאלה') + '<div class="card"><p class="prompt">' + bidi(ex.promptHe) + '</p>' + (ex.promptEn ? '<p class="prompt-en en" dir="ltr" lang="en">' + esc(ex.promptEn) + '</p>' : '');
        ex.options.forEach(function (o, k) { h += '<button type="button" class="opt" data-k="' + k + '" lang="en">' + esc(o) + '</button>'; });
        h += '<button type="button" class="btn quiet" data-k="-1">לא יודע</button></div>';
      }
      ctx.render(h);
      on('aexit', function () { if (A.phase !== 'ask' || !A.i || root.confirm('לצאת מהבדיקה? אפשר לעשות אותה בפעם אחרת.')) close(); });
      on('ago', function () { A.phase = 'ask'; ctx.draw(); });
      on('cont', function () { A = null; ctx.next(); });
      ctx.app.querySelectorAll('[data-k]').forEach(function (b) {
        b.onclick = function () {
          var it = A.items[A.i], k = +b.dataset.k;
          A.results[it.topicId] = k >= 0 && EB.check(it.ex.options[k], it.ex).kind === 'correct';
          if (++A.i >= A.items.length) {
            A.phase = 'end'; var t = ctx.now();
            ctx.state().placement = { date: t, results: A.results }; ctx.save();
          }
          ctx.draw(); root.scrollTo(0, 0); var h1 = ctx.app.querySelector('h1'); if (h1) h1.focus({ preventScroll: true });
        };
      });
    }

    // ---------- מאיפה באות הטעויות ----------
    /* טיוטה נשמרת אחרי כל משפט, כדי שאפשר יהיה לעצור ולהמשיך. התשובות נשמרות כאובייקט עם מספרים (כלל המיזוג בענן). */
    var RT = root.EBRoots || null;
    function startRoots() {
      if (!RT) return;
      var d = ctx.state().rootsDraft, items = RT.WARM.map(function (w) { return { it: w }; });
      A = { type: 'roots', phase: 'intro', items: items, i: 0, warm: {}, deep: {}, list: null, answer: '' };
      if (d && d.i > 0 && d.warm && EB.daysBetween(d.date, ctx.now()) < 7) {
        A.warm = d.warm; A.i = d.i; A.resume = true;
        if (d.stage === 2) { A.i = items.length; toDeep(); A.deep = d.deep || {}; A.i = Math.min(d.i, A.items.length - 1); A.phase = 'intro'; }
        else A.i = Math.min(d.i, items.length - 1);
      }
      ctx.draw(); root.scrollTo(0, 0);
    }
    function toDeep() {
      A.list = RT.suspects(A.warm, ctx.state().attempts, ctx.now()); A.items = RT.probes(A.list); A.i = 0;
      A.phase = A.items.length ? 'mid' : 'end';
    }
    function saveDraft() { ctx.state().rootsDraft = { date: ctx.now(), stage: A.list ? 2 : 1, i: A.i, warm: A.warm, deep: A.deep }; ctx.save(); }
    function answerRoot(text) {
      (A.list ? A.deep : A.warm)[A.i] = String(text).trim().slice(0, 300); A.answer = ''; A.i++;
      if (A.i >= A.items.length) { if (!A.list) toDeep(); else A.phase = 'end'; }
      if (A.phase === 'end') {
        var t = ctx.now(), map = RT.conclude(A.list, A.items, A.deep);
        ctx.state().roots = { date: t, map: map }; ctx.state().rootsDraft = null; ctx.save();
      } else saveDraft();
      ctx.draw(); root.scrollTo(0, 0); if (A.phase === 'ask') focus('rans2'); else { var h1 = ctx.app.querySelector('h1'); if (h1) h1.focus({ preventScroll: true }); }
    }
    function drawRoots() {
      var h = top('מאיפה באות הטעויות');
      if (A.phase === 'intro') {
        h += '<div class="card"><p style="margin-top:0">' + (A.resume ? 'נעצרת באמצע. אפשר להמשיך מאותו משפט.' : 'כותבים באנגלית ' + RT.WARM.length + ' משפטים קצרים. אחר כך עוד כמה, לפי מה שיצא, כדי לבדוק מאיפה כל טעות באה.') + '</p>'
          + '<p class="muted">בלי תיקונים באמצע ובלי תרגום אוטומטי. לא יודעים? לוחצים "לא יודע". אפשר לעצור ולחזור.</p><button type="button" class="btn" id="ago">' + (A.resume ? 'להמשיך' : 'להתחיל') + ' ←</button></div>';
      } else if (A.phase === 'mid') {
        h += '<div class="card"><h2 style="margin-top:0">עכשיו בודקים את הסיבה</h2><p>יש כאן דפוס. עוד ' + A.items.length + ' משפטים קצרים: בחלקם העברית מושכת לטעות, ובחלקם לא. ההבדל יראה מאיפה הטעות באה.</p>'
          + '<button type="button" class="btn" id="ago">המשך ←</button></div>';
      } else if (A.phase === 'end') {
        var list = ctx.roots(), open = list.filter(function (c) { return !c.closed; });
        h += '<div class="card"><h2 style="margin-top:0">' + (list.length ? 'אלה השורשים של הטעויות שלך' : 'לא נמצא דפוס חוזר') + '</h2>'
          + '<p class="muted" style="margin:0">' + (list.length ? 'הם נשמרו במחברת. כל יום יחכה תרגול קצר על הפתוחים.' : 'במשפטים האלה לא נמצאה טעות שהבדיקה מכירה. היא בודקת נקודות מסוימות ולא כל משפט מכל הצדדים.') + '</p></div>'
          + list.map(ctx.rootCard).join('')
          + (open.length ? '<button type="button" class="btn" id="rgo">להתאמן על השורשים ←</button><button type="button" class="btn quiet" id="done" style="margin-top:10px">מספיק להיום</button>' : endButtons());
      } else {
        h += bar(A.i, A.items.length, 'משפט') + '<div class="card"><p class="prompt">' + bidi(A.items[A.i].it[0]) + '</p>'
          + '<label class="small muted" for="rans2">איך אומרים את זה באנגלית?</label>'
          + '<textarea id="rans2" dir="ltr" lang="en" rows="2" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false">' + esc(A.answer) + '</textarea>'
          + '<div class="row"><button type="button" class="btn" id="rnext">המשך ←</button></div><button type="button" class="btn quiet" id="rskip" style="margin-top:10px">לא יודע</button></div>';
      }
      ctx.render(h);
      on('aexit', close); on('ago', function () { A.phase = 'ask'; ctx.draw(); focus('rans2'); });
      on('rgo', function () { A = null; ctx.trainRoots(); }); wireEnd();
      on('rskip', function () { answerRoot(''); });
      var ta = $('rans2'), nx = $('rnext');
      if (ta) {
        ta.oninput = function () { A.answer = ta.value; nx.disabled = !ta.value.trim(); }; ta.oninput();
        var go = function () { if (ta.value.trim()) answerRoot(ta.value); };
        ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } }; nx.onclick = go;
      }
    }

    // ---------- הכתבה ----------
    function dictItems() { return P.speech.hasEnglish() ? EB.dictationItems(ctx.topics(), ctx.state().attempts, ctx.state().extra, 4) : []; }
    function startDict() {
      var items = dictItems(); if (!items.length) return;
      A = { type: 'dict', items: items, i: 0, tries: 0, answer: '', phase: 'ask', res: null, results: [] };
      ctx.draw(); root.scrollTo(0, 0); speak(false); focus('dans');
    }
    function diff(d, hint) {
      return '<div class="diff" dir="ltr" lang="en">' + d.ops.map(function (o) {
        if (o.op === 'same') return esc(o.text);
        if (hint) return o.op === 'del' ? '<span class="hint">' + esc(o.text) + '</span>' : '<span class="gap" aria-label="חסרה כאן מילה">‸</span>';
        return '<span class="' + o.op + '">' + esc(o.text) + '</span>';
      }).join(' ') + '</div>';
    }
    function drawDict() {
      var h = top('הכתבה');
      if (A.phase === 'end') {
        var ok = A.results.filter(Boolean).length;
        h += '<div class="card"><h2 style="margin-top:0">סיכום</h2><p class="big">' + ok + ' מתוך ' + A.results.length + ' משפטים מדויקים</p>'
          + '<p class="muted">באנגלית מהירה המילים הקטנות (<bdi dir="ltr">the, a, have, to</bdi>) כמעט נבלעות. ההכתבה מאמנת את האוזן לשמוע אותן.</p>' + endButtons() + '</div>';
        ctx.render(h); on('aexit', close); wireEnd(); return;
      }
      var ex = A.items[A.i].ex, answering = A.phase !== 'shown';
      h += bar(A.i, A.items.length, 'משפט') + '<div class="card"><p class="prompt">מקשיבים וכותבים את המשפט</p>'
        + '<div class="listen"><button type="button" class="btn" id="play">להשמיע שוב</button><button type="button" class="btn sec" id="slow">לאט</button></div>'
        + '<label class="small muted" for="dans">מה שמעת?</label>'
        + '<textarea id="dans" dir="ltr" lang="en" rows="2" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false"' + (answering ? '' : ' disabled') + '>' + esc(A.answer) + '</textarea>';
      if (answering) h += '<div class="row"><button type="button" class="btn" id="dcheck">בדיקה</button></div>';
      if (A.phase === 'retry') h += '<div class="fb warn"><h3>' + A.res.right + ' מתוך ' + A.res.total + ' מילים</h3>' + diff(A.res.diff, true)
        + '<p class="small" style="margin:0">הסימון מראה איפה. אפשר להקשיב שוב לאט, לתקן וללחוץ "בדיקה".</p></div>';
      if (A.phase === 'shown') h += '<div class="fb ' + (A.res.ok ? 'ok' : 'warn') + '"><h3>' + (A.res.ok ? '✓ מדויק!' : 'המשפט המלא') + '</h3>'
        + (A.res.ok ? '' : diff(A.res.diff, false)) + '<div class="model">' + en(ex.modelAnswer) + '</div></div>'
        + '<div class="row"><button type="button" class="btn" id="dnext">' + (A.i + 1 < A.items.length ? 'המשך ←' : 'לסיכום ←') + '</button></div>';
      h += '</div>' + (A.i === 0 && A.phase === 'ask' ? '<button type="button" class="btn quiet" id="noear">לא יכול להאזין עכשיו</button>' : '');
      ctx.render(h);
      on('aexit', function () { if (A.results.length) finishDict(true); else close(); });
      on('play', function () { speak(false); }); on('slow', function () { speak(true); });
      on('noear', function () { ctx.state().skipListen = EB.dayKey(ctx.now()); ctx.save(); close(); });
      var ta = $('dans'), chk = $('dcheck');
      var go = function () {
        if (!A.answer.trim() || A.phase === 'shown') return;
        A.tries++; A.res = EB.dictationCheck(A.answer, ex.modelAnswer);
        if (A.res.ok || A.tries >= 2) { A.phase = 'shown'; A.results.push(A.res.ok); ctx.feedback(A.res.ok, A.tries === 1); } else A.phase = 'retry';
        ctx.draw(); say(); focus(A.phase === 'shown' ? 'dnext' : 'dans');
      };
      if (chk) {
        ta.oninput = function () { A.answer = ta.value; chk.disabled = !ta.value.trim(); }; ta.oninput();
        ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } };
        chk.onclick = go;
      }
      on('dnext', function () {
        if (A.i + 1 >= A.items.length) return finishDict(false);
        A.i++; A.tries = 0; A.answer = ''; A.res = null; A.phase = 'ask'; ctx.draw(); root.scrollTo(0, 0); speak(false); focus('dans');
      });
    }
    function finishDict(exit) {
      record({ kind: 'dict', ids: A.items.slice(0, A.results.length).map(function (x) { return x.ex.id; }), correct: A.results.filter(Boolean).length, total: A.results.length });
      if (exit) return close();
      A.phase = 'end'; ctx.draw(); root.scrollTo(0, 0);
    }

    // ---------- דיבור ----------
    function sayItems() { return P.listen && P.listen.available && P.speech.hasEnglish() ? EB.dictationItems(ctx.topics(), ctx.state().attempts, ctx.state().extra, 4, 'say') : []; }
    function startSay() {
      var items = sayItems(); if (!items.length) return;
      A = { type: 'say', items: items, i: 0, tries: 0, phase: ctx.state().micOk ? 'ask' : 'intro', res: null, err: '', on: false, results: [] };
      ctx.draw(); root.scrollTo(0, 0); if (A.phase === 'ask') speak(false);
    }
    var MIC_ERR = {
      denied: 'אין לדפדפן הרשאה למיקרופון. אפשר לאשר אותה בהגדרות האתר, או לעבור לתרגול אחר.',
      silent: 'לא נקלט דיבור. מקרבים את הטלפון ומנסים שוב.',
      failed: 'התמלול לא זמין כרגע. הוא דורש אינטרנט, ולפעמים הוא לא עובד באפליקציה מותקנת. אפשר לנסות בדפדפן עצמו.'
    };
    function drawSay() {
      var h = top('לומר בקול');
      if (A.phase === 'intro') {
        ctx.render(h + '<div class="card"><p style="margin-top:0">שומעים משפט שכבר תרגלת, ואומרים אותו מהזיכרון. אחר כך רואים אילו מילים הטלפון קלט.</p>'
          + '<p class="muted small">כדי לתמלל, הדפדפן עשוי לשלוח את ההקלטה לשרתים שלו (Google או Apple). האתר לא שומר הקלטות. זו לא בדיקה של מבטא.</p>'
          + '<button type="button" class="btn" id="micok">מסכים, להתחיל ←</button><button type="button" class="btn quiet" id="micno" style="margin-top:10px">לא עכשיו</button></div>');
        on('aexit', close); on('micno', close);
        on('micok', function () { ctx.state().micOk = true; ctx.save(); A.phase = 'ask'; ctx.draw(); speak(false); focus('mic'); }); return;
      }
      if (A.phase === 'end') {
        var ok = A.results.filter(Boolean).length;
        ctx.render(h + '<div class="card"><h2 style="margin-top:0">סיכום</h2><p class="big">' + ok + ' מתוך ' + A.results.length + ' משפטים נקלטו במלואם</p>'
          + '<p class="muted">לומר משפט שלם מהזיכרון מאמן את הדקדוק להגיע מהר, בלי לתרגם בראש.</p>' + endButtons() + '</div>');
        on('aexit', close); wireEnd(); return;
      }
      var ex = A.items[A.i].ex;
      h += bar(A.i, A.items.length, 'משפט') + '<div class="card"><p class="prompt">מקשיבים, ואז אומרים את המשפט</p>'
        + '<div class="listen"><button type="button" class="btn sec" id="play">להשמיע שוב</button><button type="button" class="btn sec" id="slow">לאט</button></div>';
      if (A.phase !== 'shown') h += '<div class="row"><button type="button" class="btn" id="mic"' + (A.on ? ' disabled' : '') + '>' + (A.on ? 'מקשיב לך…' : A.tries ? 'לנסות שוב' : 'לדבר') + '</button></div>';
      if (A.err) h += '<div class="fb info"><p style="margin:0">' + MIC_ERR[A.err] + '</p></div>';
      if (A.phase === 'retry' && !A.on) h += '<div class="fb warn"><h3>נקלטו ' + A.res.right + ' מתוך ' + A.res.total + ' מילים</h3><p class="small muted" style="margin:0">מה שהטלפון שמע:</p>' + en(A.res.heard)
        + '<p class="small" style="margin:6px 0 0">לפעמים הטעות היא של הטלפון. אפשר להקשיב שוב ולנסות פעם נוספת.</p></div>';
      if (A.phase === 'shown') h += '<div class="fb ' + (A.res && A.res.ok ? 'ok' : 'info') + '"><h3>' + (A.res && A.res.ok ? '✓ כל המילים נקלטו' : 'המשפט המלא') + '</h3>'
        + (A.res && !A.res.ok ? diff(A.res.diff, false) : '') + '<div class="model">' + en(ex.modelAnswer) + '</div></div>'
        + '<div class="row"><button type="button" class="btn" id="snext">' + (A.i + 1 < A.items.length ? 'המשך ←' : 'לסיכום ←') + '</button></div>';
      else if (!A.on) h += '<button type="button" class="btn quiet" id="sshow" style="margin-top:10px">להראות את המשפט</button>';
      ctx.render(h + '</div>');
      on('aexit', function () { if (A.results.length) finishSay(true); else close(); });
      on('play', function () { if (!A.on) speak(false); }); on('slow', function () { if (!A.on) speak(true); });
      on('sshow', function () { shownSay(false); });
      on('mic', function () {
        var mine = A; A.on = true; A.err = '';
        P.listen.once(function (r) {
          if (A !== mine) return; // יצאו מהתרגול בזמן ההקלטה
          A.on = false;
          if (r.error) { A.err = r.error; ctx.draw(); say(); return focus('mic'); }
          A.tries++; A.res = EB.spokenCheck(r.heard, ex.modelAnswer);
          if (A.res.ok || A.tries >= 2) return shownSay(A.res.ok);
          A.phase = 'retry'; ctx.draw(); say(); focus('mic');
        });
        if (A === mine && A.on) ctx.draw();
      });
      on('snext', function () {
        if (A.i + 1 >= A.items.length) return finishSay(false);
        A.i++; A.tries = 0; A.res = null; A.err = ''; A.phase = 'ask'; ctx.draw(); root.scrollTo(0, 0); speak(false); focus('mic');
      });
    }
    /* תמלול הוא לא מבחן: ניצוץ רק על הצלחה, ובלי "טעות" במחברת */
    function shownSay(ok) {
      A.phase = 'shown'; A.err = ''; A.results.push(ok); if (ok) ctx.feedback(true, A.tries === 1);
      ctx.draw(); say(); focus('snext');
    }
    function finishSay(exit) {
      record({ kind: 'say', ids: A.items.slice(0, A.results.length).map(function (x) { return x.ex.id; }), correct: A.results.filter(Boolean).length, total: A.results.length });
      if (exit) return close();
      A.phase = 'end'; ctx.draw(); root.scrollTo(0, 0);
    }

    // ---------- העט האדום אצלך ----------
    function startEditor() {
      var p = EB.nextPassage(ctx.passages(), ctx.state().extra); if (!p) return;
      A = { type: 'editor', p: p, fixed: {}, meta: {}, sel: null, answer: '', msg: '', phase: 'find', pick: null };
      ctx.draw(); root.scrollTo(0, 0);
    }
    function fixOf(n) { return A.p.fixes.filter(function (f) { return f.n === n; })[0]; }
    function doneCount() { return Object.keys(A.fixed).length; }
    /* כל מילה ניתנת ללחיצה, וגם ביטוי שגוי שלם הוא יחידה אחת, בלי הבדל במראה עד שלוחצים */
    function passageHtml() {
      return '<div class="passage" dir="ltr" lang="en">' + EB.passageParts(A.p).map(function (x) {
        if (x.t === 'text') return x.s.split(/(\s+)/).map(function (w) {
          if (!w) return ''; if (/^\s+$/.test(w)) return w.indexOf('\n') >= 0 ? '<br>' : ' ';
          return /[A-Za-z0-9]/.test(w) ? '<span class="w" data-w="0">' + esc(w) + '</span>' : esc(w);
        }).join('');
        var f = fixOf(x.n);
        if (A.fixed[x.n]) return '<span class="done' + (A.fresh === x.n ? ' fresh' : '') + '"><span class="del">' + esc(f.wrong) + '</span> <span class="ins">' + esc(f.right) + '</span></span>';
        return '<span class="w' + (A.sel === x.n ? ' sel' : '') + '" data-w="' + x.n + '">' + esc(f.wrong) + '</span>';
      }).join('') + '</div>';
    }
    function drawEditor() {
      var p = A.p, n = p.fixes.length, h = top('העט האדום אצלך');
      if (A.phase === 'end') {
        var self = p.fixes.filter(function (f) { return A.fixed[f.n] === 'self'; }).length;
        h += '<div class="card"><h2 style="margin-top:0">סיכום</h2><p class="big">' + self + ' מתוך ' + n + ' טעויות תיקנת לבד</p>'
          + '<p class="muted small" style="margin-bottom:4px">הטקסט המתוקן:</p><div class="model"><div class="passage plain" dir="ltr" lang="en">' + esc(EB.correctedText(p)).replace(/\n/g, '<br>') + '</div></div>'
          + (P.speech.available ? '<button type="button" class="btn quiet" id="readall">להקשיב לטקסט</button>' : '') + endButtons() + '</div>';
        ctx.render(h); on('aexit', close); wireEnd(); on('readall', function () { P.speech.speak(EB.correctedText(p)); }); return;
      }
      if (A.phase === 'question') {
        var right = A.pick === p.answer;
        h += '<div class="card"><div class="passage plain" dir="ltr" lang="en">' + esc(EB.correctedText(p)).replace(/\n/g, '<br>') + '</div></div><div class="card"><p class="prompt">' + bidi(p.questionHe) + '</p>';
        p.options.forEach(function (o, k) {
          h += '<button type="button" class="opt he' + (A.pick === null ? '' : k === p.answer ? ' right' : k === A.pick ? ' picked' : '') + '" data-o="' + k + '"' + (A.pick === null ? '' : ' disabled') + '>' + bidi(o) + '</button>';
        });
        if (A.pick !== null) h += '<div class="fb ' + (right ? 'ok' : 'warn') + '"><h3>' + (right ? '✓ נכון!' : 'לא בדיוק') + '</h3><p style="margin:0">' + ctx.ruleLine(p.questionWhyHe) + '</p></div><button type="button" class="btn" id="equest">לסיכום ←</button>';
        ctx.render(h + '</div>'); on('aexit', finishEditorExit);
        ctx.app.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { A.pick = +b.dataset.o; ctx.draw(); say(); focus('equest'); }; });
        on('equest', function () { A.phase = 'end'; ctx.draw(); root.scrollTo(0, 0); });
        return;
      }
      var d = doneCount();
      h += '<div class="card"><p class="prompt">' + bidi(p.titleHe) + '</p><p class="muted small" style="margin:0 0 8px">' + bidi(p.introHe) + '</p>'
        + (d < n ? '<p style="margin:0 0 4px"><b>' + (d ? 'נשארו ' + (n - d === 1 ? 'טעות אחת' : (n - d) + ' טעויות') : 'יש בטקסט ' + n + ' טעויות') + '.</b> ' + (A.sel ? '' : 'לוחצים על מילה שגויה.') + '</p>' : '')
        + passageHtml() + '</div><div id="epanel">';
      if (A.sel) {
        var f = fixOf(A.sel);
        h += '<div class="card next k0"><label class="prompt" for="efix">מה צריך להיות במקום ' + en(f.wrong, 'span') + '?</label>'
          + '<textarea id="efix" rows="1" dir="ltr" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' + esc(A.answer) + '</textarea>'
          + (A.msg ? '<div class="fb warn"><p style="margin:0">' + A.msg + '</p></div>' : '')
          + '<div class="row"><button type="button" class="btn" id="echeck">בדיקה</button></div></div>';
      } else {
        if (A.msg) h += '<div class="fb ' + (A.msgOk ? 'ok' : 'info') + '">' + A.msg + '</div>';
        h += d === n ? '<button type="button" class="btn" id="eq">לשאלה על הטקסט ←</button>' : '<button type="button" class="btn quiet" id="ehelp">להראות לי איפה יש טעות</button>';
      }
      ctx.render(h + '</div>');
      on('aexit', finishEditorExit);
      on('eq', function () { A.phase = 'question'; A.msg = ''; ctx.draw(); root.scrollTo(0, 0); });
      on('ehelp', function () { var nx = p.fixes.filter(function (f) { return !A.fixed[f.n]; })[0]; choose(nx.n, true); });
      wireWords(); wireFix();
    }
    /* ניסיונות ועזרה נשמרים לכל טעות, כדי שלחיצה חוזרת או מעבר למילה אחרת לא יאפסו אותם */
    function choose(n, helped) {
      if (A.sel === n) return focus('efix');
      var m = A.meta[n] || (A.meta[n] = { tries: 0, helped: false });
      if (helped) m.helped = true;
      A.sel = n; A.answer = fixOf(n).wrong; A.msg = ''; ctx.draw();
      var ta = $('efix'); if (ta) { ta.focus({ preventScroll: true }); ta.select(); ta.closest('.card').scrollIntoView({ block: 'nearest' }); }
    }
    function wireWords() {
      var ws = Array.prototype.slice.call(ctx.app.querySelectorAll('.w'));
      // מקלדת: עצירת Tab אחת לטקסט, חצים בין המילים, Enter בוחר
      ws.forEach(function (w, i) {
        w.setAttribute('role', 'button'); w.tabIndex = i ? -1 : 0;
        w.onclick = function () {
          var n = +w.dataset.w;
          if (n) return choose(n, false);
          A.sel = null; A.msgOk = false; A.msg = '<bdi dir="ltr" class="en-in">' + esc(w.textContent.replace(/[.,!?;:]+$/, '')) + '</bdi> תקין כאן. ממשיכים לחפש.'; ctx.draw(); say();
          var back = ctx.app.querySelectorAll('.w')[i]; if (back) { ctx.app.querySelectorAll('.w')[0].tabIndex = -1; back.tabIndex = 0; back.focus({ preventScroll: true }); }
        };
        w.onkeydown = function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); w.click(); return; }
          var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
          if (ws[to]) { e.preventDefault(); w.tabIndex = -1; ws[to].tabIndex = 0; ws[to].focus(); }
        };
      });
    }
    function wireFix() {
      var ta = $('efix'); if (!ta) return;
      var go = function () {
        var f = fixOf(A.sel); if (!A.answer.trim()) return;
        var ok = EB.checkFix(A.answer, f), m = A.meta[A.sel]; m.tries++;
        if (!ok && m.tries < 2) {
          A.msg = '<b>עוד לא.</b> רמז: ' + bidi(ctx.tagName(f.topic, f.tag)); ctx.draw(); say(); focus('efix'); return;
        }
        var self = ok && !m.helped;
        A.fixed[f.n] = self ? 'self' : 'help'; A.fresh = f.n; ctx.feedback(ok, self && m.tries === 1);
        A.msgOk = ok; A.msg = '<b>' + (ok ? '✓ ' : 'התיקון: ') + '</b><bdi dir="ltr" class="en-in">' + esc(f.right) + '</bdi><p style="margin:4px 0 0">' + ctx.ruleLine(f.explainHe) + '</p>';
        A.sel = null; ctx.draw(); A.fresh = null; say(); focus(doneCount() === A.p.fixes.length ? 'eq' : 'ehelp');
        if (doneCount() === A.p.fixes.length) saveEditor();
      };
      ta.oninput = function () { A.answer = ta.value; };
      ta.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      on('echeck', go);
    }
    function saveEditor() {
      if (A.saved) return; A.saved = true;
      record({ kind: 'editor', id: A.p.id, correct: A.p.fixes.filter(function (f) { return A.fixed[f.n] === 'self'; }).length, total: A.p.fixes.length });
    }
    function finishEditorExit() { if (A.saved || !doneCount() || root.confirm('לצאת באמצע? הטקסט יחכה לך לפעם הבאה.')) close(); }

    return {
      active: function () { return !!A; },
      draw: function () { return A.type === 'place' ? drawPlacement() : A.type === 'roots' ? drawRoots() : A.type === 'dict' ? drawDict() : A.type === 'say' ? drawSay() : drawEditor(); },
      can: function () { var st = ctx.state(); return { dict: st.skipListen !== EB.dayKey(ctx.now()) && dictItems().length > 0, editor: ctx.passages().length > 0, say: sayItems().length > 0 }; },
      startPlacement: startPlacement, startRoots: startRoots, startDict: startDict, startSay: startSay, startEditor: startEditor
    };
  };
})(window);
