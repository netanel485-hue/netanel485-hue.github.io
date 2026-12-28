/* הקן של כיתה ב׳: לכל נושא ביצה אחת. לומדים, הביצה נסדקת, הגוזל מציץ ובסוף יוצא (28/12/2026).
   הכול מחושב מהרמות שהמרכז כבר שומר (hub2ProgV1:me), ולכן אין כאן התקדמות שאפשר לאבד. בלי מטבעות.
   נשמר רק השלב האחרון שהילד ראה, כדי לחגוג פעם אחת: nestV1:g2 = {נושא: שלב}.
   נושא חדש מקבל חיה מהרשימה ANIMALS (לפי המקצוע והמקום). נושא חדש רק בסוף, אחרת החיות מתחלפות. */
(function () {
  'use strict';
  var BASE = 'hub2ProgV1', SEEN = 'nestV1:g2';
  var ANIMALS = { hebrew: ['🐥', '🐢', '🦜', '🐧', '🦎', '🐸', '🦆', '🦉'], torah: ['🕊️', '🦚', '🐓', '🦩', '🦅', '🐍', '🦢', '🦃', '🐊'], science: ['🐝', '🦋', '🐞', '🐠', '🐙', '🐌', '🦈', '🦀', '🐜'] };
  var COLS = ['#F9C74F', '#90CDF4', '#F4A6C0', '#A7D88B', '#C9B0FA', '#FFBE8A', '#86E0D0', '#EBD3A6'];
  var SAY = ['הביצה מחכה', 'הביצה נסדקת', 'מישהו מציץ', 'הגוזל יצא', 'הגוזל קיבל כתר'];
  var NEXT = [0, 1, 3, 5, 8];   /* מאיזו רמה שהושלמה מתחיל כל שלב. שלב 1 מתחיל כבר אחרי הסבב הראשון */
  function rd(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function stage(p) { p = p || {}; var m = +p.mastery || 0, s = p.rounds ? 1 : 0; for (var i = 1; i < 5; i++) if (m >= NEXT[i]) s = i; return s; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var SHELL = 'M30 4C46 4 56 28 56 46C56 62 45 72 30 72C15 72 4 62 4 46C4 28 14 4 30 4Z', HALF = 'M4 46L12 38L20 47L30 37L40 47L48 38L56 46C56 62 45 72 30 72C15 72 4 62 4 46Z';
  function pic(s, e, c) {
    var dots = '<g fill="#fff" opacity=".6"><circle cx="18" cy="54" r="4"/><circle cx="40" cy="60" r="3.5"/>' + (s < 2 ? '<circle cx="36" cy="22" r="4"/><circle cx="22" cy="32" r="3"/>' : '') + '</g>';
    if (s >= 3) return '<span class="ns-a">' + e + (s === 4 ? '<b>👑</b>' : '') + '</span>';
    return '<svg viewBox="0 0 60 76" width="58" height="73" aria-hidden="true">' + (s === 2 ? '<text x="30" y="44" text-anchor="middle" font-size="34">' + e + '</text>' : '') + '<path d="' + (s === 2 ? HALF : SHELL) + '" fill="' + c + '" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/>' + dots + (s === 1 ? '<path d="M8 40L18 34L25 43L34 33L42 42L52 36" fill="none" stroke="#1E4634" stroke-width="2.5" stroke-linejoin="round"/>' : '') + '</svg>';
  }
  var pick = '';
  function draw() {
    var box = document.getElementById('nest'), L = (window.HUB_CFG ? window.HUB_CFG.subjects : []).filter(function (s) { return s.books; }); if (!box || !L.length) return;
    var prog = rd(BASE + ':' + (rd(BASE + ':profiles').active || 'me')).prog || {}, seen = rd(SEEN), grew = [], all = 0, out = 0;
    var data = L.map(function (s) { return { s: s, t: s.books[0].topics.map(function (t, i) { var g = stage(prog[t.id]), e = (ANIMALS[s.id] || ANIMALS.science)[i % 9] || '🐣'; all++; if (g >= 3) out++; if (g > (+seen[t.id] || 0)) { grew.push({ s: s.id, t: t, g: g }); seen[t.id] = g; } return { t: t, g: g, e: e, c: COLS[i % COLS.length] }; }) }; });
    if (grew.length) { pick = grew[grew.length - 1].s; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {} }
    var cur = data.filter(function (d) { return d.s.id === pick; })[0] || data[0], g = grew[grew.length - 1];
    box.innerHTML = '<h2>🪺 הקן שלי</h2><p role="status">' + (g ? '🎉 ' + esc(g.t.name) + ': ' + SAY[g.g] + '!' : out ? out + ' מתוך ' + all + ' גוזלים כבר יצאו' : 'לומדים נושא, והביצה שלו נבקעת') + '</p>'
      + (data.length > 1 ? '<div class="ns-tabs">' + data.map(function (d) { return '<button type="button" data-s="' + d.s.id + '" aria-pressed="' + (d === cur) + '">' + d.s.emoji + ' ' + esc(d.s.name) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="ns-g">' + cur.t.map(function (x) { var up = g && g.t === x.t; return '<button type="button" data-t="' + x.t.id + '" class="ns-e' + (up ? ' up' : '') + '" aria-label="' + esc(x.t.name + ': ' + SAY[x.g]) + '">' + pic(x.g, x.e, x.c) + '<span>' + esc(x.t.name) + '</span></button>'; }).join('') + '</div>';
  }
  var css = document.createElement('style');
  css.textContent = '#nest{margin:22px 0 0;padding:14px 12px 16px;background:#FDF3DC;border:2px solid #EBD3A6;border-radius:24px;text-align:center}#nest h2{margin:0;font-size:20px;font-weight:900}#nest p{margin:4px 0 10px;font-size:16px;color:#4F6B5D;font-weight:700}'
    + '.ns-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 4px}.ns-e{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-height:112px;padding:4px 0;border:0;background:none;font:inherit;font-size:14px;font-weight:700;line-height:1.2;color:#1E4634;cursor:pointer}.ns-e>span:last-child{min-height:34px}.ns-e:active{transform:scale(.95)}'
    + '.ns-a{position:relative;font-size:52px;line-height:73px}.ns-a b{position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:22px;line-height:44px}.ns-tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 10px}.ns-tabs button{min-height:44px;padding:6px 14px;border:2px solid #D8C08A;border-radius:999px;background:#fff;font:inherit;font-weight:800;color:#1E4634;cursor:pointer}.ns-tabs button[aria-pressed=true]{background:#1E4634;color:#fff;border-color:#1E4634}'
    + '@media(prefers-reduced-motion:no-preference){.ns-e.up>:first-child{animation:nsup 1.1s 2}@keyframes nsup{0%,100%{transform:none}20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg) scale(1.15)}80%{transform:scale(1.1)}}}';
  document.head.appendChild(css);
  function start() {
    var home = document.getElementById('hubHome'), box = document.getElementById('nest'); if (!home || !box) return;
    box.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; if (b.dataset.s) { pick = b.dataset.s; draw(); } else if (b.dataset.t && window.LEARN_GO) window.LEARN_GO(b.dataset.t); });
    var on = true; draw();
    new MutationObserver(function () { var v = !home.classList.contains('h-hidden'); if (v && !on) draw(); on = v; }).observe(home, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.NEST = { stage: stage };
})();
