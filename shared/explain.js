/* EXPLAIN — הסברים מונפשים, צעד אחרי צעד (25/12/2026). בלי ספריות, בלי הורדות.
   EXPLAIN.open('frac') פותח מסך מלא. EXPLAIN.attach(course, grade) מחבר הסברים לתחנות של המסלול.
   כל סצנה: steps = [[עברית, אנגלית], ...] ו־draw(step, put). put(id, {x,y,w,h,c,t,o}) — אותו id בצעד הבא זז לשם בתנועה.
   הבמה 340×230, משמאל לימין. העיצוב: explain.css */
(function (G) {
  'use strict';
  var D = document, EN = (G.LH && G.LH.mode === 'en') || G.EN === true;
  function L(a) { return EN ? a[1] : a[0]; }
  var RED = '#e4572e', BLUE = '#2f80d0', GREEN = '#2fa36b', SAND = '#f3e9cf', GOLD = '#f5a524';
  function cells(put, id, n, f) { for (var i = 0; i < n; i++) put(id + i, f(i)); }

  var S = {
    ten: { title: ['8 + 5: משלימים לעשר', '8 + 5: make a ten'],
      steps: [['יש 8 עיגולים אדומים ו־5 כחולים. כמה ביחד?', 'There are 8 red circles and 5 blue ones. How many together?'], ['במסגרת חסרים 2 כדי להגיע ל־10.', 'The frame needs 2 more to reach 10.'], ['לוקחים 2 מהכחולים וממלאים את המסגרת.', 'Take 2 of the blue ones and fill the frame.'], ['עכשיו קל: 10 ועוד 3 הם 13.', 'Now it is easy: 10 and 3 more is 13.']],
      draw: function (s, put) {
        cells(put, 'f', 10, function (i) { return { x: 20 + i % 5 * 36, y: 34 + Math.floor(i / 5) * 36, w: 34, h: 34, c: s === 1 && i > 7 ? '#ffe29a' : SAND, r: 6 }; });
        cells(put, 'r', 8, function (i) { return { x: 24 + i % 5 * 36, y: 38 + Math.floor(i / 5) * 36, w: 26, h: 26, c: RED, r: 13 }; });
        cells(put, 'b', 5, function (i) { return s > 1 && i < 2 ? { x: 24 + (3 + i) * 36, y: 74, w: 26, h: 26, c: BLUE, r: 13 } : { x: 230 + i % 3 * 34, y: 38 + Math.floor(i / 3) * 36, w: 26, h: 26, c: BLUE, r: 13 }; });
        put('e', { x: 20, y: 140, w: 300, h: 60, t: ['8 + 5', '8 + 2 = 10', '8 + 2 + 3', '10 + 3 = 13'][s], fs: 38 });
      } },
    borrow: { title: ['52 − 27: פורטים עשרת', '52 − 27: break up a ten'],
      steps: [['52 הם 5 עשרות ו־2 יחידות.', '52 is 5 tens and 2 ones.'], ['צריך להוריד 7 יחידות, אבל יש רק 2.', 'We need to take away 7 ones, but there are only 2.'], ['פורטים עשרת אחת ל־10 יחידות. עכשיו יש 4 עשרות ו־12 יחידות.', 'Break one ten into 10 ones. Now there are 4 tens and 12 ones.'], ['מורידים 7 יחידות. נשארו 5.', 'Take away 7 ones. 5 are left.'], ['מורידים 2 עשרות. נשארו 2 עשרות ו־5 יחידות: 25.', 'Take away 2 tens. 2 tens and 5 ones are left: 25.']],
      draw: function (s, put) {
        for (var t = 0; t < 5; t++) (function (t) { cells(put, 't' + t + '_', 10, function (i) {
          if (t === 4 && s > 1) { var k = i + 2; return { x: 200 + k % 6 * 22, y: 40 + Math.floor(k / 6) * 24, w: 18, h: 18, c: GOLD, r: 4, o: s > 2 && i > 2 ? 0 : 1 }; }
          return { x: 24 + t * 30, y: 20 + i * 13, w: 20, h: 12, c: GOLD, r: 2, o: s > 3 && t < 2 ? 0 : 1 }; }); })(t);
        cells(put, 'u', 2, function (i) { return { x: 200 + i * 22, y: 40, w: 18, h: 18, c: s === 1 ? RED : GOLD, r: 4 }; });
        put('e', { x: 20, y: 168, w: 300, h: 50, t: ['52 = 50 + 2', '2 − 7 = ?', '52 = 40 + 12', '12 − 7 = 5', '52 − 27 = 25'][s], fs: 34 });
      } },
    split: { title: ['6 × 14: כופלים בחלקים', '6 × 14: multiply in parts'],
      steps: [['6 שורות, ובכל שורה 14 משבצות. לספור אחת אחת זה הרבה.', '6 rows with 14 squares in each. Counting one by one takes long.'], ['חותכים את 14 ל־10 ועוד 4.', 'Cut 14 into 10 and 4.'], ['החלק הגדול: 6 כפול 10 הם 60.', 'The big part: 6 times 10 is 60.'], ['החלק הקטן: 6 כפול 4 הם 24.', 'The small part: 6 times 4 is 24.'], ['מחברים: 60 ועוד 24 הם 84.', 'Add: 60 and 24 is 84.']],
      draw: function (s, put) {
        cells(put, 'c', 84, function (i) { var x = i % 14, y = Math.floor(i / 14), b = x > 9, g = s > 0 && b ? 26 : 0; return { x: 14 + x * 20.5 + g, y: 34 + y * 20.5, w: 18, h: 18, r: 3, c: !s ? SAND : b ? (s === 2 ? SAND : BLUE) : (s === 3 ? SAND : RED) }; });
        put('a', { x: 14, y: 4, w: 203, h: 26, t: s ? '10' : '', fs: 20 }); put('b', { x: 245, y: 4, w: 80, h: 26, t: s ? '4' : '', fs: 20 });
        put('e', { x: 20, y: 166, w: 300, h: 54, t: ['6 × 14', '14 = 10 + 4', '6 × 10 = 60', '6 × 4 = 24', '60 + 24 = 84'][s], fs: 34 });
      } },
    frac: { title: ['1/2 + 1/3: מכנה משותף', '1/2 + 1/3: a common denominator'],
      steps: [['למעלה חצי, למטה שליש. כמה הם ביחד?', 'A half on top, a third below. How much together?'], ['החלקים לא באותו גודל, ולכן עוד אי אפשר לספור אותם יחד.', 'The parts are not the same size, so we cannot count them together yet.'], ['חותכים את שניהם לשישיות: חצי הוא 3 שישיות, ושליש הוא 2 שישיות.', 'Cut both into sixths: a half is 3 sixths, and a third is 2 sixths.'], ['עכשיו כל החלקים שווים. מעבירים אותם לפס אחד.', 'Now all the parts are equal. Move them into one bar.'], ['3 שישיות ועוד 2 שישיות הן 5 שישיות.', '3 sixths and 2 sixths are 5 sixths.']],
      draw: function (s, put) {
        var W = 288, u = W / 6, cut = s > 1 ? 2 : 0;
        put('w1', { x: 26, y: 20, w: W, h: 44, c: SAND, r: 6 }); put('w2', { x: 26, y: 78, w: W, h: 44, c: SAND, r: 6, o: s > 2 ? 0 : 1 });
        cells(put, 'h', 3, function (i) { return { x: 26 + i * u, y: 20, w: u - cut + (cut || i === 2 ? 0 : 1), h: 44, c: RED, r: cut ? 5 : 0 }; });
        cells(put, 't', 2, function (i) { return { x: 26 + (s > 2 ? 3 + i : i) * u, y: s > 2 ? 20 : 78, w: u - cut + (cut || i ? 0 : 1), h: 44, c: BLUE, r: cut ? 5 : 0 }; });
        put('l1', { x: 26, y: 20, w: W / 2, h: 44, t: s < 2 ? '1/2' : s === 2 ? '3/6' : '', fs: 24, k: '#fff' }); put('l2', { x: 26, y: 78, w: W / 3, h: 44, t: s < 2 ? '1/3' : s === 2 ? '2/6' : '', fs: 24, k: '#fff' });
        put('e', { x: 20, y: 150, w: 300, h: 60, t: ['1/2 + 1/3', '1/2 + 1/3 = ?', '3/6 + 2/6', '3/6 + 2/6', '3/6 + 2/6 = 5/6'][s], fs: 34 });
      } },
    pct: { title: ['20% מתוך 60', '20% of 60'],
      steps: [['הפס כולו הוא 60. הוא 100 אחוזים.', 'The whole bar is 60. It is 100 percent.'], ['חותכים ל־10 חלקים שווים. כל חלק הוא 10 אחוזים.', 'Cut it into 10 equal parts. Each part is 10 percent.'], ['60 חלקי 10 הם 6, ולכן בכל חלק יש 6.', '60 divided by 10 is 6, so there is 6 in each part.'], ['20 אחוזים הם שני חלקים: 6 ועוד 6 הם 12.', '20 percent is two parts: 6 and 6 is 12.']],
      draw: function (s, put) {
        var g = s ? 3 : -1;
        cells(put, 'p', 10, function (i) { var on = s === 3 && i < 2; return { x: 20 + i * 30, y: on ? 34 : 50, w: 30 - g, h: 60, c: on ? GREEN : s === 3 ? SAND : GOLD, r: s ? 5 : 0, t: s > 1 ? '6' : '', fs: 20, k: on ? '#fff' : '#1E4634' }; });
        put('w', { x: 20, y: 50, w: 300, h: 60, t: s ? '' : '60', fs: 34 });
        put('l', { x: 20, y: 8, w: s === 3 ? 60 : s ? 30 : 300, h: 26, t: s === 3 ? '20%' : s ? '10%' : '100%', fs: s && s < 3 ? 14 : 20 });
        put('e', { x: 20, y: 140, w: 300, h: 60, t: ['100% = 60', '100% ÷ 10 = 10%', '60 ÷ 10 = 6', '20% = 6 + 6 = 12'][s], fs: 32 });
      } }
  };

  function open(id, done) {
    var sc = S[id]; if (!sc || D.querySelector('.xp')) return;
    var back = D.activeElement, s = 0, el = {}, box = D.createElement('div'); box.className = 'xp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', L(sc.title)); box.dir = EN ? 'ltr' : 'rtl';
    box.innerHTML = '<div class="xp-in"><div class="xp-top"><b></b><button type="button" class="xp-x" aria-label="' + L(['סגירה', 'Close']) + '">✕</button></div><div class="xp-stage" dir="ltr" aria-hidden="true"><div class="xp-s"></div></div><p class="xp-t" aria-live="polite"></p><div class="xp-dots" aria-hidden="true"></div><div class="xp-b"><button type="button" class="xp-prev"></button><button type="button" class="xp-next"></button></div></div>';
    function q(c) { return box.querySelector('.xp-' + c); }
    box.querySelector('b').innerHTML = L(sc.title).replace(/\d[\d ×+−\/%]*[\d%]/, '<bdi dir="ltr">$&</bdi>'); D.body.appendChild(box); D.documentElement.classList.add('xp-on');
    function put(k, o) {
      var e = el[k], fresh = !e; if (fresh) { e = el[k] = D.createElement('i'); q('s').appendChild(e); }
      var y = e.style; y.transform = 'translate(' + o.x + 'px,' + o.y + 'px)'; y.width = o.w + 'px'; y.height = o.h + 'px'; y.background = o.c || 'none'; y.borderRadius = (o.r || 0) + 'px'; y.opacity = o.o === undefined ? 1 : o.o; y.fontSize = (o.fs || 16) + 'px'; y.color = o.k || '#1E4634';
      if (o.t !== undefined && e.textContent !== o.t) e.textContent = o.t;
    }
    function fit() { q('s').style.transform = 'scale(' + q('stage').clientWidth / 340 + ')'; }
    function draw() {
      sc.draw(s, put); q('t').textContent = L(sc.steps[s]); q('dots').innerHTML = sc.steps.map(function (x, i) { return '<i class="' + (i === s ? 'on' : '') + '"></i>'; }).join('');
      q('prev').textContent = L(['הקודם', 'Back']); q('prev').disabled = !s; q('next').textContent = s === sc.steps.length - 1 ? L(['הבנתי!', 'Got it!']) : L(['הבא', 'Next']);
    }
    function close() { G.removeEventListener('resize', fit); D.removeEventListener('keydown', key); box.remove(); D.documentElement.classList.remove('xp-on'); try { back && back.focus({ preventScroll: true }); } catch (e) { } if (done) done(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'Tab') { var b = [].slice.call(box.querySelectorAll('button:not(:disabled)')), i = b.indexOf(D.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } }
    q('x').onclick = close; q('prev').onclick = function () { if (s) { s--; draw(); } }; q('next').onclick = function () { if (s < sc.steps.length - 1) { s++; draw(); } else close(); };
    D.addEventListener('keydown', key); G.addEventListener('resize', fit); draw(); fit(); q('next').focus({ preventScroll: true });
  }
  var MAP = { 3: { a3: 'borrow', m4: 'split' }, 4: { n6: 'borrow', n7: 'split' }, 5: { n2: 'split', f4: 'frac', f5: 'frac', d6: 'pct' }, 6: { f4: 'frac', f5: 'frac', p1: 'pct', p2: 'pct' } };
  G.EXPLAIN = { open: open, ids: Object.keys(S), S: S, attach: function (c, g) { c.stations.forEach(function (s) { if ((MAP[g] || {})[s.id]) s.anim = MAP[g][s.id]; }); return c; } };
})(window);
