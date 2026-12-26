/* STORY — כיתה א׳: ספר הסיפורים החי (26/12/2026). נטען אחרי flow.js.
   · כל מילה לקריאה בסיפור כתובה רק באותיות ובתנועות שכבר נלמדו (FLOW.known), לפי "איפה אנחנו בכיתה".
   · שני סוגי עמודים: "בוחרים" (קוראים 3 מילים, בוחרים אחת, והיא מופיעה בציור) ו"עושים" (קוראים משפט, ונוגעים בתמונה שמתאימה לו).
   · 👂 מפרק את המילה לצלילים, לפי ההקלטות של האתר. אין הקראה של המשפט לפני שניסו לקרוא.
   · בסוף הסיפור נשמר על המדף, ואפשר לקרוא אותו שוב.
   נשמר ב-story1V1: {v, n: כמה סיפורים, books: {מספר: {h, p, f, g, a}}, miss: {מילה: כמה פעמים טעו}}. אובייקטים ומספרים בלבד.
   להסרה: למחוק את story.js, story.css והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var HM = W.HM, F = W.FLOW; if (!HM || !F) return;
  var D = document, h = HM.h, tr = HM.tr, KEY = 'story1V1', KEEP = 12;

  /* ================= המילים. מילה היא [כתיב מנוקד, תמונה, נקבה?] ================= */
  var WHO = { dag: ['הַדָּג', '🐟'], gamal: ['הַגָּמָל', '🐪'], nahash: ['הַנָּחָשׁ', '🐍'], aba: ['אַבָּא', '👨'], saba: ['סָבָא', '👴'], tsav: ['הַצָּב', '🐢'], para: ['הַפָּרָה', '🐄', 1], safta: ['סָבְתָא', '👵', 1], pil: ['הַפִּיל', '🐘'], ima: ['אִמָּא', '👩', 1], tanin: ['הַתַּנִּין', '🐊'], kof: ['הַקּוֹף', '🐵'], dov: ['הַדֹּב', '🐻'], tsipor: ['הַצִּפּוֹר', '🐦', 1], dvora: ['הַדְּבוֹרָה', '🐝', 1], kelev: ['הַכֶּלֶב', '🐶'], yeled: ['הַיֶּלֶד', '👦'], arye: ['הָאַרְיֵה', '🦁'], sus: ['הַסּוּס', '🐴'], shual: ['הַשּׁוּעָל', '🦊'], hatula: ['הַחֲתוּלָה', '🐱', 1] };
  var WHERE = { gan: ['בַּגַּן'], har: ['עַל הָהָר'], gag: ['עַל הַגַּג'], yam: ['בַּיָּם'], yaar: ['בַּיַּעַר'], gesher: ['עַל הַגֶּשֶׁר'], sheleg: ['בַּשֶּׁלֶג'], geshem: ['בַּגֶּשֶׁם'] };
  var FOOD = { hasa: ['חַסָּה', '🥬'], banana: ['בָּנָנָה', '🍌'], ananas: ['אֲנָנָס', '🍍'], gvina: ['גְּבִינָה', '🧀'], avatiah: ['אֲבַטִּיחַ', '🍉'], limon: ['לִימוֹן', '🍋'], dvash: ['דְּבַשׁ', '🍯'], lehem: ['לֶחֶם', '🍞'], gezer: ['גֶּזֶר', '🥕'], tapuah: ['תַּפּוּחַ', '🍎'], uga: ['עוּגָה', '🎂'] };
  var ACT = { shar: ['שָׁר', '🎵', 'שָׁרָה'], nah: ['נָח', '😴', 'נָחָה'], rakad: ['רָקַד', '🕺', 'רָקְדָה'], tsahak: ['צָחַק', '😂', 'צָחֲקָה'], barah: ['בָּרַח', '🏃', 'בָּרְחָה'] };
  var ATE = ['אָכַל', 'אָכְלָה'], CAME = ['בָּא', 'בָּאָה'];
  function g(who) { return WHO[who][2] ? 1 : 0; }
  function act(a, who) { return ACT[a][g(who) ? 2 : 0]; }

  /* מה אפשר לקרוא בשיעור i */
  function pool(i) {
    var k = F.known(i), ok = function (s) { return s.split(' ').every(k); };
    var heroes = Object.keys(WHO).filter(function (x) { return ok(WHO[x][0]); });
    return {
      who: heroes, where: Object.keys(WHERE).filter(function (x) { return ok(WHERE[x][0]); }), food: Object.keys(FOOD).filter(function (x) { return ok(FOOD[x][0]); }),
      eat: function (x) { return ok(ATE[g(x)]); }, come: function (x) { return ok(CAME[g(x)]); }, act: function (x) { return Object.keys(ACT).filter(function (a) { return ok(act(a, x)); }); }
    };
  }
  /* סיפור אפשרי רק כשיש ממה לבחור */
  function ready(i) { if (i < 0) return false; var p = pool(i); return p.who.filter(function (x) { return p.eat(x) && p.come(x) && p.act(x).length; }).length >= 4 && p.food.length >= 2; }
  function plan(i) {
    var p = pool(i), good = p.who.filter(function (x) { return p.eat(x) && p.come(x) && p.act(x).length; }), hs = shuffle(good).slice(0, 3);
    return { who: hs, where: p.where.length > 1 ? shuffle(p.where).slice(0, 3) : null, pool: p, good: good };
  }
  /* המשפטים של סיפור גמור */
  function lines(b) {
    var a = WHO[b.h][0], c = WHO[b.g][0];
    return [a + ' ' + WHERE[b.p || 'gan'][0] + '.', a + ' ' + ATE[g(b.h)] + ' ' + FOOD[b.f][0] + '.', CAME[g(b.g)] + ' ' + c + '.', c + ' ' + act(b.a, b.g) + '.'];
  }

  var S = { v: 1, n: 0, books: {}, miss: {} }; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { v: 1, n: +o.n || 0, books: o.books || {}, miss: o.miss || {} }; } catch (e) { }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ================= ציור הרקע ================= */
  function hill(c, d) { return '<path fill="' + c + '" d="' + d + '"/>'; }
  var tree = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-6" y="0" width="12" height="40" rx="3" fill="#8A5A33"/><circle cx="0" cy="-14" r="30" fill="#2F8F55"/><circle cx="-18" cy="0" r="20" fill="#37A062"/><circle cx="18" cy="0" r="20" fill="#28804A"/></g>'; };
  var cloud = function (x, y, c) { return '<g fill="' + (c || '#fff') + '" transform="translate(' + x + ' ' + y + ')"><circle r="16"/><circle cx="18" cy="-8" r="20"/><circle cx="38" r="15"/><rect x="-6" y="0" width="50" height="15" rx="7"/></g>'; };
  var SUN = '<circle cx="300" cy="46" r="24" fill="#FFD23F"/>', GREEN = hill('#8CCB6B', 'M0 190Q100 165 200 185T400 178V260H0Z');
  function flower(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0V18" stroke="#2F8F55" stroke-width="3"/><circle r="8" fill="' + c + '"/><circle r="3.5" fill="#FFE27A"/></g>'; }
  var BACK = {
    gan: ['#BFE6F7', SUN + cloud(60, 48) + GREEN + tree(45, 160, .9) + flower(100, 218, '#E4507F') + flower(150, 232, '#7C5CFF') + flower(300, 222, '#F08A3C') + flower(352, 236, '#E4507F')],
    har: ['#CDE8F5', SUN + hill('#9A8FB8', 'M20 200L150 40L280 200Z') + hill('#fff', 'M150 40L122 75L142 68L152 82L166 68L182 80Z') + hill('#7F739F', 'M150 200L290 85L400 190V260H150Z') + hill('#8CCB6B', 'M0 205Q200 185 400 205V260H0Z')],
    gag: ['#BFE6F7', SUN + cloud(40, 40) + '<path d="M30 200L200 120L370 200Z" fill="#D8503C"/><path d="M60 196H340V260H60Z" fill="#FFE9C2"/><rect x="180" y="212" width="40" height="48" fill="#8A5A33"/><rect x="95" y="212" width="38" height="30" fill="#8FD0EE"/><rect x="268" y="212" width="38" height="30" fill="#8FD0EE"/>'],
    yam: ['#BFE6F7', SUN + cloud(70, 50) + hill('#3BA7DC', 'M0 150Q25 138 50 150T100 150T150 150T200 150T250 150T300 150T350 150T400 150V260H0Z') + hill('#2A8CC4', 'M0 190Q25 178 50 190T100 190T150 190T200 190T250 190T300 190T350 190T400 190V260H0Z')],
    yaar: ['#CFEBD6', hill('#6FB55A', 'M0 185Q200 165 400 185V260H0Z') + tree(40, 145, 1.3) + tree(110, 130, 1) + tree(300, 130, 1.1) + tree(365, 148, 1.3)],
    gesher: ['#BFE6F7', SUN + cloud(50, 44) + hill('#3BA7DC', 'M0 215H400V260H0Z') + '<path d="M0 185Q200 150 400 185V203Q200 168 0 203Z" fill="#A8703F"/><path d="M60 196V235M140 184V235M260 184V235M340 196V235" stroke="#8A5A33" stroke-width="9"/>'],
    sheleg: ['#DCEBF7', cloud(60, 45) + cloud(260, 38) + hill('#fff', 'M0 185Q100 160 200 180T400 175V260H0Z') + '<g class="fall" fill="#fff">' + [[30, 30], [90, 80], [150, 20], [210, 95], [270, 60], [330, 100], [370, 30], [120, 120], [240, 130]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5"/>'; }).join('') + '</g>'],
    geshem: ['#B4C6D6', cloud(50, 45, '#E9EEF3') + cloud(170, 34, '#DCE4EB') + cloud(290, 48, '#E9EEF3') + hill('#7DB262', 'M0 190Q200 170 400 190V260H0Z') + '<g class="fall" stroke="#4C8FC4" stroke-width="4" stroke-linecap="round">' + [[40, 80], [90, 110], [140, 75], [190, 115], [240, 80], [290, 120], [340, 85], [370, 125], [65, 140], [215, 150]].map(function (q) { return '<path d="M' + q[0] + ' ' + q[1] + 'l-5 16"/>'; }).join('') + '</g>']
  };
  function scene(b, o) {      /* b: מה כבר קרה. o.now: מה חדש עכשיו */
    o = o || {}; var bg = BACK[b.p || 'gan'], x = '';
    if (b.h) x += '<div class="st-one' + (o.now === 'h' ? ' in' : '') + (b.g ? ' side' : '') + (o.now === 'f' ? ' eat' : '') + '"><i>' + WHO[b.h][1] + '</i></div>';
    if (b.f) x += '<div class="st-food' + (o.now === 'f' ? ' in' : '') + (b.g ? ' side' : '') + '">' + FOOD[b.f][1] + '</div>';
    if (b.g) x += '<div class="st-two' + (o.now === 'g' ? ' in' : '') + (b.a ? ' ' + b.a : '') + '"><i>' + WHO[b.g][1] + '</i>' + (b.a ? '<em>' + { shar: '🎵', nah: '💤', rakad: '✨', tsahak: '😂', barah: '💨' }[b.a] + '</em>' : '') + '</div>';
    return '<div class="st-scene" aria-hidden="true" style="background:' + bg[0] + '"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice">' + bg[1] + '</svg>' + x + '</div>';
  }

  /* ================= המסך ================= */
  var box = h('div', 'st'); box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); D.body.appendChild(box);
  var b, P, step, from, busy;
  function hearing(word) {     /* צליל אחרי צליל, ואז המילה עצמה אם היא מוקלטת */
    var keys = []; word.split(' ').forEach(function (w) { F.units(w).forEach(function (u) { var k = F.sound(u); if (k) keys.push(k); }); }); var plain = word.replace(/[^\u05d0-\u05ea ]/g, ''); if (W.AUDIO && W.AUDIO[plain]) keys.push(plain); HM.play(keys.length ? keys : [word]);
  }
  function card(word, fn) {
    var c = h('div', 'st-card'), t = h('button', 'st-word', word), e = h('button', 'st-ear', '👂'); t.type = e.type = 'button'; t.dir = 'rtl'; t.setAttribute('translate', 'no'); e.setAttribute('aria-label', tr('לשמוע את הצלילים', 'Hear the sounds'));
    t.onclick = function () { if (!busy) fn(t); }; e.onclick = function () { hearing(word); }; c.appendChild(t); c.appendChild(e); return c;
  }
  function frame(title, now, steps) {
    box.innerHTML = ''; var top = h('div', 'st-top'), x = h('button', 'st-x', '✕'); x.setAttribute('aria-label', tr('סגירה', 'Close')); x.onclick = close; top.appendChild(x);
    if (steps) top.appendChild(h('div', 'st-dots', STEPS().map(function (s, i) { return '<i class="' + (i < step ? 'ok' : i === step ? 'on' : '') + '"></i>'; }).join('')));
    box.appendChild(top); box.appendChild(h('div', 'st-pic', scene(b, { now: now }))); var low = h('div', 'st-low'); box.appendChild(low); if (title) low.appendChild(h('p', 'st-do', title)); return low;
  }
  function STEPS() { return P.where ? ['h', 'p', 'f', 'g', 'a'] : ['h', 'f', 'g', 'a']; }
  function sentence(s) {
    var p = h('div', 'st-say'); p.dir = 'rtl'; p.setAttribute('translate', 'no');
    s.split(' ').forEach(function (w) { var x = h('button', '', w); x.type = 'button'; x.setAttribute('aria-label', w.replace(/[\u0591-\u05c7.]/g, '') + ' 👂'); x.onclick = function () { hearing(w.replace('.', '')); }; p.appendChild(x); }); return p;
  }
  function after(k, line) {    /* הציור השתנה: קוראים מה קרה וממשיכים */
    busy = true; var low = frame(null, k, true); low.appendChild(sentence(line)); var n = h('button', 'st-go', step + 1 < STEPS().length ? tr('ומה קורה עכשיו? ▶', 'What happens now? ▶') : tr('הסיפור מוכן! 📖', 'The story is ready! 📖')); n.onclick = function () { step++; show(); }; low.appendChild(n);
  }
  function choose(title, ids, words, set, line) {
    var low = frame(title, null, true), r = h('div', 'st-cards'); low.appendChild(r);
    ids.forEach(function (id) { r.appendChild(card(words(id), function () { set(id); after(STEPS()[step], line()); })); }); HM.play([title]);
  }
  function doit(line, word, right, all, set) {
    var t = tr('קוראים, ואז נוגעים בתמונה שמתאימה', 'Read, then tap the picture that fits'), low = frame(t, null, true), r = h('div', 'st-pics'), wrong = 0;
    low.appendChild(sentence(line)); low.appendChild(r); HM.play([t]);
    shuffle([right].concat(shuffle(Object.keys(all).filter(function (x) { return x !== right && all[x][1]; })).slice(0, 2))).forEach(function (id) {
      var x = h('button', '', all[id][1]); x.type = 'button'; x.setAttribute('aria-label', tr('תמונה', 'Picture')); x.dataset.id = id;
      x.onclick = function () {
        if (busy) return; if (id === right) { x.classList.add('yes'); set(); busy = true; if (W.praise && !wrong) W.praise(); setTimeout(function () { after(STEPS()[step], line); }, 650); return; }
        wrong++; HM.shake(x); x.disabled = true; var key = word.replace(/[^\u05d0-\u05ea]/g, ''); S.miss[key] = (S.miss[key] || 0) + 1; keep(); hearing(word);
        [].forEach.call(low.querySelectorAll('.st-say button'), function (w) { w.classList.toggle('look', w.textContent.replace('.', '') === word); });
      }; r.appendChild(x);
    });
  }
  function show() {
    busy = false; var k = STEPS()[step], p = P.pool;
    if (!k) return finish();
    if (k === 'h') return choose(tr('על מי הסיפור? קוראים ובוחרים', 'Who is the story about? Read and choose'), P.who, function (x) { return WHO[x][0]; }, function (x) { b.h = x; }, function () { return CAME[g(b.h)] + ' ' + WHO[b.h][0] + '.'; });
    if (k === 'p') return choose(tr('איפה זה קורה?', 'Where does it happen?'), P.where, function (x) { return WHERE[x][0]; }, function (x) { b.p = x; }, function () { return lines({ h: b.h, p: b.p, f: 'hasa', g: b.h, a: 'shar' })[0]; });
    if (k === 'f') { var f = rnd(p.food); return doit(WHO[b.h][0] + ' ' + ATE[g(b.h)] + ' ' + FOOD[f][0] + '.', FOOD[f][0], f, FOOD, function () { b.f = f; }); }
    if (k === 'g') return choose(tr('מי בא עכשיו?', 'Who comes now?'), shuffle(P.good.filter(function (x) { return x !== b.h; })).slice(0, 3), function (x) { return WHO[x][0]; }, function (x) { b.g = x; }, function () { return CAME[g(b.g)] + ' ' + WHO[b.g][0] + '.'; });
    var a = rnd(p.act(b.g)); doit(WHO[b.g][0] + ' ' + act(a, b.g) + '.', act(a, b.g), a, ACT, function () { b.a = a; });
  }
  function rnd(l) { return l[Math.floor(Math.random() * l.length)]; }
  function finish() {
    S.n++; S.books[S.n] = b; var ks = Object.keys(S.books).map(Number).sort(function (x, y) { return y - x; }); ks.slice(KEEP).forEach(function (k) { delete S.books[k]; }); keep();
    try { markDay(); addCoins(3, tr('סיפור חדש', 'A new story')); } catch (e) { } page(true);
  }
  function page(fresh) {
    busy = false; step = 9; var low = frame(fresh ? tr('🎉 כתבתם סיפור! קוראים אותו בקול:', '🎉 You made a story! Read it aloud:') : tr('קוראים שוב:', 'Read it again:')); var t = h('div', 'st-text'); lines(b).forEach(function (l) { t.appendChild(sentence(l)); }); low.appendChild(t);
    var r = h('div', 'st-end'), n = h('button', 'st-go', tr('סיפור חדש ▶', 'New story ▶')), s = h('button', 'st-shelfgo', tr('📚 המדף שלי', '📚 My shelf')); n.onclick = begin; s.onclick = shelf; r.appendChild(n); r.appendChild(s); low.appendChild(r); if (fresh) HM.play([tr('כתבתם סיפור! קוראים אותו בקול', 'You made a story! Read it aloud')]);
  }
  function shelf() {
    b = {}; step = 9; box.innerHTML = ''; var top = h('div', 'st-top'), x = h('button', 'st-x', '✕'); x.setAttribute('aria-label', tr('סגירה', 'Close')); x.onclick = close; top.appendChild(x); top.appendChild(h('b', 'st-title', tr('📚 המדף שלי', '📚 My shelf'))); box.appendChild(top);
    var gr = h('div', 'st-shelf'); Object.keys(S.books).map(Number).sort(function (p, q) { return q - p; }).forEach(function (k) { var q = S.books[k]; if (!valid(q)) return; var c = h('button', 'st-book', scene({ h: q.h, p: q.p }) + '<b dir="rtl" translate="no">' + WHO[q.h][0] + '</b>'); c.type = 'button'; c.setAttribute('aria-label', tr('סיפור ', 'Story ') + k); c.onclick = function () { b = q; P = P || plan(F.nextRead()); page(false); }; gr.appendChild(c); });
    box.appendChild(gr); var n = h('button', 'st-go', tr('סיפור חדש ▶', 'New story ▶')); n.onclick = begin; box.appendChild(n);
  }
  function valid(q) { return q && WHO[q.h] && WHO[q.g] && FOOD[q.f] && ACT[q.a] && (!q.p || WHERE[q.p]); }
  function begin() { var i = F.nextRead(); if (!ready(i)) return close(); P = plan(i); b = {}; step = 0; show(); }
  function open() { from = D.activeElement; box.hidden = false; D.documentElement.classList.add('st-lock'); begin(); var x = box.querySelector('.st-x'); if (x) x.focus(); }
  function close() { try { HM.play([]); } catch (e) { } box.hidden = true; box.innerHTML = ''; D.documentElement.classList.remove('st-lock'); W.renderHome(); var c = D.querySelector('.fl-card.st-c'); if (c) c.focus(); }
  D.addEventListener('keydown', function (e) { if (box.hidden) return; if (e.key === 'Escape') return close(); if (e.key === 'Tab') { var l = box.querySelectorAll('button:not(:disabled)'); if (e.shiftKey && D.activeElement === l[0]) { l[l.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && D.activeElement === l[l.length - 1]) { l[0].focus(); e.preventDefault(); } } });

  /* ================= הכרטיס בדף הבית ================= */
  var home = W.renderHome; W.renderHome = function () { home.apply(this, arguments); draw(); };
  function draw() {
    var i = F.nextRead(), cards = D.querySelector('#screen-home .fl-start'); if (!cards || !ready(i)) return;
    var c = h('button', 'fl-card st-c', '<span class="fl-i" aria-hidden="true">🐘</span><span class="fl-t"><b>' + tr('הסיפור שלי', 'My story') + '</b><small>' + (S.n ? tr('כתבתם ' + (S.n === 1 ? 'סיפור אחד' : S.n + ' סיפורים'), S.n + (S.n === 1 ? ' story' : ' stories') + ' so far') : tr('קוראים, ובוחרים מה יקרה', 'Read and choose what happens')) + '</small></span><span class="fl-go" aria-hidden="true">▶</span>'); c.onclick = open; cards.insertBefore(c, cards.children[1] || null);
  }
  W.STORY = { WHO: WHO, WHERE: WHERE, FOOD: FOOD, ACT: ACT, pool: pool, ready: ready, plan: plan, lines: lines, open: open, state: function () { return { b: b, step: step, P: P, S: S }; } };
  draw();
})(window);
