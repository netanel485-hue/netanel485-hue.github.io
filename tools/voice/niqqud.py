# ניקוד -> IPA. מחזיר (ביטוי רגולרי למה שמותר, הגייה משלנו)
import re,unicodedata
SH,HS,HP,HQ,HI,TS,SE,PA,QA,HO,HOH,QU,DA,SIN,SHIN,QQ='ְ','ֱ','ֲ','ֳ','ִ','ֵ','ֶ','ַ','ָ','ֹ','ֺ','ֻ','ּ','ׂ','ׁ','ׇ'
V={HS:'e',HP:'a',HQ:'o',HI:'i',TS:'e',SE:'e',PA:'a',QA:'a',HO:'o',HOH:'o',QU:'u',QQ:'o'}
C={'א':'ʔ','ב':'v','ג':'ɡ','ד':'d','ה':'h','ו':'v','ז':'z','ח':'χ','ט':'t','י':'j','כ':'χ','ך':'χ','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'ʔ','פ':'f','ף':'f','צ':'ts','ץ':'ts','ק':'k','ר':'ʁ','ש':'ʃ','ת':'t'}
KQ=re.compile(r'^(ו|ה|ב|ל|כ|מ|ש)?[ְֱֲִֵֶַָּׁׂ]*(חָכְמ|אָזְנ|קָרְב[ָּ]|אָמְנ|צָהֳר|תָּכְנִ|שָׁרְש|עָצְמ|אָהֳל|גָּדְל|חָפְש|יָפְי|רָחְב|אָרְכ|אָכְל[ָ]ה|עָרְל|עָנְי|מָחֳר|קָדְק)')
def letters(w):
    w=unicodedata.normalize('NFD',w);w=re.sub('[\u0591-\u05af\u05bd\u05bf\u05c0\u05c3-\u05c6]','',w);L=[]
    for ch in w:
        if 'א'<=ch<='ת':L.append([ch,set()])
        elif L and '\u05b0'<=ch<='\u05c7':L[-1][1].add(ch)
    return L
def conv(w):
    """רשימת יחידות: ('c',אות) ('v',תנועה) ('s',) שווא"""
    L=letters(w);n=len(L);out=[];kam=bool(KQ.match(w)) or unicodedata.normalize('NFC',re.sub('[^א-ת]','',w)) in ('כל','בכל','לכל','וכל','מכל','שכל','הכל','שבכל') 
    i=0
    while i<n:
        c,m=L[i];v=[x for x in m if x in V];dag=DA in m;last=i==n-1;pv=out and out[-1][0]=='v'
        # אמות קריאה
        if c=='ו' and not v and SH not in m:
            if HO in m:pass
            if dag and not (pv) :out.append(('v','u'));i+=1;continue
        if c=='ו' and (HO in m or HOH in m) and not pv and i>0 and (out and out[-1][0]=='c' ) :out.append(('v','o'));i+=1;continue
        if c=='י' and not v and SH not in m and not dag and pv and not (i+1<n and L[i+1][0]=='ו' and DA in L[i+1][1] and not (L[i+1][1]-{DA})):
            p=out[-1][1]
            if last or L[i+1][0]!='י':
                if p in 'i':i+=1;continue
                if p=='e':
                    nx=L[i+1] if not last else None
                    # ֵי = ej/e
                    out.append(('j?',));i+=1;continue
                # ָיו
                if p=='a' and nx_is(L,i,'ו') and i+1==n-1 and not (L[i+1][1]-{DA}):out.append(('c','v'));i+=2;continue
                out.append(('c','j'));i+=1;continue
        nv=(not last) and L[i+1][0]=='ו' and not (L[i+1][1]-{DA,HO,HOH}) and bool(L[i+1][1])   # אחריה וּ או וֹ: היא עיצור
        if c=='א' and not v and SH not in m and not nv:i+=1;continue
        if c=='ה' and last and not dag and not v:i+=1;continue
        if last and c in 'חעה' and PA in m and out and i>0 and (c!='ה' or dag):   # פתח גנוב
            out.append(('v','a'))
            if c=='ח':out.append(('c','χ'))
            i+=1;continue
        p=C[c]
        if c=='ש':p='s' if SIN in m else 'ʃ'
        if dag and c in 'בכךפף':p={'ב':'b','כ':'k','ך':'k','פ':'p','ף':'p'}[c]
        out.append(('c',p,dag and pv))
        if SH in m:out.append(('s',))
        elif v:
            x=V[v[0]]
            if v[0]==QA and (kam and not any(o[0]=='v' and o[1]=='o' for o in out)) :x='o'
            # קמץ לפני חטף קמץ
            if v[0]==QA and i+1<n and HQ in L[i+1][1]:x='o'
            out.append(('v',x))
        elif not last and not (i+1<n and L[i+1][0]=='ו' and not (L[i+1][1]-{DA,HO,HOH}) and (DA in L[i+1][1] or HO in L[i+1][1] or HOH in L[i+1][1])) and not (c=='י' or c=='ו'):
            out.append(('x',))   # אות בלי ניקוד באמצע מילה
        i+=1
    return out
def nx_is(L,i,ch):return i+1<len(L) and L[i+1][0]==ch
def rx(o):
    r='';
    for k,u in enumerate(o):
        if u[0]=='c':
            r+={'ʔ':'ʔ?','h':'h?','v':'v'}.get(u[1],re.escape(u[1]))
        elif u[0]=='v':r+=u[1]
        elif u[0]=='s':r+='e?'
        elif u[0]=='j?':r+='j?'
        elif u[0]=='x':r+='[aeiou]?'
    return re.compile('^'+r+'$')
def own(w,o):
    # שווא: בתחילת מילה נשמע אחרי למנר"י ואותיות השימוש, ובאמצע אחרי שווא נח או בין שתי אותיות זהות
    s=[];nv=0
    for k,u in enumerate(o):
        if u[0]=='c':s.append(u[1])
        elif u[0] in 'vx':
            if u[0]=='v':s.append(u[1])
        elif u[0]=='s':
            c=o[k-1];first=k==1;nxt=o[k+1] if k+1<len(o) else None
            if not nxt:continue
            say=(first and (c[1] in ('l','m','n','ʁ','j','b','v','t','k','d') and not (c[1]=='k' and w[0]!='כ') and (c[1] in 'lmnʁjv' or nxt[1] in ('ʔ','h',c[1]) or w[0] in 'בכ'))) or (k>=4 and o[k-2][0]=='s') or nxt[1]==c[1]
            if say:s.append('e')
        elif u[0]=='j?':s.append('j' if k==len(o)-1 else '')
    p=''.join(s);vs=[m.start() for m in re.finditer('[aeiou]',p)]
    if not vs:return p
    b=re.sub('[^֐-ת]','',unicodedata.normalize('NFD',w));at=vs[-1]
    N=unicodedata.normalize('NFD',w);N=re.sub('[\u05bc\u05c1\u05c2]','',N);X='[א-ת]';G='[אהחער]'
    pen=[X+'?[ֵֶֹ]'+X+'ֶ'+X+'$','וֹ'+X+'ֶ'+X+'$','ַ'+G+'ַ'+X+'$','[ֶֹ]'+X+'ַ[חער]$','וֹ'+X+'ַ[חע]$'.replace('X','X') if 0 else 'ֹ'+G+'ַ'+X+'$','ַיִ'+X+'$','ְ(תִי|תָ|נוּ|נו)$','.{4,}(ֵי|ָ|ִי|וֹ)(נוּ|נו|הוּ|הו)$','^ה[ִ].*ִי'+X+'(ָה|וּ|ו)$']
    furt=len(o)>1 and re.search('ַ[חע]$|ַה$',N) and re.search('(וֹ|וּ|ו|ִי|ֹ|ֵ|ִ|ֻ)[חעה]ַ$|(וֹ|ו|ִי|ֹ|ֵ|ִ|ֻ)(ח|ע|ה)ַ$',N)
    if len(vs)>1 and (any(re.search(q,N) for q in pen) or re.search('(וֹ|ו|ִי|ֹ|ֵ|ִ|ֻ|ֵי)[חעה]ַ$',N)):at=vs[-2]
    # פתח גנוב
    return p[:at]+'ˈ'+p[at:]
