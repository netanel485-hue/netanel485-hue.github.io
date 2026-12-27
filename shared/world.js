/* העולם שלי (27/12/2026): כוכב לכת חי שהילד בונה מהמדבקות. נטען מ-shared/play.js רק כשפותחים אותו.
   המדבקות הן דמויות בתלת־ממד (planet-models.js) שחיות על כוכב שמסובבים באצבע (planet.js). כאן: המסך, המפגשים, המוזיקה והשמירה.
   לכל דף באלבום יש אזור בכוכב. הוא מתחיל אפור וריק, ומקבל צבע, עצים ובתים עם כל מדבקה שלו. ב-8 מופיעה מעליו קשת.
   באזור שאוספים עכשיו יש ביצה. כל שאלה שנענתה מוסיפה סדק, ובתיבת ההפתעה היא בוקעת. מדבקות מגיעות רק מלימוד.
   גוררים דמויות ממקום למקום, או קוראים לחבר. שתי דמויות מתאימות שנפגשות מגלות מפגש סודי. כל כלי נגינה מוסיף קול לשיר של הכוכב.
   נשמר לכל ילד ב-"worldV1:" + Play._w.who: put.planet[מדבקה] = "x,y,z" (טקסט: בענן נשאר החדש), found[מפגש] = 1.
   כיתות א׳–ב׳: הרמז הוא צללית של המדבקה, בלי צורך לקרוא. */
(function(root){
  'use strict';
  var KEY = 'worldV1';
  /* w = האזור שבו הרמז מופיע; a, b = שתי המדבקות; r = מה קורה. turtle ו-egg משנים את הכוכב לתמיד (planet.js) */
  var MEET = [
    {id:'turtle', w:'animals', a:'🐢', b:'🛹', r:'💨', n:['הצב הכי מהיר','The fastest turtle'], h:['מי שהולך לאט חולם לנסוע מהר','Someone slow dreams of going fast']},
    {id:'owl', w:'animals', a:'🦉', b:'🌙', r:'⭐', n:['לילה טוב','Good night'], h:['מי ערה כשכולם ישנים? חסר לה אור בשמיים','Who is awake when everyone sleeps? She needs a light in the sky']},
    {id:'icecream', w:'food', a:'🍦', b:'🌋', r:'💧', n:['גלידה נמסה','Melted ice cream'], h:['משהו קר מאוד פוגש משהו חם מאוד','Something very cold meets something very hot']},
    {id:'melon', w:'food', a:'🍉', b:'🐙', r:'😋', n:['פרוסה לכל זרוע','A slice for every arm'], h:['למי יש מספיק זרועות לשמונה פרוסות?','Who has enough arms for eight slices?']},
    {id:'scope', w:'space', a:'🔭', b:'🪐', r:'🤩', n:['גילוי גדול','A big discovery'], h:['מכשיר שרואה רחוק מחפש כוכב לכת עם טבעות','A tool that sees far looks for a planet with rings']},
    {id:'pizza', w:'space', a:'👽', b:'🍕', r:'❤️', n:['פיצה מכוכב אחר','Pizza from another planet'], h:['אורח מרחוק רעב למשהו עם גבינה','A visitor from far away is hungry for something cheesy']},
    {id:'goalie', w:'sport', a:'⚽', b:'🐙', r:'🥅', n:['השוער הכי טוב','The best goalkeeper'], h:['שמונה זרועות שומרות על השער. מה בועטים אליו?','Eight arms guard the goal. What do we kick at them?']},
    {id:'lion', w:'sport', a:'🥇', b:'🦁', r:'👑', n:['מלך החיות','King of the animals'], h:['המקום הראשון מגיע למי ששואג הכי חזק','First place goes to the loudest roar']},
    {id:'whale', w:'sea', a:'🐳', b:'⛵', r:'🌊', n:['פגישה בלב ים','A meeting at sea'], h:['יונק ענק שחי במים פוגש משהו עם מפרש','A giant mammal of the sea meets something with a sail']},
    {id:'dive', w:'sea', a:'🤿', b:'🐚', r:'💎', n:['אוצר במצולות','Treasure in the deep'], h:['מי שצולל מוצא משהו ששומעים בו את הים','A diver finds something that sounds like the sea']},
    {id:'egg', w:'dino', a:'🦕', b:'🥚', r:'🐣', n:['הביצה בקעה','The egg hatched'], h:['לבעל הצוואר הארוך יש הפתעה בתוך קליפה','The one with the long neck has a surprise in a shell']},
    {id:'comet', w:'dino', a:'🦖', b:'☄️', r:'💥', n:['מה נפל מהשמיים?','What fell from the sky?'], h:['לפני 66 מיליון שנה משהו נפל מהחלל. מי היה כאן אז?','66 million years ago something fell from space. Who was here then?']},
    {id:'bike', w:'city', a:'🚦', b:'🚴', r:'🟢', n:['אור ירוק','Green light'], h:['גם מי שרוכב על שני גלגלים עוצר כשאדום','Riders on two wheels stop on red too']},
    {id:'rescue', w:'city', a:'🚁', b:'🏝️', r:'🎉', n:['חילוץ מהאי','Island rescue'], h:['מי מגיע מהאוויר למקום שמוקף במים?','Who comes by air to a place with water all around?']},
    {id:'singer', w:'music', a:'🎤', b:'🐸', r:'🎶', n:['כוכב הביצה','Star of the swamp'], h:['מי שמקרקר יפה צריך במה','Someone who croaks well needs a stage']},
    {id:'drummer', w:'music', a:'🥁', b:'🦀', r:'🎵', n:['מתופף הים','Drummer of the sea'], h:['שתי צבתות מחזיקות שני מקלות','Two claws hold two drumsticks']}
  ];

  /* ---------- כללים (נבדקים ב-shared/test/world.test.js) ---------- */
  function pack(p){ return p.map(function(v){ return Math.round(v*1000)/1000; }).join(','); }
  function unpack(t){
    var a = String(t || '').split(',').map(Number), l = Math.hypot(a[0], a[1], a[2]);
    return a.length === 3 && isFinite(l) && l > .5 ? a.map(function(v){ return v/l; }) : null;
  }
  function clean(d){
    var o = {put:{planet:{}}, found:{}}, k, m = d && d.put && d.put.planet;
    if (m && typeof m === 'object') for (k in m) if (typeof m[k] === 'string') o.put.planet[k] = m[k];
    for (k in d && d.found || {}) if (d.found[k]) o.found[k] = 1;
    return o;
  }
  function pair(a, b){ return MEET.filter(function(m){ return m.a === a && m.b === b || m.a === b && m.b === a; })[0] || null; }
  /* השיר של הכוכב: 32 צעדים, וכל כלי מוסיף קול. מספר = חצאי טונים מעל דו, "." = שקט */
  var SONG = {
    '🎸':{w:'triangle', o:1, d:.22, v:.10, s:'0 . 4 . 7 . 4 . 9 . 0 . 4 . 0 . 5 . 9 . 0 . 9 . 7 . 11 . 2 . 11 .'},
    '🥁':{w:'drum', s:'0 . 2 . 1 . 2 . 0 . 2 0 1 . 2 . 0 . 2 . 1 . 2 . 0 0 2 . 1 . 2 1'},
    '🎺':{w:'sawtooth', o:2, d:.3, v:.045, s:'7 . . 7 9 . 7 . 4 . . . 0 . . . 5 . . 5 9 . 5 . 2 . . . 7 . . .'},
    '🎹':{w:'sine', o:2, d:.5, v:.09, s:'0,4,7 . . . 0,4,7 . . . 9,0,4 . . . 9,0,4 . . . 5,9,0 . . . 5,9,0 . . . 7,11,2 . . . 7,11,2 . . .'},
    '🎤':{w:'sine', o:3, d:.42, v:.07, s:'4 . 2 . 0 . . . 0 . 2 . 4 . . . 5 . 4 . 2 . . . 2 . 4 . 2 . . .'},
    '🎻':{w:'sawtooth', o:2, d:1.7, v:.022, s:'4 . . . . . . . 0 . . . . . . . 9 . . . . . . . 11 . . . . . . .'},
    '🎧':{w:'square', o:0, d:.2, v:.05, s:'0 . . 0 . . 0 . 9 . . 9 . . 9 . 5 . . 5 . . 5 . 7 . . 7 . . 7 .'},
    '🎷':{w:'triangle', o:2, d:.26, v:.08, s:'. . . . . . 7 9 . . . . . . 4 7 . . . . . . 9 7 . . . . 11 9 7 5'}
  };
  var rules = {MEET:MEET, SONG:SONG, pack:pack, unpack:unpack, clean:clean, pair:pair};
  if (typeof module !== 'undefined' && module.exports) { module.exports = rules; return; }

  /* ---------- מסך ---------- */
  var W = window.Play._w, T = W.T, M = null, P = null, cur = '', sel = '', calling = false, D = clean(), night = false, toastT = 0, song = null;
  function young(){ return /\/grade[12]-/.test(location.pathname) || /[?&]g=[12]\b/.test(location.search); }
  function load(){ try { D = clean(JSON.parse(localStorage.getItem(KEY + ':' + W.who) || (W.S.old === 2 && localStorage.getItem(KEY)) || '{}'));   /* old=2: הכוכב מלפני החלוקה לילדים שלו */ } catch (e) { D = clean(); } }
  function store(){ if (W.who !== 'guest') try { localStorage.setItem(KEY + ':' + W.who, JSON.stringify(D)); } catch (e) {} }
  function has(e){ return W.S.stickers.indexOf(e) >= 0; }
  function page(id){ return W.PAGES.filter(function(p){ return p.id === id; })[0]; }
  function pageOf(e){ return W.PAGES.filter(function(p){ return p.e.indexOf(e) >= 0; })[0]; }
  function name(p){ return T(p.n, p.en); }
  function got(p){ return 8 - W.missing(p, W.S.stickers).length; }
  function q(s){ return M.querySelector(s); }
  function goal(){ return W.goalPage(W.S.stickers, W.S.goal); }
  function toast(t){ var b = q('.wd-toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ b.classList.remove('on'); }, 3000); }
  function left(){ return Math.max(1, W.MISSION - (W.S.mission || 0)); }

  function open(id, fresh){
    load(); sel = ''; calling = false; if (P) P.stop(); P = null; hush();
    var g = goal(), h = new Date().getHours(); night = h >= 19 || h < 6; if (fresh && !has(fresh)) fresh = '';
    cur = page(id) ? id : fresh ? pageOf(fresh).id : '';
    M = W.modal('<div class="wd-top"><h3>' + T('הכוכב שלי', 'My planet') + '</h3><button type="button" class="pl-x wd-x" data-close>✕</button></div>' +
      '<div class="wd-tabs"></div>' +
      '<div class="wd-stage"><canvas class="wd-cv" tabindex="0"></canvas><div class="wd-side"><button type="button" class="wd-b wd-night"></button><button type="button" class="wd-b wd-song" hidden></button></div>' +
      '<div class="wd-sel" hidden></div></div>' +
      '<div class="wd-line"><div class="wd-grow"></div><div class="wd-toast" role="status" aria-live="polite"></div></div>' +
      '<div class="wd-next"></div><div class="wd-tray"></div><div class="wd-meets"></div>', 'wd');
    q('.wd-x').setAttribute('aria-label', T('סגירה', 'Close'));
    var cv = q('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', T('הכוכב שלי בתלת־ממד. חצים מסובבים, פלוס ומינוס מקרבים ומרחיקים', 'My planet in 3D. Arrows turn it, plus and minus zoom'));
    try { P = window.PLANET(cv, {still:W.still, on:{tap:tapped, egg:eggy, move:moved, meet:meet, pair:function(a, b){ return !!pair(a, b); }}}); } catch (e) { P = null; }
    if (!P) { cv.remove(); q('.wd-stage').insertAdjacentHTML('beforeend', '<p class="wd-flat">' + T('המכשיר הזה לא מצליח לצייר את הכוכב. המדבקות שמורות, ואפשר לראות אותן כאן למטה.', 'This device cannot draw the planet. Your stickers are safe, and you can see them below.') + '</p>'); }
    var nb = q('.wd-night'), dark = function(){ nb.textContent = night ? '☀️' : '🌙'; nb.setAttribute('aria-label', night ? T('להפוך ליום', 'Make it day') : T('להפוך ללילה', 'Make it night')); q('.wd-stage').classList.toggle('wd-dark', night); if (P) P.night(night); };
    nb.onclick = function(){ night = !night; dark(); }; dark();
    q('.wd-song').onclick = function(){ if (song) hush(); else play(); label(); };
    draw(); if (cur && P && !fresh) P.look(cur);
    if (fresh && P) { toast(T('משהו בוקע...', 'Something is hatching...')); P.hatch(fresh, function(){ W.confetti(60); W.tone([523, 659, 784, 1047], .09); choose(fresh); toast(T('נולד בכוכב שלך!', 'Born on your planet!')); full(); }); }
    else if (cur) full();
    else if (W.S.stickers.length) toast(T('מסובבים את הכוכב באצבע, ולוחצים על מי שגר בו', 'Turn the planet with a finger and tap whoever lives there'));
    else if (g) toast(T('הביצה הראשונה מחכה. עונים על שאלות והיא בוקעת', 'The first egg is waiting. Answer questions and it hatches'));
  }
  /* אזור שהתמלא עכשיו: חוגגים פעם אחת */
  function full(){
    var p = page(cur), k = 'full-' + cur; if (!p || got(p) < 8 || D.found[k]) return;
    D.found[k] = 1; store(); W.confetti(70); W.tone([392, 523, 659, 784, 1047], .1); toast(T('האזור מלא! הופיעה מעליו קשת', 'This land is full! A rainbow appeared above it'));
  }
  function sync(){
    if (!P) return; var g = goal(), home = {}, k, u; for (k in D.put.planet) if ((u = unpack(D.put.planet[k]))) home[k] = u;
    P.set({have:[].concat.apply([], W.PAGES.map(function(p, r){ return p.e.map(function(e, k){ return {e:e, r:r, k:k}; }).filter(function(x){ return has(x.e); }); })),
      reg:W.PAGES.map(function(p){ return got(p)/8; }), egg:g ? {r:W.PAGES.indexOf(g), n:Math.min(4, W.S.mission || 0)} : null, home:home, found:D.found});
  }
  function draw(){
    sync();
    q('.wd-tabs').innerHTML = '<button type="button" class="wd-tab" data-tab="" aria-pressed="' + !cur + '"><span>🌍</span><small>' + T('הכול', 'All') + '</small><i class="wd-dots"><i style="width:' + W.S.stickers.length/.64 + '%"></i></i></button>' + W.PAGES.map(function(x){ var icon = x.e.filter(has)[0];
      return '<button type="button" class="wd-tab" data-tab="' + x.id + '" aria-pressed="' + (x.id === cur) + '"><span class="' + (icon ? '' : 'wd-sil') + '">' + (icon || x.e[0]) + '</span><small>' + name(x) + '</small><i class="wd-dots"><i style="width:' + got(x)*12.5 + '%"></i></i></button>'; }).join('');
    M.querySelectorAll('[data-tab]').forEach(function(b){ b.onclick = function(){ cur = b.getAttribute('data-tab'); tapped(''); draw(); if (P) { P.pick(''); if (cur) P.look(cur); else P.whole(); } full(); }; });
    var on = q('.wd-tab[aria-pressed=true]'), row = q('.wd-tabs');
    row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth)/2;
    label(); tray(); hints(); next();
  }

  /* ---------- דמויות ---------- */
  function sound(e){ var p = pageOf(e), i = p.e.indexOf(e), sc = [523, 587, 659, 784, 880, 1047, 1175, 1319]; if (p.id === 'music') W.tone([sc[i], sc[(i + 2)%8], sc[(i + 4)%8]], .12); else W.tone([sc[i]], .1); }
  function tapped(e){ if (calling && e && e !== sel) return invite(e); sel = e; calling = false; if (e) sound(e); bar(); marks(); }
  function choose(e){ if (P) P.focus(e); tapped(e); }
  function moved(e, p){ D.put.planet[e] = pack(p); store(); if (sel !== e) { sel = e; calling = false; bar(); marks(); } }
  function invite(e){ var to = sel; calling = false; toast(T(e + ' בדרך אל ' + to, e + ' is on the way to ' + to)); marks(); bar(); if (P) P.call(e, to); else meet(e, to); }
  function bar(){
    var b = q('.wd-sel'); b.hidden = !sel; if (!sel) return;
    b.innerHTML = calling ? '<span>' + T('מי יבוא לבקר? בוחרים למטה', 'Who will visit? Choose below') + '</span><button type="button" class="wd-call">' + T('ביטול', 'Cancel') + '</button>' : '<span class="wd-face">' + sel + '</span><button type="button" class="wd-call">' + T('לקרוא לחבר', 'Call a friend') + '</button>';
    q('.wd-call').onclick = function(){ calling = !calling; bar(); marks(); if (calling) q('.wd-tray').scrollIntoView({block:'nearest', behavior:W.still ? 'auto' : 'smooth'}); };
  }
  function marks(){ q('.wd-tray').classList.toggle('wd-calling', calling); M.querySelectorAll('[data-add]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-add') === sel); }); }
  function tray(){
    var p = page(cur), rest = [], own = p ? p.e : [];
    W.PAGES.forEach(function(x){ if (x !== p) rest = rest.concat(x.e.filter(has)); });
    q('.wd-tray').innerHTML = own.map(function(e){ return has(e) ? btn(e) : '<button type="button" class="wd-t wd-no" data-no="1" aria-label="' + T('מדבקה שעוד לא השגת', 'A sticker you do not have yet') + '"><span class="wd-sil">' + e + '</span></button>'; }).join('') +
      (rest.length && own.length ? '<i class="wd-sep"></i>' : '') + rest.map(btn).join('');
    function btn(e){ return '<button type="button" class="wd-t" data-add="' + e + '" aria-label="' + e + '">' + e + '</button>'; }
    M.querySelectorAll('[data-add]').forEach(function(b){ b.onclick = function(){ var e = b.getAttribute('data-add'); if (calling && e !== sel) invite(e); else choose(e); }; });
    M.querySelectorAll('[data-no]').forEach(function(b){ b.onclick = function(){ toast(eggText()); }; });
    marks();
  }

  /* ---------- מפגשים סודיים ---------- */
  function meet(a, b){
    if (!M || !M.isConnected) return; var m = pair(a, b);
    if (P) P.party(a, b); if (!m) { W.tone([659, 784], .1); return; }
    var x = P && P.at(a), y = P && P.at(b), wide = q('.wd-stage').clientWidth, at = x && y && {x:Math.max(60, Math.min(wide - 60, (x.x + y.x)/2)), y:(x.y + y.y)/2}, s = document.createElement('div'); s.className = 'wd-boom'; s.textContent = m.r;
    s.style.left = (at ? at.x : 150) + 'px'; s.style.top = Math.max(60, (at ? at.y : 120) - 50) + 'px'; q('.wd-stage').appendChild(s); setTimeout(function(){ s.remove(); }, 1900);
    W.tone([784, 988, 1175, 1568], .07); if (D.found[m.id]) return;
    D.found[m.id] = 1; store(); W.confetti(50); hints(); toast(T('גילית מפגש סודי: ', 'Secret meeting found: ') + T(m.n[0], m.n[1])); setTimeout(function(){ if (M.isConnected) sync(); }, 1600);
  }
  function hints(){
    var c = MEET.filter(function(m){ return D.found[m.id]; }).length, L = MEET.filter(function(m){ return m.w === cur; });
    /* בכוכב השלם: קודם מה שאפשר לגלות עכשיו, ואז מה שחסרה לו מדבקה אחת */
    if (!cur) { var rank = function(m){ return D.found[m.id] ? 9 : [m.a, m.b].filter(function(e){ return !has(e); }).length; }; L = MEET.slice().sort(function(a, b){ return rank(a) - rank(b); }).slice(0, 3); }
    q('.wd-meets').innerHTML = '<h4>' + T('מפגשים סודיים', 'Secret meetings') + ' <small><bdi>' + c + '/' + MEET.length + '</bdi></small></h4>' + L.map(function(m){
      var f = D.found[m.id], miss = [m.a, m.b].filter(function(e){ return !has(e); });
      var face = function(e){ return f || (young() && has(e)) ? '<span>' + e + '</span>' : young() ? '<span class="wd-sil">' + e + '</span>' : '<span class="wd-q">?</span>'; };
      var from = miss.length && miss.map(pageOf).filter(function(x, i, l){ return l.indexOf(x) === i; }).map(name).join(T(' ו', ' and '));
      return '<div class="wd-m' + (f ? ' wd-ok' : '') + '"><div class="wd-pair" aria-hidden="true">' + face(m.a) + face(m.b) + '</div><p><b>' + (f ? T(m.n[0], m.n[1]) + ' ' + m.r : T(m.h[0], m.h[1])) + '</b>' +
        (f ? '' : '<small>' + (miss.length ? T('חסרה מדבקה מהאזור: ', 'Missing a sticker from: ') + from : T('יש לך את שתיהן! מפגישים ביניהן', 'You have both! Bring them together')) + '</small>') + '</p></div>';
    }).join('');
  }

  /* ---------- הביצה והצעד הבא ---------- */
  function eggText(){ var g = goal(), n = left(); if (!g) return T('כל 64 המדבקות גרות בכוכב שלך!', 'All 64 stickers live on your planet!');
    return n === 1 ? T('עוד שאלה אחת והביצה בוקעת!', 'One more question and the egg hatches!') : T('עוד ' + n + ' שאלות והביצה בוקעת', n + ' more questions and the egg hatches'); }
  function eggy(){ W.tone([330, 392], .08, 'sine'); toast(eggText()); }
  function next(){
    var g = goal(), p = page(cur), other = g && p && g !== p && got(p) < 8, x = q('.wd-next'), n = p ? got(p) : W.S.stickers.length;
    q('.wd-grow').innerHTML = p ? '<b>' + name(p) + ': <bdi>' + n + '/8</bdi></b> ' + (n === 8 ? T('האזור מלא ומלא חיים', 'full of life') : n ? T('כל מדבקה מוסיפה צבע וצמחים', 'every sticker adds color and plants') : T('האזור עוד אפור וריק', 'still gray and empty')) : '<b><bdi>' + n + '/64</bdi></b> ' + eggText();
    x.innerHTML = (other ? '<button type="button" class="pl-btn pl-ghost" data-goal>' + T('להעביר לכאן את הביצה 🥚', 'Move the egg here 🥚') + '</button>' : p && g ? '<p>' + (g === p ? eggText() : T('הביצה נמצאת באזור: ', 'The egg is in: ') + name(g)) + '</p>' : '') +
      '<button type="button" class="pl-btn" data-close>' + (g ? T('ללמוד ולהבקיע עוד', 'Learn and hatch more') : T('סגירה', 'Close')) + '</button>';
    var b = x.querySelector('[data-goal]'); if (b) b.onclick = function(){ W.S.goal = cur; W.save(); draw(); if (P) P.look(cur); toast(eggText()); };
  }

  /* ---------- השיר של הכוכב ---------- */
  function band(){ return Object.keys(SONG).filter(has); }
  function label(){ var b = q('.wd-song'), n = band().length; b.hidden = !n; b.textContent = song ? '⏸️' : '🎵'; b.setAttribute('aria-label', song ? T('לעצור את השיר', 'Stop the song') : T('השיר של הכוכב', 'The planet song')); }
  function hush(){ if (song) clearInterval(song.id); song = null; if (P) P.beat(0); }
  function play(){
    if (W.muted()) { toast(T('הצלילים כבויים. מפעילים אותם באלבום', 'Sounds are off. Turn them on in the album')); return; }
    var ac = W.ctx(); if (!ac) return; if (ac.resume) ac.resume(); var L = band(), S = .19, at = ac.currentTime + .08, i = 0;
    var tick = function(){ if (!M.isConnected || document.hidden) { hush(); if (M.isConnected) label(); return; }
      while (at < ac.currentTime + .4) { L.forEach(function(e){ note(ac, SONG[e], SONG[e].s.split(' ')[i%32], at); }); at += S; i++; } };
    song = {id:setInterval(tick, 120)}; tick(); if (P) P.beat(1);
    toast(L.length === 8 ? T('כל התזמורת מנגנת!', 'The whole band is playing!') : T(L.length + ' כלים מנגנים. כל כלי נוסף מוסיף קול לשיר', L.length + ' playing. Every new instrument adds to the song'));
  }
  function note(ac, t, c, at){
    if (c === '.') return; var g = ac.createGain(); g.connect(ac.destination);
    if (t.w === 'drum') { var o = ac.createOscillator(), f = [130, 320, 900][+c], d = [.16, .1, .035][+c]; o.type = c === '0' ? 'sine' : 'square'; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f*.35, at + d); g.gain.setValueAtTime([.22, .06, .02][+c], at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); o.start(at); o.stop(at + d + .02); return; }
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(t.v, at + Math.min(.04, t.d/4)); g.gain.exponentialRampToValueAtTime(.0001, at + t.d);
    var lo = ac.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 1900; lo.connect(g);
    c.split(',').forEach(function(n){ var o = ac.createOscillator(); o.type = t.w; o.frequency.value = 65.41*Math.pow(2, t.o + n/12); o.connect(lo); o.start(at); o.stop(at + t.d + .02); });
  }
  window.PlayWorld = {open:open, rules:rules, _p:function(){ return P; }};
})(this);
