/* משימת היום, רצף ימי הלמידה ואלבום הנושאים (28/12/2026): הכללים בלבד, בלי מסך. המסך ב-world.js, וההסבר לילד בכרטיס של דף הבית.
   משימת היום: "חזרת היום" (כשיש מה לחזור עליו) ונושא אחד, 5 שאלות. Play.answer סופר כל תשובה של לימוד.
   יום למידה = 5 תשובות. רצף = ימי למידה זה אחר זה. שבת ויום טוב (cal.js) הם הפסקה: לא שוברים ולא נספרים.
   מדבקות: אחת לכל נושא שהושלם, נדירה לכל מקצוע שהושלם, ונדירה לשבוע מלא. הן כיף בלבד: אין מטבעות על שום דבר כאן.
   מדבקה שהתקבלה נשארת לתמיד, גם אם הנושא יגדל. נשמר לכל ילד (Play._w.who), ובענן הגדול מנצח:
   "dayV1:<ילד>"   = {d: {יום: {t: תשובות, r: תשובות בחזרה, k: 1 אם חגגנו}}}
   "albumV1:<ילד>" = {t: {נושא: 1}, s: {מקצוע: 1}, w: {יום ראשון של השבוע: 1}} */
(function (G) {
  'use strict';
  var CAL = typeof require === 'function' && typeof module !== 'undefined' ? require('./cal.js') : G.CAL, NEED = 5, WEEK = 5, KEEP = 400;
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x) { return Math.max(0, Math.floor(+x || 0)); }
  function clean(o) { var s = { d: {} }, k, x; for (k in obj(obj(o).d)) if (/^\d{5}$/.test(k)) { x = obj(o.d[k]); s.d[k] = { t: num(x.t), r: num(x.r) }; if (x.k) s.d[k].k = 1; } if (obj(o).v) s.v = 1; return s; }
  function did(D, n) { var x = D.d[n]; return !!x && x.t + x.r >= NEED; }
  function count(D, n, review) { var x = D.d[n] = D.d[n] || { t: 0, r: 0 }; x[review ? 'r' : 't']++; var ks = Object.keys(D.d).sort(); while (ks.length > KEEP) delete D.d[ks.shift()]; return D; }
  /* due = כמה שאלות מחכות לחזרה עכשיו */
  function task(D, n, due) { var x = D.d[n] || { t: 0, r: 0 }, q = Math.min(NEED, x.t); return { q: q, need: NEED, review: due > 0 ? 'todo' : x.r ? 'ok' : '', done: q >= NEED && !(due > 0), rest: CAL.rest(n) }; }
  /* היום עוד לא נגמר, ולכן יום שעוד לא למדו בו לא שובר */
  function streak(D, today) { var n = today, c = 0; for (var i = 0; i < 1500; i++, n--) { if (CAL.rest(n)) continue; if (did(D, n)) c++; else if (n !== today) break; } return c; }
  function week(D, today) { var s = today - CAL.week(today), L = []; for (var i = 0; i < 7; i++) { var n = s + i; L.push({ n: n, rest: CAL.rest(n), ok: did(D, n), now: n === today, past: n < today }); } return L; }
  /* שבוע מלא: 5 ימי למידה מתוך ראשון עד שישי. בשבוע של חג: כל ימי החול, אם נשארו פחות מ-5 */
  function full(D, n) { var L = week(D, n).filter(function (x) { return !x.rest; }), a = L.filter(function (x) { return x.ok; }).length; return L.length > 0 && a >= Math.min(WEEK, L.length); }
  /* ימים שנלמדו לפני שהרצף נוסף (28/12/2026), מהמפתחות הקיימים: {"2026-12-3": מספר}. פעם אחת */
  function seed(D, lists, today) { if (D.v) return false; D.v = 1; lists.forEach(function (o) { for (var k in obj(o)) { var m = /^(\d{4})-(\d+)-(\d+)$/.exec(k), v = o[k]; if (!m || !(num(v) || num(obj(v).n))) continue; var n = Math.floor(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5); if (n < today && n > today - KEEP) { var x = D.d[n] = D.d[n] || { t: 0, r: 0 }; x.t = Math.max(x.t, NEED); } } }); return true; }

  /* ---------- האלבום ---------- */
  var RARE = '🦄 🐉 🧞 🛸 🌈 💎 🎠 🏰 🧜 🦚 🎆 🔮 🎡 🦩 🪁 🗿'.split(' ');   /* מדבקות השבוע, לפי הסדר. אחרי האחרונה מתחילים שוב */
  /* מדבקה לכל נושא, לפי הסדר ב-learn.js. נושא חדש: מוסיפים גם כאן (shared/test/days.test.js) */
  var ART = {
    1: { let: '🦁 🐘 🐱 🦋 🐳 🦔 🐞', vow: '🎈 🎺 🎵 🥁 🎸 🔔 🪗', read: '📗 📚 🦉', num: '🍎 🖐️ 🐊 🔍 💯 🚦 🧮', calc: '🍓 🍪 🍭 🥕 🐸 🚀 🎯 🧺', shape: '🔺 🔷 📏', eng: '🐶 🎨 🎲 👪 🍌 🦶', puz: '⚖️ 🐯 🚂 🐧 🗝️ 🧱' },
    2: { num: '🔟 🐊 🐸 🧰', calc: '🎈 🍒 🍩 🧱 🌰 🕵️', word: '👣 🐾 🦉', mul: '🐝 🍫 🍕 🧺', geo: '🔷 📏 ⏰ 🪙', hebrew: '🔤 👯 🗣️ 🌳 🪞 🖊️ ❓ 📖', torah: '⛺ 🐏 🐪 🏹 🪜 🌟 🌾 🍷 🐑', science: '🧲 🧊 🐣 🐘 🏜️ 🦷 ♻️ 💡', eng: '🧸 👕 🏠 ☀️ 🏃 😊', puz: '🍉 🎭 ➕ 🔺 🚶 🧠' },
    3: { num: '🧱 🐊 📍 🦘 👟', calc: '🧠 🏗️ 🧗 🔎 📚', mul: '🐙 🍰 🧩 💯 🍬 🪄 🚦 🎪 🟦', geo: '📐 🔺 🏃 🟩 🖼️ 🎁', data: '⏰ ⏳ 📊 👣 🏔️', hebrew: '🏷️ 🔢 🎬 🌳 💬 🔗 🖊️ 📖', torah: '🧺 🔥 🐸 🍞 🌊 ☁️ ⛰️ 📜 ⛺', navi: '🧵 🏞️ 📯 🌄 🥖 🗺️ 🪨 🤝', science: '🧲 🧪 🧯 💡 🌱 🔄 🌍 ⚙️', eng: '🐜 🐱 🐐 🐘 🚢 🎂', puz: '✨ 🎯 🔐 🎨 🔀 💰' },
    4: { math: '🏢 🧱 📍 ➕ 💯 💬 👣 📒', geo: '🏃 🟩 🧩 🔲 📐 🍕', torah: '🐑 🪔 🍽️ 🌿 🤝 🌾', navi: '⚔️ 📯 🗺️ 🌴 🏺 🌳 🦁', mishna: '🌙 🕯️ 🍋 👛', halacha: '🍇 🍷 🥛 🍎', tefilla: '🌅 🙏 🎺', hebrew: '📚 🏷️ 💭 🌱 ✏️ 📰', science: '🫀 🐘 🌻 🧲 💧', eng: '🏠 🐶 ☀️ 🎸 📘 🌍', puz: '🔍 🔐 🚆 🎭 🧪 🔗' },
    5: { num: '🚦 🏗️ 🍫 🎯 🔑 🖼️', frac: '🍕 🔎 ⚖️ ➕ ➖ 🥧 🧪', dec: '🔬 🔄 📏 🛒 🔟 💯', geo: '📐 💠 🗻 🟦 🔺 🧩', data: '📊 📈 👣 🏝️', hebrew: '🌳 ⏳ 📦 🧱 🔗 💬 🖊️ 📖', torah: '⛺ 🎺 🍇 🌋 💧 🐴 🤝 🏞️', navi: '🙏 ✨ 👑 🧥 🪨 🏹 🏜️ 🌄', science: '🔩 🏭 🧂 🥗 🍎 🫁 🪐 🛠️', eng: '🎨 🎬 🏙️ 🎒 🛍️ 🌈', puz: '🎲 🐔 🧠 ➗ 🏁 🕵️' },
    6: { frac: '👯 🐊 ➕ ✖️ ➗ 🚦 💬 🍕 📒', dec: '🔟 🔄 🧮 💯 🏷️ 🗺️ 📊 🧪', torah: '📜 👂 🍇 ⚖️ 🧺 🏔️', navi: '🙏 👑 🪨 🏰 🎼', mishna: '🌙 🕯️ 🌳 👛', halacha: '🍎 🍷 📖 🍯 🥛 🚰', tefilla: '🌅 🎺 🍞', hebrew: '📚 🔤 ⏳ 🌱 🪞 🖊️ 🏆', science: '🪐 💡 🧲 🫀 🌍 🔭', history: '🕎 🛡️ 🌿 ⛰️', eng: '🗣️ 📘 🙋 🔀 ☀️ ⏰ 📏 🌐', puz: '🕵️ 🚴 🎲 🔎 🔒 🎤' }
  };
  function art(g, R) { return (obj(ART[g])[R.id] || '').split(' '); }
  function album(o) { var s = { t: {}, s: {}, w: {} }, k, j; o = obj(o); for (k in s) for (j in obj(o[k])) if (o[k][j]) s[k][j] = 1; if (o.v) s.v = 1; return s; }
  /* d = LEARN.grade, P = LEARN.read. מוסיף לאלבום את מה שהושלם ומחזיר את החדשות: {k: 't'|'s'|'w', id, e}. בפעם הראשונה בלי חגיגה על מה שכבר היה */
  function award(A, d, P, D, today) {
    var out = [], first = !A.v; A.v = 1;
    d.R.forEach(function (R) { var pic = art(d.g, R); R.t.forEach(function (t, i) { if (P.t[t.id].s === 4 && !A.t[t.id]) { A.t[t.id] = 1; out.push({ k: 't', id: t.id, e: pic[i] || '⭐' }); } });
      if (!A.s[R.id] && R.t.every(function (t) { return A.t[t.id]; })) { A.s[R.id] = 1; out.push({ k: 's', id: R.id, e: R.icon }); } });
    [today - 7, today].forEach(function (n) { var s = n - CAL.week(n); if (!A.w[s] && full(D, n)) { A.w[s] = 1; out.push({ k: 'w', id: s, e: RARE[(Object.keys(A.w).length - 1) % RARE.length] }); } });
    return { list: first ? [] : out, any: out.length > 0 || first };
  }
  function sum(A, d) { var n = 0; d.all.forEach(function (t) { if (A.t[t.id]) n++; }); return { n: n, all: d.all.length, s: Object.keys(A.s).length, w: Object.keys(A.w).length }; }
  var X = { NEED: NEED, clean: clean, count: count, task: task, did: did, streak: streak, week: week, full: full, seed: seed, album: album, award: award, sum: sum, art: art, ART: ART, RARE: RARE };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else G.DAYS = X;
})(this);
