/* בודק את shared/think.js: כל תשובה מחושבת כאן מחדש, רובן בחיפוש על כל המספרים. */
const T = require('../shared/think.js'); let n = 0, bad = 0;
const only = f => { const o = []; for (let x = 0; x <= 10000; x++) if (f(x)) o.push(x); return o.length === 1 ? o[0] : 'x' + o.length; };
const S = {
  back: ([g, a, b, c]) => only(x => (g === 2 ? x + a - b : x * a + b) === c),
  fix: ([a, b]) => only(x => x + b === a),
  shop: v => v[0] === 2 ? only(x => x + v[1] + v[2] === v[3]) : only(x => x + v[1] * v[2] + v[3] === v[4]),
  digits: v => v[0] === 2 ? only(x => x > 9 && x < 100 && (x / 10 | 0) + x % 10 === v[2] && (v[1] ? (x / 10 | 0) === 2 * (x % 10) : x % 10 === 2 * (x / 10 | 0)))
    : only(x => x > 999 && x < 10000 && (x / 1000 | 0) === v[1] && x % 10 === 2 * v[1] && (x / 10 | 0) % 10 === v[2] && (x / 100 | 0) % 10 === v[2] + 1),
  cars: ([m, k]) => { let c = 0; while (c * k < m) c++; return c; },
  rect: ([P, a]) => { const b = only(x => x + x + a + a === P); return a * b; },
  cut: ([a, b, c]) => { let s = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (i >= c || j >= c) s++; return s; },
  time: ([h, m, d, b]) => { let t = 0; for (let i = 0; i < d + b; i++) { m++; if (m === 60) { m = 0; h++; } } return h * 60 + m; },
  rule: ([k, b, s]) => { for (let i = 0; i < 4; i++) s = s * k + b; return s; },
  both: ([lo, a, b]) => only(x => x > lo && x < lo + 20 && x % a === 0 && x % b === 1),
  rest: ([m, p, q]) => { const l = m - m / p; return l - l / q; },
  whole: ([a, b, c]) => only(x => x * a === c * b),
  mean: ([m, x, y, z]) => only(w => (w + x + y + z) / 4 === m),
  sale: ([p, a, b]) => Math.round(p * (1 - a / 100) * (1 - b / 100) * 1000) / 1000,
  ratio: ([a, b, d]) => only(s => s > 0 && s % (a + b) === 0 && s / (a + b) * (b - a) === d),
  dec: ([m, p, q, pay]) => (pay - m * p - q) / 100,
  angle: ([k, c]) => only(x => x + x * k + c === 180)
};
for (const g of [2, 3, 4, 5, 6]) {
  const ks = g === 2 ? ['back', 'fix', 'shop', 'digits'] : [...new Set(Object.values(T.MAP[g]).join(' ').split(' '))];
  for (const k of ks) for (let i = 0; i < 1500; i++) {
    const q = T.make(g, k); n++;
    const e = !q ? 'אין שאלה' : q.opts.length !== 4 || new Set(q.opts).size !== 4 ? 'תשובות כפולות' : !q.opts.includes(q.ans) ? 'אין תשובה נכונה' : Math.abs(S[k](q.v) - q.n) > 1e-9 ? 'תשובה שגויה ' + S[k](q.v) : /NaN|undefined|Infinity/.test(JSON.stringify(q)) ? 'ערך חסר' : '';
    if (e) { if (bad++ < 5) console.log('❌', g, k, e, q && JSON.stringify([q.text, q.opts, q.ans, q.v])); }
  }
}
console.log(n + ' שאלות חשיבה · ' + bad + ' כשלים'); process.exit(bad ? 1 : 0);
