/* דף אחד להורים לכל הכיתות (26/12/2026): מה הילד תרגל במעבדות, אילו טעויות חזרו, ומה עושים איתן בבית.
   הדף רק קורא את מה שהמעבדות כבר שמרו במכשיר הזה (LABINFO, fracLabV1, story1V1), ולא שומר כלום. */
(function () {
  'use strict';
  var D = document, EN = !!(window.TR && TR.en), tr = function (h, e) { return EN ? e : h; }, i0 = EN ? 1 : 0;
  var GR = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳'], COL = ['', '#2E8B57', '#7B4FB5', '#C2571A', '#0F6B8C', '#8E3FA0', '#B4236A'], HOME = ['', 'grade1-learning/', 'grade2-learning/', 'grade3-learning/', 'grade4-learning/', 'grade5-learning/', 'grade6-learning/'];
  /* מה עושים בבית עם כל טעות בשברים. השמות עצמם ב-frac-lab/text.js */
  var FR = {
    addBoth: ['חצי פיצה ועוד חצי פיצה: זה 2/4 או פיצה שלמה?', 'Half a pizza and half a pizza: is it 2/4 or a whole one?'], noExpand: ['מקפלים דף לחצי ואז לרבע, וסופרים את החלקים הצבועים.', 'Fold paper in half, then in quarters, and count the coloured parts.'],
    oneExpand: ['לפני שמחברים, מוודאים ששני המכנים שווים.', 'Before adding, check that both denominators are equal.'], pickDen: ['משווים חתיכה של חצי לחתיכה של רבע: אפשר לספור אותן יחד?', 'Compare a half piece and a quarter piece: can we count them together?'],
    addSame: ['בודקים בציור: 1/2 ו־2/3 צובעים אותו דבר?', 'Check with a drawing: do 1/2 and 2/3 colour the same amount?'], keepTop: ['חותכים כל חתיכה לשתיים, וסופרים מחדש את כל החתיכות.', 'Cut every piece in two and count all the pieces again.'],
    onlyK: ['אחרי שמצאתם פי כמה, אומרים בקול: עכשיו כופלים גם את המונה.', 'After finding the factor, say aloud: now multiply the top too.'], oneSide: ['מה שמחלקים למעלה, מחלקים גם למטה. מסמנים שני חצים.', 'What we divide on top, we divide below. Draw two arrows.'],
    bigDen: ['איפה החתיכה גדולה יותר: עוגה ל־3 ילדים או ל־8?', 'Where is the piece bigger: a cake for 3 children or for 8?'], bigNums: ['משווים לחצי: השבר גדול מחצי או קטן ממנו?', 'Compare with a half: is it more or less?'], gap: ['שואלים כמה גדול החלק החסר, ולא רק כמה חלקים חסרים.', 'Ask how big the missing piece is, not only how many are missing.'],
    same: ['מוצאים בבית שמות שונים לחצי: 2/4, 3/6, 50%.', 'Find different names for a half: 2/4, 3/6, 50%.'], cross: ['כפל שברים: מונה במונה ומכנה במכנה. מציירים חצי של חצי.', 'Multiplying: top by top, bottom by bottom. Draw half of a half.'], keepDen: ['כמה זה חצי של חצי? רבע, ולכן גם המכנה גדל.', 'What is half of a half? A quarter, so the bottom grows too.'],
    addTop: ['אומרים לפני שמתחילים: בכפל כופלים גם למעלה וגם למטה.', 'Say before starting: in multiplication we multiply top and bottom.'], glue: ['שואלים: השבר הזה גדול מ־1 או קטן ממנו?', 'Ask: is this fraction more or less than 1?'], onlyDen: ['קוראים את השבר בקול: כמה חלקים, ומתוך כמה.', 'Read the fraction aloud: how many parts, out of how many.'], onlyTop: ['קוראים את השבר בקול: כמה חלקים, ומתוך כמה.', 'Read the fraction aloud: how many parts, out of how many.'],
    point: ['קו השבר הוא חילוק. מחשבים 1 לחלק ל־2 במחשבון.', 'The fraction line means division. Try 1 divided by 2 on a calculator.'], tenth: ['משתמשים בכסף: 10 אגורות ו־1 אגורה מתוך שקל.', 'Use coins: ten cents and one cent.'], longDec: ['מחירים: מה יקר יותר, 0.5 שקל או 0.35 שקל?', 'Prices: which costs more, 0.5 or 0.35?']
  };
  function load(k) { try { var o = JSON.parse(localStorage.getItem(k)); return o && o.v === 1 ? o : null; } catch (e) { return null; } }
  function sum(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + (+o[k] || 0); }, 0); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function times(n) { return n === 1 ? tr('פעם אחת', 'once') : n + tr(' פעמים', ' times'); }

  /* → {כיתה: [{name, icon, url, got, max, topics, bugs:[{name, tip, n, ok}]}]} */
  function collect() {
    var out = {}, put = function (g, x) { (out[g] = out[g] || []).push(x); }, I = window.LABINFO;
    Object.keys(I).forEach(function (k) {
      var L = I[k], S = load(k); if (!S) return; var st = (S.stars || {})['g' + L.grade] || {}, B = S.bugs || {}, T = Object.keys(L.topics), bugs = Object.keys(B).filter(function (b) { return L.bugs[b] && B[b].n > 0; });
      if (!sum(st) && !bugs.length) return;
      put(L.grade, { name: L.name[i0], icon: L.icon, url: L.url, got: sum(st), max: T.length * 5, topics: T.map(function (t) { return [L.topics[t][i0], +st[t] || 0]; }), bugs: bugs.map(function (b) { return { name: L.bugs[b][i0], tip: L.bugs[b][i0 + 2], n: B[b].n, ok: +B[b].ok || 0 }; }) });
    });
    var F = load('fracLabV1'), N = window.FRTEXT.NAMES; if (F) {
      var B = F.bugs || {}, ids = Object.keys(B).filter(function (b) { return N[b] && B[b].n > 0; }), gs = [4, 5, 6].filter(function (g) { return sum((F.stars || {})['g' + g]); }); if (!gs.length && ids.length) gs = [5];
      gs.forEach(function (g, i) { put(g, { name: tr('מעבדת השברים', 'Fraction lab'), icon: '🍰', url: 'frac-lab/?g=' + g, got: sum((F.stars || {})['g' + g]), max: g === 4 ? 15 : 20, topics: [], bugs: i < gs.length - 1 ? [] : ids.map(function (b) { return { name: N[b][i0], tip: (FR[b] || ['', ''])[i0], n: B[b].n, ok: +B[b].ok || 0 }; }) }); });
    }
    var R = load('story1V1'); if (R && +R.n) { var M = R.miss || {}, w = Object.keys(M).sort(function (a, b) { return M[b] - M[a]; }).slice(0, 5); put(1, { name: tr('הסיפור שלי', 'My story'), icon: '📖', url: 'grade1-learning/', books: +R.n, bugs: w.length ? [{ name: tr('מילים שכדאי לקרוא שוב: ', 'Words to read again: ') + '<bdi lang="he">' + w.map(esc).join(', ') + '</bdi>', tip: tr('כותבים כל מילה על פתק, וקוראים יחד לפני השינה.', 'Write each word on a note and read them together at bedtime.') }] : [] }); }
    return out;
  }
  function bug(b) { return '<li><b>' + b.name + '</b>' + (b.n ? '<small>' + (b.ok >= b.n ? '✅ ' : '') + tr('קרה ', 'Happened ') + times(b.n) + (b.ok ? tr('. אחר כך פתרו נכון שאלה דומה ', '. A similar question was then solved ') + times(b.ok) : tr('. עוד לא נפתרה שאלה דומה', '. No similar question solved yet')) + '.</small>' : '') + (b.tip ? '<p>🏡 ' + b.tip + '</p>' : '') + '</li>'; }
  function card(x) {
    var L = x.bugs.slice().sort(function (a, b) { return (b.n - b.ok) - (a.n - a.ok) || b.n - a.n; }), top = L.slice(0, 3), more = L.slice(3);
    return '<article><header><i aria-hidden="true">' + x.icon + '</i><h3>' + x.name + '</h3><span>' + (x.books ? (x.books === 1 ? tr('סיפור אחד', '1 story') : x.books + tr(' סיפורים', ' stories')) : '<bdi dir="ltr">⭐ ' + x.got + '/' + x.max + '</bdi>') + '</span></header>' +
      (x.topics && x.topics.length ? '<ul class="tp">' + x.topics.map(function (t) { return '<li><span>' + t[0] + '</span><meter min="0" max="5" value="' + t[1] + '">' + t[1] + '/5</meter></li>'; }).join('') + '</ul>' : '') +
      (L.length ? '<ul class="bg">' + top.map(bug).join('') + '</ul>' + (more.length ? '<details><summary>' + tr(more.length === 1 ? 'עוד טעות אחת' : 'עוד ' + more.length + ' טעויות', more.length + ' more') + '</summary><ul class="bg">' + more.map(bug).join('') + '</ul></details>' : '') : '<p class="ok">' + tr('אין כרגע טעויות שחזרו.', 'No repeated mistakes right now.') + '</p>') + '<a class="go" href="../' + x.url + '">' + tr('לתרגל', 'Practise') + '</a></article>';
  }
  var data = collect(), has = [1, 2, 3, 4, 5, 6].filter(function (g) { return data[g]; }), no = [1, 2, 3, 4, 5, 6].filter(function (g) { return !data[g]; });
  D.getElementById('app').innerHTML = '<header class="top"><a href="../" aria-label="' + tr('חזרה', 'Back') + '">🏠</a><h1>' + tr('להורים', 'For parents') + '</h1></header><p class="lead">' + (has.length ? tr('אלה הטעויות שחזרו במעבדות, ומה אפשר לעשות בבית.', 'These are the mistakes that came back in the labs, and what to do at home.') : tr('עוד אין מה להציג. כשילד מתרגל באחת המעבדות, כאן רואים מה הולך טוב ואילו טעויות חוזרות.', 'Nothing to show yet. Once a child practises in a lab, you will see here what goes well and which mistakes come back.')) + '</p>' +
    has.map(function (g) { return '<section style="--c:' + COL[g] + '"><h2>' + tr('כיתה ' + GR[g], 'Grade ' + g) + '</h2><div>' + data[g].map(card).join('') + '</div></section>'; }).join('') +
    (no.length ? '<section class="none"><h2>' + (has.length ? tr('עוד לא התחילו', 'Not started yet') : tr('מאיפה מתחילים?', 'Where to start?')) + '</h2><nav>' + no.map(function (g) { return '<a style="--c:' + COL[g] + '" href="../' + HOME[g] + '">' + tr('כיתה ' + GR[g], 'Grade ' + g) + '</a>'; }).join('') + '</nav></section>' : '') + '<p class="foot">' + tr('הנתונים הם מהמכשיר הזה. כדי לראות אותם גם במכשיר אחר, מפעילים שמירה בענן בדף הראשי. אם כמה ילדים משתמשים באותו מכשיר ובאותה כיתה, הנתונים שלהם מופיעים יחד.', 'The data comes from this device. To see it on another one, turn on cloud saving on the main page. If several children use the same device and grade, their data appears together.') + '</p>';
  D.title = tr('להורים', 'For parents');
})();
