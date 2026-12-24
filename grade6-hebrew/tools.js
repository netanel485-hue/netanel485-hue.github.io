/* כלי העברית של כיתה ו׳ — 24/12/2026. נטען אחרי shared/mathwidgets.js ו-content.js, ומוסיף סוגים דרך MW.register.
   ששת הבונים: tap (הקשה על מילים או אותיות), sort (מיון לסלים), match (זוגות), fill (מילה חסרה), verb (מכונת הפועל), marks (סימני פיסוק), spell (אות חסרה).
   כל המחלקות מתחילות ב-hx-. החומר עצמו תמיד בעברית ומימין לשמאל, גם כשההוראות באנגלית. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var MW = node ? require('../shared/mathwidgets.js') : root.MW, H = node ? require('./content.js') : root.HEB6;
  var T = globalThis.TR || { tr: function (h) { return h; } }, tr = T.tr, FOREIGN = !!(T.en || T.bi);

  /* ================= pure helpers ================= */
  function W(s) { return '<bdi lang="he" class="hx-w">' + s + '</bdi>'; }           /* a Hebrew word inside a sentence */
  function EN(s) { return FOREIGN && s ? '<span class="hx-en" lang="en" dir="ltr">' + s + '</span>' : ''; }
  function mix(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pair(s) { var p = s.split('|'); return { w: p[0], en: p[1] || '' }; }
  function list(s) { return s.split(',').map(pair); }
  function gloss(a) { return a.map(function (x) { return W(x.w) + (FOREIGN ? ' = ' + EN(x.en) : ''); }).join(FOREIGN ? '<br>' : ', '); }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  /* no repeats until the whole pool was used */
  var decks = {};
  function draw(key, pool, R, n) {
    var out = [];
    while (out.length < (n || 1)) {
      var d = decks[key] || (decks[key] = []);
      if (!d.length) { d = decks[key] = mix(range(pool.length), R); if (out.length) d.sort(function (a, b) { return (out.indexOf(pool[a]) >= 0) - (out.indexOf(pool[b]) >= 0); }); }
      var k = d.shift(); if (out.indexOf(pool[k]) < 0) out.push(pool[k]); else if (n > pool.length) break;
    }
    return n ? out : out[0];
  }
  function task(type, L, ui, prompt, ans, why, hint, steps, extra) {
    var t = { kind: 'mw', type: type, L: L, ui: ui, prompt: prompt, ans: ans, why: why, hint: hint, steps: steps };
    for (var k in extra) t[k] = extra[k];
    return t;
  }
  var FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, UNF = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function base(c) { return UNF[c] || c; }
  function base_(w) { return w.split('').map(base).join(''); }                          /* no final letters */
  function fin(w) { return w.slice(0, -1) + (FIN[w.slice(-1)] || w.slice(-1)); }
  function dash(r) { return W(fin(r).split('').join('־')); }                             /* ש־מ־ר */
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ================= judges ================= */
  function short(s) { return s.replace(/[.,?!:״]/g, ''); }
  var JUDGE = {
    tap: function (t, v) {
      if (!Array.isArray(v)) return { ok: false };
      if (t.root) {
        if (v.map(function (i) { return base(t.words[i]); }).join('') === t.root) return { ok: true };
        var extra = v.filter(function (i) { return t.root.indexOf(base(t.words[i])) < 0; });
        if (extra.length) return { ok: false, why: tr('האות ' + W(t.words[extra[0]]) + ' היא תוספת', 'The letter ' + W(t.words[extra[0]]) + ' is an addition') };
        return { ok: false, why: v.length < 3 ? tr('בשורש יש 3 אותיות', 'A root has 3 letters') : '' };
      }
      if (same(v, t.ans)) return { ok: true };
      var bad = v.filter(function (i) { return t.ans.indexOf(i) < 0; })[0];
      if (bad === undefined) return { ok: false, why: tr('חסרות עוד מילים', 'Some words are still missing') };
      var w = W(short(t.words[bad])), tag = t.tags && TAG[t.tags[bad]];
      return { ok: false, why: tag ? tr('המילה ' + w + ' היא ' + tag[0], 'The word ' + w + ' is ' + tag[1]) : t.ans.length > 1 ? tr('המילה ' + w + ' לא שייכת', 'The word ' + w + ' does not belong') : '' };
    },
    sort: function (t, v) {
      if (!Array.isArray(v) || v.length !== t.ans.length) return { ok: false };
      var n = v.filter(function (x, i) { return x !== t.ans[i]; }).length;
      return n ? { ok: false, why: n === 1 ? tr('מילה אחת לא במקום', 'One word is in the wrong place') : tr(n + ' מילים לא במקום', n + ' words are in the wrong place') } : { ok: true };
    },
    match: function (t, v) {
      if (!Array.isArray(v) || v.length !== t.ans.length) return { ok: false };
      var n = v.filter(function (x, i) { return x === t.ans[i]; }).length;
      return n === v.length ? { ok: true } : { ok: false, why: n === 0 ? '' : n === 1 ? tr('זוג אחד נכון', 'One pair is right') : tr(n + ' זוגות נכונים', n + ' pairs are right') };
    },
    fill: function (t, v) { return { ok: v === t.ans }; },
    verb: function (t, v) { return { ok: v === t.ans }; },
    marks: function (t, v) {
      if (!Array.isArray(v) || v.length !== t.ans.length) return { ok: false };
      var bad = v.filter(function (x, i) { return x !== t.ans[i] && !(t.alt[i] && x === t.alt[i]); }).length;
      return bad ? { ok: false } : { ok: true };
    },
    spell: function (t, v) {
      if (!Array.isArray(v) || v.length !== t.ans.length) return { ok: false };
      var n = v.filter(function (x, i) { return x !== t.ans[i]; }).length;
      return n ? { ok: false, why: n === 1 ? tr('מילה אחת עוד לא נכונה', 'One word is still wrong') : tr(n + ' מילים עוד לא נכונות', n + ' words are still wrong') } : { ok: true };
    }
  };
  var TAG = { n: [tr('שם עצם', 'a noun'), 'a noun'], v: [tr('פועל', 'a verb'), 'a verb'], a: [tr('שם תואר', 'an adjective'), 'an adjective'], p: [tr('מילת יחס', 'a preposition'), 'a preposition'],
    g: [tr('כינוי גוף', 'a pronoun'), 'a pronoun'], k: [tr('מילת קישור', 'a linking word'), 'a linking word'], S: [tr('הנושא', 'the subject'), 'the subject'], V: [tr('הנשוא', 'the predicate'), 'the predicate'] };

  /* ================= makers ================= */
  function sent(s) {
    var p = s.split('|'), words = [], tags = [];
    p[0].split(' ').forEach(function (x) { var m = x.split('/'); words.push(m[0]); tags.push(m[1] || ''); });
    return { words: words, tags: tags, en: p[1] };
  }
  function where(s, c) { return range(s.tags.length).filter(function (i) { return s.tags[i] === c; }); }
  function join(a) { return a.map(W).join(', '); }

  var ASK = {
    n: { one: ['שם העצם', 'the noun'], all: ['כל שמות העצם', 'all the nouns'], hint: ['שם עצם הוא שם של אדם, חיה, חפץ, מקום או רעיון. שואלים: מי? או מה?', 'A noun names a person, an animal, a thing, a place or an idea. Ask: who? or what?'] },
    v: { one: ['הפועל', 'the verb'], all: ['כל הפעלים', 'all the verbs'], hint: ['פועל אומר מה עשו או מה קרה. אפשר להעביר אותו לזמן אחר.', 'A verb tells what someone did or what happened. You can move it to another tense.'] },
    a: { one: ['שם התואר', 'the adjective'], all: ['כל שמות התואר', 'all the adjectives'], hint: ['שם תואר מתאר שם עצם. שואלים: איזה? איזו?', 'An adjective describes a noun. Ask: what kind?'] },
    p: { one: ['מילת היחס שעומדת לבד', 'the preposition that stands alone'], hint: ['מילת יחס מקשרת אל שם עצם: על, אל, ליד, לפני.', 'A preposition links to a noun: on, to, next to, before.'] },
    g: { one: ['כינוי הגוף', 'the pronoun'], hint: ['כינוי גוף בא במקום שם: אני, הוא, אנחנו, הן.', 'A pronoun replaces a name: I, he, we, they.'] },
    k: { one: ['מילת הקישור', 'the linking word'], hint: ['מילת קישור מחברת שני חלקים של משפט: כי, אבל, או, אם.', 'A linking word joins two parts of a sentence: because, but, or, if.'] }
  };
  function tapTag(type, L, s, c) {
    var A = ASK[c], idx = where(s, c), many = idx.length > 1, q = many ? A.all : A.one, ws = idx.map(function (i) { return s.words[i]; });
    return task(type, L, 'tap', tr('הקישו על ' + q[0], 'Tap ' + q[1]) + (many ? tr(' (' + idx.length + ')', ' (' + idx.length + ')') : ''), idx,
      many ? tr('אלה ' + A.all[0].replace('כל ', '') + ': ' + join(ws), 'These are ' + q[1] + ': ' + join(ws)) : tr('המילה ' + W(ws[0]) + ' היא ' + TAG[c][0], 'The word ' + W(ws[0]) + ' is ' + TAG[c][1]),
      tr(A.hint[0], A.hint[1]),
      [tr(A.hint[0], A.hint[1]), tr('במשפט הזה: ' + join(ws), 'In this sentence: ' + join(ws))],
      { words: s.words, tags: s.tags, multi: many, en: s.en });
  }
  function mPos(L, R) {
    var s = sent(draw('pos' + L, H.pos[L - 1], R)), can = ['v', 'a', 'n'].filter(function (c) {
      var k = where(s, c).length; return k && (c !== 'n' || s.tags.indexOf('x') < 0) && (L > 1 || k === 1 || c === 'n');
    });
    return tapTag('he-pos', L, s, R.pick(can));
  }
  function mSmall(L, R) {
    var s = sent(draw('small' + L, H.small[L - 1], R)), can = ['p', 'g', 'k'].filter(function (c) { return where(s, c).length === 1; });
    return tapTag('he-small', L, s, R.pick(can));
  }
  /* sorting into baskets */
  function sorting(type, L, prompt, groups, bins, hint, steps, R) {
    var all = []; groups.forEach(function (g, b) { g.forEach(function (x) { all.push({ w: x.w, en: x.en, b: b }); }); });
    all = mix(all, R);
    return task(type, L, 'sort', prompt, all.map(function (x) { return x.b; }),
      bins.map(function (b, i) { return '<b>' + b + ':</b> ' + groups[i].map(function (x) { return W(x.w) + (FOREIGN ? ' (' + EN(x.en) + ')' : ''); }).join(', '); }).join('<br>'),
      hint, steps, { items: all.map(function (x) { return x.w; }), bins: bins });
  }
  function mPosSort(L, R) {
    var lv = L === 1 ? 0 : 1, C = ['n', 'v', 'a'];
    var g = C.map(function (c, i) { var p = list(H.words[c][lv]); return draw('ps' + c + lv, H.words[c][lv].split(','), R, L === 3 ? 3 : 2).map(pair); });
    return sorting('he-possort', L, tr('מיינו את המילים', 'Sort the words'), g, [tr('שם עצם', 'Noun'), tr('פועל', 'Verb'), tr('שם תואר', 'Adjective')],
      tr('שם תואר עונה על איזה או איזו. פועל עובר לזמן אחר. שם עצם הוא שם של דבר.', 'An adjective answers: what kind? A verb can change its tense. A noun is the name of something.'),
      [tr('בודקים: אפשר לומר את המילה בעבר ובעתיד? זה פועל', 'Check: can you say the word in the past and in the future? It is a verb'), tr('אפשר לשאול עליה: איזה דבר? זה שם תואר', 'Does it answer: what kind of thing? It is an adjective'), tr('אפשר לספור או לדמיין את הדבר? זה שם עצם', 'Does it name a thing or an idea? It is a noun')], R);
  }
  function mSmallSort(L, R) {
    var C = L === 1 ? ['p', 'g'] : ['p', 'g', 'k'], N = { p: tr('מילת יחס', 'Preposition'), g: tr('כינוי גוף', 'Pronoun'), k: tr('מילת קישור', 'Linking word') };
    return sorting('he-smallsort', L, tr('מיינו את המילים הקטנות', 'Sort the small words'), C.map(function (c) { return draw('ss' + c, H.words[c].split(','), R, L === 2 ? 2 : 3).map(pair); }), C.map(function (c) { return N[c]; }),
      tr(ASK.p.hint[0], ASK.p.hint[1]) + ' ' + tr(ASK.g.hint[0], ASK.g.hint[1]),
      C.map(function (c) { return tr(ASK[c].hint[0], ASK[c].hint[1]); }), R);
  }
  /* subject and predicate */
  function mSubj(L, R) {
    var s = sent(draw('subj' + L, H.subj[L - 1], R)), S = s.words[where(s, 'S')[0]], V = s.words[where(s, 'V')[0]], c = R.f() < (L === 1 ? 0.5 : 0.7) ? 'S' : 'V';
    var q = tr('שואלים: מי או מה ' + W(V) + '? התשובה: ' + W(S), 'Ask: who or what ' + W(V) + '? The answer: ' + W(S));
    return task('he-subj', L, 'tap', c === 'S' ? tr('הקישו על הנושא של המשפט', 'Tap the subject of the sentence') : tr('הקישו על הנשוא של המשפט', 'Tap the predicate of the sentence'), where(s, c),
      c === 'S' ? q : tr('הנשוא מספר מה עשה הנושא: ' + W(S) + ' ' + W(V), 'The predicate tells what the subject did: ' + W(S) + ' ' + W(V)),
      c === 'S' ? tr('הנושא לא תמיד פותח את המשפט. מצאו קודם את הפועל, ושאלו מי עשה.', 'The subject does not always come first. Find the verb, then ask who did it.') : tr('כאן הנשוא הוא הפועל: מה עשו או מה קרה?', 'Here the predicate is the verb: what did they do, or what happened?'),
      [tr('מוצאים את הפועל: ' + W(V), 'Find the verb: ' + W(V)), q], { words: s.words, tags: s.tags, en: s.en });
  }
  /* pairs */
  function matching(type, L, prompt, rows, hint, steps, R, extra) {   /* rows: {a, b, en} */
    var order = mix(range(rows.length), R), g = 0; while (rows.length > 2 && order.every(function (x, i) { return x === i; }) && g++ < 9) order = mix(order, R);
    return task(type, L, 'match', prompt, rows.map(function (_, i) { return order.indexOf(i); }),
      rows.map(function (r) { return W(r.a) + ' – ' + W(r.b) + (FOREIGN && r.en ? ' (' + EN(r.en) + ')' : ''); }).join('<br>'), hint, steps,
      Object.assign({ left: rows.map(function (r) { return r.a; }), right: order.map(function (i) { return rows[i].b; }) }, extra || {}));
  }
  function mAgree(L, R) {
    var ps = L === 3 ? H.groups.map(function (g) { return pair(R.pick(g.split(','))); }) : mix(H.people, R).slice(0, 4).map(function (p, i) { return list(p)[i]; });
    var vs = mix(H.present, R), one = L > 1 ? vs[0] : null, form = function (v, i) { return v.split('|')[0].split(',')[i]; };
    var rows = ps.map(function (p, i) { return { a: p.w, b: form(one || vs[i], i), en: p.en + ' – ' + (one || vs[i]).split('|')[1] }; });
    return matching('he-agree', L, tr('חברו כל נושא לנשוא שמתאים לו', 'Match each subject to the predicate that fits it'), mix(rows, R),
      L === 3 ? tr('המילה הראשונה קובעת: ' + W('קבוצת הילדים') + ' היא קבוצה אחת, לכן נקבה יחידה.', 'The first word decides: ' + W('קבוצת הילדים') + ' is one group, so it is feminine singular.') : tr('בודקים שני דברים: זכר או נקבה, יחיד או רבים.', 'Check two things: masculine or feminine, one or many.'),
      [tr('הנשוא מתאים לנושא במין: זכר או נקבה', 'The predicate matches the subject in gender: masculine or feminine'), tr('וגם במספר: יחיד או רבים', 'And in number: one or many')], R);
  }
  /* tenses */
  function mTense(L, R) {
    return sorting('he-tense', L, tr('מיינו את הפעלים לפי הזמן', 'Sort the verbs by tense'), H.tense[L - 1].map(function (s, i) { return draw('tn' + L + i, s.split(','), R, L === 1 ? 2 : 3).map(pair); }),
      [tr('עבר', 'Past'), tr('הווה', 'Present'), tr('עתיד', 'Future')],
      tr('מוסיפים מילת זמן ובודקים מה נשמע נכון: אתמול, עכשיו או מחר.', 'Add a time word and see what sounds right: yesterday, now or tomorrow.'),
      [tr('אתמול: הפועל בעבר', 'Yesterday: the verb is in the past'), tr('עכשיו: הפועל בהווה', 'Now: the verb is in the present'), tr('מחר: הפועל בעתיד, והוא נפתח באחת האותיות א, י, ת, נ', 'Tomorrow: the verb is in the future, and it starts with one of the letters א, י, ת, נ')], R);
  }
  function filling(type, L, prompt, line, R, hint, why, steps) {
    var p = line.split('|'), o = p[1].split(','), ok = p.length > 3 ? o[+p[2]] : o[0], en = p[p.length - 1], opts = mix(o, R);
    var full = p[0].replace('___', '<b>' + ok + '</b>');
    return task(type, L, 'fill', prompt, opts.indexOf(ok), why || W(full), hint, steps(ok, full), { words: p[0].split(' '), opts: opts, en: en });
  }
  function mTime(L, R) {
    return filling('he-time', L, tr('איזה פועל מתאים למשפט?', 'Which verb fits the sentence?'), draw('time' + L, H.time[L - 1], R), R,
      L === 3 ? tr('הפועל השני במשפט מגלה את הזמן.', 'The other verb in the sentence tells you the tense.') : tr('חפשו את מילת הזמן: מתי זה קורה? ובדקו גם מי עושה.', 'Find the time word: when does it happen? Also check who does it.'), null,
      function (ok, full) { return [tr('מחפשים במשפט מתי זה קורה, ומי עושה', 'Look for when it happens, and who does it'), W(full)]; });
  }
  /* the verb machine: beginning + root + ending */
  var PAST = [['אני', 'תי', 'I'], ['אתה', 'ת', 'you [m]'], ['את', 'ת', 'you [f]'], ['הוא', '', 'he'], ['היא', 'ה', 'she'], ['אנחנו', 'נו', 'we'], ['אתם', 'תם', 'you [plural]'], ['אתן', 'תן', 'you [f plural]'], ['הם', 'ו', 'they']];
  var FUT = [['אני', 'א', '', 'I'], ['אתה', 'ת', '', 'you [m]'], ['את', 'ת', 'י', 'you [f]'], ['הוא', 'י', '', 'he'], ['היא', 'ת', '', 'she'], ['אנחנו', 'נ', '', 'we'], ['אתם', 'ת', 'ו', 'you [plural]'], ['הם', 'י', 'ו', 'they']];
  function word(t, pre, suf) { var st = pre && !suf ? t.fut : t.r; return suf ? pre + st + suf : pre + fin(st); }
  function verb(s) { var p = s.split('|'); return { r: base_(p[0]), fut: base_(p[1]), obj: p[2], past: p[3], go: p[4], what: p[5] }; }
  function mVerb(L, R) {
    var v = verb(draw('verb', H.verbs, R)), fut = R.f() < 0.55, P = fut ? FUT : PAST, pool = L === 1 ? P.filter(function (x) { return 'אני הוא אנחנו'.split(' ').indexOf(x[0]) >= 0; }) : P, x = R.pick(pool);
    var pre = fut ? x[1] : '', suf = fut ? x[2] : x[1], who = x[x.length - 1], ans = word(v, pre, suf), when = fut ? ['מחר', 'Tomorrow'] : ['אתמול', 'Yesterday'];
    var part = [pre && tr('ההתחלה ' + W(pre), 'the beginning ' + W(pre)), suf && tr('הסיומת ' + W(suf), 'the ending ' + W(suf))].filter(Boolean);
    var rule = part.length ? tr(W(x[0]) + ', ' + (fut ? 'עתיד' : 'עבר') + ': ' + part.join(' + '), W(x[0]) + ', ' + (fut ? 'future' : 'past') + ': ' + part.join(' + ')) : tr(W('הוא') + ', עבר: רק השורש, בלי תוספת', W('הוא') + ', past: only the root, with no addition');
    var en = when[1] + ' ' + who + ' ' + (fut ? 'will ' + v.go : v.past) + ' ' + v.what;
    return task('he-verb', L, 'verb', L < 3 ? tr('בנו את הפועל: ' + W(x[0]) + ', ' + (fut ? 'עתיד' : 'עבר'), 'Build the verb: ' + W(x[0]) + ' (' + who + '), ' + (fut ? 'future' : 'past')) : tr('בנו את הפועל שמתאים למשפט', 'Build the verb that fits the sentence'),
      ans, W(when[0] + ' ' + x[0] + ' <b>' + ans + '</b> ' + v.obj) + (FOREIGN ? '<br>' + EN(en) : ''),
      fut ? tr('בעתיד מוסיפים אות בהתחלה: א, י, ת או נ. לפעמים יש גם סיומת.', 'In the future you add a letter at the beginning: א, י, ת or נ. Sometimes there is an ending too.') : tr('בעבר אין תוספת בהתחלה. הסיומת מגלה מי עשה.', 'In the past nothing is added at the beginning. The ending tells who did it.'),
      [rule, tr('ביחד: ' + W(ans), 'Together: ' + W(ans))], { r: v.r, fut: v.fut, pre: pre, suf: suf, words: L < 3 ? null : [when[0], x[0], '___'].concat(v.obj.split(' ')), en: L < 3 ? '' : when[1] + ' ' + who + ' (' + v.go + ') ' + v.what });
  }
  function mPerson(L, R) {
    var v = verb(draw('person', H.verbs, R)), fut = L === 3 || (L === 2 && R.f() < 0.5), P = (fut ? FUT : PAST).filter(function (x) { return fut ? x[0] !== 'אתה' : x[0] !== 'אתה' && x[0] !== 'את'; });
    var rows = mix(P, R).slice(0, L === 1 ? 3 : 4).map(function (x) { return { a: x[0], b: fut ? word(v, x[1], x[2]) : word(v, '', x[1]), en: x[x.length - 1] + ' ' + (fut ? 'will ' + v.go : v.past) }; });
    return matching('he-person', L, tr('מי עשה? חברו כל כינוי גוף לפועל שלו', 'Who did it? Match each pronoun to its verb'), rows,
      fut ? tr('בעתיד מסתכלים על האות הראשונה, ואחר כך על הסיומת.', 'In the future look at the first letter, then at the ending.') : tr('בעבר הסיומת מגלה מי עשה: תי = אני, נו = אנחנו.', 'In the past the ending tells who did it: תי = I, נו = we.'),
      [fut ? tr('אני: א. הוא והם: י. היא, את ואתם: ת. אנחנו: נ', 'I: א. He and they: י. She and you: ת. We: נ') : tr('אני: תי. אנחנו: נו. אתם: תם. היא: ה. הם: ו', 'I: תי. We: נו. You (plural): תם. She: ה. They: ו')], R);
  }
  /* roots */
  function mRoot(L, R) {
    var x = pair(draw('root' + L, H.root[L - 1].split(','), R)), p = x.w.split(':'), w = p[0], r = base_(p[1]), idx = [], at = 0;
    r.split('').forEach(function (c) { while (at < w.length && base(w[at]) !== c) at++; idx.push(at++); });
    var rest = w.split('').filter(function (_, i) { return idx.indexOf(i) < 0; });
    return task('he-root', L, 'tap', tr('הקישו על שלוש אותיות השורש', 'Tap the three root letters'), idx,
      tr('השורש של ' + W(w) + ' הוא ' + dash(r), 'The root of ' + W(w) + ' is ' + dash(r)) + (FOREIGN ? '<br>' + W(w) + ' = ' + EN(x.en) : ''),
      L === 3 ? tr('בבניין התפעל האות ת׳ נכנסת לפעמים אחרי האות הראשונה של השורש, ואפילו מתחלפת בד׳ או בט׳.', 'In some verbs the letter ת moves in after the first root letter, and may even turn into ד or ט.') : tr('מורידים תוספות מההתחלה ומהסוף, וחושבים על עוד מילה מאותה משפחה.', 'Take off the additions at the beginning and at the end, and think of another word from the same family.'),
      [tr('התוספות: ' + rest.map(W).join(', '), 'The additions: ' + rest.map(W).join(', ')), tr('נשאר השורש: ' + dash(r), 'The root is left: ' + dash(r))], { words: w.split(''), root: r, multi: true, look: 'letters', max: 3 });
  }
  function family(type, L, r, src, R, key) {
    var p = src.split(';'), n = L === 1 ? 3 : 4, fam = draw(key + r, p[0].split(','), R, n).map(pair), bad = mix(p[1].split(','), R).slice(0, L === 1 ? 2 : 3).map(pair), all = mix(fam.concat(bad), R);
    return task(type, L, 'tap', tr('מצאו את כל המילים מהשורש ' + dash(r), 'Find all the words from the root ' + dash(r)) + tr(' (' + n + ')', ' (' + n + ')'), range(all.length).filter(function (i) { return fam.indexOf(all[i]) >= 0; }),
      tr('המשפחה של ' + dash(r) + ':', 'The family of ' + dash(r) + ':') + '<br>' + gloss(fam),
      type === 'he-family' ? tr('שלוש אותיות השורש חייבות להופיע באותו סדר, וגם המשמעות צריכה להיות קרובה.', 'The three root letters must appear in the same order, and the meaning must be close too.') : tr('אות אחת מהשורש יכולה להיעלם או להתחלף. המשמעות עוזרת לזהות את המשפחה.', 'One root letter may disappear or change. The meaning helps you find the family.'),
      [tr('שייכות למשפחה: ' + fam.map(function (x) { return W(x.w); }).join(', '), 'In the family: ' + fam.map(function (x) { return W(x.w); }).join(', ')), tr('לא שייכות: ' + bad.map(function (x) { return W(x.w); }).join(', '), 'Not in the family: ' + bad.map(function (x) { return W(x.w); }).join(', '))],
      { words: all.map(function (x) { return x.w; }), multi: true, look: 'chips' });
  }
  function mFamily(L, R) { var r = draw('fam', Object.keys(H.fam), R); return family('he-family', L, r, H.fam[r], R, 'f'); }
  function mWeakFam(L, R) { var r = draw('wfam', Object.keys(H.weakFam), R); return family('he-weakfam', L, r, H.weakFam[r], R, 'w'); }
  function mFamSort(L, R) {
    var rs, k = Object.keys(H.fam);
    if (L === 1) rs = mix(k, R).slice(0, 2); else { rs = mix(R.pick(H.near), R); if (L === 3) rs = rs.concat(R.pick(k.filter(function (r) { return rs.indexOf(r) < 0; }))); }
    var g = rs.map(function (r) { return mix((H.fam[r] ? H.fam[r].split(';')[0] : H.more[r]).split(','), R).slice(0, 3).map(pair); });
    return sorting('he-famsort', L, tr('לאיזו משפחה שייכת כל מילה?', 'Which family does each word belong to?'), g, rs.map(function (r) { return dash(r); }),
      tr('מחפשים את שלוש אותיות השורש לפי הסדר.', 'Look for the three root letters in order.'),
      rs.map(function (r, i) { return tr('השורש ' + dash(r) + ': ' + g[i].map(function (x) { return W(x.w); }).join(', '), 'The root ' + dash(r) + ': ' + g[i].map(function (x) { return W(x.w); }).join(', ')); }), R);
  }
  function mWeak(L, R) {
    var pool = H.weak[L - 1].split(','), rows = [], used = {}, n = L === 1 ? 3 : 4, g = 0;
    while (rows.length < n && g++ < 60) { var x = pair(draw('weak' + L, pool, R)), p = x.w.split(':'); if (used[p[1]]) continue; used[p[1]] = 1; rows.push({ a: p[0], b: fin(p[1]).split('').join('־'), en: x.en }); }
    return matching('he-weak', L, tr('חברו כל מילה לשורש שלה', 'Match each word to its root'), rows,
      tr('אות אחת מהשורש נעלמה או התחלפה: נ׳ או י׳ בהתחלה, ו׳ באמצע, ה׳ בסוף.', 'One root letter disappeared or changed: נ or י at the beginning, ו in the middle, ה at the end.'),
      [tr('מחפשים שתי אותיות שנשארו, וחושבים על פועל קרוב', 'Find the two letters that stayed, and think of a verb with a close meaning'), rows.map(function (r) { return W(r.a) + ' – ' + W(r.b); }).join('<br>')], R);
  }
  /* vocabulary */
  function mPairs(kind) {
    return function (L, R) {
      var type = 'he-' + kind, rows = draw(kind + L, H[kind][L - 1].split(','), R, L === 1 ? 3 : 4).map(function (s) { var x = pair(s), p = x.w.split('='); if (kind !== 'idiom' && R.f() < 0.5) p.reverse(); return { a: p[0], b: p[1], en: x.en }; });
      var P = { syn: [tr('חברו זוגות של מילים נרדפות', 'Match pairs of synonyms'), tr('מילים נרדפות: מילים שונות עם משמעות דומה. נסו להחליף אחת בשנייה במשפט.', 'Synonyms: different words with a similar meaning. Try to swap them in a sentence.')],
        ant: [tr('חברו זוגות של הפכים', 'Match pairs of opposites'), tr('מתחילים מהזוג שבטוחים בו, וכך נשארות פחות אפשרויות.', 'Start with the pair you are sure of. Then fewer options are left.')],
        idiom: [tr('חברו כל ביטוי למשמעות שלו', 'Match each expression to its meaning'), tr('ביטוי לא מבינים מילה במילה. חשבו מתי אומרים אותו.', 'An expression is not understood word by word. Think when people say it.')] }[kind];
      return matching(type, L, P[0], rows, P[1], [P[1], rows.map(function (r) { return W(r.a) + ' – ' + W(r.b); }).join('<br>')], R, kind === 'idiom' ? { wide: true } : null);
    };
  }
  function mCtx(kind) {
    return function (L, R) {
      var p = draw(kind + 'c' + L, H[kind + 'Ctx'][L - 1], R).split('|'), words = p[0].split(' '), i = words.findIndex(function (w) { return /\*$/.test(w); });
      words[i] = words[i].slice(0, -1); var syn = kind === 'syn';
      return task('he-' + kind + 'ctx', L, 'tap', syn ? tr('הקישו על המילה שמשמעותה כמו ' + W(p[1]), 'Tap the word that means the same as ' + W(p[1]) + ' (' + p[2] + ')') : tr('הקישו על המילה שהיא ההפך של ' + W(p[1]), 'Tap the word that is the opposite of ' + W(p[1]) + ' (' + p[2] + ')'), [i],
        W(words[i]) + (syn ? ' = ' : ' ≠ ') + W(p[1]) + (FOREIGN ? '<br>' + EN(p[3]) : ''),
        syn ? tr('נסו לשים את המילה הנתונה במקום כל מילה במשפט. מתי המשמעות נשארת?', 'Try the given word in place of each word in the sentence. When does the meaning stay the same?') : tr('נסו לשים את המילה הנתונה במשפט. מתי המשמעות מתהפכת?', 'Try the given word in the sentence. When does the meaning turn around?'),
        [syn ? tr('מחליפים ובודקים שהמשמעות נשארת', 'Swap and check that the meaning stays') : tr('מחליפים ובודקים שהמשמעות מתהפכת', 'Swap and check that the meaning turns around'), W(words[i]) + (syn ? ' = ' : ' ≠ ') + W(p[1])], { words: words });
    };
  }
  function mIdFill(L, R) {
    return filling('he-idfill', L, tr('איזה ביטוי מתאים למשפט?', 'Which expression fits the sentence?'), draw('idf' + L, H.idFill[L - 1], R), R, tr('קראו את כל המשפט. מה קרה שם? רק ביטוי אחד מתאים.', 'Read the whole sentence. What happened? Only one expression fits.'), null,
      function (ok, full) { return [tr('הביטוי המתאים: ' + W(ok), 'The expression that fits: ' + W(ok)), W(full)]; });
  }
  /* punctuation: gap i is before word i, the last gap is after the last word */
  function mPunct(L, R) {
    var p = draw('pu' + L, H.punct[L - 1], R).split('|'), raw = p[0], alt = {}, words = [], ans = [''];
    raw.split(' ').forEach(function (w, i) { var m = w.match(/^(.*?)([.,?!¡•]?)$/), k = m[2]; words.push(m[1]); if (k === '¡') { k = '!'; alt[i + 1] = '.'; } if (k === '•') { k = '.'; alt[i + 1] = '!'; } ans.push(k); });
    var n = ans.filter(Boolean).length, nice = raw.replace(/¡/g, '!').replace(/•/g, '.');
    return task('he-punct', L, 'marks', n === 1 ? tr('איזה סימן חסר בסוף? שימו אותו במקום', 'Which mark is missing at the end? Put it in place') : tr('חסרים ' + n + ' סימני פיסוק. שימו אותם במקום', n + ' punctuation marks are missing. Put them in place'), ans,
      W(nice) + (FOREIGN ? '<br>' + EN(p[1]) : ''),
      L === 1 ? tr('שואלים משהו? סימן שאלה. מתרגשים או קוראים בקול? סימן קריאה. מספרים? נקודה.', 'Asking? A question mark. Excited or calling out? An exclamation mark. Telling? A period.') : L === 2 ? tr('פסיק בא ברשימה, אחרי פנייה, ולפני אבל. קראו בקול ובדקו איפה עוצרים.', 'A comma comes in a list, after calling someone, and before "but". Read aloud and check where you pause.') : tr('פסיק בא ברשימה, אחרי פנייה, ולפני אבל. הוא בא גם אחרי חלק שפותח את המשפט ומתחיל ב־כאשר, אם, אחרי ש־ או למרות.', 'A comma comes in a list, after calling someone, and before "but". It also comes after an opening part that starts with when, if, after or despite.'),
      [L === 1 ? tr('קוראים את המשפט ומחליטים: מספר, שואל או מתרגש', 'Read the sentence and decide: telling, asking or excited') : tr('קודם הסימן בסוף המשפט, ואחר כך הפסיקים', 'First the mark at the end, then the commas'), W(nice)], { words: words, alt: ans.map(function (_, i) { return alt[i] || ''; }), marks: L === 1 ? ['.', '?', '!'] : ['.', ',', '?', '!'], max: n, en: '' });
  }
  function mSpeech(L, R) {
    var p = draw('sp' + L, H.speech[L - 1], R).split('|'), words = [], ans = [''];
    p[0].split(' ').forEach(function (w, i) {
      if (/^״/.test(w)) { ans[i] += '״'; w = w.slice(1); }
      var m = w.match(/^(.*?)(״,|״|:|)$/); words.push(m[1]); ans.push(m[2]);
    });
    var n = ans.join('').length;
    return task('he-speech', L, 'marks', tr('סמנו את הדיבור הישיר. חסרים ' + n + ' סימנים', 'Mark the direct speech. ' + n + ' marks are missing'), ans, W(p[0]) + (FOREIGN ? '<br>' + EN(p[1]) : ''),
      L < 3 ? tr('אחרי מי שמדבר באות נקודתיים. מרכאות פותחות וסוגרות את מה שנאמר.', 'After the speaker comes a colon. Quotation marks open and close the words that were said.') : tr('כשהדברים שנאמרו באים קודם, אין נקודתיים. אם אין בסוף הדברים סימן שאלה או קריאה, שמים פסיק אחרי המרכאות הסוגרות.', 'When the spoken words come first there is no colon. If they do not end with a question mark or an exclamation mark, put a comma after the closing quotation marks.'),
      [tr('שואלים: מה בדיוק נאמר? סביב זה שמים מרכאות', 'Ask: what exactly was said? Put quotation marks around it'), W(p[0])], { words: words, alt: ans.map(function () { return ''; }), marks: L < 3 ? [':', '״'] : [':', ',', '״'], max: n, en: '' });
  }
  /* spelling */
  function mSpell(L, R) {
    var rows = [], seen = {}, g = 0, n = L === 1 ? 4 : 5;
    while (rows.length < n && g++ < 60) { var x = pair(draw('spell' + L, H.spell[L - 1].split(','), R)); if (seen[x.en]) continue; seen[x.en] = 1; var m = x.w.match(/^(.*)\((.)\/(.)\)(.*)$/); rows.push({ a: m[1], ok: m[2], no: m[3], b: m[4], en: x.en, w: m[1] + m[2] + m[4] }); }
    return task('he-spell', L, 'spell', tr('איזו אות חסרה בכל מילה?', 'Which letter is missing in each word?'), rows.map(function (r) { return r.ok; }), gloss(rows),
      tr('חשבו על עוד מילה מאותה משפחה. היא שומרת על אותה אות.', 'Think of another word from the same family. It keeps the same letter.'),
      [tr('הכתיב הנכון: ' + join(rows.map(function (r) { return r.w; })), 'The correct spelling: ' + join(rows.map(function (r) { return r.w; })))],
      { rows: rows.map(function (r) { return [r.a, r.b, mix([r.ok, r.no], R), FOREIGN ? r.en : '']; }) });
  }
  function mHomo(L, R) {
    return filling('he-homo', L, tr('המילים נשמעות אותו דבר. איזו מתאימה?', 'The words sound the same. Which one fits?'), draw('homo' + L, H.homo[L - 1], R), R, tr('חשבו על המשמעות של כל מילה, לא רק על הצליל.', 'Think about the meaning of each word, not only the sound.'), null,
      function (ok, full) { return [tr('המילה שמתאימה למשמעות: ' + W(ok), 'The word with the right meaning: ' + W(ok)), W(full)]; });
  }
  function mFind(L, R) {
    var p = draw('find' + L, H.find[L - 1], R).split('|'), words = p[0].split(' '), i = words.findIndex(function (w) { return /\*$/.test(w); }); words[i] = words[i].slice(0, -1);
    return task('he-find', L, 'tap', tr('מילה אחת כתובה בשגיאה. הקישו עליה', 'One word is misspelled. Tap it'), [i], tr('כותבים: ' + W(p[1]), 'The correct spelling: ' + W(p[1])) + (FOREIGN ? '<br>' + EN(p[2]) : ''),
      tr('קראו מילה אחרי מילה, ובדקו אותיות שנשמעות אותו דבר: ט ות, כ וק, ח וכ, א וע, ש וס.', 'Read word by word, and check letters that sound the same: ט and ת, כ and ק, ח and כ, א and ע, ש and ס.'),
      [tr('השגיאה: ' + W(words[i]), 'The mistake: ' + W(words[i])), tr('הכתיב הנכון: ' + W(p[1]), 'The correct spelling: ' + W(p[1]))], { words: words, en: p[2] });
  }

  var MAKE = { 'he-pos': mPos, 'he-possort': mPosSort, 'he-small': mSmall, 'he-smallsort': mSmallSort, 'he-subj': mSubj, 'he-agree': mAgree, 'he-tense': mTense, 'he-time': mTime, 'he-verb': mVerb, 'he-person': mPerson,
    'he-root': mRoot, 'he-family': mFamily, 'he-famsort': mFamSort, 'he-weak': mWeak, 'he-weakfam': mWeakFam, 'he-syn': mPairs('syn'), 'he-synctx': mCtx('syn'), 'he-ant': mPairs('ant'), 'he-antctx': mCtx('ant'),
    'he-idiom': mPairs('idiom'), 'he-idfill': mIdFill, 'he-punct': mPunct, 'he-speech': mSpeech, 'he-spell': mSpell, 'he-homo': mHomo, 'he-find': mFind };

  /* ================= DOM ================= */
  var h, btn;
  function each(a, f) { Array.prototype.forEach.call(a, f); }
  function box(body, t, cls) {
    var b = h('div', 'hx ' + (cls || '')); b.setAttribute('dir', 'rtl'); b.lang = 'he'; body.appendChild(b);
    if (FOREIGN && t.en) { var e = h('div', 'hx-mean', '🇬🇧 ' + t.en); e.dir = 'ltr'; e.lang = 'en'; body.appendChild(e); }
    return b;
  }
  var UI = {
    tap: function (body, t, changed) {
      var look = t.look || 'line', el = box(body, t, 'hx-tap hx-' + look), sel = [], locked = false, bs = [];
      t.words.forEach(function (w, i) {
        var b = btn('hx-b', w); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          if (locked) return; var k = sel.indexOf(i);
          if (k >= 0) sel.splice(k, 1); else { if (!t.multi) sel = []; else if (t.max && sel.length >= t.max) sel.shift(); sel.push(i); }
          paint(); changed();
        });
        el.appendChild(b); bs.push(b);
      });
      function paint() { bs.forEach(function (b, i) { var on = sel.indexOf(i) >= 0; b.classList.toggle('hx-on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = locked; }); }
      return { get: function () { return sel.length && (!t.root || sel.length === 3) ? sel.slice().sort(function (a, b) { return a - b; }) : null; }, set: function () { sel = t.ans.slice(); paint(); }, clear: function () { sel = []; paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    sort: function (body, t, changed) {
      var el = box(body, t, 'hx-sort'), n = t.items.length, at = [], cur = 0, locked = false;
      var now = h('div', 'hx-now'); now.setAttribute('aria-live', 'polite'); var bins = h('div', 'hx-bins'); el.appendChild(now); el.appendChild(bins);
      var B = t.bins.map(function (name, k) {
        var d = h('div', 'hx-bin'), top = btn('hx-binh', name), in_ = h('div', 'hx-in'); d.appendChild(top); d.appendChild(in_); bins.appendChild(d);
        d.addEventListener('click', function (e) { if (locked || cur < 0 || e.target.closest('.hx-chip')) return; at[cur] = k; next(); paint(); changed(); });
        return { top: top, in_: in_ };
      });
      function next() { cur = -1; for (var i = 0; i < n; i++) if (at[i] === undefined) { cur = i; break; } }
      function paint() {
        var left = t.items.filter(function (_, i) { return at[i] === undefined; }).length;
        now.innerHTML = cur < 0 ? '<span class="hx-done">' + tr('הכול בסלים. הקשה על מילה מחזירה אותה', 'All sorted. Tap a word to take it back') + '</span>' : '<b>' + t.items[cur] + '</b><small>' + tr('לאיזה סל? נשארו ' + left, 'Which basket? ' + left + ' left') + '</small>';
        if (T.en) each(now.querySelectorAll('small,.hx-done'), function (x) { x.dir = 'ltr'; });
        B.forEach(function (b, k) {
          b.in_.innerHTML = ''; b.top.disabled = locked || cur < 0;
          t.items.forEach(function (w, i) {
            if (at[i] !== k) return; var c = btn('hx-chip', w); c.disabled = locked;
            c.addEventListener('click', function () { if (locked) return; at[i] = undefined; cur = i; paint(); changed(); }); b.in_.appendChild(c);
          });
        });
      }
      paint();
      return { get: function () { return cur < 0 ? at.slice() : null; }, set: function () { at = t.ans.slice(); cur = -1; paint(); }, clear: function () { at = []; cur = 0; paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    match: function (body, t, changed) {
      var el = box(body, t, 'hx-match' + (t.wide ? ' hx-wide' : '')), to = [], act = null, locked = false, n = t.left.length, A = h('div', 'hx-col'), C = h('div', 'hx-col');
      el.appendChild(A); el.appendChild(C);
      function mk(col, w, side, i) { var b = btn('hx-m', '<i aria-hidden="true"></i><span>' + w + '</span>'); b.addEventListener('click', function () { hit(side, i); }); col.appendChild(b); return b; }
      var L = t.left.map(function (w, i) { return mk(A, w, 0, i); }), R = t.right.map(function (w, i) { return mk(C, w, 1, i); });
      function free(side, i) { if (side === 0) to[i] = undefined; else for (var k = 0; k < n; k++) if (to[k] === i) to[k] = undefined; }
      function hit(side, i) {
        if (locked) return;
        if (act && act[0] !== side) { var l = side === 0 ? i : act[1], r = side === 1 ? i : act[1]; free(1, r); to[l] = r; act = null; }
        else if (act && act[1] === i) act = null;
        else { free(side, i); act = [side, i]; }
        paint(); changed();
      }
      function one(b, k, on) { b.className = 'hx-m' + (k === undefined ? '' : ' hx-p hx-p' + k) + (on ? ' hx-act' : ''); b.firstChild.textContent = k === undefined ? '' : k + 1; b.disabled = locked; b.setAttribute('aria-pressed', String(!!on || k !== undefined)); }
      function paint() { L.forEach(function (b, i) { one(b, to[i] === undefined ? undefined : i, act && !act[0] && act[1] === i); }); R.forEach(function (b, j) { var k; for (var i = 0; i < n; i++) if (to[i] === j) k = i; one(b, k, act && act[0] === 1 && act[1] === j); }); }
      paint();
      return { get: function () { for (var i = 0; i < n; i++) if (to[i] === undefined) return null; return to.slice(0, n); }, set: function () { to = t.ans.slice(); act = null; paint(); }, clear: function () { to = []; act = null; paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    fill: function (body, t, changed) {
      var el = box(body, t, 'hx-fill'), line = h('div', 'hx-line'), row = h('div', 'hx-opts'), v = null, locked = false;
      line.innerHTML = t.words.join(' ').replace('___', '<b class="hx-slot"></b>'); el.appendChild(line); el.appendChild(row); var slot = line.querySelector('.hx-slot');
      var bs = t.opts.map(function (o, i) { var b = btn('hx-b', o); b.addEventListener('click', function () { if (locked) return; v = v === i ? null : i; paint(); changed(); }); row.appendChild(b); return b; });
      function paint() { slot.textContent = v === null ? '' : t.opts[v]; slot.classList.toggle('hx-full', v !== null); bs.forEach(function (b, i) { b.classList.toggle('hx-on', v === i); b.setAttribute('aria-pressed', String(v === i)); b.disabled = locked; }); }
      paint();
      return { get: function () { return v; }, set: function () { v = t.ans; paint(); }, clear: function () { v = null; paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    verb: function (body, t, changed) {
      var el = box(body, t, 'hx-verb'), pre = null, suf = null, locked = false, line = null;
      if (t.words) { line = h('div', 'hx-line', t.words.join(' ').replace('___', '<b class="hx-slot"></b>')); el.appendChild(line); }
      var out = h('div', 'hx-word'); out.setAttribute('aria-live', 'polite'); el.appendChild(out);
      function dial(name, opts, put, get) {
        var w = h('div', 'hx-dial'), lab = h('small', '', name), r = h('div', 'hx-row'); if (T.en) lab.dir = 'ltr'; w.appendChild(lab); w.appendChild(r); el.appendChild(w);
        var bs = opts.map(function (o) { var b = btn('hx-k', o || tr('בלי', 'none')); if (!o) b.classList.add('hx-no'); b.addEventListener('click', function () { if (locked) return; put(o); paint(); changed(); }); r.appendChild(b); return b; });
        return function () { bs.forEach(function (b, i) { var on = get() === opts[i]; b.classList.toggle('hx-on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = locked; }); };
      }
      var d1 = dial(tr('התחלה', 'Beginning'), ['', 'א', 'י', 'ת', 'נ'], function (o) { pre = o; }, function () { return pre; }), d2 = dial(tr('סיומת', 'Ending'), ['', 'תי', 'ת', 'ה', 'נו', 'תם', 'תן', 'ו', 'י'], function (o) { suf = o; }, function () { return suf; });
      function paint() {
        var st = pre && !suf ? t.fut : t.r; if (!suf) st = fin(st);
        out.innerHTML = '<i>' + (pre === null ? '?' : pre) + '</i><b>' + st + '</b><i>' + (suf === null ? '?' : suf) + '</i>'; d1(); d2();
        if (line) { var s = line.querySelector('.hx-slot'), full = pre !== null && suf !== null; s.textContent = full ? word(t, pre, suf) : ''; s.classList.toggle('hx-full', full); }
      }
      paint();
      return { get: function () { return pre === null || suf === null ? null : word(t, pre, suf); }, set: function () { pre = t.pre; suf = t.suf; paint(); }, clear: function () { pre = suf = null; paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    marks: function (body, t, changed) {
      var el = box(body, t, 'hx-marks'), v = t.ans.map(function () { return ''; }), cur = t.marks[0], locked = false, quotes = t.marks.indexOf('״') >= 0;
      var NAME = { '.': tr('נקודה', 'period'), ',': tr('פסיק', 'comma'), '?': tr('סימן שאלה', 'question mark'), '!': tr('סימן קריאה', 'exclamation mark'), ':': tr('נקודתיים', 'colon'), '״': tr('מרכאות', 'quotation marks'), x: tr('מחיקה', 'erase') };
      var pal = h('div', 'hx-pal'), ps = t.marks.concat('x').map(function (m) { var b = btn('hx-k', m === 'x' ? '⌫' : m, NAME[m]); b.addEventListener('click', function () { if (locked) return; cur = m; paint(); }); pal.appendChild(b); return b; });
      var line = h('div', 'hx-line hx-gaps'), gs = []; el.appendChild(pal); el.appendChild(line); var left = h('div', 'hx-left'); if (T.en) left.dir = 'ltr'; el.appendChild(left);
      function gap(i, into) { var b = btn('hx-gap', ''); b.addEventListener('click', function () { hit(i); }); into.appendChild(b); gs[i] = b; }
      if (quotes) gap(0, line);
      t.words.forEach(function (w, i) { var s = h('span', 'hx-pair', '<span>' + w + '</span>'); gap(i + 1, s); line.appendChild(s); });
      function used() { return v.join('').length; }
      function hit(i) {
        if (locked) return; var had = v[i], q = had.indexOf('״') >= 0, m = had.replace('״', ''), nv;
        if (cur === 'x') nv = ''; else if (had.indexOf(cur) >= 0) nv = had.replace(cur, ''); else { var k = cur === '״' ? m : cur, qq = q || cur === '״' ? '״' : ''; nv = k === ':' ? k + qq : qq + k; }   /* a colon stands before the quotation marks, a comma after them */
        v[i] = nv; if (used() > t.max) { v[i] = had; left.classList.remove('hx-bump'); void left.offsetWidth; left.classList.add('hx-bump'); return; }
        paint(); changed();
      }
      function paint() {
        ps.forEach(function (b, k) { var on = (t.marks[k] || 'x') === cur; b.classList.toggle('hx-on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = locked; });
        gs.forEach(function (b, i) { b.textContent = v[i]; b.classList.toggle('hx-full', !!v[i]); b.disabled = locked; b.setAttribute('aria-label', tr((i ? 'אחרי ' + t.words[i - 1] : 'בהתחלה') + ': ', (i ? 'after ' + t.words[i - 1] : 'at the start') + ': ') + (v[i] ? v[i].split('').map(function (c) { return NAME[c]; }).join(' ') : tr('ריק', 'empty'))); });
        var n = t.max - used(); left.textContent = n ? tr('בוחרים סימן ומקישים על המקום · נשארו ' + n, 'Choose a mark and tap a place · ' + n + ' left') : tr('כל הסימנים במקום. מחיקה: ⌫', 'All the marks are placed. Erase: ⌫');
      }
      paint();
      return { get: function () { return used() === t.max ? v.slice() : null; }, set: function () { v = t.ans.slice(); paint(); }, clear: function () { v = v.map(function () { return ''; }); paint(); }, lock: function (b) { locked = b; paint(); } };
    },
    spell: function (body, t, changed) {
      var el = box(body, t, 'hx-spell'), v = [], locked = false;
      var rows = t.rows.map(function (r, i) {
        var d = h('div', 'hx-sr'), w = h('div', 'hx-sw', '<b>' + r[0] + '<u></u>' + r[1] + '</b>' + (r[3] ? '<small dir="ltr" lang="en">' + r[3] + '</small>' : '')), bs = r[2].map(function (c) { var b = btn('hx-k', c); b.addEventListener('click', function () { if (locked) return; v[i] = c; paint(); changed(); }); return b; });
        d.appendChild(w); bs.forEach(function (b) { d.appendChild(b); }); el.appendChild(d); return { u: w.querySelector('u'), bs: bs };
      });
      function paint() { rows.forEach(function (r, i) { r.u.textContent = v[i] || ''; r.u.classList.toggle('hx-full', !!v[i]); r.bs.forEach(function (b, k) { var on = v[i] === t.rows[i][2][k]; b.classList.toggle('hx-on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = locked; }); }); }
      paint();
      return { get: function () { for (var i = 0; i < t.rows.length; i++) if (!v[i]) return null; return v.slice(); }, set: function () { v = t.ans.slice(); paint(); }, clear: function () { v = []; paint(); }, lock: function (b) { locked = b; paint(); } };
    }
  };
  Object.keys(MAKE).forEach(function (k) {
    MW.register(k, { make: MAKE[k], judge: function (t, v) { return JUDGE[t.ui](t, v); }, build: function (body, t, changed) { h = MW.ui.h; btn = MW.ui.btn; return UI[t.ui](body, t, changed); } });
  });
  if (node) module.exports = MW;
})(typeof window !== 'undefined' ? window : null);
