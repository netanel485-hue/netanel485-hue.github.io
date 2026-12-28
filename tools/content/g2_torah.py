"""תורה לכיתה ב׳: בראשית י״ח עד נ׳. python3 tools/content/g2_torah.py ואז python3 tools/split_data.py
הנוסח של הפסוקים ב-bereshit.txt (כתב יד לנינגרד, דרך morphhb). ציטוט נכתב כאן בלי ניקוד עם מקום הפסוק,
והקוד שולף אותו מהנוסח: ציטוט שלא קיים בפסוק מפיל את ההרצה. פרקים ל״ד ול״ח לא נכללים.
Q רמה|סוג|שאלה|נכון|מסיחים|הסבר|פסוק     S ציטוט: רמה|פסוק|מילים|מי אמר|למי     C השלמה: רמה|פסוק|מילים, והחסרה בסוגריים מרובעים
W מילה: רמה|פסוק|מילה|פירוש               O סדר האירועים, מהראשון לאחרון. "אחרי": כל המסיחים קרו לפני. "לפני": כולם קרו אחרי
P מי זה: רמה|פסוק|מה עשה|מי (המסיחים הם גברים מהסיפור, אז רק מה שעשה גבר אחד)"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import Topic, rows
HERE = os.path.dirname(os.path.abspath(__file__))
TXT = {}
for l in open(HERE + '/bereshit.txt', encoding='utf-8'):
    r, v = l.rstrip('\n').split(' ', 1)
    TXT[r] = v
MARK = re.compile('[\u0591-\u05c7]')


def holy(s):
    for a, b in (('יהוה', 'ה׳'), ('אלהים', 'אֱלֹקִים')):
        s = re.sub('[\u0591-\u05c7]*'.join(a) + '[\u0591-\u05c7]*', b, s)
    return s


def quote(ref, plain):
    """מחזיר את המילים כמו שהן בפסוק, עם הניקוד."""
    words = [w for w in re.split('[ \u05be]', TXT[ref].replace('׃', '').replace('׀', '')) if w]
    bare, want = [MARK.sub('', w) for w in words], plain.split()
    for i in range(len(words) - len(want) + 1):
        if bare[i:i + len(want)] == want:
            return [holy(w) for w in words[i:i + len(want)]]
    raise SystemExit(f'הציטוט לא נמצא: {ref} {plain} | {" ".join(bare)}')


def num(n):
    s = 'סנמלכי'[6 - n // 10] if n >= 10 else ''
    s += ' אבגדהוזחט'[n % 10].strip()
    s = {'יה': 'טו', 'יו': 'טז'}.get(s, s)
    return s + '׳' if len(s) == 1 else s[:-1] + '״' + s[-1]


assert [num(n) for n in (4, 15, 16, 20, 34, 50, 52, 67)] == ['ד׳', 'ט״ו', 'ט״ז', 'כ׳', 'ל״ד', 'נ׳', 'נ״ב', 'ס״ז']


def at(ref):
    c, v = ref.split(':')
    return f'({num(int(c))}, {num(int(v))})'


NAMES = {MARK.sub('', n): n for n in 'אַבְרָהָם שָׂרָה יִצְחָק הָגָר רִבְקָה לָבָן יַעֲקֹב עֵשָׂו רָחֵל לֵאָה יוֹסֵף רְאוּבֵן יְהוּדָה בִּנְיָמִין פַּרְעֹה יִשְׁמָעֵאל שִׁמְעוֹן לֵוִי דִּינָה אֶפְרַיִם מְנַשֶּׁה'.split()}
NAMES.update({'העבד': 'הָעֶבֶד', 'המלאך': 'הַמַּלְאָךְ', 'האורחים': 'הָאוֹרְחִים', 'ה': 'ה׳', 'לוט': 'לוֹט', 'פוטיפר': 'פּוֹטִיפַר', 'האחים': 'הָאַחִים', 'שרהמשקים': 'שַׂר הַמַּשְׁקִים', 'שרהאופים': 'שַׂר הָאוֹפִים', 'עפרון': 'עֶפְרוֹן', 'האיש': 'הָאִישׁ', 'אבימלך': 'אֲבִימֶלֶךְ', 'הנערים': 'הַנְּעָרִים', 'הרועים': 'הָרוֹעִים', 'בניחת': 'בְּנֵי חֵת', 'אשרעלביתו': 'הָאִישׁ שֶׁעַל בֵּית יוֹסֵף', 'רחלולאה': 'רָחֵל וְלֵאָה', 'המצרים': 'הַמִּצְרִים', 'בניו': 'בְּנֵי יַעֲקֹב'})
SHE, THEY = {'שרה', 'הגר', 'רבקה', 'רחל', 'לאה'}, {'האורחים', 'האחים', 'הנערים', 'הרועים', 'בניחת', 'רחלולאה', 'המצרים', 'בניו'}
TOPICS = {}
# מי ששייך לקבוצה לא מסיח של הקבוצה, ולהפך: ראובן הוא אחד מהאחים
BROS = {'ראובן', 'יהודה', 'שמעון', 'בנימין'}
GROUP = {'האחים': BROS | {'בניו'}, 'בניו': BROS | {'האחים', 'יוסף'}, 'בניחת': {'עפרון'}, 'רחלולאה': {'רחל', 'לאה'}}


def close(a, b):
    return b in GROUP.get(a, ()) or a in GROUP.get(b, ())



def topic(tid, people, Q, S, C, W, O, cards, P=''):
    t = TOPICS[tid] = Topic(tid)
    who = people.split()
    for i, (l, ty, q, a, w, e, ref) in enumerate(rows(Q)):
        t.q(int(l), ty, q, a, w.split(';'), f'{e}. {at(ref)}')
    for i, (l, ref, p, a, b) in enumerate(rows(S)):
        s = ' '.join(quote(ref, p))
        say = 'אָמְרָה' if a in SHE else 'אָמְרוּ' if a in THEY else 'אָמַר'
        pool = lambda x, k: [NAMES[y] for y in (who[(i * 2 + k + j) % len(who)] for j in range(len(who))) if y not in (x, a, b) and not close(x, y)]
        t.q(int(l), 'מי אמר למי', f'מִי אָמַר: "{s}"?', NAMES[a], ([NAMES[b]] if b != '-' and not close(a, b) else []) + pool(a, 0), f'{NAMES[a]} {say} אֶת זֶה' + (f' אֶל {NAMES[b]}' if b != '-' else '') + f'. {at(ref)}')
        if b != '-':
            t.q(int(l) + 2, 'מי אמר למי', f'אֶל מִי {say} {NAMES[a]}: "{s}"?', NAMES[b], pool(b, 1), f'{NAMES[a]} {say} אֶת זֶה אֶל {NAMES[b]}. {at(ref)}')
    cs = []
    for l, ref, p in rows(C):
        ws = p.split()
        k = next(i for i, w in enumerate(ws) if w[0] == '[')
        full = quote(ref, p.replace('[', '').replace(']', ''))
        cs.append((int(l), ref, full, k))
    for i, (l, ref, full, k) in enumerate(cs):
        others = [cs[(i + j) % len(cs)] for j in range(1, len(cs))]
        t.q(l, 'השלמת פסוק', 'אֵיזוֹ מִלָּה חֲסֵרָה בַּפָּסוּק? "' + ' '.join('___' if j == k else w for j, w in enumerate(full)) + '"', full[k], [o[2][o[3]] for o in others], f'"{" ".join(full)}". {at(ref)}')
    wl = [(int(l), ref, ' '.join(quote(ref, w)), m) for l, ref, w, m in rows(W)]
    for i, (l, ref, w, m) in enumerate(wl):
        o = [wl[(i + j) % len(wl)] for j in range(1, len(wl))]
        t.q(l, 'מילים בתורה', f'מָה פֵּרוּשׁ הַמִּלִּים "{w}"?' if ' ' in w else f'מָה פֵּרוּשׁ הַמִּלָּה "{w}"?', m, [x[3] for x in o], f'{w}: {m}. {at(ref)}')
        t.q(l + 2, 'מילים בתורה', f'אֵיךְ כָּתוּב בַּתּוֹרָה: {m}?', w, [x[2] for x in o[1:] + o[:1]], f'{w}: {m}. {at(ref)}')
    men = [x for x in who if x not in SHE and x not in THEY and x != 'ה']
    for i, (l, ref, act, a) in enumerate(rows(P)):
        t.q(int(l), 'מי זה', f'מִי {act}?', NAMES[a], [NAMES[men[(i * 2 + j) % len(men)]] for j in range(len(men)) if men[(i * 2 + j) % len(men)] != a], f'{NAMES[a]} {act}. {at(ref)}')
    ev = [x[0] for x in rows(O)]
    n = len(ev)
    for i in range(n):
        if i >= 3 and i < n - 1:
            t.q(3 + i % 5, 'סדר הסיפור', f'מָה קָרָה אַחֲרֵי זֶה? {ev[i]}.', ev[i + 1], [ev[(i * 3 + j) % i] for j in range(i)], f'קֹדֶם {ev[i]}, וְאַחַר כָּךְ {ev[i + 1]}.')
        if 0 < i < n - 3:
            t.q(4 + i % 5, 'סדר הסיפור', f'מָה קָרָה לִפְנֵי זֶה? {ev[i]}.', ev[i - 1], [ev[i + 1 + (i + j) % (n - i - 1)] for j in range(n - i - 1)], f'קֹדֶם {ev[i - 1]}, וְאַחַר כָּךְ {ev[i]}.')
    for r in rows(cards):
        t.card(r[0], f'<p>{r[1]}</p>', r[2], r[3], r[4].split(';'))


for f in ('g2_torah_a.py', 'g2_torah_b.py', 'g2_torah_c.py'):
    if os.path.exists(f'{HERE}/{f}'):
        exec(compile(open(f'{HERE}/{f}', encoding='utf-8').read(), f, 'exec'))
if __name__ == '__main__':
    out = {k: v.out() for k, v in TOPICS.items()}
    json.dump(out, open(HERE + '/../../grade2-learning/data/data_torah.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k, v in out.items():
        n = v['questions']
        print(k, len(n), 'כפולות' if len({q['q'] for q in n}) < len(n) else '')
    print(sum(len(v['questions']) for v in out.values()))
