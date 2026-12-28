/* העיתון של כיתה ה׳: לכל נושא ידיעה. לומדים, והידיעה נכתבת: כותרת, תמונה, סיפור, וחותם זהב (28/12/2026).
   הילד הוא העורך: הוא בוחר איזו ידיעה עולה לשער.
   הכול מחושב מהרמות שהמרכז כבר שומר (hub5ProgV1:me), ולכן אין כאן התקדמות שאפשר לאבד. בלי מטבעות ובלי נעילות.
   נשמר רק מה הילד כבר ראה, ומה בחר לשער: paperV1:g5 = {seen: {נושא: שלב}, lead: נושא}.
   נושא חדש צריך ידיעה ב-NEWS (הבדיקה content.test.js שומרת על זה). */
(function () {
  'use strict';
  var BASE = 'hub5ProgV1', KEY = 'paperV1:g5';
  /* נושא: [תמונה, כותרת, סיפור] */
  var NEWS = {
    'g5h-binyan': ['🏗️', 'שלוש אותיות בנו משפחה שלמה', 'מן השורש כ־ת־ב נולדו כתב, הכתיב, נכתב והתכתב. כל אחד בבניין משלו.'],
    'g5h-verb': ['⏱️', 'הפועל גילה הכול: מי ומתי', 'הלכתי, הולכת, נלך. מילה אחת סיפרה גם מי הולך וגם באיזה זמן.'],
    'g5h-noun': ['🤝', 'שתי מילים חתמו על שותפות', 'בית וספר נסמכו זה לזה, ונולד בית ספר. וברבים? בתי ספר.'],
    'g5h-syntax': ['🧩', 'נעלם הנשוא, והמשפט נתקע', 'הילד שישב ליד החלון... ומה קרה לו? בלי נשוא אי אפשר לדעת.'],
    'g5h-conn': ['🔗', 'מילה קטנה הפכה את הסיפור', 'ירד גשם, ולכן נשארנו. ירד גשם, ובכל זאת יצאנו. רק מילות הקישור השתנו.'],
    'g5h-words': ['💬', 'יצא מכליו, והכלים בסדר גמור', 'כשאומרים שאדם יצא מכליו, מתכוונים שהוא התרגז מאוד. שום צלחת לא נשברה.'],
    'g5h-spell': ['🎯', 'קרא ספר או קרע ספר?', 'אות אחת הפרידה בין ספרייה שמחה לספרייה עצובה. מזל שמישהו בדק.'],
    'g5h-read': ['🔍', 'התשובה חיכתה בתוך הקטע', 'במקום לנחש, חזרו אל הקטע, חיפשו הוכחה ומצאו אותה.'],
    'g5t-camp': ['⛺', 'שנים עשר שבטים, ארבעה דגלים', 'המפקד הסתיים, והמשכן עומד במרכז. סביבו חונים השבטים, כל אחד במקומו.'],
    'g5t-journey': ['🎺', 'חצוצרות הכסף נשמעו: יוצאים לדרך', 'בני ישראל נסעו מהר סיני. בדרך התאוו לבשר, וה׳ שלח להם שלו.'],
    'g5t-spies': ['🍇', 'אשכול אחד, ושניים נושאים אותו', 'ארבעים יום תרו המרגלים את הארץ. יהושע וכלב אמרו: טובה הארץ מאוד מאוד.'],
    'g5t-korach': ['🌸', 'בבוקר פרח רק מטה אחד', 'אחרי מחלוקת קורח הונחו המטות באוהל מועד. מטה אהרן פרח וגמל שקדים.'],
    'g5t-meriva': ['💧', 'מים רבים יצאו מן הסלע', 'משה ואהרן נצטוו לדבר אל הסלע, ומשה הכה בו פעמיים. לכן לא יביאו את העם לארץ.'],
    'g5t-balaam': ['🗣️', 'בא לקלל, ויצא מברך', 'האתון ראתה את המלאך לפני בלעם. ובסוף הוא אמר: מה טובו אוהליך יעקב.'],
    'g5t-heirs': ['👭', 'חמש אחיות שאלו, וקיבלו תשובה', 'בנות צלפחד ביקשו נחלה בארץ. ה׳ אמר למשה שהן צודקות.'],
    'g5t-gates': ['🗺️', 'הבטחה על גדות הירדן', 'בני גד ובני ראובן ביקשו נחלה ממזרח לירדן, והבטיחו לעבור חלוצים לפני אחיהם.'],
    'g5n-hana': ['🕯️', 'בשילה התפללה אישה בלי קול', 'חנה ביקשה מה׳ בן. נולד לה שמואל, והוא גדל לפני ה׳ בשילה.'],
    'g5n-ark': ['🐄', 'שתי פרות הלכו ישר, והארון שב', 'שבעה חודשים היה ארון ה׳ בשדה פלשתים. הפרות הובילו את העגלה אל בית שמש.'],
    'g5n-king': ['👑', 'חיפש אתונות, ומצא מלוכה', 'שאול בן קיש יצא לחפש את אתונות אביו, ובסוף הדרך משח אותו שמואל בשמן.'],
    'g5n-saul': ['📜', 'שמואל למלך: הנה שמוע מזבח טוב', 'שאול לא עשה כל מה שציווה ה׳, ושמואל הודיע לו שהמלוכה תעבור לאחר.'],
    'g5n-david': ['🪨', 'חמש אבנים, קלע אחד', 'הרועה מבית לחם יצא אל גוליית בשם ה׳. אבן אחת הספיקה.'],
    'g5n-flight': ['🏹', 'חיצים בשדה היו סימן סודי', 'יונתן ירה חיצים, וכך ידע דוד חברו שעליו לברוח משאול.'],
    'g5n-desert': ['🏜️', 'במערה בעין גדי: דוד לא פגע במלך', 'דוד יכול היה לפגוע בשאול, אבל כרת רק את כנף מעילו.'],
    'g5n-gilboa': ['⛰️', 'יום קשה בהר הגלבוע', 'שאול ובניו נפלו במלחמה. אנשי יבש גלעד הלכו כל הלילה כדי להביא אותם לקבורה.'],
    'g5s-metals': ['🧲', 'לא כל מתכת נמשכת למגנט', 'ברזל נמשך. אלומיניום ונחושת לא. אבל כולן מוליכות חום וחשמל.'],
    'g5s-ores': ['♻️', 'פחית ישנה חזרה כפחית חדשה', 'אלומיניום אפשר למחזר שוב ושוב, וכך כורים פחות וחוסכים אנרגיה.'],
    'g5s-salts': ['🧂', 'המלח נעלם בכוס, ואז שב', 'הוא לא נעלם באמת, רק התמוסס. כשהמים התאדו, נשארו גבישים.'],
    'g5s-food': ['🥗', 'אין מאכל אחד שיש בו הכול', 'הגוף צריך פחמימות, חלבונים, שומנים, ויטמינים ומים. לכן כדאי לגוון.'],
    'g5s-digest': ['🍎', 'מסע התפוח: מן הפה אל הדם', 'פה, ושט, קיבה. במעי הדק חומרי המזון עוברים אל הדם ומגיעים לכל הגוף.'],
    'g5s-breath': ['🌬️', 'מיליוני שקיות אוויר בגוף אחד', 'בנאדיות שבריאות עובר החמצן אל הדם, והפחמן הדו־חמצני יוצא.'],
    'g5s-space': ['🪐', 'שמונה כוכבי לכת, שמש אחת', 'צדק הוא הגדול ביותר, כוכב חמה הקטן ביותר, ואנחנו שלישיים מן השמש.'],
    'g5s-design': ['🛠️', 'הדגם נשבר, והממציאה חייכה', 'בדיקה מגלה מה לשפר. משפרים, ובודקים שוב.']
  };
  var SEC = { hebrew: 'מדור השפה', torah: 'חדשות מן המדבר', navi: 'כתבנו בימי שמואל', science: 'מדע וגילויים' };
  var SAY = ['הידיעה עוד לא נכתבה', 'יש כותרת', 'נוספה תמונה', 'הכתבה מלאה', 'חותם זהב'], TODO = ['לומדים, והכותרת נכתבת', 'עוד קצת, ותהיה תמונה', 'עוד קצת, והסיפור ייכתב', 'עוד קצת, ויהיה חותם זהב', ''];
  var NEXT = [0, 1, 3, 5, 8];   /* מאיזו רמה שהושלמה מתחיל כל שלב. שלב 1 מתחיל כבר אחרי הסבב הראשון */
  function rd(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function stage(p) { p = p || {}; var m = +p.mastery || 0, s = p.rounds ? 1 : 0; for (var i = 1; i < 5; i++) if (m >= NEXT[i]) s = i; return s; }
  /* מה בשער: מה שהילד בחר, ואם לא בחר, הידיעה הכי מפותחת */
  function lead(L, id) { var on = L.filter(function (x) { return x.g; }); return on.filter(function (x) { return x.t.id === id; })[0] || on.slice().sort(function (a, b) { return b.g - a.g; })[0] || null; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var pick = '', all = [];
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function pic(x) { return '<span class="pp-pic" aria-hidden="true">' + (x.g > 1 ? x.n[0] : '') + '</span>'; }
  function draw() {
    var box = document.getElementById('paper'), L = (window.HUB_CFG ? window.HUB_CFG.subjects : []).filter(function (s) { return s.books; }); if (!box || !L.length) return;
    var prog = rd(BASE + ':' + (rd(BASE + ':profiles').active || 'me')).prog || {}, S = rd(KEY), seen = S.seen = S.seen || {}, grew = null;
    all = []; L.forEach(function (s) { s.books[0].topics.forEach(function (t) { var g = stage(prog[t.id]), x = { s: s, t: t, g: g, n: NEWS[t.id] || ['📰', t.name, t.desc] }; if (g > (+seen[t.id] || 0)) { seen[t.id] = g; grew = x; } all.push(x); }); });
    if (grew) { pick = grew.s.id; save(S); }
    if (!L.some(function (s) { return s.id === pick; })) pick = L[0].id;
    var F = lead(all, S.lead), cur = all.filter(function (x) { return x.s.id === pick; }), have = cur.filter(function (x) { return x.g; }).length, n = all.filter(function (x) { return x.g; }).length;
    box.innerHTML = '<div class="pp-mast"><h2>העיתון של כיתה ה׳</h2><p role="status">' + (grew ? '🎉 ' + esc(grew.t.name) + ': ' + SAY[grew.g] + '!' : n ? n + ' ידיעות מתוך ' + all.length : 'לומדים נושא, והידיעה הראשונה נכתבת') + '</p></div>'
      + (F ? '<button type="button" class="pp-lead g' + F.g + '" data-t="' + F.t.id + '"><small>' + esc(SEC[F.s.id] || F.s.name) + '</small><strong>' + esc(F.n[1]) + '</strong>' + pic(F) + (F.g > 2 ? '<span class="pp-txt">' + esc(F.n[2]) + '</span>' : '<span class="pp-todo">' + TODO[F.g] + '</span>') + '</button>' : '')
      + '<div class="pp-tabs">' + L.map(function (s) { return '<button type="button" data-s="' + s.id + '" aria-pressed="' + (s.id === pick) + '">' + '<span aria-hidden="true">' + s.emoji + '</span>' + esc(s.name) + '</button>'; }).join('') + '</div>'
      + '<h3>' + esc(SEC[pick] || '') + (have === cur.length ? ' <b>העמוד מלא!</b>' : '') + '</h3>'
      + cur.map(function (x) {
        return '<div class="pp-row g' + x.g + (grew === x ? ' up' : '') + '"><button type="button" class="pp-go" data-t="' + x.t.id + '">' + pic(x) + '<span class="pp-h">' + (x.g ? '<small>' + esc(x.t.name) + '</small>' + esc(x.n[1]) : esc(x.t.name)) + (x.g ? '' : '<i></i><i></i>') + '<em>' + (x.g === 4 ? '⭐ ' + SAY[4] : TODO[x.g]) + '</em></span></button>'
          + (x.g ? '<button type="button" class="pp-pin" data-lead="' + x.t.id + '" aria-pressed="' + (F === x) + '">' + (F === x ? '📌 בשער' : 'לשער') + '</button>' : '') + '</div>';
      }).join('');
  }
  var css = document.createElement('style');
  css.textContent = '#paper{margin:22px 0 0;scroll-margin-top:62px;padding:14px 12px 6px;background:#FBF7EC;border:1px solid #CFC5AB;box-shadow:0 2px 0 #fff,0 5px 0 #E4DCC6,0 6px 0 #CFC5AB;color:#26231C}:where(#paper) button{font:inherit;color:inherit;cursor:pointer}'
    + '.pp-mast{border-bottom:4px double #26231C;text-align:center;padding-bottom:6px}#paper h2,.pp-lead strong,.pp-h,#paper h3{font-family:"Frank Ruhl Libre","David Libre",David,"Times New Roman",serif}#paper h2{margin:0;font-size:29px;font-weight:900;line-height:1.1}.pp-mast p{margin:3px 0 0;font-size:16px;font-weight:700;color:#5E5747}'
    + '.pp-lead{display:block;width:100%;padding:10px 0 12px;border:0;border-bottom:1px solid #26231C;background:none;text-align:center}.pp-lead small{display:block;font-size:14px;font-weight:700;color:#A3291F}.pp-lead strong{display:block;font-size:27px;line-height:1.12;margin:2px 0 8px;font-weight:900;text-wrap:balance}.pp-lead .pp-pic{width:100%;height:118px;font-size:72px}.pp-txt,.pp-todo{display:block;margin-top:8px;font-size:17px;line-height:1.45}.pp-todo{color:#5E5747;font-weight:700}'
    + '.pp-pic{display:flex;align-items:center;justify-content:center;flex:none;width:58px;height:58px;font-size:34px;line-height:1;border:1px solid #26231C;background:radial-gradient(#D8CDB0 24%,transparent 26%) 0 0/7px 7px,#F1EAD6}.g0 .pp-pic,.g1 .pp-pic{border:1.5px dashed #A79C80;background:none}.g4 .pp-pic{border:3px solid #C58B00;background:#FFF3CC}.pp-lead.g1 .pp-pic{height:44px}'
    + '.pp-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:10px 0 0;border-block:1px solid #26231C}.pp-tabs button{min-height:46px;padding:4px 2px;border:0;border-inline-start:1px solid #CFC5AB;background:none;font-size:15px;font-weight:800}.pp-tabs span{display:block;font-size:20px;line-height:1.2}.pp-tabs button:first-child{border:0}.pp-tabs button[aria-pressed=true]{background:#26231C;color:#FBF7EC}'
    + '#paper h3{margin:12px 0 2px;font-size:20px}#paper h3 b{font-size:16px;color:#8A5E00}.pp-row{display:flex;align-items:center;gap:6px;border-top:1px solid #CFC5AB}.pp-go{display:flex;align-items:center;gap:10px;flex:1;min-width:0;min-height:78px;padding:9px 0;border:0;background:none;text-align:start}.pp-h{flex:1;min-width:0;font-size:19px;font-weight:800;line-height:1.15}.pp-h small,.pp-h em{display:block;font-family:system-ui,sans-serif;font-size:14px;font-weight:600;font-style:normal;color:#5E5747;line-height:1.3}.pp-h i{display:block;height:5px;margin:5px 0 0;background:#E4DCC6;width:88%}.pp-h i+i{width:60%}'
    + '.pp-pin{flex:none;min-height:44px;min-width:56px;padding:4px 8px;border:1.5px solid #26231C;background:#fff;font-size:14px;font-weight:800}.pp-pin[aria-pressed=true]{background:#A3291F;border-color:#A3291F;color:#fff}#paper .pp-pin[aria-pressed=true]{color:#fff}#paper .pp-tabs button[aria-pressed=true]{color:#FBF7EC}'
    + '@media(prefers-reduced-motion:no-preference){.pp-row.up{animation:ppInk 1.1s}@keyframes ppInk{0%{background:#FFE08A;transform:rotate(-1.2deg) scale(1.03)}100%{background:transparent}}}';
  document.head.appendChild(css);
  function start() {
    var home = document.getElementById('hubHome'), box = document.getElementById('paper'); if (!home || !box) return;
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.s) { pick = b.dataset.s; draw(); }
      else if (b.dataset.lead) { var S = rd(KEY); S.lead = b.dataset.lead; save(S); draw(); box.scrollIntoView({ block: 'start' }); }
      else if (b.dataset.t && window.LEARN_GO) window.LEARN_GO(b.dataset.t);
    });
    var on = true; draw();
    new MutationObserver(function () { var v = !home.classList.contains('h-hidden'); if (v && !on) draw(); on = v; }).observe(home, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PAPER = { stage: stage, lead: lead, NEWS: NEWS };
})();
