#!/usr/bin/env python3
"""מעדכן בכל הדפים את מספר הגרסה של shared/cloud.js (?v=), כדי שאף מכשיר לא יישאר עם קובץ שמירה ישן."""
import glob, hashlib, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
v = hashlib.sha1(open('shared/cloud.js', 'rb').read()).hexdigest()[:8]
for p in glob.glob('*.html') + glob.glob('*/index.html') + glob.glob('*/*/index.html'):
    s = open(p, encoding='utf-8').read()
    t = re.sub(r'(<script type="module" src="(?:\.\./)*shared/cloud\.js)(?:\?v=\w+)?"', r'\1?v=' + v + '"', s)
    if t != s: open(p, 'w', encoding='utf-8').write(t); print('cloud', v, p)
