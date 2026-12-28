"""מדעים לכיתה ג׳, בלי ניקוד. python3 tools/content/g3_science.py ואז python3 tools/split_data.py
הנושאים לפי תוכנית הלימודים של משרד החינוך לכיתה ג׳ (חומרים ותערובות, בעירה, חשמל ובטיחות, צמחים, מחזורים בטבע,
האדם והסביבה, טכנולוגיה). מבנה השורות כמו ב-g2_science.py:
>סוג|תחילת השאלה|סוף השאלה|הסבר עם {x} ו-{a}     ואז     רמה|x|נכון|מסיח;מסיח;מסיח|הסבר (לא חובה)
>>סוג     ואז     רמה|שלושה ששייכים|מי שלא שייך|הסבר"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import Topic, rows
HERE = os.path.dirname(os.path.abspath(__file__))
TOPICS = {}


def topic(tid, text, cards=''):   # קריאה שנייה לאותו נושא מוסיפה לו שאלות
    t = TOPICS.setdefault(tid, Topic(tid))
    head, odd, n = None, False, 0
    for l in text.split('\n'):
        r = [x.strip() for x in l.split('|')]
        if not l.strip():
            continue
        if l.startswith('>>'):
            head, odd = [l[2:].strip()], True
        elif l.startswith('>'):   # בכותרת הרווחים חשובים
            head, odd = l[1:].split('|'), False
        elif odd:
            a = r[1].split(';')
            assert len(a) == 3, r
            shown = list(a)
            n += 1
            shown.insert(n % 4, r[2])
            t.q(int(r[0]), head[0], 'מה לא שייך: ' + ', '.join(shown) + '?', r[2], a, r[3] + '.')
        else:
            e = r[4] if len(r) > 4 else (head + [''] * 4)[3].replace('{x}', r[1]).replace('{a}', r[2])
            t.q(int(r[0]), head[0], head[1] + r[1] + head[2], r[2], r[3].split(';'), e + '.')
    for r in rows(cards):
        t.card(r[0], f'<p>{r[1]}</p>', r[2], r[3], r[4].split(';'))


for f in ('g3_science_a.py', 'g3_science_b.py', 'g3_science_c.py'):
    if os.path.exists(f'{HERE}/{f}'):
        exec(compile(open(f'{HERE}/{f}', encoding='utf-8').read(), f, 'exec'))
if __name__ == '__main__':
    out = {k: v.out() for k, v in TOPICS.items()}
    json.dump(out, open(HERE + '/../../grade3-learning/data/data_science.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k, v in out.items():
        n = v['questions']
        print(k, len(n), 'כפולות' if len({q['q'] for q in n}) < len(n) else '')
    print(sum(len(v['questions']) for v in out.values()))
