// בדיקות ל-roots.js: מאיפה באות הטעויות. הרצה: node --test english-boost/test/roots.test.js
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const EB = require('../engine.js'), R = require('../roots.js');
const DIR = path.join(__dirname, '..', 'content');
const topics = fs.readdirSync(DIR).filter(f => /^topic-/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
const EX = {}; topics.forEach(t => t.exercises.forEach(e => { EX[e.id] = { ex: e, topicId: t.id }; }));
const D = 86400000, NOW = new Date(2026, 11, 26, 12).getTime();
const at = (ex, outcome, tag, d) => ({ ex, topic: EX[ex].topicId, outcome, tag, date: NOW + d * D, day: EB.dayKey(NOW + d * D) });
const idx = k => R.WARM.findIndex(w => w[2][k]);

test('every mistake tag in the content belongs to exactly one root, and every root can be practiced', () => {
  const all = Object.values(R.ROOTS).flatMap(r => r.tags);
  assert.equal(new Set(all).size, all.length, 'duplicate tag');
  const used = new Set(topics.flatMap(t => Object.keys(t.tags)));
  used.forEach(t => assert.ok(R.rootOf(t), 'no root for ' + t));
  Object.keys(R.ROOTS).forEach(k => assert.ok(R.practice([{ key: k }], topics, [], NOW, 6).length >= 2, k));
});
test('every test sentence: the model answer passes and the sample mistake is recognized', () => {
  for (const [k, r] of Object.entries(R.ROOTS)) for (const p of [...r.pull, r.neu]) {
    assert.equal(R.judge(p[1], p[2], p[3]), true, k + ': ' + p[1]);
    assert.equal(R.judge(p[4], p[2], p[3]), false, k + ': ' + p[4]);
  }
  for (const w of R.WARM) for (const k in w[2]) {
    assert.equal(R.judge(w[1], ...w[2][k]), true, k + ': ' + w[1]);
    assert.notEqual(R.judge(w[3], ...w[2][k]), true, k + ': ' + w[3]);
  }
});
test('other correct wordings are never called a mistake', () => {
  const W = { BE: ["I'm so tired and I'm driving right now", 'I am exhausted, and I am driving now'], SINCE: ["I've been living in this city for five years"], ORDER: ['Yesterday I bought a new car', 'I got a new car yesterday'],
    IT: ["Living here is expensive but it's easy to find work", 'Life here is expensive, but finding a job is easy'], WHEN: ["We'll stay home if it rains tomorrow", 'If it rains tomorrow we will stay at home'], S: ['My sister is working at a bank'],
    PAST: ['Have you been to America?', 'Did you ever visit America?'], THAT: ['This is the book which I told you about', "That's the book I mentioned to you"], MORE: ['I really liked the movie, and it is shorter than the previous one'],
    COUNT: ['He gives me lots of advice but I never listen to him'], IF: ["I'd learn to play if I had more time"], FUTURE: ["Tomorrow I'm going to help my mom", "I'll help my mom tomorrow"], ASK: ['What time do you finish work?'], THE: ['Life is expensive here, but finding work is easy'], WANT: ['He wants my help'] };
  for (const k in W) for (const a of W[k]) assert.notEqual(R.judge(a, ...R.WARM[idx(k)][2][k]), false, k + ': ' + a);
});
test('verdict: wrong only where Hebrew pulls, wrong everywhere, a slip, or not enough evidence', () => {
  assert.equal(R.verdict('BE', [false, true], true), 'heb');
  assert.equal(R.verdict('BE', [false, false], false), 'gap');
  assert.equal(R.verdict('BE', [true, true], true), 'slip');
  assert.equal(R.verdict('BE', [false, false], null), 'open');
  assert.equal(R.verdict('BE', [null, null], true), 'open');
  assert.equal(R.verdict('S', [false, true], true), 'gap', 'not a Hebrew root');
});
test('full run: suspects from the sentences and from past mistakes, then conclusions', () => {
  const ans = {}; R.WARM.forEach((w, i) => { ans[i] = w[1]; });
  assert.deepEqual(R.suspects(ans, [], NOW), [], 'no mistakes, no suspects');
  ans[idx('WHEN')] = 'If it will rain tomorrow we will stay home';
  const cm = topics.find(t => t.tags.CMP_MORE_ER).exercises[0].id;
  const hist = [at(cm, 'error', 'CMP_MORE_ER', -3), at(cm, 'error', 'CMP_MORE_ER', -2), at(cm, 'error', 'CMP_MORE_ER', -90)];
  const list = R.suspects(ans, hist, NOW);
  assert.deepEqual(list.map(c => c.key), ['WHEN', 'MORE']);
  const ps = R.probes(list), a2 = {}; assert.equal(ps.length, 6);
  ps.forEach((p, i) => { a2[i] = p.key === 'WHEN' && p.kind === 'pull' ? p.it[4] : p.it[1]; });
  const map = R.conclude(list, ps, a2);
  assert.equal(map.WHEN.st, 'heb'); assert.match(map.WHEN.said, /will rain/); assert.equal(map.MORE.st, 'slip');
});
test('a root closes after right first answers on 3 different days, and a new mistake resets it', () => {
  const saved = { date: NOW, map: { WHEN: { st: 'heb', w: 2 } } }, ids = Object.keys(EX).filter(id => EX[id].ex.errors.some(e => e.tag === 'CLAUSE_WILL'));
  const ok = d => at(ids[d], 'correct', null, d);
  assert.equal(R.status(saved, [ok(1), ok(1), ok(2)], EX)[0].days, 2);
  assert.ok(R.status(saved, [ok(1), ok(2), ok(3)], EX)[0].closed);
  assert.equal(R.status(saved, [ok(1), ok(2), at(ids[0], 'error', 'CLAUSE_WILL', 3), ok(4)], EX)[0].days, 1);
  assert.equal(R.status(saved, [at(ids[0], 'correct', null, -1)], EX)[0].days, 0, 'answers before the check do not count');
  assert.deepEqual(R.status(null, [], EX), []);
  assert.ok(R.due(null, NOW) && !R.due(saved, NOW + D) && R.due(saved, NOW + 31 * D));
});
test('practice mixes two roots and skips what was answered today', () => {
  const list = [{ key: 'WHEN' }, { key: 'A' }, { key: 'S' }], items = R.practice(list, topics, [], NOW, 6);
  assert.equal(items.length, 6); assert.equal(new Set(items.map(x => x.ex.id)).size, 6);
  assert.ok(!R.practice(list, topics, [at(items[0].ex.id, 'correct', null, 0)], NOW, 6).some(x => x.ex.id === items[0].ex.id));
});
test('saved data: a damaged result is dropped, a good one is kept', () => {
  const base = { v: 1, attempts: [], vocab: [] };
  assert.ok(!('roots' in EB.migrateData({ ...base, roots: 'x' }).data)); assert.ok(!('rootsDraft' in EB.migrateData({ ...base, rootsDraft: null }).data));
  assert.equal(EB.migrateData({ ...base, roots: { date: 1, map: {} } }).data.roots.date, 1);
});
