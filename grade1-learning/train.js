/* TRAIN — כיתה א׳: הרכבת שגדלה (25/12/2026). נטען אחרי flow.js.
   · כל שיעור שהושלם מוסיף קרון עם חיה. על הקרון כתוב סימן השיעור (אות, תנועה או סימן חשבון).
   · כל 3 קרונות: תחנה, ובה בוחרים מזכרת אחת מתוך שלוש. לא בחרו? מחכה שם 🎁 גם בדף הבית.
   · אין מנעולים. סבב שלא הצליח לא מוריד כלום, והמקום הריק ברכבת מחכה.
   · הקרונות נגזרים מ-prog.pages[..].mastered, ולכן גם מה שהושלם לפני הרכבת כבר מחובר אליה.
   נשמר ב-prog.train: {at:{שיעור:זמן החיבור}, gifts:{מספר תחנה:מספר מזכרת 1..3}}. אובייקטים ומספרים בלבד, בגלל המיזוג בענן.
   להסרה: למחוק את train.js, train.css, test/train.test.js והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var LEG = 3;

  /* ================= חיות: [ציור, שם, שם באנגלית] ================= */
  /* קרון של אות: חיה שמתחילה באות הזאת. לאות ו אין חיה מתאימה, ולכן שם היא סתם נוסעת */
  var BY_LETTER = {
    'א': ['🦁', 'אריה', 'lion'], 'ב': ['🦆', 'ברווז', 'duck'], 'ג': ['🐪', 'גמל', 'camel'], 'ד': ['🐻', 'דוב', 'bear'], 'ה': ['🦛', 'היפופוטם', 'hippo'],
    'ו': ['🐨', 'קואלה', 'koala'], 'ז': ['🦓', 'זברה', 'zebra'], 'ח': ['🐱', 'חתול', 'cat'], 'ט': ['🦚', 'טווס', 'peacock'], 'י': ['🦉', 'ינשוף', 'owl'],
    'כ': ['🐶', 'כלב', 'dog'], 'ל': ['🐳', 'לווייתן', 'whale'], 'מ': ['🦣', 'ממותה', 'mammoth'], 'נ': ['🐍', 'נחש', 'snake'], 'ס': ['🐴', 'סוס', 'horse'],
    'ע': ['🐭', 'עכבר', 'mouse'], 'פ': ['🐘', 'פיל', 'elephant'], 'צ': ['🐸', 'צפרדע', 'frog'], 'ק': ['🐵', 'קוף', 'monkey'], 'ר': ['🦝', 'רקון', 'raccoon'],
    'ש': ['🦊', 'שועל', 'fox'], 'ת': ['🐊', 'תנין', 'crocodile']
  };
  /* שאר השיעורים, לפי הסדר ב-DATA.PAGES. שיעור חדש: להוסיף חיה */
  var REST = [
    ['🦔', 'קיפוד', 'hedgehog'], ['🐰', 'ארנב', 'rabbit'], ['🦒', 'ג׳ירפה', 'giraffe'], ['🐧', 'פינגווין', 'penguin'], ['🐢', 'צב', 'turtle'], ['🦋', 'פרפר', 'butterfly'],
    ['🐝', 'דבורה', 'bee'], ['🐞', 'חיפושית', 'ladybug'], ['🐟', 'דג', 'fish'], ['🐬', 'דולפין', 'dolphin'], ['🐙', 'תמנון', 'octopus'], ['🦀', 'סרטן', 'crab'],
    ['🐌', 'חילזון', 'snail'], ['🐜', 'נמלה', 'ant'], ['🐔', 'תרנגולת', 'hen'], ['🐥', 'אפרוח', 'chick'], ['🦜', 'תוכי', 'parrot'], ['🦩', 'פלמינגו', 'flamingo'],
    ['🦢', 'ברבור', 'swan'], ['🦅', 'נשר', 'eagle'], ['🐦', 'ציפור', 'bird'], ['🐺', 'זאב', 'wolf'], ['🐯', 'טיגריס', 'tiger'], ['🐆', 'נמר', 'leopard'],
    ['🐼', 'פנדה', 'panda'], ['🦘', 'קנגורו', 'kangaroo'], ['🦥', 'עצלן', 'sloth'], ['🦦', 'לוטרה', 'otter'], ['🦫', 'בונה', 'beaver'], ['🐿️', 'סנאי', 'squirrel'],
    ['🦌', 'אייל', 'deer'], ['🐮', 'פרה', 'cow'], ['🐑', 'כבשה', 'sheep'], ['🐐', 'עז', 'goat'], ['🦙', 'למה', 'llama'], ['🦏', 'קרנף', 'rhino'],
    ['🦍', 'גורילה', 'gorilla'], ['🦈', 'כריש', 'shark'], ['🦭', 'כלב ים', 'seal'], ['🦑', 'דיונון', 'squid'], ['🐡', 'אבו־נפחא', 'pufferfish'], ['🦎', 'לטאה', 'lizard'],
    ['🦇', 'עטלף', 'bat'], ['🐹', 'אוגר', 'hamster'], ['🐂', 'שור', 'ox'], ['🐓', 'תרנגול', 'rooster'], ['🦡', 'גירית', 'badger'], ['🕊️', 'יונה', 'dove'],
    ['🦗', 'צרצר', 'cricket'], ['🐲', 'דרקון', 'dragon'], ['🦄', 'חד־קרן', 'unicorn'], ['🦕', 'דינוזאור', 'dinosaur'], ['🐃', 'תאו', 'buffalo']
  ];
  var GIFTS = [['🎈', '🌻', '⭐'], ['🌈', '🍦', '🪁'], ['🎡', '🌴', '🏰'], ['⛲', '🍭', '🚀'], ['🎪', '🌷', '👑']];

  /* ================= חוקים, בלי דף (נבדקים ב-test/train.test.js) ================= */
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function state(prog) { var t = prog.train = obj(prog.train); t.at = obj(t.at); t.gifts = obj(t.gifts); return t; }
  function animals(pages) {      /* שיעור → חיה, קבוע ולא תלוי בסדר ההשלמה */
    var o = {}, n = 0;
    pages.forEach(function (p) { o[p.id] = (p.kind === 'letter' && BY_LETTER[p.letters[0]]) || REST[n++ % REST.length]; });
    return o;
  }
  /* הקרונות לפי סדר החיבור. שיעורים בלי זמן (מלפני הרכבת) עומדים ראשונים, לפי סדר החומר */
  function cars(prog, pages) {
    var at = obj(obj(prog.train).at);
    return pages.map(function (p, i) { return { id: p.id, i: i, t: +at[p.id] || 0 }; })
      .filter(function (c) { return (prog.pages[c.id] || {}).mastered; })
      .sort(function (a, b) { return a.t - b.t || a.i - b.i; });
  }
  function empty(n, total) { return Math.min(LEG - n % LEG, total - n); }      /* כמה מקומות ריקים עד התחנה הבאה */
  function choices(s) { return GIFTS[(s - 1) % GIFTS.length]; }
  function gift(prog, s) { return choices(s)[obj(obj(prog.train).gifts)[s] - 1] || null; }

  var RULES = { LEG: LEG, BY_LETTER: BY_LETTER, REST: REST, GIFTS: GIFTS, state: state, animals: animals, cars: cars, empty: empty, choices: choices, gift: gift };
  if (typeof module !== 'undefined' && module.exports) { module.exports = RULES; return; }

  /* ================= תצוגה ================= */
  var HM = W.HM; if (!HM || !W.FLOW) return;
  var h = HM.h, tr = HM.tr, P = DATA.PAGES, ANI = animals(P);
  var RM = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ENGINE = '<svg viewBox="0 0 92 84" aria-hidden="true"><g class="tn-puff" fill="#fff" stroke="#D8E4D4" stroke-width="2"><circle cx="24" cy="12" r="8"/><circle cx="37" cy="7" r="5"/></g>' +
    '<path d="M18 24h16l-3 14H21z" fill="#1E4634"/><rect x="8" y="36" width="50" height="30" rx="13" fill="#d6336c"/><path d="M50 16h36v50H50z" fill="#a3214f"/><rect x="45" y="11" width="46" height="8" rx="4" fill="#1E4634"/>' +
    '<rect x="58" y="25" width="20" height="17" rx="4" fill="#ffe29a"/><circle cx="10" cy="49" r="5" fill="#FFB627"/><path d="M4 68h84v5H0z" fill="#1E4634"/>' +
    '<g fill="#FFB627" stroke="#1E4634" stroke-width="4"><circle cx="22" cy="73" r="8"/><circle cx="43" cy="73" r="8"/><circle cx="71" cy="71" r="10"/></g></svg>';
  function wiggle(b) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
  function glide(strip, to) { if (RM || !strip.scrollTo) strip.scrollLeft = to; else strip.scrollTo({ left: to, behavior: 'smooth' }); }

  function car(c, k) {
    var a = ANI[c.id], name = tr(a[1], a[2]), p = P[c.i];
    var b = h('button', 'tn-car c' + k % 5, '<span class="tn-ani" aria-hidden="true">' + a[0] + '</span><span class="tn-box" aria-hidden="true">' + p.icon + '</span>');
    b.type = 'button'; b.setAttribute('aria-label', name + ', ' + p.title);
    b.onclick = function () { wiggle(b); HM.say([name]); };
    return b;
  }
  /* בחירת מזכרת: שלושה כפתורים גדולים */
  function picker(s, done) {
    var box = h('div', 'tn-pick'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', tr('בוחרים מזכרת מהתחנה', 'Choose a souvenir from the station'));
    choices(s).forEach(function (g, k) {
      var b = h('button', 'tn-gift', g); b.type = 'button'; b.setAttribute('aria-label', tr('מזכרת ', 'Souvenir ') + (k + 1));
      b.onclick = function () { state(prog).gifts[s] = k + 1; save(); done(); };
      box.appendChild(b);
    });
    return box;
  }
  function post(s, repaint) {
    var g = gift(prog, s);
    if (g) return h('div', 'tn-post', '<span aria-hidden="true">' + g + '</span>');
    var b = h('button', 'tn-post open', '<span aria-hidden="true">🎁</span>'); b.type = 'button'; b.setAttribute('aria-label', tr('מתנה מהתחנה', 'A present from the station'));
    b.onclick = function () { repaint(s); };
    return b;
  }
  /* מצייר את הרכבת בתוך host. fresh: השיעור שהקרון שלו מתחבר עכשיו. open: תחנה שבוחרים בה מזכרת */
  function paint(host, fresh, open) {
    var list = cars(prog, P), n = list.length, strip = h('div', 'tn-strip'), eng = h('button', 'tn-eng', ENGINE), k;
    host.innerHTML = ''; host.className = 'tn' + (open ? ' party' : '');
    host.setAttribute('role', 'group'); host.setAttribute('aria-label', tr('הרכבת שלי. קרונות: ', 'My train. Cars: ') + n);
    /* כמה לגלול כדי לראות את הקרון האחרון ואת המקום שאחריו */
    function tail() { var c = strip.querySelectorAll('.tn-car'), last = c[c.length - 1]; return last ? Math.max(0, last.offsetLeft + last.offsetWidth * 2.2 - strip.clientWidth) : 0; }
    eng.type = 'button'; eng.setAttribute('aria-label', tr('הקטר: רואים את כל הרכבת', 'The engine: see the whole train'));
    eng.onclick = function () { wiggle(eng); strip.scrollLeft = 0; setTimeout(function () { glide(strip, tail()); }, 700); };
    strip.appendChild(eng);
    function again(s) { paint(host, null, s); }
    list.forEach(function (c, i) {
      var x = car(c, i); if (c.id === fresh) x.classList.add('join'); strip.appendChild(x);
      if ((i + 1) % LEG === 0) strip.appendChild(post((i + 1) / LEG, again));
    });
    var left = empty(n, P.length);
    for (k = 0; k < left; k++) strip.appendChild(h('div', 'tn-slot' + (k ? '' : ' next')));
    if (left > 0) strip.appendChild(h('div', 'tn-post far', '<span aria-hidden="true">🚉</span>'));
    host.appendChild(strip);
    if (open) host.appendChild(picker(open, function () { again(0); }));
    strip.scrollLeft = tail();
  }

  /* דף הבית */
  var homeBox = h('div', 'tn'), start = document.querySelector('#screen-home .fl-start'); start.parentNode.insertBefore(homeBox, start);
  var home = W.renderHome; W.renderHome = function () { home.apply(this, arguments); try { paint(homeBox); } catch (e) {} };

  /* סוף סבב: הקרון מתחבר, וכל קרון שלישי מגיע לתחנה */
  var endBox = h('div', 'tn'); el('endCeleb').parentNode.insertBefore(endBox, el('endCeleb'));
  var fin = W.finishRound;
  W.finishRound = function () {
    var id = DATA.PAGES[roundPage].id, had = (prog.pages[id] || {}).mastered;
    fin.apply(this, arguments);
    try {
      endBox.innerHTML = ''; endBox.className = '';
      if (roundReview) return;
      var fresh = !had && (prog.pages[id] || {}).mastered ? id : null, s = 0;
      if (fresh) {
        state(prog).at[id] = Date.now(); save();
        var n = cars(prog, P).length; if (n % LEG === 0 && !gift(prog, n / LEG)) s = n / LEG;
      }
      paint(endBox, fresh, s);
      if (s) setTimeout(function () { if (endBox.querySelector('.tn-pick') && !el('screen-end').classList.contains('hidden')) HM.say([tr('הגענו לתחנה! בוחרים מזכרת לרכבת', 'We reached the station! Choose a souvenir for the train')]); }, 2800);
    } catch (e) {}
  };

  W.TRAIN = RULES;
  if (!el('screen-home').classList.contains('hidden')) paint(homeBox);
})(typeof window === 'undefined' ? {} : window);
