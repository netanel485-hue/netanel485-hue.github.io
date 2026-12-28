/* אנגלית לכל הכיתות: המסכים (25/12/2026). התוכן: content.js. הכללים (חזרות, שלבים, קפיצת רמה): rules.js.
   הכתובת: english/?g=4 (מספר הכיתה). ההתקדמות נשמרת לכל כיתה בנפרד: engV1_g4.
   המסלול אחד, והעולם לפי גיל: איים עם מילים חיות (א׳-ב׳), דרכון (ג׳-ד׳), הודעות מחברים בעולם (ה׳-ו׳).
   הקול: הקראה של המכשיר. ההקלטה להשוואה נשארת בזיכרון הדף ונמחקת מיד, ולא נשלחת לשום מקום.
   בדיקת ההגייה (speak.js) כבויה עד שהורה מפעיל אותה. */
(function () {
  'use strict';
  var U = ENG.UNITS, LV = ENG.LEVELS, R = ENGR, SP = window.ENGS, root = document.getElementById('app');
  var GN = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳'];
  var G = +(/[?&]g=([1-6])/.exec(location.search) || [])[1] || 0;
  if (!G) { try { G = +(/^g([1-6])$/.exec(localStorage.getItem('home-grade') || '') || [])[1] || 0; } catch (e) { } }
  if (!G) G = 3;
  var KEY = 'engV1_g' + G, B = R.band(G), S = read(), V = null, sel = 0;
  document.body.setAttribute('data-band', B);
  document.title = 'אנגלית, כיתה ' + GN[G];

  function read() { var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { } if (!raw) return R.fresh(G); var s = R.load(raw); if (!s.start) s.start = (G - 1) * 6 + 1; return s; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function en(s, tag) { return '<' + (tag || 'span') + ' lang="en">' + esc(s) + '</' + (tag || 'span') + '>'; }
  function $(s) { return root.querySelector(s); }
  function paint(h) { root.innerHTML = '<div class="en">' + h + '</div>'; try { scrollTo(0, 0); } catch (e) { } }

  /* ---------- קול ---------- */
  var synth = window.speechSynthesis, voice = null, heb = null, tok = 0, primed = false;
  function pick() {
    if (!synth) return; var vs = (synth.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    function score(v) { return (/en[-_]US/i.test(v.lang) ? 4 : /en[-_](GB|CA|AU)/i.test(v.lang) ? 2 : 0) + (/natural|premium|enhanced|google|samantha|ava|allison/i.test(v.name) ? 3 : 0) - (/compact|eloquence|albert|zarvox|bad news|bells|whisper|novelty|fred|junior|ralph/i.test(v.name) ? 5 : 0); }
    vs.sort(function (a, b) { return score(b) - score(a); }); voice = vs[0] || null; heb = (synth.getVoices() || []).filter(function (v) { return /^(he|iw)[-_]/i.test(v.lang); })[0] || null;
  }
  if (synth) { pick(); try { synth.addEventListener('voiceschanged', pick); } catch (e) { synth.onvoiceschanged = pick; } }
  /* מכשיר בלי קול באנגלית: מציגים את המילה הכתובה, כדי שאפשר יהיה להקריא במקומו */
  function mute() { return !synth || (synth.getVoices().length > 0 && !voice); }
  /* אייפון במצב שקט משתיק קול של אתרים. 'playback' מבקש להשמיע בכל זאת (iOS 17 ומעלה); בזמן הקלטה חוזרים ל-'auto' כדי לא לחסום את המיקרופון */
  function session(t) { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) { } }
  var HEAR = '<ul><li><b>אייפון או אייפד:</b> מבטלים את מצב השקט (המתג או הכפתור בצד, או סמל הפעמון במרכז הבקרה).</li><li>מגבירים את עוצמת הקול בזמן שהמילה מושמעת.</li><li>בודקים שהמכשיר לא מחובר לאוזניות או לרמקול אחר.</li><li>נפתח מתוך וואטסאפ? פותחים את הקישור בספארי או בכרום.</li><li><b>אנדרואיד:</b> בהגדרות, "המרת טקסט לדיבור", בודקים שמותקן קול באנגלית.</li></ul>';
  function silent() { var m = $('main.q'); if (m && !$('.nosnd')) m.insertAdjacentHTML('beforeend', '<div class="warn nosnd" role="status"><b>🔇 לא שומעים?</b>' + HEAR + '</div>'); }
  function say(t, slow, then) {
    var my = ++tok, b = $('.ear'); if (!t || !synth) { if (then) then(); return; }
    try {
      if (!(rec && rec.state === 'recording')) session('playback'); synth.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = voice ? voice.lang : 'en-US'; if (voice) u.voice = voice;
      u.rate = slow ? .5 : G <= 2 ? .75 : G <= 4 ? .82 : .92;
      var began = false; u.onstart = function () { began = true; }; setTimeout(function () { if (my === tok && !began) silent(); }, 4000);
      u.onend = u.onerror = function (e) { began = began || !(e && e.type === 'error'); if (my !== tok) return; if (b) b.classList.remove('on'); if (then) { var f = then; then = null; f(); } };
      if (b) b.classList.add('on'); setTimeout(function () { if (my === tok) synth.speak(u); }, 40);
    } catch (e) { silent(); }
  }
  function hush() { tok++; try { synth && synth.cancel(); } catch (e) { } }
  document.addEventListener('pointerdown', function () { if (primed || !synth) return; primed = true; try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { } }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hush(); if (SP) SP.stop(); } });

  /* ---------- דף הבית ---------- */
  var STEP = ['מכירים מילים', 'מתרגלים', 'משתמשים באנגלית'];
  var CITY = [['לונדון', '🎡'], ['ניו יורק', '🗽'], ['סידני', '🦘'], ['טורונטו', '🍁'], ['דבלין', '☘️'], ['קייפטאון', '🐧']], INK = ['#1D5FA8', '#B3382E', '#2E7D4F', '#7C3AED', '#0B7285', '#A8500A'];
  var PAL = [['Emma', '👩‍🦰'], ['Jake', '🧑‍🎤'], ['Mia', '👩🏽'], ['Liam', '🧑‍🦱'], ['Zoe', '👧🏻'], ['Omar', '👨🏾']];
  function home() {
    hush(); V = null; var today = R.day(), c = R.current(S), L = R.levelNow(S); if (!sel) sel = L;
    var u = c >= 0 ? U[c] : null, d = R.due(S, today).length, x = u ? R.unitOf(S, u) : null, h;
    h = '<header class="top"><a class="ib grades-btn" href="../" aria-label="כיתות: חזרה לבחירת כיתה"><span aria-hidden="true">🏫</span><b>כיתות</b></a><h1>אנגלית<small>כיתה ' + GN[G] + '</small></h1></header>';
    if (mute()) h += '<p class="warn">🔇 לא נמצא קול באנגלית במכשיר הזה. המילים יופיעו כתובות, ואפשר להקריא אותן במקומו.</p>';
    if (u) h += '<section class="card nextc"><span class="em" aria-hidden="true">' + u.e + '</span><b>' + esc(u.n) + '</b><small>' + STEP[Math.min(2, x.s)] + '</small><div class="steps" role="img" aria-label="שלב ' + (Math.min(2, x.s) + 1) + ' מתוך 3">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < x.s ? 'on' : '') + '"></i>'; }).join('') + '</div><button type="button" class="btn" data-a="go" data-i="' + c + '">▶ ' + (Object.keys(S.w).length ? 'ממשיכים' : 'מתחילים') + '</button></section>';
    else h += '<section class="card ctr"><div class="big">🏆</div><h2>סיימתם את כל המסלול!</h2></section>';
    if (u) h += '<button type="button" class="btn gh" data-a="talk" data-i="' + c + '">🎤 תרגול דיבור</button>';
    if (d >= 5) h += '<button type="button" class="btn gh" data-a="rev">🔁 חזרה קצרה על מילים שלמדנו</button>';
    if (!S.placed && G >= 3 && !Object.keys(S.w).length) h += '<button type="button" class="btn gh" data-a="place">🎯 לא בטוחים באיזו רמה? בודקים בשתי דקות</button>';
    h += '<nav class="lv" aria-label="רמות">'; for (var i = 1; i <= 7; i++) h += '<button type="button" data-a="lv" data-i="' + i + '" class="' + (i === sel ? 'sel ' : '') + (i < L ? 'done ' : '') + (i === L ? 'now' : '') + '" aria-label="רמה ' + i + ', ' + LV[i].n + '"' + (i === sel ? ' aria-current="true"' : '') + '>' + i + '</button>'; h += '</nav>';
    h += '<div class="lvh">' + LV[sel].e + ' ' + LV[sel].n + ' <small>רמה ' + sel + '</small></div>';
    if (sel > L) h += '<button type="button" class="btn" style="margin:0 0 14px" data-a="jump" data-i="' + sel + '">🚀 מבחן קפיצה לרמה ' + sel + '</button>';
    h += '<div class="' + { a: 'isls', b: 'pass', c: 'inbox' }[B] + '">' + U.filter(function (y) { return y.L === sel; }).map(function (y, k) { return tile(y, k, c); }).join('') + '</div>';
    if (G === 1) h += '<a class="btn gh" style="text-align:center;text-decoration:none" href="../adi-english-game/">🔤 עוד משחק: האותיות הראשונות</a>';
    if (G === 4) h += '<a class="btn gh" style="text-align:center;text-decoration:none" href="../grade4-learning/">🎒 אנגלית לפי ספר הלימוד</a>';
    if (G === 6) h += '<a class="btn gh" style="text-align:center;text-decoration:none" href="../grade6-learning/">🎒 אנגלית לפי ספר הלימוד</a>';
    paint(h + '<details class="par nosnd"><summary>🔇 לא שומעים?</summary><div><button type="button" class="btn gh" data-a="say" data-t="Hello! How are you?">🔊 בדיקת קול</button>' + HEAR + '</div></details>' + parents());
  }
  function tile(u, k, c) {
    var x = S.u[u.id] || { s: 0 }, dn = R.done(S, u), open = R.isOpen(S, u.i), now = u.i === c, cls = dn ? 'done' : now ? 'now' : open ? '' : 'off', at = ' data-a="go" data-i="' + u.i + '"';
    if (B === 'a') return '<section class="isl ' + cls + '"><button type="button" class="go"' + at + '>' + (dn ? '⭐' : now ? '▶' : open ? '' : '🔒') + ' ' + esc(u.n) + '</button><div class="ws">' + u.w.map(function (w) { var on = x.j > 0 || S.w[w.en] && S.w[w.en].b > 0; return '<button type="button" class="wb" data-a="hop" data-w="' + esc(w.en) + '"' + (on ? ' aria-label="' + esc(w.en) + '"' : ' disabled aria-label="עוד לא למדנו"') + '>' + (w.e || '💬') + '</button>'; }).join('') + '</div></section>';
    if (B === 'b') { var ct = CITY[(k + u.L) % 6], dt = x.t ? new Date(x.t * 864e5) : null; return '<button type="button" class="stamp ' + cls + '"' + at + ' style="--k:' + INK[(k + u.L) % 6] + ';--r:' + [-9, 7, -5, 10, -12, 5][k] + 'deg"><span class="rg"><span aria-hidden="true">' + (dn ? ct[1] : u.e) + '</span><small>' + ct[0] + '</small>' + (dn && dt ? '<small>' + dt.getUTCDate() + '.' + (dt.getUTCMonth() + 1) + '</small>' : '') + '</span><b>' + esc(u.n) + '</b><em>' + (dn ? '✓ יש חותמת' : now ? 'התחנה שלכם' : open ? '' : '🔒') + '</em></button>'; }
    var p = PAL[(k + u.L) % 6], pv = u.d ? u.d[0].split('|')[0] : u.w.slice(0, 4).map(function (w) { return w.en; }).join(', ');
    return '<button type="button" class="msg ' + cls + '"' + at + '><span class="av" aria-hidden="true">' + p[1] + '</span><span><b>' + p[0] + '</b> · ' + esc(u.n) + '</span><span class="st">' + (dn ? '✓✓' : now ? 'חדש' : open ? '' : '🔒') + '</span><span class="pv" lang="en">' + esc(pv) + '</span></button>';
  }
  function parents() {
    var today = R.day(), wk = 0, days = 0; Object.keys(S.days).forEach(function (d) { if (today - d < 7) { wk += S.days[d]; days++; } });
    var hard = Object.keys(S.w).filter(function (k) { return S.w[k].x > 1 && S.w[k].b < 3; }).sort(function (a, b) { return S.w[b].x - S.w[a].x; }).slice(0, 6), L = R.levelNow(S);
    return '<details class="par pr"><summary>👪 להורים</summary><div><div class="stat"><div><b>' + R.known(S) + '</b>מילים מוכרות</div><div><b>' + L + '</b>רמה מתוך 7</div><div><b>' + days + '</b>ימי תרגול השבוע</div></div>'
      + (hard.length ? '<h3>מילים שכדאי לחזק</h3><p lang="en">' + hard.map(esc).join(', ') + '</p>' : '')
      + '<h3>איך זה עובד</h3><ul><li>קודם שומעים ומדברים, אחר כך קוראים, ובסוף כותבים.</li><li>כל מילה חוזרת אחרי יום, 3 ימים, שבוע, שבועיים וחודש.</li><li>רמות 1 עד 6 מתאימות לכיתות א׳ עד ו׳. מי שמצליח מקבל הצעה למבחן קפיצה, גם אל מעבר לכיתה. רמה 7 מיועדת למי שסיים את החומר של ו׳.</li><li>עדיף עשר דקות ביום על שעה פעם בשבוע.</li></ul>'
      + '<h3>מדברים על זה ביחד</h3><p>בסוף סבב כדאי לשאול: <span lang="en">What is it? What color is it? Do you like it?</span></p>'
      + '<h3>שינוי הרמה</h3><p><select data-lvl aria-label="בחירת רמה">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<option value="' + i + '"' + (i === L ? ' selected' : '') + '>רמה ' + i + ': ' + LV[i].n + '</option>'; }).join('') + '</select></p><button type="button" class="btn gh" data-a="place">🎯 בדיקת רמה</button>' + micPar() + '<p class="note">שינוי הרמה לא מוחק מילים שנלמדו. ההתקדמות נשמרת לכל כיתה בנפרד.</p></div></details>';
  }

  /* ---------- סבב ---------- */
  function begin(mode, items, o) { o = o || {}; V = { mode: mode, items: items, i: 0, right: 0, total: 0, u: o.u, level: o.level, dir: o.dir || 0, again: {}, chat: [] }; show(); }
  function unitScreen(i) {
    var u = U[i], open = R.isOpen(S, i), dn = R.done(S, u);
    if (open && !dn && !(S.u[u.id] && S.u[u.id].s) && i === R.current(S) && !Object.keys(S.w).length) return begin('step', R.session(S, u, B, R.day()), { u: u });   /* פעם ראשונה: ישר לשיעור */
    if (open && !dn && S.u[u.id] && S.u[u.id].s) return begin('step', R.session(S, u, B, R.day()), { u: u });
    var h = '<header class="top"><button type="button" class="ib" data-a="home" aria-label="חזרה">→</button><h1>' + esc(u.n) + '<small lang="en" style="text-align:right">' + esc(u.en) + '</small></h1></header><section class="card ctr"><div class="big" aria-hidden="true">' + u.e + '</div>';
    if (!open) h += '<h2>עוד לא הגענו לכאן</h2><p>אפשר להתקדם יחידה אחרי יחידה, או להראות שכבר יודעים.</p>' + (u.L > R.levelNow(S) ? '<button type="button" class="btn" data-a="jump" data-i="' + u.L + '">🚀 מבחן קפיצה לרמה ' + u.L + '</button>' : '<button type="button" class="btn" data-a="home">חזרה ליחידה שלנו</button>') ;
    else if (dn) h += '<h2>היחידה הושלמה ⭐</h2><button type="button" class="btn" data-a="use" data-i="' + i + '">▶ מתרגלים שוב</button><button type="button" class="btn gh" data-a="learn" data-i="' + i + '">לומדים מההתחלה</button>';
    else h += '<button type="button" class="btn" data-a="learn" data-i="' + i + '">▶ מתחילים ללמוד</button><button type="button" class="btn gh" data-a="know" data-i="' + i + '">⏩ כבר יודעים? 8 שאלות ומדלגים</button>';
    paint(h + '</section>');
  }
  function word(q) { return q.w && R.ALL[q.w]; }
  function pics(e, cls) { var n = typeof Intl === 'object' && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(e)).length : e.length / 2; return cls + (n >= 4 ? ' l' : n >= 2 ? ' m' : ''); }
  function show() {
    var v = V, q = v.items[v.i]; if (!q) return end(); v.q = q; v.tries = 0; v.over = false; v.t0 = Date.now();
    var h = '<div class="qh"><button type="button" class="ib" data-a="home" aria-label="יציאה">✕</button><div class="bar" role="progressbar" aria-label="התקדמות בסבב" aria-valuemin="0" aria-valuemax="' + v.items.length + '" aria-valuenow="' + v.i + '"><i style="width:' + Math.round(v.i / v.items.length * 100) + '%"></i></div></div><main class="q' + (q.big === 'chat' ? ' chat' : '') + '">';
    if (q.kind === 'teach') h += '<p class="ask">מילה חדשה</p>' + picH(q.e, q.he) + (q.L > 1 ? '<div class="wd" lang="en">' + esc(q.w) + '</div>' : '') + (q.e ? '<div class="sub">' + esc(q.he) + '</div>' : '') + ears(q) + '<button type="button" class="btn" data-a="next">אמרתי בקול, הלאה</button>';
    else if (q.kind === 'x') h += '<div class="rule"><p class="ask">💡 ' + mix(q.x[0]) + '</p><p>' + mix(q.x[1]) + '</p><span class="exl" lang="en">' + esc(q.x[2]).split(' · ').join('<br>') + '</span></div><button type="button" class="btn" data-a="next">הבנו, ממשיכים</button>';
    else if (q.kind === 'letters') { var uu = v.u; h += '<p class="ask">לוחצים ושומעים את הצליל בתוך מילה</p><div class="lts">' + q.l.map(function (l) { var p = l.replace('_', ''), w = (uu.w.filter(function (x) { return x.en.indexOf(l) === 0; })[0] || uu.w.filter(function (x) { return l.indexOf('_') > 0 ? new RegExp(l.charAt(0) + '[a-z]' + 'e$').test(x.en) : x.en.indexOf(l) >= 0; })[0]); return '<button type="button" data-a="say" data-t="' + esc(w ? w.en : p) + '"><span lang="en">' + (l.length === 1 ? l.toUpperCase() + ' ' + l : l) + '</span><small lang="en">' + (w ? w.e + ' ' + w.en : '') + '</small></button>'; }).join('') + '</div><button type="button" class="btn" data-a="next">ממשיכים</button>'; }
    else if (q.kind === 'say') { v.said = 0; h += '<p class="ask">מקשיבים ואומרים בקול</p>' + (q.e ? '<div class="pic" aria-hidden="true">' + q.e + '</div>' : '') + '<div class="line" lang="en">' + (G <= 2 ? '' : esc(q.say)) + '</div>' + ears(q) + mic() + '<button type="button" class="btn" data-a="next">אמרתי!</button>'; }
    else h += body(q) + '<div class="fb" role="status" aria-live="polite"></div>';
    paint(h + '</main>');
    if (!q.quiet && !q.noAuto && q.say && q.kind !== 'x') say(q.say);
    if (q.kind === 'type') { var f = $('.inp'); f.focus({ preventScroll: true }); }
  }
  /* אנגלית בתוך עברית: כל רצף לועזי מקבל כיוון משלו */
  function mix(s) { return String(s).split(/([A-Za-z][A-Za-z' ,]*[A-Za-z]|[A-Za-z])/).map(function (x, i) { return i % 2 ? en(x) : esc(x); }).join(''); }
  function picH(e, he) { return e ? '<div class="pic" aria-hidden="true">' + e + '</div>' : '<div class="pic txt">' + esc(he) + '</div>'; }
  function ears(q) { return '<button type="button" class="ear" data-a="ear" aria-label="לשמוע שוב">🔊</button><div class="aux"><button type="button" data-a="slow">🐢 לאט</button></div>'; }
  function body(q) {
    var h = '', v = V;
    if (q.big === 'chat') { var p = PAL[(v.u.i % 6 + v.u.L) % 6]; h += '<div class="ask">' + p[1] + ' ' + en(p[0]) + '</div>' + v.chat.map(function (c) { return '<div class="bub ' + c[0] + '" lang="en">' + esc(c[1]) + '</div>'; }).join('') + '<div class="bub in" lang="en">' + esc(q.say) + '</div><div class="aux"><button type="button" data-a="ear">🔊 לשמוע</button><button type="button" data-a="tr">תרגום</button></div><p class="sub ctr" id="tr" dir="rtl" hidden>' + esc(q.he) + '</p>'; }
    h += '<p class="ask"' + (q.big === 'chat' ? ' style="margin-top:12px"' : '') + '>' + q.ask + (B === 'a' && heb ? ' <button type="button" class="ib" data-a="ask" aria-label="להקריא את ההוראה">🗣️</button>' : '') + '</p>';
    if (q.big === 'ear') h += '<button type="button" class="ear" data-a="ear" aria-label="לשמוע שוב">🔊</button><div class="aux"><button type="button" data-a="slow">🐢 לאט</button>' + (q.optKind !== 'en' ? '<button type="button" data-a="see">👀 לא שומעים?</button>' : mute() ? '<button type="button" data-a="see">👀 מה לחפש?</button>' : '') + '</div><p class="line" id="see" lang="en"' + (mute() && q.optKind !== 'en' ? '' : ' hidden') + '>' + esc(q.optKind === 'en' ? '' : q.say) + (q.optKind === 'en' ? '<span lang="he" dir="rtl">' + esc(q.he || '') + '</span>' : '') + '</p>';
    if (q.big === 'pic') { h += picH(q.pic, q.sub); if (q.pic && q.sub) h += '<div class="sub">' + esc(q.sub) + '</div>'; if (q.t === 'yn' || q.t === 'ms' || q.t === 'fs') h += '<div class="aux"><button type="button" data-a="ear">🔊 לשמוע</button><button type="button" data-a="slow">🐢 לאט</button>' + (q.t === 'yn' ? '<button type="button" data-a="see">👀 לא שומעים?</button></div><p class="line" id="see" lang="en"' + (mute() ? '' : ' hidden') + '>' + esc(q.say) + '</p>' : '</div>'); }
    if (q.big === 'word') h += '<div class="wd" lang="en">' + esc(q.w) + '</div><div class="aux"><button type="button" data-a="ear">🔊 לשמוע</button></div>';
    if (q.big === 'he') h += '<div class="sub" style="font-size:21px">' + esc(q.sub) + '</div>';
    if (q.big === 'letter') h += '<div class="lt" lang="en">' + q.letter + '</div>';
    if (q.big === 'text') h += '<div class="txt" lang="en">' + esc(q.text) + '</div><div class="aux"><button type="button" data-a="ear">🔊 להקשיב לסיפור</button></div>';
    if (q.line) h += '<div class="line" lang="en">' + esc(q.line).replace('___', '<span class="gapx">&nbsp;</span>') + '</div>';
    if (q.kind === 'choice') {
      var long = q.opts.some(function (o) { return o.length > 13; }) && q.optKind !== 'pic';
      h += '<div class="opts ' + (q.optKind === 'pic' || q.optKind === 'picvoice' ? (q.opts.length === 3 && q.opts.every(function (o) { return o.length < 9; }) ? 'three' : q.opts.length === 3 ? 'one' : '') : long || q.optKind === 'voice' ? 'one' : q.opts.length === 3 ? (q.opts.every(function (o) { return o.length < 9; }) ? 'three' : 'one') : '') + '">' + q.opts.map(function (o, i) {
        if (q.optKind === 'pic') return '<button type="button" class="' + pics(o, 'op p') + '" data-a="op" data-i="' + i + '" aria-label="ציור ' + (i + 1) + '">' + o + '</button>';
        if (q.optKind === 'picvoice') return '<button type="button" class="op p" data-a="op" data-i="' + i + '" aria-label="ציור ' + (i + 1) + '">' + o + '</button>';
        if (q.optKind === 'voice') return '<div style="display:grid;grid-template-columns:2fr 1fr;gap:8px"><button type="button" class="op" data-a="say" data-t="' + esc(o) + '" aria-label="לשמוע את מילה ' + (i + 1) + '">🔊' + (mute() ? ' ' + en(o) : '') + '</button><button type="button" class="op" data-a="op" data-i="' + i + '" aria-label="זאת מילה ' + (i + 1) + '">✅</button></div>';
        return '<button type="button" class="op" data-a="op" data-i="' + i + '">' + (q.optKind === 'en' ? en(o) : esc(o)) + '</button>';
      }).join('') + '</div>';
    } else if (q.kind === 'tiles') {
      var ts = R.shuffle(q.ans.concat(q.extra)); if (!q.extra.length && ts.join(' ') === q.ans.join(' ')) ts.reverse(); V.put = []; V.ts = ts;
      h += '<div class="slots" aria-label="התשובה"></div><div class="tiles">' + ts.map(function (t, i) { return '<button type="button" class="tl" data-a="tl" data-i="' + i + '" lang="en">' + esc(t) + '</button>'; }).join('') + '</div>' + (q.t === 'sp' ? '<div class="aux"><button type="button" data-a="ear">🔊 רמז בקול</button></div>' : '');
    } else if (q.kind === 'type') h += '<input class="inp" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="התשובה באנגלית"><div class="aux"><button type="button" data-a="ear">🔊 רמז בקול</button></div><button type="button" class="btn" data-a="chk">בדיקה</button>';
    return h;
  }
  function slots() { var v = V, e = $('.slots'); e.className = 'slots'; e.innerHTML = v.put.map(function (i, k) { return '<button type="button" class="tl" data-a="un" data-i="' + k + '" lang="en">' + esc(v.ts[i]) + '</button>'; }).join(''); root.querySelectorAll('.tiles .tl').forEach(function (b, i) { b.classList.toggle('used', v.put.indexOf(i) >= 0); }); }

  var YES = ['Great!', 'Well done!', 'Yes!', 'Super!', 'Nice work!'];
  /* "מה הטעות שלי?" (shared/hint.js, נטען רק אחרי טעות): משווים את מה שנכתב למילה, בלי לומר אותה */
  function helpOf(H, q, pick) {
    var o = { lang: 'he', text: '' };
    if (q.kind === 'choice') {
      o.read = q.t === 'rd'; o.hint = q.big === 'text' ? 'חפשו מילה אחת שאתם כבר מכירים. מה היא אומרת?' : q.quiet ? 'קראו את כל האפשרויות. איזו מילה אתם כבר מכירים?' : 'הקשיבו שוב, ואמרו את זה בקול. איזה חלק אתם כבר מכירים?';
      o.out = function () { var w = [].filter.call(root.querySelectorAll('.op[data-a=op]'), function (b) { return !b.disabled && +b.getAttribute('data-i') !== q.a; }); if (w.length < 2) return false; w[0].disabled = true; w[0].style.opacity = .35; return true; };
    } else {
      var list = q.t !== 'ty' && q.join === ' ', k = 0; if (list) while (pick[k] === q.ans[k]) k++;
      o.found = list ? { k: 'order', t: [k ? 'ההתחלה נכונה: ' + en(q.ans.slice(0, k).join(' ')) + '. מה בא אחר כך?' : 'המילה הראשונה לא במקום. מי עושה את הפעולה, או מה שואלים?', ''] } : H.spell(R.norm(list || q.t === 'ty' ? pick : pick.join('')), R.norm(q.t === 'ty' ? q.ans : q.ans.join('')));
      o.hint = 'מתחיל ב־' + en(q.t === 'ty' ? q.ans.charAt(0) : q.ans[0]);
    }
    return o;
  }
  function result(ok, pick) {
    var v = V, q = v.q, f = $('.fb'), more = q.kind !== 'choice' || q.opts.length > 2;
    if (!ok && !v.tries && more) { v.tries = 1; f.className = 'fb try'; f.innerHTML = '<b>עוד ניסיון</b><div></div>'; if (window.Play && Play.help) Play.help(f.lastChild, function (H) { return helpOf(H, q, pick); }); if (!q.quiet) say(q.say, true); return; }
    v.over = true; var first = ok && !v.tries, rep = v.again[v.i];
    if (!rep) { v.total++; if (first) v.right++; if (!first && v.mode !== 'place' && v.mode !== 'jump' && v.mode !== 'know' && q.big !== 'chat' && q.big !== 'text') { v.again[v.items.length] = 1; v.items.push(q); } }
    if (q.w) { R.answerWord(S, q.w, first, R.day()); } save();
    try { if (window.Play) Play.answer(ok, first); } catch (e) { }
    root.querySelectorAll('.op,.tl,.inp,[data-a=chk]').forEach(function (b) { if (b.getAttribute('data-a') !== 'say') b.disabled = true; });
    if (q.kind === 'choice') { var r = $('.op[data-a=op][data-i="' + q.a + '"]'); if (r) r.classList.add('ok'); }
    var ans = q.t === 'fs' ? '' : q.t === 'cs' ? '' : q.t === 'gp' || q.t === 'or' ? q.say : q.t === 'dl' ? q.reply : q.t === 'rd' ? q.opts[q.a] : q.say, he = q.t === 'dl' ? q.replyHe : q.t === 'mp' ? q.he : q.he || '';
    f.className = 'fb ' + (ok ? 'ok' : 'no');
    f.innerHTML = '<b>' + (ok ? en(YES[Math.floor(Math.random() * YES.length)]) : 'התשובה הנכונה:') + '</b>' + (q.t === 'fs' ? '<p>' + en(q.first) + '</p>' : '') + (q.t === 'cs' ? '<p>' + en(q.letter + ' = ' + q.opts[q.a]) + '</p>' : '') + (ans ? '<p>' + en(ans) + (he ? '<br>' + esc(he) : '') + '</p>' : '') + (q.why ? '<p>' + mix(q.why) + '</p>' : '') + '<button type="button" class="btn" data-a="next">הלאה</button>';
    if (q.t === 'yn' && q.a === 1) f.querySelector('p').insertAdjacentHTML('beforeend', ' ' + (q.e || ''));
    if (q.big === 'chat') v.chat.push(['in', q.say], ['out', q.reply]);
    var i = v.i; say(q.t === 'fs' ? q.first.replace(' · ', ', ') : q.t === 'cs' || q.t === 'rd' ? '' : ans, false, function () { if (first && !q.why && ['dl', 'rd', 'or', 'mp', 'cs', 'fs'].indexOf(q.t) < 0) setTimeout(function () { if (V === v && v.i === i && v.over) next(); }, 700); });
    var b = f.querySelector('.btn'); b.focus({ preventScroll: true }); var y = f.getBoundingClientRect(); if (y.bottom > innerHeight - 90) scrollBy({ top: y.bottom - innerHeight + 100, behavior: 'smooth' });
  }
  function next() { var v = V, now = Date.now(); if (!v || now - v.t0 < 250) return; stopRec(); if (SP) SP.stop(); hush(); if (v.q.kind === 'teach' && !S.w[v.q.w]) { S.w[v.q.w] = { b: 0, d: R.day(), n: 0, x: 0 }; save(); } v.i++; show(); }

  function end() {
    var v = V, today = R.day(), h = '<section class="card ctr">', p = v.total ? Math.round(v.right / v.total * 100) : 100, before = R.levelNow(S);
    try { if (window.Play) Play.result(p); } catch (e) { }
    if (v.mode === 'place') {
      var n = R.placeNext(v.level, v.right, v.dir);
      if (n.level) return begin('place', R.levelProbe(n.level, 3, 'b'), { level: n.level, dir: n.dir });
      R.setStart(S, n.stop); sel = 0; save();
      return paint(h + '<div class="big">🎯</div><h2>מתחילים ברמה ' + n.stop + '</h2><p>' + LV[n.stop].n + '</p><button type="button" class="btn" data-a="home">יוצאים לדרך</button></section>');
    }
    if (v.mode === 'jump') {
      var ok = R.jump(S, v.level, v.right, v.total); sel = 0; save();
      return paint(h + '<div class="big">' + (ok ? '🚀' : '💪') + '</div><h2>' + (ok ? 'קפצתם לרמה ' + v.level + '!' : 'עוד קצת ונגיע לשם') + '</h2><p>' + v.right + ' מתוך ' + v.total + ' בניסיון ראשון' + (ok ? '' : '. כדי לקפוץ צריך 8') + '</p><button type="button" class="btn" data-a="home">ממשיכים</button></section>');
    }
    if (v.mode === 'talk') return paint(h + '<div class="big" aria-hidden="true">🗣️</div><h2>דיברתם אנגלית!</h2><button type="button" class="btn" data-a="talk" data-i="' + v.u.i + '">🎤 עוד סבב</button><button type="button" class="btn gh" data-a="home">חזרה</button></section>');
    var s0 = v.u ? R.unitOf(S, v.u).s : 0, r = R.finish(S, v.mode, v.u, v.right, v.total, today), after = R.levelNow(S), c = R.current(S); save();
    var up = after > before, title = up ? 'עליתם לרמה ' + after + '!' : r.done ? { a: 'האי הושלם!', b: 'קיבלתם חותמת בדרכון!', c: 'השיחה הושלמה!' }[B] : v.mode === 'know' ? 'כדאי ללמוד את היחידה' : p >= 75 ? 'כל הכבוד!' : 'יופי של תרגול!';
    h += '<div class="big" aria-hidden="true">' + (up ? '🏆' : r.done ? '⭐' : p >= 75 ? '🎉' : '💪') + '</div><h2>' + title + '</h2>' + (v.total ? '<p>' + v.right + ' מתוך ' + v.total + ' בניסיון ראשון</p>' : '');
    if (v.mode === 'step' && !r.done && s0 === 2) h += '<p>עוד סבב אחד, והיחידה תושלם.</p>';
    var nl = Math.min(7, after + 1), hot = r.offer && after < 7;
    if (hot) h += '<p><b>נראה שקל לכם.</b> רוצים לנסות לקפוץ לרמה ' + nl + '?</p><button type="button" class="btn" data-a="jump" data-i="' + nl + '">🚀 מבחן קפיצה, 10 שאלות</button>';
    if (r.help) h += '<p>נחזור רגע על המילים הקשות, ואז נמשיך.</p><button type="button" class="btn" data-a="rev">🔁 סבב חיזוק</button>';
    if (c >= 0) h += '<button type="button" class="btn' + (hot || r.help ? ' gh' : '') + '" data-a="cont" data-i="' + (v.mode === 'know' && !r.done ? v.u.i : c) + '">▶ ' + (v.mode === 'know' && !r.done ? 'לומדים את היחידה' : 'ממשיכים: ' + esc(U[c].n) + (R.unitOf(S, U[c]).s ? ', ' + STEP[Math.min(2, R.unitOf(S, U[c]).s)] : '')) + '</button>';
    if (up) sel = 0;
    paint(h + '<button type="button" class="btn gh" data-a="home">סיימנו להיום</button></section>');
  }

  /* ---------- הקלטה מקומית: שומעים את הדוגמה ואת עצמנו ---------- */
  var rec = null, url = null, stopT = 0;
  function stopRec() { clearTimeout(stopT); if (rec && rec.state === 'recording') { rec.onstop = null; rec.stop(); } if (rec) rec.stream.getTracks().forEach(function (t) { t.stop(); }); rec = null; if (url) { URL.revokeObjectURL(url); url = null; } }
  function record() {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    var v = V, i = v.i; hush(); session('auto');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      if (V !== v || v.i !== i) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      var parts = []; if (url) { URL.revokeObjectURL(url); url = null; } rec = new MediaRecorder(st); rec.ondataavailable = function (e) { parts.push(e.data); };
      rec.onstop = function () { clearTimeout(stopT); st.getTracks().forEach(function (t) { t.stop(); }); url = URL.createObjectURL(new Blob(parts, { type: rec && rec.mimeType || 'audio/mp4' })); $('#rec').innerHTML = '<button type="button" data-a="ear">🔊 הדוגמה</button><button type="button" data-a="mine">▶ אני</button><button type="button" data-a="rec">🎙️ שוב</button>'; new Audio(url).play().catch(function () { }); };
      rec.start(); $('[data-a=rec]').textContent = '⏹️ סיימתי'; stopT = setTimeout(function () { if (rec && rec.state === 'recording') rec.stop(); }, 6000);
    }).catch(function () { var r = $('#rec'); if (r) r.innerHTML = '<span class="note">אין גישה למיקרופון. אומרים בקול וממשיכים.</span>'; });
  }

  /* ---------- בדיקת הגייה ---------- */
  function recBtn() { return window.MediaRecorder && navigator.mediaDevices ? '<button type="button" data-a="rec">🎙️ להקליט ולהשוות</button>' : ''; }
  function mic(note) {
    var on = !note && SP && SP.mode();
    return (on ? '<button type="button" class="btn mic" data-a="mic">🎤 אומרים, והאתר מקשיב</button>' : '') + '<div class="said" role="status" aria-live="polite">' + (note ? '<p class="note">' + note + '</p>' : '') + '</div><div class="aux" id="rec">' + recBtn() + '</div>'
      + (!on && !note && SP && SP.has ? '<p class="note">להורים: אפשר להפעיל בדיקת הגייה בתחתית דף הבית, ב"להורים".</p>' : '');
  }
  function hear() {
    var v = V, q = v.q, b = $('.mic'), out = $('.said');
    if (b.classList.contains('on')) return SP.finish();
    stopRec(); hush(); session('auto'); $('#rec').innerHTML = recBtn();
    var started = SP.listen(function (alts, err) {
      if (V !== v || v.q !== q) return; b.classList.remove('on'); b.textContent = '🎤 אומרים שוב';
      if (err === 'no-speech' || err === 'aborted') return void (out.innerHTML = '<p class="note">לא שמעתי. מתקרבים למכשיר ואומרים בקול.</p>');
      if (err) { b.remove(); return void (out.innerHTML = '<p class="note">' + (err === 'not-allowed' || err === 'audio-capture' ? 'אין גישה למיקרופון.' : 'ההקשבה לא עובדת כרגע במכשיר הזה.') + ' אומרים בקול וממשיכים.</p>'); }
      verdict(q, SP.check(q.say, alts, q.other), ++v.said);
    });
    if (started) { b.classList.add('on'); b.textContent = '👂 מקשיבים… לוחצים כשסיימנו'; out.innerHTML = ''; }
    else { b.remove(); out.innerHTML = '<p class="note">ההקשבה לא עובדת כרגע במכשיר הזה.</p>'; }
  }
  function verdict(q, c, tries) {
    var out = $('.said'), h = '', good = c.all || c.mostly;
    if (good) h = '<b>' + (c.all ? '🌟 ' + en('Great!') + ' הבנתי הכול' : '👍 כמעט הכול') + '</b>';
    else h = '<b>' + (tries > 1 ? '💪 יופי שניסיתם. אפשר להמשיך' : '🙂 עוד פעם אחת') + '</b>';
    if (c.words.length > 1 && G > 2) h += '<p class="wds" lang="en">' + c.words.map(function (w, i) { return '<span class="' + (c.ok[i] ? 'y' : 'n') + '">' + esc(w) + '</span>'; }).join(' ') + '</p>';
    if (!c.all) {
      var m = c.mixed ? q.say : c.miss[0], t = SP.tip(m, c.mixed ? q.other : '');
      if (c.mixed) h += '<p>שמעתי ' + en(q.other) + ', וצריך ' + en(q.say) + '.</p>';
      h += '<div class="aux"><button type="button" data-a="say" data-t="' + esc(m) + '">🔊 ' + en(m) + '</button>' + (c.mixed ? '<button type="button" data-a="say" data-t="' + esc(q.other) + '">🔊 ' + en(q.other) + '</button>' : '') + '</div>';
      if (t) h += '<p class="tip">👄 ' + en(t.s) + ': ' + mix(t.t) + '</p>';
    }
    out.innerHTML = '<div class="fb ' + (good ? 'ok' : 'try') + '">' + h + '</div>';
  }
  /* הגדרת ההורים: מה קורה לקול במכשיר הזה */
  function micPar() {
    var h = '<h3>בדיקת הגייה</h3>';
    if (!SP || !SP.has) return h + '<p>הדפדפן הזה לא יודע להקשיב. אפשר להקליט ולהשוות בהשמעה.</p>';
    h += '<p>האתר בודק אם המכשיר הבין את מה שנאמר. זה לא ציון הגייה, וגם זיהוי טוב טועה לפעמים בקול של ילדים.</p>';
    if (SP.mode() === 'local') return h + '<p><b>פועלת, והקול נשאר במכשיר.</b></p><button type="button" class="btn gh" data-a="micoff">לכבות</button>';
    if (SP.mayLocal()) return h + '<p>בודקים אם הדפדפן הזה יודע להקשיב בלי לשלוח את הקול החוצה. אם צריך, תרד חבילת זיהוי למכשיר.</p><button type="button" class="btn gh" data-a="dl">להפעיל, והקול נשאר במכשיר</button>';
    if (SP.allowed()) return h + '<p><b>פועלת דרך השירות של יצרן הדפדפן.</b> הקול של הילד נשלח אליו כדי לזהות את המילים.</p><button type="button" class="btn gh" data-a="micoff">לכבות</button>';
    return h + '<p>כדי להקשיב, הדפדפן הזה עשוי לשלוח את ההקלטה של הילד לשרתים של יצרן הדפדפן (למשל גוגל או אפל). האתר עצמו לא שומר אותה. ההחלטה של הורה בלבד, ותקפה למכשיר הזה.</p><button type="button" class="btn gh" data-a="micon">אני ההורה, ומאשרים להפעיל</button>';
  }
  function reparent() { if (V) return; var y = scrollY; home(); var d = $('.pr'); if (d) d.open = true; scrollTo(0, y); }

  /* ---------- לחיצות ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return; var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), v = V, q = v && v.q;
    if (a === 'home') { stopRec(); if (SP) SP.stop(); return home(); }
    if (a === 'talk') return begin('talk', R.talk(U[i]), { u: U[i] });
    if (a === 'micon' || a === 'micoff') { SP.allow(a === 'micon'); return reparent(); }
    if (a === 'dl') { b.disabled = true; b.textContent = 'בודקים ומורידים, עד דקה…'; return void SP.enableLocal().then(function (r) { reparent(); if (r === 'slow' || r === 'downloading') { var d = $('[data-a=dl]'); if (d) d.textContent = 'ההורדה עוד לא הסתיימה. לנסות שוב'; } }); }
    if (a === 'lv') { sel = i; var y = scrollY; home(); scrollTo(0, y); return; }
    if (a === 'hop') { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); return say(b.getAttribute('data-w')); }
    if (a === 'say') return say(b.getAttribute('data-t'));
    if (a === 'go') return unitScreen(i);
    if (a === 'cont') return begin('step', R.session(S, U[i], B, R.day()), { u: U[i] });
    if (a === 'learn') { if (R.done(S, U[i])) { var tmp = R.load(JSON.stringify(S)); tmp.u[U[i].id].s = 0; return begin('free', R.session(tmp, U[i], B, R.day()), { u: U[i] }); } return begin('step', R.session(S, U[i], B, R.day()), { u: U[i] }); }
    if (a === 'use') return begin('free', R.session(S, U[i], B, R.day()), { u: U[i] });
    if (a === 'know') return begin('know', R.probe(U[i], 8, B), { u: U[i] });
    if (a === 'rev') return begin('rev', R.review(S, R.day(), B));
    if (a === 'jump') return begin('jump', R.levelProbe(Math.max(1, i - 1), 10, B), { level: i });
    if (a === 'place') { var L = Math.max(1, G); return begin('place', R.levelProbe(L, 3, 'b'), { level: L }); }
    if (!v) return;
    if (a === 'next') return next();
    if (a === 'ask') { hush(); var hu = new SpeechSynthesisUtterance(q.ask); hu.voice = heb; hu.lang = heb.lang; hu.rate = .9; setTimeout(function () { synth.speak(hu); }, 40); return; }
    if (a === 'ear') return say(q.say); if (a === 'slow') return say(q.say, true);
    if (a === 'see') { $('#see').hidden = false; return; } if (a === 'tr') { $('#tr').hidden = false; return; }
    if (a === 'mic') return hear(); if (a === 'rec') { if (SP) { SP.stop(); var mb = $('.mic'); if (mb) { mb.classList.remove('on'); mb.textContent = '🎤 אומרים, והאתר מקשיב'; } } return record(); } if (a === 'mine') { if (url) new Audio(url).play().catch(function () { }); return; }
    if (v.over) return;
    if (a === 'op') { if (i !== q.a) { b.classList.add('no'); b.disabled = true; } return result(i === q.a, q.opts[i]); }
    if (a === 'tl') { if (v.put.indexOf(i) >= 0 || v.put.length >= q.ans.length) return; v.put.push(i); slots(); if (v.put.length === q.ans.length) { var ok = v.put.map(function (k) { return v.ts[k]; }).join(q.join) === q.ans.join(q.join), sl = $('.slots'); result(ok, v.put.map(function (k) { return v.ts[k]; })); if (v.over) { if (!ok) sl.innerHTML = q.ans.map(function (t) { return '<span class="tl" lang="en">' + esc(t) + '</span>'; }).join(''); sl.classList.add('good'); } else { sl.classList.add('bad'); setTimeout(function () { if (V === v && v.q === q && !v.over) { v.put = []; slots(); } }, 700); } } return; }
    if (a === 'un') { v.put.splice(i, 1); return slots(); }
    if (a === 'chk') { var inp = $('.inp'); if (!R.norm(inp.value)) return inp.focus(); result(R.norm(inp.value) === R.norm(q.ans), inp.value); if (!v.over) inp.select(); }
  });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('inp')) { e.preventDefault(); $('[data-a=chk]').click(); } });
  root.addEventListener('change', function (e) { if (e.target.hasAttribute('data-lvl')) { R.setStart(S, +e.target.value); sel = 0; save(); home(); } });
  home();
  if (SP) SP.start().then(function (r) { if (r && !V && $('.pr') && !$('.pr').open) { var y = scrollY; home(); scrollTo(0, y); } });
  window.EnglishApp = { state: function () { return S; }, view: function () { return V; } };
})();
