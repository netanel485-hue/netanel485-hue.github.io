/* הקלטות מוכנות להקראה בעברית (28/12/2026). בלי שירות חיצוני ובלי AI בזמן שהילד לומד: הקבצים הוקלטו מראש ב-tools/voice/make.py.
   VOICE.play([משפטים], {live, fail, done}): מנגן לפי הסדר. live() = עדיין רוצים לשמוע. fail(i) = למשפט i אין הקלטה, ואפשר להקריא משם בקול המכשיר.
   שם הקובץ הוא טביעת אצבע של הטקסט, ולכן אין רשימה להוריד: משפט שהשתנה פשוט לא נמצא. קובץ יורד רק כשלוחצים על הקראה.
   clean ו-key חייבים להיות זהים ל-tools/voice/make.py (shared/test/voice.test.js בודק). */
(function (G) {
  'use strict';
  function clean(s) { return String(s).replace(/<[^>]+>/g, ' ').replace(/_{2,}/g, ' ... ').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  function key(s) {
    var a = 0xdeadbeef, b = 0x41c6ce57, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return ('0000000000000' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(16)).slice(-13);
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { clean: clean, key: key }; return; }
  var base = (document.currentScript && document.currentScript.src || '').replace(/voice\.js.*$/, 'voice/'), au = null, turn = 0;
  function stop() { turn++; if (au) { au.onended = au.onerror = null; try { au.pause(); } catch (e) {} } }
  function play(list, o) {
    stop(); var me = turn, i = -1; au = au || new Audio();   /* נגן אחד: בספארי הלחיצה מאשרת אותו, וגם את הקטעים הבאים */
    function on() { return me === turn && (!o.live || o.live()); }
    function next() { i++; if (!on()) return; if (i >= list.length) { if (o.done) o.done(); return; }
      var hit = false, wd = setTimeout(miss, 8000); function miss() { if (hit) return; hit = true; clearTimeout(wd); if (on()) { stop(); o.fail(i); } }
      au.onplaying = function () { clearTimeout(wd); }; au.onerror = miss; au.onended = function () { if (hit) return; hit = true; setTimeout(next, 320); };
      au.src = base + key(clean(list[i])) + '.mp3'; var p = au.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== 'AbortError') miss(); }); }
    next();
  }
  G.VOICE = { play: play, stop: stop, clean: clean, key: key };
})(this);
