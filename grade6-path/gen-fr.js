/* נוצר אוטומטית מ-math-test-fractions/index.html על ידי tools/build_path6.py. לא לערוך כאן. */
window.P6_FR=(function(){
"use strict";
const TR_=globalThis.TR||{L:h=>h,tr:h=>h,e:x=>x,num:String,and:a=>a.join(" "),cap:s=>s,cnt:(x,w)=>x+" "+w,collect(){},attach:q=>q,keep(){},stale:()=>false};
const tr=TR_.tr, tL=TR_.L, eO=TR_.e, _and=TR_.and, _cap=TR_.cap, _cnt=TR_.cnt;
/* ================================================================
   ערכת חזרה למבחן מתמטיקה ו׳ — מאגר 430 שאלות לכל נושא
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
  s = slashFrac(s);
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
  s = s.replace(/\u0001(\d+)\u0002/g, (m,i)=>atoms[+i]);
  s = s.replace(/\u0003([\uE000-\uF8FF])\u0004/g, (m,ch)=>tags[ch.charCodeAt(0)-0xE000]);
  return s;
}

/* slash fractions (3/8) in plain text -> stacked fractions (horizontal bar) */
function slashFrac(s){
  if(typeof s!=="string" || s.indexOf("/")<0 || s.indexOf("<svg")>=0) return s;
  return s.replace(/(<[^>]+>)|(\d+)\s*\/\s*(\d+)/g, (m,tag,a,b)=> tag? tag : `<span class="frac"><span class="top">${a}</span><span class="bot">${b}</span></span>`);
}
function Q(text, viz, opts, ans, why, meta, hint, steps){
  const F=fixMath;
  return { text: F(text), viz: viz||"", opts: (opts||[]).map(o=>F(o)), ans: F(ans), why: F(why), meta: meta||{}, hint: F(hint||""), steps: steps? steps.map(x=>F(x)) : null };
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
/* 27/12/2026: פעם הושלמו תשובות חסרות בהעתק של הנכונה עם גרשיים, והילד נענש על תשובה נכונה. עכשיו: פחות אפשרויות, אף פעם לא העתק */
function makeOpts(correct, wrongs){
  const seen = new Set([correct]); const ws=[];
  for(const w of wrongs){ if(!seen.has(w)){ seen.add(w); ws.push(w); } if(ws.length>=3) break; }
  return shuffle([correct, ...ws]);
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


/* ================= ILLUSTRATIONS — איורים ================= */
/* Flat, warm, hand-drawn-style INLINE SVG. No external files, no <img>.
   Decorative only (aria-hidden) — the read-aloud button reads the text,
   so illustrations never carry information the voice doesn't.
   Palette: dark green #1d3a2a, green #2b7a5b/#43b581, amber #ffb400,
   orange #ff9f43, cream #fff3cd, soft red #e05252 (sparingly). */
function svgStar(cx, cy, r, color){
  let pts=[];
  for(let i=0;i<10;i++){ const a=-Math.PI/2 + i*Math.PI/5; const rr=i%2? r*0.45 : r;
    pts.push((cx+rr*Math.cos(a)).toFixed(1)+","+(cy+rr*Math.sin(a)).toFixed(1)); }
  return `<polygon points="${pts.join(" ")}" fill="${color}"/>`;
}
function svgRod(x, y, color, w, h){
  w=w||13; h=h||58;
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${color}"/>`;
  for(let i=1;i<10;i++){ const ly=y+h*i/10; s+=`<rect x="${x}" y="${(ly-0.75).toFixed(1)}" width="${w}" height="1.5" fill="#fffdf5"/>`; }
  return s;
}
function svgCube(x, y, sz, color){ return `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" rx="2.5" fill="${color}"/>`; }
const SVG120 = '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">';
const SVG64 = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">';
const SVG80 = '<svg viewBox="0 0 80 60" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">';
const STAGE = '<rect x="2" y="2" width="116" height="86" rx="16" fill="#fffdf5"/>';
const ILLUS = {
  /* Friendly owl mascot with pencil + graduation cap — greets the learner on the home screen */
  mascot: `<svg viewBox="0 0 140 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
<circle cx="70" cy="62" r="56" fill="#fffdf5"/>
<rect x="54" y="4" width="32" height="9" rx="2.5" fill="#14532d"/>
<rect x="60" y="13" width="20" height="7" rx="2" fill="#2b7a5b"/>
<line x1="86" y1="8" x2="92" y2="20" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="92" cy="22" r="3" fill="#ffb400"/>
<path d="M46,32 L52,16 L60,30 Z" fill="#ff9f43"/>
<path d="M94,32 L88,16 L80,30 Z" fill="#ff9f43"/>
<ellipse cx="70" cy="66" rx="34" ry="38" fill="#ff9f43"/>
<ellipse cx="70" cy="80" rx="20" ry="22" fill="#fff3cd"/>
<ellipse cx="38" cy="68" rx="8" ry="17" fill="#f08c1e" transform="rotate(12 38 68)"/>
<ellipse cx="102" cy="68" rx="8" ry="17" fill="#f08c1e" transform="rotate(-12 102 68)"/>
<circle cx="57" cy="52" r="11" fill="#fff"/>
<circle cx="83" cy="52" r="11" fill="#fff"/>
<circle cx="58" cy="53" r="5" fill="#1d3a2a"/>
<circle cx="82" cy="53" r="5" fill="#1d3a2a"/>
<circle cx="60" cy="51" r="1.8" fill="#fff"/>
<circle cx="84" cy="51" r="1.8" fill="#fff"/>
<path d="M66,62 L74,62 L70,70 Z" fill="#f57c00"/>
<circle cx="47" cy="66" r="5" fill="#f6b8b8" opacity="0.8"/>
<circle cx="93" cy="66" r="5" fill="#f6b8b8" opacity="0.8"/>
<rect x="56" y="102" width="12" height="5" rx="2.5" fill="#ffb400"/>
<rect x="72" y="102" width="12" height="5" rx="2.5" fill="#ffb400"/>
<g transform="rotate(28 104 82)"><rect x="100" y="70" width="7" height="24" rx="2" fill="#ffd54f"/><polygon points="100,94 107,94 103.5,103" fill="#2b7a5b"/><rect x="100" y="70" width="7" height="5" rx="2" fill="#e05252"/></g>
</svg>`,
  /* Small feedback minis (64x64, also used inline at 26px) */
  starMini: SVG64 + svgStar(32,32,24,"#ffb400")
    + '<circle cx="25" cy="30" r="2.6" fill="#1d3a2a"/><circle cx="39" cy="30" r="2.6" fill="#1d3a2a"/>'
    + '<path d="M25,38 Q32,44 39,38" stroke="#1d3a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    + '<circle cx="21" cy="36" r="3" fill="#f6b8b8" opacity="0.8"/><circle cx="43" cy="36" r="3" fill="#f6b8b8" opacity="0.8"/></svg>',
  sproutMini: SVG64
    + '<path d="M20,40 L44,40 L41,54 L23,54 Z" fill="#ff9f43"/>'
    + '<rect x="18" y="37" width="28" height="6" rx="3" fill="#f08c1e"/>'
    + '<line x1="32" y1="38" x2="32" y2="26" stroke="#2b7a5b" stroke-width="3" stroke-linecap="round"/>'
    + '<ellipse cx="24" cy="25" rx="8" ry="5" fill="#43b581" transform="rotate(-30 24 25)"/>'
    + '<ellipse cx="40" cy="25" rx="8" ry="5" fill="#43b581" transform="rotate(30 40 25)"/></svg>',
  trophyMini: SVG64
    + '<path d="M20,18 Q10,18 12,27 Q13,33 20,31" stroke="#ffb400" stroke-width="4" fill="none" stroke-linecap="round"/>'
    + '<path d="M44,18 Q54,18 52,27 Q51,33 44,31" stroke="#ffb400" stroke-width="4" fill="none" stroke-linecap="round"/>'
    + '<path d="M20,12 L44,12 L44,26 Q44,36 32,36 Q20,36 20,26 Z" fill="#ffb400"/>'
    + svgStar(32,24,7,"#fffdf5")
    + '<rect x="29" y="36" width="6" height="8" fill="#ffb400"/>'
    + '<rect x="22" y="44" width="20" height="7" rx="3" fill="#ff9f43"/></svg>',
  medalMini: SVG64
    + '<path d="M24,4 L32,24 L20,24 Z" fill="#e05252"/>'
    + '<path d="M40,4 L32,24 L44,24 Z" fill="#ff9f43"/>'
    + '<circle cx="32" cy="40" r="16" fill="#ffb400" stroke="#f08c1e" stroke-width="2"/>'
    + svgStar(32,40,8,"#fffdf5") + '</svg>',
  flagMini: SVG64
    + '<rect x="18" y="8" width="4" height="48" fill="#8d5a2b"/>'
    + '<path d="M22,10 L48,16 L22,24 Z" fill="#43b581"/>'
    + '<circle cx="48" cy="44" r="8" fill="#ffb400"/>'
    + '<line x1="48" y1="32" x2="48" y2="27" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>'
    + '<line x1="60" y1="44" x2="65" y2="44" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>'
    + '<line x1="48" y1="56" x2="48" y2="61" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>'
    + '<rect x="10" y="56" width="44" height="3" rx="1.5" fill="#c8e6c9"/></svg>',
  mapMini: SVG64
    + '<circle cx="32" cy="32" r="24" fill="#fffdf5" stroke="#2b7a5b" stroke-width="3"/>'
    + '<polygon points="32,12 38,32 26,32" fill="#e05252"/>'
    + '<polygon points="26,32 38,32 32,52" fill="#c8e6c9"/>'
    + '<circle cx="32" cy="32" r="3" fill="#1d3a2a"/></svg>',
  rocketMini: SVG64
    + '<path d="M32,6 Q44,18 44,30 L44,40 L20,40 L20,30 Q20,18 32,6 Z" fill="#ff9f43"/>'
    + '<circle cx="32" cy="28" r="7" fill="#bfe6f5" stroke="#fffdf5" stroke-width="2"/>'
    + '<path d="M20,36 L12,48 L20,46 Z" fill="#e05252"/>'
    + '<path d="M44,36 L52,48 L44,46 Z" fill="#e05252"/>'
    + '<path d="M28,40 L36,40 L32,56 Z" fill="#ffb400"/></svg>',
  /* One scene per topic (120x90, white stage) — 21 topics, math-test-prep */
  topics: {},
  /* Small scenes for the part headers (80x60) */
  parts: {
    0: SVG80 + '<polygon points="14,46 34,14 54,46" fill="#e2f6ec" stroke="#2b7a5b" stroke-width="2.5"/>'
      + '<rect x="56" y="26" width="18" height="18" rx="3" fill="#ff9f43"/>'
      + '<line x1="34" y1="14" x2="34" y2="46" stroke="#e05252" stroke-width="2" stroke-dasharray="4 3"/></svg>',
    1: SVG80 + '<circle cx="26" cy="30" r="16" fill="#43b581"/>'
      + '<text x="26" y="37" font-size="22" text-anchor="middle" fill="#fff" font-weight="700">+</text>'
      + '<circle cx="56" cy="30" r="16" fill="#e05252"/>'
      + '<text x="56" y="37" font-size="22" text-anchor="middle" fill="#fff" font-weight="700">−</text></svg>',
    2: SVG80
      + '<path d="M8,14 Q24,9 38,14 L38,46 Q24,41 8,46 Z" fill="#fffdf5" stroke="#2b7a5b" stroke-width="2"/>'
      + '<path d="M72,14 Q56,9 42,14 L42,46 Q56,41 72,46 Z" fill="#fffdf5" stroke="#2b7a5b" stroke-width="2"/>'
      + '<rect x="14" y="22" width="18" height="3" rx="1.5" fill="#c8e6c9"/>'
      + '<rect x="14" y="30" width="18" height="3" rx="1.5" fill="#c8e6c9"/>'
      + '<rect x="48" y="22" width="18" height="3" rx="1.5" fill="#c8e6c9"/>'
      + '<rect x="48" y="30" width="18" height="3" rx="1.5" fill="#c8e6c9"/></svg>',
    3: SVG80
      + '<path d="M40,4 Q50,14 50,26 L50,36 L30,36 L30,26 Q30,14 40,4 Z" fill="#ff9f43"/>'
      + '<circle cx="40" cy="24" r="6" fill="#bfe6f5" stroke="#fffdf5" stroke-width="2"/>'
      + '<path d="M30,32 L22,44 L30,42 Z" fill="#e05252"/>'
      + '<path d="M50,32 L58,44 L50,42 Z" fill="#e05252"/>'
      + '<path d="M36,36 L44,36 L40,50 Z" fill="#ffb400"/></svg>',
  },
};

/* ===== topic illustrations (fractions) ===== */
function frPie(cx,cy,r,n,d,fill){
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#2b7a5b" stroke-width="2"/>`;
  for(let i=0;i<n;i++){ const a0=-Math.PI/2+2*Math.PI*i/d, a1=-Math.PI/2+2*Math.PI*(i+1)/d;
    s+=`<path d="M${cx},${cy} L${(cx+r*Math.cos(a0)).toFixed(1)},${(cy+r*Math.sin(a0)).toFixed(1)} A${r},${r} 0 ${d/n===1?1:0} 1 ${(cx+r*Math.cos(a1)).toFixed(1)},${(cy+r*Math.sin(a1)).toFixed(1)} Z" fill="${fill}"/>`; }
  if(n===d) s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#2b7a5b" stroke-width="2"/>`;
  for(let i=0;i<d;i++){ const a=-Math.PI/2+2*Math.PI*i/d; s+=`<line x1="${cx}" y1="${cy}" x2="${(cx+r*Math.cos(a)).toFixed(1)}" y2="${(cy+r*Math.sin(a)).toFixed(1)}" stroke="#2b7a5b" stroke-width="1.4"/>`; }
  return s;
}
function frSym(t,x,y,sz,col){ return `<text x="${x}" y="${y}" font-size="${sz||26}" text-anchor="middle" fill="${col||"#1d3a2a"}" font-weight="800" direction="ltr" style="unicode-bidi:bidi-override">${t}</text>`; }
function frIll(body){ return SVG120 + STAGE + body + "</svg>"; }
function frBar(x,y,w,h,n,d,fill){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#2b7a5b" stroke-width="2"/>`; s+=`<rect x="${x}" y="${y}" width="${w*n/d}" height="${h}" fill="${fill}"/>`; for(let i=1;i<d;i++) s+=`<line x1="${x+w*i/d}" y1="${y}" x2="${x+w*i/d}" y2="${y+h}" stroke="#2b7a5b" stroke-width="1.2"/>`; return s; }
ILLUS.topics = {
  f1: frIll(frPie(30,45,22,1,2,"#43b581")+frSym("=",60,54)+frPie(90,45,22,2,4,"#43b581")),
  f2: frIll(frPie(30,45,22,4,4,"#ffb400")+frPie(75,45,22,1,4,"#ffb400")+frSym("1¼",103,80,14)),
  f3: frIll(frBar(14,20,92,16,3,4,"#43b581")+frBar(14,50,92,16,2,3,"#ff9f43")+frSym("&gt;",60,16,12)),
  f4: frIll(frPie(26,45,20,1,3,"#43b581")+frSym("+",60,54)+frPie(94,45,20,1,4,"#ffb400")),
  f5: frIll(frPie(26,45,20,3,4,"#43b581")+frSym("−",60,54)+frPie(94,45,20,1,4,"#e05252")),
  f6: frIll(frSym("2¾",28,56,28,"#2b7a5b")+frSym("+",60,54)+frSym("1½",92,56,28,"#e05252")),
  f7: frIll(frBar(12,28,96,26,3,4,"#ff9f43")+frSym("¾ × 20",60,76,16)),
  f8: `${SVG120}${STAGE}<rect x="24" y="14" width="72" height="60" fill="#fff" stroke="#2b7a5b" stroke-width="2"/><rect x="24" y="14" width="48" height="30" fill="#43b581" opacity=".8"/><line x1="48" y1="14" x2="48" y2="74" stroke="#2b7a5b"/><line x1="72" y1="14" x2="72" y2="74" stroke="#2b7a5b"/><line x1="24" y1="44" x2="96" y2="44" stroke="#2b7a5b"/>${frSym("×",60,86,14)}</svg>`,
  f9: frIll(frBar(12,22,96,22,1,1,"#ffb400")+frBar(12,50,96,22,1,4,"#43b581").replace(/<rect x="12" y="50"[^>]*fill="#fff"[^>]*\/>/,"")+frSym("÷",60,16,14)),
  f10: frIll(frPie(26,45,20,3,4,"#43b581")+frSym("÷",60,54)+frPie(94,45,20,3,8,"#ffb400")),
  f11: frIll(frSym("( + ) × ÷",60,54,22,"#2b7a5b")),
  w1: frIll('<circle cx="60" cy="44" r="26" fill="#fff" stroke="#1d3a2a" stroke-width="2.5"/><polygon points="60,32 70,40 66,52 54,52 50,40" fill="#1d3a2a"/><line x1="60" y1="32" x2="60" y2="18" stroke="#1d3a2a" stroke-width="2"/>'),
  w2: frIll('<rect x="18" y="38" width="84" height="22" rx="8" fill="#e05252"/><rect x="34" y="26" width="48" height="16" rx="6" fill="#ff9f43"/><circle cx="38" cy="62" r="9" fill="#1d3a2a"/><circle cx="82" cy="62" r="9" fill="#1d3a2a"/>'),
  w3: frIll('<rect x="20" y="34" width="80" height="34" rx="4" fill="#ffb400"/><circle cx="36" cy="30" r="6" fill="#ffb400" stroke="#d99a00" stroke-width="2"/><circle cx="60" cy="30" r="6" fill="#ffb400" stroke="#d99a00" stroke-width="2"/><circle cx="84" cy="30" r="6" fill="#ffb400" stroke="#d99a00" stroke-width="2"/>'+frSym("✍",60,60,24,"#1d3a2a"))
};
ILLUS.parts[0] = SVG80 + frPie(40,30,22,3,4,"#43b581") + "</svg>";
ILLUS.parts[2] = SVG80 + frSym("×",24,40,30,"#e05252") + frSym("÷",56,40,30,"#2b7a5b") + "</svg>";

/* ================= OPEN (TYPED) ANSWERS — שאלות פתוחות ================= */
function openInputHTML(){
  return tr(`<div class="openbox" dir="ltr"><input class="oi oi-w" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="שלם" aria-label="מספר שלם"><span class="oi-fr"><input class="oi oi-n" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="מונה" aria-label="מונה"><i class="oi-line"></i><input class="oi oi-d" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="מכנה" aria-label="מכנה"></span></div>`,`<div class="openbox" dir="ltr"><input class="oi oi-w" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="whole" aria-label="Whole number"><span class="oi-fr"><input class="oi oi-n" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="top" aria-label="Numerator (top)"><i class="oi-line"></i><input class="oi oi-d" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="bottom" aria-label="Denominator (bottom)"></span></div>`);
}
function readOpen(box){ const g=c=>box.querySelector(c).value.trim(); return {w:g(".oi-w"),n:g(".oi-n"),d:g(".oi-d")}; }
function openJudge(q, inp){
  const has=s=>s!=="" && s!==null && s!==undefined;
  if(!has(inp.w) && !has(inp.n) && !has(inp.d)) return {st:"empty", msg:tr("כתבו תשובה במשבצות 🙂",`Write your answer in the boxes 🙂`)};
  const ok=s=>/^\d+$/.test(s);
  if((has(inp.w)&&!ok(inp.w)) || (has(inp.n)&&!ok(inp.n)) || (has(inp.d)&&!ok(inp.d))) return {st:"incomplete", msg:tr("כותבים רק ספרות — בלי רווחים ובלי סימנים.",`Write digits only, with no spaces or signs.`)};
  if(has(inp.n)!==has(inp.d)) return {st:"incomplete", msg:tr("בשבר צריך לכתוב גם מונה (למעלה) וגם מכנה (למטה).",`A fraction needs both a numerator (top) and a denominator (bottom).`)};
  const w=has(inp.w)? parseInt(inp.w,10):0, hasF=has(inp.n), n=hasF? parseInt(inp.n,10):0, d=hasF? parseInt(inp.d,10):1;
  if(d<=0) return {st:"incomplete", msg:tr("המכנה לא יכול להיות 0.",`The denominator can't be 0.`)};
  const val=R(w*d+n,d), o=q.open;
  if(!(val.n===o.n && val.d===o.d)) return {st:"wrong"};
  if(hasF && n>0 && gcd(n,d)>1) return {st:"unreduced", msg:tr("הערך נכון! אבל השבר לא מצומצם — צמצמו עד הסוף.",`The value is correct! But the fraction isn't in simplest form. Keep simplifying.`)};
  if(hasF && w>0 && n>=d) return {st:"form", msg:tr("הערך נכון, אבל במספר מעורב החלק השברי חייב להיות קטן מ־1.",`The value is correct, but in a mixed number the fraction part must be less than 1.`)};
  if(o.fmt==="improper" && hasF && w>0) return {st:"form", msg:tr("הערך נכון! בקשו שבר מדומה — בלי שלם (למשל 17/5).",`The value is correct! The question asks for an improper fraction, with no whole number (for example 17/5).`)};
  if(o.fmt==="mixed" && val.d!==1 && val.n>val.d && !(hasF && w>0)) return {st:"form", msg:tr("הערך נכון! כתבו אותו כמספר מעורב (שלם ושבר).",`The value is correct! Write it as a mixed number (a whole number and a fraction).`)};
  return {st:"ok"};
}
function selCorrect(q, s){ if(q.open) return !!s && openJudge(q,s).st==="ok"; return s===q.ans; }
function openStatusHTML(q, s){
  if(!s) return tr(`<div class="openans bad">לא ענית. 📌 התשובה הנכונה: ${q.ans}</div>`,`<div class="openans bad">No answer. 📌 The correct answer: ${eO(q.ans)}</div>`);
  const j=openJudge(q,s);
  if(j.st==="ok") return tr(`<div class="openans ok">✅ נכון! ${q.ans}</div>`,`<div class="openans ok">✅ Correct! ${eO(q.ans)}</div>`);
  if(j.st==="wrong") return tr(`<div class="openans bad">❌ לא מדויק. 📌 התשובה הנכונה: ${q.ans}</div>`,`<div class="openans bad">❌ Not quite. 📌 The correct answer: ${eO(q.ans)}</div>`);
  return tr(`<div class="openans bad">${j.msg||""} 📌 התשובה המצופה: ${q.ans}</div>`,`<div class="openans bad">${eO(j.msg||"")} 📌 The expected answer: ${eO(q.ans)}</div>`);
}

/* ================= FRACTIONS TOOLKIT — פעולות בשברים ================= */
function lcm(a,b){ return a*b/gcd(a,b); }
function R(n,d){ if(d===undefined) d=1; if(d<0){ n=-n; d=-d; } const g=gcd(n,d); return {n:n/g,d:d/g}; }
const radd=(a,b)=>R(a.n*b.d+b.n*a.d,a.d*b.d), rsub=(a,b)=>R(a.n*b.d-b.n*a.d,a.d*b.d);
const rmul=(a,b)=>R(a.n*b.n,a.d*b.d), rdiv=(a,b)=>R(a.n*b.d,a.d*b.n);
const rcmp=(a,b)=>a.n*b.d-b.n*a.d;
function fr(n,d){ return fracHTML(n,d); }
function fm(r){ return dispFrac(r.n,r.d); }
function fi(r){ return fracHTML(r.n,r.d); }
function rt(r){ return r.d===1? String(r.n) : r.n+"/"+r.d; }
function mt(r){ const w=Math.floor(r.n/r.d), n=r.n%r.d; return n===0? String(w) : w===0? n+"/"+r.d : w+" "+n+"/"+r.d; }
function mixR(w,n,d){ return R(w*d+n,d); }
function frOf(r){ return r.d===1? `<span class="m">${r.n}</span>` : (r.n>r.d? fm(r) : fi(r)); }
function wrongOpts(r, cands){
  const out=[], seen=new Set([rt(r)]);
  const add=x=>{ if(!x||!(x.d>0)||x.n<=0) return; const k=rt(x); if(seen.has(k)) return; seen.add(k); out.push(x); };
  (cands||[]).forEach(add);
  const pad = r.d===1
    ? [R(r.n+1),R(r.n-1),R(r.n+2),R(r.n-2),R(r.n+10),R(r.n*2),R(r.n+5),R(r.n-5)]
    : [R(r.n+1,r.d),R(r.n,r.d+1),R(Math.max(1,r.n-1),r.d),R(r.n+r.d,r.d),R(r.n*2,r.d),R(r.n,r.d*2),R(r.n+2,r.d),R(r.n,r.d+2),R(r.d,r.n),R(r.n+1,r.d+1)];
  pad.forEach(add);
  return out;
}
/* FQ: r = exact result; wrongStr = raw-HTML distractors for typical errors; open = typed answer */
function FQ(o){
  const r=o.r, fmt=o.fmt||"auto", L=o.L||2;
  const show=x=> fmt==="improper"? fi(x) : fm(x);
  const open = o.open!==undefined? o.open : (L===3? rand()<0.6 : L===2? rand()<0.3 : rand()<0.1);
  const cor=show(r);
  const ws=(o.wrongStr||[]).filter(s=>s!==cor);
  const rest=wrongOpts(r,o.wrongs).map(show);
  const q=Q(o.text, o.viz||"", open? [] : makeOpts(cor, ws.concat(rest)), cor, o.why, Object.assign({val:rt(r)},o.meta||{}), o.hint, o.steps);
  if(open) q.open={n:r.n,d:r.d,fmt:fmt};
  if(o.note) q.text=tr(q.text+o.note, eO(q.text)+eO(o.note));
  return q;
}
function addSteps(a,b,sub){
  const Lc=lcm(a.d,b.d), e1=a.n*(Lc/a.d), e2=b.n*(Lc/b.d), s=sub? e1-e2 : e1+e2, res=R(s,Lc), op=sub?"−":"+";
  const st=[];
  if(a.d===b.d) st.push(tr(`המכנים שווים (${a.d}) — עובדים רק על המונים, והמכנה לא משתנה`,`The denominators are equal (${a.d}), so work only with the numerators. The denominator doesn't change`));
  else { st.push(tr(`מכנה משותף: ${Lc} (כפולה משותפת של ${a.d} ושל ${b.d})`,`Common denominator: ${Lc} (a common multiple of ${a.d} and ${b.d})`)); const ex=[]; if(Lc!==a.d) ex.push(`${a.n}/${a.d} = ${e1}/${Lc}`); if(Lc!==b.d) ex.push(`${b.n}/${b.d} = ${e2}/${Lc}`); st.push(tr(`מרחיבים: ${ex.join(" ו־")}`,`Expand: ${ex.join(" and ")}`)); }
  st.push(tr(`${sub?"מחסרים":"מחברים"} את המונים: ${e1} ${op} ${e2} = ${s}, כלומר ${s}/${Lc}`,`${sub?"Subtract":"Add"} the numerators: ${e1} ${op} ${e2} = ${s}, so ${s}/${Lc}`));
  if(res.d!==Lc || res.n>res.d) st.push(tr(`מצמצמים ו/או הופכים למספר מעורב: ${mt(res)}`,`Simplify and/or change to a mixed number: ${mt(res)}`));
  return st;
}
function mixSteps(a,b,sub){
  const Lc=lcm(a.d,b.d), n1=a.n*(Lc/a.d), n2=b.n*(Lc/b.d), st=[];
  let W1=a.w, N1=n1;
  if(a.d!==b.d){ const ex=[]; if(Lc!==a.d) ex.push(`${a.n}/${a.d} = ${n1}/${Lc}`); if(Lc!==b.d) ex.push(`${b.n}/${b.d} = ${n2}/${Lc}`); st.push(tr(`מביאים למכנה משותף ${Lc}: ${ex.join(" ו־")}`,`Change to the common denominator ${Lc}: ${ex.join(" and ")}`)); }
  if(!sub){
    const W=a.w+b.w, F=n1+n2;
    st.push(tr(`מחברים שלמים: ${a.w} + ${b.w} = ${W}, ומחברים שברים: ${n1}/${Lc} + ${n2}/${Lc} = ${F}/${Lc}`,`Add the whole numbers: ${a.w} + ${b.w} = ${W}, and add the fractions: ${n1}/${Lc} + ${n2}/${Lc} = ${F}/${Lc}`));
    if(F>=Lc) st.push(tr(`${F}/${Lc} הוא יותר משלם — מוציאים שלם אחד: ${W+1} ועוד ${F-Lc}/${Lc}`,`${F}/${Lc} is more than one whole, so take out one whole: ${W+1} and ${F-Lc}/${Lc}`));
  } else {
    if(N1<n2){ st.push(tr(`אי אפשר להחסיר ${n2}/${Lc} מ־${N1}/${Lc} — לווים שלם אחד מהשלמים: ${W1} ← ${W1-1}, והשבר נהיה ${N1+Lc}/${Lc}`,`We can't subtract ${n2}/${Lc} from ${N1}/${Lc}, so borrow one whole: ${W1} → ${W1-1}, and the fraction becomes ${N1+Lc}/${Lc}`)); W1--; N1+=Lc; }
    st.push(tr(`מחסרים שלמים: ${W1} − ${b.w} = ${W1-b.w}, ומחסרים שברים: ${N1}/${Lc} − ${n2}/${Lc} = ${N1-n2}/${Lc}`,`Subtract the whole numbers: ${W1} − ${b.w} = ${W1-b.w}, and subtract the fractions: ${N1}/${Lc} − ${n2}/${Lc} = ${N1-n2}/${Lc}`));
  }
  const res=(sub? rsub : radd)(mixR(a.w,a.n,a.d), mixR(b.w,b.n,b.d));
  st.push(tr(`התוצאה (מצומצמת): ${mt(res)}`,`The result (simplified): ${mt(res)}`));
  return st;
}
function dpair(L){
  if(L===1){ const d=pick([4,5,6,7,8,9,10,12]); return [d,d]; }
  if(L===2){ const d=pick([2,3,4,5,6]); const k=pick([2,3,4]); const big=d*k; return rnd(0,1)? [d,big] : [big,d]; }
  return pick([[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8],[4,9],[3,10],[7,10],[2,7],[4,7],[6,8],[4,6],[9,12],[6,9],[8,12],[2,9]]);
}
function propN(d){ return rnd(1,d-1); }
function cop(b){ const c=[]; for(let i=1;i<b;i++) if(gcd(i,b)===1) c.push(i); return pick(c); }
function qfr(top,bot){ return `<span class="frac"><span class="top">${top}</span><span class="bot">${bot}</span></span>`; }
const _say=st=>tr(st.join(". ")+".", st.map(eO).join(". ")+".");
function TOK(q,html){ const T=`<span class="m">${html}</span>`; q.text=tr(q.text.replace("⟬T⟭",T), String(eO(q.text)).replace("⟬T⟭",T)); return q; }
function wholes(w){ return w===1? tr("שלם אחד",`one whole`) : tr(w+" שלמים",`${w} wholes`); }

/* ===== f1 — צמצום והרחבה ===== */
function genF1(L){
  const kind = L===1? pick([1,1,2,5]) : L===2? pick([1,2,3,4,5]) : pick([2,3,4,4,6]);
  if(kind===1){
    const [a,b]=pick([[1,2],[1,3],[2,3],[3,4],[1,4],[2,5],[3,5],[1,5],[5,6],[3,8],[5,8],[7,10],[4,9]]); const k=rnd(2,L===1?5:9);
    return TOK(FQ({L, r:R(a*k), text:tr(`השלימו את המספר החסר: ⟬T⟭`,`Complete the missing number: ⟬T⟭`),
      why:tr(`המכנה גדל פי ${k} (${b} ← ${b*k}), לכן גם המונה צריך לגדול פי ${k}: ${a} × ${k} = ${a*k}.`,`The denominator is ${k} times greater (${b} → ${b*k}), so the numerator must also be ${k} times greater: ${a} × ${k} = ${a*k}.`),
      hint:tr("מה עשו למכנה? אותו הדבר עושים גם למונה.",`What was done to the denominator? Do the same to the numerator.`),
      steps:[tr(`בודקים בכמה כפלו את המכנה: ${b} × ${k} = ${b*k}`,`Check what the denominator was multiplied by: ${b} × ${k} = ${b*k}`),tr(`כופלים את המונה באותו מספר: ${a} × ${k} = ${a*k}`,`Multiply the numerator by the same number: ${a} × ${k} = ${a*k}`),tr(`התשובה: ${a*k}`,`The answer: ${a*k}`)]}), `${fr(a,b)} = ${qfr("?",b*k)}`);
  }
  if(kind===2){
    const [p,q]=pick([[1,2],[1,3],[2,3],[3,4],[2,5],[3,5],[5,6],[3,8],[5,8],[7,10],[4,9],[5,12],[7,9],[8,15]]);
    const g=rnd(2,L===1?4:L===2?7:12); const a=p*g, b=q*g;
    const part=[2,3,5].filter(x=>g%x===0 && x<g).map(x=>fr(a/x,b/x));
    return FQ({L, r:R(p,q), wrongStr:part, text:tr(`צמצמו את השבר עד הסוף: ${fr(a,b)}`,`Write the fraction in simplest form: ${fr(a,b)}`),
      why:tr(`המחלק המשותף הגדול של ${a} ו־${b} הוא ${g}. ${a} ÷ ${g} = ${p}, ${b} ÷ ${g} = ${q}. התוצאה: ${p}/${q}.`,`The greatest common factor of ${a} and ${b} is ${g}. ${a} ÷ ${g} = ${p}, ${b} ÷ ${g} = ${q}. The result: ${p}/${q}.`),
      hint:tr("מחפשים מספר שמחלק גם את המונה וגם את המכנה — ומחלקים את שניהם.",`Look for a number that divides both the numerator and the denominator, and divide both by it.`),
      steps:[tr(`מוצאים מחלק משותף של ${a} ושל ${b}: ${g}`,`Find a common factor of ${a} and ${b}: ${g}`),tr(`מחלקים את המונה: ${a} ÷ ${g} = ${p}`,`Divide the numerator: ${a} ÷ ${g} = ${p}`),tr(`מחלקים את המכנה: ${b} ÷ ${g} = ${q}`,`Divide the denominator: ${b} ÷ ${g} = ${q}`),tr(`התוצאה: ${p}/${q} — אי אפשר לצמצם עוד`,`The result: ${p}/${q}. It can't be simplified any more`)]});
  }
  if(kind===3){
    const [a,b]=pick([[1,2],[1,3],[2,3],[3,4],[2,5],[3,5],[5,6],[3,8],[4,7],[5,9]]); const k=rnd(2,6);
    const corr=fr(a*k,b*k);
    return Q(tr(`איזה מהשברים הבאים שווה ל־${fr(a,b)}?`,`Which of these fractions is equal to ${fr(a,b)}?`),"",makeOpts(corr,[fr(a*k+1,b*k),fr(a*k,b*k+1),fr(a+k,b+k),fr(a*k,b*k+2)]),corr,
      tr(`כופלים את המונה ואת המכנה באותו מספר (${k}): ${a}×${k} = ${a*k}, ${b}×${k} = ${b*k}. לכן ${a}/${b} = ${a*k}/${b*k}. חיבור מספר לשניהם (כמו ${a+k}/${b+k}) משנה את הערך!`,`Multiply the numerator and the denominator by the same number (${k}): ${a}×${k} = ${a*k}, ${b}×${k} = ${b*k}. So ${a}/${b} = ${a*k}/${b*k}. Adding a number to both (like ${a+k}/${b+k}) changes the value!`),
      {val:a+"/"+b},tr("שבר שווה מקבלים רק בכפל או בחילוק — לא בחיבור!",`You get an equal fraction only by multiplying or dividing, not by adding!`),
      [tr(`צריך לכפול (או לחלק) את המונה והמכנה באותו מספר`,`Multiply (or divide) the numerator and the denominator by the same number`),tr(`${a} × ${k} = ${a*k} ו־${b} × ${k} = ${b*k}`,`${a} × ${k} = ${a*k} and ${b} × ${k} = ${b*k}`),tr(`התשובה: ${a*k}/${b*k}`,`The answer: ${a*k}/${b*k}`)]);
  }
  if(kind===4){
    const [p,q]=pick([[1,2],[1,3],[2,3],[3,4],[2,5],[3,5],[5,6],[3,8],[4,7],[5,9]]); const k=rnd(2,L===3?9:6);
    return TOK(FQ({L, r:R(q), text:tr(`השלימו את המכנה החסר: ⟬T⟭`,`Complete the missing denominator: ⟬T⟭`),
      why:tr(`המונה גדל פי ${k} (${p} ← ${p*k}), לכן גם המכנה גדל פי ${k}. המכנה החסר הוא ${q}: ${p}/${q} = ${p*k}/${q*k}.`,`The numerator is ${k} times greater (${p} → ${p*k}), so the denominator is also ${k} times greater. The missing denominator is ${q}: ${p}/${q} = ${p*k}/${q*k}.`),
      hint:tr("משווים: המונה והמכנה בשבר הגדול הם פי כמה מהקטן?",`Compare: how many times greater are the numerator and denominator of the fraction with the bigger numbers?`),
      steps:[tr(`המונה: ${p} ← ${p*k}, כלומר ×${k}`,`The numerator: ${p} → ${p*k}, so ×${k}`),tr(`אז המכנה החסר הוא ${q*k} ÷ ${k} = ${q}`,`So the missing denominator is ${q*k} ÷ ${k} = ${q}`),tr(`התשובה: ${q}`,`The answer: ${q}`)]}), `${qfr(p,"?")} = ${fr(p*k,q*k)}`);
  }
  if(kind===5){
    const [a,b]=pick([[2,3],[3,4],[1,5],[2,7],[5,6],[3,8],[4,9],[7,10]]); const k=rnd(2,7), t=rnd(0,1)===1;
    const c = t? a*k : a*k+(rnd(0,1)?1:-1)||a*k+1; const d=t? b*k : b*k;
    return Q(tr(`נכון או לא נכון: ${fr(a,b)} = ${fr(c,d)}`,`True or false: ${fr(a,b)} = ${fr(c,d)}`),"",YESNO.slice(),t?tr("נכון",`True`):tr("לא נכון",`False`),
      t? tr(`כופלים מונה ומכנה ב־${k}: ${a}×${k} = ${a*k} ו־${b}×${k} = ${b*k}. הטענה נכונה.`,`Multiply the numerator and denominator by ${k}: ${a}×${k} = ${a*k} and ${b}×${k} = ${b*k}. The statement is true.`) : tr(`${a}/${b} שווה ל־${a*k}/${b*k}, ולא ל־${c}/${d}. הטענה לא נכונה.`,`${a}/${b} is equal to ${a*k}/${b*k}, not to ${c}/${d}. The statement is false.`),
      {val:t?"t":"f"},tr("בודקים: בכמה כפלו את המכנה? האם המונה הוכפל באותו מספר?",`Check: what was the denominator multiplied by? Was the numerator multiplied by the same number?`),
      [tr(`מה עשו למכנה? ${b} ← ${d} (פי ${d/b})`,`What was done to the denominator? ${b} → ${d} (times ${d/b})`),tr(`האם המונה ${a} הוכפל באותו מספר? ${a} × ${d/b} = ${a*d/b}`,`Was the numerator ${a} multiplied by the same number? ${a} × ${d/b} = ${a*d/b}`),t?tr("כן — הטענה נכונה",`Yes, the statement is true`):tr("לא — הטענה לא נכונה",`No, the statement is false`)]);
  }
  /* kind 6 — improper reduce, L3 */
  const [p,q]=pick([[5,2],[7,3],[9,4],[11,5],[13,6],[7,4],[8,3],[11,4]]); const g=rnd(2,6);
  return FQ({L, r:R(p,q), text:tr(`צמצמו עד הסוף: ${fr(p*g,q*g)}`,`Write in simplest form: ${fr(p*g,q*g)}`),
    why:tr(`מחלקים מונה ומכנה ב־${g}: ${p*g}/${q*g} = ${p}/${q} = ${mt(R(p,q))}.`,`Divide the numerator and denominator by ${g}: ${p*g}/${q*g} = ${p}/${q} = ${mt(R(p,q))}.`), hint:tr("מחלקים את המונה והמכנה באותו מספר.",`Divide the numerator and the denominator by the same number.`),
    steps:[tr(`מחלק משותף: ${g}`,`Common factor: ${g}`),`${p*g} ÷ ${g} = ${p}, ${q*g} ÷ ${g} = ${q}`,tr(`התוצאה: ${p}/${q} = ${mt(R(p,q))}`,`The result: ${p}/${q} = ${mt(R(p,q))}`)]});
}

/* ===== f2 — מספר מעורב ושבר מדומה ===== */
function genF2(L){
  const dmax = L===1? 6 : L===2? 10 : 15;
  const kind = L===1? pick([1,2,3]) : pick([1,2,3,4,5,1,2]);
  const d=rnd(2,dmax);
  if(kind===1){
    const w=rnd(1,L===1?5:16); let n=rnd(1,d-1); const r=R(w*d+n,d);
    return FQ({L, fmt:"mixed", r, text:tr(`הפכו את השבר המדומה למספר מעורב: ${fr(w*d+n,d)}`,`Change the improper fraction to a mixed number: ${fr(w*d+n,d)}`),
      why:tr(`מחלקים: ${w*d+n} ÷ ${d} = ${w} ושארית ${n}. לכן ${w*d+n}/${d} = ${mt(r)}.`,`Divide: ${w*d+n} ÷ ${d} = ${w} remainder ${n}. So ${w*d+n}/${d} = ${mt(r)}.`), hint:tr("כמה שלמים יש במונה? מחלקים את המונה במכנה — השארית היא המונה החדש.",`How many wholes are in the numerator? Divide the numerator by the denominator. The remainder is the new numerator.`),
      steps:[tr(`מחלקים את המונה במכנה: ${w*d+n} ÷ ${d} = ${w} ושארית ${n}`,`Divide the numerator by the denominator: ${w*d+n} ÷ ${d} = ${w} remainder ${n}`),tr(`${w} הם השלמים, והשארית ${n} היא המונה`,`${w} is the whole number, and the remainder ${n} is the numerator`),tr(`התוצאה: ${mt(R(w*d+n,d))}`,`The result: ${mt(R(w*d+n,d))}`)]});
  }
  if(kind===2){
    let n=rnd(1,d-1); const w=rnd(1,L===1?5:16); if(d>2){ while(gcd(n,d)>1) n=rnd(1,d-1); } else n=1;
    return FQ({L, fmt:"improper", r:R(w*d+n,d), text:tr(`הפכו את המספר המעורב לשבר מדומה: ${mixedHTML(w,n,d)}`,`Change the mixed number to an improper fraction: ${mixedHTML(w,n,d)}`),
      why:tr(`כופלים את השלם במכנה ומוסיפים את המונה: ${w} × ${d} + ${n} = ${w*d+n}. המכנה נשאר ${d}: ${w*d+n}/${d}.`,`Multiply the whole number by the denominator and add the numerator: ${w} × ${d} + ${n} = ${w*d+n}. The denominator stays ${d}: ${w*d+n}/${d}.`), hint:tr("שלם × מכנה + מונה — וזה המונה החדש.",`Whole number × denominator + numerator. That is the new numerator.`),
      steps:[`${w} × ${d} = ${w*d}`,tr(`מוסיפים את המונה: ${w*d} + ${n} = ${w*d+n}`,`Add the numerator: ${w*d} + ${n} = ${w*d+n}`),tr(`המכנה נשאר ${d}. התוצאה: ${w*d+n}/${d}`,`The denominator stays ${d}. The result: ${w*d+n}/${d}`)]});
  }
  if(kind===3){
    const w=rnd(1,L===1?5:12); const dd=rnd(2,L===1?5:10); const n=L===1? 0 : rnd(0,dd-1);
    const tot=w*dd+n; const nm={2:tr("חצאים",`halves`),3:tr("שלישים",`thirds`),4:tr("רבעים",`quarters`),5:tr("חמישיות",`fifths`),6:tr("שישיות",`sixths`),7:tr("שביעיות",`sevenths`),8:tr("שמיניות",`eighths`),9:tr("תשיעיות",`ninths`),10:tr("עשיריות",`tenths`)}[dd];
    return FQ({L, r:R(tot), text: n===0? tr(`כמה ${nm} יש ב־${w}?`,`How many ${eO(nm)} are in ${w}?`) : tr(`כמה ${nm} יש ב־${mixedHTML(w,n,dd)}?`,`How many ${eO(nm)} are in ${mixedHTML(w,n,dd)}?`),
      why:tr(`בכל שלם יש ${dd} ${nm}. ${w} × ${dd} = ${w*dd}${n? `, ועוד ${n} — יחד ${tot}`:""}.`,`Every whole has ${dd} ${eO(nm)}. ${w} × ${dd} = ${w*dd}${n? `, plus ${n} more: ${tot} altogether`:""}.`), hint:tr(`בכל שלם אחד יש ${dd} ${nm}.`,`One whole has ${dd} ${eO(nm)}.`),
      steps:[tr(`בכל שלם יש ${dd} ${nm}`,`Every whole has ${dd} ${eO(nm)}`),tr(`${wholes(w)}: ${w} × ${dd} = ${w*dd}`,`${_cap(eO(wholes(w)))}: ${w} × ${dd} = ${w*dd}`), n? tr(`מוסיפים ${n}: ${w*dd} + ${n} = ${tot}`,`Add ${n}: ${w*dd} + ${n} = ${tot}`) : tr(`התשובה: ${tot}`,`The answer: ${tot}`)]});
  }
  if(kind===4){
    let n=rnd(1,d-1); const w=rnd(1,14); while(d>2 && gcd(n,d)>1) n=rnd(1,d-1); if(d===2) n=1;
    const corr=mixedHTML(w,n,d), tot=w*d+n;
    return Q(tr(`איזה מספר שווה ל־${fr(tot,d)}?`,`Which number is equal to ${fr(tot,d)}?`),"",makeOpts(corr,[mixedHTML(w+1,n,d),mixedHTML(w,d>n+1?n+1:n-1||1,d),mixedHTML(n>1?n:w+2,w,Math.max(w+1,d)),mixedHTML(w+2,n,d)]),corr,
      tr(`${tot} ÷ ${d} = ${w} ושארית ${n}, לכן ${tot}/${d} = ${w} ${n}/${d}.`,`${tot} ÷ ${d} = ${w} remainder ${n}, so ${tot}/${d} = ${w} ${n}/${d}.`),{val:rt(R(tot,d))},tr("מחלקים את המונה במכנה: המנה היא השלמים והשארית היא המונה.",`Divide the numerator by the denominator: the quotient is the whole number and the remainder is the numerator.`),
      [tr(`${tot} ÷ ${d} = ${w} ושארית ${n}`,`${tot} ÷ ${d} = ${w} remainder ${n}`),tr(`השלמים: ${w}, והשבר: ${n}/${d}`,`The whole number: ${w}, and the fraction: ${n}/${d}`),tr(`התשובה: ${w} ${n}/${d}`,`The answer: ${w} ${n}/${d}`)]);
  }
  const w=rnd(1,14); let n=rnd(1,d-1); const lo=w, hi=w+1;
  const corr=tr(`בין ${lo} ל־${hi}`,`between ${lo} and ${hi}`);
  return Q(tr(`בין אילו שני מספרים שלמים נמצא ${fr(w*d+n,d)}?`,`Between which two whole numbers is ${fr(w*d+n,d)}?`),"",makeOpts(corr,[tr(`בין ${lo+1} ל־${hi+1}`,`between ${lo+1} and ${hi+1}`),tr(`בין ${Math.max(0,lo-1)} ל־${lo}`,`between ${Math.max(0,lo-1)} and ${lo}`),tr(`בין ${lo*2} ל־${hi*2}`,`between ${lo*2} and ${hi*2}`)]),corr,
    tr(`${w*d+n} ÷ ${d} = ${w} ושארית ${n}, כלומר ${w} שלמים ועוד חלק — המספר בין ${lo} ל־${hi}.`,`${w*d+n} ÷ ${d} = ${w} remainder ${n}, so ${w} and a part more. The number is between ${lo} and ${hi}.`),{val:rt(R(w*d+n,d))},tr("הופכים למספר מעורב — השלם הוא המספר שמתחת.",`Change to a mixed number. The whole number is the one just below it.`),
    [tr(`מחלקים: ${w*d+n} ÷ ${d} = ${w} ושארית ${n}`,`Divide: ${w*d+n} ÷ ${d} = ${w} remainder ${n}`),tr(`המספר המעורב הוא ${w} ${n}/${d}`,`The mixed number is ${w} ${n}/${d}`),tr(`הוא נמצא בין ${lo} ל־${hi}`,`It is between ${lo} and ${hi}`)]);
}

/* ===== f3 — השוואה וסידור ===== */
function genF3(L){
  const kind = L===1? pick([1,2,1]) : L===2? pick([3,4,3,1]) : pick([4,5,5,6,3]);
  const cmpOpts=[tr("השבר הראשון גדול יותר",`The first fraction is greater`),tr("השבר השני גדול יותר",`The second fraction is greater`),tr("השברים שווים",`The fractions are equal`)];
  const mk=(A,B,why,steps,hint)=>{ const c=rcmp(A.r,B.r); const ans=c>0?cmpOpts[0]:c<0?cmpOpts[1]:cmpOpts[2];
    return Q(tr(`איזה שבר גדול יותר: ${A.h} או ${B.h}?`,`Which fraction is greater: ${A.h} or ${B.h}?`),"",cmpOpts.slice(),ans,why,{val:c>0?"a":c<0?"b":"e"},hint,steps); };
  if(kind===1){ /* same denominator */
    const d=rnd(3,12); let a=rnd(1,d-1), b=rnd(1,d-1); if(a===b) b=a%(d-1)+1;
    const A={r:R(a,d),h:fr(a,d)}, B={r:R(b,d),h:fr(b,d)};
    return mk(A,B,tr(`המכנים שווים (${d}), אז משווים מונים: ${a} ו־${b}. ${a>b?a+" גדול מ־"+b:b+" גדול מ־"+a}.`,`The denominators are equal (${d}), so compare the numerators: ${a} and ${b}. ${a>b?a+" is greater than "+b:b+" is greater than "+a}.`),[tr(`המכנים שווים — משווים רק את המונים`,`The denominators are equal, so compare only the numerators`),tr(`${a} לעומת ${b}`,`${a} compared with ${b}`),a>b?tr("השבר הראשון גדול יותר",`The first fraction is greater`):tr("השבר השני גדול יותר",`The second fraction is greater`)],tr("כשהמכנים שווים — המונה הגדול יותר נותן שבר גדול יותר.",`When the denominators are equal, the fraction with the greater numerator is greater.`));
  }
  if(kind===2){ /* same numerator */
    const n=rnd(1,5); let d1=rnd(n+1,12), d2=rnd(n+1,12); if(d1===d2) d2=d1+1;
    const A={r:R(n,d1),h:fr(n,d1)}, B={r:R(n,d2),h:fr(n,d2)};
    return mk(A,B,tr(`המונים שווים (${n}). ${d1<d2? `חלוקה ל־${d1} חלקים נותנת חלקים גדולים יותר מחלוקה ל־${d2}`:`חלוקה ל־${d2} חלקים נותנת חלקים גדולים יותר מחלוקה ל־${d1}`}, לכן ${d1<d2?"השבר הראשון":"השבר השני"} גדול יותר.`,`The numerators are equal (${n}). ${d1<d2? `Dividing into ${d1} parts gives bigger parts than dividing into ${d2}`:`Dividing into ${d2} parts gives bigger parts than dividing into ${d1}`}, so ${d1<d2?"the first fraction":"the second fraction"} is greater.`),
      [tr(`המונים שווים — מסתכלים על המכנים`,`The numerators are equal, so look at the denominators`),tr(`מכנה גדול יותר = חלקים קטנים יותר`,`A greater denominator = smaller parts`),d1<d2?tr("השבר הראשון גדול יותר",`The first fraction is greater`):tr("השבר השני גדול יותר",`The second fraction is greater`)],tr("כשהמונים שווים — המכנה הקטן יותר נותן שבר גדול יותר.",`When the numerators are equal, the fraction with the smaller denominator is greater.`));
  }
  if(kind===3){ /* multiple denominators */
    const [d1,d2]=dpair(2); const a=rnd(1,d1-1), b=rnd(1,d2-1);
    const A={r:R(a,d1),h:fr(a,d1)}, B={r:R(b,d2),h:fr(b,d2)}; const Lc=lcm(d1,d2);
    return mk(A,B,tr(`מביאים למכנה משותף ${Lc}: ${a}/${d1} = ${a*Lc/d1}/${Lc} ו־${b}/${d2} = ${b*Lc/d2}/${Lc}. משווים מונים: ${a*Lc/d1} ו־${b*Lc/d2}.`,`Change to the common denominator ${Lc}: ${a}/${d1} = ${a*Lc/d1}/${Lc} and ${b}/${d2} = ${b*Lc/d2}/${Lc}. Compare the numerators: ${a*Lc/d1} and ${b*Lc/d2}.`),
      [tr(`מכנה משותף: ${Lc}`,`Common denominator: ${Lc}`),tr(`${a}/${d1} = ${a*Lc/d1}/${Lc} ו־${b}/${d2} = ${b*Lc/d2}/${Lc}`,`${a}/${d1} = ${a*Lc/d1}/${Lc} and ${b}/${d2} = ${b*Lc/d2}/${Lc}`),tr(`משווים את המונים: ${a*Lc/d1} ו־${b*Lc/d2}`,`Compare the numerators: ${a*Lc/d1} and ${b*Lc/d2}`)],tr("מביאים את שני השברים לאותו מכנה, ואז משווים מונים.",`Change both fractions to the same denominator, and then compare the numerators.`));
  }
  if(kind===4){ /* coprime denominators */
    const [d1,d2]=dpair(3); const a=rnd(1,d1-1), b=rnd(1,d2-1);
    const A={r:R(a,d1),h:fr(a,d1)}, B={r:R(b,d2),h:fr(b,d2)}; const Lc=lcm(d1,d2);
    return mk(A,B,tr(`מכנה משותף ${Lc}: ${a}/${d1} = ${a*Lc/d1}/${Lc} ו־${b}/${d2} = ${b*Lc/d2}/${Lc}. משווים מונים: ${a*Lc/d1} ו־${b*Lc/d2}.`,`Common denominator ${Lc}: ${a}/${d1} = ${a*Lc/d1}/${Lc} and ${b}/${d2} = ${b*Lc/d2}/${Lc}. Compare the numerators: ${a*Lc/d1} and ${b*Lc/d2}.`),
      [tr(`מכנה משותף: ${Lc}`,`Common denominator: ${Lc}`),tr(`${a}/${d1} = ${a*Lc/d1}/${Lc} ו־${b}/${d2} = ${b*Lc/d2}/${Lc}`,`${a}/${d1} = ${a*Lc/d1}/${Lc} and ${b}/${d2} = ${b*Lc/d2}/${Lc}`),tr(`משווים את המונים: ${a*Lc/d1} ו־${b*Lc/d2}`,`Compare the numerators: ${a*Lc/d1} and ${b*Lc/d2}`)],tr("מוצאים מכנה משותף — הכפולה המשותפת הקטנה של שני המכנים.",`Find a common denominator: the least common multiple of the two denominators.`));
  }
  if(kind===5){ /* mixed vs improper */
    const d1=rnd(2,6), d2=rnd(2,6); const w=rnd(1,4), n=rnd(1,d1-1); const A={r:mixR(w,n,d1),h:mixedHTML(w,n,d1)};
    const num=rnd(w*d2+1,(w+2)*d2); const B={r:R(num,d2),h:fr(num,d2)};
    return mk(A,B,tr(`הופכים את שניהם לאותה צורה: ${w} ${n}/${d1} = ${rt(A.r)} ו־${num}/${d2} = ${mt(B.r)}. משווים.`,`Change both to the same form: ${w} ${n}/${d1} = ${rt(A.r)} and ${num}/${d2} = ${mt(B.r)}. Compare.`),
      [tr(`הופכים את ${num}/${d2} למספר מעורב: ${mt(B.r)}`,`Change ${num}/${d2} to a mixed number: ${mt(B.r)}`),tr(`משווים לשלם הראשון, ואם שווים — לשבר`,`Compare the whole numbers first, and if they are equal, compare the fractions`),tr(`${w} ${n}/${d1} לעומת ${mt(B.r)}`,`${w} ${n}/${d1} compared with ${mt(B.r)}`)],tr("הופכים את המספר המדומה למספר מעורב, או להפך — ואז משווים.",`Change the improper fraction to a mixed number, or the other way around, and then compare.`));
  }
  /* kind 6 — order three fractions */
  const base=pick([[2,3,6],[3,4,8],[2,5,10],[3,4,12],[2,3,12],[4,5,20],[3,5,15],[5,6,12]]);
  const d=lcm(lcm(base[0],base[1]),base[2]); const set=new Set(); const fs=[];
  while(fs.length<3){ const dd=pick(base), nn=rnd(1,dd-1); const k=nn+"/"+dd; if(!set.has(R(nn,dd).n+"/"+R(nn,dd).d)){ set.add(R(nn,dd).n+"/"+R(nn,dd).d); fs.push({r:R(nn,dd),n:nn,d:dd}); } }
  const sorted=fs.slice().sort((a,b)=>rcmp(a.r,b.r)); const shuffled=shuffle(fs), showL=l=>l.map(x=>fr(x.n,x.d)).join(" , ");
  const corr=showL(sorted); const perms=[[0,2,1],[1,0,2],[2,1,0],[1,2,0],[2,0,1]].map(p=>p.map(i=>sorted[i])); 
  return Q(tr(`סדרו מהקטן לגדול: ${showL(shuffled)}`,`Put in order from smallest to greatest: ${showL(shuffled)}`),"",makeOpts(corr,perms.map(showL)),corr,
    tr(`מביאים למכנה משותף ${d}: ${sorted.map(x=>`${x.n}/${x.d} = ${x.r.n*d/x.r.d}/${d}`).join(", ")}. מסדרים לפי המונים.`,`Change to the common denominator ${d}: ${sorted.map(x=>`${x.n}/${x.d} = ${x.r.n*d/x.r.d}/${d}`).join(", ")}. Put them in order by the numerators.`),{val:sorted.map(x=>rt(x.r)).join(",")},tr("מביאים את כולם למכנה משותף ומשווים מונים.",`Change them all to a common denominator and compare the numerators.`),
    [tr(`מכנה משותף לכולם: ${d}`,`Common denominator for all: ${d}`),tr(`ממירים: ${sorted.map(x=>`${x.n}/${x.d} = ${x.r.n*d/x.r.d}/${d}`).join(" ; ")}`,`Change: ${sorted.map(x=>`${x.n}/${x.d} = ${x.r.n*d/x.r.d}/${d}`).join(" ; ")}`),tr(`מסדרים לפי המונים מהקטן לגדול`,`Put them in order by the numerators, from smallest to greatest`)]);
}

/* ===== f4 — חיבור שברים ===== */
function genF4(L){
  const kind = L===3? pick([1,1,2]) : 1;
  if(kind===2){ /* three addends */
    const d=pick([4,6,8,10,12]); const parts=[1,2,3].map(()=>rnd(1,d-1)); const rs=parts.map(p=>R(p,d));
    const sum=radd(radd(rs[0],rs[1]),rs[2]);
    return FQ({L, r:sum, text:tr(`חשבו: ${fr(parts[0],d)} + ${fr(parts[1],d)} + ${fr(parts[2],d)}`,`Calculate: ${fr(parts[0],d)} + ${fr(parts[1],d)} + ${fr(parts[2],d)}`),
      why:tr(`המכנים שווים — מחברים את כל המונים: ${parts.join(" + ")} = ${parts[0]+parts[1]+parts[2]}, כלומר ${parts[0]+parts[1]+parts[2]}/${d} = ${mt(sum)}.`,`The denominators are equal, so add all the numerators: ${parts.join(" + ")} = ${parts[0]+parts[1]+parts[2]}, so ${parts[0]+parts[1]+parts[2]}/${d} = ${mt(sum)}.`), hint:tr("מכנים שווים — מחברים רק מונים. ובסוף מצמצמים.",`Equal denominators: add only the numerators. Simplify at the end.`),
      steps:[tr(`המכנים שווים (${d})`,`The denominators are equal (${d})`),tr(`מחברים מונים: ${parts.join(" + ")} = ${parts[0]+parts[1]+parts[2]}`,`Add the numerators: ${parts.join(" + ")} = ${parts[0]+parts[1]+parts[2]}`),tr(`התוצאה: ${parts[0]+parts[1]+parts[2]}/${d} = ${mt(sum)}`,`The result: ${parts[0]+parts[1]+parts[2]}/${d} = ${mt(sum)}`)]});
  }
  let d1,d2,a,b; for(let t=0;t<80;t++){ [d1,d2]=dpair(L); a=rnd(1,d1-1+(L===1?3:0)); b=rnd(1,d2-1+(L===1?2:0)); if(L===1||(gcd(a,d1)===1&&gcd(b,d2)===1)) break; }
  const A=R(a,d1), B=R(b,d2), res=radd(A,B);
  const wrong=[fr(a+b,d1+d2)]; if(d1===d2) wrong.push(fr(a+b,2*d1)); else wrong.push(fr(a+b,Math.max(d1,d2)));
  return FQ({L, r:res, wrongStr:wrong, text:tr(`חשבו: ${fr(a,d1)} + ${fr(b,d2)}`,`Calculate: ${fr(a,d1)} + ${fr(b,d2)}`),
    why:_say(addSteps({n:a,d:d1},{n:b,d:d2},false)), hint:d1===d2?tr("מכנים שווים — מחברים רק את המונים.",`Equal denominators: add only the numerators.`):tr("קודם מכנה משותף! אחר כך מחברים רק מונים.",`First a common denominator! Then add only the numerators.`),
    steps:addSteps({n:a,d:d1},{n:b,d:d2},false)});
}

/* ===== f5 — חיסור שברים ===== */
function genF5(L){
  const kind = L===3? pick([1,1,2,3]) : L===2? pick([1,1,2]) : pick([1,1,1,2]);
  if(kind===2){ /* 1 - fraction  or  whole - fraction */
    const d=rnd(3,L===1?8:12); const n=rnd(1,d-1); const w= L===1? 1 : rnd(1,5)+1; const res=rsub(R(w),R(n,d));
    return FQ({L, r:res, text:tr(`חשבו: ${w} − ${fr(n,d)}`,`Calculate: ${w} − ${fr(n,d)}`),
      why:w===1? `1 = ${d}/${d}. ${d}/${d} − ${n}/${d} = ${d-n}/${d} = ${mt(res)}.` : tr(`לווים שלם אחד: ${w} = ${w-1} + ${d}/${d}. ${d}/${d} − ${n}/${d} = ${d-n}/${d}. יחד: ${mt(res)}.`,`Borrow one whole: ${w} = ${w-1} + ${d}/${d}. ${d}/${d} − ${n}/${d} = ${d-n}/${d}. Together: ${mt(res)}.`),
      hint:tr("הופכים שלם אחד לשבר עם אותו מכנה (למשל 1 = 8/8) ואז מחסרים.",`Change one whole to a fraction with the same denominator (for example 1 = 8/8), and then subtract.`),
      steps:w===1?[`1 = ${d}/${d}`,`${d} − ${n} = ${d-n}`,tr(`התוצאה: ${mt(res)}`,`The result: ${mt(res)}`)]:[tr(`לווים שלם אחד: ${w} = ${w-1} + ${d}/${d}`,`Borrow one whole: ${w} = ${w-1} + ${d}/${d}`),tr(`מחסרים: ${d}/${d} − ${n}/${d} = ${d-n}/${d}`,`Subtract: ${d}/${d} − ${n}/${d} = ${d-n}/${d}`),tr(`מחברים את השלמים שנשארו: ${w-1} ועוד ${d-n}/${d} = ${mt(res)}`,`Add the wholes that are left: ${w-1} and ${d-n}/${d} = ${mt(res)}`)]});
  }
  if(kind===3){ /* frac - frac where result unreduced */
    const d=pick([6,8,10,12]); let a,b,tt=0; do{ a=rnd(2,d-1); b=rnd(1,a-1); tt++; }while(tt<100 && gcd(a-b,d)===1);
    const res=R(a-b,d);
    return FQ({L, r:res, text:tr(`חשבו וצמצמו: ${fr(a,d)} − ${fr(b,d)}`,`Calculate and simplify: ${fr(a,d)} − ${fr(b,d)}`),
      why:tr(`${a} − ${b} = ${a-b}, ולכן ${a-b}/${d}${res.d!==d?` = ${rt(res)} (מצמצמים)`:""}.`,`${a} − ${b} = ${a-b}, so ${a-b}/${d}${res.d!==d?` = ${rt(res)} (simplify)`:""}.`), hint:tr("מחסרים מונים, ובסוף בודקים אם אפשר לצמצם.",`Subtract the numerators, and at the end check if you can simplify.`),
      steps:[tr(`המכנים שווים (${d})`,`The denominators are equal (${d})`),`${a} − ${b} = ${a-b}`,tr(`${a-b}/${d} = ${mt(res)} לאחר צמצום`,`${a-b}/${d} = ${mt(res)} after simplifying`)]});
  }
  const [d1,d2]=dpair(L); let A,B,a,b;
  for(let t=0;t<60;t++){ a=rnd(1,d1-1+(L===1?3:0)); b=rnd(1,d2-1); A=R(a,d1); B=R(b,d2); if(rcmp(A,B)>0 && (L===1||(gcd(a,d1)===1&&gcd(b,d2)===1))) break; }
  if(!(rcmp(A,B)>0)) return genF5(L);
  const res=rsub(A,B);
  const wrong=[]; if(d1!==d2) wrong.push(fr(Math.max(1,a-b),Math.max(d1,d2))); if(a>b&&d1>d2) wrong.push(fr(a-b,d1-d2));
  return FQ({L, r:res, wrongStr:wrong, text:tr(`חשבו: ${fr(a,d1)} − ${fr(b,d2)}`,`Calculate: ${fr(a,d1)} − ${fr(b,d2)}`),
    why:_say(addSteps({n:a,d:d1},{n:b,d:d2},true)), hint:d1===d2?tr("מכנים שווים — מחסרים רק מונים.",`Equal denominators: subtract only the numerators.`):tr("קודם מכנה משותף! אחר כך מחסרים מונים.",`First a common denominator! Then subtract the numerators.`),
    steps:addSteps({n:a,d:d1},{n:b,d:d2},true)});
}

/* ===== f6 — מספרים מעורבים: חיבור וחיסור ===== */
function genF6(L){
  const sub = L===1? rnd(0,1)===1 : rnd(0,2)>0 ? rnd(0,1)===1 : false;
  let a,b;
  for(let t=0;t<200;t++){
    const [d1,d2]=L===1? (()=>{const d=pick([3,4,5,6,8,10]);return [d,d];})() : L===2? dpair(2) : dpair(3);
    a={w:rnd(1,9),n:rnd(1,d1-1),d:d1}; b={w:rnd(1,sub?a.w:8),n:rnd(1,d2-1),d:d2};
    if(gcd(a.n,a.d)>1||gcd(b.n,b.d)>1) continue;
    const Lc=lcm(d1,d2), n1=a.n*Lc/d1, n2=b.n*Lc/d2;
    if(sub){ if(b.w>a.w) continue; if(rcmp(mixR(a.w,a.n,a.d),mixR(b.w,b.n,b.d))<=0) continue; if(L<=2 && n1<n2) continue; if(L===3 && n1>=n2) continue; }
    else { if(L===1 && n1+n2>=Lc) continue; if(L===2 && n1+n2<Lc && rnd(0,1)) continue; if(L===3 && n1+n2<Lc) continue; }
    break;
  }
  const A=mixR(a.w,a.n,a.d), B=mixR(b.w,b.n,b.d), res=(sub?rsub:radd)(A,B);
  const wrongs=[]; if(sub){ wrongs.push(R(Math.abs((a.w-b.w)*a.d+Math.abs(a.n-b.n)),a.d)); }
  return FQ({L, r:res, wrongs, text:tr(`חשבו: ${mixedHTML(a.w,a.n,a.d)} ${sub?"−":"+"} ${mixedHTML(b.w,b.n,b.d)}`,`Calculate: ${mixedHTML(a.w,a.n,a.d)} ${sub?"−":"+"} ${mixedHTML(b.w,b.n,b.d)}`),
    why:_say(mixSteps(a,b,sub)), hint:sub?tr("מחסרים שלמים משלמים ושברים משברים. אם אי אפשר להחסיר שבר — לווים שלם אחד.",`Subtract whole numbers from whole numbers and fractions from fractions. If you can't subtract the fraction, borrow one whole.`):tr("מחברים שלמים לשלמים ושברים לשברים. אם השבר הגיע ליותר משלם — מוציאים שלם.",`Add whole numbers to whole numbers and fractions to fractions. If the fraction is more than one whole, take out a whole.`),
    steps:mixSteps(a,b,sub)});
}

/* ===== f7 — כפל שבר בשלם / חלק מכמות ===== */
function genF7(L){
  const kind = L===1? pick([1,1,2]) : L===2? pick([2,3,1,5]) : pick([3,4,4,5]);
  if(kind===1){
    const b=pick([2,3,4,5,6,8,10]), a=cop(b), k=rnd(2,L===1?8:12), N=b*k;
    return FQ({L, r:R(a*k), text:tr(`כמה זה ${fr(a,b)} מ־${N}?`,`What is ${fr(a,b)} of ${N}?`), wrongStr:[],
      why:tr(`מחלקים ל־${b} חלקים שווים: ${N} ÷ ${b} = ${k}. לוקחים ${a} חלקים: ${a} × ${k} = ${a*k}.`,`Divide into ${b} equal parts: ${N} ÷ ${b} = ${k}. Take ${a} ${a===1?"part":"parts"}: ${a} × ${k} = ${a*k}.`), hint:tr(`״${a}/${b} מ־${N}״ — קודם מחלקים ב־${b}, אחר כך כופלים ב־${a}.`,`"${a}/${b} of ${N}": first divide by ${b}, then multiply by ${a}.`),
      steps:[tr(`מחלקים ל־${b} חלקים שווים: ${N} ÷ ${b} = ${k}`,`Divide into ${b} equal parts: ${N} ÷ ${b} = ${k}`),tr(`לוקחים ${a} חלקים: ${a} × ${k} = ${a*k}`,`Take ${a} ${a===1?"part":"parts"}: ${a} × ${k} = ${a*k}`),tr(`התשובה: ${a*k}`,`The answer: ${a*k}`)]});
  }
  if(kind===2 || kind===3){
    const b=pick([3,4,5,6,8,10]), a=cop(b), N=rnd(2,L===2?9:15), r=rmul(R(N),R(a,b));
    const txt = kind===2? `${N} × ${fr(a,b)}` : `${fr(a,b)} × ${N}`;
    return FQ({L, r, wrongStr:[fr(N*a,N*b)], text:tr(`חשבו: ${txt}`,`Calculate: ${eO(txt)}`),
      why:tr(`כופלים את השלם במונה: ${N} × ${a} = ${N*a}, והמכנה נשאר ${b}: ${N*a}/${b}${r.d!==b||r.n>r.d? ` = ${mt(r)}`:""}.`,`Multiply the whole number by the numerator: ${N} × ${a} = ${N*a}, and the denominator stays ${b}: ${N*a}/${b}${r.d!==b||r.n>r.d? ` = ${mt(r)}`:""}.`), hint:tr("שלם × שבר: כופלים את השלם במונה בלבד. המכנה לא משתנה! ובסוף מצמצמים.",`Whole number × fraction: multiply the whole number by the numerator only. The denominator doesn't change! Simplify at the end.`),
      steps:[tr(`כופלים את המונה בשלם: ${a} × ${N} = ${a*N}`,`Multiply the numerator by the whole number: ${a} × ${N} = ${a*N}`),tr(`המכנה נשאר ${b}: ${a*N}/${b}`,`The denominator stays ${b}: ${a*N}/${b}`),tr(`מצמצמים ו/או הופכים למספר מעורב: ${mt(r)}`,`Simplify and/or change to a mixed number: ${mt(r)}`)]});
  }
  if(kind===4){
    const d=pick([2,3,4,5,6]), n=cop(d), w=rnd(1,5), N=rnd(2,L===3?9:6), r=rmul(mixR(w,n,d),R(N));
    return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${mixedHTML(w,n,d)} × ${N}`,`Calculate: ${mixedHTML(w,n,d)} × ${N}`),
      why:tr(`הופכים לשבר מדומה: ${w} ${n}/${d} = ${w*d+n}/${d}. כופלים: ${w*d+n} × ${N} = ${(w*d+n)*N}, כלומר ${(w*d+n)*N}/${d} = ${mt(r)}.`,`Change to an improper fraction: ${w} ${n}/${d} = ${w*d+n}/${d}. Multiply: ${w*d+n} × ${N} = ${(w*d+n)*N}, so ${(w*d+n)*N}/${d} = ${mt(r)}.`), hint:tr("קודם הופכים את המספר המעורב לשבר מדומה, ורק אז כופלים.",`First change the mixed number to an improper fraction, and only then multiply.`),
      steps:[tr(`הופכים לשבר מדומה: ${w} ${n}/${d} = ${w*d+n}/${d}`,`Change to an improper fraction: ${w} ${n}/${d} = ${w*d+n}/${d}`),tr(`כופלים את המונה: ${w*d+n} × ${N} = ${(w*d+n)*N}`,`Multiply the numerator: ${w*d+n} × ${N} = ${(w*d+n)*N}`),tr(`התוצאה: ${(w*d+n)*N}/${d} = ${mt(r)}`,`The result: ${(w*d+n)*N}/${d} = ${mt(r)}`)]});
  }
  const b=pick([3,4,5,6,7,8]), a=cop(b), N=rnd(b+1,b*4); if(N%b===0) return genF7(L);
  const r=rmul(R(N),R(a,b));
  return FQ({L, r, wrongStr:[], text:tr(`כמה זה ${fr(a,b)} מ־${N}? (כתבו כשבר או כמספר מעורב)`,`What is ${fr(a,b)} of ${N}? (Write a fraction or a mixed number)`),
    why:tr(`״${a}/${b} מ־${N}״ זה ${a}/${b} × ${N} = ${a*N}/${b} = ${mt(r)}.`,`"${a}/${b} of ${N}" is ${a}/${b} × ${N} = ${a*N}/${b} = ${mt(r)}.`), hint:tr("״חלק מ־״ פירושו כפל: שבר × המספר.",`"A part of" means multiply: the fraction × the number.`),
    steps:[tr(`״מ־״ פירושו כפל: ${a}/${b} × ${N}`,`"Of" means multiply: ${a}/${b} × ${N}`),tr(`${a} × ${N} = ${a*N}, והמכנה נשאר ${b}`,`${a} × ${N} = ${a*N}, and the denominator stays ${b}`),`${a*N}/${b} = ${mt(r)}`]});
}

/* ===== f8 — כפל שברים ===== */
function genF8(L){
  const kind = L===1? 1 : L===2? pick([2,2,1,4]) : pick([3,3,5,2]);
  if(kind===1 || kind===4){
    const b=pick([2,3,4,5,6,7,8]), d=pick([2,3,4,5,7,9]); const a=cop(b), c=cop(d);
    const r=rmul(R(a,b),R(c,d));
    const txt = kind===4? tr(`${fr(c,d)} מ־${fr(a,b)}`,`${fr(c,d)} of ${fr(a,b)}`) : `${fr(a,b)} × ${fr(c,d)}`;
    return FQ({L, r, wrongStr:[fr(a*c,b), fr(a*d,b*c)], text:tr(`חשבו: ${txt}`,`Calculate: ${eO(txt)}`),
      why:tr(`כופלים מונה במונה ומכנה במכנה: ${a}×${c} = ${a*c}, ${b}×${d} = ${b*d}. התוצאה ${a*c}/${b*d}${r.d!==b*d? ` = ${rt(r)}`:""}.`,`Multiply numerator by numerator and denominator by denominator: ${a}×${c} = ${a*c}, ${b}×${d} = ${b*d}. The result is ${a*c}/${b*d}${r.d!==b*d? ` = ${rt(r)}`:""}.`), hint:tr("בכפל שברים לא צריך מכנה משותף! מונה × מונה, מכנה × מכנה.",`Multiplying fractions doesn't need a common denominator! Numerator × numerator, denominator × denominator.`),
      steps:[tr(`מונה × מונה: ${a} × ${c} = ${a*c}`,`Numerator × numerator: ${a} × ${c} = ${a*c}`),tr(`מכנה × מכנה: ${b} × ${d} = ${b*d}`,`Denominator × denominator: ${b} × ${d} = ${b*d}`),tr(`התוצאה: ${a*c}/${b*d}${r.d!==b*d? ` = ${rt(r)} (מצמצמים)`:""}`,`The result: ${a*c}/${b*d}${r.d!==b*d? ` = ${rt(r)} (simplify)`:""}`)]});
  }
  if(kind===2){ /* cross cancellation */
    let a,b,c,d,t=0; do{ a=rnd(1,9); b=rnd(2,12); c=rnd(1,9); d=rnd(2,12); t++; }while(t<300 && !( (gcd(a,d)>1||gcd(c,b)>1) && a<b+3 && c<d+3 && a*c<=60 ));
    const r=rmul(R(a,b),R(c,d));
    return FQ({L, r, wrongStr:[fr(a*c,b)], text:tr(`חשבו וצמצמו: ${fr(a,b)} × ${fr(c,d)}`,`Calculate and simplify: ${fr(a,b)} × ${fr(c,d)}`),
      why:tr(`אפשר לצמצם לפני הכפל (מונה עם מכנה של השבר השני). בסוף: ${a*c}/${b*d} = ${rt(r)} = ${mt(r)}.`,`You can simplify before multiplying (a numerator with the denominator of the other fraction). In the end: ${a*c}/${b*d} = ${rt(r)} = ${mt(r)}.`), hint:tr("לפני שכופלים — בודקים אם אפשר לצמצם מונה אחד עם מכנה של השבר השני.",`Before multiplying, check if you can simplify one numerator with the denominator of the other fraction.`),
      steps:[tr(`כופלים: ${a} × ${c} = ${a*c} במונה, ${b} × ${d} = ${b*d} במכנה`,`Multiply: ${a} × ${c} = ${a*c} in the numerator, ${b} × ${d} = ${b*d} in the denominator`),`${a*c}/${b*d}`,tr(`מצמצמים עד הסוף: ${mt(r)}`,`Write in simplest form: ${mt(r)}`)]});
  }
  if(kind===3){ /* mixed × fraction / mixed × mixed */
    const d1=pick([2,3,4,5]), d2=pick([2,3,4,5,6]); const w1=rnd(1,4), n1=cop(d1);
    const two = rnd(0,1)===1; const w2=rnd(1,3), n2=cop(d2);
    const A=mixR(w1,n1,d1), B= two? mixR(w2,n2,d2) : R(n2,d2); const r=rmul(A,B);
    const txt = `${mixedHTML(w1,n1,d1)} × ${two? mixedHTML(w2,n2,d2) : fr(n2,d2)}`;
    const sA=`${w1} ${n1}/${d1} = ${A.n===w1*d1+n1? A.n+"/"+A.d : (w1*d1+n1)+"/"+d1}`;
    return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${txt}`,`Calculate: ${eO(txt)}`),
      why:tr(`הופכים מספרים מעורבים לשברים מדומים (${w1*d1+n1}/${d1}${two? ` ו־${w2*d2+n2}/${d2}`:""}), כופלים ומצמצמים: ${rt(r)} = ${mt(r)}.`,`Change the mixed numbers to improper fractions (${w1*d1+n1}/${d1}${two? ` and ${w2*d2+n2}/${d2}`:""}), multiply and simplify: ${rt(r)} = ${mt(r)}.`), hint:tr("מספר מעורב? קודם הופכים לשבר מדומה — ואז כופלים כרגיל.",`A mixed number? First change it to an improper fraction, then multiply as usual.`),
      steps:[tr(`הופכים לשברים מדומים: ${w1} ${n1}/${d1} = ${w1*d1+n1}/${d1}${two? `, ${w2} ${n2}/${d2} = ${w2*d2+n2}/${d2}`:""}`,`Change to improper fractions: ${w1} ${n1}/${d1} = ${w1*d1+n1}/${d1}${two? `, ${w2} ${n2}/${d2} = ${w2*d2+n2}/${d2}`:""}`),tr(`כופלים מונה במונה ומכנה במכנה (ומצמצמים)`,`Multiply numerator by numerator and denominator by denominator (and simplify)`),tr(`התוצאה: ${mt(r)}`,`The result: ${mt(r)}`)]});
  }
  /* kind 5 — whole × mixed with simplification */
  const d=pick([2,4,5,6]), w=rnd(1,6), n=cop(d), c=pick([2,3,4,5,6,8]), e=pick([3,4,5,6,8]); const a=cop(e);
  const r=rmul(mixR(w,n,d),R(a,e));
  return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${mixedHTML(w,n,d)} × ${fr(a,e)}`,`Calculate: ${mixedHTML(w,n,d)} × ${fr(a,e)}`),
    why:tr(`${w} ${n}/${d} = ${w*d+n}/${d}. כופלים: ${(w*d+n)*a}/${d*e} = ${mt(r)}.`,`${w} ${n}/${d} = ${w*d+n}/${d}. Multiply: ${(w*d+n)*a}/${d*e} = ${mt(r)}.`), hint:tr("הופכים למדומה, כופלים, מצמצמים.",`Change to an improper fraction, multiply, simplify.`),
    steps:[`${w} ${n}/${d} = ${w*d+n}/${d}`,tr(`${w*d+n} × ${a} = ${(w*d+n)*a} ו־${d} × ${e} = ${d*e}`,`${w*d+n} × ${a} = ${(w*d+n)*a} and ${d} × ${e} = ${d*e}`),tr(`מצמצמים: ${mt(r)}`,`Simplify: ${mt(r)}`)]});
}

/* ===== f9 — חילוק שבר בשלם ושלם בשבר ===== */
function genF9(L){
  const kind = L===1? pick([1,1,2,3]) : L===2? pick([2,3,4,3]) : pick([3,4,5,4]);
  if(kind===1){
    const d=pick([2,3,4,5,6,8,10]), N=rnd(2,L===1?12:15);
    return FQ({L, r:R(N*d), text:tr(`כמה פעמים ${fr(1,d)} נכנס ב־${N}? כלומר: ${N} ÷ ${fr(1,d)}`,`How many times does ${fr(1,d)} fit into ${N}? That is: ${N} ÷ ${fr(1,d)}`),
      why:tr(`בכל שלם יש ${d} חלקים של ${fr(1,d)}. ב־${N} שלמים: ${N} × ${d} = ${N*d}.`,`Every whole has ${d} parts of ${fr(1,d)}. In ${N} wholes: ${N} × ${d} = ${N*d}.`), hint:tr(`בכל שלם אחד נכנסים ${d} חלקים כאלה.`,`${d} parts like this fit into one whole.`),
      steps:[tr(`בשלם אחד נכנסים ${d} חלקים של 1/${d}`,`${d} parts of 1/${d} fit into one whole`),tr(`ב־${N} שלמים: ${N} × ${d} = ${N*d}`,`In ${N} wholes: ${N} × ${d} = ${N*d}`),tr(`התשובה: ${N*d}`,`The answer: ${N*d}`)]});
  }
  if(kind===2){
    const d=pick([2,3,4,5,6,8,10]), N=rnd(2,L===1?7:9), r=R(1,d*N);
    return FQ({L, r, wrongStr:[fr(N,d)], text:tr(`חשבו: ${fr(1,d)} ÷ ${N}`,`Calculate: ${fr(1,d)} ÷ ${N}`),
      why:tr(`מחלקים חלק אחד של 1/${d} ל־${N} חלקים שווים — המכנה גדל פי ${N}: 1/${d*N}.`,`Divide one part of 1/${d} into ${N} equal parts. The denominator becomes ${N} times greater: 1/${d*N}.`), hint:tr("חילוק שבר בשלם — המכנה מוכפל בשלם.",`Dividing a fraction by a whole number: the denominator is multiplied by the whole number.`),
      steps:[tr(`חילוק שבר בשלם = כפל בהופכי: ${rt(R(1,d))} × 1/${N}`,`Dividing a fraction by a whole number = multiplying by the reciprocal: ${rt(R(1,d))} × 1/${N}`),tr(`מכפילים מכנים: ${d} × ${N} = ${d*N}`,`Multiply the denominators: ${d} × ${N} = ${d*N}`),tr(`התוצאה: 1/${d*N}`,`The result: 1/${d*N}`)]});
  }
  if(kind===3){
    const b=pick([3,4,5,6,7,8,9,10]), a=cop(b), N=rnd(2,L===2?6:9), r=rmul(R(a,b),R(1,N));
    return FQ({L, r, wrongStr:[fr(a*N,b)], text:tr(`חשבו: ${fr(a,b)} ÷ ${N}`,`Calculate: ${fr(a,b)} ÷ ${N}`),
      why:tr(`חילוק בשלם = כפל בהופכי: ${a}/${b} × 1/${N} = ${a}/${b*N}${r.n!==a? ` = ${rt(r)}`:""}.`,`Dividing by a whole number = multiplying by the reciprocal: ${a}/${b} × 1/${N} = ${a}/${b*N}${r.n!==a? ` = ${rt(r)}`:""}.`), hint:tr(`מחלקים ב־${N} = מכפילים ב־1/${N}. אפשר גם לצמצם לפני הכפל.`,`Dividing by ${N} = multiplying by 1/${N}. You can also simplify before multiplying.`),
      steps:[tr(`הופכים את החילוק לכפל בהופכי: ${a}/${b} × 1/${N}`,`Change the division to multiplying by the reciprocal: ${a}/${b} × 1/${N}`),tr(`מכפילים: ${a}/${b*N}`,`Multiply: ${a}/${b*N}`),tr(`מצמצמים אם אפשר: ${rt(r)}`,`Simplify if you can: ${rt(r)}`)]});
  }
  if(kind===4){
    const b=pick([2,3,4,5,6,8]), a=cop(b); let k=rnd(1,L===2?4:6), N=a*k; if(L===3 && rnd(0,1)) N=rnd(2,9);
    const r=rdiv(R(N),R(a,b));
    return FQ({L, r, wrongStr:[fr(N*a,b), fr(b,N*a)], text:tr(`חשבו: ${N} ÷ ${fr(a,b)}`,`Calculate: ${N} ÷ ${fr(a,b)}`),
      why:tr(`חילוק בשבר = כפל בהופכי: ${N} × ${b}/${a} = ${N*b}/${a} = ${mt(r)}.`,`Dividing by a fraction = multiplying by the reciprocal: ${N} × ${b}/${a} = ${N*b}/${a} = ${mt(r)}.`), hint:tr("חילוק בשבר? הופכים את השבר (המכנה למעלה) והופכים את הפעולה לכפל.",`Dividing by a fraction? Flip the fraction (the denominator goes on top) and change the operation to multiplication.`),
      steps:[tr(`הופכים את הפעולה לכפל, ואת השבר להופכי: ${N} × ${b}/${a}`,`Change the operation to multiplication, and flip the fraction: ${N} × ${b}/${a}`),tr(`כופלים: ${N*b}/${a}`,`Multiply: ${N*b}/${a}`),tr(`מצמצמים: ${mt(r)}`,`Simplify: ${mt(r)}`)]});
  }
  const d=pick([2,3,4,5]), n=cop(d), w=rnd(1,5), N=pick([2,3,4,5]); const A=mixR(w,n,d), r=rmul(A,R(1,N));
  return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${mixedHTML(w,n,d)} ÷ ${N}`,`Calculate: ${mixedHTML(w,n,d)} ÷ ${N}`),
    why:`${w} ${n}/${d} = ${w*d+n}/${d}. ÷ ${N} = × 1/${N}: ${w*d+n}/${d*N} = ${mt(r)}.`, hint:tr("קודם הופכים את המספר המעורב לשבר מדומה, ואז מחלקים.",`First change the mixed number to an improper fraction, then divide.`),
    steps:[tr(`הופכים למדומה: ${w} ${n}/${d} = ${w*d+n}/${d}`,`Change to an improper fraction: ${w} ${n}/${d} = ${w*d+n}/${d}`),tr(`מחלקים ב־${N} = כופלים ב־1/${N}: ${w*d+n}/${d*N}`,`Dividing by ${N} = multiplying by 1/${N}: ${w*d+n}/${d*N}`),tr(`מצמצמים: ${mt(r)}`,`Simplify: ${mt(r)}`)]});
}

/* ===== f10 — חילוק שברים ומספרים מעורבים ===== */
function genF10(L){
  const kind = L===1? 1 : L===2? pick([2,2,1]) : pick([3,3,4,2]);
  const wr=(a,b,c,d)=>[fr(a*c,b*d), fr(b*c,a*d)];
  if(kind===1){
    const d=pick([4,5,6,8,10,12]), a=rnd(1,d-1), c=rnd(1,d-1), r=R(a,c);
    return FQ({L, r, wrongStr:[fr(a*c,d*d)], text:tr(`חשבו: ${fr(a,d)} ÷ ${fr(c,d)}`,`Calculate: ${fr(a,d)} ÷ ${fr(c,d)}`),
      why:tr(`הופכים את השבר השני וכופלים: ${a}/${d} × ${d}/${c} = ${a}/${c} = ${mt(r)}.`,`Flip the second fraction and multiply: ${a}/${d} × ${d}/${c} = ${a}/${c} = ${mt(r)}.`), hint:tr("חילוק שברים: הופכים את השבר השני וכופלים. כשהמכנים שווים — נשאר מונה ÷ מונה.",`Dividing fractions: flip the second fraction and multiply. When the denominators are equal, you are left with numerator ÷ numerator.`),
      steps:[tr(`הופכים את הפעולה לכפל בהופכי: ${a}/${d} × ${d}/${c}`,`Change the operation to multiplying by the reciprocal: ${a}/${d} × ${d}/${c}`),tr(`המכנים מצטמצמים: ${a}/${c}`,`The denominators cancel out: ${a}/${c}`),tr(`התוצאה: ${mt(r)}`,`The result: ${mt(r)}`)]});
  }
  if(kind===2){
    let a,b,c,d,t=0,r; do{ a=rnd(1,7); b=rnd(2,9); c=rnd(1,7); d=rnd(2,9); r=rdiv(R(a,b),R(c,d)); t++; }while(t<400 && !(a<b&&c<d&&r.n<=24&&r.d<=24&&rt(r)!=="1"));
    return FQ({L, r, wrongStr:wr(a,b,c,d), text:tr(`חשבו: ${fr(a,b)} ÷ ${fr(c,d)}`,`Calculate: ${fr(a,b)} ÷ ${fr(c,d)}`),
      why:tr(`הופכים את השבר השני וכופלים: ${a}/${b} × ${d}/${c} = ${a*d}/${b*c} = ${mt(r)}.`,`Flip the second fraction and multiply: ${a}/${b} × ${d}/${c} = ${a*d}/${b*c} = ${mt(r)}.`), hint:tr("הופכים את השבר השני (המחלק) ועוברים לכפל. השבר הראשון נשאר כמו שהוא!",`Flip the second fraction (the divisor) and change to multiplication. The first fraction stays as it is!`),
      steps:[tr(`הופכים את הפעולה לכפל, ואת המחלק להופכי: ${a}/${b} × ${d}/${c}`,`Change the operation to multiplication, and flip the divisor: ${a}/${b} × ${d}/${c}`),tr(`כופלים: ${a*d}/${b*c}`,`Multiply: ${a*d}/${b*c}`),tr(`מצמצמים: ${mt(r)}`,`Simplify: ${mt(r)}`)]});
  }
  if(kind===3){
    let w,n,d,c,e,r,t=0; do{ d=pick([2,3,4,5,6]); w=rnd(1,4); n=cop(d); e=pick([2,3,4,5,6,8]); c=cop(e); r=rdiv(mixR(w,n,d),R(c,e)); t++; }while(t<300 && !(r.n<=40&&r.d<=20));
    return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${mixedHTML(w,n,d)} ÷ ${fr(c,e)}`,`Calculate: ${mixedHTML(w,n,d)} ÷ ${fr(c,e)}`),
      why:tr(`${w} ${n}/${d} = ${w*d+n}/${d}. הופכים את המחלק וכופלים: ${w*d+n}/${d} × ${e}/${c} = ${(w*d+n)*e}/${d*c} = ${mt(r)}.`,`${w} ${n}/${d} = ${w*d+n}/${d}. Flip the divisor and multiply: ${w*d+n}/${d} × ${e}/${c} = ${(w*d+n)*e}/${d*c} = ${mt(r)}.`), hint:tr("קודם הופכים מעורב למדומה, אחר כך הופכים את המחלק וכופלים.",`First change the mixed number to an improper fraction, then flip the divisor and multiply.`),
      steps:[tr(`הופכים למדומה: ${w} ${n}/${d} = ${w*d+n}/${d}`,`Change to an improper fraction: ${w} ${n}/${d} = ${w*d+n}/${d}`),tr(`הופכים לכפל בהופכי: ${w*d+n}/${d} × ${e}/${c}`,`Change to multiplying by the reciprocal: ${w*d+n}/${d} × ${e}/${c}`),tr(`כופלים ומצמצמים: ${mt(r)}`,`Multiply and simplify: ${mt(r)}`)]});
  }
  let w1,n1,d1,w2,n2,d2,r,t=0; do{ d1=pick([2,3,4,5]); d2=pick([2,3,4,5]); w1=rnd(1,5); n1=cop(d1); w2=rnd(1,3); n2=cop(d2); r=rdiv(mixR(w1,n1,d1),mixR(w2,n2,d2)); t++; }while(t<300 && !(r.n<=40&&r.d<=24));
  return FQ({L, r, wrongStr:[], text:tr(`חשבו: ${mixedHTML(w1,n1,d1)} ÷ ${mixedHTML(w2,n2,d2)}`,`Calculate: ${mixedHTML(w1,n1,d1)} ÷ ${mixedHTML(w2,n2,d2)}`),
    why:tr(`${w1} ${n1}/${d1} = ${w1*d1+n1}/${d1} ו־${w2} ${n2}/${d2} = ${w2*d2+n2}/${d2}. ${w1*d1+n1}/${d1} × ${d2}/${w2*d2+n2} = ${mt(r)}.`,`${w1} ${n1}/${d1} = ${w1*d1+n1}/${d1} and ${w2} ${n2}/${d2} = ${w2*d2+n2}/${d2}. ${w1*d1+n1}/${d1} × ${d2}/${w2*d2+n2} = ${mt(r)}.`), hint:tr("שני המספרים המעורבים הופכים למדומים. אחר כך: הופכים את המחלק וכופלים.",`Change both mixed numbers to improper fractions. Then flip the divisor and multiply.`),
    steps:[tr(`הופכים שניהם למדומים: ${w1*d1+n1}/${d1} ו־${w2*d2+n2}/${d2}`,`Change both to improper fractions: ${w1*d1+n1}/${d1} and ${w2*d2+n2}/${d2}`),tr(`הופכים לכפל בהופכי: ${w1*d1+n1}/${d1} × ${d2}/${w2*d2+n2}`,`Change to multiplying by the reciprocal: ${w1*d1+n1}/${d1} × ${d2}/${w2*d2+n2}`),tr(`כופלים ומצמצמים: ${mt(r)}`,`Multiply and simplify: ${mt(r)}`)]});
}

/* ===== f11 — ארבע פעולות וסדר פעולות ===== */
function genF11(L){
  const F=()=>{ const d=pick([2,3,4,5,6,8]); return R(rnd(1,d-1),d); };
  const sh=x=>fr(x.n,x.d), tx=x=>rt(x);
  for(let t=0;t<500;t++){
    const A=F(),B=F(),C=F(); let text,val,steps,why,hint,kind;
    if(L===1){
      kind=rnd(1,3);
      if(kind===1){ const s=radd(A,B); val=rsub(s,C); if(rcmp(s,C)<=0) continue; text=`${sh(A)} + ${sh(B)} − ${sh(C)}`; steps=[tr(`מחשבים משמאל לימין: ${tx(A)} + ${tx(B)} = ${tx(s)}`,`Calculate from left to right: ${tx(A)} + ${tx(B)} = ${tx(s)}`),`${tx(s)} − ${tx(C)} = ${tx(val)}`]; hint=tr("חיבור וחיסור — משמאל לימין.",`Addition and subtraction: from left to right.`); }
      else if(kind===2){ const N=rnd(2,6), m=rmul(R(N),A); val=radd(m,B); text=`${N} × ${sh(A)} + ${sh(B)}`; steps=[tr(`כפל קודם: ${N} × ${tx(A)} = ${tx(m)}`,`Multiplication first: ${N} × ${tx(A)} = ${tx(m)}`),tr(`אחר כך חיבור: ${tx(m)} + ${tx(B)} = ${tx(val)}`,`Then addition: ${tx(m)} + ${tx(B)} = ${tx(val)}`)]; hint=tr("כפל וחילוק קודם, אחר כך חיבור וחיסור.",`Multiplication and division first, then addition and subtraction.`); }
      else { const s=radd(A,B); const N=rnd(2,5); val=rmul(s,R(N)); text=`(${sh(A)} + ${sh(B)}) × ${N}`; steps=[tr(`סוגריים קודם: ${tx(A)} + ${tx(B)} = ${tx(s)}`,`Parentheses first: ${tx(A)} + ${tx(B)} = ${tx(s)}`),tr(`אחר כך כפל: ${tx(s)} × ${N} = ${tx(val)}`,`Then multiplication: ${tx(s)} × ${N} = ${tx(val)}`)]; hint=tr("סוגריים קודם!",`Parentheses first!`); }
    } else if(L===2){
      kind=rnd(1,4);
      if(kind===1){ const m=rmul(B,C); val=radd(A,m); text=`${sh(A)} + ${sh(B)} × ${sh(C)}`; steps=[tr(`כפל קודם: ${tx(B)} × ${tx(C)} = ${tx(m)}`,`Multiplication first: ${tx(B)} × ${tx(C)} = ${tx(m)}`),tr(`אחר כך חיבור: ${tx(A)} + ${tx(m)} = ${tx(val)}`,`Then addition: ${tx(A)} + ${tx(m)} = ${tx(val)}`)]; hint=tr("כפל לפני חיבור — גם בשברים!",`Multiplication before addition, with fractions too!`); }
      else if(kind===2){ const m=rmul(B,C); if(rcmp(A,m)<=0) continue; val=rsub(A,m); text=`${sh(A)} − ${sh(B)} × ${sh(C)}`; steps=[tr(`כפל קודם: ${tx(B)} × ${tx(C)} = ${tx(m)}`,`Multiplication first: ${tx(B)} × ${tx(C)} = ${tx(m)}`),tr(`אחר כך חיסור: ${tx(A)} − ${tx(m)} = ${tx(val)}`,`Then subtraction: ${tx(A)} − ${tx(m)} = ${tx(val)}`)]; hint=tr("כפל לפני חיסור.",`Multiplication before subtraction.`); }
      else if(kind===3){ const q=rdiv(A,B); val=radd(q,C); text=`${sh(A)} ÷ ${sh(B)} + ${sh(C)}`; steps=[tr(`חילוק קודם: ${tx(A)} ÷ ${tx(B)} = ${tx(q)}`,`Division first: ${tx(A)} ÷ ${tx(B)} = ${tx(q)}`),tr(`אחר כך חיבור: ${tx(q)} + ${tx(C)} = ${tx(val)}`,`Then addition: ${tx(q)} + ${tx(C)} = ${tx(val)}`)]; hint=tr("חילוק לפני חיבור.",`Division before addition.`); }
      else { const s=radd(A,B); val=rmul(s,C); text=`(${sh(A)} + ${sh(B)}) × ${sh(C)}`; steps=[tr(`סוגריים קודם: ${tx(A)} + ${tx(B)} = ${tx(s)}`,`Parentheses first: ${tx(A)} + ${tx(B)} = ${tx(s)}`),tr(`אחר כך כפל: ${tx(s)} × ${tx(C)} = ${tx(val)}`,`Then multiplication: ${tx(s)} × ${tx(C)} = ${tx(val)}`)]; hint=tr("סוגריים קודם.",`Parentheses first.`); }
    } else {
      kind=rnd(1,4);
      if(kind===1){ if(rcmp(A,B)<=0) continue; const s=rsub(A,B); val=rdiv(s,C); text=`(${sh(A)} − ${sh(B)}) ÷ ${sh(C)}`; steps=[tr(`סוגריים קודם: ${tx(A)} − ${tx(B)} = ${tx(s)}`,`Parentheses first: ${tx(A)} − ${tx(B)} = ${tx(s)}`),tr(`אחר כך חילוק: ${tx(s)} ÷ ${tx(C)} = ${tx(s)} × ${tx(R(C.d,C.n))} = ${tx(val)}`,`Then division: ${tx(s)} ÷ ${tx(C)} = ${tx(s)} × ${tx(R(C.d,C.n))} = ${tx(val)}`)]; hint=tr("סוגריים, ואז חילוק = כפל בהופכי.",`Parentheses, and then division = multiplying by the reciprocal.`); }
      else if(kind===2){ const s=radd(B,C); val=rmul(A,s); text=`${sh(A)} × (${sh(B)} + ${sh(C)})`; steps=[tr(`סוגריים קודם: ${tx(B)} + ${tx(C)} = ${tx(s)}`,`Parentheses first: ${tx(B)} + ${tx(C)} = ${tx(s)}`),tr(`אחר כך כפל: ${tx(A)} × ${tx(s)} = ${tx(val)}`,`Then multiplication: ${tx(A)} × ${tx(s)} = ${tx(val)}`)]; hint=tr("סוגריים קודם, ואחר כך כפל.",`Parentheses first, and then multiplication.`); }
      else if(kind===3){ const s=radd(B,C); val=rdiv(A,s); text=`${sh(A)} ÷ (${sh(B)} + ${sh(C)})`; steps=[tr(`סוגריים קודם: ${tx(B)} + ${tx(C)} = ${tx(s)}`,`Parentheses first: ${tx(B)} + ${tx(C)} = ${tx(s)}`),tr(`אחר כך חילוק: ${tx(A)} ÷ ${tx(s)} = ${tx(val)}`,`Then division: ${tx(A)} ÷ ${tx(s)} = ${tx(val)}`)]; hint=tr("סוגריים קודם, ואחר כך חילוק.",`Parentheses first, and then division.`); }
      else { const m=rmul(A,B), q=rdiv(C,A); val=radd(m,q); text=`${sh(A)} × ${sh(B)} + ${sh(C)} ÷ ${sh(A)}`; steps=[tr(`כפל וחילוק קודם: ${tx(A)} × ${tx(B)} = ${tx(m)} ו־${tx(C)} ÷ ${tx(A)} = ${tx(q)}`,`Multiplication and division first: ${tx(A)} × ${tx(B)} = ${tx(m)} and ${tx(C)} ÷ ${tx(A)} = ${tx(q)}`),tr(`אחר כך חיבור: ${tx(m)} + ${tx(q)} = ${tx(val)}`,`Then addition: ${tx(m)} + ${tx(q)} = ${tx(val)}`)]; hint=tr("כפל וחילוק לפני חיבור — מחשבים כל אחד לחוד.",`Multiplication and division before addition. Calculate each one on its own.`); }
    }
    if(!(val.n>0) || val.d>30 || val.n>90) continue;
    steps.push(tr(`התוצאה (מצומצמת): ${mt(val)}`,`The result (simplified): ${mt(val)}`));
    return FQ({L, r:val, text:tr(`חשבו לפי סדר הפעולות: ${text}`,`Calculate using the order of operations: ${text}`), why:_say(steps), hint, steps});
  }
  return genF11(L);
}

/* ================= PART D — בעיות מילוליות ================= */
function wf(L,needLess1){
  for(let t=0;t<300;t++){
    const [d1,d2]=dpair(L); const n1=rnd(1,d1-1), n2=rnd(1,d2-1); if(gcd(n1,d1)>1||gcd(n2,d2)>1) continue; const A=R(n1,d1), B=R(n2,d2), s=radd(A,B);
    if(!needLess1 || rcmp(s,R(1))<0) return {n1,d1,n2,d2,A,B,s};
  }
  return {n1:1,d1:4,n2:1,d2:4,A:R(1,4),B:R(1,4),s:R(1,2)};
}
function mixPair(L,sub){
  for(let t=0;t<400;t++){
    const [d1,d2]= L===1? (()=>{const d=pick([3,4,5,6,8,10]);return [d,d];})() : L===2? dpair(2) : dpair(3);
    const a={w:rnd(1,9),n:rnd(1,d1-1),d:d1}, b={w:rnd(1,sub?a.w:8),n:rnd(1,d2-1),d:d2};
    if(gcd(a.n,a.d)>1||gcd(b.n,b.d)>1) continue;
    const Lc=lcm(d1,d2), n1=a.n*Lc/d1, n2=b.n*Lc/d2;
    if(sub){ if(b.w>a.w) continue; if(rcmp(mixR(a.w,a.n,a.d),mixR(b.w,b.n,b.d))<=0) continue; if(L<=2 && n1<n2) continue; if(L===3 && n1>=n2) continue; }
    else { if(L===1 && n1+n2>=Lc) continue; if(L>=2 && n1+n2<Lc && rnd(0,2)>0) continue; }
    return [a,b];
  }
  return [{w:3,n:1,d:4},{w:1,n:1,d:4}];
}
const MIXP = o=>mixedHTML(o.w,o.n,o.d);
const WP1=[
 function(L){ const f=wf(L,true);
   return FQ({L, r:f.s, wrongStr:[fr(f.n1+f.n2,f.d1+f.d2)], text:tr(`בקבוצת הלגו בונים מגדל. ביום ראשון השתמשו ב־${fr(f.n1,f.d1)} מהקוביות, וביום שני בעוד ${fr(f.n2,f.d2)} מהקוביות. איזה חלק מהקוביות הושקע בשני הימים יחד?`,`The LEGO club is building a tower. On the first day they used ${fr(f.n1,f.d1)} of the bricks, and on the second day another ${fr(f.n2,f.d2)} of the bricks. What part of the bricks was used on the two days together?`),
     why:tr(`״יחד״ — מחברים: ${f.n1}/${f.d1} + ${f.n2}/${f.d2}. `+addSteps({n:f.n1,d:f.d1},{n:f.n2,d:f.d2},false).join(". ")+".",`"Together" means add: ${f.n1}/${f.d1} + ${f.n2}/${f.d2}. ${addSteps({n:f.n1,d:f.d1},{n:f.n2,d:f.d2},false).map(eO).join(". ")}.`), hint:tr("״יחד״ פירושו חיבור. אם המכנים שונים — קודם מכנה משותף.",`"Together" means addition. If the denominators are different, first find a common denominator.`),
     steps:[tr("כותבים תרגיל: "+f.n1+"/"+f.d1+" + "+f.n2+"/"+f.d2,`Write the calculation: ${f.n1}/${f.d1} + ${f.n2}/${f.d2}`)].concat(addSteps({n:f.n1,d:f.d1},{n:f.n2,d:f.d2},false))}); },
 function(L){ const f=wf(L,true); const r=rsub(R(1),f.s);
   return FQ({L, r, wrongStr:[fm(f.s)], text:tr(`בקבוצת הלגו יש קופסה אחת של קוביות. השתמשו ב־${fr(f.n1,f.d1)} מהקוביות בבוקר וב־${fr(f.n2,f.d2)} מהקוביות אחר הצהריים. איזה חלק מהקוביות נשאר בקופסה?`,`The LEGO club has one box of bricks. They used ${fr(f.n1,f.d1)} of the bricks in the morning and ${fr(f.n2,f.d2)} of the bricks in the afternoon. What part of the bricks was left in the box?`),
     why:tr(`קודם מוצאים כמה השתמשו: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}. הקופסה כולה היא 1, לכן נשאר 1 − ${rt(f.s)} = ${rt(r)}.`,`First find how much was used: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}. The whole box is 1, so 1 − ${rt(f.s)} = ${rt(r)} was left.`), hint:tr("״נשאר״ — מחסרים מהשלם (1). קודם מחברים כמה הלך.",`"Was left": subtract from the whole (1). First add up how much was used.`),
     steps:[tr(`כמה השתמשו בסך הכול: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}`,`How much was used altogether: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}`),tr(`הקופסה כולה היא 1 = ${f.s.d}/${f.s.d}`,`The whole box is 1 = ${f.s.d}/${f.s.d}`),tr(`נשאר: 1 − ${rt(f.s)} = ${rt(r)}`,`What was left: 1 − ${rt(f.s)} = ${rt(r)}`)]}); },
 function(L){ const [d1,d2]=dpair(L); let A,B,a,b,t=0; do{ a=rnd(2,d1-1+ (d1===2?1:0)); b=rnd(1,d2-1); A=R(a,d1); B=R(b,d2); t++; }while(t<200 && !(rcmp(A,B)>0 && a<d1));
   if(!(rcmp(A,B)>0)) return WP1[0](L); const r=rsub(A,B);
   return FQ({L, r, wrongStr:d1===d2? [] : [fr(Math.max(1,a-b),Math.abs(d1-d2))], text:tr(`${a===d1?'מיכל הדלק של מכונית היה מלא לפני הנסיעה.':`במיכל הדלק של מכונית היו ${fr(a,d1)} מהמיכל לפני הנסיעה.`} בסוף הנסיעה נשארו ${fr(b,d2)} מהמיכל. איזה חלק מהמיכל נצרך בנסיעה?`,`${a===d1?`A car's fuel tank was full before the trip.`:`A car's fuel tank was ${fr(a,d1)} full before the trip.`} At the end of the trip ${fr(b,d2)} of the tank was left. What part of the tank was used on the trip?`),
     why:tr(`הדלק שנצרך = מה שהיה − מה שנשאר: ${a}/${d1} − ${b}/${d2}. `+addSteps({n:a,d:d1},{n:b,d:d2},true).join(". ")+".",`Fuel used = what there was − what was left: ${a}/${d1} − ${b}/${d2}. ${addSteps({n:a,d:d1},{n:b,d:d2},true).map(eO).join(". ")}.`), hint:tr("כמה נצרך = מה שהיה פחות מה שנשאר.",`How much was used = what there was minus what was left.`),
     steps:[tr(`כותבים תרגיל: ${a}/${d1} − ${b}/${d2}`,`Write the calculation: ${a}/${d1} − ${b}/${d2}`)].concat(addSteps({n:a,d:d1},{n:b,d:d2},true))}); },
 function(L){ const [a,b]=mixPair(L,false); const r=radd(mixR(a.w,a.n,a.d),mixR(b.w,b.n,b.d));
   return FQ({L, r, text:tr(`באימון הכדורגל רצו השחקנים בחימום ${MIXP(a)} ק״מ, ובסוף האימון עוד ${MIXP(b)} ק״מ. כמה ק״מ רצו בסך הכול?`,`At soccer practice the players ran ${MIXP(a)} km in the warm-up, and another ${MIXP(b)} km at the end of practice. How many km did they run altogether?`),
     why:tr(`״בסך הכול״ — מחברים: ${a.w} ${a.n}/${a.d} + ${b.w} ${b.n}/${b.d}. `+mixSteps(a,b,false).join(". ")+".",`"Altogether" means add: ${a.w} ${a.n}/${a.d} + ${b.w} ${b.n}/${b.d}. ${mixSteps(a,b,false).map(eO).join(". ")}.`), hint:tr("בסך הכול = חיבור. שלמים עם שלמים ושברים עם שברים.",`Altogether = addition. Whole numbers with whole numbers and fractions with fractions.`),
     steps:[tr("כותבים תרגיל: "+a.w+" "+a.n+"/"+a.d+" + "+b.w+" "+b.n+"/"+b.d,`Write the calculation: ${a.w} ${a.n}/${a.d} + ${b.w} ${b.n}/${b.d}`)].concat(mixSteps(a,b,false))}); },
 function(L){ const [a,b]=mixPair(L,true); const r=rsub(mixR(a.w,a.n,a.d),mixR(b.w,b.n,b.d));
   return FQ({L, r, text:tr(`לכבל באורך ${MIXP(a)} מטר חתכו חתיכה באורך ${MIXP(b)} מטר. כמה מטר נשארו בכבל?`,`A piece ${MIXP(b)} meters long was cut from a cable ${MIXP(a)} meters long. How many meters of cable were left?`),
     why:tr(`״נשארו״ — מחסרים: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}. `+mixSteps(a,b,true).join(". ")+".",`"Were left" means subtract: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}. ${mixSteps(a,b,true).map(eO).join(". ")}.`), hint:tr("נשארו = חיסור. אם אי אפשר להחסיר שבר — לווים שלם אחד.",`Were left = subtraction. If you can't subtract the fraction, borrow one whole.`),
     steps:[tr("כותבים תרגיל: "+a.w+" "+a.n+"/"+a.d+" − "+b.w+" "+b.n+"/"+b.d,`Write the calculation: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}`)].concat(mixSteps(a,b,true))}); },
 function(L){ const [a,b]=mixPair(L,true); const r=rsub(mixR(a.w,a.n,a.d),mixR(b.w,b.n,b.d));
   return FQ({L, r, text:tr(`בקרוס קאנטרי רצה קבוצת הכדורגל ${MIXP(a)} ק״מ ביום ראשון, וביום שני ${MIXP(b)} ק״מ. כמה ק״מ יותר רצו ביום ראשון?`,`In cross-country the soccer team ran ${MIXP(a)} km on the first day, and ${MIXP(b)} km on the second day. How many more km did they run on the first day?`),
     why:tr(`״כמה יותר״ — מחסרים את הקטן מהגדול: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}. `+mixSteps(a,b,true).join(". ")+".",`"How many more" means subtract the smaller from the greater: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}. ${mixSteps(a,b,true).map(eO).join(". ")}.`), hint:tr("״כמה יותר״ = הפרש = חיסור.",`"How many more" = difference = subtraction.`),
     steps:[tr("כותבים תרגיל: "+a.w+" "+a.n+"/"+a.d+" − "+b.w+" "+b.n+"/"+b.d,`Write the calculation: ${a.w} ${a.n}/${a.d} − ${b.w} ${b.n}/${b.d}`)].concat(mixSteps(a,b,true))}); }
];
function genW1(L){ return pick(WP1)(L); }
const WP2=[
 function(L){ const b=pick([2,3,4,5,6,8,10]), a=cop(b), k=rnd(2,L===1?5:8), N=b*k;
   return FQ({L, r:R(a*k), text:tr(`${N<15?'בחוג':N<=40?'בכיתה':'בשכבה'} ${N} תלמידים. ${fr(a,b)} מהם משחקים כדורגל בהפסקה. כמה תלמידים משחקים כדורגל בהפסקה?`,`There are ${N} students in the ${N<15?"club":N<=40?"class":"grade"}. ${fr(a,b)} of them play soccer at recess. How many students play soccer at recess?`),
     why:tr(`״${a}/${b} מ־${N}״: ${N} ÷ ${b} = ${k}, ו־${k} × ${a} = ${a*k}.`,`"${a}/${b} of ${N}": ${N} ÷ ${b} = ${k}, and ${k} × ${a} = ${a*k}.`), hint:tr("חלק מכמות: מחלקים במכנה, כופלים במונה.",`A part of an amount: divide by the denominator, multiply by the numerator.`),
     steps:[tr(`חלק מכמות — כותבים: ${a}/${b} × ${N}`,`A part of an amount. Write: ${a}/${b} × ${N}`),`${N} ÷ ${b} = ${k}`,tr(`${k} × ${a} = ${a*k}. תשובה: ${a*k} תלמידים`,`${k} × ${a} = ${a*k}. Answer: ${a*k} students`)]}); },
 function(L){ const b=pick([3,4,5,6,8,10]), a=cop(b), k=rnd(2,L===1?5:8), N=b*k;
   return FQ({L, r:R((b-a)*k), text:tr(`במגרש החניה יש ${N} מכוניות. ${fr(a,b)} מהן לבנות. כמה מכוניות אינן לבנות?`,`There are ${N} cars in the parking lot. ${fr(a,b)} of them are white. How many cars are not white?`),
     why:tr(`הלבנות: ${N} ÷ ${b} × ${a} = ${a*k}. שאינן לבנות: ${N} − ${a*k} = ${(b-a)*k}. (אפשר גם: ${b-a}/${b} מ־${N}).`,`White: ${N} ÷ ${b} × ${a} = ${a*k}. Not white: ${N} − ${a*k} = ${(b-a)*k}. (You can also do: ${b-a}/${b} of ${N}).`), hint:tr("אפשר למצוא את הלבנות ולהחסיר, או למצוא ישר את החלק שנשאר (1 פחות השבר).",`You can find the white cars and subtract, or find the part that is left right away (1 minus the fraction).`),
     steps:[tr(`הלבנות: ${N} ÷ ${b} = ${k}, ו־${k} × ${a} = ${a*k}`,`White: ${N} ÷ ${b} = ${k}, and ${k} × ${a} = ${a*k}`),tr(`שאינן לבנות: ${N} − ${a*k} = ${(b-a)*k}`,`Not white: ${N} − ${a*k} = ${(b-a)*k}`),tr(`תשובה: ${(b-a)*k} מכוניות`,`Answer: ${(b-a)*k} cars`)]}); },
 function(L){ const b=pick([2,3,4,5,6]), a=cop(b), N=rnd(3,L===1?6:12), r=rmul(R(N),R(a,b));
   return FQ({L, r, wrongStr:[], text:tr(`לכל דגם לגו דרושה ${fr(a,b)} קופסה של קוביות. כמה קופסאות דרושות ל־${N} דגמים?`,`Every LEGO model needs ${fr(a,b)} of a box of bricks. How many boxes are needed for ${N} models?`),
     why:tr(`כל דגם ${a}/${b} קופסה, ו־${N} דגמים: ${N} × ${a}/${b} = ${N*a}/${b} = ${mt(r)}.`,`Every model is ${a}/${b} of a box, and there are ${N} models: ${N} × ${a}/${b} = ${N*a}/${b} = ${mt(r)}.`), hint:tr("כמה פעמים אותה כמות — כפל: מספר הדגמים × החלק מהקופסה.",`The same amount many times means multiply: the number of models × the part of a box.`),
     steps:[tr(`כותבים תרגיל: ${N} × ${a}/${b}`,`Write the calculation: ${N} × ${a}/${b}`),tr(`כופלים את המונה: ${N} × ${a} = ${N*a}, המכנה נשאר ${b}`,`Multiply the numerator: ${N} × ${a} = ${N*a}, the denominator stays ${b}`),`${N*a}/${b} = ${mt(r)}`]}); },
 function(L){ const b=pick([2,3,4,5,8]), a=cop(b), k=rnd(2,L===1?5:9), N=a*k; if(a===b) return WP2[0](L);
   return FQ({L, r:R(k*b), text:tr(`חותכים חבל באורך ${N} מטר לחתיכות. כל חתיכה באורך ${fr(a,b)} מטר. כמה חתיכות מקבלים?`,`A rope ${N} meters long is cut into pieces. Each piece is ${fr(a,b)} of a meter long. How many pieces are there?`),
     why:tr(`כמה פעמים ${a}/${b} נכנס ב־${N}: ${N} ÷ ${a}/${b} = ${N} × ${b}/${a} = ${N*b}/${a} = ${k*b}.`,`How many times does ${a}/${b} fit into ${N}: ${N} ÷ ${a}/${b} = ${N} × ${b}/${a} = ${N*b}/${a} = ${k*b}.`), hint:tr("״כמה חתיכות״ — כמה פעמים נכנס? זה חילוק: האורך הכולל ÷ אורך חתיכה.",`"How many pieces" means how many times does it fit? This is division: the total length ÷ the length of a piece.`),
     steps:[tr(`כותבים תרגיל: ${N} ÷ ${a}/${b}`,`Write the calculation: ${N} ÷ ${a}/${b}`),tr(`הופכים לכפל בהופכי: ${N} × ${b}/${a} = ${N*b}/${a}`,`Change to multiplying by the reciprocal: ${N} × ${b}/${a} = ${N*b}/${a}`),tr(`תשובה: ${k*b} חתיכות`,`Answer: ${k*b} pieces`)]}); },
 function(L){ const b=pick([2,3,4,5,6,8]), a=cop(b), k=rnd(2,L===1?3:6), r=R(a,b*k);
   return FQ({L, r, wrongStr:[fr(a*k,b)], text:tr(`בבקבוק יש ${fr(a,b)} ליטר מים. מחלקים את המים שווה בשווה ל־${k} כוסות. כמה ליטר יש בכל כוס?`,`There is ${fr(a,b)} of a liter of water in a bottle. The water is shared equally between ${k} cups. How many liters are in each cup?`),
     why:tr(`חלוקה שווה — חילוק: ${a}/${b} ÷ ${k} = ${a}/${b} × 1/${k} = ${a}/${b*k}${r.n!==a?` = ${rt(r)}`:""}.`,`Sharing equally means division: ${a}/${b} ÷ ${k} = ${a}/${b} × 1/${k} = ${a}/${b*k}${r.n!==a?` = ${rt(r)}`:""}.`), hint:tr("״שווה בשווה״ — חילוק. חילוק שבר בשלם = המכנה מוכפל.",`"Equally" means division. Dividing a fraction by a whole number = the denominator is multiplied.`),
     steps:[tr(`כותבים תרגיל: ${a}/${b} ÷ ${k}`,`Write the calculation: ${a}/${b} ÷ ${k}`),tr(`כפל בהופכי: ${a}/${b} × 1/${k} = ${a}/${b*k}`,`Multiply by the reciprocal: ${a}/${b} × 1/${k} = ${a}/${b*k}`),tr(`מצמצמים: ${rt(r)} ליטר`,`Simplify: ${rt(r)} liters`)]}); },
 function(L){ const b=pick([2,3,4,5,6,8]), a=cop(b), d=pick([2,3,4,5]), c=cop(d), r=rmul(R(a,b),R(c,d));
   return FQ({L, r, wrongStr:[fr(a*c,b)], text:tr(`נשארו ${fr(a,b)} מהפיצה. אכלו ${fr(c,d)} מהשארית. איזה חלק מהפיצה כולה נאכל?`,`${fr(a,b)} of the pizza was left. ${fr(c,d)} of what was left was eaten. What part of the whole pizza was eaten?`),
     why:tr(`״${c}/${d} מ־${a}/${b}״ — כפל: ${c}/${d} × ${a}/${b} = ${a*c}/${b*d} = ${rt(r)}.`,`"${c}/${d} of ${a}/${b}" means multiply: ${c}/${d} × ${a}/${b} = ${a*c}/${b*d} = ${rt(r)}.`), hint:tr("״חלק מ־״ פירושו כפל. כאן חלק משבר — שבר × שבר.",`"A part of" means multiply. Here it is a part of a fraction: fraction × fraction.`),
     steps:[tr(`״מ־״ פירושו כפל: ${c}/${d} × ${a}/${b}`,`"Of" means multiply: ${c}/${d} × ${a}/${b}`),tr(`מונה × מונה: ${a*c}, מכנה × מכנה: ${b*d}`,`Numerator × numerator: ${a*c}, denominator × denominator: ${b*d}`),tr(`התוצאה: ${rt(r)}`,`The result: ${rt(r)}`)]}); },
 function(L){ if(L<3) return WP2[0](L); const b=pick([3,4,5,6,8]), a=cop(b), k=rnd(2,6), N=(b-a)*k, T=b*k;
   return FQ({L, r:R(T), text:tr(`אחרי ש־${fr(a,b)} מהכסף בקופה הוצאו, נשארו ${N} ש״ח. כמה כסף היה בקופה בהתחלה?`,`After ${fr(a,b)} of the money in the cash box was spent, ${N} shekels were left. How much money was in the cash box at the start?`),
     why:tr(`הוצאו ${a}/${b}, לכן נשאר ${b-a}/${b}. ${b-a}/${b} מהסכום = ${N}. כל ${fr(1,b)} שווה ${N} ÷ ${b-a} = ${k}, והכול (${b} חלקים): ${b} × ${k} = ${T}.`,`${a}/${b} was spent, so ${b-a}/${b} was left. ${b-a}/${b} of the amount = ${N}. Each ${fr(1,b)} is worth ${N} ÷ ${b-a} = ${k}, and all of it (${b} parts): ${b} × ${k} = ${T}.`), hint:tr("קודם: איזה חלק נשאר? אחר כך: כמה שווה חלק אחד, וכמה שווים כל החלקים?",`First: what part was left? Then: how much is one part worth, and how much are all the parts worth?`),
     steps:[tr(`נשאר ${b-a}/${b} מהכסף, והוא שווה ${N} ש״ח`,`${b-a}/${b} of the money was left, and it is worth ${N} shekels`),tr(`חלק אחד (1/${b}): ${N} ÷ ${b-a} = ${k}`,`One part (1/${b}): ${N} ÷ ${b-a} = ${k}`),tr(`כל ${b} החלקים: ${b} × ${k} = ${T} ש״ח`,`All ${b} parts: ${b} × ${k} = ${T} shekels`)]}); },
 function(L){ const b=pick([3,4,5,6,8,10]), a=cop(b), k=rnd(2,L===1?4:8), N=b*k;
   return FQ({L, r:R(a*k), text:tr(`שחקן כדורגל בעט ${N} בעיטות לשער. ${fr(a,b)} מהבעיטות נכנסו לשער. כמה שערים הבקיע?`,`A soccer player took ${N} shots at the goal. ${fr(a,b)} of the shots went in. How many goals did the player score?`),
     why:tr(`${N} ÷ ${b} = ${k} (חלק אחד), ו־${a} חלקים: ${a} × ${k} = ${a*k} שערים.`,`${N} ÷ ${b} = ${k} (one part), and ${a} ${a===1?"part":"parts"}: ${a} × ${k} = ${a*k} goals.`), hint:tr("חלק מכמות: מחלקים במכנה, כופלים במונה.",`A part of an amount: divide by the denominator, multiply by the numerator.`),
     steps:[tr(`מחלקים ל־${b} חלקים: ${N} ÷ ${b} = ${k}`,`Divide into ${b} parts: ${N} ÷ ${b} = ${k}`),tr(`לוקחים ${a} חלקים: ${a} × ${k} = ${a*k}`,`Take ${a} ${a===1?"part":"parts"}: ${a} × ${k} = ${a*k}`),tr(`תשובה: ${a*k} שערים`,`Answer: ${a*k} goals`)]}); }
];
function genW2(L){ return pick(WP2)(L); }
const NOTE3 = tr(`<br><span class="wpnote">✍️ כתבו קודם את התרגיל במחברת — ורק אחר כך את התשובה כאן.</span>`,`<br><span class="wpnote">✍️ First write the calculation in your notebook, and only then the answer here.</span>`);
const WP3=[
 function(L){ const f=wf(L,true), r=rsub(R(1),f.s);
   return FQ({L, open:true, r, text:tr(`תלמיד קרא ביום ראשון ${fr(f.n1,f.d1)} מהספר, וביום שני עוד ${fr(f.n2,f.d2)} מהספר. איזה חלק מהספר נשאר לו לקרוא?`,`A student read ${fr(f.n1,f.d1)} of a book on the first day, and another ${fr(f.n2,f.d2)} of the book on the second day. What part of the book is left to read?`), note:NOTE3,
     why:tr(`קודם מחברים מה שקרא: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}. אחר כך: 1 − ${rt(f.s)} = ${rt(r)}.`,`First add what was read: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}. Then: 1 − ${rt(f.s)} = ${rt(r)}.`), hint:tr("שני שלבים: (1) כמה קרא בסך הכול? (2) כמה נשאר — מחסרים מ־1.",`Two steps: (1) How much was read altogether? (2) How much is left: subtract from 1.`),
     steps:[tr(`שלב 1: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}`,`Step 1: ${rt(f.A)} + ${rt(f.B)} = ${rt(f.s)}`),tr(`שלב 2: 1 − ${rt(f.s)} = ${rt(r)}`,`Step 2: 1 − ${rt(f.s)} = ${rt(r)}`),tr(`תשובה: ${rt(r)} מהספר`,`Answer: ${rt(r)} of the book`)]}); },
 function(L){ const b=pick([2,3,4,5]), d=pick([2,3,4,5]), a=cop(b), c=cop(d), k=rnd(1,3), N=b*d*k;
   const after1=N*(b-a)/b, sold2=after1*c/d, left=after1-sold2;
   return FQ({L, open:true, r:R(left), text:tr(`בחנות ספורט היו ${N} כדורי כדורגל. בבוקר נמכרו ${fr(a,b)} מהם, ואחר הצהריים נמכרו ${fr(c,d)} מהכדורים שנשארו. כמה כדורים נשארו בסוף היום?`,`A sports store had ${N} soccer balls. In the morning ${fr(a,b)} of them were sold, and in the afternoon ${fr(c,d)} of the balls that were left were sold. How many balls were left at the end of the day?`), note:NOTE3,
     why:tr(`בבוקר נמכרו ${N*a/b}, נשארו ${after1}. אחר הצהריים נמכרו ${sold2}, ולכן נשארו ${after1} − ${sold2} = ${left}.`,`${N*a/b} were sold in the morning, and ${after1} were left. ${sold2} were sold in the afternoon, so ${after1} − ${sold2} = ${left} were left.`), hint:tr("שימו לב: השבר השני הוא חלק ממה שנשאר — לא מכל הכדורים.",`Notice: the second fraction is a part of what was left, not of all the balls.`),
     steps:[tr(`בבוקר: ${a}/${b} מ־${N} = ${N*a/b} נמכרו, נשארו ${N} − ${N*a/b} = ${after1}`,`In the morning: ${a}/${b} of ${N} = ${N*a/b} were sold, ${N} − ${N*a/b} = ${after1} were left`),tr(`אחר הצהריים: ${c}/${d} מ־${after1} = ${sold2} נמכרו`,`In the afternoon: ${c}/${d} of ${after1} = ${sold2} were sold`),tr(`נשארו: ${after1} − ${sold2} = ${left} כדורים`,`Left: ${after1} − ${sold2} = ${left} ${left===1?"ball":"balls"}`)]}); },
 function(L){ const d=pick([2,3,4,5]), n=cop(d), w=rnd(1,4), V=pick([40,50,60,80,90,100,120]); const A=mixR(w,n,d), r=rmul(A,R(V));
   return FQ({L, open:true, r, text:tr(`מכונית נסעה ${mixedHTML(w,n,d)} שעות במהירות קבועה של ${V} ק״מ לשעה. כמה ק״מ היא נסעה?`,`A car drove for ${mixedHTML(w,n,d)} hours at a steady speed of ${V} km per hour. How many km did it drive?`), note:NOTE3,
     why:tr(`מרחק = זמן × מהירות: ${w} ${n}/${d} × ${V} = ${(w*d+n)*V}/${d} = ${mt(r)}.`,`Distance = time × speed: ${w} ${n}/${d} × ${V} = ${(w*d+n)*V}/${d} = ${mt(r)}.`), hint:tr("מרחק = מהירות × זמן. הופכים את המספר המעורב לשבר מדומה.",`Distance = speed × time. Change the mixed number to an improper fraction.`),
     steps:[tr(`כותבים תרגיל: ${w} ${n}/${d} × ${V}`,`Write the calculation: ${w} ${n}/${d} × ${V}`),tr(`הופכים למדומה: ${w*d+n}/${d} × ${V} = ${(w*d+n)*V}/${d}`,`Change to an improper fraction: ${w*d+n}/${d} × ${V} = ${(w*d+n)*V}/${d}`),tr(`תשובה: ${mt(r)} ק״מ`,`Answer: ${mt(r)} km`)]}); },
 function(L){ const b=pick([2,3,4,5,6]), a=cop(b), k=rnd(3,9), total=rmul(R(k),R(a,b));
   return FQ({L, open:true, r:R(k), text:tr(`כדי להכין דגלים לאוהדי הקבוצה יש בד באורך ${fm(total)} מטר. לכל דגל דרושים ${fr(a,b)} מטר בד. כמה דגלים אפשר להכין?`,`There ${rt(total)==="1"?"is 1 meter":`are ${fm(total)} meters`} of cloth for making flags for the team's fans. Each flag needs ${fr(a,b)} of a meter of cloth. How many flags can be made?`), note:NOTE3,
     why:tr(`כמה פעמים ${a}/${b} נכנס ב־${rt(total)}: ${rt(total)} ÷ ${a}/${b} = ${rt(total)} × ${b}/${a} = ${k}.`,`How many times does ${a}/${b} fit into ${rt(total)}: ${rt(total)} ÷ ${a}/${b} = ${rt(total)} × ${b}/${a} = ${k}.`), hint:tr("״כמה אפשר להכין״ — כמה פעמים נכנס? חילוק: אורך הבד ÷ אורך דגל.",`"How many can be made" means how many times does it fit? Division: the length of the cloth ÷ the length for one flag.`),
     steps:[tr(`כותבים תרגיל: ${rt(total)} ÷ ${a}/${b}`,`Write the calculation: ${rt(total)} ÷ ${a}/${b}`),tr(`הופכים לכפל בהופכי: ${rt(total)} × ${b}/${a}`,`Change to multiplying by the reciprocal: ${rt(total)} × ${b}/${a}`),tr(`תשובה: ${k} דגלים`,`Answer: ${k} flags`)]}); },
 function(L){ const b=pick([3,4,5,6,8]), a=cop(b), k=rnd(2,5), r=R(a,b*k);
   return FQ({L, open:true, r, text:tr(`נשארו ${fr(a,b)} מהשוקולד. מחלקים אותם שווה בשווה בין ${k} חברים. איזה חלק מהשוקולד כולו מקבל כל חבר?`,`${fr(a,b)} of the chocolate was left. It is shared equally between ${k} friends. What part of the whole chocolate does each friend get?`), note:NOTE3,
     why:tr(`חילוק בשלם: ${a}/${b} ÷ ${k} = ${a}/${b} × 1/${k} = ${a}/${b*k}${r.n!==a?` = ${rt(r)}`:""}.`,`Dividing by a whole number: ${a}/${b} ÷ ${k} = ${a}/${b} × 1/${k} = ${a}/${b*k}${r.n!==a?` = ${rt(r)}`:""}.`), hint:tr("שווה בשווה = חילוק. חילוק שבר בשלם — המכנה מוכפל.",`Equally = division. Dividing a fraction by a whole number: the denominator is multiplied.`),
     steps:[tr(`כותבים תרגיל: ${a}/${b} ÷ ${k}`,`Write the calculation: ${a}/${b} ÷ ${k}`),tr(`כפל בהופכי: ${a}/${b} × 1/${k} = ${a}/${b*k}`,`Multiply by the reciprocal: ${a}/${b} × 1/${k} = ${a}/${b*k}`),tr(`מצמצמים: ${rt(r)}`,`Simplify: ${rt(r)}`)]}); },
 function(L){ const d=pick([2,3,4]), n=cop(d), w=rnd(2,6), b=pick([2,3,4,5]), a=cop(b); const A=mixR(w,n,d), add=rmul(A,R(a,b)), r=radd(A,add);
   return FQ({L, open:true, r, text:tr(`מגדל לגו היה בגובה ${mixedHTML(w,n,d)} ס״מ. הוסיפו עליו קומה בגובה ${fr(a,b)} מגובהו המקורי. מהו הגובה החדש של המגדל?`,`A LEGO tower was ${mixedHTML(w,n,d)} cm tall. A new floor was added, and its height was ${fr(a,b)} of the tower's original height. What is the new height of the tower?`), note:NOTE3,
     why:tr(`הקומה החדשה: ${a}/${b} × ${rt(A)} = ${rt(add)}. הגובה החדש: ${rt(A)} + ${rt(add)} = ${rt(r)} = ${mt(r)} ס״מ.`,`The new floor: ${a}/${b} × ${rt(A)} = ${rt(add)}. The new height: ${rt(A)} + ${rt(add)} = ${rt(r)} = ${mt(r)} cm.`), hint:tr("שני שלבים: (1) כמה גובהה הקומה החדשה? (חלק מהגובה — כפל) (2) מחברים לגובה המקורי.",`Two steps: (1) How tall is the new floor? (A part of the height: multiply) (2) Add it to the original height.`),
     steps:[tr(`שלב 1 — גובה הקומה: ${a}/${b} × ${rt(A)} = ${rt(add)}`,`Step 1, the height of the floor: ${a}/${b} × ${rt(A)} = ${rt(add)}`),tr(`שלב 2 — מחברים: ${rt(A)} + ${rt(add)} = ${rt(r)}`,`Step 2, add: ${rt(A)} + ${rt(add)} = ${rt(r)}`),tr(`תשובה: ${mt(r)} ס״מ`,`Answer: ${mt(r)} cm`)]}); }
];
function genW3(L){ return pick(WP3)(L); }

/* ================= TOPICS / PARTS ================= */
const TOPICS=[
 {id:"f1",part:0,emoji:"🟰",name:tr("שברים שווים — הרחבה וצמצום",`Equal fractions: expanding and simplifying`),desc:tr("מכפילים או מחלקים מונה ומכנה באותו מספר",`Multiply or divide the numerator and denominator by the same number`),gen:genF1,
  learn:[
   {t:tr("שברים שווים",`Equal fractions`),x:tr("מכפילים (או מחלקים) את המונה ואת המכנה באותו מספר — ערך השבר לא משתנה. זו הרחבה (כפל) וצמצום (חילוק). אסור לחבר או להחסיר מספר משותף!",`Multiply (or divide) the numerator and the denominator by the same number, and the value of the fraction doesn't change. This is called expanding (multiplying) and simplifying (dividing). You can't add or subtract the same number!`),e:tr("2/3 = 4/6 = 6/9 (כפלנו ב־2 וב־3). אבל 2/3 אינו 3/4 — חיברנו 1 לשניהם, וזה משנה את הערך.",`2/3 = 4/6 = 6/9 (we multiplied by 2 and by 3). But 2/3 is not 3/4: we added 1 to both, and that changes the value.`)},
   {t:tr("צמצום עד הסוף",`Simplest form`),x:tr("מחלקים את המונה והמכנה במחלק משותף, וחוזרים עד שאין עוד מחלק משותף (חוץ מ־1). במבחן — תמיד כותבים תשובה מצומצמת!",`Divide the numerator and the denominator by a common factor, and repeat until there is no common factor left (except 1). In the test, always write the answer in simplest form!`),e:tr("18/24: מחלקים ב־6 ← 3/4. אפשר גם בשני צעדים: ÷2 ← 9/12, ÷3 ← 3/4.",`18/24: divide by 6 → 3/4. You can also do it in two steps: ÷2 → 9/12, ÷3 → 3/4.`)}]},
 {id:"f2",part:0,emoji:"🔁",name:tr("מספר מעורב ושבר מדומה",`Mixed numbers and improper fractions`),desc:tr("הופכים מעורב למדומה ומדומה למעורב",`Change mixed numbers to improper fractions, and improper fractions to mixed numbers`),gen:genF2,
  learn:[
   {t:tr("ממדומה למעורב",`From improper to mixed`),x:tr("שבר מדומה: המונה גדול מהמכנה (או שווה לו). כדי להפוך למעורב: מחלקים את המונה במכנה. המנה היא השלמים, והשארית היא המונה החדש.",`Improper fraction: the numerator is greater than the denominator (or equal to it). To change it to a mixed number, divide the numerator by the denominator. The quotient is the whole number, and the remainder is the new numerator.`),e:tr("17/5: 17 ÷ 5 = 3 ושארית 2 ← 3 2/5.",`17/5: 17 ÷ 5 = 3 remainder 2 → 3 2/5.`)},
   {t:tr("ממעורב למדומה",`From mixed to improper`),x:tr("שלם × מכנה + מונה = המונה החדש. המכנה נשאר אותו דבר.",`Whole number × denominator + numerator = the new numerator. The denominator stays the same.`),e:"3 2/5: 3 × 5 + 2 = 17 ← 17/5."}]},
 {id:"f3",part:0,emoji:"⚖️",name:tr("השוואה וסידור שברים",`Comparing and ordering fractions`),desc:tr("איזה שבר גדול יותר? מסדרים מהקטן לגדול",`Which fraction is greater? Put in order from smallest to greatest`),gen:genF3,
  learn:[
   {t:tr("איך משווים?",`How do you compare?`),x:tr("אותו מכנה — המונה הגדול יותר גדול יותר. אותו מונה — המכנה הקטן יותר נותן שבר גדול יותר. מכנים שונים — מביאים למכנה משותף ואז משווים מונים.",`Same denominator: the greater numerator is greater. Same numerator: the smaller denominator gives a greater fraction. Different denominators: change to a common denominator and then compare the numerators.`),e:tr("3/4 לעומת 5/8: מכנה משותף 8 ← 6/8 לעומת 5/8, לכן 3/4 גדול יותר.",`3/4 compared with 5/8: common denominator 8 → 6/8 compared with 5/8, so 3/4 is greater.`)},
   {t:tr("מעורבים ומדומים",`Mixed numbers and improper fractions`),x:tr("כדי להשוות מספר מעורב לשבר מדומה — הופכים את שניהם לאותה צורה (שניהם מעורבים, או שניהם מדומים).",`To compare a mixed number with an improper fraction, change both to the same form (both mixed, or both improper).`),e:tr("2 1/3 לעומת 7/3: 7/3 = 2 1/3 — שווים.",`2 1/3 compared with 7/3: 7/3 = 2 1/3, so they are equal.`)}]},
 {id:"f4",part:1,emoji:"➕",name:tr("חיבור שברים",`Adding fractions`),desc:tr("מכנים שווים ושונים, תוצאה מצומצמת",`Equal and different denominators, answer in simplest form`),gen:genF4,
  learn:[
   {t:tr("מחברים שברים",`Adding fractions`),x:tr("מכנים שווים: מחברים רק את המונים, והמכנה נשאר. מכנים שונים: קודם מכנה משותף (הכפולה המשותפת הקטנה), מרחיבים כל שבר, מחברים מונים. ובסוף — מצמצמים!",`Equal denominators: add only the numerators, and the denominator stays. Different denominators: first a common denominator (the least common multiple), expand each fraction, add the numerators. At the end, simplify!`),e:tr("1/6 + 3/4: מכנה משותף 12 ← 2/12 + 9/12 = 11/12.",`1/6 + 3/4: common denominator 12 → 2/12 + 9/12 = 11/12.`)},
   {t:tr("טעות נפוצה",`Common mistake`),x:tr("לא מחברים מכנים! 1/2 + 1/2 הם לא 2/4 — חצי וחצי הם שלם אחד.",`We don't add denominators! 1/2 + 1/2 is not 2/4. Half and half make one whole.`),e:"1/2 + 1/2 = 2/2 = 1."}]},
 {id:"f5",part:1,emoji:"➖",name:tr("חיסור שברים",`Subtracting fractions`),desc:tr("מכנים שווים ושונים, שלם פחות שבר",`Equal and different denominators, a whole number minus a fraction`),gen:genF5,
  learn:[
   {t:tr("מחסרים שברים",`Subtracting fractions`),x:tr("בדיוק כמו בחיבור: מכנה משותף, ואז מחסרים רק את המונים. המכנה נשאר.",`Just like addition: a common denominator, and then subtract only the numerators. The denominator stays.`),e:tr("5/6 − 1/4: מכנה משותף 12 ← 10/12 − 3/12 = 7/12.",`5/6 − 1/4: common denominator 12 → 10/12 − 3/12 = 7/12.`)},
   {t:tr("שלם פחות שבר",`Whole number minus a fraction`),x:tr("הופכים שלם אחד לשבר עם אותו מכנה: 1 = 5/5. אם יש יותר משלם אחד — לווים אחד מהשלמים.",`Change one whole to a fraction with the same denominator: 1 = 5/5. If there is more than one whole, borrow one from the wholes.`),e:"3 − 2/5 = 2 5/5 − 2/5 = 2 3/5."}]},
 {id:"f6",part:1,emoji:"➕",name:tr("חיבור וחיסור מספרים מעורבים",`Adding and subtracting mixed numbers`),desc:tr("כולל פריטה (״לווים״ שלם) והוצאת שלם",`With borrowing a whole and taking out a whole`),gen:genF6,
  learn:[
   {t:tr("חיבור מעורבים",`Adding mixed numbers`),x:tr("מחברים שלמים לשלמים ושברים לשברים (עם מכנה משותף). אם סכום השברים הוא יותר משלם — מוציאים שלם ומוסיפים אותו לשלמים.",`Add whole numbers to whole numbers and fractions to fractions (with a common denominator). If the sum of the fractions is more than one whole, take out a whole and add it to the whole numbers.`),e:"2 3/4 + 1 3/4 = 3 6/4 = 4 2/4 = 4 1/2."},
   {t:tr("חיסור מעורבים — פריטה",`Subtracting mixed numbers: borrowing`),x:tr("אם השבר העליון קטן מהתחתון — לווים שלם אחד: מורידים 1 מהשלמים ומוסיפים אותו כשבר (4/4, 5/5...) לשבר.",`If the first fraction is smaller than the second, borrow one whole: take 1 from the whole number and add it to the fraction as a fraction (4/4, 5/5...).`),e:tr("5 1/4 − 2 3/4: לווים ← 4 5/4 − 2 3/4 = 2 2/4 = 2 1/2.",`5 1/4 − 2 3/4: borrow → 4 5/4 − 2 3/4 = 2 2/4 = 2 1/2.`)}]},
 {id:"f7",part:2,emoji:"✖️",name:tr("כפל שבר בשלם — חלק מכמות",`Multiplying a fraction by a whole number: a part of an amount`),desc:tr("״שליש מ־24״, ״3/4 מ־20״, שלם × שבר",`"A third of 24", "3/4 of 20", whole number × fraction`),gen:genF7,
  learn:[
   {t:tr("חלק מכמות",`A part of an amount`),x:tr("״a/b מ־N״: מחלקים את N ל־b חלקים שווים, ולוקחים a חלקים. בכתיב: a/b × N.",`"a/b of N": divide N into b equal parts, and take a parts. In writing: a/b × N.`),e:tr("3/4 מ־20: 20 ÷ 4 = 5, ו־5 × 3 = 15.",`3/4 of 20: 20 ÷ 4 = 5, and 5 × 3 = 15.`)},
   {t:tr("שלם × שבר",`Whole number × fraction`),x:tr("כופלים את השלם במונה, והמכנה נשאר. אחר כך מצמצמים או הופכים למספר מעורב.",`Multiply the whole number by the numerator, and the denominator stays. Then simplify or change to a mixed number.`),e:"6 × 3/8 = 18/8 = 9/4 = 2 1/4."}]},
 {id:"f8",part:2,emoji:"✖️",name:tr("כפל שברים ומספרים מעורבים",`Multiplying fractions and mixed numbers`),desc:tr("שבר × שבר, צמצום לפני כפל, מעורב × מעורב",`Fraction × fraction, simplifying before multiplying, mixed × mixed`),gen:genF8,
  learn:[
   {t:tr("שבר × שבר",`Fraction × fraction`),x:tr("בכפל אין צורך במכנה משותף! מונה × מונה, מכנה × מכנה. כדאי לצמצם לפני הכפל: מונה אחד עם מכנה של השבר האחר.",`Multiplying doesn't need a common denominator! Numerator × numerator, denominator × denominator. It's a good idea to simplify before multiplying: one numerator with the denominator of the other fraction.`),e:tr("3/8 × 4/9: מצמצמים 4 עם 8 (÷4) ו־3 עם 9 (÷3) ← 1/2 × 1/3 = 1/6.",`3/8 × 4/9: simplify 4 with 8 (÷4) and 3 with 9 (÷3) → 1/2 × 1/3 = 1/6.`)},
   {t:tr("מספרים מעורבים",`Mixed numbers`),x:tr("קודם הופכים כל מספר מעורב לשבר מדומה, ואז כופלים ומצמצמים. ובסוף הופכים בחזרה למעורב.",`First change every mixed number to an improper fraction, then multiply and simplify. At the end change back to a mixed number.`),e:"1 1/2 × 2 2/3 = 3/2 × 8/3 = 24/6 = 4."}]},
 {id:"f9",part:2,emoji:"➗",name:tr("חילוק שבר בשלם ושלם בשבר",`Dividing a fraction by a whole number and a whole number by a fraction`),desc:tr("״כמה פעמים נכנס?״, חילוק במספר שלם",`"How many times does it fit?", dividing by a whole number`),gen:genF9,
  learn:[
   {t:tr("חילוק בשבר = כפל בהופכי",`Dividing by a fraction = multiplying by the reciprocal`),x:tr("הופכים את המחלק (המונה והמכנה מתחלפים) ועוברים מחילוק לכפל. ההופכי של 3/4 הוא 4/3. ההופכי של שלם N הוא 1/N.",`Flip the divisor (the numerator and denominator change places) and change division to multiplication. The reciprocal of 3/4 is 4/3. The reciprocal of a whole number N is 1/N.`),e:tr("6 ÷ 2/3 = 6 × 3/2 = 18/2 = 9. כלומר 2/3 נכנס 9 פעמים ב־6.",`6 ÷ 2/3 = 6 × 3/2 = 18/2 = 9. So 2/3 fits 9 times into 6.`)},
   {t:tr("שבר ÷ שלם",`Fraction ÷ whole number`),x:tr("חילוק שבר בשלם — המכנה מוכפל בשלם (או: כפל ב־1/N).",`Dividing a fraction by a whole number: the denominator is multiplied by the whole number (or: multiply by 1/N).`),e:"3/4 ÷ 3 = 3/4 × 1/3 = 1/4."}]},
 {id:"f10",part:2,emoji:"➗",name:tr("חילוק שברים ומספרים מעורבים",`Dividing fractions and mixed numbers`),desc:tr("שבר ÷ שבר, מעורב ÷ שבר, מעורב ÷ מעורב",`Fraction ÷ fraction, mixed ÷ fraction, mixed ÷ mixed`),gen:genF10,
  learn:[
   {t:tr("שבר ÷ שבר",`Fraction ÷ fraction`),x:tr("השבר הראשון נשאר, הפעולה הופכת לכפל, והשבר השני מתהפך. ואז כופלים ומצמצמים.",`The first fraction stays, the operation becomes multiplication, and the second fraction is flipped. Then multiply and simplify.`),e:"2/3 ÷ 4/9 = 2/3 × 9/4 = 18/12 = 3/2 = 1 1/2."},
   {t:tr("מספרים מעורבים",`Mixed numbers`),x:tr("קודם הופכים לשברים מדומים — ואז כמו שבר ÷ שבר. אל תהפכו את השבר הראשון, רק את המחלק (השני)!",`First change to improper fractions, and then it's like fraction ÷ fraction. Don't flip the first fraction, only the divisor (the second one)!`),e:"2 1/2 ÷ 1 1/4 = 5/2 ÷ 5/4 = 5/2 × 4/5 = 2."}]},
 {id:"f11",part:2,emoji:"🔣",name:tr("סדר פעולות בשברים",`Order of operations with fractions`),desc:tr("סוגריים, כפל וחילוק לפני חיבור וחיסור",`Parentheses, multiplication and division before addition and subtraction`),gen:genF11,
  learn:[
   {t:tr("סדר הפעולות — גם בשברים",`The order of operations, with fractions too`),x:tr("1) סוגריים. 2) כפל וחילוק (משמאל לימין). 3) חיבור וחיסור (משמאל לימין). מחשבים כל צעד לחוד, ובסוף מצמצמים.",`1) Parentheses. 2) Multiplication and division (left to right). 3) Addition and subtraction (left to right). Do each step on its own, and simplify at the end.`),e:tr("1/2 + 1/3 × 3/4: כפל קודם ← 1/3 × 3/4 = 1/4. אחר כך 1/2 + 1/4 = 3/4.",`1/2 + 1/3 × 3/4: multiplication first → 1/3 × 3/4 = 1/4. Then 1/2 + 1/4 = 3/4.`)}]},
 {id:"w1",part:3,emoji:"📖",name:tr("בעיות מילוליות — חיבור וחיסור",`Word problems: addition and subtraction`),desc:tr("לגו, מכוניות וכדורגל: ״יחד״, ״נשאר״, ״כמה יותר״",`LEGO, cars and soccer: "together", "left", "how many more"`),gen:genW1,
  learn:[
   {t:tr("המתכון לבעיה מילולית",`The recipe for a word problem`),x:tr("1) קוראים עד הסוף. 2) מה ידוע? מה שואלים? 3) כותבים תרגיל. 4) פותרים. 5) בודקים שהתשובה הגיונית וכותבים אותה במשפט.",`1) Read to the end. 2) What do you know? What is being asked? 3) Write an exercise. 4) Solve it. 5) Check that the answer makes sense and write it in a sentence.`),e:tr("״יחד / בסך הכול״ ← חיבור. ״נשאר / כמה פחות / כמה יותר״ ← חיסור. ״הקופסה כולה״ היא 1.",`"Together / altogether" → addition. "Left / how much less / how much more" → subtraction. "The whole box" is 1.`)}]},
 {id:"w2",part:3,emoji:"📖",name:tr("בעיות מילוליות — כפל וחילוק",`Word problems: multiplication and division`),desc:tr("חלק מכמות, ״כמה חתיכות״, חלוקה שווה, שבר משבר",`A part of an amount, "how many pieces", equal sharing, a part of a fraction`),gen:genW2,
  learn:[
   {t:tr("מילים שמלמדות מה לעשות",`Words that tell you what to do`),x:tr("״a/b מ־...״ ← כפל. ״כמה פעמים נכנס / כמה חתיכות / כמה דגלים״ ← חילוק. ״מחלקים שווה בשווה״ ← חילוק. ״נשארו a/b — כמה היה בהתחלה?״ ← מחשבים כמה שווה חלק אחד.",`"a/b of ..." → multiplication. "How many times does it fit / how many pieces / how many flags" → division. "Shared equally" → division. "a/b was left. How much was there at the start?" → find how much one part is worth.`),e:tr("נשארו 3/5 מהכסף והם 12 ש״ח: חלק אחד = 12 ÷ 3 = 4, והכול = 5 × 4 = 20 ש״ח.",`3/5 of the money was left, and it is 12 shekels: one part = 12 ÷ 3 = 4, and all of it = 5 × 4 = 20 shekels.`)}]},
 {id:"w3",part:3,emoji:"✍️",name:tr("שאלות פתוחות — כותבים את הפתרון",`Open questions: write the solution`),desc:tr("בעיות בכמה שלבים: כותבים תרגיל ואז תשובה",`Problems with a few steps: write the calculation and then the answer`),gen:genW3,
  learn:[
   {t:tr("איך פותרים שאלה פתוחה?",`How do you solve an open question?`),x:tr("במבחן אין אפשרויות לבחור — כותבים לבד! 1) כותבים את התרגיל. 2) פותרים שלב־שלב. 3) כותבים תשובה מצומצמת ועם יחידות (מטר, ש״ח...). כאן מקלידים רק את התשובה, אבל כדאי לכתוב את כל הפתרון במחברת.",`In the test there are no choices, you write it yourself! 1) Write the calculation. 2) Solve step by step. 3) Write the answer in simplest form and with units (meters, shekels...). Here you type only the answer, but it's a good idea to write the whole solution in your notebook.`),e:tr("שני שלבים? מחשבים קודם את הביניים (למשל כמה נמכר), ורק אז את השאלה (כמה נשאר).",`Two steps? First find the in-between answer (for example how many were sold), and only then answer the question (how many were left).`)}]}
];
const TOPIC_BY_ID = {}; TOPICS.forEach(t=>TOPIC_BY_ID[t.id]=t);
const PARTS=[
 {emoji:"🟰",name:tr("חלק א׳ — יסודות השברים",`Part A: fraction basics`),desc:tr("צמצום והרחבה, מעורבים ומדומים, השוואה",`Simplifying and expanding, mixed and improper, comparing`)},
 {emoji:"➕",name:tr("חלק ב׳ — חיבור וחיסור שברים",`Part B: adding and subtracting fractions`),desc:tr("מכנים שווים ושונים, מספרים מעורבים, פריטה",`Equal and different denominators, mixed numbers, borrowing`)},
 {emoji:"✖️",name:tr("חלק ג׳ — כפל וחילוק שברים",`Part C: multiplying and dividing fractions`),desc:tr("חלק מכמות, כפל, חילוק וסדר פעולות",`A part of an amount, multiplication, division and the order of operations`)},
 {emoji:"📖",name:tr("חלק ד׳ — בעיות מילוליות ושאלות פתוחות",`Part D: word problems and open questions`),desc:tr("סיפורים על לגו, מכוניות וכדורגל",`Stories about LEGO, cars and soccer`)}];

const TOPIC_HINTS = {
  f1:tr("מכפילים או מחלקים את המונה והמכנה באותו מספר.",`Multiply or divide the numerator and the denominator by the same number.`),
  f2:tr("מדומה ← מעורב: מחלקים. מעורב ← מדומה: שלם × מכנה + מונה.",`Improper → mixed: divide. Mixed → improper: whole number × denominator + numerator.`),
  f3:tr("מביאים למכנה משותף ומשווים מונים.",`Change to a common denominator and compare the numerators.`),
  f4:tr("מכנה משותף, מחברים מונים, ובסוף מצמצמים.",`Common denominator, add the numerators, and simplify at the end.`),
  f5:tr("מכנה משותף, מחסרים מונים. שלם פחות שבר — לווים שלם.",`Common denominator, subtract the numerators. Whole number minus a fraction: borrow a whole.`),
  f6:tr("שלמים עם שלמים, שברים עם שברים. צריך לשאול? לווים שלם.",`Whole numbers with whole numbers, fractions with fractions. Need to borrow? Borrow a whole.`),
  f7:tr("״חלק מ־״ = כפל. מחלקים במכנה וכופלים במונה.",`"A part of" = multiplication. Divide by the denominator and multiply by the numerator.`),
  f8:tr("מונה × מונה, מכנה × מכנה — ומצמצמים (גם לפני הכפל).",`Numerator × numerator, denominator × denominator, and simplify (also before multiplying).`),
  f9:tr("חילוק בשבר = כפל בהופכי.",`Dividing by a fraction = multiplying by the reciprocal.`),
  f10:tr("שבר ÷ שבר: הופכים את השני וכופלים. מעורב? קודם מדומה.",`Fraction ÷ fraction: flip the second one and multiply. Mixed number? First make it improper.`),
  f11:tr("סוגריים, אחר כך כפל וחילוק, ואחר כך חיבור וחיסור.",`Parentheses, then multiplication and division, and then addition and subtraction.`),
  w1:tr("״יחד״ — חיבור. ״נשאר״ — חיסור. השלם הוא 1.",`"Together" means addition. "Left" means subtraction. The whole is 1.`),
  w2:tr("״חלק מ־״ — כפל. ״כמה נכנס״ — חילוק.",`"A part of" means multiplication. "How many fit" means division.`),
  w3:tr("כותבים תרגיל, פותרים בשלבים, ובודקים שהתשובה הגיונית.",`Write the calculation, solve in steps, and check that the answer makes sense.`)
};

return {TOPICS:TOPICS,HINTS:TOPIC_HINTS,srand:srand,fix:fixMath};
})();
