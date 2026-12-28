/* הכנה למבחן תנופה: תקינות התוכן, הבודק, ובחירת הצעד הבא. node --test grade4-learning/test/tnufa.test.js */
const test = require('node:test'), A = require('node:assert/strict'), T = require('../tnufa-text.js'), R = require('../tnufa.js');
const by = Object.fromEntries(T.Q.map(q => [q.id, q])), D = o => Object.assign({ q: {}, l: {}, ex: {}, run: '' }, o);
const good = q => q.y === 'mc' ? q.o[0] : q.y === 'mc2' ? q.ok.slice().reverse() : q.y === 'write' ? q.a[0] : q.y === 'bank' ? R.slots(q) : q.y === 'order' ? q.o.slice() : R.words(q).map((w, i) => w.ok ? i : -1).filter(i => i >= 0);

test('כל שאלה שלמה', () => {
  A.equal(new Set(T.Q.map(q => q.id)).size, T.Q.length);
  for (const q of T.Q) {
    A.ok(T.PARTS[q.p] && T.TAGS[q.k], q.id); A.ok(q.e || q.m, q.id + ' בלי הסבר');
    if (q.t) { A.ok(T.TEXTS[q.t], q.id); A.equal(!!T.TEXTS[q.t].x, !!q.x, q.id + ': טקסט של מבחן רק במבחן'); }
    if (q.y === 'mc') { A.ok(q.o.length >= 2 && q.o.length <= 4, q.id); A.equal(new Set(q.o).size, q.o.length, q.id); }
    if (q.y === 'mc2') A.equal(new Set(q.ok.concat(q.o)).size, 5, q.id);
    if (q.y === 'tap') A.equal(good(q).length, 5, q.id);
    if (q.y === 'bank') { const w = R.slots(q).concat(q.extra || []); A.equal(new Set(w).size, w.length, q.id); A.ok(w.length >= 4, q.id); }
    if (q.y === 'write' && /___/.test(q.ps) === /תקנו/.test(q.q)) A.fail(q.id);
  }
});
test('הבודק: נכון עובר, ריק ושגוי לא', () => {
  for (const q of T.Q) { if (q.y === 'open') { A.equal(R.grade(q, 'x'), null); continue; } A.equal(R.grade(q, good(q)), true, q.id); A.equal(R.grade(q, undefined), false, q.id);
    A.equal(R.grade(q, q.y === 'write' ? 'שטות גמורה' : q.y === 'mc' ? q.o[1] : q.y === 'mc2' ? [q.ok[0], q.o[0]] : q.y === 'tap' ? good(q).concat([0]) : good(q).slice().reverse()), false, q.id); }
  A.equal(R.grade(by.b7, ' נצחון. '), true); A.equal(R.grade(by.b5, 'צִיּוּר'), true);
});
test('התשובה הנכונה לא בולטת באורך שלה', () => { const l = T.Q.filter(q => q.y === 'mc' && q.o.length === 4 && q.o[0].length > 12), n = l.filter(q => q.o.slice(1).every(o => o.length < q.o[0].length)).length; A.ok(n / l.length < 0.45, `${n} מתוך ${l.length}`); });
test('רמז לא מגלה את התשובה', () => { for (const k in T.TAGS) A.equal(T.TAGS[k].h.length, 2, k); for (const q of T.Q) if (q.h) A.ok(!q.h.includes(q.o ? q.o[0] : q.a[0]), q.id); });
test('לומדים: בכל חלק 5 צעדים, והאחרון עם הרובוט', () => { for (const p in T.PARTS) { A.equal(T.LEARN[p].length, 5); A.ok(T.LEARN[p][4].bot); for (const s of T.LEARN[p]) { A.ok(s.r && s.o.length > 1); s.o.forEach(o => A.equal(o.length, 2)); } } });
test('סבב: 8 שאלות שונות, בלי שאלות מבחן, וטעות חוזרת', () => {
  for (const p of ['a', 'b', 'c', 'd']) { const l = R.draw(D(), p, 8); A.equal(new Set(l).size, 8); A.ok(l.every(q => q.p === p && !q.x)); }
  A.ok(R.draw(D({ q: { a3: 5000 } }), 'a', 8).includes(by.a3)); A.ok(!R.draw(D({ q: { a3: 5002 } }), 'a', 8).includes(by.a3));
});
test('מבחן לדוגמה', () => { const l = R.examSet('lang', D()); A.equal(l.length, 20); A.equal(new Set(l).size, 20); A.ok(l.every(q => q.x)); const e = R.examSet('read', D()); A.equal(e.length, 17); A.deepEqual([...new Set(e.map(q => q.t))], ['stork', 'bell']); });
test('הצעד הבא: מהבדיקה ועד הסוף, בלי להיתקע', () => {
  const d = D(); let last = '', seen = [], now = 1000; const put = (q, c) => { d.q[q.id] = now++ * 10 + c; };
  for (let i = 0; i < 60; i++) { const p = R.plan(d, last); seen.push(p.k + (p.p || p.e || '')); if (p.k === 'done') break;
    if (p.k === 'check') { d.l.check = 1; T.CHECK.forEach(i => put(by[i], 2)); } else if (p.k === 'learn') d.l[p.p] = 1; else if (p.k === 'exam') { R.examSet(p.e, d).forEach(q => put(q, 2)); d.ex[p.e] = 90; }
    else { const l = p.p === 'e' ? R.readSet(d).qs : p.k === 'fix' ? R.wrongs(d) : R.draw(d, p.p, 8); l.forEach((q, j) => put(q, i < 4 && j < 3 ? 0 : 2)); last = p.p || last; } }
  A.equal(seen[0], 'check'); A.equal(seen[1], 'learne'); A.equal(seen.at(-1), 'done'); for (const k of ['rounda', 'roundb', 'roundc', 'roundd', 'rounde', 'examread', 'examlang']) A.ok(seen.includes(k), k + ' ' + seen);
  A.equal(R.plan(D({ run: '{}' }), '').k, 'resume');
});
