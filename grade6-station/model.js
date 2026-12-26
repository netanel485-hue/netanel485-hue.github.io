/* איך נראית התחנה: כל חדר והצורה המיוחדת שלו, הקורה עם כנפי החשמל, והצוות. 26/12/2026.
   MODEL.draw(h, state, t, opt)  ·  opt: {fly: {id, k: 0..1}, ghost: {id, c, from, k}, sel: id, night: 0..1} */
(function (G) {
  'use strict';
  var S = G.STATION, mul = G.HULL.mul, norm = G.HULL.norm, cross = G.HULL.cross, STEP = 1.15;
  function rgb(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  var WHITE = [.80, .82, .86], GREY = [.34, .37, .43], DARK = [.10, .11, .14], WARM = [1, .74, .36], CYAN = [.35, .85, 1], RED = [1, .12, .08], GREEN = [.1, 1, .35], COL = {};
  for (var k in S.COLORS) COL[k] = rgb(S.COLORS[k]);
  function basis(y, up) { var z = up || [0, 1, 0]; if (Math.abs(y[1]) > .9) z = [0, 0, 1]; var x = norm(cross(y, z)); z = cross(x, y); return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1]; }
  function at(m, x, y, z) { return mul(m, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  function size(m, x, y, z) { return mul(m, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z === undefined ? x : z, 0, 0, 0, 0, 1]); }
  function rx(m, a) { var c = Math.cos(a), s = Math.sin(a); return mul(m, [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function ry(m, a) { var c = Math.cos(a), s = Math.sin(a); return mul(m, [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rz(m, a) { var c = Math.cos(a), s = Math.sin(a); return mul(m, [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function pos(c) { return S.cell(c).map(function (v) { return v * STEP; }); }
  var ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  /* חדר במערכת שלו: Y = מהחיבור החוצה, Z = למעלה. הגוף בין -.45 ל-.45 */
  function room(h, id, m, c, tier, t, ghost) {
    var P = ghost ? function (s, q, o) { h.put(s, q, { c: c, k: 'ghost' }); } : function (s, q, o) { h.put(s, q, o); }, i, W = { c: c.map(function (v) { return v * .86 + .05; }), k: 'hull' }, C = { c: WHITE, k: 'hull' }, g = tier > 2; /* W = הגוף בצבע שהילד בחר, C = הפסים */
    P('tube', size(at(m, 0, -.52, 0), .2, .2), { c: GREY }); P('thin', size(at(m, 0, -.44, 0), .27), { c: WHITE });
    function win(n, y, r, s) { for (var i = 0; i < n; i++) { var q = ry(at(m, 0, y, 0), i / n * 6.283 + .39); P('tube', size(rz(at(q, r, 0, 0), Math.PI / 2), s, .03, s), { c: WARM, k: 'glow' }); } }
    function band(y, r) { P('ring', size(at(m, 0, y, 0), r, .32, r), g ? { k: 'gold' } : C); }
    if (id === 'math') { P('cyl', size(m, .38, .8), W); band(-.2, .36); band(.2, .36); win(8, 0, .38, .055); P('box', size(rz(at(m, 0, 0, .5), 0), .06, .06, .3), { c: GREY }); P('box', size(rz(at(m, 0, 0, .64), t * .9), .5, .07, .12), C); }
    else if (id === 'science') { P('cyl', size(m, .4, .72), W); band(.28, .37); win(8, 0, .4, .075); P('dome', size(at(m, 0, .34, 0), .26), { c: CYAN, k: 'glass' }); P('sph', size(at(m, 0, .38, 0), .12), { c: CYAN, k: 'glow' });
      var a = Math.sin(t * .5) * .5, q = rx(at(m, 0, -.1, .4), .5 + a * .5); P('sph', size(q, .08), { c: GREY }); q = at(q, 0, 0, .22); P('tube', size(rx(q, Math.PI / 2), .035, .44), { c: WHITE }); q = rx(at(q, 0, 0, .22), -1.5 - a); P('sph', size(q, .065), C); q = at(q, 0, 0, .18); P('tube', size(rx(q, Math.PI / 2), .03, .36), { c: WHITE }); P('box', size(at(q, 0, 0, .2), .1, .04, .08), { k: 'gold' }); }
    else if (id === 'hebrew') { P('cyl', size(m, .36, .7), W); band(0, .34); win(6, -.2, .36, .06); win(6, .2, .36, .06); q = rx(at(m, 0, .1, .4), .5); P('tube', size(rx(q, Math.PI / 2), .04, .14), { c: GREY }); P('horn', size(at(q, 0, .16, .08), .2, .36), C); for (i = 0; i < 3; i++) { var w = (t * .5 + i / 3) % 1; P('thin', size(at(q, 0, .4 + w * .45, .08), .14 + w * .18), { c: CYAN, k: 'ghost' }); } }
    else if (id === 'english') { P('cyl', size(m, .36, .72), W); band(-.24, .34); win(8, .04, .36, .055); q = rx(rz(at(m, 0, 0, .42), t * .25), .45); P('tube', size(rx(at(m, 0, 0, .38), Math.PI / 2), .05, .16), { c: GREY }); q = rx(at(q, 0, 0, .04), Math.PI / 2); P('dish', size(q, .36), { c: WHITE }); P('thin', size(at(q, 0, .185, 0), .355), C); P('tube', size(at(q, 0, .16, 0), .015, .32), { c: GREY }); P('sph', size(at(q, 0, .33, 0), .04), { c: RED, k: 'blink' }); }
    else if (id === 'torah') { P('box', size(m, .74, .84, .62), W); P('box', size(at(m, 0, 0, .33), .78, .88, .08), C); [-1, 1].forEach(function (s) { for (i = 0; i < 4; i++) { var y = -.3 + i * .2; P('slab', size(at(m, s * .372, y, -.04), .03, .1, .32), { c: WARM, k: 'glow' }); P('tube', size(rz(at(m, s * .372, y, .12), Math.PI / 2), .05, .03), { c: WARM, k: 'glow' }); } }); P('slab', size(at(m, 0, .425, 0), .3, .03, .36), { c: WARM, k: 'glow' }); }
    else if (id === 'navi') { P('cyl', size(at(m, 0, -.12, 0), .33, .56), W); band(-.2, .31); win(6, -.02, .33, .055); P('cone', size(at(m, 0, .16, 0), .42, -.1), C); P('dome', size(at(m, 0, .2, 0), .4), { c: CYAN, k: 'glass' }); for (i = 0; i < 6; i++) { q = ry(at(m, 0, .2, 0), i / 6 * 3.1416); P('thin', size(rx(q, Math.PI / 2), .4), { c: GREY }); if (i > 1) break; } q = rx(at(m, 0, .3, 0), Math.sin(t * .3) * .5); P('tube', size(at(q, 0, .08, 0), .06, .3), { k: 'gold' }); }
    else if (id === 'mishna') { P('hex', size(m, .46, .74), W); P('hex', size(at(m, 0, .3, 0), .48, .1), C); P('hex', size(at(m, 0, -.3, 0), .48, .1), C); for (i = 0; i < 6; i++) { q = ry(m, (i + .5) / 6 * 6.283); P('slab', size(at(q, .4, 0, 0), .025, .3, .2), { c: WARM, k: 'glow' }); } }
    else if (id === 'halacha') { P('cyl', size(m, .4, .86), C); P('cyl', size(at(m, 0, 0, 0), .42, .4), W); win(10, 0, .42, .06); P('thin', size(at(m, 0, .3, 0), .46), { c: WHITE }); P('thin', size(at(m, 0, -.3, 0), .46), { c: WHITE }); P('box', size(at(m, 0, 0, .44), .26, .4, .1), { c: GREY }); }
    else if (id === 'hal-weekly') { P('sph', size(m, .38), W); q = rx(m, .5); q = ry(q, t * .35); P('ring', size(q, .52, .6, .52), C); for (i = 0; i < 7; i++) P('sph', size(at(ry(q, i / 7 * 6.283), .52, 0, 0), i === new Date().getDay() ? .09 : .055), i === new Date().getDay() ? { c: WARM, k: 'glow' } : { c: WHITE }); win(6, .12, .355, .055); }
    else if (id === 'tefilla') { P('cyl', size(at(m, 0, -.08, 0), .4, .64), W); band(.2, .38); P('dome', size(at(m, 0, .22, 0), .38, .26), C); win(7, -.08, .4, .06); q = Math.abs(m[5]) > .9 ? ry(m, 0) : m; P('tube', size(rx(at(q, 0, -.04, -.4), Math.PI / 2), .24, .05), { c: WHITE }); P('tube', size(rx(at(q, 0, -.04, -.42), Math.PI / 2), .2, .05), { c: WARM, k: 'glow' }); }
    else if (id === 'history') { P('cyl', size(m, .3, .76), { c: WARM, k: 'glow' }); P('cyl', size(at(m, 0, -.36, 0), .44, .14), W); P('cyl', size(at(m, 0, .32, 0), .44, .12), W); P('cone', size(at(m, 0, .45, 0), .4, .16), C); for (i = 0; i < 9; i++) P('tube', size(at(ry(m, i / 9 * 6.283), .37, 0, 0), .045, .6), { c: WHITE }); }
    if (g) { P('thin', size(at(m, 0, .455, 0), .3), { k: 'gold' }); if (!ghost) P('sph', size(at(m, 0, .5, 0), .045), { c: GREEN, k: 'blink', f: id.length }); }
  }
  function core(h, t) {
    h.put('sph', size(ID, .5), { c: WHITE, k: 'hull' }); [[0, 0], [1, 0], [2, 0], [3, 0]].forEach(function (q) { h.put('tube', size(rz(ry(ID, q[0] * Math.PI / 2), Math.PI / 2), .24, 1.04), { c: GREY }); }); h.put('tube', size(ID, .24, 1.04), { c: GREY });
    for (var i = 0; i < 4; i++) h.put('tube', size(rx(ry(ID, i * Math.PI / 2 + Math.PI / 4), Math.PI / 2), .12, 1.0), { c: CYAN, k: 'glow' });
  }
  /* הקורה וכנפי החשמל. n כנפיים, 2 מהן קיימות מההתחלה */
  function power(h, n, t, sun, grow) {
    var slots = Math.ceil((n + 2) / 4), W = .95 + slots * .68, y = 1.12, i; h.put('tube', size(at(ID, 0, .8, 0), .09, .7), { c: GREY });
    [-.07, .07].forEach(function (a) { h.put('box', size(at(ID, 0, y + a, 0), W * 2, .035, .035), { c: WHITE }); h.put('box', size(at(ID, 0, y, a), W * 2, .035, .035), { c: WHITE }); }); for (i = -W; i <= W; i += .24) h.put('slab', size(at(ID, i, y, 0), .03, .17, .17), { c: GREY });
    [-1, 1].forEach(function (s) { h.put('sph', size(at(ID, s * W, y, 0), .055), { c: s > 0 ? GREEN : RED, k: 'blink', f: s }); });
    var tilt = Math.max(-.5, Math.min(.5, Math.atan2(sun[2], Math.max(.3, sun[1])) * .5));
    for (i = 0; i < n + 2; i++) { var sx = i % 2 ? -1 : 1, up = i % 4 < 2 ? 1 : -1, x = sx * (1.1 + Math.floor(i / 4) * .68), k = i === n + 1 && grow !== undefined ? grow : 1, L = 1.55 * k, q = rx(at(ID, x, y + .08, 0), up * 1.02 + tilt * .3); h.put('tube', size(at(q, 0, .1 + L / 2, 0), .02, L + .2), { c: GREY }); [-1, 1].forEach(function (s) { h.put('slab', size(rx(at(q, s * .155, .2 + L / 2, 0), Math.PI / 2), .27, .018, L), { k: 'solar' }); }); }
    return W;
  }
  function astronaut(h, m, t, c) {
    h.put('sph', size(at(m, 0, .16, 0), .085), { c: WHITE }); h.put('sph', size(at(m, 0, .165, .035), .066), { k: 'gold' }); h.put('box', size(m, .16, .2, .11), { c: WHITE }); h.put('box', size(at(m, 0, .02, -.09), .15, .2, .08), { c: c });
    [-1, 1].forEach(function (s) { h.put('tube', size(rz(at(m, s * .12, .02 + Math.sin(t + s) * .02, .03), s * (1.0 + .3 * Math.sin(t * 1.3 + s))), .032, .2), { c: WHITE }); h.put('tube', size(rx(at(m, s * .045, -.19, .02), .25 * Math.sin(t * .9 + s)), .04, .2), { c: WHITE }); h.put('box', size(at(m, s * .045, -.3, .03), .06, .05, .1), { c: GREY }); });
  }
  function ship(h, m, t) {
    h.put('cone', size(at(m, 0, -.22, 0), .26, -.3), { c: WHITE, k: 'hull' }); h.put('cyl', size(at(m, 0, .15, 0), .26, .48), { c: WHITE, k: 'hull' }); h.put('ring', size(at(m, 0, 0, 0), .255, .3, .255), { c: COL.orange }); h.put('horn', size(at(m, 0, .47, 0), .18, .18), { c: DARK });
    [-1, 1].forEach(function (s) { h.put('slab', size(at(m, s * .62, .2, 0), .62, .3, .014), { c: GREY }); h.put('slab', size(rx(at(m, s * .62, .2, .012), Math.PI / 2), .6, .012, .28), { k: 'solar' }); }); for (var i = 0; i < 4; i++) h.put('tube', size(rz(at(ry(at(m, 0, -.02, 0), i * 1.57 + .78), .262, 0, 0), Math.PI / 2), .045, .02), { c: WARM, k: 'glow' });
  }
  function draw(h, st, t, o) {
    o = o || {}; var l = S.layout(st), n = S.rooms(st) - (o.fly && o.fly.isNew ? 1 : 0), ev = {}; S.events(n).forEach(function (e) { ev[e.id] = 1; });
    core(h, t); var W = power(h, S.wings(st), t, o.sun || [0, 1, 0], o.grow);
    for (var id in l) { var p = pos(l[id].c), q = pos(l[id].from), d = norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]), f = o.fly && o.fly.id === id ? o.fly.k : 1, off = Math.pow(1 - f, 2) * 5, m = basis(d); m[12] = p[0] + d[0] * off; m[13] = p[1] + d[1] * off; m[14] = p[2] + d[2] * off; if (f < 1) m = ry(m, (1 - f) * 1.2); room(h, id, m, COL[st.m[id].k], st.m[id].t, t); }
    if (o.ghost) { p = pos(o.ghost.c); q = pos(o.ghost.from); m = basis(norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]])); m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; room(h, o.ghost.id, m, COL[o.ghost.k], o.ghost.t || 1, t, o.still); }
    if (ev.ship) { m = basis([1, 0, 0]); m = at(m, 0, W + .5, 0); m[13] = 1.12; ship(h, m, t); }
    if (ev.walk) { var a = t * .12; m = at(ID, -1.2 + Math.sin(a) * .7, 1.55 + Math.sin(t * .4) * .08, 2.5); m = rz(ry(m, .5 + Math.sin(a * 1.7) * .6), .35 * Math.sin(t * .23)); astronaut(h, m, t, COL.orange); }
    if (ev.crew) for (var i = 0; i < 2; i++) { m = ry(ID, .785 + i * 1.571); h.put('sph', size(at(m, 0, .06, .5), .05), { c: DARK }); }
    if (ev.green) { m = at(ID, 0, 1.22, 0); h.put('cyl', size(m, .5, .1), { c: WHITE, k: 'hull' }); for (i = 0; i < 6; i++) { q = ry(m, i * 1.047); h.put('sph', size(at(q, .27, .12, 0), .13, .12 + .03 * (i % 3)), { k: 'leaf' }); } h.put('sph', size(at(m, 0, .2, 0), .17, .22), { k: 'leaf' }); h.put('dome', size(at(m, 0, .05, 0), .47, .5), { c: [.6, 1, .8], k: 'glass' }); }
    if (ev.ring) {
      var B = reach(st) + .28; m = ry(at(ID, 0, -.35, 0), t * .12); h.put('thin', size(m, B, B * 1.5, B), { c: WHITE, k: 'hull' }); h.put('thin', size(at(m, 0, .16, 0), B, B * .35, B), { k: 'gold' }); h.put('thin', size(at(m, 0, -.16, 0), B, B * .35, B), { k: 'gold' });
      for (i = 0; i < 48; i++) h.put('slab', size(at(ry(m, i / 48 * 6.283), B * 1.036, 0, 0), .03, .1, .2), { c: i % 8 ? WARM : CYAN, k: 'glow' }); for (i = 0; i < 6; i++) h.put('box', size(at(ry(m, i / 6 * 6.283), B, 0, 0), .42, .44, .5), { c: COL[Object.keys(COL)[i]], k: 'hull' });
    }
    return l;
  }
  /* רוחב התחנה: מהליבה ועד קצה החדר הרחוק */
  function reach(st) { var l = S.layout(st), r = 1.2; for (var id in l) { var p = S.cell(l[id].c); r = Math.max(r, Math.hypot(p[0], p[2]) * STEP + .62); } return r; }
  G.MODEL = { reach: reach, draw: draw, pos: pos, STEP: STEP, rgb: rgb };
})(window);
