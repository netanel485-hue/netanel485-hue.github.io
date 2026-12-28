#!/usr/bin/env python3
"""מעדכן את מספרי הגרסה (?v=) של קבצי השפה בכיתה א׳. להריץ אחרי כל שינוי ב-shared/lang.*, או ב-en / vocab / gloss של grade1-learning."""
import re, hashlib, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'grade1-learning'))
s = open('index.html', encoding='utf-8').read()
def ver(m):
    return m.group(1) + '?v=' + hashlib.sha1(open(m.group(1), 'rb').read()).hexdigest()[:8]
s = re.sub(r'((?:\.\./shared/lang|\.\./shared/play-en|\.\./shared/voice|en/g1|hands(?:-he)?|flow|train|vocab/\w+|gloss/\w+)\.(?:js|css|json))\?v=\w+', ver, s)
open('index.html', 'w', encoding='utf-8').write(s)
