/* מעבדת השברים — המסך (26/12/2026). צריך logic.js, text.js ו-shared/tr.js.
   הדגם למעלה הוא כלי עבודה: חותכים, מחברים, צובעים. טעות מזוהה, מוצגת בלוחות, ואחריה באה שאלה דומה.
   נשמר ב-fracLabV1: stars לפי כיתה ונושא, bugs לפי סוג הטעות (n כמה פעמים, ok כמה פעמים תוקנה) */
(function () {
  'use strict';
  var X = window.FRAC, T = window.FRTEXT, F = T.F, G = window.FRG || 6, EN = !!(window.TR && TR.en), KEY = 'fracLabV1', $ = function (id) { return document.getElementById(id); };
  T.en(EN); function tr(h, e) { return EN ? e : h; }
  var S = { v: 1, stars: {}, bugs: {} }; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { v: 1, stars: o.stars || {}, bugs: o.bugs || {} }; } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var my = S.stars['g' + G] = S.stars['g' + G] || {}, TABS = X.TOPICS[G], MAX = 5;
  var NAME = { eq: tr('שברים שווים', 'Equal fractions'), cmp: tr('מי גדול?', 'Which is greater?'), add: tr('חיבור וחיסור', 'Add and subtract'), mul: tr('כפל', 'Multiply'), name: tr('עשרוני ואחוז', 'Decimals, percents') };
  if (G === 5) NAME.name = tr('שבר ועשרוני', 'Decimals');
  $('home').href = { 4: '../grade4-path/', 5: '../grade5-math/', 6: '../grade6-learning/' }[G];
  if (EN) { document.title = 'Fraction lab'; document.querySelector('h1').textContent = 'Fraction lab'; $('home').setAttribute('aria-label', 'Back'); $('par').setAttribute('aria-label', 'For parents: repeated mistakes'); $('tabs').setAttribute('aria-label', 'Topics'); }

  var tab, t, st, m, vals, act, follow, tries, clean, peek, hint;   /* st: ask / bad / good. m: מצב הדגם */
  function n(k) { return my[k] || 0; }
  function level(k) { return Math.min(2, Math.floor(n(k) / 2)); }

  /* ---------- לוח ---------- */
  function bar(f, c, o) {   /* o: W כמה שלמים בשורה, from מיקום התחלה, cls, extra */
    o = o || {}; var W = o.W || Math.max(1, Math.ceil(f[0] / f[1] - 1e-9)), h = '', i, u = 100 / W;
    for (i = 0; i < W; i++) h += '<u style="left:' + i * u + '%;width:' + u + '%"></u>';
    if (f[1] > 24) return '<div class="bar">' + h + '<s class="' + c + '" style="left:0;width:' + f[0] / f[1] * u + '%"></s></div>';
    for (i = 1; i < f[1] * W; i++) if (i % f[1]) h += '<em style="left:' + i * u / f[1] + '%"></em>';
    return '<div class="bar ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + h + pieces(f, c, 0, u) + '</div>';
  }
  function pieces(f, c, from, u) { var h = ''; for (var i = 0; i < f[0]; i++) h += '<s class="' + c + '" style="left:' + (from + i / f[1]) * u + '%;width:' + u / f[1] + '%"></s>'; return h; }
  function cutter(id, k, max, text) { return '<div class="cut"><button type="button" data-a="' + id + ':-1" aria-label="' + tr('פחות', 'Less') + '"' + (k <= 1 ? ' disabled' : '') + '>−</button><b>' + text + '</b><button type="button" data-a="' + id + ':1" aria-label="' + tr('יותר', 'More') + '"' + (k >= max ? ' disabled' : '') + '>+</button></div>'; }
  function up(f, k) { return [f[0] * k, f[1] * k]; }

  /* ---------- הדגם לכל סוג שאלה ---------- */
  function stage() {
    var h = '', a = t.a, b = t.b, note = '';
    if (st === 'bad' && m.bars && m.bars.length) h = m.bars.map(function (x) { return line((x[1] === 'you' ? '<span>' + tr('התשובה שלכם', 'Your answer') + '</span>' : '<span></span>') + '<span>' + F(x[0]) + '</span>', bar(x[0], x[1], { W: Math.min(3, Math.max.apply(0, m.bars.map(function (y) { return Math.ceil(y[0][0] / y[0][1] - 1e-9); }))) })); }).join('');
    else if (t.kind === 'top') { var f = up(a, m.k); h = line('<span>' + F(a) + '</span>' + cutter('k', m.k, 8, '✂️ ×' + m.k), bar(f, 'a')) + line('<span>' + tr('המטרה: ', 'Goal: ') + t.D + tr(' חלקים בלוח', ' pieces in the bar') + '</span>', bar([0, t.D], 'a', { W: 1 })); note = f[1] === t.D ? ok(tr('בדיוק! עכשיו סופרים את הצבועים.', 'Exactly! Now count the coloured ones.')) : tr('עכשיו יש ' + f[1] + ' חלקים בלוח.', 'Now the bar has ' + f[1] + ' pieces.'); }
    else if (t.kind === 'simp') { var can = !(a[0] % m.k) && !(a[1] % m.k), g = can ? [a[0] / m.k, a[1] / m.k] : a; h = line('<span>' + F(a) + '</span>' + cutter('k', m.k, 12, '🔗 ÷' + m.k), bar(g, 'a')); note = !can ? no(tr('אי אפשר לחבר חלקים בקבוצות של ' + m.k + ' בלי שארית.', 'The pieces do not fit into groups of ' + m.k + '.')) : m.k === 1 ? tr('כמה חלקים אפשר לחבר לחלק אחד גדול?', 'How many pieces can join into one big piece?') : ok(tr('כל ' + m.k + ' חלקים התחברו לאחד. אפשר עוד?', 'Every ' + m.k + ' pieces joined into one. Can you do more?')); }
    else if (t.kind === 'cmp' || t.kind === 'dcmp') {
      var open = peek || st !== 'ask', A = t.kind === 'cmp' ? F(a) : t.da, B = t.kind === 'cmp' ? F(b) : t.db;
      h = open ? line('<span>' + A + '</span>', bar(t.kind === 'cmp' ? a : [a[0], 100], 'a')) + line('<span>' + B + '</span>', bar(b, 'b')) : '<div class="closed">' + A + '</div><div class="closed">' + B + '</div><button type="button" class="pour" data-a="peek">👀 ' + tr('להציץ, בלי כוכב', 'Peek, no star') + '</button>';
      note = open ? '' : tr('קודם מנחשים, אחר כך רואים.', 'Guess first, then see.');
    } else if (t.kind === 'add') {
      var x = up(a, m.k), y = up(b, m.j), plus = t.op === '+', W = plus && X.cmp(t.raw, [1, 1]) > 0 ? 2 : 1, eq = x[1] === y[1], u = 100 / W, tray = '', i;
      for (i = 0; i < W; i++) tray += '<u style="left:' + i * u + '%;width:' + u + '%"></u>';
      if (m.pour) { if (eq) for (i = 1; i < x[1] * W; i++) if (i % x[1]) tray += '<em style="left:' + i * u / x[1] + '%"></em>'; tray += pieces(x, 'a', 0, u); var from = plus ? a[0] / a[1] : a[0] / a[1] - b[0] / b[1]; tray += plus ? pieces(y, 'b', from, u) : pieces(y, 'off', from, u); }
      h = line('<span>' + F(x) + '</span>' + cutter('k', m.k, 8, '✂️ ×' + m.k), bar(x, 'a', { W: W, id: 'ba', cls: 'grab' })) + line('<span>' + (plus ? '+ ' : '− ') + F(y) + '</span>' + cutter('j', m.j, 8, '✂️ ×' + m.j), bar(y, 'b', { W: W, id: 'bb', cls: 'grab' }))
        + '<div class="bar tray' + (m.pour && eq ? ' hot' : '') + '" id="tray">' + tray + (m.pour ? '' : '<button type="button" class="pour" data-a="pour">' + (plus ? tr('⬇️ מחברים כאן', '⬇️ Put together here') : tr('⬇️ מורידים כאן', '⬇️ Take away here')) + '</button>') + '</div>';
      note = eq ? ok(m.pour ? tr('כל החלקים באותו גודל. עכשיו אפשר לספור.', 'All the pieces are the same size. Now you can count.') : tr('החלקים באותו גודל!', 'The pieces are the same size!')) : m.pour ? no(tr('החלקים לא באותו גודל, ואי אפשר לספור אותם ביחד.', 'The pieces are different sizes, so they cannot be counted together.')) : tr('גוררים לוח למטה, או חותכים קודם.', 'Drag a bar down, or cut first.');
    } else if (t.kind === 'mul') {
      h = '<div class="sq" style="grid-template:repeat(' + m.r + ',1fr)/repeat(' + b[1] + ',1fr)">'; for (var r = 0; r < m.r; r++) for (var c = 0; c < b[1]; c++) h += '<i class="' + (c < b[0] ? 'x' : '') + (r < m.y ? 'y' : '') + '"></i>'; h += '</div>'
        + '<div class="steps"><label>' + tr('לחתוך לשורות', 'Cut into rows') + cutter('r', m.r, 8, '✂️ ' + m.r) + '</label><label>' + tr('לצבוע שורות', 'Colour rows') + cutter('y', m.y + 1, m.r + 1, '🖌️ ' + m.y) + '</label></div>';
      note = m.r === a[1] && m.y === a[0] ? ok(tr('הסגול הוא ', 'The purple is ') + F(a) + tr(' מתוך ', ' of ') + F(b) + '.') : tr('הכחול הוא ', 'The blue is ') + F(b) + tr(' מהריבוע.', ' of the square.');
    } else {
      var g100 = ''; for (i = 0; i < 100; i++) g100 += '<i' + (i % 10 * 10 + Math.floor(i / 10) < m.p ? ' class="on"' : '') + '></i>';
      var pc = t.kind === 'p2d'; h = '<div class="names">' + (t.kind[0] === 'f' ? bar(a, 'a') : '') + '<input id="mark" type="range" min="0" max="100" value="' + m.p + '" aria-label="' + tr('סמן מאיות', 'Hundredths marker') + '"><div class="rule">' + [0, 2, 4, 6, 8, 10].map(function (q) { return '<span>' + (pc ? q * 10 + '%' : q === 10 ? 1 : q / 10) + '</span>'; }).join('') + '</div><div class="g100" id="g100">' + g100 + '</div></div>';
      note = '<b id="cnt">' + m.p + '</b> ' + tr('משבצות מתוך 100', 'squares out of 100');
    }
    if (hint && st === 'ask' && !/^[✓✗]/.test(note) && t.kind[0] !== 'f' && t.kind[1] !== '2') note = '💡 ' + T.hint(t);
    $('stage').innerHTML = h + '<p class="note' + (note[0] === '✓' ? ' ok' : note[0] === '✗' ? ' no' : '') + '">' + note.replace(/^✗/, '') + '</p>' + (hint && st === 'ask' && !/^[✓💡]/u.test(note) ? '<p class="note">💡 ' + T.hint(t) + '</p>' : '');
  }
  function ok(s) { return '✓ ' + s; } function no(s) { return '✗' + s; }
  function line(head, b) { return '<div class="line"><div class="head">' + head + '</div>' + b + '</div>'; }
  function mark(p) { m.p = p; $('mark').value = p; $('cnt').textContent = p; [].forEach.call($('g100').children, function (e, i) { e.className = i % 10 * 10 + Math.floor(i / 10) < p ? 'on' : ''; }); }

  /* ---------- הפאנל ---------- */
  function b1(a, x, c, d) { return '<button type="button" data-a="' + a + '" class="' + (c || '') + '"' + (d ? ' disabled' : '') + '>' + x + '</button>'; }
  function fields() { return t.ask === 'frac' ? 2 : t.ask === 'pick' ? 0 : 1; }
  function panel(msg) {
    var q = T.ask(t), A = $('act'), h; $('q').innerHTML = (follow && st === 'ask' && !tries ? '<p class="tag">' + tr('שאלה דומה, כדי לוודא', 'A similar one, to make sure') + '</p>' : '') + (q.q ? '<p>' + q.q + '</p>' : '') + q.e;
    if (st !== 'ask') h = '<div class="msg ' + st + '">' + msg.html + '</div><div class="row">' + msg.btn + '</div>';
    else if (t.ask === 'pick') h = '<div class="pick">' + b1('v:a', t.kind === 'cmp' ? F(t.a) : t.da) + b1('v:eq', tr('שווים', 'Equal'), 'mid') + b1('v:b', t.kind === 'cmp' ? F(t.b) : t.db) + '</div>';
    else { var dot = t.ask === 'dec' && !t.unit; h = '<div id="pad">' + [1, 2, 3, 4, 5].map(function (d) { return b1('d:' + d, d); }).join('') + '<button type="button" data-a="del" aria-label="' + tr('מחיקה', 'Delete') + '">⌫</button>' + [6, 7, 8, 9, 0].map(function (d) { return b1('d:' + d, d); }).join('') + b1('d:.', '.', '', !dot) + '</div><div class="row">' + (hint ? '' : b1('hint', tr('💡 רמז', '💡 Hint'))) + b1('check', '', 'go') + '</div>'; }
    A.innerHTML = h; show();
  }
  function show() {
    [].forEach.call(document.querySelectorAll('#q .blank'), function (e) { var i = +e.dataset.f; e.textContent = vals[i] || ''; e.classList.toggle('on', st === 'ask' && act === i); e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', (fields() < 2 ? tr('התשובה', 'Answer') : i ? tr('מכנה', 'Denominator') : tr('מונה', 'Numerator')) + ' ' + (vals[i] || '')); });
    var g = document.querySelector('[data-a=check]'); if (g) { var jump = fields() === 2 && vals[act] && !vals[1 - act]; g.textContent = jump ? act ? tr('למונה', 'To the top') : tr('למכנה', 'To the bottom') : tr('בדיקה', 'Check'); g.disabled = !vals[act]; }
  }
  function tabs() {
    $('tabs').innerHTML = TABS.map(function (k) { var s = ''; for (var i = 0; i < MAX; i++) s += i < n(k) ? '<b>★</b>' : '★'; return '<button type="button" data-a="tab:' + k + '" aria-pressed="' + (k === tab) + '">' + NAME[k] + '<small aria-label="' + n(k) + '/5">' + s + '</small></button>'; }).join('');
    var sum = TABS.reduce(function (s, k) { return s + n(k); }, 0); $('stars').textContent = '⭐ ' + sum + '/' + TABS.length * MAX; $('stars').setAttribute('aria-label', tr(sum + ' כוכבים', sum + ' stars'));
  }
  var lastQ = '';
  function next(trap) {
    follow = trap || null; for (var i = 0; i < 9; i++) { t = X.make(tab, G, level(tab), trap); var id = JSON.stringify(t); if (id !== lastQ) break; } lastQ = JSON.stringify(t);
    st = 'ask'; tries = 0; clean = true; peek = false; hint = n(tab) === 0 && !trap; vals = ['', '']; act = 0; m = { k: 1, j: 1, r: 1, y: 0, p: 0 }; stage(); panel(); scrollTo(0, 0);
  }
  function answer(v) {
    var r = X.judge(t, v), x, h;
    if (r.ok) {
      var star = clean && !peek && n(tab) < MAX, was = n(tab); if (star) my[tab] = was + 1;
      var fixed = follow && clean; if (fixed && S.bugs[follow]) S.bugs[follow].ok = (S.bugs[follow].ok || 0) + 1; save(); st = 'good'; tabs();
      h = '<p class="big">' + (star ? '<span class="pop">⭐</span> ' : '✓ ') + (fixed ? tr('עכשיו זה יושב טוב!', 'Now you have got it!') : tries ? tr('תיקנתם לבד!', 'You fixed it yourselves!') : tr('נכון!', 'Correct!')) + '</p><p>' + T.good(t) + '</p>' + (r.more && t.kind !== 'simp' ? '<p>' + tr('גם מה שכתבתם נכון, זה אותו שבר.', 'What you wrote is right too, it is the same fraction.') + '</p>' : '');
      var done = star && was + 1 === MAX, nt = TABS.filter(function (k) { return n(k) < MAX; })[0]; if (done) h += '<p>' + tr('סיימתם את הנושא ', 'You finished ') + NAME[tab] + '. 🎉</p>';
      if (done && !nt) h += '<p>' + tr('וגם את כל המעבדה!', 'And the whole lab!') + '</p>';
      if (t.ask === 'pick') m.bars = null; stage(); panel({ html: h, btn: (done && nt ? b1('tab:' + nt, tr('לנושא הבא', 'Next topic'), 'go') : b1('next', tr('הלאה', 'Next'), 'go')) }); return;
    }
    tries++; if (!r.soft && r.bug !== 'count') { clean = false; if (T.NAMES[r.bug]) { x = S.bugs[r.bug] = S.bugs[r.bug] || { n: 0, ok: 0 }; x.n++; m.bug = r.bug; save(); } }
    x = T.why(t, v, r.bug); st = 'bad'; m.bars = x.bars; h = '<p class="big">' + x.t + '</p><p>' + x.s + '</p>'; stage();
    panel({ html: h, btn: t.ask === 'pick' ? b1('similar', tr('לשאלה דומה', 'A similar one'), 'go') : (tries > 2 ? b1('solve', tr('להראות לי', 'Show me')) : '') + b1('retry', tr('מנסים שוב', 'Try again'), 'go') });
  }
  function check() { if (st !== 'ask' || !fields() || !vals[act]) return; if (fields() === 2 && !vals[1 - act]) { act = 1 - act; return show(); } answer(fields() === 2 ? [+vals[0], +vals[1]] : +vals[0]); }
  function key(d) { if (st !== 'ask' || !fields()) return; var v = vals[act]; if (d === 'del') vals[act] = v.slice(0, -1); else if (d === '.') { if (t.ask === 'dec' && !t.unit && v.indexOf('.') < 0) vals[act] = (v || '0') + '.'; } else if (v.length < (t.ask === 'dec' ? 6 : 3)) vals[act] = v === '0' ? d : v + d; show(); }

  function parents() {
    var l = Object.keys(S.bugs).filter(function (k) { return T.NAMES[k]; }).sort(function (a, b) { return (S.bugs[b].n - S.bugs[b].ok) - (S.bugs[a].n - S.bugs[a].ok); });
    $('dlg').innerHTML = '<h2>👪 ' + tr('להורים: טעויות שחזרו', 'For parents: repeated mistakes') + '</h2>' + (l.length ? '<ul>' + l.slice(0, 6).map(function (k) { var x = S.bugs[k]; return '<li><b>' + T.NAMES[k][EN ? 1 : 0] + '</b><br>' + tr('קרה ', 'Happened ') + x.n + tr(x.n === 1 ? ' פעם' : ' פעמים', x.n === 1 ? ' time' : ' times') + (x.ok ? tr(', ואחר כך שאלה דומה נפתרה נכון ', ', then a similar question was solved ') + x.ok + tr(x.ok === 1 ? ' פעם.' : ' פעמים.', x.ok === 1 ? ' time.' : ' times.') : tr('. עוד לא נפתרה שאלה דומה.', '. No similar question solved yet.')) + '</li>'; }).join('') + '</ul>' : '<p>' + tr('עוד אין טעויות להציג. כשילד טועה, המעבדה מזהה איזו טעות זאת ורושמת כאן.', 'No mistakes to show yet. When a child makes one, the lab recognises which kind it is and lists it here.') + '</p>') + '<form method="dialog"><button>' + tr('סגירה', 'Close') + '</button></form>'; $('dlg').showModal();
  }

  /* ---------- לחיצות וגרירה ---------- */
  document.querySelector('.fl').addEventListener('click', function (e) {
    var f = e.target.closest('.blank'); if (f) { if (st === 'ask') { act = +f.dataset.f; show(); } return; }
    if (e.target.closest('#par')) return parents();
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.dataset.a.split(':'), d = +a[1];
    if (a[0] === 'd') key(a[1]); else if (a[0] === 'del') key('del'); else if (a[0] === 'check') check(); else if (a[0] === 'v') answer(a[1]);
    else if (a[0] === 'tab') { tab = a[1]; tabs(); next(); } else if (a[0] === 'next') next(m.bug); else if (a[0] === 'similar') next(m.bug || t.trap);
    else if (a[0] === 'retry') { st = 'ask'; vals = ['', '']; act = 0; m.bars = null; hint = hint || tries > 1; stage(); panel(); }
    else if (a[0] === 'solve') { st = 'good'; m.bars = null; stage(); panel({ html: '<p class="big">' + tr('כך פותרים:', 'This is how:') + '</p><p>' + T.good(t) + '</p>', btn: b1('next', tr('לשאלה דומה', 'A similar one'), 'go') }); }
    else if (a[0] === 'hint') { hint = true; stage(); panel(); } else if (a[0] === 'peek') { peek = true; stage(); } else if (a[0] === 'pour') { m.pour = true; stage(); }
    else if (st === 'ask' && /^[kjry]$/.test(a[0])) { m[a[0]] += d; if (a[0] === 'r') m.y = Math.min(m.y, m.r); stage(); var again = document.querySelector('[data-a="' + b.dataset.a + '"]'); if (again && !again.disabled) again.focus({ preventScroll: true }); }
  });
  var g = null, st0 = $('stage');
  st0.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.grab'); if (e.target.closest('#g100')) { g = { grid: 1 }; paint(e); st0.setPointerCapture(e.pointerId); return; }
    if (b && st === 'ask' && !m.pour) { g = { b: b, x: e.clientX, y: e.clientY }; b.classList.add('drag'); st0.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  st0.addEventListener('pointermove', function (e) { if (!g) return; if (g.grid) return paint(e); g.b.style.transform = 'translate(' + (e.clientX - g.x) + 'px,' + (e.clientY - g.y) + 'px)'; });
  function drop(e) { if (!g) return; var q = g; g = null; if (q.grid) return; var r = $('tray').getBoundingClientRect(); q.b.classList.remove('drag'); q.b.style.transform = ''; if (e.type === 'pointerup' && e.clientY > r.top - 24) { m.pour = true; stage(); } }
  st0.addEventListener('pointerup', drop); st0.addEventListener('pointercancel', drop);
  function paint(e) { if (st !== 'ask') return; var r = $('g100').getBoundingClientRect(), c = Math.max(0, Math.min(9, Math.floor((e.clientX - r.left) / r.width * 10))), y = Math.max(0, Math.min(9, Math.floor((e.clientY - r.top) / r.height * 10))); mark(c * 10 + y + 1); }
  st0.addEventListener('input', function (e) { if (e.target.id === 'mark') mark(+e.target.value); });
  addEventListener('keydown', function (e) {
    if ($('dlg').open) return; var f = e.target.closest && e.target.closest('.blank'); if (f && (e.key === ' ' || e.key === 'Enter' && !vals[act])) { e.preventDefault(); act = +f.dataset.f; return show(); }
    if (/^[0-9.]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a'))) check();
  });
  tab = TABS.indexOf(location.hash.slice(1)) >= 0 ? location.hash.slice(1) : TABS.filter(function (k) { return n(k) < MAX; })[0] || TABS[0];
  tabs(); next();
  window.FRACLAB = { state: function () { return { g: G, tab: tab, t: t, st: st, follow: follow, S: S, m: m, vals: vals }; }, put: function (x) { t = x; st = 'ask'; tries = 0; clean = true; follow = null; peek = false; vals = ['', '']; act = 0; m = { k: 1, j: 1, r: 1, y: 0, p: 0 }; stage(); panel(); } };
})();
