// חידות למתקדמים: כל חידה נפתרת כאן מחדש, בדרך אחרת מהמחולל. node --test puzzles/test/logic.test.js
const { test } = require('node:test'), assert = require('node:assert'), P = require('../logic.js'), W = require('../text.js');
const N = 60, each = (g, id, f) => { for (let L = 0; L < 3; L++) for (let i = 0; i < N; i++) { const p = P.make(g, id, L, i); try { f(p, L); } catch (e) { e.message += ' ' + JSON.stringify({ L, p }).slice(0, 900); throw e; } } };
const sum = a => a.reduce((s, x) => s + x, 0), strip = s => s.replace(/<[^>]+>/g, ''), rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const digs = n => [...String(n)].map(Number);
/* כל ההשלמות של המשבצות הריקות */
function fills(p, dom) { const o = [], v = p.cells.map(c => c.v), e = v.map((x, i) => x === null ? i : -1).filter(i => i >= 0); (function go(k) { if (k === e.length) { if (p.check(v.slice()).ok) o.push(v.slice()); return; } for (const d of dom) { v[e[k]] = d; go(k + 1); } })(0); return o; }

test('מבנה: לכל חידה שאלה, רמזים ותשובה', () => {
  for (const g of [1, 2, 3, 4, 5, 6]) { assert.equal(P.TOPICS[g].length, 6); for (const [id] of P.TOPICS[g]) each(g, id, p => {
    assert.ok(p.q); assert.ok(p.hints.length && p.hints.every(Boolean)); assert.ok(!/undefined|NaN|null/.test(JSON.stringify([p.q, p.pic || '', p.hints, p.steps, p.trap])));
    if (p.type === 'num') { assert.ok(Number.isInteger(p.ans) && p.ans > 0 && p.ans < 1e4); assert.ok(p.steps.length); for (const t of p.trap) assert.ok(t[0] !== p.ans && t[1]); }
    if (p.type === 'fill') { assert.ok(p.check(p.sol).ok); p.cells.forEach((c, i) => c.v === null || assert.equal(c.v, p.sol[i])); assert.ok(p.cells.some(c => c.v === null)); }
    if (p.type === 'pick') { assert.equal(new Set(p.opts).size, p.opts.length); assert.equal(p.opts.filter(o => o === p.ans).length, 1); }
    if (p.type === 'tiles') { assert.ok(!/[םןךףץ]/.test(p.ans)); const l = [...p.pool]; for (const c of p.ans) { assert.ok(l.includes(c)); l.splice(l.indexOf(c), 1); } assert.equal(l.length, 3); }
  }); }
});
test('סדר לפי רמזים: בדיוק סדר אחד', () => { for (const [g, id] of [[1, 'queue'], [2, 'queue'], [5, 'race']]) each(g, id, p => { const ok = perms(p.items).filter(o => p.clues.every(c => c.f(o))); assert.equal(ok.length, 1); assert.deepEqual(ok[0], p.ans); }); });
test('א׳: משוואות, חיות, סדרות, לבנים', () => {
  each(1, 'scale', p => { const e = [...p.pic.matchAll(/<div><bdi[^>]*>(.*?) = (\d+)<\/bdi>/g)].map(m => [m[1].split(' + '), +m[2]]), v = {}; for (const [f, t] of e) { const un = f.filter(x => !(x in v)), k = sum(f.filter(x => x in v).map(x => v[x])); assert.equal(new Set(un).size, 1); v[un[0]] = (t - k) / un.length; } assert.equal(v[p.q.match(/(\S+)\?$/)[1]], p.ans); assert.ok(e.every(x => x[1] <= 20)); });
  each(1, 'latin', p => assert.equal(fills2(p), 1));
  each(1, 'next', (p, L) => { const s = p.seq, d = s.slice(1).map((x, i) => x - s[i]); assert.ok(s.every(x => x > 0)); assert.equal(p.ans, L === 0 ? s.at(-1) + d[0] : L === 1 ? s.at(-1) + d.at(-1) + 1 : 2 * s.at(-2) - s.at(-4)); });
  each(1, 'bricks', p => { assert.ok(Math.max(...p.sol) <= 24); const n = p.cols / 2; let ok = 0; (function go(b) { if (b.length < n) { for (let x = 0; x < 13; x++) go([...b, x]); return; } const r = [b]; while (r[0].length > 1) r.unshift(r[0].slice(1).map((x, i) => x + r[0][i])); if (p.cells.every((c, i) => c.v === null || c.v === r.flat()[i])) ok++; })([]); assert.equal(ok, 1); });
});
/* חיות: סריקה עם חיתוך */
function fills2(p) { const n = p.cols, v = p.cells.map(c => c.v); let k = 0; (function go(i) { if (i === n * n) { k++; return; } if (p.cells[i].v !== null) return go(i + 1); for (const s of p.syms) { let ok = true; for (let j = 0; j < n; j++) if (v[Math.floor(i / n) * n + j] === s || v[j * n + i % n] === s) ok = false; if (ok) { v[i] = s; go(i + 1); v[i] = null; } } })(0); return k; }
test('ב׳: משוואות, מספר סודי, סימנים, משולש', () => {
  each(2, 'scale', (p, L) => { const e = [...p.pic.matchAll(/<div><bdi[^>]*>(.*?) = (\d+)<\/bdi>/g)].map(m => [m[1].split(' + '), +m[2]]), n = [...new Set(e.flatMap(x => x[0]))], ok = []; for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) for (let c = 1; c < (n[2] ? 40 : 2); c++) { const v = { [n[0]]: a, [n[1]]: b, [n[2]]: c }; if (e.every(x => sum(x[0].map(f => v[f])) === x[1])) ok.push(v); } assert.equal(ok.length, 1); assert.equal(p.ans, L === 1 ? sum(Object.values(ok[0])) : ok[0][strip(p.q).match(/(\S+)\?$/)[1]]); });
  each(2, 'who', p => { const cl = [...p.pic.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]), ok = rng(10, 99).filter(n => cl.every(c => hold(c, n))); assert.deepEqual(ok, [p.ans]); });
  each(2, 'signs', p => { let t = p.line[0]; p.sol.forEach((s, i) => t += (s === '+' ? 1 : -1) * p.line[i + 1]); assert.equal(t, p.end); assert.ok(fills(p, p.syms).length <= 2); });
  each(2, 'tri', p => { const s = p.sol; assert.deepEqual([...s].sort(), [1, 2, 3, 4, 5, 6]); for (const l of [[0, 1, 3], [0, 2, 5], [3, 4, 5]]) assert.equal(sum(l.map(i => s[i])), p.S); });
});
/* קורא את הרמז מהטקסט, לא מהפונקציה של המחולל */
function hold(c, n) {
  const d = digs(n), k = (c.match(/\d+/g) || []).map(Number);
  if (c === 'אני זוגי') return n % 2 === 0; if (c === 'אני אי־זוגי') return n % 2 === 1; if (/^סכום הספרות/.test(c)) return sum(d) === k[0];
  if (/^אני גדול מ/.test(c)) return n > k[0] && n < k[1]; if (/^אני בין/.test(c)) return n > k[0] - (k[0] === 10 ? 1 : 0) && n < k[1]; if (/^ספרת העשרות שלי גדולה/.test(c)) return d[0] > d[1]; if (/^ספרת היחידות שלי גדולה/.test(c)) return d[1] > d[0];
  if (/^ההפרש/.test(c)) return Math.abs(d[0] - d[1]) === k[0]; if (/קפיצות של 3/.test(c)) return n % 3 === 0; if (/^כשמחלקים/.test(c)) return n % k[0] === k[1]; if (/^אני מתחלק/.test(c)) return n % k[0] === 0;
  if (/^ספרת המאות/.test(c)) return d[0] === d[2]; if (/^ספרת העשרות שלי היא/.test(c)) return d[1] === k[0]; throw new Error('רמז לא מוכר ' + c);
}
test('מילים: סוד, חידה וצופן', () => {
  const bare = s => s.replace(/[\u0591-\u05c7]/g, '');
  for (const [M, at] of [[W.FIRST, 0], [W.LAST, -1]]) for (const c in M) for (const [, n] of M[c]) assert.equal(bare(n).at(at), c, n);
  W.SECRET.forEach((l, i) => l.forEach(w => [...w].forEach(c => assert.ok((i === 2 ? W.LAST : W.FIRST)[c], w + c)))); for (const r of W.RIDDLES) assert.equal(r.length, 4);
  const A = 'אבגדהוזחטיכלמנסעפצקרשת'; each(3, 'cipher', (p, L) => { const [, a, b] = p.pic.match(/דוגמה: (\S+) ← (\S+?)</); const sh = [...a].map((c, i) => (A.indexOf(b[i]) - A.indexOf(c) + 22) % 22), at = [...a].every((c, i) => A.indexOf(c) + A.indexOf(b[i]) === 21); const dec = [...p.code].map(c => A[at ? 21 - A.indexOf(c) : (A.indexOf(c) - sh[0] + 22) % 22]).join(''); assert.equal(dec, p.ans); assert.ok(at || new Set(sh).size === 1); });
});
test('ג׳: ריבוע קסם, ציורים וספרות, אפשרויות, אוצר', () => {
  const ls = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  each(3, 'magic', (p, L) => { const v = p.cells.map(c => c.v); let S = L < 2 ? +strip(p.q).match(/הוא (\d+)/)[1] : null; for (let z = 0; z < 12; z++) { for (const l of ls) { const u = l.filter(i => v[i] === null); if (!u.length) S = S || sum(l.map(i => v[i])); else if (S && u.length === 1) v[u[0]] = S - sum(l.map(i => v[i] || 0)); } if (S && v[4] === null) v[4] = S / 3; } assert.deepEqual(v, p.sol); assert.equal(new Set(v).size, 9); });
  each(3, 'digits', p => { const free = fills(p, rng(0, 9)); assert.equal(free.length, 1); const [a, b, c] = p.words.map(w => +[...w].map(ch => p.sol[p.heads.findIndex(h => h.startsWith(ch))]).join('')); assert.equal(a + b, c); });
  each(3, 'ways', p => { const [k, a, b] = p.data, n = k === 'mul' ? a * b : k === 'line' ? perms(rng(1, a)).length : k === 'pair' ? rng(1, a).flatMap(x => rng(x + 1, a)).length : new Set(a.flatMap((x, i) => a.filter((_, j) => j !== i).map(y => 10 * x + y)).filter(x => x > 9)).size; assert.equal(p.ans, n); });
  each(3, 'boxes', p => { const T = p.signs.map(s => s.t), at = (t, i, x) => { const no = / לא /.test(t), w = /כאן/.test(t) ? p.pic.match(/<i>(.*?)<\/i>/g)[i].slice(3, -4) : t.match(/ב־(\S+)/)[1]; return (w === x) !== no; }; const ok = [...p.pic.matchAll(/<i>(.*?)<\/i>/g)].map(m => m[1]).filter(x => T.filter((t, i) => at(t, i, x)).length === p.truths); assert.deepEqual(ok, [p.ans]); });
});
test('מטרה: הפתרון מגיע בדיוק, ומשתמש בכל מספר פעם אחת', () => { for (const [g, id] of [[3, 'target'], [5, 'twentyfour']]) each(g, id, p => { const l = p.nums.slice(), s = p.steps.map(x => strip(x).match(/(\d+) (.) (\d+) = (\d+)/)); assert.equal(s.length, l.length - 1); for (const [, a, o, b, r] of s) { for (const x of [a, b]) { const i = l.indexOf(+x); assert.ok(i >= 0); l.splice(i, 1); } assert.equal({ '+': +a + +b, '−': a - b, '×': a * b, '÷': a / b }[o], +r); l.push(+r); } assert.deepEqual(l, [p.goal]); if (id === 'twentyfour') assert.equal(p.goal, 24); }); });
test('ד׳: ספרות, קוד, מפגש, אמת ושקר', () => {
  const lcm = (a, b) => { for (let m = Math.max(a, b); ; m++) if (m % a === 0 && m % b === 0) return m; };
  each(4, 'lost', p => { const f = fills(p, rng(0, 9)); assert.equal(f.length, 1); const r = [1, 2, 3].map(y => +p.cells.map((c, i) => c.r === y ? p.sol[i] : '').join('')); assert.equal(p.op === '+' ? r[0] + r[1] : r[0] * r[1], r[2]); });
  each(4, 'code', (p, L) => { const cl = [...p.pic.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]); assert.deepEqual((L < 2 ? rng(10, 99) : rng(100, 999)).filter(n => cl.every(c => hold(c, n))), [p.ans]); });
  each(4, 'meet', p => { if (p.data[0] === 'packs') { const [, a, b] = p.data, m = lcm(a, b); assert.equal(p.ans, m / a + m / b); } else { let m = 1; while (p.data.some(x => m % x)) m++; assert.equal(p.ans, m); } });
  each(4, 'liars', p => assert.equal(fills(p, p.syms).length, 1));
});
test('ה׳: ראשים, ספירה, התחלקות', () => {
  each(5, 'heads', p => { const [n, t, a, b] = p.data; if (n === 'quiz') { const ok = rng(0, t).filter(x => 5 * x - 2 * (t - x) === a); assert.deepEqual(ok, [p.ans]); } else assert.deepEqual(rng(0, n).filter(x => x * b + (n - x) * a === t), [p.ans]); });
  each(5, 'count', p => { const [k, a, b] = p.data; let c = 0; if (k === 'grid') { const go = (x, y) => x === a && y === b ? 1 : (x < a ? go(x + 1, y) : 0) + (y < b ? go(x, y + 1) : 0); c = go(0, 0); } else for (let i = 0; i < a; i++) for (let j = i + 1; j < a; j++) if (k === 'pair' || (j - i > 1 && !(i === 0 && j === a - 1))) c++; assert.equal(p.ans, c); });
  each(5, 'divis', (p, L) => { const re = new RegExp('^' + p.data[0].replace(/▢/g, '\\d') + '$'), ok = rng(1000, 9999).filter(n => re.test(n) && n % p.data[1] === 0); assert.equal(p.ans, ok.at(-1)); if (!L) assert.equal(ok.length, 1); });
});
test('ו׳: נעלם, מהירות, סיכוי, כלל, כלובים', () => {
  each(6, 'ages', p => { const d = p.data, x = p.ans; assert.ok({ sum: () => x + d[1] * x === d[2], later: () => d[2] + x === d[3] * (d[1] + x), three: () => 3 * x + 3 === d[1], same: () => d[1] * x + d[2] === d[3] * x - d[4] }[d[0]]()); });
  each(6, 'motion', p => { const [k, a, b, d] = p.data; if (k === 'taps') assert.ok(Math.abs(p.ans / a + p.ans / b - 1) < 1e-9); else if (k === 'meet') assert.ok(Math.abs(p.ans / a - (d - p.ans) / b) < 1e-9); else assert.ok(Math.abs(2 / (1 / a + 1 / b) - p.ans) < 1e-9); });
  each(6, 'chance', p => { const [k, a, b] = p.data, D = rng(1, 6).flatMap(x => rng(1, 6).map(y => [x, y])); if (k === 'sum') assert.equal(p.ans, D.filter(x => x[0] + x[1] === a).length); else if (k === 'any') assert.equal(p.ans, D.filter(x => x.includes(a)).length); else if (k === 'coins') assert.equal(p.ans, rng(0, 2 ** a - 1).filter(x => [...x.toString(2)].filter(c => c === '1').length === b).length); else { assert.ok(p.ans - 1 === a * (b - 1)); } });
  each(6, 'growth', p => { const [k, a, b] = p.data; if (k === 'gauss') assert.equal(p.ans, sum(rng(1, a))); else { let m = a, n = 1; const N = k === 'match' ? b : p.ans; while (n < N) { m += a - 1; n++; } assert.equal(m, k === 'match' ? p.ans : b); } });
  each(6, 'cages', p => { const n = p.cols, L = []; const rows = perms(rng(1, n)); (function go(a) { if (a.length === n) { L.push(a.flat()); return; } for (const r of rows) if (a.every(q => q.every((x, i) => x !== r[i]))) go([...a, r]); })([]); const ok = L.filter(v => p.cages.every(({ c, op, t }) => { const x = c.map(i => v[i]); return (op === '×' ? x.reduce((a, b) => a * b) : op === '−' ? Math.abs(x[0] - x[1]) : sum(x)) === t; })); assert.equal(ok.length, 1); assert.deepEqual(ok[0], p.sol); });
});
test('שאלות כתובות: ארבע תשובות שונות, והנכונה לא בולטת באורך', () => {
  for (const k of ['FAIR', 'LINKS', 'PROOF', 'CLAIMS']) { const all = W[k].map(x => x.he || x); let long = 0; for (const q of all) { assert.equal(q.length, 4); assert.equal(new Set(q[1]).size, 4); const n = q[1].map(x => x.length); if (n[0] > Math.max(...n.slice(1))) long++; } assert.ok(long <= all.length * .4, k + ' הנכונה הכי ארוכה ב־' + long + ' מתוך ' + all.length); for (const x of W[k]) if (x.he) { assert.equal(x.en[1].length, 4); assert.ok(!/[א-ת]/.test(JSON.stringify(x.en))); } }
});
