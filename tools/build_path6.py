#!/usr/bin/env python3
"""בונה את grade6-path/gen-*.js מתוך הקוד של הערכות (math-test-fractions, math-test-prep) ושל כיתה ו׳ (grade6-learning).
הערכות נשארות המקור היחיד לשאלות. להריץ אחרי כל שינוי במחוללי השאלות שלהן.
--check: רק בודק שהקבצים מעודכנים (נקרא מ-tools/check.py)."""
import re, os, sys, json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

def cut(path, start, end):
    s = open(path, encoding='utf-8').read()
    a = s.index(start); b = s.index(end, a)
    return s[a:b]

def once(s, a, b):
    if s.count(a) != 1: sys.exit(f'build_path6: ציפיתי למופע אחד, נמצאו {s.count(a)}: {a[:70]}')
    return s.replace(a, b)

HEAD = '/* נוצר אוטומטית מ-%s על ידי tools/build_path6.py. לא לערוך כאן. */\n'

def kit(src, name):
    js = cut(src, 'const TR_=globalThis.TR||', '\nconst BANK_N=' if name == 'FR' else '\nconst BANKS={};')
    if name == 'PREP': js = js[:js.index('\nfunction buildBank(')]
    js = re.sub(r'\n/\* =+ READ-ALOUD.*?(?=\n/\* =+ (?!READ-ALOUD))', '\n', js, count=1, flags=re.S)
    if name == 'PREP':   # only the calculation part (B) is used: drop the drawings, geometry, stories and enrichment
        for t in ('ILLUSTRATIONS', 'GEOMETRY SVG HELPERS', 'PART A', 'PART C', 'PART D'):
            js, n = re.subn(r'\n/\* =+ ' + t + r'.*?(?=\n/\* =+ [A-Z])', '\n', js, count=1, flags=re.S)
            if n != 1: sys.exit('build_path6: לא נמצא החלק ' + t)
        i = js.index('/* ================= TOPIC REGISTRY'); head, reg = js[:i], js[i:]
        gone = sorted(g for g in set(re.findall(r'\b(?:gen|bankDraw):\s*(\w+)', reg)) if not re.search(r'function ' + g + r'\b', head))
        js = head + ''.join('const %s=null;' % g for g in gone) + '\n' + reg
    return HEAD % src + 'window.P6_' + name + '=(function(){\n"use strict";\n' + js + '\nreturn {TOPICS:TOPICS,HINTS:TOPIC_HINTS,srand:srand,fix:fixMath};\n})();\n'

def hub():
    src = 'grade6-learning/index.html'
    js = cut(src, 'function tr(he,en){if(window.LH)', '\n// ================= booklets / page-range / cumulative')
    js = 'var tr=TR.tr;' + js[js.index('\n'):]
    return HEAD % src + 'window.P6_HUB=(function(){\n' + js + '\nreturn {defs:TOPIC_DEFS.concat(TOPICS17,TOPICS18),html:mathHtml};\n})();\n'

out = {'grade6-path/gen-fr.js': kit('math-test-fractions/index.html', 'FR'), 'grade6-path/gen-prep.js': kit('math-test-prep/index.html', 'PREP'), 'grade6-path/gen-hub.js': hub()}

# vocabulary and word glossary: joined from the same three sources (+ grade6-path/gloss-extra.json for the new texts)
load = lambda p: json.load(open(p, encoding='utf-8'))
V = {k: load(k + '/' + p) for k, p in {'math-test-fractions': 'vocab.json', 'math-test-prep': 'vocab.json', 'grade6-learning': 'vocab/math.json'}.items()}
FROM = {'d1': 'b7', 'd2': 'b8', 'd3': 's17decmul', 'd4': 's17decmul', 'd5': 's17decdiv', 'p1': 'percent', 'p2': 'percent', 'p3': 'percent', 'p4': 's17pctadv', 'r1': 's18ratio', 'r2': 's18scale', 'r3': 's18avg'}
topics = {k: v for k, v in V['math-test-fractions']['topics'].items() if k != 'w3'}
for k, v in FROM.items(): topics[k] = (V['math-test-prep'] if v[0] == 'b' else V['grade6-learning'])['topics'][v]
words = {}
for p in ('grade6-learning/gloss/math.json', 'math-test-prep/gloss.json', 'math-test-fractions/gloss.json', 'grade6-path/gloss-extra.json'): words.update(load(p)['words'])
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
out['grade6-path/vocab.json'] = dump({'subject': 'math', 'topics': topics})
out['grade6-path/gloss.json'] = dump({'subject': 'math', 'words': words})
bad = []
for f, s in out.items():
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
    if old != s:
        bad.append(f)
        if '--check' not in sys.argv: open(f, 'w', encoding='utf-8').write(s); print('עודכן', f, len(s))
if '--check' in sys.argv and bad: sys.exit('לא מעודכן: ' + ', '.join(bad))
