/* תרגול דיבור (25/12/2026): מה המכשיר שמע, מול מה שהיה צריך לומר, ועצה להגייה לדוברי עברית.
   זו בדיקה של "האם הבינו את המילה", לא ציון הגייה. היא לא נספרת בהתקדמות ולא חוסמת.
   פרטיות: ההקשבה כבויה עד שהורה מפעיל אותה במכשיר הזה, וההרשאה לא מסתנכרנת בין מכשירים.
   קודם מנסים זיהוי שנשאר במכשיר (processLocally). רק אם אין כזה, ההורה יכול לאשר זיהוי דרך יצרן הדפדפן.
   SpeechRecognition.available מפיל את הדף בדפדפן שאין בו שירות זיהוי (נראה ב-headless shell), לכן לא קוראים לו
   בטעינה רגילה, ומסמנים 'try' לפני הקריאה: אם הדף נפל, לא מנסים שוב. */
(function (root) {
  'use strict';
  var SR = root.SpeechRecognition || root.webkitSpeechRecognition, KEY = 'cloud.dev.engMic';   /* cloud.* לא עולה לענן */
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  /* מילים שנשמעות זהות: הזיהוי לא יכול לדעת איזו מהן נאמרה */
  var SAME = 'to two too;for four;one won;eight ate;red read;sun son;bee be;eye i;write right;buy by bye;see sea;here hear;their there theyre;no know;new knew;ant aunt;wear where;our hour;would wood;meet meat;tail tale;flower flour;your youre';
  var FULL = { "can't": 'cannot', "won't": 'will not', "don't": 'do not', "doesn't": 'does not', "isn't": 'is not', "aren't": 'are not', "i'm": 'i am', "it's": 'it is', "i've": 'i have', "you're": 'you are', "what's": 'what is', "she's": 'she is', "he's": 'he is', "that's": 'that is', "mustn't": 'must not', "didn't": 'did not', "haven't": 'have not', 'can not': 'cannot' };
  var KIN = {}; SAME.split(';').forEach(function (g, i) { g.split(' ').forEach(function (w) { KIN[w] = i + 1; }); });

  function words(t) {
    var s = String(t || '').toLowerCase().replace(/[’‘`´׳]/g, "'").replace(/\b(1[0-2]|[0-9])\b/g, function (n) { return NUM[+n]; }).replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
    Object.keys(FULL).forEach(function (k) { s = s.replace(new RegExp('\\b' + k + '\\b', 'g'), FULL[k]); });
    return s ? s.split(' ') : [];
  }
  function eq(a, b) { a = a.replace(/'/g, ''); b = b.replace(/'/g, ''); return a === b || !!KIN[a] && KIN[a] === KIN[b]; }
  /* אילו ממילות המשפט נשמעו, לפי הסדר (תת־רצף משותף ארוך) */
  function hits(want, got) {
    var n = want.length, m = got.length, t = [], i, j;
    for (i = n; i >= 0; i--) { t[i] = []; for (j = m; j >= 0; j--) t[i][j] = i === n || j === m ? 0 : eq(want[i], got[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]); }
    var ok = want.map(function () { return false; }); for (i = 0, j = 0; i < n && j < m;) { if (eq(want[i], got[j])) { ok[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; }
    return ok;
  }
  /* alts: כל מה שהזיהוי הציע. לוקחים את ההצעה הקרובה ביותר. other: המילה הדומה שאסור להתבלבל איתה */
  function check(target, alts, other) {
    var want = words(target), best = null;
    (alts || []).forEach(function (a) { var got = words(a), ok = hits(want, got), n = ok.filter(Boolean).length; if (!best || n > best.n) best = { n: n, ok: ok, heard: got.join(' ') }; });
    best = best || { n: 0, ok: want.map(function () { return false; }), heard: '' };
    var miss = want.filter(function (w, i) { return !best.ok[i]; }), mixed = !!other && miss.length > 0 && words(best.heard).some(function (w) { return eq(w, other.toLowerCase()); });
    return { words: want, ok: best.ok, heard: best.heard, miss: miss, all: want.length > 0 && !miss.length, mostly: want.length > 2 && best.n / want.length >= .75, mixed: mixed };
  }
  var TIPS = [
    [/th/, 'th', 'מוציאים קצת את קצה הלשון בין השיניים, ונושפים. לא ס ולא ט.'],
    [/^(w(?!r|ho)|qu)/, 'w', 'מעגלים את השפתיים כמו ב־"אוּ" ואז פותחים. לא ו׳ של "ורד".'],
    [/^v/, 'v', 'השיניים העליונות נוגעות בשפה התחתונה.'],
    [/^w?r/, 'r', 'הלשון מתקפלת קצת אחורה ולא נוגעת בכלום. לא ר׳ מהגרון.'],
    [/^(h(?!our)|who)/, 'h', 'מתחילים בנשיפה ברורה, כמו על חלון.'],
    [/ng$/, 'ng', 'הסוף יוצא מהאף, בלי להוסיף ג׳.'],
    [/^ch|tch|ch$/, 'ch', 'כמו צ׳ בתחילת "צ׳יפס".'],
    [/sh/, 'sh', 'כמו ש׳, עם שפתיים קצת קדימה.'],
    [/ee/, 'ee', 'צליל "אִי" ארוך: מחייכים ומושכים.'],
    [/^[^aeiouw]*i(?!nd|ld|gh|mb)[^aeiourwy]+$/, 'i', 'צליל קצר ורפוי, קצר יותר מ־"אִי".'],
    [/^[^aeiouw]*a[^aeiourwyl]+$/, 'a', 'פותחים פה רחב, בין "אַ" ל־"אֶ".']
  ];
  /* other: בזוג דומה בוחרים את הצליל שמבדיל בין השתיים */
  function tip(word, other) { var w = String(word || '').toLowerCase(); for (var i = 0; i < TIPS.length; i++) if (TIPS[i][0].test(w) && !(other && TIPS[i][0].test(other))) return { s: TIPS[i][1], t: TIPS[i][2] }; return null; }

  /* ---------- המכשיר ---------- */
  var local = '', cur = null;   /* local: מצב חבילת הזיהוי שבמכשיר */
  function canLocal() { return !!SR && typeof SR.available === 'function' && !!SR.prototype && 'processLocally' in SR.prototype; }
  /* ההגדרה: '' כבוי, 'local' במכשיר, '1' דרך יצרן הדפדפן, 'try' בדיקה שלא הסתיימה, 'no' אין זיהוי במכשיר */
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function put(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { } }
  function probe() {
    if (!canLocal()) return Promise.resolve(local = '');
    return SR.available({ langs: ['en-US'], processLocally: true }).then(function (r) { return local = r; }, function () { return local = ''; });
  }
  /* הורה לחץ: בודקים, מורידים חבילה אם צריך, ומפעילים רק אם הקול נשאר במכשיר */
  function enableLocal() {
    put('try');
    return probe().then(function (r) {
      if (r !== 'downloadable' && r !== 'downloading') return r;
      put('');   /* הבדיקה עצמה עברה. הורדה איטית או תקועה: אחרי דקה משחררים, ואפשר ללחוץ שוב */
      return Promise.race([SR.install({ langs: ['en-US'], processLocally: true }).then(probe, probe), new Promise(function (ok) { setTimeout(ok, 60000, 'slow'); })]);
    }).then(function (r) { put(r === 'available' ? 'local' : r === 'slow' || r === 'downloading' ? '' : 'no'); return r; }, function () { put('no'); return ''; });
  }
  /* בטעינה: רק מי שכבר הפעיל זיהוי במכשיר */
  function start() { if (get() !== 'local') return Promise.resolve(''); put('try'); return probe().then(function (r) { put('local'); return r; }); }
  function mayLocal() { return canLocal() && get() === ''; }
  function allowed() { return get() === '1'; }
  function allow(on) { put(on ? '1' : ''); }
  /* 'local' = נשאר במכשיר, 'cloud' = דרך יצרן הדפדפן באישור הורה, '' = לא מקשיבים */
  function mode() { return !SR ? '' : get() === 'local' && local === 'available' ? 'local' : allowed() ? 'cloud' : ''; }
  function stop() { var c = cur; cur = null; if (c) { clearTimeout(c.t); try { c.r.abort(); } catch (e) { } } }
  function finish() { if (cur) try { cur.r.stop(); } catch (e) { } }
  /* done(alts, error): נקרא פעם אחת, אלא אם עצרו עם stop */
  function listen(done) {
    stop(); var m = mode(); if (!m) return false;
    var r, me, alts = [], err = '';
    function end() { if (cur !== me) return; cur = null; clearTimeout(me.t); try { r.abort(); } catch (e) { } done(alts, alts.length ? '' : err || 'no-speech'); }
    try {
      r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.continuous = false; r.maxAlternatives = 5;
      if (m === 'local') r.processLocally = true;
      r.onresult = function (e) { var res = e.results[e.results.length - 1]; for (var i = 0; i < res.length; i++) alts.push(res[i].transcript); };
      r.onerror = function (e) { err = e.error || 'error'; }; r.onend = end;
      me = cur = { r: r, t: setTimeout(function () { try { r.stop(); } catch (e) { } setTimeout(end, 1500); }, 8000) };
      r.start();
    } catch (e) { stop(); return false; }
    return true;
  }

  var api = { words: words, check: check, tip: tip, has: !!SR, start: start, enableLocal: enableLocal, mayLocal: mayLocal, mode: mode, allowed: allowed, allow: allow, listen: listen, stop: stop, finish: finish };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.ENGS = api;
})(typeof window === 'object' ? window : globalThis);
