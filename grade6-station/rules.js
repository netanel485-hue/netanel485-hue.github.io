/* תחנת החלל של כיתה ו׳ — החוקים, בלי דף ובלי ציור (26/12/2026). נבדק ב-test/rules.test.js.
   הנקודות לא נשמרות כאן: הן מחושבות בכל פתיחה ממה שהאתר כבר שומר בכל מקצוע. נקודה = עליית רמה, כוכב, או סבב ראשון בנושא.
   בכל מקצוע שלושה שלבים (NEED): חדר חדש, כנף חשמל, שדרוג זהב. הילד בוחר איפה לחבר כל חדר ובאיזה צבע.
   נשמר ב-station6V1:<פרופיל>: {v, n: שם התחנה, m: {science: {c: "1,0,0", k: "צבע", t: שלב}}}. מקום, צבע ושם הם טקסט: במיזוג בענן טקסט נלקח מהחדש, ומספר לפי הגבוה. */
(function (G) {
  'use strict';
  var NEED = [1, 6, 16];
  /* id, מקצוע, שם החדר, מה יש בו, תחילית של מזהי הנושאים במרכז */
  var SUBJECTS = [
    { id: 'math', he: 'חשבון', en: 'Math', room: ['חדר הניווט', 'Navigation room'], does: ['כאן מחשבים את המסלול סביב כדור הארץ.', 'This is where the path around Earth is calculated.'], go: '../grade6-path/' },
    { id: 'science', he: 'מדע וטכנולוגיה', en: 'Science', room: ['המעבדה', 'The laboratory'], does: ['כאן עורכים ניסויים, והזרוע הרובוטית עוזרת מבחוץ.', 'Experiments happen here, and a robot arm helps outside.'], pre: ['sci-'] },
    { id: 'hebrew', he: 'עברית', en: 'Hebrew', room: ['אולפן השידור', 'Broadcast studio'], does: ['מכאן הצוות מספר לכולם מה קורה בתחנה.', 'The crew tells everyone the station news from here.'], pre: ['heb-'] },
    { id: 'english', he: 'אנגלית', en: 'English', room: ['חדר הקשר', 'Radio room'], does: ['הצלחת הגדולה מדברת עם כל העולם, באנגלית.', 'The big dish talks to the whole world, in English.'], pre: ['eng-'], go: '../english/?g=6' },
    { id: 'torah', he: 'תורה', en: 'Torah', room: ['היכל הספר', 'Hall of the Book'], does: ['אולם גדול עם חלונות גבוהים ומדפי ספרים.', 'A large hall with tall windows and shelves of books.'], pre: ['tor-', 'tz-'] },
    { id: 'navi', he: 'נביא', en: 'Prophets', room: ['מצפה הכוכבים', 'Star lookout'], does: ['כיפת זכוכית שרואים ממנה את כל השמיים.', 'A glass dome with a view of the whole sky.'], pre: ['nav-'] },
    { id: 'mishna', he: 'משנה', en: 'Mishna', room: ['בית המדרש', 'Study hall'], does: ['חדר עם שש פינות, כמו שישה סדרי משנה.', 'A room with six corners, like the six orders of the Mishna.'], pre: ['mish-'] },
    { id: 'halacha', he: 'הלכה', en: 'Halacha', room: ['חדר הצוות', 'Crew quarters'], does: ['כאן אוכלים, נחים ומחליטים ביחד.', 'The crew eats, rests and decides together here.'], pre: ['hal-'] },
    { id: 'hal-weekly', he: 'הלכה שבועית', en: 'Weekly halacha', room: ['שעון התחנה', 'Station clock'], does: ['הטבעת מסתובבת ומראה באיזה יום אנחנו.', 'The ring turns and shows which day it is.'], pre: ['halw-'], need: [1, 4, 8] },
    { id: 'tefilla', he: 'תפילה', en: 'Prayer', room: ['בית הכנסת', 'Synagogue'], does: ['חלון עגול גדול שפונה אל כדור הארץ.', 'A big round window that faces Earth.'], pre: ['tef-'] },
    { id: 'history', he: 'היסטוריה', en: 'History', room: ['המוזיאון', 'The museum'], does: ['עמודים כמו של בניין עתיק, והאוצרות בפנים.', 'Columns like an ancient building, with treasures inside.'], pre: ['hist-'] }
  ];
  var BY = {}; SUBJECTS.forEach(function (s) { BY[s.id] = s; });
  /* צוות ואורחים לפי מספר החדרים: מגוון מקצועות משתלם */
  var EVENTS = [
    { at: 2, id: 'crew', he: 'שני אסטרונאוטים הגיעו לתחנה', en: 'Two astronauts arrived' },
    { at: 4, id: 'ship', he: 'חללית אספקה עגנה בתחנה', en: 'A supply ship docked' },
    { at: 6, id: 'walk', he: 'אסטרונאוט יצא להליכת חלל', en: 'An astronaut went on a spacewalk' },
    { at: 8, id: 'green', he: 'נפתחה חממה, ויש ירקות טריים', en: 'A greenhouse opened, with fresh vegetables' },
    { at: 11, id: 'ring', he: 'התחנה שלמה! הטבעת הגדולה מסתובבת', en: 'The station is complete! The great ring is turning' }
  ];
  var NAMES = [['אופק', 'Horizon'], ['שחר', 'Dawn'], ['נחשון', 'Pioneer'], ['מגדלור', 'Lighthouse'], ['ניצוץ', 'Spark'], ['כוכב הצפון', 'North Star']];
  var COLORS = { blue: '#2F7DE1', teal: '#12A594', green: '#4CAF50', yellow: '#F2B01E', orange: '#F0692B', pink: '#E0488B', purple: '#8250DF' };

  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function num(x) { x = +x; return x > 0 && x < 1e6 ? Math.floor(x) : 0; }
  function subjectOf(topic) { for (var i = 0; i < SUBJECTS.length; i++) if ((SUBJECTS[i].pre || []).some(function (p) { return topic.indexOf(p) === 0; })) return SUBJECTS[i].id; return null; }

  /* get(key) מחזיר טקסט מ-localStorage. pid = הפרופיל הפעיל במרכז, או null */
  function points(get, pid) {
    var out = {}; SUBJECTS.forEach(function (s) { out[s.id] = 0; });
    function read(k) { try { return obj(JSON.parse(get(k) || '{}')); } catch (e) { return {}; } }
    function stars(k) { var st = obj(read(k).st), n = 0; for (var i in st) if (Array.isArray(obj(st[i]).stars)) n += st[i].stars.filter(Boolean).length; return n; }
    if (pid) {
      var pr = obj(read('hubProgV1:' + pid).prog); for (var t in pr) { var s = subjectOf(t), x = obj(pr[t]); if (s) out[s] += Math.min(8, num(x.mastery)) + (num(x.rounds) || num(x.mastery) ? 1 : 0); }
      var mp = read('mathProgV1:hubProgV1:' + pid); for (t in mp) { x = obj(mp[t]); out.math += Math.min(8, num(x.level)) + (num(x.answered) >= 5 ? 1 : 0); }
    }
    out.math += stars('path6V1'); var f = obj(obj(read('fracLabV1').stars).g6); for (t in f) out.math += Math.min(5, num(f[t]));
    out.hebrew += stars('path6hV1');
    var u = obj(read('engV1_g6').u); for (t in u) { x = obj(u[t]); out.english += num(x.j) ? 3 : Math.min(3, num(x.s)); }
    out.science += Math.floor(Object.keys(obj(read('spaceLabV1').done)).length / 2);
    return out;
  }
  /* במקצוע עם נושא אחד בלבד צריך פחות (need) */
  function need(id) { return BY[id].need || NEED; }
  function tier(p, id) { var q = need(id); return p >= q[2] ? 3 : p >= q[1] ? 2 : p >= q[0] ? 1 : 0; }
  function left(p, id) { var t = tier(p, id); return t > 2 ? 0 : need(id)[t] - p; }

  function load(raw) {
    var o; try { o = obj(JSON.parse(raw)); } catch (e) { o = {}; } var s = { v: 1, n: /^[0-5]$/.test(o.n) ? o.n : '', m: {} }, m = obj(o.m);
    SUBJECTS.forEach(function (q) { var x = obj(m[q.id]); if (num(x.t) && /^-?\d,-?\d,-?\d$/.test(x.c)) s.m[q.id] = { c: x.c, k: COLORS[x.k] ? x.k : 'blue', t: Math.min(3, num(x.t)) }; });
    return s;
  }
  /* מה מחכה לבנייה: חדרים חדשים קודם, אחר כך שדרוגים */
  function waiting(s, pts) {
    var a = []; SUBJECTS.forEach(function (q) { var t = tier(pts[q.id] || 0, q.id), h = s.m[q.id] ? s.m[q.id].t : 0; for (var i = h + 1; i <= t; i++) a.push({ id: q.id, t: i }); });
    return a.sort(function (x, y) { return x.t - y.t; });
  }

  /* ---------- מקומות: רשת סביב הליבה. מעל הליבה עוברת קורת החשמל, ולכן שם לא בונים ---------- */
  var DIR = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]];
  function cell(c) { return c.split(',').map(Number); }
  function inside(p) { return Math.abs(p[0]) < 3 && Math.abs(p[2]) < 3 && (p[1] === 0 || p[1] === -1) && !(p[0] === 0 && p[1] === 0 && p[2] === 0); }
  function near(c) { var p = cell(c); return DIR.map(function (d) { return [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; }).filter(inside).map(function (q) { return q.join(','); }); }
  /* הנחה סופית: אחרי מיזוג בין מכשירים שני חדרים יכולים ליפול על אותו מקום, או להישאר מנותקים. כאן כל חדר מקבל מקום מחובר אחד.
     מחזיר {science: {c, from}}, from = למי הוא מחובר ("0,0,0" = הליבה) */
  function layout(s) {
    var want = {}, out = {}, used = { '0,0,0': 1 }, order = SUBJECTS.filter(function (q) { return s.m[q.id]; }).map(function (q) { return q.id; }), extra = [];
    order.forEach(function (id) { var c = s.m[id].c; if (want[c] || !inside(cell(c))) extra.push(id); else want[c] = id; });
    function spread(q) { while (q.length) { var c = q.shift(); near(c).forEach(function (n) { if (want[n] && !used[n]) { used[n] = 1; out[want[n]] = { c: n, from: c }; q.push(n); } }); } }
    spread(['0,0,0']);
    order.forEach(function (id) { if (!out[id] && extra.indexOf(id) < 0) extra.push(id); });
    extra.forEach(function (id) { if (out[id]) return; var f = free(Object.keys(used))[0]; used[f.c] = 1; out[id] = f; });
    return out;
  }
  function free(cells) { var seen = {}, a = []; cells.slice().sort(function (x, y) { return dist(x) - dist(y); }).forEach(function (c) { near(c).forEach(function (n) { if (cells.indexOf(n) < 0 && !seen[n]) { seen[n] = 1; a.push({ c: n, from: c }); } }); }); return a; }
  function dist(c) { return cell(c).reduce(function (t, v) { return t + Math.abs(v); }, 0); }
  /* איפה אפשר לחבר. בלי without = חדר חדש; עם without = העברה של חדר קיים. null אם חדרים אחרים תלויים בו */
  function ports(s, without) {
    var l = layout(s), t = { m: {} }; for (var id in l) if (id !== without) t.m[id] = { c: l[id].c, k: 'blue', t: 1 };
    if (without) { var l2 = layout(t); for (id in l2) if (l2[id].c !== l[id].c) return null; }
    return free(['0,0,0'].concat(Object.keys(t.m).map(function (i) { return l[i].c; }))).filter(function (p) { return !without || p.c !== l[without].c; }).sort(function (x, y) { return angle(x.c) - angle(y.c); });
  }
  function angle(c) { var p = cell(c); return Math.atan2(p[2], p[0]) + p[1] * .01; }
  function rooms(s) { return Object.keys(s.m).length; }
  function wings(s) { return Object.keys(s.m).filter(function (k) { return s.m[k].t > 1; }).length; }
  function events(n) { return EVENTS.filter(function (e) { return n >= e.at; }); }
  /* התחנה הגמורה, להצצה */
  function dream() { var s = { v: 1, n: '', m: {} }, C = Object.keys(COLORS), at = ['1,0,0', '-1,0,0', '0,0,1', '2,0,0', '0,-1,0', '-2,0,0', '0,0,-1', '1,0,1', '-1,0,-1', '-1,0,1', '1,-1,0']; SUBJECTS.forEach(function (q, i) { s.m[q.id] = { c: at[i], k: C[i % 7], t: 3 }; }); return s; }

  G.STATION = { SUBJECTS: SUBJECTS, BY: BY, NEED: NEED, EVENTS: EVENTS, NAMES: NAMES, COLORS: COLORS, subjectOf: subjectOf, points: points, need: need, tier: tier, left: left, load: load, waiting: waiting, layout: layout, ports: ports, rooms: rooms, wings: wings, events: events, dream: dream, cell: cell };
  if (typeof module !== 'undefined') module.exports = G.STATION;
})(typeof window !== 'undefined' ? window : globalThis);
