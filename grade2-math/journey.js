/* המסע עם השועל — כיתה ב׳ (25/12/2026). נטען אחרי הסקריפט הראשי של index.html ומשתמש במה שיש בו: TOPICS, PARTS, store, mountQuestion.
   · 6 אזורים (חלקי החומר), 20 תחנות (הנושאים), ושער בסוף כל אזור. שני האחרונים (כפל, חילוק, צורות ומדידה) הם ההמשך אחרי הבסיס.
   · תחנה הושלמה: NEED שאלות שונות נכונות מהמאגר, או סיום 3 הרמות באימון.
   · שער: 5 שאלות מהאזור, ו־4 נכונות פותחות אותו. השער פתוח לניסיון תמיד, גם בלי לסיים את התחנות.
   · אין מנעול בתוך אזור. "כל הנושאים" פתוח לגמרי בבסיס, ונושאי ההמשך נפתחים גם שם וגם מהכוכב רק אחרי השער של הבסיס (isLocked).
   נשמר ב-store.fox: {stops:{נושא:יום}, gates:{אזור:יום}, at:מיקום אחרון במפה}. אובייקטים ומספרים בלבד, כדי שהמיזוג בענן לא יאבד כלום.
   להסרה: למחוק את journey.js, journey.css והשורות שלהם ב-index.html וב-sw.js. */
(function (W) {
  'use strict';
  var NEED = 8, GATE_N = 5, GATE_PASS = 4;

  /* ================= חוקים, בלי דף (נבדקים ב-test/journey.test.js) ================= */
  function fox(s) {
    var f = s.fox && typeof s.fox === 'object' && !Array.isArray(s.fox) ? s.fox : (s.fox = {});
    if (!f.stops || typeof f.stops !== 'object') f.stops = {};
    if (!f.gates || typeof f.gates !== 'object') f.gates = {};
    return f;
  }
  function count(s, id) { return ((s.correct || {})[id] || []).length; }
  function isDone(s, id) { return !!fox(s).stops[id] || count(s, id) >= NEED; }
  function ofPart(T, p) { return T.filter(function (t) { return t.part === p; }); }
  /* אזור פתוח אחרי השער שלפניו. מי שכבר השלים תחנה באזור מתקדם לפני שהמפה נולדה לא ננעל בחוץ */
  function isOpen(s, T, p) { return p === 0 || !!fox(s).gates[p - 1] || T.some(function (t) { return t.part >= p && isDone(s, t.id); }); }
  /* נושאי ההמשך (more = האזור הראשון שלהם): סגורים בכל מקום עד שהשער האחרון של הבסיס נפתח */
  function isLocked(s, T, more, id) { var t = T.filter(function (x) { return x.id === id; })[0]; return !!t && t.part >= more && !isOpen(s, T, more); }
  /* לאן השועל הולך עכשיו: {kind:'stop',id,p} · {kind:'gate',p} · {kind:'end'} */
  function target(s, T, n) {
    var p = 0; while (p + 1 < n && isOpen(s, T, p + 1)) p++;
    if (fox(s).gates[p]) return { kind: 'end' };
    var t = ofPart(T, p).filter(function (x) { return !isDone(s, x.id); })[0];
    return t ? { kind: 'stop', id: t.id, p: p } : { kind: 'gate', p: p };
  }
  /* סדר כל הנקודות במפה, לאנימציית ההליכה */
  function order(T, n) {
    var o = []; for (var p = 0; p < n; p++) { ofPart(T, p).forEach(function (t) { o.push(t.id); }); o.push('g' + p); } return o;
  }
  /* 5 שאלות לשער: כל נושאי האזור בתורות, 4 ברמה 2 ואחת ברמה 3 */
  function gatePlan(ids, rng) {
    var a = ids.slice(), out = [];
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    for (i = 0; i < GATE_N; i++) out.push({ tid: a[i % a.length], lvl: i === GATE_N - 1 ? 3 : 2 });
    return out;
  }
  var RULES = { NEED: NEED, GATE_N: GATE_N, GATE_PASS: GATE_PASS, fox: fox, isDone: isDone, isOpen: isOpen, isLocked: isLocked, target: target, order: order, gatePlan: gatePlan };
  if (typeof module !== 'undefined' && module.exports) { module.exports = RULES; return; }

  try {
    var N = PARTS.length, GIFTS = [['🧭', 'מצפן'], ['🔦', 'פנס'], ['📜', 'מפה עתיקה'], ['🌟', 'כוכב הפסגה'], ['⛵', 'סירה'], ['🏆', 'גביע המסע']];
    var LAND = ['האחו', 'היער', 'כפר הסיפורים', 'פסגת הכוכבים', 'אגם הסירות', 'עיר הצורות'];
    var XS = [70, 30, 62, 26, 68, 34], ROW = 116, TOP = 74, GATE_H = 176;
    var run = null;

    /* ---------- ציורים ---------- */
    var FOX = '<svg viewBox="0 0 90 92" aria-hidden="true"><ellipse cx="45" cy="87" rx="24" ry="4" fill="#000" opacity=".16"/>' +
      '<path class="fx-tail" d="M62 74 Q92 74 84 44 Q80 58 62 60z" fill="#E8742C" stroke="#5B2A12" stroke-width="3" stroke-linejoin="round"/><path class="fx-tail" d="M84 44 Q88 56 82 62 Q80 54 78 53z" fill="#FFF6EA"/>' +
      '<path d="M28 84 Q24 56 45 54 Q66 56 62 84z" fill="#E8742C" stroke="#5B2A12" stroke-width="3"/><path d="M37 84 Q35 64 45 62 Q55 64 53 84z" fill="#FFF6EA"/>' +
      '<path d="M14 6 L34 20 Q45 16 56 20 L76 6 Q80 34 66 48 L45 62 L24 48 Q10 34 14 6z" fill="#F08A3C" stroke="#5B2A12" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M19 14 L30 22 L20 30z M71 14 L60 22 L70 30z" fill="#5B2A12"/><path d="M45 61 L25 47 Q34 36 45 46 Q56 36 65 47z" fill="#FFF6EA"/>' +
      '<g class="fx-eyes"><circle cx="33" cy="35" r="4" fill="#2B1408"/><circle cx="57" cy="35" r="4" fill="#2B1408"/><circle cx="34.4" cy="33.6" r="1.3" fill="#fff"/><circle cx="58.4" cy="33.6" r="1.3" fill="#fff"/></g>' +
      '<path d="M41 52 h8 l-4 5z" fill="#2B1408"/></svg>';
    function gateSVG(p) {
      var c = ['#8A5A2B', '#4E6B3A', '#9A4B3C', '#4A4E8C', '#1F6F8B', '#8C4A7A'][p];
      return '<svg viewBox="0 0 150 124" aria-hidden="true"><rect x="40" y="34" width="70" height="86" fill="#FFE9A8"/><path d="M75 44 l5 13 14 1 -11 9 4 13 -12 -8 -12 8 4 -13 -11 -9 14 -1z" fill="#F5A300"/>' +
        '<g class="fx-dl"><rect x="40" y="34" width="35" height="86" fill="' + c + '" stroke="#2A1F14" stroke-width="3"/><path d="M52 36v82M63 36v82" stroke="#2A1F14" stroke-width="2" opacity=".35"/><circle cx="68" cy="80" r="3.5" fill="#FFD66B"/></g>' +
        '<g class="fx-dr"><rect x="75" y="34" width="35" height="86" fill="' + c + '" stroke="#2A1F14" stroke-width="3"/><path d="M87 36v82M98 36v82" stroke="#2A1F14" stroke-width="2" opacity=".35"/><circle cx="82" cy="80" r="3.5" fill="#FFD66B"/></g>' +
        '<path d="M14 120V42 Q14 4 75 4 Q136 4 136 42V120H110V50 Q110 32 75 32 Q40 32 40 50V120z" fill="#CFC6B8" stroke="#2A1F14" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M15 66h24M15 92h24M111 66h24M111 92h24M50 8l5 25M100 8l-5 25" stroke="#2A1F14" stroke-width="2" opacity=".3"/></svg>';
    }
    function scene(p, H) {
      var s = '', y, i;
      function each(n, f) { for (i = 0; i < n; i++) s += f(i, 20 + (i * 137) % 360, 90 + ((i * 89) % 97) / 97 * (H - 120)); }
      if (p === 0) {
        s = '<rect width="400" height="' + H + '" fill="#BFE6A3"/><path d="M0 0H400V60Q300 100 200 66T0 78z" fill="#BFE3F5"/><circle cx="48" cy="34" r="17" fill="#FFD75E"/>';
        for (y = 170; y < H; y += 130) s += '<path d="M0 ' + y + 'Q100 ' + (y - 40) + ' 200 ' + y + 'T400 ' + y + 'V' + (y + 70) + 'Q300 ' + (y + 30) + ' 200 ' + (y + 70) + 'T0 ' + (y + 70) + 'z" fill="#A9D98B"/>';
        each(16, function (i, x, yy) { return '<g transform="translate(' + x + ' ' + yy + ')" fill="' + ['#fff', '#FF9EBB', '#FFE27A'][i % 3] + '"><circle cx="-4" r="3.6"/><circle cx="4" r="3.6"/><circle cy="-4" r="3.6"/><circle cy="4" r="3.6"/><circle r="2.6" fill="#E9942B"/></g>'; });
      } else if (p === 1) {
        s = '<rect width="400" height="' + H + '" fill="#8CC79A"/><path d="M0 0H400V44Q300 74 200 48T0 58z" fill="#CBE9E4"/>';
        each(26, function (i, x, yy) { var k = .8 + (i % 4) * .14; return '<g transform="translate(' + (i % 2 ? 372 - (x % 70) : x % 70) + ' ' + yy + ') scale(' + k + ')"><rect x="-4" y="16" width="8" height="12" fill="#7A5230"/><path d="M0 -30L20 -2H9L24 18H-24L-9 -2H-20z" fill="' + ['#3F8F5B', '#2F7A4B', '#55A36C'][i % 3] + '"/></g>'; });
      } else if (p === 2) {
        s = '<rect width="400" height="' + H + '" fill="#F6DDB0"/><path d="M0 0H400V52Q300 84 200 56T0 70z" fill="#FBCBA6"/>';
        [[52, 130], [350, 170], [48, 290], [352, 330], [200, 118]].forEach(function (h, i) { if (h[1] < H - 40) s += '<g transform="translate(' + h[0] + ' ' + h[1] + ')"><rect x="-24" y="-8" width="48" height="38" fill="#FFF7E6" stroke="#8A5A3A" stroke-width="2"/><path d="M-31 -8L0 -36L31 -8z" fill="' + ['#D9634A', '#4F8FBF', '#C98A2B'][i % 3] + '" stroke="#8A5A3A" stroke-width="2"/><rect x="-6" y="10" width="12" height="20" fill="#8A5A3A"/><rect x="-19" y="0" width="9" height="9" fill="#9AD0E8"/><rect x="10" y="0" width="9" height="9" fill="#9AD0E8"/></g>'; });
      } else if (p === 4) {   /* אגם: גלים, סירות ועלי נופר בקבוצות של שלושה */
        s = '<rect width="400" height="' + H + '" fill="#7CC7DE"/><path d="M0 0H400V50Q300 84 200 54T0 66z" fill="#D8F0D2"/>';
        for (y = 120; y < H; y += 74) s += '<path d="M0 ' + y + 'q50 -14 100 0t100 0t100 0t100 0" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>';
        each(9, function (i, x, yy) { var gx = i % 2 ? 330 + x % 40 : 26 + x % 40; return '<g transform="translate(' + gx + ' ' + yy + ')" fill="#4FA66A" stroke="#2C6B45" stroke-width="1.5"><circle cx="-13" r="10"/><circle cx="12" cy="-3" r="10"/><circle cy="15" r="10"/></g><circle cx="' + gx + '" cy="' + (yy + 3) + '" r="5" fill="#FF9EBB"/>'; });
        [[46, 190], [350, 330], [48, 470]].forEach(function (b, i) { if (b[1] < H - 40) s += '<g transform="translate(' + b[0] + ' ' + b[1] + ')" stroke="#5B2A12" stroke-width="2.5" stroke-linejoin="round"><path d="M-26 6H26L16 20H-16z" fill="#B8703A"/><path d="M0 4V-32L22 0z" fill="' + ['#FFF6EA', '#FFD75E', '#FF9EBB'][i] + '"/></g>'; });
      } else if (p === 5) {   /* עיר שבנויה מצורות */
        s = '<rect width="400" height="' + H + '" fill="#F3D9E8"/><path d="M0 0H400V50Q300 80 200 52T0 64z" fill="#CFE6FA"/>';
        for (y = 170, i = 0; y < H - 20; y += 104, i++) { var L = i % 2, c = ['#5AA9E6', '#FF9F43', '#43B581', '#9B7BD4'][i % 4]; s += '<g transform="translate(' + (L ? 348 : 52) + ' ' + y + ')" stroke="#4B2C44" stroke-width="2.5" stroke-linejoin="round"><rect x="-28" y="-20" width="56" height="48" fill="' + c + '"/>' +
          (i % 3 ? '<path d="M-34 -20L0 -54L34 -20z" fill="#E8574F"/>' : '<path d="M-28 -20a28 28 0 0 1 56 0z" fill="#FFD75E"/>') + '<rect x="-7" y="6" width="14" height="22" fill="#FFF7E6"/><circle cx="-17" cy="-6" r="5.5" fill="#FFF7E6"/><circle cx="17" cy="-6" r="5.5" fill="#FFF7E6"/></g>'; }
        each(12, function (i, x, yy) { return i % 3 ? '<rect x="' + x + '" y="' + yy + '" width="9" height="9" fill="#fff" opacity=".6" transform="rotate(20 ' + x + ' ' + yy + ')"/>' : '<circle cx="' + x + '" cy="' + yy + '" r="5" fill="#fff" opacity=".6"/>'; });
      } else {
        s = '<rect width="400" height="' + H + '" fill="#2C2F6B"/><path d="M0 ' + H + 'V' + (H - 110) + 'L90 ' + (H - 220) + 'L170 ' + (H - 120) + 'L260 ' + (H - 250) + 'L400 ' + (H - 90) + 'V' + H + 'z" fill="#4A4E94"/><path d="M90 ' + (H - 220) + 'l24 30-14 -4-10 10-12 -9-9 3z M260 ' + (H - 250) + 'l27 32-15 -5-12 11-11 -10-10 5z" fill="#fff"/>';
        each(34, function (i, x, yy) { return '<circle cx="' + x + '" cy="' + ((yy - 80) % (H * .6)) + '" r="' + (1 + i % 3 * .8) + '" fill="#FFF3B8"/>'; });
      }
      return '<svg class="fx-scene" viewBox="0 0 400 ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + s + '</svg>';
    }

    /* ---------- הדף ---------- */
    var home = $('topicPane'), host = $('partsHost');
    var map = document.createElement('section'); map.id = 'fxMap'; map.setAttribute('aria-label', 'המסע עם השועל');
    home.insertBefore(map, home.querySelector('.meterfold'));
    var all = document.createElement('details'); all.className = 'homefold'; all.innerHTML = '<summary>📚 כל הנושאים</summary>';
    home.insertBefore(all, host); all.appendChild(host);
    var gate = document.createElement('div'); gate.id = 'gatePane'; gate.style.display = 'none';
    $('mainPane').parentNode.insertBefore(gate, $('mainPane').nextSibling);
    var got = document.createElement('div'); got.id = 'fxGot'; got.className = 'card center'; got.style.display = 'none';
    $('tNext').parentNode.parentNode.insertBefore(got, $('tNext').parentNode);
    $('tMastery').querySelector('.btn-new').textContent = '🗺️ ממשיכים במסע';

    function drawMap() {
      var f = fox(store), tg = target(store, TOPICS, N), h = '<div class="fx-bag" role="img" aria-label="בתרמיל של השועל: ' + (GIFTS.filter(function (g, p) { return f.gates[p]; }).map(function (g) { return g[1]; }).join(', ') || 'עוד ריק') + '"><span>🎒</span>' +
        GIFTS.map(function (g, p) { return '<i class="' + (f.gates[p] ? 'on' : '') + '">' + (f.gates[p] ? g[0] : '?') + '</i>'; }).join('') + '</div>';
      for (var p = 0; p < N; p++) {
        var ts = ofPart(TOPICS, p), open = isOpen(store, TOPICS, p), H = TOP + ts.length * ROW + GATE_H, d = 'M50 0', py = 0, px = 50, body = '';
        ts.concat([null]).forEach(function (t, i) {
          var x = t ? XS[i % 6] : 50, y = TOP + i * ROW + (t ? 36 : 60), m = (y - py) / 2;
          d += ' C' + px + ' ' + (py + m) + ',' + x + ' ' + (y - m) + ',' + x + ' ' + y; px = x; py = y;
          if (!t) return;
          var dn = isDone(store, t.id), c = Math.min(NEED, count(store, t.id)), cur = tg.id === t.id;
          body += '<button type="button" class="fx-stop' + (dn ? ' done' : '') + (cur ? ' cur' : '') + '" data-k="' + t.id + '" style="left:' + x + '%;top:' + (y - 36) + 'px" aria-label="' + t.name + (dn ? ', הושלם' : open ? '' : ', נעול') + '">' +
            '<span class="fx-c" style="--p:' + (dn ? 100 : Math.round(100 * c / NEED)) + '%"><b>' + (open ? t.emoji : '🔒') + '</b>' + (dn ? '<em>✓</em>' : '') + '</span><span class="fx-n">' + t.name + '</span></button>';
        });
        body += '<button type="button" class="fx-gate' + (f.gates[p] ? ' open' : '') + (tg.kind === 'gate' && tg.p === p ? ' cur' : '') + '" data-k="g' + p + '" style="top:' + (TOP + ts.length * ROW) + 'px" aria-label="השער של ' + LAND[p] + (f.gates[p] ? ', פתוח' : '') + '">' + gateSVG(p) + '<span class="fx-n">' + (f.gates[p] ? '✓ השער פתוח' : 'השער · 5 שאלות') + '</span></button>';
        h += '<div class="fx-land l' + p + (open ? '' : ' shut') + '" style="height:' + H + 'px">' + scene(p, H) +
          '<svg class="fx-trail" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg><h2>' + LAND[p] + '</h2>' + body + '</div>';
      }
      map.innerHTML = h + '<div class="fx-fox" id="fxFox" aria-hidden="true">' + FOX + '</div>';
      map.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { tap(b.getAttribute('data-k')); }); });
      placeFox(tg);
    }
    function spot(k) {
      var b = map.querySelector('[data-k="' + k + '"]'), l = b.parentNode, x = b.offsetLeft, w = l.offsetWidth;   /* השועל עומד ליד התחנה, בצד הפנוי */
      return { x: b.classList.contains('fx-gate') ? w / 2 - 128 : x > w / 2 ? x - 92 : x + 26, y: l.offsetTop + b.offsetTop + (b.classList.contains('fx-gate') ? 44 : -4) };
    }
    function placeFox(tg) {
      var o = order(TOPICS, N), to = tg.kind === 'end' ? o.length - 1 : o.indexOf(tg.kind === 'gate' ? 'g' + tg.p : tg.id), f = fox(store), el = $('fxFox');
      if (!map.offsetWidth) return;
      var from = typeof f.at === 'number' && f.at >= 0 && f.at < o.length ? f.at : to, e = spot(o[to]);
      el.style.transform = 'translate(' + e.x + 'px,' + e.y + 'px)';
      if (f.at !== to) { f.at = to; saveStore(); }
      if (from >= to || !el.animate) return;
      setTimeout(function () { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var ks = [], a = spot(o[Math.max(from, to - 2)]), i;
      for (i = Math.max(from, to - 2); i < to; i++) {
        var b = spot(o[i + 1]);
        for (var q = 0; q < 6; q++) ks.push({ transform: 'translate(' + (a.x + (b.x - a.x) * q / 6) + 'px,' + (a.y + (b.y - a.y) * q / 6 - (q % 2 ? 14 : 0)) + 'px)' });
        a = b;
      }
      ks.push({ transform: 'translate(' + e.x + 'px,' + e.y + 'px)' });
      el.animate(ks, { duration: 230 * ks.length, delay: 500, fill: 'backwards', easing: 'linear' });
    }
    function tap(k) {
      var p = k.charAt(0) === 'g' && !TOPIC_BY_ID[k] ? +k.slice(1) : TOPIC_BY_ID[k].part;
      if (!isOpen(store, TOPICS, p)) { shut(p); return; }
      if (TOPIC_BY_ID[k]) train(k); else startGate(p);
    }
    function train(id) { openTopic(id); stopTts(); showTrain(); acceptIntro(); }
    function shut(p) {   /* אזור נעול: אומרים מה פותח אותו, ונותנים לנסות מיד */
      var q = p; while (!isOpen(store, TOPICS, q)) q--;
      hideAllPanes(); gate.style.display = '';
      var tx = 'קודם פותחים את השער של ' + LAND[q] + '.';
      page('<div class="card center"><div class="fx-big">' + gateSVG(q) + '</div><p class="msg">' + tx + '</p><button class="btn btn-new" data-a="try">🗝️ לשער</button></div>');
      act('try', function () { startGate(q); }); speakAuto(tx);
    }
    function page(html) {
      gate.innerHTML = '<div class="topicbar"><button class="btn-ghost" data-a="map">← למפה</button><div class="tn" id="fxT"></div></div>' + html;
      act('map', showTopics); window.scrollTo({ top: 0 });
    }
    function act(a, f) { var b = gate.querySelector('[data-a="' + a + '"]'); if (b) b.addEventListener('click', f); }

    /* ---------- השער ---------- */
    function startGate(p) {
      stopTts(); hideAllPanes(); gate.style.display = '';
      var used = {};
      run = { p: p, i: 0, res: [], qs: gatePlan(ofPart(TOPICS, p).map(function (t) { return t.id; }), Math.random).map(function (g) {
        var d, n = 0; do { d = drawFromBank(g.tid, g.lvl); } while (used[d.tid + d.idx] && n++ < 20); used[d.tid + d.idx] = 1; return d; }) };
      ask();
    }
    function lights() { var s = ''; for (var i = 0; i < GATE_N; i++) s += '<i class="' + (run.res[i] === undefined ? i === run.i ? 'now' : '' : run.res[i] ? 'ok' : 'no') + '">' + (run.res[i] ? '✓' : run.res[i] === false ? '·' : i + 1) + '</i>'; return s; }
    function ask() {
      var r = run, d = r.qs[r.i];
      page('<div class="fx-lights" id="fxL">' + lights() + '</div><div id="fxQ"></div><div class="center"><button class="btn btn-main" data-a="next" id="fxNext" style="display:none">' + (r.i < GATE_N - 1 ? 'הבא ➜' : 'לשער! 🗝️') + '</button></div>');
      $('fxT').textContent = '🗝️ השער של ' + LAND[r.p];
      act('next', function () { stopTts(); r.i++; if (r.i < GATE_N) ask(); else endGate(); });
      mountQuestion($('fxQ'), d.q, { retry: false, showHint: false }, function (first, ok) {
        r.res[r.i] = !!ok; recordAnswer(d.tid, d.idx, !!ok); $('fxL').innerHTML = lights(); $('fxNext').style.display = '';
        if (!ok && W.Play) setTimeout(function () { Play.say('קוראים את ההסבר וממשיכים'); }, 0);   /* בשער אין רמז, אז לא מציעים אותו */
      });
    }
    function endGate() {
      var r = run, p = r.p, ok = r.res.filter(Boolean).length, pass = ok >= GATE_PASS, f = fox(store), first = pass && !f.gates[p], tx;
      if (first) { f.gates[p] = epochDay(); saveStore(); }
      if (pass) {
        tx = first ? 'השער נפתח! השועל קיבל ' + GIFTS[p][1] + (p === N - 1 ? ', והמסע הושלם!' : '.') : 'כל הכבוד! ' + ok + ' מתוך ' + GATE_N + '.';
        page('<div class="card center fx-win"><div class="fx-big opening">' + gateSVG(p) + (first ? '<span class="fx-gift">' + GIFTS[p][0] + '</span>' : '') + '</div><h2>' + tx + '</h2><button class="btn btn-new" data-a="go">🗺️ ממשיכים במסע</button></div>');
        act('go', showTopics);
      } else {
        var weak = r.qs[r.res.indexOf(false)].tid;
        tx = 'עניתם נכון על ' + ok + ' מתוך ' + GATE_N + '. השער נפתח ב־' + GATE_PASS + '. מתרגלים קצת וחוזרים!';
        page('<div class="card center"><div class="fx-big">' + gateSVG(p) + '</div><p class="msg">' + tx + '</p><button class="btn btn-new" data-a="fix">💪 ' + TOPIC_BY_ID[weak].name + '</button><div style="margin-top:12px"><button class="btn-ghost" data-a="again">🗝️ שוב לשער</button></div></div>');
        act('fix', function () { train(weak); }); act('again', function () { startGate(p); });
      }
      speakAuto(tx); if (W.Play) Play.result(Math.round(100 * ok / GATE_N));
    }

    /* ---------- חיבור למה שכבר קיים בדף ---------- */
    var openNow = W.openTopic;   /* נושא המשך לפני שהבסיס הושלם: אומרים מה פותח אותו, גם מ"כל הנושאים" וגם מהכוכב */
    W.openTopic = function (id) { if (isLocked(store, TOPICS, GEN2.more, id)) shut(TOPIC_BY_ID[id].part); else openNow(id); };
    function wrap(name, f) { var old = W[name]; W[name] = function () { return f.call(this, old, arguments); }; }
    function arrive(id) { var f = fox(store); if (f.stops[id]) return false; f.stops[id] = epochDay(); saveStore(); return true; }
    var just = false;
    wrap('recordAnswer', function (old, a) { old.apply(this, a); if (count(store, a[0]) >= NEED && arrive(a[0])) just = a[0]; });
    wrap('hideAllPanes', function (old) { gate.style.display = 'none'; old(); });
    wrap('nextTrainQ', function (old) { just = false; got.style.display = 'none'; $('trainPane').classList.remove('fx-arr'); old(); });
    wrap('mastery', function (old) { arrive(curTopic.id); got.style.display = 'none'; old(); });
    wrap('updateTrainStatus', function (old) {
      old(); if (!curTopic) return;
      var left = NEED - count(store, curTopic.id), dn = isDone(store, curTopic.id);
      $('tTotal').textContent = dn ? '🦊 התחנה הושלמה' : left === 1 ? '🦊 עוד תשובה נכונה אחת לסיום התחנה' : '🦊 עוד ' + left + ' תשובות נכונות לסיום התחנה';
      if (just === curTopic.id && $('mainPane').style.display !== 'none') {
        got.innerHTML = '<div class="fx-mini">' + FOX + '</div><h2>השועל סיים את התחנה!</h2><button class="btn btn-new" type="button">🗺️ ממשיכים במסע</button>';
        got.querySelector('button').addEventListener('click', showTopics); got.style.display = ''; $('trainPane').classList.add('fx-arr');
      }
    });
    W.nextTopic = function () { showTopics(); };
    wrap('renderHome', function (old) {
      old(); drawMap();
      if (!isOpen(store, TOPICS, GEN2.more)) TOPICS.forEach(function (t, i) { if (t.part < GEN2.more) return; var c = host.querySelectorAll('.tcard')[i]; c.classList.add('fx-lock'); c.querySelector('.till').innerHTML = '<div style="font-size:40px;line-height:64px">🔒</div>'; c.querySelector('.ct').textContent = 'נפתח אחרי השער של ' + LAND[GEN2.more - 1]; });
    });
    wrap('computeContinue', function (old) {
      if (store.plan) { old(); return; }
      var t = target(store, TOPICS, N);
      continueTarget = t.kind === 'gate' ? { kind: 'gate', p: t.p } : { kind: 'topic', end: t.kind === 'end',
        tid: t.id || TOPICS.slice().sort(function (a, b) { return count(store, a.id) - count(store, b.id); })[0].id };
    });
    wrap('renderContinue', function (old) {
      computeContinue(); var c = continueTarget;
      $('continueCard').classList.toggle('is-dup', c.kind !== 'plan');   /* הכוכב כבר מתחיל, והשערים במפה (shared/home.css) */
      if (c.kind === 'plan') { old(); return; }
      var t = c.kind === 'gate' ? null : TOPIC_BY_ID[c.tid];
      $('continueCard').querySelector('.cc-label').textContent = c.end ? '🌟 המסע הושלם! ממשיכים לתרגל' : '🦊 המסע עם השועל';
      $('ccTitle').textContent = t ? t.emoji + ' ' + t.name : '🗝️ השער של ' + LAND[c.p];
      $('ccSub').textContent = t ? '' : GATE_PASS + ' תשובות נכונות מתוך ' + GATE_N + ' פותחות אותו';
      $('btnContinue').textContent = t ? '▶️ ממשיכים' : '🗝️ לשער';
    });
    wrap('continueGo', function (old) { computeContinue(); if (continueTarget.kind === 'gate') startGate(continueTarget.p); else old(); });
    W.addEventListener('resize', function () { if (map.offsetWidth && map.firstChild) placeFox(target(store, TOPICS, N)); });
    renderHome();
    W.FoxJourney = { rules: RULES, state: function () { return fox(store); } };
  } catch (e) { if (W.console) console.error('journey', e); }
})(typeof window === 'undefined' ? globalThis : window);
