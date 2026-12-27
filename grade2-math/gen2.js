"use strict";
/* כיתה ב׳: המחוללים, הנושאים והציורים. משותף לערכה ולדפים להדפסה (25/12/2026). */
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
function _mathVal(t){
  t = t.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/,/g,"");
  t = t.replace(/²/g,"**2").replace(/³/g,"**3");
  if(!/^[\d\s+\-*/().%]+$/.test(t)) return null;
  try { const v = Function('"use strict";return('+t+")")(); return (typeof v==="number" && isFinite(v))? v : null; } catch(e){ return null; }
}
function fixMath(s){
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
const YESNO = ["נכון","לא נכון"];
const TOPT = { t:"נכון", f:"לא נכון" };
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
  /* Friendly owl mascot with pencil + graduation cap — greets Ori on the home screen */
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
  /* One scene per topic (120x90, white stage) */
  topics: {
    tens: SVG120 + STAGE
      + svgRod(12,14,"#ff9f43",12,58) + svgRod(26,14,"#ff9f43",12,58) + svgRod(40,14,"#ff9f43",12,58) + svgRod(54,14,"#ff9f43",12,58)
      + svgCube(74,58,9,"#43b581") + svgCube(85,58,9,"#43b581") + svgCube(96,58,9,"#43b581") + svgCube(107,58,9,"#43b581")
      + svgCube(74,70,9,"#43b581") + svgCube(85,70,9,"#43b581") + svgCube(96,70,9,"#43b581") + '</svg>',
    compare: SVG120 + STAGE
      + '<rect x="58" y="18" width="4" height="48" rx="2" fill="#2b7a5b"/>'
      + '<rect x="44" y="66" width="32" height="5" rx="2.5" fill="#2b7a5b"/>'
      + '<g transform="rotate(8 60 26)"><rect x="18" y="23" width="84" height="5" rx="2.5" fill="#ff9f43"/></g>'
      + '<line x1="19" y1="18" x2="19" y2="34" stroke="#2b7a5b" stroke-width="2"/>'
      + svgCube(13,25,8,"#43b581") + svgCube(22,25,8,"#43b581")
      + '<path d="M7,34 Q19,46 31,34 Z" fill="#c8e6c9"/>'
      + '<line x1="101" y1="29" x2="101" y2="46" stroke="#2b7a5b" stroke-width="2"/>'
      + svgCube(92,29,8,"#ffb400") + svgCube(90,38,8,"#ffb400") + svgCube(99,38,8,"#ffb400")
      + '<path d="M89,46 Q101,58 113,46 Z" fill="#ffe082"/></svg>',
    count: SVG120 + STAGE
      + '<rect x="10" y="60" width="100" height="3" rx="1.5" fill="#2b7a5b"/>'
      + '<rect x="19" y="54" width="2" height="12" fill="#2b7a5b"/><rect x="44" y="54" width="2" height="12" fill="#2b7a5b"/>'
      + '<rect x="69" y="54" width="2" height="12" fill="#2b7a5b"/><rect x="94" y="54" width="2" height="12" fill="#2b7a5b"/>'
      + '<text x="20" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">10</text>'
      + '<text x="45" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">20</text>'
      + '<text x="70" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">30</text>'
      + '<text x="95" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">40</text>'
      + '<path d="M20,54 Q32,32 44,54" stroke="#ff9f43" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<path d="M45,54 Q57,32 69,54" stroke="#ff9f43" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<circle cx="44" cy="54" r="3.5" fill="#ff9f43"/><circle cx="69" cy="54" r="3.5" fill="#ff9f43"/>'
      + svgStar(95,46,8,"#ffb400") + '</svg>',
    tensops: SVG120 + STAGE
      + svgRod(14,14,"#ff9f43") + svgRod(48,14,"#43b581")
      + '<text x="34" y="52" font-size="22" text-anchor="middle" fill="#2b7a5b" font-weight="700">+</text>'
      + '<text x="68" y="52" font-size="22" text-anchor="middle" fill="#2b7a5b" font-weight="700">=</text>'
      + '<text x="92" y="52" font-size="20" text-anchor="middle" fill="#1d3a2a" font-weight="700">70</text></svg>',
    add1: SVG120 + STAGE
      + '<rect x="52" y="22" width="16" height="46" rx="5" fill="#43b581"/>'
      + '<rect x="37" y="37" width="46" height="16" rx="5" fill="#43b581"/>'
      + svgCube(16,64,10,"#ffb400") + svgCube(30,64,10,"#43b581")
      + svgCube(88,22,10,"#43b581") + svgCube(100,22,10,"#ffb400") + '</svg>',
    sub1: SVG120 + STAGE
      + svgRod(12,14,"#ff9f43") + svgCube(30,60,10,"#43b581") + svgCube(42,60,10,"#43b581")
      + '<rect x="56" y="40" width="24" height="9" rx="4.5" fill="#e05252"/>'
      + '<circle cx="100" cy="46" r="17" fill="none" stroke="#e05252" stroke-width="2" stroke-dasharray="4 4"/>'
      + svgCube(89,36,9,"#43b581") + svgCube(100,36,9,"#43b581") + svgCube(94,48,9,"#ffb400") + '</svg>',
    add2: SVG120 + STAGE
      + '<rect x="8" y="18" width="52" height="48" rx="10" fill="#fffdf5" stroke="#2b7a5b" stroke-width="2" stroke-dasharray="5 4"/>'
      + svgCube(13,26,7,"#43b581") + svgCube(22,26,7,"#43b581") + svgCube(31,26,7,"#43b581") + svgCube(40,26,7,"#43b581") + svgCube(49,26,7,"#43b581")
      + svgCube(13,38,7,"#43b581") + svgCube(22,38,7,"#43b581") + svgCube(31,38,7,"#43b581") + svgCube(40,38,7,"#43b581") + svgCube(49,38,7,"#43b581")
      + '<text x="34" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">10</text>'
      + '<path d="M62,42 Q78,16 90,28" stroke="#ff9f43" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      + '<path d="M90,27 L81,29 L87,36 Z" fill="#ff9f43"/>'
      + svgRod(96,12,"#ff9f43")
      + '<circle cx="102" cy="14" r="10" fill="#ffb400" stroke="#fffdf5" stroke-width="2"/>'
      + '<text x="102" y="18" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">1</text></svg>',
    sub2: SVG120 + STAGE
      + svgRod(12,12,"#ff9f43")
      + '<circle cx="18" cy="14" r="10" fill="#ffb400" stroke="#fffdf5" stroke-width="2"/>'
      + '<text x="18" y="18" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">1</text>'
      + '<path d="M30,42 Q46,16 58,28" stroke="#ff9f43" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      + '<path d="M58,27 L49,29 L55,36 Z" fill="#ff9f43"/>'
      + '<rect x="64" y="18" width="48" height="48" rx="10" fill="#fffdf5" stroke="#2b7a5b" stroke-width="2" stroke-dasharray="5 4"/>'
      + svgCube(68,26,7,"#43b581") + svgCube(77,26,7,"#43b581") + svgCube(86,26,7,"#43b581") + svgCube(95,26,7,"#43b581") + svgCube(104,26,7,"#43b581")
      + svgCube(68,38,7,"#43b581") + svgCube(77,38,7,"#43b581") + svgCube(86,38,7,"#43b581") + svgCube(95,38,7,"#43b581") + svgCube(104,38,7,"#43b581")
      + '<text x="88" y="80" font-size="11" text-anchor="middle" fill="#1d3a2a" font-weight="700">10</text></svg>',
    missing: SVG120 + STAGE
      + '<rect x="30" y="20" width="52" height="52" rx="10" fill="#ffb400"/>'
      + '<circle cx="56" cy="20" r="10" fill="#ffb400"/>'
      + '<circle cx="82" cy="46" r="9" fill="#fffdf5"/>'
      + '<text x="56" y="57" font-size="30" text-anchor="middle" fill="#fff" font-weight="700">?</text>'
      + '<rect x="88" y="62" width="22" height="22" rx="6" fill="#43b581"/>'
      + '<circle cx="99" cy="62" r="6" fill="#43b581"/></svg>',
    word1: SVG120 + STAGE
      + '<path d="M40,50 Q54,28 68,50" stroke="#8d5a2b" stroke-width="4" fill="none"/>'
      + '<circle cx="44" cy="46" r="8" fill="#e05252"/><circle cx="54" cy="42" r="8" fill="#e05252"/><circle cx="64" cy="46" r="8" fill="#e05252"/>'
      + '<ellipse cx="48" cy="37" rx="4" ry="2.5" fill="#43b581" transform="rotate(-30 48 37)"/>'
      + '<ellipse cx="60" cy="36" rx="4" ry="2.5" fill="#43b581" transform="rotate(25 60 36)"/>'
      + '<path d="M32,54 L76,54 L70,80 L38,80 Z" fill="#a9744f"/>'
      + '<rect x="30" y="50" width="48" height="8" rx="4" fill="#8d5a2b"/>'
      + '<text x="86" y="62" font-size="20" text-anchor="middle" fill="#2b7a5b" font-weight="700">+</text>'
      + '<circle cx="98" cy="58" r="7" fill="#e05252"/><circle cx="109" cy="66" r="7" fill="#e05252"/>'
      + '<ellipse cx="101" cy="51" rx="3.5" ry="2" fill="#43b581" transform="rotate(-30 101 51)"/></svg>',
    word2: SVG120 + STAGE
      + '<path d="M14,72 Q60,30 104,30" stroke="#2b7a5b" stroke-width="3" stroke-dasharray="6 5" fill="none" stroke-linecap="round"/>'
      + '<circle cx="46" cy="48" r="11" fill="#43b581"/>'
      + '<text x="46" y="52" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">1</text>'
      + '<circle cx="73" cy="35" r="11" fill="#ffb400"/>'
      + '<text x="73" y="39" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">2</text>'
      + '<rect x="102" y="10" width="3" height="22" fill="#8d5a2b"/>'
      + '<path d="M105,12 L118,17 L105,22 Z" fill="#e05252"/>'
      + '<circle cx="16" cy="76" r="8" fill="#ffe082" stroke="#ffb400" stroke-width="2"/>'
      + '<text x="16" y="80" font-size="10" text-anchor="middle" fill="#8d5a2b" font-weight="700">₪</text></svg>',
    smart: SVG120 + STAGE
      + '<circle cx="50" cy="42" r="24" fill="#e7f4e9" stroke="#2b7a5b" stroke-width="4"/>'
      + '<text x="50" y="50" font-size="20" text-anchor="middle" fill="#1d3a2a" font-weight="700">47</text>'
      + '<line x1="68" y1="60" x2="86" y2="78" stroke="#8d5a2b" stroke-width="6" stroke-linecap="round"/>'
      + '<circle cx="98" cy="20" r="10" fill="#ffb400"/>'
      + '<rect x="93" y="28" width="10" height="6" rx="2" fill="#8d5a2b"/>'
      + '<line x1="98" y1="6" x2="98" y2="1" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>'
      + '<line x1="84" y1="20" x2="79" y2="20" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/>'
      + '<line x1="112" y1="20" x2="117" y2="20" stroke="#ffb400" stroke-width="2.5" stroke-linecap="round"/></svg>',
  },
  /* Small scenes for the part headers (80x60) */
  parts: {
    0: SVG80 + svgRod(10,8,"#ff9f43",10,44) + svgCube(26,43,9,"#43b581") + svgCube(37,43,9,"#43b581") + svgCube(48,43,9,"#ffb400") + '</svg>',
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

/* ================= GEOMETRY SVG HELPERS ================= */
function gridBG(x0,x1,y0,y1){
  let s="";
  for(let x=x0;x<=x1;x++) s+=`<line x1="${x*20}" y1="0" x2="${x*20}" y2="${(y1-y0)*20}" stroke="#dbe7f7" stroke-width="1"/>`;
  for(let y=y0;y<=y1;y++) s+=`<line x1="0" y1="${y*20}" x2="${(x1-x0)*20}" y2="${y*20}" stroke="#dbe7f7" stroke-width="1"/>`;
  return s;
}
/* Triangle on a base from x=10 to x=190 (y=95), apex at (apexX,12).
   Red dashed segment drops from apex to (footX,95). isH = it is a true height. */
function triHeightSVG(apexX, footX, isH){
  const ext = (footX<10 || footX>190) ?
    `<line x1="${Math.min(10,footX)}" y1="95" x2="${Math.max(190,footX)}" y2="95" stroke="#1c2b3a" stroke-width="1.5" stroke-dasharray="3 4"/>` : "";
  const mark = isH ? `<path d="M ${footX-9} 95 h 9 v -9" fill="none" stroke="#43b581" stroke-width="2"/>` : "";
  return `<svg width="210" height="108" viewBox="0 0 210 108" xmlns="http://www.w3.org/2000/svg">`+ ext +
    `<line x1="10" y1="95" x2="190" y2="95" stroke="#1c2b3a" stroke-width="2.5"/>`+
    `<line x1="10" y1="95" x2="${apexX}" y2="12" stroke="#1c2b3a" stroke-width="2.5"/>`+
    `<line x1="190" y1="95" x2="${apexX}" y2="12" stroke="#1c2b3a" stroke-width="2.5"/>`+
    `<line x1="${apexX}" y1="12" x2="${footX}" y2="95" stroke="#e05252" stroke-width="3" stroke-dasharray="6 4"/>`+ mark + `</svg>`;
}
/* Quadrilateral from grid points (unit = 18px), y up */
function quadGridSVG(pts, color){
  const W=210,H=140;
  const P=pts.map(([x,y])=>`${15+x*18},${125-y*18}`).join(" ");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`+ gridBG(0,10,0,6) +
    `<polygon points="${P}" fill="#e2f6ec" stroke="${color||"#2b7a5b"}" stroke-width="2.5"/></svg>`;
}
function quadSVG(pts, label){
  const W=180,H=110;
  const p=pts.map(([x,y])=>`${10+x*1.5},${100-y*1.0}`).join(" ");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><polygon points="${p}" fill="#e2f6ec" stroke="#2b7a5b" stroke-width="2.5"/></svg><div>${label}</div>`;
}
function angleSVG(deg){
  const r=70, cx=15, cy=85;
  const a=deg*Math.PI/180;
  const x2=cx+r*Math.cos(a), y2=cy-r*Math.sin(a);
  return `<svg width="170" height="100" viewBox="0 0 170 100" xmlns="http://www.w3.org/2000/svg">`+
    `<line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" stroke="#1c2b3a" stroke-width="3"/>`+
    `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1c2b3a" stroke-width="3"/>`+
    `<path d="M ${cx+26} ${cy} A 26 26 0 0 0 ${(cx+26*Math.cos(a)).toFixed(1)} ${(cy-26*Math.sin(a)).toFixed(1)}" fill="none" stroke="#e05252" stroke-width="2.5"/></svg>`;
}

/* ================= GRADE 2 — שבילים פלוס 4 ================= */
/* היקף: תחילת כיתה ב׳ — מספרים עד 100, חיבור וחיסור עד 100 (בלי ועם המרה),
   בעיות מילוליות, סדרות ואומדן. בלי שברים, בלי עשרוניים, בלי כפל וחילוק,
   בלי מספרים שליליים. כל השאלות בעברית פשוטה, מספרים שלמים בלבד. */
// AUDIT 24.11: after the prefix לְ the name loses its first dagesh (לְדָנָה, not לְדָּנָה)
function g2nd(n){return n.replace(/^([\u05D0-\u05EA][\u05B0-\u05BB\u05C1\u05C2]*)\u05BC/,'$1');}
const G2_NAMES=[["נוֹעָה",1],["דָּנָה",1],["מִיכַל",1],["תָּמָר",1],["הִילָה",1],["אֹרֶן",0],["יוֹאָב",0],["אָבִי",0],["רוֹנִי",0],["לִיאוֹר",0]];
function g2name(){ const p=pick(G2_NAMES); return {nm:p[0], f:p[1]===1}; }
/* תשובות שגויות מספריות: רק מספרים שלמים 0–100, שונים מהתשובה וזה מזה */
function wrongNums(ans, cands){
  const ws=[]; const seen=new Set([ans]);
  const pool=[...cands, ans+2, ans-2, ans+5, ans-5, ans+10, ans-10, ans+3, ans-3, ans+20, ans+1, ans-1, ans+4, ans-4];
  for(const v of pool){ if(Number.isInteger(v) && v>=0 && v<=100 && !seen.has(v)){ seen.add(v); ws.push(String(v)); } if(ws.length>=3) break; }
  while(ws.length<3){ const v=ans+7*(ws.length+1); if(v>=0 && v<=100 && !seen.has(v)){ seen.add(v); ws.push(String(v)); } else break; }
  return ws;
}
function g2Opts(ans, cands){ return makeOpts(String(ans), wrongNums(ans, cands)); }
/* שאלות נכון/לא נכון: 4 אפשרויות קריאות ומובחנות */
function tfOpts(ans){ return makeOpts(ans, ["נכון","לא נכון","אולי","לפעמים"].filter(o=>o!==ans)); }
/* מילים למספרים 0–100 (נקבה, כמו שכותבים מספרים בעברית) */
const ONES_W=["אפס","אחת","שתיים","שלוש","ארבע","חמש","שש","שבע","שמונה","תשע","עשר"];
const TEENS_W={11:"אחת־עשרה",12:"שתים־עשרה",13:"שלוש־עשרה",14:"ארבע־עשרה",15:"חמש־עשרה",16:"שש־עשרה",17:"שבע־עשרה",18:"שמונה־עשרה",19:"תשע־עשרה"};
const TENS_W={10:"עשר",20:"עשרים",30:"שלושים",40:"ארבעים",50:"חמישים",60:"שישים",70:"שבעים",80:"שמונים",90:"תשעים",100:"מאה"};
function numWord(n){
  if(n<0||n>100) return String(n);
  if(n<=10) return ONES_W[n];
  if(n<20) return TEENS_W[n];
  if(n===100) return "מאה";
  const t=Math.floor(n/10)*10, o=n%10;
  if(o===0) return TENS_W[t];
  return TENS_W[t]+" ו"+ONES_W[o];
}

/* ---- g1: עשרות ויחידות ---- */
/* "עשרת אחת" ו"יחידה אחת", לא "1 עשרות" */
function tW(t){ return t===1? "עשרת אחת" : `${t} עשרות`; }
function uW(o){ return o===1? "יחידה אחת" : `${o} יחידות`; }
function genTens(L){
  const kind=rnd(1,5);
  if(kind===1){
    const n=rnd(11,99), t=Math.floor(n/10);
    return Q(`במספר ${n}, כמה עשרות יש?`, "", g2Opts(t,[t+1,t-1,t+2]), String(t),
      `במספר ${n} יש ${tW(t)} ו־${uW(n%10)}.`, {type:"tens"},
      "ספרת העשרות היא הספרה השמאלית במספר דו־ספרתי.",
      [`הספרה השמאלית ב־${n} היא ${t}`, `כלומר יש ${tW(t)}`, `ו־${uW(n%10)}`]);
  }
  if(kind===2){
    const n=rnd(11,99), o=n%10;
    return Q(`במספר ${n}, כמה יחידות יש?`, "", g2Opts(o,[o+1,o-1,o+2]), String(o),
      `במספר ${n} יש ${tW(Math.floor(n/10))} ו־${uW(o)}.`, {type:"ones"},
      "ספרת היחידות היא הספרה הימנית במספר.",
      [`הספרה הימנית ב־${n} היא ${o}`, `כלומר יש ${uW(o)}`]);
  }
  if(kind===3){
    const t=rnd(1,9), o=rnd(0,9), n=t*10+o;
    return Q(`איזה מספר זה: ${tW(t)} ו־${uW(o)}?`, "", g2Opts(n,[n+10,n-10,n+1,n-1]), String(n),
      `${tW(t)} ${t===1?"היא":"הן"} ${t*10}, ועוד ${uW(o)} — יחד ${n}.`, {type:"build"},
      "כל עשרת שווה 10. כופלים את מספר העשרות ב־10 ומוסיפים את היחידות.",
      [`${tW(t)} = ${t} × 10 = ${t*10}`, `מוסיפים ${uW(o)}`, `המספר הוא ${n}`]);
  }
  if(kind===4){
    const t=rnd(1,9), o=rnd(1,9), n=t*10+o;
    const ans=`${tW(t)} ו־${uW(o)}`;
    const wrongs=new Set();
    while(wrongs.size<3){ const tt=rnd(1,9), oo=rnd(0,9); if(!(tt===t&&oo===o)) wrongs.add(`${tW(tt)} ו־${uW(oo)}`); }
    return Q(`פרקו את המספר ${n} לעשרות ויחידות:`, "", makeOpts(ans,[...wrongs]), ans,
      `${n} = ${tW(t)} ו־${uW(o)}.`, {type:"decomp"},
      "הספרה השמאלית אומרת כמה עשרות, והימנית כמה יחידות.",
      [`הספרה השמאלית: ${t} — אלו העשרות`, `הספרה הימנית: ${o} — אלו היחידות`, `${n} = ${tW(t)} ו־${uW(o)}`]);
  }
  const n=rnd(11,99), w=numWord(n);
  const wrongs=new Set();
  while(wrongs.size<3){ const m=rnd(11,99); if(m!==n) wrongs.add(numWord(m)); }
  return Q(`איך כותבים במילים את המספר ${n}?`, "", makeOpts(w,[...wrongs]), w,
    `${n} כותבים "${w}".`, {type:"word"},
    "קוראים קודם את העשרות ואחר כך את היחידות.",
    [`העשרות ב־${n}: ${TENS_W[Math.floor(n/10)*10]}`, `היחידות: ${ONES_W[n%10]}`, `יחד: "${w}"`]);
}

/* ---- g2: משווים ומסדרים ---- */
function genCompare(L){
  const kind=rnd(1,6);
  if(kind===1){
    let a=rnd(10,99), b=rnd(10,99); if(a===b) b=a>=99?a-1:a+1;
    const big=Math.max(a,b), small=Math.min(a,b);
    return Q(`איזה מספר גדול יותר: ${a} או ${b}?`, "", g2Opts(big,[small,big+10,big+1]), String(big),
      `${big} גדול יותר מ־${small} — משווים קודם את העשרות, ואם הן שוות — את היחידות.`, {type:"bigger"},
      "משווים קודם את ספרת העשרות. מי שיש לו יותר עשרות — גדול יותר.",
      [`מסתכלים על העשרות: ב־${a} יש ${Math.floor(a/10)}, וב־${b} יש ${Math.floor(b/10)}`, `${big} גדול יותר`, `לכן התשובה: ${big}`]);
  }
  if(kind===2){
    let a=rnd(10,99), b=rnd(10,99); if(a===b) b=a>=99?a-1:a+1;
    const big=Math.max(a,b), small=Math.min(a,b);
    return Q(`איזה מספר קטן יותר: ${a} או ${b}?`, "", g2Opts(small,[big,small+10,small-5]), String(small),
      `${small} קטן יותר מ־${big} — משווים קודם את העשרות, ואם הן שוות — את היחידות.`, {type:"smaller"},
      "משווים קודם את ספרת העשרות. מי שיש לו פחות עשרות — קטן יותר.",
      [`מסתכלים על העשרות: ב־${a} יש ${Math.floor(a/10)}, וב־${b} יש ${Math.floor(b/10)}`, `${small} קטן יותר`, `לכן התשובה: ${small}`]);
  }
  if(kind===3){
    const vs=new Set(); while(vs.size<3) vs.add(rnd(10,99));
    const arr=[...vs].sort((x,y)=>x-y);
    const ans=arr.join(", ");
    const wrongs=new Set();
    while(wrongs.size<3){ const s=shuffle(arr).join(", "); if(s!==ans) wrongs.add(s); }
    return Q(`סדרו את המספרים מהקטן לגדול: ${shuffle(arr).join(", ")}`, "", makeOpts(ans,[...wrongs]), ans,
      `מהקטן לגדול: ${ans}.`, {type:"order"},
      "משווים כל שני מספרים: קודם עשרות, ואם שוות — יחידות.",
      [`הקטן ביותר הוא ${arr[0]}`, `אחריו ${arr[1]}`, `והגדול ביותר ${arr[2]} — לכן הסדר: ${ans}`]);
  }
  if(kind===4){
    const a=rnd(10,97), b=a+2;
    return Q(`איזה מספר נמצא בין ${a} לבין ${b}?`, "", g2Opts(a+1,[a,a+2,b+1,a-1]), String(a+1),
      `בין ${a} ל־${b} נמצא ${a+1}.`, {type:"between"},
      "המספר שבאמצע גדול ב־1 מהקטן וקטן ב־1 מהגדול.",
      [`אחרי ${a} בא ${a+1}`, `ולפני ${b} בא ${a+1}`, `לכן המספר הוא ${a+1}`]);
  }
  if(kind===5){
    if(rnd(0,1)){
      const a=rnd(10,98);
      return Q(`מה המספר שבא מיד אחרי ${a}?`, "", g2Opts(a+1,[a,a+2,a+10]), String(a+1),
        `אחרי ${a} בא ${a+1}.`, {type:"after"},
        "המספר הבא גדול ב־1.",
        [`סופרים אחד קדימה מ־${a}`, `המספר הבא הוא ${a+1}`]);
    }
    const a=rnd(11,99);
    return Q(`מה המספר שבא מיד לפני ${a}?`, "", g2Opts(a-1,[a,a-2,a-10]), String(a-1),
      `לפני ${a} בא ${a-1}.`, {type:"before"},
      "המספר הקודם קטן ב־1.",
      [`סופרים אחד אחורה מ־${a}`, `המספר הקודם הוא ${a-1}`]);
  }
  const a=rnd(10,99); let b=rnd(10,99); if(a===b) b=a>=99?a-1:a+1;
  const truth=a>b;
  const ans=truth?"נכון":"לא נכון";
  return Q(`נכון או לא נכון? ${a} גדול מ־${b}.`, "",
    tfOpts(ans), ans,
    truth? `${a} באמת גדול מ־${b} — נכון.` : `${a} קטן מ־${b} — לא נכון.`,
    {type:"tf"},
    "משווים את העשרות קודם, ואם הן שוות — את היחידות.",
    [`משווים: ${a} מול ${b}`, truth?`${a} גדול יותר — המשפט נכון ✓`:`${a} קטן יותר — המשפט לא נכון ✗`]);
}

/* ---- g3: סופרים בקפיצות ---- */
function genCount(L){
  const kind=rnd(1,5);
  const step=pick([2,5,10]);
  if(kind===1){
    let start;
    if(step===2) start=rnd(0,40)*2; else if(step===5) start=rnd(0,8)*10; else start=rnd(0,6)*10;
    const terms=[start, start+step, start+2*step, start+3*step];
    const shown=terms.slice(0,3).join(", ")+", ____";
    return Q(`השלימו את הסדרה: ${shown}`, "", g2Opts(terms[3],[terms[3]+step,terms[3]-step,terms[3]+1]), String(terms[3]),
      `קופצים ב־${step} בכל פעם: ${terms.join(", ")}.`, {type:"seqNext"},
      `בודקים בכמה קופצים בכל צעד — כאן ב־${step}.`,
      [`ההפרש בין מספר למספר שאחריו הוא ${step}`, `אחרי ${terms[2]} בא ${terms[2]} + ${step} = ${terms[3]}`]);
  }
  if(kind===2){
    let start;
    if(step===2) start=rnd(0,35)*2; else if(step===5) start=rnd(0,7)*10; else start=rnd(0,5)*10;
    const terms=[start, start+step, start+2*step, start+3*step, start+4*step];
    const miss=rnd(1,3);
    const shown=terms.map((t,i)=> i===miss? "____" : t).join(", ");
    return Q(`איזה מספר חסר בסדרה? ${shown}`, "", g2Opts(terms[miss],[terms[miss]+step,terms[miss]-step,terms[miss]+1]), String(terms[miss]),
      `קופצים ב־${step} בכל פעם, והמספר החסר הוא ${terms[miss]}.`, {type:"seqMiss"},
      `מוצאים את הקפיצה (ההפרש בין שכנים) ומשלימים.`,
      [`הקפיצה היא ${step}`, `המספר שלפני החסר הוא ${terms[miss-1]}`, `${terms[miss-1]} + ${step} = ${terms[miss]}`]);
  }
  if(kind===3){
    const a=rnd(0,100-step);
    return Q(`סופרים בקפיצות של ${step}. איזה מספר בא אחרי ${a}?`, "", g2Opts(a+step,[a+step+step,a-step,a+1]), String(a+step),
      `בקפיצות של ${step}: אחרי ${a} בא ${a+step}.`, {type:"jumpNext"},
      `מוסיפים את גודל הקפיצה למספר.`,
      [`הקפיצה היא ${step}`, `${a} + ${step} = ${a+step}`]);
  }
  if(kind===4){
    const tens=rnd(2,10);
    return Q(`כמה עשרות יש במספר ${tens*10}?`, "", g2Opts(tens,[tens+1,tens-1,tens+2]), String(tens),
      `ב־${tens*10} יש ${tens} עשרות.`, {type:"tensIn100"},
      "כל 10 הם עשרת אחת. מחלקים את המספר ב־10.",
      [`${tens*10} זה ${tens} פעמים 10`, `כלומר ${tens} עשרות`]);
  }
  const start=rnd(30,100);
  const s0=Math.floor(start/10)*10;
  const terms=[s0, s0-10, s0-20, s0-30];
  const shown=terms.slice(0,3).join(", ")+", ____";
  return Q(`סופרים אחורה בקפיצות של 10: ${shown}`, "", g2Opts(terms[3],[terms[3]+10,terms[3]-10,terms[3]+1]), String(terms[3]),
    `אחורה בקפיצות של 10: ${terms.join(", ")}.`, {type:"back10"},
    "בספירה אחורה מחסרים 10 בכל צעד.",
    [`אחרי ${terms[2]} מחסרים 10`, `${terms[2]} − 10 = ${terms[3]}`]);
}

/* ---- g4: חיבור וחיסור בעשרות ---- */
function genTensOps(L){
  const kind=rnd(1,5);
  if(kind===1){
    const a=rnd(1,9)*10, b=rnd(1,9)*10;
    if(a+b>100) return genTensOps(L);
    return Q(`כמה זה ${a} + ${b}?`, "", g2Opts(a+b,[a+b+10,a+b-10,a-b>0?a-b:a+b+20]), String(a+b),
      `${a} + ${b} = ${a+b} — מחברים את העשרות: ${a/10} + ${b/10} = ${(a+b)/10} עשרות.`, {type:"tensAdd"},
      "מחברים רק את ספרת העשרות, והיחידות נשארות 0.",
      [`${a/10} עשרות + ${b/10} עשרות = ${(a+b)/10} עשרות`, `${(a+b)/10} עשרות = ${a+b}`]);
  }
  if(kind===2){
    const a=rnd(2,10)*10, b=rnd(1,9)*10;
    if(b>=a) return genTensOps(L);
    return Q(`כמה זה ${a} − ${b}?`, "", g2Opts(a-b,[a-b+10,a-b-10,a+b<=100?a+b:a-b+20]), String(a-b),
      `${a} − ${b} = ${a-b} — מחסרים את העשרות: ${a/10} − ${b/10} = ${(a-b)/10} עשרות.`, {type:"tensSub"},
      "מחסרים רק את ספרת העשרות, והיחידות נשארות 0.",
      [`${a/10} עשרות − ${b/10} עשרות = ${(a-b)/10} עשרות`, `${(a-b)/10} עשרות = ${a-b}`]);
  }
  if(kind===3){
    const at=rnd(1,8), bt=rnd(1,9-at), a=at*10, b=bt*10, c=a+b;
    return Q(`מה המספר החסר? ${a} + ____ = ${c}`, "", g2Opts(b,[b+10,b-10,b+20]), String(b),
      `${a} + ${b} = ${c} — המספר החסר הוא ${b}.`, {type:"tensMissAdd"},
      "בודקים כמה חסר כדי להגיע לתוצאה: מחסרים את מה שיש מהתוצאה.",
      [`${c} − ${a} = ${b}`, `לכן המספר החסר הוא ${b}`]);
  }
  if(kind===4){
    const a=rnd(1,7)*10, b=rnd(1,7)*10, c=rnd(1,7)*10;
    if(a+b+c>100) return genTensOps(L);
    return Q(`כמה זה ${a} + ${b} + ${c}?`, "", g2Opts(a+b+c,[a+b+c+10,a+b+c-10,a+b]), String(a+b+c),
      `${a} + ${b} + ${c} = ${a+b+c}.`, {type:"tensAdd3"},
      "מחברים שניים בכל פעם, ואז מוסיפים את השלישי.",
      [`${a} + ${b} = ${a+b}`, `${a+b} + ${c} = ${a+b+c}`]);
  }
  const t1=rnd(2,10), t2=rnd(2,10);
  if(t1===t2) return genTensOps(L);
  const a=rnd(1,t1-1), b=t1-a, c=rnd(1,t2-1), d=t2-c;
  const s1=t1*10, s2=t2*10;
  const big=Math.max(s1,s2), small=Math.min(s1,s2);
  return Q(`איזו תוצאה גדולה יותר: ${a*10} + ${b*10} או ${c*10} + ${d*10}?`, "",
    g2Opts(big,[small,big+10,big-10,big+20,big-20]), String(big),
    `${a*10} + ${b*10} = ${s1}, ו־${c*10} + ${d*10} = ${s2} — התוצאה הגדולה היא ${big}.`, {type:"tensCompare"},
    "מחשבים את שתי התוצאות ואז משווים.",
    [`${a*10} + ${b*10} = ${s1}`, `${c*10} + ${d*10} = ${s2}`, `${big} גדול יותר`]);
}

/* ---- g5: חיבור בלי המרה ---- */
function genAdd1(L){
  const maxN = L===1? 50 : L===2? 80 : 99;
  const kind=rnd(1,4);
  if(kind===1){
    let a=rnd(10,maxN), b=rnd(2,9);
    if((a%10)+b>9 || a+b>100) return genAdd1(L);
    return Q(`כמה זה ${a} + ${b}?`, "", g2Opts(a+b,[a+b+10,a+b-10,a+b+1]), String(a+b),
      `${a} + ${b} = ${a+b} — העשרות נשארות ${Math.floor(a/10)}, והיחידות: ${a%10} + ${b} = ${(a%10)+b}.`, {type:"addNoCarry1"},
      "מחברים יחידות ליחידות. אין המרה — העשרות לא משתנות.",
      [`היחידות: ${a%10} + ${b} = ${(a%10)+b}`, `העשרות נשארות ${Math.floor(a/10)}`, `התוצאה: ${a+b}`]);
  }
  if(kind===2){
    let a=rnd(10,maxN), b=rnd(10,Math.max(10,99-a));
    if(Math.floor(a/10)+Math.floor(b/10)>9 || (a%10)+(b%10)>9) return genAdd1(L);
    return Q(`כמה זה ${a} + ${b}?`, "", g2Opts(a+b,[a+b+10,a+b-10,a+b+1]), String(a+b),
      `${a} + ${b} = ${a+b} — עשרות: ${Math.floor(a/10)} + ${Math.floor(b/10)} = ${Math.floor(a/10)+Math.floor(b/10)}, יחידות: ${a%10} + ${b%10} = ${(a%10)+(b%10)}.`, {type:"addNoCarry2"},
      "מחברים עשרות לעשרות ויחידות ליחידות, בלי המרה.",
      [`העשרות: ${Math.floor(a/10)} + ${Math.floor(b/10)} = ${Math.floor(a/10)+Math.floor(b/10)}`, `היחידות: ${a%10} + ${b%10} = ${(a%10)+(b%10)}`, `התוצאה: ${a+b}`]);
  }
  if(kind===3){
    let a=rnd(10,maxN), t=rnd(1,9)*10;
    if(a+t>100) return genAdd1(L);
    return Q(`כמה זה ${a} + ${t}?`, "", g2Opts(a+t,[a+t+10,a+t-10,a+t+1]), String(a+t),
      `${a} + ${t} = ${a+t} — מוסיפים רק עשרות: ${Math.floor(a/10)} + ${t/10} = ${Math.floor(a/10)+t/10} עשרות, והיחידות ${a%10} נשארות.`, {type:"addTens"},
      "כשמוסיפים עשרות שלמות, רק ספרת העשרות גדלה.",
      [`העשרות: ${Math.floor(a/10)} + ${t/10} = ${Math.floor(a/10)+t/10}`, `היחידות נשארות ${a%10}`, `התוצאה: ${a+t}`]);
  }
  const target=rnd(20,maxN);
  const t1=Math.floor(target/10), o1=target%10;
  const a1=rnd(1,Math.max(1,t1-1)), a2=rnd(0,Math.max(0,o1));
  const a=a1*10+a2, b=(t1-a1)*10+(o1-a2);
  if(a<10||b<10||a+b!==target) return genAdd1(L);
  const opts=shuffle([`${a} + ${b}`, `${a+1} + ${b}`, `${a} + ${b+10}`, `${a-1} + ${b}`]);
  const ans=`${a} + ${b}`;
  return Q(`איזה תרגיל תוצאתו ${target}?`, "", makeOpts(ans, opts.filter(o=>o!==ans)), ans,
    `${a} + ${b} = ${target}.`, {type:"findSum"},
    "מחשבים כל תרגיל ובודקים איזה מהם שווה לתוצאה.",
    [`${a} + ${b} = ${target}`, `זו התשובה הנכונה ✓`]);
}

/* ---- g6: חיסור בלי המרה ---- */
function genSub1(L){
  const maxN = L===1? 50 : L===2? 80 : 99;
  const kind=rnd(1,4);
  if(kind===1){
    let a=rnd(11,maxN), b=rnd(2,9);
    if((a%10)<b) return genSub1(L);
    return Q(`כמה זה ${a} − ${b}?`, "", g2Opts(a-b,[a-b+10,a-b-10,a-b+1]), String(a-b),
      `${a} − ${b} = ${a-b} — העשרות נשארות ${Math.floor(a/10)}, והיחידות: ${a%10} − ${b} = ${(a%10)-b}.`, {type:"subNoBorrow1"},
      "מחסרים יחידות מיחידות. אין המרה — העשרות לא משתנות.",
      [`היחידות: ${a%10} − ${b} = ${(a%10)-b}`, `העשרות נשארות ${Math.floor(a/10)}`, `התוצאה: ${a-b}`]);
  }
  if(kind===2){
    let a=rnd(11,maxN), b=rnd(10,a-1);
    if(Math.floor(b/10)>Math.floor(a/10) || (b%10)>(a%10)) return genSub1(L);
    return Q(`כמה זה ${a} − ${b}?`, "", g2Opts(a-b,[a-b+10,a-b-10,a-b+1]), String(a-b),
      `${a} − ${b} = ${a-b} — עשרות: ${Math.floor(a/10)} − ${Math.floor(b/10)} = ${Math.floor(a/10)-Math.floor(b/10)}, יחידות: ${a%10} − ${b%10} = ${(a%10)-(b%10)}.`, {type:"subNoBorrow2"},
      "מחסרים עשרות מעשרות ויחידות מיחידות, בלי המרה.",
      [`העשרות: ${Math.floor(a/10)} − ${Math.floor(b/10)} = ${Math.floor(a/10)-Math.floor(b/10)}`, `היחידות: ${a%10} − ${b%10} = ${(a%10)-(b%10)}`, `התוצאה: ${a-b}`]);
  }
  if(kind===3){
    let a=rnd(11,maxN), t=rnd(1,9)*10;
    if(t>=a) return genSub1(L);
    return Q(`כמה זה ${a} − ${t}?`, "", g2Opts(a-t,[a-t+10,a-t-10,a-t+1]), String(a-t),
      `${a} − ${t} = ${a-t} — מחסרים רק עשרות: ${Math.floor(a/10)} − ${t/10} = ${Math.floor(a/10)-t/10} עשרות, והיחידות ${a%10} נשארות.`, {type:"subTens"},
      "כשמחסרים עשרות שלמות, רק ספרת העשרות קטנה.",
      [`העשרות: ${Math.floor(a/10)} − ${t/10} = ${Math.floor(a/10)-t/10}`, `היחידות נשארות ${a%10}`, `התוצאה: ${a-t}`]);
  }
  const target=rnd(11,Math.min(maxN,89));
  const a=rnd(target+10,99), b=a-target;
  if(b<10) return genSub1(L);
  const opts=shuffle([`${a} − ${b}`, `${a+1} − ${b}`, `${a} − ${b+10}`, `${a+10} − ${b}`]);
  const ans=`${a} − ${b}`;
  return Q(`איזה תרגיל תוצאתו ${target}?`, "", makeOpts(ans, opts.filter(o=>o!==ans)), ans,
    `${a} − ${b} = ${target}.`, {type:"findDiff"},
    "מחשבים כל תרגיל ובודקים איזה מהם שווה לתוצאה.",
    [`${a} − ${b} = ${target}`, `זו התשובה הנכונה ✓`]);
}

/* ---- g7: חיבור עם המרה ---- */
function genAdd2(L){
  const maxN = L===1? 60 : L===2? 90 : 100;
  const kind=rnd(1,3);
  if(kind===1){
    let a=rnd(11,maxN-9), b=rnd(2,9);
    if((a%10)+b<=9 || a+b>100) return genAdd2(L);
    const ones=(a%10)+b, carry=1;
    return Q(`כמה זה ${a} + ${b}?`, "", g2Opts(a+b,[a+b+10,a+b-10,a+b+1]), String(a+b),
      `${a} + ${b} = ${a+b} — היחידות: ${a%10} + ${b} = ${ones}, שזה עשרת אחת ו־${ones-10} יחידות. מעבירים עשרת אחת לעשרות.`, {type:"addCarry1"},
      "כשהיחידות מצטברות ל־10 ומעלה, מעבירים עשרת אחת לעשרות.",
      [`היחידות: ${a%10} + ${b} = ${ones}`, `${ones} = עשרת אחת ו־${ones-10} יחידות`, `העשרות: ${Math.floor(a/10)} + 1 = ${Math.floor(a/10)+1}`, `התוצאה: ${a+b}`]);
  }
  let a=rnd(11,89), b=rnd(11,Math.max(11,89-a));
  if((a%10)+(b%10)<=9 || Math.floor(a/10)+Math.floor(b/10)>=9 || a+b>100) return genAdd2(L);
  const ones=(a%10)+(b%10);
  return Q(`כמה זה ${a} + ${b}?`, "", g2Opts(a+b,[a+b+10,a+b-10,a+b+1]), String(a+b),
    `${a} + ${b} = ${a+b} — היחידות: ${a%10} + ${b%10} = ${ones}, שזה עשרת אחת ו־${ones-10} יחידות. מעבירים עשרת אחת לעשרות.`, {type:"addCarry2"},
    "מחברים יחידות ליחידות; אם יוצא 10 ומעלה — מעבירים עשרת אחת.",
    [`היחידות: ${a%10} + ${b%10} = ${ones}`, `${ones} = עשרת אחת ו־${ones-10} יחידות`, `העשרות: ${Math.floor(a/10)} + ${Math.floor(b/10)} + 1 = ${Math.floor(a/10)+Math.floor(b/10)+1}`, `התוצאה: ${a+b}`]);
}

/* ---- g8: חיסור עם המרה ---- */
function genSub2(L){
  const maxN = L===1? 60 : L===2? 90 : 100;
  const kind=rnd(1,3);
  if(kind===1){
    let a=rnd(21,maxN), b=rnd(2,9);
    if((a%10)>=b) return genSub2(L);
    const ones=10+(a%10)-b;
    return Q(`כמה זה ${a} − ${b}?`, "", g2Opts(a-b,[a-b+10,a-b-10,a-b+1]), String(a-b),
      `${a} − ${b} = ${a-b} — היחידות: ${a%10} קטן מ־${b}, אז לווים עשרת אחת: ${10+(a%10)} − ${b} = ${ones}. העשרות קטנות ב־1.`, {type:"subBorrow1"},
      "כשאין מספיק יחידות, לווים עשרת אחת מהעשרות.",
      [`לווים עשרת אחת: ${a%10} הופך ל־${10+(a%10)}`, `היחידות: ${10+(a%10)} − ${b} = ${ones}`, `העשרות: ${Math.floor(a/10)} − 1 = ${Math.floor(a/10)-1}`, `התוצאה: ${a-b}`]);
  }
  if(kind===2){
    let a=rnd(21,99), b=rnd(11,a-1);
    if((a%10)>=(b%10) || Math.floor(b/10)>=Math.floor(a/10)) return genSub2(L);
    const ones=10+(a%10)-(b%10);
    return Q(`כמה זה ${a} − ${b}?`, "", g2Opts(a-b,[a-b+10,a-b-10,a-b+1]), String(a-b),
      `${a} − ${b} = ${a-b} — היחידות: ${a%10} קטן מ־${b%10}, אז לווים עשרת אחת: ${10+(a%10)} − ${b%10} = ${ones}. העשרות קטנות ב־1.`, {type:"subBorrow2"},
      "מחסרים יחידות מיחידות; אם חסר — לווים עשרת אחת מהעשרות.",
      [`לווים עשרת אחת: ${a%10} הופך ל־${10+(a%10)}`, `היחידות: ${10+(a%10)} − ${b%10} = ${ones}`, `העשרות: ${Math.floor(a/10)} − 1 − ${Math.floor(b/10)} = ${Math.floor(a/10)-1-Math.floor(b/10)}`, `התוצאה: ${a-b}`]);
  }
  const b=rnd(11,99);
  const a=100;
  return Q(`כמה זה 100 − ${b}?`, "", g2Opts(100-b,[100-b+10,100-b-10,100-b+1]), String(100-b),
    `100 − ${b} = ${100-b}.`, {type:"subFrom100"},
    "מ־100 מחסרים קודם את העשרות ואז את היחידות.",
    [`100 − ${Math.floor(b/10)*10} = ${100-Math.floor(b/10)*10}`, `${100-Math.floor(b/10)*10} − ${b%10} = ${100-b}`]);
}

/* ---- g9: המספר החסר ---- */
function genMissing(L){
  const maxN = L===1? 50 : L===2? 80 : 100;
  const kind=rnd(1,4);
  if(kind===1){
    const a=rnd(11,maxN-10), b=rnd(2,9);
    const c=a+b; if(c>100) return genMissing(L);
    return Q(`מה המספר החסר? ____ + ${a} = ${c}`, "", g2Opts(b,[b+1,b-1,b+10]), String(b),
      `____ + ${a} = ${c} — המספר החסר הוא ${b}, כי ${c} − ${a} = ${b}.`, {type:"missAddFirst"},
      "כדי למצוא מחובר חסר, מחסרים את המחובר שידוע מהסכום.",
      [`${c} − ${a} = ${b}`, `בדיקה: ${b} + ${a} = ${c} ✓`]);
  }
  if(kind===2){
    const a=rnd(11,maxN-10), b=rnd(2,9);
    const c=a+b; if(c>100) return genMissing(L);
    return Q(`מה המספר החסר? ${a} + ____ = ${c}`, "", g2Opts(b,[b+1,b-1,b+10]), String(b),
      `${a} + ____ = ${c} — המספר החסר הוא ${b}, כי ${c} − ${a} = ${b}.`, {type:"missAddSecond"},
      "כדי למצוא מחובר חסר, מחסרים את המחובר שידוע מהסכום.",
      [`${c} − ${a} = ${b}`, `בדיקה: ${a} + ${b} = ${c} ✓`]);
  }
  if(kind===3){
    const b=rnd(2,9), c=rnd(11,maxN);
    const a=b+c; if(a>100) return genMissing(L);
    return Q(`מה המספר החסר? ____ − ${b} = ${c}`, "", g2Opts(a,[a+1,a-1,a+10]), String(a),
      `____ − ${b} = ${c} — המספר החסר הוא ${a}, כי ${c} + ${b} = ${a}.`, {type:"missSubFirst"},
      "כדי למצוא את המספר שממנו חיסרו, מחברים את התוצאה ואת מה שחיסרו.",
      [`${c} + ${b} = ${a}`, `בדיקה: ${a} − ${b} = ${c} ✓`]);
  }
  const a=rnd(21,maxN), b=rnd(2,9);
  const c=a-b; if(c<1) return genMissing(L);
  return Q(`מה המספר החסר? ${a} − ____ = ${c}`, "", g2Opts(b,[b+1,b-1,b+10]), String(b),
    `${a} − ____ = ${c} — המספר החסר הוא ${b}, כי ${a} − ${c} = ${b}.`, {type:"missSubSecond"},
    "כדי למצוא מחסר חסר, מחסרים את התוצאה מהמספר הראשון.",
    [`${a} − ${c} = ${b}`, `בדיקה: ${a} − ${b} = ${c} ✓`]);
}

/* ---- g10: בעיות מילוליות — צעד אחד ---- */
const G2_OBJS=[["מַדְבֵּקוֹת","מַדְבֶּקֶת"],["גּוּלוֹת","גּוּלֶת"],["סְפָרִים","סֵפֶר"],["עֶפְרוֹנוֹת","עִפָּרוֹן"],["בָּלוֹנִים","בָּלוֹן"],["תַּפּוּחִים","תַּפּוּחַ"],["עוּגִיּוֹת","עוּגִייָּה"],["כַּדּוּרִים","כַּדּוּר"],["בּוּבוֹת","בּוּבָּה"],["מְכוֹנִיּוֹת","מְכוֹנִית"]];
function genWord1(L){
  const maxN = L===1? 50 : L===2? 80 : 100;
  const kind=rnd(1,5);
  const nm=g2name();
  const [objPlural, objSing]=pick(G2_OBJS);
  const buy=nm.f?"קָנְתָה":"קָנָה", got=nm.f?"קִבְּלָה":"קִבֵּל", gave=nm.f?"נָתְנָה":"נָתַן", has=nm.f?"יֵשׁ לָהּ":"יֵשׁ לוֹ", left=nm.f?"נִשְׁאֲרוּ לָהּ":"נִשְׁאֲרוּ לוֹ";
  if(kind===1){
    const a=rnd(11,maxN-10), b=rnd(5,Math.min(30,maxN-a));
    return Q(`לְ${g2nd(nm.nm)} הָיוּ ${a} ${objPlural}. ${nm.f?"הִיא":"הוּא"} ${got} עוֹד ${b} ${objPlural}. כַּמָּה ${objPlural} ${has} עַכְשָׁיו?`, "",
      g2Opts(a+b,[a+b+10,a+b-10,a-b>0?a-b:a+b+1]), String(a+b),
      `הָיוּ ${a}, וְעוֹד ${b} — יַחַד ${a+b} ${objPlural}.`, {type:"wpAdd"},
      "כשמוסיפים דברים — מחברים.",
      [`הָיוּ ${a} ${objPlural}`, `נוֹסְפוּ עוֹד ${b}`, `${a} + ${b} = ${a+b}`]);
  }
  if(kind===2){
    const a=rnd(21,maxN), b=rnd(5,a-1);
    return Q(`לְ${g2nd(nm.nm)} הָיוּ ${a} ${objPlural}. ${nm.f?"הִיא":"הוּא"} ${gave} ${b} ${objPlural} לַחֲבֵרָה. כַּמָּה ${objPlural} ${left}?`, "",
      g2Opts(a-b,[a-b+10,a-b-10,a+b<=100?a+b:a-b+1]), String(a-b),
      `הָיוּ ${a}, נָתְנוּ ${b} — נִשְׁאֲרוּ ${a-b} ${objPlural}.`, {type:"wpSubGive"},
      "כשנותנים דברים — מחסרים.",
      [`הָיוּ ${a} ${objPlural}`, `נָתְנוּ ${b}`, `${a} − ${b} = ${a-b}`]);
  }
  if(kind===3){
    const a=rnd(11,maxN-10), b=rnd(5,Math.min(40,a-1));
    return Q(`לְ${g2nd(nm.nm)} הָיוּ ${a} שְׁקָלִים. ${nm.f?"הִיא":"הוּא"} ${buy} ${objSing} בְּ־${b} שְׁקָלִים. כַּמָּה שְׁקָלִים ${left}?`, "",
      g2Opts(a-b,[a-b+10,a-b-10,a+b<=100?a+b:a-b+1]), String(a-b),
      `הָיוּ ${a} שְׁקָלִים, קָנוּ בְּ־${b} — נִשְׁאֲרוּ ${a-b} שְׁקָלִים.`, {type:"wpMoney"},
      "כשקונים — מחסרים את המחיר ממה שהיה.",
      [`הָיוּ ${a} שְׁקָלִים`, `הַמְּחִיר: ${b} שְׁקָלִים`, `${a} − ${b} = ${a-b}`]);
  }
  if(kind===4){
    const a=rnd(10,maxN-10), b=rnd(5,Math.min(30,maxN-a));
    return Q(`בַּכִּתָּה יֵשׁ ${a} בָּנִים וְ־${b} בָּנוֹת. כַּמָּה יְלָדִים יֵשׁ בַּכִּתָּה?`, "",
      g2Opts(a+b,[a+b+10,a+b-10,a-b>0?a-b:a+b+1]), String(a+b),
      `${a} בָּנִים וְעוֹד ${b} בָּנוֹת — יַחַד ${a+b} יְלָדִים.`, {type:"wpClass"},
      "כדי לדעת כמה יש בסך הכול — מחברים.",
      [`בָּנִים: ${a}`, `בָּנוֹת: ${b}`, `${a} + ${b} = ${a+b}`]);
  }
  const a=rnd(21,maxN), b=rnd(5,a-1);
  let nm2=g2name(); while(nm2.nm===nm.nm) nm2=g2name();
  return Q(`לְ${g2nd(nm.nm)} יֵשׁ ${a} ${objPlural}, וּלְ${g2nd(nm2.nm)} יֵשׁ ${b} ${objPlural}. בְּכַמָּה ${objPlural} יֵשׁ לְ${g2nd(nm.nm)} יוֹתֵר?`, "",
    g2Opts(a-b,[a-b+10,a-b-10,a+b<=100?a+b:a-b+1]), String(a-b),
    `לְ${g2nd(nm.nm)} יֵשׁ ${a} וּלְ${g2nd(nm2.nm)} יֵשׁ ${b} — הַהֶפְרֵשׁ הוּא ${a-b}.`, {type:"wpCompare"},
    "כדי לדעת בכמה יותר — מחסרים את הקטן מהגדול.",
    [`${a} − ${b} = ${a-b}`, `לְ${g2nd(nm.nm)} יֵשׁ ${a-b} ${objPlural} יוֹתֵר`]);
}

/* ---- g11: בעיות מילוליות — שני צעדים ---- */
function genWord2(L){
  const maxN = L===1? 60 : L===2? 90 : 100;
  const kind=rnd(1,4);
  const nm=g2name();
  const [objPlural, objSing]=pick(G2_OBJS);
  const buy=nm.f?"קָנְתָה":"קָנָה", ate=nm.f?"אָכְלָה":"אָכַל", got=nm.f?"קִבְּלָה":"קִבֵּל", collect=nm.f?"אָסְפָה":"אָסַף";
  if(kind===1){
    const m=rnd(30,maxN), p1=rnd(5,Math.min(20,m-10)), p2=rnd(2,Math.min(10,m-p1-1));
    return Q(`לְ${g2nd(nm.nm)} הָיוּ ${m} שְׁקָלִים. ${nm.f?"הִיא":"הוּא"} ${buy} מַחְבֶּרֶת בְּ־${p1} שְׁקָלִים וְעִפָּרוֹן בְּ־${p2} שְׁקָלִים. כַּמָּה שְׁקָלִים נִשְׁאֲרוּ ${nm.f?"לָהּ":"לוֹ"}?`, "",
      g2Opts(m-p1-p2,[m-p1-p2+10,m-p1-p2-10,m-p1]), String(m-p1-p2),
      `הָיוּ ${m} שְׁקָלִים. קָנוּ בְּ־${p1} וְעוֹד ${p2} — יַחַד ${p1+p2}. נִשְׁאֲרוּ ${m-p1-p2} שְׁקָלִים.`, {type:"wpMoney2"},
      "מחסרים את שני המחירים, אחד אחרי השני.",
      [`${m} − ${p1} = ${m-p1}`, `${m-p1} − ${p2} = ${m-p1-p2}`]);
  }
  if(kind===2){
    const a=rnd(30,maxN), e=rnd(5,Math.min(15,a-10)), add=rnd(5,Math.min(20,100-(a-e)));
    const [foodPlural]=pick([["תַּפּוּחִים","תַּפּוּחַ"],["עוּגִיּוֹת","עוּגִייָּה"]]);
    return Q(`בְּקוּפְסָה הָיוּ ${a} ${foodPlural}. ${nm.nm} ${ate} ${e} ${foodPlural}, וְאַחַר כָּךְ אִמָּא הוֹסִיפָה ${add} ${foodPlural}. כַּמָּה ${foodPlural} יֵשׁ בְּקוּפְסָה עַכְשָׁיו?`, "",
      g2Opts(a-e+add,[a-e+add+10,a-e+add-10,a-e]), String(a-e+add),
      `הָיוּ ${a}, אָכְלוּ ${e} — נִשְׁאֲרוּ ${a-e}. הוֹסִיפוּ ${add} — עַכְשָׁיו יֵשׁ ${a-e+add}.`, {type:"wpBox"},
      "קודם מחסרים את מה שאכלו, ואז מוסיפים את מה שהוסיפו.",
      [`${a} − ${e} = ${a-e}`, `${a-e} + ${add} = ${a-e+add}`]);
  }
  if(kind===3){
    const d1=rnd(10,Math.min(40,maxN-20)), d2=rnd(5,Math.min(30,maxN-d1-10)), give=rnd(2,Math.min(10,d1+d2-1));
    return Q(`${nm.nm} ${collect} ${d1} ${objPlural} בְּיוֹם רִאשׁוֹן וְ־${d2} ${objPlural} בְּיוֹם שֵׁנִי. ${nm.f?"הִיא":"הוּא"} ${nm.f?"נָתְנָה":"נָתַן"} לַחֲבֵרָה ${give} ${objPlural}. כַּמָּה ${objPlural} נִשְׁאֲרוּ ${nm.f?"לָהּ":"לוֹ"}?`, "",
      g2Opts(d1+d2-give,[d1+d2-give+10,d1+d2-give-10,d1+d2]), String(d1+d2-give),
      `אָסְפוּ ${d1} וְעוֹד ${d2} — יַחַד ${d1+d2}. נָתְנוּ ${give} — נִשְׁאֲרוּ ${d1+d2-give}.`, {type:"wpCollect"},
      "קודם מחברים את שני הימים, ואז מחסרים את מה שנתנו.",
      [`${d1} + ${d2} = ${d1+d2}`, `${d1+d2} − ${give} = ${d1+d2-give}`]);
  }
  const a=rnd(20,maxN-15), b=rnd(10,Math.min(20,maxN-a)), c=rnd(2,Math.min(10,a+b-1));
  return Q(`בַּגַּן יֵשׁ ${a} יְלָדִים. הִגִּיעוּ עוֹד ${b} יְלָדִים, וְאָז ${c} יְלָדִים הָלְכוּ הַבַּיְתָה. כַּמָּה יְלָדִים נִשְׁאֲרוּ בַּגַּן?`, "",
    g2Opts(a+b-c,[a+b-c+10,a+b-c-10,a+b]), String(a+b-c),
    `הָיוּ ${a}, הִגִּיעוּ ${b} — נִהְיוּ ${a+b}. הָלְכוּ ${c} — נִשְׁאֲרוּ ${a+b-c}.`, {type:"wpGarden"},
    "קודם מוסיפים את מי שהגיע, ואז מחסרים את מי שהלך.",
    [`${a} + ${b} = ${a+b}`, `${a+b} − ${c} = ${a+b-c}`]);
}

/* ---- g12: אומדן וחידות ---- */
function genSmart(L){
  const kind=rnd(1,6);
  if(kind===1){
    const a=rnd(21,79), b=rnd(11,79-a);
    if(a%10===0 || b%10===0) return genSmart(L);
    const ra=Math.round(a/10)*10, rb=Math.round(b/10)*10, est=ra+rb;
    return Q(`בערך כמה זה ${a} + ${b}? (עגלו כל מספר לעשרות הקרובות)`, "",
      g2Opts(est,[est+10,est-10,est+20]), String(est),
      `מעגלים: ${a} קרוב ל־${ra}, ו־${b} קרוב ל־${rb}. ${ra} + ${rb} = ${est} — בערך ${est}.`, {type:"estimateAdd"},
      "מעגלים כל מספר לעשרות הקרובות ואז מחברים.",
      [`${a} קרוב ל־${ra}`, `${b} קרוב ל־${rb}`, `${ra} + ${rb} = ${est}`]);
  }
  if(kind===2){
    const n=rnd(11,99);
    const r=Math.round(n/10)*10;
    return Q(`עגלו את ${n} לעשרות הקרובות:`, "", g2Opts(r,[r+10,r-10,r+20]), String(r),
      `${n} קרוב יותר ל־${r} מאשר ל־${r+10>100?r-10:r+10}.`, {type:"roundTen"},
      "אם ספרת היחידות 5 ומעלה — מעגלים למעלה; אם פחות מ־5 — למטה.",
      [`ספרת היחידות של ${n} היא ${n%10}`, n%10>=5?`${n%10} זה 5 ומעלה — מעגלים למעלה`:`${n%10} זה פחות מ־5 — מעגלים למטה`, `לכן ${n} מעוגל ל־${r}`]);
  }
  if(kind===3){
    const lo=rnd(1,8)*10, d=rnd(1,9), n=lo+d;
    return Q(`אני מספר בין ${lo} לבין ${lo+10}. ספרת היחידות שלי היא ${d}. מי אני?`, "",
      g2Opts(n,[n+1,n-1,n+10]), String(n),
      `בין ${lo} ל־${lo+10} עם ספרת יחידות ${d} — זה ${n}.`, {type:"riddleRange"},
      "העשרות אומרות באיזה טווח המספר, והיחידות אומרות בדיוק איזה.",
      [`המספר בין ${lo} ל־${lo+10}`, `ספרת היחידות ${d}`, `המספר הוא ${n}`]);
  }
  if(kind===4){
    const t=rnd(2,9), o=rnd(0,9);
    if(o===t) return genSmart(L);
    const n=t*10+o;
    const rel = o>t ? "גדולה" : "קטנה";
    const diff=Math.abs(o-t);
    return Q(`אני מספר דו־ספרתי. ספרת העשרות שלי היא ${t}, וספרת היחידות שלי ${rel} ממנה ב־${diff}. מי אני?`, "",
      g2Opts(n,[n+10,n-10,n+1,n-1]), String(n),
      `העשרות ${t}, והיחידות ${o} — המספר הוא ${n}.`, {type:"riddleDigits"},
      "קודם מוצאים את ספרת היחידות, ואז בונים את המספר.",
      [`ספרת העשרות: ${t}`, o>t?`ספרת היחידות: ${t} + ${diff} = ${o}`:`ספרת היחידות: ${t} − ${diff} = ${o}`, `המספר הוא ${n}`]);
  }
  if(kind===5){
    const a=rnd(11,89), b=rnd(11,89);
    if(Math.abs(a-b)<5) return genSmart(L);
    const near=Math.abs(a-50)<Math.abs(b-50)?a:b;
    return Q(`איזה מספר קרוב יותר ל־50: ${a} או ${b}?`, "",
      g2Opts(near,[near===a?b:a, near+10>100?near-10:near+10, near+5]), String(near),
      `${near} רחוק מ־50 ב־${Math.abs(near-50)}, והשני רחוק ב־${Math.abs((near===a?b:a)-50)}.`, {type:"near50"},
      "בודקים את המרחק של כל מספר מ־50.",
      [`${a} רחוק מ־50 ב־${Math.abs(a-50)}`, `${b} רחוק מ־50 ב־${Math.abs(b-50)}`, `${near} קרוב יותר`]);
  }
  const a=rnd(21,89), b=rnd(11,99-a);
  const sum=a+b;
  const truth=sum>70;
  const ans=truth?"נכון":"לא נכון";
  return Q(`נכון או לא נכון? ${a} + ${b} גדול מ־70.`, "",
    tfOpts(ans), ans,
    `${a} + ${b} = ${sum}, ו־${sum} ${truth?"גדול":"קטן"} מ־70 — ${truth?"נכון":"לא נכון"}.`,
    {type:"tfEstimate"},
    "מחשבים את הסכום ואז משווים ל־70.",
    [`${a} + ${b} = ${sum}`, `${sum} ${truth?"גדול":"קטן"} מ־70 — המשפט ${truth?"נכון ✓":"לא נכון ✗"}`]);
}

/* ================= TOPICS / PARTS / HINTS ================= */
const TOPICS=[
  {id:"tens", part:0, emoji:"🔟", name:"עשרות ויחידות", desc:"מה זה מספר דו־ספרתי? עשרות, יחידות וכתיבה במילים", gen:genTens, learn:[
    {t:"עשרות ויחידות", x:"במספר דו־ספרתי יש ספרה של עשרות וספרה של יחידות. ב־47 יש 4 עשרות ו־7 יחידות.", e:"במספר 63 יש 6 עשרות ו־3 יחידות. כמה עשרות יש במספר 58? (5)"},
    {t:"בונים מספר מעשרות ויחידות", x:"5 עשרות זה 50, ועוד 3 יחידות — יחד 53. כל עשרת שווה 10.", e:"3 עשרות ו־2 יחידות זה המספר 32. איזה מספר זה 7 עשרות ו־4 יחידות? (74)"},
    {t:"כותבים מספרים במילים", x:"כותבים קודם את העשרות ואחר כך את היחידות: 35 = שלושים וחמש, 20 = עשרים.", e:"איך כותבים במילים את המספר 42? (ארבעים ושתיים)"}]},
  {id:"compare", part:0, emoji:"⚖️", name:"משווים ומסדרים", desc:"מי גדול יותר? סדר מהקטן לגדול, לפני ואחרי", gen:genCompare, learn:[
    {t:"משווים מספרים", x:"משווים קודם את העשרות: למי שיש יותר עשרות — הוא גדול יותר. אם העשרות שוות, משווים את היחידות.", e:"מי גדול יותר: 56 או 65? (65, כי יש לו 6 עשרות)"},
    {t:"סדר מהקטן לגדול", x:"מוצאים את הקטן ביותר, אחריו את הבא, ובסוף את הגדול. למשל: 29, 34, 43.", e:"סדרו מהקטן לגדול: 51, 15, 25. (15, 25, 51)"}]},
  {id:"count", part:0, emoji:"🔢", name:"סופרים בקפיצות", desc:"סדרות של 2, 5 ו־10 — קדימה ואחורה", gen:genCount, learn:[
    {t:"ספירה בקפיצות", x:"קופצים באותו גודל בכל פעם: 10, 20, 30, 40... בקפיצות של 10. 5, 10, 15, 20... בקפיצות של 5.", e:"השלימו: 2, 4, 6, 8, __ (10)"},
    {t:"מוצאים מספר חסר בסדרה", x:"בודקים בכמה קופצים בין שני מספרים שכנים, ואז משלימים את החסר.", e:"10, 20, __, 40 — מה חסר? (30)"}]},
  {id:"tensops", part:1, emoji:"🧮", name:"חיבור וחיסור בעשרות", desc:"30 + 40, 80 − 30 ועוד — רק עשרות שלמות", gen:genTensOps, learn:[
    {t:"מחברים עשרות", x:"30 + 40 = 70. מחברים רק את ספרת העשרות: 3 + 4 = 7 עשרות.", e:"כמה זה 50 + 20? (70)"},
    {t:"מחסרים עשרות", x:"80 − 30 = 50. מחסרים רק את ספרת העשרות: 8 − 3 = 5 עשרות.", e:"כמה זה 90 − 40? (50)"}]},
  {id:"add1", part:1, emoji:"➕", name:"חיבור בלי המרה", desc:"מחברים מספרים עד 100 כשהיחידות לא עוברות את 9", gen:genAdd1, learn:[
    {t:"מחברים יחידות ליחידות", x:"24 + 3 = 27. העשרות נשארות 2, והיחידות: 4 + 3 = 7.", e:"כמה זה 35 + 2? (37)"},
    {t:"מחברים שני מספרים דו־ספרתיים", x:"35 + 42 = 77. עשרות: 3 + 4 = 7, יחידות: 5 + 2 = 7. בלי המרה — שום דבר לא עובר לעשרות.", e:"כמה זה 23 + 41? (64)"}]},
  {id:"sub1", part:1, emoji:"➖", name:"חיסור בלי המרה", desc:"מחסרים מספרים עד 100 כשהיחידות מספיקות", gen:genSub1, learn:[
    {t:"מחסרים יחידות מיחידות", x:"28 − 5 = 23. העשרות נשארות 2, והיחידות: 8 − 5 = 3.", e:"כמה זה 47 − 4? (43)"},
    {t:"מחסרים שני מספרים דו־ספרתיים", x:"56 − 32 = 24. עשרות: 5 − 3 = 2, יחידות: 6 − 2 = 4. בלי המרה.", e:"כמה זה 68 − 25? (43)"}]},
  {id:"add2", part:1, emoji:"➕", name:"חיבור עם המרה", desc:"כשהיחידות מצטברות ל־10 ומעלה — מעבירים עשרת", gen:genAdd2, learn:[
    {t:"מה זו המרה?", x:"7 + 8 = 15 — זה עשרת אחת ו־5 יחידות. את העשרת מעבירים לטור העשרות, ואת ה־5 כותבים ביחידות.", e:"כמה זה 26 + 5? (31)"},
    {t:"מחברים עם המרה", x:"48 + 25 = 73. יחידות: 8 + 5 = 13 — כותבים 3 ומעבירים 1. עשרות: 4 + 2 + 1 = 7.", e:"כמה זה 37 + 24? (61)"}]},
  {id:"sub2", part:1, emoji:"➖", name:"חיסור עם המרה", desc:"כשאין מספיק יחידות — לווים עשרת אחת", gen:genSub2, learn:[
    {t:"לווים עשרת אחת", x:"32 − 7: ב־2 יחידות אין מספיק. לווים עשרת אחת מה־3: 12 − 7 = 5, והעשרות נשארות 2. התוצאה 25.", e:"כמה זה 41 − 6? (35)"},
    {t:"מחסרים עם המרה", x:"53 − 28 = 25. יחידות: 3 קטן מ־8, לווים: 13 − 8 = 5. עשרות: 4 − 2 = 2.", e:"כמה זה 64 − 17? (47)"}]},
  {id:"missing", part:1, emoji:"🧩", name:"המספר החסר", desc:"מה חסר בתרגיל? מוצאים בעזרת הפעולה ההפוכה", gen:genMissing, learn:[
    {t:"מחובר חסר", x:"___ + 24 = 50. מוצאים בחיסור: 50 − 24 = 26. בדיקה: 26 + 24 = 50.", e:"מה חסר? 30 + ___ = 48 (18)"},
    {t:"מספר חסר בחיסור", x:"___ − 7 = 30. מוצאים בחיבור: 30 + 7 = 37. וגם: 45 − ___ = 30 → 45 − 30 = 15.", e:"מה חסר? ___ − 9 = 21 (30)"}]},
  {id:"word1", part:2, emoji:"📖", name:"בעיות מילוליות — צעד אחד", desc:"סיפורים קצרים עם מספרים: מחברים או מחסרים פעם אחת", gen:genWord1, learn:[
    {t:"קוראים את הבעיה לאט", x:"קודם מבינים: מה ידוע? מה שואלים? אם מוסיפים דברים — מחברים. אם נותנים או קונים — מחסרים.", e:"לנועה היו 20 מדבקות. היא קיבלה עוד 10. כמה יש לה? (30)"},
    {t:"בכמה יותר?", x:"כששואלים 'בכמה יותר' — מחסרים את הקטן מהגדול.", e:"לדנה 35 גולות וליואב 20. בכמה יותר לדנה? (15)"}]},
  {id:"word2", part:2, emoji:"📖", name:"בעיות מילוליות — שני צעדים", desc:"סיפורים בשני צעדים: מחברים ואז מחסרים, או להפך", gen:genWord2, learn:[
    {t:"פותרים צעד־צעד", x:"כותבים מה קורה בכל צעד. למשל: היו 60 שקלים, קנו ב־18 — נשארו 42. קנו עוד ב־7 — נשארו 35.", e:"היו 40 עוגיות, אכלו 10, הוסיפו 5. כמה עכשיו? (35)"},
    {t:"בודקים את התשובה", x:"אחרי שמחשבים, חוזרים לסיפור ובודקים שהתשובה הגיונית.", e:"בגן 24 ילדים, הגיעו 6, הלכו 5. כמה נשארו? (25)"}]},
  {id:"smart", part:3, emoji:"🧠", name:"אומדן וחידות", desc:"מעגלים לעשרות, מעריכים תוצאות ופותרים חידות מספרים", gen:genSmart, learn:[
    {t:"מעגלים לעשרות", x:"אם ספרת היחידות 5 ומעלה — מעגלים למעלה. אם פחות מ־5 — למטה. 47 קרוב ל־50, 43 קרוב ל־40.", e:"עגלו את 68 לעשרות הקרובות (70)"},
    {t:"חידות מספרים", x:"קוראים את הרמזים לאט: הטווח אומר מה העשרות, וספרת היחידות אומרת בדיוק מי המספר.", e:"אני בין 30 ל־40 וספרת היחידות שלי 7. מי אני? (37)"}]},
];
const PARTS=[
  {emoji:"🔟", name:"חלק א׳ — מספרים עד 100", desc:"עשרות ויחידות, השוואה וסדר, ספירה בקפיצות"},
  {emoji:"➕", name:"חלק ב׳ — חיבור וחיסור עד 100", desc:"בלי המרה ועם המרה, המספר החסר"},
  {emoji:"📖", name:"חלק ג׳ — בעיות מילוליות", desc:"סיפורים עם מספרים — צעד אחד ושני צעדים"},
  {emoji:"🚀", name:"חלק ד׳ — העשרה", desc:"אומדן, עיגול לעשרות וחידות מספרים"},
];
const TOPIC_HINTS={
  tens:"הספרה השמאלית = עשרות, הימנית = יחידות.",
  compare:"משווים קודם עשרות, ואם שוות — יחידות.",
  count:"בודקים בכמה קופצים בכל צעד.",
  tensops:"מחברים או מחסרים רק את ספרת העשרות.",
  add1:"מחברים יחידות ליחידות, עשרות לעשרות.",
  sub1:"מחסרים יחידות מיחידות, עשרות מעשרות.",
  add2:"יחידות מעל 9? מעבירים עשרת אחת לעשרות.",
  sub2:"אין מספיק יחידות? לווים עשרת אחת מהעשרות.",
  missing:"מחובר חסר — מחסרים. מספר שממנו חיסרו — מחברים.",
  word1:"קוראים לאט: מה ידוע? מה שואלים?",
  word2:"פותרים צעד־צעד, כותבים כל צעד בנפרד.",
  smart:"מעגלים כל מספר לעשרות הקרובות ואז מחשבים.",
};
const TOPIC_BY_ID = {}; TOPICS.forEach(t=>TOPIC_BY_ID[t.id]=t);

window.GEN2 = { srand: srand, topics: TOPICS };
