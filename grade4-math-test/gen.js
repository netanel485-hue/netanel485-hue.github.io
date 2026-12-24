"use strict";
/* ================================================================
   gen.js — מחוללי השאלות של ערכת החשבון לכיתה ד׳ (קוד טהור, בלי DOM)
   Pure question code shared by grade4-math-test/index.html and other pages:
   seeded RNG, Q/NQ/makeOpts, fixMath, illustrations (ILLUS), open answers,
   number words, gen* per topic, TOPICS, TOPIC_HINTS, buildBank.
   Classic script: top-level names are globals for later scripts.
   Must not touch document/window at load time.
   ================================================================ */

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
  s = s.replace(/(<span class="m">[^<]*)<\/span>(\s*=\s*\?)/g, "$1$2</span>"); /* the closing "= ?" stays inside the LTR isolate */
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
const YESNO = ["נכון","לא נכון"];
const TOPT = { t:"נכון", f:"לא נכון" };
function makeOpts(correct, wrongs){
  const seen = new Set([correct]); const ws=[];
  for(const w of wrongs){ if(w!==correct && !seen.has(w)){ seen.add(w); ws.push(w); } if(ws.length>=3) break; }
  while(ws.length<3){ const pad = correct+"׳".repeat(ws.length+1); if(!seen.has(pad)){ seen.add(pad); ws.push(pad); } }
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

/* ===== topic illustrations (grade 4: big numbers, area & perimeter) ===== */
function gTxt(t,x,y,sz,col){ return `<text x="${x}" y="${y}" font-size="${sz||18}" text-anchor="middle" fill="${col||"#1d3a2a"}" font-weight="800" direction="ltr" style="unicode-bidi:bidi-override">${t}</text>`; }
function gIll(body){ return SVG120 + STAGE + body + "</svg>"; }
function gGridIll(cells,col){ let s=""; for(let r=0;r<4;r++)for(let c=0;c<6;c++){ const on=cells.includes(r*6+c); s+=`<rect x="${18+c*14}" y="${18+r*14}" width="14" height="14" fill="${on?col:"#fff"}" stroke="#9db8a8" stroke-width="1"/>`; } return s; }
ILLUS.topics = {
  n1: gIll(gTxt("345,678",60,42,22,"#2b7a5b")+gTxt("אבג",60,72,14,"#ff9f43")),
  n2: gIll('<rect x="10" y="26" width="100" height="36" rx="6" fill="#fff" stroke="#2b7a5b" stroke-width="2"/>'+[0,1,2,3,4,5].map(i=>`<line x1="${10+i*16.6}" y1="26" x2="${10+i*16.6}" y2="62" stroke="#2b7a5b" stroke-width="${i?1:0}"/>`).join("")+gTxt("4 7 3 2 1 5",60,51,15)),
  n3: gIll(gTxt("300,000",60,30,15,"#2b7a5b")+gTxt("+ 40,000",60,52,15,"#ff9f43")+gTxt("+ 5",60,74,15,"#e05252")),
  n4: gIll(gTxt("45,210",34,52,15)+gTxt("&gt;",62,53,22,"#e05252")+gTxt("45,120",92,52,15)),
  n5: gIll('<line x1="12" y1="50" x2="108" y2="50" stroke="#2b7a5b" stroke-width="3"/>'+[0,1,2,3,4].map(i=>`<line x1="${16+i*22}" y1="42" x2="${16+i*22}" y2="58" stroke="#2b7a5b" stroke-width="2"/>`).join("")+'<path d="M82,22 L82,40" stroke="#e05252" stroke-width="3"/><path d="M76,34 L82,42 L88,34" fill="#e05252"/>'),
  n6: gIll(gTxt("64,280",70,34,17)+gTxt("+ 9,750",70,56,17,"#ff9f43")+'<line x1="28" y1="62" x2="104" y2="62" stroke="#2b7a5b" stroke-width="2"/>'+gTxt("74,030",70,80,17,"#2b7a5b")),
  n7: gIll(gTxt("45 × 100",60,40,18,"#2b7a5b")+gTxt("= 4,500",60,68,18,"#ff9f43")),
  g1: gIll('<rect x="22" y="24" width="76" height="44" fill="#fff8e1" stroke="#e05252" stroke-width="4" stroke-dasharray="7 4"/>'+gTxt("8",60,20,13)+gTxt("5",108,50,13)),
  g2: gIll(gGridIll([7,8,9,13,14,15,16,19,20],"#43b581")),
  g3: gIll('<rect x="22" y="24" width="76" height="44" fill="#43b581" opacity=".75" stroke="#2b7a5b" stroke-width="3"/>'+gTxt("8 × 5",60,52,16,"#fff")),
  g4: gIll('<path d="M22,18 L62,18 L62,44 L98,44 L98,74 L22,74 Z" fill="#ffd166" stroke="#2b7a5b" stroke-width="3"/><line x1="62" y1="44" x2="62" y2="74" stroke="#2b7a5b" stroke-dasharray="4 3"/>'),
  g5: gIll('<rect x="12" y="30" width="44" height="30" fill="#43b581" opacity=".7" stroke="#2b7a5b" stroke-width="2"/><rect x="66" y="20" width="44" height="44" fill="#ff9f43" opacity=".7" stroke="#d97706" stroke-width="2"/>'+gTxt("?",60,82,16,"#e05252")),
  w1: gIll('<rect x="20" y="40" width="20" height="36" fill="#9fc5e8"/><rect x="46" y="24" width="24" height="52" fill="#6fa8dc"/><rect x="76" y="34" width="22" height="42" fill="#9fc5e8"/>'+gTxt("1,000,000",60,18,13,"#2b7a5b")),
  w2: gIll('<rect x="18" y="22" width="84" height="52" fill="#b6e3a8" stroke="#8b5a2b" stroke-width="4" stroke-dasharray="3 3"/><circle cx="44" cy="46" r="8" fill="#43b581"/><circle cx="74" cy="52" r="10" fill="#43b581"/>')
};
ILLUS.parts[0] = SVG80 + gTxt("1,000,000",40,36,13,"#2b7a5b") + "</svg>";
ILLUS.parts[1] = SVG80 + '<rect x="16" y="14" width="48" height="32" fill="#43b581" opacity=".75" stroke="#e05252" stroke-width="3" stroke-dasharray="6 3"/>' + "</svg>";
ILLUS.parts[2] = SVG80 + gTxt("📖",40,40,26) + "</svg>";

/* ================= OPEN (TYPED) ANSWERS — whole numbers ================= */
function openInputHTML(){
  return `<div class="openbox" dir="ltr"><input class="oi oi-w oi-num" type="text" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="?" aria-label="התשובה"></div>`;
}
function readOpen(box){ return {w:box.querySelector(".oi-w").value.trim(), n:"", d:""}; }
function openJudge(q, inp){
  const raw=String(inp.w||"").replace(/[\s,]/g,"");
  if(raw==="") return {st:"empty", msg:"כתבו תשובה במשבצת 🙂"};
  if(!/^\d+$/.test(raw)) return {st:"incomplete", msg:"כותבים רק ספרות (אפשר גם עם פסיק של אלפים, כמו 34,500)."};
  return parseInt(raw,10)===q.open.n? {st:"ok"} : {st:"wrong"};
}
function selCorrect(q, s){ if(q.open) return !!s && openJudge(q,s).st==="ok"; return s===q.ans; }
function openStatusHTML(q, s){
  if(!s) return `<div class="openans bad">לא ענית. 📌 התשובה הנכונה: ${q.ans}</div>`;
  const j=openJudge(q,s);
  if(j.st==="ok") return `<div class="openans ok">✅ נכון! ${q.ans}</div>`;
  if(j.st==="wrong") return `<div class="openans bad">❌ לא מדויק. 📌 התשובה הנכונה: ${q.ans}</div>`;
  return `<div class="openans bad">${j.msg||""} 📌 התשובה המצופה: ${q.ans}</div>`;
}
function R(n,d){ if(d===undefined) d=1; const g=gcd(n,d); return {n:n/g,d:d/g}; }

/* ================= GRADE 4 TOOLKIT ================= */
const NM=x=>`<span class="m">${fmtN(x)}</span>`;
const PL=["יחידות","עשרות","מאות","אלפים","עשרות אלפים","מאות אלפים"];
const PL1=["יחידה","עשרת","מאה","אלף","עשרת אלפים","מאת אלפים"];
const RND=["לעשרת הקרובה","למאה הקרובה","לאלף הקרוב","לעשרת האלפים הקרובה","למאת האלפים הקרובה"];
const P10=[1,10,100,1000,10000,100000,1000000];
function digitsOf(n){ return String(n).split("").reverse().map(Number); } /* [units, tens, ...] */
function sepList(arr){ return arr.map(x=>NM(x)).join(`<span class="sep">;</span> `); }
/* Hebrew number words (counting form): 1..1,000,000 */
const HF=["","אחת","שתיים","שלוש","ארבע","חמש","שש","שבע","שמונה","תשע","עשר","אחת־עשרה","שתים־עשרה","שלוש־עשרה","ארבע־עשרה","חמש־עשרה","שש־עשרה","שבע־עשרה","שמונה־עשרה","תשע־עשרה"];
const HM=["","אחד","שניים","שלושה","ארבעה","חמישה","שישה","שבעה","שמונה","תשעה","עשרה","אחד־עשר","שנים־עשר","שלושה־עשר","ארבעה־עשר","חמישה־עשר","שישה־עשר","שבעה־עשר","שמונה־עשר","תשעה־עשר"];
const HT=["","","עשרים","שלושים","ארבעים","חמישים","שישים","שבעים","שמונים","תשעים"];
const HH=["","מאה","מאתיים","שלוש מאות","ארבע מאות","חמש מאות","שש מאות","שבע מאות","שמונה מאות","תשע מאות"];
const HK=["","","","שלושת","ארבעת","חמשת","ששת","שבעת","שמונת","תשעת","עשרת"];
function hebParts(n, masc){
  const U=masc? HM:HF, out=[];
  const h=Math.floor(n/100), r=n%100;
  if(h) out.push(HH[h]);
  if(r>=20){ out.push(HT[Math.floor(r/10)]); if(r%10) out.push(U[r%10]); }
  else if(r) out.push(U[r]);
  return out;
}
function joinVav(parts){ if(parts.length<2) return parts.join(" "); return parts.slice(0,-1).join(" ")+" ו"+parts[parts.length-1]; }
function heb(n){
  if(n===1000000) return "מיליון";
  const th=Math.floor(n/1000), r=n%1000, parts=[];
  if(th===1) parts.push("אלף");
  else if(th===2) parts.push("אלפיים");
  else if(th>=3 && th<=10) parts.push(HK[th]+" אלפים");
  else if(th>10) parts.push(joinVav(hebParts(th,true))+" אלף");
  return joinVav(parts.concat(hebParts(r,false)));
}
/* number answer -> closed or open question */
function NQ(o){
  const L=o.L||2, unit=o.unit? " "+o.unit : "";
  const open = o.open!==undefined? o.open : (L===3? rand()<0.5 : L===2? rand()<0.25 : false);
  const cor=NM(o.ans)+unit;
  const seen=new Set([o.ans]), ws=[];
  const addW=v=>{ if(Number.isInteger(v) && v>=0 && v<=99999999 && !seen.has(v)){ seen.add(v); ws.push(NM(v)+unit); } };
  (o.wrongs||[]).forEach(addW);
  const mag=o.ans>=10? P10[Math.max(0,String(o.ans).length-2)] : 1;
  [o.ans+mag,o.ans-mag,o.ans+1,o.ans-1,o.ans+2,o.ans+10,o.ans*10,o.ans+mag*2].forEach(addW);
  const q=Q(o.text, o.viz||"", open? [] : makeOpts(cor, ws), cor, o.why, {val:String(o.ans)}, o.hint, o.steps);
  if(open) q.open={n:o.ans,d:1};
  return q;
}
/* random number with d digits (first digit non-zero), with probability pz for zero digits */
function rndNum(d, pz){ let s=""+rnd(1,9); for(let i=1;i<d;i++) s+= (rand()<(pz||0))? "0" : ""+rnd(0,9); return parseInt(s,10); }
function zeroErrs(n){
  const s=String(n), out=[];
  for(let i=1;i<s.length;i++){ if(s[i]==="0"){ out.push(parseInt(s.slice(0,i)+s.slice(i+1),10)); } }
  for(let i=1;i<s.length;i++){ out.push(parseInt(s.slice(0,i)+"0"+s.slice(i),10)); }
  for(let i=0;i<s.length-1;i++){ if(s[i]!==s[i+1] && !(i===0 && s[1]==="0")){ out.push(parseInt(s.slice(0,i)+s[i+1]+s[i]+s.slice(i+2),10)); } }
  return shuffle(out).filter(v=>v>0 && v<=1000000);
}

/* ===== n1 — קריאה וכתיבה ===== */
function genN1(L){
  const d = L===1? rnd(4,5) : L===2? rnd(5,6) : 6;
  const n = rndNum(d, L===1? 0.25 : 0.4);
  const kind = L===1? pick([1,1,2]) : pick([1,2,2,3]);
  if(kind===1){
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:`כתבו בספרות: <b>${heb(n)}</b>`,
      why:`${heb(n)} = ${fmtN(n)}. כותבים את מחלקת האלפים, אחריה פסיק, ואחריו תמיד שלוש ספרות — גם אם חלקן אפסים.`,
      hint:"קודם כמה אלפים יש? אחרי הפסיק תמיד שלוש ספרות: מאות, עשרות, יחידות.",
      steps:[`כמה אלפים? ${fmtN(Math.floor(n/1000))}`,`מה אחרי האלפים? ${String(n%1000).padStart(3,"0")} — שלוש ספרות, עם אפסים במקומות הריקים`,`התשובה: ${fmtN(n)}`]});
  }
  if(kind===2){
    const ws=zeroErrs(n).slice(0,3).map(heb);
    const cor=heb(n);
    return Q(`איך קוראים את המספר ${NM(n)}?`,"",makeOpts(cor,ws),cor,
      `קוראים קודם את מחלקת האלפים (${fmtN(Math.floor(n/1000))} אלף) ואחר כך את מה שאחרי הפסיק (${n%1000}). ${fmtN(n)} = ${cor}.`,
      {val:String(n)},"מתחילים מהמספר שלפני הפסיק — זה מספר האלפים.",
      [`לפני הפסיק: ${fmtN(Math.floor(n/1000))} — כמה אלפים`,`אחרי הפסיק: ${String(n%1000).padStart(3,"0")}`,`קוראים: ${cor}`]);
  }
  /* kind 3: how many digits / zeros */
  if(rand()<0.5){
    return NQ({L, ans:String(n).length, open:false, wrongs:[String(n).length-1,String(n).length+1,String(n).length+2], text:`כמה ספרות יש במספר <b>${heb(n)}</b>?`,
      why:`כשכותבים בספרות: ${fmtN(n)} — יש בו ${String(n).length} ספרות.`, hint:"כתבו את המספר בספרות וספרו.",
      steps:[`כותבים בספרות: ${fmtN(n)}`,`סופרים את הספרות (בלי הפסיק): ${String(n).length}`]});
  }
  const z=(String(n).match(/0/g)||[]).length;
  if(z===0) return genN1(L);
  return NQ({L, ans:z, open:false, wrongs:[z+1,z+2,Math.max(0,z-1),z+3], text:`כותבים בספרות את המספר <b>${heb(n)}</b>. כמה אפסים יהיו בו?`,
    why:`בספרות: ${fmtN(n)}. יש בו ${z} אפסים.`, hint:"כתבו את המספר בספרות — האפסים שומרים מקום ריק.",
    steps:[`כותבים: ${fmtN(n)}`,`סופרים אפסים: ${z}`]});
}

/* ===== n2 — ערך המקום ===== */
function uniqDigitPos(n){ const ds=digitsOf(n); const c={}; ds.forEach(x=>c[x]=(c[x]||0)+1); const ok=[]; ds.forEach((x,i)=>{ if(x!==0 && c[x]===1) ok.push(i); }); return ok; }
function genN2(L){
  const d = L===1? 5 : 6;
  const n = rndNum(d, 0.15);
  const ds=digitsOf(n), pos=uniqDigitPos(n);
  const kind = L===1? pick([1,2,3]) : L===2? pick([1,2,3,4]) : pick([1,3,4,5,4]);
  if(kind===1){
    if(!pos.length) return genN2(L);
    const p=pick(pos.filter(i=>L===1 || i>=2).length? pos.filter(i=>L===1 || i>=2) : pos), x=ds[p], v=x*P10[p];
    return NQ({L, ans:v, wrongs:[x, x*P10[p+1], p>0? x*P10[p-1]:x*1000, x*P10[Math.min(6,p+2)]], text:`מה הערך של הספרה ${x} במספר ${NM(n)}?`,
      why:`הספרה ${x} נמצאת במקום ה${PL[p]}, לכן ערכה ${fmtN(x)} × ${fmtN(P10[p])} = ${fmtN(v)}.`,
      hint:"מוצאים באיזה מקום הספרה נמצאת: יחידות, עשרות, מאות, אלפים, עשרות אלפים או מאות אלפים.",
      steps:[`מחפשים את הספרה ${x} ב־${fmtN(n)}`,`היא במקום ה${PL[p]}`,`הערך: ${x} ${PL[p]} = ${fmtN(v)}`]});
  }
  if(kind===2){
    if(!pos.length) return genN2(L);
    const p=pick(pos), x=ds[p], cor=PL[p];
    const others=shuffle(PL.filter((_,i)=>i!==p && i<d)).slice(0,3);
    return Q(`באיזה מקום נמצאת הספרה ${x} במספר ${NM(n)}?`,"",makeOpts(cor,others),cor,
      `סופרים מימין לשמאל: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים. הספרה ${x} נמצאת במקום ה${cor}.`,
      {val:String(p)},"מתחילים מהספרה הימנית — היא היחידות.",
      [`הספרה הימנית (${ds[0]}) היא היחידות`,`ממשיכים שמאלה עד הספרה ${x}`,`היא במקום ה${cor}`]);
  }
  if(kind===3){
    const p=rnd(L===1?1:2, d-1), x=ds[p];
    return NQ({L, ans:x, wrongs:[ds[(p+1)%d],ds[(p+d-1)%d],x*P10[p],ds[(p+2)%d]], text:`מהי ספרת ה${PL[p]} במספר ${NM(n)}?`,
      why:`במספר ${fmtN(n)}: ${ds.map((y,i)=>`${PL[i]}: ${y}`).reverse().join(", ")}. ספרת ה${PL[p]} היא ${x}.`,
      hint:"כתבו את הספרות בטבלת ערך המקום.",
      steps:[`מסדרים בטבלה מימין: יחידות ${ds[0]}, עשרות ${ds[1]}, מאות ${ds[2]}...`,`במקום ה${PL[p]} יש ${x}`]});
  }
  if(kind===4){
    const p=pick([2,3,4]), v=Math.floor(n/P10[p]);
    const name = p===2? "מאות" : p===3? "אלפים" : "עשרות אלפים", shl = p===3? "שלמים" : "שלמות";
    return NQ({L, ans:v, wrongs:[ds[p], Math.floor(n/P10[p+1]), Math.floor(n/P10[p-1]), v+1], text:`כמה ${name} <b>${shl}</b> יש במספר ${NM(n)}?`,
      why:`מכסים את ${p===2?"שתי":"כל"} הספרות שמימין למקום ה${name}: ב־${fmtN(n)} יש ${fmtN(v)} ${name} ${shl}. (הספרה ${ds[p]} היא רק ספרת ה${name}.)`,
      hint:`לוקחים את כל מה שנמצא משמאל למקום ה${name} — כולל אותו.`,
      steps:[`מוחקים את ${p} הספרות הימניות`,`נשאר: ${fmtN(v)}`,`יש ${fmtN(v)} ${name} ${shl}`]});
  }
  /* kind 5: same digit in two places — how many times bigger */
  const x=rnd(1,9), p1=rnd(2,5), p0=rnd(0,p1-1);
  let arr=digitsOf(n); arr[p1]=x; arr[p0]=x; if(arr[d-1]===0) arr[d-1]=x===1?2:1;
  const m=parseInt(arr.slice().reverse().join(""),10), k=P10[p1-p0];
  return NQ({L, ans:k, open:false, wrongs:[k/10||100,k*10,p1-p0,x], text:`במספר ${NM(m)} מופיעה הספרה ${x} במקום ה${PL[p1]} ובמקום ה${PL[p0]}. פי כמה גדול ערכה במקום ה${PL[p1]}?`,
    why:`במקום ה${PL[p1]} ערכה ${fmtN(x*P10[p1])}, ובמקום ה${PL[p0]} ערכה ${fmtN(x*P10[p0])}. ${fmtN(x*P10[p1])} ÷ ${fmtN(x*P10[p0])} = ${fmtN(k)}. כל צעד שמאלה — פי 10.`,
    hint:"כל מקום שמאלה בטבלה גדול פי 10.",
    steps:[`${PL[p1]}: ${fmtN(x*P10[p1])}`,`${PL[p0]}: ${fmtN(x*P10[p0])}`,`${p1-p0} צעדים — פי ${fmtN(k)}`]});
}

/* ===== n3 — פירוק והרכבה ===== */
function expTerms(n){ return digitsOf(n).map((x,i)=>x*P10[i]).filter(v=>v>0).reverse(); }
function genN3(L){
  const n=rndNum(L===1?5:6, L===1?0.3:0.35), terms=expTerms(n), ds=digitsOf(n);
  const kind = L===1? pick([1,2,3]) : L===2? pick([1,2,3,4]) : pick([2,3,4,5,5]);
  if(kind===1){
    const t=shuffle(terms).length && L>1? shuffle(terms) : terms;
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:`חברו: ${t.map(fmtN).join(" + ")} = ?`,
      why:`מסדרים לפי מקומות ומשלימים אפס במקומות הריקים: ${fmtN(n)}.`, hint:"כל מחובר הולך למקום שלו בטבלה. מקום בלי מחובר — מקבל 0.",
      steps:[`מסדרים מהגדול לקטן: ${terms.map(fmtN).join(" + ")}`,`ממלאים טבלה: ${ds.slice().reverse().join(" | ")}`,`המספר: ${fmtN(n)}`]});
  }
  if(kind===2){
    if(ds.includes(1)) return genN3(L);
    const words=ds.map((x,i)=>x? `${x} ${PL[i]}` : null).filter(Boolean).reverse();
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:`איזה מספר מורכב מ: ${joinVav(words.map(w=>w))}?`,
      why:`ממלאים טבלת ערך המקום: ${ds.map((x,i)=>`${PL[i]} ${x}`).reverse().join(", ")}. המספר: ${fmtN(n)}.`,
      hint:"מקום שלא הוזכר — כותבים בו 0.",
      steps:[`ממלאים כל מקום שהוזכר`,`במקומות שלא הוזכרו — 0`,`המספר: ${fmtN(n)}`]});
  }
  if(kind===3){
    if(terms.length<3) return genN3(L);
    const cor=terms.map(fmtN).join(" + ");
    const ws=[...new Set(zeroErrs(n).map(v=>expTerms(v).map(fmtN).join(" + ")))].filter(w=>w!==cor).slice(0,3);
    if(ws.length<3) return genN3(L);
    return Q(`איזה פירוק מתאים למספר ${NM(n)}?`,"",makeOpts(`<span class="m">${cor}</span>`,ws.map(w=>`<span class="m">${w}</span>`)),`<span class="m">${cor}</span>`,
      `כל ספרה שאינה 0 נותנת מחובר לפי המקום שלה: ${cor} = ${fmtN(n)}.`,{val:String(n)},"בודקים כל ספרה ובאיזה מקום היא.",
      [`ספרה ← ערך לפי המקום`,`${cor}`,`בדיקה: הסכום הוא ${fmtN(n)}`]);
  }
  if(kind===4){
    const idx=rnd(0,terms.length-1), miss=terms[idx];
    if(terms.length<3) return genN3(L);
    const shown=terms.map((v,i)=>i===idx?"□":fmtN(v)).join(" + ");
    return NQ({L, ans:miss, wrongs:[miss/10,miss*10,Math.round(miss/P10[String(miss).length-1]),miss+P10[String(miss).length-1]], text:`השלימו: ${fmtN(n)} = ${shown}`,
      why:`בספרות ${fmtN(n)} חסר המחובר ${fmtN(miss)}.`, hint:"מה עוד לא מופיע בפירוק? באיזה מקום?",
      steps:[`מסמנים אילו מקומות כבר מופיעים`,`המקום החסר נותן ${fmtN(miss)}`]});
  }
  /* kind 5: non-standard grouping (e.g. 25 thousands and 34 hundreds) */
  const a=rnd(11,95), b=rnd(11,99), c=pick([0,rnd(1,9)*10,rnd(11,99)]);
  const v=a*1000+b*100+c;
  const parts=[`${a} אלפים`,`${b} מאות`]; if(c) parts.push(c<10? `${c} יחידות` : `${c} יחידות`);
  return NQ({L, ans:v, wrongs:[a*1000+b*10+c, a*10000+b*100+c, parseInt(""+a+b+String(c).padStart(c?2:0,"0"),10), a*1000+b+c], text:`איזה מספר מורכב מ: ${joinVav(parts)}?`,
    why:`${a} אלפים = ${fmtN(a*1000)}, ${b} מאות = ${fmtN(b*100)}${c?`, ${c} יחידות = ${c}`:""}. ביחד: ${fmtN(v)}.`,
    hint:"מחשבים כל חלק לחוד, ואז מחברים.",
    steps:[`${a} × 1,000 = ${fmtN(a*1000)}`,`${b} × 100 = ${fmtN(b*100)}`,`${fmtN(a*1000)} + ${fmtN(b*100)}${c?" + "+c:""} = ${fmtN(v)}`]});
}

/* ===== n4 — השוואה וסידור ===== */
const GT=`<span class="m">&gt;</span>`, LTS=`<span class="m">&lt;</span>`, EQS=`<span class="m">=</span>`;
function cmpQ(a,b,aTxt,bTxt){
  const ans = a>b? GT : a<b? LTS : EQS, sym=a>b?"&gt;":a<b?"&lt;":"=";
  const q=Q(`איזה סימן מתאים? ${aTxt||fmtN(a)} □ ${bTxt||fmtN(b)}`,"",shuffle([GT,LTS,EQS]),ans,
    `${fmtN(a)} ${sym} ${fmtN(b)}. משווים קודם את מספר הספרות; אם שווה — משווים ספרה־ספרה משמאל.`,{val:a>b?">":a<b?"<":"="},
    "למספר עם יותר ספרות — ערך גדול יותר. אם מספר הספרות שווה, משווים משמאל.",
    [`סופרים ספרות: ${String(a).length} מול ${String(b).length}`,`משווים מהספרה השמאלית`,`${fmtN(a)} ${sym} ${fmtN(b)}`]);
  return q;
}
function genN4(L){
  const kind = L===1? pick([1,1,2,4]) : L===2? pick([1,2,3,4,5]) : pick([1,3,5,5,6]);
  if(kind===1){
    const d=L===1? rnd(4,5) : rnd(5,6), a=rndNum(d,0.2);
    const t=rnd(0,4); let b;
    if(t===0) b=rndNum(d-1,0.2); else if(t===4 && L>1) b=a; else { const s=String(a).split(""); const i=rnd(1,d-1); s[i]=String((+s[i]+rnd(1,8))%10); b=parseInt(s.join(""),10); }
    if(t===4 && L>1){ const terms=expTerms(a); if(terms.length<2) return genN4(L); return cmpQ(a,a,fmtN(a),terms.map(fmtN).join(" + ")); }
    return cmpQ(a,b);
  }
  if(kind===2 || kind===3){
    const d=rnd(5,6), base=rndNum(d,0.2); const arr=[base];
    while(arr.length<4){ const s=String(base).split(""); const i=rnd(1,d-1), j=rnd(1,d-1); [s[i],s[j]]=[s[j],s[i]]; let v=parseInt(s.join(""),10); if(rand()<0.3) v=v+pick([1000,-1000,10000]); if(v>0 && v<1000000 && !arr.includes(v)) arr.push(v); }
    const big=rand()<0.5, ans=big? Math.max(...arr) : Math.min(...arr);
    if(kind===2) return Q(`איזה מספר הוא ה${big?"גדול":"קטן"} ביותר?`,"",shuffle(arr.map(NM)),NM(ans),
      `משווים ספרה־ספרה משמאל לימין. המספר ה${big?"גדול":"קטן"} ביותר: ${fmtN(ans)}.`,{val:String(ans)},"משווים קודם את הספרה השמאלית, ואם שווה — את הבאה.",
      [`משווים את ספרות עשרות/מאות האלפים`,`ממשיכים ימינה עד שיש הבדל`,`ה${big?"גדול":"קטן"} ביותר: ${fmtN(ans)}`]);
    const s=arr.slice().sort((x,y)=>x-y), k=rnd(1,2);
    return Q(`מסדרים את המספרים מהקטן לגדול: ${sepList(shuffle(arr))}. איזה מספר יהיה <b>${k===1?"שני":"שלישי"}</b>?`,"",shuffle(arr.map(NM)),NM(s[k]),
      `הסדר מהקטן לגדול: ${s.map(fmtN).join(" ← ")}. במקום ה${k===1?"שני":"שלישי"}: ${fmtN(s[k])}.`,{val:String(s[k])},"מוצאים קודם את הקטן ביותר, אחר כך את הבא אחריו.",
      [`הקטן ביותר: ${fmtN(s[0])}`,`אחריו: ${fmtN(s[1])}`,`ואחריו: ${fmtN(s[2])}`,`התשובה: ${fmtN(s[k])}`]);
  }
  if(kind===4){
    const d=pick([4,5,6]), big=rand()<0.5;
    const ans = big? P10[d]-1 : P10[d-1];
    const name = big? "הגדול" : "הקטן";
    return NQ({L, ans, open:L===3? undefined:false, wrongs:[big? P10[d+1]-1 : P10[d], big? P10[d-1]-1 : P10[d-1]+1, big? P10[d] : P10[d-2]||1, big? ans-9 : P10[d]-1], text:`מהו המספר ${name} ביותר בן ${d} ספרות?`,
      why: big? `הספרה הגדולה ביותר היא 9, לכן ${d} פעמים 9: ${fmtN(ans)}.` : `מתחילים ב־1 (אסור להתחיל ב־0) ואחריו אפסים: ${fmtN(ans)}.`,
      hint: big? "בכל מקום — הספרה הגדולה ביותר." : "הספרה הראשונה לא יכולה להיות 0.",
      steps: big? [`בכל מקום שמים 9`,`${fmtN(ans)}`] : [`בספרה השמאלית 1`,`בכל השאר 0`,`${fmtN(ans)}`]});
  }
  /* kind 5: build largest / smallest from digits */
  const n=rnd(5,6), dig=[]; while(dig.length<n){ const x=rnd(0,9); if(!dig.includes(x)) dig.push(x); }
  if(!dig.includes(0) && rand()<0.6) dig[rnd(1,n-1)]=0;
  const desc=dig.slice().sort((a,b)=>b-a), asc=dig.slice().sort((a,b)=>a-b);
  if(kind===5){
    const big=rand()<0.5;
    let sm=asc.slice(); if(sm[0]===0){ const i=sm.findIndex(x=>x>0); [sm[0],sm[i]]=[sm[i],sm[0]]; }
    const ans=parseInt((big?desc:sm).join(""),10);
    const wrongs = big? [parseInt(desc.slice(0,-2).concat([desc[n-1],desc[n-2]]).join(""),10), parseInt(asc.slice().reverse().slice(1).concat([asc[n-1]]).join(""),10)]
                      : [parseInt(asc.join(""),10), parseInt(sm.slice(0,-2).concat([sm[n-1],sm[n-2]]).join(""),10), parseInt([sm[0]].concat(sm.slice(1).reverse()).join(""),10)];
    return NQ({L, ans, wrongs:wrongs.filter(v=>String(v).length===n).concat([ans+9,ans-9]), text:`בונים מספר בן ${n} ספרות מהספרות ${dig.join(", ")} (כל ספרה פעם אחת). מהו המספר ה${big?"גדול":"קטן"} ביותר?`,
      why: big? `מסדרים מהגדולה לקטנה: ${fmtN(ans)}.` : `מסדרים מהקטנה לגדולה, אבל לא מתחילים ב־0: ${fmtN(ans)}.`,
      hint: big? "הספרה הגדולה ביותר — במקום הכי שמאלי." : "הקטנה ביותר משמאל — אבל לא 0!",
      steps: big? [`מסדרים: ${desc.join(", ")}`,`${fmtN(ans)}`] : [`מסדרים: ${asc.join(", ")}`, asc[0]===0? `0 לא יכול להיות ראשון — מחליפים אותו עם ${sm[0]}` : `הקטנה ראשונה`,`${fmtN(ans)}`]});
  }
  /* kind 6: how many whole numbers between */
  const a=rndNum(rnd(5,6),0.3), gap=rnd(3,12), b=a+gap;
  return NQ({L, ans:gap-1, wrongs:[gap, gap+1, gap-2], text:`כמה מספרים שלמים יש <b>בין</b> ${NM(a)} ל־${NM(b)}? (בלי שני המספרים עצמם)`,
    why:`${fmtN(b)} − ${fmtN(a)} = ${gap}. בין שני המספרים (בלי הקצוות) יש ${gap} − 1 = ${gap-1} מספרים.`,
    hint:"אפשר לספור: המספר שאחרי הראשון, ועוד אחד... עד לפני האחרון.",
    steps:[`ההפרש: ${fmtN(b)} − ${fmtN(a)} = ${gap}`,`בלי הקצוות: ${gap} − 1 = ${gap-1}`]});
}

/* ===== n5 — ישר המספרים ועיגול ===== */
function svgNumLine(start, step, k, labels){
  const x0=30, dx=48, y=44; let s=`<svg viewBox="0 0 540 92" width="100%" style="max-width:540px" font-family="Arial" direction="ltr">`;
  s+=`<line x1="10" y1="${y}" x2="530" y2="${y}" stroke="#2b3a4a" stroke-width="3"/>`;
  for(let i=0;i<=10;i++){ const x=x0+i*dx; s+=`<line x1="${x}" y1="${y-10}" x2="${x}" y2="${y+10}" stroke="#2b3a4a" stroke-width="${i%5===0?3:2}"/>`;
    if(labels.includes(i)) s+=`<text x="${x}" y="${y+32}" font-size="15" text-anchor="middle" fill="#14532d" font-weight="700">${fmtN(start+i*step)}</text>`; }
  if(k!==null){ const x=x0+k*dx; s+=`<path d="M${x},6 L${x},${y-14}" stroke="#e05252" stroke-width="3"/><path d="M${x-7},${y-24} L${x},${y-12} L${x+7},${y-24} Z" fill="#e05252"/>`; }
  return s+"</svg>";
}
function roundTo(n,p){ return Math.round(n/P10[p])*P10[p]; }
function genN5(L){
  const kind = L===1? pick([1,2,2]) : L===2? pick([1,2,3,4]) : pick([1,2,3,4,5]);
  if(kind===1){
    const step = L===1? pick([10,100,1000]) : pick([100,1000,10000,500,2000,5000]);
    const start = rnd(1, L===1? 90 : 60)*step*pick([1,10]) - (L===1?0:0);
    if(start+10*step>1000000) return genN5(L);
    let k=rnd(1,9); if(k===5) k=pick([3,7]);
    const ans=start+k*step;
    return NQ({L, ans, wrongs:[ans+step, ans-step, start+k*step/10, start+k], text:`איזה מספר מסומן בחץ על ישר המספרים?`, viz:svgNumLine(start,step,k,L===3?[0,10]:[0,5,10]),
      why:`בין ${fmtN(start)} ל־${fmtN(start+10*step)} יש 10 קפיצות שוות, כל קפיצה ${fmtN(step)}. החץ אחרי ${k} קפיצות: ${fmtN(start)} + ${k} × ${fmtN(step)} = ${fmtN(ans)}.`,
      hint:"מחשבים קודם כמה שווה קפיצה אחת: ההפרש בין שני מספרים ÷ מספר הקפיצות ביניהם.",
      steps:[`ההפרש: ${fmtN(start+10*step)} − ${fmtN(start)} = ${fmtN(10*step)}`,`10 קפיצות ← כל קפיצה ${fmtN(step)}`,`${k} קפיצות מ־${fmtN(start)}: ${fmtN(ans)}`]});
  }
  if(kind===2){
    const p = L===1? pick([1,2,3]) : pick([2,3,4,5]);
    const n = rndNum(Math.max(p+2, L===1?4:6), 0.15);
    const ans = roundTo(n,p);
    if(ans===0) return genN5(L);
    const down=Math.floor(n/P10[p])*P10[p], up=down+P10[p];
    return NQ({L, ans, wrongs:[ans===down? up:down, roundTo(n,p-1), roundTo(n,Math.min(5,p+1)), Math.floor(n/P10[p])], text:`עגלו את ${NM(n)} ${RND[p-1]}.`,
      why:`${fmtN(n)} נמצא בין ${fmtN(down)} ל־${fmtN(up)}. הספרה שמימין למקום ה${PL[p]} היא ${digitsOf(n)[p-1]} — ${digitsOf(n)[p-1]>=5? "5 או יותר, מעגלים למעלה" : "פחות מ־5, מעגלים למטה"}: ${fmtN(ans)}.`,
      hint:"מסתכלים על הספרה שמימין למקום שאליו מעגלים: 5 ומעלה — למעלה, 4 ומטה — למטה.",
      steps:[`בין ${fmtN(down)} ל־${fmtN(up)}`,`הספרה הקובעת: ${digitsOf(n)[p-1]}`,`התשובה: ${fmtN(ans)}`]});
  }
  if(kind===3){
    const step=pick([1000,10000,100000]), a=rnd(1,8)*step*(step===100000?1:rnd(1,9)), b=a+step*2*rnd(1,4);
    if(b>1000000) return genN5(L);
    const ans=(a+b)/2;
    return NQ({L, ans, wrongs:[ans+step, ans-step, b-a, (b-a)/2], text:`איזה מספר נמצא בדיוק באמצע בין ${NM(a)} ל־${NM(b)}?`,
      why:`המרחק: ${fmtN(b)} − ${fmtN(a)} = ${fmtN(b-a)}. חצי מהמרחק: ${fmtN((b-a)/2)}. ${fmtN(a)} + ${fmtN((b-a)/2)} = ${fmtN(ans)}.`,
      hint:"מוצאים את המרחק בין המספרים, לוקחים חצי ממנו ומוסיפים למספר הקטן.",
      steps:[`המרחק: ${fmtN(b-a)}`,`חצי: ${fmtN((b-a)/2)}`,`${fmtN(a)} + ${fmtN((b-a)/2)} = ${fmtN(ans)}`]});
  }
  if(kind===4){
    const p=pick([3,4]), n=rndNum(6,0.1), lo=Math.floor(n/P10[p])*P10[p], hi=lo+P10[p];
    if(n===lo) return genN5(L);
    const cor=`בין ${fmtN(lo)} ל־${fmtN(hi)}`;
    const ws=[`בין ${fmtN(lo-P10[p])} ל־${fmtN(lo)}`,`בין ${fmtN(hi)} ל־${fmtN(hi+P10[p])}`,`בין ${fmtN(Math.floor(n/P10[p+1])*P10[p+1])} ל־${fmtN(Math.floor(n/P10[p+1])*P10[p+1]+P10[p])}`];
    return Q(`בין אילו ${p===3?"אלפים שלמים":"עשרות אלפים שלמות"} נמצא המספר ${NM(n)}?`,"",makeOpts(cor,ws),cor,
      `${fmtN(lo)} < ${fmtN(n)} < ${fmtN(hi)}.`,{val:String(lo)},`מאפסים את כל הספרות שמימין למקום ה${PL[p]} — זה הגבול התחתון.`,
      [`מאפסים מימין: ${fmtN(lo)}`,`מוסיפים ${fmtN(P10[p])}: ${fmtN(hi)}`,cor]);
  }
  /* kind 5: rounding range — which number rounds to X */
  const p=pick([2,3]), X=rndNum(6,0.3); const target=roundTo(X,p);
  if(target===0) return genN5(L);
  const cor=target-P10[p]/2+rnd(0,P10[p]-1);
  const ws=[target-P10[p]/2-rnd(1,40), target+P10[p]/2+rnd(0,40), target+P10[p]+rnd(1,9)];
  return Q(`איזה מספר מתעגל ל־${NM(target)} ${RND[p-1]}?`,"",makeOpts(NM(cor),ws.map(NM)),NM(cor),
    `מספרים שמתעגלים ל־${fmtN(target)} ${RND[p-1]} הם מ־${fmtN(target-P10[p]/2)} עד ${fmtN(target+P10[p]/2-1)}. ${fmtN(cor)} נמצא בטווח.`,
    {val:String(cor)},"מעגלים כל אחת מהאפשרויות ובודקים.",
    [`הטווח: ${fmtN(target-P10[p]/2)} עד ${fmtN(target+P10[p]/2-1)}`,`רק ${fmtN(cor)} בטווח`]);
}

/* ===== n6 — חיבור וחיסור ===== */
function noCarryAdd(a,b){ const x=digitsOf(a), y=digitsOf(b), out=[]; for(let i=0;i<Math.max(x.length,y.length);i++) out.push(((x[i]||0)+(y[i]||0))%10); return parseInt(out.reverse().join(""),10); }
function noBorrowSub(a,b){ const x=digitsOf(a), y=digitsOf(b), out=[]; for(let i=0;i<x.length;i++) out.push(Math.abs((x[i]||0)-(y[i]||0))); return parseInt(out.reverse().join(""),10); }
function genN6(L){
  const kind = L===1? pick([1,2,3]) : L===2? pick([1,2,3,4,5]) : pick([1,2,4,5,6]);
  if(kind===1){
    const da=L===1?4:L===2?5:6, a=rndNum(da,0.1), b=rndNum(L===1?4:rnd(4,da),0.1); if(a+b>1000000) return genN6(L);
    const s=a+b;
    return NQ({L, ans:s, wrongs:[noCarryAdd(a,b), s-1000, s+10, s-100, s+1000], text:`${fmtN(a)} + ${fmtN(b)} = ?`,
      why:`מחברים בטור: יחידות עם יחידות, עשרות עם עשרות... וכשיש 10 או יותר — מעבירים 1 למקום הבא. ${fmtN(a)} + ${fmtN(b)} = ${fmtN(s)}.`,
      hint:"כותבים בטור, ספרה מתחת לספרה באותו מקום. לא לשכוח להעביר!",
      steps:[`כותבים בטור לפי מקומות`,`מחברים מימין לשמאל, עם העברה`,`${fmtN(a)} + ${fmtN(b)} = ${fmtN(s)}`]});
  }
  if(kind===2){
    let a=rndNum(L===1?4:L===2?5:6, L===3?0.45:0.15), b=rndNum(L===1?3:rnd(4,String(a).length),0.1);
    if(L===3 && rand()<0.5) a=pick([100000,200000,300000,500000,40000,60000,1000000,700000,10000]);
    if(b>=a) return genN6(L);
    const s=a-b;
    return NQ({L, ans:s, wrongs:[noBorrowSub(a,b), s+1000, s-10, s+100, s-1000], text:`${fmtN(a)} − ${fmtN(b)} = ?`,
      why:`מחסרים בטור מימין לשמאל. כשהספרה למעלה קטנה — פורטים 1 מהמקום שמשמאל. ${fmtN(a)} − ${fmtN(b)} = ${fmtN(s)}. בדיקה: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}.`,
      hint:"כשאי אפשר להחסיר — פורטים מהמקום שמשמאל. בדיקה: מחברים את התוצאה עם המחסר.",
      steps:[`כותבים בטור לפי מקומות`,`מחסרים מימין לשמאל, עם פריטה`,`${fmtN(a)} − ${fmtN(b)} = ${fmtN(s)}`,`בדיקה: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}`]});
  }
  if(kind===3){
    const p=rnd(1,L===1?3:4), k=rnd(2,L===1?5:9), n=rndNum(L===1?5:6,0.1), plus=rand()<0.5, v=k*P10[p];
    const ans=plus? n+v : n-v; if(ans<=0 || ans>1000000) return genN6(L);
    return NQ({L, ans, wrongs:[plus? n-v:n+v, plus? n+v*10 : n-v/10, plus? n+(p>1?v/10:v*10) : n-v*10, n+k], text: plus? `הוסיפו ${k} ${PL[p]} למספר ${NM(n)}. מה התוצאה?` : `הפחיתו ${k} ${PL[p]} מהמספר ${NM(n)}. מה התוצאה?`,
      why:`${k} ${PL[p]} = ${fmtN(v)}. ${fmtN(n)} ${plus?"+":"−"} ${fmtN(v)} = ${fmtN(ans)}.`, hint:`משנים את מקום ה${PL[p]} (ושמים לב להעברה או לפריטה).`,
      steps:[`${k} ${PL[p]} = ${fmtN(v)}`,`${fmtN(n)} ${plus?"+":"−"} ${fmtN(v)} = ${fmtN(ans)}`]});
  }
  if(kind===4){
    const nxt=rand()<0.5, z=rnd(2,5);
    const n = nxt? rnd(1,98)*P10[z]-1 : rnd(1,99)*P10[z];
    if(n<=0 || n>=1000000) return genN6(L);
    const ans=nxt? n+1 : n-1;
    return NQ({L, ans, wrongs:nxt? [n+10, ans+P10[z], n-1, (Math.floor(n/10)+1)*10+9] : [n-10, n+1, ans-P10[z-1]+1, n-P10[z]], text:`מהו המספר ה${nxt?"עוקב":"קודם"} ל־${NM(n)}?`,
      why: nxt? `העוקב = המספר + 1: ${fmtN(n)} + 1 = ${fmtN(ans)}.` : `הקודם = המספר − 1: ${fmtN(n)} − 1 = ${fmtN(ans)}.`,
      hint: nxt? "עוקב = פלוס 1." : "קודם = מינוס 1.",
      steps:[nxt? `${fmtN(n)} + 1` : `${fmtN(n)} − 1`,`= ${fmtN(ans)}`]});
  }
  if(kind===5){
    const a=rndNum(rnd(4,5),0.1), s=a+rndNum(rnd(4,5),0.1), add=rand()<0.5;
    if(s>999999) return genN6(L);
    const ans = add? s-a : a;
    const text = add? `השלימו: ${fmtN(a)} + □ = ${fmtN(s)}` : `השלימו: □ + ${fmtN(s-a)} = ${fmtN(s)}`;
    return NQ({L, ans, wrongs:[s+(add?a:s-a), noBorrowSub(s,add?a:s-a), ans+1000, ans-10], text,
      why:`את המחובר החסר מוצאים בחיסור: ${fmtN(s)} − ${fmtN(add?a:s-a)} = ${fmtN(ans)}.`, hint:"חסר מחובר? מחסרים מהסכום את המחובר הידוע.",
      steps:[`${fmtN(s)} − ${fmtN(add?a:s-a)} = ${fmtN(ans)}`,`בדיקה: ${fmtN(ans)} + ${fmtN(add?a:s-a)} = ${fmtN(s)}`]});
  }
  /* kind 6: three numbers / mixed */
  const a=rndNum(5,0.1), b=rndNum(4,0.1), c=rndNum(4,0.1); const ans=a+b-c; if(ans<=0) return genN6(L);
  return NQ({L, ans, wrongs:[a-b+c, a+b+c, a-b-c, ans+1000], text:`${fmtN(a)} + ${fmtN(b)} − ${fmtN(c)} = ?`,
    why:`מחשבים משמאל לימין: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}, ואחר כך ${fmtN(a+b)} − ${fmtN(c)} = ${fmtN(ans)}.`, hint:"חיבור וחיסור — לפי הסדר, משמאל לימין.",
    steps:[`${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}`,`${fmtN(a+b)} − ${fmtN(c)} = ${fmtN(ans)}`]});
}

/* ===== n7 — כפל וחילוק ב־10, 100, 1000 וסדרות ===== */
const ZN={10:"10",100:"100",1000:"1,000"};
function genN7(L){
  const kind = L===1? pick([1,2,5]) : L===2? pick([1,2,3,4,5]) : pick([1,2,3,4,5,6]);
  const m=pick([10,100,1000]), z=String(m).length-1;
  if(kind===1){
    const n = L===1? rnd(2,99) : rnd(11, Math.floor(1000000/m/ (L===2?3:1)));
    const ans=n*m; if(ans>1000000) return genN7(L);
    return NQ({L, ans, wrongs:[n*m*10, n*m/10, n+m, n*(m===10?100:10)], text:`${fmtN(n)} × ${ZN[m]} = ?`,
      why:`כפל ב־${ZN[m]} מוסיף ${z} ${z===1?"אפס":"אפסים"} מימין: ${fmtN(n)} × ${ZN[m]} = ${fmtN(ans)}. כל ספרה זזה ${z} ${z===1?"מקום":"מקומות"} שמאלה.`,
      hint:`כמה אפסים יש ב־${ZN[m]}? כל כך הרבה אפסים מוסיפים.`, steps:[`ב־${ZN[m]} יש ${z} ${z===1?"אפס":"אפסים"}`,`מוסיפים אותם: ${fmtN(ans)}`]});
  }
  if(kind===2){
    const r = L===1? rnd(2,99) : rnd(11,9999); const n=r*m; if(n>1000000) return genN7(L);
    return NQ({L, ans:r, wrongs:[r*10, Math.max(1,Math.floor(r/10)), n/(m===10?100:10), n-m], text:`${fmtN(n)} ÷ ${ZN[m]} = ?`,
      why:`חילוק ב־${ZN[m]} מוריד ${z} ${z===1?"אפס":"אפסים"} מימין: ${fmtN(n)} ÷ ${ZN[m]} = ${fmtN(r)}. בדיקה: ${fmtN(r)} × ${ZN[m]} = ${fmtN(n)}.`,
      hint:`מוחקים ${z} ${z===1?"אפס":"אפסים"} מהסוף.`, steps:[`מוחקים ${z} ${z===1?"אפס":"אפסים"}`,`${fmtN(r)}`]});
  }
  if(kind===3){
    const r=rnd(12,999), ans=r*m; if(ans>1000000) return genN7(L);
    const left=rand()<0.5;
    return NQ({L, ans:left? r : m, wrongs:left? [r*10, Math.floor(r/10)||1, ans/10, ans] : [m*10, m/10||1000, r, ans/m*10], text: left? `השלימו: □ × ${ZN[m]} = ${fmtN(ans)}` : `השלימו: ${fmtN(r)} × □ = ${fmtN(ans)}`,
      why: left? `מחלקים: ${fmtN(ans)} ÷ ${ZN[m]} = ${fmtN(r)}.` : `ל־${fmtN(r)} נוספו ${z} ${z===1?"אפס":"אפסים"} — לכן כפלו ב־${ZN[m]}.`,
      hint:"בודקים כמה אפסים נוספו (או ירדו).", steps: left? [`${fmtN(ans)} ÷ ${ZN[m]} = ${fmtN(r)}`] : [`ספרו אפסים: נוספו ${z}`,`□ = ${ZN[m]}`]});
  }
  if(kind===4){
    const unit=pick([[100,"מאות"],[1000,"אלפים"],[10,"עשרות"]]);
    const k=rnd(12, unit[0]===1000? 999 : 4999), v=k*unit[0]; if(v>1000000) return genN7(L);
    if(rand()<0.5) return NQ({L, ans:v, wrongs:[k*unit[0]*10, k*unit[0]/10, k+unit[0], k*(unit[0]===10?100:10)], text:`${fmtN(k)} ${unit[1]} הם המספר:`,
      why:`${fmtN(k)} ${unit[1]} = ${fmtN(k)} × ${fmtN(unit[0])} = ${fmtN(v)}.`, hint:`${unit[1]} — כופלים ב־${fmtN(unit[0])}.`, steps:[`${fmtN(k)} × ${fmtN(unit[0])} = ${fmtN(v)}`]});
    return NQ({L, ans:k, wrongs:[k*10, Math.floor(k/10)||2, v, k+1], text:`כמה ${unit[1]} יש במספר ${NM(v)}?`,
      why:`${fmtN(v)} ÷ ${fmtN(unit[0])} = ${fmtN(k)}. כלומר ${fmtN(v)} = ${fmtN(k)} ${unit[1]}.`, hint:`מחלקים ב־${fmtN(unit[0])}.`, steps:[`${fmtN(v)} ÷ ${fmtN(unit[0])} = ${fmtN(k)}`]});
  }
  if(kind===5){
    const step=pick(L===1? [10,100,1000] : [100,1000,10000,500,2500,5000,100000]), up=rand()<0.6;
    const start=rndNum(L===1?4:rnd(5,6),0.3), seq=[0,1,2,3].map(i=>start+(up?1:-1)*i*step);
    if(seq.some(v=>v<=0||v>1000000)) return genN7(L);
    const ans=start+(up?1:-1)*4*step;
    if(ans<=0||ans>1000000) return genN7(L);
    return NQ({L, ans, wrongs:[ans+(up?1:-1)*step, seq[3]+(up?1:-1)*step/10, seq[3]+(up?1:-1)*step*10, seq[3]], text:`מהו המספר הבא בסדרה? ${sepList(seq)}<span class="sep">;</span> □`,
      why:`בכל צעד ${up?"מוסיפים":"מפחיתים"} ${fmtN(step)}. ${fmtN(seq[3])} ${up?"+":"−"} ${fmtN(step)} = ${fmtN(ans)}.`, hint:"מה ההפרש בין כל שני מספרים צמודים?",
      steps:[`ההפרש בין שני מספרים צמודים: ${fmtN(step)}`,`הכלל: ${up?"מוסיפים":"מפחיתים"} ${fmtN(step)}`,`${fmtN(seq[3])} ${up?"+":"−"} ${fmtN(step)} = ${fmtN(ans)}`]});
  }
  /* kind 6: times 10 changes place */
  const n=rndNum(4,0.1), mm=pick([10,100]); const ans=n*mm;
  return NQ({L, ans:mm, open:false, wrongs:[mm*10, mm===10?100:10, 2], text:`המספר ${NM(ans)} גדול פי כמה מהמספר ${NM(n)}?`,
    why:`${fmtN(n)} × ${mm} = ${fmtN(ans)}, לכן הוא גדול פי ${mm}.`, hint:"כמה אפסים נוספו בסוף?", steps:[`${fmtN(ans)} ÷ ${fmtN(n)} = ${mm}`]});
}

/* ================= GEOMETRY ================= */
const U_LEN=["ס״מ","מ׳"], U_AREA={"ס״מ":"סמ״ר","מ׳":"מ״ר"}, UN={"ס״מ":"סנטימטרים","מ׳":"מטרים"};
function svgRect(w,h,lw,lh,opt){
  opt=opt||{}; const S=Math.min(220/w, 130/h, 26), W=w*S, H=h*S, x=60, y=24;
  let s=`<svg viewBox="0 0 ${W+130} ${H+64}" width="${Math.min(W+130,360)}" font-family="Arial" direction="ltr">`;
  s+=`<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${opt.fill||"#e8f5e9"}" stroke="#2b7a5b" stroke-width="3"/>`;
  if(lw!==null) s+=`<text x="${x+W/2}" y="${y-7}" font-size="16" text-anchor="middle" font-weight="700" fill="#14532d">${lw}</text>`;
  if(lh!==null) s+=`<text x="${x+W+8}" y="${y+H/2+5}" font-size="16" font-weight="700" fill="#14532d">${lh}</text>`;
  if(opt.sq){ s+=`<path d="M${x+10},${y+H} v-8 M${x},${y+H-8} h10" stroke="#2b7a5b" stroke-width="1.5" fill="none"/>`; }
  return s+"</svg>";
}
function svgPoly(pts, labels, flip){
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]), mnx=Math.min(...xs), mny=Math.min(...ys), mxx=Math.max(...xs), mxy=Math.max(...ys);
  const S=Math.min(220/(mxx-mnx||1), 140/(mxy-mny||1)); const P=pts.map(p=>[40+(p[0]-mnx)*S, 30+(p[1]-mny)*S]);
    let s=`<svg viewBox="0 0 ${(mxx-mnx)*S+90} ${(mxy-mny)*S+64}" width="${Math.min((mxx-mnx)*S+90,340)}" font-family="Arial" direction="ltr"><polygon points="${P.map(p=>p.join(",")).join(" ")}" fill="#fff8e1" stroke="#2b7a5b" stroke-width="3"/>`;
  P.forEach((p,i)=>{ const q=P[(i+1)%P.length]; if(labels[i]===null||labels[i]===undefined) return; let mx=(p[0]+q[0])/2, my=(p[1]+q[1])/2; const ex=q[0]-p[0], ey=q[1]-p[1], el=Math.hypot(ex,ey)||1, fl=(flip||[]).includes(i)?-1:1, nx=fl*ey/el, ny=-fl*ex/el; mx+=nx*(10+6*String(labels[i]).length)+0; my+=ny*14+5;
    s+=`<text x="${mx}" y="${my}" font-size="15" text-anchor="middle" font-weight="700" fill="#14532d">${labels[i]}</text>`; });
  return s+"</svg>";
}
function svgCells(cells, cols, rows){
  const c=24; let s=`<svg viewBox="0 0 ${cols*c+4} ${rows*c+4}" width="${Math.min(cols*c+4,300)}" direction="ltr">`;
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){ const on=cells.has(r*cols+k); s+=`<rect x="${2+k*c}" y="${2+r*c}" width="${c}" height="${c}" fill="${on?"#81c784":"#fff"}" stroke="${on?"#2b7a5b":"#c8d6ce"}" stroke-width="${on?1.6:1}"/>`; }
  return s+"</svg>";
}
function randPoly(cols, rows, size){
  for(let t=0;t<200;t++){
    const set=new Set([Math.floor(rows/2)*cols+Math.floor(cols/2)]);
    while(set.size<size){ const a=[...set], b=pick(a), r=Math.floor(b/cols), c=b%cols; const nb=pick([[r-1,c],[r+1,c],[r,c-1],[r,c+1]]); if(nb[0]>=0&&nb[0]<rows&&nb[1]>=0&&nb[1]<cols) set.add(nb[0]*cols+nb[1]); }
    /* reject holes: flood empty cells from border */
    const seen=new Set(), st=[]; for(let r=0;r<rows;r++)for(let c=0;c<cols;c++) if((r===0||c===0||r===rows-1||c===cols-1)&&!set.has(r*cols+c)){ st.push(r*cols+c); seen.add(r*cols+c); }
    while(st.length){ const b=st.pop(), r=Math.floor(b/cols), c=b%cols; [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([rr,cc])=>{ if(rr>=0&&rr<rows&&cc>=0&&cc<cols){ const k=rr*cols+cc; if(!set.has(k)&&!seen.has(k)){ seen.add(k); st.push(k);} } }); }
    if(seen.size+set.size===rows*cols) return set;
  }
  return null;
}
function polyPerim(set, cols){ let p=0; set.forEach(b=>{ const r=Math.floor(b/cols), c=b%cols; [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([rr,cc])=>{ if(cc<0||cc>=cols||!set.has(rr*cols+cc)) p++; }); }); return p; }

/* ===== g1 — היקף ===== */
function genG1(L){
  const u=pick(U_LEN);
  const kind = L===1? pick([1,2,3]) : L===2? pick([1,3,4,5]) : pick([3,4,5,6]);
  if(kind===1){
    const a=rnd(3,L===1?12:25), b=rnd(2,a-1), P=2*(a+b);
    return NQ({L, ans:P, unit:u, wrongs:[a*b, a+b, 2*a+b, a+2*b], text:`מה ההיקף של המלבן?`, viz:svgRect(a,b,`${a} ${u}`,`${b} ${u}`),
      why:`היקף = סכום כל הצלעות. במלבן יש שתי צלעות של ${a} ושתיים של ${b}: ${a} + ${b} + ${a} + ${b} = ${P} ${u}.`,
      hint:"היקף = הדרך מסביב לצורה. מחברים את כל ארבע הצלעות.",
      steps:[`צלעות המלבן: ${a}, ${b}, ${a}, ${b}`,`${a} + ${b} + ${a} + ${b} = ${P}`,`ההיקף: ${P} ${u}`]});
  }
  if(kind===2){
    const a=rnd(2,15), P=4*a;
    return NQ({L, ans:P, unit:u, wrongs:[a*a, 2*a, a+4, 3*a], text:`מה ההיקף של הריבוע?`, viz:svgRect(a,a,`${a} ${u}`,null,{sq:true}),
      why:`בריבוע ארבע צלעות שוות: ${a} × 4 = ${P} ${u}.`, hint:"בריבוע כל הצלעות שוות.",
      steps:[`4 צלעות של ${a}`,`${a} × 4 = ${P}`,`ההיקף: ${P} ${u}`]});
  }
  if(kind===3){
    const n=pick([3,4,5,6]); const sides=Array.from({length:n},()=>rnd(2,L===1?12:30));
    const shapes={3:[[0,100],[60,0],[130,100]],4:[[0,90],[20,0],[120,10],[140,90]],5:[[0,60],[50,0],[120,20],[130,100],[30,110]],6:[[0,50],[40,0],[110,0],[150,50],[110,100],[40,100]]};
    if(n===3 && !(sides[0]+sides[1]>sides[2]&&sides[1]+sides[2]>sides[0]&&sides[0]+sides[2]>sides[1])) return genG1(L);
    const P=sides.reduce((a,b)=>a+b,0);
    return NQ({L, ans:P, unit:u, wrongs:[P-sides[0], P+sides[1], P-1, P+10], text:`מה ההיקף של הצורה? (כל המידות ב${UN[u]}, השרטוט אינו לפי קנה מידה)`, viz:svgPoly(shapes[n], sides),
      why:`מחברים את כל ${n} הצלעות: ${sides.join(" + ")} = ${P} ${u}.`, hint:"עוברים צלע אחרי צלע מסביב — ומסמנים כל צלע שכבר חיברנו.",
      steps:[`הצלעות: ${sides.join(", ")}`,`${sides.join(" + ")} = ${P}`,`ההיקף: ${P} ${u}`]});
  }
  if(kind===4){
    const sq=rand()<0.4;
    if(sq){ const a=rnd(3,25), P=4*a;
      return NQ({L, ans:a, unit:u, wrongs:[P/2, P-4, a*2, P], text:`היקף ריבוע הוא ${P} ${u}. מה אורך הצלע שלו?`,
        why:`בריבוע 4 צלעות שוות: ${P} ÷ 4 = ${a} ${u}.`, hint:"ההיקף מתחלק שווה ל־4 צלעות.", steps:[`${P} ÷ 4 = ${a}`,`אורך הצלע: ${a} ${u}`]}); }
    const a=rnd(5,30), b=rnd(2,a-1), P=2*(a+b);
    return NQ({L, ans:b, unit:u, wrongs:[P-a, P/2, (P-a)/2===b? P-2*a : Math.floor((P-a)/2), a], text:`היקף מלבן הוא ${P} ${u}. אורכו ${a} ${u}. מה רוחבו?`,
      why:`אורך + רוחב = חצי מההיקף: ${P} ÷ 2 = ${P/2}. הרוחב: ${P/2} − ${a} = ${b} ${u}.`, hint:"חצי היקף = צלע אחת של אורך + צלע אחת של רוחב.",
      steps:[`חצי היקף: ${P} ÷ 2 = ${P/2}`,`${P/2} − ${a} = ${b}`,`הרוחב: ${b} ${u}`]});
  }
  if(kind===5){
    const n=pick([3,5,6,8]), a=rnd(3,15), nm={3:"משולש שווה צלעות",5:"מחומש שכל צלעותיו שוות",6:"משושה שכל צלעותיו שוות",8:"מתומן שכל צלעותיו שוות"}[n];
    return NQ({L, ans:n*a, unit:u, wrongs:[(n-1)*a, (n+1)*a, 4*a, n+a], text:`ל${nm} אורך כל צלע ${a} ${u}. מה ההיקף שלו?`,
      why:`יש ${n} צלעות שוות: ${a} × ${n} = ${n*a} ${u}.`, hint:"כמה צלעות יש לצורה?", steps:[`מספר צלעות: ${n}`,`${a} × ${n} = ${n*a}`]});
  }
  /* kind 6: rectilinear shape — all sides known except two (compute missing) */
  const W=rnd(8,20), H=rnd(6,16), cw=rnd(Math.ceil(W*0.3),W-Math.ceil(W*0.3)), ch=rnd(Math.ceil(H*0.3),H-Math.ceil(H*0.3)), P=2*(W+H);
  const pts=[[0,0],[W-cw,0],[W-cw,ch],[W,ch],[W,H],[0,H]];
  return NQ({L, ans:P, unit:u, wrongs:[P-cw, P-ch, P-cw-ch, W*H], text:`מה ההיקף של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`, viz:svgPoly(pts,[W-cw,ch,cw,H-ch,W,H],[1]),
    why:`מחברים את כל 6 הצלעות: ${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H} = ${P} ${u}. (טריק: ההיקף שווה להיקף מלבן ${W} על ${H}.)`,
    hint:"סופרים את כל הצלעות מסביב — יש 6.", steps:[`${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H}`,`= ${P}`,`ההיקף: ${P} ${u}`]});
}

/* ===== g2 — שטח והיקף במשבצות ===== */
function genG2(L){
  const cols=8, rows=6, size=L===1? rnd(4,9) : L===2? rnd(7,14) : rnd(10,18);
  const set=randPoly(cols,rows,size); if(!set) return genG2(L);
  const P=polyPerim(set,cols), viz=svgCells(set,cols,rows);
  const kind = L===1? pick([1,1,2]) : L===2? pick([1,2,3]) : pick([2,3,3,4]);
  if(kind===1) return NQ({L, ans:size, unit:"משבצות", open:false, wrongs:[size+1,size-1,P,size+2], text:`מה השטח של הצורה הצבועה? (יחידת שטח = משבצת אחת)`, viz,
    why:`סופרים את המשבצות הצבועות: ${size} משבצות.`, hint:"סופרים שורה אחרי שורה ומסמנים.", steps:[`סופרים בכל שורה`,`ביחד: ${size}`]});
  if(kind===2) return NQ({L, ans:P, unit:"יחידות אורך", open:L===3? undefined:false, wrongs:[size, P+2, P-2, P+1], text:`מה ההיקף של הצורה הצבועה? (אורך צלע של משבצת = יחידת אורך אחת)`, viz,
    why:`סופרים את הקווים מסביב לצורה (לא בתוכה): ${P} יחידות.`, hint:"הולכים עם האצבע מסביב לצורה וסופרים כל צלע של משבצת.", steps:[`מתחילים בפינה ומסתובבים`,`סופרים כל צלע חיצונית`,`ההיקף: ${P}`]});
  if(kind===3){
    const cor=`שטח ${size}, היקף ${P}`;
    return Q(`מה השטח וההיקף של הצורה הצבועה? (משבצת = יחידת שטח, צלע משבצת = יחידת אורך)`, viz,
      makeOpts(cor,[`שטח ${P}, היקף ${size}`,`שטח ${size}, היקף ${P+2}`,`שטח ${size+1}, היקף ${P}`,`שטח ${size-1}, היקף ${P-2}`]),cor,
      `שטח = כמה משבצות בפנים: ${size}. היקף = כמה צלעות מסביב: ${P}.`,{val:size+"|"+P},"שטח — בפנים. היקף — מסביב.",[`שטח: ${size} משבצות`,`היקף: ${P} יחידות`]);
  }
  /* kind 4: compare two shapes */
  const set2=randPoly(cols,rows,size+pick([-2,-1,0,1,2])); if(!set2) return genG2(L);
  const s2=set2.size, P2=polyPerim(set2,cols), what=pick(["שטח","היקף"]);
  const v1=what==="שטח"? size:P, v2=what==="שטח"? s2:P2;
  const ans=v1>v2? "לצורה א׳" : v1<v2? "לצורה ב׳" : "שווה בשתיהן";
  return Q(`לאיזו צורה ${what} גדול יותר?`,`<div class="g2pair"><div><b>א׳</b>${viz}</div><div><b>ב׳</b>${svgCells(set2,cols,rows)}</div></div>`,
    ["לצורה א׳","לצורה ב׳","שווה בשתיהן"],ans,`${what} צורה א׳: ${v1}. ${what} צורה ב׳: ${v2}.`,{val:v1+"|"+v2},
    what==="שטח"? "סופרים משבצות בכל צורה." : "סופרים צלעות מסביב לכל צורה.",[`צורה א׳: ${v1}`,`צורה ב׳: ${v2}`,ans]);
}

/* ===== g3 — שטח מלבן וריבוע ===== */
function genG3(L){
  const u=pick(U_LEN), ua=U_AREA[u];
  const kind = L===1? pick([1,2,5]) : L===2? pick([1,2,3,4,5]) : pick([1,3,4,6,6]);
  if(kind===1){
    const a=rnd(3,L===1?15:25), b=rnd(2,L===1?12:a), A=a*b;
    if(a===b) return genG3(L);
    return NQ({L, ans:A, unit:ua, wrongs:[2*(a+b), a+b, A+a, A-b], text:`מה השטח של המלבן?`, viz:svgRect(a,b,`${a} ${u}`,`${b} ${u}`,{fill:"#c8e6c9"}),
      why:`שטח מלבן = אורך × רוחב: ${a} × ${b} = ${A} ${ua}. (כמו ${b} שורות של ${a} ריבועים.)`, hint:"שטח מלבן = אורך × רוחב. היחידה — יחידה ריבועית.",
      steps:[`אורך ${a}, רוחב ${b}`,`${a} × ${b} = ${A}`,`השטח: ${A} ${ua}`]});
  }
  if(kind===2){
    const a=rnd(2,15), A=a*a;
    return NQ({L, ans:A, unit:ua, wrongs:[4*a, 2*a, A+a, a+a+1], text:`מה השטח של ריבוע שאורך צלעו ${a} ${u}?`, viz:svgRect(a,a,`${a} ${u}`,null,{fill:"#c8e6c9",sq:true}),
      why:`שטח ריבוע = צלע × צלע: ${a} × ${a} = ${A} ${ua}.`, hint:"בריבוע האורך והרוחב שווים.", steps:[`${a} × ${a} = ${A}`,`השטח: ${A} ${ua}`]});
  }
  if(kind===3){
    const a=rnd(3,15), b=rnd(2,a-1), A=a*b;
    return NQ({L, ans:b, unit:u, wrongs:[A-a, A/2-a>0? A/2-a : A+a, b+1, a], text:`שטח של מלבן הוא ${A} ${ua}. אורכו ${a} ${u}. מה רוחבו?`,
      why:`אורך × רוחב = שטח, לכן רוחב = שטח ÷ אורך: ${A} ÷ ${a} = ${b} ${u}.`, hint:"איזה מספר כפול האורך נותן את השטח?",
      steps:[`${a} × □ = ${A}`,`${A} ÷ ${a} = ${b}`,`הרוחב: ${b} ${u}`]});
  }
  if(kind===4){
    const a=rnd(2,12), A=a*a;
    if(rand()<0.5) return NQ({L, ans:a, unit:u, wrongs:[A/2|0, (A/4|0)||a+2, a+1, a-1], text:`שטח של ריבוע הוא ${A} ${ua}. מה אורך הצלע שלו?`,
      why:`מחפשים מספר שכפול עצמו נותן ${A}: ${a} × ${a} = ${A}. אורך הצלע ${a} ${u}.`, hint:"איזה מספר כפול עצמו נותן את השטח?", steps:[`□ × □ = ${A}`,`${a} × ${a} = ${A}`]});
    return NQ({L, ans:A, unit:ua, wrongs:[4*a, 16*a, a*4*4, 2*a], text:`היקף של ריבוע הוא ${4*a} ${u}. מה השטח שלו?`,
      why:`קודם הצלע: ${4*a} ÷ 4 = ${a}. אחר כך השטח: ${a} × ${a} = ${A} ${ua}.`, hint:"קודם מוצאים את אורך הצלע מההיקף.", steps:[`צלע: ${4*a} ÷ 4 = ${a}`,`שטח: ${a} × ${a} = ${A}`]});
  }
  if(kind===5){
    const items=[["שטח של מחברת","סמ״ר"],["שטח של בול דואר","סמ״ר"],["שטח של כריכת ספר","סמ״ר"],["שטח של רצפת כיתה","מ״ר"],["שטח של מגרש כדורגל","מ״ר"],["שטח של קיר בחדר","מ״ר"],["שטח של כרטיס ברכה","סמ״ר"],["שטח של חצר בית הספר","מ״ר"],["אורך של עיפרון","ס״מ"],["אורך של מסדרון","מ׳"],["היקף של תמונה קטנה","ס״מ"],["היקף של מגרש","מ׳"]];
    const [what,cor]=pick(items);
    return Q(`באיזו יחידה הכי מתאים למדוד את ה${what}?`,"",shuffle(["סמ״ר","מ״ר","ס״מ","מ׳"]),cor,
      `${what.startsWith("שטח")? "שטח מודדים ביחידות ריבועיות" : "אורך והיקף מודדים ביחידות אורך"}: ${cor}. ${cor==="סמ״ר"||cor==="ס״מ"? "הדבר קטן — ס״מ." : "הדבר גדול — מטרים."}`,
      {val:cor},"שטח — סמ״ר או מ״ר. אורך והיקף — ס״מ או מ׳.",[what.startsWith("שטח")? "זה שטח — יחידה ריבועית" : "זה אורך — יחידת אורך",`גודל הדבר קובע: ${cor}`]);
  }
  /* kind 6: area & perimeter together */
  const a=rnd(3,12), b=rnd(2,a-1);
  const cor=`שטח ${a*b} ${ua}, היקף ${2*(a+b)} ${u}`;
  return Q(`מלבן שאורכו ${a} ${u} ורוחבו ${b} ${u}. מה השטח ומה ההיקף שלו?`,"",
    makeOpts(cor,[`שטח ${2*(a+b)} ${ua}, היקף ${a*b} ${u}`,`שטח ${a*b} ${ua}, היקף ${a+b} ${u}`,`שטח ${a+b} ${ua}, היקף ${2*(a+b)} ${u}`]),cor,
    `שטח = ${a} × ${b} = ${a*b} ${ua}. היקף = ${a} + ${b} + ${a} + ${b} = ${2*(a+b)} ${u}.`,{val:a*b+"|"+2*(a+b)},"שטח — כפל. היקף — חיבור כל הצלעות.",
    [`שטח: ${a} × ${b} = ${a*b}`,`היקף: 2 × (${a} + ${b}) = ${2*(a+b)}`]);
}

/* ===== g4 — צורות מורכבות ===== */
function genG4(L){
  const u=pick(U_LEN), ua=U_AREA[u];
  const kind = L===1? pick([1,2]) : L===2? pick([1,2,3]) : pick([2,3,4]);
  const W=rnd(6,L===1?12:20), H=rnd(5,L===1?10:16), cw=rnd(Math.ceil(W*0.3),W-Math.ceil(W*0.3)), ch=rnd(Math.ceil(H*0.3),H-Math.ceil(H*0.3));
  const pts=[[0,0],[W-cw,0],[W-cw,ch],[W,ch],[W,H],[0,H]];
  const A=W*H-cw*ch, P=2*(W+H);
  const labsAll=[W-cw,ch,cw,H-ch,W,H].map(v=>v);
  const labs = L===1? labsAll : [W-cw,ch,null,H-ch,W,H];
  if(kind===1 || kind===2){
    const area=kind===1;
    if(area) return NQ({L, ans:A, unit:ua, wrongs:[W*H, P, (W-cw)*H+cw*ch, W*H+cw*ch], text:`מה השטח של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`, viz:svgPoly(pts,labs,[1]),
      why:`מחלקים לשני מלבנים: ${W-cw} × ${H} = ${(W-cw)*H} וגם ${cw} × ${H-ch} = ${cw*(H-ch)}. ביחד: ${A} ${ua}. (או: מלבן שלם ${W} × ${H} = ${W*H} פחות החלק החסר ${cw} × ${ch} = ${cw*ch}.)`,
      hint:"מחלקים את הצורה לשני מלבנים בקו, ומחשבים שטח לכל אחד.",
      steps:[`מלבן א׳: ${W-cw} × ${H} = ${(W-cw)*H}`,`מלבן ב׳: ${cw} × ${H-ch} = ${cw*(H-ch)}`,`ביחד: ${(W-cw)*H} + ${cw*(H-ch)} = ${A}`]});
    return NQ({L, ans:P, unit:u, wrongs:[P-cw, P-ch, A, P-cw-ch], text:`מה ההיקף של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`, viz:svgPoly(pts,labs,[1]),
      why:`${L===1?"":`הצלע החסרה: ${W} − ${W-cw} = ${cw}. `}מחברים את כל 6 הצלעות: ${labsAll.join(" + ")} = ${P} ${u}.`,
      hint: L===1? "מחברים את כל 6 הצלעות." : "צלע חסרה? משווים לצלע שמולה: הצלע הארוכה = סכום הקצרות שמולה.",
      steps:[L===1? `הצלעות: ${labsAll.join(", ")}` : `הצלע החסרה: ${W} − ${W-cw} = ${cw}`,`${labsAll.join(" + ")} = ${P}`]});
  }
  if(kind===3){
    /* frame: rectangle with inner rectangle (pool in garden) */
    const iw=rnd(2,W-2), ih=rnd(2,H-2), Af=W*H-iw*ih;
    return NQ({L, ans:Af, unit:ua, wrongs:[W*H, iw*ih, W*H+iw*ih, 2*(W+H)], text:`בתוך מלבן שמידותיו ${W} ${u} על ${H} ${u} יש מלבן לבן שמידותיו ${iw} ${u} על ${ih} ${u}. מה השטח של החלק הצבוע?`,
      viz:`<svg viewBox="0 0 220 150" width="220" direction="ltr"><rect x="10" y="10" width="200" height="130" fill="#81c784" stroke="#2b7a5b" stroke-width="3"/><rect x="${110-iw/W*90}" y="${75-ih/H*55}" width="${iw/W*180}" height="${ih/H*110}" fill="#fff" stroke="#2b7a5b" stroke-width="2"/></svg>`,
      why:`השטח הגדול: ${W} × ${H} = ${W*H}. השטח הלבן: ${iw} × ${ih} = ${iw*ih}. החלק הצבוע: ${W*H} − ${iw*ih} = ${Af} ${ua}.`,
      hint:"שטח גדול פחות שטח החור.", steps:[`${W} × ${H} = ${W*H}`,`${iw} × ${ih} = ${iw*ih}`,`${W*H} − ${iw*ih} = ${Af}`]});
  }
  /* kind 4: two rectangles side by side forming one */
  const a=rnd(3,12), b=rnd(3,12), h=rnd(2,10);
  return NQ({L, ans:2*(a+b+h), unit:u, wrongs:[2*(a+h)+2*(b+h), 2*(a+b+h)+2*h, (a+b)*h, a+b+h], text:`מחברים שני מלבנים שגובהם ${h} ${u} — אחד ברוחב ${a} ${u} ואחד ברוחב ${b} ${u} — זה ליד זה, למלבן אחד. מה ההיקף של המלבן החדש?`,
    viz:svgRect(a+b,h,`${a} + ${b} ${u}`,`${h} ${u}`),
    why:`המלבן החדש: ${a+b} על ${h}. ההיקף: 2 × (${a+b} + ${h}) = ${2*(a+b+h)} ${u}. הצלע המשותפת כבר לא בהיקף!`,
    hint:"הצלע שבה המלבנים נוגעים נמצאת בפנים — היא לא חלק מההיקף.", steps:[`אורך חדש: ${a} + ${b} = ${a+b}`,`2 × (${a+b} + ${h}) = ${2*(a+b+h)}`]});
}

/* ===== g5 — הקשר בין שטח להיקף ===== */
function factorPairs(n){ const o=[]; for(let i=1;i*i<=n;i++) if(n%i===0) o.push([n/i,i]); return o; }
function genG5(L){
  const kind = L===1? pick([1,2]) : L===2? pick([1,2,3,4]) : pick([2,3,4,5,6]);
  if(kind===1){
    const s=rnd(6,16), a=rnd(1,s-1); let c; do{ c=rnd(1,s-1); }while(c===a||c===s-a);
    const A1=a*(s-a), A2=c*(s-c);
    const ans=A1>A2? "למלבן א׳" : A1<A2? "למלבן ב׳" : "השטחים שווים";
    return Q(`למלבן א׳ צלעות ${a} ו־${s-a} ס״מ. למלבן ב׳ צלעות ${c} ו־${s-c} ס״מ. לשניהם אותו היקף (${2*s} ס״מ). לאיזה מהם שטח גדול יותר?`,"",
      ["למלבן א׳","למלבן ב׳","השטחים שווים"],ans,`שטח א׳: ${a} × ${s-a} = ${A1} סמ״ר. שטח ב׳: ${c} × ${s-c} = ${A2} סמ״ר. אותו היקף — אבל לא בהכרח אותו שטח!`,
      {val:A1+"|"+A2},"מחשבים את שטח כל מלבן.",[`א׳: ${a} × ${s-a} = ${A1}`,`ב׳: ${c} × ${s-c} = ${A2}`,ans]);
  }
  if(kind===2){
    const A=pick([12,16,18,20,24,30,36,40,48]), pr=factorPairs(A).filter(p=>p[0]!==p[1]); if(pr.length<2) return genG5(L);
    const [p1,p2]=shuffle(pr).slice(0,2), P1=2*(p1[0]+p1[1]), P2=2*(p2[0]+p2[1]);
    const cor=P1>P2? "למלבן א׳" : "למלבן ב׳";
    return Q(`למלבן א׳ צלעות ${p1[0]} ו־${p1[1]} ס״מ, ולמלבן ב׳ צלעות ${p2[0]} ו־${p2[1]} ס״מ. לשניהם שטח ${A} סמ״ר. לאיזה מהם היקף גדול יותר?`,"",
      ["למלבן א׳","למלבן ב׳","ההיקפים שווים"],cor,`היקף א׳: 2 × (${p1[0]} + ${p1[1]}) = ${P1}. היקף ב׳: 2 × (${p2[0]} + ${p2[1]}) = ${P2}. מלבן "ארוך וצר" — היקף גדול יותר.`,
      {val:P1+"|"+P2},"מחשבים את היקף כל מלבן.",[`א׳: ${P1} ס״מ`,`ב׳: ${P2} ס״מ`,cor]);
  }
  if(kind===3){
    const a=rnd(2,9), b=rnd(2,9), k=pick([2,3]), both=rand()<0.4;
    const A=a*b, A2=both? A*k*k : A*k;
    return NQ({L, ans:A2, unit:"סמ״ר", open:false, wrongs:[both? A*k : A*k*k, A+k, A*2+k, A+A], text: both? `למלבן ${a} על ${b} ס״מ. מגדילים <b>גם את האורך וגם את הרוחב</b> פי ${k}. מה השטח החדש?` : `למלבן ${a} על ${b} ס״מ. מגדילים <b>רק את האורך</b> פי ${k}. מה השטח החדש?`,
      why: both? `המלבן החדש: ${a*k} על ${b*k}. השטח: ${a*k} × ${b*k} = ${A2} סמ״ר — פי ${k*k} מהשטח הקודם (${A}).` : `המלבן החדש: ${a*k} על ${b}. השטח: ${a*k} × ${b} = ${A2} סמ״ר — פי ${k} מהקודם (${A}).`,
      hint:"מחשבים את הצלעות החדשות ואז את השטח.", steps: both? [`צלעות חדשות: ${a*k}, ${b*k}`,`${a*k} × ${b*k} = ${A2}`] : [`צלעות חדשות: ${a*k}, ${b}`,`${a*k} × ${b} = ${A2}`]});
  }
  if(kind===4){
    const A=pick([6,8,10,12,14,15,16,18,20,21,24,28,30,32,36,40,42,45,48,50,60,64,72]), n=factorPairs(A).length;
    return NQ({L, ans:n, open:false, wrongs:[n+1, n-1>0? n-1 : n+2, n*2, n+2], text:`כמה מלבנים שונים, שאורכי הצלעות שלהם מספרים שלמים (בס״מ), יש בשטח ${A} סמ״ר? (ריבוע הוא גם מלבן; ${factorPairs(A)[0][0]} על ${factorPairs(A)[0][1]} ו־${factorPairs(A)[0][1]} על ${factorPairs(A)[0][0]} — אותו מלבן)`,
      why:`מחפשים זוגות שמכפלתם ${A}: ${factorPairs(A).map(p=>p[0]+" × "+p[1]).join(", ")}. יש ${n} מלבנים.`, hint:"מחפשים שני מספרים שמכפלתם היא השטח — באופן מסודר: 1, 2, 3...",
      steps:factorPairs(A).map(p=>`${p[0]} × ${p[1]} = ${A}`).concat([`ביחד: ${n}`])});
  }
  if(kind===5){
    const s=rnd(5,14), best=Math.floor(s/2)*Math.ceil(s/2);
    return NQ({L, ans:best, unit:"סמ״ר", wrongs:[(s-1)*1, Math.floor(s/2)*Math.ceil(s/2)-1, s*s, (Math.floor(s/2)-1)*(Math.ceil(s/2)+1)], text:`היקף מלבן הוא ${2*s} ס״מ, ואורכי הצלעות שלו מספרים שלמים. מה השטח <b>הגדול ביותר</b> שיכול להיות לו?`,
      why:`אורך + רוחב = ${s}. ככל שהצלעות קרובות יותר זו לזו — השטח גדול יותר: ${Math.ceil(s/2)} × ${Math.floor(s/2)} = ${best} סמ״ר.`,
      hint:"חצי היקף = אורך + רוחב. נסו זוגות — מתי השטח הכי גדול?", steps:[`אורך + רוחב = ${s}`,`הצלעות הכי קרובות: ${Math.ceil(s/2)} ו־${Math.floor(s/2)}`,`השטח: ${best}`]});
  }
  /* kind 6: true / false */
  const A=pick([12,18,20,24,30,36]), pr=factorPairs(A).filter(p=>p[0]!==p[1]), [p1,p2]=shuffle(pr).slice(0,2);
  if(!p2) return genG5(L);
  const st=pick([
    [`למלבן ${p1[0]} על ${p1[1]} ס״מ ולמלבן ${p2[0]} על ${p2[1]} ס״מ יש אותו שטח.`, true],
    [`למלבן ${p1[0]} על ${p1[1]} ס״מ ולמלבן ${p2[0]} על ${p2[1]} ס״מ יש אותו היקף.`, false],
    [`אם לשני מלבנים יש אותו שטח — יש להם גם אותו היקף.`, false],
    [`אם לשני מלבנים יש אותו היקף — יש להם גם אותו שטח.`, false],
    [`אם לשני ריבועים יש אותו היקף — יש להם גם אותו שטח.`, true]]);
  return Q(`נכון או לא נכון? ${st[0]}`,"",YESNO.slice(),st[1]?"נכון":"לא נכון",
    st[1]? `נכון. ${st[0].includes("ריבועים")? "לריבועים עם אותו היקף יש אותה צלע — ולכן אותו שטח." : `${p1[0]} × ${p1[1]} = ${A} וגם ${p2[0]} × ${p2[1]} = ${A}.`}` :
      `לא נכון. ${st[0].includes(" על ")? `ההיקפים: ${2*(p1[0]+p1[1])} ו־${2*(p2[0]+p2[1])} — שונים.` : `דוגמה: ${p1[0]} על ${p1[1]} ו־${p2[0]} על ${p2[1]} — אותו שטח (${A}), היקפים שונים (${2*(p1[0]+p1[1])} ו־${2*(p2[0]+p2[1])}).`}`,
    {val:st[1]?"t":"f"},"בודקים בדוגמה עם מספרים.",[`מחשבים שטח והיקף לשני המלבנים`,st[1]?"נכון":"לא נכון"]);
}

/* ================= WORD PROBLEMS ================= */
const TOWNS=["נווה הדקלים","כפר השושנים","גבעת הזית","רמת האלונים","עין התאנה","מצפה הים","נחל האורנים","קריית הגפן"];
function genW1(L){
  const t=L===1? pick([1,2,3,6]) : L===2? pick([1,2,3,4,5,6]) : pick([3,4,5,7,7]);
  const [c1,c2]=shuffle(TOWNS);
  if(t===1){ const a=rndNum(5,0.2), b=rndNum(5,0.2); if(a===b) return genW1(L); const big=Math.max(a,b), sm=Math.min(a,b);
    return NQ({L, ans:big-sm, unit:"תושבים", wrongs:[big+sm, noBorrowSub(big,sm), big-sm+1000, big-sm-100], text:`ביישוב ${c1} גרים ${fmtN(big)} תושבים, וביישוב ${c2} גרים ${fmtN(sm)} תושבים. בכמה תושבים יותר גרים ב${c1}?`,
      why:`"בכמה יותר" — חיסור: ${fmtN(big)} − ${fmtN(sm)} = ${fmtN(big-sm)} תושבים.`, hint:"״בכמה יותר״ — מחסרים את הקטן מהגדול.", steps:[`${fmtN(big)} − ${fmtN(sm)}`,`= ${fmtN(big-sm)}`]}); }
  if(t===2){ const a=rndNum(5,0.2), b=rndNum(L===1?4:5,0.2); if(a+b>1000000) return genW1(L);
    return NQ({L, ans:a+b, unit:"ש״ח", wrongs:[a-b>0?a-b:a+b+1000, noCarryAdd(a,b), a+b+100, a+b-1000], text:`במבצע התרמה נאספו ביום הראשון ${fmtN(a)} ש״ח, וביום השני ${fmtN(b)} ש״ח. כמה כסף נאסף בשני הימים ביחד?`,
      why:`"ביחד" — חיבור: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)} ש״ח.`, hint:"״ביחד״ — מחברים.", steps:[`${fmtN(a)} + ${fmtN(b)}`,`= ${fmtN(a+b)}`]}); }
  if(t===3){ const per=pick([10,100,1000]), n=rnd(12, per===1000? 900 : 999), ans=per*n; if(ans>1000000) return genW1(L);
    const it=pick([["בקופסה","מסמרים","קופסאות"],["בחבילה","דפים","חבילות"],["בשקית","חרוזים","שקיות"],["בארגז","בקבוקים","ארגזים"]]);
    return NQ({L, ans, unit:it[1], wrongs:[ans*10, ans/10, n+per, n*(per===10?100:10)], text:`${it[0]} יש ${fmtN(per)} ${it[1]}. כמה ${it[1]} יש ב־${fmtN(n)} ${it[2]}?`,
      why:`${fmtN(n)} × ${fmtN(per)} = ${fmtN(ans)} ${it[1]}.`, hint:`כופלים ב־${fmtN(per)} — מוסיפים אפסים.`, steps:[`${fmtN(n)} × ${fmtN(per)} = ${fmtN(ans)}`]}); }
  if(t===4){ const a=rndNum(6,0.3), b=rndNum(5,0.2), c=rndNum(5,0.2); const ans=a-b+c; if(a-b<=0||ans>1000000) return genW1(L);
    return NQ({L, ans, unit:"ספרים", wrongs:[a+b+c, a-b-c, a+b-c, ans+1000], text:`בספרייה העירונית היו ${fmtN(a)} ספרים. השנה הוציאו ${fmtN(b)} ספרים ישנים, וקנו ${fmtN(c)} ספרים חדשים. כמה ספרים יש עכשיו בספרייה?`,
      why:`קודם הוציאו: ${fmtN(a)} − ${fmtN(b)} = ${fmtN(a-b)}. אחר כך קנו: ${fmtN(a-b)} + ${fmtN(c)} = ${fmtN(ans)} ספרים.`, hint:"שני שלבים: קודם הוציאו (חיסור), ואחר כך קנו (חיבור).",
      steps:[`${fmtN(a)} − ${fmtN(b)} = ${fmtN(a-b)}`,`${fmtN(a-b)} + ${fmtN(c)} = ${fmtN(ans)}`]}); }
  if(t===5){ const total=rnd(30,99)*1000+rnd(0,9)*100, a=rndNum(5,0.3)%(total-1000)+500; const b=total-a; if(b<=0) return genW1(L);
    return NQ({L, ans:b, unit:"צופים", wrongs:[total+a, noBorrowSub(total,a), b+1000, b-100], text:`באצטדיון ${fmtN(total)} מקומות. למשחק נמכרו ${fmtN(a)} כרטיסים. כמה מקומות נשארו פנויים?`,
      why:`"נשארו" — חיסור: ${fmtN(total)} − ${fmtN(a)} = ${fmtN(b)} מקומות.`, hint:"מכל המקומות מורידים את מה שנמכר.", steps:[`${fmtN(total)} − ${fmtN(a)} = ${fmtN(b)}`]}); }
  if(t===6){ const n=rndNum(6,0.1), p=pick([3,4]), ans=roundTo(n,p);
    return NQ({L, ans, unit:"צופים", wrongs:[roundTo(n,p-1), Math.floor(n/P10[p])*P10[p]===ans? ans+P10[p] : ans-P10[p], roundTo(n,p+1)===ans? ans+P10[p+1] : roundTo(n,p+1), n], text:`בטקס צפו ${fmtN(n)} צופים. בעיתון כתבו את המספר מעוגל ${RND[p-1]}. מה כתבו?`,
      why:`הספרה הקובעת היא ${digitsOf(n)[p-1]}: ${digitsOf(n)[p-1]>=5?"מעגלים למעלה":"מעגלים למטה"} — ${fmtN(ans)}.`, hint:"מסתכלים על הספרה שמימין למקום שאליו מעגלים.", steps:[`הספרה הקובעת: ${digitsOf(n)[p-1]}`,`${fmtN(ans)}`]}); }
  /* t7: compare & difference with three amounts */
  const a=rndNum(6,0.2), b=rndNum(6,0.2), c=rndNum(6,0.2); const arr=[a,b,c]; if(new Set(arr).size<3) return genW1(L);
  const mx=Math.max(...arr), mn=Math.min(...arr);
  return NQ({L, ans:mx-mn, unit:"מבקרים", wrongs:[mx+mn, mx-arr.filter(v=>v!==mx&&v!==mn)[0], noBorrowSub(mx,mn), mx-mn+10000], text:`במוזיאון ביקרו בשנה הראשונה ${fmtN(a)} איש, בשנה השנייה ${fmtN(b)} ובשנה השלישית ${fmtN(c)}. מה ההפרש בין השנה שבה ביקרו הכי הרבה לשנה שבה ביקרו הכי מעט?`,
    why:`הכי הרבה: ${fmtN(mx)}. הכי מעט: ${fmtN(mn)}. ההפרש: ${fmtN(mx)} − ${fmtN(mn)} = ${fmtN(mx-mn)}.`, hint:"מוצאים את הגדול ביותר ואת הקטן ביותר, ומחסרים.",
    steps:[`הגדול: ${fmtN(mx)}`,`הקטן: ${fmtN(mn)}`,`${fmtN(mx)} − ${fmtN(mn)} = ${fmtN(mx-mn)}`]});
}
function genW2(L){
  const t=L===1? pick([1,2,3]) : L===2? pick([1,2,3,4,5]) : pick([3,4,5,6,7]);
  if(t===1){ const a=rnd(8,40), b=rnd(5,a-1), P=2*(a+b);
    return NQ({L, ans:P, unit:"מ׳", wrongs:[a*b, a+b, 2*a+b, P+a], text:`מקיפים בגדר גינה מלבנית שאורכה ${a} מ׳ ורוחבה ${b} מ׳. כמה מטרים של גדר צריך?`,
      why:`גדר מסביב = היקף: ${a} + ${b} + ${a} + ${b} = ${P} מ׳.`, hint:"גדר מסביב — זה היקף.", steps:[`היקף = 2 × (${a} + ${b})`,`= ${P} מ׳`]}); }
  if(t===2){ const a=rnd(3,9), b=rnd(2,a-1);
    return NQ({L, ans:a*b, unit:"מרצפות", wrongs:[2*(a+b), a+b, a*b+a, a*b-b], text:`רוצפים רצפה של חדר מלבני שאורכו ${a} מ׳ ורוחבו ${b} מ׳ במרצפות ריבועיות של 1 מ״ר. כמה מרצפות צריך?`,
      why:`מכסים את הרצפה = שטח: ${a} × ${b} = ${a*b} מ״ר, כלומר ${a*b} מרצפות.`, hint:"לכסות משטח — זה שטח.", steps:[`${a} × ${b} = ${a*b}`,`${a*b} מרצפות`]}); }
  if(t===3){ const a=rnd(10,40), b=rnd(8,a-1);
    return NQ({L, ans:2*(a+b), unit:"ס״מ", wrongs:[a*b, a+b, 2*a+b, 4*a], text:`מדביקים סרט קישוט מסביב לתמונה מלבנית שמידותיה ${a} ס״מ על ${b} ס״מ. כמה ס״מ של סרט צריך?`,
      why:`מסביב = היקף: 2 × (${a} + ${b}) = ${2*(a+b)} ס״מ.`, hint:"מסביב — היקף.", steps:[`${a} + ${b} + ${a} + ${b} = ${2*(a+b)}`]}); }
  if(t===4){ const a=rnd(20,60), b=rnd(10,a-1), r=rnd(2,5), P=2*(a+b);
    return NQ({L, ans:r*P, unit:"מ׳", wrongs:[P, r*a*b, r*(a+b), P+r], text:`התלמידים רצו ${r} סיבובים מסביב למגרש מלבני שאורכו ${a} מ׳ ורוחבו ${b} מ׳. כמה מטרים רצו?`,
      why:`סיבוב אחד = היקף: 2 × (${a} + ${b}) = ${P} מ׳. ${r} סיבובים: ${P} × ${r} = ${fmtN(r*P)} מ׳.`, hint:"קודם מחשבים סיבוב אחד (היקף), ואז כופלים במספר הסיבובים.",
      steps:[`היקף: ${P}`,`${P} × ${r} = ${fmtN(r*P)}`]}); }
  if(t===5){ const s=rnd(4,25), P=4*s;
    return NQ({L, ans:s, unit:"מ׳", wrongs:[P/2, P-4, s*s, s+4], text:`לגדר מסביב לחצר ריבועית השתמשו ב־${P} מ׳ של גדר. מה אורך כל צלע של החצר?`,
      why:`בריבוע 4 צלעות שוות: ${P} ÷ 4 = ${s} מ׳.`, hint:"הגדר = היקף. מחלקים ל־4 צלעות.", steps:[`${P} ÷ 4 = ${s}`]}); }
  if(t===6){ const a=rnd(3,8), b=rnd(2,a-1), pr=pick([20,30,40,50,25]);
    return NQ({L, ans:a*b*pr, unit:"ש״ח", wrongs:[2*(a+b)*pr, a*b+pr, (a+b)*pr, a*b*pr+pr], text:`שטיח מלבני מידותיו ${a} מ׳ על ${b} מ׳. כל מ״ר של שטיח עולה ${pr} ש״ח. כמה עולה השטיח?`,
      why:`השטח: ${a} × ${b} = ${a*b} מ״ר. המחיר: ${a*b} × ${pr} = ${fmtN(a*b*pr)} ש״ח.`, hint:"קודם השטח, ואחר כך כפול המחיר של מ״ר.", steps:[`שטח: ${a} × ${b} = ${a*b}`,`${a*b} × ${pr} = ${fmtN(a*b*pr)}`]}); }
  /* t7: area known, find fence */
  const b=rnd(3,12), a=rnd(b+1,20), A=a*b;
  return NQ({L, ans:2*(a+b), unit:"מ׳", wrongs:[A, a+b, 2*a, A/2], text:`שטח של לול מלבני הוא ${A} מ״ר, ואורכו ${a} מ׳. כמה מטרים של גדר צריך כדי להקיף אותו?`,
    why:`קודם הרוחב: ${A} ÷ ${a} = ${b} מ׳. אחר כך ההיקף: 2 × (${a} + ${b}) = ${2*(a+b)} מ׳.`, hint:"שני שלבים: מהשטח מוצאים את הרוחב, ואז מחשבים היקף.",
    steps:[`רוחב: ${A} ÷ ${a} = ${b}`,`היקף: 2 × (${a} + ${b}) = ${2*(a+b)}`]});
}

/* ================= TOPICS / PARTS ================= */
const TOPICS=[
 {id:"n1",part:0,emoji:"🔤",name:"קריאה וכתיבה של מספרים",desc:"ממילים לספרות ומספרות למילים, עד מיליון",gen:genN1,
  learn:[
   {t:"מחלקת האלפים",x:"במספר גדול שמים פסיק אחרי שלוש ספרות מימין. מה שמשמאל לפסיק — מספר האלפים. מה שמימין — שלוש ספרות: מאות, עשרות, יחידות.",e:"345,678 — קוראים: שלוש מאות ארבעים וחמישה אלף, שש מאות שבעים ושמונה."},
   {t:"אפסים שומרים מקום",x:"כשאין מאות, עשרות או יחידות — כותבים 0. אחרי הפסיק תמיד יש בדיוק שלוש ספרות.",e:"שלושים אלף וחמש = 30,005 (ולא 3,005 ולא 30,5)."}]},
 {id:"n2",part:0,emoji:"🏛️",name:"ערך המקום",desc:"יחידות, עשרות, מאות, אלפים, עשרות אלפים ומאות אלפים",gen:genN2,
  learn:[
   {t:"טבלת ערך המקום",x:"מימין לשמאל: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים. כל מקום שמאלה גדול פי 10.",e:"ב־473,215: הספרה 7 במקום עשרות האלפים, וערכה 70,000."},
   {t:"ספרה מול ערך",x:"ספרה היא רק הסימן (0–9). הערך תלוי במקום: אותה ספרה 5 שווה 5, או 50, או 500,000.",e:"כמה מאות שלמות יש ב־34,567? 345 (ולא רק 5)."}]},
 {id:"n3",part:0,emoji:"🧩",name:"פירוק והרכבה של מספרים",desc:"300,000 + 40,000 + 5 ופירוקים לא רגילים",gen:genN3,
  learn:[
   {t:"פירוק לפי מקומות",x:"כל ספרה שאינה 0 הופכת למחובר לפי המקום שלה.",e:"405,320 = 400,000 + 5,000 + 300 + 20."},
   {t:"הרכבה",x:"ממלאים טבלת ערך המקום. מקום שלא הוזכר — מקבל 0. ואפשר גם פירוק לא רגיל: 25 אלפים ו־34 מאות = 25,000 + 3,400 = 28,400.",e:"6 מאות אלפים ו־7 עשרות = 600,070."}]},
 {id:"n4",part:0,emoji:"⚖️",name:"השוואה וסידור מספרים",desc:"גדול, קטן, סידור, בונים מספר מספרות",gen:genN4,
  learn:[
   {t:"איך משווים?",x:"1) למספר עם יותר ספרות — ערך גדול יותר. 2) אם מספר הספרות שווה — משווים מהספרה השמאלית, ספרה אחרי ספרה, עד שיש הבדל.",e:"45,210 > 45,120 כי במקום המאות 2 > 1."},
   {t:"הסימנים",x:"הפה של הסימן פתוח לכיוון המספר הגדול. > ״גדול מ־״, < ״קטן מ־״.",e:"99,999 < 100,000."}]},
 {id:"n5",part:0,emoji:"📏",name:"ישר המספרים ועיגול",desc:"קפיצות שוות, עיגול לעשרות, מאות, אלפים",gen:genN5,
  learn:[
   {t:"ישר מספרים",x:"מחשבים כמה שווה קפיצה אחת: ההפרש בין שני מספרים ÷ מספר הקפיצות ביניהם. ואז סופרים קפיצות.",e:"בין 40,000 ל־50,000 יש 10 קפיצות — כל קפיצה 1,000."},
   {t:"עיגול",x:"מסתכלים על הספרה שמימין למקום שאליו מעגלים. 0–4 ← למטה, 5–9 ← למעלה.",e:"34,672 לאלף הקרוב: הספרה 6 ← למעלה ← 35,000."}]},
 {id:"n6",part:0,emoji:"➕",name:"חיבור וחיסור במספרים גדולים",desc:"בטור עם העברה ופריטה, עוקב וקודם",gen:genN6,
  learn:[
   {t:"חיבור בטור",x:"כותבים ספרה מתחת לספרה לפי המקום. מחברים מימין לשמאל, ומעבירים 1 כשיש 10 או יותר.",e:"64,280 + 9,750 = 74,030."},
   {t:"חיסור בטור",x:"מחסרים מימין לשמאל. כשהספרה למעלה קטנה — פורטים 1 מהמקום שמשמאל. בודקים בחיבור!",e:"300,000 − 45,678 = 254,322. בדיקה: 254,322 + 45,678 = 300,000."}]},
 {id:"n7",part:0,emoji:"✖️",name:"כפל וחילוק ב־10, 100, 1,000 וסדרות",desc:"מוסיפים ומורידים אפסים, ממשיכים סדרה",gen:genN7,
  learn:[
   {t:"כפל ב־10, 100, 1,000",x:"כופלים ב־10 ← מוסיפים אפס אחד. ב־100 ← שני אפסים. ב־1,000 ← שלושה אפסים. חילוק — מורידים אפסים.",e:"345 × 100 = 34,500. 45,000 ÷ 1,000 = 45."},
   {t:"סדרות",x:"מוצאים את ההפרש בין שני מספרים צמודים — זה הכלל. ממשיכים לפיו.",e:"45,200 ; 46,200 ; 47,200 ← הכלל: +1,000 ← הבא 48,200."}]},
 {id:"g1",part:1,emoji:"🔲",name:"היקף",desc:"מלבן, ריבוע, מצולעים, צלע חסרה",gen:genG1,
  learn:[
   {t:"מה זה היקף?",x:"היקף = האורך מסביב לצורה. מחברים את כל הצלעות. מודדים ביחידות אורך: ס״מ, מ׳.",e:"מלבן 8 על 5: 8 + 5 + 8 + 5 = 26 ס״מ."},
   {t:"ריבוע ומלבן",x:"ריבוע: צלע × 4. מלבן: 2 × (אורך + רוחב). ואם ההיקף ידוע — חצי היקף = אורך + רוחב.",e:"היקף מלבן 30, אורך 9 ← 30 ÷ 2 = 15 ← רוחב 15 − 9 = 6."}]},
 {id:"g2",part:1,emoji:"🟩",name:"שטח והיקף במשבצות",desc:"סופרים משבצות בפנים וצלעות מסביב",gen:genG2,
  learn:[
   {t:"שטח במשבצות",x:"שטח = כמה משבצות מכסות את הצורה. סופרים את המשבצות בפנים.",e:"צורה של 9 משבצות — שטחה 9 יחידות שטח."},
   {t:"היקף במשבצות",x:"היקף = כמה צלעות של משבצות יש מסביב לצורה. לא סופרים קווים בתוך הצורה!",e:"ריבוע של 2 על 2 משבצות: שטח 4, היקף 8."}]},
 {id:"g3",part:1,emoji:"📐",name:"שטח מלבן וריבוע",desc:"אורך × רוחב, סמ״ר ומ״ר, צלע חסרה",gen:genG3,
  learn:[
   {t:"שטח מלבן",x:"שטח = אורך × רוחב. היחידות ריבועיות: סמ״ר (סנטימטר רבוע), מ״ר (מטר רבוע).",e:"מלבן 8 ס״מ על 5 ס״מ: 8 × 5 = 40 סמ״ר."},
   {t:"צלע חסרה",x:"אם השטח והאורך ידועים — רוחב = שטח ÷ אורך. בריבוע: מחפשים מספר שכפול עצמו נותן את השטח.",e:"שטח 48, אורך 8 ← רוחב 6. ריבוע בשטח 49 ← צלע 7."}]},
 {id:"g4",part:1,emoji:"🧱",name:"שטח והיקף של צורות מורכבות",desc:"צורת L, מלבן עם חור, צלעות חסרות",gen:genG4,
  learn:[
   {t:"שטח של צורה מורכבת",x:"מחלקים את הצורה למלבנים ומחברים את השטחים. או: מלבן שלם פחות החלק החסר.",e:"צורת L: 4 × 10 + 6 × 3 = 40 + 18 = 58."},
   {t:"צלע חסרה בהיקף",x:"בצורה עם פינות ישרות: הצלע הארוכה שווה לסכום הצלעות הקצרות שמולה.",e:"למטה 12, למעלה 5 ו־□ ← □ = 12 − 5 = 7."}]},
 {id:"g5",part:1,emoji:"🔄",name:"הקשר בין שטח להיקף",desc:"אותו היקף — שטח שונה, הגדלת צלעות",gen:genG5,
  learn:[
   {t:"אותו היקף, שטח שונה",x:"לשני מלבנים יכול להיות אותו היקף ושטח שונה (ולהפך). המלבן ״הכי ריבועי״ — השטח הכי גדול.",e:"היקף 20: מלבן 9 על 1 ← שטח 9. מלבן 5 על 5 ← שטח 25."},
   {t:"הגדלת צלעות",x:"מגדילים רק צלע אחת פי 2 ← השטח פי 2. מגדילים את שתי הצלעות פי 2 ← השטח פי 4.",e:"3 על 4 = 12. 6 על 8 = 48 — פי 4."}]},
 {id:"w1",part:2,emoji:"📖",name:"בעיות מילוליות במספרים גדולים",desc:"תושבים, תרומות, ספרייה ואצטדיון",gen:genW1,
  learn:[
   {t:"המתכון לבעיה מילולית",x:"1) קוראים עד הסוף. 2) מה ידוע? מה שואלים? 3) כותבים תרגיל. 4) פותרים. 5) בודקים שהתשובה הגיונית וכותבים אותה במשפט.",e:"״ביחד״ ← חיבור. ״נשאר / בכמה יותר / ההפרש״ ← חיסור. ״בכל קופסה... בכמה קופסאות״ ← כפל."}]},
 {id:"w2",part:2,emoji:"🏡",name:"בעיות מילוליות בשטח והיקף",desc:"גדר, ריצוף, שטיח וסיבובים מסביב למגרש",gen:genW2,
  learn:[
   {t:"שטח או היקף?",x:"״מסביב, גדר, מסגרת, סרט, הקפה״ ← היקף. ״לכסות, לרצף, לצבוע, שטיח, דשא״ ← שטח.",e:"גדר לגינה 10 על 6 ← היקף 32 מ׳. דשא לגינה ← שטח 60 מ״ר."}]}
];
const TOPIC_BY_ID = {}; TOPICS.forEach(t=>TOPIC_BY_ID[t.id]=t);
const PARTS=[
 {emoji:"🔢",name:"חלק א׳ — מספרים עד מיליון",desc:"קריאה, ערך המקום, השוואה, עיגול, חיבור וחיסור"},
 {emoji:"📐",name:"חלק ב׳ — גאומטריה: שטח והיקף",desc:"מלבן, ריבוע, משבצות וצורות מורכבות"},
 {emoji:"📖",name:"חלק ג׳ — בעיות מילוליות",desc:"מספרים גדולים, שטח והיקף בחיים"}];

const TOPIC_HINTS = {
  n1:"קודם האלפים (לפני הפסיק), אחר כך שלוש ספרות אחרי הפסיק.",
  n2:"מימין: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים.",
  n3:"כל ספרה לפי המקום שלה. מקום ריק — 0.",
  n4:"יותר ספרות — גדול יותר. אחרת משווים משמאל.",
  n5:"קפיצה אחת = הפרש ÷ מספר קפיצות. בעיגול: 5 ומעלה — למעלה.",
  n6:"בטור, מימין לשמאל, עם העברה או פריטה.",
  n7:"כפל ב־10/100/1,000 — מוסיפים אפסים. חילוק — מורידים.",
  g1:"היקף = מחברים את כל הצלעות מסביב.",
  g2:"שטח — משבצות בפנים. היקף — צלעות מסביב.",
  g3:"שטח = אורך × רוחב.",
  g4:"מחלקים למלבנים, או מלבן שלם פחות החסר.",
  g5:"מחשבים שטח והיקף לכל מלבן ומשווים.",
  w1:"״ביחד״ — חיבור. ״נשאר / בכמה יותר״ — חיסור.",
  w2:"מסביב — היקף. לכסות — שטח."
};

const BANK_N=450;
/* ================= BANKS: BANK_N unique questions per topic ================= */
function buildBank(topic, seed){
  srand(seed);
  const items=[]; const seen=new Set();
  let attempts=0;
  while(items.length<BANK_N && attempts<150000){
    attempts++;
    const L=(items.length%3)+1;
    let q=null;
    try { q = topic.bankDraw ? topic.bankDraw(items.length) : topic.gen(L); } catch(e){ q=null; }
    if(!q || !Array.isArray(q.opts)) continue;
    if(q.open){ if(!(q.open.n>0&&q.open.d>0)) continue; } else { if(q.opts.length<2) continue; if(!q.opts.includes(q.ans)) continue; if(q.opts.some(o=>o!==q.ans && o.startsWith(q.ans) && /^׳+$/.test(o.slice(q.ans.length)))) continue; }
    const key=normKey(q);
    if(seen.has(key)) continue;
    seen.add(key);
    q.lvl=L; q.bankIdx=items.length;
    if(!q.steps || !q.steps.length) q.steps = q.why? [q.why] : [];
    if(!q.hint) q.hint = fixMath(TOPIC_HINTS[topic.id]||"חשבו צעד־צעד.");
    items.push(q);
  }
  return items;
}
