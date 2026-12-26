/* מעבדת החלל — החישובים בלבד, בלי מסך (26/12/2026). נבדק ב-space-lab/test/logic.test.js
   מערכת הצירים: מישור ההקפה הוא x,z. למעלה (y) הוא הצפון. x הוא הכיוון אל השמש ביום השוויון של מרץ. */
(function (G) {
  'use strict';
  var R = Math.PI / 180, TILT = 23.44, MONTH = 29.53;
  var PLACE = { il: [31.8, 35.2, 2], jp: [35.7, 139.7, 9], ny: [40.7, -74, -5], au: [-33.9, 151.2, 10] };   /* רוחב, אורך, אזור זמן (שעון חורף) */
  function mod(a, n) { return ((a % n) + n) % n; }
  /* היום בשנה (0 = 1 בינואר) → הזווית של השמש, במעלות. 0 = שוויון מרץ, 90 = יוני, 180 = ספטמבר, 270 = דצמבר */
  function sunLon(day) { var n = day + .5, m = (357.5 + .9856 * n) * R; return mod(280.46 + .98565 * n + 1.915 * Math.sin(m) + .02 * Math.sin(2 * m), 360); }
  function toSun(L) { return [Math.cos(L * R), 0, -Math.sin(L * R)]; }
  function pole(tilt) { return [0, Math.cos(tilt * R), -Math.sin(tilt * R)]; }
  function decl(L, tilt) { return Math.asin(Math.sin(tilt * R) * Math.sin(L * R)) / R; }
  /* שעות אור ביממה, לפי מרכז השמש ובלי השפעת האוויר */
  function daylight(lat, L, tilt) { var c = -Math.tan(lat * R) * Math.tan(decl(L, tilt) * R); return c <= -1 ? 24 : c >= 1 ? 0 : 2 * Math.acos(c) / R / 15; }
  /* שעון חורף בישראל → שעת שמש במקום אחר */
  function solar(clockIL, place) { return mod(clockIL - 2 + PLACE[place][1] / 15, 24); }
  function clockAt(clockIL, place) { return mod(clockIL - 2 + PLACE[place][2], 24); }
  /* גובה השמש מעל האופק, במעלות */
  function sunAlt(place, clockIL, L, tilt) { var f = PLACE[place][0] * R, d = decl(L, tilt) * R, h = (solar(clockIL, place) - 12) * 15 * R; return Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h)) / R; }
  /* שלושת הצירים של הארץ בעולם: x לאורך 0 על קו המשווה, y לאורך 90 מזרח, z לקוטב הצפוני. h = שעת שמש בקו האורך lon */
  function earthAxes(L, tilt, h, lon) {
    var p = pole(tilt), a = Math.atan2(Math.cos(tilt * R) * Math.sin(L * R), Math.cos(L * R)) + ((h - 12) * 15 - lon) * R;
    var e1 = [1, 0, 0], e2 = [0, -Math.sin(tilt * R), -Math.cos(tilt * R)], c = Math.cos(a), s = Math.sin(a);
    return [e1.map(function (v, i) { return v * c + e2[i] * s; }), e1.map(function (v, i) { return -v * s + e2[i] * c; }), p];
  }
  function onEarth(ax, lat, lon) { var c = Math.cos(lat * R), x = c * Math.cos(lon * R), y = c * Math.sin(lon * R), z = Math.sin(lat * R); return [0, 1, 2].map(function (i) { return ax[0][i] * x + ax[1][i] * y + ax[2][i] * z; }); }
  function season(L, south) { return [0, 1, 2, 3][(Math.floor(mod(L, 360) / 90) + (south ? 2 : 0)) % 4]; }   /* 0 אביב, 1 קיץ, 2 סתיו, 3 חורף */
  /* היום בחודש העברי (1 עד 30) → הזווית בין הירח לשמש, כפי שרואים מהארץ */
  function moonAngle(d) { return mod((d - .5) / MONTH * 360, 360); }
  function lit(a) { return (1 - Math.cos(a * R)) / 2; }
  function phase(a) { a = mod(a, 360); return a < 13 || a > 347 ? 'new' : a < 82 ? 'wax' : a <= 98 ? 'first' : a < 169 ? 'wax2' : a <= 191 ? 'full' : a < 262 ? 'wane2' : a <= 278 ? 'last' : 'wane'; }
  /* כוכבי הלכת: שנה (בימים), סיבוב (בשעות, מינוס = הפוך), נטייה, קוטר ביחס לארץ */
  var PLANETS = [
    { id: 'mercury', yr: 88, rot: 1408, tilt: 0, d: .38 }, { id: 'venus', yr: 224.7, rot: -5833, tilt: 3, d: .95 }, { id: 'earth', yr: 365.25, rot: 23.9, tilt: 23.4, d: 1 }, { id: 'mars', yr: 687, rot: 24.6, tilt: 25.2, d: .53 },
    { id: 'jupiter', yr: 4331, rot: 9.9, tilt: 3.1, d: 11.2 }, { id: 'saturn', yr: 10747, rot: 10.7, tilt: 26.7, d: 9.4 }, { id: 'uranus', yr: 30589, rot: -17.2, tilt: 82, d: 4 }, { id: 'neptune', yr: 59800, rot: 16.1, tilt: 28.3, d: 3.9 }];
  G.SPACE = { R: R, TILT: TILT, PLACE: PLACE, PLANETS: PLANETS, mod: mod, sunLon: sunLon, toSun: toSun, pole: pole, decl: decl, daylight: daylight, solar: solar, clockAt: clockAt, sunAlt: sunAlt, earthAxes: earthAxes, onEarth: onEarth, season: season, moonAngle: moonAngle, lit: lit, phase: phase };
  if (typeof module !== 'undefined') module.exports = G.SPACE;
})(typeof window !== 'undefined' ? window : globalThis);
