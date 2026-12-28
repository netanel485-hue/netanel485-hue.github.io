/* הכוכב של הכיתה (27/12/2026): משחק אחד בשלוש שכבות, מעל כל הלימוד של הכיתה.
   כיתה = כוכב לכת, מקצוע = אזור בכוכב, נושא = בניין שגדל ב-4 שלבים. מה יש בכל כיתה ואיפה הילד עומד: learn.js. ציור: planet.js. צורות: planet-models.js, learn-models.js.
   בדף הבית: <div id="hmWorld" data-g="4"> מציג את הכוכב עצמו, את המסע של היום וכפתור אחד להתחיל. play.js טוען את הקבצים. במסך מלא: לחיצה על אזור או על בניין.
   המטרה: המקצועות מנותקים, והילד מחבר את כולם. מסע = 3 תחנות ב-3 מקצועות, 5 שאלות בכל תחנה. אחרי מסע מקבלים ערכת גשר.
   גשר: בוחרים לאן, באיזה סגנון, ומחשבים את הקורות (bridge.js). מקצוע מחובר מקבל אור וצבע, והכוכב עולה רמה. גשר בלי טעויות מוסיף משהו לטבעת (קרון, מטוס, לוויין...).
   המדבקות הן דמויות שחיות על אותו כוכב. כל שאלה מוסיפה סדק לביצה, ובתיבת ההפתעה היא בוקעת. מדבקות מגיעות רק מלימוד.
   שתי דמויות מתאימות שנפגשות מגלות מפגש סודי. כל כלי נגינה מוסיף קול לשיר של הכוכב.
   נשמר ב-"worldV1": put.planet[מדבקה] = "x,y,z" (טקסט: בענן נשאר החדש), found[מפגש] = 1. המסע והגשרים נשמרים ב-"questV1" (learn.js).
   משימת היום, הרצף ומדבקות הנושאים: הכללים ב-days.js, ונשמר ב-"dayV1" וב-"albumV1".
   כל המפתחות נפרדים לכל ילד: הסיומת מגיעה מ-Play._w.who.
   כיתות א׳–ב׳: הרמז הוא צללית של המדבקה, בלי צורך לקרוא. */
(function(root){
  'use strict';
  function KEY(){ return 'worldV1:' + W.who; }
  function QK(){ return 'questV1:' + W.who; }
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

  /* ---------- הכיתה ---------- */
  var W = window.Play._w, L = window.LEARN, Y = window.DAYS, C = window.CAL, LM = window.LM, T = W.T, M = null, P = null, view = 'all', topic = '', cur = '', sel = '', calling = false, D = clean(), night = false, toastT = 0, song = null;
  var box = document.getElementById('hmWorld'), g = +(box && box.getAttribute('data-g')) || +(/\/grade([1-6])-/.exec(location.pathname) || /[?&]g=([1-6])\b/.exec(location.search) || [])[1] || +(/^g([1-6])$/.exec(saved('home-grade') || '') || [])[1] || 3;
  var d = L.grade(g), Q, N, J, maps = null, size = .2;
  function saved(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
  function keep(k, v){ if (W.who !== 'guest') try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(t){ return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function nm(x){ return esc(T(x.n[0], x.n[1])); }
  function today(){ var t = new Date(), z = function(n){ return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate()); }
  function young(){ return g < 3; }
  function read(){ load(); try { Q = L.clean(JSON.parse(saved(QK()) || '{}')); } catch (e) { Q = L.clean(); } N = L.read(saved, g); var was = JSON.stringify(Q); J = L.trip(Q, g, N, today()); if (JSON.stringify(Q) !== was) keep(QK(), Q); }
  function asked(){ return W.S.asked || 0; }
  function prep(){
    if (maps) return maps; maps = window.PLANET.map({land:d.R.map(function(r){ return r.land; }), col:d.R.map(function(r){ return r.col; }), n:d.R.map(function(r){ return r.t.length; }), prop:d.R.map(function(r){ return LM.props(d.kit, r.land); })});
    var A = window.PLANET.rules.ang, lo = 9; maps.at = {}; d.R.forEach(function(r){ r.t.forEach(function(t, i){ maps.at[t.id] = maps.spots[r.r][i + 1]; }); });
    d.all.forEach(function(t, i){ for (var k = 0; k < i; k++) lo = Math.min(lo, A(maps.at[t.id], maps.at[d.all[k].id])); }); size = Math.max(.17, Math.min(.27, lo*1.02)); return maps;
  }
  /* כל מה שהכוכב מצייר. from = התחנה שממנה יוצאים עכשיו, כדי לראות את הנסיעה */
  function scene(from){
    var m = prep(), home = {}, k, u, e = goal(); for (k in D.put.planet) if ((u = unpack(D.put.planet[k]))) home[k] = u;
    return {have:[].concat.apply([], W.PAGES.map(function(p, r){ return p.e.map(function(e, k){ return {e:e, r:r, k:k}; }).filter(function(x){ return has(x.e); }); })), home:home, found:D.found, nest:m.egg,
      reg:N.r.map(function(v, r){ return !L.linked(Q, g)[d.R[r].id] ? .18 : v >= .995 ? 1 : .72 + .24*v; }), spans:spans(), egg:e ? {r:W.PAGES.indexOf(e), n:Math.min(4, W.S.mission || 0), p:m.egg} : null,
      build:d.all.map(function(t, i){ return {id:t.id, p:m.at[t.id], m:LM.steps(d.kit, i, LM.INK[d.R[t.r].id] || 'y'), s:N.t[t.id].s, k:size}; }), marks:d.R.map(function(r){ return LM.MARK[r.mark]; }),
      tour:{pts:J.stops.map(function(id){ return m.at[id]; }), at:J.run.i, who:LM.who(d.who), from:from}, ring:{m:LM.gift(d.kit), n:perfect()}};
  }
  function region(id){ return d.R.filter(function(r){ return r.id === id; })[0]; }
  function spans(){ var b = L.mine(Q, g).br; return Object.keys(b).map(function(k){ return {a:maps.cen[region(b[k].f).r], b:maps.cen[region(k).r], k:b[k].k}; }); }
  function perfect(){ var b = L.mine(Q, g).br; return Object.keys(b).filter(function(k){ return b[k].s === 3; }).length; }
  function near(a, b){ return window.PLANET.rules.ang(prep().cen[a], maps.cen[b]); }
  /* הרמה של הכוכב: כמה מקצועות כבר מחוברים */
  function levelHTML(){ var n = L.built(Q, g), all = d.R.length - 1; return '<div class="qh-lv"><b>' + T('רמה ', 'Level ') + (n + 1) + '</b><i class="wd-dots"><i style="width:' + Math.max(4, n/all*100) + '%"></i></i><small>' + (n === all ? T('כל המקצועות מחוברים!', 'Every subject is connected!') : '<bdi>' + n + '/' + all + '</bdi> ' + T('גשרים', 'bridges')) + '</small></div>'; }
  /* הולכים ללמוד את הנושא. הדף עצמו יודע לפתוח נושא (LEARN_GO), ואם לא, עוברים בקישור */
  function learn(id){
    var t = L.find(g, id), at = N.t[id].at, i = J.stops.indexOf(id), url = L.link(g, t, at), S = W.S;
    if (i === J.run.i) { L.start(J, asked()); keep(QK(), Q); S.stop = J.run.from + L.NEED; S.back = d.home; W.save(); }
    W.close(); var u = new URL(W.base + '../' + url, location.href);
    if (u.pathname === location.pathname && window.LEARN_GO && window.LEARN_GO(at || t.ids[0] || 'math', t.src)) return;
    if (u.pathname === location.pathname && u.search === location.search) { history.replaceState(null, '', u.hash || location.pathname); location.reload(); } else location.href = u.href;
  }
  var STEP = [['מגרש', 'Plot', '🪧'], ['יסודות', 'Base', '🧱'], ['קירות', 'Walls', '🚪'], ['גג', 'Roof', '🏠'], ['כוכב זהב', 'Gold star', '⭐']];
  function meter(s){ return '<i class="wd-st" aria-hidden="true">' + [1, 2, 3, 4].map(function(i){ return '<i class="' + (s >= i ? 'on' : '') + '"></i>'; }).join('') + '</i>'; }

  /* ---------- המסע: אותו כרטיס בדף הבית ובמסך המלא ---------- */
  function tripHTML(){
    if (L.kits(Q, g)) return levelHTML() + '<button type="button" class="qh-go qh-build" data-build><span aria-hidden="true">🌉</span><b>' + T('בונים גשר!', 'Build a bridge!') + '<small>' + T('יש לך ערכת גשר. בוחרים איזה מקצוע לחבר', 'You have a bridge kit. Choose which subject to connect') + '</small></b><span aria-hidden="true">▶</span></button>';
    var i = J.run.i, n = L.answered(J, asked()), go = J.run.go === i + 1, t = L.find(g, J.stops[i]), R = d.R[t.r], left = L.NEED - n;
    return levelHTML() + '<ol class="qh-stops">' + J.stops.map(function(id, k){ var x = L.find(g, id), r = d.R[x.r], st = k < i ? 'ok' : k === i ? 'now' : ''; return '<li class="' + st + '"><span class="qh-dot">' + (k < i ? '✓' : r.icon) + '</span><small>' + nm(r) + '</small></li>'; }).join('') + (L.built(Q, g) < d.R.length - 1 ? '<li class="gift"><span class="qh-dot">🌉</span><small>' + T('גשר', 'Bridge') + '</small></li>' : '') + '</ol>' +
      '<button type="button" class="qh-go" data-learn="' + t.id + '"><span aria-hidden="true">' + d.who + '</span><b>' + (n ? T('ממשיכים: ', 'Continue: ') : i ? T('לתחנה הבאה: ', 'Next stop: ') : T('יוצאים למסע: ', 'Start the trip: ')) + nm(R) + '<small>' + nm(t) + '</small></b><span aria-hidden="true">▶</span></button>' +
      '<p class="qh-how">' + (n ? T(left === 1 ? 'עוד שאלה אחת והתחנה הושלמה' : 'עוד ' + left + ' שאלות והתחנה הושלמה', left + ' more to finish this stop') : L.built(Q, g) === d.R.length - 1 ? T('הכוכב מחובר! ממשיכים לבנות את הבניינים', 'The planet is connected! Keep growing the buildings') : T('המקצועות מנותקים. לומדים ב־3 תחנות ומקבלים גשר שמחבר עוד מקצוע', 'The subjects are cut off. Learn at 3 stops and get a bridge to connect one more')) + '</p>';
  }
  function wire(el){ el.querySelectorAll('[data-learn]').forEach(function(b){ b.onclick = function(){ learn(b.getAttribute('data-learn')); }; }); var b = el.querySelector('[data-build]'), a = el.querySelector('[data-album]'); if (b) b.onclick = function(){ open('build'); }; if (a) a.onclick = album; }

  /* ---------- הכוכב בראש דף הבית ---------- */
  var H = null;
  /* ---------- משימת היום, הרצף ומדבקות הנושאים (days.js) ---------- */
  var DV = null, AV = null;
  function parse(k){ try { return JSON.parse(saved(k) || 'null') || {}; } catch (e) { return {}; } }
  function dayKey(k){ return k + ':' + W.who; }
  /* הימים שכל כיתה כבר שמרה לפני שהרצף נוסף. מה שמשותף לכמה פרופילים לא נספר לאף אחד */
  function past(){
    var id = W.who.split(':')[1], solo = !id || (parse(d.hub + ':profiles').list || []).length < 2, L = [parse(d.hub ? d.hub + ':' + (id || 'me') : d.key).days];
    return solo ? L.concat([parse('path' + g + 'V1').days, parse('engV1_g' + g).days]) : L;
  }
  function days(){ DV = Y.clean(parse(dayKey('dayV1'))); AV = Y.album(parse(dayKey('albumV1'))); if (Y.seed(DV, past(), C.today())) keep(dayKey('dayV1'), DV); }
  function due(){ try { return window.LEARN_DAY ? window.LEARN_DAY.due() : 0; } catch (e) { return 0; } }
  /* מה חדש מאז הפעם הקודמת: המשימה הושלמה, ואילו מדבקות נוספו */
  function news(){
    days(); var n = C.today(), t = Y.task(DV, n, due()), x = DV.d[n], a = Y.award(AV, d, N, DV, n), done = t.done && !t.rest && !x.k;
    if (a.any) keep(dayKey('albumV1'), AV); if (done) { x.k = 1; keep(dayKey('dayV1'), DV); } return {done:done, list:a.list};
  }
  function dayHTML(){
    var n = C.today(), t = Y.task(DV, n, due()), k = Y.streak(DV, n), s = Y.sum(AV, d), AB = T('אבגדהוש', 'SMTWTFS'), DN = [['ראשון', 'Sunday'], ['שני', 'Monday'], ['שלישי', 'Tuesday'], ['רביעי', 'Wednesday'], ['חמישי', 'Thursday'], ['שישי', 'Friday'], ['שבת', 'Saturday']];
    function step(ok, a){ return '<span class="' + (ok ? 'ok' : '') + '"><i aria-hidden="true">' + (ok ? '✓' : '') + '</i>' + a + '</span>'; }
    var top = t.rest ? '<b>' + (t.rest === 'shabbat' ? T('שבת שלום!', 'Shabbat shalom!') : T('חג שמח!', 'Happy holiday!')) + '</b><small>' + T('היום נחים, והרצף נשמר', 'A day of rest. Your streak is safe') + '</small>' :
      t.done ? '<b>' + T('משימת היום הושלמה! 🎉', 'Today’s mission is done! 🎉') + '</b>' : '<b>' + T('המשימה של היום', 'Today’s mission') + '</b><small>' + T('5–7 דקות', '5–7 minutes') + '</small>';
    return '<div class="qh-day"><p class="qh-dt">' + top + '</p>' + (t.rest || t.done ? '' : '<p class="qh-ds">' + (t.review ? step(t.review === 'ok', T('חזרת היום', 'Review')) : '') + step(t.q >= t.need, T('נושא אחד', 'One topic') + ' <bdi>' + t.q + '/' + t.need + '</bdi>') + '</p>') +
      '<ol class="qh-wk">' + Y.week(DV, n).map(function(x, i){ var c = x.rest ? 'rest' : x.ok ? 'ok' : x.now ? 'now' : ''; return '<li class="' + c + (x.now ? ' today' : '') + '" aria-label="' + T(DN[i][0], DN[i][1]) + (x.ok ? T(': למדת', ': done') : x.rest ? T(': מנוחה', ': rest') : '') + '"><span aria-hidden="true">' + (x.rest ? x.rest === 'shabbat' ? '🕯️' : '🎉' : x.ok ? '✓' : AB.charAt(i)) + '</span></li>'; }).join('') + '</ol>' +
      '<div class="qh-df"><span class="qh-fire">🔥 ' + (k ? T(k === 1 ? 'יום למידה אחד' : k + ' ימי למידה ברצף', k === 1 ? '1 learning day' : k + ' learning days in a row') : T('מתחילים רצף היום', 'Start a streak today')) + '</span><button type="button" class="qh-alb" data-album aria-label="' + T('מדבקות הנושאים', 'Topic stickers') + '">🏅 <bdi>' + s.n + '/' + s.all + '</bdi></button></div></div>';
  }
  /* לוח השנה (season.js, דף moadim/): מה פתוח עכשיו. התוכן בעברית, ולכן לא מופיע כשהאתר באנגלית */
  function moRec(id){ return (parse(dayKey('moadimV1')).t || {})[id] || {}; }
  function moLink(id){ return W.base + '../moadim/?g=' + g + (id ? '#t=' + id : ''); }
  function seasonHTML(){
    if (T(1, 0) !== 1) return ''; var L = SEASON.open(C.today()); if (!L.length) return '';
    return '<div class="qh-mo">' + L.slice(0, 1).concat(L.slice(1).filter(function(x){ return x.k === 'p'; }).slice(0, 1)).map(function(x){ return '<a href="' + moLink(x.id) + '"><i aria-hidden="true">' + x.e + '</i><b>' + x.n[0] + '</b><span aria-hidden="true">' + (moRec(x.id).done ? '✓' : '◀') + '</span></a>'; }).join('') + '</div>';
  }
  function seasonAlbum(){
    if (T(1, 0) !== 1) return ''; var on = {}, L = SEASON.list(), n = 0; SEASON.open(C.today()).forEach(function(x){ on[x.id] = 1; });
    var h = L.map(function(x){ var r = moRec(x.id), go = !r.done && (on[x.id] || r.k), nm = x.n[0].replace('פרשת ', ''); if (r.done) n++; return (go ? '<a href="' + moLink(x.id) + '" aria-label="עוד לא: ' + nm + '"' : '<span') + ' class="tk' + (r.done ? '' : ' no') + '"><i aria-hidden="true">' + x.e + '</i><small>' + nm + '</small></' + (go ? 'a>' : 'span>'); }).join('');
    return '<section style="--c:#2458A8"><h4>🗓️ לוח השנה <small>' + n + '/' + L.length + '</small></h4><p class="tk-how tk-mo">כל נושא נפתח בזמן שלו בשנה. <a href="' + moLink() + '">ללוח השנה</a></p><div class="tk-g">' + h + '</div></section>';
  }
  /* דף האוסף: מדבקה לכל נושא, ולמעלה הנדירות. לחיצה על מדבקה שעוד חסרה פותחת את הנושא */
  function album(){
    read(); var nw = news(), s = Y.sum(AV, d), slots = Math.min(Y.RARE.length, Math.ceil((s.w + 1)/4)*4);
    function stk(on, e, name, id){ var tag = !on && id ? 'button' : 'span'; return '<' + tag + (tag === 'button' ? ' type="button" data-learn="' + id + '"' : '') + ' class="tk' + (on ? '' : ' no') + '"' + (tag === 'button' ? ' aria-label="' + T('עוד לא: ', 'Not yet: ') + name + '"' : '') + '><i aria-hidden="true">' + e + '</i><small>' + name + '</small></' + tag + '>'; }
    var rare = d.R.map(function(r){ return stk(AV.s[r.id], '<u>🏆</u>' + r.icon, nm(r)); }).join(''), wk = ''; for (var i = 0; i < slots; i++) wk += stk(i < s.w, Y.RARE[i], T('שבוע ', 'Week ') + (i + 1));
    var m = W.modal('<button type="button" class="pl-x" data-close aria-label="' + T('סגירה', 'Close') + '">✕</button><h3>' + T('מדבקות הנושאים', 'Topic stickers') + '</h3><p class="pl-sub"><bdi>' + s.n + '/' + s.all + '</bdi> ' + T('נושאים', 'topics') + ' · <bdi>' + (s.s + s.w) + '</bdi> ' + T('נדירות', 'rare') + '</p>' +
      '<p class="tk-how">' + T('בניין שמקבל כוכב זהב בכוכב מביא מדבקה. לוחצים על מדבקה חסרה כדי ללמוד את הנושא.', 'A building with a gold star brings a sticker. Tap a missing one to learn that topic.') + '</p>' +
      '<section><h4>' + T('נדירות: מקצוע שלם', 'Rare: a whole subject') + ' <small>' + s.s + '/' + d.R.length + '</small></h4><div class="tk-g rare">' + rare + '</div></section>' +
      '<section><h4>' + T('נדירות: 5 ימי למידה בשבוע', 'Rare: 5 learning days in a week') + ' <small>' + s.w + '</small></h4><div class="tk-g rare">' + wk + '</div></section>' +
      d.R.map(function(r){ var pic = Y.art(g, r); return '<section style="--c:' + r.col[1] + '"><h4>' + r.icon + ' ' + nm(r) + ' <small>' + r.t.filter(function(t){ return AV.t[t.id]; }).length + '/' + r.t.length + '</small></h4><div class="tk-g">' + r.t.map(function(t, i){ return stk(AV.t[t.id], pic[i], nm(t), N.t[t.id].lock ? '' : t.id); }).join('') + '</div></section>'; }).join('') + seasonAlbum(), 'tk-m');
    wire(m); if (nw.list.length) W.confetti(60);
  }
  /* חגיגה אחרי שהכוכב סיים להראות מה גדל. נדירה מקבלת חלון, והשאר שורה אחת */
  function party(nw){
    var rare = nw.list.filter(function(x){ return x.k !== 't'; }), t = nw.list.filter(function(x){ return x.k === 't'; }), k = Y.streak(DV, C.today());
    if (nw.done) { W.confetti(70); W.tone([523, 659, 784, 1047], .09); say(T('משימת היום הושלמה! 🔥 ' + (k === 1 ? 'יום ראשון ברצף' : k + ' ימים ברצף'), 'Today’s mission is done! 🔥 ' + k + (k === 1 ? ' day' : ' days'))); }
    else if (t.length) { W.confetti(40); say(t.length === 1 ? T('מדבקה חדשה: ', 'New sticker: ') + t[0].e + ' ' + nm2(t[0].id) : T(t.length + ' מדבקות חדשות: ', t.length + ' new stickers: ') + t.map(function(x){ return x.e; }).join(' ')); }
    if (rare.length) setTimeout(function(){ if (document.hidden || !H.el.offsetParent || document.getElementById('pl-modal')) return; var x = rare[0], R = x.k === 's' && region(x.id); W.confetti(90);
      W.modal('<div class="pl-prize">' + (R ? '🏆' : x.e) + '</div><h3>' + T('מדבקה נדירה!', 'A rare sticker!') + '</h3><p class="pl-sub">' + (R ? T('השלמת את כל הנושאים ב', 'You finished every topic in ') + nm(R) : T('למדת 5 ימים בשבוע אחד', 'You learned on 5 days in one week')) + '</p><button type="button" class="pl-btn" data-album>' + T('לאוסף שלי 🏅', 'My collection 🏅') + '</button> <button type="button" class="pl-btn pl-ghost" data-close>' + T('ממשיכים', 'Continue') + '</button>').querySelector('[data-album]').onclick = album; }, nw.done || t.length ? 2600 : 0);
  }

  function home(el){
    read(); var tags = d.R.map(function(r){ return '<button type="button" class="qh-tag" data-r="' + r.r + '" style="--c:' + r.col[1] + '" tabindex="-1"><span aria-hidden="true">' + r.icon + '</span>' + nm(r) + '</button>'; }).join('');
    el.innerHTML = '<section class="qh" aria-labelledby="qhT"><div class="qh-top"><h2 id="qhT">' + nm({n:d.name}) + '</h2><button type="button" class="qh-in">' + T('להיכנס לכוכב', 'Enter the planet') + ' 🔍</button></div>' +
      '<div class="qh-stage"><canvas class="wd-cv"></canvas><div class="qh-tags">' + tags + '</div><div class="qh-say" role="status" aria-live="polite"></div></div><div class="qh-trip"></div></section>';
    H = {el:el, asked:-1, on:false, queue:[], busy:0}; el.style.minHeight = ''; el.querySelector('.qh-in').onclick = function(){ open('all'); };
    el.querySelectorAll('.qh-tag').forEach(function(b){ b.onclick = function(){ open(+b.getAttribute('data-r')); }; });
    alive(); fresh(); setInterval(watch, 700);
  }
  function alive(){
    var cv = H.el.querySelector('canvas'), tags = [].slice.call(H.el.querySelectorAll('.qh-tag')), lazy = 0, still = 0; prep();
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', T('הכוכב של הכיתה. כל אזור הוא מקצוע וכל בניין הוא נושא', 'The class planet. Every land is a subject and every building is a topic'));
    try { H.p = window.PLANET(cv, {still:W.still, page:true, on:{land:function(r){ open(r); }, topic:function(id){ open('t:' + id); }, egg:function(){ open('pals'); }, frame:function(){
      if (++lazy%2) return; var w = cv.clientWidth, h = cv.clientHeight, L0 = []; H.p.turn(still++ < 60 ? 0 : .0011);
      tags.map(function(b, r){ return [H.p.spot(maps.cen[r], .3), b]; }).sort(function(a, b){ return b[0].f - a[0].f; }).forEach(function(x){ var s = x[0], b = x[1], bw = b._w || (b._w = b.offsetWidth), X = Math.max(bw/2 + 4, Math.min(w - bw/2 - 4, s.x)), Y = Math.max(20, Math.min(h - 20, s.y)), ok = s.ok && !L0.some(function(q){ return Math.abs(q[0] - X) < (q[2] + bw)/2 + 3 && Math.abs(q[1] - Y) < 37; });
        if (ok) L0.push([X, Y, bw]); b.style.transform = 'translate(' + (X - bw/2).toFixed(1) + 'px,' + (Y - 18).toFixed(1) + 'px)'; b.style.opacity = ok ? s.f : 0; b.style.pointerEvents = ok ? '' : 'none'; }); }}}); } catch (e) { H.p = null; }
    if (!H.p) { H.el.querySelector('.qh-stage').classList.add('qh-flat'); tags.forEach(function(b){ b.tabIndex = 0; }); }   /* אין תלת־ממד: המקצועות מופיעים כשורות של כפתורים */
    else { var h = new Date().getHours(); H.dark = h >= 19 || h < 6; H.p.night(H.dark); H.el.querySelector('.qh-stage').classList.toggle('wd-dark', H.dark); }
  }
  function say(t){ var b = H.el.querySelector('.qh-say'); b.textContent = t; b.classList.add('on'); clearTimeout(H.t); H.t = setTimeout(function(){ b.classList.remove('on'); }, 3600); }
  /* חזרו לדף הבית: בודקים מה גדל ואם הושלמה תחנה, ומראים את זה על הכוכב */
  function fresh(){
    read(); var nw = news(); H.asked = asked(); var adv = L.advance(Q, g, J, asked()), up = L.grown(Q, g, N), from; if (adv) { from = adv.stop; W.S.stop = 0; W.save(); } if (adv || up.length) keep(QK(), Q);
    if (H.p) { H.p.set(scene(from)); if (!adv && !up.length) H.p.go(maps.at[J.stops[Math.min(J.run.i, J.stops.length - 1)]], H.p.cam.h); }
    H.queue = up.slice(0, 3); var show = function(){
      var x = H.queue.shift(); if (x && H.p) { say(nm2(x.id) + ': ' + T(['', 'יש יסודות!', 'נבנו קירות!', 'נבנה גג!', 'קיבל כוכב זהב!'][x.to], STEP[x.to][1] + '!') + ' ' + STEP[x.to][2]); H.p.rise(x.id, x.from, function(){ W.tone([392, 523, 659, 784], .08); }); return setTimeout(show, 3300); }
      if (adv) { W.confetti(adv.end ? 80 : 40); W.tone(adv.end ? [523, 659, 784, 1047, 1319] : [523, 784], .1); say(adv.end ? L.kits(Q, g) ? T('המסע הושלם! קיבלת ערכת גשר', 'Trip complete! You got a bridge kit') : T('המסע הושלם!', 'Trip complete!') : T('תחנה הושלמה! ממשיכים לתחנה הבאה', 'Stop complete! On to the next one'));
        if (adv.end) { H.busy = 1; setTimeout(function(){ H.busy = 0; read(); if (H.p) { H.p.set(scene()); H.p.whole(); } card(); }, 4200); } else if (H.p) H.p.go(maps.at[J.stops[J.run.i]], H.p.cam.h); }
      else if (H.p && up.length) H.p.whole();
      if (nw.done || nw.list.length) setTimeout(function(){ party(nw); }, adv ? adv.end ? 4400 : 3000 : 300); }; show(); if (!(adv && adv.end)) card(); else H.el.querySelector('.qh-trip').innerHTML = '<p class="qh-done">🎉 ' + T('המסע הושלם!', 'Trip complete!') + '</p>';
  }
  function nm2(id){ var t = L.find(g, id); return T(t.n[0], t.n[1]); }
  function card(){ var c = H.el.querySelector('.qh-trip'); days(); c.innerHTML = dayHTML() + seasonHTML() + tripHTML(); wire(c); }
  function watch(){ var on = !!H.el.offsetParent && !document.hidden && !document.getElementById('pl-modal'); if (on && !H.on && H.asked !== asked() && !H.busy) fresh(); if (on && H.asked !== asked() && !H.busy) fresh(); H.on = on; }

  /* ---------- מסך מלא ---------- */
  function load(){ try { D = clean(JSON.parse(saved(KEY()) || (W.S.old === 2 && saved('worldV1')) || '{}')); } catch (e) { D = clean(); } }
  function store(){ keep(KEY(), D); }
  function has(e){ return W.S.stickers.indexOf(e) >= 0; }
  function page(id){ return W.PAGES.filter(function(p){ return p.id === id; })[0]; }
  function pageOf(e){ return W.PAGES.filter(function(p){ return p.e.indexOf(e) >= 0; })[0]; }
  function name(p){ return T(p.n, p.en); }
  function got(p){ return 8 - W.missing(p, W.S.stickers).length; }
  function q(s){ return M.querySelector(s); }
  function goal(){ return W.goalPage(W.S.stickers, W.S.goal); }
  function toast(t){ var b = q('.wd-toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ b.classList.remove('on'); }, 3000); }
  function left(){ return Math.max(1, W.MISSION - (W.S.mission || 0)); }

  /* id: 'all' הכוכב השלם · מספר = מקצוע · 't:נושא' · 'pals' או שם אזור מדבקות = החברים. fresh = מדבקה שבוקעת עכשיו */
  function open(id, hatch){
    read(); sel = ''; calling = false; if (P) P.stop(); P = null; hush(); if (hatch && !has(hatch)) hatch = '';
    var h = new Date().getHours(); night = h >= 19 || h < 6; topic = ''; cur = page(id) ? id : hatch ? pageOf(hatch).id : ''; view = id === 'build' ? 'build' : cur || id === 'pals' ? 'pals' : typeof id === 'number' ? id : 'all';
    if (/^t:/.test(id) && L.find(g, id.slice(2))) { topic = id.slice(2); view = L.find(g, topic).r; } if (view === 'pals' && !cur) cur = (goal() || W.PAGES[0]).id;
    M = W.modal('<div class="wd-top"><h3>' + nm({n:d.name}) + '</h3><button type="button" class="pl-x wd-x" data-close>✕</button></div><div class="wd-tabs"></div>' +
      '<div class="wd-stage"><canvas class="wd-cv" tabindex="0"></canvas><div class="wd-side"><button type="button" class="wd-b wd-night"></button><button type="button" class="wd-b wd-song" hidden></button></div><div class="wd-sel" hidden></div></div>' +
      '<div class="wd-line"><div class="wd-grow"></div><div class="wd-toast" role="status" aria-live="polite"></div></div><div class="wd-learn"></div>' +
      '<div class="wd-pals"><div class="wd-lands"></div><div class="wd-tray"></div><div class="wd-next"></div><div class="wd-meets"></div></div>', 'wd');
    q('.wd-x').setAttribute('aria-label', T('סגירה', 'Close')); prep();
    var cv = q('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', T('הכוכב בתלת־ממד. חצים מסובבים, פלוס ומינוס מקרבים ומרחיקים', 'The planet in 3D. Arrows turn it, plus and minus zoom'));
    try { P = window.PLANET(cv, {still:W.still, on:{tap:tapped, egg:function(){ if (view !== 'pals') tab('pals'); eggy(); }, move:moved, meet:meet, pair:function(a, b){ return !!pair(a, b); }, topic:function(t){ pickTopic(t); }, land:function(r){ if (view !== r || topic) tab(r); }}}); } catch (e) { P = null; }
    if (!P) { cv.remove(); q('.wd-stage').insertAdjacentHTML('beforeend', '<p class="wd-flat">' + T('המכשיר הזה לא מצליח לצייר את הכוכב. הכול שמור, ואפשר לראות אותו כאן למטה.', 'This device cannot draw the planet. Everything is saved, and you can see it below.') + '</p>'); }
    var nb = q('.wd-night'), dark = function(){ nb.textContent = night ? '☀️' : '🌙'; nb.setAttribute('aria-label', night ? T('להפוך ליום', 'Make it day') : T('להפוך ללילה', 'Make it night')); q('.wd-stage').classList.toggle('wd-dark', night); if (P) P.night(night); };
    nb.onclick = function(){ night = !night; dark(); }; dark();
    q('.wd-song').onclick = function(){ if (song) hush(); else play(); label(); };
    if (view === 'build' && !L.kits(Q, g)) view = 'all'; draw(); if (P && !hatch) fly();
    if (hatch && P) { toast(T('משהו בוקע...', 'Something is hatching...')); P.hatch(hatch, function(){ W.confetti(60); W.tone([523, 659, 784, 1047], .09); choose(hatch); toast(T('נולד בכוכב שלך!', 'Born on your planet!')); full(); }); }
    else if (view === 'all') toast(T('כל אזור הוא מקצוע, וכל בניין הוא נושא. לוחצים על אחד מהם', 'Every land is a subject, every building is a topic. Tap one'));
  }
  function fly(){ if (!P) return; if (topic) P.go(maps.at[topic], 1.15); else if (typeof view === 'number') P.look(view, 1.75); else if (view === 'pals') P.go(maps.egg, 1.9); else P.whole(); }
  function tab(v){ if (BR) { BR.stop(); BR = null; } q('.pl-card').classList.remove('wd-brg'); view = v; topic = ''; sel = ''; calling = false; if (v === 'pals' && !cur) cur = (goal() || W.PAGES[0]).id; if (P) P.pick(''); bar(); draw(); fly(); q('.pl-card').scrollTop = 0; }
  function pickTopic(id){ var t = L.find(g, id), s = N.t[id].s; view = t.r; topic = id; sel = ''; calling = false; bar(); draw(); fly(); W.tone(s === 4 ? [523, 659, 784, 1047] : [440 + s*60], .09); if (s === 4) W.confetti(30); }
  /* אזור מדבקות שהתמלא עכשיו: חוגגים פעם אחת */
  function full(){
    var p = page(cur), k = 'full-' + cur; if (!p || got(p) < 8 || D.found[k]) return;
    D.found[k] = 1; store(); W.confetti(70); W.tone([392, 523, 659, 784, 1047], .1); toast(T('כל החברים מהמשפחה הזאת הגיעו!', 'Everyone from this family is here!'));
  }
  function sync(){ if (P) P.set(scene()); }
  function draw(){
    sync(); var tb = function(v, icon, t, w){ return '<button type="button" class="wd-tab" data-tab="' + v + '" aria-pressed="' + (String(v) === String(view)) + '"><span>' + icon + '</span><small>' + t + '</small><i class="wd-dots"><i style="width:' + w + '%"></i></i></button>'; }, sum = N.r.reduce(function(a, b){ return a + b; }, 0)/N.r.length;
    q('.wd-tabs').innerHTML = tb('all', '🌍', T('הכול', 'All'), sum*100) + d.R.map(function(r){ return tb(r.r, r.icon, nm(r), N.r[r.r]*100); }).join('') + tb('pals', '🥚', T('החברים שלי', 'My friends'), W.S.stickers.length/.64);
    M.querySelectorAll('[data-tab]').forEach(function(b){ b.onclick = function(){ var v = b.getAttribute('data-tab'); tab(/^\d+$/.test(v) ? +v : v); }; });
    var on = q('.wd-tab[aria-pressed=true]'), row = q('.wd-tabs'); if (on) row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth)/2;
    var pals = view === 'pals'; q('.wd-pals').hidden = !pals; q('.wd-learn').hidden = pals; label(); if (pals) { lands(); tray(); hints(); next(); } else if (view === 'build') choosing(); else study();
  }
  function lands(){ q('.wd-lands').innerHTML = W.PAGES.map(function(x){ return '<button type="button" class="wd-land" data-page="' + x.id + '" aria-pressed="' + (x.id === cur) + '">' + name(x) + ' <bdi>' + got(x) + '/8</bdi></button>'; }).join(''); M.querySelectorAll('[data-page]').forEach(function(b){ b.onclick = function(){ cur = b.getAttribute('data-page'); draw(); }; }); }

  /* ---------- בונים גשר ---------- */
  var BR = null, STYLE = [['arch', 'קשת אבן', 'Stone arch'], ['hang', 'גשר תלוי', 'Suspension'], ['wood', 'גשר עץ', 'Wood']];
  function choosing(){
    var el = q('.wd-learn'), S = L.sites(Q, g, near), pick = S[0], style = STYLE[L.built(Q, g)%3][0]; q('.wd-grow').innerHTML = '<b>' + T('לאן בונים את הגשר?', 'Where will the bridge go?') + '</b>';
    var paint = function(){
      el.innerHTML = '<div class="wd-list wd-sites" role="group">' + S.map(function(x, i){ return '<button type="button" class="wd-row" data-s="' + i + '" aria-pressed="' + (x === pick) + '" style="--c:' + x.to.col[1] + '"><span aria-hidden="true">' + x.to.icon + '</span><b>' + nm(x.to) + '</b></button>'; }).join('') + '</div>' +
        '<div class="wd-kinds" role="group">' + STYLE.map(function(x){ return '<button type="button" class="wd-land" data-k="' + x[0] + '" aria-pressed="' + (x[0] === style) + '">' + T(x[1], x[2]) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="qh-go" data-go><span aria-hidden="true">🌉</span><b>' + T('בונים אל ', 'Build to ') + nm(pick.to) + '</b><span aria-hidden="true">▶</span></button>';
      el.querySelectorAll('[data-s]').forEach(function(b){ b.onclick = function(){ pick = S[+b.getAttribute('data-s')]; paint(); show(); }; }); el.querySelectorAll('[data-k]').forEach(function(b){ b.onclick = function(){ style = b.getAttribute('data-k'); paint(); show(); }; });
      el.querySelector('[data-go]').onclick = function(){ work(pick, style); };
    }, show = function(){ if (!P) return; var s = scene(); s.spans = s.spans.concat([{a:maps.cen[pick.from.r], b:maps.cen[pick.to.r], k:style}]); P.set(s); var a = maps.cen[pick.from.r], b = maps.cen[pick.to.r], m = a.map(function(v, i){ return v + b[i]; }), l = Math.hypot(m[0], m[1], m[2]); P.go(m.map(function(v){ return v/l; }), 2.3); };
    paint(); setTimeout(show, 50);
  }
  /* העבודה עצמה: שלושה חלקים של חישוב. סוגרים באמצע? הערכה נשארת */
  function work(x, style){
    var el = q('.wd-learn'), n = L.built(Q, g); q('.pl-card').classList.add('wd-brg'); q('.wd-grow').innerHTML = ''; q('.pl-card').scrollTop = 0; el.innerHTML = '<button type="button" class="wd-land wd-quit">' + T('לבחור מקום אחר', 'Choose another place') + '</button><div class="br"></div>'; q('.wd-quit').onclick = function(){ tab('build'); };
    BR = window.BRIDGE.play(el.querySelector('.br'), {g:g, lvl:Math.floor(n/(d.R.length - 1)*5), style:style, who:d.who, colA:x.from.col[1], colB:x.to.col[1], iconA:x.from.icon, iconB:x.to.icon, T:T, tone:W.tone, still:W.still, night:night, done:function(stars){
      read(); L.mine(Q, g).br[x.to.id] = {f:x.from.id, k:style, s:stars}; keep(QK(), Q); if (H) H.asked = -1; tab('all'); W.confetti(80); W.tone([392, 523, 659, 784, 1047], .1);
      if (P) { var a = maps.cen[x.from.r], b = maps.cen[x.to.r], m = a.map(function(v, i){ return v + b[i]; }), l = Math.hypot(m[0], m[1], m[2]); P.go(m.map(function(v){ return v/l; }), 2.1); }
      toast(L.built(Q, g) === d.R.length - 1 ? T('כל המקצועות מחוברים! הכוכב שלך שלם', 'Every subject is connected! Your planet is whole') : T('רמה ' + (n + 2) + '! ' + x.to.n[0] + ' מחובר לכוכב', 'Level ' + (n + 2) + '! ' + x.to.n[1] + ' is connected') + (stars === 3 ? T(' ובלי טעויות: ' + d.gift[0], ', with no mistakes: ' + d.gift[1]) : ''));
    }});
  }

  /* ---------- מקצוע ונושא ---------- */
  function study(){
    var el = q('.wd-learn'), grow = q('.wd-grow'), R = d.R[view], n, t, x;
    if (!R) { n = perfect(); grow.innerHTML = '<b><bdi>' + N.done + '/' + N.all + '</bdi></b> ' + T('בניינים שלמים', 'buildings complete') + (n ? ' · <b>' + n + '</b> ' + T(d.gifts[0], d.gifts[1]) : '');
      el.innerHTML = '<div class="qh-trip">' + tripHTML() + '</div><div class="wd-list">' + d.R.map(function(r){ return '<button type="button" class="wd-row" data-r="' + r.r + '" style="--c:' + r.col[1] + '"><span aria-hidden="true">' + r.icon + '</span><b>' + nm(r) + '</b><i class="wd-dots"><i style="width:' + N.r[r.r]*100 + '%"></i></i></button>'; }).join('') + '</div>';
      el.querySelectorAll('[data-r]').forEach(function(b){ b.onclick = function(){ tab(+b.getAttribute('data-r')); }; }); wire(el); return; }
    if (!topic) {
      var roof = R.t.filter(function(t){ return N.t[t.id].s >= 3; }).length, stars = R.t.filter(function(t){ return N.t[t.id].s === 4; }).length, half = Math.ceil(R.t.length/2);
      grow.innerHTML = '<b>' + nm(R) + ':</b> ' + (!L.linked(Q, g)[R.id] ? T('האזור עוד לא מחובר. אפשר ללמוד כאן כבר עכשיו', 'Not connected yet, but you can already learn here') : !N.r[view] ? T('מתחילים נושא אחד, והאזור מתעורר לחיים', 'Start one topic and this land wakes up') : roof < half ? T('המשימה: גג על ' + half + ' בניינים. יש ' + roof, 'Goal: a roof on ' + half + ' buildings. You have ' + roof) : stars < R.t.length ? T('המשימה: כוכב זהב על כל בניין. יש ' + stars + ' מתוך ' + R.t.length, 'Goal: a gold star on every building. ' + stars + ' of ' + R.t.length) : T('הכול נבנה! מעל האזור יש קשת', 'All built! There is a rainbow above it'));
      el.innerHTML = '<div class="wd-list">' + R.t.map(function(t){ var s = N.t[t.id].s; return '<button type="button" class="wd-row wd-top1" data-t="' + t.id + '" style="--c:' + R.col[1] + '"><span aria-hidden="true">' + STEP[s][2] + '</span><b>' + nm(t) + '</b>' + meter(s) + '</button>'; }).join('') + '</div>';
      el.querySelectorAll('[data-t]').forEach(function(b){ b.onclick = function(){ pickTopic(b.getAttribute('data-t')); }; }); return; }
    t = L.find(g, topic); x = N.t[topic]; var to = [0, .3, .6, 1, 1], lo = [0, 0, .3, .6, 1][x.s], hi = to[x.s] || .01, pc = x.s === 4 ? 100 : x.s ? Math.max(6, Math.round((x.k - lo)/(hi - lo)*100)) : 0, up = STEP[Math.min(4, x.s + 1)];
    grow.innerHTML = '<b>' + nm(t) + '</b> · ' + nm(R);
    el.innerHTML = '<ol class="wd-steps">' + STEP.slice(1).map(function(s, i){ return '<li class="' + (x.s > i ? 'ok' : x.s === i ? 'now' : '') + '"><span aria-hidden="true">' + s[2] + '</span><small>' + T(s[0], s[1]) + '</small></li>'; }).join('') + '</ol>' +
      '<p class="wd-say">' + (x.s === 4 ? T('הבניין שלם! לוחצים עליו והוא חוגג', 'This building is complete! Tap it and it celebrates') : T('לומדים, ונבנה כאן: ', 'Learn, and here comes: ') + T(up[0], up[1])) + '</p><i class="wd-dots wd-big"><i style="width:' + pc + '%"></i></i>' +
      '<button type="button" class="qh-go" data-learn="' + t.id + '"><span aria-hidden="true">' + STEP[Math.min(4, x.s + 1)][2] + '</span><b>' + (x.s === 4 ? T('חוזרים על ', 'Review ') : T('לומדים ', 'Learn ')) + nm(t) + '</b><span aria-hidden="true">▶</span></button><button type="button" class="pl-btn pl-ghost wd-back">' + T('לכל הנושאים ב', 'All topics in ') + nm(R) + '</button>';
    wire(el); q('.wd-back').onclick = function(){ tab(view); };
  }

  /* ---------- דמויות ---------- */
  function sound(e){ var p = pageOf(e), i = p.e.indexOf(e), sc = [523, 587, 659, 784, 880, 1047, 1175, 1319]; if (p.id === 'music') W.tone([sc[i], sc[(i + 2)%8], sc[(i + 4)%8]], .12); else W.tone([sc[i]], .1); }
  function tapped(e){ if (e && view !== 'pals') { view = 'pals'; topic = ''; cur = pageOf(e).id; sel = e; draw(); } if (calling && e && e !== sel) return invite(e); sel = e; calling = false; if (e) sound(e); bar(); marks(); }
  function choose(e){ if (P) P.focus(e); if (view !== 'pals') { view = 'pals'; draw(); } tapped(e); }
  function moved(e, p){ D.put.planet[e] = pack(p); store(); if (sel !== e || view !== 'pals') tapped(e); }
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
    var c = MEET.filter(function(m){ return D.found[m.id]; }).length, list = MEET.filter(function(m){ return m.w === cur; });
    q('.wd-meets').innerHTML = '<h4>' + T('מפגשים סודיים', 'Secret meetings') + ' <small><bdi>' + c + '/' + MEET.length + '</bdi></small></h4>' + list.map(function(m){
      var f = D.found[m.id], miss = [m.a, m.b].filter(function(e){ return !has(e); });
      var face = function(e){ return f || (young() && has(e)) ? '<span>' + e + '</span>' : young() ? '<span class="wd-sil">' + e + '</span>' : '<span class="wd-q">?</span>'; };
      var from = miss.length && miss.map(pageOf).filter(function(x, i, l){ return l.indexOf(x) === i; }).map(name).join(T(' ו', ' and '));
      return '<div class="wd-m' + (f ? ' wd-ok' : '') + '"><div class="wd-pair" aria-hidden="true">' + face(m.a) + face(m.b) + '</div><p><b>' + (f ? T(m.n[0], m.n[1]) + ' ' + m.r : T(m.h[0], m.h[1])) + '</b>' +
        (f ? '' : '<small>' + (miss.length ? T('חסר חבר ממשפחת: ', 'Missing a friend from: ') + from : T('יש לך את שתיהן! מפגישים ביניהן', 'You have both! Bring them together')) + '</small>') + '</p></div>';
    }).join('');
  }

  /* ---------- הביצה והצעד הבא ---------- */
  function eggText(){ var n = left(); if (!goal()) return T('כל 64 המדבקות גרות בכוכב שלך!', 'All 64 stickers live on your planet!');
    return n === 1 ? T('עוד שאלה אחת והביצה בוקעת!', 'One more question and the egg hatches!') : T('עוד ' + n + ' שאלות והביצה בוקעת', n + ' more questions and the egg hatches'); }
  function eggy(){ W.tone([330, 392], .08, 'sine'); toast(eggText()); }
  function next(){
    var e = goal(), p = page(cur), other = e && p && e !== p && got(p) < 8, x = q('.wd-next');
    q('.wd-grow').innerHTML = '<b><bdi>' + W.S.stickers.length + '/64</bdi></b> ' + eggText();
    x.innerHTML = other ? '<button type="button" class="pl-btn pl-ghost" data-goal>' + T('שהביצה תביא חבר מכאן: ', 'Hatch the next one from: ') + name(p) + ' 🥚</button>' : e === p && p ? '<p>' + T('הביצה הבאה היא מכאן: ', 'The next egg is from: ') + name(p) + '</p>' : '';
    var b = x.querySelector('[data-goal]'); if (b) b.onclick = function(){ W.S.goal = cur; W.save(); draw(); if (P) P.go(maps.egg, 1.6); toast(eggText()); };
  }

  /* ---------- השיר של הכוכב ---------- */
  function band(){ return Object.keys(SONG).filter(has); }
  function label(){ var b = q('.wd-song'), n = band().length; b.hidden = !n || view !== 'pals'; b.textContent = song ? '⏸️' : '🎵'; b.setAttribute('aria-label', song ? T('לעצור את השיר', 'Stop the song') : T('השיר של הכוכב', 'The planet song')); }
  function hush(){ if (song) clearInterval(song.id); song = null; if (P) P.beat(0); }
  function play(){
    if (W.muted()) { toast(T('הצלילים כבויים. מפעילים אותם באלבום', 'Sounds are off. Turn them on in the album')); return; }
    var ac = W.ctx(); if (!ac) return; if (ac.resume) ac.resume(); var B = band(), S = .19, at = ac.currentTime + .08, i = 0;
    var tick = function(){ if (!M.isConnected || document.hidden) { hush(); if (M.isConnected) label(); return; }
      while (at < ac.currentTime + .4) { B.forEach(function(e){ note(ac, SONG[e], SONG[e].s.split(' ')[i%32], at); }); at += S; i++; } };
    song = {id:setInterval(tick, 120)}; tick(); if (P) P.beat(1);
    toast(B.length === 8 ? T('כל התזמורת מנגנת!', 'The whole band is playing!') : T(B.length + ' כלים מנגנים. כל כלי נוסף מוסיף קול לשיר', B.length + ' playing. Every new instrument adds to the song'));
  }
  function note(ac, t, c, at){
    if (c === '.') return; var g = ac.createGain(); g.connect(ac.destination);
    if (t.w === 'drum') { var o = ac.createOscillator(), f = [130, 320, 900][+c], d = [.16, .1, .035][+c]; o.type = c === '0' ? 'sine' : 'square'; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f*.35, at + d); g.gain.setValueAtTime([.22, .06, .02][+c], at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); o.start(at); o.stop(at + d + .02); return; }
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(t.v, at + Math.min(.04, t.d/4)); g.gain.exponentialRampToValueAtTime(.0001, at + t.d);
    var lo = ac.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 1900; lo.connect(g);
    c.split(',').forEach(function(n){ var o = ac.createOscillator(); o.type = t.w; o.frequency.value = 65.41*Math.pow(2, t.o + n/12); o.connect(lo); o.start(at); o.stop(at + t.d + .02); });
  }
  window.PlayWorld = {open:open, home:home, album:album, _h:function(){ return H; }, _b:function(){ return BR; }, _go:learn, grade:g, rules:rules, _p:function(){ return P; }};
})(this);
