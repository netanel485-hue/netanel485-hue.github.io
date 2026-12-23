/* כלי חשבון אינטראקטיביים (מסלול החשבון, כיתה ד׳) — 23/12/2026.
   חמישה סוגים: keypad (מקלדת מספרים), placevalue (טבלת ערך המקום), numberline (ישר המספרים),
   grid (שטח והיקף על משבצות), order (סידור מספרים).
   API:  MW.render(el, task, onAnswer[, opts]) -> {reset(), showAnswer(), destroy()}
         MW.make(type, L[, rnd]) -> task   ·   MW.check(task, value) -> boolean (בלי DOM)   ·   MW.types
   task = {kind:"mw", type, L, prompt(HTML), ans, why, hint, steps[], ...params}
   why/hint/steps הם טקסט רגיל; ביטויים מספריים עטופים בתווי בידוד (LRI…PDI) כדי שיוצגו נכון גם בעברית.
   להסרה: למחוק את shared/mathwidgets.js ו-shared/mathwidgets.css (כל המחלקות מתחילות ב-mw-). */
(function (root) {
  'use strict';

  var TYPES = ['keypad', 'placevalue', 'numberline', 'grid', 'order'];
  var PL = ['יחידות', 'עשרות', 'מאות', 'אלפים', 'עשרות אלפים', 'מאות אלפים'];
  var PLD = ['היחידות', 'העשרות', 'המאות', 'האלפים', 'עשרות האלפים', 'מאות האלפים'];
  function jumps(i) { return i === 1 ? 'קפיצה אחת' : i + ' קפיצות'; }
  var PLM = ['מהיחידות', 'מהעשרות', 'מהמאות', 'מהאלפים', 'מעשרות האלפים', 'ממאות האלפים', 'מהמיליונים'];

  /* ---------- helpers (pure) ---------- */
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function E(s) { return '\u2066' + s + '\u2069'; }                 /* LTR isolate for plain text */
  function B(s) { return '<bdi dir="ltr" class="mw-n">' + s + '</bdi>'; } /* LTR number in HTML */
  function mkR(rnd) {
    var r = rnd || Math.random;
    return {
      i: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (a) { return a[Math.floor(r() * a.length)]; },
      f: r
    };
  }
  function shuffle(a, R) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function digits(n) { return String(n).split('').reverse().map(Number); }
  function toNum(v) {
    if (v === null || v === undefined || v === '') return NaN;
    if (typeof v === 'number') return v;
    var s = String(v).replace(/[,\s\u2066-\u2069]/g, '');
    return /^\d+$/.test(s) ? Number(s) : NaN;
  }
  var ZW = ['', 'אפס אחד', 'שני אפסים', 'שלושה אפסים'];

  /* Hebrew number words (counting form), same rules as the grade-4 kit */
  var HF = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת־עשרה', 'שתים־עשרה', 'שלוש־עשרה', 'ארבע־עשרה', 'חמש־עשרה', 'שש־עשרה', 'שבע־עשרה', 'שמונה־עשרה', 'תשע־עשרה'];
  var HM = ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה', 'עשרה', 'אחד־עשר', 'שנים־עשר', 'שלושה־עשר', 'ארבעה־עשר', 'חמישה־עשר', 'שישה־עשר', 'שבעה־עשר', 'שמונה־עשר', 'תשעה־עשר'];
  var HT = ['', '', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים'];
  var HH = ['', 'מאה', 'מאתיים', 'שלוש מאות', 'ארבע מאות', 'חמש מאות', 'שש מאות', 'שבע מאות', 'שמונה מאות', 'תשע מאות'];
  var HK = ['', '', '', 'שלושת', 'ארבעת', 'חמשת', 'ששת', 'שבעת', 'שמונת', 'תשעת', 'עשרת'];
  function hebParts(n, masc) {
    var U = masc ? HM : HF, out = [], h = Math.floor(n / 100), r = n % 100;
    if (h) out.push(HH[h]);
    if (r >= 20) { out.push(HT[Math.floor(r / 10)]); if (r % 10) out.push(U[r % 10]); }
    else if (r) out.push(U[r]);
    return out;
  }
  function joinVav(p) { return p.length < 2 ? p.join(' ') : p.slice(0, -1).join(' ') + ' ו' + p[p.length - 1]; }
  function heb(n) {
    if (n === 1000000) return 'מיליון';
    var th = Math.floor(n / 1000), r = n % 1000, parts = [];
    if (th === 1) parts.push('אלף');
    else if (th === 2) parts.push('אלפיים');
    else if (th >= 3 && th <= 10) parts.push(HK[th] + ' אלפים');
    else if (th > 10) parts.push(joinVav(hebParts(th, true)) + ' אלף');
    return joinVav(parts.concat(hebParts(r, false)));
  }

  /* column addition / subtraction steps (only the columns that change) */
  function addSteps(a, b) {
    var da = digits(a), db = digits(b), n = Math.max(da.length, db.length), c = 0, out = [];
    for (var i = 0; i < n; i++) {
      var x = da[i] || 0, y = db[i] || 0, s = x + y + c;
      if (y || c) {
        var t = PL[i] + ': ' + E(x + ' + ' + y + (c ? ' + 1' : '') + ' = ' + s);
        if (s >= 10 && i < n - 1) t += ' — כותבים ' + (s % 10) + ' ומעבירים 1 ל' + PL[i + 1];
        out.push(t);
      }
      c = s >= 10 ? 1 : 0;
    }
    out.push('התשובה: ' + E(fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b)));
    return out;
  }
  function subSteps(a, b) {
    var da = digits(a), db = digits(b), br = 0, out = [];
    for (var i = 0; i < da.length; i++) {
      var x = da[i] - br, y = db[i] || 0, took = false;
      if (x < y) { x += 10; took = true; }
      if (y || br || took) {
        var t = PL[i] + ': ' + E(x + ' − ' + y + ' = ' + (x - y));
        if (took) t += ' (לוקחים 1 ' + PLM[i + 1] + ')';
        out.push(t);
      }
      br = took ? 1 : 0;
    }
    out.push('התשובה: ' + E(fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(a - b)));
    return out;
  }
  function base(type, L, prompt, ans, why, hint, steps, extra) {
    var t = { kind: 'mw', type: type, L: L, prompt: prompt, ans: ans, why: why, hint: hint, steps: steps };
    for (var k in extra) t[k] = extra[k];
    return t;
  }

  /* ---------- keypad ---------- */
  function makeKeypad(L, R) {
    var kinds = L === 1 ? ['add', 'sub', 'mul', 'hund', 'plus']
      : L === 2 ? ['add', 'sub', 'mul', 'mul1', 'plus', 'val']
      : ['add', 'sub', 'div', 'thou', 'plus', 'val'];
    var k = R.pick(kinds), a, b, ans, P;
    if (k === 'add' || k === 'sub') {
      if (L === 1) { a = R.i(5, 60) * 100; b = R.i(2, 40) * 100; }
      else if (L === 2) { a = R.i(10000, 69999); b = R.i(1000, 29999); }
      else { a = R.i(100000, 599999); b = R.i(10000, 399999); }
      if (k === 'sub' && b > a) { var t0 = a; a = b; b = t0; }
      if (k === 'sub' && a === b) a += 100;
      ans = k === 'add' ? a + b : a - b;
      var op = k === 'add' ? ' + ' : ' − ';
      if (L === 1) {
        var ha = a / 100, hb = b / 100, hs = ans / 100;
        return base('keypad', L, 'חשבו: ' + B(fmt(a) + op + fmt(b)), ans,
          'חושבים במאות: ' + E(ha + op + hb + ' = ' + hs) + ' מאות, כלומר ' + E(fmt(ans)) + '.',
          'כמה מאות יש בכל מספר? מחשבים עם המאות.',
          [E(fmt(a)) + ' = ' + ha + ' מאות, ' + E(fmt(b)) + ' = ' + hb + ' מאות', E(ha + op + hb + ' = ' + hs) + ' מאות', hs + ' מאות = ' + E(fmt(ans))]);
      }
      return base('keypad', L, 'חשבו: ' + B(fmt(a) + op + fmt(b)), ans,
        E(fmt(a) + op + fmt(b) + ' = ' + fmt(ans)) + '. ' + (k === 'add' ? 'מחברים' : 'מחסרים') + ' מקום־מקום, מימין לשמאל.',
        'כותבים את המספרים זה מתחת לזה, יחידות מתחת ליחידות, ומתחילים מימין.',
        k === 'add' ? addSteps(a, b) : subSteps(a, b));
    }
    if (k === 'mul') {
      var m = L === 1 ? R.pick([10, 100]) : R.pick([10, 100, 1000]);
      a = L === 1 ? R.i(2, 99) : R.i(12, 999);
      ans = a * m;
      var z = String(m).length - 1;
      return base('keypad', L, 'חשבו: ' + B(fmt(a) + ' × ' + fmt(m)), ans,
        'כופלים ב־' + E(fmt(m)) + ': מוסיפים ' + ZW[z] + ' בסוף המספר. ' + E(fmt(a) + ' × ' + fmt(m) + ' = ' + fmt(ans)) + '.',
        'כמה אפסים יש ב־' + E(fmt(m)) + '? כך מוסיפים בסוף.',
        ['ב־' + E(fmt(m)) + ' יש ' + ZW[z], 'מוסיפים ' + ZW[z] + ' בסוף ' + E(fmt(a)), 'התשובה: ' + E(fmt(ans))]);
    }
    if (k === 'div') {
      var d = R.pick([10, 100, 1000]), q = d === 1000 ? R.i(12, 999) : R.i(120, 9999);
      a = q * d; ans = q;
      var zd = String(d).length - 1;
      return base('keypad', L, 'חשבו: ' + B(fmt(a) + ' : ' + fmt(d)), ans,
        'מחלקים ב־' + E(fmt(d)) + ': מורידים ' + ZW[zd] + ' מסוף המספר. ' + E(fmt(a) + ' : ' + fmt(d) + ' = ' + fmt(ans)) + '.',
        'כמה אפסים יש ב־' + E(fmt(d)) + '? כך מורידים מהסוף.',
        ['ב־' + E(fmt(d)) + ' יש ' + ZW[zd], 'מורידים ' + ZW[zd] + ' מסוף ' + E(fmt(a)), 'בדיקה: ' + E(fmt(ans) + ' × ' + fmt(d) + ' = ' + fmt(a))]);
    }
    if (k === 'mul1') {
      a = R.i(102, 999); b = R.i(2, 9); ans = a * b;
      var h = Math.floor(a / 100) * 100, te = Math.floor(a % 100 / 10) * 10, u = a % 10;
      var parts = [h, te, u].filter(function (x) { return x; });
      return base('keypad', L, 'חשבו: ' + B(fmt(a) + ' × ' + b), ans,
        'מפרקים: ' + E(parts.map(fmt).join(' + ')) + ', כופלים כל חלק ב־' + b + ' ומחברים: ' + E(fmt(ans)) + '.',
        'מפרקים את ' + E(fmt(a)) + ' למאות, עשרות ויחידות וכופלים כל חלק ב־' + b + '.',
        parts.map(function (x) { return E(fmt(x) + ' × ' + b + ' = ' + fmt(x * b)); })
          .concat(['מחברים: ' + E(parts.map(function (x) { return fmt(x * b); }).join(' + ') + ' = ' + fmt(ans))]));
    }
    if (k === 'hund') {
      var hn = R.i(12, 99); a = hn * 100; ans = hn;
      return base('keypad', L, 'כמה מאות יש במספר ' + B(fmt(a)) + '?', ans,
        E(fmt(a)) + ' = ' + hn + ' מאות, כי ' + E(hn + ' × 100 = ' + fmt(a)) + '.',
        'מורידים את שני האפסים שבסוף — זה מספר המאות.',
        ['במאה יש שני אפסים: 100', 'מורידים שני אפסים מ־' + E(fmt(a)) + ': ' + hn, 'בדיקה: ' + E(hn + ' × 100 = ' + fmt(a))]);
    }
    if (k === 'thou') {
      a = R.i(101001, 999999); ans = Math.floor(a / 1000);
      return base('keypad', L, 'כמה אלפים שלמים יש במספר ' + B(fmt(a)) + '?', ans,
        'מה שלפני הפסיק הוא מספר האלפים השלמים: ' + E(fmt(ans)) + '.',
        'מסתכלים על מה שלפני הפסיק.',
        ['לפני הפסיק: ' + E(fmt(ans)), 'אחרי הפסיק: ' + E(String(a % 1000).padStart(3, '0')) + ' — פחות מאלף אחד', 'יש ' + E(fmt(ans)) + ' אלפים שלמים']);
    }
    if (k === 'plus') {
      var st = L === 1 ? R.pick([100, 1000]) : L === 2 ? R.pick([1000, 10000]) : R.pick([10000, 100000]);
      var lo = L === 1 ? 1000 : L === 2 ? 10000 : 100000, hi = lo * 9 - 1;
      var down = L >= 2 && R.f() < 0.4;
      a = R.i(lo, hi);
      /* most of the time make the step cross a place (digit 9 going up, 0 going down) — never the leading digit */
      if (R.f() < 0.6 && st * 10 <= a) {
        var pos = Math.floor(a / st) % 10;
        a += ((down ? 0 : 9) - pos) * st;
      }
      ans = down ? a - st : a + st;
      var word = down ? 'קטן' : 'גדול';
      return base('keypad', L, 'איזה מספר ' + word + ' ב־' + B(fmt(st)) + ' מ־' + B(fmt(a)) + '?', ans,
        E(fmt(a) + (down ? ' − ' : ' + ') + fmt(st) + ' = ' + fmt(ans)) + '. משתנה ספרת ' + PLD[String(st).length - 1] + (ansCross(a, st, down) ? ', ויש ' + (down ? 'פריטה' : 'העברה') + ' למקום הבא.' : '.'),
        'רק ספרת ' + PLD[String(st).length - 1] + ' משתנה — אלא אם היא ' + (down ? '0' : '9') + '.',
        (down ? subSteps(a, st) : addSteps(a, st)));
    }
    /* val: value of a digit */
    var len = L === 2 ? 5 : 6, n, ds, p, dg;
    do {
      n = R.i(Math.pow(10, len - 1), Math.pow(10, len) - 1); ds = digits(n);
      p = R.i(1, len - 1); dg = ds[p];
    } while (dg === 0 || ds.filter(function (x) { return x === dg; }).length !== 1);
    ans = dg * Math.pow(10, p);
    return base('keypad', L, 'מה הערך של הספרה ' + dg + ' במספר ' + B(fmt(n)) + '?', ans,
      'הספרה ' + dg + ' נמצאת במקום ' + PLD[p] + ', ולכן ערכה ' + E(fmt(ans)) + '.',
      'סופרים מקומות מימין: יחידות, עשרות, מאות, אלפים…',
      ['מימין לשמאל: ' + PL.slice(0, len).join(', '), 'הספרה ' + dg + ' במקום ' + PLD[p], 'הערך: ' + E(dg + ' × ' + fmt(Math.pow(10, p)) + ' = ' + fmt(ans))]);
  }
  function ansCross(a, st, down) {
    var d = Math.floor(a / st) % 10;
    return down ? d === 0 : d === 9;
  }

  /* ---------- place value ---------- */
  function makePlace(L, R) {
    var n, prompt, why, hint, steps;
    if (L === 3) {
      /* non-standard decomposition, e.g. 25 אלפים ו־34 מאות */
      var combos = [[3, 2, 'אלפים', 'מאות'], [4, 2, 'עשרות אלפים', 'מאות'], [5, 3, 'מאות אלפים', 'אלפים'], [3, 1, 'אלפים', 'עשרות'], [4, 3, 'עשרות אלפים', 'אלפים']];
      var c = R.pick(combos), a, b;
      do {
        a = R.i(2, c[0] === 5 ? 6 : c[0] === 4 ? 25 : 60);
        b = R.i(11, 49);
        n = a * Math.pow(10, c[0]) + b * Math.pow(10, c[1]);
      } while (n > 999999 || b % 10 === 0);
      var va = a * Math.pow(10, c[0]), vb = b * Math.pow(10, c[1]);
      prompt = 'בנו את המספר: ' + a + ' ' + c[2] + ' ו־' + b + ' ' + c[3];
      why = a + ' ' + c[2] + ' = ' + E(fmt(va)) + ', ' + b + ' ' + c[3] + ' = ' + E(fmt(vb)) + '. ביחד: ' + E(fmt(n)) + '.';
      hint = 'הופכים כל חלק למספר רגיל ומחברים. ' + b + ' ' + c[3] + ' זה יותר מ־9 — יש העברה.';
      steps = [a + ' ' + c[2] + ' = ' + E(fmt(va)), b + ' ' + c[3] + ' = ' + E(fmt(vb)), 'מחברים: ' + E(fmt(va) + ' + ' + fmt(vb) + ' = ' + fmt(n))];
      return base('placevalue', L, prompt, n, why, hint, steps, { form: 'nonstd' });
    }
    var len = L === 1 ? R.i(4, 5) : 6, ds;
    do {
      n = R.i(Math.pow(10, len - 1), Math.pow(10, len) - 1);
      ds = digits(n).map(function (d, i) { return i === len - 1 || R.f() > 0.4 ? d : 0; });
      n = ds.reduce(function (s, d, i) { return s + d * Math.pow(10, i); }, 0);
    } while (ds.filter(function (d) { return d; }).length < 2 || ds.filter(function (d) { return !d; }).length < (L === 2 ? 2 : 1));
    var parts = [];
    for (var i = len - 1; i >= 0; i--) if (ds[i]) parts.push(ds[i] * Math.pow(10, i));
    var exp = parts.map(fmt).join(' + ');
    var useWords = L === 2 && R.f() < 0.6;
    prompt = 'בנו את המספר: ' + (useWords ? heb(n) : B(exp));
    why = (useWords ? heb(n) + ' = ' : E(exp) + ' = ') + E(fmt(n)) + '. מקום שלא הוזכר מקבל 0.';
    hint = useWords ? 'כמה אלפים? ואחרי זה מה בא אחרי האלפים?' : 'כל מחובר שייך למקום אחד. מקום שלא הוזכר מקבל 0.';
    steps = parts.map(function (v) { var p = String(v).length - 1; return E(fmt(v)) + ': ' + (v / Math.pow(10, p)) + ' במקום ' + PLD[p]; })
      .concat(['במקומות האחרים 0', 'המספר: ' + E(fmt(n))]);
    return base('placevalue', L, prompt, n, why, hint, steps, { form: useWords ? 'words' : 'expanded' });
  }

  /* ---------- number line ---------- */
  function makeLine(L, R) {
    var opts = L === 1 ? [[0, 1000, 10], [0, 10000, 10], ['k1', 1000, 10]]
      : L === 2 ? [['k10', 10000, 10], ['k100', 100000, 10], [0, 100000, 10], ['k1', 1000, 10]]
      : [['k100', 100000, 4], [0, 1000000, 5], ['k10', 10000, 5], ['k1', 1000, 4], [0, 1000000, 4], ['k100', 100000, 5]];
    var o = R.pick(opts), span = o[1], n = o[2];
    var from = o[0] === 0 ? 0 : o[0] === 'k1' ? R.i(1, 98) * 1000 : o[0] === 'k10' ? R.i(1, 98) * 10000 : R.i(1, 9) * 100000;
    var to = from + span, step = span / n, i = R.i(1, n - 1), ans = from + i * step;
    var mode = R.f() < 0.5 ? 'place' : 'read';
    var prompt = mode === 'place' ? 'שימו את הסימן במקום של ' + B(fmt(ans)) : 'איזה מספר מסומן בחץ?';
    var why = 'כל קפיצה שווה ' + E(fmt(step)) + ' (' + E(fmt(span) + ' : ' + n + ' = ' + fmt(step)) + '). ' + E(fmt(ans)) + ' נמצא ' + jumps(i) + ' אחרי ' + E(fmt(from)) + '.';
    var hint = 'קודם מוצאים כמה שווה קפיצה אחת: מהקצה לקצה יש ' + n + ' קפיצות.';
    var steps = ['מ־' + E(fmt(from)) + ' עד ' + E(fmt(to)) + ': ' + E(fmt(span)) + ', ב־' + n + ' קפיצות שוות',
      'קפיצה אחת: ' + E(fmt(span) + ' : ' + n + ' = ' + fmt(step)),
      (mode === 'place' ? 'מ־' + E(fmt(from)) + ' עד ' + E(fmt(ans)) + ' יש ' + jumps(i) : 'החץ ' + jumps(i) + ' אחרי ' + E(fmt(from))),
      E(fmt(from) + ' + ' + i + ' × ' + fmt(step) + ' = ' + fmt(ans))];
    return base('numberline', L, prompt, ans, why, hint, steps, { mode: mode, from: from, to: to, n: n, at: i, tol: 0 });
  }

  /* ---------- grid ---------- */
  var GR = 6, GC = 7;
  function rectCells(r0, c0, h, w, cols) {
    var out = [];
    for (var r = r0; r < r0 + h; r++) for (var c = c0; c < c0 + w; c++) out.push(r * cols + c);
    return out;
  }
  function gridStats(cells, rows, cols) {
    var set = {}, n = 0, per = 0;
    cells.forEach(function (x) { if (!set[x] && x >= 0 && x < rows * cols) { set[x] = 1; n++; } });
    var keys = Object.keys(set).map(Number), minR = 99, maxR = -1, minC = 99, maxC = -1;
    keys.forEach(function (x) {
      var r = Math.floor(x / cols), c = x % cols;
      minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, c); maxC = Math.max(maxC, c);
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (q) {
        if (q[0] < 0 || q[0] >= rows || q[1] < 0 || q[1] >= cols || !set[q[0] * cols + q[1]]) per++;
      });
    });
    /* connectivity */
    var seen = {}, stack = keys.length ? [keys[0]] : [], cnt = 0;
    while (stack.length) {
      var x = stack.pop(); if (seen[x]) continue; seen[x] = 1; cnt++;
      var r = Math.floor(x / cols), c = x % cols;
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (q) {
        var y = q[0] * cols + q[1];
        if (q[0] >= 0 && q[0] < rows && q[1] >= 0 && q[1] < cols && set[y] && !seen[y]) stack.push(y);
      });
    }
    var rect = n > 0 && (maxR - minR + 1) * (maxC - minC + 1) === n;
    return { area: n, perim: per, rect: rect, connected: n > 0 && cnt === n, h: maxR - minR + 1, w: maxC - minC + 1 };
  }
  function makeGrid(L, R) {
    var rows = GR, cols = GC, w, h, A, P, cells, prompt, why, hint, steps, ex = {};
    if (L === 3) {
      var s;
      do {
        A = R.i(5, 9);
        var start = R.i(0, rows * cols - 1), set = {}; set[start] = 1; cells = [start];
        while (cells.length < A) {
          var x = R.pick(cells), r = Math.floor(x / cols), c = x % cols, q = R.pick([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]);
          var y = q[0] * cols + q[1];
          if (q[0] >= 0 && q[0] < rows && q[1] >= 0 && q[1] < cols && !set[y]) { set[y] = 1; cells.push(y); }
        }
        s = gridStats(cells, rows, cols);
      } while (s.rect || s.perim > 2 * A);
      P = s.perim;
      prompt = 'צבעו צורה ששטחה ' + A + ' משבצות והיקפה ' + P + ' צלעות';
      why = 'למשל הצורה שבתשובה: ' + A + ' משבצות, ומסביבה ' + P + ' צלעות של משבצות.';
      hint = 'מתחילים ממלבן קטן ומזיזים משבצת אחת. משבצות צמודות — היקף קטן יותר.';
      steps = ['צובעים ' + A + ' משבצות שנוגעות זו בזו', 'סופרים את הצלעות שמסביב לצורה: צריך ' + P,
        'היקף גדול מדי? מקרבים משבצות. קטן מדי? מותחים את הצורה'];
      return base('grid', L, prompt, cells.sort(function (a, b) { return a - b; }), why, hint, steps, { rows: rows, cols: cols, shape: 'any', area: A, perim: P, showPerim: false });
    }
    var perimOnly = L === 2 && R.f() < 0.35;
    do { w = R.i(1, cols); h = R.i(1, rows); } while ((w === 1 && h === 1) || w * h > (L === 1 ? 18 : 24) || (L === 1 && (w < 2 || h < 2)) || (L === 2 && w === h && !perimOnly));
    A = w * h; P = 2 * (w + h);
    cells = rectCells(R.i(0, rows - h), R.i(0, cols - w), h, w, cols);
    if (L === 1) {
      prompt = 'צבעו מלבן ששטחו ' + A + ' משבצות';
      why = 'למשל מלבן ' + w + ' על ' + h + ': ' + E(w + ' × ' + h + ' = ' + A) + ' משבצות.';
      hint = 'אילו שני מספרים שמכפלתם ' + A + '? אלה האורך והרוחב.';
      steps = ['מחפשים שני מספרים שמכפלתם ' + A + ': למשל ' + E(w + ' × ' + h + ' = ' + A), 'צובעים ' + h + ' שורות של ' + w + ' משבצות', 'סופרים: ' + A + ' משבצות'];
      ex = { area: A };
    } else if (perimOnly) {
      prompt = 'צבעו מלבן שהיקפו ' + P + ' צלעות';
      why = 'אורך ועוד רוחב צריכים להיות ' + (P / 2) + '. למשל ' + E(w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + P) + '.';
      hint = 'חצי מההיקף הוא אורך ועוד רוחב: ' + (P / 2) + '.';
      steps = ['חצי מההיקף: ' + E(P + ' : 2 = ' + (P / 2)), 'בוחרים אורך ורוחב שסכומם ' + (P / 2) + ', למשל ' + w + ' ו־' + h, 'בודקים: ' + E(w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + P)];
      ex = { perim: P };
    } else {
      prompt = 'צבעו מלבן ששטחו ' + A + ' משבצות והיקפו ' + P + ' צלעות';
      why = 'מלבן ' + w + ' על ' + h + ': שטח ' + E(w + ' × ' + h + ' = ' + A) + ', היקף ' + E(w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + P) + '.';
      hint = 'אורך כפול רוחב = ' + A + ', ואורך ועוד רוחב = ' + (P / 2) + '.';
      steps = ['מחפשים שני מספרים: כפול נותן ' + A + ', ועוד נותן ' + (P / 2), 'אלה ' + w + ' ו־' + h + ': ' + E(w + ' × ' + h + ' = ' + A) + ', ' + E(w + ' + ' + h + ' = ' + (P / 2)), 'צובעים מלבן ' + w + ' על ' + h];
      ex = { area: A, perim: P };
    }
    return base('grid', L, prompt, cells, why, hint, steps, { rows: rows, cols: cols, shape: 'rect', area: ex.area, perim: ex.perim, showPerim: L === 1 });
  }

  /* ---------- order ---------- */
  function makeOrder(L, R) {
    var cnt = L === 1 ? 4 : 5, nums, desc = L >= 2 && R.f() < 0.4;
    do {
      var set = {};
      nums = [];
      if (L === 1) {
        var b1 = R.i(1, 8) * 1000;
        while (nums.length < cnt) { var r1 = R.f(), v = r1 < 0.4 ? b1 + R.i(0, 999) : r1 < 0.75 ? R.i(1000, 9999) : R.i(100, 999); if (!set[v]) { set[v] = 1; nums.push(v); } }
      } else if (L === 2) {
        var b2 = R.i(10, 98) * 1000;
        while (nums.length < cnt) { var v2 = b2 + R.i(-1, 1) * 1000 + R.i(0, 9) * 100 + R.i(0, 9) * 10 + R.i(0, 9); if (v2 >= 10000 && !set[v2]) { set[v2] = 1; nums.push(v2); } }
      } else {
        /* same digits in different places */
        var dg;
        do { dg = [R.i(1, 9), R.i(0, 9), R.i(0, 9), R.i(1, 9), R.i(0, 9), 0]; } while (new Set(dg).size < 4);
        var tries = 0;
        while (nums.length < cnt && tries++ < 200) {
          var p = shuffle(dg, R); if (!p[0]) continue;
          var v3 = Number(p.join('')); if (!set[v3]) { set[v3] = 1; nums.push(v3); }
        }
      }
    } while (nums.length < cnt);
    var ans = nums.slice().sort(function (a, b) { return desc ? b - a : a - b; });
    var chips = shuffle(nums, R);
    if (chips.join() === ans.join()) chips = chips.slice(1).concat(chips[0]);
    var dir = desc ? 'מהגדול לקטן' : 'מהקטן לגדול';
    var rel = desc ? ' > ' : ' < ';
    return base('order', L, 'סדרו ' + dir + ' (הקישו לפי הסדר)', ans,
      'קודם משווים כמה ספרות יש, ואם שווה — ספרה־ספרה משמאל. ' + E(ans.map(fmt).join(rel)) + '.',
      'משווים משמאל: הספרה הראשונה, אחר כך השנייה, עד שיש הבדל.',
      ['למספר עם יותר ספרות — ערך גדול יותר', 'כשמספר הספרות שווה, משווים משמאל ספרה אחרי ספרה',
        (desc ? 'הגדול ביותר: ' : 'הקטן ביותר: ') + E(fmt(ans[0])), 'הסדר: ' + E(ans.map(fmt).join(rel))],
      { items: chips, desc: desc });
  }

  /* ---------- public pure API ---------- */
  var MAKERS = { keypad: makeKeypad, placevalue: makePlace, numberline: makeLine, grid: makeGrid, order: makeOrder };
  function make(type, L, rnd) {
    if (!MAKERS[type]) throw new Error('MW.make: unknown type ' + type);
    L = Math.max(1, Math.min(3, Math.round(L) || 1));
    return MAKERS[type](L, mkR(rnd));
  }
  /* returns {ok, why?} — why is a short Hebrew reason for a wrong grid answer */
  function judge(task, v) {
    if (v === null || v === undefined) return { ok: false };
    switch (task.type) {
      case 'keypad': case 'placevalue': return { ok: toNum(v) === task.ans };
      case 'numberline': var x = toNum(v); return { ok: isFinite(x) && Math.abs(x - task.ans) <= (task.tol || 0) };
      case 'order':
        if (!Array.isArray(v) || v.length !== task.ans.length) return { ok: false };
        for (var i = 0; i < v.length; i++) if (toNum(v[i]) !== task.ans[i]) return { ok: false };
        return { ok: true };
      case 'grid':
        if (!Array.isArray(v) || !v.length) return { ok: false };
        var s = gridStats(v, task.rows, task.cols);
        if (!s.connected) return { ok: false, why: 'המשבצות צריכות לגעת זו בזו' };
        if (task.shape === 'rect' && !s.rect) return { ok: false, why: 'זה עוד לא מלבן' };
        if (task.area !== undefined && s.area !== task.area) return { ok: false, why: 'השטח ' + s.area + ', צריך ' + task.area };
        if (task.perim !== undefined && s.perim !== task.perim) return { ok: false, why: 'ההיקף ' + s.perim + ', צריך ' + task.perim };
        return { ok: true };
    }
    return { ok: false };
  }
  function check(task, v) { return judge(task, v).ok; }

  var MW = { types: TYPES.slice(), make: make, check: check, judge: judge, fmt: fmt, heb: heb, gridStats: gridStats };

  /* =================== DOM part (browser only) =================== */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function btn(cls, html, label) { var b = h('button', cls, html); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }

  /* reusable on-screen keypad: returns {el, get, set, clear, lock} */
  function keypad(onChange, maxLen) {
    var val = '', locked = false, wrap = h('div', 'mw-kp');
    var disp = h('output', 'mw-kp-disp'); disp.setAttribute('dir', 'ltr'); disp.setAttribute('aria-live', 'polite');
    var keys = h('div', 'mw-kp-keys'); keys.setAttribute('dir', 'ltr');
    function show() { disp.textContent = val ? fmt(val) : '?'; disp.classList.toggle('mw-empty', !val); }
    function press(k) {
      if (locked) return;
      if (k === 'del') val = val.slice(0, -1);
      else if (val.length < (maxLen || 7)) val = (val === '0' ? '' : val) + k;
      show(); onChange();
    }
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0'].forEach(function (k) {
      var b = btn('mw-key' + (k === 'del' ? ' mw-key-del' : ''), k === 'del' ? '⌫' : k, k === 'del' ? 'מחיקה' : k);
      b.addEventListener('click', function () { press(k); });
      keys.appendChild(b);
    });
    wrap.appendChild(disp); wrap.appendChild(keys); show();
    wrap.addEventListener('keydown', function (e) {
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); }
      else if (e.key === 'Backspace') { press('del'); e.preventDefault(); }
    });
    return {
      el: wrap,
      get: function () { return val ? Number(val) : null; },
      set: function (n) { val = String(n); show(); },
      clear: function () { val = ''; show(); },
      lock: function (b) { locked = b; keys.querySelectorAll('button').forEach(function (x) { x.disabled = b; }); }
    };
  }

  var BUILD = {
    keypad: function (body, task, changed) {
      var kp = keypad(changed, 7); body.appendChild(kp.el);
      return { get: kp.get, set: function () { kp.set(task.ans); }, clear: kp.clear, lock: kp.lock };
    },

    placevalue: function (body, task, changed) {
      var d = [0, 0, 0, 0, 0, 0], locked = false;
      var live = h('div', 'mw-pv-num'); live.setAttribute('dir', 'ltr'); live.setAttribute('aria-live', 'polite');
      var cols = h('div', 'mw-pv-cols'); cols.setAttribute('dir', 'ltr');
      var cells = [];
      for (var i = 5; i >= 0; i--) (function (i) {
        var col = h('div', 'mw-pv-col');
        col.appendChild(h('div', 'mw-pv-lab', PL[i].replace(' ', '<br>')));
        var up = btn('mw-pv-btn', '▲', 'עוד אחד ב' + PL[i]);
        var dg = h('div', 'mw-pv-d', '0');
        var dn = btn('mw-pv-btn', '▼', 'אחד פחות ב' + PL[i]);
        up.addEventListener('click', function () { if (!locked && d[i] < 9) { d[i]++; draw(); changed(); } });
        dn.addEventListener('click', function () { if (!locked && d[i] > 0) { d[i]--; draw(); changed(); } });
        col.appendChild(up); col.appendChild(dg); col.appendChild(dn);
        cols.appendChild(col); cells[i] = { up: up, dn: dn, dg: dg };
      })(i);
      function num() { return d.reduce(function (s, x, i) { return s + x * Math.pow(10, i); }, 0); }
      function draw() {
        live.innerHTML = fmt(num());
        cells.forEach(function (c, i) { c.dg.textContent = d[i]; c.up.disabled = locked || d[i] === 9; c.dn.disabled = locked || d[i] === 0; c.dg.classList.toggle('mw-zero', !d[i]); });
      }
      body.appendChild(live); body.appendChild(cols); draw();
      return {
        get: function () { var n = num(); return n ? n : null; },
        set: function () { var a = digits(task.ans); d = [0, 0, 0, 0, 0, 0].map(function (_, i) { return a[i] || 0; }); draw(); },
        clear: function () { d = [0, 0, 0, 0, 0, 0]; draw(); },
        lock: function (b) { locked = b; draw(); }
      };
    },

    numberline: function (body, task, changed) {
      var n = task.n, step = (task.to - task.from) / n, pos = null, locked = false, kp = null;
      var wrap = h('div', 'mw-nl'); wrap.setAttribute('dir', 'ltr');
      var track = h('div', 'mw-nl-track');
      track.appendChild(h('div', 'mw-nl-line'));
      for (var i = 0; i <= n; i++) {
        var t = h('div', 'mw-nl-tick' + (i === 0 || i === n ? ' mw-nl-end' : ''));
        t.style.left = (i / n * 100) + '%'; track.appendChild(t);
      }
      var l0 = h('div', 'mw-nl-lab', fmt(task.from)); l0.style.left = '0%';
      var l1 = h('div', 'mw-nl-lab', fmt(task.to)); l1.style.left = '100%';
      track.appendChild(l0); track.appendChild(l1);
      var mark = h('div', 'mw-nl-mark', '<span aria-hidden="true"></span>'); track.appendChild(mark);
      wrap.appendChild(track); body.appendChild(wrap);
      function place(i) { pos = i; mark.style.left = (i / n * 100) + '%'; mark.classList.add('mw-on'); track.setAttribute('aria-valuenow', String(i)); }
      if (task.mode === 'read') {
        place(task.at); mark.classList.add('mw-nl-arrow'); pos = null;
        track.setAttribute('aria-label', 'חץ על ישר המספרים');
        kp = keypad(changed, 7); body.appendChild(kp.el);
        return {
          get: kp.get, set: function () { kp.set(task.ans); }, clear: kp.clear, lock: kp.lock
        };
      }
      track.classList.add('mw-nl-place');
      body.appendChild(h('div', 'mw-nl-help', 'הקישו על הקו או גררו את הסימן'));
      track.tabIndex = 0; track.setAttribute('role', 'slider');
      track.setAttribute('aria-label', 'ישר המספרים: הקישו או גררו כדי לשים סימן');
      track.setAttribute('aria-valuemin', '0'); track.setAttribute('aria-valuemax', String(n));
      var drag = false;
      function fromX(x) {
        var r = track.getBoundingClientRect(); var i = Math.round((x - r.left) / r.width * n);
        i = Math.max(0, Math.min(n, i)); if (i !== pos) { place(i); changed(); }
      }
      track.addEventListener('pointerdown', function (e) { if (locked) return; drag = true; try { track.setPointerCapture(e.pointerId); } catch (_) {} fromX(e.clientX); e.preventDefault(); });
      track.addEventListener('pointermove', function (e) { if (drag && !locked) fromX(e.clientX); });
      function end() { drag = false; }
      track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
      track.addEventListener('keydown', function (e) {
        if (locked) return;
        var k = e.key, i = pos === null ? Math.floor(n / 2) : pos;
        if (k === 'ArrowRight' || k === 'ArrowUp') i = Math.min(n, (pos === null ? i - 1 : i) + 1);
        else if (k === 'ArrowLeft' || k === 'ArrowDown') i = Math.max(0, (pos === null ? i + 1 : i) - 1);
        else return;
        e.preventDefault(); place(i); changed();
      });
      return {
        get: function () { return pos === null ? null : task.from + pos * step; },
        set: function () { place(task.at); },
        clear: function () { pos = null; mark.classList.remove('mw-on'); track.removeAttribute('aria-valuenow'); },
        lock: function (b) { locked = b; track.classList.toggle('mw-locked', b); }
      };
    },

    grid: function (body, task, changed) {
      var rows = task.rows, cols = task.cols, on = {}, locked = false;
      var cnt = h('div', 'mw-gr-cnt'); cnt.setAttribute('aria-live', 'polite');
      var g = h('div', 'mw-gr'); g.setAttribute('dir', 'ltr');
      g.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(44px, 1fr))';
      g.style.maxWidth = (cols * 52) + 'px';
      var cells = [];
      for (var i = 0; i < rows * cols; i++) (function (i) {
        var c = btn('mw-gr-c', '', 'משבצת ' + (Math.floor(i / cols) + 1) + ', ' + (i % cols + 1));
        c.dataset.i = i; c.setAttribute('aria-pressed', 'false');
        c.addEventListener('click', function (e) { if (e.detail === 0) toggle(i, !on[i]); }); /* keyboard */
        g.appendChild(c); cells.push(c);
      })(i);
      var paint = null;
      function cellAt(x, y) { var el = document.elementFromPoint(x, y); return el && el.classList && el.classList.contains('mw-gr-c') && g.contains(el) ? Number(el.dataset.i) : -1; }
      function toggle(i, v) {
        if (locked || i < 0 || !!on[i] === v) return;
        if (v) on[i] = 1; else delete on[i];
        cells[i].classList.toggle('mw-on', v); cells[i].setAttribute('aria-pressed', String(v));
        draw(); changed();
      }
      g.addEventListener('pointerdown', function (e) {
        var i = cellAt(e.clientX, e.clientY); if (locked || i < 0) return;
        paint = !on[i]; toggle(i, paint); e.preventDefault();
      });
      g.addEventListener('pointermove', function (e) { if (paint !== null) toggle(cellAt(e.clientX, e.clientY), paint); });
      function stop() { paint = null; }
      g.addEventListener('pointerup', stop); g.addEventListener('pointercancel', stop); g.addEventListener('pointerleave', stop);
      function list() { return Object.keys(on).map(Number); }
      function draw() {
        var s = gridStats(list(), rows, cols);
        cnt.innerHTML = '<span>שטח: <b>' + s.area + '</b></span>' + (task.showPerim ? '<span>היקף: <b>' + (s.area ? s.perim : 0) + '</b></span>' : '');
      }
      body.appendChild(cnt); body.appendChild(g); draw();
      function setAll(arr) { on = {}; cells.forEach(function (c, i) { c.classList.remove('mw-on'); c.setAttribute('aria-pressed', 'false'); }); arr.forEach(function (i) { on[i] = 1; cells[i].classList.add('mw-on'); cells[i].setAttribute('aria-pressed', 'true'); }); draw(); }
      return {
        get: function () { var l = list(); return l.length ? l : null; },
        set: function () { setAll(task.ans); },
        clear: function () { setAll([]); },
        lock: function (b) { locked = b; g.classList.toggle('mw-locked', b); cells.forEach(function (c) { c.disabled = b; }); }
      };
    },

    order: function (body, task, changed) {
      var items = task.items, placed = [], locked = false, N = items.length;
      var slots = h('div', 'mw-or-slots'), pool = h('div', 'mw-or-pool');
      var slotEls = [], chipEls = [];
      for (var s = 0; s < N; s++) (function (s) {
        var b = btn('mw-or-slot', '', 'מקום ' + (s + 1));
        b.addEventListener('click', function () { if (!locked && placed[s] !== undefined) { placed.splice(s, 1); draw(); changed(); } });
        slots.appendChild(b); slotEls.push(b);
      })(s);
      items.forEach(function (v, k) {
        var c = btn('mw-or-chip', B(fmt(v)));
        c.addEventListener('click', function () { if (!locked && placed.indexOf(k) < 0) { placed.push(k); draw(); changed(); } });
        pool.appendChild(c); chipEls.push(c);
      });
      var cap = h('div', 'mw-or-cap', '<span>1 = ' + (task.desc ? 'הכי גדול' : 'הכי קטן') + '</span>');
      function draw() {
        slotEls.forEach(function (b, s) {
          var k = placed[s];
          b.innerHTML = '<span class="mw-or-i" aria-hidden="true">' + (s + 1) + '</span>' + (k === undefined ? '' : B(fmt(items[k])));
          b.classList.toggle('mw-full', k !== undefined); b.disabled = locked || k === undefined;
          if (k !== undefined) b.setAttribute('aria-label', 'מקום ' + (s + 1) + ': ' + fmt(items[k]) + ', הקישו כדי להחזיר');
        });
        chipEls.forEach(function (c, k) { var used = placed.indexOf(k) >= 0; c.classList.toggle('mw-used', used); c.disabled = locked || used; });
      }
      body.appendChild(slots); body.appendChild(cap); body.appendChild(pool); draw();
      return {
        get: function () { return placed.length === N ? placed.map(function (k) { return items[k]; }) : null; },
        set: function () { placed = task.ans.map(function (v) { return items.indexOf(v); }); draw(); },
        clear: function () { placed = []; draw(); },
        lock: function (b) { locked = b; draw(); }
      };
    }
  };

  function render(el, task, onAnswer, opts) {
    opts = opts || {};
    if (!BUILD[task.type]) throw new Error('MW.render: unknown type ' + task.type);
    el.innerHTML = '';
    var rootEl = h('div', 'mw mw-' + task.type);
    var pr = h('div', 'mw-prompt', task.prompt);
    var body = h('div', 'mw-body');
    var fb = h('div', 'mw-fb'); fb.setAttribute('role', 'status'); fb.setAttribute('aria-live', 'polite');
    var go = btn('mw-check', 'בודקים'); go.disabled = true;
    rootEl.appendChild(pr); rootEl.appendChild(body); rootEl.appendChild(fb); rootEl.appendChild(go);
    el.appendChild(rootEl);
    var locked = false, lastWrong = null, alive = true;
    function key(v) { return v === null ? null : JSON.stringify(v); }
    function changed() {
      if (!alive) return;
      var v = w.get();
      if (fb.className !== 'mw-fb') { fb.className = 'mw-fb'; fb.innerHTML = ''; }
      go.disabled = locked || v === null || key(v) === lastWrong;
    }
    var w = BUILD[task.type](body, task, changed);
    function feedback(kind, html) { fb.className = 'mw-fb mw-fb-' + kind; fb.innerHTML = html; }
    go.addEventListener('click', function () {
      if (locked) return;
      var v = w.get(); if (v === null) return;
      var r = judge(task, v);
      if (r.ok) {
        locked = true; w.lock(true); go.disabled = true;
        feedback('ok', '<span class="mw-ic" aria-hidden="true">✓</span> נכון!');
      } else {
        lastWrong = key(v); go.disabled = true;
        feedback('bad', '<span class="mw-ic" aria-hidden="true">✗</span> עוד לא' + (r.why ? ' — ' + r.why : ''));
        if (opts.feedback !== false) { rootEl.classList.remove('mw-shake'); void rootEl.offsetWidth; rootEl.classList.add('mw-shake'); }
      }
      if (opts.feedback === false) { fb.className = 'mw-fb'; fb.innerHTML = ''; }
      if (typeof onAnswer === 'function') onAnswer(r.ok, v);
    });
    rootEl.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !go.disabled && e.target === document.activeElement && !/BUTTON/.test(e.target.tagName)) { go.click(); e.preventDefault(); } });
    return {
      reset: function () { locked = false; lastWrong = null; w.lock(false); w.clear(); fb.className = 'mw-fb'; fb.innerHTML = ''; go.disabled = true; rootEl.classList.remove('mw-shown'); },
      showAnswer: function () {
        locked = true; w.lock(false); w.set(); w.lock(true); go.disabled = true;
        rootEl.classList.add('mw-shown');
        feedback('show', '<span class="mw-ic" aria-hidden="true">👀</span> זו התשובה הנכונה');
      },
      destroy: function () { alive = false; el.innerHTML = ''; }
    };
  }

  MW.render = render;
  if (typeof module !== 'undefined' && module.exports) module.exports = MW;
  if (root) root.MW = MW;
})(typeof window !== 'undefined' ? window : null);
