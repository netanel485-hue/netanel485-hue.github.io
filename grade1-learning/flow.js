/* FLOW — כיתה א׳: מתחילים בלחיצה אחת, וקריאה מהמקום שבו הילדה נמצאת בכיתה (25/12/2026).
   · דף הבית: כפתור אחד לקריאה וכפתור אחד לחשבון. כל כפתור פותח מיד תרגול.
   · "איפה אנחנו בכיתה?": בוחרים פעם אחת את האות או התנועה האחרונה שנלמדה (prog.place). מה שלפניה נחשב ידוע.
   · סבב קריאה בסדר קבוע: צליל, צירוף, קריאת מילה לפי צלילים, מילים, משפט. בלי אותיות שעוד לא נלמדו.
   · משפטים לקריאה: מוצגים רק אם כל האותיות והתנועות שבהם כבר נלמדו.
   · חשבון: השיעור הבא לפי ORDER, ובסיום סבב עוברים ישר לשיעור הבא.
   להסרה: למחוק את flow.js, flow.css והשורות שלהם ב-index.html. */
(function (W) {
  'use strict';
  var HM = W.HM; if (!HM || !HM.he || !W.G1) return;
  var h = HM.h, tr = HM.tr, btn = HM.btn, UI = HM.UI;
  function idx(id) { return pageIndexById(id); }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mastered(i) { return !!(prog.pages[DATA.PAGES[i].id] || {}).mastered; }

  /* ================= מה כבר נלמד ================= */
  var VOW = { '\u05b8': 'a', '\u05b7': 'a', '\u05b2': 'a', '\u05b4': 'i', '\u05b5': 'e', '\u05b6': 'e', '\u05b1': 'e', '\u05b9': 'o', '\u05bb': 'u', '\u05b0': 'shva' };
  function units(n) {      /* מילה מנוקדת → יחידות קריאה: אות וניקוד, ו/י של התנועה מצטרפות לאות שלפניהן */
    var out = [];
    (n.match(/[\u05d0-\u05ea][\u0591-\u05c7]*/g) || []).forEach(function (p, i, all) {
      var l = p.charAt(0), v = null, k; for (k = 1; k < p.length; k++) if (VOW[p.charAt(k)]) v = VOW[p.charAt(k)];
      var prev = out[out.length - 1], free = prev && !prev.v, end = i === all.length - 1;
      if (l === 'ו' && free && p === 'וֹ') { prev.t += p; prev.v = 'o'; return; }
      if (l === 'ו' && free && p === 'וּ') { prev.t += p; prev.v = 'u'; return; }
      if (!v && prev && prev.v && ((l === 'י' && /[ie]/.test(prev.v)) || l === 'א' || (l === 'ה' && end))) { prev.t += p; return; }
      out.push({ t: p, l: l, v: v, dot: p.indexOf('\u05bc') > 0, sin: p.indexOf('\u05c2') > 0, first: i === 0, furtive: end && i > 0 && v === 'a' && 'חע'.indexOf(l) >= 0 && prev && prev.v !== 'a' && prev.v !== 'shva' });
    });
    return out;
  }
  function sound(u) {      /* מפתח ההקלטה של יחידה, null = אין מה להשמיע לבד, false = אין הקלטה מתאימה */
    if (!u.v || u.furtive || (u.v === 'shva' && !u.first)) return null;
    var l = baseOf(u.l);
    if (u.sin) l = 'ס'; else if (!u.dot && l === 'ב') l = 'ו'; else if (!u.dot && l === 'כ') l = 'ח'; else if (!u.dot && l === 'פ') return false;
    var k = syllable(l, u.v); return AUDIO[k] ? k : false;
  }
  function known(i) {
    var L = {}, V = {}; cumLetters(i).forEach(function (l) { L[l] = 1; }); cumVowels(i).forEach(function (v) { V[v] = 1; });
    return function (n) { return units(n).every(function (u) { return L[baseOf(u.l)] && (!u.v || V[u.v]); }); };
  }

  /* ================= משפטים לקריאה: [משפט, תמונה נכונה, שתי תמונות אחרות] ================= */
  var READ = [
    ['הַדָּג בַּיָּם', '🐟🌊', '🐄🌊', '🐟⛰️'], ['פָּרָה עַל הָהָר', '🐄⛰️', '🐄🌊', '🐪⛰️'], ['הַגָּמָל אָכַל חַסָּה', '🐪🥬', '🐪🍌', '🐄🥬'],
    ['אַבָּא אָכַל בָּנָנָה', '👨🍌', '👨🥬', '👴🍌'], ['סָבָא אָכַל אֲנָנָס', '👴🍍', '👨🍍', '👴🍌'], ['הַצָּב עַל הַגַּג', '🐢🏠', '🐢🌊', '🐍🏠'],
    ['נָחָשׁ בַּגַּן', '🐍🌷', '🐍🌊', '🐟🌷'], ['סָבָא נָח', '👴😴', '👴🏃', '👨😴'], ['אַבָּא שָׁר', '👨🎵', '👨😴', '👴🎵'], ['הַפָּרָה נָחָה', '🐄😴', '🐄🏃', '🐪😴'],
    ['הַפִּיל בַּיָּם', '🐘🌊', '🐘⛰️', '🐟🌊'], ['אִמָּא שָׁרָה שִׁיר', '👩🎵', '👩😴', '👨🎵'], ['הָעַכְבָּר אָכַל גְּבִינָה', '🐭🧀', '🐭🍌', '🐘🧀'],
    ['הַתַּנִּין בַּמַּיִם', '🐊🌊', '🐊🌷', '🐘🌊'], ['אֲבַטִּיחַ עַל הַגַּג', '🍉🏠', '🍌🏠', '🍉🌊'], ['הַפִּיל אָכַל אֲבַטִּיחַ', '🐘🍉', '🐘🧀', '🐭🍉'],
    ['הַדֹּב אָכַל דְּבַשׁ', '🐻🍯', '🐻🧀', '🐘🍯'], ['הַקּוֹף אָכַל בָּנָנָה', '🐵🍌', '🐵🍉', '🐻🍌'], ['הַצִּפּוֹר עַל הַגַּג', '🐦🏠', '🐦🌊', '🐢🏠'],
    ['אֲנִי רוֹצָה לִימוֹן', '🍋', '🍌', '🍉'], ['כּוֹבַע עַל הַדֹּב', '🎩🐻', '🎩🐵', '🍯🐻'], ['הַדְּבוֹרָה עַל הַפָּרָה', '🐝🐄', '🐝🐘', '🐦🐄'], ['הַיּוֹנָה שׁוֹתָה מַיִם', '🕊️💧', '🕊️🥛', '🐻💧'],
    ['הַיֶּלֶד אוֹכֵל לֶחֶם', '👦🍞', '👦🍉', '👧🍞'], ['הַכֶּלֶב רָץ בַּגֶּשֶׁם', '🐶🌧️', '🐶☀️', '🐱🌧️'], ['הָאַרְיֵה יָשֵׁן', '🦁😴', '🦁🏃', '🐻😴'],
    ['הַיַּלְדָּה אוֹהֶבֶת גֶּזֶר', '👧🥕', '👧🍌', '👦🥕'], ['שֶׁלֶג עַל הָהָר', '❄️⛰️', '☀️⛰️', '❄️🏠'], ['סָבְתָא קוֹרֵאת סֵפֶר', '👵📖', '👵🎵', '👴📖'],
    ['הַחֲתוּלָה שׁוֹתָה חָלָב', '🐱🥛', '🐱💧', '🐶🥛'], ['הַסּוּס אָכַל תַּפּוּחַ', '🐴🍎', '🐴🥕', '🐵🍎'], ['הַבֻּבָּה עַל הַכִּסֵּא', '🪆🪑', '🪆🏠', '🐱🪑'],
    ['הַשּׁוּעָל רָץ בַּיַּעַר', '🦊🌳', '🦊🌊', '🐶🌳'], ['הַכַּדּוּר בַּמַּיִם', '⚽🌊', '⚽🏠', '🎩🌊'],
    ['הַכֶּלֶב רָעֵב. הוּא אוֹכֵל עֶצֶם.', '🐶🦴', '🐶💧', '🐱🦴'], ['יוֹרֵד גֶּשֶׁם. הַיֶּלֶד לָקַח מִטְרִיָּה.', '👦☂️', '👦🎩', '👧☂️'],
    ['הַיַּלְדָּה עֲיֵפָה. הִיא הוֹלֶכֶת לִישֹׁן.', '👧😴', '👧🎵', '👦😴'], ['חַם מְאוֹד. אַבָּא וַאֲנִי הוֹלְכִים לַיָּם.', '☀️🌊', '🌧️🌊', '☀️⛰️']
  ];
  function reads(i) {      /* המשפטים שאפשר לקרוא. החדשים (עם התנועה האחרונה) קודם */
    var ok = known(i), before = i > 0 ? known(Math.max(0, i - 12)) : null, fresh = [], old = [];
    READ.forEach(function (r, k) { if (r[0].split(' ').every(ok)) (before && r[0].split(' ').every(before) ? old : fresh).push(k); });
    return shuffle(fresh).concat(shuffle(old));
  }

  /* ================= פעילויות ================= */
  function task(q) { q.type = 'hands'; if (!q.say) q.say = [q.text]; return q; }
  function picks(box, opts, ans, c, hint) {
    var g = h('div', 'fl-pics'); box.appendChild(g);
    opts.forEach(function (o) {
      var b = btn('<span>' + o + '</span>', tr('תמונה', 'Picture'), function () {
        if (o === ans) { b.classList.add('on'); c.ok(); } else { HM.shake(b); b.disabled = true; c.bad(hint); }
      }, 'fl-pic'); g.appendChild(b);
    });
  }
  UI.blend = function (box, q, c) {
    var r = h('div', 'fl-units'), next = 0, us = units(q.w.n); r.dir = 'rtl'; box.appendChild(r);
    us.forEach(function (u, i) {
      var b = btn(u.t, '', function () { var k = sound(u); [].forEach.call(r.children, function (x) { x.classList.remove('now'); }); b.classList.add('now', 'seen'); if (k) HM.play([k]); next = Math.max(next, i + 1); }, 'fl-unit');
      r.appendChild(b);
    });
    picks(box, q.opts, q.w.e, c, tr('הקישי על הצלילים לפי הסדר, וחברי אותם למילה.', 'Tap the sounds in order and join them into a word.'));
  };
  UI.read = function (box, q, c) {
    var p = h('div', 'fl-read'); p.dir = 'rtl'; p.setAttribute('translate', 'no');
    q.s[0].split(' ').forEach(function (w) {
      var plain = w.replace(/[^\u05d0-\u05ea]/g, '');
      p.appendChild(btn(w, tr('עזרה: לשמוע את המילה', 'Help: hear the word'), function () { HM.play([AUDIO[plain] ? plain : w.replace('.', '')]); }, 'fl-w'));
    });
    box.appendChild(p); picks(box, q.opts, q.s[1], c, tr('קראי שוב, מילה אחרי מילה.', 'Read again, word by word.'));
  };
  function tBlend(w, pool) {
    var es = {}, o = [w.e]; es[w.e] = 1;
    shuffle(pool).forEach(function (x) { if (o.length < 3 && !es[x.e]) { es[x.e] = 1; o.push(x.e); } });
    return o.length < 3 ? null : task({ act: 'blend', w: w, opts: shuffle(o), text: tr('קראי לאט: הקישי על כל צליל. איזו תמונה מתאימה?', 'Read slowly: tap every sound. Which picture fits?'), itemKey: 'W:' + w.p });
  }
  function tRead(k) { var s = READ[k]; return task({ act: 'read', s: s, opts: shuffle(s.slice(1)), text: tr('קראי את המשפט. איזו תמונה מתאימה?', 'Read the sentence. Which picture fits?'), itemKey: 'R:' + k }); }

  /* סבב קריאה: 8 משימות, תמיד מהקל לקשה */
  function readRound(i, base) {
    var pg = DATA.PAGES[i], ok = known(i), plan = HM.he.plan, used = {};
    var clear = HM.he.clear, words = cumWords(i).filter(function (w) { return ok(w.n) && AUDIO[w.p]; });
    var pics = words.filter(clear), blendable = pics.filter(function (w) { var u = units(w.n); return u.length >= 2 && u.length <= 5 && u.every(function (x) { return sound(x) !== false; }); });
    var main = pg.letters[0] && pg.kind === 'letter' ? pg.letters[0] : null, vow = pg.vowels[pg.vowels.length - 1];
    function fresh(w) { return main ? w.p.split('').some(function (c) { return baseOf(c) === main; }) : pg.kind === 'vowel' ? units(w.n).some(function (u) { return u.v === vow; }) : w.s > i - 10; }
    function take(list) { list = list.filter(function (w) { return !used[w.p]; }); if (!list.length) return null; var f = list.filter(fresh), weak = list.filter(function (w) { var it = prog.items['W:' + w.p]; return it && it.wrong > it.right; }); var w = rnd(f.length && Math.random() < .65 ? f : weak.length ? weak : list); used[w.p] = 1; return w; }
    var out = [], all = plan(i), joins = all.filter(function (q) { return q.act === 'join'; });
    function add(q) { if (q) out.push(q); }
    add(joins[0] || base.filter(function (q) { return q.type === 'snd'; })[0]);
    add(base.filter(function (q) { return q.type === 'syl'; })[0] || joins[1]);
    for (var k = 0; k < 2; k++) { var w = take(blendable); if (w) add(tBlend(w, pics)); }
    var list = reads(i), nRead = Math.min(list.length, pg.kind === 'sentences' ? 4 : 2);
    var rest = all.filter(function (q) { return /^(match|spell|sort)$/.test(q.act); });
    while (out.length < 8 - nRead && rest.length) out.push(rest.shift());
    var more = base.filter(function (q) { return out.indexOf(q) < 0 && !/^(hands|sent|snd)$/.test(q.type); });
    while (out.length < 8 - nRead && more.length) out.push(more.shift());
    for (k = 0; k < nRead; k++) add(tRead(list[k]));
    for (k = 0; out.length < 8 && k < base.length; k++) if (out.indexOf(base[k]) < 0) out.unshift(base[k]);
    return out.slice(0, 8);
  }
  var gen = W.genQuestions;
  W.genQuestions = function (i, review) {
    var pg = DATA.PAGES[i], qs = gen.apply(this, arguments);
    if (review || !pg || pg.math) return qs;
    try { var r = readRound(i, qs); return r.length === 8 ? r : qs; } catch (e) { return qs; }
  };

  /* ================= השיעור הבא ================= */
  var ORDER = ['m0', 'm1', 'm2', 'm3', 'm4', 'm6', 'm7', 'm16', 'm8', 'm9', 'm17', 'm5', 'm13', 'm14', 'm10', 'm11', 'm12', 'm15', 'm18', 'm19', 'm20', 'm21'], START = 'm8';   /* אמצע כיתה א׳: מתחילים בחיבור עד 20. מתקשים? finishRound מוריד שיעור אחד */
  function easier(i) { var k = ORDER.indexOf(DATA.PAGES[i].id); return k > 0 ? idx(ORDER[k - 1]) : i; }
  function nextMath() {
    var far = -1; ORDER.forEach(function (id, k) { if ((prog.pages[id] || {}).mastered) far = k; });
    var from = Math.max(far + 1, ORDER.indexOf(START)), k, id;
    for (k = 0; k < ORDER.length; k++) { id = ORDER[(from + k) % ORDER.length]; if (!(prog.pages[id] || {}).mastered) return idx(id); }
    return idx(rnd(ORDER.slice(-6)));
  }
  function lastHe() { var n = 0; DATA.PAGES.forEach(function (p, i) { if (!p.math) n = i; }); return n; }
  function nextRead() {
    var from = prog.place ? idx(prog.place) : -1, n = lastHe(), i; if (from < 0) return -1;
    for (i = from; i <= n; i++) if (!mastered(i)) return i;
    return rnd([n, n - 1]);
  }
  function skipAhead() { var i = Math.min(lastHe(), roundPage + 4); prog.place = DATA.PAGES[i].id; save(); return nextRead(); }

  /* ================= איפה אנחנו בכיתה? ================= */
  var scr = h('div', 'hidden'); scr.id = 'screen-place'; el('screen-home').parentNode.insertBefore(scr, el('screen-home').nextSibling);
  var show0 = W.show; W.show = function (id) { scr.classList.toggle('hidden', id !== 'screen-place'); show0(id); };
  function openPlace() {
    try { navTtsStop(); } catch (e) {}
    var cur = prog.place; scr.innerHTML = '';
    var back = h('button', 'bigbtn ghost', tr('⬅ חזרה', '⬅ Back')); back.onclick = renderHome; scr.appendChild(back);
    scr.appendChild(h('h2', 'fl-h', tr('📍 איפה אנחנו בכיתה?', '📍 Where are we in class?')));
    scr.appendChild(h('p', 'fl-p', tr('הקישו על הדבר האחרון שלמדתם. נתחיל משם, בלי לחזור להתחלה.', 'Tap the last thing you learned. We will start there, not from the beginning.')));
    function group(title, list, cls) {
      scr.appendChild(h('div', 'fl-gt', title)); var g = h('div', 'fl-grid ' + cls); scr.appendChild(g);
      list.forEach(function (x) { var b = btn(x[1], x[2], function () { prog.place = x[0]; save(); startRound(nextRead(), false); }, 'fl-place' + (cur === x[0] ? ' cur' : '')); g.appendChild(b); });
    }
    group(tr('עוד לומדים אותיות. האות האחרונה:', 'Still learning letters. The last one:'), DATA.PAGES.filter(function (p) { return p.kind === 'letter'; }).map(function (p) { return [p.id, p.icon, p.title]; }), 'let');
    group(tr('סיימנו את האותיות. עכשיו לומדים:', 'Finished the letters. Now learning:'), [
      ['ב6', '<b>ם ן ץ ף ך</b><small>' + tr('אותיות סופיות', 'Final letters') + '</small>'], ['ב7', '<b>אִי</b><small>' + tr('חיריק', 'Hirik') + '</small>'], ['ב9', '<b>אוֹ</b><small>' + tr('חולם', 'Holam') + '</small>'],
      ['ב8', '<b>אֶ אֵ</b><small>' + tr('סגול וצירה', 'Segol and tsere') + '</small>'], ['ב10', '<b>אוּ אֻ</b><small>' + tr('שורוק וקובוץ', 'Shuruk and kubuts') + '</small>'], ['ב12', '<b>📖</b><small>' + tr('קוראים משפטים', 'Reading sentences') + '</small>']], 'vow');
    W.show('screen-place');
  }

  /* ================= דף הבית ================= */
  function go(i) { navStopReadAll(); try { navTtsStop(); } catch (e) {} if (i < 0) openPlace(); else startRound(i, false); }
  var cards = h('div', 'fl-start'), cc = el('continueCard'); cc.parentNode.insertBefore(cards, cc); cc.style.display = 'none';
  var all = h('details', 'homefold fl-all', '<summary>' + tr('📚 כל השיעורים והמשחקים', '📚 All lessons and games') + '</summary>');
  el('homeTabs').parentNode.insertBefore(all, el('homeTabs')); all.appendChild(el('homeTabs')); all.appendChild(el('booklets'));
  var bank = document.querySelector('#screen-home .bank'), mot = el('motivRow'); var more = el('homeMore'), first = more.querySelector('.bigbtn'); [all, bank, mot].forEach(function (x) { more.insertBefore(x, first); });   /* דף הבית: רק מה שמתחיל ללמוד. השאר ב"עוד אפשרויות" */
  function startCard(cls, icon, name, sub, fn) { var b = h('button', 'fl-card ' + cls, '<span class="fl-i" aria-hidden="true">' + icon + '</span><span class="fl-t"><b>' + name + '</b><small>' + sub + '</small></span><span class="fl-go" aria-hidden="true">▶</span>'); b.onclick = fn; return b; }
  function draw() {
    cards.innerHTML = ''; var r = nextRead(), m = nextMath();
    cards.appendChild(startCard('he', '📖', tr('קוראים', 'Read'), r < 0 ? tr('בוחרים איפה אנחנו בכיתה', 'Choose where we are in class') : DATA.PAGES[r].title, function () { go(nextRead()); }));
    cards.appendChild(startCard('ma', '🔢', tr('חשבון', 'Math'), DATA.PAGES[m].title, function () { go(nextMath()); }));
    var en = h('a', 'fl-card en', '<span class="fl-i" aria-hidden="true">🔤</span><span class="fl-t"><b>' + tr('אנגלית', 'English') + '</b><small>' + tr('שומעים, מדברים ומשחקים', 'Listen, speak and play') + '</small></span><span class="fl-go" aria-hidden="true">▶</span>'); en.href = '../english/?g=1'; cards.appendChild(en);
    var pz = h('a', 'fl-card en', '<span class="fl-i" aria-hidden="true">🧩</span><span class="fl-t"><b>' + tr('חידות למתקדמים', 'Puzzles for advanced children') + '</b><small>' + tr('למי שרוצה לחשוב עוד', 'For those who want to think more') + '</small></span><span class="fl-go" aria-hidden="true">▶</span>'); pz.href = '../puzzles/?g=1'; cards.appendChild(pz);
    if (r >= 0) { var p = h('button', 'fl-link', tr('📍 שינוי המקום שלנו בכיתה', '📍 Change where we are in class')); p.onclick = openPlace; cards.appendChild(p); }
    /* "לומדים עכשיו בכיתה" מוצג רק אם הורה בחר בו שיעורים */
    [].forEach.call(document.querySelectorAll('.focusbox'), function (x) { if (!focus[x.getAttribute('data-tab')].length) x.remove(); });
  }
  var home = W.renderHome; W.renderHome = function () { home.apply(this, arguments); draw(); };
  el('endHome').onclick = el('learnBack').onclick = el('parentBack').onclick = function () { W.renderHome(); };
  /* הקשה על שיעור פותחת אותו מיד, בלי לחכות שההקראה תסתיים */
  W.navBtnClick = function (b, i) {
    b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-label', navPageLabel(DATA.PAGES[i]));
    b.onclick = function () { navStopReadAll(); try { navTtsStop(); } catch (e) {} openLearn(i); };
    b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.onclick(); } };
  };

  /* ================= במסך הלימוד: רק מילים שאפשר כבר לקרוא ================= */
  var learn = W.openLearn;
  W.openLearn = function (i) {
    learn.apply(this, arguments);
    try {
      var pg = DATA.PAGES[i];
      if (pg && /^(m5|m8|m17)$/.test(pg.id) && W.EXPLAIN) { var x = h('button', 'xp-open', tr('🎬 הסבר מונפש: 8 + 5', '🎬 Animated explanation: 8 + 5')); x.onclick = function () { EXPLAIN.open('ten'); }; el('learnBody').insertBefore(x, el('hmLearn')); }
      if (!pg || pg.kind !== 'letter') return;
      var L = cumLetters(i), grid = document.querySelector('#learnBody .wordgrid'); if (!grid) return;
      [].forEach.call(grid.querySelectorAll('[data-w]'), function (x) { var w = x.getAttribute('data-w'), page = DATA.WORDS.filter(function (y) { return y.p === w; })[0]; if (!page || page.s > i || w.split('').some(function (c) { return L.indexOf(baseOf(c)) < 0; })) x.remove(); });
      if (!grid.children.length) { if (grid.previousElementSibling) grid.previousElementSibling.remove(); grid.remove(); }
    } catch (e) {}
  };

  /* ================= בסבב ובסיום ================= */
  var help = h('button', 'fl-help', tr('💡 הסבר', '💡 Explain')); help.onclick = function () { seqToken++; try { if (curAudio) curAudio.pause(); navTtsStop(); } catch (e) {} if (roundReview) return; W.openLearn(roundPage); };
  var top = h('div', 'fl-top'); el('quizBack').parentNode.insertBefore(top, el('quizBack')); top.appendChild(el('quizBack')); top.appendChild(help);
  var start0 = W.startRound; W.startRound = function (i, review) { help.style.display = review ? 'none' : ''; return start0.apply(this, arguments); };
  var nx = h('button', 'bigbtn', ''), skip = h('button', 'bigbtn ghost', tr('🚀 זה קל לי, קופצים קדימה', '🚀 Too easy, jump ahead'));
  el('endAgain').parentNode.insertBefore(nx, el('endAgain')); el('endAgain').parentNode.insertBefore(skip, el('endAgain')); el('endAgain').classList.add('ghost');
  var fin = W.finishRound;
  W.finishRound = function () {
    fin.apply(this, arguments);
    var pg = DATA.PAGES[roundPage], good = roundScore >= Math.ceil(round.length * .75), to = roundReview ? -1 : !good ? (pg.math && roundScore < round.length / 2 ? easier(roundPage) : roundPage) : pg.math ? nextMath() : prog.place ? nextRead() : roundPage + 1;
    nx.style.display = to < 0 ? 'none' : ''; skip.style.display = !roundReview && !pg.math && roundScore === round.length && roundPage + 1 < lastHe() ? '' : 'none';
    el('endAgain').style.display = !roundReview && !good ? 'none' : '';
    nx.textContent = good ? tr('▶️ ממשיכים: ', '▶️ Next: ') + (to >= 0 ? DATA.PAGES[to].title : '') : to === roundPage ? tr('▶️ עוד סיבוב', '▶️ Another round') : tr('▶️ קודם נחזק: ', '▶️ First let\'s practice: ') + DATA.PAGES[to].title;
    nx.onclick = function () { startRound(to, false); };
    skip.onclick = function () { startRound(skipAhead(), false); };
  };

  W.FLOW = { units: units, sound: sound, known: known, reads: reads, READ: READ, readRound: readRound, nextMath: nextMath, nextRead: nextRead, place: openPlace, ORDER: ORDER };
  W.renderHome();
  /* כוכב הכיתה (shared/world.js): פותח שיעור לפי המזהה שלו, וחוזר לדף הבית */
  W.LEARN_GO = function (id) { var i = idx(id); if (!(i >= 0)) return false; go(i); return true; };
  W.LEARN_HOME = function () { try { navTtsStop(); } catch (e) {} W.renderHome(); W.show('screen-home'); };
  var t = /^#t=(.+)$/.exec(location.hash); if (t) { try { history.replaceState(null, '', location.pathname + location.search); W.LEARN_GO(decodeURIComponent(t[1])); } catch (e) {} }
  var m = /^#(read|math)$/.exec(location.hash); if (m) go(m[1] === 'read' ? nextRead() : nextMath());
})(window);
