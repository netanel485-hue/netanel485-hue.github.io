#!/usr/bin/env python3
"""פיצול השאלות של מרכזי כיתות ב׳ עד ו׳ לקבצים נפרדים (15/11/2026).

למה: כל השאלות של כל המקצועות ישבו בתוך index.html (4.3MB בכיתה ו׳), ומסך הפתיחה חיכה לכולן.
עכשיו index.html מחזיק "שלד": לכל נושא רק id, emoji, name, desc, tips. השדות הכבדים
(questions, learn, passages) נמצאים ב-<hub>/data/<data_name>.json ונטענים ברקע מיד אחרי שמסך הפתיחה מוצג.

הרצה (מתוך שורש המאגר):
    python3 tools/split_data.py      (כל המרכזים, או שמות: grade6-learning grade2-learning)

הסקריפט אידמפוטנטי: אפשר להריץ אותו שוב אחרי עריכה.
  * אם index.html עדיין מחזיק נתונים מלאים (למשל אחרי שמישהו הדביק שאלות חדשות), הם מועברים לקבצים.
  * שינוי במנוע המשותף (shared/hub*.js, hub.css) מחייב הרצה: הסקריפט מעדכן את הגרסאות שלו בכל המרכזים.
  * עריכת שאלות נעשית ישירות ב-data/*.json. אחרי עריכה מריצים את הסקריפט שוב כדי לעדכן את
    מספרי הגרסה ב-index.html וב-sw.js (אחרת ילדים יישארו עם הגרסה הישנה במטמון).
"""
import hashlib, json, os, re, sys

HEAVY = ('questions', 'learn', 'passages')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEC = json.JSONDecoder()

LOADER = r'''<script id="hub-data-loader">
/* HUB-DATA (15/11/2026): השאלות נטענות ברקע מ-data/*.json אחרי שמסך הפתיחה מוצג. נוצר ע"י tools/split_data.py — לא לערוך ידנית.
   לחיצה על מקצוע מחכה רק לקובץ שלו, והוא עוקף את התור. לחיצה אחרת לפני שהכול מוכן נשמרת ומתבצעת כשהשאלות מוכנות. */
(function(){
  var FILES=__FILES__;
  /* G6-EN (23/12/2026): במצב אנגלית (localStorage g6lang=en) נטען data/en/<file> כשקיים */
  var EN=(function(){try{return localStorage.getItem('g6lang')==='en'}catch(e){return false}})();
  var ready=false,failed=false,pending=null,toast=null,got={},busy={},queue=[];
  window.hubDataReady=false;
  function show(msg){ try{ if(!toast){ toast=document.createElement('div'); toast.id='hubDataToast';
      toast.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#1E4634;color:#fff;padding:10px 18px;border-radius:999px;font:700 16px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.2);direction:rtl';
      document.body.appendChild(toast);} toast.textContent=msg; toast.hidden=false; }catch(e){} }
  function hide(){ if(toast) toast.hidden=true; }
  // לחיצה לפני שהשאלות מוכנות: שומרים אותה ומבצעים אחר כך. קישורים רגילים, שדות הקלדה ובחירת פרופיל לא נעצרים.
  document.addEventListener('click',function(e){
    if(ready) return;
    var el=e.target&&e.target.closest&&e.target.closest('button,[onclick],select,.h-scard,.h-tcard');
    if(!el||el.closest('a[href]')||el.closest('#hubProfiles,#hubProfilesBody,#g6LangBtn,.lh-ui')) return;
    var need=needs(el);
    if(need&&need.every(function(n){return got[n];})) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if(need) need.forEach(function(n){ var i=queue.indexOf(n); if(i>=0){ queue.splice(i,1); fetchOne(n); } });   // לא מחכה בתור, גם אם שני הקבצים שלפניו תקועים
    pending=el; show(failed?'📴 אין חיבור לאינטרנט, והשאלות עוד לא נשמרו במחשב':'⏳ רגע, טוענים את השאלות…');
  },true);
  // אילו קבצים הלחיצה צריכה: כרטיס מקצוע בדף הבית, או כל דבר בתוך מקצוע פתוח. null = צריך את כולם
  function files(sub){ return Object.keys(FILES).filter(function(n){ return sub.books.indexOf(FILES[n].get())>=0; }); }
  function needs(el){ try{
      var m=/^hubOpenSubject\('([^']+)'\)$/.exec(el.getAttribute('onclick')||'');
      if(m) return files(HUB_SUBJECTS.find(function(s){return s.id===m[1];}));
      if(hubNow()&&el.closest('#hubSubject,#hubLearn,#hubQuiz')) return files(hubNow());
    }catch(e){} return null; }
  function release(){ if(!pending) return; var n=needs(pending);
    if(ready||(n&&n.every(function(x){return got[x];}))){ var p=pending; pending=null; hide(); setTimeout(function(){ try{ p.click(); }catch(e){} },0); } }
  function merge(name,data){
    var tgt=FILES[name].get(); if(!tgt||!tgt.topics) return;
    if(data._book){ for(var bk in data._book) tgt[bk]=data._book[bk]; }
    tgt.topics.forEach(function(t){ var d=data[t.id]; if(d) for(var k in d) t[k]=d[k]; });
    var hid=FILES[name].hidden||[]; hid.forEach(function(t){ var d=data[t.id]; if(d) for(var k in d) t[k]=d[k]; });
  }
  function load(){
    failed=false;
    queue=Object.keys(FILES).filter(function(n){return !got[n]&&!busy[n];});
    next(); next();   // שני קבצים בכל פעם: כך מקצוע שנלחץ לא מחכה מאחורי כל האחרים
  }
  function next(){
    var n=queue.shift(); if(n) fetchOne(n);
  }
  function fetchOne(n){
    busy[n]=1;
    fetch('data/'+((EN&&FILES[n].en)||FILES[n].file)).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){
      merge(n,d); got[n]=1; delete busy[n];
      if(Object.keys(FILES).every(function(x){return got[x];})){ ready=true; window.hubDataReady=true; hide(); try{ window.dispatchEvent(new Event('hub-data-ready')); }catch(e){} }
      release(); next();
    }).catch(function(){ delete busy[n]; failed=true; if(pending) show('📴 אין חיבור לאינטרנט, והשאלות עוד לא נשמרו במחשב'); next(); });
  }
  window.addEventListener('online',function(){ if(!ready) load(); });
  if(document.readyState==='complete') setTimeout(load,0); else window.addEventListener('load',function(){ setTimeout(load,0); });
})();
</script>
'''


def find_data(s):
    """Yield (name, start, end, obj) for every `const DATA_X = {json}` block with topics."""
    for m in re.finditer(r'const\s+(DATA_[A-Z0-9_]+)\s*=\s*', s):
        try:
            obj, end = DEC.raw_decode(s, m.end())
        except ValueError:
            continue
        if isinstance(obj, dict) and isinstance(obj.get('topics'), list):
            yield m.group(1), m.end(), end, obj


def put(s, sid, block):
    """מחליף את הסקריפט במקומו. רק אם הוא עוד לא קיים, מוסיף לפני </body>: סקריפטים אחרים תלויים בסדר."""
    rx = re.compile(r'<script id="%s">.*?</script>\n' % sid, re.S)
    return rx.sub(lambda m: block, s, count=1) if rx.search(s) else s.replace('</body>', block + '</body>', 1)


def split(hub):
    p = os.path.join(ROOT, hub, 'index.html')
    s = open(p, encoding='utf-8').read()
    ddir = os.path.join(ROOT, hub, 'data')
    os.makedirs(ddir, exist_ok=True)
    blocks = list(find_data(s))
    files = {}
    en_files = {}
    out, pos = [], 0
    for name, a, b, obj in blocks:
        fn = os.path.join(ddir, name.lower() + '.json')
        heavy = {}
        if os.path.exists(fn):
            heavy = json.load(open(fn, encoding='utf-8'))
        for t in obj['topics']:
            h = {k: t.pop(k) for k in HEAVY if k in t}
            if h:  # data still inline (first run, or someone pasted new questions): it wins
                heavy[t['id']] = h
        heavy = {k: heavy[k] for k in sorted(heavy, key=lambda k: [t['id'] for t in obj['topics']].index(k) if k in [t['id'] for t in obj['topics']] else 1e9)}
        txt = json.dumps(heavy, ensure_ascii=False, separators=(',', ':'))
        open(fn, 'w', encoding='utf-8').write(txt)
        ver = hashlib.sha1(txt.encode()).hexdigest()[:8]
        files[name] = (name.lower() + '.json?v=' + ver)
        efn = os.path.join(ddir, 'en', name.lower() + '.json')
        if os.path.exists(efn):
            etxt = open(efn, encoding='utf-8').read()
            en_files[name] = 'en/' + name.lower() + '.json?v=' + hashlib.sha1(etxt.encode()).hexdigest()[:8]
        out.append(s[pos:a]); out.append(json.dumps(obj, ensure_ascii=False, separators=(',', ':'))); pos = b
    out.append(s[pos:])
    s = ''.join(out)
    # loader (replace previous copy)
    js_files = '{' + ','.join('%s:{file:%s,%sget:function(){try{return %s}catch(e){return null}}}' % (n, json.dumps(f), ('en:%s,' % json.dumps(en_files[n])) if n in en_files else '', n) for n, f in files.items()) + '}'
    loader = LOADER.replace('__FILES__', js_files)
    s = put(s, 'hub-data-loader', loader)
    # language layer (shared/lang.js): version the shared files and init with this hub's vocab + data
    extra = []
    for sh in ('lang.js', 'lang.css'):
        shp = os.path.join(ROOT, 'shared', sh)
        if os.path.exists(shp) and ('../shared/' + sh) in s:
            v = hashlib.sha1(open(shp, 'rb').read()).hexdigest()[:8]
            s = re.sub(r'\.\./shared/' + re.escape(sh) + r'(\?v=[0-9a-f]+)?"', '../shared/%s?v=%s"' % (sh, v), s)
            extra.append("'../shared/%s?v=%s'" % (sh, v))
    vdir = os.path.join(ROOT, hub, 'vocab')
    if '../shared/lang.js' in s:
        vocab = {}
        if os.path.isdir(vdir):
            for fn in sorted(os.listdir(vdir)):
                if fn.endswith('.json'):
                    vocab[fn[:-5]] = 'vocab/%s?v=%s' % (fn, hashlib.sha1(open(os.path.join(vdir, fn), 'rb').read()).hexdigest()[:8])
        data = {n[5:].lower(): {'he': 'data/' + files[n], 'en': 'data/' + en_files[n]} for n in en_files if n.startswith('DATA_')}
        gdir = os.path.join(ROOT, hub, 'gloss')
        gloss = {}
        if os.path.isdir(gdir):
            for fn in sorted(os.listdir(gdir)):
                if fn.endswith('.json'):
                    gloss[fn[:-5]] = 'gloss/%s?v=%s' % (fn, hashlib.sha1(open(os.path.join(gdir, fn), 'rb').read()).hexdigest()[:8])
        extra += ["'%s'" % v for v in gloss.values()]
        extra += ["'%s'" % v for v in vocab.values()]
        init = ('<script id="hub-lang-init">if(window.LH){LH.init(%s);'
                "[['hubTopicStars',0],['mathWrap .topicbar',1]].forEach(function(x){var e=document.querySelector('#'+x[0]);if(e&&!e.querySelector('.lh-words')&&!(e.nextElementSibling&&e.nextElementSibling.classList.contains('lh-words'))){if(x[1])e.appendChild(LH.wordsButton());else e.after(LH.wordsButton());}});}</script>\n") % json.dumps({'vocab': vocab, 'data': data, 'gloss': gloss}, separators=(',', ':'))
        s = put(s, 'hub-lang-init', init)
    # סיפורים אינטראקטיביים הכנה למבחן ומשחק הכיתה (story-*.js, tnufa*.js, nest.js, machine.js, paper.js בתיקיית המרכז): גרסה בדף, ושמירה לשימוש בלי אינטרנט
    for fn in sorted(set(re.findall(r'(?:story-[a-z0-9]+|nest|machine|paper|tnufa(?:-text)?)\.js(?=\?v=)', s))):
        v = hashlib.sha1(open(os.path.join(ROOT, hub, fn), 'rb').read()).hexdigest()[:8]
        s = re.sub(re.escape(fn) + r'\?v=[0-9a-f]+', '%s?v=%s' % (fn, v), s)
        extra.append("'%s?v=%s'" % (fn, v))
    # המנוע המשותף (shared/hub*.js, hub.css): גרסה בדף, ושמירה לשימוש בלי אינטרנט
    for fn in sorted(set(re.findall(r'\.\./shared/(?:hub[a-z-]*|voice)\.(?:js|css)', s))):
        v = hashlib.sha1(open(os.path.join(ROOT, hub, fn), 'rb').read()).hexdigest()[:8]
        s = re.sub(r'"' + re.escape(fn) + r'(\?v=[0-9a-f]+)?"', '"%s?v=%s"' % (fn, v), s)
        extra.append("'%s?v=%s'" % (fn, v))
    open(p, 'w', encoding='utf-8').write(s)
    # service worker: precache the data files, new cache name
    swp = os.path.join(ROOT, hub, 'sw.js')
    w = open(swp, encoding='utf-8').read()
    pre = ["'./'", "'index.html'", "'manifest.webmanifest'", "'icon.svg'"] + ["'data/%s'" % f for f in list(files.values()) + list(en_files.values())] + extra
    w = re.sub(r"c\.addAll\(\[[^\]]*\]", "c.addAll([" + ','.join(pre) + "]", w, count=1)
    prefix = re.search(r"const C='([a-z0-9]+-)", w).group(1)
    allh = hashlib.sha1((s + ''.join(files.values()) + ''.join(en_files.values()) + ''.join(extra)).encode()).hexdigest()[:8]
    w = re.sub(r"const C='[a-z0-9]+-[0-9a-f]+'", "const C='%s%s'" % (prefix, allh), w, count=1)
    open(swp, 'w', encoding='utf-8').write(w)
    return len(s.encode()), files


if __name__ == '__main__':
    for hub in sys.argv[1:] or ['grade6-learning', 'grade4-learning', 'grade2-learning', 'grade3-learning', 'grade5-learning']:
        size, files = split(hub)
        print(f'{hub}: index.html {size // 1024}KB, {len(files)} data files')
