// תחנת החלל: נקודות, שלבים, מקומות ומיזוג. node grade6-station/test/rules.test.js
const S = require('../rules.js'), A = require('assert'), fs = require('fs'), path = require('path'); let n = 0, r = 5; const ok = (c, m) => { n++; A.ok(c, m); }, rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
const cnt = {};
/* כל נושא במרכז שייך למקצוע הנכון */
const hub = fs.readFileSync(path.join(__dirname, '../../grade6-learning/index.html'), 'utf8'), MAP = { SCIENCE: 'science', HISTORY: 'history', TORAH: 'torah', TORAH2: 'torah', NAVI: 'navi', MISHNA: 'mishna', HALACHA: 'halacha', HAL_WEEKLY: 'hal-weekly', TEFILLA: 'tefilla', HEBREW: 'hebrew', ENG_GRAMMAR: 'english', ENG_STUDENT: 'english', ENG_WB: 'english' };
for (const k in MAP) { const i = hub.search(new RegExp('const DATA_' + k + '\\s*=')); ok(i > 0, k); const end = hub.indexOf('const ', i + 10), ids = [...hub.slice(i, end).matchAll(/[{,]"?id"?:\s*["']([a-z0-9-]+)["'],"?emoji/g)].map(m => m[1]).slice(1); ok(ids.length > 0, k + ' בלי נושאים'); cnt[MAP[k]] = (cnt[MAP[k]] || 0) + ids.length; ids.forEach(t => ok(S.subjectOf(t) === MAP[k], k + ' ' + t)); }
for (const k in cnt) ok(cnt[k] * 9 >= S.need(k)[2] * 1.1, 'אי אפשר להשלים את ' + k + ' ' + cnt[k]);
/* נקודות מכל המקורות */
const store = { 'hubProgV1:a': { prog: { 'sci-earth': { mastery: 2, rounds: 4 }, 'hal-berachot': { mastery: 0, rounds: 1 }, 'halw-noach': { mastery: 8 } } }, 'mathProgV1:hubProgV1:a': { x: { level: 3, answered: 20 } }, path6V1: { st: { f1: { stars: [true, true, false] } } }, fracLabV1: { stars: { g6: { add: 5 }, g4: { add: 5 } } }, engV1_g6: { u: { a: { s: 2 }, b: { s: 0, j: 1 } } }, spaceLabV1: { done: { day1: 1, day2: 1, day3: 1 } } };
let p = S.points(k => JSON.stringify(store[k]), 'a'); ok(p.science === 4 && p.halacha === 1 && p['hal-weekly'] === 9 && p.math === 11 && p.english === 5 && p.torah === 0, JSON.stringify(p));
ok(Object.values(S.points(() => null, null)).every(x => x === 0)); ok(Object.values(S.points(() => '[broken', 'a')).every(x => x === 0));
ok([0, 1, 5, 6, 15, 16, 99].map(x => S.tier(x, 'math')).join() === '0,1,1,2,2,3,3'); ok([0, 1, 6, 16].map(x => S.left(x, 'math')).join() === '1,5,10,0');
/* שמירה פגומה לא מפילה */
for (const x of [null, '', '[]', '{"m":5}', '{"n":"9","m":{"science":{"c":"9,9","t":1},"math":{"c":"9,0,0","t":7,"k":"x"},"evil":{"c":"1,0,0","t":1}}}']) { const s = S.load(x); ok(s.v === 1 && !s.m.evil && !s.m.science); S.layout(s); }
/* כל סדר בנייה: מקום אחד לכל חדר, הכול מחובר, ותמיד יש לאן לחבר */
const good = s => { const l = S.layout(s), ids = Object.keys(s.m), cs = ids.map(i => l[i].c); ok(new Set(cs).size === ids.length && !cs.includes('0,0,0')); ids.forEach(i => { let c = l[i], k = 0; while (c.from !== '0,0,0' && k++ < 20) c = Object.values(l).find(x => x.c === c.from) || {}; ok(c.from === '0,0,0', 'מנותק ' + i); }); return l; };
for (let t = 0; t < 600; t++) {
  const s = S.load(null); for (const q of [...S.SUBJECTS].sort(() => rnd() - .5)) { const f = S.ports(s); ok(f.length >= 4); const c = f[Math.floor(rnd() * f.length)]; s.m[q.id] = { c: c.c, k: 'blue', t: 1 }; const l = good(s); ok(l[q.id].c === c.c, 'החדר לא במקום שנבחר'); }
  for (const q of S.SUBJECTS) { const f = S.ports(s, q.id); if (f) { const c = f[Math.floor(rnd() * f.length)], was = S.layout(s); s.m[q.id].c = c.c; const l = good(s); for (const i in l) ok(i === q.id ? l[i].c === c.c : l[i].c === was[i].c, 'העברה הזיזה אחרים'); } }
  const z = S.load(null); for (const q of S.SUBJECTS) if (rnd() < .8) z.m[q.id] = { c: [Math.floor(rnd() * 5) - 2, -Math.floor(rnd() * 2), Math.floor(rnd() * 5) - 2].join(), k: 'blue', t: 1 }; good(z);
}
const w = S.waiting(S.load('{"m":{"math":{"c":"1,0,0","t":1}}}'), { math: 20, science: 1 }); ok(w.map(x => x.id + x.t).join() === 'science1,math2,math3');
good(S.dream()); ok(Object.values(S.layout(S.dream())).map(x => x.c).sort().join('|') === Object.values(S.dream().m).map(x => x.c).sort().join('|')); ok(S.events(11).length === 5 && S.events(1).length === 0);
console.log('תחנת החלל:', n, 'בדיקות, 0 כשלים');
