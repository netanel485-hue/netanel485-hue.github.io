/* העולם שלי (27/12/2026): מה עושים עם המדבקות. נטען מ-shared/play.js רק כשפותחים אותו.
   לכל דף באלבום יש עולם. הוא מתחיל אפור ומקבל צבע עם כל מדבקה שלו, ובמדבקה השמינית הוא מתעורר: הכול זז ואפשר להפוך יום ללילה.
   שמים מדבקות בכל עולם, גוררים, מגדילים והופכים. שתי מדבקות מתאימות שנפגשות מגלות מפגש סודי, עם רמז שמכוון למדבקה שעוד חסרה.
   הילד בוחר איזה עולם מתמלא עכשיו, והתיבה הבאה מביאה מדבקה משם. מדבקות מגיעות רק מלימוד, אין כאן דרך אחרת להרוויח.
   נשמר ב-"worldV1": put[עולם][מדבקה] = "x,y,גודל,היפוך" (טקסט: בענן נשאר החדש; ריק = הוסרה), found[מפגש] = 1.
   כיתות א׳–ב׳: הרמז הוא צללית של המדבקה, בלי צורך לקרוא. */
(function(root){
  'use strict';
  var KEY = 'worldV1', MAX = 16, NEAR = 78;
  /* w = העולם שבו הרמז מופיע; a, b = שתי המדבקות; r = מה קורה */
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
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function pack(o){ return [Math.round(o.x*10)/10, Math.round(o.y*10)/10, Math.round(o.s*100)/100, o.f ? 1 : 0].join(','); }
  function unpack(t){
    var a = String(t || '').split(',').map(Number);
    if (a.length !== 4 || a.some(function(n){ return !isFinite(n); })) return null;
    return {x:clamp(a[0], 4, 96), y:clamp(a[1], 6, 94), s:clamp(a[2], .6, 2.2), f:!!a[3]};
  }
  function clean(d){
    var o = {put:{}, found:{}}, k, e, m;
    if (d && typeof d === 'object') {
      for (k in d.put || {}) { o.put[k] = {}; m = d.put[k]; if (m && typeof m === 'object') for (e in m) o.put[k][e] = typeof m[e] === 'string' ? m[e] : ''; }
      for (k in d.found || {}) if (d.found[k]) o.found[k] = 1;
    }
    return o;
  }
  /* מפגשים שקורים עכשיו: שתי המדבקות קרובות זו לזו. pos = {מדבקה:{x,y,s}} באחוזים, W ו-H בפיקסלים */
  function meets(pos, W, H){
    return MEET.filter(function(m){
      var a = pos[m.a], b = pos[m.b]; if (!a || !b) return false;
      return Math.hypot((a.x - b.x)*W/100, (a.y - b.y)*H/100) < NEAR*Math.max(1, (a.s + b.s)/2);
    });
  }
  /* מקום פנוי למדבקה חדשה: הנקודה הכי רחוקה מכל השאר, כדי שמפגש יקרה רק כשהילד מקרב */
  function freeSpot(pos){
    var best = null, far = -1;
    [50, 20, 80, 35, 65].forEach(function(x){ [62, 80, 40, 22].forEach(function(y){
      var d = 1e9; for (var k in pos) d = Math.min(d, Math.hypot(pos[k].x - x, pos[k].y - y));
      if (d > far) { far = d; best = {x:x, y:y, s:1, f:false}; }
    }); });
    return best;
  }
  var rules = {MEET:MEET, MAX:MAX, NEAR:NEAR, pack:pack, unpack:unpack, clean:clean, meets:meets, freeSpot:freeSpot};
  if (typeof module !== 'undefined' && module.exports) { module.exports = rules; return; }

  /* ---------- תפאורה ---------- */
  function sky(id, a, b, c){ return '<defs><linearGradient id="wd-' + id + '" x2="0" y2="1"><stop stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + (c || b) + '"/></linearGradient></defs><rect width="360" height="320" fill="url(#wd-' + id + ')"/>'; }
  function rep(n, f){ var s = ''; for (var i = 0; i < n; i++) s += f(i); return s; }
  function cloud(x, y, k){ return '<g class="wd-drift" fill="#fff" opacity=".9"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="0" cy="0" rx="26" ry="13"/><ellipse cx="18" cy="-9" rx="17" ry="13"/><ellipse cx="38" cy="0" rx="20" ry="11"/></g></g>'; }
  function stars(n){ return rep(n, function(i){ return '<circle class="wd-tw" style="animation-delay:-' + (i%5)*.6 + 's" cx="' + (i*83 + 17)%360 + '" cy="' + (i*47 + 11)%230 + '" r="' + (1 + i%3*.7) + '" fill="#fff"/>'; }); }
  function tree(x, y, k, c){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-5" y="-30" width="10" height="32" rx="3" fill="#8A5A34"/><circle cx="0" cy="-52" r="25" fill="' + c + '"/><circle cx="-18" cy="-38" r="17" fill="' + c + '"/><circle cx="18" cy="-38" r="17" fill="' + c + '"/><circle cx="-7" cy="-60" r="8" fill="#fff" opacity=".16"/></g>'; }
  function palm(x, y, k){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-5 0Q2-40-4-76h9Q10-38 7 0z" fill="#A06B3C"/><g fill="#3E9B57">' + rep(5, function(i){ return '<path transform="translate(0 -76) rotate(' + (i*42 - 84) + ')" d="M0 0Q8-26 0-46Q-9-26 0 0"/>'; }) + '</g></g>'; }
  var SCENE = {
    animals: function(){ return sky('animals','#8FD3F5','#DDF3E4') + cloud(60,50,1) + cloud(250,76,.8) + '<path d="M0 170Q70 120 150 160T360 140V320H0z" fill="#9AD08A"/><path d="M0 205Q110 165 210 200T360 190V320H0z" fill="#6FB968"/>' + tree(42,196,1.15,'#3F9455') + tree(318,190,1.3,'#4AA35F') + tree(262,178,.75,'#5BB06C') + '<ellipse cx="190" cy="270" rx="86" ry="24" fill="#6CC5E8"/><ellipse cx="176" cy="264" rx="40" ry="7" fill="#fff" opacity=".35"/>' + rep(12, function(i){ return '<circle cx="' + (i*67 + 14)%360 + '" cy="' + (228 + i*31%80) + '" r="3.5" fill="' + ['#FFD54A','#FF8FB8','#fff'][i%3] + '"/>'; }); },
    food: function(){ return sky('food','#FFE1C7','#FFF4DE') + '<path d="M0 0H360V46' + rep(9, function(i){ return 'a20 20 0 0 1-40 0'; }) + 'z" fill="#FF8A7A"/>' + rep(5, function(i){ return '<path d="M' + (i*80) + ' 0h40v46a20 20 0 0 1-40 0z" fill="#FFF7F0"/>'; }) + '<rect x="42" y="98" width="276" height="12" rx="6" fill="#C98A57"/><rect x="60" y="110" width="10" height="26" fill="#A9703F"/><rect x="290" y="110" width="10" height="26" fill="#A9703F"/><path d="M0 200H360V320H0z" fill="#7CCBC0"/>' + rep(9, function(i){ return '<path d="M' + (i*40) + ' 200h20v120h-20z" fill="#fff" opacity=".28"/>'; }) + rep(3, function(i){ return '<path d="M0 ' + (214 + i*38) + 'h360v18H0z" fill="#fff" opacity=".28"/>'; }) + '<ellipse cx="96" cy="262" rx="56" ry="24" fill="#fff"/><ellipse cx="96" cy="260" rx="38" ry="15" fill="#EAF3F6"/><ellipse cx="262" cy="258" rx="60" ry="25" fill="#fff"/><ellipse cx="262" cy="256" rx="42" ry="16" fill="#EAF3F6"/>'; },
    space: function(){ return sky('space','#171043','#3B2A7A','#6B3F98') + stars(44) + '<circle cx="292" cy="66" r="28" fill="#F4B56A"/><path d="M266 58q26 12 52 2M268 78q24 8 46-2" stroke="#D98E45" stroke-width="5" fill="none"/><circle cx="58" cy="112" r="13" fill="#7ED3E0"/><path d="M0 268Q90 226 190 256T360 240V320H0z" fill="#B9AEDD"/><path d="M0 292Q120 262 230 286T360 276V320H0z" fill="#9A8CC9"/><ellipse cx="86" cy="276" rx="22" ry="7" fill="#8B7DBC"/><ellipse cx="262" cy="268" rx="28" ry="8" fill="#8B7DBC"/>'; },
    sport: function(){ return sky('sport','#9ADCF8','#E6F7FF') + cloud(80,42,.9) + cloud(270,58,1) + '<path d="M0 112H360V190H0z" fill="#5A6FA8"/>' + rep(60, function(i){ return '<circle cx="' + (12 + i%20*17.6) + '" cy="' + (126 + Math.floor(i/20)*20) + '" r="6.5" fill="' + ['#FFD54A','#FF7F6B','#8BE0C2','#fff','#C5A8FF'][i*7%5] + '"/>'; }) + '<rect y="178" width="360" height="14" fill="#fff"/><path d="M0 192H360V320H0z" fill="#57B567"/>' + rep(4, function(i){ return '<path d="M' + (i*100 - 20) + ' 192h50l-20 128h-60z" fill="#fff" opacity=".12"/>'; }) + '<path d="M0 216H360" stroke="#fff" stroke-width="3" opacity=".85"/><ellipse cx="180" cy="266" rx="58" ry="24" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>'; },
    sea: function(){ return sky('sea','#BDEBFA','#EAFBFF') + cloud(70,36,.8) + '<circle cx="304" cy="42" r="20" fill="#FFD766"/><path d="M0 92q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0V320H0z" fill="#3FB2DB"/><path d="M0 160Q90 140 180 160T360 156V320H0z" fill="#2A8FC4"/><path d="M0 226Q120 206 220 226T360 220V320H0z" fill="#1F6FA8"/><path d="M0 284Q90 264 200 282T360 274V320H0z" fill="#F0D9A2"/><g fill="none" stroke-linecap="round" stroke-width="8"><path class="wd-sway" d="M36 290q-12-24 0-46t0-40" stroke="#3DAA7C"/><path class="wd-sway" d="M56 292q10-20 0-38t2-28" stroke="#5CC292"/><path d="M314 288v-34m0 14l-16-14m16 4l16-18" stroke="#FF8E8E"/></g>' + rep(9, function(i){ return '<circle class="wd-up" style="animation-delay:-' + i*.7 + 's" cx="' + (i*71 + 40)%350 + '" cy="' + (140 + i*37%130) + '" r="' + (3 + i%3*2) + '" fill="#fff" opacity=".35"/>'; }); },
    dino: function(){ return sky('dino','#FFC98B','#FFE9C2') + '<circle cx="70" cy="62" r="24" fill="#FFF3C9"/><path d="M196 190L262 70h30l64 120z" fill="#9C6B5A"/><path d="M262 70h30l14 26q-12 10-22-2-10 14-20 0-8 8-15 2z" fill="#F2673F"/>' + '<g class="wd-drift" fill="#EADFD8" opacity=".9"><circle cx="278" cy="48" r="13"/><circle cx="294" cy="34" r="16"/><circle cx="314" cy="24" r="11"/></g>' + '<path d="M0 180Q90 140 180 176T360 170V320H0z" fill="#A9C46C"/><path d="M0 222Q110 190 220 220T360 212V320H0z" fill="#7FA94F"/>' + palm(40,226,1.15) + palm(326,232,1) + '<ellipse cx="176" cy="284" rx="78" ry="18" fill="#6FBFC9"/>'; },
    city: function(){ return sky('city','#A8DDF7','#F2FAFF') + cloud(60,40,.8) + cloud(262,50,.9) + rep(8, function(i){ var h = [96,132,84,150,110,140,92,122][i], c = ['#F2A65A','#7A9BD8','#E57C73','#8CC7A1','#C79BD9','#F0C75E','#6DB7C4','#E39AAE'][i], x = i*46 - 4; return '<rect x="' + x + '" y="' + (214 - h) + '" width="42" height="' + h + '" rx="3" fill="' + c + '"/>' + rep(Math.floor(h/24)*2 - 2, function(j){ return '<rect class="wd-win" x="' + (x + 8 + j%2*16) + '" y="' + (224 - h + Math.floor(j/2)*24) + '" width="10" height="13" rx="2" fill="#FFF6CF"/>'; }); }) + '<rect y="212" width="360" height="20" fill="#C9CED6"/><rect y="230" width="360" height="90" fill="#5B6472"/>' + rep(6, function(i){ return '<rect x="' + (i*66 + 6) + '" y="272" width="36" height="5" rx="2" fill="#FFE27A"/>'; }); },
    music: function(){ return sky('music','#3B1F63','#7B2F7E','#B8447D') + '<path d="M60 0L10 230H150z" fill="#FFE38A" opacity=".22"/><path d="M300 0L210 230H350z" fill="#8BE0FF" opacity=".22"/><path d="M180 0L120 230H240z" fill="#fff" opacity=".13"/><path d="M0 0H46Q38 120 8 226H0zM360 0H314Q322 120 352 226H360z" fill="#D23C5B"/><path d="M16 0Q18 110 2 210M344 0Q342 110 358 210" stroke="#A82745" stroke-width="5" fill="none"/><path d="M0 226H360V320H0z" fill="#B97B4B"/>' + rep(5, function(i){ return '<path d="M0 ' + (242 + i*18) + 'H360" stroke="#9A6239" stroke-width="2"/>'; }) + rep(8, function(i){ return '<circle class="wd-tw" style="animation-delay:-' + i*.4 + 's" cx="' + (40 + i*40) + '" cy="228" r="6" fill="#FFE38A"/>'; }); }
  };

  /* ---------- מסך ---------- */
  var W = window.Play._w, T = W.T, M = null, cur = '', sel = '', D = clean(), night = false, toastT = 0;
  function young(){ return /\/grade[12]-/.test(location.pathname) || /[?&]g=[12]\b/.test(location.search); }
  function load(){ try { D = clean(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { D = clean(); } }
  function store(){ try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function has(e){ return W.S.stickers.indexOf(e) >= 0; }
  function page(id){ return W.PAGES.filter(function(p){ return p.id === id; })[0]; }
  function pageOf(e){ return W.PAGES.filter(function(p){ return p.e.indexOf(e) >= 0; })[0]; }
  function name(p){ return T(p.n, p.en); }
  function got(p){ return 8 - W.missing(p, W.S.stickers).length; }
  function q(s){ return M.querySelector(s); }
  function placed(){ var o = {}, m = D.put[cur] || {}, k, u; for (k in m) if (has(k) && (u = unpack(m[k]))) o[k] = u; return o; }
  function put(e, o){ (D.put[cur] = D.put[cur] || {})[e] = o ? pack(o) : ''; store(); }
  function toast(t){ var b = q('.wd-toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ b.classList.remove('on'); }, 2600); }

  function open(id, fresh){
    load(); sel = ''; night = false;
    var g = W.goalPage(W.S.stickers, W.S.goal);
    cur = page(id) ? id : g ? g.id : W.PAGES[0].id;
    M = W.modal('<div class="wd-top"><h3></h3><button type="button" class="pl-x wd-x" data-close>✕</button></div>' +
      '<div class="wd-tabs"></div>' +
      '<div class="wd-stage"><div class="wd-bg"></div><div class="wd-set"></div>' +
      '<div class="wd-tools" hidden></div></div>' +
      '<div class="wd-line"><div class="wd-grow"></div><div class="wd-toast" role="status" aria-live="polite"></div></div><div class="wd-tray"></div><div class="wd-meets"></div><div class="wd-next"></div>', 'wd');
    q('.wd-x').setAttribute('aria-label', T('סגירה', 'Close'));
    var st = q('.wd-stage'); st.addEventListener('pointerdown', function(e){ if (!e.target.closest('.wd-s,.wd-tools,.wd-night')) pick(''); });
    draw();
    if (fresh && has(fresh) && !placed()[fresh]) add(fresh);
    else if (!Object.keys(placed()).length && got(page(cur))) toast(T('לוחצים על מדבקה כדי לשים אותה בעולם', 'Tap a sticker to put it in the world'));
    wake();
  }
  /* עולם שהתמלא עכשיו: חוגגים פעם אחת */
  function wake(){
    var p = page(cur), k = 'full-' + cur;
    if (got(p) < 8 || D.found[k]) return;
    D.found[k] = 1; store(); W.confetti(70); W.tone([392, 523, 659, 784, 1047], .1);
    toast(T('העולם התעורר! עכשיו אפשר להפוך יום ללילה', 'The world woke up! Now you can turn day into night'));
  }
  function draw(){
    var p = page(cur), n = got(p), full = n === 8, goal = W.goalPage(W.S.stickers, W.S.goal);
    q('h3').textContent = T('עולם: ', 'World: ') + name(p);
    q('.wd-tabs').innerHTML = W.PAGES.map(function(x){ var c = got(x), icon = x.e.filter(has)[0];
      return '<button type="button" class="wd-tab" data-tab="' + x.id + '" aria-pressed="' + (x.id === cur) + '"><span class="' + (icon ? '' : 'wd-sil') + '">' + (icon || x.e[0]) + '</span><small>' + name(x) + '</small><i class="wd-dots"><i style="width:' + c*12.5 + '%"></i></i></button>'; }).join('');
    M.querySelectorAll('[data-tab]').forEach(function(b){ b.onclick = function(){ cur = b.getAttribute('data-tab'); sel = ''; night = false; draw(); wake(); }; });
    var on = q('.wd-tab[aria-pressed=true]'), row = q('.wd-tabs');
    row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth)/2;
    var st = q('.wd-stage'); st.classList.toggle('wd-full', full); st.classList.toggle('wd-dark', night);
    q('.wd-bg').innerHTML = '<svg viewBox="0 0 360 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + SCENE[cur]() + '</svg>';
    q('.wd-bg').style.filter = 'saturate(' + (n/8).toFixed(3) + ')';
    var old = q('.wd-night'); if (old) old.remove();
    if (full) { var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'wd-night'; st.appendChild(nb);
      var lab = function(){ nb.textContent = night ? '☀️' : '🌙'; nb.setAttribute('aria-label', night ? T('להפוך ליום', 'Make it day') : T('להפוך ללילה', 'Make it night')); };
      lab(); nb.onclick = function(){ night = !night; st.classList.toggle('wd-dark', night); lab(); }; }
    q('.wd-grow').textContent = full ? T('העולם מלא ומלא חיים. 8 מתוך 8 מדבקות', 'This world is full of life. 8 of 8 stickers')
      : n ? T('העולם מקבל צבע: ' + n + ' מתוך 8 מדבקות', 'The world is getting its color: ' + n + ' of 8 stickers')
      : T('העולם עוד אפור. כל מדבקה מוסיפה לו צבע', 'This world is still gray. Every sticker adds color');
    set(); tray(); hints(); next(p, full, goal);
  }
  function set(){
    var o = placed(), box = q('.wd-set'); box.innerHTML = '';
    Object.keys(o).forEach(function(e){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wd-s'; b.setAttribute('data-s', e);
      b.innerHTML = '<span></span>'; b.firstChild.textContent = e; b.setAttribute('aria-label', e); place(b, o[e]); drag(b, e); box.appendChild(b);
    });
    pick(sel);
  }
  function el(e){ return Array.prototype.filter.call(M.querySelectorAll('.wd-s'), function(b){ return b.getAttribute('data-s') === e; })[0]; }
  function place(b, o){ b.style.left = o.x + '%'; b.style.top = o.y + '%'; b.style.zIndex = Math.round(o.y); b.style.setProperty('--s', o.s); b.style.setProperty('--f', o.f ? -1 : 1); }
  function hop(b){ b.classList.remove('wd-hop'); void b.offsetWidth; b.classList.add('wd-hop'); }
  function sound(e){ var p = pageOf(e), i = p.e.indexOf(e), sc = [523, 587, 659, 784, 880, 1047, 1175, 1319]; if (p.id === 'music') W.tone([sc[i], sc[(i + 2)%8], sc[(i + 4)%8]], .12); else W.tone([sc[i]], .1); }
  function drag(b, e){
    var o, sx, sy, moved, R;
    b.addEventListener('pointerdown', function(ev){ if (ev.button > 0) return; o = placed()[e]; if (!o) return; R = q('.wd-stage').getBoundingClientRect(); sx = ev.clientX; sy = ev.clientY; moved = false; o.x0 = o.x; o.y0 = o.y;
      try { b.setPointerCapture(ev.pointerId); } catch (_) {} ev.preventDefault(); b.focus({preventScroll:true}); });
    b.addEventListener('pointermove', function(ev){ if (!o) return; var dx = ev.clientX - sx, dy = ev.clientY - sy; if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; q('.wd-tools').hidden = true; b.classList.add('wd-drag'); }
      o.x = clamp(o.x0 + dx/R.width*100, 4, 96); o.y = clamp(o.y0 + dy/R.height*100, 6, 94); place(b, o); });
    var up = function(){ if (!o) return; var v = o; o = null; b.classList.remove('wd-drag'); if (moved) { put(e, v); pick(e); meet(e); } else { hop(b); sound(e); pick(e); } };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', function(ev){ if (ev.detail === 0) { hop(b); sound(e); pick(e); } });   /* מקלדת וקורא מסך */
    b.addEventListener('keydown', function(ev){ var d = {ArrowLeft:[-4,0], ArrowRight:[4,0], ArrowUp:[0,-4], ArrowDown:[0,4]}[ev.key]; if (!d) return; ev.preventDefault();
      var v = placed()[e]; v.x = clamp(v.x + d[0], 4, 96); v.y = clamp(v.y + d[1], 6, 94); put(e, v); place(b, v); pick(e); meet(e); });
  }
  function pick(e){
    sel = e; var t = q('.wd-tools'), o = placed()[e];
    M.querySelectorAll('.wd-s').forEach(function(b){ b.classList.toggle('wd-sel', b.getAttribute('data-s') === e); });
    if (!o) { t.hidden = true; return; }
    t.hidden = false; t.classList.toggle('wd-low', o.y < 32);
    t.innerHTML = [['big','＋',T('להגדיל','Bigger')],['small','－',T('להקטין','Smaller')],['flip','⇄',T('להפוך','Flip')],['off','✕',T('להוציא מהעולם','Take out')]]
      .map(function(a){ return '<button type="button" data-t="' + a[0] + '" aria-label="' + a[2] + '" title="' + a[2] + '">' + a[1] + '</button>'; }).join('');
    t.querySelectorAll('button').forEach(function(b){ b.onclick = function(){
      var k = b.getAttribute('data-t'), v = placed()[e]; if (!v) return;
      if (k === 'off') { put(e, null); sel = ''; set(); tray(); return; }
      if (k === 'flip') v.f = !v.f; else v.s = clamp(v.s + (k === 'big' ? .2 : -.2), .6, 2.2);
      put(e, v); place(el(e), v);
    }; });
  }
  function add(e){
    var o = placed(); if (o[e]) { hop(el(e)); sound(e); pick(e); return; }
    if (Object.keys(o).length >= MAX) { toast(T('העולם מלא. מוציאים מדבקה אחת ואז מוסיפים', 'The world is full. Take one out, then add')); return; }
    put(e, freeSpot(o)); sel = e; set(); tray(); hop(el(e)); sound(e);
  }
  function tray(){
    var o = placed(), p = page(cur), rest = [];
    W.PAGES.forEach(function(x){ if (x !== p) rest = rest.concat(x.e.filter(has)); });
    q('.wd-tray').innerHTML = p.e.map(function(e){ return has(e) ? btn(e) : '<button type="button" class="wd-t wd-no" data-no="1" aria-label="' + T('מדבקה שעוד לא השגת', 'A sticker you do not have yet') + '"><span class="wd-sil">' + e + '</span></button>'; }).join('') +
      (rest.length ? '<i class="wd-sep"></i>' : '') + rest.map(btn).join('');
    function btn(e){ return '<button type="button" class="wd-t' + (o[e] ? ' wd-in' : '') + '" data-add="' + e + '" aria-label="' + e + '">' + e + '</button>'; }
    M.querySelectorAll('[data-add]').forEach(function(b){ b.onclick = function(){ add(b.getAttribute('data-add')); }; });
    M.querySelectorAll('[data-no]').forEach(function(b){ b.onclick = function(){ toast(boxText()); }; });
  }
  function left(){ return Math.max(1, W.MISSION - (W.S.mission || 0)); }
  function boxText(){ var n = left(); return n === 1 ? T('עוד שאלה אחת לתיבה הבאה', 'One more question to the next box') : T('עוד ' + n + ' שאלות לתיבה הבאה', n + ' more questions to the next box'); }

  /* ---------- מפגשים סודיים ---------- */
  function meet(e){
    var R = q('.wd-stage').getBoundingClientRect(), o = placed();
    var m = meets(o, R.width, R.height).filter(function(x){ return x.a === e || x.b === e; })[0]; if (!m) return;
    var a = o[m.a], b = o[m.b], s = document.createElement('div'); s.className = 'wd-boom'; s.textContent = m.r;
    s.style.left = (a.x + b.x)/2 + '%'; s.style.top = Math.max(16, (a.y + b.y)/2 - 14) + '%'; q('.wd-stage').appendChild(s); setTimeout(function(){ s.remove(); }, 1900);
    hop(el(m.a)); hop(el(m.b)); W.tone([784, 988, 1175, 1568], .07);
    if (D.found[m.id]) return;
    D.found[m.id] = 1; store(); W.confetti(50); hints(); toast(T('גילית מפגש סודי: ', 'Secret meeting found: ') + T(m.n[0], m.n[1]));
  }
  function hints(){
    var c = MEET.filter(function(m){ return D.found[m.id]; }).length;
    q('.wd-meets').innerHTML = '<h4>' + T('מפגשים סודיים', 'Secret meetings') + ' <small><bdi>' + c + '/' + MEET.length + '</bdi></small></h4>' + MEET.filter(function(m){ return m.w === cur; }).map(function(m){
      var f = D.found[m.id], miss = [m.a, m.b].filter(function(e){ return !has(e); });
      var face = function(e){ return f || (young() && has(e)) ? '<span>' + e + '</span>' : young() ? '<span class="wd-sil">' + e + '</span>' : '<span class="wd-q">?</span>'; };
      var from = miss.length && miss.map(pageOf).filter(function(x, i, l){ return l.indexOf(x) === i; }).map(name).join(T(' ו', ' and '));
      return '<div class="wd-m' + (f ? ' wd-ok' : '') + '"><div class="wd-pair" aria-hidden="true">' + face(m.a) + face(m.b) + '</div><p><b>' + (f ? T(m.n[0], m.n[1]) + ' ' + m.r : T(m.h[0], m.h[1])) + '</b>' +
        (f ? '' : '<small>' + (miss.length ? T('חסרה מדבקה מעולם: ', 'Missing a sticker from: ') + from : T('יש לך את שתיהן! מקרבים אותן זו לזו', 'You have both! Move them close together')) + '</small>') + '</p></div>';
    }).join('');
  }
  /* הצעד הבא: לבחור מה אוספים, ולחזור ללמוד */
  function next(p, full, goal){
    var mine = goal && goal.id === cur, x = q('.wd-next');
    x.innerHTML = '<p>' + (!goal ? T('אספת את כל המדבקות באלבום!', 'You collected every sticker in the album!') : mine ? T('המדבקה הבאה תגיע לעולם הזה. ', 'The next sticker goes to this world. ') + boxText()
      : full ? T('המדבקה הבאה תגיע לעולם: ', 'The next sticker goes to: ') + name(goal) : '') + '</p>' +
      (goal && !mine && !full ? '<button type="button" class="pl-btn pl-ghost" data-goal>' + T('לאסוף עכשיו לעולם הזה', 'Collect for this world now') + '</button>' : '') +
      '<button type="button" class="pl-btn" data-close>' + (goal ? T('ללמוד ולהשיג עוד', 'Learn and get more') : T('סגירה', 'Close')) + '</button>';
    var g = x.querySelector('[data-goal]'); if (g) g.onclick = function(){ W.S.goal = cur; W.save(); draw(); };
  }
  window.PlayWorld = {open:open, rules:rules};
})(this);
