/* נוצר אוטומטית מ-math-test-prep/index.html על ידי tools/build_path6.py. לא לערוך כאן. */
window.P6_PREP=(function(){
"use strict";
const TR_=globalThis.TR||{L:h=>h,tr:h=>h,e:x=>x,num:String,and:a=>a.join(" "),cap:s=>s,cnt:(x,w)=>x+" "+w,collect(){},attach:q=>q,keep(){},stale:()=>false};
const tr=TR_.tr, tL=TR_.L, eO=TR_.e, _and=TR_.and, _cap=TR_.cap, _cnt=TR_.cnt;
/* ================================================================
   ערכת חזרה למבחן מתמטיקה ו׳ — מאגר 150 שאלות לכל נושא
   ================================================================ */
const $ = id => document.getElementById(id);

/* ---------- seeded RNG (deterministic banks, identical every load) ---------- */
let _seed = 1;
function srand(s){ _seed = (s>>>0) || 1; }
function rand(){
  _seed |= 0; _seed = (_seed + 0x6D2B79F5) | 0;
  let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function rnd(a,b){ return a + Math.floor(rand()*(b-a+1)); }
function pick(arr){ return arr[Math.floor(rand()*arr.length)]; }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* ---------- question model ---------- */
/* ---------- bidi safety: wrap pure-math runs in LTR isolates so expressions
   never render reversed inside the RTL page. A run whose "=" chain does not
   evaluate equal is left untouched (it is Hebrew prose with numbers). ---------- */
const _mvC=new Map();
function _mathVal(t){ let v=_mvC.get(t); if(v===undefined){ v=_mathVal0(t); if(_mvC.size<20000) _mvC.set(t,v); } return v; }
function _mathVal0(t){
  t = t.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/,/g,"");
  t = t.replace(/²/g,"**2").replace(/³/g,"**3");
  if(!/^[\d\s+\-*/().%]+$/.test(t)) return null;
  try { const v = Function('"use strict";return('+t+")")(); return (typeof v==="number" && isFinite(v))? v : null; } catch(e){ return null; }
}
const _FM=/class="(m|frac)"/;
/* the formatted text needs its own Hebrew → English pair */
function fixMath(s){ const o=_fixMath(s); if(TR_.bi && typeof s==="string"){ const e=eO(s); if(e!==s) TR_.lazy(o,()=>_FM.test(e)&&!_FM.test(s)? e : _fixMath(e)); } return o; }
function _fixMath(s){
  if(typeof s!=="string" || !s || s.indexOf("<svg")>=0) return s;
  const atoms=[], vals=[];
  s = s.replace(/<span class="frac"><span class="top">(-?[\d,]+)<\/span><span class="bot">(-?[\d,]+)<\/span><\/span>|<span class="m">([^<]*)<\/span>/g,
    (mm, tn, td, mv)=>{ atoms.push(mm); vals.push(td!==undefined && td!==null ? parseFloat(tn.replace(/,/g,""))/parseFloat(td.replace(/,/g,"")) : parseFloat(String(mv).replace(/,/g,""))); return "\u0001"+(atoms.length-1)+"\u0002"; });
  const tags=[];
  s = s.replace(/<[^>]+>/g, mm=>{ tags.push(mm); return "\u0003"+String.fromCharCode(0xE000+tags.length-1)+"\u0004"; }); /* AUDIT 24.11: index as a non-digit so math wrapping cannot break it */
  const RUN = /[\d\u0001(\[_\u25a1\u2212-][\d\s+\-\u2212\u00d7\u00f7=<>\.,\/)\]\u00b2\u00b3%\u00b0_\u25a1\u0001\u0002\(\[]*/g;
  s = s.replace(RUN, run=>{
    let a=0, b=run.length;
    while(a<b && /\s/.test(run[a])) a++;
    while(b>a && /[\s+\-\u2212\u00d7\u00f7=<>\.,\/]/.test(run[b-1])) b--;
    if(b-a<1) return run;
    const core = run.slice(a,b);
    if(!/[\d\u0001]/.test(core)) return run;
    let ok = true;
    if(core.indexOf("=")>=0){
      const vs = core.split("=").map(p=> _mathVal(p.trim().replace(/\u0001(\d+)\u0002/g, (m,i)=>"("+(vals[+i]===undefined? "NaN" : vals[+i])+")")));
      if(vs.every(v=>v!==null)) ok = vs.every(v=>Math.abs(v-vs[0])<1e-9);
    }
    if(!ok) return run;
    return run.slice(0,a) + '<span class="m">' + core + '</span>' + run.slice(b);
  });
  s = s.replace(/(<span class="m">[^<]*)<\/span>(\s*=\s*\?)/g, "$1$2</span>"); /* the closing "= ?" stays inside the LTR isolate */
  s = s.replace(/\u0001(\d+)\u0002/g, (m,i)=>atoms[+i]);
  s = s.replace(/\u0003([\uE000-\uF8FF])\u0004/g, (m,ch)=>tags[ch.charCodeAt(0)-0xE000]);
  return s;
}

function Q(text, viz, opts, ans, why, meta, hint, steps){
  return { text: fixMath(text), viz: viz||"", opts: (opts||[]).map(o=>fixMath(o)), ans: fixMath(ans), why: fixMath(why), meta: meta||{}, hint: fixMath(hint||""), steps: steps? steps.map(x=>fixMath(x)) : null };
}
function fracHTML(n, d){
  if(d===1) return `<span class="m">${n}</span>`;
  return `<span class="frac"><span class="top">${n}</span><span class="bot">${d}</span></span>`;
}
function mixedHTML(w, n, d){
  if(n===0) return `<span class="m">${w}</span>`;
  if(w===0) return fracHTML(n,d);
  return `<span class="m">${w}</span>` + fracHTML(n,d);
}
function dispFrac(n, d){ const g=gcd(n,d); const nn=n/g, dd=d/g; return mixedHTML(Math.floor(nn/dd), nn%dd, dd); }
function fracStr(n, d){ const g=gcd(Math.abs(n), Math.abs(d)); const nn=n/g, dd=d/g; return dd===1? String(nn) : nn+"/"+dd; }
function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a||1; }
function fmtN(x){ return x.toLocaleString("en-US"); }
const YESNO = [tr("נכון",`True`),tr("לא נכון",`False`)];
const TOPT = { t:tr("נכון",`True`), f:tr("לא נכון",`False`) };
function makeOpts(correct, wrongs){
  const seen = new Set([correct]), pads = new Set(); const ws=[];
  for(const w of wrongs){ if(w!==correct && !seen.has(w)){ seen.add(w); ws.push(w); } if(ws.length>=3) break; }
  while(ws.length<3){ const pad = correct+"׳".repeat(ws.length+1); if(!seen.has(pad)){ seen.add(pad); ws.push(pad); pads.add(pad); } }
  return shuffle([correct, ...ws]).filter(o=>!pads.has(o));
}
function numOpts(ans, offs){
  const ws=[]; const seen=new Set([ans]);
  for(const o of offs){ const v=ans+o; if(o!==0 && !seen.has(v)){ seen.add(v); ws.push(fmtN(v)); } if(ws.length>=3) break; }
  return makeOpts(fmtN(ans), ws);
}
function fracOpts(n, d){
  const c=fracStr(n,d), cor=dispFrac(n,d);
  const cands=[[n+1,d],[n,d+1],[Math.max(1,n-1),d],[n+2,d],[n,d+2],[n+1,d+1],[n,d*2]];
  const seen=new Set([c]); const ws=[];
  for(const [cn,cd] of cands){ const k=fracStr(cn,cd); if(!seen.has(k)){ seen.add(k); ws.push(dispFrac(cn,cd)); if(ws.length>=3) break; } }
  return makeOpts(cor, ws);
}
function stripTags(s){ return String(s||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(); }
function normKey(q){
  /* uniqueness: question text + figure markup (SVG coordinates ARE the question) + answer */
  return stripTags(q.text)+" | "+String(q.viz||"").replace(/\s+/g," ")+" | "+String(q.ans||"").replace(/\s+/g," ");
}





/* ================= PART B — CALCULATION ================= */
/* ---- B1: order of operations ---- */
function genB1(L){
  const kind = rnd(1,5);
  let text, val, expr, steps;
  if(kind===1){
    const a=rnd(2,15), b=rnd(2,12), c=rnd(2,12), d=rnd(1,20);
    val=a*(b+c)-d; expr=`${a}*(${b}+${c})-${d}`; text=`${a} × (${b} + ${c}) − ${d} = ?`;
    steps=[tr(`קודם סוגריים: ${b} + ${c} = ${b+c}`,`Parentheses first: ${b} + ${c} = ${b+c}`), tr(`אחר כך כפל: ${a} × ${b+c} = ${a*(b+c)}`,`Then multiplication: ${a} × ${b+c} = ${a*(b+c)}`), tr(`לבסוף חיסור: ${a*(b+c)} − ${d} = ${val}`,`Finally subtraction: ${a*(b+c)} − ${d} = ${val}`)];
  } else if(kind===2){
    const a=rnd(2,9), b=rnd(2,12), c=rnd(2,12);
    val=a*a+b*c; expr=`${a}*${a}+${b}*${c}`; text=`${a}² + ${b} × ${c} = ?`;
    steps=[tr(`חזקה קודם: ${a}² = ${a} × ${a} = ${a*a}`,`The power first: ${a}² = ${a} × ${a} = ${a*a}`), tr(`כפל: ${b} × ${c} = ${b*c}`,`Multiplication: ${b} × ${c} = ${b*c}`), tr(`חיבור: ${a*a} + ${b*c} = ${val}`,`Addition: ${a*a} + ${b*c} = ${val}`)];
  } else if(kind===3){
    const a=rnd(2,12), b=rnd(2,12), c=rnd(2,12), d=rnd(2,12), e=rnd(1,30);
    val=a*b+c*d-e; expr=`${a}*${b}+${c}*${d}-${e}`; text=`${a} × ${b} + ${c} × ${d} − ${e} = ?`;
    steps=[tr(`כפל ראשון: ${a} × ${b} = ${a*b}`,`First multiplication: ${a} × ${b} = ${a*b}`), tr(`כפל שני: ${c} × ${d} = ${c*d}`,`Second multiplication: ${c} × ${d} = ${c*d}`), tr(`מחברים ומחסרים משמאל לימין: ${a*b} + ${c*d} − ${e} = ${val}`,`Add and subtract from left to right: ${a*b} + ${c*d} − ${e} = ${val}`)];
  } else if(kind===4){
    const b=rnd(2,9), q=rnd(3,15), a=b*q, c=rnd(2,12), d=rnd(2,12);
    val=q+c*d; expr=`${a}/${b}+${c}*${d}`; text=`${a} ÷ ${b} + ${c} × ${d} = ?`;
    steps=[tr(`חילוק: ${a} ÷ ${b} = ${q}`,`Division: ${a} ÷ ${b} = ${q}`), tr(`כפל: ${c} × ${d} = ${c*d}`,`Multiplication: ${c} × ${d} = ${c*d}`), tr(`חיבור: ${q} + ${c*d} = ${val}`,`Addition: ${q} + ${c*d} = ${val}`)];
  } else {
    const b=rnd(2,9), e=rnd(2,9), d=e*rnd(2,9), a=rnd(5,40), c=rnd(2,12);
    val=a+b*c-d/e; expr=`${a}+${b}*${c}-${d}/${e}`; text=`${a} + ${b} × ${c} − ${d} ÷ ${e} = ?`;
    steps=[tr(`כפל וחילוק לפני חיבור וחיסור: ${b} × ${c} = ${b*c}, ${d} ÷ ${e} = ${d/e}`,`Multiplication and division before addition and subtraction: ${b} × ${c} = ${b*c}, ${d} ÷ ${e} = ${d/e}`), tr(`התרגיל הופך ל: ${a} + ${b*c} − ${d/e}`,`The calculation becomes: ${a} + ${b*c} − ${d/e}`), tr(`משמאל לימין: ${a} + ${b*c} − ${d/e} = ${val}`,`From left to right: ${a} + ${b*c} − ${d/e} = ${val}`)];
  }
  return Q(text, "", numOpts(val,[1,-1,10,-10,2]), fmtN(val),
    tr(steps.join(" · "), steps.map(eO).join(" · ")), {type:"order", expr, val},
    tr("סדר הפעולות: סוגריים ← חזקות ← כפל וחילוק ← חיבור וחיסור. מתחילים מהסוגריים!",`The order of operations: parentheses → powers → multiplication and division → addition and subtraction. Start with the parentheses!`),
    steps);
}

/* ---- B2: missing number ---- */
function genB2(L){
  const kind = rnd(1,6);
  let text, x, steps, check;
  if(kind===1){ const a=rnd(3,15), b=rnd(3,15); x=a; text=`___ × ${b} = ${a*b}`;
    steps=[tr(`מחפשים מספר שכפול ${b} נותן ${a*b}`,`Look for a number that gives ${a*b} when multiplied by ${b}`), tr(`בודקים: ${a} × ${b} = ${a*b} ✓`,`Check: ${a} × ${b} = ${a*b} ✓`), tr(`המספר החסר הוא ${x}`,`The missing number is ${x}`)]; check=`${x} × ${b} = ${a*b}`; }
  else if(kind===2){ const b=rnd(2,9), q=rnd(3,15), a=b*q; x=a; text=`___ ÷ ${b} = ${q}`;
    steps=[tr(`הופכים את החילוק לכפל: ${q} × ${b}`,`Turn the division into multiplication: ${q} × ${b}`), `${q} × ${b} = ${a}`, tr(`המספר החסר הוא ${x}`,`The missing number is ${x}`)]; check=`${x} ÷ ${b} = ${q}`; }
  else if(kind===3){ let a=rnd(20,90), r=rnd(5,40); if(r>=a){ const _t=a; a=r+5; r=_t; } x=a-r; text=`${a} − ___ = ${r}`;
    steps=[tr(`המספר החסר הוא ההפרש בין ${a} ל־${r}`,`The missing number is the difference between ${a} and ${r}`), `${a} − ${r} = ${x}`, tr(`בדיקה: ${a} − ${x} = ${r} ✓`,`Check: ${a} − ${x} = ${r} ✓`)]; check=`${a} − ${x} = ${r}`; }
  else if(kind===4){ const b=rnd(2,12), q=rnd(2,12); x=q; text=`${b*q} ÷ ___ = ${b}`;
    steps=[tr(`המחולל הוא המספר שמחלק ל־${q} חלקים שווים`,`The missing divisor is the number that divides into ${q} equal parts`), `${b*q} ÷ ${q} = ${b} ✓`, tr(`המספר החסר הוא ${x}`,`The missing number is ${x}`)]; check=`${b*q} ÷ ${x} = ${b}`; }
  else if(kind===5){ const a=rnd(15,80), s=rnd(90,200); x=s-a; text=`___ + ${a} = ${s}`;
    steps=[tr(`מחסרים את הידוע מהסכום: ${s} − ${a}`,`Subtract the known number from the sum: ${s} − ${a}`), `${s} − ${a} = ${x}`, tr(`בדיקה: ${x} + ${a} = ${s} ✓`,`Check: ${x} + ${a} = ${s} ✓`)]; check=`${x} + ${a} = ${s}`; }
  else { const b=rnd(2,9), x0=rnd(2,12), c=rnd(1,20); x=x0; text=`___ × ${b} + ${c} = ${x0*b+c}`;
    steps=[tr(`קודם מורידים את ה־${c}: ${x0*b+c} − ${c} = ${x0*b}`,`First take away the ${c}: ${x0*b+c} − ${c} = ${x0*b}`), tr(`אחר כך מחלקים ב־${b}: ${x0*b} ÷ ${b} = ${x0}`,`Then divide by ${b}: ${x0*b} ÷ ${b} = ${x0}`), tr(`המספר החסר הוא ${x}`,`The missing number is ${x}`)]; check=`${x} × ${b} + ${c} = ${x0*b+c}`; }
  return Q(tr(`מהו המספר החסר? ${text}`,`What is the missing number? ${text}`), "",
    numOpts(x,[1,-1,2,-2,10]), fmtN(x),
    tr(`פתרון ובדיקה: ${check}.`,`Solution and check: ${check}.`), {type:"missing", x, check},
    tr("חושבים אחורה: איזו פעולה הפוכה מבטלת את הפעולה שבתרגיל? (כפל ↔ חילוק, חיבור ↔ חיסור)",`Think backwards: which opposite operation undoes the operation in the calculation? (multiplication ↔ division, addition ↔ subtraction)`),
    steps);
}

/* ---- B3: divisibility ---- */
function digitsOptions(correct, residueClass){
  /* wrongs must NOT satisfy the same divisibility condition */
  const ws=new Set();
  while(ws.size<3){ const d=rnd(0,9); if(d!==correct && (d%3)!==residueClass) ws.add(d); }
  return makeOpts(String(correct), [...ws].map(String));
}
function genB3(L){
  const kind = rnd(1,5);
  if(kind===1 || kind===2){ /* complete the units digit */
    const th=rnd(1,9), hu=rnd(0,9), te=rnd(0,9);
    const base3=(th+hu+te)%3;
    const target = kind===1 ? 3 : 5;
    if(target===3){
      const need=(3-base3)%3;
      const correct=pick([need, need+3, need+6].filter(d=>d<=9));
      const numTxt=`${th},${hu}${te}□`;
      return Q(tr(`איזו ספרה יכולה להיות בספרת האחדות של המספר ${numTxt} כדי שהוא יתחלק ב־3?`,`Which digit can be in the ones place of the number ${numTxt} so that it is divisible by 3?`), "",
        digitsOptions(correct, need), String(correct),
        tr(`מספר מתחלק ב־3 אם סכום ספרותיו מתחלק ב־3. סכום הספרות הידועות: ${th+hu+te}, ולכן ספרת האחדות צריכה להשלים לסכום שמתחלק ב־3 — למשל ${correct} (סכום ${th+hu+te+correct}).`,`A number is divisible by 3 if the sum of its digits is divisible by 3. The sum of the known digits is ${th+hu+te}, so the ones digit must complete it to a sum that is divisible by 3, for example ${correct} (sum ${th+hu+te+correct}).`),
        {type:"dig3", th,hu,te, correct},
        tr("כלל ה־3: סכום הספרות צריך להתחלק ב־3. חברו את הספרות הידועות וחשבו מה חסר.",`The rule for 3: the sum of the digits must be divisible by 3. Add the known digits and work out what is missing.`),
        [tr(`סכום הספרות הידועות: ${th} + ${hu} + ${te} = ${th+hu+te}`,`The sum of the known digits: ${th} + ${hu} + ${te} = ${th+hu+te}`), tr(`הסכום הכולל צריך להתחלק ב־3`,`The total sum must be divisible by 3`), tr(`עם הספרה ${correct}: הסכום הוא ${th+hu+te+correct} — ומתחלק ב־3 ✓`,`With the digit ${correct}: the sum is ${th+hu+te+correct}, and it is divisible by 3 ✓`)]);
    }
    const numTxt=`${th},${hu}${te}□`;
    /* divisible by 3 AND 5: units must be 5 (0 excluded so the digit is also ≡ need) */
    const need=(3-base3)%3;
    const correct = (5%3===need) ? 5 : null;
    if(correct===null) return genB3(L);
    return Q(tr(`איזו ספרה יכולה להיות בספרת האחדות של המספר ${numTxt} כדי שהוא יתחלק גם ב־3 וגם ב־5?`,`Which digit can be in the ones place of the number ${numTxt} so that it is divisible by both 3 and 5?`), "",
      digitsOptions(5, need), "5",
      tr(`כדי להתחלק ב־5 ספרת האחדות חייבת להיות 0 או 5. כאן 5 גם משלימה את סכום הספרות (${th+hu+te}+5=${th+hu+te+5}) למספר שמתחלק ב־3.`,`To be divisible by 5, the ones digit must be 0 or 5. Here 5 also completes the sum of the digits (${th+hu+te}+5=${th+hu+te+5}) to a number that is divisible by 3.`),
      {type:"dig35", th,hu,te, correct:5},
      tr("קודם כלל ה־5 (אחדות 0 או 5), ואז בודקים את כלל ה־3 על סכום הספרות.",`First the rule for 5 (ones digit 0 or 5), and then check the rule for 3 on the sum of the digits.`),
      [tr(`כלל ה־5: ספרת האחדות היא 0 או 5`,`The rule for 5: the ones digit is 0 or 5`), tr(`מנסים 5: סכום הספרות ${th+hu+te}+5 = ${th+hu+te+5} — מתחלק ב־3 ✓`,`Try 5: the sum of the digits is ${th+hu+te}+5 = ${th+hu+te+5}, divisible by 3 ✓`), tr(`לכן הספרה היא 5`,`So the digit is 5`)]);
  }
  if(kind===3 || kind===4){ /* which (not) divisible — numbers listed in the text */
    const k = pick([2,3,5,9,10]);
    const wantDiv = kind===3;
    let good, bads=new Set();
    do { good = rnd(12,400)*1; } while(good%k!==0);
    while(bads.size<3){ const n=rnd(12,400); if(n%k!==0) bads.add(n); }
    const all = shuffle([good, ...bads]);
    const listed = all.map(fmtN).join(", ");
    if(wantDiv){
      return Q(tr(`בין המספרים ${listed} — איזה מהם מתחלק ב־${k}?`,`Of the numbers ${listed}, which one is divisible by ${k}?`), "",
        makeOpts(fmtN(good), [...bads].map(fmtN)), fmtN(good),
        tr(`${fmtN(good)} מתחלק ב־${k} (${fmtN(good)} ÷ ${k} = ${fmtN(good/k)}), והאחרים לא.`,`${fmtN(good)} is divisible by ${k} (${fmtN(good)} ÷ ${k} = ${fmtN(good/k)}), and the others are not.`),
        {type:"whichDiv", k, good},
        k===3||k===9 ? tr(`כלל ה־${k}: בודקים את סכום הספרות של כל מספר.`,`The rule for ${k}: check the sum of the digits of each number.`) : tr(`בודקים כל מספר: האם החילוק ב־${k} יוצא שלם בלי שארית?`,`Check each number: does dividing by ${k} come out whole, with no remainder?`),
        [tr(`בודקים כל מספר לפי הכלל של ${k}`,`Check each number using the rule for ${k}`), tr(`${fmtN(good)} ÷ ${k} = ${fmtN(good/k)} — בלי שארית ✓`,`${fmtN(good)} ÷ ${k} = ${fmtN(good/k)}, no remainder ✓`), tr(`המספר הוא ${fmtN(good)}`,`The number is ${fmtN(good)}`)]);
    }
    let goodB, bads2=new Set();
    do { goodB=rnd(12,400); } while(goodB%k===0);
    while(bads2.size<3){ const n=rnd(12,400); if(n%k===0) bads2.add(n); }
    const all2 = shuffle([goodB, ...bads2]);
    const listed2 = all2.map(fmtN).join(", ");
    return Q(tr(`בין המספרים ${listed2} — איזה מהם אינו מתחלק ב־${k}?`,`Of the numbers ${listed2}, which one is not divisible by ${k}?`), "",
      makeOpts(fmtN(goodB), [...bads2].map(fmtN)), fmtN(goodB),
      tr(`${fmtN(goodB)} אינו מתחלק ב־${k} בלי שארית, וכל האחרים כן מתחלקים.`,`${fmtN(goodB)} is not divisible by ${k} without a remainder, and all the others are divisible.`),
      {type:"whichNotDiv", k, good:goodB},
      tr("מוצאים את שלושת המתחלקים — מי שנשאר הוא התשובה.",`Find the three that are divisible. The one that is left is the answer.`),
      [tr(`בודקים כל מספר לפי הכלל של ${k}`,`Check each number using the rule for ${k}`), tr(`שלושה מהמספרים מתחלקים ב־${k} בדיוק`,`Three of the numbers are exactly divisible by ${k}`), tr(`${fmtN(goodB)} משאיר שארית — הוא התשובה`,`${fmtN(goodB)} leaves a remainder, so it is the answer`)]);
  }
  /* kind 5: explanation */
  if(rnd(0,1)){
    const N = rnd(12,999)*10;
    const ans = tr("כי ספרת האחדות שלו היא 0",`Because its ones digit is 0`);
    return Q(tr(`המספר ${fmtN(N)} מתחלק ב־10, וגם ב־2 וב־5. למה?`,`The number ${fmtN(N)} is divisible by 10, and also by 2 and by 5. Why?`), "",
      makeOpts(ans, [tr("כי הוא מספר זוגי גדול",`Because it is a big even number`),tr("כי סכום ספרותיו מתחלק ב־10",`Because the sum of its digits is divisible by 10`),tr("כי הוא מסתיים בספרה זוגית",`Because it ends in an even digit`)]), ans,
      tr(`כל מספר שמסתיים ב־0 מתחלק ב־10, ולכן גם ב־2 וב־5 (כי 10 = 2 × 5).`,`Every number that ends in 0 is divisible by 10, and so also by 2 and by 5 (because 10 = 2 × 5).`),
      {type:"why10", N},
      tr("מסתכלים רק על ספרת האחדות — היא קובעת את ההתחלקות ב־2, ב־5 וב־10.",`Look only at the ones digit. It decides if a number is divisible by 2, by 5 and by 10.`),
      [tr(`ספרת האחדות של ${fmtN(N)} היא 0`,`The ones digit of ${fmtN(N)} is 0`),tr(`כל מספר שמסתיים ב־0 מתחלק ב־10`,`Every number that ends in 0 is divisible by 10`),tr(`ומכיוון ש־10 = 2 × 5, הוא מתחלק גם ב־2 וב־5`,`And because 10 = 2 × 5, it is also divisible by 2 and by 5`)]);
  }
  let N; do { N=rnd(102,999); } while(N%3!==0);
  const ds=String(N).split("").reduce((a,c)=>a+ +c,0);
  const ans = tr(`כי סכום ספרותיו (${ds}) מתחלק ב־3`,`Because the sum of its digits (${ds}) is divisible by 3`);
  return Q(tr(`למה המספר ${N} מתחלק ב־3?`,`Why is the number ${N} divisible by 3?`), "",
    makeOpts(ans, [tr("כי ספרת האחדות שלו מתחלקת ב־3",`Because its ones digit is divisible by 3`),tr("כי הוא מספר אי־זוגי",`Because it is an odd number`),tr("כי יש לו שלוש ספרות",`Because it has three digits`)]),
    ans, tr(`ההתחלקות ב־3 נקבעת לפי סכום הספרות: ${String(N).split("").join(" + ")} = ${ds}, ו־${ds} מתחלק ב־3.`,`Divisibility by 3 depends on the sum of the digits: ${String(N).split("").join(" + ")} = ${ds}, and ${ds} is divisible by 3.`),
    {type:"why3", N, ds},
    tr("לכלל ה־3 לא מסתכלים על ספרת האחדות — מחברים את כל הספרות.",`For the rule for 3, don't look at the ones digit. Add all the digits.`),
    [tr(`מחברים את ספרות המספר: ${String(N).split("").join(" + ")} = ${ds}`,`Add the digits of the number: ${String(N).split("").join(" + ")} = ${ds}`), tr(`${ds} ÷ 3 = ${ds/3} — מתחלק בלי שארית`,`${ds} ÷ 3 = ${ds/3}, no remainder`), tr(`לכן ${N} מתחלק ב־3`,`So ${N} is divisible by 3`)]);
}

/* ---- B4: estimation ---- */
function roundTo(x, p){ const f=10**p; return Math.round(x/f)*f; }
function genB4(L){
  const kind = rnd(1,4);
  if(kind===1){
    const mult=pick([20,30,40,50,60,70,80,90]);
    const a=mult+rnd(2,8), x=rnd(35,95);
    const rt=roundTo(x,1);
    const est=mult*rt;
    const lo=(mult-10)*(rt-10), hi=(mult+10)*(rt+10);
    const ans=tr(`בין ${fmtN(lo)} ל־${fmtN(hi)}`,`Between ${fmtN(lo)} and ${fmtN(hi)}`);
    const opts=new Set([ans]);
    const others=[tr(`בין ${fmtN(hi+500)} ל־${fmtN(hi+1500)}`,`Between ${fmtN(hi+500)} and ${fmtN(hi+1500)}`),tr(`בין ${fmtN(Math.max(100,lo-1500))} ל־${fmtN(Math.max(200,lo-500))}`,`Between ${fmtN(Math.max(100,lo-1500))} and ${fmtN(Math.max(200,lo-500))}`),tr(`בין ${fmtN(hi*2)} ל־${fmtN(hi*3)}`,`Between ${fmtN(hi*2)} and ${fmtN(hi*3)}`)];
    return Q(tr(`באומדן: ${a} × ${x} — באיזה טווח נמצאת התוצאה בערך?`,`Estimate: ${a} × ${x}. In which range is the result, approximately?`), "",
      makeOpts(ans, others.filter(o=>o!==ans)), ans,
      tr(`מעגלים: ${a} ≈ ${mult} ו־${x} ≈ ${roundTo(x,1)}. ${mult} × ${roundTo(x,1)} = ${fmtN(est)} — בתוך הטווח.`,`Round: ${a} ≈ ${mult} and ${x} ≈ ${roundTo(x,1)}. ${mult} × ${roundTo(x,1)} = ${fmtN(est)}, inside the range.`),
      {type:"estMult", val:a*x, est},
      tr("מעגלים כל מספר לעשרות הקרובות, ואז כופלים את המספרים המעוגלים.",`Round each number to the nearest ten, and then multiply the rounded numbers.`),
      [tr(`מעגלים: ${a} ≈ ${mult}, ו־${x} ≈ ${roundTo(x,1)}`,`Round: ${a} ≈ ${mult}, and ${x} ≈ ${roundTo(x,1)}`), tr(`כופלים: ${mult} × ${roundTo(x,1)} = ${fmtN(est)}`,`Multiply: ${mult} × ${roundTo(x,1)} = ${fmtN(est)}`), tr(`התוצאה האמיתית (${fmtN(a*x)}) נמצאת בטווח הזה ✓`,`The exact result (${fmtN(a*x)}) is in this range ✓`)]);
  }
  if(kind===2){
    let a=rnd(20000,99999), b=rnd(10000,89999);
    if(b>=a){ const t=a; a=b; b=t; }
    const est=roundTo(a,4)-roundTo(b,4);
    return Q(tr(`מהו בערך ההפרש ${fmtN(a)} − ${fmtN(b)}? (אומדן לעשרות־אלפים)`,`What is the difference ${fmtN(a)} − ${fmtN(b)}, approximately? (Estimate to the nearest ten thousand)`), "",
      numOpts(est,[10000,-10000,20000,-5000]), fmtN(est),
      tr(`מעגלים לעשרות־אלפים: ${fmtN(a)} ≈ ${fmtN(roundTo(a,4))} ו־${fmtN(b)} ≈ ${fmtN(roundTo(b,4))}. ההפרש בערך ${fmtN(est)} (המדויק: ${fmtN(a-b)}).`,`Round to the nearest ten thousand: ${fmtN(a)} ≈ ${fmtN(roundTo(a,4))} and ${fmtN(b)} ≈ ${fmtN(roundTo(b,4))}. The difference is about ${fmtN(est)} (exactly: ${fmtN(a-b)}).`),
      {type:"estSub", val:a-b, est},
      tr("מעגלים כל מספר לעשרות האלפים הקרובות (מסתכלים על ספרת האלפים), ואז מחסרים.",`Round each number to the nearest ten thousand (look at the thousands digit), and then subtract.`),
      [tr(`${fmtN(a)} ≈ ${fmtN(roundTo(a,4))} (לעשרות־אלפים)`,`${fmtN(a)} ≈ ${fmtN(roundTo(a,4))} (to the nearest ten thousand)`), `${fmtN(b)} ≈ ${fmtN(roundTo(b,4))}`, tr(`מחסרים: ${fmtN(roundTo(a,4))} − ${fmtN(roundTo(b,4))} = ${fmtN(est)}`,`Subtract: ${fmtN(roundTo(a,4))} − ${fmtN(roundTo(b,4))} = ${fmtN(est)}`)]);
  }
  if(kind===3){
    const a=rnd(20000,99999), b=rnd(10000,89999);
    const est=roundTo(a,4)+roundTo(b,4);
    return Q(tr(`מהו בערך הסכום ${fmtN(a)} + ${fmtN(b)}? (אומדן לעשרות־אלפים)`,`What is the sum ${fmtN(a)} + ${fmtN(b)}, approximately? (Estimate to the nearest ten thousand)`), "",
      numOpts(est,[10000,-10000,5000,-5000]), fmtN(est),
      tr(`מעגלים: ${fmtN(roundTo(a,4))} + ${fmtN(roundTo(b,4))} = ${fmtN(est)} (המדויק: ${fmtN(a+b)}).`,`Round: ${fmtN(roundTo(a,4))} + ${fmtN(roundTo(b,4))} = ${fmtN(est)} (exactly: ${fmtN(a+b)}).`),
      {type:"estAdd", val:a+b, est},
      tr("מעגלים כל מספר לעשרות האלפים הקרובות, ואז מחברים.",`Round each number to the nearest ten thousand, and then add.`),
      [`${fmtN(a)} ≈ ${fmtN(roundTo(a,4))}`, `${fmtN(b)} ≈ ${fmtN(roundTo(b,4))}`, tr(`מחברים: ${fmtN(roundTo(a,4))} + ${fmtN(roundTo(b,4))} = ${fmtN(est)}`,`Add: ${fmtN(roundTo(a,4))} + ${fmtN(roundTo(b,4))} = ${fmtN(est)}`)]);
  }
  const d=rnd(3,9); let R; do { R=rnd(1,9)*1000; } while(R%d!==0);
  const a=R+rnd(-450,450), est=R/d;
  return Q(tr(`מהו בערך המנה ${fmtN(a)} ÷ ${d}? (אומדן לאלפים)`,`What is the quotient ${fmtN(a)} ÷ ${d}, approximately? (Estimate to the nearest thousand)`), "",
    numOpts(est,[50,-50,100,-100]), fmtN(est),
    tr(`מעגלים את המחולק לאלפים: ${fmtN(a)} ≈ ${fmtN(R)}. ${fmtN(R)} ÷ ${d} = ${fmtN(est)} (המנה המדויקת בערך ${Math.floor(a/d)}).`,`Round the dividend to thousands: ${fmtN(a)} ≈ ${fmtN(R)}. ${fmtN(R)} ÷ ${d} = ${fmtN(est)} (the exact quotient is about ${Math.floor(a/d)}).`),
    {type:"estDiv", val:a/d, est},
    tr("מעגלים את המספר הגדול לאלפים — למספר שמתחלק יפה במחלק — ואז מחלקים.",`Round the big number to thousands, to a number that divides nicely by the divisor, and then divide.`),
    [tr(`${fmtN(a)} ≈ ${fmtN(R)} (מספר עגול שמתחלק ב־${d})`,`${fmtN(a)} ≈ ${fmtN(R)} (a round number that is divisible by ${d})`), `${fmtN(R)} ÷ ${d} = ${fmtN(est)}`, tr(`זהו האומדן ✓`,`This is the estimate ✓`)]);
}

/* ---- B5: four operations with whole numbers ---- */
function genB5(L){
  const kind = rnd(1,4);
  if(kind===1){
    const a=rnd(10000,999999), b=rnd(10000,999999);
    if(rnd(0,1)) return Q(tr(`חשבו: ${fmtN(a)} + ${fmtN(b)}`,`Calculate: ${fmtN(a)} + ${fmtN(b)}`), "", numOpts(a+b,[1000,-1000,10000,-100]), fmtN(a+b),
      tr(`${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}. מחברים עמודות: אחדות, עשרות, מאות... עם העברה.`,`${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}. Add column by column: ones, tens, hundreds... and carry when needed.`), {type:"add", val:a+b},
      tr("מחברים עמודה־עמודה מימין לשמאל, ולא שוכחים העברות.",`Add column by column from right to left, and don't forget to carry.`),
      [tr(`מיישרים את המספרים אחד מתחת לשני לפי ערך הספרות`,`Line up the numbers one under the other by place value`),tr(`מחברים מהאחדות שמאלה עם העברות`,`Add from the ones to the left, and carry when needed`),tr(`הסכום: ${fmtN(a+b)}`,`The sum: ${fmtN(a+b)}`)]);
    const hi=Math.max(a,b), lo=Math.min(a,b);
    return Q(tr(`חשבו: ${fmtN(hi)} − ${fmtN(lo)}`,`Calculate: ${fmtN(hi)} − ${fmtN(lo)}`), "", numOpts(hi-lo,[1000,-1000,10000,-100]), fmtN(hi-lo),
      tr(`${fmtN(hi)} − ${fmtN(lo)} = ${fmtN(hi-lo)}. מחסרים עמודות עם הלוואות במידת הצורך.`,`${fmtN(hi)} − ${fmtN(lo)} = ${fmtN(hi-lo)}. Subtract column by column and borrow when needed.`), {type:"sub", val:hi-lo},
      tr("מחסרים עמודה־עמודה; כשספרה למעלה קטנה מדי — לווים מהעמודה השמאלית.",`Subtract column by column. When the top digit is too small, borrow from the column on the left.`),
      [tr(`מחסרים מהאחדות שמאלה, עם הלוואות לפי הצורך`,`Subtract from the ones to the left, and borrow when needed`),tr(`בדיקה בחיבור: ${fmtN(hi-lo)} + ${fmtN(lo)} = ${fmtN(hi)}`,`Check by adding: ${fmtN(hi-lo)} + ${fmtN(lo)} = ${fmtN(hi)}`),tr(`ההפרש: ${fmtN(hi-lo)}`,`The difference: ${fmtN(hi-lo)}`)]);
  }
  if(kind===2){
    const a=rnd(102,999), b=rnd(12,29);
    const p1=a*(b%10), p2=a*Math.floor(b/10)*10;
    return Q(tr(`חשבו: ${a} × ${b}`,`Calculate: ${a} × ${b}`), "", numOpts(a*b,[a, -a, a*10, -a*(b%10)]), fmtN(a*b),
      tr(`מפרקים: ${a} × ${b%10} = ${fmtN(p1)} ו־${a} × ${Math.floor(b/10)*10} = ${fmtN(p2)}. סכום: ${fmtN(a*b)}.`,`Break it up: ${a} × ${b%10} = ${fmtN(p1)} and ${a} × ${Math.floor(b/10)*10} = ${fmtN(p2)}. Sum: ${fmtN(a*b)}.`), {type:"mul", val:a*b},
      tr(`מפרקים את ${b} לעשרות ואחדות, כופלים בנפרד ומחברים.`,`Break ${b} into tens and ones, multiply separately and add.`),
      [tr(`${a} × ${b%10} = ${fmtN(p1)} (האחדות)`,`${a} × ${b%10} = ${fmtN(p1)} (the ones)`), tr(`${a} × ${Math.floor(b/10)*10} = ${fmtN(p2)} (העשרות)`,`${a} × ${Math.floor(b/10)*10} = ${fmtN(p2)} (the tens)`), tr(`מחברים: ${fmtN(p1)} + ${fmtN(p2)} = ${fmtN(a*b)}`,`Add: ${fmtN(p1)} + ${fmtN(p2)} = ${fmtN(a*b)}`)]);
  }
  if(kind===3){
    const a=rnd(102,999), b=rnd(2,9);
    return Q(tr(`חשבו: ${a} × ${b}`,`Calculate: ${a} × ${b}`), "", numOpts(a*b,[a, -a, a*(b-1)-a*0===a*b? a: a, a*2]), fmtN(a*b),
      `${a} × ${b} = ${fmtN(a*b)}.`, {type:"mul1", val:a*b},
      tr("כפל במספר חד־ספרתי: כופלים כל ספרה בנפרד עם העברות.",`Multiplying by a one-digit number: multiply each digit separately and carry.`),
      [tr(`כופלים ספרה־ספרה מימין לשמאל עם העברות`,`Multiply digit by digit from right to left and carry`), `${a} × ${b} = ${fmtN(a*b)}`, tr(`בודקים באומדן: בערך ${Math.round(a/100)*100} × ${b} = ${fmtN(Math.round(a/100)*100*b)} ✓ קרוב`,`Check with an estimate: about ${Math.round(a/100)*100} × ${b} = ${fmtN(Math.round(a/100)*100*b)} ✓ close`)]);
  }
  const d=rnd(3,9), q=rnd(12,99), n=d*q;
  return Q(tr(`חשבו: ${fmtN(n)} ÷ ${d}`,`Calculate: ${fmtN(n)} ÷ ${d}`), "", numOpts(q,[1,-1,2,-2]), fmtN(q),
    tr(`בודקים בכפל: ${q} × ${d} = ${fmtN(n)} ✓.`,`Check by multiplying: ${q} × ${d} = ${fmtN(n)} ✓.`), {type:"div", val:q, n, d},
    tr("חילוק הוא ההפך של כפל: איזה מספר כפול המחלק נותן את המחולק?",`Division is the opposite of multiplication: which number times the divisor gives the dividend?`),
    [tr(`מחפשים מספר שמכפלתו ב־${d} היא ${fmtN(n)}`,`Look for a number that gives ${fmtN(n)} when multiplied by ${d}`), tr(`בודקים: ${q} × ${d} = ${fmtN(n)} ✓`,`Check: ${q} × ${d} = ${fmtN(n)} ✓`), tr(`המנה היא ${q}`,`The quotient is ${q}`)]);
}

/* ---- B6: prime / composite ---- */
function isPrime(n){ if(n<2) return false; for(let i=2;i*i<=n;i++) if(n%i===0) return false; return true; }
function smallestFactor(n){ for(let i=2;i*i<=n;i++) if(n%i===0) return i; return n; }
function genB6(L){
  const kind = rnd(1,3);
  if(kind===1){
    const primes=[]; for(let n=11;n<=199;n++) if(isPrime(n)) primes.push(n);
    const p=pick(primes);
    const comps=new Set();
    while(comps.size<3){ const n=rnd(12,199); if(!isPrime(n)) comps.add(n); }
    const all=shuffle([p,...comps]);
    return Q(tr(`בין המספרים ${all.join(", ")} — איזה מהם הוא מספר ראשוני?`,`Of the numbers ${all.join(", ")}, which one is a prime number?`), "",
      makeOpts(String(p), [...comps].map(String)), String(p),
      tr(`${p} הוא ראשוני — המחלקים היחידים שלו הם 1 ו־${p}. האחרים פריקים (למשל ${[...comps][0]} מתחלק ב־${smallestFactor([...comps][0])}).`,`${p} is prime: its only divisors are 1 and ${p}. The others are composite (for example, ${[...comps][0]} is divisible by ${smallestFactor([...comps][0])}).`),
      {type:"whichPrime", p},
      tr("ראשוני = מתחלק רק ב־1 ובעצמו. בודקים לכל מספר אם יש לו מחלק קטן (2, 3, 5, 7...).",`Prime = divisible only by 1 and itself. Check if each number has a small divisor (2, 3, 5, 7...).`),
      [tr(`בודקים כל מספר: מחלקים ב־2, 3, 5, 7...`,`Check each number: divide by 2, 3, 5, 7...`), tr(`לכל האחרים נמצא מחלק קטן — הם פריקים`,`All the others have a small divisor, so they are composite`), tr(`${p} לא מתחלק באף מספר קטן — הוא ראשוני ✓`,`${p} is not divisible by any small number, so it is prime ✓`)]);
  }
  if(kind===2){
    const n = pick([1, ...Array.from({length:60},()=>rnd(4,199))]);
    const special = n===1;
    const prime = isPrime(n);
    const ans = special ? tr("לא ראשוני ולא פריק",`Neither prime nor composite`) : (prime ? tr("מספר ראשוני",`Prime number`) : tr("מספר פריק",`Composite number`));
    const f = special? null : smallestFactor(n);
    return Q(tr(`האם המספר ${n} הוא ראשוני או פריק?`,`Is the number ${n} prime or composite?`), "",
      makeOpts(ans, [tr("מספר ראשוני",`Prime number`),tr("מספר פריק",`Composite number`),tr("לא ראשוני ולא פריק",`Neither prime nor composite`)].filter(x=>x!==ans)), ans,
      special ? tr("המספר 1 מיוחד: יש לו רק מחלק אחד, ולכן הוא לא ראשוני ולא פריק.",`The number 1 is special: it has only one divisor, so it is neither prime nor composite.`)
        : prime ? tr(`${n} מתחלק רק ב־1 ובעצמו — ראשוני.`,`${n} is divisible only by 1 and itself, so it is prime.`) : tr(`${n} מתחלק גם ב־${f} (${n} ÷ ${f} = ${n/f}) — פריק.`,`${n} is also divisible by ${f} (${n} ÷ ${f} = ${n/f}), so it is composite.`),
      {type:"primeOr", n, prime, special},
      tr("בודקים חלוקה במספרים קטנים: 2, 3, 5, 7, 11... אם אף אחד לא מחלק בדיוק — ראשוני.",`Try dividing by small numbers: 2, 3, 5, 7, 11... If none of them divides exactly, it is prime.`),
      special ? [tr(`למספר 1 יש מחלק אחד בלבד — הוא עצמו`,`The number 1 has only one divisor: itself`),tr(`ראשוני צריך בדיוק שני מחלקים, ופריק — יותר`,`A prime number needs exactly two divisors, and a composite number needs more`),tr(`לכן 1 הוא לא ראשוני ולא פריק`,`So 1 is neither prime nor composite`)]
        : prime ? [tr(`מנסים לחלק את ${n} ב־2, 3, 5, 7...`,`Try dividing ${n} by 2, 3, 5, 7...`),tr(`אף חילוק לא יוצא שלם`,`None of the divisions comes out whole`),tr(`לכן ${n} ראשוני ✓`,`So ${n} is prime ✓`)]
        : [tr(`מנסים לחלק במספרים קטנים`,`Try dividing by small numbers`),tr(`${n} ÷ ${f} = ${n/f} — יוצא שלם!`,`${n} ÷ ${f} = ${n/f}, it comes out whole!`),tr(`לכן ${n} פריק`,`So ${n} is composite`)]);
  }
  const primes=[]; for(let n=11;n<=120;n++) if(isPrime(n)) primes.push(n);
  const ps=shuffle(primes).slice(0,3);
  let comp; do { comp=rnd(12,199); } while(isPrime(comp));
  const all=shuffle([comp,...ps]);
  return Q(tr(`בין המספרים ${all.join(", ")} — איזה מהם אינו ראשוני?`,`Of the numbers ${all.join(", ")}, which one is not prime?`), "",
    makeOpts(String(comp), ps.map(String)), String(comp),
    tr(`${comp} מתחלק ב־${smallestFactor(comp)} (${comp} ÷ ${smallestFactor(comp)} = ${comp/smallestFactor(comp)}) — הוא פריק. השאר ראשוניים.`,`${comp} is divisible by ${smallestFactor(comp)} (${comp} ÷ ${smallestFactor(comp)} = ${comp/smallestFactor(comp)}), so it is composite. The others are prime.`),
    {type:"notPrime", comp},
    tr("בודקים כל מספר בנפרד — שלושה ראשוניים ואחד פריק.",`Check each number separately: three are prime and one is composite.`),
    [tr(`בודקים מחלקים קטנים לכל מספר`,`Check for small divisors of each number`), tr(`${comp} ÷ ${smallestFactor(comp)} = ${comp/smallestFactor(comp)} — מתחלק בדיוק`,`${comp} ÷ ${smallestFactor(comp)} = ${comp/smallestFactor(comp)}, it divides exactly`), tr(`לכן ${comp} אינו ראשוני`,`So ${comp} is not prime`)]);
}

/* ---- B7: decimal structure ---- */
function decOf(k, d){ /* exact decimal string for k/d where d | 1000 */
  const milli = k*(1000/d);
  const ip = Math.floor(milli/1000); let fp = String(milli%1000).padStart(3,"0").replace(/0+$/,"");
  return fp? `${ip}.${fp}` : String(ip);
}
function fmtH(h){ /* hundredths integer -> trimmed decimal string */
  const ip=Math.floor(h/100); let fp=String(h%100).padStart(2,"0").replace(/0+$/,"");
  return fp? `${ip}.${fp}` : String(ip);
}
function genB7(L){
  const kind = rnd(1,4);
  if(kind===1){ /* place value */
    const w=rnd(3,99); let d1=rnd(0,9), d2=rnd(0,9), d3=rnd(0,9);
    const pos=pick([1,2,3]);
    if(pos===1 && d1===0) d1=(w+pos)%9+1;
    if(pos===2 && d2===0) d2=(w+pos)%9+1;
    if(pos===3 && d3===0) d3=(w+pos)%9+1;
    const numTxt=`${w}.${d1}${d2}${d3}`;
    const digit=[,d1,d2,d3][pos];
    const val=[,"0."+digit,"0.0"+digit,"0.00"+digit][pos];
    const names=[,tr("עשיריות",`tenths`),tr("מאיות",`hundredths`),tr("אלפיות",`thousandths`)];
    const wrongs=new Set(); const seenV=new Set([parseFloat(val)]); let _wt=0;
    while(wrongs.size<3 && _wt++<80){ const o=pick(["0."+rnd(0,9),"0.0"+rnd(0,9),"0.00"+rnd(0,9),String(rnd(0,9))]); if(o!==val && !seenV.has(parseFloat(o))){ seenV.add(parseFloat(o)); wrongs.add(o); } }
    for(const fb of ["0.7","0.07","0.007","7"]){ if(wrongs.size>=3) break; if(fb!==val && !seenV.has(parseFloat(fb))){ seenV.add(parseFloat(fb)); wrongs.add(fb); } }
    return Q(tr(`במספר ${numTxt}, מה מייצגת הספרה ${digit} שנמצאת במקום ה${names[pos]}?`,`In the number ${numTxt}, what is the value of the digit ${digit} in the ${eO(names[pos])} place?`), "",
      makeOpts(val, [...wrongs]), val,
      tr(`הספרה ${digit} במקום ה${names[pos]} שווה ${val}.`,`The digit ${digit} in the ${eO(names[pos])} place is worth ${val}.`), {type:"place", num:numTxt, digit, val},
      tr("אחרי הנקודה: מקום ראשון = עשיריות, שני = מאיות, שלישי = אלפיות.",`After the decimal point: first place = tenths, second = hundredths, third = thousandths.`),
      [tr(`מונים מקומות אחרי הנקודה: הראשון עשיריות, השני מאיות, השלישי אלפיות`,`Count the places after the decimal point: first tenths, second hundredths, third thousandths`), tr(`הספרה ${digit} נמצאת במקום ה${names[pos]}`,`The digit ${digit} is in the ${eO(names[pos])} place`), tr(`ערכה: ${val}`,`Its value: ${val}`)]);
  }
  if(kind===2){ /* decimal -> fraction */
    const dens=[4,5,8,10,20,25,40,50,100,125,200,250,500,1000];
    let d,k; do { d=pick(dens); k=rnd(1,d-1); } while(gcd(k,d)!==1 || k/d>=1);
    const g=gcd(k,d); const rn=k/g, rd=d/g;
    const dec=decOf(k,d);
    return Q(tr(`איזה שבר שווה למספר העשרוני ${dec}?`,`Which fraction is equal to the decimal ${dec}?`), "",
      fracOpts(rn, rd), dispFrac(rn,rd),
      tr(`${dec} = ${rn}/${rd} (אפשר לבדוק: ${rn} ÷ ${rd} = ${dec}).`,`${dec} = ${rn}/${rd} (you can check: ${rn} ÷ ${rd} = ${dec}).`), {type:"decFrac", dec, rn, rd},
      tr("קוראים את העשרוני בקול: כמה עשיריות/מאיות/אלפיות יש? ואז מצמצמים.",`Read the decimal aloud: how many tenths/hundredths/thousandths are there? Then simplify.`),
      [tr(`קוראים את ${dec} כשבר עם מכנה של חזקת 10`,`Read ${dec} as a fraction with a denominator of 10, 100 or 1000`), tr(`מצמצמים את השבר במחלק המשותף`,`Simplify the fraction by the common divisor`), tr(`השבר המצומצם: ${rn}/${rd}`,`The simplified fraction: ${rn}/${rd}`)]);
  }
  if(kind===3){ /* expanded form with a missing part */
    const w=rnd(2,99), d1=rnd(1,9), d2=rnd(0,9), d3=rnd(0,9);
    const numTxt=`${w}.${d1}${d2}${d3}`;
    const parts=[String(w), "0."+d1, "0.0"+d2, "0.00"+d3];
    const missIdx=rnd(0,3);
    const shown=parts.map((p,i)=> i===missIdx? "□" : p);
    const ans=parts[missIdx];
    const wrongs=parts.filter((p,i)=>i!==missIdx).concat([String([w,d1,d2,d3][missIdx])]);
    return Q(tr(`השלימו את הפירוק: ${numTxt} = ${shown.join(" + ")} — מהו המספר החסר?`,`Complete the expanded form: ${numTxt} = ${shown.join(" + ")}. What is the missing number?`), "",
      makeOpts(ans, [...new Set(wrongs)].filter(x=>x!==ans && parseFloat(x)!==parseFloat(ans))), ans,
      tr(`כל ספרה תורמת לפי המקום שלה: ${numTxt} = ${parts.join(" + ")}. החסר הוא ${ans}.`,`Each digit is worth something according to its place: ${numTxt} = ${parts.join(" + ")}. The missing number is ${ans}.`),
      {type:"expand", num:numTxt, ans},
      tr("מפרקים לפי ערך המקום: יחידות, עשיריות, מאיות, אלפיות — ומשווים לפירוק השלם.",`Break it up by place value: ones, tenths, hundredths, thousandths. Then compare with the full expanded form.`),
      [tr(`הפירוק המלא של ${numTxt}: ${parts.join(" + ")}`,`The full expanded form of ${numTxt}: ${parts.join(" + ")}`), tr(`משווים חלק־חלק עם הנתון`,`Compare part by part with what is given`), tr(`החלק החסר הוא ${ans}`,`The missing part is ${ans}`)]);
  }
  /* kind 4: compare 4 decimals (listed in text) */
  let vals, mx;
  do {
    const base=rnd(1,90)/100;
    vals=new Set();
    while(vals.size<4){ const v=Math.round((base + rnd(-15,25)/1000)*1000)/1000; if(v>0) vals.add(v); }
    vals=[...vals]; mx=Math.max(...vals);
  } while(vals.filter(v=>v===mx).length!==1);
  const strs = shuffle(vals).map(v=>String(v));
  return Q(tr(`בין המספרים ${strs.join(", ")} — איזה מהם הוא הגדול ביותר?`,`Of the numbers ${strs.join(", ")}, which one is the greatest?`), "",
    makeOpts(String(mx), strs.filter(s=>s!==String(mx))), String(mx),
    tr(`משווים ספרה־ספרה משמאל: הגדול ביותר הוא ${mx}. שימו לב: יותר ספרות אחרי הנקודה לא אומר מספר גדול יותר!`,`Compare digit by digit from the left: the greatest is ${mx}. Notice: more digits after the decimal point doesn't mean a greater number!`),
    {type:"decCompare", mx},
    tr("משווים קודם את החלק השלם, אחר כך עשיריות, מאיות... ספרה־ספרה משמאל.",`First compare the whole number part, then the tenths, the hundredths... digit by digit from the left.`),
    [tr(`מיישרים בדמיון את הנקודות העשרוניות זו מעל זו`,`Imagine the decimal points lined up one above the other`),tr(`משווים עמודה־עמודה משמאל לימין`,`Compare column by column from left to right`),tr(`${mx} הוא הגדול ביותר ✓`,`${mx} is the greatest ✓`)]);
}

/* ---- B8: decimal operations (hundredths arithmetic) ---- */
function decOpts(ansH, offs){
  const ws=[]; const seen=new Set([ansH]);
  for(const o of offs){ const v=ansH+o; if(o!==0 && v>0 && !seen.has(v)){ seen.add(v); ws.push(fmtH(v)); } }
  return makeOpts(fmtH(ansH), ws);
}
function genB8(L){
  const kind = rnd(1,4);
  if(kind===1){
    const a=rnd(105,9999), b=rnd(105,9999);
    return Q(tr(`חשבו: ${fmtH(a)} + ${fmtH(b)}`,`Calculate: ${fmtH(a)} + ${fmtH(b)}`), "", decOpts(a+b,[100,-100,10,-10,1000]), fmtH(a+b),
      tr(`מיישרים נקודה מתחת לנקודה ומחברים: ${fmtH(a)} + ${fmtH(b)} = ${fmtH(a+b)}.`,`Line up the decimal points and add: ${fmtH(a)} + ${fmtH(b)} = ${fmtH(a+b)}.`), {type:"dadd", ansH:a+b},
      tr("הסוד: נקודה עשרונית מתחת לנקודה עשרונית, ומחברים כמו מספרים שלמים.",`The secret: decimal point under decimal point, and add like whole numbers.`),
      [tr(`כותבים את שני המספרים עם שתי ספרות אחרי הנקודה`,`Write both numbers with two digits after the decimal point`),tr(`מחברים מימין לשמאל כמו במספרים שלמים`,`Add from right to left as with whole numbers`),tr(`התוצאה: ${fmtH(a+b)}`,`The result: ${fmtH(a+b)}`)]);
  }
  if(kind===2){
    let a=rnd(500,9999), b=rnd(105,9999); if(b>a) [a,b]=[b,a];
    return Q(tr(`חשבו: ${fmtH(a)} − ${fmtH(b)}`,`Calculate: ${fmtH(a)} − ${fmtH(b)}`), "", decOpts(a-b,[100,-100,10,-10]), fmtH(a-b),
      tr(`מיישרים נקודות ומחסרים: ${fmtH(a)} − ${fmtH(b)} = ${fmtH(a-b)}.`,`Line up the decimal points and subtract: ${fmtH(a)} − ${fmtH(b)} = ${fmtH(a-b)}.`), {type:"dsub", ansH:a-b},
      tr("מיישרים את הנקודות העשרוניות, ומחסרים עמודה־עמודה עם הלוואות.",`Line up the decimal points, and subtract column by column, borrowing when needed.`),
      [tr(`כותבים עם שתי ספרות אחרי הנקודה ומיישרים נקודות`,`Write with two digits after the decimal point and line up the points`),tr(`מחסרים מימין לשמאל`,`Subtract from right to left`),tr(`התוצאה: ${fmtH(a-b)}`,`The result: ${fmtH(a-b)}`)]);
  }
  if(kind===3){
    const a=rnd(105,2999), k=rnd(2,9);
    return Q(tr(`חשבו: ${fmtH(a)} × ${k}`,`Calculate: ${fmtH(a)} × ${k}`), "", decOpts(a*k,[a, -a, a*(k-1)-a*k===0? a*2: a, 100]), fmtH(a*k),
      tr(`כופלים בלי הנקודה: ${a} × ${k} = ${a*k}, ומחזירים שתי ספרות אחרי הנקודה: ${fmtH(a*k)}.`,`Multiply without the decimal point: ${a} × ${k} = ${a*k}, and put back two digits after the point: ${fmtH(a*k)}.`), {type:"dmul", ansH:a*k},
      tr("כופלים קודם כמספר שלם, ובסוף ממקמים את הנקודה: שתי ספרות אחריה.",`First multiply as a whole number, and at the end place the decimal point: two digits after it.`),
      [tr(`מתעלמים מהנקודה: ${a} × ${k} = ${a*k}`,`Ignore the decimal point: ${a} × ${k} = ${a*k}`),tr(`מחזירים את הנקודה — שתי ספרות מימינה`,`Put the decimal point back: two digits to the right of it`),tr(`התוצאה: ${fmtH(a*k)}`,`The result: ${fmtH(a*k)}`)]);
  }
  const k=rnd(2,9), q=rnd(105,2999), a=q*k;
  return Q(tr(`חשבו: ${fmtH(a)} ÷ ${k}`,`Calculate: ${fmtH(a)} ÷ ${k}`), "", decOpts(q,[100,-100,10,-10]), fmtH(q),
    tr(`בודקים בכפל: ${fmtH(q)} × ${k} = ${fmtH(a)} ✓.`,`Check by multiplying: ${fmtH(q)} × ${k} = ${fmtH(a)} ✓.`), {type:"ddiv", ansH:q},
    tr("מחפשים מספר שכפול " + k + " נותן את המספר הנתון — כמו חילוק רגיל.",`Look for a number that gives the given number when multiplied by ${k}, just like ordinary division.`),
    [tr(`מחלקים כמו במספרים שלמים: ${a} ÷ ${k} = ${q}`,`Divide as with whole numbers: ${a} ÷ ${k} = ${q}`),tr(`ממקמים את הנקודה: שתי ספרות אחריה`,`Place the decimal point: two digits after it`),tr(`התוצאה: ${fmtH(q)} (בדיקה: ${fmtH(q)} × ${k} = ${fmtH(a)} ✓)`,`The result: ${fmtH(q)} (check: ${fmtH(q)} × ${k} = ${fmtH(a)} ✓)`)]);
}

/* ---- B9: simple fractions ---- */
function lcm(a,b){ return a*b/gcd(a,b); }
function genB9(L){
  const kind = rnd(1,5);
  if(kind===1){ /* same denominator */
    const d=pick([4,5,6,7,8,9,10,11,12,13,14,15]);
    const sub = rnd(0,1)===1;
    let n1=rnd(1,d+4), n2=rnd(1,d+2);
    if(sub && n2>n1) [n1,n2]=[n2,n1];
    const n = sub? n1-n2 : n1+n2;
    if(n===0) return genB9(L);
    return Q(tr(`חשבו: ${fracHTML(n1,d)} ${sub?"−":"+"} ${fracHTML(n2,d)}`,`Calculate: ${fracHTML(n1,d)} ${sub?"−":"+"} ${fracHTML(n2,d)}`), "",
      fracOpts(n,d), dispFrac(n,d),
      tr(`המכנים שווים — ${sub?"מחסרים":"מחברים"} רק את המונים: ${n1} ${sub?"−":"+"} ${n2} = ${n}, והמכנה נשאר ${d}: ${fracStr(n,d)}.`,`The denominators are equal, so ${sub?"subtract":"add"} only the numerators: ${n1} ${sub?"−":"+"} ${n2} = ${n}, and the denominator stays ${d}: ${fracStr(n,d)}.`),
      {type:"sameD", n, d},
      tr("כשהמכנים שווים, עובדים רק על המונים. המכנה לא משתנה!",`When the denominators are equal, work only with the numerators. The denominator doesn't change!`),
      [tr(`המכנים שווים (${d}) — לא נוגעים בהם`,`The denominators are equal (${d}), so leave them alone`), tr(`${sub?"מחסרים":"מחברים"} מונים: ${n1} ${sub?"−":"+"} ${n2} = ${n}`,`${sub?"Subtract":"Add"} the numerators: ${n1} ${sub?"−":"+"} ${n2} = ${n}`), tr(`התוצאה: ${fracStr(n,d)}${n>=d||gcd(n,d)>1?" — מצמצמים/מפרקים לשלם ושבר אם אפשר":""}`,`The result: ${fracStr(n,d)}${n>=d||gcd(n,d)>1?". Simplify it or change it to a mixed number if you can":""}`)]);
  }
  if(kind===2){ /* different denominators */
    const pairs=[[2,4],[3,6],[2,6],[4,8],[3,4],[2,3],[4,6],[5,10],[3,9],[2,8],[6,9],[4,10],[5,6],[3,8],[6,8],[9,12],[8,12],[10,15]];
    const [d1,d2]=pick(pairs);
    const sub = rnd(0,1)===1;
    const n1=rnd(1,d1+1), n2=rnd(1,d2);
    const Lc=lcm(d1,d2), e1=n1*(Lc/d1), e2=n2*(Lc/d2);
    let n = sub? e1-e2 : e1+e2;
    if(n<=0) return genB9(L);
    return Q(tr(`חשבו: ${fracHTML(n1,d1)} ${sub?"−":"+"} ${fracHTML(n2,d2)}`,`Calculate: ${fracHTML(n1,d1)} ${sub?"−":"+"} ${fracHTML(n2,d2)}`), "",
      fracOpts(n,Lc), dispFrac(n,Lc),
      tr(`מכנה משותף ${Lc}: ${n1+"/"+d1} = ${e1+"/"+Lc} ו־${n2+"/"+d2} = ${e2+"/"+Lc}. ${e1} ${sub?"−":"+"} ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}.`,`Common denominator ${Lc}: ${n1+"/"+d1} = ${e1+"/"+Lc} and ${n2+"/"+d2} = ${e2+"/"+Lc}. ${e1} ${sub?"−":"+"} ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}.`),
      {type:"diffD", n, d:Lc},
      tr(`קודם מביאים למכנה משותף: הכפולה המשותפת הקטנה של ${d1} ו־${d2}.`,`First change to a common denominator: the least common multiple of ${d1} and ${d2}.`),
      [tr(`מכנה משותף: ${Lc} (כפולה של ${d1} ושל ${d2})`,`Common denominator: ${Lc} (a multiple of ${d1} and of ${d2})`), tr(`ממירים: ${n1+"/"+d1} = ${e1+"/"+Lc}, ${n2+"/"+d2} = ${e2+"/"+Lc}`,`Change: ${n1+"/"+d1} = ${e1+"/"+Lc}, ${n2+"/"+d2} = ${e2+"/"+Lc}`), tr(`${sub?"מחסרים":"מחברים"} מונים: ${e1} ${sub?"−":"+"} ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}`,`${sub?"Subtract":"Add"} the numerators: ${e1} ${sub?"−":"+"} ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}`)]);
  }
  if(kind===3){ /* mixed numbers */
    const d=pick([3,4,5,6,7,8,9,10,12]);
    const w1=rnd(1,9), w2=rnd(1,9);
    const sub = rnd(0,1)===1;
    let f1=rnd(1,d-1), f2=rnd(1,d-1);
    if(sub){ if(f2>f1) [f1,f2]=[f2,f1]; if(w2>w1) return genB9(L); }
    const W = sub? w1-w2 : w1+w2, F = sub? f1-f2 : f1+f2;
    const n = W*d + F;
    return Q(tr(`חשבו: ${mixedHTML(w1,f1,d)} ${sub?"−":"+"} ${mixedHTML(w2,f2,d)}`,`Calculate: ${mixedHTML(w1,f1,d)} ${sub?"−":"+"} ${mixedHTML(w2,f2,d)}`), "",
      fracOpts(n,d), dispFrac(n,d),
      tr(`${sub?"מחסרים":"מחברים"} שלמים בנפרד ושברים בנפרד: שלמים ${w1} ${sub?"−":"+"} ${w2} = ${W}, שברים ${f1}/${d} ${sub?"−":"+"} ${f2}/${d} = ${F}/${d}. יחד: ${fracStr(n,d)}.`,`${sub?"Subtract":"Add"} the whole numbers and the fractions separately: whole numbers ${w1} ${sub?"−":"+"} ${w2} = ${W}, fractions ${f1}/${d} ${sub?"−":"+"} ${f2}/${d} = ${F}/${d}. Together: ${fracStr(n,d)}.`),
      {type:"mixed", n, d},
      tr("מפרידים: שלמים עם שלמים, שברים עם שברים — ואז מחברים.",`Separate: whole numbers with whole numbers, fractions with fractions. Then put them together.`),
      [tr(`מטפלים בשלמים: ${w1} ${sub?"−":"+"} ${w2} = ${W}`,`Work on the whole numbers: ${w1} ${sub?"−":"+"} ${w2} = ${W}`), tr(`מטפלים בשברים (אותו מכנה): ${f1} ${sub?"−":"+"} ${f2} = ${F}`,`Work on the fractions (same denominator): ${f1} ${sub?"−":"+"} ${f2} = ${F}`), tr(`מחברים את החלקים: ${W} + ${F}/${d} = ${fracStr(n,d)}`,`Put the parts together: ${W} + ${F}/${d} = ${fracStr(n,d)}`)]);
  }
  if(kind===4){ /* whole x fraction / whole - fraction */
    if(rnd(0,1)){
      const w=rnd(2,12), d=pick([3,4,5,6,7,8,9,10,12]);
      let n0=rnd(1,d-1); const g0=gcd(n0,d); n0=n0/g0; const dd=d/g0; const n=w*n0;
      return Q(tr(`חשבו: ${w} × ${fracHTML(n0,dd)}`,`Calculate: ${w} × ${fracHTML(n0,dd)}`), "",
        fracOpts(n,dd), dispFrac(n,dd),
        tr(`כפל שלם בשבר: כופלים את השלם במונה בלבד: ${w} × ${n0} = ${n}, והמכנה נשאר: ${fracStr(n,dd)}.`,`Whole number times a fraction: multiply the whole number only by the numerator: ${w} × ${n0} = ${n}, and the denominator stays the same: ${fracStr(n,dd)}.`),
        {type:"wholeFrac", n, d:dd},
        tr("בכפל שלם × שבר — כופלים רק את המונה. המכנה נשאר אותו דבר.",`In whole number × fraction, multiply only the numerator. The denominator stays the same.`),
        [tr(`כופלים את המונה: ${w} × ${n0} = ${n}`,`Multiply the numerator: ${w} × ${n0} = ${n}`), tr(`המכנה נשאר: ${dd}`,`The denominator stays: ${dd}`), tr(`התוצאה: ${fracStr(n,dd)}`,`The result: ${fracStr(n,dd)}`)]);
    }
    const w=rnd(2,9), d=pick([3,4,5,6,7,8,9,10,12]);
    let n0=rnd(1,d-1); const g0=gcd(n0,d); n0=n0/g0; const dd=d/g0;
    const n=(w-1)*dd + (dd-n0);
    return Q(tr(`חשבו: ${w} − ${fracHTML(n0,dd)}`,`Calculate: ${w} − ${fracHTML(n0,dd)}`), "",
      fracOpts(n,dd), dispFrac(n,dd),
      tr(`לווים שלם אחד: ${w} = ${w-1} + ${dd}/${dd}. מחסרים: ${dd}/${dd} − ${n0}/${dd} = ${dd-n0}/${dd}. יחד: ${fracStr(n,dd)}.`,`Borrow one whole: ${w} = ${w-1} + ${dd}/${dd}. Subtract: ${dd}/${dd} − ${n0}/${dd} = ${dd-n0}/${dd}. Together: ${fracStr(n,dd)}.`),
      {type:"wholeMinus", n, d:dd},
      tr("הופכים שלם אחד לשבר עם אותו מכנה (למשל 1 = 8/8), ואז מחסרים.",`Change one whole to a fraction with the same denominator (for example 1 = 8/8), and then subtract.`),
      [tr(`לווים שלם אחד: ${w} = ${w-1} + ${dd}/${dd}`,`Borrow one whole: ${w} = ${w-1} + ${dd}/${dd}`), tr(`מחסרים את השברים: ${dd}/${dd} − ${n0}/${dd} = ${dd-n0}/${dd}`,`Subtract the fractions: ${dd}/${dd} − ${n0}/${dd} = ${dd-n0}/${dd}`), tr(`התוצאה: ${fracStr(n,dd)}`,`The result: ${fracStr(n,dd)}`)]);
  }
  /* kind 5: frac + frac with different denoms, result > 1 possible */
  const pairs=[[2,3],[3,4],[2,5],[4,5],[3,5],[2,7],[5,7],[3,7],[6,7],[4,7],[5,8],[3,8],[2,9],[4,9],[5,9],[7,9],[3,10],[7,10],[9,10]];
  const [d1,d2]=pick(pairs);
  const n1=rnd(1,d1-1), n2=rnd(1,d2-1);
  const Lc=lcm(d1,d2), e1=n1*(Lc/d1), e2=n2*(Lc/d2), n=e1+e2;
  return Q(tr(`חשבו: ${fracHTML(n1,d1)} + ${fracHTML(n2,d2)}`,`Calculate: ${fracHTML(n1,d1)} + ${fracHTML(n2,d2)}`), "",
    fracOpts(n,Lc), dispFrac(n,Lc),
    tr(`מכנה משותף ${Lc}: ${n1+"/"+d1} = ${e1+"/"+Lc} ו־${n2+"/"+d2} = ${e2+"/"+Lc}. ${e1} + ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}.`,`Common denominator ${Lc}: ${n1+"/"+d1} = ${e1+"/"+Lc} and ${n2+"/"+d2} = ${e2+"/"+Lc}. ${e1} + ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}.`),
    {type:"diffD", n, d:Lc},
    tr(`מביאים למכנה משותף ${Lc}: מרחיבים כל שבר.`,`Change to the common denominator ${Lc}: expand each fraction.`),
    [tr(`מכנה משותף: ${Lc}`,`Common denominator: ${Lc}`), tr(`ממירים: ${n1+"/"+d1} = ${e1+"/"+Lc}, ${n2+"/"+d2} = ${e2+"/"+Lc}`,`Change: ${n1+"/"+d1} = ${e1+"/"+Lc}, ${n2+"/"+d2} = ${e2+"/"+Lc}`), tr(`מחברים: ${e1} + ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}`,`Add: ${e1} + ${e2} = ${n} → ${n}/${Lc}${gcd(n,Lc)>1?" = "+fracStr(n,Lc):""}`)]);
}



const genA1=null;const genA2=null;const genA3=null;const genA4=null;const genA5=null;const genA6=null;const genD1=null;const genD2=null;const genD3=null;const genD4=null;const genD5=null;
/* ================= TOPIC REGISTRY ================= */
const TOPICS=[
 {id:"a1",part:0,emoji:"▭",name:tr("שטח והיקף — הפוך",`Area and perimeter: backwards`),desc:tr("מלבנים ומשולשים: מוצאים צלעות מתוך שטח או היקף",`Rectangles and triangles: find sides from the area or the perimeter`),gen:genA1,
  learn:[
   {t:tr("שטח מלבן",`Area of a rectangle`),x:tr("שטח מלבן = אורך × רוחב. אם יודעים את השטח, מחפשים שני מספרים שהמכפלה שלהם שווה לשטח.",`Area of a rectangle = length × width. If you know the area, look for two numbers that multiply to the area.`),e:tr("שטח 60 סמ״ר: אפשר 10×6, אפשר 12×5, אפשר 30×2 — כל זוג שמכפלתו 60 מתאים!",`Area 60 square cm: it can be 10×6, 12×5 or 30×2. Every pair that multiplies to 60 fits!`)},
   {t:tr("היקף משולש שווה־שוקיים",`Perimeter of an isosceles triangle`),x:tr("במשולש שווה־שוקיים יש שתי שוקיים שוות. היקף = שוק + שוק + בסיס, לכן בסיס = היקף − פעמיים השוק.",`An isosceles triangle has two equal sides. Perimeter = side + side + base, so base = perimeter − twice the equal side.`),e:tr("היקף 28 ס״מ ושוק 10 ס״מ: הבסיס = 28 − 20 = 8 ס״מ.",`Perimeter 28 cm and equal side 10 cm: the base = 28 − 20 = 8 cm.`)}]},
 {id:"a2",part:0,emoji:"✔️",name:tr("תכונות מרובעים — נכון או לא?",`Properties of quadrilaterals: true or false?`),desc:tr("מעוין, מקבילית, טרפז, דלתון וריבוע",`Rhombus, parallelogram, trapezoid, kite and square`),gen:genA2,
  learn:[
   {t:tr("מי הוא מי במרובעים",`Who is who among the quadrilaterals`),x:tr("ריבוע: כל הצלעות שוות + כל הזוויות ישרות. מלבן: זוויות ישרות, צלעות נגדיות שוות. מעוין: כל הצלעות שוות, אבל הזוויות אינן ישרות (בדרך כלל). מקבילית: צלעות נגדיות מקבילות ושוות. טרפז: בדיוק זוג אחד של צלעות מקבילות. דלתון: שני זוגות נפרדים של צלעות סמוכות שוות.",`Square: all sides equal + all angles right angles. Rectangle: right angles, opposite sides equal. Rhombus: all sides equal, but the angles are (usually) not right angles. Parallelogram: opposite sides parallel and equal. Trapezoid: exactly one pair of parallel sides. Kite: two separate pairs of equal sides that meet.`),e:tr("טריק לזכירה: טרפז = רק זוג מקבילות אחד. אם יש שני זוגות — זו כבר מקבילית!",`A trick to remember: trapezoid = only one pair of parallel sides. If there are two pairs, it is already a parallelogram!`)}]},
 {id:"a3",part:0,emoji:"🕵️",name:tr("שאלות אמריקאיות — מי אני?",`Multiple choice: who am I?`),desc:tr("מזהים מרובע לפי התכונות שלו",`Recognize a quadrilateral by its properties`),gen:genA3,
  learn:[
   {t:tr("איך פותרים ״מי אני?״",`How do you solve "Who am I?"`),x:tr("קוראים את התכונות אחת־אחת ומוחקים אפשרויות: קודם בודקים צלעות (שוות? מקבילות?), אחר כך זוויות (ישרות?).",`Read the properties one by one and cross out possibilities: first check the sides (equal? parallel?), then the angles (right angles?).`),e:tr("״כל הצלעות שוות״ מתאים לריבוע ולמעוין. ״אין זווית ישרה״ מוחק את הריבוע — נשאר מעוין!",`"All the sides are equal" fits a square and a rhombus. "No right angle" crosses out the square, so a rhombus is left!`)}]},
 {id:"a4",part:0,emoji:"📐",name:tr("גובה במשולש ושטח משולש",`Height in a triangle and area of a triangle`),desc:tr("מהו גובה? ושטח = בסיס × גובה ÷ 2",`What is a height? And area = base × height ÷ 2`),gen:genA4,
  learn:[
   {t:tr("מהו גובה במשולש?",`What is a height in a triangle?`),x:tr("גובה הוא קטע היוצא מקודקוד של המשולש ומאונך (יוצר זווית ישרה) לצלע שממול — או להמשכה.",`A height is a segment that starts at a vertex of the triangle and is perpendicular (makes a right angle) to the opposite side, or to the line that continues it.`),e:tr("שימו לב: הגובה חייב להיות מאונך! קטע מקודקוד שאינו מאונך לצלע — אינו גובה.",`Notice: a height must be perpendicular! A segment from a vertex that is not perpendicular to the side is not a height.`)},
   {t:tr("שטח משולש",`Area of a triangle`),x:tr("שטח משולש = (בסיס × גובה) ÷ 2. קודם כופלים, אחר כך מחלקים ב־2.",`Area of a triangle = (base × height) ÷ 2. First multiply, then divide by 2.`),e:tr("בסיס 10 ס״מ, גובה 6 ס״מ: השטח = 10 × 6 ÷ 2 = 30 סמ״ר.",`Base 10 cm, height 6 cm: the area = 10 × 6 ÷ 2 = 30 square cm.`)}]},
 {id:"a5",part:0,emoji:"🔲",name:tr("צורות על רשת משבצות",`Shapes on a square grid`),desc:tr("גובה במשולש וזיהוי טרפז בציור",`Height in a triangle and finding a trapezoid in a picture`),gen:genA5,
  learn:[
   {t:tr("מחפשים גובה וטרפז בציור",`Look for a height and a trapezoid in a picture`),x:tr("גובה במשולש: מחפשים קטע מקודקוד שיורד בזווית ישרה אל הבסיס (מחפשים את סימן הזווית הישרה!). טרפז: מרובע עם בדיוק זוג אחד של צלעות מקבילות — בודקים כל זוג צלעות נגדיות.",`Height in a triangle: look for a segment from a vertex that goes down to the base at a right angle (look for the right angle mark!). Trapezoid: a quadrilateral with exactly one pair of parallel sides. Check each pair of opposite sides.`),e:tr("בציור של טרפז על משבצות: הבסיס העליון והתחתון אופקיים (מקבילים), והשוקיים אלכסוניות ולא מקבילות.",`In a drawing of a trapezoid on a grid: the top base and the bottom base are horizontal (parallel), and the other two sides are slanted and not parallel.`)}]},
 {id:"a6",part:0,emoji:"∠",name:tr("סוגי זוויות",`Types of angles`),desc:tr("חדה, ישרה, קהה ושטוחה",`Acute, right, obtuse and straight`),gen:genA6,
  learn:[
   {t:tr("ארבעת סוגי הזוויות",`The four types of angles`),x:tr("חדה: קטנה מ־90°. ישרה: בדיוק 90°. קהה: בין 90° ל־180°. שטוחה: בדיוק 180° (קו ישר).",`Acute: less than 90°. Right: exactly 90°. Obtuse: between 90° and 180°. Straight: exactly 180° (a straight line).`),e:tr("זווית של 35° היא חדה, 90° ישרה, 120° קהה, 180° שטוחה.",`An angle of 35° is acute, 90° is right, 120° is obtuse, 180° is straight.`)}]},
 {id:"b1",part:1,emoji:"🔢",name:tr("סדר פעולות חשבון",`Order of operations`),desc:tr("סוגריים קודם, כפל וחילוק לפני חיבור וחיסור",`Parentheses first, multiplication and division before addition and subtraction`),gen:genB1,
  learn:[
   {t:tr("סדר הפעולות",`The order of operations`),x:tr("1) קודם סוגריים. 2) אחר כך כפל וחילוק (משמאל לימין). 3) בסוף חיבור וחיסור.",`1) First parentheses. 2) Then multiplication and division (from left to right). 3) At the end addition and subtraction.`),e:tr("35 + (24 − 9) × 3: סוגריים ← 15, כפל ← 45, חיבור ← 80.",`35 + (24 − 9) × 3: parentheses → 15, multiplication → 45, addition → 80.`)}]},
 {id:"b2",part:1,emoji:"🧩",name:tr("משוואות והשלמת מספרים",`Equations and missing numbers`),desc:tr("מוצאים את המספר החסר בתרגיל",`Find the missing number in the calculation`),gen:genB2,
  learn:[
   {t:tr("איך מוצאים מספר חסר?",`How do you find a missing number?`),x:tr("חושבים הפוך: אם __ × 5 + 18 = 68, קודם מחסירים 68 − 18 = 50, אחר כך מחלקים 50 ÷ 5 = 10.",`Think backwards: if __ × 5 + 18 = 68, first subtract 68 − 18 = 50, then divide 50 ÷ 5 = 10.`),e:tr("בודקים תמיד בהצבה: 18 + 10 × 5 = 68 ✓",`Always check by putting the number in: 18 + 10 × 5 = 68 ✓`)}]},
 {id:"b3",part:1,emoji:"➗",name:tr("סימני התחלקות",`Divisibility rules`),desc:tr("התחלקות ב־2, 3, 5 ו־10",`Divisibility by 2, 3, 5 and 10`),gen:genB3,
  learn:[
   {t:tr("סימני התחלקות",`Divisibility rules`),x:tr("ב־2: הספרה האחרונה זוגית. ב־5: הספרה האחרונה 0 או 5. ב־10: הספרה האחרונה 0. ב־3: סכום הספרות מתחלק ב־3.",`By 2: the last digit is even. By 5: the last digit is 0 or 5. By 10: the last digit is 0. By 3: the sum of the digits is divisible by 3.`),e:tr("המספר 5,430: נגמר ב־0 (מתחלק ב־2, 5, 10) וסכום ספרותיו 12 (מתחלק ב־3).",`The number 5,430: it ends in 0 (divisible by 2, 5, 10) and the sum of its digits is 12 (divisible by 3).`)},
   {t:tr("למה מתחלק ב־10 ⇒ מתחלק ב־2 וב־5?",`Why does divisible by 10 ⇒ divisible by 2 and by 5?`),x:tr("כי 10 = 2 × 5. אם מספר הוא כפולה של 10, הוא גם כפולה של 2 ושל 5.",`Because 10 = 2 × 5. If a number is a multiple of 10, it is also a multiple of 2 and of 5.`),e:tr("70 = 7 × 10 = 7 × 2 × 5 — לכן 70 מתחלק גם ב־2 וגם ב־5.",`70 = 7 × 10 = 7 × 2 × 5, so 70 is divisible by both 2 and 5.`)}]},
 {id:"b4",part:1,emoji:"🎯",name:tr("אומדן והערכה",`Estimating`),desc:tr("מעריכים תוצאות בלי לחשב בדיוק",`Estimate results without calculating exactly`),gen:genB4,
  learn:[
   {t:tr("אומדן חכם",`Smart estimating`),x:tr("מעגלים את המספרים למספרים ״נוחים״ ומחשבים בערך. באומדן לא צריך תשובה מדויקת — צריך תשובה קרובה!",`Round the numbers to "easy" numbers and calculate approximately. An estimate doesn't need an exact answer. It needs a close answer!`),e:"502,100 − 184,350 ≈ 500,000 − 180,000 = 320,000."}]},
 {id:"b5",part:1,emoji:"🧮",name:tr("ארבע פעולות במספרים שלמים",`Four operations with whole numbers`),desc:tr("חיבור, חיסור, כפל וחילוק במאונך",`Addition, subtraction, multiplication and division in columns`),gen:genB5,
  learn:[
   {t:tr("טיפים לחישוב במאונך",`Tips for calculating in columns`),x:tr("חיבור וחיסור: מסדרים ספרה מתחת לספרה (יחידות מתחת ליחידות!). כפל במספר דו־ספרתי: כופלים בכל ספרה בנפרד ומחברים. חילוק ארוך: מחלקים, כופלים, מחסירים, מורידים.",`Addition and subtraction: put digit under digit (ones under ones!). Multiplying by a two-digit number: multiply by each digit separately and add. Long division: divide, multiply, subtract, bring down.`),e:"346 × 15 = 346 × 10 + 346 × 5 = 3,460 + 1,730 = 5,190."}]},
 {id:"b6",part:1,emoji:"💎",name:tr("מספרים ראשוניים ופריקים",`Prime and composite numbers`),desc:tr("ראשוני מתחלק רק ב־1 ובעצמו",`A prime number is divisible only by 1 and itself`),gen:genB6,
  learn:[
   {t:tr("ראשוני או פריק?",`Prime or composite?`),x:tr("מספר ראשוני מתחלק רק ב־1 ובעצמו (כמו 2, 3, 5, 7, 11, 29, 37). מספר פריק מתחלק בעוד מספרים. זהירות: 51 = 3 × 17 הוא פריק! וגם 91 = 7 × 13.",`A prime number is divisible only by 1 and itself (like 2, 3, 5, 7, 11, 29, 37). A composite number is divisible by other numbers too. Careful: 51 = 3 × 17 is composite! And also 91 = 7 × 13.`),e:tr("המספר 1 אינו ראשוני ואינו פריק.",`The number 1 is neither prime nor composite.`)}]},
 {id:"b7",part:1,emoji:"🔟",name:tr("שברים עשרוניים — מבנה וערך",`Decimals: structure and value`),desc:tr("עשיריות, מאיות ואלפיות, פירוק והשוואה",`Tenths, hundredths and thousandths, expanded form and comparing`),gen:genB7,
  learn:[
   {t:tr("ערך הספרה",`The value of a digit`),x:tr("במספר 15.378: הספרה 3 היא עשיריות (0.3), הספרה 7 היא מאיות (0.07), והספרה 8 היא אלפיות (0.008).",`In the number 15.378: the digit 3 is tenths (0.3), the digit 7 is hundredths (0.07), and the digit 8 is thousandths (0.008).`),e:tr("סופרים מקומות אחרי הנקודה: מקום ראשון = עשיריות, שני = מאיות, שלישי = אלפיות.",`Count the places after the decimal point: first place = tenths, second = hundredths, third = thousandths.`)},
   {t:tr("מעשרוני לשבר פשוט",`From a decimal to a fraction`),x:tr("0.12 = 12/100, ומצמצמים ב־4: 3/25. תמיד מצמצמים ככל האפשר!",`0.12 = 12/100, and simplifying by 4: 3/25. Always simplify as much as you can!`),e:"0.5 = 5/10 = 1/2. 0.25 = 25/100 = 1/4."}]},
 {id:"b8",part:1,emoji:"💰",name:tr("פעולות בשברים עשרוניים",`Operations with decimals`),desc:tr("חיבור וחיסור עשרוניים והשלמה לשלם",`Adding and subtracting decimals and completing to a whole`),gen:genB8,
  learn:[
   {t:tr("מחברים עשרוניים",`Adding decimals`),x:tr("מסדרים נקודה מתחת לנקודה! 5.8 + 3.45: כותבים 5.80 מעל 3.45 ומחברים רגיל.",`Put decimal point under decimal point! 5.8 + 3.45: write 5.80 above 3.45 and add as usual.`),e:"7.2 − 2.85 = 7.20 − 2.85 = 4.35."}]},
 {id:"b9",part:1,emoji:"🍕",name:tr("חישובים בשברים פשוטים",`Calculating with fractions`),desc:tr("חיבור, חיסור וכפל — מכנים שווים ושונים, מספרים מעורבים",`Addition, subtraction and multiplication: equal and different denominators, mixed numbers`),gen:genB9,
  learn:[
   {t:tr("מחברים שברים",`Adding fractions`),x:tr("מכנים שווים: מחברים רק את המונים. מכנים שונים: מוצאים מכנה משותף קודם! ובסוף — מצמצמים.",`Equal denominators: add only the numerators. Different denominators: first find a common denominator! And at the end, simplify.`),e:tr("2/5 + 3/10: מכנה משותף 10 ← 4/10 + 3/10 = 7/10.",`2/5 + 3/10: common denominator 10 → 4/10 + 3/10 = 7/10.`)},
   {t:tr("מספר מעורב × או −",`Mixed number × or −`),x:tr("הופכים לשבר מדומה, מחשבים, והופכים בחזרה למעורב. כפל שלם בשבר: כופלים את השלם במונה.",`Change to an improper fraction, calculate, and change back to a mixed number. Whole number times a fraction: multiply the whole number by the numerator.`),e:tr("6 × 3/8 = 18/8 = 9/4 — כלומר 2 ורבע.",`6 × 3/8 = 18/8 = 9/4, which is 2 and a quarter.`)}]},
 {id:"c",part:2,emoji:"📖",name:tr("בעיות מילוליות",`Word problems`),desc:tr("שברים, כסף ועודף, היקף, חלוקה, חילוק עם שארית, ממוצע ועוד",`Fractions, money and change, perimeter, sharing, division with a remainder, average and more`),gen:(L)=>pick(WP_GENS)(),bankDraw:(slot)=>WP_GENS[slot%WP_GENS.length](),
  learn:[
   {t:tr("המתכון לבעיה מילולית",`The recipe for a word problem`),x:tr("1) קוראים עד הסוף. 2) מסמנים: מה ידוע? מה שואלים? 3) כותבים תרגיל. 4) פותרים. 5) בודקים שהתשובה הגיונית וכותבים אותה במשפט.",`1) Read to the end. 2) Mark: what do we know? What is the question? 3) Write the calculation. 4) Solve. 5) Check that the answer makes sense and write it in a sentence.`),e:tr("״חלק מהכמות״ = כופלים את הכמות בשבר. ״נותר״ = מחסירים ממה שהיה.",`"A part of the amount" = multiply the amount by the fraction. "Left" = subtract from what there was.`)},
   {t:tr("מילון קצר",`A short dictionary`),x:tr("עודף = הכסף שחוזר אלינו. ממוצע = סכום ÷ כמות. היקף מלבן = (אורך + רוחב) × 2. שטח משולש = בסיס × גובה ÷ 2 — ולהפך: גובה = שטח × 2 ÷ בסיס.",`Change = the money we get back. Average = sum ÷ how many. Perimeter of a rectangle = (length + width) × 2. Area of a triangle = base × height ÷ 2, and backwards: height = area × 2 ÷ base.`),e:tr("בחילוק עם שארית: 250 ÷ 12 = 20 ושארית 10 — 20 קופסאות מלאות ו־10 עוגיות בחוץ.",`In division with a remainder: 250 ÷ 12 = 20 remainder 10, so 20 full boxes and 10 cookies outside.`)}]},
 {id:"d1",part:3,emoji:"🔗",name:tr("סדרות מספרים וחוקיות",`Number sequences and patterns`),desc:tr("מוצאים את המספר החסר ואת הכלל",`Find the missing number and the rule`),gen:genD1,
  learn:[
   {t:tr("איך מגלים חוקיות?",`How do you discover a pattern?`),x:tr("בודקים איך עוברים ממספר למספר: אם כל פעם כופלים באותו מספר — זו סדרת כפל. מחלקים מספר במספר שלפניו כדי לגלות בכמה כופלים.",`Check how to get from one number to the next: if you multiply by the same number each time, it is a multiplying sequence. Divide a number by the one before it to discover what you multiply by.`),e:tr("4, __, 100, 500, 2500: 100 ÷ 5 = 20, 500 ÷ 100 = 5... הכלל: כופלים ב־5. החסר: 4 × 5 = 20.",`4, __, 100, 500, 2500: 100 ÷ 5 = 20, 500 ÷ 100 = 5... The rule: multiply by 5. The missing number: 4 × 5 = 20.`)}]},
 {id:"d2",part:3,emoji:"🧱",name:tr("פירוק עשרוני",`Decimal expanded form`),desc:tr("מפרקים מספר עשרוני לחלקים של עשיריות, מאיות ואלפיות",`Break up a decimal into parts of tenths, hundredths and thousandths`),gen:genD2,
  learn:[
   {t:tr("פירוק עשרוני עם שברים",`Expanded form with fractions`),x:tr("כל ספרה אחרי הנקודה הופכת לשבר: ספרה ראשונה — מונה מעל 10, שנייה — מעל 100, שלישית — מעל 1000.",`Each digit after the decimal point becomes a fraction: first digit = numerator over 10, second = over 100, third = over 1000.`),e:tr("8.47 = 8 + 4/10 + 7/100. ובמספר 15.083: ה־8 היא מאיות (8/100) וה־3 היא אלפיות (3/1000).",`8.47 = 8 + 4/10 + 7/100. And in the number 15.083: the 8 is hundredths (8/100) and the 3 is thousandths (3/1000).`)}]},
 {id:"d3",part:3,emoji:"🪑",name:tr("ערימות — כיסאות וקופסאות",`Stacks: chairs and boxes`),desc:tr("כמה גדלה ערימה עם כל פריט נוסף?",`How much does a stack grow with each extra item?`),gen:genD3,
  learn:[
   {t:tr("הטריק של הערימות",`The stack trick`),x:tr("הפריט הראשון נותן את רוב הגובה, וכל פריט נוסף מוסיף רק קצת. כדי למצוא תוספת לפריט: (גובה הערימה − גובה פריט אחד) ÷ (מספר הפריטים הנוספים).",`The first item gives most of the height, and each extra item adds only a little. To find what each item adds: (height of the stack − height of one item) ÷ (number of extra items).`),e:tr("כיסא 80 ס״מ, ערימת 5 כיסאות 120 ס״מ: התוספת לכיסא = (120 − 80) ÷ 4 = 10 ס״מ. ערימת 9: 80 + 8 × 10 = 160 ס״מ.",`A chair is 80 cm tall, a stack of 5 chairs is 120 cm: each chair adds (120 − 80) ÷ 4 = 10 cm. A stack of 9: 80 + 8 × 10 = 160 cm.`)}]},
 {id:"d4",part:3,emoji:"🥧",name:tr("דיאגרמת עוגה — ענפי ספורט",`Pie chart: sports`),desc:tr("קוראים חלקים מתוך דיאגרמת עוגה",`Read parts from a pie chart`),gen:genD4,
  learn:[
   {t:tr("קוראים דיאגרמת עוגה",`Reading a pie chart`),x:tr("העוגה כולה = השלם (כל התלמידים). כל פרוסה היא חלק מהשלם. אם חצי מהעוגה היא כדורגל — חצי מהתלמידים בחרו כדורגל.",`The whole pie = the whole (all the students). Each slice is a part of the whole. If half of the pie is soccer, half of the students chose soccer.`),e:tr("160 תלמידים, כדורגל = 1/2 ← 80 תלמידים. כדורסל 1/4 ושחייה 1/8 ביחד = 3/8 — פחות מחצי!",`160 students, soccer = 1/2 → 80 students. Basketball 1/4 and swimming 1/8 together = 3/8, less than half!`)}]},
 {id:"d5",part:3,emoji:"📊",name:tr("דיאגרמת עמודות — קריאת ספרים",`Bar chart: reading books`),desc:tr("הכי הרבה, סך הכול וממוצע מתוך דיאגרמה",`The most, the total and the average from a chart`),gen:genD5,
  learn:[
   {t:tr("קוראים דיאגרמת עמודות",`Reading a bar chart`),x:tr("גובה העמודה מול הסקאלה בצד נותן את המספר. ממוצע = סכום כל העמודות ÷ מספר העמודות.",`The height of a bar against the scale at the side gives the number. Average = sum of all the bars ÷ the number of bars.`),e:tr("עמודות 40, 56, 32, 48: הסכום 176, הממוצע 176 ÷ 4 = 44.",`Bars 40, 56, 32, 48: the sum is 176, the average is 176 ÷ 4 = 44.`)}]}
];
const TOPIC_BY_ID = {}; TOPICS.forEach(t=>TOPIC_BY_ID[t.id]=t);
const PARTS=[
 {emoji:"📐",name:tr("חלק א׳ — גאומטריה",`Part A: geometry`),desc:tr("צורות, תכונות ומדידות · שאלות 1–6 בערכה",`Shapes, properties and measuring · questions 1–6 in the kit`)},
 {emoji:"🧮",name:tr("חלק ב׳ — מיומנויות חישוב ומספרים",`Part B: calculating and number skills`),desc:tr("סדר פעולות, התחלקות, שברים ועשרוניים · שאלות 7–15 בערכה",`Order of operations, divisibility, fractions and decimals · questions 7–15 in the kit`)},
 {emoji:"📖",name:tr("חלק ג׳ — בעיות מילוליות מגוונות",`Part C: all kinds of word problems`),desc:tr("סיפורים עם מספרים · שאלות 16–25 בערכה",`Stories with numbers · questions 16–25 in the kit`)},
 {emoji:"🚀",name:tr("חלק ד׳ — העשרה והעמקה",`Part D: going further`),desc:tr("חוקיות, פירוק עשרוני, ערימות ודיאגרמות · שאלות 26–35 בערכה",`Patterns, expanded form, stacks and charts · questions 26–35 in the kit`)}];

/* ================= BANKS: exactly 150 unique questions per topic ================= */
const TOPIC_HINTS = {
  a1:tr("שטח והיקף הם שני דברים שונים: שטח = מכפלת צלעות, היקף = סכום כל הצלעות.",`Area and perimeter are two different things: area = multiplying sides, perimeter = the sum of all the sides.`),
  a2:tr("נזכרים בהגדרת הצורה המדויקת ובודקים את התכונה מולה.",`Remember the exact definition of the shape and check the property against it.`),
  a3:tr("מוחקים אפשרויות: כל רמז פוסל חלק מהצורות, עד שנשארת אחת.",`Cross out possibilities: each clue rules out some of the shapes, until one is left.`),
  a4:tr("שטח משולש = בסיס × גובה ÷ 2. הגובה חייב להיות מאונך לבסיס.",`Area of a triangle = base × height ÷ 2. The height must be perpendicular to the base.`),
  a5:tr("בודקים בציור: גובה = מאונך (90°), טרפז = בדיוק זוג מקבילות אחד.",`Check in the picture: height = perpendicular (90°), trapezoid = exactly one pair of parallel sides.`),
  a6:tr("משווים ל־90° ול־180° — אלו אבני הבוחן של כל הזוויות.",`Compare with 90° and 180°. These are the key angles for all the types.`),
  b1:tr("סדר הפעולות: סוגריים, חזקות, כפל וחילוק, חיבור וחיסור.",`The order of operations: parentheses, powers, multiplication and division, addition and subtraction.`),
  b2:tr("עובדים אחורה בפעולות הפוכות, ובסוף בודקים בהצבה.",`Work backwards with opposite operations, and at the end check by putting the number in.`),
  b3:tr("לכל מספר מחלק יש כלל: 2 — אחדות זוגית, 5 — אחדות 0/5, 10 — אחדות 0, 3 — סכום ספרות.",`Each divisor has a rule: 2: even ones digit, 5: ones digit 0 or 5, 10: ones digit 0, 3: sum of the digits.`),
  b4:tr("מעגלים למספרים נוחים ומחשבים בערך.",`Round to easy numbers and calculate approximately.`),
  b5:tr("מחשבים במאונך, עמודה־עמודה, ובודקים באומדן.",`Calculate in columns, column by column, and check with an estimate.`),
  b6:tr("בודקים חלוקה במספרים הקטנים 2, 3, 5, 7, 11...",`Try dividing by the small numbers 2, 3, 5, 7, 11...`),
  b7:tr("המקום אחרי הנקודה קובע את הערך: עשיריות, מאיות, אלפיות.",`The place after the decimal point decides the value: tenths, hundredths, thousandths.`),
  b8:tr("מסדרים נקודה מתחת לנקודה — ואז כמו מספרים שלמים.",`Put decimal point under decimal point, and then it is just like whole numbers.`),
  b9:tr("מכנים שונים? קודם מכנה משותף. ובסוף מצמצמים.",`Different denominators? First a common denominator. And at the end, simplify.`),
  c:tr("קוראים עד הסוף, מסמנים מה ידוע ומה שואלים, ורק אז כותבים תרגיל.",`Read to the end, mark what we know and what is asked, and only then write a calculation.`),
  d1:tr("בודקים את הקשר בין איברים שכנים: הפרש קבוע או יחס קבוע?",`Check how neighbors are related: always the same difference, or always the same ratio?`),
  d2:tr("כל ספרה אחרי הנקודה הופכת לשבר: מעל 10, מעל 100, מעל 1000.",`Each digit after the decimal point becomes a fraction: over 10, over 100, over 1000.`),
  d3:tr("הראשון נותן את רוב הגובה — כל נוסף מוסיף מעט קבוע.",`The first one gives most of the height. Each extra one adds the same small amount.`),
  d4:tr("העוגה היא השלם. החלק × כל התלמידים = הכמות.",`The pie is the whole. The part × all the students = the amount.`),
  d5:tr("קוראים את המספר שמעל כל עמודה — ומחשבים.",`Read the number above each bar, and calculate.`)
};
return {TOPICS:TOPICS,HINTS:TOPIC_HINTS,srand:srand,fix:fixMath};
})();
