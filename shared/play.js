/* שכבת משחק משותפת לערכות הלמידה (22/12/2026).
   ניצוץ (דמות מלווה), ניצוצות, דרגות, רצף תשובות, תיבות הפתעה ואלבום מדבקות.
   הניצוצות נשמרים לכל ילד בנפרד ("playV1:" + WHO, ראו whoAmI) ומשותפים לכל הערכות של אותו ילד. הם לא מטבעות המרכז.
   שימוש: <script id="play-js" src="../shared/play.js" defer></script>
     data-lift="72": מרימים את ניצוץ מעל פס תחתון קבוע.
     data-hud="off": בלי פס הניצוצות (למרכזי הלמידה, שיש להם מטבעות משלהם).
   הערכה מדווחת: Play.answer(נכון, בניסיון ראשון) · Play.result(אחוז) · Play.lesson().
   data-world="off": בלי הכוכב. כוכב הכיתה (shared/world.js) נטען בלחיצה, או מיד אם יש בדף <div id="hmWorld" data-g="כיתה">.
   להסרה מערכה: למחוק את <script id="play-js"> ואת <link id="play-css">. הקריאות ל-Play מוגנות ב-window.Play &&. */
(function(){
  'use strict';
  if (window.Play) return;
  var me = document.currentScript || document.getElementById('play-js');
  var HUD = !(me && me.getAttribute('data-hud') === 'off');
  var QUIET = !!(me && me.getAttribute('data-sound') === 'off');   /* כיתה ו׳: צלילים כבויים עד שמפעילים */
  var WORLD = !(me && me.getAttribute('data-world') === 'off');
  var WORLD_V = 'aee4c5de';   /* גרסה אחת לכל קובצי הכוכב: python3 tools/version_play.py */
  var KEY = 'playV1';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- של מי האלבום (27/12/2026) ----------
     עד 27/12/2026 היה אלבום אחד ("playV1", "worldV1") לכל המשפחה, והוא גם עבר בענן בין המכשירים: ילד אחד הרוויח ואחיו קיבל.
     עכשיו לכל ילד מפתח משלו: "playV1:" + WHO. ‏WHO = הכיתה ("g3"), ובכיתות ד׳ ו־ו׳ גם הפרופיל הפעיל במרכז ("g4:p1ab").
     כל שמירה חדשה של משחק צריכה את אותה סיומת (Play._w.who). */
  var HUBS = {4:'hub4ProgV1', 6:'hubProgV1'}, SINCE = '2026-12-22', SPLIT = 'playSplitV1';   /* SINCE: היום שבו שכבת המשחק עלתה */
  var OWN = {'adi-english-game':'g1', 'math-test-prep':'g6', 'math-test-fractions':'g6', 'english-boost':'boost'};
  function rd(k){ try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch(e) { return {}; } }
  function profiles(g){ var r = HUBS[g] ? rd(HUBS[g] + ':profiles') : {}; r.list = Array.isArray(r.list) ? r.list.filter(function(p){ return p && p.id; }) : []; return r; }
  /* דף שמשמש כמה כיתות: ‏?g= בכתובת, ואם אין, הכיתה שנבחרה לאחרונה בדף הבית */
  function gradeOf(path, search){
    var dirs = String(path || '').split('/'), i, m;
    for (i = 0; i < dirs.length; i++) { if (OWN[dirs[i]]) return OWN[dirs[i]]; m = /^grade([1-6])-/.exec(dirs[i]); if (m) return 'g' + m[1]; }
    m = /[?&]g=([1-6])/.exec(search || ''); if (m) return 'g' + m[1];
    try { m = /^g[1-6]$/.exec(localStorage.getItem('home-grade') || ''); } catch(e) { m = null; }
    return m ? m[0] : 'solo';
  }
  function whoAmI(path, search){
    var g = gradeOf(path, search), n = +g.slice(1), hub = HUBS[n], r;
    if (!hub) return g;
    try { if (sessionStorage.getItem(hub + ':guest')) return 'guest'; } catch(e) {}
    r = profiles(n);
    var a = r.list.filter(function(p){ return p.id === r.active; })[0] || r.list[0];
    return a ? g + ':' + a.id : g;
  }
  /* כמה שאלות (בערך) ענה כל ילד מאז שיש ניצוצות, לפי מה שכל כיתה כבר שומרת */
  function effort(){
    var w = {}, from = Math.floor(Date.parse(SINCE + 'T12:00:00Z') / 864e5), g;
    function day(k){ var m = /^(\d{4})-(\d+)-(\d+)$/.exec(k); return m ? Math.floor(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) : /^\d+$/.test(k) ? +k : 0; }
    function days(o, f){ var n = 0; for (var k in (o || {})) if (day(k) >= from) n += f(o[k]) || 0; return n; }
    function num(x){ return +x || 0; }
    function kit(k){ var L = rd(k).leitner || {}, n = 0; for (var t in L) for (var i in L[t]) if (L[t][i] && num(L[t][i].due) > from) n++; return n; }
    function put(id, n){ if (n > 0) w[id] = (w[id] || 0) + n; }
    for (g = 1; g <= 6; g++) {
      var n = days(rd('path' + g + 'V1').days, function(d){ return num(d && d.n); }) + days(rd('engV1_g' + g).days, num);
      if (g === 1) n += days(rd('hub1ProgV1').days, function(){ return 15; });
      if (g === 2) n += kit('mathKitG2V1');
      if (g === 4) n += kit('mathG4KitV1');
      if (g === 6) n += kit('mathKitV2') + kit('mathFracKitV1') + days(rd('path6hV1').days, function(d){ return num(d && d.n); });
      /* מרכז: סבב = בערך 8 שאלות. מה שלא נשמר לפי פרופיל שייך לפרופיל שתרגל הכי הרבה */
      var best = 'g' + g, top = -1;
      profiles(g).list.forEach(function(p){ var id = 'g' + g + ':' + p.id, h = 8 * days(rd(HUBS[g] + ':' + p.id).days, num); put(id, h); if (h > top) { top = h; best = id; } });
      put(best, n);
    }
    return w;
  }
  /* האלבום הישן: מי שתרגל הכי הרבה מקבל את כולו, וכל אחר מקבל חלק לפי מה שתרגל. החלוקה נקבעת פעם אחת. הישן לא נמחק */
  function split(me){
    var s = rd(SPLIT); if (s.v === 1 && s.w) return s;
    var w = effort(), sum = 0, main = '', k; for (k in w) { sum += w[k]; if (!main || w[k] > w[main]) main = k; }
    s = {v:1, main: main || me, w:{}}; for (k in w) s.w[k] = Math.round(1000 * w[k] / sum) / 1000;
    try { localStorage.setItem(SPLIT, JSON.stringify(s)); } catch(e) {}
    return s;
  }
  function inherit(S, me){
    var old = rd(KEY); if (S.old || !(old.stars > 0 || (old.stickers || []).length)) return false;
    var s = split(me), base = me.split(':')[0], part = s.main === me ? 1 : +s.w[me] || 0, list = Array.isArray(old.stickers) ? old.stickers : [], k;
    /* הפרופיל נוצר אחרי החלוקה, והוא היחיד בכיתה: החלק של הכיתה שלו */
    if (!part && base !== me && profiles(+base.slice(1)).list.length === 1) part = s.main === base ? 1 : +s.w[base] || 0;
    if (part === 1) for (k in S) if (k !== 'stars' && k !== 'stickers' && k !== 'old' && old[k] !== undefined && !S.stars) S[k] = old[k];
    S.stars += Math.round((+old.stars || 0) * part);
    list.slice(0, Math.round(list.length * part)).forEach(function(x){ if (S.stickers.indexOf(x) < 0) S.stickers.push(x); });
    S.old = part === 1 ? 2 : 1;   /* 2: גם הכוכב הישן (worldV1) שלו */
    return true;
  }

  /* ---------- state ---------- */
  var S = {stars:0, combo:0, best:0, mission:0, stickers:[], hat:'', mute:null, goal:'', asked:0, stop:0, back:'', old:0};
  var WHO = whoAmI(window.location && location.pathname, window.location && location.search), GUEST = WHO === 'guest';   /* אורח: לא יורש ולא שומר */
  function take(o){ for (var k in S) if (o[k] !== undefined) S[k] = o[k]; if (!Array.isArray(S.stickers)) S.stickers = []; }
  if (!GUEST) try {
    var raw = localStorage.getItem(KEY + ':' + WHO), base = WHO.split(':')[0];
    if (raw) take(rd(KEY + ':' + WHO));
    else if (base !== WHO && profiles(+base.slice(1)).list.length === 1) { take(rd(KEY + ':' + base)); var wb = localStorage.getItem('worldV1:' + base); if (wb && !localStorage.getItem('worldV1:' + WHO)) localStorage.setItem('worldV1:' + WHO, wb); }   /* שיחק לפני שיצר פרופיל */
    if (inherit(S, WHO) || (!raw && S.stars)) save();
  } catch(e) {}
  function muted(){ return S.mute === null ? QUIET : !!S.mute; }
  var MINE = '';   /* מה שהדף הזה שמר או קרא אחרון */
  function stored(){ try { return localStorage.getItem(KEY + ':' + WHO) || ''; } catch(e) { return MINE; } }
  function save(){ if (GUEST) return; try { localStorage.setItem(KEY + ':' + WHO, JSON.stringify(S)); MINE = stored(); } catch(e) {} }
  MINE = stored();
  /* באייפד "אחורה" מחזיר דף מהזיכרון, ולשונית ישנה נשארת פתוחה. אם בינתיים החליפו ילד, או שהאלבום התקדם בדף אחר, טוענים מחדש. בלי זה הדף הישן היה רושם לילד הקודם */
  function refresh(all){ if (whoAmI(location.pathname, location.search) !== WHO || (all && !GUEST && stored() !== MINE)) location.reload(); }
  if (window.addEventListener) {
    window.addEventListener('pageshow', function(e){ if (e.persisted) refresh(true); });
    document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') refresh(false); });
  }

  /* ---------- rules (also exported for tests) ---------- */
  function need(n){ return 15*n*(n+1)/2; }               /* total stars to reach level n+1 */
  function levelOf(st){ var n=0; while (st >= need(n+1)) n++; return n+1; }
  function levelProgress(st){ var L=levelOf(st), a=need(L-1), b=need(L); return {level:L, have:st-a, span:b-a}; }
  var COMBO = {3:5, 5:10, 10:20};
  var HATS = [{lvl:3,e:'🧢',n:'כובע מצחייה'},{lvl:6,e:'🎩',n:'מגבעת'},{lvl:10,e:'👑',n:'כתר'},{lvl:15,e:'🚀',n:'קסדת חלל'}];
  var PAGES = [
    {id:'animals', n:'חיות', en:'Animals', e:['🦊','🐼','🦁','🐸','🐙','🦄','🐢','🦉']},
    {id:'food', n:'טעים', en:'Yummy', e:['🍕','🍉','🧁','🍦','🥨','🍩','🍓','🌮']},
    {id:'space', n:'חלל', en:'Space', e:['🪐','🌙','☄️','🛸','🌟','🌍','👽','🔭']},
    {id:'sport', n:'ספורט', en:'Sports', e:['⚽','🏀','🎾','🛹','🏓','🥇','🚴','🏆']},
    {id:'sea', n:'ים', en:'Sea', e:['🐬','🐳','🦀','🐠','🐚','⛵','🏝️','🤿']},
    {id:'dino', n:'דינוזאורים', en:'Dinosaurs', e:['🦖','🦕','🌋','🥚','🦴','🌴','🦎','🐊']},
    {id:'city', n:'עיר', en:'City', e:['🚒','🚂','🚁','🚜','🚦','🏗️','🚓','🎡']},
    {id:'music', n:'מוזיקה', en:'Music', e:['🎸','🥁','🎺','🎹','🎤','🎻','🎧','🎷']}
  ];
  var ALL = [].concat.apply([], PAGES.map(function(p){return p.e;}));
  var MISSION = 5;
  function T(he, en){ return document.documentElement.lang === 'en' ? en : he; }
  /* איזה עולם מתמלא עכשיו: מה שהילד בחר, ואם הוא מלא, זה שהכי קרוב לסיום */
  function missing(pg, have){ return pg.e.filter(function(x){ return have.indexOf(x) < 0; }); }
  function goalPage(have, goal){
    var open = PAGES.filter(function(p){ return missing(p, have).length; });
    if (!open.length) return null;
    return open.filter(function(p){ return p.id === goal; })[0] ||
      open.slice().sort(function(a, b){ return missing(a, have).length - missing(b, have).length; })[0];
  }

  /* ---------- sound (WebAudio, no files) ---------- */
  var ac = null;
  function tone(freqs, dur, type, vol){
    if (muted()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime;
      freqs.forEach(function(f, i){
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type || 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i*dur);
        g.gain.exponentialRampToValueAtTime(vol || 0.12, t + i*dur + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (i+1)*dur + 0.08);
        o.connect(g); g.connect(ac.destination); o.start(t + i*dur); o.stop(t + (i+1)*dur + 0.1);
      });
    } catch(e) {}
  }
  var SND = {
    ok:    function(){ tone([660, 880], .09); },
    bad:   function(){ tone([260, 220], .12, 'sine', .08); },
    combo: function(){ tone([523, 659, 784, 1047], .07); },
    box:   function(){ tone([784, 988, 1175, 1568, 2093], .06, 'sine', .1); },
    level: function(){ tone([392, 523, 659, 784, 1047], .1); }
  };

  /* ---------- DOM ---------- */
  var root, hud, bub, mas, bubT;
  function mascotSVG(hat){
    return '<svg class="pl-nz" viewBox="0 0 120 130" aria-hidden="true">' +
      '<path d="M60 30 Q58 14 70 8" fill="none" stroke="#3B2A6B" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="pl-tip" d="M72 0 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#FF5DA2"/>' +
      '<ellipse cx="60" cy="122" rx="30" ry="5" fill="#000" opacity=".12"/>' +
      '<circle cx="60" cy="72" r="46" fill="#FFB627" stroke="#3B2A6B" stroke-width="4"/>' +
      '<path d="M24 60 A40 40 0 0 1 70 30" fill="none" stroke="#FFE38A" stroke-width="9" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M100 84 A44 44 0 0 1 62 116" fill="none" stroke="#F08A12" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
      '<g class="pl-eyes"><ellipse cx="44" cy="66" rx="10" ry="12" fill="#fff" stroke="#3B2A6B" stroke-width="3"/><ellipse cx="76" cy="66" rx="10" ry="12" fill="#fff" stroke="#3B2A6B" stroke-width="3"/>' +
      '<circle class="pl-pup" cx="46" cy="68" r="5" fill="#3B2A6B"/><circle class="pl-pup" cx="78" cy="68" r="5" fill="#3B2A6B"/>' +
      '<circle cx="48" cy="65" r="1.8" fill="#fff"/><circle cx="80" cy="65" r="1.8" fill="#fff"/></g>' +
      '<ellipse cx="34" cy="84" rx="7" ry="4" fill="#FF7BAC" opacity=".55"/><ellipse cx="86" cy="84" rx="7" ry="4" fill="#FF7BAC" opacity=".55"/>' +
      '<path class="pl-mouth" d="M48 86 Q60 98 72 86" fill="#3B2A6B" stroke="#3B2A6B" stroke-width="3" stroke-linejoin="round"/>' +
      (hat ? '<text x="60" y="36" font-size="34" text-anchor="middle">' + hat + '</text>' : '') +
      '</svg>';
  }
  function build(){
    root = document.createElement('div'); root.id = 'pl-root'; root.className = HUD ? '' : 'pl-nohud';
    root.innerHTML = !HUD ? '<button type="button" class="pl-chip" id="pl-chip" aria-label="אלבום המדבקות שלי">📒 <span>✨ <b id="pl-cn">0</b></span></button>' :
      '<button type="button" class="pl-mas" id="pl-mas" aria-label="ניצוץ — פותחים את אלבום המדבקות">' + mascotSVG(S.hat) + '</button>' +
      '<div class="pl-bub" id="pl-bub" role="status" aria-live="polite"></div>' +
      (HUD ? '<button type="button" class="pl-hud" id="pl-hud" aria-label="הניצוצות שלי — אלבום">' +
        '<span class="pl-st">✨ <b id="pl-n">0</b></span>' +
        '<span class="pl-lv"><span id="pl-lvn">דרגה 1</span><i class="pl-bar"><i id="pl-fill"></i></i></span>' +
        '<span class="pl-ms" id="pl-ms" aria-label="משימה"></span></button>' : '');
    var lift = me && parseInt(me.getAttribute('data-lift'), 10);   /* פס תחתון קבוע בערכה: מרימים את ניצוץ מעליו */
    if (lift > 0) root.style.bottom = 'calc(' + (10 + lift) + 'px + env(safe-area-inset-bottom, 0px))';
    var sp = document.createElement('div'); sp.id = 'pl-space'; sp.setAttribute('aria-hidden', 'true'); if (!HUD) sp.className = 'pl-nohud-space';
    document.body.appendChild(sp);   /* מקום בסוף הדף, כדי שניצוץ לא יסתיר את הכפתור האחרון */
    document.body.appendChild(root);
    mas = root.querySelector('#pl-mas'); bub = root.querySelector('#pl-bub'); hud = root.querySelector('#pl-hud');
    var chip = root.querySelector('#pl-chip');
    if (mas) mas.onclick = openAlbum; if (hud) hud.onclick = openAlbum; if (chip) chip.onclick = openAlbum;
    var hm = HUD && document.getElementById('homeMascot');
    if (hm) { hm.innerHTML = mascotSVG(S.hat); hm.classList.add('pl-home'); }
    paint(); homeWorld();
    if (HUD) setTimeout(function(){ say(pickLine(GREET), 2600); }, 700);
  }
  function paint(){
    var cn = root && root.querySelector('#pl-cn'); if (cn) cn.textContent = S.stars.toLocaleString('he-IL');
    if (!hud) return;
    var p = levelProgress(S.stars);
    root.querySelector('#pl-n').textContent = S.stars.toLocaleString('he-IL');
    root.querySelector('#pl-lvn').textContent = 'דרגה ' + p.level;
    root.querySelector('#pl-fill').style.width = Math.round(100*p.have/p.span) + '%';
    var d = ''; for (var i=0;i<MISSION;i++) d += '<i class="' + (i < S.mission ? 'on' : '') + '"></i>';
    root.querySelector('#pl-ms').innerHTML = d + '<span>🎁</span>';
  }
  function anim(el, cls){ if (!el || RM) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function say(t, ms){
    if (!bub) return;
    bub.textContent = t; bub.classList.add('on');
    clearTimeout(bubT); bubT = setTimeout(function(){ bub.classList.remove('on'); }, ms || 1700);
  }
  var lastPop = 0;
  function pop(txt){
    if (!root) return;
    var now = Date.now(); if (now - lastPop < 250) return; lastPop = now;
    var e = document.createElement('div'); e.className = 'pl-pop'; e.textContent = txt;
    root.appendChild(e); setTimeout(function(){ e.remove(); }, 1100);
  }
  var lastConf = 0;
  function confetti(n){
    if (RM) return;
    var now = Date.now(); if (now - lastConf < 900) return; lastConf = now;
    var box = document.createElement('div'); box.className = 'pl-conf'; var cols = ['#FF5DA2','#FFB627','#2EC4B6','#7C5CFF','#3DDC84','#FF6B35'];
    for (var i=0;i<(n||40);i++){
      var s = document.createElement('i');
      s.style.left = (Math.random()*100) + '%'; s.style.background = cols[i % cols.length];
      s.style.animationDelay = (Math.random()*.3) + 's'; s.style.animationDuration = (1 + Math.random()*.9) + 's';
      s.style.transform = 'rotate(' + (Math.random()*360) + 'deg)';
      box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(function(){ box.remove(); }, 2300);
  }

  /* ---------- lines ---------- */
  var GREET = ['היי! אני ניצוץ — כל תשובה נכונה = ניצוצות ✨', 'יוצאים לדרך? 🚀', 'כל 5 שאלות = תיבת הפתעה 🎁'];
  var YES = ['יש! ✨', 'אלוף! 🏆', 'בול! 🎯', 'וואו! 🤩', 'מעולה! 💪', 'צדקת! ✨'];
  var NO = ['כמעט! נסו שוב 💪', 'לא נורא — טעויות עוזרות ללמוד 🌱', 'הצצה ברמז? 💡', 'אני איתך! 🤝'];
  function pickLine(a){ return a[Math.floor(Math.random()*a.length)]; }

  /* ---------- modal ---------- */
  var waiting = [];
  var soon = false;   /* חלון שעומד להיפתח: אחרת חלון חדש היה נפתח באמצע ונמחק */
  function later(fn){ if (soon || document.getElementById('pl-modal')) waiting.push(fn); else fn(); }
  function modal(html, cls){
    var old = document.getElementById('pl-modal'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'pl-modal ' + (cls||''); m.id = 'pl-modal';
    m.innerHTML = '<div class="pl-card" role="dialog" aria-modal="true">' + html + '</div>';
    m.addEventListener('click', function(e){ if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(m);
    var f = m.querySelector('button'); if (f) try { f.focus({preventScroll:true}); } catch(e){}
    return m;
  }
  function closeModal(){ var m = document.getElementById('pl-modal'); if (m) m.remove(); if (waiting.length && !soon) { var fn = waiting.shift(); soon = true; setTimeout(function(){ soon = false; later(fn); }, 250); } }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeModal(); });

  function surpriseBox(){
    var pg = goalPage(S.stickers, S.goal), left = pg ? missing(pg, S.stickers) : [];
    var prize = left.length ? left[Math.floor(Math.random()*left.length)] : null;
    if (prize) S.stickers.push(prize); else S.stars += 10;
    save(); paint();
    var m = modal('<div class="pl-boxwrap"><button type="button" class="pl-gift" aria-label="פותחים את התיבה">🎁</button></div>' +
      '<h3>משימה הושלמה!</h3><p class="pl-sub">לוחצים על התיבה כדי לפתוח</p>', 'pl-boxm');
    m.querySelector('.pl-gift').onclick = function(){
      SND.box(); confetti(60);
      m.querySelector('.pl-boxwrap').innerHTML = '<div class="pl-prize">' + (prize || '✨') + '</div>';
      m.querySelector('h3').textContent = prize ? 'מדבקה חדשה לאלבום!' : 'האלבום מלא! קיבלת 10 ניצוצות';
      m.querySelector('.pl-sub').innerHTML = (prize && WORLD ? '<b class="pl-got">' + T('האזור: ', 'Land: ') + T(pg.n, pg.en) + ' · <bdi>' + (8 - missing(pg, S.stickers).length) + '/8</bdi></b>' +
        '<button type="button" class="pl-btn" data-world>' + T('לראות אותו בוקע 🥚', 'Watch it hatch 🥚') + '</button>' : '<button type="button" class="pl-btn" data-alb>לאלבום 📒</button>') + ' <button type="button" class="pl-btn pl-ghost" data-close>ממשיכים ▶️</button>';
      var al = m.querySelector('[data-alb]'), wo = m.querySelector('[data-world]');
      if (al) al.onclick = openAlbum; if (wo) wo.onclick = function(){ openWorld(pg.id, prize); };
    };
  }
  function levelUp(L){
    SND.level(); confetti(70);
    var h = HATS.filter(function(x){ return x.lvl === L; })[0];
    if (h) { S.hat = h.e; save(); refreshMascot(); }
    modal('<div class="pl-big">' + (h ? h.e : '🌟') + '</div><h3>עלית לדרגה ' + L + '!</h3>' +
      '<p class="pl-sub">' + (h ? 'ניצוץ קיבל ' + h.n + ' חדש!' : 'עוד ניצוצות — עוד הפתעות') + '</p>' +
      '<button type="button" class="pl-btn" data-close>יאללה ממשיכים ▶️</button>', 'pl-lvm');
  }
  function refreshMascot(){
    if (mas) mas.innerHTML = mascotSVG(S.hat);
    var hm = document.getElementById('homeMascot'); if (hm && hm.classList.contains('pl-home')) hm.innerHTML = mascotSVG(S.hat);
  }
  /* העולם שלי: הקובץ נטען רק כשפותחים אותו, כדי שהדפים לא יהיו כבדים יותר */
  var base = me && me.src ? me.src.replace(/play\.js.*$/, '') : '../shared/', loading = null;
  function openWorld(id, fresh){
    if (window.PlayWorld) return window.PlayWorld.open(id, fresh);
    if (!loading) getWorld(function(){ window.PlayWorld.open(id, fresh); }, function(){ modal('<h3>' + T('הכוכב לא נפתח', 'The planet did not open') + '</h3><p class="pl-sub">' + T('בודקים את האינטרנט ומנסים שוב. המדבקות שמורות.', 'Check the internet and try again. Your stickers are safe.') + '</p><button type="button" class="pl-btn" data-close>' + T('סגירה', 'Close') + '</button>'); });
  }
  function openTopics(){ if (window.PlayWorld) return window.PlayWorld.album(); if (!loading) getWorld(function(){ window.PlayWorld.album(); }, function(){ openWorld(); }); }
  function getWorld(ok, no){
    loading = true; var l = document.createElement('link'), F = ['planet-models', 'learn', 'learn-models', 'planet', 'bridge', 'cal', 'season', 'days', 'world'], left = F.length + 1, dead = false, els = [l];
    function ready(){ if (--left || dead) return; loading = null; if (window.PlayWorld) ok(); }
    function fail(){ if (dead) return; dead = true; loading = null; els.forEach(function(x){ x.remove(); }); no(); }
    l.rel = 'stylesheet'; l.href = base + 'world.css?v=' + WORLD_V; l.onload = l.onerror = ready; document.head.appendChild(l);
    F.forEach(function(f){ var s = document.createElement('script'); s.async = false; s.src = base + f + '.js?v=' + WORLD_V; s.onload = ready; s.onerror = fail; els.push(s); document.head.appendChild(s); });
  }
  /* "מה הטעות שלי?": shared/hint.js נטען רק אחרי טעות אמיתית. אם הוא לא נטען, מוצג הרמז הרגיל. o יכול להיות פונקציה שמקבלת את HINT */
  var HINT_V = '823a7f61', hintQ = null;
  function help(host, o){
    if (!host) return;
    function go(){ if (host.isConnected) window.HINT.mount(host, typeof o === 'function' ? o(window.HINT) : o); }
    function plain(){ try { var h = typeof o === 'function' ? '' : o.hint; if (h && host.isConnected) host.insertAdjacentHTML('beforeend', '<div>💡 ' + h + '</div>'); } catch(e) {} }
    if (window.HINT) return go();
    if (hintQ) return hintQ.push([go, plain]);
    hintQ = [[go, plain]]; var s = document.createElement('script'); s.src = base + 'hint.js?v=' + HINT_V;
    function end(k){ return function(){ var q = hintQ; hintQ = null; if (k) s.remove(); q.forEach(function(f){ f[k](); }); }; }
    s.onload = end(0); s.onerror = end(1); document.head.appendChild(s);
  }
  /* הכוכב של הכיתה בראש דף הבית: <div id="hmWorld" data-g="4">. אם הוא לא נטען, המקום נסגר והדף נשאר כרגיל */
  function homeWorld(){ var e = document.getElementById('hmWorld'); if (!e || !WORLD) return; getWorld(function(){ try { window.PlayWorld.home(e); } catch (x) { e.remove(); if (window.console) console.error(x); } }, function(){ e.remove(); }); }
  /* תחנה במסע של כוכב הכיתה הושלמה (learn.js): חוזרים לכוכב לראות מה השתנה, או ממשיכים לתרגל */
  function stopDone(){
    if (!S.back) return; var m = modal('<div class="pl-big">🎉</div><h3>' + T('התחנה הושלמה!', 'Stop complete!') + '</h3><p class="pl-sub">' + T('המסע ממשיך בכוכב הכיתה', 'The trip goes on at the class planet') + '</p>' +
      '<button type="button" class="pl-btn" data-back>' + T('חוזרים לכוכב 🌍', 'Back to the planet 🌍') + '</button> <button type="button" class="pl-btn pl-ghost" data-close>' + T('ממשיכים כאן', 'Keep going here') + '</button>', 'pl-stopm');
    m.querySelector('[data-back]').onclick = function(){ var u = new URL(base + '../' + S.back, location.href); closeModal(); if (u.pathname === location.pathname && window.LEARN_HOME) return window.LEARN_HOME(); if (u.pathname === location.pathname) { history.replaceState(null, '', location.pathname + location.search); location.reload(); } else location.href = u.href; };
  }
  function openAlbum(){
    var p = levelProgress(S.stars), L = p.level;
    var pages = PAGES.map(function(pg, i){
      var got = pg.e.filter(function(x){ return S.stickers.indexOf(x) >= 0; }).length;
      return '<section class="pl-page"><h4>' + T(pg.n, pg.en) + ' <small>' + got + '/8</small></h4><div class="pl-grid">' +
        pg.e.map(function(x){ return S.stickers.indexOf(x) >= 0 ? '<span class="pl-stk">' + x + '</span>' : '<span class="pl-stk pl-lock">?</span>'; }).join('') +
        '</div></section>';
    }).join('');
    var hats = '<button type="button" class="pl-hat' + (S.hat ? '' : ' sel') + '" data-hat="">🙂</button>' + HATS.map(function(h){
      var ok = L >= h.lvl;
      return '<button type="button" class="pl-hat' + (S.hat === h.e ? ' sel' : '') + (ok ? '' : ' pl-lock') + '" data-hat="' + (ok ? h.e : '') + '"' + (ok ? '' : ' disabled') + ' aria-label="' + h.n + (ok ? '' : ' — נפתח בדרגה ' + h.lvl) + '">' + (ok ? h.e : '🔒<small>' + h.lvl + '</small>') + '</button>';
    }).join('');
    var m = modal(
      '<button type="button" class="pl-x" data-close aria-label="סגירה">✕</button>' +
      '<div class="pl-ahead">' + mascotSVG(S.hat) + '<div><h3>האלבום שלי</h3>' +
      '<p class="pl-sub">✨ ' + S.stars.toLocaleString('he-IL') + ' ניצוצות · דרגה ' + L + ' · ' + S.stickers.length + '/' + ALL.length + ' מדבקות</p>' +
      '<i class="pl-bar pl-bar-l"><i style="width:' + Math.round(100*p.have/p.span) + '%"></i></i>' +
      '<p class="pl-tiny">עוד ' + (p.span - p.have) + ' ✨ לדרגה ' + (L+1) + '</p></div></div>' +
      (WORLD ? '<button type="button" class="pl-btn pl-toworld" data-world>' + T('לכוכב שלי 🌍', 'To my planet 🌍') + '</button><button type="button" class="pl-btn pl-ghost pl-toworld" data-topics>' + T('מדבקות הנושאים 🏅', 'Topic stickers 🏅') + '</button>' : '') +
      '<div class="pl-hats" aria-label="כובעים לניצוץ">' + hats + '</div>' +
      pages +
      '<p class="pl-how">✨ תשובה נכונה בניסיון הראשון = 3 · בניסיון נוסף = 1 · 3 ברצף = בונוס · כל 5 שאלות = 🎁 · מבחן ושיעור = עוד ניצוצות</p>' +
      '<button type="button" class="pl-btn pl-ghost" id="pl-mute">' + (muted() ? '🔇 הצלילים כבויים' : '🔊 הצלילים פועלים') + '</button>', 'pl-albm');
    var wo = m.querySelector('[data-world]'); if (wo) wo.onclick = function(){ openWorld(); };
    var tp = m.querySelector('[data-topics]'); if (tp) tp.onclick = openTopics;
    m.querySelectorAll('[data-hat]').forEach(function(b){ b.onclick = function(){ if (b.disabled) return; S.hat = b.getAttribute('data-hat'); save(); refreshMascot(); openAlbum(); }; });
    m.querySelector('#pl-mute').onclick = function(){ S.mute = !muted(); save(); this.textContent = S.mute ? '🔇 הצלילים כבויים' : '🔊 הצלילים פועלים'; };
  }

  /* ---------- public API ---------- */
  function add(n){ var before = levelOf(S.stars); S.stars += n; var after = levelOf(S.stars); return after > before ? after : 0; }
  /* יום למידה (shared/days.js): כל תשובה נספרת ליום שלה, ותשובות של "חזרת היום" בנפרד (LEARN_DAY מהמרכז) */
  function dayCount(){
    if (GUEST) return; var t = new Date(), k = 'dayV1:' + WHO, n = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5), o = rd(k), r = false;
    try { r = !!(window.LEARN_DAY && window.LEARN_DAY.now()); } catch(e) {}
    if (!o.d || typeof o.d !== 'object') o.d = {}; var x = o.d[n] = o.d[n] || {t:0, r:0}; x[r ? 'r' : 't'] = (+x[r ? 'r' : 't'] || 0) + 1;
    try { localStorage.setItem(k, JSON.stringify(o)); } catch(e) {}
  }
  function answer(ok, firstTry, quiet){
    if (quiet) { S.asked++; dayCount(); save(); return {stars:S.stars}; }   /* יום זיכרון או צום (moadim): נספר ליום הלמידה, בלי צלילים, ניצוצות וחגיגות */
    var up = 0, bonus = 0;
    if (ok) {
      S.combo++; if (S.combo > S.best) S.best = S.combo;
      bonus = COMBO[S.combo] || 0;
      up = add((firstTry ? 3 : 1) + bonus);
    } else S.combo = 0;
    S.mission++; S.asked++; dayCount();
    var boxNow = S.mission >= MISSION; if (boxNow) S.mission = 0;
    save();
    if (!root) return {stars:S.stars};
    paint(); anim(hud || root.querySelector('#pl-chip'), 'pl-bump');
    if (ok) {
      SND.ok(); anim(mas, 'pl-jump'); pop('+' + ((firstTry ? 3 : 1) + bonus) + ' ✨');
      if (bonus) { setTimeout(SND.combo, 180); confetti(36); say('🔥 ' + S.combo + ' ברצף! בונוס +' + bonus, 2000); }
      else say(pickLine(YES));
    } else { SND.bad(); anim(mas, 'pl-wob'); say(pickLine(NO), 2000); }
    if (up) setTimeout(function(){ later(function(){ levelUp(up); }); }, 700);
    if (boxNow) setTimeout(function(){ later(surpriseBox); }, 900);
    if (S.stop && S.asked >= S.stop) { S.stop = 0; save(); setTimeout(function(){ later(stopDone); }, 1000); }
    return {stars:S.stars};
  }
  function result(pct){
    var n = pct >= 90 ? 15 : pct >= 70 ? 8 : 3, up = add(n); save();
    if (!root) return;
    paint(); pop('+' + n + ' ✨');
    if (pct >= 90) { confetti(70); SND.level(); say('מבחן מעולה! +' + n + ' ✨', 2600); }
    else say(pct >= 70 ? 'יפה מאוד! +' + n + ' ✨' : 'כל תרגול מקדם! +' + n + ' ✨', 2600);
    if (up) setTimeout(function(){ later(function(){ levelUp(up); }); }, 900);
  }
  function lesson(){
    var up = add(5); save(); if (!root) return;
    paint(); pop('+5 ✨'); anim(mas, 'pl-jump'); SND.ok(); say('סיימת שיעור! +5 ✨', 2200);
    if (up) setTimeout(function(){ later(function(){ levelUp(up); }); }, 700);
  }
  window.Play = {help:help, answer:answer, result:result, lesson:lesson, openAlbum:openAlbum, openWorld:openWorld, say:say,
    _w:{who:WHO, S:S, base:base, save:save, modal:modal, close:closeModal, tone:tone, confetti:confetti, T:T, PAGES:PAGES, MISSION:MISSION, goalPage:goalPage, missing:missing, still:RM, muted:muted, ctx:function(){ try { return ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch(e) { return null; } }},
    _t:{whoAmI:whoAmI, effort:effort, need:need, levelOf:levelOf, state:function(){ return S; }, ALL:ALL}};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
