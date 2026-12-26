// בדיקת הדיוק המדעי של מעבדת החלל: node space-lab/test/logic.test.js
const S = require('../logic.js'), A = require('assert'); let n = 0;
const near = (a, b, e, m) => { n++; A.ok(Math.abs(a - b) <= e, `${m}: ${a} במקום ${b}`); }, eq = (a, b, m) => { n++; A.strictEqual(a, b, m); };
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), T = S.TILT, doy = (m, d) => (Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 864e5;
// ימי השוויון והיפוך
near((S.sunLon(doy(3, 20)) + 180) % 360 - 180, 0, 1.2, 'שוויון מרץ'); near(S.sunLon(doy(6, 21)), 90, 1.2, 'יוני'); near(S.sunLon(doy(9, 23)), 180, 1.2, 'ספטמבר'); near(S.sunLon(doy(12, 22)), 270, 1.2, 'דצמבר');
near(S.decl(90, T), 23.44, .01, 'נטייה ביוני');
// אורך היום. ערכים ידועים בלי שבירת אור: ירושלים 14:05 ו-9:55
near(S.daylight(31.8, 90, T), 14.08, .05, 'ישראל יוני'); near(S.daylight(31.8, 270, T), 9.92, .05, 'ישראל דצמבר'); near(S.daylight(31.8, 0, T), 12, .01, 'שוויון'); near(S.daylight(-33.9, 270, T), 14.26, .05, 'סידני דצמבר');
eq(S.daylight(80, 90, T), 24, 'שמש חצות'); eq(S.daylight(80, 270, T), 0, 'לילה בקוטב'); for (let L = 0; L < 360; L += 5) near(S.daylight(31.8, L, 0), 12, 1e-9, 'בלי נטייה');
// ביוני הקוטב הצפוני נוטה אל השמש, בדצמבר ממנה
n += 2; A.ok(dot(S.pole(T), S.toSun(90)) > .39); A.ok(dot(S.pole(T), S.toSun(270)) < -.39);
// הדגם בתלת־ממד מסכים עם החישוב: גובה השמש מהצירים = גובה השמש מהנוסחה
for (const L of [0, 45, 90, 200, 270]) for (const t of [0, T]) for (let h = 0; h < 24; h += 1.5) for (const p in S.PLACE) {
  const ax = S.earthAxes(L, t, S.solar(h, 'il'), S.PLACE.il[1]), v = S.onEarth(ax, S.PLACE[p][0], S.PLACE[p][1]);
  near(Math.asin(dot(v, S.toSun(L))) / S.R, S.sunAlt(p, h, L, t), .01, 'גובה השמש ' + p);
}
// הארץ מסתובבת ממערב למזרח: נגד כיוון השעון במבט מהצפון, והצירים ימניים
{ const a = S.earthAxes(0, 0, 12, 0), b = S.earthAxes(0, 0, 13, 0), c = [a[0][1] * b[0][2] - a[0][2] * b[0][1], a[0][2] * b[0][0] - a[0][0] * b[0][2], a[0][0] * b[0][1] - a[0][1] * b[0][0]]; n += 2; A.ok(c[1] > 0);
  const x = a[0], y = a[1]; A.ok(dot([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], a[2]) > .999); }
// שעונים
eq(S.clockAt(12, 'jp'), 19, 'יפן'); eq(S.clockAt(7, 'ny'), 0, 'ניו יורק'); eq(S.clockAt(20, 'au'), 4, 'סידני');
// עונות הפוכות
for (let L = 1; L < 360; L += 7) eq((S.season(L) + 2) % 4, S.season(L, 1), 'עונות הפוכות'); eq(S.season(120), 1, 'קיץ'); eq(S.season(300), 3, 'חורף');
// הירח: מולד, רבע, מלא באמצע החודש
eq(S.phase(S.moonAngle(1)), 'new', 'א׳ בחודש'); eq(S.phase(S.moonAngle(8)), 'first', 'ח׳'); eq(S.phase(S.moonAngle(15)), 'full', 'ט״ו'); eq(S.phase(S.moonAngle(30)), 'new', 'ל׳'); eq(S.phase(S.moonAngle(4)), 'wax', 'ד׳'); eq(S.phase(S.moonAngle(26)), 'wane', 'כ״ו');
n++; A.ok([22, 23].some(d => S.phase(S.moonAngle(d)) === 'last')); near(S.lit(S.moonAngle(15)), 1, .01, 'מלא'); near(S.lit(90), .5, 1e-9, 'רבע');
// קפלר: ככל שרחוקים יותר מהשמש, השנה ארוכה יותר
S.PLANETS.reduce((a, b) => { n++; A.ok(b.yr > a.yr); return b; });
// מפת היבשות: נקודות ידועות ביבשה ובים (פעם קו 180 מתח פס יבשה לרוחב כל הים)
{ global.window = {}; require('../world.js'); const rings = window.WORLD.split(';').map(r => { const a = r.split(' ').map(Number), p = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; p.push([x / 5, y / 5]); } return p; });
  const land = (lo, la) => rings.reduce((s, r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > la !== r[j][1] > la && lo < (r[j][0] - r[i][0]) * (la - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) s = !s; return s; }, false);
  for (const [lo, la] of [[35.2, 31.5], [20, 5], [-100, 40], [-60, -10], [134, -25], [100, 60], [-42, 75], [139, 36.3], [0, -80], [178, 68], [-178, 67], [40, 67], [26, 67.5]]) eq(land(lo, la), true, `יבשה ${lo},${la}`);
  for (const [lo, la] of [[-30, 0], [-30, -16.5], [70, -16.5], [-150, 0], [33, 34.3], [0, 71.2], [0, 67.5], [-5, 68.5], [80, -40], [-140, 30], [51, 40]]) eq(land(lo, la), false, `ים ${lo},${la}`); }
console.log('מעבדת החלל:', n, 'בדיקות, 0 כשלים');
