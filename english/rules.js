/* כללי הלמידה באנגלית (25/12/2026). בלי ממשק: אילו שאלות נשאלות, מתי חוזרים על מילה, ומתי מתקדמים.
   · כל מילה נמצאת בקופסה 0 עד 5. תשובה נכונה בניסיון ראשון מעלה קופסה ומרחיקה את החזרה, וטעות מחזירה אותה לקרוב.
   · הקופסה קובעת גם את הקושי: קודם מזהים ציור, אחר כך קוראים, ובסוף כותבים.
   · יחידה = 3 שלבים: מכירים, מתרגלים, משתמשים. שלב 3 נסגר עם 75% בניסיון ראשון.
   · שני סבבים חזקים ברצף (90%) = הצעה למבחן קפיצה. אין תקרה של כיתה: ממשיכים לרמות הבאות.
   · שני סבבים חלשים ברצף (פחות מ־60%) = סבב חיזוק על המילים הקשות.
   ההתקדמות: אובייקטים ומספרים בלבד, כדי ש-shared/cloud.js ימזג אותה בין מכשירים. */
(function (root) {
  'use strict';
  var ENG = typeof module === 'object' && module.exports ? require('./content.js') : root.ENG, U = ENG.UNITS;
  var GAP = [0, 1, 3, 7, 14, 30], PASS = .75, HOT = .9, COLD = .6;
  var ALL = {}; U.forEach(function (u, i) { u.i = i; u.w.forEach(function (w) { if (!ALL[w.en]) ALL[w.en] = { w: w, u: u }; }); });

  function day(t) { var d = t === undefined ? new Date() : new Date(t); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x) { return typeof x === 'number' && isFinite(x) && x > 0 ? x : 0; }
  function load(raw) {
    var o; try { o = obj(JSON.parse(raw)); } catch (e) { o = {}; }
    var s = { v: 1, w: {}, u: {}, days: {}, start: num(o.start), hot: num(o.hot), cold: num(o.cold), placed: num(o.placed) }, k, x;
    for (k in obj(o.w)) if (ALL[k]) { x = obj(o.w[k]); s.w[k] = { b: Math.min(5, num(x.b)), d: num(x.d), n: num(x.n), x: num(x.x) }; }
    for (k in obj(o.u)) if (U.some(function (u) { return u.id === k; })) { x = obj(o.u[k]); s.u[k] = { s: Math.min(3, num(x.s)), best: num(x.best), j: num(x.j), t: num(x.t) }; }
    for (k in obj(o.days)) s.days[k] = num(o.days[k]);
    return s;
  }
  function fresh(grade) { var s = load('{}'); s.start = (grade - 1) * 6 + 1; return s; }   /* start: מספר היחידה הראשונה, מ־1 */
  function unitOf(s, u) { return s.u[u.id] || (s.u[u.id] = { s: 0, best: 0, j: 0, t: 0 }); }
  function done(s, u) { var x = s.u[u.id]; return !!x && (x.s >= 3 || x.j > 0); }
  /* היחידה הבאה: הראשונה שלא הושלמה, החל מנקודת ההתחלה */
  function current(s) { for (var i = Math.max(0, s.start - 1); i < U.length; i++) if (!done(s, U[i])) return i; for (i = 0; i < U.length; i++) if (!done(s, U[i])) return i; return -1; }
  function levelNow(s) { var c = current(s); return c < 0 ? 7 : U[c].L; }
  function isOpen(s, i) { var c = current(s); return c < 0 || i <= c || done(s, U[i]) || i < s.start - 1; }

  function answerWord(s, en, first, today) {
    if (!ALL[en]) return;
    var x = s.w[en] || (s.w[en] = { b: 0, d: 0, n: 0, x: 0 }); x.n++;
    if (first) { if (x.b < 2 || today >= x.d) { x.b = Math.min(5, x.b + 1); x.d = today + GAP[x.b]; } }
    else { x.x++; x.b = Math.max(0, x.b - 2); x.d = today; }
  }
  function due(s, today, skip) {
    return Object.keys(s.w).filter(function (k) { return s.w[k].n && s.w[k].d <= today && s.w[k].b < 5 && !(skip && skip[k]); })
      .sort(function (a, b) { return s.w[a].b - s.w[b].b || s.w[a].d - s.w[b].d; });
  }
  function known(s) { return Object.keys(s.w).filter(function (k) { return s.w[k].b >= 2; }).length; }

  /* ---------- סיום סבב ---------- */
  function finish(s, mode, u, right, total, today) {
    var p = total ? right / total : 1, r = { pct: Math.round(p * 100), done: false, jumped: false, offer: false, help: false };
    s.days[today] = (s.days[today] || 0) + total;
    Object.keys(s.days).sort(function (a, b) { return a - b; }).slice(0, -60).forEach(function (k) { delete s.days[k]; });
    if (mode === 'step') {
      var x = unitOf(s, u), st = Math.min(2, x.s);
      if (st < 2) x.s = st + 1;
      else { x.best = Math.max(x.best, r.pct); if (p >= PASS) { r.done = x.s < 3; x.s = 3; x.t = x.t || today; } }
      if (p >= HOT) { s.hot++; s.cold = 0; } else { s.hot = 0; s.cold = p < COLD ? s.cold + 1 : 0; }
      r.offer = s.hot >= 2 && current(s) >= 0; r.help = s.cold >= 2; if (r.help) s.cold = 0;
    } else if (mode === 'know') { if (p >= .85) { x = unitOf(s, u); x.j = 1; x.best = r.pct; x.t = x.t || today; r.done = true; } }
    return r;
  }
  /* מבחן קפיצה לרמה: עוברים עם 80%. כל מה שלפני הרמה נחשב ידוע */
  function jump(s, level, right, total) {
    var ok = total > 0 && right / total >= .8; s.hot = 0;
    if (ok) U.forEach(function (u) { if (u.L < level && u.i >= s.start - 1 && !done(s, u)) unitOf(s, u).j = 1; });
    return ok;
  }
  /* בדיקת רמה: 3 שאלות לרמה. 3 נכונות עולים, 0 או 1 יורדים, 2 או שינוי כיוון עוצרים */
  function placeNext(level, right, dir) {
    if (right === 3 && level < 7 && dir >= 0) return { level: level + 1, dir: 1 };
    if (right <= 1 && level > 1 && dir <= 0) return { level: level - 1, dir: -1 };
    return { stop: right <= 1 && dir > 0 ? level - 1 : level };   /* ירידה אחרי עלייה: הרמה הקודמת כבר מוכרת, אבל מתחילים ממנה כדי לבסס */
  }
  function setStart(s, level) {
    var i = (level - 1) * 6; s.start = i + 1; s.placed = 1; s.hot = s.cold = 0;
    U.forEach(function (u) { if (u.L >= level && s.u[u.id] && s.u[u.id].j && s.u[u.id].s < 3) s.u[u.id].j = 0; });
  }

  /* ---------- בניית שאלות ---------- */
  function R(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function take(a, n) { return shuffle(a).slice(0, n); }
  function cut(s) { return s.split('|'); }
  function pw(s) { var i = s.lastIndexOf(' '); return { en: s.slice(0, i), e: s.slice(i + 1) }; }
  function choice(q, right, wrong) { var o = shuffle([right].concat(wrong)); q.kind = 'choice'; q.opts = o; q.a = o.indexOf(right); return q; }
  function others(w, u, n, need) {   /* מסיחים מאותה יחידה: בלי אותו ציור, אותו תרגום או אותה מילה */
    var pool = u.w.concat(u.i % 6 ? U[u.i - 1].w : U[u.i + 1].w), seen = {}, out = [];
    seen[w.en] = seen['h' + w.he] = 1; if (w.e) seen['e' + w.e] = 1;
    shuffle(u.w).concat(shuffle(pool)).forEach(function (x) { if (out.length >= n || (need && !x.e) || seen[x.en] || seen['h' + x.he] || (x.e && seen['e' + x.e])) return; seen[x.en] = seen['h' + x.he] = 1; if (x.e) seen['e' + x.e] = 1; out.push(x); });
    return out;
  }
  function wordQ(w, u, b, band) {
    var L = u.L, one = w.en.indexOf(' ') < 0, n = L === 1 && b < 1 ? 2 : 3, types, t;
    if (L <= 2) types = b < 1 ? ['lp'] : ['lp', 'lp', 'yn', 'pl'];
    else if (b < 1) types = w.e ? ['lp', 'wh'] : ['wh', 'lh'];
    else if (b < 2) types = ['lw', 'pw'].concat(one ? ['sp'] : []);
    else types = one ? (band === 'c' ? ['ty', 'ty', 'sp'] : ['sp', 'sp', 'lw']) : ['pw', 'lw'];
    t = types[R(types.length)];
    if (t === 'lp' && L > 2 && others(w, u, 2, true).length < 2) t = 'wh';   /* מעט מילים עם ציור ביחידה */
    var q = { t: t, w: w.en, say: w.en, he: w.he, e: w.e }, o;
    if (t === 'lp') { o = others(w, u, n, true); q.ask = 'מה שומעים?'; q.big = 'ear'; q.optKind = 'pic'; return choice(q, w.e, o.map(function (x) { return x.e; })); }
    if (t === 'yn') { var yes = Math.random() < .5, x = yes ? w : others(w, u, 1, true)[0]; q.ask = 'זה מה ששומעים?'; q.big = 'pic'; q.pic = x.e; q.kind = 'choice'; q.opts = ['👍 כן', '👎 לא']; q.a = yes ? 0 : 1; q.optKind = 'he'; return q; }
    if (t === 'pl') { o = others(w, u, 2, true); q.ask = 'איזו מילה מתאימה לציור? לוחצים כדי לשמוע'; q.big = 'pic'; q.pic = w.e; q.quiet = 1; q.optKind = 'voice'; return choice(q, w.en, o.map(function (x) { return x.en; })); }
    if (t === 'wh' || t === 'lh') { o = others(w, u, 3); q.ask = 'מה הפירוש?'; q.big = t === 'wh' ? 'word' : 'ear'; q.optKind = 'he'; return choice(q, w.he, o.map(function (x) { return x.he; })); }
    if (t === 'lw') { o = others(w, u, 3); q.ask = 'איזו מילה שומעים?'; q.big = 'ear'; q.optKind = 'en'; return choice(q, w.en, o.map(function (x) { return x.en; })); }
    q.quiet = 1; q.big = 'pic'; q.pic = w.e; q.sub = w.he;
    if (t === 'pw') { o = others(w, u, 3); q.ask = 'איך אומרים באנגלית?'; q.optKind = 'en'; return choice(q, w.en, o.map(function (x) { return x.en; })); }
    if (t === 'ty') { q.kind = 'type'; q.ask = 'כותבים באנגלית'; q.ans = w.en; return q; }
    q.kind = 'tiles'; q.ask = 'בונים את המילה'; q.ans = w.en.split(''); q.join = ''; q.extra = take('aeioubdpstnmr'.split('').filter(function (c) { return w.en.indexOf(c) < 0; }), L === 3 ? 1 : 2);
    return q;
  }
  function sentPic(s) { var p = cut(s); return choice({ t: 'hs', say: p[0], he: p[1], ask: 'שומעים ובוחרים', big: 'ear', optKind: 'pic' }, p[2], [p[3], p[4]]); }
  function firstSound(s) { var p = cut(s).map(pw); return choice({ t: 'fs', say: p[0].en, he: '', ask: 'מה מתחיל באותו צליל?', big: 'pic', pic: p[0].e, optKind: 'picvoice', first: p[0].en + ' · ' + p[1].en, names: p.slice(1) }, p[1].e, [p[2].e, p[3].e]); }
  function pair(s) { var p = cut(s).map(function (x) { var i = x.indexOf(' '); return { en: x.slice(0, i), he: x.slice(i + 1) }; }), k = R(2); return choice({ t: 'mp', say: p[k].en, he: p[k].he, ask: 'מקשיבים טוב: איזו מילה?', big: 'ear', optKind: 'en', subs: p }, p[k].en, [p[1 - k].en]); }
  /* אומרים בקול מילה מתוך זוג דומה: אם שמעו את השנייה, אומרים את זה לילד */
  function sayPair(s) { var p = cut(s).map(function (x) { return x.split(' ')[0]; }), k = R(2); return { kind: 'say', t: 'say', say: p[k], other: p[1 - k] }; }
  /* תרגול דיבור קצר לפי בקשה: מילים מהיחידה, ואחריהן משפטים (לקטנים קצרים) */
  function talk(u) {
    var w = take(u.w, 3).map(function (x) { return { kind: 'say', t: 'say', say: x.en, e: x.e, he: x.he }; }), src = u.L <= 2 ? u.h : u.s;
    return w.concat(take(src || [], 2).map(function (s) { var p = cut(s); return { kind: 'say', t: 'say', say: p[0], he: p[1], e: u.L <= 2 ? p[2] : '' }; }));
  }
  function gap(s) { var p = cut(s); return choice({ t: 'gp', say: p[0].replace('___', p[1]), quiet: 1, ask: 'משלימים את המשפט', big: 'line', line: p[0], optKind: 'en', why: p[3] }, p[1], p[2].split(',')); }
  function order(s) { var p = cut(s), end = p[0].slice(-1); return { t: 'or', kind: 'tiles', say: p[0], quiet: 1, he: p[1], ask: 'מסדרים את המשפט', big: 'he', sub: p[1], ans: p[0].slice(0, -1).split(' '), join: ' ', end: end, extra: [] }; }
  function chat(s, i, n) { var p = cut(s); return choice({ t: 'dl', say: p[0], he: p[1], ask: 'מה עונים?', big: 'chat', turn: i, turns: n, reply: p[2], replyHe: p[3], optKind: 'en' }, p[2], [p[4], p[5]]); }
  function read(r, s, i) { var p = cut(s); return choice({ t: 'rd', say: r.t, line: p[0], quiet: i > 0 ? 1 : 0, noAuto: 1, ask: 'קוראים ועונים', big: 'text', text: r.t, optKind: 'en' }, p[1], [p[2], p[3]]); }
  function letter(u) {
    var plain = u.l.filter(function (l) { return l.indexOf('_') < 0; }), l = plain[R(plain.length)], W = u.w.filter(function (w) { return w.en.indexOf(l) >= 0; });
    if (l.length === 1 && (Math.random() < .4 || !W.length)) { var up = Math.random() < .5, f = function (c) { return up ? c : c.toUpperCase(); };
      return choice({ t: 'cs', quiet: 1, say: '', ask: up ? 'איפה האות הקטנה?' : 'איפה האות הגדולה?', big: 'letter', letter: up ? l.toUpperCase() : l, optKind: 'en' }, f(l), take('abdpqgtnhruem'.split('').filter(function (c) { return c !== l; }), 3).map(f)); }
    if (!W.length) return null;
    var w = W[R(W.length)], pool = l.length > 1 ? ['sh', 'ch', 'th', 'ee', 'oo'] : 'aeiou'.indexOf(l) >= 0 ? ['a', 'e', 'i', 'o', 'u'] : 'bdpgtnmsrhfl'.split('');
    return choice({ t: 'ms', w: w.en, say: w.en, he: w.he, ask: 'מה חסר במילה?', big: 'pic', pic: w.e, line: w.en.replace(l, '___'), optKind: 'en' }, l, take(pool.filter(function (c) { return c !== l; }), 3));
  }
  function teach(w, u) { return { t: 'teach', kind: 'teach', w: w.en, say: w.en, he: w.he, e: w.e, L: u.L }; }
  function clean(a) { return a.filter(Boolean); }

  function session(s, u, band, today) {
    var x = unitOf(s, u), st = Math.min(2, x.s), half = Math.ceil(u.w.length / 2), out = [], L = u.L;
    var B = function (w) { return (s.w[w.en] || { b: 0 }).b; }, Q = function (w, up) { return wordQ(w, u, Math.max(B(w), up || 0), band); };
    if (st < 2) {
      var W = st ? u.w.slice(half) : u.w.slice(0, half);
      if (st === 0 && u.l) out.push({ kind: 'letters', t: 'letters', l: u.l, u: u.id });
      for (var i = 0; i < W.length; i += 2) { var two = W.slice(i, i + 2); two.forEach(function (w) { out.push(teach(w, u)); }); shuffle(two).forEach(function (w) { out.push(Q(w)); }); }
      shuffle(W).slice(0, 4).forEach(function (w) { out.push(Q(w, 1)); });
      if (L === 3) out = out.concat(clean([letter(u), letter(u), letter(u)]));
      if (st === 0 && u.x) out.push({ kind: 'x', t: 'x', x: u.x });
      if (u.g) out = out.concat(u.g.slice(st * 2, st * 2 + 2).map(gap));
      if (st) { due(s, today, W.reduce(function (o, w) { o[w.en] = 1; return o; }, {})).slice(0, 2).forEach(function (k) { out.push(wordQ(ALL[k].w, ALL[k].u, s.w[k].b, band)); });
        if (L <= 2) out = out.concat(take(u.h, 1).map(sentPic)); if (u.s && L > 3) out.push(order(u.s[0])); }
      out.push({ kind: 'say', t: 'say', w: W[0].en, say: u.s && st ? cut(u.s[1])[0] : W[R(W.length)].en });
      return out;
    }
    if (L <= 2) return take(u.w, 3).map(function (w) { return Q(w, 1); }).concat(u.h.map(sentPic), u.p ? shuffle(u.p).map(firstSound) : [], [{ kind: 'say', t: 'say', say: cut(u.h[0])[0] }]);
    if (L === 3) return take(u.w, 4).map(function (w) { return Q(w, 2); }).concat(shuffle(u.m).slice(0, 3).map(pair), clean([letter(u)]), take(u.s, 3).map(order), take(u.m, 1).map(sayPair), [{ kind: 'say', t: 'say', say: cut(u.s[0])[0] }]);
    return take(u.w, 2).map(function (w) { return Q(w, 2); }).concat(u.g.slice(4).map(gap), u.s.slice(1, 3).map(order), u.d.map(function (d, i) { return chat(d, i, u.d.length); }), u.r.q.map(function (q, i) { return read(u.r, q, i); }), [{ kind: 'say', t: 'say', say: cut(u.d[0])[2] }]);
  }
  /* שאלות בלי לימוד לפניהן: בדיקת רמה, "כבר יודעים?" ומבחן קפיצה */
  function probe(u, n, band) {
    var a = [];
    if (u.L <= 2) a = take(u.h, 2).map(sentPic).concat(u.p ? take(u.p, 1).map(firstSound) : [], take(u.w, 6).map(function (w) { return wordQ(w, u, 1, band); }));
    else if (u.L === 3) a = clean([letter(u)]).concat(take(u.m, 1).map(pair), take(u.s, 1).map(order), take(u.w, 5).map(function (w) { return wordQ(w, u, 1, 'b'); }));
    else a = take(u.g, 3).map(gap).concat(take(u.s, 2).map(order), take(u.w, 3).map(function (w) { return wordQ(w, u, 1, 'b'); }), [read(u.r, u.r.q[R(3)], 0)]);
    var head = a[0], rest = shuffle(a.slice(1)); return [head].concat(rest).slice(0, n);
  }
  function levelProbe(level, n, band) { var us = shuffle(U.filter(function (u) { return u.L === level; })), out = []; for (var i = 0; out.length < n; i++) { var u = us[i % 6], p = probe(u, 4, band); out.push(p[Math.floor(i / 6) % 2 ? 1 : i % 3 === 2 ? 2 : 0]); } return out; }
  function review(s, today, band) {
    var k = due(s, today); if (k.length < 8) k = k.concat(Object.keys(s.w).filter(function (x) { return s.w[x].n && k.indexOf(x) < 0; }).sort(function (a, b) { return s.w[a].b - s.w[b].b || s.w[b].x - s.w[a].x; }));
    return k.slice(0, 10).map(function (x) { return wordQ(ALL[x].w, ALL[x].u, s.w[x].b, band); });
  }
  function norm(t) { return String(t || '').toLowerCase().replace(/[’‘`´׳]/g, "'").replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim(); }
  function band(g) { return g <= 2 ? 'a' : g <= 4 ? 'b' : 'c'; }

  var api = { day: day, load: load, fresh: fresh, unitOf: unitOf, done: done, current: current, levelNow: levelNow, isOpen: isOpen, answerWord: answerWord, due: due, known: known, finish: finish, jump: jump,
    placeNext: placeNext, setStart: setStart, session: session, probe: probe, levelProbe: levelProbe, review: review, talk: talk, norm: norm, band: band, wordQ: wordQ, ALL: ALL, PASS: PASS, shuffle: shuffle };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.ENGR = api;
})(typeof window === 'object' ? window : globalThis);
