'use strict';
/* ההקלטות של כיתות א׳ ו־ב׳: לכל משפט שהילד יכול לשמוע יש קובץ, ואין קבצים מיותרים.
   נפל? משפט חדש או משפט שהשתנה עוד לא הוקלט: tools/voice/make.py (ואז verify.py). עד אז הדף מקריא אותו בקול הגיבוי. */
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), V = require('../voice.js'), root = path.join(__dirname, '../..'), f = s => V.key(V.clean(s));
test('לכל משפט יש הקלטה, ואין הקלטה מיותרת', () => {
  const L = new Map(), add = s => { const c = V.clean(s), k = f(s); if (!c) return; A.ok(!L.has(k) || L.get(k) === c, 'שתי טביעות זהות: ' + c); L.set(k, c); };
  for (const s of ['hebrew', 'torah', 'science']) { const D = require(path.join(root, 'grade2-learning/data/data_' + s + '.json'));
    for (const t of Object.values(D)) { for (const q of t.questions) [q.q, ...q.opts].forEach(add); for (const c of t.learn) { add((c.t || '') + '. ' + (c.b || '')); if (c.check) [c.check.q, ...c.check.opts].forEach(add); } } }
  fs.readFileSync(path.join(root, 'tools/voice/grade1.txt'), 'utf8').split('\n').forEach(add);
  const have = new Set(fs.readdirSync(path.join(root, 'shared/voice')).filter(x => x.endsWith('.mp3')).map(x => x.slice(0, -4)));
  const no = [...L].filter(x => !have.has(x[0])).map(x => x[1]), extra = [...have].filter(k => !L.has(k));
  A.deepEqual(no.slice(0, 5), [], no.length + ' משפטים בלי הקלטה'); A.deepEqual(extra.slice(0, 5), [], extra.length + ' הקלטות מיותרות: make.py prune');
});
test('הטקסט מנוקה לפני שמחפשים קובץ', () => { A.equal(V.clean('<b>שלום</b> 🙂  ___'), 'שלום ...'); A.match(f('שלום'), /^[0-9a-f]{13}$/); });
