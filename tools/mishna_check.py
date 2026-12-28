#!/usr/bin/env python3
"""משווה כל ציטוט במשנה בתוכן של כיתות ד׳ ו־ו׳ לנוסח המשנה, ומדפיס ציטוטים דומים אבל לא זהים (27/12/2026).
נולד מ"על דאטפת אטפוף" ומציטוט שחיבר שתי משניות. הרצה: python3 tools/mishna_check.py (שניות, צריך רשת).
הנוסח: חבילת npm בשם mishna-text (נוסח ספריא). הבדלי כתיב מלא וחסר, ונוסחי סידור (איני / אין אני), מותרים: Claude מחליט.
--ci: נכשל רק על ציטוט דומה־ולא־זהה שעוד לא נבדק. מה שנבדק ואושר רשום ב-tools/mishna-ok.json (--ok רושם את כל מה שמודפס עכשיו)."""
import json, re, glob, io, os, sys, tarfile, urllib.request
from collections import defaultdict
from difflib import SequenceMatcher
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
get = lambda u: urllib.request.urlopen(u, timeout=60).read()
try: tar = tarfile.open(fileobj=io.BytesIO(get(json.loads(get('https://registry.npmjs.org/mishna-text/1.0.9'))['dist']['tarball'])))
except OSError as e:   # אין רשת או שהמאגר למטה: ב-GitHub לא חוסמים בגלל זה, רק אומרים שלא נבדק
    print('⚠ ציטוטי המשנה לא נבדקו: אין גישה לנוסח', e); sys.exit(0 if '--ci' in sys.argv else 1)
bare = lambda w: re.sub('[^א-ת]', '', w)
key = lambda w: (bare(w)[:1] + re.sub('[ויאה]', '', bare(w)[1:])).translate(str.maketrans('םןףךץ', 'מנפכצ'))
words = lambda s: [w for w in re.split(r'[\s־,.:;!?—–…-]+', s) if bare(w)]
M, idx = [], defaultdict(set)
for f in tar.getmembers():
    if not re.search(r'/data/[^/]+\.json$', f.name): continue
    d = json.load(tar.extractfile(f))
    if not isinstance(d, dict): continue
    for p in d.get('perakim', []):
        for m in p['mishnayot']:
            ws = words(re.sub('<[^>]+>', ' ', m['hebrew'])); M.append((f"{d['hebrewName']} {p['perek']}:{m['mishna']}", ws, [key(w) for w in ws]))
            for k in set(M[-1][2]): idx[k].add(len(M) - 1)
def strings(x):
    if isinstance(x, str): yield re.sub('<[^>]+>', ' ', x)
    elif isinstance(x, (dict, list)):
        for y in (x.values() if isinstance(x, dict) else x): yield from strings(y)
seen = {}
for f in glob.glob('grade*-learning/data/data_mishna.json') + glob.glob('grade*-learning/data/en/data_mishna.json'):
    for t, v in json.load(open(f, encoding='utf-8')).items():
        for part in ('questions', 'learn'):
            for i, q in enumerate(v.get(part) or []):
                for s in strings(q):
                    for m in re.finditer(r'["“״](?=[א-ת\u0591-\u05c7])([^"“”״]{12,220})["”״]', s):
                        k = tuple(key(w) for w in words(m[1]))
                        if len(k) >= 4: seen.setdefault(k, (f'{t} {part[0]}{i}', m[1]))
OK = 'tools/mishna-ok.json'; ok = set(json.load(open(OK, encoding='utf-8'))) if os.path.exists(OK) else set()
n, new = 0, []
for k, (where, quote) in seen.items():
    hits = defaultdict(int)
    for w in sorted(set(k)):
        if len(w) > 1 and len(idx[w]) < 400:
            for c in idx[w]: hits[c] += 1
    best = max(((SequenceMatcher(None, k, M[c][2][s:s + len(k)], False).ratio(), c, s) for c in sorted(hits, key=lambda c: (-hits[c], c))[:6] for s in range(max(1, len(M[c][2]) - len(k) + 1))), default=(0, 0, 0))
    if .6 <= best[0] < .8:
        n += 1; ref, ws, _ = M[best[1]]
        if quote in ok and '--ci' in sys.argv: continue
        new.append(quote); print(f"{where} | {quote} | {ref}: {' '.join(bare(w) for w in ws[max(0, best[2] - 1):best[2] + len(k) + 2])}")
print(f'{len(seen)} ציטוטים · {n} דומים אבל לא זהים')
if '--ok' in sys.argv: json.dump(sorted(set(new)), open(OK, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if '--ci' in sys.argv and new: sys.exit(1)
