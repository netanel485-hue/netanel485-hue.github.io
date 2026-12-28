#!/usr/bin/env python3
"""תוכן לוח השנה (פרשות ומועדים): moadim_*.txt → moadim/data/*.json. מריצים אחרי כל שינוי: python3 tools/content/moadim.py
הקובץ: "@ מזהה" (כמו ב-shared/season.js), A סיפור מנוקד לכיתות א׳–ב׳, B סיפור לכיתות ג׳–ו׳ (משפטים מופרדים ב-" / "),
ושורות "רמה | שאלה | תשובה | שלוש טעויות | הסבר". רמות: a מנוקד (א׳–ב׳, ובלי ניקוד ג׳–ד׳), b (ג׳–ו׳), c (ה׳–ו׳).
**שאלה חדשה רק בסוף הרמה שלה, ולא מוחקים:** ההתקדמות נשמרת לפי מקום השאלה (a0, b3).
a בלי ניקוד (n) נוצר לבד בכתיב מלא. מילה שיצאה לא נכון נכנסת ל-FIX. לראות את כל המילים: python3 tools/content/moadim.py words"""
import hashlib, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BOOKS = ['bereshit', 'shemot', 'vayikra', 'bamidbar', 'devarim', 'hagim']
NIK = re.compile('[\u0591-\u05bd\u05bf-\u05c7]')
FIX = dict(x.split('=') for x in '''
בִּקְשָׁה=ביקשה ורחמה=וריחמה יון=יוון מיון=מיוון שנים=שניים מושה=משה ומושה=ומשה כשמושה=כשמשה שלומה=שלמה אהרון=אהרן ואהרון=ואהרן יהושוע=יהושע יעקוב=יעקב נוח=נח אימא=אמא
חכמה=חוכמה חפשי=חופשי קדקודים=קודקודים אניה=אונייה עוגיה=עוגייה לחמניה=לחמנייה סופגניה=סופגנייה חנוכיה=חנוכייה
שקדיה=שקדייה לשקדיה=לשקדייה השרשים=השורשים זכרון=זיכרון גבורים=גיבורים בנין=בניין בבנין=בבניין סתו=סתיו פרות=פירות לפרות=לפירות
ופרורים=ופירורים חילים=חיילים לחרות=לחירות התקוה=התקווה מצוה=מצווה אחשורוש=אחשוורוש היתה=הייתה שהיתה=שהייתה
בתבה=בתיבה התבה=התיבה תבת=תיבת לציפרים=לציפורים דָּבָר=דבר שְׁתַּיִם=שתיים וּשְׁתַּיִם=ושתיים בֵּרֵךְ=בירך הפרוש=הפירוש מסוה=מסווה מסתים=מסתיים לקים=לקיים ירושלם=ירושלים
אבדה=אבידה לחיל=לחייל לדיג=לדייג דיגים=דייגים פרדה=פרידה ולקים=ולקיים לקים=לקיים להכנס=להיכנס שיכת=שייכת ושינים=ושיניים חוה=חווה וחוה=וחווה גאוה=גאווה ברוז=ברווז להשאר=להישאר האהל=האוהל לטיל=לטייל לתבה=לתיבה התבה=התיבה בבנית=בבניית ברעית=ברעיית מיכאן=מכאן ומיכאן=ומכאן ושלומה=ושלמה ליעקוב=ליעקב ליהושוע=ליהושע למושה=למשה שיהושוע=שיהושע ציפרים=ציפורים כהנים=כוהנים הכהנים=הכוהנים כהן=כוהן הכהן=הכוהן לכהן=לכוהן קרבן=קורבן הקרבנות=הקורבנות מלים=מילים מלה=מילה מהפרות=מהפירות השניה=השנייה לחפשי=לחופשי ניר=נייר עיף=עייף עיפות=עייפות מהתבה=מהתיבה תבה=תיבה שפתים=שפתיים הידים=הידיים אחרו=איחרו הדיגים=הדייגים החילים=החיילים לקרא=לקרוא למצא=למצוא מהאהל=מהאוהל ולויתנים=ולווייתנים מקוים=מקווים תקוה=תקווה אזני=אוזני
'''.split())

def male(w):
    """מילה מנוקדת ← כתיב מלא בלי ניקוד"""
    bare = NIK.sub('', w)
    if w in FIX: return FIX[w]
    if bare in FIX: return FIX[bare]
    cl = re.findall('[א-ת״׳\'"-][\u0591-\u05c7]*|.', w); out = ''
    for i, c in enumerate(cl):
        b, m = c[0], c[1:]; nx = cl[i + 1] if i + 1 < len(cl) else ' '; out += b
        if 'ֻ' in m: out += 'ו'
        elif 'ֹ' in m and b != 'ו' and not (nx[0] == 'ו' and len(nx) == 1) and nx[0] not in 'אה': out += 'ו'
        elif 'ִ' in m and 'ּ' in nx and nx[0] != 'י' and b != 'ה' and (i or b != 'מ'): out += 'י'
    return FIX.get(out, out)

def plain(s): return re.sub('[א-ת\u0591-\u05c7״׳]+', lambda m: male(m[0]), s)

def load(book):
    D, cur = {}, None
    for n, l in enumerate(open(os.path.join(ROOT, 'tools/content/moadim_%s.txt' % book), encoding='utf-8'), 1):
        l = l.strip()
        if not l: continue
        if l[0] == '@': cur = D[l[1:].strip()] = {'A': [], 'B': [], 'a': [], 'b': [], 'c': [], 'n': []}
        elif l[:2] in ('A ', 'B '): cur[l[0]] = [x.strip() for x in l[2:].split(' / ')]
        else:
            f = [x.strip() for x in l.split(' | ')]
            assert f[0] in ('a', 'b', 'c') and len(f) == 7 and all(f), '%s:%d %s' % (book, n, l)
            assert len(set(f[2:6])) == 4, '%s:%d אפשרות כפולה' % (book, n)
            cur[f[0]].append(f[1:])
            if f[0] == 'a': cur['n'].append([plain(x) for x in f[1:]])
    return D

sha = lambda p: hashlib.sha1(open(os.path.join(ROOT, p), 'rb').read()).hexdigest()[:8]

def sub(p, pat, f):
    p = os.path.join(ROOT, p); s = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8').write(re.sub(pat, f, s))

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'moadim/data'), exist_ok=True)
    for b in BOOKS:
        D = load(b)
        if 'words' in sys.argv:
            W = set()
            for t in D.values():
                for q in t['a']:
                    for s in q:
                        for w in re.findall('[א-ת\u0591-\u05c7״׳]+', s): W.add((male(w), '*' if male(w) != NIK.sub('', w) else ''))
            print(b, 'CHANGED', ' '.join(sorted(w for w, x in W if x))); print('SAME', ' '.join(sorted(w for w, x in W if not x))); continue
        with open(os.path.join(ROOT, 'moadim/data/%s.json' % b), 'w', encoding='utf-8') as f: json.dump(D, f, ensure_ascii=False, separators=(',', ':'))
        versions = globals().setdefault('V', {}); versions[b] = sha('moadim/data/%s.json' % b)
        print(b, len(D), 'נושאים', {k: sum(len(t[k]) for t in D.values()) for k in 'abc'})
    if 'words' not in sys.argv:   # גרסאות: הנתונים ב-moadim.js, והקבצים של הדף ב-index.html (play.js ו-cloud.js בסקריפטים שלהם)
        sub('moadim/moadim.js', r'VER = \{.*?\}', lambda m: 'VER = { ' + ', '.join("%s: '%s'" % x for x in V.items()) + ' }')
        sub('moadim/index.html', r'(?:\.\./shared/(?:cal|season)\.js|moadim\.(?:js|css))\?v=\w+', lambda m: m[0].split('?')[0] + '?v=' + sha(os.path.normpath('moadim/' + m[0].split('?')[0])))
