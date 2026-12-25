/* English Boost — מנוע הבדיקה וההתאמה לרמה (17/11/2026).
   הועבר מאפליקציית EnglishCoach (AnswerChecker.swift + Planner.swift), באותם כללים בדיוק.
   אין כאן ממשק: הדף (index.html) קורא לפונקציות, והבדיקות (test/engine.test.js) רצות ב-node.
   כל כללי ההתאמה לרמה נמצאים רק כאן. */
(function (root) {
  'use strict';
  var DAY = 86400000;

  // ---------- זמן ----------
  function startOfDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function addDays(n, t) { var d = new Date(startOfDay(t)); d.setDate(d.getDate() + n); return d.getTime(); }
  function daysBetween(a, b) { return Math.round((startOfDay(b) - startOfDay(a)) / DAY); }
  function dayKey(t) {
    var d = new Date(t);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ---------- בודק תשובות ----------
  /* נרמול: אותיות קטנות, גרש מעוגל → רגיל, קיצורים נפתחים, בלי פסיקים, רווח אחד, בלי פיסוק בסוף. */
  function normalize(s) {
    var t = String(s || '').toLowerCase();
    t = t.replace(/[’‘`´׳]/g, "'");
    // הקלדה בטלפון: גרש חסר, מירכאות מסביב, מקף או נקודה-פסיק באמצע. אלה לא טעויות דקדוק (24/12/2026, רק באתר)
    t = t.replace(/["“”״]/g, '').replace(/(\w)(?:\s+[-–—]+\s+|\s*[;–—]\s*)(?=\w)/g, '$1 ').replace(/[\u2600-\u27BF\uFE0F]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ');
    t = t.replace(/\b(do|does|did|is|are|was|were|have|has|had|wo|ca|could|should|would|must)nt\b/g, "$1n't")
      .replace(/\bim\b/g, "i'm").replace(/\bive\b/g, "i've").replace(/\b(you|we|they)(re|ve)\b/g, function (m, a, b) { return m === 'were' ? m : a + "'" + b; })
      .replace(/\bcan not\b/g, 'cannot');
    t = t.split("won't").join('will not').split("can't").join('cannot');
    t = t.split("n't").join(' not');
    t = t.split("'ve").join(' have').split("'m").join(' am').split("'re").join(' are').split("'ll").join(' will');
    t = t.split(',').join('');
    t = t.replace(/\s+/g, ' ').replace(/^ +| +$/g, '');
    t = t.replace(/[.!?]+$/, '').replace(/^ +| +$/g, '');
    return t;
  }
  var reCache = {};
  function re(p) { if (!(p in reCache)) { try { reCache[p] = new RegExp(p); } catch (e) { reCache[p] = null; } } return reCache[p]; }
  /* accept: התאמה לתשובה כולה. errors: מספיק שהדפוס מופיע בתוכה. */
  function check(answer, ex) {
    var n = normalize(answer);
    if (!n) return { kind: 'unknown' };
    for (var i = 0; i < ex.accept.length; i++) {
      var r = re('^(?:' + ex.accept[i] + ')$');
      if (r && r.test(n)) return { kind: 'correct' };
    }
    var errs = ex.errors || [];
    for (var j = 0; j < errs.length; j++) {
      var r2 = re(errs[j].pattern);
      if (r2 && r2.test(n)) return { kind: 'error', tag: errs[j].tag, explainHe: errs[j].explainHe, hintHe: errs[j].hintHe || null };
    }
    return { kind: 'unknown' };
  }

  // ---------- התאמה לרמה ----------
  var INTERVALS = [0, 1, 3, 7, 14, 30];   // ימים עד החזרה, לפי קופסת לייטנר 1…5
  var SESSION_SIZE = 5, MAX_TASKS = 3;
  var STATE_HE = { 'new': 'חדש', learning: 'בלמידה', practicing: 'בתרגול', mastered: 'שולט' };

  function isCorrect(a) { return a.outcome === 'correct' || a.outcome === 'selfCorrect'; }
  function byDate(a, b) { return a.date - b.date; }
  function newProgress() { return { state: 'new', box: 0, nextDue: 0, last: null }; }

  function passed(d) { return d <= 0 ? 'מהיום' : d === 1 ? 'עבר יום אחד' : d === 2 ? 'עברו יומיים' : 'עברו ' + d + ' ימים'; }
  /* תג טעות שהופיע לפחות פעמיים בנושא ב-7 הימים האחרונים. */
  function repeatedErrorTag(topicId, attempts, now) {
    var counts = {};
    attempts.forEach(function (a) {
      if (a.topic !== topicId || !a.tag || daysBetween(a.date, now) >= 7) return;
      counts[a.tag] = (counts[a.tag] || 0) + 1;
    });
    var best = null;
    Object.keys(counts).forEach(function (k) { if (counts[k] >= 2 && (!best || counts[k] > counts[best])) best = k; });
    return best;
  }

  /* מסך היום: (1) טעות חוזרת, (2) חזרות שהגיע זמנן, (3) נושא חדש. עד 3 משימות, לכל אחת סיבה. */
  function todayPlan(topics, progress, attempts, now) {
    var items = [];
    topics.forEach(function (t) {
      var p = progress[t.id];
      if (!p || p.state === 'new' || p.nextDue > now) return;
      var tag = repeatedErrorTag(t.id, attempts, now);
      if (tag) {
        items.push({ topic: t, kind: 0, focusTag: tag,
          reasonHe: 'טעות חוזרת: ' + (t.tags[tag] || tag) + '. נתרגל את זה במשפטים אחרים.' });
      } else {
        var days = p.last ? daysBetween(p.last, now) : 0;
        items.push({ topic: t, kind: 1, focusTag: null,
          reasonHe: p.state === 'mastered'
            ? 'בדיקת שימור: ' + passed(days) + ' מאז הפעם האחרונה.'
            : 'הגיע זמן חזרה (מצב: ' + STATE_HE[p.state] + ', ' + passed(days) + ').' });
      }
    });
    items.sort(function (a, b) { return a.kind !== b.kind ? a.kind - b.kind : progress[a.topic.id].nextDue - progress[b.topic.id].nextDue; });
    if (items.length < MAX_TASKS) {
      var next = topics.find(function (t) { return !progress[t.id] || progress[t.id].state === 'new'; });
      if (next) items.push({ topic: next, kind: 2, focusTag: null, reasonHe: 'נושא חדש: ' + next.summaryHe + '.' });
    }
    return items.slice(0, MAX_TASKS);
  }

  /* קודם תרגילים שלא נראו (משפט חדש בכל פעם). עם תג מיקוד: קודם תרגילים שבודקים את הטעות הזו.
     אחר כך תרגילים שנענו לא נכון, ואחר כך הישנים ביותר. */
  function sessionExercises(topic, attempts, focusTag) {
    var lastResult = {}, lastSeen = {};
    attempts.filter(function (a) { return a.topic === topic.id; }).sort(byDate).forEach(function (a) {
      lastResult[a.ex] = isCorrect(a); lastSeen[a.ex] = a.date;
    });
    function focus(e) { return !!focusTag && (e.errors || []).some(function (x) { return x.tag === focusTag; }); }
    var unseen = topic.exercises.filter(function (e) { return !(e.id in lastResult); })
      .sort(function (a, b) { return (focus(b) ? 1 : 0) - (focus(a) ? 1 : 0); });
    var wrong = topic.exercises.filter(function (e) { return lastResult[e.id] === false; });
    var rest = topic.exercises.filter(function (e) { return lastResult[e.id] === true; })
      .sort(function (a, b) { return lastSeen[a.id] - lastSeen[b.id]; });
    var out = [];
    unseen.concat(wrong, rest).forEach(function (e) {
      if (out.length < SESSION_SIZE && !out.some(function (x) { return x.id === e.id; })) out.push(e);
    });
    return out;
  }

  /* אחרי שיעור. כללים:
     - בלמידה: פחות מ-5 תשובות, או דיוק מתחת ל-60%
     - שולט: לפחות 80% ב-10 האחרונות, לפחות 3 תשובות כתובות נכונות, הצלחה ב-2 ימים שונים לפחות,
       משפט חדש שנכתב נכון לפחות יומיים אחרי ההתחלה, ואין טעות חוזרת
     - בתרגול: כל השאר
     חזרות: 80% ומעלה בשיעור מעלה קופסה אחת, אחרת חזרה לקופסה 1 (מחר). טעות חוזרת תמיד מחזירה למחר. */
  function finishSession(p, topicAttempts, sessionResults, now) {
    var sorted = topicAttempts.slice().sort(byDate);
    var last10 = sorted.slice(-10);
    var accuracy = last10.filter(isCorrect).length / Math.max(last10.length, 1);
    var writtenCorrect = sorted.filter(function (a) { return a.prod && isCorrect(a); }).length;
    var days = {}; sorted.filter(isCorrect).forEach(function (a) { days[a.day || dayKey(a.date)] = 1; });
    var correctDays = Object.keys(days).length;
    var first = sorted.length ? sorted[0].date : now;
    var transferLater = sorted.some(function (a) { return a.isNew && a.prod && isCorrect(a) && daysBetween(first, a.date) >= 2; });
    var topicId = sorted.length ? sorted[0].topic : null;
    var repeatedTag = topicId ? repeatedErrorTag(topicId, sorted, now) : null;

    if (sorted.length < 5 || accuracy < 0.6) p.state = 'learning';
    else if (accuracy >= 0.8 && writtenCorrect >= 3 && correctDays >= 2 && transferLater && !repeatedTag) p.state = 'mastered';
    else p.state = 'practicing';

    var sessionCorrect = sessionResults.filter(Boolean).length;
    var sessionAccuracy = sessionCorrect / Math.max(sessionResults.length, 1);
    p.box = (repeatedTag || sessionAccuracy < 0.8) ? 1 : Math.min(p.box + 1, INTERVALS.length - 1);
    p.nextDue = addDays(INTERVALS[Math.max(p.box, 1)], now);
    p.last = now;
    return { correct: sessionCorrect, total: sessionResults.length, state: p.state, nextDue: p.nextDue, repeatedTag: repeatedTag };
  }

  function accuracyLast10(topicId, attempts) {
    var mine = attempts.filter(function (a) { return a.topic === topicId; }).sort(byDate).slice(-10);
    if (!mine.length) return null;
    return mine.filter(isCorrect).length / mine.length;
  }

  /* מחברת טעויות: לכל תרגיל הטעות האחרונה (טעות מזוהה או "טעיתי" בהשוואה עצמית), מהחדשה לישנה.
     resolved = אחרי הטעות הזו היתה תשובה נכונה באותו תרגיל. */
  function mistakeLog(attempts) {
    var sorted = attempts.slice().sort(byDate), last = {}, order = [];
    sorted.forEach(function (a) {
      if (a.outcome === 'error' || a.outcome === 'selfWrong') {
        if (!(a.ex in last)) order.push(a.ex);
        last[a.ex] = { attempt: a, resolved: false };
      } else if (isCorrect(a) && last[a.ex]) {
        last[a.ex].resolved = true;
      }
    });
    return order.map(function (id) { return last[id]; }).sort(function (x, y) { return y.attempt.date - x.attempt.date; });
  }

  // ---------- מחזור החיים של טעות (שלב 2) ----------
  /* טעות = דפוס, לא משפט: מפתח לפי נושא + תג (או לפי תרגיל, כשסימנת "טעיתי" בלי תג).
     open → fixing (תיקנת את אותו משפט) → proving (1–2 הוכחות) → ink (3 הוכחות).
     הוכחה = תשובה נכונה על משפט אחר שבודק את אותה טעות, ביום מאוחר יותר מהטעות, יום אחד נספר פעם אחת.
     (אם אין בתוכן משפט אחר לאותה טעות, אותו משפט ביום אחר נספר.) טעות חדשה מאותו סוג מחזירה ל-open. */
  var PROOFS_NEEDED = 3;
  var CARD_STATES = ['open', 'fixing', 'proving', 'ink'];
  function exIndex(topics) {
    var byEx = {}, byTag = {};
    (topics || []).forEach(function (t) {
      t.exercises.forEach(function (e) {
        byEx[e.id] = { ex: e, topicId: t.id };
        (e.errors || []).forEach(function (er) {
          var k = t.id + '|' + er.tag;
          (byTag[k] = byTag[k] || []).indexOf(e.id) < 0 && byTag[k].push(e.id);
        });
      });
    });
    return { byEx: byEx, byTag: byTag };
  }
  function cardKey(a) { return a.tag ? a.topic + '|' + a.tag : 'ex|' + a.ex; }
  function mistakeCards(attempts, topics, now) {
    var idx = exIndex(topics), cards = {}, order = [];
    attempts.slice().sort(byDate).forEach(function (a) {
      var wrong = a.outcome === 'error' || a.outcome === 'selfWrong';
      if (wrong) {
        var k = cardKey(a), c = cards[k];
        if (!c) { c = cards[k] = { key: k, topicId: a.topic, tag: a.tag || null, wrongCount: 0, firstDate: a.date, history: [] }; order.push(k); }
        c.wrongCount++; c.last = a; c.fixed = !!a.fixed; c.proofDays = []; c.inkDate = null;
        c.history.push({ date: a.date, type: 'wrong' });
        if (a.fixed) c.history.push({ date: a.date, type: 'fixed' });
        return;
      }
      if (!isCorrect(a)) return;
      order.forEach(function (k) {
        var c = cards[k];
        if (c.inkDate) return;
        if (a.ex === c.last.ex && !c.fixed) { c.fixed = true; c.history.push({ date: a.date, type: 'fixed' }); }
        if (daysBetween(c.last.date, a.date) < 1) return;
        var proves;
        if (c.tag) {
          var others = (idx.byTag[c.key] || []).filter(function (id) { return id !== c.last.ex; });
          proves = a.topic === c.topicId && (others.length ? others.indexOf(a.ex) >= 0 : a.ex === c.last.ex);
        } else proves = a.ex === c.last.ex;
        var day = dayKey(a.date);
        if (proves && c.proofDays.indexOf(day) < 0) {
          c.proofDays.push(day); c.history.push({ date: a.date, type: 'proof' });
          if (c.proofDays.length >= PROOFS_NEEDED) { c.inkDate = a.date; c.history.push({ date: a.date, type: 'ink' }); }
        }
      });
    });
    return order.map(function (k) {
      var c = cards[k];
      c.proofs = Math.min(c.proofDays.length, PROOFS_NEEDED);
      c.state = c.inkDate ? 'ink' : c.proofs ? 'proving' : c.fixed ? 'fixing' : 'open';
      c.provedToday = c.proofDays.indexOf(dayKey(now)) >= 0;
      c.wrongToday = daysBetween(c.last.date, now) < 1;
      return c;
    }).sort(function (x, y) {
      return (CARD_STATES.indexOf(x.state) - CARD_STATES.indexOf(y.state)) || (y.last.date - x.last.date);
    });
  }
  /* תרגול מהמחברת: רק מה שיכול להתקדם עכשיו.
     open → אותו משפט (לתקן). fixing/proving → משפט אחר לאותה טעות, ורק אם הטעות לא מהיום ולא הוכחת היום. */
  function mistakePractice(cards, topics, attempts, now, size) {
    size = size || 6;
    var idx = exIndex(topics), lastSeen = {}, today = dayKey(now), out = [], used = {};
    attempts.forEach(function (a) { if (!(a.ex in lastSeen) || a.date > lastSeen[a.ex]) lastSeen[a.ex] = a.date; });
    cards.forEach(function (c) {
      if (out.length >= size || c.state === 'ink') return;
      var pick = null;
      if (c.state === 'open') {
        if (idx.byEx[c.last.ex]) pick = c.last.ex;
      } else if (!c.wrongToday && !c.provedToday) {
        var cands = c.tag ? (idx.byTag[c.key] || []).filter(function (id) { return id !== c.last.ex; }) : [];
        if (!cands.length) cands = [c.last.ex];
        cands = cands.filter(function (id) { return idx.byEx[id] && !used[id]; })
          .sort(function (a, b) { return (lastSeen[a] || 0) - (lastSeen[b] || 0); });
        pick = cands[0] || null;
      }
      if (pick && !used[pick] && !(c.state !== 'open' && lastSeen[pick] && dayKey(lastSeen[pick]) === today && pick === c.last.ex)) {
        used[pick] = 1; out.push({ ex: idx.byEx[pick].ex, topicId: idx.byEx[pick].topicId, card: c.key });
      }
    });
    return out;
  }
  /* השבוע שלי: 7 הימים האחרונים כולל היום. מספרים אמיתיים בלבד (לא מודדים דקות). */
  function weekSummary(attempts, cards, now, extra) {
    var from = addDays(-6, now), days = {}, n = 0, ok = 0, newM = {}, proofs = 0, inked = 0;
    attempts.forEach(function (a) {
      if (a.date < from) return;
      days[dayKey(a.date)] = 1; n++; if (isCorrect(a)) ok++;
    });
    (extra || []).forEach(function (x) { if (x.date >= from) { days[dayKey(x.date)] = 1; n += x.total || 0; ok += x.correct || 0; } });
    cards.forEach(function (c) {
      if (c.firstDate >= from) newM[c.key] = 1;
      c.history.forEach(function (h) { if (h.date >= from) { if (h.type === 'proof') proofs++; if (h.type === 'ink') inked++; } });
    });
    return { days: Object.keys(days).length, answers: n, accuracy: n ? ok / n : null, newMistakes: Object.keys(newM).length, proofs: proofs, inked: inked };
  }

  /* חזרה מעורבת: תרגילים מכמה נושאים שכבר התחילו, לסירוגין, כדי לתרגל לזהות לבד איזה כלל מתאים.
     בכל נושא: קודם תרגילים עם טעות שעוד לא תוקנה, אחר כך הכי ישנים. בלי תרגילים שנענו היום.
     הנושאים לפי מועד החזרה. מחזיר [] אם התחילו פחות משני נושאים. */
  function mixedReview(topics, progress, attempts, now, size) {
    size = size || 6;
    var started = topics.filter(function (t) { return progress[t.id] && progress[t.id].state !== 'new'; })
      .sort(function (a, b) { return progress[a.id].nextDue - progress[b.id].nextDue; });
    if (started.length < 2) return [];
    var open = {};
    mistakeLog(attempts).forEach(function (m) { if (!m.resolved) open[m.attempt.ex] = 1; });
    var lastSeen = {};
    attempts.forEach(function (a) { if (!(a.ex in lastSeen) || a.date > lastSeen[a.ex]) lastSeen[a.ex] = a.date; });
    var queues = started.map(function (t) {
      var seen = t.exercises.filter(function (e) { return e.id in lastSeen && daysBetween(lastSeen[e.id], now) > 0; });
      seen.sort(function (a, b) { return ((open[b.id] ? 1 : 0) - (open[a.id] ? 1 : 0)) || (lastSeen[a.id] - lastSeen[b.id]); });
      return seen.map(function (e) { return { ex: e, topicId: t.id }; });
    });
    var out = [];
    for (var round = 0; out.length < size; round++) {
      var added = false;
      queues.forEach(function (q) { if (q[round] && out.length < size) { out.push(q[round]); added = true; } });
      if (!added) break;
    }
    var topicsIn = {}; out.forEach(function (x) { topicsIn[x.topicId] = 1; });
    return Object.keys(topicsIn).length >= 2 ? out : [];
  }

  function reviewVocab(item, correct, now) {
    item.box = correct ? Math.min(item.box + 1, INTERVALS.length - 1) : 1;
    item.nextDue = addDays(INTERVALS[Math.max(item.box, 1)], now);
  }

  // ---------- השוואה מילה מול מילה (משוב "עט אדום") ----------
  /* wordDiff(answer, targets): בוחר מבין הניסוחים הנכונים (וגרסה עם קיצורים פתוחים) את הקרוב ביותר לתשובה,
     ומחזיר רשימת חלקים { op: 'same' | 'del' | 'ins', text }. del = מילים מהתשובה שצריך להוריד/להחליף, ins = מה שחסר.
     ההשוואה לפי normalize של כל מילה, כך שאותיות גדולות ופיסוק לא נחשבים הבדל. */
  var EXPAND = [[/\bwon['’]t\b/gi, 'will not'], [/\bcan['’]t\b/gi, 'cannot'], [/n['’]t\b/gi, ' not'], [/['’]ve\b/gi, ' have'],
    [/['’]m\b/gi, ' am'], [/['’]re\b/gi, ' are'], [/['’]ll\b/gi, ' will']];
  function expandContractions(s) {
    var t = String(s);
    EXPAND.forEach(function (r) { t = t.replace(r[0], r[1]); });
    return t;
  }
  function words(s) { return String(s).trim().split(/\s+/).filter(Boolean); }
  function wkey(w) { return normalize(w).replace(/[.,!?;:"]+/g, ''); }
  function lcsOps(a, b) {
    var ka = a.map(wkey), kb = b.map(wkey), n = a.length, m = b.length, i, j;
    var L = [];
    for (i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var ops = [];
    i = 0; j = 0;
    while (i < n && j < m) {
      if (ka[i] === kb[j]) { ops.push({ op: 'same', text: b[j] }); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { ops.push({ op: 'del', text: a[i] }); i++; }
      else { ops.push({ op: 'ins', text: b[j] }); j++; }
    }
    for (; i < n; i++) ops.push({ op: 'del', text: a[i] });
    for (; j < m; j++) ops.push({ op: 'ins', text: b[j] });
    return { ops: ops, same: L[0][0] };
  }
  /* isOk (לא חובה): פונקציה שבודקת משפט מלא. הבדל שבו הנוסח של המשתמש, יחד עם שאר המשפט הנכון, עדיין מתקבל
     (למשל in במקום at כשגם in נכון) לא מסומן. כך העט האדום לא מסמן מילה נכונה כטעות. */
  function wordDiff(answer, targets, isOk) {
    var a = words(answer);
    if (!a.length) return { ops: [], target: null, changes: 0 };
    var cands = [];
    (targets || []).forEach(function (t) {
      if (!t) return;
      cands.push(t);
      var e = expandContractions(t);
      if (e !== t) cands.push(e);
    });
    var best = null;
    cands.forEach(function (t) {
      var b = words(t), r = lcsOps(a, b), changes = a.length + b.length - 2 * r.same;
      if (!best || changes < best.changes) best = { ops: merge(r.ops), target: t, changes: changes };
    });
    if (!best) return { ops: [], target: null, changes: 0 };
    if (typeof isOk === 'function') best = forgive(best, isOk);
    return best;
  }
  function tryOk(isOk, sentence) { try { return !!isOk(sentence); } catch (e) { return false; } }
  /* המשפט הנכון, כשבמקום הקבוצה k..end בא הטקסט mid */
  function joinAround(ops, k, end, mid) {
    return ops.map(function (o, i) {
      if (i >= k && i < end) return i === k ? mid : '';
      return o.op === 'del' ? '' : o.text;
    }).filter(Boolean).join(' ');
  }
  function forgive(d, isOk) {
    var ops = d.ops.slice(), k = 0;
    while (k < ops.length) {
      if (ops[k].op === 'same') { k++; continue; }
      var end = k; while (end < ops.length && ops[end].op !== 'same') end++;
      var mine = ops.slice(k, end).filter(function (o) { return o.op === 'del'; }).map(function (o) { return o.text; }).join(' ');
      var sentence = ops.map(function (o, i) {
        if (i >= k && i < end) return i === k ? mine : '';
        return o.op === 'del' ? '' : o.text;
      }).filter(Boolean).join(' ');
      if (tryOk(isOk, sentence)) { ops.splice(k, end - k, mine ? { op: 'same', text: mine } : null); ops = ops.filter(Boolean); continue; }
      // אחרת: אולי רק הקצה של הקבוצה נכון (work in → have worked at: ה-in נכון)
      var D = words(mine), I = words(ops.slice(k, end).filter(function (o) { return o.op === 'ins'; }).map(function (o) { return o.text; }).join(' '));
      var split = null;
      for (var t = Math.min(D.length, I.length); t >= 1 && !split; t--) {
        var suf = { del: D.slice(0, D.length - t), ins: I.slice(0, I.length - t), same: D.slice(D.length - t), at: 'end' };
        var pre = { del: D.slice(t), ins: I.slice(t), same: D.slice(0, t), at: 'start' };
        [suf, pre].forEach(function (c) {
          if (split || (!c.del.length && !c.ins.length)) return;
          var mid = c.at === 'end' ? c.ins.concat(c.same) : c.same.concat(c.ins);
          if (tryOk(isOk, joinAround(ops, k, end, mid.join(' ')))) split = c;
        });
      }
      if (split) {
        var rep = [];
        if (split.at === 'start') rep.push({ op: 'same', text: split.same.join(' ') });
        if (split.del.length) rep.push({ op: 'del', text: split.del.join(' ') });
        if (split.ins.length) rep.push({ op: 'ins', text: split.ins.join(' ') });
        if (split.at === 'end') rep.push({ op: 'same', text: split.same.join(' ') });
        ops.splice.apply(ops, [k, end - k].concat(rep));
      }
      k = end + (split ? 1 : 0);
      while (k < ops.length && ops[k].op !== 'same') k++;
    }
    var changes = 0;
    ops.forEach(function (o) { if (o.op !== 'same') changes += words(o.text).length; });
    return { ops: merge(ops), target: d.target, changes: changes };
  }
  /* מאחד חלקים רצופים מאותו סוג ומציב מחיקה לפני הוספה, כדי שיוצג "~~work~~ have worked" */
  function merge(ops) {
    var out = [];
    ops.forEach(function (o) {
      var last = out[out.length - 1];
      if (last && last.op === o.op) last.text += ' ' + o.text;
      else out.push({ op: o.op, text: o.text });
    });
    for (var k = 1; k < out.length; k++) {
      if (out[k].op === 'del' && out[k - 1].op === 'ins') { var x = out[k]; out[k] = out[k - 1]; out[k - 1] = x; }
    }
    return out;
  }

  // ---------- בדיקת פתיחה: מאיפה מתחילים (24/12/2026) ----------
  /* שאלת בחירה אחת לכל נושא (diag:true, ואם אין: הראשונה מסוג choose). בלי משוב תוך כדי. */
  function diagExercise(topic) {
    var ch = topic.exercises.filter(function (e) { return e.type === 'choose'; });
    return ch.filter(function (e) { return e.diag; })[0] || ch[0] || null;
  }
  function placementItems(topics) {
    return topics.map(function (t) { return { ex: diagExercise(t), topicId: t.id }; }).filter(function (x) { return x.ex; });
  }
  /* results: { topicId: true/false }. נושא שנענה לא נכון (או "לא יודע") מגיע קודם, ובתוך כל קבוצה הסדר הרגיל.
     זו רק עדיפות ללימוד: שאלה אחת לא מוכיחה שליטה, ולכן אף נושא לא מסומן "שולט". */
  function orderTopics(topics, placement) {
    var r = placement && placement.results;
    if (!r) return topics.slice();
    function rank(t) { return r[t.id] === false ? 0 : r[t.id] === true ? 2 : 1; }
    return topics.map(function (t, i) { return { t: t, i: i }; })
      .sort(function (a, b) { return rank(a.t) - rank(b.t) || a.i - b.i; }).map(function (x) { return x.t; });
  }

  // ---------- הכתבה: שומעים משפט וכותבים אותו ----------
  var NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  /* מה שנשמע אותו דבר נחשב אותו דבר: he's = he is, 3 = three, בלי פיסוק ובלי אותיות גדולות. */
  function soundKey(s) {
    var t = normalize(s).replace(/[.!?;:"“”()]/g, ' ').replace(/-/g, ' ');
    t = t.replace(/\b(he|she|it|that|what|where|who|there|here|everything|everyone)'s (been|got|had|gone|done)\b/g, '$1 has $2')
      .replace(/\b(he|she|it|that|what|where|who|there|here|everything|everyone)'s\b/g, '$1 is')
      .replace(/\b(i|you|he|she|it|we|they)'d (been|had|gone|done|better)\b/g, '$1 had $2').replace(/\b(i|you|he|she|it|we|they)'d\b/g, '$1 would').replace(/\bcan not\b/g, 'cannot')
      .replace(/\bokay\b/g, 'ok');
    t = t.replace(/\b\d+\b/g, function (d) { return NUMS[+d] || d; });
    return t.replace(/\s+/g, ' ').trim();
  }
  function dictationCheck(answer, target) {
    if (soundKey(answer) === soundKey(target)) return { ok: true, right: words(target).length, total: words(target).length, diff: { ops: [{ op: 'same', text: target }], changes: 0 } };
    var d = wordDiff(answer, [target], function (x) { return soundKey(x) === soundKey(target); });
    var total = 0, right = 0;
    d.ops.forEach(function (o) { var n = words(o.text).length; if (o.op === 'same') { right += n; total += n; } else if (o.op === 'ins') total += n; });
    return { ok: false, right: right, total: total, diff: d };
  }
  /* משפטים מתרגילים שכבר נענו (הדקדוק מוכר, ההאזנה חדשה). קודם מה שעוד לא הוכתב, אחר כך הישן ביותר. קצר לפני ארוך. */
  function dictationItems(topics, attempts, extra, size, kind) {
    size = size || 4;
    var seen = {}, last = {}, used = {}, out = [];
    attempts.forEach(function (a) { seen[a.ex] = 1; });
    (extra || []).forEach(function (x) { if (x.kind === (kind || 'dict')) (x.ids || []).forEach(function (id) { last[id] = Math.max(last[id] || 0, x.date); }); });
    var pool = [];
    topics.forEach(function (t) {
      t.exercises.forEach(function (e, i) {
        var n = words(e.modelAnswer).length, k = soundKey(e.modelAnswer);
        if (!seen[e.id] || n < 3 || n > 12 || used[k]) return;
        used[k] = 1; pool.push({ ex: e, topicId: t.id, n: n, i: i });
      });
    });
    pool.sort(function (a, b) { return (last[a.ex.id] || 0) - (last[b.ex.id] || 0) || a.i - b.i || a.n - b.n; });
    out = pool.slice(0, size).sort(function (a, b) { return a.n - b.n; });
    return out.length >= Math.min(3, size) ? out : [];
  }

  // ---------- העט האדום אצלך: מציאת טעויות בטקסט ----------
  /* מפרק טקסט עם [[n]] לחלקים: { t:'text', s } או { t:'fix', n }. */
  function passageParts(p) {
    var out = [], last = 0;
    p.text.replace(/\[\[(\d+)\]\]/g, function (m, n, off) {
      if (off > last) out.push({ t: 'text', s: p.text.slice(last, off) });
      out.push({ t: 'fix', n: +n }); last = off + m.length; return m;
    });
    if (last < p.text.length) out.push({ t: 'text', s: p.text.slice(last) });
    return out;
  }
  function correctedText(p) {
    return passageParts(p).map(function (x) { return x.t === 'text' ? x.s : p.fixes.filter(function (f) { return f.n === x.n; })[0].right; }).join('');
  }
  function checkFix(answer, fix) {
    var n = normalize(answer);
    if (!n) return false;
    return n === normalize(fix.right) || fix.accept.some(function (a) { var r = re('^(?:' + a + ')$'); return !!r && r.test(n); });
  }
  /* הטקסט הבא: מה שעוד לא נעשה, מהקל לקשה. כשנגמרו: זה שנעשה הכי מזמן. */
  function nextPassage(passages, extra) {
    var last = {};
    (extra || []).forEach(function (x) { if (x.kind === 'editor') last[x.id] = Math.max(last[x.id] || 0, x.date); });
    return passages.slice().sort(function (a, b) { return (last[a.id] || 0) - (last[b.id] || 0) || a.level - b.level || (a.id < b.id ? -1 : 1); })[0] || null;
  }
  /* פעם ביום לכל היותר, משימה אחת מעבר לדקדוק, לסירוגין: טקסט לתיקון, הכתבה או דיבור (מה שלא נעשה הכי הרבה זמן). רק מהיום השני. */
  function skillOfDay(can, attempts, extra, now) {
    var today = dayKey(now);
    if ((extra || []).some(function (x) { return x.day === today; })) return null;
    if (!attempts.some(function (a) { return dayKey(a.date) !== today; })) return null;
    var last = {}, order = ['editor', 'dict', 'say'];
    (extra || []).forEach(function (x) { last[x.kind] = Math.max(last[x.kind] || 0, x.date); });
    return order.filter(function (k) { return can[k]; })
      .sort(function (a, b) { return (last[a] || 0) - (last[b] || 0) || order.indexOf(a) - order.indexOf(b); })[0] || null;
  }

  // ---------- דיבור: שומעים משפט וחוזרים עליו בקול ----------
  /* כמה ניסוחים אפשריים מהתמלול: מספיק שאחד מהם תואם. אחרת מחזירים את הקרוב ביותר. */
  function spokenCheck(heard, target) {
    var best = null;
    (heard || []).forEach(function (h) {
      var r = dictationCheck(h, target); r.heard = h;
      if (!best || (r.ok && !best.ok) || (r.ok === best.ok && r.right > best.right)) best = r;
    });
    return best;
  }

  // ---------- המורה (הדף ב-Claude): מה שולחים ומה מקבלים ----------
  /* עד 8 סוגי טעויות פתוחות, רק אותיות, ספרות ומקפים: kit--art-missing-a-3--sv-does-1. בלי תשובות ובלי פרטים. */
  function teacherCode(cards) {
    var n = {};
    (cards || []).forEach(function (c) { if (c.tag && c.state !== 'ink') n[c.tag] = Math.min(20, (n[c.tag] || 0) + (c.wrongCount || 1)); });
    var ks = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 8);
    return ks.length ? 'kit--' + ks.map(function (k) { return k.toLowerCase().replace(/_/g, '-') + '-' + n[k]; }).join('--') : '';
  }
  /* הקישור חזרה: #from-teacher=<base64url של {t: מזהה הדף, p: [[en, he]]}. משפטים לדוגמה לא מתקבלים, כדי שטקסט אישי לא יגיע לאתר>. קלט מבחוץ: כל שדה נבדק, ו-null אם משהו לא תקין. */
  function readTeacher(hash) {
    var m = /^#from-teacher=([A-Za-z0-9_-]{4,20000})$/.exec(String(hash || '')); if (!m) return null;
    try {
      var bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var d = JSON.parse(new TextDecoder().decode(bytes));
      if (!isObj(d) || !/^[A-Za-z0-9]{10,40}$/.test(d.t)) return null;
      var str = function (x, n) { return typeof x === 'string' ? x.trim().slice(0, n) : ''; };
      var ps = (Array.isArray(d.p) ? d.p : []).slice(0, 20).map(function (p) {
        p = Array.isArray(p) ? p : []; var en = str(p[0], 120); return { en: en, he: str(p[1], 120), context: en };
      }).filter(function (p) { return /[A-Za-z]/.test(p.en) && p.he; });
      return { teacher: d.t, phrases: ps };
    } catch (e) { return null; }
  }
  function newPhrases(phrases, vocab) {
    var have = {}; vocab.forEach(function (v) { have[v.en.toLowerCase()] = 1; });
    return phrases.filter(function (p) { var k = p.en.toLowerCase(); if (have[k]) return false; have[k] = 1; return true; });
  }

  // ---------- נתונים שמורים: גרסה, עדכון וגיבוי ----------
  /* DATA_V עולה בכל שינוי במבנה הנתונים. migrateData לא זורקת ולא מוחקת:
     ok/migrated = אפשר לעבוד; newer = נשמר בגרסה חדשה יותר (במכשיר אחר), לא נוגעים בו; invalid = לא נתונים של הערכה. */
  var DATA_V = 1;
  function emptyData() { return { v: DATA_V, progress: {}, attempts: [], vocab: [], mixedDay: null, extra: [], placement: null }; }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function migrateData(raw) {
    if (raw == null) return { status: 'empty', data: emptyData() };
    if (!isObj(raw)) return { status: 'invalid', data: null };
    var v = raw.v == null ? 0 : raw.v;
    if (typeof v !== 'number' || v < 0 || v !== Math.floor(v)) return { status: 'invalid', data: null };
    if (v > DATA_V) return { status: 'newer', data: null };
    var d = JSON.parse(JSON.stringify(raw));
    // v0 → v1: לפני שהיה מספר גרסה. המבנה זהה, רק משלימים שדות חסרים.
    // (כשיהיה v2: if (d.v === 1) { ...שינוי...; d.v = 2; })
    d.v = DATA_V;
    if (!isObj(d.progress)) d.progress = {};
    if (!Array.isArray(d.attempts)) d.attempts = [];
    if (!Array.isArray(d.vocab)) d.vocab = [];
    if (!('mixedDay' in d)) d.mixedDay = null;
    // נוספו 24/12/2026 בלי להעלות גרסה: שדות רשות, וגרסה ישנה של הדף שומרת אותם כמו שהם
    d.extra = Array.isArray(d.extra) ? d.extra.filter(function (x) { return isObj(x) && typeof x.kind === 'string' && typeof x.date === 'number'; }) : [];
    if (!isObj(d.placement)) d.placement = null;
    delete d.teacher; // הקישור לדף האישי נשמר רק במכשיר, לעולם לא בנתונים שעולים לענן או נכנסים לגיבוי
    d.attempts = d.attempts.filter(function (a) { return isObj(a) && typeof a.ex === 'string' && typeof a.date === 'number'; });
    d.vocab = d.vocab.filter(function (x) { return isObj(x) && typeof x.en === 'string'; });
    return { status: v === DATA_V ? 'ok' : 'migrated', data: d };
  }
  var BACKUP_APP = 'english-boost';
  function makeBackup(data, now) { return JSON.stringify({ app: BACKUP_APP, kind: 'backup', exportedAt: now, data: data }, null, 1); }
  /* קורא קובץ גיבוי. מחזיר { data, exportedAt, counts } או { error } בעברית. מקבל גם נתונים "חשופים" בלי מעטפה. */
  function readBackup(text) {
    var obj;
    try { obj = JSON.parse(String(text)); } catch (e) { return { error: 'הקובץ לא נקרא. צריך לבחור קובץ גיבוי של English Boost (‎.json).' }; }
    var raw = isObj(obj) && obj.app === BACKUP_APP && 'data' in obj ? obj.data : obj;
    if (isObj(obj) && obj.app && obj.app !== BACKUP_APP) return { error: 'זה גיבוי של ערכה אחרת, לא של English Boost.' };
    var m = migrateData(raw);
    if (m.status === 'newer') return { error: 'הגיבוי נשמר בגרסה חדשה יותר של הערכה. רענן את הדף ונסה שוב.' };
    if (m.status === 'invalid' || m.status === 'empty' || !('attempts' in (raw || {}))) return { error: 'בקובץ אין נתונים של English Boost.' };
    return { data: m.data, exportedAt: isObj(obj) && typeof obj.exportedAt === 'number' ? obj.exportedAt : null,
      counts: { attempts: m.data.attempts.length, vocab: m.data.vocab.length, topics: Object.keys(m.data.progress).length } };
  }

  var EB = {
    normalize: normalize, check: check, isCorrect: isCorrect, newProgress: newProgress,
    repeatedErrorTag: repeatedErrorTag, todayPlan: todayPlan, sessionExercises: sessionExercises,
    finishSession: finishSession, accuracyLast10: accuracyLast10, reviewVocab: reviewVocab,
    mistakeLog: mistakeLog, mixedReview: mixedReview,
    mistakeCards: mistakeCards, mistakePractice: mistakePractice, weekSummary: weekSummary, PROOFS_NEEDED: PROOFS_NEEDED,
    wordDiff: wordDiff, expandContractions: expandContractions,
    placementItems: placementItems, orderTopics: orderTopics,
    dictationItems: dictationItems, dictationCheck: dictationCheck,
    passageParts: passageParts, correctedText: correctedText, checkFix: checkFix, nextPassage: nextPassage, skillOfDay: skillOfDay,
    spokenCheck: spokenCheck, teacherCode: teacherCode, readTeacher: readTeacher, newPhrases: newPhrases,
    DATA_V: DATA_V, emptyData: emptyData, migrateData: migrateData, makeBackup: makeBackup, readBackup: readBackup,
    startOfDay: startOfDay, addDays: addDays, daysBetween: daysBetween, dayKey: dayKey,
    INTERVALS: INTERVALS, STATE_HE: STATE_HE, SESSION_SIZE: SESSION_SIZE
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = EB; else root.EB = EB;
})(typeof window !== 'undefined' ? window : this);
