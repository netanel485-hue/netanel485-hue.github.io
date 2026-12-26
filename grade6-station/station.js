/* תחנת החלל של כיתה ו׳ — המסך (26/12/2026). צריך space-lab/world.js + gl.js (הארץ), gl.js, rules.js, model.js, shared/tr.js.
   הלימוד בכל מקצוע נותן נקודות (rules.points). נקודות פותחות חלקים, והילד בוחר איפה לחבר אותם ובאיזה צבע. */
(function () {
  'use strict';
  var R = window.STATION, EN = !!(window.TR && TR.en), I = EN ? 1 : 0, $ = function (id) { return document.getElementById(id); }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function tr(h, e) { return EN ? e : h; }
  var guest = false, pid = null; try { guest = !!sessionStorage.getItem('hubProgV1:guest'); var reg = JSON.parse(localStorage.getItem('hubProgV1:profiles')); pid = reg && reg.active || null; } catch (e) { }
  var KEY = 'station6V1:' + (pid || 'solo'), box = guest ? sessionStorage : localStorage, S = R.load(get(box, KEY)), pts, wait;
  function get(b, k) { try { return b.getItem(k); } catch (e) { return null; } }
  function save() { try { box.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function count() { pts = guest ? R.points(function () { return null; }, null) : R.points(function (k) { return get(localStorage, k); }, pid); wait = R.waiting(S, pts); }
  function room(id) { return R.BY[id].room[I]; } function subj(id) { return R.BY[id][EN ? 'en' : 'he']; }
  function learn(id) { return R.BY[id].go || '../grade6-learning/#subj=' + id; }
  if (EN) { document.title = 'My space station'; $('home').setAttribute('aria-label', 'Back'); $('all').setAttribute('aria-label', 'All the rooms'); $('cv').setAttribute('aria-label', 'The space station above Earth. Drag to look around'); }

  /* ---------- מצב המסך: name / home / place / room / done / dream ---------- */
  var mode, sel = null, pick = null, ports = [], at = 0, color = 'blue', moving = false, fly = null, grow, flashT;
  function b(a, x, c) { return '<button type="button" data-a="' + a + '" class="' + (c || '') + '">' + x + '</button>'; }
  function bar(id) { var p = pts[id], t = R.tier(p, id), q = R.need(id), lo = t ? q[t - 1] : 0, hi = t > 2 ? 1 : q[t]; return '<div class="bar"><i style="width:' + (t > 2 ? 100 : Math.round((p - lo) / (hi - lo) * 100)) + '%"></i></div>'; }
  function need(id) { var n = R.left(pts[id], id); return n === 1 ? tr('עוד נקודה אחת', '1 more point') : tr('עוד ' + n + ' נקודות', n + ' more points'); }
  var GIFT = [tr('חדר חדש', 'a new room'), tr('כנף חשמל', 'a power wing'), tr('שדרוג זהב', 'a gold upgrade')];
  function closest() { var a = R.SUBJECTS.filter(function (q) { return R.left(pts[q.id], q.id) && !wait.some(function (w) { return w.id === q.id; }); }); a.sort(function (x, y) { return R.left(pts[x.id], x.id) - R.left(pts[y.id], y.id) || pts[y.id] - pts[x.id]; }); return a[0]; }
  function go(m) { mode = m; panel(); }
  function panel() {
    var h, q, n = R.rooms(S), w;
    $('name').textContent = S.n ? tr('תחנת ', '') + R.NAMES[S.n][I] + tr('', ' Station') : tr('תחנת החלל שלי', 'My space station');
    var ev = R.events(mode === 'dream' ? 11 : n), crew = ev.length; $('stat').textContent = !(sky && hull) ? tr('המכשיר לא מצייר תלת־ממד, אבל אפשר לבנות ולראות את רשימת החדרים.', 'This device cannot draw 3D, but you can still build and see the list of rooms.') : mode === 'dream' ? tr('הצצה לתחנה גמורה', 'A look at a finished station') : tr(n + ' מתוך 11 חדרים', n + ' of 11 rooms') + (crew ? tr(' · שני אסטרונאוטים', ' · 2 astronauts') : '');
    if (mode === 'name') h = '<h2>' + tr('איך נקרא לתחנה?', 'What shall we call the station?') + '</h2><div class="names">' + R.NAMES.map(function (x, i) { return b('name:' + i, x[I]); }).join('') + '</div>';
    else if (mode === 'dream') h = '<h2>' + tr('כך נראית תחנה שלמה', 'This is a complete station') + '</h2><p>' + tr('11 חדרים, חדר לכל מקצוע. אתם בוחרים איפה לחבר כל אחד.', '11 rooms, one for every subject. You choose where each one goes.') + '</p><div class="row">' + b('home', tr('חזרה לתחנה שלי', 'Back to my station'), 'go') + '</div>';
    else if (mode === 'place') { h = '<h2>' + room(pick.id) + ': ' + tr('איפה מחברים?', 'where does it go?') + '</h2><div class="cols">' + Object.keys(R.COLORS).map(function (c, i) { return '<button type="button" data-a="col:' + c + '" style="--c:' + R.COLORS[c] + '" aria-pressed="' + (c === color) + '" aria-label="' + tr('צבע ', 'Colour ') + (i + 1) + '"></button>'; }).join('') + '</div><div class="row">' + '<button type="button" class="sq" data-a="port:-1" aria-label="' + tr('המקום הקודם', 'Previous place') + '">' + tr('▶', '◀') + '</button>' + b('dock', tr('מחברים כאן', 'Dock here'), 'go') + '<button type="button" class="sq" data-a="port:1" aria-label="' + tr('המקום הבא', 'Next place') + '">' + tr('◀', '▶') + '</button></div>'; }
    else if (mode === 'room') { q = R.BY[sel]; var t = S.m[sel] ? S.m[sel].t : 0; h = '<h2>' + room(sel) + ' <small>' + subj(sel) + ' ' + '★★★'.slice(0, t) + '☆☆☆'.slice(t) + '</small></h2><p>' + q.does[I] + '</p>' + (R.left(pts[sel], sel) ? bar(sel) + '<small>' + need(sel) + tr(' ל', ' to ') + GIFT[R.tier(pts[sel], sel)] + '</small>' : '<small>' + tr('החדר בנוי עד הסוף.', 'This room is fully built.') + '</small>') + '<div class="row">' + b('home', tr('סגירה', 'Close')) + (t ? b('move', tr('הזזה וצבע', 'Move, colour')) : '') + (R.left(pts[sel], sel) ? '<a class="go" href="' + learn(sel) + '">' + tr('לומדים ', 'Learn ') + subj(sel) + '</a>' : '') + '</div>'; }
    else if (wait.length) { h = '<h2>📦 ' + (wait.length === 1 ? tr('חלק אחד מחכה לכם', 'One part is waiting') : tr(wait.length + ' חלקים מחכים לכם', wait.length + ' parts are waiting')) + '</h2><div class="parts">' + wait.map(function (x, i) { return b('part:' + i, (x.t === 1 ? '🚪 ' : x.t === 2 ? '⚡ ' : '🏅 ') + room(x.id) + '<small>' + (x.t === 1 ? subj(x.id) : GIFT[x.t - 1]) + '</small>'); }).join('') + '</div>'; }
    else { w = closest(); h = !w ? '<h2>' + tr('בניתם את כל התחנה!', 'You built the whole station!') + '</h2><p>' + tr('כל 11 החדרים שלמים.', 'All 11 rooms are complete.') + '</p>' : '<h2>' + (n ? tr('הכי קרוב: ', 'Closest: ') : tr('מתחילים מ', 'Start with ')) + room(w.id) + '</h2><p>' + need(w.id) + tr(' ב', ' in ') + subj(w.id) + tr(' = ', ' = ') + GIFT[R.tier(pts[w.id], w.id)] + '.</p>' + bar(w.id) + '<div class="row">' + (n < 11 ? b('dream', tr('תחנה גמורה', 'Finished look')) : '') + '<a class="go" href="' + learn(w.id) + '">' + tr('לומדים ', 'Learn ') + subj(w.id) + '</a></div>'; }
    $('panel').innerHTML = h; dots();
  }
  function dots() { $('dots').innerHTML = mode === 'place' ? ports.map(function (p, i) { return '<button type="button" data-a="at:' + i + '" aria-pressed="' + (i === at) + '" aria-label="' + tr('מקום ', 'Place ') + (i + 1) + '"></button>'; }).join('') : ''; }
  function flash(x) { clearTimeout(flashT); $('flash').textContent = ''; void $('flash').offsetWidth; $('flash').textContent = x; flashT = setTimeout(function () { $('flash').textContent = ''; }, 4500); }
  function start(id, move) {
    var p = R.ports(S, move ? id : null); if (!p) return flash(tr('חדרים אחרים מחוברים דרך החדר הזה. קודם מזיזים אותם.', 'Other rooms are connected through this one. Move them first.')) || 0;
    ports = p; moving = move; pick = { id: id }; color = move ? S.m[id].k : Object.keys(R.COLORS)[R.rooms(S) % 7]; if (move) ports.unshift({ c: R.layout(S)[id].c, from: R.layout(S)[id].from });
    at = move ? 0 : best(); mode = 'place'; panel(); face();
  }
  function best() { var i, e = eye(), b = 0, bv = -1e9; for (i = 0; i < ports.length; i++) { var p = R.cell(ports[i].c), v = p[0] * e[0] + p[2] * e[2] - Math.hypot(p[0], p[1], p[2]) * 4; if (v > bv) { bv = v; b = i; } } return b; }
  function face() { var p = R.cell(ports[at].c); if (p[0] || p[2]) { var y = Math.atan2(p[0], p[2]), d = Math.atan2(Math.sin(y - cam.y), Math.cos(y - cam.y)); if (Math.abs(d) > .6) aim = cam.y + d - Math.sign(d) * .5; } idle = 0; }
  function dock() {
    var isNew = !S.m[pick.id], before = R.rooms(S); S.m[pick.id] = { c: ports[at].c, k: color, t: isNew ? 1 : S.m[pick.id].t }; save(); count(); var id = pick.id; mode = 'home';
    if (isNew) { fly = { id: id, k: calm ? 1 : 0, isNew: true }; var e = R.EVENTS.filter(function (x) { return x.at === before + 1; })[0]; flash(room(id) + tr(' מתחבר לתחנה', ' is docking')); if (e) setTimeout(function () { flash('🎉 ' + e[EN ? 'en' : 'he'] + '!'); }, calm ? 900 : 2600); }
    pick = null; panel();
  }
  function upgrade(x) { S.m[x.id].t = x.t; save(); count(); if (x.t === 2) grow = calm ? 1 : 0; flash(x.t === 2 ? '⚡ ' + tr('כנף חשמל חדשה נפתחת', 'A new power wing is opening') : '🏅 ' + room(x.id) + tr(' קיבל שדרוג זהב', ' got a gold upgrade')); if (x.t === 3) look(x.id); panel(); }
  function look(id) { var p = R.cell(R.layout(S)[id].c); if (p[0] || p[2]) aim = near(Math.atan2(p[0], p[2])); }
  function near(y) { return cam.y + Math.atan2(Math.sin(y - cam.y), Math.cos(y - cam.y)); }
  function list() {
    $('dlg').innerHTML = '<h2>' + tr('כל החדרים', 'All the rooms') + '</h2><p>' + tr('כל עליית רמה וכל כוכב הם נקודה. גם הסבב הראשון בכל נושא.', 'Every level up and every star is a point. So is the first round in each topic.') + '</p><div class="list">' + R.SUBJECTS.map(function (q) { var t = S.m[q.id] ? S.m[q.id].t : 0; return b('see:' + q.id, '<span>' + room(q.id) + ' <small>' + subj(q.id) + '</small></span><span>' + '★★★'.slice(0, t) + '☆☆☆'.slice(t) + '</span>' + bar(q.id)); }).join('') + '</div><button type="button" class="go" data-a="close">' + tr('סגירה', 'Close') + '</button>'; $('dlg').showModal();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#all')) return list(); var q = e.target.closest('[data-a]'); if (!q) return; var a = q.dataset.a.split(':'), x; idle = 0;
    if (a[0] === 'name') { S.n = a[1]; save(); go('home'); } else if (a[0] === 'home') { sel = null; go('home'); } else if (a[0] === 'dream') go('dream');
    else if (a[0] === 'part') { x = wait[+a[1]]; if (x.t === 1) start(x.id, false); else upgrade(x); } else if (a[0] === 'move') start(sel, true);
    else if (a[0] === 'col') { color = a[1]; panel(); } else if (a[0] === 'port') { at = (at + +a[1] + ports.length) % ports.length; dots(); face(); } else if (a[0] === 'at') { at = +a[1]; dots(); }
    else if (a[0] === 'dock') dock(); else if (a[0] === 'close') $('dlg').close(); else if (a[0] === 'see') { $('dlg').close(); sel = a[1]; if (S.m[sel]) look(sel); go('room'); }
  });

  /* ---------- מצלמה ומגע ---------- */
  var cam = { y: .62, p: .30, z: 1 }, aim = null, idle = 9, ptr = {}, pinch = 0, moved = 0, cv = $('cv'), size = 3.2;
  function eye() { return [Math.sin(cam.y), 0, Math.cos(cam.y)]; }
  cv.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } moved = 0; aim = null; pinch = 0; });
  cv.addEventListener('pointermove', function (e) {
    var p = ptr[e.pointerId]; if (!p) return; var k = Object.keys(ptr), dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr[e.pointerId] = [e.clientX, e.clientY]; idle = 0; moved += Math.abs(dx) + Math.abs(dy);
    if (k.length > 1) { var d = Math.hypot(ptr[k[0]][0] - ptr[k[1]][0], ptr[k[0]][1] - ptr[k[1]][1]); if (pinch) zoom(pinch / d); pinch = d; } else { cam.y -= dx * .008; cam.p = Math.max(-.25, Math.min(1.25, cam.p + dy * .006)); }
  });
  function zoom(k) { cam.z = Math.max(.5, Math.min(1.7, cam.z * k)); }
  function up(e) { if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; pinch = 0; if (e.type === 'pointerup' && moved < 9 && (mode === 'home' || mode === 'room')) tap(e); }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', function (e) { e.preventDefault(); idle = 0; zoom(e.deltaY > 0 ? 1.08 : .93); }, { passive: false });
  function tap(e) { if (!sky) return; var r = cv.getBoundingClientRect(), l = R.layout(S), b = null, bd = 48; for (var id in l) { var q = sky.screen(MODEL.pos(l[id].c)); if (q) { var d = Math.hypot(q[0] - e.clientX + r.left, q[1] - e.clientY + r.top); if (d < bd) { bd = d; b = id; } } } if (b) { sel = b; go('room'); } }

  /* ---------- ציור ---------- */
  var sky, hull, T = 0, last = 0, dream = R.dream(), RE = 40, DE = 44.2, UP = Math.PI / 180, still = false, sharp = 1.6, slow = 0, seen = 0; try { sky = SKY(cv); hull = sky && HULL(cv); } catch (e) { sky = null; }
  function globe(t) { var la = 32 * UP, lo = (35 + t * .45) * UP, P = [0, Math.sin(la), -Math.cos(la)], e1 = [0, Math.cos(la), Math.sin(la)], e2 = HULL.cross(P, e1), c = Math.cos(lo), s = Math.sin(lo); return [e1.map(function (v, i) { return c * v - s * e2[i]; }), e1.map(function (v, i) { return s * v + c * e2[i]; }), P]; }
  /* יום ולילה: הקפה שלמה ב-100 שניות, והלילה עובר מהר יותר */
  function sunAt(t) { var u = (t / 100 + .16) % 1, a = u < .72 ? -.42 + u / .72 * (Math.PI + .84) : Math.PI + .42 + (u - .72) / .28 * (Math.PI - .84); return HULL.norm([Math.cos(a) * .9, Math.sin(a), .62]); }
  function draw(dt) {
    T += dt; idle += dt; var st = mode === 'dream' ? dream : S; if (idle > 5 && mode !== 'place' && !calm) cam.y += dt * .07; if (aim !== null) { cam.y += (aim - cam.y) * Math.min(1, dt * 4); if (Math.abs(aim - cam.y) < .01) aim = null; }
    if (fly) { fly.k = Math.min(1, fly.k + dt / 2.2); if (fly.k >= 1) fly = null; } if (grow !== undefined) { grow = Math.min(1, grow + dt / 2); if (grow >= 1) grow = undefined; }
    var n = R.rooms(st), far = Math.max(MODEL.reach(st) + (n > 10 ? .4 : 0), 1 + Math.ceil((R.wings(st) + 2) / 4) * .68 + (n > 3 ? .95 : .5), 2.1, mode === 'place' ? 2.6 : 0); size += (far - size) * Math.min(1, dt * 3);
    var W = cv.clientWidth, H = cv.clientHeight, fov = .72, asp = W / H, d = size * .98 / Math.sin(Math.atan(Math.tan(fov / 2) * Math.min(1, asp))) * cam.z, e = [Math.sin(cam.y) * Math.cos(cam.p) * d, .35 + Math.sin(cam.p) * d, Math.cos(cam.y) * Math.cos(cam.p) * d];
    var L = sunAt(T), day = Math.max(0, Math.min(1, (L[1] + .40) / .14)); day = day * day * (3 - 2 * day);
    var cur = sky.frame({ eye: e, at: [0, .35, 0], fov: fov, dpr: sharp }); sky.glow([e[0] + L[0] * 78, e[1] + L[1] * 78, e[2] + L[2] * 78], 11); sky.ball({ k: 'earth', p: [0, -DE, 0], r: RE, ax: globe(T), L: L, t: T * .3, B: [2, 2, 2] });
    hull.begin(); MODEL.draw(hull, st, T, { sun: L, fly: fly, grow: grow, ghost: mode === 'place' && !(moving && !at) ? { id: pick.id, c: ports[at].c, from: ports[at].from, k: color, t: 1 } : null, still: true });
    hull.end(cur, L, day, T);
    if (mode === 'place') [].forEach.call($('dots').children, function (q, i) { var s = sky.screen(MODEL.pos(ports[i].c)); q.style.transform = s ? 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px)' : 'translate(-99px,-99px)'; });
  }
  function loop(now) { requestAnimationFrame(loop); if (still || document.hidden || now - last < 30) return; var dt = Math.min(.08, (now - last) / 1000); if (++seen > 20) slow = slow * .95 + (now - last) * .05; if (slow > 55 && sharp > .8) { sharp *= .75; slow = 0; seen = 0; } last = now; /* מכשיר איטי: פחות חד, יותר חלק */ if (!sky.lost()) draw(dt); }
  addEventListener('pageshow', function (e) { if (e.persisted) { count(); panel(); } });
  count(); go(S.n === '' ? 'name' : 'home');
  if (sky && hull) { sky.onrestore = hull.init; requestAnimationFrame(loop); }
  /* לבדיקות ולצילום */
  window.STN = { S: function () { return S; }, info: function () { return { mode: mode, wait: wait, pts: pts, ports: ports, at: at, fly: fly, parts: hull ? hull.count() : 0 }; }, shot: function (t, y, p, z) { still = true; sharp = 2; T = t; if (y !== undefined) cam.y = y; if (p !== undefined) cam.p = p; cam.z = z || 1; fly = null; grow = undefined; size = 0; idle = 0; aim = null; draw(50); T = t; draw(0); return cv.toDataURL('image/jpeg', .9); }, screen: function (id) { return sky.screen(MODEL.pos(R.layout(S)[id].c)); } };
})();
