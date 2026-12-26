/* סדנת העשרות, כיתה ב׳ — הלוח והניסוחים (26/12/2026). צריך logic.js ו-shared/lab.js.
   הלוח: טור עשרות (מקלות של 10) וטור יחידות (קוביות במסגרת של 10). 10 קוביות נקשרות למקל, ומקל נפרט ל־10 קוביות, בתנועה.
   P היא רשימת החלקים: k סוג ('t' מקל, 'u' קובייה), g קבוצה (0 המספר הראשון, 1 השני), off ירד מהלוח */
(function () {
  'use strict';
  var X = window.TENS, LAB = window.LAB, tr = LAB.tr, EN = LAB.en, T = X.T, U = X.U, ex = LAB.ex, bl = LAB.blank;
  var el, t, st, P, joined, stamp, note, cell, uid = 0, live = 0;
  function many(n, one, more, en) { return EN ? n + ' ' + en + (n === 1 ? '' : 's') : n === 1 ? one : n + ' ' + more; }
  function tens(n) { return many(n, 'עשרת אחת', 'עשרות', 'ten'); }
  function ones(n) { return many(n, 'יחידה אחת', 'יחידות', 'one'); }
  function opx(q) { return ex(q.a + (q.op === '+' ? ' + ' : ' − ') + q.b); }
  function on(k, g) { return P.filter(function (p) { return p.k === k && !p.off && (g === undefined || p.g === g); }); }
  function gone(k) { return P.filter(function (p) { return p.k === k && p.off; }); }
  function put(k, n, g) { for (var i = 0; i < n; i++) P.push({ id: ++uid, k: k, g: g || 0 }); }

  /* ---------- מצב הלוח לכל שאלה ---------- */
  function setup() {
    P = []; joined = true; note = '';
    if (t.kind === 'read') { put('t', t.T); put('u', t.U); }
    else if (t.kind === 'calc') { put('t', T(t.a)); put('u', U(t.a)); if (t.op === '+') { put('t', T(t.b), 1); put('u', U(t.b), 1); joined = false; } }
  }
  function draw(q, s, c) {
    var key = JSON.stringify(q.kind === 'calc' ? [q.kind, q.op, q.a, q.b] : q); st = s; t = q; el = c.el; live++;
    if (key !== stamp) { stamp = key; setup(); el.innerHTML = '<div class="mat"><div class="col ct"><b class="hd"></b></div><div class="col cu"><b class="hd"></b></div><div class="frames"></div><div class="bits"></div><button type="button" class="tap tt"></button><button type="button" class="tap tu"></button><div class="do"></div></div><p class="note" role="status"></p>'; el.querySelector('.mat').addEventListener('click', click); }
    else if (s === 'ask' && c.retry && t.kind !== 'make') setup();
    paint();
  }
  function paint(quiet) {
    var mat = el.querySelector('.mat'), w = mat.clientWidth, room = Math.max(150, Math.min(innerHeight * .34, 270)), c = cell = Math.max(11, Math.min(23, Math.floor(Math.min((w - 34) / 14.6 - 2, (room - 42) / 10)))), g = 2, H = c * 10 + 46, uw = 4 * (c + g) + 22, split = w - uw, base = H - 8;
    mat.style.height = H + 'px'; mat.style.setProperty('--c', c + 'px'); mat.style.setProperty('--split', split + 'px');
    var pos = {}, seat = function (list, x0) { list.forEach(function (p, i) { var col = Math.floor(i / 5), row = i % 5; pos[p.id] = [x0 + col * (c + g) + Math.floor(col / 2) * 6, base - (row + 1) * (c + g) + g]; }); };
    var ux = split + 8, us = P.filter(function (p) { return p.k === 'u'; });
    us.sort(function (a, b) { return !!a.off - !!b.off; });
    if (joined) seat(us, ux); else { seat(on('u', 0), ux); seat(on('u', 1), ux + 2 * (c + g) + 6); }
    var ts = P.filter(function (p) { return p.k === 't'; }).sort(function (a, b) { return !!a.off - !!b.off; }), step = Math.min(c + 5, (split - 22) / Math.max(ts.length, 1)), extra = 0;
    ts.forEach(function (p, i) { if (!joined && p.g && !extra) extra = 10; pos[p.id] = [split - 10 - c - i * step - extra, base - c * 10]; });
    var bits = el.querySelector('.bits'), seen = {};
    P.forEach(function (p) {
      var e = document.getElementById('p' + p.id), q = pos[p.id]; if (!e) { e = document.createElement('i'); e.id = 'p' + p.id; bits.appendChild(e); if (p.from) { e.style.transform = 'translate(' + p.from[0] + 'px,' + p.from[1] + 'px)'; e.className = p.k + ' g' + p.g; e.offsetWidth; } else e.classList.add('new'); }
      e.className = p.k + ' g' + p.g + (p.off ? ' off' : '') + (p.tie ? ' tie' : '') + (e.classList.contains('new') ? ' new' : ''); var at = p.tie || q; e.style.transform = 'translate(' + at[0] + 'px,' + at[1] + 'px)'; p.at = at; seen[e.id] = 1;
    });
    [].slice.call(bits.children).forEach(function (e) { if (!seen[e.id]) e.remove(); });
    var fr = ''; [0, 1].forEach(function (i) { fr += '<u style="left:' + (ux - 3 + i * (2 * (c + g) + 6)) + 'px;top:' + (base - 5 * (c + g) - 1) + 'px;width:' + (2 * (c + g) + 4) + 'px;height:' + (5 * (c + g) + 4) + 'px" class="' + (joined && i === 0 && on('u').length > 9 ? 'full' : '') + '"></u>'; });
    el.querySelector('.frames').innerHTML = fr;
    var show = t.kind !== 'read' || st !== 'ask', nt = on('t').length, nu = on('u').length, open = !joined;
    el.querySelector('.ct .hd').innerHTML = tr('עשרות', 'Tens') + (show && !open ? ' <span>' + nt + '</span>' : ''); el.querySelector('.cu .hd').innerHTML = tr('יחידות', 'Ones') + (show && !open ? ' <span>' + nu + '</span>' : '');
    var a = st === 'ask', d = '', mk = t.kind === 'make', sub = t.kind === 'calc' && t.op === '-';
    var tt = el.querySelector('.tt'), tu = el.querySelector('.tu'); tt.hidden = tu.hidden = !a || !(mk || sub);
    tt.setAttribute('aria-label', mk ? tr('להוסיף עשרת', 'Add a ten') : tr('להוריד עשרת', 'Take away a ten')); tu.setAttribute('aria-label', mk ? tr('להוסיף יחידה', 'Add a one') : tr('להוריד יחידה', 'Take away a one'));
    if (a) {
      if (!joined) d = btn('join', tr('⬇️ מחברים', '⬇️ Put together'));
      else if (nu > 9 && !sub) d = btn('tie', tr('🎀 קושרים 10', '🎀 Tie 10'));
      else if (sub && nt && nu < 10) d = btn('break', tr('🔨 פורטים עשרת', '🔨 Break a ten'));
      if (sub && P.some(function (p) { return p.off; })) d += btn('undo', '↩️', tr('להחזיר', 'Put back'));
      if (mk) { d = (nu > 9 ? d : '') + btn('lt', '−', tr('פחות עשרת', 'One ten less'), !nt, 'lt') + btn('lu', '−', tr('פחות יחידה', 'One one less'), !nu, 'lu'); }
    }
    el.querySelector('.do').innerHTML = d;
    var m = el.querySelector('.note'); m.innerHTML = quiet && note ? note : note || tip(); m.classList.toggle('no', note.indexOf('no') === 6 || /class="x"/.test(note));
  }
  function btn(a, s, l, off, cls) { return '<button type="button" data-t="' + a + '" class="' + (cls || '') + '"' + (l ? ' aria-label="' + l + '"' : '') + (off ? ' disabled' : '') + '>' + s + '</button>'; }
  function tip() {
    if (st !== 'ask') return '&nbsp;'; if (t.kind === 'make') return tr('נוגעים בטור כדי להוסיף.', 'Tap a column to add.');
    if (t.kind === 'read') return on('u').length > 9 ? tr('כמה יחידות יש? אפשר לקשור 10 לעשרת.', 'How many ones? You can tie 10 into a ten.') : tr('סופרים עשרות, ואחר כך יחידות.', 'Count tens first, then ones.');
    if (t.op === '+') return !joined ? '<span class="a">' + t.a + '</span> ' + tr('ועוד', 'and') + ' <span class="b">' + t.b + '</span>' : on('u').length > 9 ? tr('יש 10 יחידות ויותר. קושרים!', 'There are 10 ones or more. Tie them!') : tr('עכשיו סופרים הכול.', 'Now count everything.');
    var dt = gone('t').length, du = gone('u').length; return dt * 10 + du === t.b ? tr('הורדתם בדיוק ' + t.b + '. כמה נשאר?', 'You took away exactly ' + t.b + '. How many are left?') : tr('צריך להוריד ' + t.b + '. ', 'Take away ' + t.b + '. ') + (dt || du ? tr('ירדו ', 'Taken so far: ') + (dt * 10 + du) + '.' : tr('נוגעים בטור כדי להוריד.', 'Tap a column to take away.'));
  }

  /* ---------- פעולות על הלוח ---------- */
  function join() { joined = true; P.forEach(function (p) { p.was = p.g; }); paint(); }
  function tie(then) {
    var ten = on('u').slice(0, 10), nt = P.filter(function (p) { return p.k === 't'; }).length, me = live; if (ten.length < 10) return;
    var w = el.querySelector('.mat').clientWidth, split = w - (4 * (cell + 2) + 22), step = Math.min(cell + 5, (split - 22) / (nt + 1)), x = split - 10 - cell - nt * step, y = cell * 10 + 46 - 8 - cell * 10;
    ten.forEach(function (p, i) { p.tie = [x, y + (9 - i) * cell]; }); paint();
    setTimeout(function () { if (me !== live) return; P = P.filter(function (p) { return ten.indexOf(p) < 0; }); P.push({ id: ++uid, k: 't', g: 2, from: [x, y] }); paint(); if (then) then(); }, 620);
  }
  function smash() {
    var r = on('t'); r = r[r.length - 1]; if (!r) return; var at = r.at; P.splice(P.indexOf(r), 1);
    for (var i = 0; i < 10; i++) P.push({ id: ++uid, k: 'u', g: 2, from: [at[0], at[1] + (9 - i) * cell] }); paint();
  }
  function take(k) {
    var l = on(k), need = t.b - gone('t').length * 10 - gone('u').length, p = l[l.length - 1]; note = '';
    if (need < (k === 't' ? 10 : 1)) note = '<span class="x">' + (need ? tr('נשאר להוריד רק ' + ones(need) + '.', 'Only ' + ones(need) + ' left to take.') : tr('כבר הורדתם ' + t.b + '.', 'You already took ' + t.b + '.')) + '</span>';
    else if (!p) note = '<span class="x">' + (k === 'u' && on('t').length ? tr('נגמרו היחידות. פורטים עשרת?', 'No ones left. Break a ten?') : tr('אין מה להוריד כאן.', 'Nothing to take here.')) + '</span>';
    else p.off = ++uid;
    paint(); note = '';
  }
  function click(e) {
    if (st !== 'ask' || LAB.state().busy) return; var b = e.target.closest('button'); if (!b || b.disabled) return; var a = b.dataset.t, k = b.classList.contains('tt') ? 't' : 'u';
    if (a === 'join') join(); else if (a === 'tie') tie(); else if (a === 'break') smash();
    else if (a === 'undo') { P.filter(function (p) { return p.off; }).sort(function (x, y) { return y.off - x.off; })[0].off = 0; paint(); }
    else if (a === 'lt' || a === 'lu') { var l = on(a[1]); P.splice(P.indexOf(l[l.length - 1]), 1); paint(); }
    else if (!a && t.kind === 'make') { if (on(k).length < (k === 't' ? 9 : 19)) put(k, 1); paint(); } else if (!a) take(k);
  }

  /* ---------- "להראות לי" ---------- */
  function solve(q, done) {
    var me = live, steps = [], i; setup(); stamp = ''; stamp = JSON.stringify(q.kind === 'calc' ? [q.kind, q.op, q.a, q.b] : q);
    function add(f, s) { steps.push([f, s]); }
    if (q.kind === 'make') { add(function () { P = []; put('t', q.ans.T); }, tr('שמים ' + tens(q.ans.T) + '. זה ' + q.ans.T * 10 + '.', 'Put ' + tens(q.ans.T) + '. That is ' + q.ans.T * 10 + '.')); add(function () { put('u', q.ans.U); }, tr('עוד ' + ones(q.ans.U) + ', וביחד ' + q.n + '.', ones(q.ans.U) + ' more make ' + q.n + '.')); }
    if (q.kind === 'read') { if (q.U > 9) add('tie', tr('קושרים 10 יחידות לעשרת.', 'Tie 10 ones into a ten.')); add(null, tr('עכשיו יש ' + tens(T(q.ans)) + ' ו־' + ones(U(q.ans)) + '.', 'Now there are ' + tens(T(q.ans)) + ' and ' + ones(U(q.ans)) + '.')); }
    if (q.kind === 'calc' && q.op === '+') { add('join', tr('מחברים את היחידות ואת העשרות.', 'Put ones with ones and tens with tens.')); if (U(q.a) + U(q.b) > 9) add('tie', tr('יש ' + (U(q.a) + U(q.b)) + ' יחידות. קושרים 10 לעשרת חדשה.', 'There are ' + (U(q.a) + U(q.b)) + ' ones. Tie 10 into a new ten.')); add(null, tr('סופרים: ' + q.ans + '.', 'Count: ' + q.ans + '.')); }
    if (q.kind === 'calc' && q.op === '-') {
      if (U(q.a) < U(q.b)) add('smash', tr('יש רק ' + ones(U(q.a)) + ', וצריך להוריד ' + U(q.b) + '. פורטים עשרת.', 'Only ' + ones(U(q.a)) + ', but we take ' + U(q.b) + '. Break a ten.'));
      if (U(q.b)) add(function () { on('u').slice(-U(q.b)).forEach(function (p) { p.off = ++uid; }); }, tr('מורידים ' + ones(U(q.b)) + '.', 'Take away ' + ones(U(q.b)) + '.'));
      if (T(q.b)) add(function () { on('t').slice(-T(q.b)).forEach(function (p) { p.off = ++uid; }); }, tr('מורידים ' + tens(T(q.b)) + '.', 'Take away ' + tens(T(q.b)) + '.')); add(null, tr('נשארו ' + q.ans + '.', q.ans + ' are left.'));
    }
    paint(); i = 0; (function go() { if (me !== live) return; if (i === steps.length) { note = ''; return done(); } var s = steps[i++]; note = s[1]; if (s[0] === 'tie') tie(); else if (s[0] === 'join') join(); else if (s[0] === 'smash') smash(); else { if (s[0]) s[0](); paint(); } setTimeout(go, window.TENS_FAST || 2300); })();
  }

  /* ---------- ניסוחים ---------- */
  var FOX = '<span class="fox" aria-hidden="true">🦊</span>';
  function ask(q) {
    if (q.kind === 'make') return '<p>' + tr('בונים את המספר ', 'Build the number ') + '<b class="big-n">' + q.n + '</b>' + (q.rods === null ? '' : '<br>' + tr('עם ' + tens(q.rods) + ' בלבד!', 'with only ' + tens(q.rods) + '!')) + '</p>';
    if (q.kind === 'read') return '<span>' + tr('איזה מספר יש על הלוח?', 'Which number is on the board?') + '</span>' + bl();
    if (q.ask === 'pick') return '<p>' + FOX + ' ' + tr('השועל אומר: ', 'The fox says: ') + ex(q.a + (q.op === '+' ? ' + ' : ' − ') + q.b + ' = ' + q.fox) + '<br>' + tr('הוא צודק?', 'Is it right?') + '</p>';
    return (q.fox !== undefined ? '<p>' + tr('נכון, השועל טעה! אז מה התשובה?', 'Right, the fox made a mistake! So what is the answer?') + '</p>' : '') + ex(q.a + (q.op === '+' ? ' + ' : ' − ') + q.b + ' = ' + bl());
  }
  function good(q) {
    var a = q.a, b = q.b, s;
    if (q.kind === 'make') return tr(tens(q.ans.T) + ' הן ' + q.ans.T * 10 + ', ועוד ' + ones(q.ans.U) + '. ביחד ', tens(q.ans.T) + ' make ' + q.ans.T * 10 + ', plus ' + ones(q.ans.U) + '. Together ').replace('עשרת אחת הן', 'עשרת אחת היא') + q.n + '.';
    if (q.kind === 'read') return tr(tens(q.T) + ' ו־' + ones(q.U) + ' הן ', tens(q.T) + ' and ' + ones(q.U) + ' make ') + q.ans + '.' + (q.U > 9 ? tr(' 10 מהיחידות הן עוד עשרת.', ' 10 of the ones are one more ten.') : '');
    if (q.op === '+') { s = U(a) + U(b); return s > 9 ? tr('ביחידות: ', 'Ones: ') + ex(U(a) + ' + ' + U(b) + ' = ' + s) + tr('. עשר מהן הן עשרת חדשה, ולכן ', '. Ten of them make a new ten, so ') + ex(a + ' + ' + b + ' = ' + q.ans) + '.' : tr('היחידות לא הגיעו ל־10, ולכן אין עשרת חדשה: ', 'The ones did not reach 10, so there is no new ten: ') + ex(a + ' + ' + b + ' = ' + q.ans) + '.'; }
    return U(a) < U(b) ? tr('פרטנו עשרת, והיו ' + (U(a) + 10) + ' יחידות: ', 'We broke a ten and had ' + (U(a) + 10) + ' ones: ') + ex((U(a) + 10) + ' − ' + U(b) + ' = ' + U(q.ans)) + tr('. ולכן ', '. So ') + ex(a + ' − ' + b + ' = ' + q.ans) + '.' : tr('יש מספיק יחידות, ולא צריך לפרוט: ', 'There are enough ones, no need to break a ten: ') + ex(a + ' − ' + b + ' = ' + q.ans) + '.';
  }
  function hint(q) {
    if (q.kind === 'make') return q.rods === null ? tr('בודקים בשם המספר: כמה עשרות וכמה יחידות יש בו?', 'Look at the number: how many tens and how many ones?') : tr(tens(q.rods) + ' הן ' + q.rods * 10 + '. כמה יחידות חסרות עד ' + q.n + '?', tens(q.rods) + ' make ' + q.rods * 10 + '. How many ones are missing to reach ' + q.n + '?');
    if (q.kind === 'read') return tr('כל מקל הוא 10. סופרים: 10, 20, 30...', 'Each rod is 10. Count: 10, 20, 30...'); if (q.ask === 'pick') return tr('פותרים על הלוח, ואז משווים.', 'Solve it on the board, then compare.');
    return q.op === '+' ? tr('מחברים קודם את היחידות. עברנו את 10?', 'Add the ones first. Did we pass 10?') : tr('מתחילים ביחידות. יש מספיק להוריד ' + U(q.b) + '?', 'Start with the ones. Are there enough to take ' + U(q.b) + '?');
  }
  function why(q, v, bug) {
    var a = q.a, b = q.b, f = q.ask === 'pick', h = tr('כמעט!', 'Almost!');
    if (f && bug === 'trust') return { t: tr('הפעם השועל צדק.', 'This time the fox was right.'), s: good(q) };
    if (f) { h = tr('השועל הצליח לבלבל!', 'The fox tricked us!'); v = q.fox; }
    if (q.kind === 'make') {
      var n = v.T * 10 + v.U; if (bug === 'rods') return { t: tr('זה באמת ' + q.n + '!', 'That really is ' + q.n + '!'), s: tr('אבל האתגר הוא להשתמש ב־' + tens(q.rods) + ' בלבד. את השאר בונים מיחידות.', 'But the challenge is to use only ' + tens(q.rods) + '. Build the rest from ones.') };
      return { t: tr('על הלוח יש ' + n + '.', 'The board shows ' + n + '.'), s: bug === 'rev' ? tr('ב־' + q.n + ' יש ' + tens(T(q.n)) + ' ו־' + ones(U(q.n)) + ', ולא להפך.', q.n + ' has ' + tens(T(q.n)) + ' and ' + ones(U(q.n)) + ', not the other way round.') : n < q.n ? tr('צריך עוד ' + (q.n - n) + ' כדי להגיע ל־' + q.n + '.', 'You need ' + (q.n - n) + ' more to reach ' + q.n + '.') : tr('זה ' + (n - q.n) + ' יותר מדי.', 'That is ' + (n - q.n) + ' too many.') };
    }
    var s = {
      rev: function () { return tr('על הלוח יש ' + tens(q.T) + '. המקלות באים ראשונים במספר, ואחריהם היחידות.', 'The board has ' + tens(q.T) + '. The rods come first in the number, then the ones.'); },
      sum: function () { return tr('כל מקל הוא 10, ולא 1. סופרים: 10, 20...', 'Each rod is 10, not 1. Count: 10, 20...'); },
      concat: function () { var u = q.kind === 'read' ? q.U : U(a) + U(b); return tr(u + ' יחידות לא נכנסות במקום של ספרה אחת. 10 מהן הופכות לעשרת, ונשארות ' + (u - 10) + '.', u + ' ones do not fit in the place of one digit. 10 of them become a ten, and ' + (u - 10) + ' stay.').replace('ונשארות 0', 'ולא נשארת אף אחת').replace('ונשארות 1.', 'ונשארת אחת.'); },
      noCarry: function () { return tr('ביחידות יש ', 'The ones give ') + ex(U(a) + ' + ' + U(b) + ' = ' + (U(a) + U(b))) + tr('. נוצרה עשרת חדשה, וגם היא נספרת.', '. A new ten was made, and it counts too.'); },
      extraTen: function () { return tr('היחידות הן רק ', 'The ones are only ') + (U(a) + U(b)) + tr('. לא נוצרה עשרת חדשה.', '. No new ten was made.'); },
      place: function () { return b + tr(' הוא ' + ones(b) + ', ולא ' + tens(b) + '. מחברים יחידות ליחידות.', ' is ' + ones(b) + ', not ' + tens(b) + '. Add ones to ones.'); },
      flip: function () { return tr('מ־' + ones(U(a)) + ' אי אפשר להוריד ' + U(b) + '. לא הופכים את הסדר, אלא פורטים עשרת.', 'You cannot take ' + U(b) + ' from ' + ones(U(a)) + '. Do not swap them, break a ten.'); },
      noLower: function () { return tr('פרטנו עשרת אחת, ולכן נשארו רק ' + tens(T(a) - 1) + ' ולא ' + T(a) + '.', 'We broke one ten, so only ' + tens(T(a) - 1) + ' are left, not ' + T(a) + '.').replace('נשארו רק עשרת', 'נשארה רק עשרת'); },
      lostTen: function () { return tr('היו מספיק יחידות, ולא היה צריך לפרוט עשרת.', 'There were enough ones, so no ten had to be broken.'); },
      op: function () { return q.op === '+' ? tr('בתרגיל יש +. מחברים, ולכן יוצא יותר מ־' + a + '.', 'The sign is +. We add, so the answer is more than ' + a + '.') : tr('בתרגיל יש −. מורידים, ולכן יוצא פחות מ־' + a + '.', 'The sign is −. We take away, so the answer is less than ' + a + '.'); }
    }[bug];
    return { t: bug === 'count' ? tr('ממש קרוב!', 'Very close!') : h, s: s ? s() : bug === 'count' ? tr('סופרים שוב, לאט, על הלוח.', 'Count again on the board, slowly.') : tr('בונים את זה על הלוח, צעד אחר צעד.', 'Do it on the board, step by step.') };
  }
  function make(topic, L, trap) { var q = X.make(topic, L, trap); if (q && q.ask === 'pick') q.picks = [['ok', '✅ ' + tr('צודק', 'Right')], ['bad', '🔍 ' + tr('יש טעות', 'A mistake')]]; return q; }
  window.TENSTEXT = { ask: ask, good: good, hint: hint, why: why };
  if (!document.body.dataset.quiet) LAB.start({ key: 'tensLabV1', grade: 2, home: '../grade2-math/', make: make, judge: X.judge, wrong: function (q) { return q.ask === 'num' && X.bugs(q)[0]; }, ask: ask, good: good, hint: hint, why: why, draw: draw, solve: solve, value: function () { return { T: on('t').length, U: on('u').length }; } });
})();
