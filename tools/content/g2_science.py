"""מדעים לכיתה ב׳. python3 tools/content/g2_science.py ואז python3 tools/split_data.py
הנושאים לפי מסמך המיקוד של משרד החינוך (חומרים, מאפייני חיים, שיניים, סביבות, שמירה על הטבע, טכנולוגיה).
כל גוש פותח בשורה: >סוג|תחילת השאלה|סוף השאלה|הסבר עם {x} ו-{a}
ואז בכל שורה: רמה|x|נכון|מסיח;מסיח;מסיח|הסבר (לא חובה)
גוש יוצא דופן: >>סוג   ואז רמה|שלושה ששייכים|מי שלא שייך|הסבר"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import Topic, rows
HERE = os.path.dirname(os.path.abspath(__file__))
TOPICS = {}


def topic(tid, text, cards=''):   # קריאה שנייה לאותו נושא מוסיפה לו שאלות
    t = TOPICS.setdefault(tid, Topic(tid))
    head, odd, n = None, False, 0
    raw = {l.strip(): l.strip().split('|') for l in text.split('\n') if l.startswith('>')}   # בכותרת הרווחים חשובים
    for r in rows(text):
        if r[0].startswith('>>'):
            head, odd = [r[0][2:]], True
        elif r[0].startswith('>'):
            head, odd = next(v for k, v in raw.items() if [y.strip() for y in k.split('|')] == r), False
            head = [head[0][1:]] + head[1:]
        elif odd:
            a = r[1].split(';')
            assert len(a) == 3, r
            shown = list(a)
            n += 1
            shown.insert(n % 4, r[2])
            t.q(int(r[0]), head[0], 'מָה לֹא שַׁיָּךְ: ' + ', '.join(shown) + '?', r[2], a, r[3] + '.')
        else:
            e = r[4] if len(r) > 4 else (head + [''] * 4)[3].replace('{x}', r[1]).replace('{a}', r[2])
            t.q(int(r[0]), head[0], head[1] + r[1] + head[2], r[2], r[3].split(';'), e + '.')
    for r in rows(cards):
        t.card(r[0], f'<p>{r[1]}</p>', r[2], r[3], r[4].split(';'))


for f in ('g2_science_a.py', 'g2_science_a2.py', 'g2_science_b.py', 'g2_science_b2.py'):
    if os.path.exists(f'{HERE}/{f}'):
        exec(compile(open(f'{HERE}/{f}', encoding='utf-8').read(), f, 'exec'))
if __name__ == '__main__':
    out = {k: v.out() for k, v in TOPICS.items()}
    json.dump(out, open(HERE + '/../../grade2-learning/data/data_science.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k, v in out.items():
        n = v['questions']
        print(k, len(n), 'כפולות' if len({q['q'] for q in n}) < len(n) else '')
    print(sum(len(v['questions']) for v in out.values()))
