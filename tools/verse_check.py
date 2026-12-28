#!/usr/bin/env python3
"""ציטוטי תנ״ך מול הנוסח המלא (28/12/2026). עובר על כל טקסט במירכאות, ומדפיס ציטוט שדומה מאוד לפסוק אבל שונה ממנו.
הרצה: python3 tools/verse_check.py [קבצים]      בלי קבצים: תורה, נביא, תפילה והלכה בכיתות ד׳ ו־ו׳, ולוח השנה.
הנוסח: חבילת npm בשם morphhb (Westminster Leningrad Codex), יורדת פעם אחת לתיקייה זמנית. כתיב מלא וחסר נחשבים זהים.
הפלט הוא רשימה לקריאה ולא כישלון: יש בו גם משפטים שאינם פסוק, קיצורים ופרפרזות. בקריאה הראשונה תוקנו כ-75 ציטוטים.
שאלה שהציטוט השגוי הוא בנוסח שלה: dup על הישנה, והעותק המתוקן נכנס בסוף הנושא."""
import re,json,glob,sys,difflib,collections,os,subprocess,tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
TMP=os.path.join(tempfile.gettempdir(),'morphhb-text');W=TMP+'/package/wlc/'
if not os.path.isdir(W):
    os.makedirs(TMP,exist_ok=True);subprocess.run(['npm','pack','morphhb@2.0.2','--silent'],cwd=TMP,check=True,stdout=subprocess.DEVNULL)
    subprocess.run(['tar','xzf','morphhb-2.0.2.tgz','package/wlc'],cwd=TMP,check=True)
def sk(s):
    s=re.sub('[\u0591-\u05c7]','',s.replace('־',' '));s=re.sub("אלוק|אלק",'אלה',s);s=re.sub("(?<![א-ת])([ובלמכשה]?)[הד]['׳](?![א-ת])",r'\1יהוה',s).replace('יקוק','יהוה').replace('אדושם','יהוה');s=re.sub('[^א-ת]','',s);return re.sub('[ויא]','',s.translate(str.maketrans('ךםןףץ','כמנפצ')))
T={}
for f in sorted(glob.glob(W+'*.xml')):
    b=f.split('/')[-1][:-4]
    if b=='VerseMap':continue
    x=open(f,encoding='utf-8').read();out=[]
    for m in re.finditer(r'<verse osisID="([^"]+)">(.*?)</verse>',x,re.S):
        v=m[2];a=[];
        q=re.sub(r'<w [^>]*type="x-ketiv"[^>]*>.*?</w>','',v,flags=re.S); k=re.sub(r'<note.*?</note>','',v,flags=re.S)
        g=lambda s:sk(' '.join(re.findall(r'<w [^>]*>(.*?)</w>',s,re.S)).replace('/',''))
        out.append((m[1],g(k),g(q)))
    T[b]=out
ALL=[''.join(v[i] for v in V) for V in T.values() for i in (1,2)]
IDX=collections.defaultdict(set)
FL=[(v[0],v[1]) for V in T.values() for v in V]
for n,(r,s) in enumerate(FL):
    for i in range(len(s)-3):IDX[s[i:i+4]].add(n)
def near(k):
    c=collections.Counter()
    for i in range(len(k)-3):
        for n in IDX.get(k[i:i+4],()):c[n]+=1
    best=(0,'','')
    for n,_ in c.most_common(6):
        r,s=FL[n]; s2=s+(FL[n+1][1] if n+1<len(FL) else '')
        m=difflib.SequenceMatcher(None,k,s2,autojunk=False); bl=[b for b in m.get_matching_blocks() if b.size]
        t=sum(b.size for b in bl if b.size>1)/len(k)
        if bl:
            sp=bl[-1].b+bl[-1].size-bl[0].b; t=min(t,1.0)*min(1,len(k)*1.3/max(sp,1))
        if t>best[0]:best=(t,r,s)
    return best
seen=set()
def check(where,text):
    text=re.sub('<[^>]+>','',str(text))
    for q in re.findall(r'(?<![א-ת])["“״]([^"“”״]{7,}?)["”״](?![א-ת])',text):
        for part in re.split(r'\.{2,}|…|_+',q):
            k=sk(part)
            if len(k)<8 or k in seen:continue
            seen.add(k);st['n']+=1
            if any(k in a for a in ALL):st['ok']+=1;continue
            t,r,s=near(k)
            if t>=.72:print(f'{where} | {r} {t:.2f} | {part.strip()}')
            else:st['other']+=1
st=collections.Counter()
if __name__=='__main__':
    for f in sys.argv[1:] or [f'grade{g}-learning/data/data_{x}.json' for g,L in ((4,'torah navi tefilla halacha'),(6,'torah torah2 navi tefilla halacha')) for x in L.split()]+sorted(glob.glob('tools/content/moadim_*.txt')):
        if f.endswith('.txt'):
            t=''
            for ln in open(f,encoding='utf-8'):
                if ln[0]=='@':t=ln.strip()
                elif ln[0]in'Bbc':check(f.split('_')[-1][:-4]+t,ln.replace('|','\n'))
        else:
            D=json.load(open(f));n=f.split('/')[0][5:6]+f.split('data_')[-1][:-5]
            def w(o,p):
                if isinstance(o,dict):
                    for k,v in o.items():w(v,p if k in('q','opts','e','b','t','learn','questions') else p+'.'+str(k))
                elif isinstance(o,list):
                    for i,v in enumerate(o):w(v,p+(f'#{i}' if isinstance(v,dict) else ''))
                elif isinstance(o,str):check(p,o)
            w(D,n)
    print('ציטוטים:',st['n'],'· זהים לפסוק:',st['ok'],'· לא דומים לפסוק:',st['other'])
