/* מכונת הפלא של כיתה ג׳: לכל מקצוע מכונה, ולכל נושא חלק בה. לומדים נושא, החלק נכנס למקום,
   ולוחצים "מפעילים": הכדור מתגלגל מחלק לחלק עד החלק הראשון שעוד חסר (28/12/2026).
   הכול מחושב מהרמות שהמרכז כבר שומר (hub3ProgV1:me), ולכן אין כאן התקדמות שאפשר לאבד. בלי מטבעות ובלי נעילות.
   נשמר רק השלב האחרון שהילד ראה, כדי לחגוג פעם אחת: machineV1:g3 = {נושא: שלב}.
   נושא חדש מקבל חלק מהרשימה PARTS (לפי המקצוע והמקום). נושא חדש רק בסוף, אחרת החלקים מתחלפים. */
(function () {
  'use strict';
  var BASE = 'hub3ProgV1', SEEN = 'machineV1:g3';
  var PARTS = { hebrew: ['🪀', '🎡', '⏱️', '🌳', '🎁', '🔗', '🎯', '🔍'], torah: ['🧺', '🔥', '🐸', '🥖', '🌊', '💧', '⛰️', '⚖️', '🪨'], navi: ['🪢', '🌊', '📯', '⛺', '🌞', '🗺️', '🧱', '🌳'], science: ['🧲', '🧪', '🕯️', '💡', '🌱', '🌍', '♻️', '⚙️'] };
  var SAY = ['חסר חלק', 'החלק במקום', 'החלק עובד', 'החלק חזק', 'חלק של זהב'], RAIL = ['#C9BFA5', '#A9713F', '#2F7FA8', '#B4236A', '#D99A00'];
  var NEXT = [0, 1, 3, 5, 8];   /* מאיזו רמה שהושלמה מתחיל כל שלב. שלב 1 מתחיל כבר אחרי הסבב הראשון */
  function rd(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function stage(p) { p = p || {}; var m = +p.mastery || 0, s = p.rounds ? 1 : 0; for (var i = 1; i < 5; i++) if (m >= NEXT[i]) s = i; return s; }
  /* כמה חלקים הכדור עובר לפני שהוא נעצר */
  function reach(stages) { var n = 0; while (n < stages.length && stages[n]) n++; return n; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* שורה זוגית: הכדור נכנס מימין ונופל משמאל. שורה אי־זוגית: להפך */
  function rail(g, i) {
    var a = i % 2 ? [6, 288] : [334, 52], d = 'M' + a[0] + ' 48L' + a[1] + ' 60';
    return '<svg viewBox="0 0 340 68" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="' + RAIL[g] + '" stroke-width="' + (g ? 7 : 4) + '" stroke-linecap="round"' + (g ? '' : ' stroke-dasharray="4 12"') + '/>' + (g > 1 ? '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 14" opacity=".8"/>' : '') + '</svg>';
  }
  var pick = '', cur = null, run = 0;
  function draw() {
    var box = document.getElementById('machine'), L = (window.HUB_CFG ? window.HUB_CFG.subjects : []).filter(function (s) { return s.books; }); if (!box || !L.length) return;
    run++;
    var prog = rd(BASE + ':' + (rd(BASE + ':profiles').active || 'me')).prog || {}, seen = rd(SEEN), grew = [];
    var data = L.map(function (s) { return { s: s, t: s.books[0].topics.map(function (t, i) { var g = stage(prog[t.id]); if (g > (+seen[t.id] || 0)) { grew.push({ s: s.id, t: t, g: g }); seen[t.id] = g; } return { t: t, g: g, e: (PARTS[s.id] || PARTS.science)[i % 9] || '⚙️' }; }) }; });
    if (grew.length) { pick = grew[grew.length - 1].s; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {} }
    cur = data.filter(function (d) { return d.s.id === pick; })[0] || data[0]; pick = cur.s.id;
    var g = grew[grew.length - 1], have = cur.t.filter(function (x) { return x.g; }).length;
    box.innerHTML = '<h2>⚙️ מכונת הפלא</h2><p role="status">' + (g ? '🎉 ' + esc(g.t.name) + ': ' + SAY[g.g] + '!' : have ? have + ' מתוך ' + cur.t.length + ' חלקים במקום' : 'לומדים נושא, והחלק שלו נכנס למכונה') + '</p>'
      + '<div class="mc-tabs">' + data.map(function (d) { return '<button type="button" data-s="' + d.s.id + '" aria-pressed="' + (d === cur) + '">' + d.s.emoji + ' ' + esc(d.s.name) + '</button>'; }).join('') + '</div>'
      + '<button type="button" class="mc-go">▶️ מפעילים את הכדור</button><div class="mc-box"><i class="mc-ball" aria-hidden="true"></i>' + cur.t.map(function (x, i) {
        return '<button type="button" data-t="' + x.t.id + '" class="mc-r' + (i % 2 ? ' odd' : '') + (x.g ? '' : ' off') + (g && g.t === x.t ? ' up' : '') + '" aria-label="' + esc(x.t.name + ': ' + SAY[x.g]) + '">' + rail(x.g, i) + '<span class="mc-n">' + esc(x.t.name) + '</span><span class="mc-e">' + x.e + (x.g === 4 ? '<b>⭐</b>' : '') + '</span></button>';
      }).join('') + '<div class="mc-end' + (cur.t.length % 2 ? '' : ' odd') + '" aria-hidden="true">🔔</div></div>';
  }
  function say(t) { var p = document.querySelector('#machine p'); if (p) p.textContent = t; }
  function go() {
    document.getElementById('machine').scrollIntoView({ block: 'start' });
    var box = document.querySelector('#machine .mc-box'), ball = box.querySelector('.mc-ball'), rows = box.querySelectorAll('.mc-r'), n = reach(cur.t.map(function (x) { return x.g; })), all = n === rows.length, me = ++run, W = box.clientWidth, H = rows[0].offsetHeight, K = [], t = 0;
    function x(v) { return v / 340 * W - 11; }
    function pt(ms, X, Y, e) { t += ms; K.push({ at: t, transform: 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px) rotate(' + Math.round(-X * 5) + 'deg)', easing: e || 'linear' }); }
    function done() { if (me !== run) return; var r = all ? box.querySelector('.mc-end') : rows[n]; r.classList.add('ring'); if (r.getBoundingClientRect().bottom > innerHeight) r.scrollIntoView({ block: 'center' }); say(all ? '🔔 המכונה שלמה! כל החלקים עובדים' : 'הכדור עצר: ' + cur.t[n].t.name + '. לומדים, והחלק ייכנס למקום'); }
    [].forEach.call(box.querySelectorAll('.ring,.hit'), function (e) { e.classList.remove('ring', 'hit'); }); say('הכדור מתגלגל…');
    pt(0, x(318), -14, 'ease-in');
    for (var i = 0; i <= n && i < rows.length; i++) {
      var o = i % 2, y = i * H, A = o ? 24 : 316, B = o ? 300 : 40;
      if (i === n) { pt(260, x(A), y + 22, 'ease-out'); pt(160, x(A), y + 8, 'ease-in'); pt(160, x(A), y + 22); break; }
      pt(260, x(A), y + 24); pt(620, x(B), y + 35, 'ease-in'); K[K.length - 1].hit = i;
    }
    if (all) pt(280, x(rows.length % 2 ? 40 : 300), rows.length * H + 8);
    if (!ball.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) { ball.style.transform = K[K.length - 1].transform; ball.style.opacity = 1; return done(); }
    var an = ball.animate(K.map(function (k) { return { offset: k.at / t, transform: k.transform, easing: k.easing, opacity: 1 }; }), { duration: t, fill: 'forwards' });
    K.forEach(function (k) { if (k.hit != null) setTimeout(function () { if (me === run && rows[k.hit]) rows[k.hit].classList.add('hit'); }, k.at - 160); });
    an.onfinish = done;
  }
  var css = document.createElement('style');
  css.textContent = '#machine{margin:22px 0 0;scroll-margin-top:62px;padding:14px 12px 16px;background:#E6F1F6;border:2px solid #A9CBDA;border-radius:24px;text-align:center}#machine h2{margin:0;font-size:20px;font-weight:900}#machine p{margin:4px 0 10px;font-size:16px;line-height:1.35;min-height:43px;color:#35566A;font-weight:700}'
    + '.mc-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 10px}.mc-tabs button{min-height:44px;padding:4px 2px;border:2px solid #A9CBDA;border-radius:14px;background:#fff;font:inherit;font-size:15px;font-weight:800;color:#1E4634;cursor:pointer}.mc-tabs button[aria-pressed=true]{background:#1E4634;color:#fff;border-color:#1E4634}'
    + '.mc-box{position:relative;background:#fff;border-radius:16px;padding:0 0 46px;overflow:hidden}.mc-r{position:relative;display:block;width:100%;height:68px;padding:0;border:0;background:none;font:inherit;color:#1E4634;cursor:pointer}.mc-r svg{position:absolute;inset:0;width:100%;height:100%}.mc-r:active{background:#F1F7FA}'
    + '.mc-n{position:absolute;top:10px;right:44px;left:84px;font-size:16px;font-weight:800;line-height:1.15;text-align:start}.mc-e{position:absolute;top:6px;left:44px;font-size:32px;line-height:44px}.odd .mc-n{right:84px;left:44px;text-align:end}.odd .mc-e{left:auto;right:44px}.off .mc-e{filter:grayscale(1);opacity:.4}.off .mc-n{color:#5B6F66}.mc-e b{position:absolute;top:-8px;right:-8px;font-size:16px;line-height:20px}'
    + '.mc-ball{position:absolute;top:0;left:0;z-index:2;width:22px;height:22px;border-radius:50%;opacity:0;background:radial-gradient(circle at 35% 30%,#fff 0 14%,#E4572E 16% 60%,#A83616);pointer-events:none}.mc-end{position:absolute;bottom:4px;left:18px;font-size:30px;line-height:38px}.mc-end.odd{left:auto;right:18px}'
    + '.mc-go{width:100%;min-height:52px;margin:0 0 10px;border:0;border-radius:16px;background:#1F6E8C;color:#fff;font:inherit;font-size:18px;font-weight:900;cursor:pointer}.mc-r.ring{box-shadow:inset 0 0 0 3px #F59E0B;border-radius:14px;background:#FDF3DC}'
    + '@media(prefers-reduced-motion:no-preference){.hit .mc-e,.up .mc-e{animation:mcHit .7s}.mc-end.ring{animation:mcRing .35s 5}@keyframes mcHit{30%{transform:scale(1.35) rotate(-18deg)}65%{transform:scale(1.15) rotate(16deg)}}@keyframes mcRing{25%{transform:rotate(-22deg)}75%{transform:rotate(22deg)}}}';
  document.head.appendChild(css);
  function start() {
    var home = document.getElementById('hubHome'), box = document.getElementById('machine'); if (!home || !box) return;
    box.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; if (b.dataset.s) { pick = b.dataset.s; draw(); } else if (b.classList.contains('mc-go')) go(); else if (b.dataset.t && window.LEARN_GO) window.LEARN_GO(b.dataset.t); });
    var on = true; draw();
    new MutationObserver(function () { var v = !home.classList.contains('h-hidden'); if (v && !on) draw(); on = v; }).observe(home, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.MACHINE = { stage: stage, reach: reach };
})();
