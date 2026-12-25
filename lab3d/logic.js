/* מעבדת הנפח — חישובים בלבד, בלי מסך (25/12/2026). נבדק ב-tools/lab3d_test.js */
(function (G) {
  'use strict';
  var MAX = 6;
  function vol(d) { return d[0] * d[1] * d[2]; }
  function area(d) { return 2 * (d[0] * d[1] + d[0] * d[2] + d[1] * d[2]); }
  function key(d) { return d.slice().sort(function (a, b) { return a - b; }).join('-'); }
  /* כל התיבות השונות בנפח v עם צלעות 1..6 (סיבוב של אותה תיבה לא נספר פעמיים) */
  function boxes(v) {
    var r = [];
    for (var a = 1; a <= MAX; a++) for (var b = a; b <= MAX; b++) for (var c = b; c <= MAX; c++) if (a * b * c === v) r.push([a, b, c]);
    return r;
  }
  function minArea(v) { return Math.min.apply(null, boxes(v).map(area)); }
  function boxCubes(d) {
    var r = []; for (var y = 0; y < d[2]; y++) for (var z = 0; z < d[1]; z++) for (var x = 0; x < d[0]; x++) r.push([x, y, z]);
    return r;
  }
  /* מגדלים: h[z][x] = גובה */
  function stackCubes(h) {
    var r = []; h.forEach(function (row, z) { row.forEach(function (n, x) { for (var y = 0; y < n; y++) r.push([x, y, z]); }); });
    return r.sort(function (a, b) { return a[1] - b[1] || a[2] - b[2] || a[0] - b[0]; });
  }
  function layers(h) {
    var r = []; stackCubes(h).forEach(function (c) { r[c[1]] = (r[c[1]] || 0) + 1; }); return r;
  }
  /* כמה קוביות רואים במבט אחד: מלפנים, מימין ומלמעלה */
  function seen(h) {
    var s = {}; var all = stackCubes(h); all.forEach(function (c) { s[c.join()] = 1; });
    return all.filter(function (c) { return !(s[[c[0] + 1, c[1], c[2]].join()] && s[[c[0], c[1] + 1, c[2]].join()] && s[[c[0], c[1], c[2] + 1].join()]); }).length;
  }
  function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* ערימה שיש בה לפחות 3 קוביות נסתרות. היא יורדת לכיוון הצופה, ולכן אפשר להסיק מה מוסתר */
  function stack(rnd) {
    rnd = rnd || Math.random;
    for (;;) {
      var W = 3, L = 3 + Math.floor(rnd() * 2), h = [];
      for (var z = 0; z < W; z++) { h.push([]); for (var x = 0; x < L; x++) {
        var top = Math.min(z ? h[z - 1][x] : 4, x ? h[z][x - 1] : 4);
        h[z].push(Math.max(1, top - Math.floor(rnd() * 2)));
      } }
      var n = stackCubes(h).length, s = seen(h);
      if (n - s >= 3 && n <= 34) return h;
    }
  }
  function options(h, rnd) {
    var n = stackCubes(h).length, s = seen(h), o = [n];
    [s, n - layers(h).length, n + 2, n - 1, n + 1].forEach(function (x) { if (o.length < 4 && o.indexOf(x) < 0 && x > 0) o.push(x); });
    return shuffle(o, rnd || Math.random);
  }
  var api = { MAX: MAX, vol: vol, area: area, key: key, boxes: boxes, minArea: minArea, boxCubes: boxCubes, stackCubes: stackCubes, layers: layers, seen: seen, stack: stack, options: options };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.LAB = api;
})(typeof window !== 'undefined' ? window : this);
