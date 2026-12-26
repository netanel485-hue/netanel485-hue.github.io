/* מעבדת החלל — המסך והמשימות (26/12/2026). צריך world.js, logic.js, gl.js ו-shared/tr.js.
   בכל נושא: מזיזים את הזמן, רואים מה קורה בדגם, ומשלימים 3 משימות ושאלת "למה". נשמר ב-spaceLabV1 */
(function () {
  'use strict';
  var S = window.SPACE, KEY = 'spaceLabV1', EN = window.TR && TR.en, tr = function (h, e) { return EN ? e : h; }, $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), g = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches, V = SKY;
  try { g = SKY(cv); } catch (e) { g = null; }
  if (!g) document.body.classList.add('no3d');
  var done = {}; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && o.done) done = o.done; } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, done: done })); } catch (e) { } }
  function rgb(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  function add(a, b, k) { return a.map(function (v, i) { return v + b[i] * (k === undefined ? 1 : k); }); }

  /* ---------- הנושאים ---------- */
  var T = {
    day: { max: 24, step: .25, start: 2, speed: 1.7 }, year: { max: 365, step: 1, start: 79, speed: 20 },
    moon: { max: 30, step: 1, start: 4, speed: 1.7, min: 1 }, sys: { max: 730, step: 1, start: 0, speed: 45 }
  }, tab = 'day', t = 2, shown = 2, tilt = 1, tiltShown = 1, pick = null, playing = false, clock = 0, moved = {}, span = [79, 79];
  var NAMES = { il: tr('ישראל', 'Israel'), jp: tr('יפן', 'Japan'), ny: tr('ניו יורק', 'New York'), au: tr('אוסטרליה', 'Australia') };
  var SEAS = [tr('אביב', 'Spring'), tr('קיץ', 'Summer'), tr('סתיו', 'Autumn'), tr('חורף', 'Winter')], SICO = ['🌸', '☀️', '🍂', '❄️'];
  var MON = tr('ינואר,פברואר,מרץ,אפריל,מאי,יוני,יולי,אוגוסט,ספטמבר,אוקטובר,נובמבר,דצמבר', 'January,February,March,April,May,June,July,August,September,October,November,December').split(',');
  var PH = { 'new': tr('לא רואים ירח', 'New moon'), wax: tr('הולך ומתמלא', 'Growing'), first: tr('חצי, מתמלא', 'First quarter'), wax2: tr('הולך ומתמלא', 'Growing'), full: tr('ירח מלא', 'Full moon'), wane2: tr('הולך וקטן', 'Shrinking'), last: tr('חצי, קטן', 'Last quarter'), wane: tr('הולך וקטן', 'Shrinking') };
  function hebDay(n) { if (EN) return 'Day ' + n; var a = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], x = n === 15 ? 'טו' : n === 16 ? 'טז' : ['', 'י', 'כ', 'ל'][Math.floor(n / 10)] + a[n % 10]; return x.length > 1 ? x[0] + '״' + x[1] : x + '׳'; }
  function hm(h) { h = Math.round(S.mod(h, 24) * 4) / 4 % 24; return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + h % 1 * 60).slice(-2); }
  function date(n) { var d = new Date(Date.UTC(2027, 0, 1 + Math.floor(n))); return EN ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : d.getUTCDate() + ' ב' + MON[d.getUTCMonth()]; }
  function hours(x) { x = Math.round(x * 2) / 2; return '<bdi dir="ltr">' + Math.floor(x) + (x % 1 ? '½' : '') + '</bdi>'; }

  /* שם, סוג ציור, גודל ומרחק בדגם (לא בקנה מידה), עובדה */
  var P = [
    { n: tr('חמה', 'Mercury'), k: 'rock', r: .2, R: 1.9, c: ['#8C8279', '#B7ABA0', '#C9BFB5'], yr: tr('88 ימים', '88 days'), rot: tr('59 ימים', '59 days'), f: tr('הקרוב ביותר לשמש. אין לו כמעט אוויר, ולכן הימים לוהטים והלילות קפואים.', 'Closest to the Sun. It has almost no air, so days are burning hot and nights are freezing.') },
    { n: tr('נוגה', 'Venus'), k: 'gas', t: 7, r: .3, R: 2.75, c: ['#D9A85B', '#F0D9A0', '#E8C27C'], yr: tr('225 ימים', '225 days'), rot: tr('243 ימים', '243 days'), f: tr('כוכב הלכת הלוהט ביותר. האוויר הסמיך שלו לוכד את החום, כמו חממה.', 'The hottest planet. Its thick air traps heat, like a greenhouse.') },
    { n: tr('כדור הארץ', 'Earth'), k: 'earth', r: .32, R: 3.7, c: [], yr: tr('365 ימים', '365 days'), rot: tr('24 שעות', '24 hours'), f: tr('הבית שלנו. המקום היחיד שידוע לנו שיש בו חיים.', 'Our home. The only place we know of that has life.') },
    { n: tr('מאדים', 'Mars'), k: 'rock', r: .24, R: 4.65, c: ['#8E3B1C', '#D4703C', '#F3E9E0'], yr: tr('687 ימים', '687 days'), rot: tr('כמעט 25 שעות', 'almost 25 hours'), f: tr('אדום בגלל חלודה באבק שלו. יש בו הר געש גבוה בערך פי 2.5 מהאוורסט.', 'Red because of rust in its dust. It has a volcano about 2.5 times as high as Everest.') },
    { n: tr('צדק', 'Jupiter'), k: 'gas', t: 19, r: .82, R: 6.4, c: ['#A8693F', '#EAD6B8', '#C99A6B'], yr: tr('כ־12 שנים', 'about 12 years'), rot: tr('10 שעות', '10 hours'), f: tr('הגדול מכולם. בשורה אחת לרוחבו נכנסים 11 כדורי ארץ. הכתם האדום הוא סופה ענקית.', 'The biggest of all. Eleven Earths fit side by side across it. The red spot is a giant storm.') },
    { n: tr('שבתאי', 'Saturn'), k: 'gas', t: 24, r: .66, R: 8.5, c: ['#BE9A5E', '#EBD9AE', '#D8BE86'], yr: tr('כ־29 שנים', 'about 29 years'), rot: tr('כמעט 11 שעות', 'almost 11 hours'), f: tr('הטבעות שלו עשויות מהמון חתיכות של קרח וסלע.', 'Its rings are made of countless pieces of ice and rock.') },
    { n: tr('אורנוס', 'Uranus'), k: 'gas', t: 5, r: .48, R: 10.4, c: ['#7CC7CF', '#B4E6E8', '#94D6DB'], yr: tr('84 שנים', '84 years'), rot: tr('17 שעות', '17 hours'), f: tr('הציר שלו נטוי כל כך, שהוא מסתובב כמעט בשכיבה על הצד.', 'Its axis is tilted so much that it spins almost lying on its side.') },
    { n: tr('נפטון', 'Neptune'), k: 'gas', t: 8, r: .46, R: 12.1, c: ['#2C55C8', '#5C8DF0', '#3F6FE0'], yr: tr('כ־165 שנים', 'about 165 years'), rot: tr('16 שעות', '16 hours'), f: tr('הרחוק ביותר. נושבות בו הרוחות החזקות ביותר במערכת השמש.', 'The farthest one. It has the strongest winds in the solar system.') }];
  P.forEach(function (p, i) { p.col = p.c.map(rgb); p.a0 = [29, 195, 335, 120, 228, 318, 75, 160][i]; p.s = S.PLANETS[i]; });

  /* ---------- המשימות ---------- */
  var MIS = {
    day: [
      { q: tr('הזיזו את השעה עד שהשמש זורחת בישראל.', 'Move the time until the Sun rises in Israel.'), h: tr('חפשו את הקו בין החושך לאור. ישראל צריכה להגיע אליו מהצד החשוך.', 'Find the line between dark and light. Israel should reach it from the dark side.'), ok: function () { return Math.abs(S.sunAlt('il', t, 0, S.TILT)) < 7 && S.mod(t, 24) < 12; }, a: tr('השמש לא זזה. ישראל הסתובבה מהצד החשוך אל הצד המואר, וזאת הזריחה.', 'The Sun did not move. Israel turned from the dark side to the lit side, and that is sunrise.') },
      { q: tr('מצאו שעה שבה בישראל יום, וביפן כבר לילה.', 'Find a time when it is day in Israel and already night in Japan.'), h: tr('יפן מקדימה אותנו ב־7 שעות. נסו אחרי הצהריים.', 'Japan is 7 hours ahead of us. Try the afternoon.'), ok: function () { return S.sunAlt('il', t, 0, S.TILT) > 1 && S.sunAlt('jp', t, 0, S.TILT) < -1; }, a: tr('כדור הארץ מסתובב ממערב למזרח, ולכן ביפן השמש זורחת ושוקעת לפנינו.', 'Earth turns from west to east, so in Japan the Sun rises and sets before ours.') },
      { q: tr('בניו יורק חצות. מה השעה אז בישראל? הביאו את הדגם לרגע הזה.', 'It is midnight in New York. What time is it in Israel? Bring the model to that moment.'), h: tr('הסתכלו על השעון של ניו יורק, והזיזו עד 00:00.', 'Watch the New York clock, and move until 00:00.'), ok: function () { var c = S.clockAt(t, 'ny'); return Math.min(c, 24 - c) <= .25; }, a: tr('בישראל כבר 7 בבוקר. ההפרש בינינו לבין ניו יורק הוא 7 שעות.', 'In Israel it is already 7 in the morning. New York is 7 hours behind us.') },
      { q: tr('אז למה יש יום ולילה?', 'So why are there day and night?'), o: [tr('השמש מקיפה את כדור הארץ', 'The Sun goes around Earth'), tr('כדור הארץ מסתובב סביב צירו', 'Earth spins on its axis'), tr('הירח מסתיר את השמש בלילה', 'The Moon hides the Sun at night')], r: 1, h: tr('מה זז בדגם כשהזזתם את השעה?', 'What moved in the model when you changed the time?'), a: tr('סיבוב אחד סביב הציר נמשך יממה. בכל רגע חצי מכדור הארץ מואר וחצי חשוך.', 'One spin takes a day. At any moment half of Earth is lit and half is dark.') }],
    year: [
      { q: tr('הביאו את ישראל ליום הארוך ביותר בשנה.', 'Bring Israel to the longest day of the year.'), h: tr('הסתכלו על שעות האור, וחפשו מתי הקוטב הצפוני נוטה הכי הרבה אל השמש.', 'Watch the hours of light, and look for when the North Pole leans most towards the Sun.'), ok: function () { return tilt && Math.abs(S.sunLon(t) - 90) < 11; }, a: tr('בסביבות 21 ביוני החצי הצפוני נוטה אל השמש. היום ארוך, והקרניים פוגעות ישר יותר ומחממות יותר.', 'Around 21 June the northern half leans towards the Sun. The day is long, and the rays hit more directly and heat more.') },
      { q: tr('עכשיו הביאו קיץ לאוסטרליה.', 'Now bring summer to Australia.'), h: tr('אוסטרליה בחצי הדרומי. מתי הוא נוטה אל השמש?', 'Australia is in the southern half. When does it lean towards the Sun?'), ok: function () { return tilt && S.season(S.sunLon(t), 1) === 1; }, a: tr('כשבאוסטרליה קיץ, אצלנו חורף. העונות בשני החצאים תמיד הפוכות.', 'When it is summer in Australia, it is winter here. The two halves always have opposite seasons.') },
      { q: tr('בטלו את נטיית הציר, והעבירו חצי שנה. מה קורה לשעות האור?', 'Turn off the tilt, and move through half a year. What happens to the hours of light?'), h: tr('לוחצים על "ציר נטוי", ואז גוררים את התאריך רחוק.', 'Press "Tilted axis", then drag the date a long way.'), ok: function () { return !tilt && span[1] - span[0] >= 150; }, a: tr('תמיד 12 שעות, גם כאן וגם באוסטרליה. בלי נטייה לא היו עונות.', 'Always 12 hours, here and in Australia. Without the tilt there would be no seasons.') },
      { q: tr('בינואר כדור הארץ דווקא קצת יותר קרוב לשמש. אז למה אצלנו חורף?', 'In January Earth is actually a little closer to the Sun. So why is it winter here?'), o: [tr('החצי שלנו נוטה הרחק מהשמש', 'Our half leans away from the Sun'), tr('השמש מאירה חלש יותר בחורף', 'The Sun shines more weakly in winter'), tr('כדור הארץ מסתובב לאט יותר', 'Earth spins more slowly')], r: 0, h: tr('מה קרה לעונות כשביטלתם את הנטייה?', 'What happened to the seasons when you turned off the tilt?'), a: tr('נטיית הציר קובעת את העונות, לא המרחק. לכן באותו ינואר באוסטרליה קיץ.', 'The tilt sets the seasons, not the distance. That is why Australia has summer in the same January.') }],
    moon: [
      { q: tr('הביאו ירח מלא.', 'Bring a full moon.'), h: tr('הסתכלו בחלון הקטן. איפה הירח צריך לעמוד כדי שנראה את כל הצד המואר?', 'Look at the small window. Where should the Moon be so that we see its whole lit side?'), ok: function () { return S.phase(S.moonAngle(t)) === 'full'; }, a: tr('בירח מלא כדור הארץ נמצא בין השמש לירח. זה קורה באמצע החודש העברי, בערך בט״ו.', 'At full moon Earth is between the Sun and the Moon. It happens in the middle of the Hebrew month, around day 15.') },
      { q: tr('מצאו איפה הירח נעלם מהשמיים שלנו.', 'Find where the Moon disappears from our sky.'), h: tr('חפשו מתי הצד המואר פונה בדיוק הרחק מאיתנו.', 'Look for when the lit side faces exactly away from us.'), ok: function () { return S.phase(S.moonAngle(t)) === 'new'; }, a: tr('הירח בין השמש לבינינו, והצד המואר שלו פונה אל השמש. אז מתחיל חודש עברי חדש.', 'The Moon is between the Sun and us, and its lit side faces the Sun. This is when a new Hebrew month begins.') },
      { q: tr('מצאו חצי ירח שהולך ומתמלא.', 'Find a half moon that is growing.'), h: tr('זה קורה בערך שבוע אחרי ראש חודש.', 'It happens about a week after the start of the month.'), ok: function () { return S.phase(S.moonAngle(t)) === 'first'; }, a: tr('כשבוע אחרי ראש חודש רואים בישראל חצי ירח, והצד הימני שלו מואר.', 'About a week into the month we see a half moon in Israel, with its right side lit.') },
      { q: tr('חצי מהירח תמיד מואר. אז למה הצורה שאנחנו רואים משתנה?', 'Half of the Moon is always lit. So why does the shape we see change?'), o: [tr('הצל של כדור הארץ מכסה אותו', 'Earth\'s shadow covers it'), tr('הירח מאיר בעוצמה אחרת כל לילה', 'The Moon shines differently every night'), tr('רואים את הצד המואר מזווית אחרת', 'We see the lit side from another angle')], r: 2, h: tr('הביאו את הירח לחצי. האם הצל של כדור הארץ מגיע אליו בכלל?', 'Bring the Moon to half. Does Earth\'s shadow even reach it?'), a: tr('הירח מקיף אותנו, ולכן הזווית משתנה. הצל של כדור הארץ מכסה את הירח רק בליקוי ירח, וזה נדיר.', 'The Moon goes around us, so the angle changes. Earth\'s shadow covers the Moon only in a lunar eclipse, which is rare.') }],
    sys: [
      { q: tr('מצאו את כוכב הלכת הגדול ביותר.', 'Find the biggest planet.'), want: 4, a: tr('צדק. הוא כבד יותר מכל שאר כוכבי הלכת יחד.', 'Jupiter. It is heavier than all the other planets together.'), h: tr('עברו בין כוכבי הלכת וקראו עליהם.', 'Go through the planets and read about them.') },
      { q: tr('מצאו כוכב לכת שמסתובב סביב עצמו לאט יותר משהוא מקיף את השמש.', 'Find a planet that spins more slowly than it goes around the Sun.'), want: 1, a: tr('נוגה. סיבוב אחד נמשך 243 ימים, והשנה שלו רק 225.', 'Venus. One spin takes 243 days, and its year is only 225.'), h: tr('השוו בין "שנה" לבין "סיבוב סביב עצמו".', 'Compare "Year" with "One spin".') },
      { q: tr('מצאו כוכב לכת ששוכב על הצד.', 'Find a planet that lies on its side.'), want: 6, a: tr('אורנוס. הציר שלו נטוי כמעט לגמרי, אולי בגלל התנגשות לפני מיליארדי שנים.', 'Uranus. Its axis is tilted almost all the way, maybe because of a crash billions of years ago.'), h: tr('חפשו ציר שמצביע הצידה ולא למעלה.', 'Look for an axis that points sideways, not up.') },
      { q: tr('חמה קרוב יותר לשמש. אז למה דווקא בנוגה חם יותר?', 'Mercury is closer to the Sun. So why is Venus hotter?'), o: [tr('נוגה גדול יותר ולכן מתחמם יותר', 'Venus is bigger, so it heats up more'), tr('האוויר הסמיך של נוגה לוכד חום', 'The thick air of Venus traps heat'), tr('השמש מאירה חזק יותר על נוגה', 'The Sun shines more strongly on Venus')], r: 1, h: tr('האוויר של נוגה סמיך מאוד. מה עושה לנו שמיכה עבה?', 'The air of Venus is very thick. What does a thick blanket do for us?'), a: tr('זה נקרא אפקט החממה. לחמה אין כמעט אוויר, ולכן החום שלו בורח.', 'This is the greenhouse effect. Mercury has almost no air, so its heat escapes.') }]
  }, IDS = Object.keys(MIS), step = {}, state = 'ask', hint = false, wrong = {}, note = '';
  function first(k) { for (var i = 0; i < 4; i++) if (!done[k + i]) return i; return 4; }
  IDS.forEach(function (k) { step[k] = first(k); });

  /* ---------- הפאנל ---------- */
  function btn(a, x, c) { return '<button type="button" data-a="' + a + '"' + (c ? ' class="' + c + '"' : '') + '>' + x + '</button>'; }
  function task() {
    var i = step[tab], m = MIS[tab][i], h = '';
    if (!m) { var next = IDS.filter(function (k) { return step[k] < 4; })[0]; h = '<p class="ok">⭐ ' + tr('סיימתם את כל המשימות כאן! אפשר להמשיך לשחק עם הדגם.', 'You finished every mission here! You can keep playing with the model.') + '</p><div class="row">' + btn('again', tr('מהתחלה', 'Start over')) + (next ? btn('next:' + next, tr('לנושא הבא', 'Next topic'), 'go') : '<button type="button" class="go" data-a="hub">' + tr('לשאלות בנושא', 'To the questions') + '</button>') + '</div>'; }
    else if (state === 'ok') h = '<p class="ok">✓ ' + m.a + '</p><div class="row">' + btn('go', tr('הלאה', 'Next'), 'go') + '</div>';
    else {
      h = '<small>' + tr('משימה ', 'Mission ') + (i + 1) + tr(' מתוך 4', ' of 4') + '</small><p>' + m.q + '</p>';
      if (m.o) h += '<div class="q">' + m.o.map(function (x, j) { return '<button type="button" data-a="o:' + j + '"' + (wrong[j] ? ' class="wrong" disabled' : '') + '>' + x + '</button>'; }).join('') + '</div>';
      if (note) h += '<p>' + note + '</p>';
      if (hint) h += '<p>💡 ' + m.h + '</p>';
      if (m.want !== undefined || !hint) h += '<div class="row">' + (m.want !== undefined ? '<button type="button" class="go" data-a="this"' + (pick === null ? ' disabled style="opacity:.5"' : '') + '>' + (pick === null ? tr('בוחרים כוכב לכת', 'Pick a planet') : tr('זה ', 'It is ') + P[pick].n) + '</button>' : '') + (hint ? '' : btn('hint', tr('רמז', 'Hint'))) + '</div>';
    }
    document.querySelector('.panel').classList.toggle('why', !!(m && m.o && state === 'ask'));   /* בשאלת "למה" מפנים מקום לדגם */
    if ($('task').innerHTML !== h) $('task').innerHTML = h;
    var n = Object.keys(done).length; $('stars').textContent = '⭐ ' + n + '/16'; $('stars').setAttribute('aria-label', tr(n + ' כוכבים מתוך 16', n + ' stars out of 16'));
  }
  function win() { var k = tab + step[tab]; done[k] = 1; save(); state = 'ok'; note = ''; play(false); task(); }
  function check() { var m = MIS[tab][step[tab]]; if (state === 'ask' && m && m.ok && moved[tab] && !playing && m.ok()) win(); }
  function read() {
    var h = '', r = $('read'), L, v = t; r.className = '';
    if (tab === 'day') {
      h = ['ny', 'il', 'jp'].map(function (p) { var a = S.sunAlt(p, v, 0, S.TILT); return '<div>' + NAMES[p] + '<b dir="ltr">' + hm(S.clockAt(v, p)) + '</b>' + (a > 0 ? tr('☀️ יום', '☀️ day') : tr('🌙 לילה', '🌙 night')) + '</div>'; }).join('');
      $('lab').textContent = tr('השעה בישראל: ', 'Time in Israel: ') + hm(v);
    } else if (tab === 'year') {
      L = S.sunLon(v); h = ['il', 'au'].map(function (p) { var d = S.daylight(S.PLACE[p][0], L, tilt ? S.TILT : 0), s = S.season(L, p === 'au'); return '<div>' + NAMES[p] + '<b>' + (tilt ? SICO[s] + ' ' + SEAS[s] : tr('אין עונות', 'No seasons')) + '</b>' + tr(hours(d) + ' שעות אור', hours(d) + ' hours of light') + '<span class="bar"><i style="width:' + d / .24 + '%"></i></span></div>'; }).join('');
      $('lab').textContent = tr('התאריך: ', 'Date: ') + date(v);
    } else if (tab === 'moon') {
      var a = S.moonAngle(v); h = '<div>' + tr('מה רואים', 'What we see') + '<b>' + PH[S.phase(a)] + '</b></div><div>' + tr('החלק המואר שרואים', 'Lit part we see') + '<b>' + Math.round(S.lit(a) * 100) + '%</b></div>';
      $('lab').textContent = tr('היום בחודש העברי: ', 'Hebrew month: ') + hebDay(Math.round(v));
    } else {
      var p = P[pick]; r.className = p ? 'wide' : '';
      h = p ? '<div><b>' + p.n + '</b>' + p.f + '<br>' + tr('שנה: ', 'Year: ') + p.yr + ' · ' + tr('סיבוב סביב עצמו: ', 'One spin: ') + p.rot + '</div>' : '<div><b>' + tr('8 כוכבי לכת', '8 planets') + '</b>' + tr('נוגעים בכוכב לכת כדי להתקרב אליו', 'Touch a planet to get closer') + '</div>';
      $('lab').textContent = tr('עברו ', '') + Math.round(v) + tr(' ימים', ' days have passed');
    }
    if (r.innerHTML !== h) r.innerHTML = h;
    var s = $('t'); if (+s.value !== v) s.value = v; s.setAttribute('aria-valuetext', $('lab').textContent);
  }
  function extra() {
    $('extra').innerHTML = tab === 'year' ? '<button type="button" data-a="tilt" aria-pressed="' + !!tilt + '">' + (tilt ? tr('📐 ציר נטוי: כן', '📐 Tilted axis: on') : tr('📐 ציר נטוי: לא', '📐 Tilted axis: off')) + '</button>'
      : tab === 'sys' ? btn('prev', tr('→ הקודם', '← Previous')) + btn('all', tr('כל המערכת', 'Whole system')) + btn('nxt', tr('הבא ←', 'Next →')) : '';
  }
  function play(on) { playing = on; $('play').textContent = on ? '⏸' : '▶'; $('play').setAttribute('aria-label', on ? tr('עצירה', 'Pause') : tr('הפעלה', 'Play')); wake(); if (!on) check(); }

  /* ---------- המצלמה ---------- */
  var cam = { yaw: 0, pitch: .2, r: 1, at: [0, 0, 0] }, aim = { yaw: 0, pitch: .2, r: 1, at: [0, 0, 0] }, FOV = .62, labels = [];
  var VIEW = { day: { yaw: -.35, pitch: .18, r: 1.34 }, year: { yaw: .35, pitch: .5, r: 5.1 }, moon: { yaw: .12, pitch: .75, r: 3.7 }, sys: { yaw: .5, pitch: .62, r: 9.4 } };
  function view(now) { var v = VIEW[tab]; aim = { yaw: v.yaw, pitch: v.pitch, r: v.r, at: [0, 0, 0] }; if (now || still) cam = { yaw: aim.yaw, pitch: aim.pitch, r: aim.r, at: aim.at }; }
  function dir(y, p) { return [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)]; }
  function eye() { var w = cv.clientWidth || 1, h = cv.clientHeight || 1, f = Math.min(FOV, 2 * Math.atan(Math.tan(FOV / 2) * w / h)); return { eye: add(cam.at, dir(cam.yaw, cam.pitch), cam.r / Math.sin(f / 2)), at: cam.at, fov: FOV, shift: tab === 'year' || tab === 'moon' ? [0, w > 700 ? 0 : -.24] : null }; }
  function near(a, b) { return b - Math.round((b - a) / 6.283185) * 6.283185; }   /* אותה זווית כמו b, בסיבוב הקרוב ביותר ל-a */
  function planetPos(i) { var a = (P[i].a0 + shown / P[i].s.yr * 360) * S.R; return [Math.cos(a) * P[i].R, 0, -Math.sin(a) * P[i].R]; }
  function goPlanet(i) {
    pick = i; note = ''; if (i === null) view(); else { var p = planetPos(i); aim.r = P[i].r * (i === 5 ? 2.5 : 1.5); aim.at = p; aim.pitch = .22; aim.yaw = near(cam.yaw, Math.atan2(-p[0], -p[2]) + .75); if (still) cam = { yaw: aim.yaw, pitch: aim.pitch, r: aim.r, at: aim.at }; }
    read(); task(); wake();
  }

  /* ---------- ציור ---------- */
  function label(key, p, text, col, n) {   /* n = כיוון הנקודה על פני הכדור, כדי להסתיר אותה כשהיא מאחור */
    var c = labels.cam; if (n && V.dot(n, add(c.eye, p, -1)) <= 0.02) return; var s = g.screen(p); if (s) labels.push([key, s[0] + labels.off[0], s[1] + labels.off[1], text, col]);
  }
  /* lines: פסי הרוחב של ישראל ושל אוסטרליה, כדי לראות איזה חלק מהסיבוב באור */
  var LINES = [-1, Math.sin(S.PLACE.il[0] * S.R), Math.sin(S.PLACE.au[0] * S.R)];
  function earth(p, r, ax, L, places, axis, lines) {
    g.ball({ k: 'earth', p: p, r: r, ax: ax, L: L, t: clock, C: lines ? LINES : null });
    if (axis) g.ball({ k: 'flat', p: p, r: [r * .013, r * .013, r * 1.32], ax: ax, A: [1, .62, .2] });
    (places || []).forEach(function (k) { var n = S.onEarth(ax, S.PLACE[k][0], S.PLACE[k][1]), q = add(p, n, r); if (V.dot(n, add(labels.cam.eye, q, -1)) > .02) g.ball({ k: 'flat', p: q, r: r * .026, A: k === 'il' ? [1, .8, .2] : [1, 1, 1] }); label(k, add(p, n, r * 1.02), NAMES[k], k === 'il' ? '#FFD86B' : '#fff', n); });
  }
  function sun(p, r) { g.ball({ k: 'sun', p: p, r: r, t: clock }); g.glow(p, r * 3.1); }
  /* השמש רחוקה ולכן לרוב מחוץ למסך: שלט בקצה מראה מאיפה מגיע האור */
  function sunSign(p) { var s = g.screen(p), w = cv.clientWidth, h = cv.clientHeight; if (!s || s[0] > 0 && s[0] < w && s[1] > 0 && s[1] < h) return; labels.push(['sun', Math.max(44, Math.min(w - 44, s[0])), Math.max(200, Math.min(h - 40, s[1])), s[0] > w / 2 ? tr('שמש', 'Sun') + ' ➜' : '⬅ ' + tr('שמש', 'Sun'), '#FFC94A']); }
  function inset(on, text) {
    var e = $('inset'); if (!on) { e.hidden = true; return null; }
    var W = cv.clientWidth, H = cv.clientHeight, s = Math.round(Math.max(104, Math.min(W * .34, H * .42, 230))), x = EN ? 10 : W - s - 10;
    e.hidden = false; e.style.cssText = 'left:' + x + 'px;top:8px;width:' + s + 'px;height:' + s + 'px'; if (e.firstChild.textContent !== text) e.firstChild.textContent = text; return [x, 8, s, s];
  }
  function draw() {
    if (!g || g.lost()) return;
    labels = []; labels.off = [0, 0]; var c = eye(), i, box = null; labels.cam = c;
    if (tab === 'day') {
      inset(false); g.frame(c); sun([9, 0, 0], 1.1); sunSign([9, 0, 0]);
      earth([0, 0, 0], 1, S.earthAxes(0, S.TILT, S.solar(shown, 'il'), S.PLACE.il[1]), [1, 0, 0], ['il', 'jp', 'ny'], true);
    } else if (tab === 'year') {
      var L = S.sunLon(shown), s = S.toSun(L), p = s.map(function (v) { return -v * 4.1; }), ax = S.earthAxes(L, S.TILT * tiltShown, 9, S.PLACE.il[1]);
      box = inset(true, tr('כדור הארץ מקרוב', 'Earth up close')); g.frame(c);
      g.orbit(4.1, [.55, .66, 1, .7]); sun([0, 0, 0], .85); earth(p, .6, ax, s, [], true);
      if (box) {
        labels.cam = { eye: add([0, 0, 0], V.cross(s, [0, 1, 0]), 5.4), at: [0, 0, 0], fov: .5 }; labels.off = [box[0], box[1]]; g.frame(labels.cam, box); earth([0, 0, 0], 1, ax, s, [], true, true);
        label('il', S.onEarth(ax, S.PLACE.il[0], S.PLACE.il[1]), NAMES.il, '#FFD86B');
      }
    } else if (tab === 'moon') {
      var a = S.moonAngle(shown), d = S.toSun(a), m = d.map(function (v) { return v * 2.8; }), x = d.map(function (v) { return -v; }), max = [x, V.cross([0, 1, 0], x), [0, 1, 0]];
      box = inset(true, tr('כך רואים מישראל', 'The view from Israel')); g.frame(c);
      g.orbit(2.8, [.7, .75, .95, .8], a * S.R); sun([8.6, 0, 0], 1.2); sunSign([8.6, 0, 0]);
      earth([0, 0, 0], .8, S.earthAxes(0, S.TILT, 12 + a / 15, S.PLACE.il[1]), [1, 0, 0], ['il'], false);
      g.ball({ k: 'moon', p: m, r: .36, ax: max, L: [1, 0, 0], A: [1, 1, 1] }); label('moon', add(m, [0, .5, 0]), tr('הירח', 'Moon'), '#E6E6EE');
      if (box) { g.frame({ eye: [0, 0, 0], at: d, fov: .35 }, box); g.ball({ k: 'moon', p: m, r: .36, ax: max, L: [1, 0, 0], A: [1, 1, 1] }); }
    } else {
      inset(false); g.frame(c); sun([0, 0, 0], 1.05);
      P.forEach(function (q) { g.orbit(q.R, [.55, .66, 1, pick === null ? .5 : .3]); });
      for (i = 0; i < 8; i++) {
        var q = P[i], o = planetPos(i), l = V.norm(o.map(function (v) { return -v; })), ti = q.s.tilt * S.R, rot = clock * .35 * (q.s.rot < 0 ? -1 : 1), z = [Math.sin(ti), Math.cos(ti), 0], e1 = [Math.cos(ti), -Math.sin(ti), 0], e2 = V.cross(z, e1), cs = Math.cos(rot), sn = Math.sin(rot);
        var axs = [e1.map(function (v, j) { return v * cs + e2[j] * sn; }), e1.map(function (v, j) { return -v * sn + e2[j] * cs; }), z];
        if (q.k === 'earth') earth(o, q.r, axs, l, [], pick === i); else { g.ball({ k: q.k, p: o, r: q.r, ax: axs, L: l, A: q.col[0], B: q.col[1], C: q.col[2], t: q.t || 0 }); if (pick === i) g.ball({ k: 'flat', p: o, r: [q.r * .013, q.r * .013, q.r * 1.32], ax: axs, A: [1, .62, .2] }); }
        if (i === 5) g.ring({ ax: axs, p: o, R: [q.r * 1.25, q.r * 2.25], c: [.93, .83, .62, 1], planet: q.r, L: l });
        if (pick === null) label('p' + i, add(o, [0, q.r + .35, 0]), q.n, '#DDE4FF');
      }
    }
    paint();
  }
  var pool = {};
  function paint() {
    var seen = {}; labels.forEach(function (l) { var e = pool[l[0]]; if (!e) { e = pool[l[0]] = document.createElement('b'); $('labels').appendChild(e); } seen[l[0]] = 1; e.hidden = false; if (e.textContent !== l[3]) { e.textContent = l[3]; e.dir = l[0] === 'sun' ? 'ltr' : 'auto'; e.style.color = l[4]; } e.style.transform = 'translate(' + l[1].toFixed(1) + 'px,' + l[2].toFixed(1) + 'px) translate(-50%,-125%)'; });
    Object.keys(pool).forEach(function (k) { if (!seen[k]) pool[k].hidden = true; });
  }

  /* ---------- לולאה: עובדת רק כשמשהו זז ---------- */
  var raf = 0, last = 0;
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; var dt = last ? Math.min(.05, (now - last) / 1000) : .016, k = still ? 1 : 1 - Math.exp(-dt * 9), kc = still ? 1 : 1 - Math.exp(-dt * 4.5), T0 = T[tab], busy = playing; last = now;
    if (playing) { t += T0.speed * dt; var top = T0.max + (T0.min || 0), low = T0.min || 0; if (t >= top) { t -= top - low; shown -= top - low; } track(); read(); }
    if (playing || pick !== null) clock += dt;
    function go(o, p, to, e, q) { var d = to - o[p]; if (Math.abs(d) < e) o[p] = to; else { o[p] += d * q; busy = true; } }
    var b = { s: shown, i: tiltShown }; go(b, 's', t, .002, playing ? .5 : k); go(b, 'i', tilt, .003, k); shown = b.s; tiltShown = b.i;
    if (tab === 'day' && follow) { var ax = S.earthAxes(0, S.TILT, S.solar(shown, 'il'), S.PLACE.il[1]), n = S.onEarth(ax, S.PLACE.il[0], S.PLACE.il[1]), y = near(aim.yaw, Math.atan2(n[0], n[2])), df = y - aim.yaw; if (Math.abs(df) > .95) aim.yaw += df - Math.sign(df) * .95; }
    if (tab === 'sys' && pick !== null) aim.at = planetPos(pick);
    go(cam, 'yaw', aim.yaw, .001, kc); go(cam, 'pitch', aim.pitch, .001, kc); go(cam, 'r', aim.r, .002, kc); cam.at = cam.at.slice(); [0, 1, 2].forEach(function (i) { go(cam.at, i, aim.at[i], .001, kc); });
    draw(); if ((busy || (pick !== null && !still)) && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function track() { if (tab === 'year') { if (tilt) span = [t, t]; else span = [Math.min(span[0], t), Math.max(span[1], t)]; } }

  /* ---------- פעולות ---------- */
  var follow = true, timer = 0;
  function open(k) {
    play(false); tab = k; var q = T[k]; t = shown = q.start; pick = null; state = 'ask'; hint = false; wrong = {}; note = ''; moved = {}; tilt = tiltShown = 1; span = [t, t]; follow = true;
    var s = $('t'); s.min = q.min || 0; s.max = k === 'day' ? 23.75 : k === 'year' ? 364 : q.max; s.step = q.step; s.value = t;
    document.querySelectorAll('#tabs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === k); });
    view(true); extra(); read(); task(); wake();
  }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) open(b.dataset.tab); });
  $('t').addEventListener('input', function () { var q = T[tab]; if (playing) play(false); t = +this.value; shown = S.mod(shown, tab === 'moon' ? 31 : q.max); moved[tab] = 1; follow = true; track(); read(); wake(); clearTimeout(timer); timer = setTimeout(check, 450); });
  $('play').addEventListener('click', function () { moved[tab] = 1; follow = true; if (playing) { t = Math.round(t / T[tab].step) * T[tab].step; if (tab !== 'moon') t = S.mod(t, T[tab].max); else t = Math.max(1, Math.min(30, t)); shown = t; } play(!playing); read(); });
  document.querySelector('.panel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a.split(':'), m = MIS[tab][step[tab]];
    if (a[0] === 'hint') { hint = true; task(); }
    else if (a[0] === 'go') { step[tab]++; state = 'ask'; hint = false; wrong = {}; moved = {}; span = [t, t]; task(); }
    else if (a[0] === 'again') { step[tab] = 0; state = 'ask'; hint = false; wrong = {}; moved = {}; span = [t, t]; task(); }
    else if (a[0] === 'next') open(a[1]);
    else if (a[0] === 'hub') location.href = '../grade6-learning/';
    else if (a[0] === 'o') { if (+a[1] === m.r) win(); else { wrong[a[1]] = 1; hint = true; task(); } }
    else if (a[0] === 'this') { if (pick === m.want) win(); else { note = tr('לא ', 'Not ') + P[pick].n + tr('. ממשיכים לחפש.', '. Keep looking.'); hint = true; task(); } }
    else if (a[0] === 'tilt') { tilt = tilt ? 0 : 1; span = [t, t]; moved[tab] = 1; extra(); read(); wake(); clearTimeout(timer); timer = setTimeout(check, 450); $('extra').firstChild.focus({ preventScroll: true }); }
    else if (a[0] === 'all') goPlanet(null);
    else if (a[0] === 'nxt') goPlanet(pick === null ? 0 : (pick + 1) % 8);
    else if (a[0] === 'prev') goPlanet(pick === null ? 7 : (pick + 7) % 8);
  });
  var drag = null;
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, d: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var x = e.clientX - drag.x, y = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(x) + Math.abs(y); turn(-x * .008, y * .006); });
  function turn(x, y) { follow = false; aim.yaw += x; aim.pitch = Math.max(-1.2, Math.min(1.45, aim.pitch + y)); cam.yaw = aim.yaw; cam.pitch = aim.pitch; wake(); }
  cv.addEventListener('pointerup', function (e) {
    var d = drag; drag = null; if (!d || d.d > 8 || tab !== 'sys' || pick !== null || !g) return;
    var r = cv.getBoundingClientRect(), best = null, bd = 44; P.forEach(function (_, i) { var s = g.screen(planetPos(i)); if (!s) return; var q = Math.hypot(s[0] - e.clientX + r.left, s[1] - e.clientY + r.top); if (q < bd) { bd = q; best = i; } }); if (best !== null) goPlanet(best);
  });
  cv.addEventListener('pointercancel', function () { drag = null; });
  cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { e.preventDefault(); turn(k[0], k[1]); } });
  if (g) g.onrestore = wake;
  addEventListener('resize', wake); if (window.ResizeObserver) new ResizeObserver(wake).observe(cv); document.addEventListener('visibilitychange', wake);
  open({ day: 1, year: 1, moon: 1, sys: 1 }[location.hash.slice(1)] ? location.hash.slice(1) : IDS.filter(function (k) { return step[k] < 4; })[0] || 'day');
  window.SPACELAB = { state: function () { return { tab: tab, t: t, step: step[tab], state: state, done: done, pick: pick, gl: !!g }; } };
})();
