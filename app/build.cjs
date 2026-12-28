/* בונה את www/ של האפליקציה מהאתר (28/12/2026). האתר עצמו לא משתנה: הכול קורה בעותק.
   1. מעתיק את הקבצים שבמאגר, בלי בדיקות, כלים ומסמכים.
   2. מביא פנימה את Firebase (הסנכרון) ואת Capacitor: אפל לא מרשה לאפליקציה להוריד קוד.
   3. מוסיף לכל דף את app.js: תזכורת יומית, שער הורים לקישורים החוצה, וסרטונים חיצוניים.
   4. עוצר בשגיאה אם נשארה בעותק כתובת חיצונית שלא מוכרת כאן. כתובת חדשה באתר: מחליטים מה עושים איתה, ומוסיפים ל-OK.
   הרצה: node build.cjs [תיקיית יעד] [תיקיית node_modules] */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || path.join(__dirname, 'www')), NM = path.resolve(process.argv[3] || path.join(__dirname, 'node_modules'));
const SKIP = /^(app|docs|tools|node_modules|\.github|\.claude)\/|(^|\/)(test|tests)\/[^/]*\.(c?js|py)$|(^|\/)sw\.js$|^[^/]*\.md$|\/[^/]*\.md$|^\.|^mdryk-claude-code\.html$/;
const SDK = 'https://www.gstatic.com/firebasejs/13.3.0/', FB = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore-lite.js'];
const THUMB = 'https://i.ytimg.com/vi/${vid}/hqdefault.jpg', DOT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';   // תמונה של סרטון מיוטיוב: נקודה שקופה
const TTS = 'https://translate.google.com/translate_tts';
/* כתובות שמותר שיישארו בעותק, ולמה */
const OK = [
  /^http:\/\/www\.w3\.org\//,                                   // שם של פורמט, לא כתובת שפונים אליה
  /^https:\/\/netanel485-hue\.github\.io\//,                    // הכתובת שמשתפים עם הורה אחר
  /^https:\/\/wa\.me\//, /^https:\/\/www\.youtube(-nocookie)?\.com\//, /^https:\/\/meirtv\.com\//,   // שיתוף, סרטונים ושיעורים: app.js שם לפניהם שער הורים
  /^https:\/\/((firestore|identitytoolkit|securetoken|apis)\.(googleapis|google)\.com|learning-hubs\.firebaseapp\.com|www\.gstatic\.com\/firebasejs)\//   // הסנכרון, ברשימת ההרשאות של english-boost
];
const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(f => f && !SKIP.test(f));
fs.rmSync(OUT, { recursive: true, force: true });
let bytes = 0; const bad = new Set();
const put = (f, d) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); bytes += d.length; };
for (const f of files) {
  let d = fs.readFileSync(path.join(ROOT, f));
  if (/\.(html|js)$/.test(f)) {
    let s = d.toString('utf8').split(SDK).join('../app/').split(THUMB).join(DOT).split(TTS).join('app-no-voice');   // הקראה בלי הקלטה: קול המכשיר
    if (f === 'shared/cloud.js' && !s.includes("const SDK = '../app/'")) throw new Error('cloud.js: כתובת ה-SDK השתנתה, לעדכן את SDK ואת הגרסה ב-package.json');
    if (f.endsWith('.html')) {
      const up = '../'.repeat(f.split('/').length - 1), tag = ['capacitor.js', 'plugin.js', 'cal.js', 'app.js'].map(x => `<script src="${up}app/${x}"></script>`).join('');
      if (!/<head[^>]*>/i.test(s)) throw new Error(f + ': אין head');
      s = s.replace(/<head[^>]*>/i, m => m + '\n' + tag);
    }
    for (const m of s.matchAll(/(?:https?:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+\/?[^\s'"`<>);]*/gi)) if (/^http/.test(m[0]) && !OK.some(r => r.test(m[0].endsWith('/') || /\/[^/]/.test(m[0].slice(8)) ? m[0] : m[0] + '/'))) bad.add(f + ': ' + m[0].slice(0, 90));
    d = Buffer.from(s);
  }
  put(f, d);
}
for (const f of FB) put('app/' + f, Buffer.from(fs.readFileSync(path.join(NM, 'firebase', f), 'utf8').split(SDK).join('./').replace(/\n?\/\/# sourceMappingURL=.*/g, '')));
const lib = (from, to) => put('app/' + to, Buffer.from(fs.readFileSync(path.join(NM, from), 'utf8').replace(/\n?\/\/# sourceMappingURL=.*/g, '')));
lib('@capacitor/core/dist/capacitor.js', 'capacitor.js'); lib('@capacitor/local-notifications/dist/plugin.js', 'plugin.js');
put('app/cal.js', fs.readFileSync(path.join(ROOT, 'shared/cal.js'))); put('app/app.js', fs.readFileSync(path.join(__dirname, 'app.js')));
if (bad.size) { console.error('כתובות חיצוניות שלא מוכרות:\n' + [...bad].join('\n')); process.exit(1); }
console.log(`${files.length + 7} קבצים, ${(bytes / 1048576).toFixed(1)}MB → ${OUT}`);
