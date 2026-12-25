/* HANDS-HE — פעילויות נגיעה בעברית, כיתה א׳ (24/12/2026). נשען על hands.js (HM).
   trace כתיבת אות באצבע · hunt חיפוש אות · join אות+ניקוד=צליל · spell בניית מילה מנוקדת
   match מילה לתמונה · sort מיון לפי צליל פותח · sent בניית משפט
   רק אותיות, תנועות ומילים שכבר נלמדו עד השיעור (cumLetters / cumVowels / cumWords).
   להסרה: למחוק את הקובץ ואת השורה שלו ב-index.html. */
(function (W) {
  'use strict';
  var HM = W.HM; if (!HM || !W.genQuestions || !W.openLearn) return;
  var UI = HM.UI, h = HM.h, btn = HM.btn, tr = HM.tr, D = document, NS = 'http://www.w3.org/2000/svg';
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- שלד האותיות: קו אחרי קו, בכיוון הכתיבה (תיבה 100×106) ---------- */
  var ST = {
    'א': ['M22 14L78 86', 'M78 14Q78 40 57 50', 'M41 39Q22 50 22 86'],
    'ב': ['M20 16L66 16Q76 16 76 28L76 84', 'M88 84L14 84'],
    'ג': ['M38 14L54 14Q60 14 60 24L60 60L72 86', 'M60 62L32 86'],
    'ד': ['M14 18L88 18', 'M74 18L74 86'],
    'ה': ['M18 16L70 16Q80 16 80 28L80 86', 'M28 44L28 86'],
    'ו': ['M38 16L52 16Q60 16 60 26L60 86'],
    'ז': ['M34 18L68 18', 'M52 18L52 86'],
    'ח': ['M26 16L70 16Q82 16 82 28L82 86', 'M26 16L26 86'],
    'ט': ['M24 16L22 64Q22 86 42 86L62 86Q82 86 82 64L82 36Q82 16 66 16Q52 16 52 34'],
    'י': ['M42 16L54 16Q62 16 62 26L62 46'],
    'כ': ['M24 16L52 16Q80 16 80 50Q80 84 52 84L24 84'],
    'ל': ['M30 4L30 34L68 34Q76 34 76 44Q74 68 48 90'],
    'מ': ['M22 14L38 38Q50 16 66 16Q82 18 82 42L82 84L52 84', 'M38 38L22 86'],
    'נ': ['M38 16L54 16Q64 16 64 28L64 84L30 84'],
    'ס': ['M18 16L56 16Q82 16 82 48Q82 86 52 86Q26 86 26 48L28 16'],
    'ע': ['M78 14L74 48Q66 78 18 88', 'M30 14L54 72'],
    'פ': ['M26 16L52 16Q80 16 80 50Q80 84 52 84L22 84', 'M26 16L26 46L48 46'],
    'צ': ['M24 14L76 84L20 84', 'M76 14Q76 38 54 54'],
    'ק': ['M20 16L66 16Q80 16 80 32Q80 48 58 68', 'M30 40L30 100'],
    'ר': ['M20 16L60 16Q78 16 78 34L78 86'],
    'ש': ['M82 14L82 50Q82 84 50 84Q18 84 18 50L18 14', 'M50 14L50 50Q48 64 22 66'],
    'ת': ['M22 16L68 16Q82 16 82 28L82 86', 'M34 16L34 76Q34 86 18 86'],
    'ם': ['M22 16L68 16Q80 16 80 28L80 84L22 84L22 16'],
    'ן': ['M40 14L52 14Q60 14 60 24L60 100'],
    'ץ': ['M26 14L52 50L52 100', 'M78 14Q78 38 52 50'],
    'ף': ['M26 14L62 14Q76 14 76 28L76 100', 'M26 14L26 42L46 42'],
    'ך': ['M20 14L64 14Q76 14 76 26L76 100']
  };
  var LOOK = { 'ר': 'דוך', 'ד': 'רהך', 'ה': 'חדת', 'ח': 'הת', 'ת': 'חה', 'ב': 'כפנ', 'כ': 'בפנ', 'פ': 'כב', 'נ': 'גבכ', 'ג': 'נז', 'ו': 'זןי', 'ז': 'וןג', 'י': 'ור', 'ט': 'מס', 'מ': 'טס', 'ס': 'םט', 'ע': 'צש', 'צ': 'עא', 'א': 'צע', 'ש': 'עט', 'ק': 'רה', 'ל': 'כר', 'ם': 'סמב', 'ן': 'וז', 'ץ': 'עןצ', 'ף': 'ךפר', 'ך': 'רדן' };
  var FINN = { 'ם': 'מֵם סוֹפִית', 'ן': 'נוּן סוֹפִית', 'ץ': 'צָדִי סוֹפִית', 'ף': 'פֵּא סוֹפִית', 'ך': 'כַּף סוֹפִית' };
  var FINE = { 'ם': 'final Mem', 'ן': 'final Nun', 'ץ': 'final Tsadi', 'ף': 'final Pe', 'ך': 'final Kaf' };
  /* same opening sound: never sort one against the other */
  var SAME = ['אעה', 'חכ', 'טת', 'קכ', 'סש', 'וב', 'סצ'];
  function same(a, b) { return a === b || SAME.some(function (s) { return s.indexOf(a) >= 0 && s.indexOf(b) >= 0; }); }
  /* picture not clear enough to match without hearing the word */
  var VAGUE = ' רן חנן חנה נחה שם מבנה שלם משה חלש מנה שנה לגן חלל בנה גג אח אדם חבר רוח אביב חורף קיץ ראש נר פלפל סוכר שמים ארץ אורז תמר חבל דבש למה ארוך גדול קטן לבן חדר נחל נהר אחות מחנה חלום חוף לילה חלה ילד אדמה גן '.replace(/\s+/g, ' ');
  function clear(w) { return VAGUE.indexOf(' ' + w.p + ' ') < 0; }
  function name(l) { return tr(FINN[l] || DATA.NAMES[l], FINE[l] || (W.G1 ? W.G1.letter(l) : l)); }
  function parts(n) { return n.match(/[\u05d0-\u05ea][\u0591-\u05c7]*/g) || []; }
  function hasL(w, l) { return w.p.split('').some(function (c) { return baseOf(c) === l || c === l; }); }

  /* ---------- tasks ---------- */
  function task(q) { q.type = 'hands'; if (!q.say) q.say = [q.text]; return q; }
  function tTrace(l) { return task({ act: 'trace', l: l, text: tr('כתבי את האות ' + name(l) + ' עם האצבע. מתחילים בנקודה הירוקה', 'Write the letter ' + name(l) + ' with your finger. Start at the green dot'), itemKey: 'T:' + l }); }
  function tHunt(l) {
    var k = 3 + Math.floor(Math.random() * 2), list = [], pool = LOOK[l].split(''), i;
    for (i = 0; i < k; i++) list.push(l);
    while (list.length < 12) list.push(rnd(pool));
    return task({ act: 'hunt', l: l, k: k, list: shuffle(list).map(function (c) { return { c: c, z: 34 + Math.floor(Math.random() * 14) }; }), text: tr('מצאי את כל האותיות ' + l, 'Find every ' + l + ' (' + name(l) + ')'), say: [tr('מצאי את כל האותיות ' + name(l), 'Find every letter ' + name(l))], itemKey: 'L:' + baseOf(l) });
  }
  function tJoin(idx, foc) {
    var letters = cumLetters(idx), vs = cumVowels(idx), v0 = foc.v && foc.v !== 'shva' ? foc.v : null, L, v, t = 0;
    if (vs.indexOf('e') >= 0) vs = vs.filter(function (x) { return x !== 'shva'; });   /* sound the same */
    do { L = foc.l && foc.l.length ? rnd(foc.l) : rnd(letters); v = v0 && Math.random() < 0.7 ? v0 : rnd(vs); } while (t++ < 40 && ((v === 'shva' && 'אהעח'.indexOf(L) >= 0) || !AUDIO[syllable(L, v)]));
    if (v === 'shva' && 'אהעח'.indexOf(L) >= 0) v = 'a';
    var ol = shuffle(letters.length >= 3 ? letters : Object.keys(DATA.NAMES)).filter(function (x) { return !same(x, L); }).slice(0, 2);
    var ov = shuffle(vs.filter(function (x) { return x !== v; })).slice(0, 2);
    return task({ act: 'join', L: L, v: v, ls: shuffle([L].concat(ol)), vs: shuffle([v].concat(ov)), text: tr('הקשיבי לצליל. בחרי אות וניקוד', 'Listen to the sound. Choose a letter and a vowel mark'), say: [tr('הקשיבי לצליל. בחרי אות וניקוד', 'Listen to the sound. Choose a letter and a vowel mark'), syllable(L, v)], itemKey: 'Y:' + syllable(L, v) });
  }
  function tSpell(w) {
    var p = parts(w.n), t = shuffle(p), g = 0; while (t.join() === p.join() && g++ < 20) t = shuffle(p);
    return task({ act: 'spell', w: w, p: p, t: t, text: tr('הקשיבי ובני את המילה', 'Listen and build the word'), say: [tr('הקשיבי ובני את המילה', 'Listen and build the word'), w.p], itemKey: 'W:' + w.p });
  }
  function tMatch(ws) { return task({ act: 'match', ws: ws, pics: shuffle(ws), text: tr('קראי מילה, ואז הקישי על התמונה שלה', 'Read a word, then tap its picture'), itemKey: 'W:' + ws[0].p }); }
  function tSort(a, b, ws) { return task({ act: 'sort', a: a, b: b, ws: ws, text: tr('הקישי על תמונה, הקשיבי, ובחרי באיזו אות המילה מתחילה', 'Tap a picture, listen, and choose the letter the word starts with'), itemKey: 'W:' + ws[0].p }); }
  function tSent(i) { var p = DATA.SENTENCES[i].text.split(' '), t = p.slice(), g = 0; while (t.join() === p.join() && g++ < 30) t = shuffle(p); return task({ act: 'sent', i: i, p: p, t: t, e: DATA.SENTENCES[i].emoji, text: tr('הקשיבי למשפט ובני אותו', 'Listen to the sentence and build it'), say: [tr('הקשיבי למשפט ובני אותו', 'Listen to the sentence and build it'), 'sent|' + i], itemKey: 'S:' + i }); }

  /* ---------- which tasks fit a lesson ---------- */
  function plan(idx) {
    var pg = DATA.PAGES[idx], words = cumWords(idx), used = {}, out = [];
    var l = pg.kind === 'letter' ? pg.letters[0] : null;
    var fresh = words.filter(function (w) { return l ? hasL(w, l) : pg.kind === 'finals' ? /[םןץףך]$/.test(w.p) : w.s === idx; });
    function take(list) { list = list.filter(function (w) { return !used[w.p]; }); if (!list.length) return null; var w = rnd(list); used[w.p] = 1; return w; }
    function spell() { var ok = function (w) { var n = parts(w.n).length; return n >= 2 && n <= 5 && AUDIO[w.p]; }, w = take(fresh.filter(ok)) || take(words.filter(ok)); return w ? tSpell(w) : null; }
    function match() {
      var ok = words.filter(clear), ws = [], es = {}, add = function (w) { if (ws.length < 4 && ws.indexOf(w) < 0 && !es[w.e]) { es[w.e] = 1; ws.push(w); } };
      shuffle(fresh.filter(clear)).slice(0, 3).forEach(add); shuffle(ok).forEach(add); return ws.length >= 3 ? tMatch(ws) : null;
    }
    function sort() {
      var by = {}; words.forEach(function (w) { if (/^שׂ/.test(w.n) || w.n.charAt(1) === 'ׂ' || w.n.slice(0, 4).indexOf('ׂ') > 0 && w.p.charAt(0) === 'ש' || !AUDIO[w.p]) return; (by[w.p.charAt(0)] = by[w.p.charAt(0)] || []).push(w); });
      var ks = Object.keys(by).filter(function (k) { return by[k].length >= 2; }), a = l && ks.indexOf(l) >= 0 ? l : rnd(ks || []), b = rnd(ks.filter(function (k) { return !same(k, a); }));
      if (!a || !b) return null; return tSort(a, b, shuffle(shuffle(by[a]).slice(0, 2).concat(shuffle(by[b]).slice(0, 2))));
    }
    function join() { return tJoin(idx, { l: l ? [l] : (pg.focus && pg.focus.length ? pg.focus : null), v: pg.kind === 'vowel' ? pg.vowels[pg.vowels.length - 1] : null }); }
    var sents = shuffle(DATA.SENTENCES.map(function (s, i) { return i; }).filter(function (i) { return i !== 4; }));
    var fin = shuffle(['ם', 'ן', 'ץ', 'ף', 'ך']);
    var list = {
      letter: [function () { return tTrace(l); }, function () { return tHunt(l); }, join, function () { return (rnd([spell, match, sort]))() || spell() || match(); }],
      vowel: [join, spell, join, function () { return (rnd([match, sort]))() || match(); }],
      finals: [function () { return tTrace(fin[0]); }, function () { return tHunt(fin[1]); }, spell, match],
      sentences: [function () { return tSent(sents[0]); }, match, function () { return tSent(sents[1]); }, spell],
      review: [match, spell, sort, join]
    }[pg.kind] || [match, spell, sort, join];
    list.forEach(function (f) { var q = f(); out.push(q || join()); });
    return out;
  }
  function learnTask(idx, n) {
    var pg = DATA.PAGES[idx];
    if (pg.kind === 'letter') return tTrace(pg.letters[0]);
    if (pg.kind === 'finals') return tTrace(['ם', 'ן', 'ץ', 'ף', 'ך'][n % 5]);
    if (pg.kind === 'vowel') return tJoin(idx, { l: pg.focus && pg.focus.length ? pg.focus : null, v: pg.vowels[pg.vowels.length - 1] });
    if (pg.kind === 'sentences') return tSent([0, 1, 2, 3, 5, 6, 7][n % 7]);
    return plan(idx)[n % 3];
  }

  /* ---------- boards ---------- */
  function svgEl(tag, at, p) { var e = D.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); p.appendChild(e); return e; }
  UI.trace = function (box, q, c) {
    var s = svgEl('svg', { viewBox: '0 0 100 106', 'class': 'hm-trace', tabindex: 0, role: 'img', 'aria-label': tr('לוח כתיבה', 'Writing board') }, box);
    [16, 86].forEach(function (y) { svgEl('line', { x1: 2, x2: 98, y1: y, y2: y, stroke: '#d5e3da', 'stroke-width': 1 }, s); });
    var S = ST[q.l].map(function (d) {
      svgEl('path', { d: d, 'class': 'hm-ghost' }, s); return { d: d };
    });
    S.forEach(function (x) {
      x.ink = svgEl('path', { d: x.d, 'class': 'hm-ink' }, s); x.len = x.ink.getTotalLength(); x.pts = [];
      for (var i = 0, n = Math.ceil(x.len / 3); i <= n; i++) { var p = x.ink.getPointAtLength(x.len * i / n); x.pts.push([p.x, p.y]); }
      x.ink.style.strokeDasharray = x.len + ' ' + (x.len + 10); x.ink.style.visibility = 'hidden'; x.i = 0;
    });
    var arrow = svgEl('path', { 'class': 'hm-arrow' }, s), dot = svgEl('circle', { r: 6.5, 'class': 'hm-dot' }, s), num = svgEl('text', { 'class': 'hm-dotn', 'text-anchor': 'middle' }, s);
    var k = 0, on = false, last = null, demo = 0;
    function draw() {
      S.forEach(function (x, j) { var f = j < k ? 1 : j > k ? 0 : x.i / (x.pts.length - 1); x.ink.style.visibility = f > 0 ? 'visible' : 'hidden'; x.ink.style.strokeDashoffset = x.len * (1 - f); });
      var x = S[k]; [dot, num, arrow].forEach(function (e) { e.style.display = x ? '' : 'none'; }); if (!x) return;
      var p = x.pts[x.i], z = x.pts[Math.min(x.pts.length - 1, x.i + 5)], y = x.pts[Math.min(x.pts.length - 1, x.i + 4)], a = Math.atan2(z[1] - y[1], z[0] - y[0]);
      dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); num.setAttribute('x', p[0]); num.setAttribute('y', p[1] + 3); num.textContent = k + 1;
      function at(r, da) { return (z[0] + r * Math.cos(a + da)).toFixed(1) + ' ' + (z[1] + r * Math.sin(a + da)).toFixed(1); }
      arrow.setAttribute('d', 'M' + at(5, 2.4) + 'L' + at(3, 0) + 'L' + at(5, -2.4)); arrow.style.display = x.i < x.pts.length - 6 ? '' : 'none';
    }
    function step() { var x = S[k]; if (x && x.i >= x.pts.length - 2) { x.i = x.pts.length - 1; k++; on = false; if (k < S.length) c.tip(tr('יופי! עכשיו קו ', 'Nice! Now line ') + (k + 1)); } draw(); if (k === S.length) c.ok(tr('כתבת את האות ' + name(q.l) + '!', 'You wrote the letter ' + name(q.l) + '!')); }
    function pos(e) { var m = s.getScreenCTM().inverse(), p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(m); return [p.x, p.y]; }
    function near(a, b, r) { return Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) < r * r; }
    function follow(p) { var x = S[k]; while (x && x.i < x.pts.length - 1 && near(x.pts[x.i + 1], p, 11)) x.i++; }
    s.addEventListener('pointerdown', function (e) {
      if (k >= S.length) return; e.preventDefault(); stop(); var p = pos(e);
      if (!near(S[k].pts[S[k].i], p, 17)) { c.tip(tr('מתחילים בנקודה הירוקה', 'Start at the green dot')); return; }
      on = true; last = p; try { s.setPointerCapture(e.pointerId); } catch (x) {} follow(p); draw();
    });
    s.addEventListener('pointermove', function (e) {
      if (!on || k >= S.length) return; var p = pos(e), n = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1]) / 3)), j = k;
      for (var i = 1; i <= n && j === k; i++) follow([last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n]);
      last = p; step();
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { s.addEventListener(t, function () { on = false; }); });
    s.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && k < S.length) { e.preventDefault(); stop(); S[k].i = S[k].pts.length - 1; step(); } });
    function stop() { if (demo) { clearInterval(demo); demo = 0; g.remove(); } }
    var g = svgEl('circle', { r: 5, 'class': 'hm-demo' }, s); g.remove();
    var r = h('div', 'hm-row'); box.appendChild(r);
    r.appendChild(btn('👀 ' + tr('הראי לי', 'Show me'), '', function () {
      stop(); var j = k, i = 0; s.appendChild(g);
      demo = setInterval(function () { var x = S[j]; if (!x || !s.isConnected) { stop(); return; } g.setAttribute('cx', x.pts[i][0]); g.setAttribute('cy', x.pts[i][1]); if (++i >= x.pts.length) { i = 0; j++; } }, 40);
    }));
    r.appendChild(btn('🧽 ' + tr('מחיקה', 'Erase'), '', function () { stop(); k = 0; S.forEach(function (x) { x.i = 0; }); c.tip(''); draw(); }));
    draw();
  };
  UI.hunt = function (box, q, c) {
    var g = h('div', 'hm-hunt'), left = q.k; box.appendChild(g);
    q.list.forEach(function (x) {
      var b = btn('<span style="font-size:' + x.z + 'px">' + x.c + '</span>', '', function () {
        if (x.c === q.l) { b.disabled = true; b.classList.add('on'); left--; if (!left) c.ok(); else c.tip(tr('נשאר למצוא: ', 'Left to find: ') + left); }
        else { HM.shake(b); c.bad(tr('זו אות דומה. הסתכלי שוב.', 'That letter looks similar. Look again.')); }
      }, 'hm-let'); g.appendChild(b);
    });
  };
  var MARK = { a: '\u05b8', shva: '\u05b0', i: '\u05b4\u05d9', e: '\u05b6', o: '\u05d5\u05b9', u: '\u05d5\u05bc' };
  UI.join = function (box, q, c) {
    var L = null, v = null, big = h('div', 'hm-big', '?'), rl = h('div', 'hm-row'), rv = h('div', 'hm-row'); big.dir = 'rtl'; box.appendChild(big);
    function pickIn(row, b) { [].forEach.call(row.children, function (x) { x.classList.toggle('sel', x === b); }); show(); }
    q.ls.forEach(function (l) { var b = btn(l, '', function () { L = l; pickIn(rl, b); }, 'hm-let'); rl.appendChild(b); });
    q.vs.forEach(function (m) { var b = btn('<span class="hm-mark">\u25cc' + MARK[m] + '</span>', tr('ניקוד', 'Vowel mark'), function () { v = m; pickIn(rv, b); }, 'hm-let'); rv.appendChild(b); });
    box.appendChild(rl); box.appendChild(rv);
    function show() { big.textContent = L && v ? syllable(L, v) : L || '?'; go.disabled = !(L && v); }
    var go = HM.check(box, function () {
      if (L === q.L && v === q.v) { c.ok(syllable(L, v)); return; }
      c.bad(L !== q.L && v !== q.v ? tr('הקשיבי שוב לצליל.', 'Listen to the sound again.') : L !== q.L ? tr('הניקוד נכון. האות אחרת.', 'The vowel mark is right. The letter is different.') : tr('האות נכונה. הניקוד אחר.', 'The letter is right. The vowel mark is different.'), [syllable(q.L, q.v)]);
    });
    show();
  };
  function order(box, p, t, done, miss, cls, one) {
    var s = h('div', 'hm-row hm-hs'), g = h('div', 'hm-row hm-ht'), k = 0; s.dir = g.dir = 'rtl'; box.appendChild(s); box.appendChild(g);
    p.forEach(function () { s.appendChild(h('div', 'hm-slot ' + cls)); });
    t.forEach(function (x) {
      var b = btn(x, '', function () {
        if (x === p[k]) { s.children[k].textContent = x; s.children[k].classList.add('on'); b.disabled = true; b.classList.add('used'); k++; if (k === p.length) done(); }
        else { HM.shake(b); miss(k); }
      }, 'hm-tile ' + cls); g.appendChild(b);
    });
  }
  UI.spell = function (box, q, c) {
    box.appendChild(h('div', 'hm-pic', q.w.e + (W.G1 ? W.G1.wordEn(q.w.p) : '')));
    order(box, q.p, q.t, function () { c.ok(q.w.n); }, function (k) { c.bad(k ? tr('מה הצליל הבא במילה?', 'What is the next sound in the word?') : tr('באיזה צליל המילה מתחילה?', 'Which sound does the word start with?'), [q.w.p]); }, '');
  };
  UI.sent = function (box, q, c) {
    box.appendChild(h('div', 'hm-pic', q.e));
    order(box, q.p, q.t, function () { c.ok(DATA.SENTENCES[q.i].text); }, function (k) { c.bad(k ? tr('איזו מילה באה עכשיו?', 'Which word comes now?') : tr('איזו מילה שמעת ראשונה?', 'Which word did you hear first?'), ['sent|' + q.i]); }, 'wide');
  };
  UI.match = function (box, q, c) {
    var g = h('div', 'hm-match'), a = h('div'), b = h('div'), sel = null, sb = null, left = q.ws.length, n = 0; g.appendChild(a); g.appendChild(b); box.appendChild(g);
    q.ws.forEach(function (w) { var x = btn('<span translate="no">' + w.n + '</span>', '', function () { sel = w; sb = x; [].forEach.call(a.children, function (y) { y.classList.toggle('sel', y === x); }); c.tip(tr('ועכשיו התמונה', 'Now the picture')); }, 'hm-word'); a.appendChild(x); });
    q.pics.forEach(function (w) {
      var x = btn('<span>' + w.e + '</span>', tr('תמונה', 'Picture'), function () {
        if (!sel) { c.tip(tr('קודם בוחרים מילה', 'Choose a word first')); return; }
        if (sel === w) { n++; [sb, x].forEach(function (y) { y.disabled = true; y.classList.remove('sel'); y.classList.add('on', 'p' + n); }); sel = null; left--; if (left) { HM.play([w.p]); c.tip('✓ ' + w.n); } else c.ok(); }
        else { HM.shake(x); c.bad(tr('קראי שוב את המילה, לאט.', 'Read the word again, slowly.')); }
      }, 'hm-word pic'); b.appendChild(x);
    });
  };
  UI.sort = function (box, q, c) {
    var g = h('div', 'hm-row'), bs = h('div', 'hm-bins'), sel = null, sb = null, left = q.ws.length; box.appendChild(g); box.appendChild(bs);
    q.ws.forEach(function (w) { var x = btn('<span>' + w.e + '</span>', tr('תמונה', 'Picture'), function () { sel = w; sb = x; [].forEach.call(g.children, function (y) { y.classList.toggle('sel', y === x); }); HM.play([w.p]); c.tip(tr('באיזו אות מתחילים?', 'Which letter does it start with?')); }, 'hm-spic'); g.appendChild(x); });
    [q.a, q.b].forEach(function (l) {
      var x = btn('<b>' + l + '</b><i></i>', tr('סל האות ', 'Basket ') + name(l), function () {
        if (!sel) { c.tip(tr('קודם בוחרים תמונה', 'Choose a picture first')); return; }
        if (sel.p.charAt(0) === l) { x.querySelector('i').textContent += sel.e; sb.disabled = true; sb.classList.remove('sel'); sb.classList.add('used'); sel = null; left--; if (left) c.tip('✓'); else c.ok(); }
        else { HM.shake(x); c.bad(tr('הקשיבי לתחילת המילה.', 'Listen to the start of the word.'), [sel.p]); }
      }, 'hm-bin'); bs.appendChild(x);
    });
  };

  /* ---------- hooks ---------- */
  var gen = W.genQuestions;
  W.genQuestions = function (idx, review) {
    var qs = gen.apply(this, arguments), pg = DATA.PAGES[idx];
    if (review || !pg || pg.math) return qs;
    try { var ps = plan(idx), keys = {}, out = []; ps.forEach(function (q) { keys[q.itemKey] = 1; }); var rest = qs.filter(function (q) { return !keys[q.itemKey]; }); if (rest.length < 4) rest = qs; ps.forEach(function (q, i) { out.push(q); if (rest[i]) out.push(rest[i]); }); return out.slice(0, 8); } catch (e) { return qs; }
  };
  var open = W.openLearn;
  W.openLearn = function (idx) {
    open.apply(this, arguments); var pg = DATA.PAGES[idx]; if (!pg || pg.math) return;
    try {
      var body = el('learnBody'), host = h('div', 'hm-host'), grid = body.querySelector('.wordgrid'), at = grid ? grid.previousElementSibling : null;
      if (pg.kind === 'finals') at = null;
      body.insertBefore(host, at);
      HM.learn(host, function (n) { return learnTask(idx, n); }, pg.kind === 'letter');
    } catch (e) {}
  };
  HM.he = { plan: plan, clear: clear, learnTask: learnTask, ST: ST, trace: tTrace, hunt: tHunt };
})(window);
