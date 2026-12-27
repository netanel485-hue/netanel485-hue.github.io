/* חשבון כיתה ה׳ — מחוללי שאלות: מספרים שלמים, שברים (תוספות) ומספרים עשרוניים. 25/12/2026.
   לפי תוכנית הלימודים 2006 לכיתה ה׳ (בתוקף בתשפ״ז). כל מחולל: G5.<id>(L) → {text, opts, ans, why, hint, steps, viz} או משימת הקלדה. */
window.G5 = (function () {
  'use strict';
  var tr = TR.tr;
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function M(x) { return '<span class="m">' + x + '</span>'; }
  function N(n) { return M(fmt(n)); }
  function F(n, d) { return '<span class="frac"><span class="top">' + n + '</span><span class="bot">' + d + '</span></span>'; }
  function X(w, n, d) { return !n ? M(w) : !w ? F(n, d) : M(w) + F(n, d); }
  function V(n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? M(n) : X(Math.floor(n / d), n % d, d); }
  function E(s) { return '<bdi dir="ltr" class="mx-ex">' + s + '</bdi>'; }
  function dec(k) { var i = Math.floor(k / 1000), f = String(k % 1000); while (f.length < 3) f = '0' + f; f = f.replace(/0+$/, ''); return fmt(i) + (f ? '.' + f : ''); }
  function D(k) { return M(dec(k)); }
  /* four options: the answer, then mistakes children really make, then close values */
  function opts(ans, wrong, fill) {
    var o = [ans], g = 0;
    wrong.forEach(function (w) { if (w != null && o.length < 4 && o.indexOf(w) < 0) o.push(w); });
    while (fill && o.length < 4 && g++ < 60) { var w = fill(g); if (w != null && o.indexOf(w) < 0) o.push(w); }
    return shuffle(o);
  }
  function Q(o) { return { text: o.text, viz: o.viz || '', opts: o.opts, ans: o.ans, why: o.why, hint: o.hint, steps: o.steps || [o.why] }; }
  function typed(o, n) { return { kind: 'mw', type: 'keypad', prompt: o.text + (o.viz ? '<div class="viz">' + o.viz + '</div>' : ''), ans: n, why: o.why, hint: o.hint, steps: o.steps || [o.why] }; }
  /* a question whose answer is a whole number: options, or (level 2 and up, sometimes) typed */
  function whole(o, n, wrong, L, unit, step) {
    if (!unit && L > 1 && n < 1e7 && Math.random() < 0.35) return typed(o, n);
    var u = function (x) { return unit ? unit(x) : N(x); }, s = step || (n > 400 ? 100 : n > 60 ? 10 : 1);
    o.ans = u(n);
    o.opts = opts(o.ans, wrong.filter(function (x) { return x > 0 && x === Math.floor(x) && x !== n; }).map(u), function (g) { var x = n + (g % 2 ? 1 : -1) * s * Math.ceil(g / 2); return x > 0 ? u(x) : null; });
    return Q(o);
  }
  function decimal(o, k, wrong, L) {
    if (L > 1 && k < 1e6 && Math.random() < 0.3) return { kind: 'mw', type: 'dec-add', prompt: o.text, ans: k, why: o.why, hint: o.hint, steps: o.steps || [o.why] };
    o.ans = D(k);
    var u = k % 10 ? 1 : k % 100 ? 10 : 100;
    o.opts = opts(o.ans, wrong.filter(function (x) { return x > 0 && x === Math.floor(x) && x !== k; }).map(D), function (g) { var x = k + (g % 2 ? 1 : -1) * u * Math.ceil(g / 2); return x > 0 ? D(x) : null; });
    return Q(o);
  }

  /* ---------- order of operations: tokens → value and steps ---------- */
  function toks(s) { return s.replace(/,/g, '').match(/\d+|[()+\-−×÷]/g).map(function (t) { return /\d/.test(t) ? +t : t; }); }
  function calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b; }
  function next(t) {        /* index of the operation that comes first */
    var a = 0, b = t.length, i;
    for (i = 0; i < t.length; i++) { if (t[i] === '(') a = i + 1; if (t[i] === ')') { b = i; break; } }
    if (b === t.length) a = 0;
    for (i = a; i < b; i++) if (t[i] === '×' || t[i] === '÷') return i;
    for (i = a; i < b; i++) if (t[i] === '+' || t[i] === '−') return i;
    return -1;
  }
  function apply(t, i) {
    var r = t.slice(0, i - 1).concat([calc(t[i - 1], t[i], t[i + 1])], t.slice(i + 2)), k = i - 1;
    if (r[k - 1] === '(' && r[k + 1] === ')') r = r.slice(0, k - 1).concat([r[k]], r.slice(k + 2));
    return r;
  }
  function show(t) { return t.map(function (x) { return typeof x === 'number' ? fmt(x) : x; }).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')'); }
  function solve(s) {
    var t = toks(s), st = [], ok = true;
    while (t.length > 1) {
      var i = next(t), v = calc(t[i - 1], t[i], t[i + 1]); if (v < 0 || v !== Math.floor(v)) ok = false;
      var par = t.indexOf('(') >= 0, md = t[i] === '×' || t[i] === '÷', ex = E(M(fmt(t[i - 1]) + ' ' + t[i] + ' ' + fmt(t[i + 1]) + ' = ' + fmt(v)));
      var word = par ? tr('בסוגריים: ', 'In the brackets: ') : md ? tr('כפל וחילוק קודם: ', 'Multiply and divide first: ') : tr('עכשיו חיבור וחיסור משמאל לימין: ', 'Now add and subtract from left to right: ');
      st.push(word + ex); t = apply(t, i);
    }
    return { v: t[0], steps: st, ok: ok };
  }
  function leftToRight(s) { var t = toks(s).filter(function (x) { return x !== '(' && x !== ')'; }), v = t[0]; for (var i = 1; i < t.length; i += 2) v = calc(v, t[i], t[i + 1]); return v; }
  function noBrackets(s) { return solve(s.replace(/[()]/g, '')).v; }
  function expr(L) {
    var a, b, c, d;
    switch (L === 1 ? pick(['ab', 'mb', 'pm']) : L === 2 ? pick(['sd', 'mm', 'pmp', 'dp', 'spm']) : pick(['lr', 'dm', 'spm3', 'pp', 'long', 'mpd'])) {
      case 'ab': return R(4, 30) + ' + ' + R(3, 9) + ' × ' + R(2, 9);
      case 'mb': a = R(3, 9); b = R(3, 9); return a + ' × ' + b + ' − ' + R(2, a * b - 2);
      case 'pm': return '(' + R(2, 9) + ' + ' + R(2, 9) + ') × ' + R(2, 9);
      case 'sd': b = R(2, 9); c = R(2, 9); return R(c + 5, 50) + ' − ' + b * c + ' ÷ ' + b;
      case 'mm': return R(3, 9) + ' × ' + R(3, 9) + ' + ' + R(2, 9) + ' × ' + R(2, 9);
      case 'pmp': a = R(8, 20); b = R(2, a - 3); return '(' + a + ' − ' + b + ') × ' + R(2, 6) + ' + ' + R(3, 20);
      case 'dp': c = R(2, 6); d = R(2, 4); return (c + d) * R(3, 9) + ' ÷ (' + c + ' + ' + d + ')';
      case 'spm': b = R(3, 8); c = R(2, 6); return R(b * c + 5, 80) + ' − ' + b + ' × ' + c;
      case 'lr': a = R(30, 80); b = R(8, 25); return a + ' − ' + b + ' + ' + R(5, 20);
      case 'dm': b = R(3, 9); c = R(2, 6); return b * c * R(2, 5) + ' ÷ ' + b + ' × ' + c;
      case 'spm3': b = R(2, 7); c = R(2, 7); d = R(2, 6); return R((b + c) * d + 5, 120) + ' − (' + b + ' + ' + c + ') × ' + d;
      case 'pp': a = R(9, 20); b = R(2, 7); return '(' + a + ' − ' + b + ') × (' + R(2, 6) + ' + ' + R(2, 6) + ')';
      case 'long': c = R(2, 9); return R(3, 9) + ' × ' + R(3, 9) + ' + ' + c * R(3, 9) + ' ÷ ' + c + ' − ' + R(2, 8);
      default: b = R(6, 12); c = R(2, b - 2); d = pick([2, 3, 4]); return '100 − ' + d + ' × (' + b + ' − ' + c + ')';
    }
  }
  function goodExpr(L, differ) { for (var i = 0; i < 200; i++) { var s = expr(L), r = solve(s); if (r.ok && r.v >= 0 && (!differ || leftToRight(s) !== r.v)) return { s: s, v: r.v, steps: r.steps }; } return { s: '6 + 4 × 5', v: 26, steps: solve('6 + 4 × 5').steps }; }
  function n1(L) {
    var hint = tr('קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.', 'Brackets first, then multiplication and division, and addition and subtraction last.'), x = goodExpr(L, Math.random() < .8);
    if (Math.random() < .25) {
      var t = toks(x.s), i = next(t), p = function (j) { return M(fmt(t[j - 1]) + ' ' + t[j] + ' ' + fmt(t[j + 1])); }, wr = [];
      t.forEach(function (o, j) { if (j !== i && /[+−×÷]/.test(o) && typeof t[j - 1] === 'number' && typeof t[j + 1] === 'number') wr.push(p(j)); });
      var many = t.filter(function (o) { return o === '('; }).length > 1 || t.indexOf('(') < 0 && t.filter(function (o) { return o === '×' || o === '÷'; }).length > 1;   /* two brackets or two products: any of them can go first */
      if (wr.length && !many) return Q({ text: tr('מה מחשבים קודם בתרגיל ', 'What do you calculate first in ') + E(M(x.s)) + '?', ans: p(i), opts: opts(p(i), wr.concat([tr('לא משנה, אפשר בכל סדר', 'It does not matter, any order works')])), hint: hint,
        why: tr('מתחילים ב־' + p(i) + '. התוצאה של כל התרגיל: ' + N(x.v), 'Start with ' + p(i) + '. The result of the whole exercise: ' + N(x.v)), steps: x.steps });
    }
    var l = leftToRight(x.s), nb = x.s.indexOf('(') >= 0 ? noBrackets(x.s) : l;
    return whole({ text: tr('חשבו: ', 'Calculate: ') + E(M(x.s + ' = ?')), hint: hint, why: E(M(x.s + ' = ' + fmt(x.v))), steps: x.steps }, x.v, [l, nb, x.v + 10, x.v - 1, x.v + 1], L);
  }

  /* ---------- multiplication in columns ---------- */
  function n2(L) {
    var a, b, k = Math.random();
    if (L > 1 && k < .3) {         /* same product, without calculating */
      a = pick([15, 25, 35, 45, 18, 24]); b = 2 * R(3, 12); if (b === a) b += 2;
      var good = E(M(2 * a + ' × ' + b / 2)), w = [E(M(2 * a + ' × ' + b)), a + 1 === b ? null : E(M((a + 1) + ' × ' + (b - 1))), E(M(a + 10 + ' × ' + (b - 10 > 0 ? b - 10 : b + 10))), E(M(2 * a + ' × ' + 2 * b))];
      return Q({ text: tr('בלי לחשב: לאיזה תרגיל יש אותה תוצאה כמו ', 'Without calculating: which exercise has the same result as ') + E(M(a + ' × ' + b)) + '?', ans: good, opts: opts(good, w),
        hint: tr('אם גורם אחד גדל פי 2, השני צריך לקטון פי 2.', 'If one factor is doubled, the other one has to be halved.'), why: E(M(a + ' × ' + b + ' = ' + 2 * a + ' × ' + b / 2 + ' = ' + fmt(a * b))),
        steps: [E(M(a + ' × 2 = ' + 2 * a)), E(M(b + ' ÷ 2 = ' + b / 2)), tr('פי 2 ואז חצי: התוצאה לא משתנה', 'Double and then half: the result does not change')] });
    }
    if (L === 1) { a = R(12, 39); b = R(12, 25); } else if (L === 2) { a = Math.random() < .5 ? R(34, 98) : R(112, 320); b = R(23, 79); } else { a = R(204, 890); b = Math.random() < .8 ? R(24, 96) : R(112, 325); }
    if (b % 10 === 0) b++; if (a % 10 === 0) a++;
    var u = b % 10, t = b - u, big = b > 99, h = big ? b - b % 100 : 0, tn = big ? b % 100 - u : t, p = a * b;
    var st = [E(M(a + ' × ' + u + ' = ' + fmt(a * u)))]; if (tn) st.push(E(M(a + ' × ' + tn + ' = ' + fmt(a * tn)))); if (big) st.push(E(M(a + ' × ' + h + ' = ' + fmt(a * h))));
    st.push(tr('מחברים: ', 'Add: ') + E(M([a * u].concat(tn ? [a * tn] : [], big ? [a * h] : []).map(fmt).join(' + ') + ' = ' + fmt(p))));
    return whole({ text: tr('חשבו במאונך: ', 'Calculate in columns: ') + E(M(a + ' × ' + b)), hint: tr('מפרקים את ' + N(b) + ': כופלים ביחידות, כופלים בעשרות, ומחברים.', 'Split ' + N(b) + ': multiply by the ones, multiply by the tens, and add.'), why: E(M(a + ' × ' + b + ' = ' + fmt(p))), steps: st },
      p, [a * u + a * (t / 10), a * t, p + 100, p - 10 * a, p + 10], L, null, 100);
  }

  /* ---------- division ---------- */
  function divSteps(n, d) {
    var s = String(n), rem = 0, st = [], began = false;
    for (var i = 0; i < s.length; i++) {
      var p = rem * 10 + +s[i], q = Math.floor(p / d);
      if (!began && !q && i < s.length - 1) { rem = p; continue; } began = true; rem = p - q * d;
      st.push(tr('כמה פעמים ' + N(d) + ' נכנס ב־' + N(p) + '? ', 'How many times does ' + N(d) + ' fit in ' + N(p) + '? ') + M(q) + ' · ' + E(M(p + ' − ' + q * d + ' = ' + rem)));
    }
    return st;
  }
  function rq(q, r) { return tr(N(q) + ' שארית ' + N(r), N(q) + ' remainder ' + N(r)); }
  function n3(L) {
    var d, q, n, r, k = Math.random(), hint = tr('מחלקים שלב אחר שלב: כמה פעמים נכנס, כופלים, מחסרים, מורידים ספרה.', 'Divide step by step: how many times does it fit, multiply, subtract, bring down a digit.');
    if (k < .2) {                  /* what is bigger, without calculating */
      d = R(12, 25); var e = d + pick([5, 8, 11]); n = d * e * R(1, 3); var big = Math.random() < .5;
      var A = E(M(fmt(n) + ' ÷ ' + d)), B = E(M(fmt(n) + ' ÷ ' + e)), ans = big ? A : B;
      return Q({ text: tr('בלי לחשב: באיזה תרגיל התוצאה ' + (big ? 'גדולה' : 'קטנה') + ' יותר?', 'Without calculating: which exercise has the ' + (big ? 'bigger' : 'smaller') + ' result?'), ans: ans, opts: shuffle([A, B]).concat([tr('התוצאות שוות', 'The results are equal')]),
        hint: tr('מחלקים אותה כמות. ליותר קבוצות, או לפחות?', 'The same amount is shared. Into more groups, or fewer?'), why: tr('ככל שהמחלק גדול יותר, כל חלק קטן יותר: ', 'The bigger the divisor, the smaller each part: ') + E(M(fmt(n) + ' ÷ ' + d + ' = ' + fmt(n / d))) + ', ' + E(M(fmt(n) + ' ÷ ' + e + ' = ' + fmt(n / e))) });
    }
    if (L === 1) {
      if (k < .55) { d = R(2, 9) * 10; q = R(3, 20); n = d * q; hint = tr('מחלקים קודם ב־10, ואחר כך ב־' + M(d / 10) + '.', 'Divide by 10 first, and then by ' + M(d / 10) + '.');
        return whole({ text: tr('חשבו: ', 'Calculate: ') + E(M(fmt(n) + ' ÷ ' + d)), hint: hint, why: E(M(fmt(n) + ' ÷ ' + d + ' = ' + fmt(q))), steps: [E(M(fmt(n) + ' ÷ 10 = ' + fmt(n / 10))), E(M(fmt(n / 10) + ' ÷ ' + d / 10 + ' = ' + fmt(q)))] }, q, [q * 10, q + 1, q - 1, q + 10], L); }
      d = R(3, 9); q = R(24, 160); n = d * q;
    } else if (L === 2) { d = R(12, 35); q = R(12, 39); n = d * q; }
    else if (k < .5) { d = R(12, 45); q = Math.random() < .3 ? R(1, 3) * 100 + R(2, 9) : R(41, 210); n = d * q; }
    else {
      d = R(12, 35); q = R(11, 48); r = R(1, d - 1); n = d * q + r;
      if (k < .72) return whole({ text: tr(N(n) + ' תלמידים נוסעים לטיול. בכל אוטובוס יש ' + N(d) + ' מקומות. כמה אוטובוסים צריך?', N(n) + ' students are going on a trip. Each bus has ' + N(d) + ' seats. How many buses are needed?'), hint: tr('גם מי שנשאר בשארית צריך מקום באוטובוס.', 'The students in the remainder need a seat too.'),
        why: tr(E(M(fmt(n) + ' ÷ ' + d)) + ' הם ' + rq(q, r) + '. צריך עוד אוטובוס לשארית: ' + N(q + 1), E(M(fmt(n) + ' ÷ ' + d)) + ' is ' + rq(q, r) + '. One more bus is needed for the remainder: ' + N(q + 1)), steps: divSteps(n, d).concat([tr('מוסיפים אוטובוס אחד לשארית', 'Add one bus for the remainder')]) }, q + 1, [q, r, q + 2, q + r], 1);
      var a = rq(q, r);
      return Q({ text: tr('חשבו: ', 'Calculate: ') + E(M(fmt(n) + ' ÷ ' + d)), ans: a, opts: opts(a, [rq(q - 1, r), rq(q, r === d - 1 ? r - 1 : r + 1), rq(q + 1, r), rq(q + 10, r)]), hint: tr('השארית תמיד קטנה מהמחלק. אפשר לבדוק בכפל.', 'The remainder is always smaller than the divisor. You can check by multiplying.'), why: E(M(d + ' × ' + q + ' + ' + r + ' = ' + fmt(n))), steps: divSteps(n, d) });
    }
    return whole({ text: tr('חשבו: ', 'Calculate: ') + E(M(fmt(n) + ' ÷ ' + d)), hint: hint, why: tr(E(M(fmt(n) + ' ÷ ' + d + ' = ' + fmt(q))) + '. בדיקה: ' + E(M(d + ' × ' + q + ' = ' + fmt(n))), E(M(fmt(n) + ' ÷ ' + d + ' = ' + fmt(q))) + '. Check: ' + E(M(d + ' × ' + q + ' = ' + fmt(n)))), steps: divSteps(n, d) },
      q, [q > 99 && String(q).indexOf('0') > 0 ? +String(q).replace('0', '') : q + 10, q - 1, q + 1, q - 10], L);
  }

  /* ---------- estimation ---------- */
  function near(x, p) { return Math.round(x / p) * p; }
  function n4(L) {
    var a, b, k = Math.random(), hint, st, r, v, ex;
    if (k < .3) {                  /* rounding */
      var p = L === 1 ? pick([10, 100]) : L === 2 ? pick([100, 1000]) : pick([1000, 10000]); do { a = R(p * 2, p * 60); } while (a % p === p / 2 || a % p === 0);
      r = near(a, p); var nm = p === 10 ? tr('לעשרות', 'to the nearest ten') : p === 100 ? tr('למאות', 'to the nearest hundred') : p === 1000 ? tr('לאלפים', 'to the nearest thousand') : tr('לעשרות אלפים', 'to the nearest ten thousand');
      var lo = Math.floor(a / p) * p;
      return whole({ text: tr('עגלו את ' + N(a) + ' ' + nm, 'Round ' + N(a) + ' ' + TR.e(nm)), hint: tr('בין אילו שני מספרים עגולים הוא נמצא? למי הוא קרוב יותר?', 'Between which two round numbers is it? Which one is closer?'), why: tr(N(a) + ' נמצא בין ' + N(lo) + ' ל־' + N(lo + p) + ', וקרוב יותר ל־' + N(r) + '.', N(a) + ' is between ' + N(lo) + ' and ' + N(lo + p) + ', and it is closer to ' + N(r) + '.') }, r, [r === lo ? lo + p : lo, near(a, p / 10), near(a, p * 10), r + 2 * p], L, null, p);
    }
    if (k < .7 || L === 1) {       /* product */
      a = R(2, 9) * 10 + pick([-2, -1, 1, 2]); b = (L === 1 ? R(2, 5) * 10 : R(2, 9) * (L === 3 ? 100 : 10)) + pick([-2, -1, 1, 2]); var ra = near(a, 10), rb = near(b, L === 3 ? 100 : 10); v = ra * rb; ex = E(M(a + ' × ' + b)); st = [E(M(a)) + ' ≈ ' + N(ra), E(M(b)) + ' ≈ ' + N(rb), E(M(ra + ' × ' + rb + ' = ' + fmt(v)))];
    } else { b = R(2, 9) * 10 + pick([-1, 1]); var rq0 = R(3, 9) * 10, rb2 = near(b, 10); v = rq0; a = rb2 * rq0 + pick([-1, 1]) * R(3, 19); ex = E(M(fmt(a) + ' ÷ ' + b)); st = [N(a) + ' ≈ ' + N(rb2 * rq0), N(b) + ' ≈ ' + N(rb2), E(M(fmt(rb2 * rq0) + ' ÷ ' + rb2 + ' = ' + rq0))]; }
    return whole({ text: tr('בלי לחשב בדיוק: ' + ex + ' זה בערך…', 'Without an exact calculation: ' + ex + ' is about…'), hint: tr('מעגלים כל מספר ואז מחשבים בעל פה.', 'Round each number, and then calculate in your head.'), why: tr('אחרי העיגול: ', 'After rounding: ') + N(v), steps: st }, v, [v / 10, v * 10, v * 2, v * 5], 1, null, v);
  }

  /* ---------- divisibility and primes ---------- */
  function prime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function sum(n) { return String(n).split('').reduce(function (s, x) { return s + +x; }, 0); }
  function factors(n) { var o = [], d = 2; while (n > 1) { if (n % d === 0) { o.push(d); n /= d; } else d++; } return o; }
  function rule(d) {
    return d === 2 ? tr('מספר מתחלק ב־2 אם ספרת היחידות זוגית.', 'A number is divisible by 2 if its ones digit is even.') : d === 5 ? tr('מספר מתחלק ב־5 אם ספרת היחידות היא 0 או 5.', 'A number is divisible by 5 if its ones digit is 0 or 5.')
      : d === 10 ? tr('מספר מתחלק ב־10 אם ספרת היחידות היא 0.', 'A number is divisible by 10 if its ones digit is 0.') : d === 6 ? tr('מספר מתחלק ב־6 אם הוא מתחלק גם ב־2 וגם ב־3.', 'A number is divisible by 6 if it is divisible by both 2 and 3.')
        : tr('מספר מתחלק ב־' + d + ' אם סכום הספרות שלו מתחלק ב־' + d + '.', 'A number is divisible by ' + d + ' if the sum of its digits is divisible by ' + d + '.');
  }
  function n5(L) {
    var k = Math.random(), a, w = [], x, d;
    if (k < .5) {
      d = L === 1 ? pick([2, 5, 10]) : L === 2 ? pick([3, 9, 5]) : pick([6, 9, 3]); var lo = L === 1 ? 30 : 100, hi = L === 1 ? 300 : 990;
      do { a = R(lo, hi); } while (a % d);
      while (w.length < 3) { x = R(lo, hi); if (x % d && x !== a && w.indexOf(x) < 0 && (d !== 6 || x % 2 === 0 || x % 3 === 0)) w.push(x); }
      return Q({ text: tr('איזה מספר מתחלק ב־' + M(d) + ' בלי שארית?', 'Which number is divisible by ' + M(d) + ' with no remainder?'), ans: N(a), opts: opts(N(a), w.map(N)), hint: rule(d), why: E(M(fmt(a) + ' ÷ ' + d + ' = ' + fmt(a / d))),
        steps: [rule(d)].concat(d === 3 || d === 9 || d === 6 ? [tr('סכום הספרות של ' + N(a) + ': ', 'The sum of the digits of ' + N(a) + ': ') + E(M(String(a).split('').join(' + ') + ' = ' + sum(a)))] : [tr('ספרת היחידות של ' + N(a) + ' היא ' + M(a % 10), 'The ones digit of ' + N(a) + ' is ' + M(a % 10))], [E(M(fmt(a) + ' ÷ ' + d + ' = ' + fmt(a / d)))]) });
    }
    if (k < .75 || L === 1) {
      var top = L === 1 ? 30 : L === 2 ? 60 : 100, P = [], C = []; for (x = 2; x <= top; x++) (prime(x) ? P : C).push(x);
      C = C.filter(function (c) { return L === 1 || c % 2 || Math.random() < .3; });
      var wantP = Math.random() < .5; a = pick(wantP ? P : C); var pool = shuffle((wantP ? C : P).slice()).slice(0, 3), f = wantP ? 0 : factors(a)[0];
      return Q({ text: wantP ? tr('איזה מספר ראשוני?', 'Which number is prime?') : tr('איזה מספר פריק (לא ראשוני)?', 'Which number is composite (not prime)?'), ans: M(a), opts: opts(M(a), pool.map(M)), hint: tr('למספר ראשוני יש רק שני מחלקים: 1 והוא עצמו.', 'A prime number has only two factors: 1 and itself.'),
        why: wantP ? tr(M(a) + ' מתחלק רק ב־1 ובעצמו, ולכן הוא ראשוני.', M(a) + ' is divisible only by 1 and by itself, so it is prime.') : tr(M(a) + ' פריק, כי ' + E(M(f + ' × ' + a / f + ' = ' + a)), M(a) + ' is composite, because ' + E(M(f + ' × ' + a / f + ' = ' + a))),
        steps: wantP ? pool.map(function (c) { var g = factors(c)[0]; return tr(M(c) + ' פריק: ', M(c) + ' is composite: ') + E(M(g + ' × ' + c / g + ' = ' + c)); }).concat([tr('נשאר ' + M(a), M(a) + ' is left')]) : [E(M(f + ' × ' + a / f + ' = ' + a)), tr('לשאר המספרים יש רק שני מחלקים', 'The other numbers have only two factors')] });
    }
    a = pick(L === 2 ? [12, 18, 20, 28, 30, 42, 45, 50] : [24, 36, 40, 54, 60, 72, 84, 90]); var fs = factors(a), good = E(M(fs.join(' × ')));
    var big = fs.slice(2), ww = [E(M([fs[0] * fs[1]].concat(big).join(' × '))), E(M(fs.slice(1).join(' × '))), E(M(fs[0] + ' × ' + a / fs[0])), E(M(fs.map(function (z, i) { return i ? z : z + 1; }).join(' × ')))];
    if (fs.length === 2) ww[0] = E(M('1 × ' + a));
    return Q({ text: tr('איך מפרקים את ' + M(a) + ' לגורמים ראשוניים?', 'How do you split ' + M(a) + ' into prime factors?'), ans: good, opts: opts(good, ww), hint: tr('כל הגורמים צריכים להיות ראשוניים, והמכפלה שלהם היא המספר.', 'All the factors must be prime, and their product is the number.'), why: E(M(a + ' = ' + fs.join(' × '))),
      steps: fs.slice(0, -1).map(function (z, i) { var m = fs.slice(i).reduce(function (s, y) { return s * y; }, 1); return E(M(m + ' = ' + z + ' × ' + m / z)); }) });
  }

  /* ---------- fractions: what grade 5 adds to the questions of the fractions kit ---------- */
  function cop(d) { var n; do { n = R(1, d - 1); } while (gcd(n, d) > 1); return n; }
  function quotient(L) {
    var d = R(3, L === 1 ? 6 : 9), n; do { n = L === 1 ? R(1, d - 1) : R(2, 2 * d); } while (n % d === 0 || gcd(n, d) > 1);
    var a = L === 1 ? F(n, d) : X(Math.floor(n / d), n % d, d), it = pick([['עוגות', 'cakes'], ['פיצות', 'pizzas'], ['לחמים', 'loaves of bread']]), it1 = it[1] === 'cakes' ? 'cake' : it[1] === 'pizzas' ? 'pizza' : 'loaf of bread';
    if (n === 1) { n = 2; if (d % 2 === 0) d = 5; a = F(n, d); }
    return Q({ text: tr('מחלקים ' + M(n) + ' ' + it[0] + ' שווה בשווה בין ' + M(d) + ' ילדים. כמה מקבל כל ילד?', M(n) + ' ' + it[1] + ' are shared equally between ' + M(d) + ' children. How much does each child get?'), ans: a,
      opts: opts(a, [V(d, n), F(1, d), n + 1 === d ? F(1, 2) : V(n + 1, d), F(1, n)].filter(function (x) { return x !== V(n, d); }), function (g) { var x = V(n + g + 1, d); return x === V(n, d) ? null : x; }), hint: tr('קו השבר הוא גם סימן של חילוק.', 'The fraction line is also a division sign.'), why: E(M(n + ' ÷ ' + d) + ' = ' + F(n, d) + (n > d ? ' = ' + a : '')),
      steps: [tr('מכל אחד מחלקים ל־' + M(d) + ': כל ילד מקבל ' + F(1, d) + ' מכל ' + it[0].replace('עוגות', 'עוגה').replace('פיצות', 'פיצה').replace('לחמים', 'לחם'), 'Cut each one into ' + M(d) + ': every child gets ' + F(1, d) + ' of each ' + it1), tr('יש ' + M(n) + ', אז כל ילד מקבל ' + F(n, d), 'There are ' + M(n) + ', so every child gets ' + F(n, d))] });
  }
  function halfCompare(L) {
    var want = pick(['more', 'less']), a, b, w = [], g = 0; do { b = R(5, 12); a = cop(b); } while (want === 'more' ? 2 * a <= b : 2 * a >= b);
    while (w.length < 3 && g++ < 300) { var d = R(4, 12), n = cop(d); if (want === 'more' ? 2 * n < d : 2 * n > d) { var s = F(n, d); if (w.indexOf(s) < 0) w.push(s); } }
    return Q({ text: want === 'more' ? tr('איזה שבר גדול מחצי?', 'Which fraction is greater than a half?') : tr('איזה שבר קטן מחצי?', 'Which fraction is less than a half?'), ans: F(a, b), opts: opts(F(a, b), w), hint: tr('בחצי, המונה הוא בדיוק חצי מהמכנה.', 'In a half, the numerator is exactly half of the denominator.'),
      why: tr('חצי מ־' + M(b) + ' הוא ' + M(b / 2) + ', ו־' + M(a) + (want === 'more' ? ' גדול ממנו.' : ' קטן ממנו.'), 'Half of ' + M(b) + ' is ' + M(b / 2) + ', and ' + M(a) + (want === 'more' ? ' is greater.' : ' is less.')) });
  }

  /* ---------- decimals ---------- */
  var PLN = [null, tr('העשיריות', 'tenths'), tr('המאיות', 'hundredths'), tr('האלפיות', 'thousandths')], PLW = [null, tr('עשיריות', 'tenths'), tr('מאיות', 'hundredths'), tr('אלפיות', 'thousandths')];
  function d1(L) {
    var k = Math.random(), pl = L === 3 ? 3 : 2, w = R(0, 29), a = R(1, 9), b, c, x; do { b = R(1, 9); } while (b === a); do { c = R(1, 9); } while (c === a || c === b); if (L < 3) c = 0; x = w * 1000 + a * 100 + b * 10 + c;
    if (k < .3) {
      var i = R(1, pl), dg = [0, a, b, c][i], un = [0, 100, 10, 1][i];
      return Q({ text: tr('במספר ' + D(x) + ', כמה שווה הספרה ' + M(dg) + ' אחרי הנקודה?', 'In ' + D(x) + ', how much is the digit ' + M(dg) + ' after the point worth?'), ans: D(dg * un), opts: opts(D(dg * un), [D(dg * 1000), D(dg * 100), D(dg * 10), D(dg)], null), hint: tr('אחרי הנקודה באות עשיריות, אחר כך מאיות, ואחר כך אלפיות.', 'After the point come tenths, then hundredths, and then thousandths.'),
        why: tr('הספרה ' + M(dg) + ' נמצאת במקום ' + PLN[i] + ', ולכן היא שווה ' + D(dg * un) + '.', 'The digit ' + M(dg) + ' is in the ' + TR.e(PLN[i]) + ' place, so it is worth ' + D(dg * un) + '.') });
    }
    if (k < .55) {
      var n, p; if (L === 1) { p = pick([1, 2]); n = p === 1 ? R(2, 9) : R(11, 99); } else if (L === 2) { p = 2; n = pick([R(2, 9), R(11, 99)]); } else { p = 3; n = pick([R(2, 9), R(11, 99), R(101, 999)]); } if (n % 10 === 0) n++;
      var u = [0, 100, 10, 1][p], v = n * u;
      return Q({ text: tr('איך כותבים ' + M(n) + ' ' + PLW[p] + '?', 'How do you write ' + M(n) + ' ' + TR.e(PLW[p]) + '?'), ans: D(v), opts: opts(D(v), [p > 1 ? D(v * 10) : D(n * 10), n * 1000 === v ? null : D(n * 1000), v % 10 === 0 ? D(v / 10) : null, D(v * 100)], function (g) { return D(v + g * u); }), hint: tr(PLW[p] + ': ' + M(p) + (p === 1 ? ' ספרה' : ' ספרות') + ' אחרי הנקודה.', TR.cap(TR.e(PLW[p])) + ': ' + M(p) + (p === 1 ? ' digit' : ' digits') + ' after the point.').replace(M(1) + ' ספרה', 'ספרה אחת'),
        why: E(F(n, Math.pow(10, p)) + ' = ' + D(v)) });
    }
    if (k < .75) {
      var full = (w || 3) * 1000 + a * 100 + b * 10 + c, W = w || 3, sp = [W * 1000, a * 100, b * 10].concat(c ? [c] : []);
      return Q({ text: tr('איזה מספר מתקבל? ', 'Which number do you get? ') + E(sp.map(D).join(' + ')), ans: D(full), opts: opts(D(full), [D(W * 1000 + b * 100 + a * 10 + c), D(W * 1000 + (a + b) * 100 + c * 10), D(W * 10000 + a * 1000 + b * 100 + c * 10)], function (g) { return D(full + g * 100); }), hint: tr('כל ספרה נכנסת למקום שלה: עשיריות, מאיות, אלפיות.', 'Each digit goes into its own place: tenths, hundredths, thousandths.'), why: E(sp.map(D).join(' + ') + ' = ' + D(full)) });
    }
    /* 0.7 = 0.70 */
    var y = L === 1 ? a * 100 : L === 2 ? a * 100 + b * 10 : pick([a * 10, a * 100 + b * 10]), s = dec(y), eqv = M(s + '0');
    return Q({ text: tr('איזה מספר שווה בדיוק ל־' + M(s) + '?', 'Which number is exactly equal to ' + M(s) + '?'), ans: eqv, opts: opts(eqv, [D(y / 10).length ? M(dec(Math.floor(y / 10))) : null, M(s.replace('.', '.0')), M(+s.replace('0.', '') + '.0'), M(s + '1')].filter(function (z) { return z !== M(s); })), hint: tr('אפס בסוף, אחרי הנקודה, לא משנה את הערך.', 'A zero at the end, after the point, does not change the value.'),
      why: tr(M(s) + ' ו־' + eqv + ' הם אותו מספר: האפס בסוף לא מוסיף כלום.', M(s) + ' and ' + eqv + ' are the same number: the zero at the end adds nothing.') });
  }
  var FD1 = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]], FD2 = [[1, 20], [3, 20], [7, 20], [9, 20], [2, 25], [3, 25], [4, 25], [7, 50], [9, 50], [11, 50], [1, 8], [3, 8], [5, 8]];
  function d2(L) {
    var f, k = Math.random(), n, d, v, p, r;
    if (L === 1) { d = pick([10, 100]); do { n = d === 10 ? R(1, 9) : R(1, 99); } while (n % 10 === 0); } else { f = pick(L === 2 ? FD1 : FD2); n = f[0]; d = f[1]; }
    v = n * 1000 / d; p = d === 8 ? 1000 : L === 2 && d !== 4 ? 10 : 100; if (L === 1) p = d; r = p / d;
    var steps = r > 1 ? [tr('מרחיבים למכנה ' + M(p) + ': ', 'Expand to the denominator ' + M(p) + ': ') + E(F(n, d) + ' = ' + F(n * r, p)), E(F(n * r, p) + ' = ' + D(v))] : [E(F(n, d) + ' = ' + D(v))], hint = tr('מרחיבים את השבר למכנה 10, 100 או 1,000.', 'Expand the fraction to a denominator of 10, 100 or 1,000.');
    if (L === 1) hint = tr('עשיריות: ספרה אחת אחרי הנקודה. מאיות: שתי ספרות.', 'Tenths: one digit after the point. Hundredths: two digits.');
    var why = E(F(n, d) + ' = ' + D(v));
    if (k < .55) {
      var wr = [n * 1000 + d * (d < 10 ? 100 : 10), (d < 10 ? d * 100 : d * 10), n < 10 ? n * 100 : n * 10, n * 10, v * 10, n < 10 ? n : n].filter(function (z) { return z !== v && z > 0; });
      return Q({ text: tr('כתבו כמספר עשרוני: ', 'Write as a decimal: ') + F(n, d), ans: D(v), opts: opts(D(v), wr.map(D), function (g) { return D(v + g * 10); }), hint: hint, why: why, steps: steps });
    }
    var a = V(n, d), bad = [];[[n + 1, d], [n, d + 1], [1, n + 1], [n, d === 100 ? 10 : 100], [n + 2, d], [n, d * 2]].forEach(function (z) { if (z[0] < z[1] && z[0] * d !== n * z[1]) bad.push(V(z[0], z[1])); });
    return Q({ text: tr('איזה שבר שווה ל־' + D(v) + '?', 'Which fraction is equal to ' + D(v) + '?'), ans: a, opts: opts(a, bad), hint: tr('קוראים את המספר: כמה עשיריות או מאיות? ואז מצמצמים.', 'Read the number: how many tenths or hundredths? Then simplify.'), why: why, steps: [E(D(v) + ' = ' + F(v / (1000 / p), p))].concat(r > 1 ? [tr('מצמצמים ב־' + M(r) + ': ', 'Simplify by ' + M(r) + ': ') + a] : []) });
  }
  function d3(L) {
    var k = Math.random(), w = R(0, 12), x, ws, hint, a;
    if (k < .4) {                 /* biggest / smallest */
      var u = L === 1 ? 10 : L === 2 ? 10 : 1, set = {}, vals = [], big = Math.random() < .5;
      if (L === 1) { while (vals.length < 4) { x = w * 1000 + R(1, 99) * 10; if (!set[x]) { set[x] = 1; vals.push(x); } } }
      else { a = R(2, 8); vals = [w * 1000 + a * 100, w * 1000 + (a - 1) * 100 + R(6, 9) * 10 + (L === 3 ? R(1, 9) : 0), w * 1000 + a * 10 + (L === 3 ? R(1, 9) : 0), w * 1000 + a * 100 + (L === 3 ? R(1, 9) : R(1, 9) * 10)]; }
      var srt = vals.slice().sort(function (p, q) { return p - q; }), best = big ? srt[3] : srt[0];
      return Q({ text: big ? tr('איזה מספר הכי גדול?', 'Which number is the greatest?') : tr('איזה מספר הכי קטן?', 'Which number is the smallest?'), ans: D(best), opts: shuffle(vals.map(D)), hint: tr('משלימים אפסים בסוף, עד שלכולם אותו מספר ספרות אחרי הנקודה.', 'Add zeros at the end, until they all have the same number of digits after the point.'), why: tr('מהקטן לגדול: ', 'From smallest to greatest: ') + E(srt.map(D).join(' < ')),
        steps: [E(vals.map(function (z) { return M((z / 1000).toFixed(L === 3 ? 3 : 2)); }).join(', ')), tr('מהקטן לגדול: ', 'From smallest to greatest: ') + E(srt.map(D).join(' < '))] });
    }
    if (k < .75) {                /* rounding */
      var to = L === 1 ? 1000 : L === 2 ? 100 : pick([10, 100]), st = L === 1 ? 100 : to === 100 ? 10 : 1, r = R(1, 9); if (r === 5) r = pick([4, 6, 8]);
      var lo = R(3, 95) * to; x = lo + r * st; var v = r > 5 ? lo + to : lo, nm = to === 1000 ? tr('לשלם הקרוב', 'to the nearest whole number') : to === 100 ? tr('לעשירית הקרובה', 'to the nearest tenth') : tr('למאית הקרובה', 'to the nearest hundredth');
      return Q({ text: tr('עגלו את ' + D(x) + ' ' + nm, 'Round ' + D(x) + ' ' + TR.e(nm)), ans: D(v), opts: opts(D(v), [D(v === lo ? lo + to : lo), D(v === lo ? lo - to : lo + 2 * to), D(lo + 5 * st)]), hint: tr('בין אילו שני מספרים הוא נמצא, ולמי הוא קרוב יותר?', 'Which two numbers is it between, and which one is closer?'), why: tr(D(x) + ' נמצא בין ' + D(lo) + ' ל־' + D(lo + to) + ', וקרוב יותר ל־' + D(v) + '.', D(x) + ' is between ' + D(lo) + ' and ' + D(lo + to) + ', and it is closer to ' + D(v) + '.') });
    }
    a = L === 1 ? R(1, 8) * 100 : L === 2 ? R(11, 88) * 10 : R(11, 88) * 10; var s2 = L === 1 ? 100 : 10, b = a + s2; a += w * 1000; b += w * 1000; x = a + (s2 / 10) * R(1, 9);
    return Q({ text: tr('איזה מספר נמצא בין ' + D(a) + ' ל־' + D(b) + '?', 'Which number is between ' + D(a) + ' and ' + D(b) + '?'), ans: D(x), opts: opts(D(x), [D(b + s2 / 10 * R(1, 8)), D(a - s2 / 10 * R(1, 8)), D(b + s2)]), hint: tr('הוסיפו אפס בסוף של שני המספרים. עכשיו רואים מה באמצע.', 'Add a zero at the end of both numbers. Now you can see what is in between.'), why: E(D(a) + ' < ' + D(x) + ' < ' + D(b)) });
  }
  function d4(L) {
    var plus = Math.random() < .5, a, b, k = Math.random();
    if (L === 1) { a = R(11, 69) * 100; b = R(2, 39) * 100; if (Math.random() < .5) { a += R(1, 9) * 10; b += R(1, 9) * 10; } }
    else if (L === 2) { a = R(15, 95) * 100; b = R(12, 480) * 10; if (Math.random() < .5) { var t = a; a = b; b = t; } }
    else { a = pick([R(3, 12) * 1000, R(25, 99) * 100, R(210, 990) * 10]); b = pick([R(12, 290) * 10, R(5, 9) * 10, R(120, 1900)]); }
    if (!plus && a < b) { var t2 = a; a = b; b = t2; } if (a === b) a += 1000;
    var v = plus ? a + b : a - b, ex = dec(a) + (plus ? ' + ' : ' − ') + dec(b), pl = Math.max((dec(a).split('.')[1] || '').length, (dec(b).split('.')[1] || '').length), fa = (a / 1000).toFixed(pl), fb = (b / 1000).toFixed(pl);
    /* the usual mistake: aligning the last digits, not the points */
    var sa = +dec(a).replace(/[.,]/g, ''), sb = +dec(b).replace(/[.,]/g, ''), mis = (plus ? sa + sb : Math.abs(sa - sb)) * (1000 / Math.pow(10, pl)), noCarry = plus ? (Math.floor(a / 1000) + Math.floor(b / 1000)) * 1000 + (a % 1000 + b % 1000) % 1000 : v + 1000;
    var o = { text: tr('חשבו: ', 'Calculate: ') + E(M(ex + ' = ?')), hint: tr('כותבים נקודה מתחת לנקודה, ומשלימים אפסים בסוף.', 'Write point under point, and fill in zeros at the end.'), why: E(M(ex + ' = ' + dec(v))), steps: [(fa === dec(a) && fb === dec(b) ? tr('נקודה מתחת לנקודה: ', 'Point under point: ') : tr('משלימים אפסים: ', 'Fill in zeros: ')) + E(M(fa + (plus ? ' + ' : ' − ') + fb)), E(M(ex + ' = ' + dec(v)))] };
    if (k < .3) {
      var S = plus ? tr('קנינו מחברת ב־' + D(a) + ' ש״ח ועט ב־' + D(b) + ' ש״ח. כמה שילמנו ביחד?', 'We bought a notebook for ' + D(a) + ' shekels and a pen for ' + D(b) + ' shekels. How much did we pay in total?') : tr('מסרט באורך ' + D(a) + ' מ׳ גזרו חתיכה של ' + D(b) + ' מ׳. כמה מטרים נשארו?', 'A piece of ' + D(b) + ' m was cut from a ribbon of ' + D(a) + ' m. How many meters are left?');
      if (!plus || (a % 10 === 0 && b % 10 === 0)) o.text = S;
    }
    return decimal(o, v, [mis, noCarry, v + 100, v - 100, v + 1000], L);
  }
  function d5(L) {
    var mul = Math.random() < .5, p = pick(L === 1 ? [10] : L === 2 ? [10, 100] : [100, 1000]), a, v, z = p === 10 ? 1 : p === 100 ? 2 : 3;
    do { a = mul ? pick([R(2, 98) * 100, R(12, 980) * 10]) : p === 1000 ? R(2, 99) * 1000 : p === 100 ? R(2, 980) * 100 : R(12, 990) * 100; if (mul && L === 3) a = pick([R(12, 980) * 10, R(101, 990)]); } while (a % 10000 === 0);
    v = mul ? a * p : a / p; if (v !== Math.floor(v)) return d5(L);
    var ex = dec(a) + (mul ? ' × ' : ' ÷ ') + fmt(p);
    var hint = mul ? tr('כל ספרה זזה שמאלה: מקום אחד לכל אפס. המספר גדל.', 'Each digit moves to the left: one place for each zero. The number grows.') : tr('כל ספרה זזה ימינה: מקום אחד לכל אפס. המספר קטן.', 'Each digit moves to the right: one place for each zero. The number shrinks.');
    if (L > 1 && Math.random() < .3) {
      var good = M((mul ? '× ' : '÷ ') + fmt(p)), al = ['× 10', '× 100', '× 1,000', '÷ 10', '÷ 100', '÷ 1,000'].map(M);
      return Q({ text: tr('מה עשו ל־' + D(a) + ' כדי לקבל ' + D(v) + '?', 'What was done to ' + D(a) + ' to get ' + D(v) + '?'), ans: E(good), opts: opts(E(good), shuffle(al.map(E))), hint: tr('המספר גדל או קטן? בכמה מקומות זזו הספרות?', 'Did the number grow or shrink? How many places did the digits move?'), why: E(M(ex + ' = ' + dec(v))) });
    }
    return decimal({ text: tr('חשבו: ', 'Calculate: ') + E(M(ex + ' = ?')), hint: hint, why: E(M(ex + ' = ' + dec(v))), steps: [hint, E(M(ex + ' = ' + dec(v)))] }, v, [mul ? v / 10 : v * 10, v * (mul ? 10 : 100), mul ? a / p : a * p, a], L);
  }
  var PC = [[50, 1, 2], [25, 1, 4], [10, 1, 10], [75, 3, 4], [20, 1, 5]];
  function d6(L) {
    var f = pick(L === 1 ? PC.slice(0, 3) : L === 2 ? PC.slice(0, 4) : PC), p = f[0], fr = F(f[1], f[2]), k = Math.random(), P = function (x) { return M(x + '%'); };
    var hint = tr('אחוז אחד הוא מאית אחת. 50% הם חצי, 25% הם רבע, 10% הם עשירית.', 'One percent is one hundredth. 50% is a half, 25% is a quarter, 10% is a tenth.');
    if (k < (L === 1 ? .75 : .3)) {
      var way = pick(['p2f', 'f2p', 'p2d', 'h2p']), h;
      if (way === 'p2f') return Q({ text: tr('כמה הם ' + P(p) + ' כשבר?', 'What is ' + P(p) + ' as a fraction?'), ans: fr, opts: opts(fr, [p > 50 ? F(1, 3) : F(1, p), F(1, 3), F(1, 5), F(2, 5), F(1, 20)].filter(function (x) { return x !== fr; })), hint: hint, why: E(P(p) + ' = ' + F(p, 100) + ' = ' + fr) });
      if (way === 'f2p') return Q({ text: tr('כמה אחוזים הם ' + fr + '?', 'What percent is ' + fr + '?'), ans: P(p), opts: opts(P(p), [P(f[2]), P(100 - p), P(f[2] * 10), P(p === 10 ? 1 : p / 5), P(40)]), hint: hint, why: E(fr + ' = ' + F(p, 100) + ' = ' + P(p)) });
      h = R(3, 97); if (h % 10 === 0) h++;
      if (way === 'p2d') return Q({ text: tr('איזה מספר עשרוני שווה ל־' + P(h) + '?', 'Which decimal is equal to ' + P(h) + '?'), ans: D(h * 10), opts: opts(D(h * 10), [D(h * 100), D(h * 1000), D(h)]), hint: tr('אחוזים הם מאיות: שתי ספרות אחרי הנקודה.', 'Percents are hundredths: two digits after the point.'), why: E(P(h) + ' = ' + F(h, 100) + ' = ' + D(h * 10)) });
      return Q({ text: tr(M(h) + ' מתוך ' + M(100) + ' ילדים באים לחוג. כמה אחוזים מהילדים הם?', M(h) + ' out of ' + M(100) + ' children come to the club. What percent of the children is that?'), ans: P(h), opts: opts(P(h), [P(100 - h), h > 10 ? M((h / 10).toFixed(1) + '%') : P(h * 10), P(h + 10)].filter(function (x) { return x !== P(h); }), function (g) { return P(h + g + 1 > 100 ? h - g : h + g + 1); }), hint: hint, why: E(F(h, 100) + ' = ' + P(h)) });
    }
    var tot = f[2] * R(3, L === 3 ? 30 : 15) * (L === 1 ? 2 : 1), part = tot / f[2] * f[1], st = [E(P(p) + ' = ' + fr), E(M(fmt(tot) + ' ÷ ' + f[2] + ' = ' + tot / f[2]))]; if (f[1] > 1) st.push(E(M(tot / f[2] + ' × ' + f[1] + ' = ' + part)));
    if (L === 3 && k < .7) return whole({ text: tr('מחיר משחק הוא ' + N(tot) + ' ש״ח. במבצע מקבלים ' + P(p) + ' הנחה. כמה משלמים?', 'A game costs ' + N(tot) + ' shekels. There is a ' + P(p) + ' discount. How much do you pay?'), hint: tr('קודם מוצאים כמה כסף יורד, ואז מחסרים מהמחיר.', 'First find how much money comes off, then subtract it from the price.'), why: E(M(fmt(tot) + ' − ' + part + ' = ' + fmt(tot - part))), steps: st.concat([E(M(fmt(tot) + ' − ' + part + ' = ' + fmt(tot - part)))]) }, tot - part, [part, tot - p, tot + part, tot - part + 5], L);
    return whole({ text: tr('כמה הם ' + P(p) + ' מתוך ' + N(tot) + '?', 'How much is ' + P(p) + ' of ' + N(tot) + '?'), hint: hint, why: tr(P(p) + ' מתוך ' + N(tot) + ' הם ' + N(part) + '.', P(p) + ' of ' + N(tot) + ' is ' + N(part) + '.'), steps: st }, part, [tot - part, p, tot / f[2] === part ? part * 2 : tot / f[2], part * 10], L);
  }

  return { n1: n1, n2: n2, n3: n3, n4: n4, n5: n5, quotient: quotient, halfCompare: halfCompare, d1: d1, d2: d2, d3: d3, d4: d4, d5: d5, d6: d6,
    u: { R: R, pick: pick, gcd: gcd, shuffle: shuffle, fmt: fmt, M: M, N: N, F: F, X: X, V: V, E: E, D: D, dec: dec, opts: opts, Q: Q, typed: typed, whole: whole, decimal: decimal, toks: toks, next: next, apply: apply, show: show, solve: solve, goodExpr: goodExpr, prime: prime, sum: sum, factors: factors, rule: rule } };
})();
