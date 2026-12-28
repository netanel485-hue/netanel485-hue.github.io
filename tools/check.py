#!/usr/bin/env python3
"""בדיקות אוטומטיות לאתר הלמידה. רץ בכל push ו-PR (‎.github/workflows/checks.yml‎), וגם מקומית:
    python3 tools/check.py            # בדיקת כל הקבצים
    python3 tools/check.py --base origin/main   # גם: שינוי ב-index של מרכז מחייב שם מטמון חדש ב-sw.js
יוצא עם קוד 1 אם יש כשל. אזהרות (⚠) לא מכשילות."""
import re, json, glob, subprocess, sys, os, tempfile, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
fails, warns = [], []
def fail(m): fails.append(m)
def warn(m): warns.append(m)

QA = subprocess.Popen(['node', 'tools/qbank_audit.cjs', '60'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)  # סעיף 13, רץ במקביל לשאר

PAGES = sorted(p for p in glob.glob('*.html') + glob.glob('*/index.html') + glob.glob('*/*/index.html') if not p.startswith('app/'))   # app/www: עותק שנוצר בבנייה
KID_NAMES = ['עדי', 'איתי', 'אריאל', 'דביר', 'אורי']

import hashlib
CLOUD_V = hashlib.sha1(open('shared/cloud.js', 'rb').read()).hexdigest()[:8]

def scripts_of(s):
    return [x for x in re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', s, re.S) if x.strip()]

def node_check(code, label):
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t:
        t.write(code); path = t.name
    r = subprocess.run(['node', '--check', path], capture_output=True, text=True)
    os.unlink(path)
    if r.returncode: fail(f'{label}: שגיאת תחביר JavaScript — {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else ""}')

QPAT = re.compile(r'"q":\s*"((?:[^"\\]|\\.)*)",\s*"(?:opts|options)":\s*(\[(?:\s*"(?:[^"\\]|\\.)*",?\s*)+\]),\s*"a":\s*(\d+)')

for p in PAGES:
    s = open(p, encoding='utf-8').read()
    # 1. meta robots
    # דף ששומר התקדמות בלי שמירה בענן: ההתקדמות אובדת במעבר בין מכשירים (קרה ב-12/2026)
    if re.search(r'PathApp\.start|TestKit\.start|localStorage\.setItem', s) and p != 'review-sheets/index.html' and not p.endswith('/sheets/index.html'):   # דפים להדפסה: רק העדפות
        m = re.search(r'src="(?:\.\./)*shared/cloud\.js(?:\?v=(\w+))?"', s)
        if not m: fail(f'{p}: שומר התקדמות אבל לא טוען את shared/cloud.js')
        elif m.group(1) != CLOUD_V: fail(f'{p}: גרסה ישנה של shared/cloud.js — להריץ python3 tools/version_cloud.py')
    if 'name="robots" content="noindex' not in s: fail(f'{p}: חסר <meta name="robots" content="noindex, nofollow">')
    # 1א. ?v= של קובצי JS ו-CSS תואם לתוכן (26/12/2026: שבעה דפים טענו play.js עם גרסה ישנה)
    for ref, v in re.findall(r'(?:src|href)="([^":?]+\.(?:js|css))\?v=(\w+)"', s):
        fp = os.path.normpath(os.path.join(os.path.dirname(p), ref))
        if not os.path.exists(fp): fail(f'{p}: טוען קובץ שלא קיים, {ref}')
        elif hashlib.sha1(open(fp, 'rb').read()).hexdigest()[:8] != v: fail(f'{p}: גרסה ישנה (?v=) של {ref}')
    # 2. no kids names in <title>
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    if t and any(n in t.group(1) for n in KID_NAMES): fail(f'{p}: שם של ילד בכותרת הדף: {t.group(1)}')
    # 3. JS syntax (each inline script on its own, then all together for cross-script redeclarations)
    sc = scripts_of(s)
    for i, code in enumerate(sc): node_check(code, f'{p} script #{i+1}')
    # 4. no literal "<script" inside a CSS block (breaks tools that parse the page)
    for css in re.findall(r'<style[^>]*>(.*?)</style>', s, re.S):
        if '<script' in css: fail(f'{p}: הטקסט "<script" מופיע בתוך בלוק CSS')
    # 5. static question banks
    n = 0; pos = collections.Counter()
    for m in QPAT.finditer(s):
        n += 1
        try: o = json.loads(m.group(2))
        except Exception: continue
        a = int(m.group(3)); pos[a] += 1
        if a >= len(o): fail(f'{p}: תשובה מחוץ לטווח — {m.group(1)[:60]}')
        if len({x.strip() for x in o}) < len(o): fail(f'{p}: אפשרויות כפולות — {m.group(1)[:60]}')
    if n >= 40:
        lo, hi = min(pos.values()), max(pos.values())
        if hi > lo * 1.6: warn(f'{p}: פיזור מיקום התשובה הנכונה לא אחיד {dict(pos)}')
    # 8. gender agreement in generators
    for m in re.finditer(r'pick\(NAMES\)\}?\'?\s*\+?\s*\'?\s*([^\s`\'+]+)', s):
        verb = m.group(1)
        if verb in ('לקח','קנה','אכל','צייר','צבע','מדד','שתה','קורא','חשב','קנתה','שילמה','קיבלה'):
            fail(f'{p}: שם מעורב (NAMES) עם פועל ממוגדר "{verb}" — השתמשו ב-NAMES_M / NAMES_F')
    # 9. negative numbers in grade-4 explanations
    if 'grade4' in p and re.search(r'\+ \(-\d', s): fail(f'{p}: מספר שלילי בהסבר לכיתה ד׳')

# 6-7. מנוע המרכזים: מציג קטע קריאה שנשמר כטקסט, וההסבר אחרי תשובה גלוי
if 'psgText' not in open('shared/hub.js', encoding='utf-8').read(): fail('shared/hub.js: חסר psgText, ושאלות קריאה יוצגו בלי הקטע')
if '#hubQFb .explain{display:block' not in open('shared/hub.css', encoding='utf-8').read(): fail('shared/hub.css: ההסברים אחרי תשובה מוסתרים (חסר ‎#hubQFb .explain{display:block}‎)')

# 10. service workers keep cache:'reload'; hub index change needs a new cache name
for sw in glob.glob('*/sw.js'):
    w = open(sw, encoding='utf-8').read()
    if "cache:'reload'" not in w: fail(f"{sw}: ההתקנה חייבת לטעון עם {{cache:'reload'}}")
    node_check(w, sw)
for js in glob.glob('shared/*.js'): node_check(open(js, encoding='utf-8').read(), js)
# 11. question data split into <hub>/data/*.json (tools/split_data.py): valid JSON, answers in range, files precached with the current version
for dj in sorted(glob.glob('*/data/*.json')):
    try: d = json.load(open(dj, encoding='utf-8'))
    except Exception as e: fail(f'{dj}: קובץ JSON לא תקין — {e}'); continue
    for tid, t in d.items():
        for q in t.get('questions', []) if isinstance(t, dict) else []:
            o = q.get('opts') or q.get('options')
            if isinstance(o, list) and isinstance(q.get('a'), int) and not (0 <= q['a'] < len(o)):
                fail(f'{dj}: תשובה מחוץ לטווח בנושא {tid} — {str(q.get("q"))[:60]}')
# 11א. בנקים שנוקו (26/12/2026): התשובה הנכונה לא בולטת באורך, ומקומה מתפזר בכל רמה. מקצוע שמשכתבים נוסף לרשימה
for dj in ('grade6-learning/data/data_mishna.json', 'grade6-learning/data/en/data_mishna.json',
           'grade6-learning/data/data_halacha.json', 'grade6-learning/data/en/data_halacha.json',
           'grade6-learning/data/data_history.json', 'grade6-learning/data/en/data_history.json',
           'grade6-learning/data/data_science.json', 'grade6-learning/data/en/data_science.json',
           'grade6-learning/data/data_torah.json', 'grade6-learning/data/en/data_torah.json',
           'grade6-learning/data/data_torah2.json', 'grade6-learning/data/en/data_torah2.json',
           'grade6-learning/data/data_navi.json', 'grade6-learning/data/en/data_navi.json',
           'grade4-learning/data/data_navi.json', 'grade4-learning/data/data_mishna.json',
           'grade4-learning/data/data_science.json', 'grade4-learning/data/data_halacha.json',
           'grade4-learning/data/data_tefilla.json', 'grade4-learning/data/data_torah.json',
           'grade4-learning/data/data_hebrew_a.json', 'grade4-learning/data/data_hebrew_b.json',
           'grade4-learning/data/data_eng.json', 'grade2-learning/data/data_hebrew.json', 'grade2-learning/data/data_torah.json', 'grade2-learning/data/data_science.json',
           'grade3-learning/data/data_hebrew.json', 'grade3-learning/data/data_torah.json', 'grade3-learning/data/data_navi.json', 'grade3-learning/data/data_science.json',
           'grade5-learning/data/data_hebrew.json', 'grade5-learning/data/data_torah.json', 'grade5-learning/data/data_navi.json', 'grade5-learning/data/data_science.json'):
    for tid, t in json.load(open(dj, encoding='utf-8')).items():
        qs = t.get('questions') if isinstance(t, dict) else None
        if not qs: continue
        lv = collections.defaultdict(collections.Counter)
        vis = lambda o: len(re.sub('[\u0591-\u05bd\u05bf-\u05c7]', '', o))  # אורך בעין, בלי ניקוד
        far = lambda c, w: c > 1.25 * w and c - w > 2  # have מול has: הפרש של אות או שתיים לא מסגיר
        long_ = sum(far(vis(q['opts'][q['a']]), max(vis(o) for i, o in enumerate(q['opts']) if i != q['a'])) for q in qs)
        if long_ > len(qs) * .1: fail(f'{dj}: בנושא {tid} התשובה הנכונה ארוכה בהרבה מהאחרות ב-{long_} שאלות')
        for q in qs: lv[q['lvl']][q['a']] += 1
        for l, c in lv.items():
            if sum(c.values()) >= 8 and max(c.values()) > sum(c.values()) * .5: fail(f'{dj}: בנושא {tid} רמה {l} התשובה הנכונה כמעט תמיד באותו מקום')
for sw in glob.glob('*/sw.js'):
    d = os.path.dirname(sw); files = glob.glob(f'{d}/data/*.json')
    if not files: continue
    w = open(sw, encoding='utf-8').read(); h = open(f'{d}/index.html', encoding='utf-8').read()
    import hashlib
    for f in files:
        txt = open(f, encoding='utf-8').read(); ver = hashlib.sha1(txt.encode()).hexdigest()[:8]
        ref = os.path.basename(f) + '?v=' + ver
        if ref not in h or ref not in w: fail(f'{f}: השתנה אבל הגרסה ב-index.html / sw.js לא עודכנה — להריץ python3 tools/split_data.py {d}')
    for f in sorted(glob.glob('shared/hub*.js') + glob.glob('shared/hub*.css')):
        if f == 'shared/hub-math.js' and f not in h and "special:'math', href:" in h: continue   # מרכז שהחשבון שלו בתיקייה אחרת (כיתה ב׳)
        ref = f + '?v=' + hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
        if ref not in h or ref not in w: fail(f'{f}: השתנה אבל הגרסה ב-{d} לא עודכנה — להריץ python3 tools/split_data.py')
    for f in sorted(glob.glob(f'{d}/tnufa*.js')):
        ref = os.path.basename(f) + '?v=' + hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
        if ref not in h or ref not in w: fail(f'{f}: השתנה אבל הגרסה לא עודכנה — להריץ python3 tools/split_data.py {d}')
    if re.search(r'const\s+DATA_[A-Z0-9_]+\s*=\s*\{[^\n]{0,4000}"questions"', h): fail(f'{d}/index.html: יש שוב שאלות בתוך הדף — להריץ python3 tools/split_data.py {d}')
# 12. ערכות עם בדיקות node משלהן (למשל english-boost/test/*.test.js): התוכן, הבודק וכללי ההתאמה לרמה
for tf in sorted(glob.glob('*/test/*.test.js')):
    r = subprocess.run(['node', '--test', tf], capture_output=True, text=True)
    if r.returncode:
        bad = [l for l in (r.stdout + r.stderr).splitlines() if l.lstrip().startswith(('✖', 'not ok', 'AssertionError', 'Error'))]
        fail(f'{tf}: בדיקות נכשלו — ' + ' | '.join(bad[:6]))
# 13. התשובות של כל השאלות שנוצרות בקוד: בלי תשובות כפולות, בלי שתי תשובות נכונות, והחישוב נבדק מחדש (27/12/2026)
out = QA.communicate()[0]
if QA.returncode: fail('שאלות: ' + '\n   '.join([l for l in out.splitlines() if '❌' in l or 'Error' in l][:15]))
else: print(out.strip().splitlines()[-1])
# 14. כל שאלה כתובה: טווח, אפשרויות, הסבר, רמה, קטע, ובלי שאלות כמעט זהות באותו נושא (28/12/2026)
r = subprocess.run(['node', 'tools/bank_check.cjs'], capture_output=True, text=True)
if r.returncode: fail('שאלות כתובות: ' + '\n   '.join((r.stdout + r.stderr).splitlines()[:20]))
else: print(r.stdout.strip())
if '--base' in sys.argv:
    base = sys.argv[sys.argv.index('--base') + 1]
    changed = subprocess.run(['git', 'diff', '--name-only', base, '--'], capture_output=True, text=True).stdout.split()
    for sw in glob.glob('*/sw.js'):
        d = os.path.dirname(sw)
        if (f'{d}/index.html' in changed or any(c.startswith(f'{d}/data/') for c in changed)) and sw not in changed:
            fail(f'{d}/index.html השתנה אבל שם המטמון ב-{sw} לא עודכן — ילדים יישארו על הגרסה הישנה')

for w_ in warns: print('⚠', w_)
for f_ in fails: print('❌', f_)
# grade6-path/gen-*.js, vocab.json, gloss.json are built from the kits and the grade 6 hub
r = subprocess.run([sys.executable, 'tools/build_path6.py', '--check'], capture_output=True, text=True)
if r.returncode: fail('grade6-path: ' + (r.stderr.strip().splitlines() or ['?'])[-1] + ' — להריץ python3 tools/build_path6.py')

print(f'\n{len(PAGES)} דפים נבדקו · {len(fails)} כשלים · {len(warns)} אזהרות')
sys.exit(1 if fails else 0)
