/* "מה הטעות שלי?" ורמזים בשלבים, לכל הכיתות (27/12/2026). כתוב מראש ורץ במכשיר: בלי שרת ובלי מודל.
   נטען רק אחרי הטעות הראשונה (Play.help ב-play.js), כדי שהדפים לא יהיו כבדים יותר.
   · HINT.find(text, pick, ans) → {k, t} או null. מזהה רק מה שאפשר להוכיח מהמספרים: מחשב מה יוצא מכל טעות נפוצה ומשווה למה שהילד בחר.
     שתי טעויות שונות נותנות אותה תשובה? לא מנחשים. HINT.fact: מה שרואים בוודאות (ספרות שהתחלפו, הפרש של 1).
   · HINT.mount(host, o): הכפתורים. שלב 1 מה הטעות או הצעד הראשון, שלב 2 רמז, שלב 3 דוגמה דומה פתורה או תשובה אחת פחות. התשובה עצמה לא נאמרת.
     o = {text, pick, ans, found (זיהוי מוכן), hint, art (html), example() → {q, steps}, out() → מוריד תשובה שגויה ומחזיר true, read (יש קטע), lang, say(טקסט)}
   בדיקה: node --test shared/test/hint.test.js, ועל כל השאלות באתר: node tools/hint_audit.cjs */
(function (G) {
  'use strict';
  function plain(s) {
    return String(s === undefined || s === null ? '' : s).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<sup>([^<]*)<\/sup>⁄<sub>([^<]*)<\/sub>/g, ' $1/$2 ')
      .replace(/<span class="frac"><span class="top">([^<]*)<\/span><span class="bot">([^<]*)<\/span><\/span>/g, ' $1/$2 ')
      .replace(/<\/?(?:br|div|p|li|ul|ol|tr|td|th|table)\b[^>]*>/g, ' ; ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/[\u2066-\u2069\u200e\u200f]/g, '')
      .replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/[−–]/g, '-').replace(/\s+/g, ' ').trim();
  }
  var N = '(?:\\d+ \\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?)';
  function val(s) {
    var m; s = String(s).trim();
    if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(s))) return +m[1] + m[2] / m[3];
    if ((m = /^(\d+)\/(\d+)$/.exec(s))) return m[1] / m[2];
    return /^\d+(\.\d+)?$/.test(s) ? +s : null;
  }
  /* תשובה שהיא מספר אחד, אולי עם יחידה: "35 ס״מ" */
  function num(s) { var m = new RegExp('^[^\\d+×÷=<>-]{0,3}(' + N + ')\\s*(?:%|°|[^\\d+×÷=<>/.-]{0,22})$').exec(plain(s)); return m ? { s: m[1], v: val(m[1]) } : null; }
  function eq(a, b) { return a !== null && b !== null && isFinite(a) && Math.abs(a - b) < 1e-9; }

  /* ---------- תרגיל כתוב ---------- */
  function toks(e) { return e.match(new RegExp(N + '|[-+×*÷:()]', 'g')) || []; }
  function calc(t, flat) {           /* flat: משמאל לימין, בלי סדר פעולות */
    var i = 0;
    function atom() { if (t[i] === '(') { i++; var v = sum(); i++; return v; } return val(t[i++]); }
    function ap(a, o, b) { return o === '+' ? a + b : o === '-' ? a - b : o === '×' || o === '*' ? a * b : a / b; }
    function mul() { var a = atom(); while (i < t.length && /[×*÷:]/.test(t[i])) { var o = t[i++]; a = ap(a, o, atom()); } return a; }
    function sum() { var a = flat ? atom() : mul(); while (i < t.length && t[i] !== ')') { var o = t[i++]; a = ap(a, o, flat ? atom() : mul()); } return a; }
    try { var r = sum(); return i >= t.length && isFinite(r) ? r : null; } catch (e) { return null; }
  }
  function expr(text) {
    var re = new RegExp('\\(*' + N + '\\)*(?: ?[-+×*÷:] ?\\(*' + N + '\\)*)+', 'g'), m, best = null;
    while ((m = re.exec(text))) if (!best || m[0].length > best.length) best = m[0];
    return best && toks(best);
  }
  function digitsOp(a, b, f) {       /* חישוב ספרה מול ספרה */
    var x = String(a), y = String(b), o = '', n = Math.max(x.length, y.length); while (x.length < n) x = '0' + x; while (y.length < n) y = '0' + y;
    for (var i = 0; i < n; i++) o += f(+x[i], +y[i]); return +o;
  }
  var int = function (x) { return /^\d+$/.test(x); };
  function fr(s) { var m = /^(\d+)\/(\d+)$/.exec(s); return m ? [+m[1], +m[2]] : int(s) ? [+s, 1] : null; }

  /* כל טעות: [שם, מה יוצא ממנה, עברית, אנגלית]. המשפט תמיד נגמר בשאלה */
  function slips(t, raw) {
    var L = [], a = t[0], o = t[1], b = t[2], A = val(a), B = val(b);
    function add(k, v, h, e) { if (v !== null && isFinite(v)) L.push([k, v, h, e]); }
    if (t.length > 3) {
      add('order', calc(t.filter(function (x) { return x !== '(' && x !== ')'; }), true), 'נראה שחישבתם לפי הסדר, משמאל לימין. מה צריך לחשב קודם?', 'It looks like you worked from left to right. What should be worked out first?');
      if (t.indexOf('(') >= 0) add('brackets', calc(t.filter(function (x) { return x !== '(' && x !== ')'; })), 'נראה שהתעלמתם מהסוגריים. מה יוצא בתוך הסוגריים?', 'It looks like you skipped the brackets. What do you get inside them?');
      return L;
    }
    if (o === '*') o = '×'; if (o === ':') o = '÷';
    var WORD = { '+': ['חיברתם', 'you added'], '-': ['חיסרתם', 'you subtracted'], '×': ['כפלתם', 'you multiplied'], '÷': ['חילקתם', 'you divided'] }, R = { '+': A + B, '-': Math.abs(A - B), '×': A * B, '÷': A / B };
    for (var k in R) if (k !== o) add('op' + k, R[k], 'נראה ש' + WORD[k][0] + '. איזה סימן כתוב בתרגיל?', 'It looks like ' + WORD[k][1] + '. Which sign is in the exercise?');
    if (int(a) && int(b)) {
      if (o === '+') add('carry', digitsOp(a, b, function (x, y) { return (x + y) % 10; }), 'נראה ששכחתם להעביר עשרת. איפה יצא 10 או יותר?', 'It looks like you forgot to carry. Where did you get 10 or more?');
      if (o === '-') {
        add('flip', digitsOp(a, b, function (x, y) { return Math.abs(x - y); }), 'נראה שבכל מקום הורדתם את הספרה הקטנה מהגדולה. מה עושים כשאין מספיק למעלה?', 'It looks like you took the smaller digit from the larger one each time. What do you do when there is not enough on top?');
        [10, 100, 1000].forEach(function (p) { if (A % p < B % p) add('borrow', A - B + p, 'נראה שפרטתם, ושכחתם שנשאר אחד פחות. כמה נשאר במקום שממנו לקחתם?', 'It looks like you regrouped but forgot that one is gone. How many are left in the place you took from?'); });
      }
      if (o === '×') {
        [-1, 1].forEach(function (d) { var h = d < 0 ? 'חסרה' : 'יש יותר מדי', g = 'נראה ש' + (d < 0 ? 'חסרה קבוצה אחת' : 'ספרתם קבוצה אחת יותר מדי') + '. כמה קבוצות צריך?', e = 'It looks like you counted one group too ' + (d < 0 ? 'few' : 'many') + '. How many groups are needed?'; if (B > 2) add('group', A * (B + d), g, e); if (A > 2) add('group', (A + d) * B, g, e); });
        var two = b.length === 2 ? [A, b] : a.length === 2 ? [B, a] : null;
        if (two && two[1][1] !== '0') { var x = two[0], tn = +two[1][0], u = +two[1][1]; add('zero', x * u + x * tn, 'נראה שכפלתם ב־' + tn + ' במקום ב־' + tn * 10 + '. כמה שווה הספרה ' + tn + ' ב־' + two[1] + '?', 'It looks like you multiplied by ' + tn + ' instead of ' + tn * 10 + '. How much is the digit ' + tn + ' worth in ' + two[1] + '?'); add('part', x * tn * 10, 'נראה שכפלתם רק בעשרות. מה עוד יש ב־' + two[1] + '?', 'It looks like you multiplied only by the tens. What else is there in ' + two[1] + '?'); add('part2', x * u, 'נראה שכפלתם רק ביחידות. מה עוד יש ב־' + two[1] + '?', 'It looks like you multiplied only by the ones. What else is there in ' + two[1] + '?'); }
      }
    }
    var f = fr(a), g = fr(b);
    if (f && g && (f[1] > 1 || g[1] > 1)) {
      if (o === '+' || o === '-') {
        var s = o === '+' ? 1 : -1;
        if (f[1] > 1 && g[1] > 1) add('dens', (f[0] + s * g[0]) / (f[1] + s * g[1]), 'נראה ש' + (s > 0 ? 'חיברתם' : 'חיסרתם') + ' גם את המכנים. מה אומר המכנה?', 'It looks like you ' + (s > 0 ? 'added' : 'subtracted') + ' the denominators too. What does the denominator tell you?');
        if (f[1] !== g[1]) [f[1], g[1], f[1] * g[1]].forEach(function (d) { if (d > 1) add('expand', (f[0] + s * g[0]) / d, 'נראה שחישבתם את המונים בלי להרחיב את השברים. האם החלקים באותו גודל?', 'It looks like you worked with the numerators without expanding. Are the parts the same size?'); });
      }
      if (o === '×' && f[1] > 1 && g[1] > 1) add('cross', (f[0] * g[1]) / (f[1] * g[0]), 'נראה שכפלתם באלכסון. בכפל, מה כופלים במה?', 'It looks like you multiplied across. In multiplication, what goes with what?');
      if (o === '×' && (f[1] === 1 || g[1] === 1)) { var w = f[1] === 1 ? f[0] : g[0], q = f[1] === 1 ? g : f; if (raw !== q[0] + '/' + q[1]) add('both', q[0] * w / (q[1] * w), 'נראה שכפלתם גם את המונה וגם את המכנה. האם השבר גדל?', 'It looks like you multiplied both the top and the bottom. Did the fraction grow?'); add('bottom', q[0] / (q[1] * w), 'נראה שכפלתם את המכנה. האם החלקים נעשו קטנים יותר?', 'It looks like you multiplied the denominator. Did the parts get smaller?'); }
    }
    return L;
  }
  function one(list, v, ans) {       /* סוג אחד בלבד מתאים, והוא לא מוביל גם לתשובה הנכונה */
    var hit = {}, K; list.forEach(function (x) { if (eq(x[1], v) && !eq(x[1], ans)) hit[x[0]] = hit[x[0]] || x; }); K = Object.keys(hit);
    if (K.sort().join() === 'borrow,flip') return { k: 'regroup', t: ['למעלה אין מספיק כדי להוריד. מה עושים אז, ומה קורה למספר שלידו?', 'There is not enough on top to take away. What do you do then, and what happens to the digit next to it?'] };   /* שתי דרכים לאותה טעות: אומרים רק את המשותף */
    return K.length === 1 ? { k: K[0], t: [hit[K[0]][2], hit[K[0]][3]] } : null;
  }
  function find(text, pick, ans) {
    var p = num(pick), a = num(ans), T = plain(text), t, r; if (!p || !a || eq(p.v, a.v)) return null;
    /* מספר חסר: □ + 80 = 200 */
    var M = new RegExp('^(?:.*[^\\d.,/+×÷:=-] ?)?(?:(' + N + ') ?([-+×÷:]) ?[□?_]+|[□?_]+ ?([-+×÷:]) ?(' + N + ')) ?= ?(' + N + ')(?![\\d/ ]*[-+×÷])').exec(T);
    if (M) {
      var x = val(M[1] || M[4]), y = val(M[5]), o = M[2] || M[3], w = o === '+' ? x + y : o === '-' ? Math.abs(y - x) : o === '×' ? x * y : y / x;
      return eq(w, p.v) ? { k: 'missing', t: ['נראה שחישבתם עם שני המספרים שכתובים, בלי לבדוק את המספר החסר. שימו את התשובה שלכם במקום הריק. האם זה יוצא נכון?', 'It looks like you calculated with the two numbers you see. Put your answer in the empty place. Does it work?'] } : null;
    }
    t = expr(T);
    if (t && eq(calc(t), a.v)) return one(slips(t, p.s), p.v, a.v);
    if (t) return null;
    /* בעיה מילולית: איזו פעולה נותנת את מה שהילד בחר */
    var ns = (T.match(new RegExp(N, 'g')) || []).filter(function (x, i, l) { return l.indexOf(x) === i; }); if (ns.length < 2 || ns.length > 4) return null;
    function by(v) { var s = {}; ns.forEach(function (X, i) { ns.forEach(function (Y, j) { var x = val(X), y = val(Y); if (i === j) return; if (i < j && eq(x + y, v)) s['+'] = [X, Y]; if (x > y && eq(x - y, v)) s['-'] = [X, Y]; if (i < j && eq(x * y, v) && x !== 1 && y !== 1) s['×'] = [X, Y]; if (y > 1 && eq(x / y, v)) s['÷'] = [X, Y]; }); }); return s; }
    var bp = by(p.v), ba = by(a.v), kp = Object.keys(bp), ka = Object.keys(ba); if (kp.length !== 1 || ns.some(function (n) { return eq(val(n), p.v); })) return null;
    var c = bp[kp[0]], did = { '+': ['חיברתם ' + c[0] + ' ו־' + c[1], 'you added ' + c[0] + ' and ' + c[1]], '-': ['חיסרתם ' + c[1] + ' מ־' + c[0], 'you subtracted ' + c[1] + ' from ' + c[0]], '×': ['כפלתם ' + c[0] + ' ב־' + c[1], 'you multiplied ' + c[0] + ' by ' + c[1]], '÷': ['חילקתם ' + c[0] + ' ב־' + c[1], 'you divided ' + c[0] + ' by ' + c[1]] }[kp[0]];
    if (ka.length) return ka.indexOf(kp[0]) < 0 ? { k: 'word' + kp[0], t: ['נראה ש' + did[0] + '. מה קורה בשאלה, והאם זאת הפעולה שמתאימה?', 'It looks like ' + did[1] + '. What happens in the question, and does that operation fit?'] } : null;
    return ns.length > 2 ? { k: 'step', t: ['נראה ש' + did[0] + '. זה צעד אחד. מה עוד נשאר לחשב?', 'It looks like ' + did[1] + '. That is one step. What is left to work out?'] } : null;
  }
  /* מה שבטוח, גם כשלא יודעים למה זה קרה */
  function unit(s) { return plain(s).replace(/[\d., /]+/g, ''); }
  function fact(text, pick, ans) {
    var p = num(pick), a = num(ans), T = plain(text), t = expr(T); if (!p || !a || eq(p.v, a.v)) return null;
    if (/הכי |ביותר|largest|smallest|greatest|biggest|ספרה נמצאת|which digit/i.test(T)) return null;
    if (t && t.indexOf(p.s) >= 0 && eq(calc(t), a.v)) return { k: 'copy', t: ['בחרתם מספר שכבר כתוב בתרגיל. מה קורה לו אחרי הפעולה?', 'You picked a number that is already in the exercise. What happens to it after the operation?'] };
    var r = p.v / a.v, sp = p.s.replace(/\D/g, ''), sa = a.s.replace(/\D/g, ''), f = fr(p.s), g = fr(a.s), d = Math.abs(p.v - a.v), whole = int(p.s) && int(a.s);
    if (/\//.test(p.s) && /\//.test(a.s)) return f && g && f[0] === g[1] && f[1] === g[0] ? { k: 'inverse', t: ['המונה והמכנה התחלפו. מה אומר כל אחד מהם?', 'The numerator and the denominator are swapped. What does each one tell you?'] } : null;
    if (/\//.test(p.s + a.s) || !a.v || !p.v || unit(pick) !== unit(ans)) return null;
    if ([10, 100, 1000, .1, .01, .001].some(function (k) { return Math.abs(r - k) < 1e-9; })) return { k: 'place', t: ['הספרות מתאימות, אבל הגודל לא. באיזה מקום צריכה לעמוד כל ספרה?', 'The digits fit, but the size does not. Which place should each digit be in?'] };
    if (whole && sp.length > 1 && sp.length === sa.length && sp.split('').sort().join('') === sa.split('').sort().join('')) return { k: 'swap', t: ['אלה הספרות הנכונות, אבל הסדר שלהן התחלף. מה אומרת כל ספרה, לפי המקום שלה?', 'These are the right digits in the wrong order. What does each digit mean in its place?'] };
    if (whole && t && d === 1 && a.v > 10) return { k: 'near', t: ['קרוב מאוד! בדקו שוב את ספרת היחידות.', 'Very close! Check the ones digit again.'] };
    if (whole && t && sp.length === sa.length && (d === 10 || d === 100 || d === 1000) && sp.split('').filter(function (x, i) { return x !== sa[i]; }).length === 1) return { k: 'col', t: ['כמעט הכול נכון, רק ספרה אחת לא. בדקו שוב את ' + { 10: 'העשרות', 100: 'המאות', 1000: 'האלפים' }[d] + '.', 'Almost everything is right, except one digit. Check the ' + { 10: 'tens', 100: 'hundreds', 1000: 'thousands' }[d] + ' again.'] };
    return null;
  }
  /* שאלות של מילים: מה בעצם שואלים. נקבע רק לפי ניסוח השאלה */
  function guide(text, read) {
    var T = plain(text).replace(/[\u0591-\u05c7]/g, ''), back = read ? [' חזרו לקטע וחפשו את המשפט שמדבר על זה.', ' Go back to the text and find the sentence about it.'] : ['', ''];
    function o(k, h, e) { return { k: k, t: [h + back[0], e + back[1]] }; }
    if (/\d.*\d|מי אני|Who am I/.test(T) && !read) return null;       /* שאלת חשבון או חידה: אין כאן "מי" או "מתי" */
    if (/(^|[;:.] ?)(איז|מה |מי |אילו|Which|What)[^;]*(לא נכו|אינו נכון|אינה נכונה|אינם נכונים|לא שייכ|לא מתאי|לא מופיע|לא נמנ|יוצא דופן|\bNOT\b|not true|does not belong|odd one)|(כל|הכול|הכל)[^;]* חוץ מ/.test(T)) return o('not', 'שימו לב למילה שהופכת את השאלה: מחפשים דווקא את מה ש<b>לא</b> מתאים. מה כן מתאים, ואפשר להוריד?', 'Notice the word that turns the question around: look for what does <b>not</b> fit. What does fit and can be ruled out?');
    if (/(^|[;:.] ?)(למה|מדוע|מה הסיבה|Why)( |$)/.test(T)) return o('why', 'שואלים <b>למה</b>. ענו קודם במילים שלכם: מה גרם לזה? רק אחר כך חפשו את התשובה שאומרת את זה.', 'The question asks <b>why</b>. First answer in your own words: what caused it? Then look for the answer that says so.');
    if (/(^|[;:.] ?)(מי|את מי|למי) (?!ש)|(^|[;:.] ?)Who (?!am)/.test(T)) return o('who', 'שואלים <b>מי</b>. מי עוד מוזכר כאן, ומה כל אחד עשה או אמר?', 'The question asks <b>who</b>. Who is mentioned here, and what did each one do or say?');
    if (/(^|[;:.] ?)(מתי |When (do|does|did|is|was|were) )/.test(T)) return o('when', 'שואלים <b>מתי</b>. אמרו קודם במילים שלכם: באיזה זמן או באיזה מצב זה קורה?', 'The question asks <b>when</b>. First say it in your own words: at what time or in what situation does it happen?');
    if (/(^|[;:.] ?)(איפה|היכן|לאן|מאין|Where) /.test(T)) return o('where', 'שואלים על <b>מקום</b>. דמיינו את התמונה: מי היה שם, ומה היה מסביב?', 'The question asks about a <b>place</b>. Picture it: who was there, and what was around?');
    return read ? { k: 'read', t: ['התשובה נמצאת בקטע. חזרו אליו וחפשו מילה מהשאלה. מה כתוב לידה?', 'The answer is in the text. Go back and look for a word from the question. What is written next to it?'] } : null;
  }
  /* כתיבה באנגלית: איפה המילה שונה, בלי לומר את האות */
  function spell(typed, ans) {
    typed = String(typed).trim().toLowerCase(); ans = String(ans).toLowerCase(); if (!typed || typed === ans) return null; var i = 0; while (i < typed.length && typed[i] === ans[i]) i++;
    if (typed.length === ans.length && typed.split('').sort().join('') === ans.split('').sort().join('')) return { k: 'mix', t: ['כל האותיות נכונות, אבל הסדר התחלף. מה שומעים קודם?', 'All the letters are right, but the order is mixed up. What do you hear first?'] };
    if (typed.length === ans.length - 1 && typed.slice(i) === ans.slice(i + 1)) return { k: 'miss', t: ['כמעט! חסרה אות אחת. איפה היא מסתתרת?', 'Almost! One letter is missing. Where is it hiding?'] };
    if (typed.length === ans.length + 1 && typed.slice(i + 1) === ans.slice(i)) return { k: 'extra', t: ['כמעט! יש אות אחת מיותרת. איזו?', 'Almost! There is one extra letter. Which one?'] };
    if (typed.length === ans.length && typed.slice(i + 1) === ans.slice(i + 1)) return { k: 'letter', t: ['כמעט! רק אות אחת לא נכונה, במקום ה־' + (i + 1) + '. איזה צליל יש שם?', 'Almost! Only letter number ' + (i + 1) + ' is wrong. What sound is there?'] };
    return i ? { k: 'start', t: ['ההתחלה נכונה: <bdi lang="en">' + ans.slice(0, i) + '</bdi>. מה שומעים אחר כך?', 'The start is right: ' + ans.slice(0, i) + '. What do you hear next?'] } : null;
  }

  /* ---------- מסך ---------- */
  var CSS = '.hx>*{scroll-margin:70px 0 96px}.hx{margin-top:10px;display:flex;flex-direction:column;gap:10px;text-align:start}.hx-s{border-radius:14px;padding:12px 14px;background:#FFF7E6;border:2px solid #E8B24A;color:#4A3200;font-size:17px;line-height:1.55}.hx-s b{font-weight:800}.hx-s ol{margin:6px 0 0;padding-inline-start:22px}.hx-s small{display:block;font-weight:800;font-size:14px;color:#7A5200}.hx button.hx-b{min-height:50px;border-radius:14px;border:2px solid #C98A12;background:#fff;color:#5C3D00;font:inherit;font-weight:800;font-size:17px;padding:8px 14px;cursor:pointer;width:100%;margin:0}.hx-en{display:block;font-size:.88em;font-weight:600}.hx button.hx-b:focus-visible{outline:3px solid #F59E0B;outline-offset:2px}';
  function plan(o) {
    var M = o.lang || (G.LH && G.LH.mode) || 'he', L = [], f = o.found || find(o.text, o.pick, o.ans) || fact(o.text, o.pick, o.ans), g = f ? null : guide(o.text, o.read), h = o.hint, e = null;
    function W(he, en) { return M === 'bi' ? he + ' <span class="hx-en" lang="en" dir="ltr">' + en + '</span>' : M === 'en' ? en : he; }
    var q = W('🔍 מה הטעות שלי?', '🔍 What is my mistake?');
    if (f || g) L.push([q, W.apply(null, (f || g).t), (f || g).k]);
    else { L.push([q, W('קשה לדעת מה קרה כאן. בואו נבדוק מההתחלה:', 'It is hard to tell what happened here. Let\'s check from the start:') + ' ' + (h || (num(o.ans) || o.example ? W('מה בדיוק שואלים, ומה כבר יודעים?', 'What exactly is the question, and what do we already know?') : W('ענו במילים שלכם, בלי להסתכל על התשובות. איזו תשובה הכי קרובה למה שאמרתם?', 'Answer in your own words without looking at the answers. Which answer is closest to what you said?'))), 'none']); h = null; }
    if (h || o.art) L.push([W('💡 עוד רמז', '💡 Another hint'), (h || '') + (o.art || ''), 'hint']);
    if (o.example) try { e = o.example(); } catch (x) { }
    if (e) L.push([W('📘 דוגמה דומה', '📘 A similar example'), '<small>' + W('דוגמה דומה, לא השאלה שלכם', 'A similar example, not your question') + '</small>' + e.q + '<ol>' + e.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>', 'example']);
    else if (o.out) L.push([W('✂️ להוריד תשובה אחת', '✂️ Remove one answer'), function () { return o.out() ? W('הורדנו תשובה אחת שלא מתאימה. מה ההבדל בין אלה שנשארו?', 'One wrong answer is gone. What is the difference between the ones that are left?') : ''; }, 'out']);
    return L;
  }
  function mount(host, o) {
    if (!document.getElementById('hx-css')) { var c = document.createElement('style'); c.id = 'hx-css'; c.textContent = CSS; document.head.appendChild(c); }
    var L = plan(o), k = 0, box = document.createElement('div'), b = document.createElement('button'); box.className = 'hx'; b.type = 'button'; b.className = 'hx-b'; b.innerHTML = L[0][0]; box.appendChild(b); host.appendChild(box); b.scrollIntoView({ block: 'nearest' });
    b.onclick = function () {
      var h = L[k][1], s; if (typeof h === 'function') h = h();
      k++; if (h) { s = document.createElement('div'); s.className = 'hx-s'; s.setAttribute('role', 'status'); s.innerHTML = h; box.insertBefore(s, b); if (o.say) o.say(plain(h)); }
      if (k < L.length) b.innerHTML = L[k][0]; else b.remove();
      if (s) s.scrollIntoView({ block: 'nearest' });
    };
    return box;
  }
  G.HINT = { find: find, fact: fact, guide: guide, spell: spell, plan: plan, mount: mount, plain: plain, num: num };
  if (typeof module !== 'undefined') module.exports = G.HINT;
})(typeof window !== 'undefined' ? window : globalThis);
