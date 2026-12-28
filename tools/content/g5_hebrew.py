"""עברית לכיתה ה׳, בלי ניקוד (כתיב מלא). python3 tools/content/g5_hebrew.py ואז python3 tools/split_data.py
מבנה השורות מוסבר ב-g3_science.py. הבנת הנקרא ב-g5_hebrew_read.py."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from g3_science import topic, TOPICS
HERE = os.path.dirname(os.path.abspath(__file__))

if __name__ == '__main__':
    for f in ('g5_hebrew_a.py', 'g5_hebrew_b.py', 'g5_hebrew_read.py'):
        if os.path.exists(f'{HERE}/{f}'):
            exec(compile(open(f'{HERE}/{f}', encoding='utf-8').read(), f, 'exec'), {'topic': topic, 'TOPICS': TOPICS})
    out = {k: v.out() for k, v in TOPICS.items()}
    json.dump(out, open(HERE + '/../../grade5-learning/data/data_hebrew.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k, v in out.items():
        d = [q['q'] for q in v['questions']]
        print(k, len(d), [x for x in set(d) if d.count(x) > 1])
    print(sum(len(v['questions']) for v in out.values()))
