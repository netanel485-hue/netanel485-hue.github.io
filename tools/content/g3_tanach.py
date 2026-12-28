"""תורה ונביא לכיתה ג׳: שמות ויהושע. python3 tools/content/g3_tanach.py [torah|navi] ואז python3 tools/split_data.py
השאלות בלי ניקוד (כיתה ג׳ קוראת כך), והפסוקים מנוקדים. הנוסח ב-shemot.txt וב-yehoshua.txt (כתב יד לנינגרד, דרך morphhb).
ציטוט נכתב כאן בלי ניקוד עם מקום הפסוק, והקוד שולף אותו מהנוסח: ציטוט שלא קיים בפסוק מפיל את ההרצה.
topic(מזהה, הדמויות, Q, S, C, W, O, כרטיסים, P), שורה לשאלה:
Q רמה|סוג|שאלה|נכון|מסיחים|הסבר|פסוק     S ציטוט: רמה|פסוק|מילים|מי אמר|למי (- כשאין)
C השלמה: רמה|פסוק|מילים, והחסרה בסוגריים מרובעים     W מילה: רמה|פסוק|מילה|פירוש
O סדר האירועים, מהראשון לאחרון     P מי זה: רמה|פסוק|מה עשה|מי"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Topic, rows
HERE = os.path.dirname(os.path.abspath(__file__))
MARK = re.compile('[\u0591-\u05bd\u05bf-\u05c7]')
BOOKS = {'torah': ('shemot.txt', ('g3_torah_a.py', 'g3_torah_b.py', 'g3_torah_c.py')), 'navi': ('yehoshua.txt', ('g3_navi_a.py', 'g3_navi_b.py', 'g3_navi_c.py'))}
TXT, TOPICS, ERR, CUR = {}, {}, [], ['']


def holy(w):
    """שם ה׳ לא נכתב במלואו, ובשאר השמות ק במקום ה."""
    b = MARK.sub('', w)
    if 'יהוה' in b:
        return re.sub('[\u0591-\u05c7]*'.join('יהוה') + '[\u0591-\u05c7]*', 'ה׳', w)
    m = re.fullmatch('([ובלהכמש]*)אלהי(ם|ך|כם|נו|הם|ו)?', b)
    if m:
        i = [k for k, c in enumerate(w) if c == 'ה'][1 if 'ה' in m.group(1) else 0]
        return w[:i] + 'ק' + w[i + 1:]
    return w

IDOLS = {'קום עשה לנו אלהים', 'אלהי נכר'}   # אלילים, לא שם ה׳


def quote(ref, plain):
    """המילים כמו שהן בפסוק, עם הניקוד."""
    words = [w for w in re.split('[ \u05be]', TXT[ref].replace('׃', '')) if w]
    bare, want = [MARK.sub('', w) for w in words], plain.split()
    for i in range(len(words) - len(want) + 1):
        if bare[i:i + len(want)] == want:
            return [w if plain in IDOLS else holy(w) for w in words[i:i + len(want)]]
    ERR.append(f'הציטוט לא נמצא: {ref} {plain} | {" ".join(bare)}')
    return want


def num(n):
    s = ' יכלמנסעפ'[n // 10].strip() + ' אבגדהוזחט'[n % 10].strip()
    s = {'יה': 'טו', 'יו': 'טז'}.get(s, s)
    return s + '׳' if len(s) == 1 else s[:-1] + '״' + s[-1]


assert [num(n) for n in (4, 15, 16, 20, 34, 40, 51)] == ['ד׳', 'ט״ו', 'ט״ז', 'כ׳', 'ל״ד', 'מ׳', 'נ״א']


def at(ref):
    assert ref in TXT, ref
    c, v = ref.split(':')
    if 'g3t' in CUR[0] and c == '20':   # מספרי הפסוקים בעשרת הדיברות שונים בין החומשים
        return '(פרק כ׳)'
    return f'({num(int(c))}, {num(int(v))})'


SHE = {'מרים', 'בת פרעה', 'ציפורה', 'יוכבד', 'רחב', 'עכסה'}
THEY = {'בני ישראל', 'המיילדות', 'החרטומים', 'השוטרים', 'הנוגשים', 'המצרים', 'בנות רעואל', 'המרגלים', 'הזקנים', 'הגבעונים', 'הנשיאים', 'הכוהנים', 'משה ואהרן', 'בני יוסף', 'עבדי פרעה', 'שני השבטים וחצי', 'אנשי יריחו', 'אנשי העי', 'שנים עשר האנשים', 'חמשת המלכים', 'בנות צלפחד', 'שבעת השבטים', 'הלוויים', 'אבות העולם'}
# מי ששייך לקבוצה לא מסיח של הקבוצה, ולהפך
GROUP = {'הנוגשים': {'השוטרים'}, 'משה ואהרן': {'משה', 'אהרן'}, 'בני ישראל': {'השוטרים', 'הזקנים', 'הנשיאים', 'הכוהנים', 'המרגלים', 'בני יוסף', 'שני השבטים וחצי', 'שבעת השבטים', 'הלוויים', 'בנות צלפחד', 'שנים עשר האנשים'}, 'המצרים': {'הנוגשים', 'החרטומים', 'עבדי פרעה', 'פרעה'}, 'עבדי פרעה': {'החרטומים', 'הנוגשים'}, 'הנשיאים': {'הזקנים'}}
# מסיחים קבועים כשאין בנושא די דמויות מאותו מין (אחרת התשובה מתגלה מן הפועל)
SPARE = ['מרים', 'ציפורה', 'יוכבד', 'המצרים', 'הזקנים', 'החרטומים', 'הנוגשים']


def close(a, b):
    return b in GROUP.get(a, ()) or a in GROUP.get(b, ())


def fit(a, pool):
    """שלושת המסיחים הראשונים, ואם התשובה בולטת באורכה מחליפים אחד מהם בארוך ביותר."""
    n = lambda x: len(re.sub('[\u05b0-\u05bd\u05bf-\u05c7]', '', x))
    pool = list(dict.fromkeys(pool))
    top, rest = pool[:3], pool[3:]
    if rest and n(a) > 1.25 * max(map(n, top)) and n(a) - max(map(n, top)) > 2:
        best = max(rest, key=n)
        if n(best) > max(map(n, top)):
            top[2] = best
    return top + [x for x in rest if x not in top]


def topic(tid, people, Q, S, C, W, O, cards, P):
    CUR[0], t = tid, TOPICS.setdefault(tid, Topic(tid))
    who = [x.strip() for x in people.split(',')]
    ok = lambda x: x in who or ERR.append(f'{tid}: {x} לא ברשימת הדמויות')
    for l, ty, q, a, w, e, ref in rows(Q):
        t.q(int(l), ty, q, a, w.split(';'), f'{e}. {at(ref)}')
    for l, ref, p, a, b in rows(S):
        ok(a), b == '-' or ok(b)
        s = ' '.join(quote(ref, p))
        say = 'אמרה' if a in SHE else 'אמרו' if a in THEY else 'אמר'
        pool = lambda x, k: [y for y in (who[(len(t.qs) + k + j) % len(who)] for j in range(len(who))) if y not in (x, a, b) and not close(x, y)]
        t.q(int(l), 'מי אמר למי', f'מי אמר: "{s}"?', a, fit(a, ([b] if b != '-' and not close(a, b) else []) + pool(a, 0)), f'{a} {say} את זה' + (f' אל {b}' if b != '-' else '') + f'. {at(ref)}')
        if b != '-':
            t.q(int(l) + 2, 'מי אמר למי', f'אל מי {say} {a}: "{s}"?', b, fit(b, pool(b, 1)), f'{a} {say} את זה אל {b}. {at(ref)}')
    cs = []
    for l, ref, p in rows(C):
        k = next(i for i, w in enumerate(p.split()) if w[0] == '[')
        cs.append((int(l), ref, quote(ref, p.replace('[', '').replace(']', '')), k))
    for i, (l, ref, full, k) in enumerate(cs):
        others = [cs[(i + j) % len(cs)] for j in range(1, len(cs))]
        t.q(l, 'השלמת פסוק', 'איזו מילה חסרה בפסוק? "' + ' '.join('___' if j == k else w for j, w in enumerate(full)) + '"', full[k], fit(full[k], [o[2][o[3]] for o in others]), f'"{" ".join(full)}". {at(ref)}')
    wl = [(int(l), ref, ' '.join(quote(ref, w)), m) for l, ref, w, m in rows(W)]
    for i, (l, ref, w, m) in enumerate(wl):
        o = [wl[(i + j) % len(wl)] for j in range(1, len(wl))]
        t.q(l, 'מילים בפסוק', f'מה פירוש המילים "{w}"?' if ' ' in w else f'מה פירוש המילה "{w}"?', m, fit(m, [x[3] for x in o]), f'{w}: {m}. {at(ref)}')
        t.q(l + 2, 'מילים בפסוק', f'איך כתוב בפסוק: {m}?', w, fit(w, [x[2] for x in o[1:] + o[:1]]), f'{w}: {m}. {at(ref)}')
    for i, (l, ref, act, a) in enumerate(rows(P)):
        ok(a)
        same = [x for x in who if x != a and x != 'ה׳' and not close(a, x) and (x in SHE, x in THEY) == (a in SHE, a in THEY)]
        same += [x for x in SPARE if len(same) < 4 and x not in same and x != a and not close(a, x) and (x in SHE, x in THEY) == (a in SHE, a in THEY)]
        same += [x for x in who if len(same) < 3 and x not in same and x not in (a, 'ה׳') and not close(a, x)]   # אין די דמויות מאותו מין
        t.q(int(l), 'מי זה', f'מי {act}?', a, fit(a, [same[(i * 2 + j) % len(same)] for j in range(len(same))]), f'{a} {act}. {at(ref)}')
    ev = [x[0] for x in rows(O)]
    n = len(ev)
    for i in range(n):
        if 3 <= i < n - 1:
            t.q(3 + i % 5, 'סדר הסיפור', f'מה קרה אחרי זה? {ev[i]}.', ev[i + 1], fit(ev[i + 1], [ev[(i * 3 + j) % i] for j in range(i)]), f'קודם {ev[i]}, ואחר כך {ev[i + 1]}.')
        if 0 < i < n - 3:
            t.q(4 + i % 5, 'סדר הסיפור', f'מה קרה לפני זה? {ev[i]}.', ev[i - 1], fit(ev[i - 1], [ev[i + 1 + (i + j) % (n - i - 1)] for j in range(n - i - 1)]), f'קודם {ev[i - 1]}, ואחר כך {ev[i]}.')
    for r in rows(cards):
        t.card(r[0], f'<p>{r[1]}</p>', r[2], r[3], r[4].split(';'))


def build(books, names, grade):
    """כותב data_<מקצוע>.json למרכז של הכיתה. משמש גם את g5_tanach.py."""
    for book in names or books:
        TXT.clear(), TOPICS.clear()
        src, parts = books[book]
        for l in open(f'{HERE}/{src}', encoding='utf-8'):
            r, v = l.rstrip('\n').split(' ', 1)
            TXT[r] = v
        for f in parts:
            if os.path.exists(f'{HERE}/{f}'):
                exec(compile(open(f'{HERE}/{f}', encoding='utf-8').read(), f, 'exec'), {'topic': topic})
        if ERR:
            raise SystemExit('\n'.join(ERR))
        out = {k: v.out() for k, v in TOPICS.items()}
        d = f'{HERE}/../../grade{grade}-learning/data'
        os.makedirs(d, exist_ok=True)
        json.dump(out, open(f'{d}/data_{book}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        for k, v in out.items():
            n = v['questions']
            print(k, len(n), 'כפולות' if len({q['q'] for q in n}) < len(n) else '')
        print(book, sum(len(v['questions']) for v in out.values()))


if __name__ == '__main__':
    build(BOOKS, sys.argv[1:], 3)
