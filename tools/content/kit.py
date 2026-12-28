"""עזרים לכתיבת תוכן מנוקד למרכזים: טבלאות של מילים נכנסות, שאלות בפורמט של המרכז יוצאות.
הסדר של האפשרויות נקבע מהשאלה עצמה, ולכן הרצה חוזרת נותנת אותו קובץ. לא משנים נוסח של שאלה שכבר עלתה לאתר:
לפי הנוסח שלה נשמר מה הילד כבר ענה."""
import hashlib, random


class Topic:
    def __init__(self, tid):
        self.id, self.qs, self.learn = tid, [], []

    def q(self, lvl, typ, text, ans, wrong, exp, psg=None):
        rng = random.Random(hashlib.sha1((self.id + text).encode()).digest())
        ws = []
        for w in wrong:
            if w and w != ans and w not in ws:
                ws.append(w)
        assert len(ws) >= 3, (self.id, text, ans, wrong)
        opts = [ans] + ws[:3]
        rng.shuffle(opts)
        o = {'lvl': max(1, min(8, lvl)), 'type': typ, 'q': text, 'opts': opts, 'a': opts.index(ans), 'exp': exp}
        if psg:
            o['psg'] = psg
        self.qs.append(o)

    def card(self, title, body, q, ans, wrong):
        self.learn.append({'t': title, 'b': body, 'check': {'q': q, 'opts': [ans] + wrong, 'a': 0}})   # המרכז מערבב

    def out(self):
        qs = sorted(self.qs, key=lambda x: x['lvl'])
        for i, q in enumerate(qs):   # הרמה שנכתבה קובעת את הסדר, והרמות יוצאות שוות בגודלן: לפחות 10 שאלות בכל סבב
            q['lvl'] = i * 8 // len(qs) + 1
        for l in range(1, 9):   # בכל רמה התשובה הנכונה מתחלקת שווה בין ארבעת המקומות
            L = [q for q in qs if q['lvl'] == l]
            at = [i % 4 for i in range(len(L))]
            random.Random(self.id + str(l)).shuffle(at)
            for q, i in zip(L, at):
                o, a = q['opts'], q['a']
                o[a], o[i] = o[i], o[a]
                q['a'] = i
        return {'questions': qs, 'learn': self.learn}


def rows(s):
    """שורה = פריט, | מפריד בין העמודות."""
    return [[c.strip() for c in l.split('|')] for l in s.strip().split('\n') if l.strip()]

