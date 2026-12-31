#!/usr/bin/env python3
"""הקלטות מוכנות מראש להקראה בעברית, בקול מאיה (28/12/2026). netanel בחר את הקול.

מה: כל משפט קבוע שהאתר מקריא -> shared/voice/<טביעת אצבע>.mp3. הדף מחשב את אותה טביעה (shared/voice.js) ומנגן, רק בלחיצה.
איך: המנוע (BlueV3) מתעלם מהניקוד ומנחש, ולכן טועה ("חומר" כמו "חמר"). niqqud.py מתרגם את הניקוד להגייה, והמנוע מקבל הגייה ולא אותיות.
     מילה בלי ניקוד: הניחוש של המנוע, אלא אם היא ב-WORDS.
הרצה: python tools/voice/make.py <תיקיית המודל> [list | say "טקסט" קובץ.wav]
     רק מה שחסר נוצר. משפט שהשתנה מקבל טביעה חדשה, וההקלטה הישנה נמחקת עם prune.
התקנה: pip install blue-onnx==3.1.0 soundfile, והמודל notmax123/BlueV3-onnx מ-Hugging Face. רישיונות וקרדיט: shared/voice/CREDITS.md
בדיקה: tools/voice/verify.py מקשיב לכל קובץ ומשווה להגייה."""
import collections, glob, json, os, re, subprocess, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = os.path.join(ROOT, 'shared', 'voice'); sys.path.insert(0, HERE)
import niqqud as nq

LET = dict(zip('אבגדהוזחטיכלמנסעפצקרשתךםןףץ', 'ʔˈalef|bˈet|ɡˈimel|dˈalet|hˈej|vˈav|zˈajin|χˈet|tˈet|jˈud|kˈaf|lˈamed|mˈem|nˈun|sˈameχ|ʔˈajin|pˈej|tsˈadik|kˈuf|ʁˈejʃ|ʃˈin|tˈav|χˈaf sofˈit|mˈem sofˈit|nˈun sofˈit|fˈej sofˈit|tsˈadik sofˈit'.split('|')))
WORDS = {'לָמֶד': 'lˈamed', 'אָלֶף': 'ʔˈalef', 'דָּלֶת': 'dˈalet', 'סָמֶךְ': 'sˈameχ', 'קוֹף': 'kˈuf', 'צָדִי': 'tsˈadi', 'רֵישׁ': 'ʁˈejʃ', 'הֵא': 'hˈej', 'פֵּא': 'pˈej', 'שׂ': 'sˈin', 'שׁ': 'ʃˈin', 'כּ': 'kˈaf', 'בּ': 'bˈet', 'פּ': 'pˈej', 'וּ': 'ʃuʁˈuk', 'ה׳': 'haʃˈem', 'הוּא': 'hˈu', 'רוּת': 'ʁˈut', 'אֵילוּ': 'ʔˈejlu', 'אֵלּוּ': 'ʔˈelu', 'לַצֹּרֶךְ': 'latsˈoʁeχ', 'של': 'ʃˈel', 'עקדת': 'ʔakedˈat', 'המכפלה': 'hamaχpelˈa', 'אֶת': 'ʔˈet', 'כָּל': 'kˈol'}
# כיתה א׳: ההוראות שם בלי ניקוד, ולכן ההגייה של המילים שהמנוע טועה בהן כתובה כאן
G1 = dict(x.split('=') for x in 'בסל=besˈal|בחרי=bχaʁˈi|ובחרי=uvχaʁˈi|במסגרת=bamisɡˈeʁet|בני=bnˈi|ובני=uvnˈi|האצבע=haʔˈetsba|הצפרדע=hatsfaʁdˈeʔa|וספרי=vesifʁˈi|כתבי=kitvˈi|לגדול=laɡadˈol|עשר=ʔˈeseʁ|עשרה=ʔesʁˈe|עשרות=ʔasaʁˈot|קפצי=kiftsˈi|קראי=kiʁʔˈi|שבע=ʃˈeva|תשע=tˈeʃa|שלוש=ʃalˈoʃ|ארבע=ʔˈaʁba|שתים=ʃtˈejm|שימי=sˈimi|שמונה=ʃmˈone|ששמעת=ʃeʃamˈaʔt|שׁוּרוּק=ʃuʁˈuk|נוּן=nˈun|מנצפך=mantsepˈaχ|אחורה=ʔaχˈoʁa|איזה=ʔˈejze|איזו=ʔˈejzo|קודם=kˈodem|את=ʔˈet|כל=kˈol|לצליל=latslˈil|הגענו=hiɡˈanu|לתחנה=lataχanˈa|בוחרים=boχaʁˈim|מזכרת=mazkˈeʁet|לרכבת=laʁakˈevet|נסי=nasˈi|שוב=ʃˈuv|הכל=hakˈol|חזרה=χazaʁˈa|עברית=ʔivʁˈit|אנגלית=ʔanɡlˈit'.split('|'))
TEEN = {'שבע': 'ʃvˈa', 'תשע': 'tʃˈa', 'שלוש': 'ʃlˈoʃ', 'חמש': 'χamˈeʃ', 'שש': 'ʃˈeʃ', 'אחת': 'ʔaχˈat', 'ארבע': 'ʔaʁbˈa', 'שמונה': 'ʃmonˈe'}
NUM = 'ˈefes|ʔaχˈat|ʃtˈajim|ʃalˈoʃ|ʔaʁbˈa|χamˈeʃ|ʃˈeʃ|ʃˈeva|ʃmˈone|tˈeʃa|ʔˈeseʁ'.split('|')
TENS = {20: 'ʔesʁˈim', 30: 'ʃloʃˈim', 40: 'ʔaʁbaʔˈim', 50: 'χamiʃˈim', 60: 'ʃiʃˈim', 70: 'ʃivʔˈim', 80: 'ʃmonˈim', 90: 'tiʃʔˈim', 100: 'mˈeʔa'}
def num(n):
    if n <= 10: return NUM[n]
    if n < 20: return ['', 'ʔaχˈat', 'ʃtˈejm', 'ʃlˈoʃ', 'ʔaʁbˈa', 'χamˈeʃ', 'ʃˈeʃ', 'ʃvˈa', 'ʃmonˈe', 'tʃˈa'][n - 10] + ' ʔesʁˈe'
    if n < 100: return TENS[n] if n in TENS else TENS[n // 10 * 10] + ' ve' + NUM[n % 10]
    if n < 1000:
        h, r = divmod(n, 100); H = TENS[100] if h == 1 else 'matˈajim' if h == 2 else ['', '', '', 'ʃlˈoʃ', 'ʔaʁbˈa', 'χamˈeʃ', 'ʃˈeʃ', 'ʃvˈa', 'ʃmonˈe', 'tʃˈa'][h] + ' meʔˈot'
        return H if not r else H + (' ve' if r < 21 or r % 10 == 0 else ' ') + num(r)
    h, r = divmod(n, 1000); H = {1: 'ʔˈelef', 2: 'ʔalpˈajim'}.get(h) or num(h) + ' ʔˈelef'
    return H + (' ' + num(r) if r else '')

def clean(s):   # בדיוק כמו clean ב-shared/voice.js
    s = re.sub('<[^>]+>', ' ', str(s)); s = re.sub('_{2,}', ' ... ', s)
    s = re.sub('[\U0001F000-\U0001FAFF\u2600-\u27BF\u2190-\u21FF\uFE0F\u200D]', ' ', s); return re.sub(r'\s+', ' ', s).strip()
def key(s):     # cyrb53, כמו ב-shared/voice.js
    a, b, M = 0xdeadbeef, 0x41c6ce57, 0xffffffff
    for c in [int.from_bytes(s.encode('utf-16-le')[i:i + 2], 'little') for i in range(0, len(s.encode('utf-16-le')), 2)]: a = ((a ^ c) * 2654435761) & M; b = ((b ^ c) * 1597334677) & M
    a2 = ((a ^ (a >> 16)) * 2246822507) & M; a2 ^= ((b ^ (b >> 13)) * 3266489909) & M; b2 = ((b ^ (b >> 16)) * 2246822507) & M; b2 ^= ((a2 ^ (a2 >> 13)) * 3266489909) & M
    return ('%013x' % (4294967296 * (2097151 & b2) + a2))[-13:]

def texts():
    """כל מה שמוקלט: {טקסט: מאיפה}"""
    A = collections.OrderedDict()
    for f in ('hebrew', 'torah', 'science'):
        for t, d in json.load(open(os.path.join(ROOT, f'grade2-learning/data/data_{f}.json'), encoding='utf-8')).items():
            for q in d['questions']:
                for s in [q['q']] + q['opts']: A.setdefault(clean(s), 'g2:' + t)
            for c in d['learn']:
                A.setdefault(clean((c.get('t') or '') + '. ' + (c.get('b') or '')), 'g2:' + t)
                if c.get('check'):
                    for s in [c['check']['q']] + c['check']['opts']: A.setdefault(clean(s), 'g2:' + t)
    for s in open(os.path.join(HERE, 'grade1.txt'), encoding='utf-8'): A.setdefault(clean(s), 'g1')
    return A

TOK = re.compile("[\u05b0-\u05c7א-ת]+(?:[׳'](?![א-ת]))?|\\d+|[.,!?:;]+|\\S")
SIGN = {'.': 'nekudˈa', ',': 'psˈik', '?': 'simˈan ʃeʔelˈa', '!': 'simˈan kʁiʔˈa', ':': 'nekudotˈajim'}   # תשובה שהיא רק סימן פיסוק: קוראים את שמו
def ipa(s, g2p, g1=False):
    if s in SIGN: return SIGN[s] + '.'
    s = re.sub('\\S*_\\S*', ' ', s)                                      # מילה עם אות חסרה: קוראים רק את הרמז
    s = re.sub(' (?=[\u05b0-\u05bb])', '', s); s = re.sub('(?<=[א-ת]) (?=(?:וֹת?|וּ)(?:[ ,.]|$))', '', s)   # סיומת שמודגשת בכרטיס: מחברים למילה
    s = re.sub('(?<=[א-ת\u05b0-\u05c7])[״"](?=[א-ת])', '', s)            # ראשי תיבות: ט״ו
    s = unicodedata.normalize('NFC', re.sub('[־–—-]', ' ', re.sub('[\u0591-\u05af\u05bd\u05c0\u05c3]', '', s))); s = re.sub('["״“”()\\[\\]]', ' ', s)
    toks = TOK.findall(s); heb = [t for t in toks if re.match('[א-ת]', t)]; G = [w for w in re.sub('</?he>', '', g2p(' '.join(heb))).split() if re.search('[a-zʁχʃɡʔ]', w)] if heb else []
    out, k = [], 0; NW = {unicodedata.normalize('NFD', a): b for a, b in WORDS.items()}
    for i, t in enumerate(toks):
        if re.match('[א-ת]', t):
            guess = G[k] if len(G) == len(heb) else re.sub('</?he>', '', g2p(t)).strip(); k += 1; w = unicodedata.normalize('NFD', t)
            nxt = toks[i + 1] if i + 1 < len(toks) else ''
            if g1 and nxt == 'עשרה' and t in TEEN: p = TEEN[t]
            elif g1 and t in G1: p = G1[t]
            elif w in NW: p = NW[w]
            elif len(nq.letters(t)) == 1 and not re.search('[\u05b0-\u05bb]', t): p = LET[t[0]]
            elif not re.search('[\u05b0-\u05bc]', w): p = guess
            else:
                o = nq.conv(t); p = guess if nq.rx(o).match(guess.replace('ˈ', '')) else nq.own(t, o)
            out.append(p)
        elif t.isdigit(): out.append(num(int(t)))
        elif re.match('[.,!?:;]', t): out.append(t)
        else: raise ValueError(f'סימן לא מוכר {t!r} ב: {s}')
    r = ' '.join(out); r = re.sub(r' ([.,!?:;])', r'\1', r).replace('...', ', '); r = re.sub(r'[,:;]\s*(?=[,.?!])', '', r); r = re.sub(r'\s+', ' ', r).strip(' ,')
    return r if re.search('[.?!]$', r) else r + '.'

def parts(p):
    """רשימה של מילים בודדות (״אחת: דלת. הרבה״, ״ל, מ, ד״): המנוע בולע מילה כשהן ביחד, ולכן כל אחת מוקלטת לבד"""
    L = [x.strip() for x in re.split(r'[.,:;]', p) if x.strip()]
    return [x if re.search('[?!]$', x) else x + '.' for x in L] if len(L) > 1 and all(len(x.split()) == 1 for x in L) else [p]

def main():
    model, cmd = os.path.abspath(sys.argv[1]) + '/', (sys.argv[2:] or [''])[0]
    A = texts(); keys = {key(s): s for s in A}; assert len(keys) == len(A), 'שתי טביעות זהות'
    have = {os.path.basename(f)[:-4] for f in glob.glob(OUT + '/*.mp3')}
    if cmd == 'prune':
        for k in have - set(keys): os.remove(f'{OUT}/{k}.mp3')
        return print('נמחקו', len(have - set(keys)))
    import numpy as np; from blue_onnx import BlueTTS, load_voice_style
    t = BlueTTS(model + 'onnx', model + 'voices/noa.json'); st = load_voice_style([model + 'voices/maya.json']); g = t.tts.g2p.phonemize
    os.makedirs(OUT, exist_ok=True); R = {}; todo = [(k, s) for k, s in keys.items() if k not in have or cmd == 'list']
    if cmd == 'redo': bad = json.load(open(sys.argv[3])); todo = [(k, keys[k]) for k in bad]
    i, of = map(int, os.environ.get('SHARD', '0/1').split('/')); todo = todo[i::of]   # כמה תהליכים במקביל: SHARD=0/4
    for n, (k, s) in enumerate(todo):
        try: p = ipa(s, g, A[s] == 'g1')
        except ValueError as e: print('✗', e); continue
        R[k] = [s, p]
        if cmd == 'list': continue
        x = []
        for q in parts(p):
            y, sr = t.synthesize(q, lang='he', style=st, text_is_phonemes=True); y = np.asarray(y).reshape(-1)
            loud = np.where(np.abs(y) > .01)[0]; y = y[max(0, loud[0] - int(.03 * sr)):loud[-1] + int(.12 * sr)] if len(loud) else y
            x += [y, np.zeros(int(.28 * sr), y.dtype)]
        x = np.concatenate(x[:-1])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'dynaudnorm=p=0.9:m=8,alimiter=limit=0.9', '-ar', '24000', '-b:a', '32k', f'{OUT}/{k}.mp3'], input=x.astype('f4').tobytes(), check=True)
        if n % 200 == 0: print(n, '/', len(todo), flush=True)
    json.dump(R, open('/tmp/voice-ipa.json' if cmd == 'list' else f'/tmp/voice-made{i}.json', 'w'), ensure_ascii=False, indent=0); print('סיום', len(R))
if __name__ == '__main__': main()
