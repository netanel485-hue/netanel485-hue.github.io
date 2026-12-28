/* לוח השנה (28/12/2026): פרשת השבוע, חגים, מועדים וימי זיכרון, ?g=1..6. מה פתוח ומתי: shared/season.js.
   התוכן ב-data/ (נוצר מ-tools/content/moadim.py), ונטען רק כשפותחים נושא. סיפור קצר, ואז סבבים של 5 שאלות עם הסבר.
   כיתות א׳–ב׳: סיפור A ושאלות a, הכול מנוקד. ג׳–ד׳: סיפור B, שאלות n (‏a בלי ניקוד) ו-b. ה׳–ו׳: B, ושאלות b ו-c.
   נושא הושלם כשענו נכון על 80% מהשאלות שלו. נושא שהתחילו נשאר פתוח גם אחרי הזמן שלו.
   נשמר ב-"moadimV1:<ילד>" = {t: {נושא: {k: {מקום השאלה (a0, b3): 1 ידע / 0 טעה}, done: 1}}}. בלי מטבעות. יום זיכרון או צום (sad): בלי צלילים וחגיגות */
(function () {
  'use strict';
  var G = +(/[?&]g=([1-6])/.exec(location.search) || [0, 3])[1], N = G < 3, W = window.Play && Play._w, GUEST = !W || W.who === 'guest', KEY = 'moadimV1:' + (W && W.who), ROUND = 5;
  var $ = function (id) { return document.getElementById(id); }, app = $('app'), today = CAL.today();
  function U(plain, nik) { return N && nik ? nik : plain; }
  var S = { v: 1, t: {} }; if (!GUEST) try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.t && typeof o.t === 'object') S = o; } catch (e) { }
  function save() { if (!GUEST) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function rec(id) { return S.t[id] || {}; }
  document.body.className = 'g' + G;
  function head(t) { document.querySelector('.path-top h1').textContent = t; document.title = t; }
  /* שמות הנושאים בניקוד, לכיתות א׳–ב׳ */
  var NK = 'bereshit בְּרֵאשִׁית|noach נֹחַ|lech לֶךְ לְךָ|vayera וַיֵּרָא|chayei חַיֵּי שָׂרָה|toldot תּוֹלְדוֹת|vayetzei וַיֵּצֵא|vayishlach וַיִּשְׁלַח|vayeshev וַיֵּשֶׁב|miketz מִקֵּץ|vayigash וַיִּגַּשׁ|vayechi וַיְחִי|devarim דְּבָרִים|vaetchanan וָאֶתְחַנַּן|ekev עֵקֶב|ree רְאֵה|shoftim שׁוֹפְטִים|kitetze כִּי תֵצֵא|kitavo כִּי תָבוֹא|nitzavim נִצָּבִים|vayelech וַיֵּלֶךְ|haazinu הַאֲזִינוּ|rosh רֹאשׁ הַשָּׁנָה|kippur יוֹם הַכִּפּוּרִים|sukkot סֻכּוֹת|simchat שִׂמְחַת תּוֹרָה|sigd חַג הַסִּיגְד|chanuka חֲנֻכָּה|tevet10 עֲשָׂרָה בְּטֵבֵת|shemot שְׁמוֹת|vaera וָאֵרָא|bo בֹּא|beshalach בְּשַׁלַּח|yitro יִתְרוֹ|mishpatim מִשְׁפָּטִים|teruma תְּרוּמָה|tetzave תְּצַוֶּה|kitisa כִּי תִשָּׂא|vayakhel וַיַּקְהֵל|pekudei פְּקוּדֵי|vayikra וַיִּקְרָא|tzav צַו|shmini שְׁמִינִי|tazria תַזְרִיעַ|metzora מְצֹרָע|acharei אַחֲרֵי מוֹת|kedoshim קְדוֹשִׁים|emor אֱמֹר|behar בְּהַר|bechukotai בְּחֻקּוֹתַי|bamidbar בְּמִדְבַּר|naso נָשֹׂא|behaalotcha בְּהַעֲלוֹתְךָ|shlach שְׁלַח|korach קֹרַח|chukat חֻקַּת|balak בָּלָק|pinchas פִּינְחָס|matot מַטּוֹת|masei מַסְעֵי|tubishvat ט״ו בִּשְׁבָט|purim פּוּרִים|pesach פֶּסַח|shoah יוֹם הַזִּכָּרוֹן לַשּׁוֹאָה וְלַגְּבוּרָה|zikaron יוֹם הַזִּכָּרוֹן|atzmaut יוֹם הָעַצְמָאוּת|lag ל״ג בָּעֹמֶר|yerushalayim יוֹם יְרוּשָׁלַיִם|shavuot שָׁבוּעוֹת'.split('|').reduce(function (o, x) { var i = x.indexOf(' '); o[x.slice(0, i)] = x.slice(i + 1); return o; }, {});
  function name(x) { return N && NK[x.id] ? (x.k === 'p' ? 'פָּרָשַׁת ' : '') + NK[x.id] : x.n[0]; }
  function data(x) { return x.k === 'p' ? SEASON.book(x.id) : 'hagim'; }
  function pool(D) { return (N ? ['a'] : G < 5 ? ['n', 'b'] : ['b', 'c']).reduce(function (L, k) { return L.concat(D[k].map(function (q, i) { return { id: (k === 'n' ? 'a' : k) + i, q: q }; })); }, []); }
  function days(n) { return n === 1 ? U('מחר', 'מָחָר') : n === 2 ? U('בעוד יומיים', 'בְּעוֹד יוֹמַיִם') : n < 14 ? U('בעוד ', 'בְּעוֹד ') + n + U(' ימים', ' יָמִים') : U('בעוד ', 'בְּעוֹד ') + Math.round(n / 7) + U(' שבועות', ' שָׁבוּעוֹת'); }

  /* ---------- מה פתוח ---------- */
  var cur = null;
  function home() {
    cur = null; document.body.classList.remove('sad'); head(U('לוח השנה', 'לוּחַ הַשָּׁנָה')); today = CAL.today();
    var now = SEASON.open(today), on = {}; now.forEach(function (x) { on[x.id] = 1; });
    var h = now.length ? '<h2>' + U('עכשיו בלוח השנה', 'עַכְשָׁו בְּלוּחַ הַשָּׁנָה') + '</h2><div class="now">' + now.map(function (x) { var r = rec(x.id); return '<button type="button" data-t="' + x.id + '"' + (x.sad ? ' class="sad"' : '') + '><i aria-hidden="true">' + x.e + '</i><b>' + name(x) + '</b><small>' + (r.done ? U('הושלם', 'הֻשְׁלַם') + ' ✓' : r.k ? U('ממשיכים מאיפה שעצרנו', 'מַמְשִׁיכִים מֵאֵיפֹה שֶׁעָצַרְנוּ') : U('סיפור קצר ושאלות', 'סִפּוּר קָצָר וּשְׁאֵלוֹת')) + '</small><u aria-hidden="true">◀</u></button>'; }).join('') + '</div>' :
      '<p class="none">' + U('כרגע אין פרשה או חג פתוחים כאן. חוזרים כשיגיע הנושא הבא.', 'עַכְשָׁו אֵין כָּאן נוֹשֵׂא פָּתוּחַ. חוֹזְרִים כְּשֶׁיַּגִּיעַ הַנּוֹשֵׂא הַבָּא.') + '</p>';
    /* מתי כל נושא נפתח בפעם הבאה */
    var at = {}; for (var i = 1; i < 400; i++) SEASON.open(today + i).forEach(function (x) { if (!at[x.id]) at[x.id] = i; });
    h += '<h2>' + U('כל הנושאים', 'כָּל הַנּוֹשְׂאִים') + '</h2><ul class="list">' + SEASON.list().filter(function (x) { return !on[x.id]; }).map(function (x) { return [x, rec(x.id)]; }).sort(function (a, b) { return !!b[1].k - !!a[1].k || at[a[0].id] - at[b[0].id]; }).map(function (p) {
      var x = p[0], r = p[1], open = !!r.k, tag = open ? 'button' : 'div';
      return '<li class="' + (r.done ? 'done' : open ? '' : 'shut') + '"><' + tag + (open ? ' type="button" data-t="' + x.id + '"' : '') + '><i aria-hidden="true">' + x.e + '</i><span>' + (N && NK[x.id] || x.n[0].replace('פרשת ', '')) + '</span><small>' + (r.done ? U('הושלם', 'הֻשְׁלַם') + ' ✓' : open ? U('ממשיכים', 'מַמְשִׁיכִים') : days(at[x.id])) + '</small></' + tag + '></li>'; }).join('') + '</ul>';
    app.innerHTML = h; scrollTo(0, 0);
  }

  /* ---------- נושא ---------- */
  var memo = {};
  function open(id) {
    var x = SEASON.find(id), f = x && data(x); if (!x || !SEASON.open(today).some(function (y) { return y.id === id; }) && !rec(id).k) return home();
    function show(D) { cur = { x: x, D: D[id], P: pool(D[id]) }; if (location.hash !== '#t=' + id) history.replaceState(null, '', location.search + '#t=' + id); story(); }
    if (memo[f]) return show(memo[f]); app.innerHTML = '<p class="none">' + U('טוענים…', 'טוֹעֲנִים…') + '</p>';
    fetch('data/' + f + '.json?v=' + VER[f]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (D) { show(memo[f] = D); }).catch(function () { app.innerHTML = '<p class="none">' + U('הנושא לא נטען. בודקים את האינטרנט ומנסים שוב.', 'הַנּוֹשֵׂא לֹא נִטְעַן. בּוֹדְקִים אֶת הָאִינְטֶרְנֶט וּמְנַסִּים שׁוּב.') + '</p><button type="button" class="go" data-t="' + id + '">' + U('לנסות שוב', 'לְנַסּוֹת שׁוּב') + '</button>'; });
  }
  var VER = { bereshit: 'd3d0e03c', shemot: 'b49725d3', vayikra: '10828d11', bamidbar: 'c79ac2e0', devarim: '0af30bbe', hagim: '2e34e5f9' };   /* גרסאות הנתונים: tools/content/moadim.py */
  function story() {
    document.body.classList.toggle('sad', cur.x.sad); head(name(cur.x));
    app.innerHTML = '<article class="story"><div class="e" aria-hidden="true">' + cur.x.e + '</div>' + cur.D[N ? 'A' : 'B'].map(function (s) { return '<p>' + s + '</p>'; }).join('') + '</article><button type="button" class="go" data-a="round">' + U('לשאלות', 'לַשְּׁאֵלוֹת') + '</button><button type="button" class="go two" data-a="home">' + U('ללוח השנה', 'לְלוּחַ הַשָּׁנָה') + '</button>'; scrollTo(0, 0);
  }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* קודם מה שעוד לא ראו, אחר כך מה שטעו בו, ובסוף חזרה */
  function round() {
    var k = rec(cur.x.id).k || {}, w = function (p) { return k[p.id] === undefined ? 0 : k[p.id] ? 2 : 1; };
    cur.L = mix(cur.P.slice()).sort(function (a, b) { return w(a) - w(b); }).slice(0, ROUND); cur.i = 0; cur.ok = 0; ask();
  }
  function ask() {
    var p = cur.L[cur.i]; cur.o = mix([1, 2, 3, 4]);
    app.innerHTML = '<div class="bar" role="img" aria-label="' + (cur.i + 1) + '/' + cur.L.length + '"><i style="width:' + cur.i / cur.L.length * 100 + '%"></i></div><p class="q">' + p.q[0] + '</p><div class="opts">' + cur.o.map(function (n) { return '<button type="button" data-o="' + n + '">' + p.q[n] + '</button>'; }).join('') + '</div><div id="fb"></div>'; scrollTo(0, 0);
  }
  function pick(b) {
    var p = cur.L[cur.i], ok = b.getAttribute('data-o') === '1', id = cur.x.id, r = S.t[id] = S.t[id] || { k: {} }; if (!r.k) r.k = {};
    app.querySelectorAll('.opts button').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-o') === '1') x.className = 'ok'; }); if (!ok) b.className = 'no'; else cur.ok++;
    r.k[p.id] = ok || r.k[p.id] ? 1 : 0; save();
    if (window.Play) try { Play.answer(ok, true, cur.x.sad); } catch (e) { }
    $('fb').innerHTML = '<div class="fb"><b>' + (ok ? U('נכון!', 'נָכוֹן!') : U('התשובה: ', 'הַתְּשׁוּבָה: ') + p.q[1]) + '</b>' + p.q[5] + '</div><button type="button" class="go" data-a="next">' + (cur.i + 1 < cur.L.length ? U('לשאלה הבאה', 'לַשְּׁאֵלָה הַבָּאָה') : U('סיום הסבב', 'סִיּוּם הַסֶּבֶב')) + '</button>';
    var g = app.querySelector('.go'); g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' });
  }
  function end() {
    var r = S.t[cur.x.id], n = cur.P.filter(function (p) { return r.k[p.id]; }).length, all = cur.P.length, need = Math.ceil(all * .8), fresh = !r.done && n >= need; if (fresh) { r.done = 1; save(); if (!cur.x.sad && W) W.confetti(70); }
    app.innerHTML = '<div class="end"><div class="e" aria-hidden="true">' + cur.x.e + '</div><h2>' + (fresh ? cur.x.sad ? U('למדתם את כל הנושא', 'לְמַדְתֶּם אֶת כָּל הַנּוֹשֵׂא') : U('הנושא הושלם! מדבקה חדשה', 'הַנּוֹשֵׂא הֻשְׁלַם! מַדְבֵּקָה חֲדָשָׁה') : U('הסבב נגמר', 'הַסֶּבֶב נִגְמַר')) + '</h2><p>' + U('בסבב הזה: ', 'בַּסֶּבֶב הַזֶּה: ') + cur.ok + U(' מתוך ', ' מִתּוֹךְ ') + cur.L.length + '.</p>' +
      (r.done ? '' : '<p>' + U('יודעים כבר ', 'יוֹדְעִים כְּבָר ') + n + U(' שאלות מתוך ', ' שְׁאֵלוֹת מִתּוֹךְ ') + all + '. ' + (cur.x.sad ? '' : U('ב־', 'בְּ־') + need + U(' מקבלים מדבקה.', ' מְקַבְּלִים מַדְבֵּקָה.')) + '</p>') + '</div>' +
      '<button type="button" class="go' + (r.done ? ' two' : '') + '" data-a="round">' + U('עוד סבב', 'עוֹד סֶבֶב') + '</button><button type="button" class="go two" data-a="home">' + U('ללוח השנה', 'לְלוּחַ הַשָּׁנָה') + '</button>'; scrollTo(0, 0);
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'), a; if (!b || b.disabled) return; a = b.getAttribute('data-a');
    if (b.hasAttribute('data-t')) open(b.getAttribute('data-t')); else if (b.hasAttribute('data-o')) pick(b);
    else if (a === 'round') round(); else if (a === 'home') { history.replaceState(null, '', location.pathname + location.search); home(); } else if (a === 'next') { if (++cur.i < cur.L.length) ask(); else end(); }
  });
  function start() { var m = /^#t=(\w+)$/.exec(location.hash); if (m) open(m[1]); else home(); }
  addEventListener('hashchange', start); start();
})();
