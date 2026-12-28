/* מה שיש רק באפליקציה (28/12/2026). build.cjs מוסיף את הקובץ לכל דף בעותק של האפליקציה, והאתר לא טוען אותו אף פעם.
   1. תזכורת למשימת היום: התראה מקומית, בלי שרת. כבויה עד שהורה מפעיל אותה בדף "להורים", אחרי שער הורים.
      אין תזכורת בשבת וביום טוב, לא ביום שכבר סיימו בו את המשימה, ובערב שבת וחג היא מגיעה לפני הצהריים.
   2. שער הורים לפני כל דבר שיוצא מהאפליקציה: קישור לאתר אחר, שיתוף וסרטון.
   3. בלי מיקרופון: בדיקת ההגייה נשארת באתר.
   ההגדרה נשמרת ב-'cloud.appRemind' = {on, h, m}: מה שמתחיל ב-cloud. נשאר במכשיר ולא עולה לענן. */
(function () {
  'use strict';
  var KEY = 'cloud.appRemind', DAYS = 30, EVE = 11;
  /* הימים שבהם תגיע תזכורת, מהרגע now. done = היום כבר סיימו. → [{id, at}] */
  function plan(CAL, set, now, done) {
    var L = [], t = CAL.today(now);
    for (var i = 0; i < DAYS; i++) {
      if (CAL.rest(t + i) || (!i && done)) continue;
      var eve = !!CAL.rest(t + i + 1), at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, eve ? Math.min(EVE, set.h) : set.h, eve && set.h >= EVE ? 0 : set.m);
      if (at > now) L.push({ id: 7000 + i, at: at });
    }
    return L;
  }
  function read(LS) { try { var o = JSON.parse(LS.getItem(KEY)); if (o && o.h >= 0 && o.h < 24) return { on: !!o.on, h: o.h | 0, m: o.m | 0 }; } catch (e) {} return { on: false, h: 17, m: 0 }; }
  /* ילד אחד במכשיר סיים היום = אין צורך להזכיר */
  function doneToday(LS, n) { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (!/^dayV1:/.test(k)) continue; try { var x = JSON.parse(LS.getItem(k)).d[n]; if (x && (x.t || 0) + (x.r || 0) >= 5) return true; } catch (e) {} } return false; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { plan: plan, read: read, doneToday: doneToday, KEY: KEY }; return; }

  var C = window.capacitorExports && window.capacitorExports.Capacitor, N = window.capacitorLocalNotifications && window.capacitorLocalNotifications.LocalNotifications, LS = localStorage, D = document;
  window.LEARN_APP = true;
  /* הגייה: בלי מיקרופון אין בקשת הרשאה, והמסכים מסתירים את הכפתור לבד */
  try { ['SpeechRecognition', 'webkitSpeechRecognition'].forEach(function (k) { Object.defineProperty(window, k, { value: undefined, configurable: true }); }); if (navigator.mediaDevices) Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: undefined, configurable: true }); } catch (e) {}

  /* ---------- שער הורים ---------- */
  function el(t, css, txt, p) { var e = D.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; if (p) p.appendChild(e); return e; }
  var BTN = 'font:700 17px system-ui,sans-serif;min-height:50px;border-radius:14px;padding:0 18px;cursor:pointer;';
  function gate(why, yes) {
    var a = 12 + Math.floor(Math.random() * 8), b = 13 + Math.floor(Math.random() * 6), old = D.getElementById('appGate'); if (old) old.remove();
    var bg = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(20,40,30,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl', '', D.body); bg.id = 'appGate';
    var f = el('form', 'background:#fff;color:#1E4634;border-radius:22px;padding:20px;width:100%;max-width:340px;box-sizing:border-box;text-align:center;font:17px/1.5 system-ui,sans-serif', '', bg); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'שאלה להורה');
    el('b', 'display:block;font-size:20px', '👪 רגע, קוראים להורה', f); el('p', 'margin:6px 0 12px', why, f);
    var l = el('label', 'display:block;font-weight:700', 'כמה זה ' + a + ' כפול ' + b + '?', f), i = el('input', 'display:block;width:100%;box-sizing:border-box;margin:8px 0;min-height:50px;border:2px solid #D8E4D4;border-radius:14px;text-align:center;font:700 20px system-ui,sans-serif', '', l); i.inputMode = 'numeric'; i.autocomplete = 'off';
    var m = el('p', 'min-height:26px;margin:0;color:#B3382E', '', f); m.setAttribute('role', 'status');
    var r = el('div', 'display:flex;gap:10px', '', f), ok = el('button', BTN + 'flex:1;border:0;background:#D97706;color:#fff', 'המשך', r), no = el('button', BTN + 'border:2px solid #D8E4D4;background:#fff;color:#1E4634', 'סגירה', r); no.type = 'button';
    no.onclick = function () { bg.remove(); }; f.onsubmit = function (e) { e.preventDefault(); if (+i.value.trim() === a * b) { bg.remove(); yes(); } else { m.textContent = 'זה לא המספר. אפשר לנסות שוב.'; i.value = ''; i.focus(); } }; i.focus();
  }
  function outside(u) { try { u = new URL(u, location.href); return /^https?:$/.test(u.protocol) && u.host !== location.host ? u.href : ''; } catch (e) { return ''; } }
  D.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'), u = a && outside(a.href); if (!u) return; e.preventDefault(); e.stopImmediatePropagation(); gate('הקישור יוצא מהאפליקציה.', function () { window.open(u, '_blank'); }); }, true);
  if (navigator.share) { var share = navigator.share.bind(navigator); try { navigator.share = function (d) { return new Promise(function (ok, no) { gate('השיתוף יוצא מהאפליקציה.', function () { share(d).then(ok, no); }); }); }; } catch (e) {} }
  /* סרטון חיצוני: במקום הנגן, כפתור שפותח אותו מחוץ לאפליקציה */
  function video(f) { var u = outside(f.getAttribute('src') || ''); if (!u) return; var m = /\/embed\/([\w-]+)/.exec(u), b = el('button', BTN + 'width:100%;border:0;background:#1E4634;color:#fff', '🎬 סרטון ביוטיוב (עם הורה)'); b.type = 'button'; b.onclick = function () { gate('הסרטון נפתח מחוץ לאפליקציה.', function () { window.open(m ? 'https://www.youtube.com/watch?v=' + m[1] : u, '_blank'); }); }; f.replaceWith(b); }
  new MutationObserver(function (L) { L.forEach(function (x) { if (x.type === 'attributes') { if (x.target.tagName === 'IFRAME') video(x.target); return; } x.addedNodes.forEach(function (n) { if (n.tagName === 'IFRAME') video(n); else if (n.querySelectorAll) n.querySelectorAll('iframe').forEach(video); }); }); }).observe(D, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });

  /* ---------- תזכורת יומית ---------- */
  function apply() {
    if (!N) return Promise.resolve(); var s = read(LS), now = new Date();
    return N.getPending().then(function (p) { var old = p.notifications.filter(function (x) { return x.id >= 7000 && x.id < 7100; }).map(function (x) { return { id: x.id }; }); return old.length ? N.cancel({ notifications: old }) : null; }).then(function () {
      if (!s.on) return; var L = plan(window.CAL, s, now, doneToday(LS, window.CAL.today(now)));
      return N.schedule({ notifications: L.map(function (x) { return { id: x.id, title: 'משימת היום מחכה 🪐', body: '5 שאלות קצרות, והכוכב שלך גדל.', schedule: { at: x.at } }; }) });
    }).catch(function () {});
  }
  function panel() {
    if (!/\/parents\/(index\.html)?$/.test(location.pathname) || !N) return; var s = read(LS), app = D.getElementById('app'); if (!app) return;
    var box = el('section', 'margin:16px 0;padding:16px;border-radius:20px;background:#EAF4E6;color:#1E4634;direction:rtl;font:17px/1.5 system-ui,sans-serif'); box.id = 'appRemind'; app.insertBefore(box, app.children[2] || null);
    el('h2', 'margin:0 0 4px;font-size:20px', '🔔 תזכורת למשימת היום', box); el('p', 'margin:0 0 10px', 'התראה אחת ביום. לא בשבת ובחג, ולא ביום שהמשימה כבר הושלמה.', box);
    var row = el('div', 'display:flex;gap:10px;align-items:center;flex-wrap:wrap', '', box), lab = el('label', 'display:flex;gap:8px;align-items:center;font-weight:700', 'שעה', row), t = el('input', 'min-height:50px;border:2px solid #D8E4D4;border-radius:14px;padding:0 10px;font:700 18px system-ui,sans-serif;background:#fff;color:#1E4634', '', lab), b = el('button', BTN, '', row), m = el('p', 'margin:8px 0 0;min-height:26px', '', box);
    t.type = 'time'; b.type = 'button'; m.setAttribute('role', 'status');
    function draw(msg) { t.value = ('0' + s.h).slice(-2) + ':' + ('0' + s.m).slice(-2); b.textContent = s.on ? 'כיבוי' : 'הפעלה'; b.style.cssText = BTN + (s.on ? 'border:2px solid #D8E4D4;background:#fff;color:#1E4634' : 'border:0;background:#D97706;color:#fff'); m.textContent = msg || (s.on ? 'התזכורת פועלת.' : ''); }
    function save(msg) { LS.setItem(KEY, JSON.stringify(s)); draw(msg); return apply(); }
    function time() { var x = /^(\d+):(\d+)/.exec(t.value); if (x) { s.h = +x[1]; s.m = +x[2]; } }
    b.onclick = function () { if (s.on) { s.on = false; save('התזכורת כבויה.'); return; } time(); gate('הפעלת תזכורת יומית במכשיר הזה.', function () { N.requestPermissions().then(function (r) { if (r.display === 'granted') { s.on = true; save(); } else draw('ההתראות חסומות. מפעילים אותן בהגדרות המכשיר, תחת שם האפליקציה.'); }, function () { draw('אי אפשר להפעיל כאן התראות.'); }); }); };
    t.onchange = function () { time(); if (s.on) save('השעה עודכנה.'); }; draw();
  }
  function start() { panel(); if (read(LS).on) setTimeout(apply, 3000); }
  if (D.readyState === 'complete') start(); else window.addEventListener('load', start);
  D.addEventListener('visibilitychange', function () { if (D.hidden && read(LS).on) apply(); });   /* יוצאים מהאפליקציה: אם המשימה הושלמה, התזכורת של היום יורדת */
})();
