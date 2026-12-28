#!/usr/bin/env python3
"""מעדכן את הגרסאות (?v=) של שכבת המשחק בכל הדפים: shared/play.js, play.css, play-en.js, ובתוך play.js הגרסה של hint.js, וגרסה אחת לקובצי הכוכב (planet-models.js, learn.js, learn-models.js, planet.js, bridge.js, cal.js, days.js, world.js, world.css).
להריץ אחרי כל שינוי באחד מהם. נשאר להעלות את site-N ב-sw.js, ואת שם המטמון ב-sw.js של כיתות ד׳ ו-ו׳."""
import glob, hashlib, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sha = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]
s = open('shared/play.js', encoding='utf-8').read()
w = hashlib.sha1(b''.join(open('shared/' + f, 'rb').read() for f in ('planet-models.js', 'learn.js', 'learn-models.js', 'planet.js', 'bridge.js', 'cal.js', 'season.js', 'days.js', 'world.js', 'world.css'))).hexdigest()[:8]
s = re.sub(r"WORLD_V = '\w+'", f"WORLD_V = '{w}'", s)
s = re.sub(r"HINT_V = '\w+'", f"HINT_V = '{sha('shared/hint.js')}'", s)
open('shared/play.js', 'w', encoding='utf-8').write(s)
v = {f: sha('shared/' + f) for f in ('play.js', 'play.css', 'play-en.js')}
for p in glob.glob('*/index.html') + glob.glob('*/*/index.html'):
    s = open(p, encoding='utf-8').read()
    t = re.sub(r'(shared/(play\.js|play\.css|play-en\.js))\?v=\w+', lambda m: m[1] + '?v=' + v[m[2]], s)
    if t != s: open(p, 'w', encoding='utf-8').write(t); print(p)
