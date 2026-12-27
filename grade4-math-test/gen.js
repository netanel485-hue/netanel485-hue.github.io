"use strict";
/* language: shared/tr.js (Hebrew only when it is not loaded) */
const TR_=globalThis.TR||{L:h=>h,tr:h=>h,e:x=>x,num:String,and:a=>a.join(" "),cap:s=>s,cnt:(x,w)=>x+" "+w,collect(){},attach:q=>q,keep(){},stale:()=>false};
const tr=TR_.tr, tL=TR_.L, eO=TR_.e, _and=TR_.and, _cap=TR_.cap, _cnt=TR_.cnt;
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

/* ===== topic illustrations (grade 4: big numbers, area & perimeter) ===== */
function gTxt(t,x,y,sz,col){ return `<text x="${x}" y="${y}" font-size="${sz||18}" text-anchor="middle" fill="${col||"#1d3a2a"}" font-weight="800" direction="ltr" style="unicode-bidi:bidi-override">${t}</text>`; }
function gIll(body){ return SVG120 + STAGE + body + "</svg>"; }
function gGridIll(cells,col){ let s=""; for(let r=0;r<4;r++)for(let c=0;c<6;c++){ const on=cells.includes(r*6+c); s+=`<rect x="${18+c*14}" y="${18+r*14}" width="14" height="14" fill="${on?col:"#fff"}" stroke="#9db8a8" stroke-width="1"/>`; } return s; }
ILLUS.topics = {
  n1: gIll(gTxt("345,678",60,42,22,"#2b7a5b")+gTxt(tr("אבג","abc"),60,72,14,"#ff9f43")),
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
  return tr(`<div class="openbox" dir="ltr"><input class="oi oi-w oi-num" type="text" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="?" aria-label="התשובה"></div>`,`<div class="openbox" dir="ltr"><input class="oi oi-w oi-num" type="text" inputmode="numeric" maxlength="9" autocomplete="off" placeholder="?" aria-label="Answer"></div>`);
}
function readOpen(box){ return {w:box.querySelector(".oi-w").value.trim(), n:"", d:""}; }
function openJudge(q, inp){
  const raw=String(inp.w||"").replace(/[\s,]/g,"");
  if(raw==="") return {st:"empty", msg:tr("כתבו תשובה במשבצת 🙂",`Write your answer in the box 🙂`)};
  if(!/^\d+$/.test(raw)) return {st:"incomplete", msg:tr("כותבים רק ספרות (אפשר גם עם פסיק של אלפים, כמו 34,500).",`Use digits only (a thousands comma is fine, like 34,500).`)};
  return parseInt(raw,10)===q.open.n? {st:"ok"} : {st:"wrong"};
}
function selCorrect(q, s){ if(q.open) return !!s && openJudge(q,s).st==="ok"; return s===q.ans; }
function openStatusHTML(q, s){
  if(!s) return tr(`<div class="openans bad">לא ענית. 📌 התשובה הנכונה: ${q.ans}</div>`,`<div class="openans bad">No answer. 📌 The correct answer: ${eO(q.ans)}</div>`);
  const j=openJudge(q,s);
  if(j.st==="ok") return tr(`<div class="openans ok">✅ נכון! ${q.ans}</div>`,`<div class="openans ok">✅ Correct! ${eO(q.ans)}</div>`);
  if(j.st==="wrong") return tr(`<div class="openans bad">❌ לא מדויק. 📌 התשובה הנכונה: ${q.ans}</div>`,`<div class="openans bad">❌ Not quite. 📌 The correct answer: ${eO(q.ans)}</div>`);
  return tr(`<div class="openans bad">${j.msg||""} 📌 התשובה המצופה: ${q.ans}</div>`,`<div class="openans bad">${eO(j.msg||"")} 📌 The expected answer: ${eO(q.ans)}</div>`);
}
function R(n,d){ if(d===undefined) d=1; const g=gcd(n,d); return {n:n/g,d:d/g}; }

/* ================= GRADE 4 TOOLKIT ================= */
const NM=x=>`<span class="m">${fmtN(x)}</span>`;
const PL=[tr("יחידות",`ones`),tr("עשרות",`tens`),tr("מאות",`hundreds`),tr("אלפים",`thousands`),tr("עשרות אלפים",`ten thousands`),tr("מאות אלפים",`hundred thousands`)];
const PL1=[tr("יחידה",`one`),tr("עשרת",`ten`),tr("מאה",`hundred`),tr("אלף",`thousand`),tr("עשרת אלפים",`ten thousand`),tr("מאת אלפים",`hundred thousand`)];
const RND=[tr("לעשרת הקרובה",`to the nearest ten`),tr("למאה הקרובה",`to the nearest hundred`),tr("לאלף הקרוב",`to the nearest thousand`),tr("לעשרת האלפים הקרובה",`to the nearest ten thousand`),tr("למאת האלפים הקרובה",`to the nearest hundred thousand`)];
const P10=[1,10,100,1000,10000,100000,1000000];
function digitsOf(n){ return String(n).split("").reverse().map(Number); } /* [units, tens, ...] */
function sepList(arr){ return arr.map(x=>NM(x)).join(`<span class="sep">;</span> `); }
/* Hebrew number words (counting form): 1..1,000,000 */
const HF=["","אחת","שתיים","שלוש","ארבע","חמש","שש","שבע","שמונה","תשע","עשר","אחת־עשרה","שתים־עשרה","שלוש־עשרה","ארבע־עשרה","חמש־עשרה","שש־עשרה","שבע־עשרה","שמונה־עשרה","תשע־עשרה"];
const HM=["","אחד","שניים","שלושה","ארבעה","חמישה","שישה","שבעה","שמונה","תשעה","עשרה","אחד־עשר","שנים־עשר","שלושה־עשר","ארבעה־עשר","חמישה־עשר","שישה־עשר","שבעה־עשר","שמונה־עשר","תשעה־עשר"];
const HT=["","","עשרים","שלושים","ארבעים","חמישים","שישים","שבעים","שמונים","תשעים"];
const HH=["",tr("מאה",`hundred`),"מאתיים","שלוש מאות","ארבע מאות","חמש מאות","שש מאות","שבע מאות","שמונה מאות","תשע מאות"];
const HK=["","","","שלושת","ארבעת","חמשת","ששת","שבעת","שמונת","תשעת",tr("עשרת",`ten`)];
function hebParts(n, masc){
  const U=masc? HM:HF, out=[];
  const h=Math.floor(n/100), r=n%100;
  if(h) out.push(HH[h]);
  if(r>=20){ out.push(HT[Math.floor(r/10)]); if(r%10) out.push(U[r%10]); }
  else if(r) out.push(U[r]);
  return out;
}
function joinVav(parts){ if(parts.length<2) return parts.join(" "); return parts.slice(0,-1).join(" ")+" ו"+parts[parts.length-1]; }
function heb(n){ return tr(_heb(n),TR_.num(n)); }
function _heb(n){
  if(n===1000000) return "מיליון";
  const th=Math.floor(n/1000), r=n%1000, parts=[];
  if(th===1) parts.push(tr("אלף",`thousand`));
  else if(th===2) parts.push("אלפיים");
  else if(th>=3 && th<=10) parts.push(HK[th]+" אלפים");
  else if(th>10) parts.push(joinVav(hebParts(th,true))+" אלף");
  return joinVav(parts.concat(hebParts(r,false)));
}
/* number answer -> closed or open question */
function NQ(o){
  const L=o.L||2, unit=o.unit? " "+o.unit : "", unitE=o.unit? " "+eO(o.unit) : "";
  const _u=v=> o.unit? tr(NM(v)+unit, NM(v)+unitE) : NM(v);
  const open = o.open!==undefined? o.open : (L===3? rand()<0.5 : L===2? rand()<0.25 : false);
  const cor=_u(o.ans);
  const seen=new Set([o.ans]), ws=[];
  const addW=v=>{ if(Number.isInteger(v) && v>=0 && v<=99999999 && !seen.has(v)){ seen.add(v); ws.push(_u(v)); } };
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
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:tr(`כתבו בספרות: <b>${heb(n)}</b>`,`Write in digits: <b>${eO(heb(n))}</b>`),
      why:tr(`${heb(n)} = ${fmtN(n)}. כותבים את מחלקת האלפים, אחריה פסיק, ואחריו תמיד שלוש ספרות — גם אם חלקן אפסים.`,`${_cap(eO(heb(n)))} = ${fmtN(n)}. Write the thousands, then a comma, and after it always three digits, even if some of them are zeros.`),
      hint:tr("קודם כמה אלפים יש? אחרי הפסיק תמיד שלוש ספרות: מאות, עשרות, יחידות.",`First, how many thousands are there? After the comma there are always three digits: hundreds, tens, ones.`),
      steps:[tr(`כמה אלפים? ${fmtN(Math.floor(n/1000))}`,`How many thousands? ${fmtN(Math.floor(n/1000))}`),tr(`מה אחרי האלפים? ${String(n%1000).padStart(3,"0")} — שלוש ספרות, עם אפסים במקומות הריקים`,`What comes after the thousands? ${String(n%1000).padStart(3,"0")}: three digits, with zeros in the empty places`),tr(`התשובה: ${fmtN(n)}`,`The answer: ${fmtN(n)}`)]});
  }
  if(kind===2){
    /* במספר עגול (500,000) אין די טעויות של אפסים: מוסיפים טעויות של ערך המקום */
    const near=[n/10,n*10,n+P10[d-2],n+P10[d-3]].filter(v=>v>=1000 && v<=1000000 && v===Math.floor(v));
    const ws=[...new Set(zeroErrs(n).slice(0,3).concat(near))].filter(v=>v!==n).slice(0,3).map(heb);
    const cor=heb(n);
    return Q(tr(`איך קוראים את המספר ${NM(n)}?`,`How do you read the number ${NM(n)}?`),"",makeOpts(cor,ws),cor,
      tr(`קוראים קודם את מחלקת האלפים (${fmtN(Math.floor(n/1000))} אלף) ואחר כך את מה שאחרי הפסיק (${n%1000}). ${fmtN(n)} = ${cor}.`,`First read the thousands (${fmtN(Math.floor(n/1000))} thousand), then what comes after the comma (${n%1000}). ${fmtN(n)} = ${eO(cor)}.`),
      {val:String(n)},tr("מתחילים מהמספר שלפני הפסיק — זה מספר האלפים.",`Start with the number before the comma. That is how many thousands there are.`),
      [tr(`לפני הפסיק: ${fmtN(Math.floor(n/1000))} — כמה אלפים`,`Before the comma: ${fmtN(Math.floor(n/1000))} (how many thousands)`),tr(`אחרי הפסיק: ${String(n%1000).padStart(3,"0")}`,`After the comma: ${String(n%1000).padStart(3,"0")}`),tr(`קוראים: ${cor}`,`Read it: ${eO(cor)}`)]);
  }
  /* kind 3: how many digits / zeros */
  if(rand()<0.5){
    return NQ({L, ans:String(n).length, open:false, wrongs:[String(n).length-1,String(n).length+1,String(n).length+2], text:tr(`כמה ספרות יש במספר <b>${heb(n)}</b>?`,`How many digits are in the number <b>${eO(heb(n))}</b>?`),
      why:tr(`כשכותבים בספרות: ${fmtN(n)} — יש בו ${String(n).length} ספרות.`,`In digits: ${fmtN(n)}. It has ${String(n).length} digits.`), hint:tr("כתבו את המספר בספרות וספרו.",`Write the number in digits and count them.`),
      steps:[tr(`כותבים בספרות: ${fmtN(n)}`,`Write in digits: ${fmtN(n)}`),tr(`סופרים את הספרות (בלי הפסיק): ${String(n).length}`,`Count the digits (without the comma): ${String(n).length}`)]});
  }
  const z=(String(n).match(/0/g)||[]).length;
  if(z===0) return genN1(L);
  return NQ({L, ans:z, open:false, wrongs:[z+1,z+2,Math.max(0,z-1),z+3], text:tr(`כותבים בספרות את המספר <b>${heb(n)}</b>. כמה אפסים יהיו בו?`,`You write the number <b>${eO(heb(n))}</b> in digits. How many zeros will it have?`),
    why:tr(`בספרות: ${fmtN(n)}. יש בו ${z} אפסים.`,`In digits: ${fmtN(n)}. It has ${z} ${z===1?"zero":"zeros"}.`), hint:tr("כתבו את המספר בספרות — האפסים שומרים מקום ריק.",`Write the number in digits. The zeros hold the empty places.`),
    steps:[tr(`כותבים: ${fmtN(n)}`,`Write: ${fmtN(n)}`),tr(`סופרים אפסים: ${z}`,`Count the zeros: ${z}`)]});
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
    return NQ({L, ans:v, wrongs:[x, x*P10[p+1], p>0? x*P10[p-1]:x*1000, x*P10[Math.min(6,p+2)]], text:tr(`מה הערך של הספרה ${x} במספר ${NM(n)}?`,`What is the value of the digit ${x} in the number ${NM(n)}?`),
      why:tr(`הספרה ${x} נמצאת במקום ה${PL[p]}, לכן ערכה ${fmtN(x)} × ${fmtN(P10[p])} = ${fmtN(v)}.`,`The digit ${x} is in the ${eO(PL[p])} place, so its value is ${fmtN(x)} × ${fmtN(P10[p])} = ${fmtN(v)}.`),
      hint:tr("מוצאים באיזה מקום הספרה נמצאת: יחידות, עשרות, מאות, אלפים, עשרות אלפים או מאות אלפים.",`Find which place the digit is in: ones, tens, hundreds, thousands, ten thousands or hundred thousands.`),
      steps:[tr(`מחפשים את הספרה ${x} ב־${fmtN(n)}`,`Look for the digit ${x} in ${fmtN(n)}`),tr(`היא במקום ה${PL[p]}`,`It is in the ${eO(PL[p])} place`),tr(`הערך: ${x} ${PL[p]} = ${fmtN(v)}`,`The value: ${_cnt(x,PL[p])} = ${fmtN(v)}`)]});
  }
  if(kind===2){
    if(!pos.length) return genN2(L);
    const p=pick(pos), x=ds[p], cor=PL[p];
    const others=shuffle(PL.filter((_,i)=>i!==p && i<d)).slice(0,3);
    return Q(tr(`באיזה מקום נמצאת הספרה ${x} במספר ${NM(n)}?`,`In which place is the digit ${x} in the number ${NM(n)}?`),"",makeOpts(cor,others),cor,
      tr(`סופרים מימין לשמאל: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים. הספרה ${x} נמצאת במקום ה${cor}.`,`Count from right to left: ones, tens, hundreds, thousands, ten thousands, hundred thousands. The digit ${x} is in the ${eO(cor)} place.`),
      {val:String(p)},tr("מתחילים מהספרה הימנית — היא היחידות.",`Start with the digit on the right: it is the ones.`),
      [tr(`הספרה הימנית (${ds[0]}) היא היחידות`,`The digit on the right (${ds[0]}) is the ones`),tr(`ממשיכים שמאלה עד הספרה ${x}`,`Keep moving left until the digit ${x}`),tr(`היא במקום ה${cor}`,`It is in the ${eO(cor)} place`)]);
  }
  if(kind===3){
    const p=rnd(L===1?1:2, d-1), x=ds[p];
    return NQ({L, ans:x, wrongs:[ds[(p+1)%d],ds[(p+d-1)%d],x*P10[p],ds[(p+2)%d]], text:tr(`מהי ספרת ה${PL[p]} במספר ${NM(n)}?`,`What is the ${eO(PL[p])} digit in the number ${NM(n)}?`),
      why:tr(`במספר ${fmtN(n)}: ${ds.map((y,i)=>`${PL[i]}: ${y}`).reverse().join(", ")}. ספרת ה${PL[p]} היא ${x}.`,`In the number ${fmtN(n)}: ${ds.map((y,i)=>`${eO(PL[i])}: ${y}`).reverse().join(", ")}. The ${eO(PL[p])} digit is ${x}.`),
      hint:tr("כתבו את הספרות בטבלת ערך המקום.",`Write the digits in a place value chart.`),
      steps:[tr(`מסדרים בטבלה מימין: יחידות ${ds[0]}, עשרות ${ds[1]}, מאות ${ds[2]}...`,`Fill the chart from the right: ones ${ds[0]}, tens ${ds[1]}, hundreds ${ds[2]}...`),tr(`במקום ה${PL[p]} יש ${x}`,`In the ${eO(PL[p])} place there is ${x}`)]});
  }
  if(kind===4){
    const p=pick([2,3,4]), v=Math.floor(n/P10[p]);
    const name = p===2? tr("מאות",`hundreds`) : p===3? tr("אלפים",`thousands`) : tr("עשרות אלפים",`ten thousands`), shl = p===3? tr("שלמים",`whole`) : tr("שלמות",`whole`);
    return NQ({L, ans:v, wrongs:[ds[p], Math.floor(n/P10[p+1]), Math.floor(n/P10[p-1]), v+1], text:tr(`כמה ${name} <b>${shl}</b> יש במספר ${NM(n)}?`,`How many <b>whole</b> ${eO(name)} are in the number ${NM(n)}?`),
      why:tr(`מכסים את ${p===2?"שתי":"כל"} הספרות שמימין למקום ה${name}: ב־${fmtN(n)} יש ${fmtN(v)} ${name} ${shl}. (הספרה ${ds[p]} היא רק ספרת ה${name}.)`,`Cover ${p===2?"both":"all the"} digits to the right of the ${eO(name)} place: ${fmtN(n)} has ${fmtN(v)} whole ${eO(name)}. (The digit ${ds[p]} is only the ${eO(name)} digit.)`),
      hint:tr(`לוקחים את כל מה שנמצא משמאל למקום ה${name} — כולל אותו.`,`Take everything to the left of the ${eO(name)} place, including that place.`),
      steps:[tr(`מוחקים את ${p} הספרות הימניות`,`Erase the ${p} digits on the right`),tr(`נשאר: ${fmtN(v)}`,`What is left: ${fmtN(v)}`),tr(`יש ${fmtN(v)} ${name} ${shl}`,`There are ${fmtN(v)} whole ${eO(name)}`)]});
  }
  /* kind 5: same digit in two places — how many times bigger */
  const x=rnd(1,9), p1=rnd(2,5), p0=rnd(0,p1-1);
  let arr=digitsOf(n); arr[p1]=x; arr[p0]=x; if(arr[d-1]===0) arr[d-1]=x===1?2:1;
  const m=parseInt(arr.slice().reverse().join(""),10), k=P10[p1-p0];
  return NQ({L, ans:k, open:false, wrongs:[k/10||100,k*10,p1-p0,x], text:tr(`במספר ${NM(m)} מופיעה הספרה ${x} במקום ה${PL[p1]} ובמקום ה${PL[p0]}. פי כמה גדול ערכה במקום ה${PL[p1]}?`,`In the number ${NM(m)} the digit ${x} is in the ${eO(PL[p1])} place and in the ${eO(PL[p0])} place. How many times greater is its value in the ${eO(PL[p1])} place?`),
    why:tr(`במקום ה${PL[p1]} ערכה ${fmtN(x*P10[p1])}, ובמקום ה${PL[p0]} ערכה ${fmtN(x*P10[p0])}. ${fmtN(x*P10[p1])} ÷ ${fmtN(x*P10[p0])} = ${fmtN(k)}. כל צעד שמאלה — פי 10.`,`In the ${eO(PL[p1])} place its value is ${fmtN(x*P10[p1])}, and in the ${eO(PL[p0])} place its value is ${fmtN(x*P10[p0])}. ${fmtN(x*P10[p1])} ÷ ${fmtN(x*P10[p0])} = ${fmtN(k)}. Every step to the left is 10 times greater.`),
    hint:tr("כל מקום שמאלה בטבלה גדול פי 10.",`Each place to the left in the chart is 10 times greater.`),
    steps:[`${PL[p1]}: ${fmtN(x*P10[p1])}`,`${PL[p0]}: ${fmtN(x*P10[p0])}`,tr(`${p1-p0} צעדים — פי ${fmtN(k)}`,`${p1-p0} ${p1-p0===1?"step":"steps"}: ${fmtN(k)} times greater`)]});
}

/* ===== n3 — פירוק והרכבה ===== */
function expTerms(n){ return digitsOf(n).map((x,i)=>x*P10[i]).filter(v=>v>0).reverse(); }
function genN3(L){
  const n=rndNum(L===1?5:6, L===1?0.3:0.35), terms=expTerms(n), ds=digitsOf(n);
  const kind = L===1? pick([1,2,3]) : L===2? pick([1,2,3,4]) : pick([2,3,4,5,5]);
  if(kind===1){
    const t=shuffle(terms).length && L>1? shuffle(terms) : terms;
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:tr(`חברו: ${t.map(fmtN).join(" + ")} = ?`,`Add: ${t.map(fmtN).join(" + ")} = ?`),
      why:tr(`מסדרים לפי מקומות ומשלימים אפס במקומות הריקים: ${fmtN(n)}.`,`Arrange by place and fill the empty places with zeros: ${fmtN(n)}.`), hint:tr("כל מחובר הולך למקום שלו בטבלה. מקום בלי מחובר — מקבל 0.",`Every addend goes to its own place in the chart. A place with no addend gets 0.`),
      steps:[tr(`מסדרים מהגדול לקטן: ${terms.map(fmtN).join(" + ")}`,`Arrange from greatest to smallest: ${terms.map(fmtN).join(" + ")}`),tr(`ממלאים טבלה: ${ds.slice().reverse().join(" | ")}`,`Fill the chart: ${ds.slice().reverse().join(" | ")}`),tr(`המספר: ${fmtN(n)}`,`The number: ${fmtN(n)}`)]});
  }
  if(kind===2){
    if(ds.includes(1)) return genN3(L);
    const words=ds.map((x,i)=>x? tr(`${x} ${PL[i]}`,_cnt(x,PL[i])) : null).filter(Boolean).reverse();
    return NQ({L, ans:n, wrongs:zeroErrs(n), text:tr(`איזה מספר מורכב מ: ${joinVav(words.map(w=>w))}?`,`Which number is made of ${_and(words)}?`),
      why:tr(`ממלאים טבלת ערך המקום: ${ds.map((x,i)=>`${PL[i]} ${x}`).reverse().join(", ")}. המספר: ${fmtN(n)}.`,`Fill a place value chart: ${ds.map((x,i)=>`${eO(PL[i])} ${x}`).reverse().join(", ")}. The number: ${fmtN(n)}.`),
      hint:tr("מקום שלא הוזכר — כותבים בו 0.",`If a place is not mentioned, write 0 in it.`),
      steps:[tr(`ממלאים כל מקום שהוזכר`,`Fill in every place that was mentioned`),tr(`במקומות שלא הוזכרו — 0`,`Places that were not mentioned: 0`),tr(`המספר: ${fmtN(n)}`,`The number: ${fmtN(n)}`)]});
  }
  if(kind===3){
    if(terms.length<3) return genN3(L);
    const cor=terms.map(fmtN).join(" + ");
    const ws=[...new Set(zeroErrs(n).map(v=>expTerms(v).map(fmtN).join(" + ")))].filter(w=>w!==cor).slice(0,3);
    if(ws.length<3) return genN3(L);
    return Q(tr(`איזה פירוק מתאים למספר ${NM(n)}?`,`Which way of breaking up fits the number ${NM(n)}?`),"",makeOpts(`<span class="m">${cor}</span>`,ws.map(w=>`<span class="m">${w}</span>`)),`<span class="m">${cor}</span>`,
      tr(`כל ספרה שאינה 0 נותנת מחובר לפי המקום שלה: ${cor} = ${fmtN(n)}.`,`Every digit that is not 0 gives an addend according to its place: ${cor} = ${fmtN(n)}.`),{val:String(n)},tr("בודקים כל ספרה ובאיזה מקום היא.",`Check every digit and the place it is in.`),
      [tr(`ספרה ← ערך לפי המקום`,`Digit → value by place`),`${cor}`,tr(`בדיקה: הסכום הוא ${fmtN(n)}`,`Check: the sum is ${fmtN(n)}`)]);
  }
  if(kind===4){
    const idx=rnd(0,terms.length-1), miss=terms[idx];
    if(terms.length<3) return genN3(L);
    const shown=terms.map((v,i)=>i===idx?"□":fmtN(v)).join(" + ");
    return NQ({L, ans:miss, wrongs:[miss/10,miss*10,Math.round(miss/P10[String(miss).length-1]),miss+P10[String(miss).length-1]], text:tr(`השלימו: ${fmtN(n)} = ${shown}`,`Complete: ${fmtN(n)} = ${shown}`),
      why:tr(`בספרות ${fmtN(n)} חסר המחובר ${fmtN(miss)}.`,`In ${fmtN(n)} the missing addend is ${fmtN(miss)}.`), hint:tr("מה עוד לא מופיע בפירוק? באיזה מקום?",`What does not appear yet? In which place?`),
      steps:[tr(`מסמנים אילו מקומות כבר מופיעים`,`Mark which places already appear`),tr(`המקום החסר נותן ${fmtN(miss)}`,`The missing place gives ${fmtN(miss)}`)]});
  }
  /* kind 5: non-standard grouping (e.g. 25 thousands and 34 hundreds) */
  const a=rnd(11,95), b=rnd(11,99), c=pick([0,rnd(1,9)*10,rnd(11,99)]);
  const v=a*1000+b*100+c;
  const parts=[tr(`${a} אלפים`,`${a} thousands`),tr(`${b} מאות`,`${b} hundreds`)]; if(c) parts.push(c<10? tr(`${c} יחידות`,`${c} ${c===1?"one":"ones"}`) : tr(`${c} יחידות`,`${c} ${c===1?"one":"ones"}`));
  return NQ({L, ans:v, wrongs:[a*1000+b*10+c, a*10000+b*100+c, parseInt(""+a+b+String(c).padStart(c?2:0,"0"),10), a*1000+b+c], text:tr(`איזה מספר מורכב מ: ${joinVav(parts)}?`,`Which number is made of ${_and(parts)}?`),
    why:tr(`${a} אלפים = ${fmtN(a*1000)}, ${b} מאות = ${fmtN(b*100)}${c?`, ${c} יחידות = ${c}`:""}. ביחד: ${fmtN(v)}.`,`${a} thousands = ${fmtN(a*1000)}, ${b} hundreds = ${fmtN(b*100)}${c?`, ${c} ${c===1?"one":"ones"} = ${c}`:""}. Together: ${fmtN(v)}.`),
    hint:tr("מחשבים כל חלק לחוד, ואז מחברים.",`Calculate each part on its own, then add.`),
    steps:[`${a} × 1,000 = ${fmtN(a*1000)}`,`${b} × 100 = ${fmtN(b*100)}`,`${fmtN(a*1000)} + ${fmtN(b*100)}${c?" + "+c:""} = ${fmtN(v)}`]});
}

/* ===== n4 — השוואה וסידור ===== */
const GT=`<span class="m">&gt;</span>`, LTS=`<span class="m">&lt;</span>`, EQS=`<span class="m">=</span>`;
function cmpQ(a,b,aTxt,bTxt){
  const ans = a>b? GT : a<b? LTS : EQS, sym=a>b?"&gt;":a<b?"&lt;":"=";
  const q=Q(tr(`איזה סימן מתאים? ${aTxt||fmtN(a)} □ ${bTxt||fmtN(b)}`,`Which sign fits? ${aTxt||fmtN(a)} □ ${bTxt||fmtN(b)}`),"",shuffle([GT,LTS,EQS]),ans,
    tr(`${fmtN(a)} ${sym} ${fmtN(b)}. משווים קודם את מספר הספרות; אם שווה — משווים ספרה־ספרה משמאל.`,`${fmtN(a)} ${sym} ${fmtN(b)}. First compare the number of digits. If it is equal, compare digit by digit from the left.`),{val:a>b?">":a<b?"<":"="},
    tr("למספר עם יותר ספרות — ערך גדול יותר. אם מספר הספרות שווה, משווים משמאל.",`The number with more digits is greater. If they have the same number of digits, compare from the left.`),
    [tr(`סופרים ספרות: ${String(a).length} מול ${String(b).length}`,`Count the digits: ${String(a).length} and ${String(b).length}`),tr(`משווים מהספרה השמאלית`,`Compare from the leftmost digit`),`${fmtN(a)} ${sym} ${fmtN(b)}`]);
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
    if(kind===2) return Q(tr(`איזה מספר הוא ה${big?"גדול":"קטן"} ביותר?`,`Which number is the ${big?"greatest":"smallest"}?`),"",shuffle(arr.map(NM)),NM(ans),
      tr(`משווים ספרה־ספרה משמאל לימין. המספר ה${big?"גדול":"קטן"} ביותר: ${fmtN(ans)}.`,`Compare digit by digit from left to right. The ${big?"greatest":"smallest"} number: ${fmtN(ans)}.`),{val:String(ans)},tr("משווים קודם את הספרה השמאלית, ואם שווה — את הבאה.",`Compare the leftmost digit first, and if it is equal, the next one.`),
      [tr(`משווים את ספרות עשרות/מאות האלפים`,`Compare the ten thousands and hundred thousands digits`),tr(`ממשיכים ימינה עד שיש הבדל`,`Keep going right until there is a difference`),tr(`ה${big?"גדול":"קטן"} ביותר: ${fmtN(ans)}`,`The ${big?"greatest":"smallest"}: ${fmtN(ans)}`)]);
    const s=arr.slice().sort((x,y)=>x-y), k=rnd(1,2), shuffled=shuffle(arr);
    return Q(tr(`מסדרים את המספרים מהקטן לגדול: ${sepList(shuffled)}. איזה מספר יהיה <b>${k===1?"שני":"שלישי"}</b>?`,`Put the numbers in order from smallest to greatest: ${sepList(shuffled)}. Which number will be <b>${k===1?"second":"third"}</b>?`),"",shuffle(arr.map(NM)),NM(s[k]),
      tr(`הסדר מהקטן לגדול: ${s.map(fmtN).join(" ← ")}. במקום ה${k===1?"שני":"שלישי"}: ${fmtN(s[k])}.`,`From smallest to greatest: ${s.map(fmtN).join(" → ")}. In ${k===1?"second":"third"} place: ${fmtN(s[k])}.`),{val:String(s[k])},tr("מוצאים קודם את הקטן ביותר, אחר כך את הבא אחריו.",`First find the smallest, then the one after it.`),
      [tr(`הקטן ביותר: ${fmtN(s[0])}`,`The smallest: ${fmtN(s[0])}`),tr(`אחריו: ${fmtN(s[1])}`,`Next: ${fmtN(s[1])}`),tr(`ואחריו: ${fmtN(s[2])}`,`And next: ${fmtN(s[2])}`),tr(`התשובה: ${fmtN(s[k])}`,`The answer: ${fmtN(s[k])}`)]);
  }
  if(kind===4){
    const d=pick([4,5,6]), big=rand()<0.5;
    const ans = big? P10[d]-1 : P10[d-1];
    const name = big? tr("הגדול",`greatest`) : tr("הקטן",`smallest`);
    return NQ({L, ans, open:L===3? undefined:false, wrongs:[big? P10[d+1]-1 : P10[d], big? P10[d-1]-1 : P10[d-1]+1, big? P10[d] : P10[d-2]||1, big? ans-9 : P10[d]-1], text:tr(`מהו המספר ${name} ביותר בן ${d} ספרות?`,`What is the ${eO(name)} ${d}-digit number?`),
      why: big? tr(`הספרה הגדולה ביותר היא 9, לכן ${d} פעמים 9: ${fmtN(ans)}.`,`The greatest digit is 9, so write 9 in all ${d} places: ${fmtN(ans)}.`) : tr(`מתחילים ב־1 (אסור להתחיל ב־0) ואחריו אפסים: ${fmtN(ans)}.`,`Start with 1 (it can't start with 0) and add zeros: ${fmtN(ans)}.`),
      hint: big? tr("בכל מקום — הספרה הגדולה ביותר.",`The greatest digit in every place.`) : tr("הספרה הראשונה לא יכולה להיות 0.",`The first digit can't be 0.`),
      steps: big? [tr(`בכל מקום שמים 9`,`Put 9 in every place`),`${fmtN(ans)}`] : [tr(`בספרה השמאלית 1`,`1 as the leftmost digit`),tr(`בכל השאר 0`,`0 in all the others`),`${fmtN(ans)}`]});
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
    return NQ({L, ans, wrongs:wrongs.filter(v=>String(v).length===n).concat([ans+9,ans-9]), text:tr(`בונים מספר בן ${n} ספרות מהספרות ${dig.join(", ")} (כל ספרה פעם אחת). מהו המספר ה${big?"גדול":"קטן"} ביותר?`,`Build a ${n}-digit number from the digits ${dig.join(", ")} (use each digit once). What is the ${big?"greatest":"smallest"} number?`),
      why: big? tr(`מסדרים מהגדולה לקטנה: ${fmtN(ans)}.`,`Order them from greatest to smallest: ${fmtN(ans)}.`) : tr(`מסדרים מהקטנה לגדולה, אבל לא מתחילים ב־0: ${fmtN(ans)}.`,`Order them from smallest to greatest, but don't start with 0: ${fmtN(ans)}.`),
      hint: big? tr("הספרה הגדולה ביותר — במקום הכי שמאלי.",`The greatest digit goes in the leftmost place.`) : tr("הקטנה ביותר משמאל — אבל לא 0!",`The smallest goes on the left, but not 0!`),
      steps: big? [tr(`מסדרים: ${desc.join(", ")}`,`Order: ${desc.join(", ")}`),`${fmtN(ans)}`] : [tr(`מסדרים: ${asc.join(", ")}`,`Order: ${asc.join(", ")}`), asc[0]===0? tr(`0 לא יכול להיות ראשון — מחליפים אותו עם ${sm[0]}`,`0 can't be first, so swap it with ${sm[0]}`) : tr(`הקטנה ראשונה`,`The smallest goes first`),`${fmtN(ans)}`]});
  }
  /* kind 6: how many whole numbers between */
  const a=rndNum(rnd(5,6),0.3), gap=rnd(3,12), b=a+gap;
  return NQ({L, ans:gap-1, wrongs:[gap, gap+1, gap-2], text:tr(`כמה מספרים שלמים יש <b>בין</b> ${NM(a)} ל־${NM(b)}? (בלי שני המספרים עצמם)`,`How many whole numbers are <b>between</b> ${NM(a)} and ${NM(b)}? (not counting these two numbers)`),
    why:tr(`${fmtN(b)} − ${fmtN(a)} = ${gap}. בין שני המספרים (בלי הקצוות) יש ${gap} − 1 = ${gap-1} מספרים.`,`${fmtN(b)} − ${fmtN(a)} = ${gap}. Between the two numbers (not counting the ends) there are ${gap} − 1 = ${gap-1} numbers.`),
    hint:tr("אפשר לספור: המספר שאחרי הראשון, ועוד אחד... עד לפני האחרון.",`You can count: the number after the first one, then one more... until just before the last one.`),
    steps:[tr(`ההפרש: ${fmtN(b)} − ${fmtN(a)} = ${gap}`,`The difference: ${fmtN(b)} − ${fmtN(a)} = ${gap}`),tr(`בלי הקצוות: ${gap} − 1 = ${gap-1}`,`Without the ends: ${gap} − 1 = ${gap-1}`)]});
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
    return NQ({L, ans, wrongs:[ans+step, ans-step, start+k*step/10, start+k], text:tr(`איזה מספר מסומן בחץ על ישר המספרים?`,`Which number does the arrow on the number line show?`), viz:svgNumLine(start,step,k,L===3?[0,10]:[0,5,10]),
      why:tr(`בין ${fmtN(start)} ל־${fmtN(start+10*step)} יש 10 קפיצות שוות, כל קפיצה ${fmtN(step)}. החץ אחרי ${k} קפיצות: ${fmtN(start)} + ${k} × ${fmtN(step)} = ${fmtN(ans)}.`,`From ${fmtN(start)} to ${fmtN(start+10*step)} there are 10 equal jumps, each jump ${fmtN(step)}. The arrow is after ${k} ${k===1?"jump":"jumps"}: ${fmtN(start)} + ${k} × ${fmtN(step)} = ${fmtN(ans)}.`),
      hint:tr("מחשבים קודם כמה שווה קפיצה אחת: ההפרש בין שני מספרים ÷ מספר הקפיצות ביניהם.",`First find how much one jump is worth: the difference between two numbers ÷ the number of jumps between them.`),
      steps:[tr(`ההפרש: ${fmtN(start+10*step)} − ${fmtN(start)} = ${fmtN(10*step)}`,`The difference: ${fmtN(start+10*step)} − ${fmtN(start)} = ${fmtN(10*step)}`),tr(`10 קפיצות ← כל קפיצה ${fmtN(step)}`,`10 jumps → each jump is ${fmtN(step)}`),tr(`${k} קפיצות מ־${fmtN(start)}: ${fmtN(ans)}`,`${k} ${k===1?"jump":"jumps"} from ${fmtN(start)}: ${fmtN(ans)}`)]});
  }
  if(kind===2){
    const p = L===1? pick([1,2,3]) : pick([2,3,4,5]);
    const n = rndNum(Math.max(p+2, L===1?4:6), 0.15);
    const ans = roundTo(n,p);
    if(ans===0) return genN5(L);
    const down=Math.floor(n/P10[p])*P10[p], up=down+P10[p];
    return NQ({L, ans, wrongs:[ans===down? up:down, roundTo(n,p-1), roundTo(n,Math.min(5,p+1)), Math.floor(n/P10[p])], text:tr(`עגלו את ${NM(n)} ${RND[p-1]}.`,`Round ${NM(n)} ${eO(RND[p-1])}.`),
      why:tr(`${fmtN(n)} נמצא בין ${fmtN(down)} ל־${fmtN(up)}. הספרה שמימין למקום ה${PL[p]} היא ${digitsOf(n)[p-1]} — ${digitsOf(n)[p-1]>=5? "5 או יותר, מעגלים למעלה" : "פחות מ־5, מעגלים למטה"}: ${fmtN(ans)}.`,`${fmtN(n)} is between ${fmtN(down)} and ${fmtN(up)}. The digit to the right of the ${eO(PL[p])} place is ${digitsOf(n)[p-1]}: ${digitsOf(n)[p-1]>=5? "5 or more, so round up" : "less than 5, so round down"}: ${fmtN(ans)}.`),
      hint:tr("מסתכלים על הספרה שמימין למקום שאליו מעגלים: 5 ומעלה — למעלה, 4 ומטה — למטה.",`Look at the digit to the right of the place you are rounding to: 5 or more, round up; 4 or less, round down.`),
      steps:[tr(`בין ${fmtN(down)} ל־${fmtN(up)}`,`Between ${fmtN(down)} and ${fmtN(up)}`),tr(`הספרה הקובעת: ${digitsOf(n)[p-1]}`,`The digit that decides: ${digitsOf(n)[p-1]}`),tr(`התשובה: ${fmtN(ans)}`,`The answer: ${fmtN(ans)}`)]});
  }
  if(kind===3){
    const step=pick([1000,10000,100000]), a=rnd(1,8)*step*(step===100000?1:rnd(1,9)), b=a+step*2*rnd(1,4);
    if(b>1000000) return genN5(L);
    const ans=(a+b)/2;
    return NQ({L, ans, wrongs:[ans+step, ans-step, b-a, (b-a)/2], text:tr(`איזה מספר נמצא בדיוק באמצע בין ${NM(a)} ל־${NM(b)}?`,`Which number is exactly halfway between ${NM(a)} and ${NM(b)}?`),
      why:tr(`המרחק: ${fmtN(b)} − ${fmtN(a)} = ${fmtN(b-a)}. חצי מהמרחק: ${fmtN((b-a)/2)}. ${fmtN(a)} + ${fmtN((b-a)/2)} = ${fmtN(ans)}.`,`The distance: ${fmtN(b)} − ${fmtN(a)} = ${fmtN(b-a)}. Half of the distance: ${fmtN((b-a)/2)}. ${fmtN(a)} + ${fmtN((b-a)/2)} = ${fmtN(ans)}.`),
      hint:tr("מוצאים את המרחק בין המספרים, לוקחים חצי ממנו ומוסיפים למספר הקטן.",`Find the distance between the numbers, take half of it and add it to the smaller number.`),
      steps:[tr(`המרחק: ${fmtN(b-a)}`,`The distance: ${fmtN(b-a)}`),tr(`חצי: ${fmtN((b-a)/2)}`,`Half: ${fmtN((b-a)/2)}`),`${fmtN(a)} + ${fmtN((b-a)/2)} = ${fmtN(ans)}`]});
  }
  if(kind===4){
    const p=pick([3,4]), n=rndNum(6,0.1), lo=Math.floor(n/P10[p])*P10[p], hi=lo+P10[p];
    if(n===lo) return genN5(L);
    const cor=tr(`בין ${fmtN(lo)} ל־${fmtN(hi)}`,`between ${fmtN(lo)} and ${fmtN(hi)}`);
    const ws=[tr(`בין ${fmtN(lo-P10[p])} ל־${fmtN(lo)}`,`between ${fmtN(lo-P10[p])} and ${fmtN(lo)}`),tr(`בין ${fmtN(hi)} ל־${fmtN(hi+P10[p])}`,`between ${fmtN(hi)} and ${fmtN(hi+P10[p])}`),tr(`בין ${fmtN(Math.floor(n/P10[p+1])*P10[p+1])} ל־${fmtN(Math.floor(n/P10[p+1])*P10[p+1]+P10[p])}`,`between ${fmtN(Math.floor(n/P10[p+1])*P10[p+1])} and ${fmtN(Math.floor(n/P10[p+1])*P10[p+1]+P10[p])}`)];
    ws.push(tr(`בין ${fmtN(lo-2*P10[p])} ל־${fmtN(lo-P10[p])}`,`between ${fmtN(lo-2*P10[p])} and ${fmtN(lo-P10[p])}`));
    return Q(tr(`בין אילו ${p===3?"אלפים שלמים":"עשרות אלפים שלמות"} נמצא המספר ${NM(n)}?`,`Between which whole ${p===3?"thousands":"ten thousands"} is the number ${NM(n)}?`),"",makeOpts(cor,ws),cor,
      `${fmtN(lo)} < ${fmtN(n)} < ${fmtN(hi)}.`,{val:String(lo)},tr(`מאפסים את כל הספרות שמימין למקום ה${PL[p]} — זה הגבול התחתון.`,`Turn all the digits to the right of the ${eO(PL[p])} place into zeros. That is the lower end.`),
      [tr(`מאפסים מימין: ${fmtN(lo)}`,`Zeros on the right: ${fmtN(lo)}`),tr(`מוסיפים ${fmtN(P10[p])}: ${fmtN(hi)}`,`Add ${fmtN(P10[p])}: ${fmtN(hi)}`),cor]);
  }
  /* kind 5: rounding range — which number rounds to X */
  const p=pick([2,3]), X=rndNum(6,0.3); const target=roundTo(X,p);
  if(target===0) return genN5(L);
  const cor=target-P10[p]/2+rnd(0,P10[p]-1);
  const ws=[target-P10[p]/2-rnd(1,40), target+P10[p]/2+rnd(0,40), target+P10[p]+rnd(1,9)];
  return Q(tr(`איזה מספר מתעגל ל־${NM(target)} ${RND[p-1]}?`,`Which number rounds to ${NM(target)} ${eO(RND[p-1])}?`),"",makeOpts(NM(cor),ws.map(NM)),NM(cor),
    tr(`מספרים שמתעגלים ל־${fmtN(target)} ${RND[p-1]} הם מ־${fmtN(target-P10[p]/2)} עד ${fmtN(target+P10[p]/2-1)}. ${fmtN(cor)} נמצא בטווח.`,`The numbers that round to ${fmtN(target)} ${eO(RND[p-1])} go from ${fmtN(target-P10[p]/2)} to ${fmtN(target+P10[p]/2-1)}. ${fmtN(cor)} is in this range.`),
    {val:String(cor)},tr("מעגלים כל אחת מהאפשרויות ובודקים.",`Round each of the choices and check.`),
    [tr(`הטווח: ${fmtN(target-P10[p]/2)} עד ${fmtN(target+P10[p]/2-1)}`,`The range: ${fmtN(target-P10[p]/2)} to ${fmtN(target+P10[p]/2-1)}`),tr(`רק ${fmtN(cor)} בטווח`,`Only ${fmtN(cor)} is in the range`)]);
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
      why:tr(`מחברים בטור: יחידות עם יחידות, עשרות עם עשרות... וכשיש 10 או יותר — מעבירים 1 למקום הבא. ${fmtN(a)} + ${fmtN(b)} = ${fmtN(s)}.`,`Add in columns: ones with ones, tens with tens... and when there are 10 or more, carry 1 to the next place. ${fmtN(a)} + ${fmtN(b)} = ${fmtN(s)}.`),
      hint:tr("כותבים בטור, ספרה מתחת לספרה באותו מקום. לא לשכוח להעביר!",`Write in columns, each digit under the digit in the same place. Don't forget to carry!`),
      steps:[tr(`כותבים בטור לפי מקומות`,`Write in columns by place`),tr(`מחברים מימין לשמאל, עם העברה`,`Add from right to left, carrying when needed`),`${fmtN(a)} + ${fmtN(b)} = ${fmtN(s)}`]});
  }
  if(kind===2){
    let a=rndNum(L===1?4:L===2?5:6, L===3?0.45:0.15), b=rndNum(L===1?3:rnd(4,String(a).length),0.1);
    if(L===3 && rand()<0.5) a=pick([100000,200000,300000,500000,40000,60000,1000000,700000,10000]);
    if(b>=a) return genN6(L);
    const s=a-b;
    return NQ({L, ans:s, wrongs:[noBorrowSub(a,b), s+1000, s-10, s+100, s-1000], text:`${fmtN(a)} − ${fmtN(b)} = ?`,
      why:tr(`מחסרים בטור מימין לשמאל. כשהספרה למעלה קטנה — פורטים 1 מהמקום שמשמאל. ${fmtN(a)} − ${fmtN(b)} = ${fmtN(s)}. בדיקה: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}.`,`Subtract in columns from right to left. When the top digit is smaller, borrow 1 from the place on the left. ${fmtN(a)} − ${fmtN(b)} = ${fmtN(s)}. Check: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}.`),
      hint:tr("כשאי אפשר להחסיר — פורטים מהמקום שמשמאל. בדיקה: מחברים את התוצאה עם המחסר.",`When you can't subtract, borrow from the place on the left. To check: add the answer and the number you subtracted.`),
      steps:[tr(`כותבים בטור לפי מקומות`,`Write in columns by place`),tr(`מחסרים מימין לשמאל, עם פריטה`,`Subtract from right to left, borrowing when needed`),`${fmtN(a)} − ${fmtN(b)} = ${fmtN(s)}`,tr(`בדיקה: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}`,`Check: ${fmtN(s)} + ${fmtN(b)} = ${fmtN(a)}`)]});
  }
  if(kind===3){
    const p=rnd(1,L===1?3:4), k=rnd(2,L===1?5:9), n=rndNum(L===1?5:6,0.1), plus=rand()<0.5, v=k*P10[p];
    const ans=plus? n+v : n-v; if(ans<=0 || ans>1000000) return genN6(L);
    return NQ({L, ans, wrongs:[plus? n-v:n+v, plus? n+v*10 : n-v/10, plus? n+(p>1?v/10:v*10) : n-v*10, n+k], text: plus? tr(`הוסיפו ${k} ${PL[p]} למספר ${NM(n)}. מה התוצאה?`,`Add ${_cnt(k,PL[p])} to the number ${NM(n)}. What is the result?`) : tr(`הפחיתו ${k} ${PL[p]} מהמספר ${NM(n)}. מה התוצאה?`,`Subtract ${_cnt(k,PL[p])} from the number ${NM(n)}. What is the result?`),
      why:`${k} ${PL[p]} = ${fmtN(v)}. ${fmtN(n)} ${plus?"+":"−"} ${fmtN(v)} = ${fmtN(ans)}.`, hint:tr(`משנים את מקום ה${PL[p]} (ושמים לב להעברה או לפריטה).`,`Change the ${eO(PL[p])} place (and watch for carrying or borrowing).`),
      steps:[`${k} ${PL[p]} = ${fmtN(v)}`,`${fmtN(n)} ${plus?"+":"−"} ${fmtN(v)} = ${fmtN(ans)}`]});
  }
  if(kind===4){
    const nxt=rand()<0.5, z=rnd(2,5);
    const n = nxt? rnd(1,98)*P10[z]-1 : rnd(1,99)*P10[z];
    if(n<=0 || n>=1000000) return genN6(L);
    const ans=nxt? n+1 : n-1;
    return NQ({L, ans, wrongs:nxt? [n+10, ans+P10[z], n-1, (Math.floor(n/10)+1)*10+9] : [n-10, n+1, ans-P10[z-1]+1, n-P10[z]], text:tr(`מהו המספר ה${nxt?"עוקב":"קודם"} ל־${NM(n)}?`,`What number comes just ${nxt?"after":"before"} ${NM(n)}?`),
      why: nxt? tr(`העוקב = המספר + 1: ${fmtN(n)} + 1 = ${fmtN(ans)}.`,`The number after = the number + 1: ${fmtN(n)} + 1 = ${fmtN(ans)}.`) : tr(`הקודם = המספר − 1: ${fmtN(n)} − 1 = ${fmtN(ans)}.`,`The number before = the number − 1: ${fmtN(n)} − 1 = ${fmtN(ans)}.`),
      hint: nxt? tr("עוקב = פלוס 1.",`After = plus 1.`) : tr("קודם = מינוס 1.",`Before = minus 1.`),
      steps:[nxt? `${fmtN(n)} + 1` : `${fmtN(n)} − 1`,`= ${fmtN(ans)}`]});
  }
  if(kind===5){
    const a=rndNum(rnd(4,5),0.1), s=a+rndNum(rnd(4,5),0.1), add=rand()<0.5;
    if(s>999999) return genN6(L);
    const ans = add? s-a : a;
    const text = add? tr(`השלימו: ${fmtN(a)} + □ = ${fmtN(s)}`,`Complete: ${fmtN(a)} + □ = ${fmtN(s)}`) : tr(`השלימו: □ + ${fmtN(s-a)} = ${fmtN(s)}`,`Complete: □ + ${fmtN(s-a)} = ${fmtN(s)}`);
    return NQ({L, ans, wrongs:[s+(add?a:s-a), noBorrowSub(s,add?a:s-a), ans+1000, ans-10], text,
      why:tr(`את המחובר החסר מוצאים בחיסור: ${fmtN(s)} − ${fmtN(add?a:s-a)} = ${fmtN(ans)}.`,`Find the missing addend by subtracting: ${fmtN(s)} − ${fmtN(add?a:s-a)} = ${fmtN(ans)}.`), hint:tr("חסר מחובר? מחסרים מהסכום את המחובר הידוע.",`Is an addend missing? Subtract the addend you know from the sum.`),
      steps:[`${fmtN(s)} − ${fmtN(add?a:s-a)} = ${fmtN(ans)}`,tr(`בדיקה: ${fmtN(ans)} + ${fmtN(add?a:s-a)} = ${fmtN(s)}`,`Check: ${fmtN(ans)} + ${fmtN(add?a:s-a)} = ${fmtN(s)}`)]});
  }
  /* kind 6: three numbers / mixed */
  const a=rndNum(5,0.1), b=rndNum(4,0.1), c=rndNum(4,0.1); const ans=a+b-c; if(ans<=0) return genN6(L);
  return NQ({L, ans, wrongs:[a-b+c, a+b+c, a-b-c, ans+1000], text:`${fmtN(a)} + ${fmtN(b)} − ${fmtN(c)} = ?`,
    why:tr(`מחשבים משמאל לימין: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}, ואחר כך ${fmtN(a+b)} − ${fmtN(c)} = ${fmtN(ans)}.`,`Calculate from left to right: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)}, and then ${fmtN(a+b)} − ${fmtN(c)} = ${fmtN(ans)}.`), hint:tr("חיבור וחיסור — לפי הסדר, משמאל לימין.",`Addition and subtraction go in order, from left to right.`),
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
      why:tr(`כפל ב־${ZN[m]} מוסיף ${z} ${z===1?"אפס":"אפסים"} מימין: ${fmtN(n)} × ${ZN[m]} = ${fmtN(ans)}. כל ספרה זזה ${z} ${z===1?"מקום":"מקומות"} שמאלה.`,`Multiplying by ${ZN[m]} adds ${z} ${z===1?"zero":"zeros"} on the right: ${fmtN(n)} × ${ZN[m]} = ${fmtN(ans)}. Every digit moves ${z} ${z===1?"place":"places"} to the left.`),
      hint:tr(`כמה אפסים יש ב־${ZN[m]}? כל כך הרבה אפסים מוסיפים.`,`How many zeros does ${ZN[m]} have? That is how many zeros you add.`), steps:[tr(`ב־${ZN[m]} יש ${z} ${z===1?"אפס":"אפסים"}`,`${ZN[m]} has ${z} ${z===1?"zero":"zeros"}`),tr(`מוסיפים אותם: ${fmtN(ans)}`,`Add them: ${fmtN(ans)}`)]});
  }
  if(kind===2){
    const r = L===1? rnd(2,99) : rnd(11,9999); const n=r*m; if(n>1000000) return genN7(L);
    return NQ({L, ans:r, wrongs:[r*10, Math.max(1,Math.floor(r/10)), n/(m===10?100:10), n-m], text:`${fmtN(n)} ÷ ${ZN[m]} = ?`,
      why:tr(`חילוק ב־${ZN[m]} מוריד ${z} ${z===1?"אפס":"אפסים"} מימין: ${fmtN(n)} ÷ ${ZN[m]} = ${fmtN(r)}. בדיקה: ${fmtN(r)} × ${ZN[m]} = ${fmtN(n)}.`,`Dividing by ${ZN[m]} removes ${z} ${z===1?"zero":"zeros"} from the right: ${fmtN(n)} ÷ ${ZN[m]} = ${fmtN(r)}. Check: ${fmtN(r)} × ${ZN[m]} = ${fmtN(n)}.`),
      hint:tr(`מוחקים ${z} ${z===1?"אפס":"אפסים"} מהסוף.`,`Remove ${z} ${z===1?"zero":"zeros"} from the end.`), steps:[tr(`מוחקים ${z} ${z===1?"אפס":"אפסים"}`,`Remove ${z} ${z===1?"zero":"zeros"}`),`${fmtN(r)}`]});
  }
  if(kind===3){
    const r=rnd(12,999), ans=r*m; if(ans>1000000) return genN7(L);
    const left=rand()<0.5;
    return NQ({L, ans:left? r : m, wrongs:left? [r*10, Math.floor(r/10)||1, ans/10, ans] : [m*10, m/10||1000, r, ans/m*10], text: left? tr(`השלימו: □ × ${ZN[m]} = ${fmtN(ans)}`,`Complete: □ × ${ZN[m]} = ${fmtN(ans)}`) : tr(`השלימו: ${fmtN(r)} × □ = ${fmtN(ans)}`,`Complete: ${fmtN(r)} × □ = ${fmtN(ans)}`),
      why: left? tr(`מחלקים: ${fmtN(ans)} ÷ ${ZN[m]} = ${fmtN(r)}.`,`Divide: ${fmtN(ans)} ÷ ${ZN[m]} = ${fmtN(r)}.`) : tr(`ל־${fmtN(r)} נוספו ${z} ${z===1?"אפס":"אפסים"} — לכן כפלו ב־${ZN[m]}.`,`${fmtN(r)} got ${z} more ${z===1?"zero":"zeros"}, so it was multiplied by ${ZN[m]}.`),
      hint:tr("בודקים כמה אפסים נוספו (או ירדו).",`Check how many zeros were added (or removed).`), steps: left? [`${fmtN(ans)} ÷ ${ZN[m]} = ${fmtN(r)}`] : [tr(`ספרו אפסים: נוספו ${z}`,`Count the zeros: ${z} added`),`□ = ${ZN[m]}`]});
  }
  if(kind===4){
    const unit=pick([[100,tr("מאות",`hundreds`)],[1000,tr("אלפים",`thousands`)],[10,tr("עשרות",`tens`)]]);
    const k=rnd(12, unit[0]===1000? 999 : 4999), v=k*unit[0]; if(v>1000000) return genN7(L);
    if(rand()<0.5) return NQ({L, ans:v, wrongs:[k*unit[0]*10, k*unit[0]/10, k+unit[0], k*(unit[0]===10?100:10)], text:tr(`${fmtN(k)} ${unit[1]} הם המספר:`,`${fmtN(k)} ${eO(unit[1])} make the number:`),
      why:`${fmtN(k)} ${unit[1]} = ${fmtN(k)} × ${fmtN(unit[0])} = ${fmtN(v)}.`, hint:tr(`${unit[1]} — כופלים ב־${fmtN(unit[0])}.`,`${_cap(eO(unit[1]))}: multiply by ${fmtN(unit[0])}.`), steps:[`${fmtN(k)} × ${fmtN(unit[0])} = ${fmtN(v)}`]});
    return NQ({L, ans:k, wrongs:[k*10, Math.floor(k/10)||2, v, k+1], text:tr(`כמה ${unit[1]} יש במספר ${NM(v)}?`,`How many ${eO(unit[1])} are in the number ${NM(v)}?`),
      why:tr(`${fmtN(v)} ÷ ${fmtN(unit[0])} = ${fmtN(k)}. כלומר ${fmtN(v)} = ${fmtN(k)} ${unit[1]}.`,`${fmtN(v)} ÷ ${fmtN(unit[0])} = ${fmtN(k)}. So ${fmtN(v)} = ${fmtN(k)} ${eO(unit[1])}.`), hint:tr(`מחלקים ב־${fmtN(unit[0])}.`,`Divide by ${fmtN(unit[0])}.`), steps:[`${fmtN(v)} ÷ ${fmtN(unit[0])} = ${fmtN(k)}`]});
  }
  if(kind===5){
    const step=pick(L===1? [10,100,1000] : [100,1000,10000,500,2500,5000,100000]), up=rand()<0.6;
    const start=rndNum(L===1?4:rnd(5,6),0.3), seq=[0,1,2,3].map(i=>start+(up?1:-1)*i*step);
    if(seq.some(v=>v<=0||v>1000000)) return genN7(L);
    const ans=start+(up?1:-1)*4*step;
    if(ans<=0||ans>1000000) return genN7(L);
    return NQ({L, ans, wrongs:[ans+(up?1:-1)*step, seq[3]+(up?1:-1)*step/10, seq[3]+(up?1:-1)*step*10, seq[3]], text:tr(`מהו המספר הבא בסדרה? ${sepList(seq)}<span class="sep">;</span> □`,`What is the next number in the sequence? ${sepList(seq)}<span class="sep">;</span> □`),
      why:tr(`בכל צעד ${up?"מוסיפים":"מפחיתים"} ${fmtN(step)}. ${fmtN(seq[3])} ${up?"+":"−"} ${fmtN(step)} = ${fmtN(ans)}.`,`At every step ${up?"add":"subtract"} ${fmtN(step)}. ${fmtN(seq[3])} ${up?"+":"−"} ${fmtN(step)} = ${fmtN(ans)}.`), hint:tr("מה ההפרש בין כל שני מספרים צמודים?",`What is the difference between every two numbers next to each other?`),
      steps:[tr(`ההפרש בין שני מספרים צמודים: ${fmtN(step)}`,`The difference between two numbers next to each other: ${fmtN(step)}`),tr(`הכלל: ${up?"מוסיפים":"מפחיתים"} ${fmtN(step)}`,`The rule: ${up?"add":"subtract"} ${fmtN(step)}`),`${fmtN(seq[3])} ${up?"+":"−"} ${fmtN(step)} = ${fmtN(ans)}`]});
  }
  /* kind 6: times 10 changes place */
  const n=rndNum(4,0.1), mm=pick([10,100]); const ans=n*mm;
  return NQ({L, ans:mm, open:false, wrongs:[mm*10, mm===10?100:10, 2], text:tr(`המספר ${NM(ans)} גדול פי כמה מהמספר ${NM(n)}?`,`How many times greater is ${NM(ans)} than ${NM(n)}?`),
    why:tr(`${fmtN(n)} × ${mm} = ${fmtN(ans)}, לכן הוא גדול פי ${mm}.`,`${fmtN(n)} × ${mm} = ${fmtN(ans)}, so it is ${mm} times greater.`), hint:tr("כמה אפסים נוספו בסוף?",`How many zeros were added at the end?`), steps:[`${fmtN(ans)} ÷ ${fmtN(n)} = ${mm}`]});
}

/* ================= GEOMETRY ================= */
const U_LEN=[tr("ס״מ",`cm`),tr("מ׳",`m`)], U_AREA={[tr("ס״מ",`cm`)]:tr("סמ״ר",`square cm`),[tr("מ׳",`m`)]:tr("מ״ר",`square m`)}, UN={[tr("ס״מ",`cm`)]:tr("סנטימטרים",`centimeters`),[tr("מ׳",`m`)]:tr("מטרים",`meters`)};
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
    return NQ({L, ans:P, unit:u, wrongs:[a*b, a+b, 2*a+b, a+2*b], text:tr(`מה ההיקף של המלבן?`,`What is the perimeter of the rectangle?`), viz:svgRect(a,b,`${a} ${u}`,`${b} ${u}`),
      why:tr(`היקף = סכום כל הצלעות. במלבן יש שתי צלעות של ${a} ושתיים של ${b}: ${a} + ${b} + ${a} + ${b} = ${P} ${u}.`,`Perimeter = the sum of all the sides. A rectangle has two sides of ${a} and two of ${b}: ${a} + ${b} + ${a} + ${b} = ${P} ${eO(u)}.`),
      hint:tr("היקף = הדרך מסביב לצורה. מחברים את כל ארבע הצלעות.",`Perimeter = the way around the shape. Add all four sides.`),
      steps:[tr(`צלעות המלבן: ${a}, ${b}, ${a}, ${b}`,`The sides of the rectangle: ${a}, ${b}, ${a}, ${b}`),`${a} + ${b} + ${a} + ${b} = ${P}`,tr(`ההיקף: ${P} ${u}`,`The perimeter: ${P} ${eO(u)}`)]});
  }
  if(kind===2){
    const a=rnd(2,15), P=4*a;
    return NQ({L, ans:P, unit:u, wrongs:[a*a, 2*a, a+4, 3*a], text:tr(`מה ההיקף של הריבוע?`,`What is the perimeter of the square?`), viz:svgRect(a,a,`${a} ${u}`,null,{sq:true}),
      why:tr(`בריבוע ארבע צלעות שוות: ${a} × 4 = ${P} ${u}.`,`A square has four equal sides: ${a} × 4 = ${P} ${eO(u)}.`), hint:tr("בריבוע כל הצלעות שוות.",`All the sides of a square are equal.`),
      steps:[tr(`4 צלעות של ${a}`,`4 sides of ${a}`),`${a} × 4 = ${P}`,tr(`ההיקף: ${P} ${u}`,`The perimeter: ${P} ${eO(u)}`)]});
  }
  if(kind===3){
    const n=pick([3,4,5,6]); const sides=Array.from({length:n},()=>rnd(2,L===1?12:30));
    const shapes={3:[[0,100],[60,0],[130,100]],4:[[0,90],[20,0],[120,10],[140,90]],5:[[0,60],[50,0],[120,20],[130,100],[30,110]],6:[[0,50],[40,0],[110,0],[150,50],[110,100],[40,100]]};
    if(n===3 && !(sides[0]+sides[1]>sides[2]&&sides[1]+sides[2]>sides[0]&&sides[0]+sides[2]>sides[1])) return genG1(L);
    const P=sides.reduce((a,b)=>a+b,0);
    return NQ({L, ans:P, unit:u, wrongs:[P-sides[0], P+sides[1], P-1, P+10], text:tr(`מה ההיקף של הצורה? (כל המידות ב${UN[u]}, השרטוט אינו לפי קנה מידה)`,`What is the perimeter of the shape? (All lengths are in ${eO(UN[u])}. The drawing is not to scale.)`), viz:svgPoly(shapes[n], sides),
      why:tr(`מחברים את כל ${n} הצלעות: ${sides.join(" + ")} = ${P} ${u}.`,`Add all ${n} sides: ${sides.join(" + ")} = ${P} ${eO(u)}.`), hint:tr("עוברים צלע אחרי צלע מסביב — ומסמנים כל צלע שכבר חיברנו.",`Go around side by side, and mark every side you have already added.`),
      steps:[tr(`הצלעות: ${sides.join(", ")}`,`The sides: ${sides.join(", ")}`),`${sides.join(" + ")} = ${P}`,tr(`ההיקף: ${P} ${u}`,`The perimeter: ${P} ${eO(u)}`)]});
  }
  if(kind===4){
    const sq=rand()<0.4;
    if(sq){ const a=rnd(3,25), P=4*a;
      return NQ({L, ans:a, unit:u, wrongs:[P/2, P-4, a*2, P], text:tr(`היקף ריבוע הוא ${P} ${u}. מה אורך הצלע שלו?`,`The perimeter of a square is ${P} ${eO(u)}. How long is each side?`),
        why:tr(`בריבוע 4 צלעות שוות: ${P} ÷ 4 = ${a} ${u}.`,`A square has 4 equal sides: ${P} ÷ 4 = ${a} ${eO(u)}.`), hint:tr("ההיקף מתחלק שווה ל־4 צלעות.",`The perimeter is shared equally between 4 sides.`), steps:[`${P} ÷ 4 = ${a}`,tr(`אורך הצלע: ${a} ${u}`,`Length of the side: ${a} ${eO(u)}`)]}); }
    const a=rnd(5,30), b=rnd(2,a-1), P=2*(a+b);
    return NQ({L, ans:b, unit:u, wrongs:[P-a, P/2, (P-a)/2===b? P-2*a : Math.floor((P-a)/2), a], text:tr(`היקף מלבן הוא ${P} ${u}. אורכו ${a} ${u}. מה רוחבו?`,`The perimeter of a rectangle is ${P} ${eO(u)}. Its length is ${a} ${eO(u)}. What is its width?`),
      why:tr(`אורך + רוחב = חצי מההיקף: ${P} ÷ 2 = ${P/2}. הרוחב: ${P/2} − ${a} = ${b} ${u}.`,`Length + width = half of the perimeter: ${P} ÷ 2 = ${P/2}. The width: ${P/2} − ${a} = ${b} ${eO(u)}.`), hint:tr("חצי היקף = צלע אחת של אורך + צלע אחת של רוחב.",`Half of the perimeter = one length + one width.`),
      steps:[tr(`חצי היקף: ${P} ÷ 2 = ${P/2}`,`Half of the perimeter: ${P} ÷ 2 = ${P/2}`),`${P/2} − ${a} = ${b}`,tr(`הרוחב: ${b} ${u}`,`The width: ${b} ${eO(u)}`)]});
  }
  if(kind===5){
    const n=pick([3,5,6,8]), a=rnd(3,15), nm={3:tr("משולש שווה צלעות",`an equilateral triangle`),5:tr("מחומש שכל צלעותיו שוות",`a pentagon with all sides equal`),6:tr("משושה שכל צלעותיו שוות",`a hexagon with all sides equal`),8:tr("מתומן שכל צלעותיו שוות",`an octagon with all sides equal`)}[n];
    return NQ({L, ans:n*a, unit:u, wrongs:[(n-1)*a, (n+1)*a, 4*a, n+a], text:tr(`ל${nm} אורך כל צלע ${a} ${u}. מה ההיקף שלו?`,`Each side of ${eO(nm)} is ${a} ${eO(u)} long. What is its perimeter?`),
      why:tr(`יש ${n} צלעות שוות: ${a} × ${n} = ${n*a} ${u}.`,`There are ${n} equal sides: ${a} × ${n} = ${n*a} ${eO(u)}.`), hint:tr("כמה צלעות יש לצורה?",`How many sides does the shape have?`), steps:[tr(`מספר צלעות: ${n}`,`Number of sides: ${n}`),`${a} × ${n} = ${n*a}`]});
  }
  /* kind 6: rectilinear shape — all sides known except two (compute missing) */
  const W=rnd(8,20), H=rnd(6,16), cw=rnd(Math.ceil(W*0.3),W-Math.ceil(W*0.3)), ch=rnd(Math.ceil(H*0.3),H-Math.ceil(H*0.3)), P=2*(W+H);
  const pts=[[0,0],[W-cw,0],[W-cw,ch],[W,ch],[W,H],[0,H]];
  return NQ({L, ans:P, unit:u, wrongs:[P-cw, P-ch, P-cw-ch, W*H], text:tr(`מה ההיקף של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`,`What is the perimeter of the shape? (Lengths are in ${eO(UN[u])}. All the corners are right angles.)`), viz:svgPoly(pts,[W-cw,ch,cw,H-ch,W,H],[1]),
    why:tr(`מחברים את כל 6 הצלעות: ${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H} = ${P} ${u}. (טריק: ההיקף שווה להיקף מלבן ${W} על ${H}.)`,`Add all 6 sides: ${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H} = ${P} ${eO(u)}. (A trick: it is the same as the perimeter of a rectangle of ${W} by ${H}.)`),
    hint:tr("סופרים את כל הצלעות מסביב — יש 6.",`Count all the sides around: there are 6.`), steps:[`${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H}`,`= ${P}`,tr(`ההיקף: ${P} ${u}`,`The perimeter: ${P} ${eO(u)}`)]});
}

/* ===== g2 — שטח והיקף במשבצות ===== */
function genG2(L){
  const cols=8, rows=6, size=L===1? rnd(4,9) : L===2? rnd(7,14) : rnd(10,18);
  const set=randPoly(cols,rows,size); if(!set) return genG2(L);
  const P=polyPerim(set,cols), viz=svgCells(set,cols,rows);
  const kind = L===1? pick([1,1,2]) : L===2? pick([1,2,3]) : pick([2,3,3,4]);
  if(kind===1) return NQ({L, ans:size, unit:tr("משבצות",`squares`), open:false, wrongs:[size+1,size-1,P,size+2], text:tr(`מה השטח של הצורה הצבועה? (יחידת שטח = משבצת אחת)`,`What is the area of the shaded shape? (1 unit of area = 1 square)`), viz,
    why:tr(`סופרים את המשבצות הצבועות: ${size} משבצות.`,`Count the shaded squares: ${size} squares.`), hint:tr("סופרים שורה אחרי שורה ומסמנים.",`Count row by row and mark as you go.`), steps:[tr(`סופרים בכל שורה`,`Count in every row`),tr(`ביחד: ${size}`,`Together: ${size}`)]});
  if(kind===2) return NQ({L, ans:P, unit:tr("יחידות אורך",`units of length`), open:L===3? undefined:false, wrongs:[size, P+2, P-2, P+1], text:tr(`מה ההיקף של הצורה הצבועה? (אורך צלע של משבצת = יחידת אורך אחת)`,`What is the perimeter of the shaded shape? (The side of a square = 1 unit of length)`), viz,
    why:tr(`סופרים את הקווים מסביב לצורה (לא בתוכה): ${P} יחידות.`,`Count the lines around the shape (not inside it): ${P} units.`), hint:tr("הולכים עם האצבע מסביב לצורה וסופרים כל צלע של משבצת.",`Go around the shape with your finger and count every side of a square.`), steps:[tr(`מתחילים בפינה ומסתובבים`,`Start at a corner and go around`),tr(`סופרים כל צלע חיצונית`,`Count every outside edge`),tr(`ההיקף: ${P}`,`The perimeter: ${P}`)]});
  if(kind===3){
    const cor=tr(`שטח ${size}, היקף ${P}`,`area ${size}, perimeter ${P}`);
    return Q(tr(`מה השטח וההיקף של הצורה הצבועה? (משבצת = יחידת שטח, צלע משבצת = יחידת אורך)`,`What are the area and the perimeter of the shaded shape? (A square = 1 unit of area, the side of a square = 1 unit of length)`), viz,
      makeOpts(cor,[tr(`שטח ${P}, היקף ${size}`,`area ${P}, perimeter ${size}`),tr(`שטח ${size}, היקף ${P+2}`,`area ${size}, perimeter ${P+2}`),tr(`שטח ${size+1}, היקף ${P}`,`area ${size+1}, perimeter ${P}`),tr(`שטח ${size-1}, היקף ${P-2}`,`area ${size-1}, perimeter ${P-2}`)]),cor,
      tr(`שטח = כמה משבצות בפנים: ${size}. היקף = כמה צלעות מסביב: ${P}.`,`Area = how many squares are inside: ${size}. Perimeter = how many edges are around: ${P}.`),{val:size+"|"+P},tr("שטח — בפנים. היקף — מסביב.",`Area is inside. Perimeter is around.`),[tr(`שטח: ${size} משבצות`,`Area: ${size} squares`),tr(`היקף: ${P} יחידות`,`Perimeter: ${P} units`)]);
  }
  /* kind 4: compare two shapes */
  const set2=randPoly(cols,rows,size+pick([-2,-1,0,1,2])); if(!set2) return genG2(L);
  const s2=set2.size, P2=polyPerim(set2,cols), what=pick([tr("שטח",`area`),tr("היקף",`perimeter`)]);
  const v1=what===tr("שטח",`area`)? size:P, v2=what===tr("שטח",`area`)? s2:P2;
  const ans=v1>v2? tr("לצורה א׳",`shape A`) : v1<v2? tr("לצורה ב׳",`shape B`) : tr("שווה בשתיהן",`they are equal`);
  return Q(tr(`לאיזו צורה ${what} גדול יותר?`,`Which shape has the greater ${eO(what)}?`),tr(`<div class="g2pair"><div><b>א׳</b>${viz}</div><div><b>ב׳</b>${svgCells(set2,cols,rows)}</div></div>`,`<div class="g2pair"><div><b>A</b>${viz}</div><div><b>B</b>${svgCells(set2,cols,rows)}</div></div>`),
    [tr("לצורה א׳",`shape A`),tr("לצורה ב׳",`shape B`),tr("שווה בשתיהן",`they are equal`)],ans,tr(`${what} צורה א׳: ${v1}. ${what} צורה ב׳: ${v2}.`,`${_cap(eO(what))} of shape A: ${v1}. ${_cap(eO(what))} of shape B: ${v2}.`),{val:v1+"|"+v2},
    what===tr("שטח",`area`)? tr("סופרים משבצות בכל צורה.",`Count the squares in each shape.`) : tr("סופרים צלעות מסביב לכל צורה.",`Count the edges around each shape.`),[tr(`צורה א׳: ${v1}`,`Shape A: ${v1}`),tr(`צורה ב׳: ${v2}`,`Shape B: ${v2}`),ans]);
}

/* ===== g3 — שטח מלבן וריבוע ===== */
function genG3(L){
  const u=pick(U_LEN), ua=U_AREA[u];
  const kind = L===1? pick([1,2,5]) : L===2? pick([1,2,3,4,5]) : pick([1,3,4,6,6]);
  if(kind===1){
    const a=rnd(3,L===1?15:25), b=rnd(2,L===1?12:a), A=a*b;
    if(a===b) return genG3(L);
    return NQ({L, ans:A, unit:ua, wrongs:[2*(a+b), a+b, A+a, A-b], text:tr(`מה השטח של המלבן?`,`What is the area of the rectangle?`), viz:svgRect(a,b,`${a} ${u}`,`${b} ${u}`,{fill:"#c8e6c9"}),
      why:tr(`שטח מלבן = אורך × רוחב: ${a} × ${b} = ${A} ${ua}. (כמו ${b} שורות של ${a} ריבועים.)`,`Area of a rectangle = length × width: ${a} × ${b} = ${A} ${eO(ua)}. (Like ${b} rows of ${a} squares.)`), hint:tr("שטח מלבן = אורך × רוחב. היחידה — יחידה ריבועית.",`Area of a rectangle = length × width. The unit is a square unit.`),
      steps:[tr(`אורך ${a}, רוחב ${b}`,`Length ${a}, width ${b}`),`${a} × ${b} = ${A}`,tr(`השטח: ${A} ${ua}`,`The area: ${A} ${eO(ua)}`)]});
  }
  if(kind===2){
    const a=rnd(2,15), A=a*a;
    return NQ({L, ans:A, unit:ua, wrongs:[4*a, 2*a, A+a, a+a+1], text:tr(`מה השטח של ריבוע שאורך צלעו ${a} ${u}?`,`What is the area of a square with a side of ${a} ${eO(u)}?`), viz:svgRect(a,a,`${a} ${u}`,null,{fill:"#c8e6c9",sq:true}),
      why:tr(`שטח ריבוע = צלע × צלע: ${a} × ${a} = ${A} ${ua}.`,`Area of a square = side × side: ${a} × ${a} = ${A} ${eO(ua)}.`), hint:tr("בריבוע האורך והרוחב שווים.",`In a square the length and the width are equal.`), steps:[`${a} × ${a} = ${A}`,tr(`השטח: ${A} ${ua}`,`The area: ${A} ${eO(ua)}`)]});
  }
  if(kind===3){
    const a=rnd(3,15), b=rnd(2,a-1), A=a*b;
    return NQ({L, ans:b, unit:u, wrongs:[A-a, A/2-a>0? A/2-a : A+a, b+1, a], text:tr(`שטח של מלבן הוא ${A} ${ua}. אורכו ${a} ${u}. מה רוחבו?`,`The area of a rectangle is ${A} ${eO(ua)}. Its length is ${a} ${eO(u)}. What is its width?`),
      why:tr(`אורך × רוחב = שטח, לכן רוחב = שטח ÷ אורך: ${A} ÷ ${a} = ${b} ${u}.`,`Length × width = area, so width = area ÷ length: ${A} ÷ ${a} = ${b} ${eO(u)}.`), hint:tr("איזה מספר כפול האורך נותן את השטח?",`Which number times the length gives the area?`),
      steps:[`${a} × □ = ${A}`,`${A} ÷ ${a} = ${b}`,tr(`הרוחב: ${b} ${u}`,`The width: ${b} ${eO(u)}`)]});
  }
  if(kind===4){
    const a=rnd(2,12), A=a*a;
    if(rand()<0.5) return NQ({L, ans:a, unit:u, wrongs:[A/2|0, (A/4|0)||a+2, a+1, a-1], text:tr(`שטח של ריבוע הוא ${A} ${ua}. מה אורך הצלע שלו?`,`The area of a square is ${A} ${eO(ua)}. How long is its side?`),
      why:tr(`מחפשים מספר שכפול עצמו נותן ${A}: ${a} × ${a} = ${A}. אורך הצלע ${a} ${u}.`,`Look for a number that gives ${A} when multiplied by itself: ${a} × ${a} = ${A}. The side is ${a} ${eO(u)} long.`), hint:tr("איזה מספר כפול עצמו נותן את השטח?",`Which number times itself gives the area?`), steps:[`□ × □ = ${A}`,`${a} × ${a} = ${A}`]});
    return NQ({L, ans:A, unit:ua, wrongs:[4*a, 16*a, a*4*4, 2*a], text:tr(`היקף של ריבוע הוא ${4*a} ${u}. מה השטח שלו?`,`The perimeter of a square is ${4*a} ${eO(u)}. What is its area?`),
      why:tr(`קודם הצלע: ${4*a} ÷ 4 = ${a}. אחר כך השטח: ${a} × ${a} = ${A} ${ua}.`,`First the side: ${4*a} ÷ 4 = ${a}. Then the area: ${a} × ${a} = ${A} ${eO(ua)}.`), hint:tr("קודם מוצאים את אורך הצלע מההיקף.",`First find the length of the side from the perimeter.`), steps:[tr(`צלע: ${4*a} ÷ 4 = ${a}`,`Side: ${4*a} ÷ 4 = ${a}`),tr(`שטח: ${a} × ${a} = ${A}`,`Area: ${a} × ${a} = ${A}`)]});
  }
  if(kind===5){
    const items=[[tr("שטח של מחברת",`area of a notebook`),tr("סמ״ר",`square cm`)],[tr("שטח של בול דואר",`area of a postage stamp`),tr("סמ״ר",`square cm`)],[tr("שטח של כריכת ספר",`area of a book cover`),tr("סמ״ר",`square cm`)],[tr("שטח של רצפת כיתה",`area of a classroom floor`),tr("מ״ר",`square m`)],[tr("שטח של מגרש כדורגל",`area of a soccer field`),tr("מ״ר",`square m`)],[tr("שטח של קיר בחדר",`area of a wall in a room`),tr("מ״ר",`square m`)],[tr("שטח של כרטיס ברכה",`area of a greeting card`),tr("סמ״ר",`square cm`)],[tr("שטח של חצר בית הספר",`area of a schoolyard`),tr("מ״ר",`square m`)],[tr("אורך של עיפרון",`length of a pencil`),tr("ס״מ",`cm`)],[tr("אורך של מסדרון",`length of a hallway`),tr("מ׳",`m`)],[tr("היקף של תמונה קטנה",`perimeter of a small picture`),tr("ס״מ",`cm`)],[tr("היקף של מגרש",`perimeter of a playing field`),tr("מ׳",`m`)]];
    const [what,cor]=pick(items);
    return Q(tr(`באיזו יחידה הכי מתאים למדוד את ה${what}?`,`Which unit is best for measuring the ${eO(what)}?`),"",shuffle([tr("סמ״ר",`square cm`),tr("מ״ר",`square m`),tr("ס״מ",`cm`),tr("מ׳",`m`)]),cor,
      `${what.startsWith(tr("שטח",`area`))? tr("שטח מודדים ביחידות ריבועיות",`Area is measured in square units`) : tr("אורך והיקף מודדים ביחידות אורך",`Length and perimeter are measured in units of length`)}: ${cor}. ${cor===tr("סמ״ר",`square cm`)||cor===tr("ס״מ",`cm`)? tr("הדבר קטן — ס״מ.",`It is something small, so use cm.`) : tr("הדבר גדול — מטרים.",`It is something big, so use meters.`)}`,
      {val:cor},tr("שטח — סמ״ר או מ״ר. אורך והיקף — ס״מ או מ׳.",`Area: square cm or square m. Length and perimeter: cm or m.`),[what.startsWith(tr("שטח",`area`))? tr("זה שטח — יחידה ריבועית",`This is area, so use a square unit`) : tr("זה אורך — יחידת אורך",`This is length, so use a unit of length`),tr(`גודל הדבר קובע: ${cor}`,`The size of the thing decides: ${eO(cor)}`)]);
  }
  /* kind 6: area & perimeter together */
  const a=rnd(3,12), b=rnd(2,a-1);
  const cor=tr(`שטח ${a*b} ${ua}, היקף ${2*(a+b)} ${u}`,`area ${a*b} ${eO(ua)}, perimeter ${2*(a+b)} ${eO(u)}`);
  return Q(tr(`מלבן שאורכו ${a} ${u} ורוחבו ${b} ${u}. מה השטח ומה ההיקף שלו?`,`A rectangle is ${a} ${eO(u)} long and ${b} ${eO(u)} wide. What are its area and its perimeter?`),"",
    makeOpts(cor,[tr(`שטח ${2*(a+b)} ${ua}, היקף ${a*b} ${u}`,`area ${2*(a+b)} ${eO(ua)}, perimeter ${a*b} ${eO(u)}`),tr(`שטח ${a*b} ${ua}, היקף ${a+b} ${u}`,`area ${a*b} ${eO(ua)}, perimeter ${a+b} ${eO(u)}`),tr(`שטח ${a+b} ${ua}, היקף ${2*(a+b)} ${u}`,`area ${a+b} ${eO(ua)}, perimeter ${2*(a+b)} ${eO(u)}`),tr(`שטח ${a*b+a} ${ua}, היקף ${2*(a+b)} ${u}`,`area ${a*b+a} ${eO(ua)}, perimeter ${2*(a+b)} ${eO(u)}`)]),cor,
    tr(`שטח = ${a} × ${b} = ${a*b} ${ua}. היקף = ${a} + ${b} + ${a} + ${b} = ${2*(a+b)} ${u}.`,`Area = ${a} × ${b} = ${a*b} ${eO(ua)}. Perimeter = ${a} + ${b} + ${a} + ${b} = ${2*(a+b)} ${eO(u)}.`),{val:a*b+"|"+2*(a+b)},tr("שטח — כפל. היקף — חיבור כל הצלעות.",`Area: multiply. Perimeter: add all the sides.`),
    [tr(`שטח: ${a} × ${b} = ${a*b}`,`Area: ${a} × ${b} = ${a*b}`),tr(`היקף: 2 × (${a} + ${b}) = ${2*(a+b)}`,`Perimeter: 2 × (${a} + ${b}) = ${2*(a+b)}`)]);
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
    if(area) return NQ({L, ans:A, unit:ua, wrongs:[W*H, P, (W-cw)*H+cw*ch, W*H+cw*ch], text:tr(`מה השטח של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`,`What is the area of the shape? (Lengths are in ${eO(UN[u])}. All the corners are right angles.)`), viz:svgPoly(pts,labs,[1]),
      why:tr(`מחלקים לשני מלבנים: ${W-cw} × ${H} = ${(W-cw)*H} וגם ${cw} × ${H-ch} = ${cw*(H-ch)}. ביחד: ${A} ${ua}. (או: מלבן שלם ${W} × ${H} = ${W*H} פחות החלק החסר ${cw} × ${ch} = ${cw*ch}.)`,`Divide it into two rectangles: ${W-cw} × ${H} = ${(W-cw)*H} and ${cw} × ${H-ch} = ${cw*(H-ch)}. Together: ${A} ${eO(ua)}. (Or: the whole rectangle ${W} × ${H} = ${W*H} minus the missing part ${cw} × ${ch} = ${cw*ch}.)`),
      hint:tr("מחלקים את הצורה לשני מלבנים בקו, ומחשבים שטח לכל אחד.",`Draw a line to divide the shape into two rectangles, and find the area of each one.`),
      steps:[tr(`מלבן א׳: ${W-cw} × ${H} = ${(W-cw)*H}`,`Rectangle A: ${W-cw} × ${H} = ${(W-cw)*H}`),tr(`מלבן ב׳: ${cw} × ${H-ch} = ${cw*(H-ch)}`,`Rectangle B: ${cw} × ${H-ch} = ${cw*(H-ch)}`),tr(`ביחד: ${(W-cw)*H} + ${cw*(H-ch)} = ${A}`,`Together: ${(W-cw)*H} + ${cw*(H-ch)} = ${A}`)]});
    return NQ({L, ans:P, unit:u, wrongs:[P-cw, P-ch, A, P-cw-ch], text:tr(`מה ההיקף של הצורה? (המידות ב${UN[u]}, כל הפינות ישרות)`,`What is the perimeter of the shape? (Lengths are in ${eO(UN[u])}. All the corners are right angles.)`), viz:svgPoly(pts,labs,[1]),
      why:tr(`${L===1?"":`הצלע החסרה: ${W} − ${W-cw} = ${cw}. `}מחברים את כל 6 הצלעות: ${labsAll.join(" + ")} = ${P} ${u}.`,`${L===1?"":`The missing side: ${W} − ${W-cw} = ${cw}. `}Add all 6 sides: ${labsAll.join(" + ")} = ${P} ${eO(u)}.`),
      hint: L===1? tr("מחברים את כל 6 הצלעות.",`Add all 6 sides.`) : tr("צלע חסרה? משווים לצלע שמולה: הצלע הארוכה = סכום הקצרות שמולה.",`A missing side? Compare it with the side across from it: the long side = the sum of the short sides across from it.`),
      steps:[L===1? tr(`הצלעות: ${labsAll.join(", ")}`,`The sides: ${labsAll.join(", ")}`) : tr(`הצלע החסרה: ${W} − ${W-cw} = ${cw}`,`The missing side: ${W} − ${W-cw} = ${cw}`),`${labsAll.join(" + ")} = ${P}`]});
  }
  if(kind===3){
    /* frame: rectangle with inner rectangle (pool in garden) */
    const iw=rnd(2,W-2), ih=rnd(2,H-2), Af=W*H-iw*ih;
    return NQ({L, ans:Af, unit:ua, wrongs:[W*H, iw*ih, W*H+iw*ih, 2*(W+H)], text:tr(`בתוך מלבן שמידותיו ${W} ${u} על ${H} ${u} יש מלבן לבן שמידותיו ${iw} ${u} על ${ih} ${u}. מה השטח של החלק הצבוע?`,`Inside a rectangle of ${W} ${eO(u)} by ${H} ${eO(u)} there is a white rectangle of ${iw} ${eO(u)} by ${ih} ${eO(u)}. What is the area of the shaded part?`),
      viz:`<svg viewBox="0 0 220 150" width="220" direction="ltr"><rect x="10" y="10" width="200" height="130" fill="#81c784" stroke="#2b7a5b" stroke-width="3"/><rect x="${110-iw/W*90}" y="${75-ih/H*55}" width="${iw/W*180}" height="${ih/H*110}" fill="#fff" stroke="#2b7a5b" stroke-width="2"/></svg>`,
      why:tr(`השטח הגדול: ${W} × ${H} = ${W*H}. השטח הלבן: ${iw} × ${ih} = ${iw*ih}. החלק הצבוע: ${W*H} − ${iw*ih} = ${Af} ${ua}.`,`The big area: ${W} × ${H} = ${W*H}. The white area: ${iw} × ${ih} = ${iw*ih}. The shaded part: ${W*H} − ${iw*ih} = ${Af} ${eO(ua)}.`),
      hint:tr("שטח גדול פחות שטח החור.",`The big area minus the area of the hole.`), steps:[`${W} × ${H} = ${W*H}`,`${iw} × ${ih} = ${iw*ih}`,`${W*H} − ${iw*ih} = ${Af}`]});
  }
  /* kind 4: two rectangles side by side forming one */
  const a=rnd(3,12), b=rnd(3,12), h=rnd(2,10);
  return NQ({L, ans:2*(a+b+h), unit:u, wrongs:[2*(a+h)+2*(b+h), 2*(a+b+h)+2*h, (a+b)*h, a+b+h], text:tr(`מחברים שני מלבנים שגובהם ${h} ${u} — אחד ברוחב ${a} ${u} ואחד ברוחב ${b} ${u} — זה ליד זה, למלבן אחד. מה ההיקף של המלבן החדש?`,`Two rectangles are ${h} ${eO(u)} high. One is ${a} ${eO(u)} wide and the other is ${b} ${eO(u)} wide. They are joined side by side into one rectangle. What is the perimeter of the new rectangle?`),
    viz:svgRect(a+b,h,`${a} + ${b} ${u}`,`${h} ${u}`),
    why:tr(`המלבן החדש: ${a+b} על ${h}. ההיקף: 2 × (${a+b} + ${h}) = ${2*(a+b+h)} ${u}. הצלע המשותפת כבר לא בהיקף!`,`The new rectangle: ${a+b} by ${h}. The perimeter: 2 × (${a+b} + ${h}) = ${2*(a+b+h)} ${eO(u)}. The shared side is no longer part of the perimeter!`),
    hint:tr("הצלע שבה המלבנים נוגעים נמצאת בפנים — היא לא חלק מההיקף.",`The side where the rectangles touch is inside, so it is not part of the perimeter.`), steps:[tr(`אורך חדש: ${a} + ${b} = ${a+b}`,`New length: ${a} + ${b} = ${a+b}`),`2 × (${a+b} + ${h}) = ${2*(a+b+h)}`]});
}

/* ===== g5 — הקשר בין שטח להיקף ===== */
function factorPairs(n){ const o=[]; for(let i=1;i*i<=n;i++) if(n%i===0) o.push([n/i,i]); return o; }
function genG5(L){
  const kind = L===1? pick([1,2]) : L===2? pick([1,2,3,4]) : pick([2,3,4,5,6]);
  if(kind===1){
    const s=rnd(6,16), a=rnd(1,s-1); let c; do{ c=rnd(1,s-1); }while(c===a||c===s-a);
    const A1=a*(s-a), A2=c*(s-c);
    const ans=A1>A2? tr("למלבן א׳",`rectangle A`) : A1<A2? tr("למלבן ב׳",`rectangle B`) : tr("השטחים שווים",`the areas are equal`);
    return Q(tr(`למלבן א׳ צלעות ${a} ו־${s-a} ס״מ. למלבן ב׳ צלעות ${c} ו־${s-c} ס״מ. לשניהם אותו היקף (${2*s} ס״מ). לאיזה מהם שטח גדול יותר?`,`Rectangle A has sides of ${a} and ${s-a} cm. Rectangle B has sides of ${c} and ${s-c} cm. They both have the same perimeter (${2*s} cm). Which one has the greater area?`),"",
      [tr("למלבן א׳",`rectangle A`),tr("למלבן ב׳",`rectangle B`),tr("השטחים שווים",`the areas are equal`)],ans,tr(`שטח א׳: ${a} × ${s-a} = ${A1} סמ״ר. שטח ב׳: ${c} × ${s-c} = ${A2} סמ״ר. אותו היקף — אבל לא בהכרח אותו שטח!`,`Area of A: ${a} × ${s-a} = ${A1} square cm. Area of B: ${c} × ${s-c} = ${A2} square cm. The same perimeter, but not always the same area!`),
      {val:A1+"|"+A2},tr("מחשבים את שטח כל מלבן.",`Find the area of each rectangle.`),[tr(`א׳: ${a} × ${s-a} = ${A1}`,`A: ${a} × ${s-a} = ${A1}`),tr(`ב׳: ${c} × ${s-c} = ${A2}`,`B: ${c} × ${s-c} = ${A2}`),ans]);
  }
  if(kind===2){
    const A=pick([12,16,18,20,24,30,36,40,48]), pr=factorPairs(A).filter(p=>p[0]!==p[1]); if(pr.length<2) return genG5(L);
    const [p1,p2]=shuffle(pr).slice(0,2), P1=2*(p1[0]+p1[1]), P2=2*(p2[0]+p2[1]);
    const cor=P1>P2? tr("למלבן א׳",`rectangle A`) : tr("למלבן ב׳",`rectangle B`);
    return Q(tr(`למלבן א׳ צלעות ${p1[0]} ו־${p1[1]} ס״מ, ולמלבן ב׳ צלעות ${p2[0]} ו־${p2[1]} ס״מ. לשניהם שטח ${A} סמ״ר. לאיזה מהם היקף גדול יותר?`,`Rectangle A has sides of ${p1[0]} and ${p1[1]} cm, and rectangle B has sides of ${p2[0]} and ${p2[1]} cm. They both have an area of ${A} square cm. Which one has the greater perimeter?`),"",
      [tr("למלבן א׳",`rectangle A`),tr("למלבן ב׳",`rectangle B`),tr("ההיקפים שווים",`the perimeters are equal`)],cor,tr(`היקף א׳: 2 × (${p1[0]} + ${p1[1]}) = ${P1}. היקף ב׳: 2 × (${p2[0]} + ${p2[1]}) = ${P2}. מלבן "ארוך וצר" — היקף גדול יותר.`,`Perimeter of A: 2 × (${p1[0]} + ${p1[1]}) = ${P1}. Perimeter of B: 2 × (${p2[0]} + ${p2[1]}) = ${P2}. A "long and narrow" rectangle has a greater perimeter.`),
      {val:P1+"|"+P2},tr("מחשבים את היקף כל מלבן.",`Find the perimeter of each rectangle.`),[tr(`א׳: ${P1} ס״מ`,`A: ${P1} cm`),tr(`ב׳: ${P2} ס״מ`,`B: ${P2} cm`),cor]);
  }
  if(kind===3){
    const a=rnd(2,9), b=rnd(2,9), k=pick([2,3]), both=rand()<0.4;
    const A=a*b, A2=both? A*k*k : A*k;
    return NQ({L, ans:A2, unit:tr("סמ״ר",`square cm`), open:false, wrongs:[both? A*k : A*k*k, A+k, A*2+k, A+A], text: both? tr(`למלבן ${a} על ${b} ס״מ. מגדילים <b>גם את האורך וגם את הרוחב</b> פי ${k}. מה השטח החדש?`,`A rectangle is ${a} by ${b} cm. <b>Both the length and the width</b> are made ${k} times greater. What is the new area?`) : tr(`למלבן ${a} על ${b} ס״מ. מגדילים <b>רק את האורך</b> פי ${k}. מה השטח החדש?`,`A rectangle is ${a} by ${b} cm. <b>Only the length</b> is made ${k} times greater. What is the new area?`),
      why: both? tr(`המלבן החדש: ${a*k} על ${b*k}. השטח: ${a*k} × ${b*k} = ${A2} סמ״ר — פי ${k*k} מהשטח הקודם (${A}).`,`The new rectangle: ${a*k} by ${b*k}. The area: ${a*k} × ${b*k} = ${A2} square cm, which is ${k*k} times the area before (${A}).`) : tr(`המלבן החדש: ${a*k} על ${b}. השטח: ${a*k} × ${b} = ${A2} סמ״ר — פי ${k} מהקודם (${A}).`,`The new rectangle: ${a*k} by ${b}. The area: ${a*k} × ${b} = ${A2} square cm, which is ${k} times the area before (${A}).`),
      hint:tr("מחשבים את הצלעות החדשות ואז את השטח.",`Find the new sides, then the area.`), steps: both? [tr(`צלעות חדשות: ${a*k}, ${b*k}`,`New sides: ${a*k}, ${b*k}`),`${a*k} × ${b*k} = ${A2}`] : [tr(`צלעות חדשות: ${a*k}, ${b}`,`New sides: ${a*k}, ${b}`),`${a*k} × ${b} = ${A2}`]});
  }
  if(kind===4){
    const A=pick([6,8,10,12,14,15,16,18,20,21,24,28,30,32,36,40,42,45,48,50,60,64,72]), n=factorPairs(A).length;
    return NQ({L, ans:n, open:false, wrongs:[n+1, n-1>0? n-1 : n+2, n*2, n+2], text:tr(`כמה מלבנים שונים, שאורכי הצלעות שלהם מספרים שלמים (בס״מ), יש בשטח ${A} סמ״ר? (ריבוע הוא גם מלבן; ${factorPairs(A)[0][0]} על ${factorPairs(A)[0][1]} ו־${factorPairs(A)[0][1]} על ${factorPairs(A)[0][0]} — אותו מלבן)`,`How many different rectangles with whole-number sides (in cm) have an area of ${A} square cm? (A square is a rectangle too; ${factorPairs(A)[0][0]} by ${factorPairs(A)[0][1]} and ${factorPairs(A)[0][1]} by ${factorPairs(A)[0][0]} are the same rectangle)`),
      why:tr(`מחפשים זוגות שמכפלתם ${A}: ${factorPairs(A).map(p=>p[0]+" × "+p[1]).join(", ")}. יש ${n} מלבנים.`,`Look for pairs whose product is ${A}: ${factorPairs(A).map(p=>p[0]+" × "+p[1]).join(", ")}. There ${n===1?"is":"are"} ${n} ${n===1?"rectangle":"rectangles"}.`), hint:tr("מחפשים שני מספרים שמכפלתם היא השטח — באופן מסודר: 1, 2, 3...",`Look for two numbers whose product is the area. Go in order: 1, 2, 3...`),
      steps:factorPairs(A).map(p=>`${p[0]} × ${p[1]} = ${A}`).concat([tr(`ביחד: ${n}`,`Together: ${n}`)])});
  }
  if(kind===5){
    const s=rnd(5,14), best=Math.floor(s/2)*Math.ceil(s/2);
    return NQ({L, ans:best, unit:tr("סמ״ר",`square cm`), wrongs:[(s-1)*1, Math.floor(s/2)*Math.ceil(s/2)-1, s*s, (Math.floor(s/2)-1)*(Math.ceil(s/2)+1)], text:tr(`היקף מלבן הוא ${2*s} ס״מ, ואורכי הצלעות שלו מספרים שלמים. מה השטח <b>הגדול ביותר</b> שיכול להיות לו?`,`The perimeter of a rectangle is ${2*s} cm, and its sides are whole numbers. What is the <b>greatest</b> area it can have?`),
      why:tr(`אורך + רוחב = ${s}. ככל שהצלעות קרובות יותר זו לזו — השטח גדול יותר: ${Math.ceil(s/2)} × ${Math.floor(s/2)} = ${best} סמ״ר.`,`Length + width = ${s}. The closer the sides are to each other, the greater the area: ${Math.ceil(s/2)} × ${Math.floor(s/2)} = ${best} square cm.`),
      hint:tr("חצי היקף = אורך + רוחב. נסו זוגות — מתי השטח הכי גדול?",`Half of the perimeter = length + width. Try pairs. When is the area greatest?`), steps:[tr(`אורך + רוחב = ${s}`,`Length + width = ${s}`),tr(`הצלעות הכי קרובות: ${Math.ceil(s/2)} ו־${Math.floor(s/2)}`,`The closest sides: ${Math.ceil(s/2)} and ${Math.floor(s/2)}`),tr(`השטח: ${best}`,`The area: ${best}`)]});
  }
  /* kind 6: true / false */
  const A=pick([12,18,20,24,30,36]), pr=factorPairs(A).filter(p=>p[0]!==p[1]), [p1,p2]=shuffle(pr).slice(0,2);
  if(!p2) return genG5(L);
  const st=pick([
    [tr(`למלבן ${p1[0]} על ${p1[1]} ס״מ ולמלבן ${p2[0]} על ${p2[1]} ס״מ יש אותו שטח.`,`A rectangle of ${p1[0]} by ${p1[1]} cm and a rectangle of ${p2[0]} by ${p2[1]} cm have the same area.`), true],
    [tr(`למלבן ${p1[0]} על ${p1[1]} ס״מ ולמלבן ${p2[0]} על ${p2[1]} ס״מ יש אותו היקף.`,`A rectangle of ${p1[0]} by ${p1[1]} cm and a rectangle of ${p2[0]} by ${p2[1]} cm have the same perimeter.`), false],
    [tr(`אם לשני מלבנים יש אותו שטח — יש להם גם אותו היקף.`,`If two rectangles have the same area, they also have the same perimeter.`), false],
    [tr(`אם לשני מלבנים יש אותו היקף — יש להם גם אותו שטח.`,`If two rectangles have the same perimeter, they also have the same area.`), false],
    [tr(`אם לשני ריבועים יש אותו היקף — יש להם גם אותו שטח.`,`If two squares have the same perimeter, they also have the same area.`), true]]);
  return Q(tr(`נכון או לא נכון? ${st[0]}`,`True or false? ${eO(st[0])}`),"",YESNO.slice(),st[1]?tr("נכון",`True`):tr("לא נכון",`False`),
    st[1]? tr(`נכון. ${st[0].includes("ריבועים")? "לריבועים עם אותו היקף יש אותה צלע — ולכן אותו שטח." : `${p1[0]} × ${p1[1]} = ${A} וגם ${p2[0]} × ${p2[1]} = ${A}.`}`,`True. ${st[0].includes(tL("ריבועים","squares"))? "Squares with the same perimeter have the same side, so they have the same area." : `${p1[0]} × ${p1[1]} = ${A} and ${p2[0]} × ${p2[1]} = ${A}.`}`) :
      tr(`לא נכון. ${st[0].includes(" על ")? `ההיקפים: ${2*(p1[0]+p1[1])} ו־${2*(p2[0]+p2[1])} — שונים.` : `דוגמה: ${p1[0]} על ${p1[1]} ו־${p2[0]} על ${p2[1]} — אותו שטח (${A}), היקפים שונים (${2*(p1[0]+p1[1])} ו־${2*(p2[0]+p2[1])}).`}`,`False. ${st[0].includes(tL(" על "," by "))? `The perimeters: ${2*(p1[0]+p1[1])} and ${2*(p2[0]+p2[1])}. They are different.` : `Example: ${p1[0]} by ${p1[1]} and ${p2[0]} by ${p2[1]} have the same area (${A}) but different perimeters (${2*(p1[0]+p1[1])} and ${2*(p2[0]+p2[1])}).`}`),
    {val:st[1]?"t":"f"},tr("בודקים בדוגמה עם מספרים.",`Check with an example that has numbers.`),[tr(`מחשבים שטח והיקף לשני המלבנים`,`Find the area and the perimeter of both rectangles`),st[1]?tr("נכון",`True`):tr("לא נכון",`False`)]);
}

/* ================= WORD PROBLEMS ================= */
const TOWNS=[tr("נווה הדקלים",`Neve Dekalim`),tr("כפר השושנים",`Kfar Shoshanim`),tr("גבעת הזית",`Givat Zayit`),tr("רמת האלונים",`Ramat Alonim`),tr("עין התאנה",`Ein Te'ena`),tr("מצפה הים",`Mitzpe Yam`),tr("נחל האורנים",`Nahal Oranim`),tr("קריית הגפן",`Kiryat Gefen`)];
function genW1(L){
  const t=L===1? pick([1,2,3,6]) : L===2? pick([1,2,3,4,5,6]) : pick([3,4,5,7,7]);
  const [c1,c2]=shuffle(TOWNS);
  if(t===1){ const a=rndNum(5,0.2), b=rndNum(5,0.2); if(a===b) return genW1(L); const big=Math.max(a,b), sm=Math.min(a,b);
    return NQ({L, ans:big-sm, unit:tr("תושבים",`residents`), wrongs:[big+sm, noBorrowSub(big,sm), big-sm+1000, big-sm-100], text:tr(`ביישוב ${c1} גרים ${fmtN(big)} תושבים, וביישוב ${c2} גרים ${fmtN(sm)} תושבים. בכמה תושבים יותר גרים ב${c1}?`,`${fmtN(big)} residents live in ${eO(c1)}, and ${fmtN(sm)} residents live in ${eO(c2)}. How many more residents live in ${eO(c1)}?`),
      why:tr(`"בכמה יותר" — חיסור: ${fmtN(big)} − ${fmtN(sm)} = ${fmtN(big-sm)} תושבים.`,`"How many more" means subtract: ${fmtN(big)} − ${fmtN(sm)} = ${fmtN(big-sm)} residents.`), hint:tr("״בכמה יותר״ — מחסרים את הקטן מהגדול.",`"How many more" means: subtract the smaller number from the greater one.`), steps:[`${fmtN(big)} − ${fmtN(sm)}`,`= ${fmtN(big-sm)}`]}); }
  if(t===2){ const a=rndNum(5,0.2), b=rndNum(L===1?4:5,0.2); if(a+b>1000000) return genW1(L);
    return NQ({L, ans:a+b, unit:tr("ש״ח",`shekels`), wrongs:[a-b>0?a-b:a+b+1000, noCarryAdd(a,b), a+b+100, a+b-1000], text:tr(`במבצע התרמה נאספו ביום הראשון ${fmtN(a)} ש״ח, וביום השני ${fmtN(b)} ש״ח. כמה כסף נאסף בשני הימים ביחד?`,`In a fundraiser, ${fmtN(a)} shekels were collected on the first day and ${fmtN(b)} shekels on the second day. How much money was collected on both days together?`),
      why:tr(`"ביחד" — חיבור: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)} ש״ח.`,`"Together" means add: ${fmtN(a)} + ${fmtN(b)} = ${fmtN(a+b)} shekels.`), hint:tr("״ביחד״ — מחברים.",`"Together" means add.`), steps:[`${fmtN(a)} + ${fmtN(b)}`,`= ${fmtN(a+b)}`]}); }
  if(t===3){ const per=pick([10,100,1000]), n=rnd(12, per===1000? 900 : 999), ans=per*n; if(ans>1000000) return genW1(L);
    const it=pick([[tr("בקופסה",`a box`),tr("מסמרים",`nails`),tr("קופסאות",`boxes`)],[tr("בחבילה",`a pack`),tr("דפים",`sheets of paper`),tr("חבילות",`packs`)],[tr("בשקית",`a bag`),tr("חרוזים",`beads`),tr("שקיות",`bags`)],[tr("בארגז",`a crate`),tr("בקבוקים",`bottles`),tr("ארגזים",`crates`)]]);
    return NQ({L, ans, unit:it[1], wrongs:[ans*10, ans/10, n+per, n*(per===10?100:10)], text:tr(`${it[0]} יש ${fmtN(per)} ${it[1]}. כמה ${it[1]} יש ב־${fmtN(n)} ${it[2]}?`,`There are ${fmtN(per)} ${eO(it[1])} in ${eO(it[0])}. How many ${eO(it[1])} are in ${fmtN(n)} ${eO(it[2])}?`),
      why:`${fmtN(n)} × ${fmtN(per)} = ${fmtN(ans)} ${it[1]}.`, hint:tr(`כופלים ב־${fmtN(per)} — מוסיפים אפסים.`,`Multiply by ${fmtN(per)}: add zeros.`), steps:[`${fmtN(n)} × ${fmtN(per)} = ${fmtN(ans)}`]}); }
  if(t===4){ const a=rndNum(6,0.3), b=rndNum(5,0.2), c=rndNum(5,0.2); const ans=a-b+c; if(a-b<=0||ans>1000000) return genW1(L);
    return NQ({L, ans, unit:tr("ספרים",`books`), wrongs:[a+b+c, a-b-c, a+b-c, ans+1000], text:tr(`בספרייה העירונית היו ${fmtN(a)} ספרים. השנה הוציאו ${fmtN(b)} ספרים ישנים, וקנו ${fmtN(c)} ספרים חדשים. כמה ספרים יש עכשיו בספרייה?`,`A city library had ${fmtN(a)} books. This year it removed ${fmtN(b)} old books and bought ${fmtN(c)} new books. How many books does the library have now?`),
      why:tr(`קודם הוציאו: ${fmtN(a)} − ${fmtN(b)} = ${fmtN(a-b)}. אחר כך קנו: ${fmtN(a-b)} + ${fmtN(c)} = ${fmtN(ans)} ספרים.`,`First, books were removed: ${fmtN(a)} − ${fmtN(b)} = ${fmtN(a-b)}. Then books were bought: ${fmtN(a-b)} + ${fmtN(c)} = ${fmtN(ans)} books.`), hint:tr("שני שלבים: קודם הוציאו (חיסור), ואחר כך קנו (חיבור).",`Two steps: first books were removed (subtract), and then books were bought (add).`),
      steps:[`${fmtN(a)} − ${fmtN(b)} = ${fmtN(a-b)}`,`${fmtN(a-b)} + ${fmtN(c)} = ${fmtN(ans)}`]}); }
  if(t===5){ const total=rnd(30,99)*1000+rnd(0,9)*100, a=rndNum(5,0.3)%(total-1000)+500; const b=total-a; if(b<=0) return genW1(L);
    return NQ({L, ans:b, unit:tr("מקומות","seats"), wrongs:[total+a, noBorrowSub(total,a), b+1000, b-100], text:tr(`באצטדיון ${fmtN(total)} מקומות. למשחק נמכרו ${fmtN(a)} כרטיסים. כמה מקומות נשארו פנויים?`,`A stadium has ${fmtN(total)} seats. ${fmtN(a)} tickets were sold for the game. How many seats are still empty?`),
      why:tr(`"נשארו" — חיסור: ${fmtN(total)} − ${fmtN(a)} = ${fmtN(b)} מקומות.`,`"Still empty" means subtract: ${fmtN(total)} − ${fmtN(a)} = ${fmtN(b)} seats.`), hint:tr("מכל המקומות מורידים את מה שנמכר.",`Take away what was sold from all the seats.`), steps:[`${fmtN(total)} − ${fmtN(a)} = ${fmtN(b)}`]}); }
  if(t===6){ const n=rndNum(6,0.1), p=pick([3,4]), ans=roundTo(n,p);
    return NQ({L, ans, unit:tr("צופים",`spectators`), wrongs:[roundTo(n,p-1), Math.floor(n/P10[p])*P10[p]===ans? ans+P10[p] : ans-P10[p], roundTo(n,p+1)===ans? ans+P10[p+1] : roundTo(n,p+1), n], text:tr(`בטקס צפו ${fmtN(n)} צופים. בעיתון כתבו את המספר מעוגל ${RND[p-1]}. מה כתבו?`,`${fmtN(n)} spectators watched a ceremony. The newspaper wrote the number rounded ${eO(RND[p-1])}. What did it write?`),
      why:tr(`הספרה הקובעת היא ${digitsOf(n)[p-1]}: ${digitsOf(n)[p-1]>=5?"מעגלים למעלה":"מעגלים למטה"} — ${fmtN(ans)}.`,`The digit that decides is ${digitsOf(n)[p-1]}: round ${digitsOf(n)[p-1]>=5?"up":"down"}, ${fmtN(ans)}.`), hint:tr("מסתכלים על הספרה שמימין למקום שאליו מעגלים.",`Look at the digit to the right of the place you are rounding to.`), steps:[tr(`הספרה הקובעת: ${digitsOf(n)[p-1]}`,`The digit that decides: ${digitsOf(n)[p-1]}`),`${fmtN(ans)}`]}); }
  /* t7: compare & difference with three amounts */
  const a=rndNum(6,0.2), b=rndNum(6,0.2), c=rndNum(6,0.2); const arr=[a,b,c]; if(new Set(arr).size<3) return genW1(L);
  const mx=Math.max(...arr), mn=Math.min(...arr);
  return NQ({L, ans:mx-mn, unit:tr("מבקרים",`visitors`), wrongs:[mx+mn, mx-arr.filter(v=>v!==mx&&v!==mn)[0], noBorrowSub(mx,mn), mx-mn+10000], text:tr(`במוזיאון ביקרו בשנה הראשונה ${fmtN(a)} איש, בשנה השנייה ${fmtN(b)} ובשנה השלישית ${fmtN(c)}. מה ההפרש בין השנה שבה ביקרו הכי הרבה לשנה שבה ביקרו הכי מעט?`,`A museum had ${fmtN(a)} visitors in the first year, ${fmtN(b)} in the second year and ${fmtN(c)} in the third year. What is the difference between the year with the most visitors and the year with the fewest?`),
    why:tr(`הכי הרבה: ${fmtN(mx)}. הכי מעט: ${fmtN(mn)}. ההפרש: ${fmtN(mx)} − ${fmtN(mn)} = ${fmtN(mx-mn)}.`,`The most: ${fmtN(mx)}. The fewest: ${fmtN(mn)}. The difference: ${fmtN(mx)} − ${fmtN(mn)} = ${fmtN(mx-mn)}.`), hint:tr("מוצאים את הגדול ביותר ואת הקטן ביותר, ומחסרים.",`Find the greatest and the smallest, and subtract.`),
    steps:[tr(`הגדול: ${fmtN(mx)}`,`The greatest: ${fmtN(mx)}`),tr(`הקטן: ${fmtN(mn)}`,`The smallest: ${fmtN(mn)}`),`${fmtN(mx)} − ${fmtN(mn)} = ${fmtN(mx-mn)}`]});
}
function genW2(L){
  const t=L===1? pick([1,2,3]) : L===2? pick([1,2,3,4,5]) : pick([3,4,5,6,7]);
  if(t===1){ const a=rnd(8,40), b=rnd(5,a-1), P=2*(a+b);
    return NQ({L, ans:P, unit:tr("מ׳",`m`), wrongs:[a*b, a+b, 2*a+b, P+a], text:tr(`מקיפים בגדר גינה מלבנית שאורכה ${a} מ׳ ורוחבה ${b} מ׳. כמה מטרים של גדר צריך?`,`A fence is put around a rectangular garden that is ${a} m long and ${b} m wide. How many meters of fence are needed?`),
      why:tr(`גדר מסביב = היקף: ${a} + ${b} + ${a} + ${b} = ${P} מ׳.`,`A fence around = perimeter: ${a} + ${b} + ${a} + ${b} = ${P} m.`), hint:tr("גדר מסביב — זה היקף.",`A fence around means perimeter.`), steps:[tr(`היקף = 2 × (${a} + ${b})`,`Perimeter = 2 × (${a} + ${b})`),tr(`= ${P} מ׳`,`= ${P} m`)]}); }
  if(t===2){ const a=rnd(3,9), b=rnd(2,a-1);
    return NQ({L, ans:a*b, unit:tr("מרצפות",`tiles`), wrongs:[2*(a+b), a+b, a*b+a, a*b-b], text:tr(`רוצפים רצפה של חדר מלבני שאורכו ${a} מ׳ ורוחבו ${b} מ׳ במרצפות ריבועיות של 1 מ״ר. כמה מרצפות צריך?`,`The floor of a rectangular room is ${a} m long and ${b} m wide. It is covered with square tiles of 1 square m. How many tiles are needed?`),
      why:tr(`מכסים את הרצפה = שטח: ${a} × ${b} = ${a*b} מ״ר, כלומר ${a*b} מרצפות.`,`Covering the floor = area: ${a} × ${b} = ${a*b} square m, so ${a*b} tiles.`), hint:tr("לכסות משטח — זה שטח.",`Covering a surface means area.`), steps:[`${a} × ${b} = ${a*b}`,tr(`${a*b} מרצפות`,`${a*b} tiles`)]}); }
  if(t===3){ const a=rnd(10,40), b=rnd(8,a-1);
    return NQ({L, ans:2*(a+b), unit:tr("ס״מ",`cm`), wrongs:[a*b, a+b, 2*a+b, 4*a], text:tr(`מדביקים סרט קישוט מסביב לתמונה מלבנית שמידותיה ${a} ס״מ על ${b} ס״מ. כמה ס״מ של סרט צריך?`,`A ribbon is glued around a rectangular picture that is ${a} cm by ${b} cm. How many cm of ribbon are needed?`),
      why:tr(`מסביב = היקף: 2 × (${a} + ${b}) = ${2*(a+b)} ס״מ.`,`Around = perimeter: 2 × (${a} + ${b}) = ${2*(a+b)} cm.`), hint:tr("מסביב — היקף.",`Around means perimeter.`), steps:[`${a} + ${b} + ${a} + ${b} = ${2*(a+b)}`]}); }
  if(t===4){ const a=rnd(20,60), b=rnd(10,a-1), r=rnd(2,5), P=2*(a+b);
    return NQ({L, ans:r*P, unit:tr("מ׳",`m`), wrongs:[P, r*a*b, r*(a+b), P+r], text:tr(`התלמידים רצו ${r} סיבובים מסביב למגרש מלבני שאורכו ${a} מ׳ ורוחבו ${b} מ׳. כמה מטרים רצו?`,`Students ran ${r} laps around a rectangular field that is ${a} m long and ${b} m wide. How many meters did they run?`),
      why:tr(`סיבוב אחד = היקף: 2 × (${a} + ${b}) = ${P} מ׳. ${r} סיבובים: ${P} × ${r} = ${fmtN(r*P)} מ׳.`,`One lap = the perimeter: 2 × (${a} + ${b}) = ${P} m. ${r} laps: ${P} × ${r} = ${fmtN(r*P)} m.`), hint:tr("קודם מחשבים סיבוב אחד (היקף), ואז כופלים במספר הסיבובים.",`First find one lap (the perimeter), then multiply by the number of laps.`),
      steps:[tr(`היקף: ${P}`,`Perimeter: ${P}`),`${P} × ${r} = ${fmtN(r*P)}`]}); }
  if(t===5){ const s=rnd(4,25), P=4*s;
    return NQ({L, ans:s, unit:tr("מ׳",`m`), wrongs:[P/2, P-4, s*s, s+4], text:tr(`לגדר מסביב לחצר ריבועית השתמשו ב־${P} מ׳ של גדר. מה אורך כל צלע של החצר?`,`${P} m of fence were used to go around a square yard. How long is each side of the yard?`),
      why:tr(`בריבוע 4 צלעות שוות: ${P} ÷ 4 = ${s} מ׳.`,`A square has 4 equal sides: ${P} ÷ 4 = ${s} m.`), hint:tr("הגדר = היקף. מחלקים ל־4 צלעות.",`The fence = the perimeter. Divide by 4 sides.`), steps:[`${P} ÷ 4 = ${s}`]}); }
  if(t===6){ const a=rnd(3,8), b=rnd(2,a-1), pr=pick([20,30,40,50,25]);
    return NQ({L, ans:a*b*pr, unit:tr("ש״ח",`shekels`), wrongs:[2*(a+b)*pr, a*b+pr, (a+b)*pr, a*b*pr+pr], text:tr(`שטיח מלבני מידותיו ${a} מ׳ על ${b} מ׳. כל מ״ר של שטיח עולה ${pr} ש״ח. כמה עולה השטיח?`,`A rectangular carpet is ${a} m by ${b} m. Each square m of carpet costs ${pr} shekels. How much does the carpet cost?`),
      why:tr(`השטח: ${a} × ${b} = ${a*b} מ״ר. המחיר: ${a*b} × ${pr} = ${fmtN(a*b*pr)} ש״ח.`,`The area: ${a} × ${b} = ${a*b} square m. The price: ${a*b} × ${pr} = ${fmtN(a*b*pr)} shekels.`), hint:tr("קודם השטח, ואחר כך כפול המחיר של מ״ר.",`First the area, then multiply by the price of one square m.`), steps:[tr(`שטח: ${a} × ${b} = ${a*b}`,`Area: ${a} × ${b} = ${a*b}`),`${a*b} × ${pr} = ${fmtN(a*b*pr)}`]}); }
  /* t7: area known, find fence */
  const b=rnd(3,12), a=rnd(b+1,20), A=a*b;
  return NQ({L, ans:2*(a+b), unit:tr("מ׳",`m`), wrongs:[A, a+b, 2*a, A/2], text:tr(`שטח של לול מלבני הוא ${A} מ״ר, ואורכו ${a} מ׳. כמה מטרים של גדר צריך כדי להקיף אותו?`,`A rectangular chicken coop has an area of ${A} square m, and it is ${a} m long. How many meters of fence are needed to go around it?`),
    why:tr(`קודם הרוחב: ${A} ÷ ${a} = ${b} מ׳. אחר כך ההיקף: 2 × (${a} + ${b}) = ${2*(a+b)} מ׳.`,`First the width: ${A} ÷ ${a} = ${b} m. Then the perimeter: 2 × (${a} + ${b}) = ${2*(a+b)} m.`), hint:tr("שני שלבים: מהשטח מוצאים את הרוחב, ואז מחשבים היקף.",`Two steps: find the width from the area, then find the perimeter.`),
    steps:[tr(`רוחב: ${A} ÷ ${a} = ${b}`,`Width: ${A} ÷ ${a} = ${b}`),tr(`היקף: 2 × (${a} + ${b}) = ${2*(a+b)}`,`Perimeter: 2 × (${a} + ${b}) = ${2*(a+b)}`)]});
}

/* ================= TOPICS / PARTS ================= */
const TOPICS=[
 {id:"n1",part:0,emoji:"🔤",name:tr("קריאה וכתיבה של מספרים",`Reading and writing numbers`),desc:tr("ממילים לספרות ומספרות למילים, עד מיליון",`From words to digits and from digits to words, up to a million`),gen:genN1,
  learn:[
   {t:tr("מחלקת האלפים",`The thousands group`),x:tr("במספר גדול שמים פסיק אחרי שלוש ספרות מימין. מה שמשמאל לפסיק — מספר האלפים. מה שמימין — שלוש ספרות: מאות, עשרות, יחידות.",`In a big number, put a comma after three digits from the right. To the left of the comma is the number of thousands. To the right are three digits: hundreds, tens, ones.`),e:tr("345,678 — קוראים: שלוש מאות ארבעים וחמישה אלף, שש מאות שבעים ושמונה.",`345,678 is read: three hundred forty-five thousand, six hundred seventy-eight.`)},
   {t:tr("אפסים שומרים מקום",`Zeros hold a place`),x:tr("כשאין מאות, עשרות או יחידות — כותבים 0. אחרי הפסיק תמיד יש בדיוק שלוש ספרות.",`When there are no hundreds, tens or ones, write 0. After the comma there are always exactly three digits.`),e:tr("שלושים אלף וחמש = 30,005 (ולא 3,005 ולא 30,5).",`Thirty thousand and five = 30,005 (not 3,005 and not 30,5).`)}]},
 {id:"n2",part:0,emoji:"🏛️",name:tr("ערך המקום",`Place value`),desc:tr("יחידות, עשרות, מאות, אלפים, עשרות אלפים ומאות אלפים",`Ones, tens, hundreds, thousands, ten thousands and hundred thousands`),gen:genN2,
  learn:[
   {t:tr("טבלת ערך המקום",`The place value chart`),x:tr("מימין לשמאל: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים. כל מקום שמאלה גדול פי 10.",`From right to left: ones, tens, hundreds, thousands, ten thousands, hundred thousands. Each place to the left is 10 times greater.`),e:tr("ב־473,215: הספרה 7 במקום עשרות האלפים, וערכה 70,000.",`In 473,215 the digit 7 is in the ten thousands place, and its value is 70,000.`)},
   {t:tr("ספרה מול ערך",`Digit and value`),x:tr("ספרה היא רק הסימן (0–9). הערך תלוי במקום: אותה ספרה 5 שווה 5, או 50, או 500,000.",`A digit is only the sign (0–9). The value depends on the place: the same digit 5 can be worth 5, or 50, or 500,000.`),e:tr("כמה מאות שלמות יש ב־34,567? 345 (ולא רק 5).",`How many whole hundreds are in 34,567? 345 (not just 5).`)}]},
 {id:"n3",part:0,emoji:"🧩",name:tr("פירוק והרכבה של מספרים",`Breaking up and building numbers`),desc:tr("300,000 + 40,000 + 5 ופירוקים לא רגילים",`300,000 + 40,000 + 5 and unusual ways of breaking up`),gen:genN3,
  learn:[
   {t:tr("פירוק לפי מקומות",`Breaking up by place`),x:tr("כל ספרה שאינה 0 הופכת למחובר לפי המקום שלה.",`Every digit that is not 0 becomes an addend according to its place.`),e:"405,320 = 400,000 + 5,000 + 300 + 20."},
   {t:tr("הרכבה",`Building`),x:tr("ממלאים טבלת ערך המקום. מקום שלא הוזכר — מקבל 0. ואפשר גם פירוק לא רגיל: 25 אלפים ו־34 מאות = 25,000 + 3,400 = 28,400.",`Fill in a place value chart. A place that is not mentioned gets 0. There are also unusual ways: 25 thousands and 34 hundreds = 25,000 + 3,400 = 28,400.`),e:tr("6 מאות אלפים ו־7 עשרות = 600,070.",`6 hundred thousands and 7 tens = 600,070.`)}]},
 {id:"n4",part:0,emoji:"⚖️",name:tr("השוואה וסידור מספרים",`Comparing and ordering numbers`),desc:tr("גדול, קטן, סידור, בונים מספר מספרות",`Greater, smaller, ordering, building a number from digits`),gen:genN4,
  learn:[
   {t:tr("איך משווים?",`How do you compare?`),x:tr("1) למספר עם יותר ספרות — ערך גדול יותר. 2) אם מספר הספרות שווה — משווים מהספרה השמאלית, ספרה אחרי ספרה, עד שיש הבדל.",`1) The number with more digits is greater. 2) If they have the same number of digits, compare from the leftmost digit, one digit after another, until there is a difference.`),e:tr("45,210 > 45,120 כי במקום המאות 2 > 1.",`45,210 > 45,120 because in the hundreds place 2 > 1.`)},
   {t:tr("הסימנים",`The signs`),x:tr("הפה של הסימן פתוח לכיוון המספר הגדול. > ״גדול מ־״, < ״קטן מ־״.",`The open mouth of the sign faces the greater number. > means "greater than", < means "less than".`),e:"99,999 < 100,000."}]},
 {id:"n5",part:0,emoji:"📏",name:tr("ישר המספרים ועיגול",`The number line and rounding`),desc:tr("קפיצות שוות, עיגול לעשרות, מאות, אלפים",`Equal jumps, rounding to tens, hundreds, thousands`),gen:genN5,
  learn:[
   {t:tr("ישר מספרים",`Number line`),x:tr("מחשבים כמה שווה קפיצה אחת: ההפרש בין שני מספרים ÷ מספר הקפיצות ביניהם. ואז סופרים קפיצות.",`Find how much one jump is worth: the difference between two numbers ÷ the number of jumps between them. Then count jumps.`),e:tr("בין 40,000 ל־50,000 יש 10 קפיצות — כל קפיצה 1,000.",`Between 40,000 and 50,000 there are 10 jumps, so each jump is 1,000.`)},
   {t:tr("עיגול",`Rounding`),x:tr("מסתכלים על הספרה שמימין למקום שאליו מעגלים. 0–4 ← למטה, 5–9 ← למעלה.",`Look at the digit to the right of the place you are rounding to. 0–4 → down, 5–9 → up.`),e:tr("34,672 לאלף הקרוב: הספרה 6 ← למעלה ← 35,000.",`34,672 to the nearest thousand: the digit 6 → up → 35,000.`)}]},
 {id:"n6",part:0,emoji:"➕",name:tr("חיבור וחיסור במספרים גדולים",`Adding and subtracting big numbers`),desc:tr("בטור עם העברה ופריטה, עוקב וקודם",`In columns with carrying and borrowing, the number before and after`),gen:genN6,
  learn:[
   {t:tr("חיבור בטור",`Adding in columns`),x:tr("כותבים ספרה מתחת לספרה לפי המקום. מחברים מימין לשמאל, ומעבירים 1 כשיש 10 או יותר.",`Write each digit under a digit in the same place. Add from right to left, and carry 1 when there are 10 or more.`),e:"64,280 + 9,750 = 74,030."},
   {t:tr("חיסור בטור",`Subtracting in columns`),x:tr("מחסרים מימין לשמאל. כשהספרה למעלה קטנה — פורטים 1 מהמקום שמשמאל. בודקים בחיבור!",`Subtract from right to left. When the top digit is smaller, borrow 1 from the place on the left. Check by adding!`),e:tr("300,000 − 45,678 = 254,322. בדיקה: 254,322 + 45,678 = 300,000.",`300,000 − 45,678 = 254,322. Check: 254,322 + 45,678 = 300,000.`)}]},
 {id:"n7",part:0,emoji:"✖️",name:tr("כפל וחילוק ב־10, 100, 1,000 וסדרות",`Multiplying and dividing by 10, 100, 1,000 and sequences`),desc:tr("מוסיפים ומורידים אפסים, ממשיכים סדרה",`Add and remove zeros, continue a sequence`),gen:genN7,
  learn:[
   {t:tr("כפל ב־10, 100, 1,000",`Multiplying by 10, 100, 1,000`),x:tr("כופלים ב־10 ← מוסיפים אפס אחד. ב־100 ← שני אפסים. ב־1,000 ← שלושה אפסים. חילוק — מורידים אפסים.",`Multiply by 10 → add one zero. By 100 → two zeros. By 1,000 → three zeros. When you divide, remove zeros.`),e:"345 × 100 = 34,500. 45,000 ÷ 1,000 = 45."},
   {t:tr("סדרות",`Sequences`),x:tr("מוצאים את ההפרש בין שני מספרים צמודים — זה הכלל. ממשיכים לפיו.",`Find the difference between two numbers next to each other. That is the rule. Continue with it.`),e:tr("45,200 ; 46,200 ; 47,200 ← הכלל: +1,000 ← הבא 48,200.",`45,200 ; 46,200 ; 47,200 → the rule: +1,000 → the next one is 48,200.`)}]},
 {id:"g1",part:1,emoji:"🔲",name:tr("היקף",`perimeter`),desc:tr("מלבן, ריבוע, מצולעים, צלע חסרה",`Rectangle, square, polygons, a missing side`),gen:genG1,
  learn:[
   {t:tr("מה זה היקף?",`What is perimeter?`),x:tr("היקף = האורך מסביב לצורה. מחברים את כל הצלעות. מודדים ביחידות אורך: ס״מ, מ׳.",`Perimeter = the length around a shape. Add all the sides. It is measured in units of length: cm, m.`),e:tr("מלבן 8 על 5: 8 + 5 + 8 + 5 = 26 ס״מ.",`An 8 by 5 rectangle: 8 + 5 + 8 + 5 = 26 cm.`)},
   {t:tr("ריבוע ומלבן",`Square and rectangle`),x:tr("ריבוע: צלע × 4. מלבן: 2 × (אורך + רוחב). ואם ההיקף ידוע — חצי היקף = אורך + רוחב.",`Square: side × 4. Rectangle: 2 × (length + width). If you know the perimeter: half of the perimeter = length + width.`),e:tr("היקף מלבן 30, אורך 9 ← 30 ÷ 2 = 15 ← רוחב 15 − 9 = 6.",`Perimeter of a rectangle 30, length 9 → 30 ÷ 2 = 15 → width 15 − 9 = 6.`)}]},
 {id:"g2",part:1,emoji:"🟩",name:tr("שטח והיקף במשבצות",`Area and perimeter on a grid`),desc:tr("סופרים משבצות בפנים וצלעות מסביב",`Count squares inside and edges around`),gen:genG2,
  learn:[
   {t:tr("שטח במשבצות",`Area on a grid`),x:tr("שטח = כמה משבצות מכסות את הצורה. סופרים את המשבצות בפנים.",`Area = how many squares cover the shape. Count the squares inside.`),e:tr("צורה של 9 משבצות — שטחה 9 יחידות שטח.",`A shape made of 9 squares has an area of 9 units.`)},
   {t:tr("היקף במשבצות",`Perimeter on a grid`),x:tr("היקף = כמה צלעות של משבצות יש מסביב לצורה. לא סופרים קווים בתוך הצורה!",`Perimeter = how many edges of squares are around the shape. Don't count lines inside the shape!`),e:tr("ריבוע של 2 על 2 משבצות: שטח 4, היקף 8.",`A square of 2 by 2 grid squares: area 4, perimeter 8.`)}]},
 {id:"g3",part:1,emoji:"📐",name:tr("שטח מלבן וריבוע",`Area of a rectangle and a square`),desc:tr("אורך × רוחב, סמ״ר ומ״ר, צלע חסרה",`Length × width, square cm and square m, a missing side`),gen:genG3,
  learn:[
   {t:tr("שטח מלבן",`Area of a rectangle`),x:tr("שטח = אורך × רוחב. היחידות ריבועיות: סמ״ר (סנטימטר רבוע), מ״ר (מטר רבוע).",`Area = length × width. The units are square units: square cm (square centimeter), square m (square meter).`),e:tr("מלבן 8 ס״מ על 5 ס״מ: 8 × 5 = 40 סמ״ר.",`An 8 cm by 5 cm rectangle: 8 × 5 = 40 square cm.`)},
   {t:tr("צלע חסרה",`A missing side`),x:tr("אם השטח והאורך ידועים — רוחב = שטח ÷ אורך. בריבוע: מחפשים מספר שכפול עצמו נותן את השטח.",`If you know the area and the length, width = area ÷ length. In a square: look for a number that gives the area when multiplied by itself.`),e:tr("שטח 48, אורך 8 ← רוחב 6. ריבוע בשטח 49 ← צלע 7.",`Area 48, length 8 → width 6. A square with area 49 → side 7.`)}]},
 {id:"g4",part:1,emoji:"🧱",name:tr("שטח והיקף של צורות מורכבות",`Area and perimeter of complex shapes`),desc:tr("צורת L, מלבן עם חור, צלעות חסרות",`L shape, a rectangle with a hole, missing sides`),gen:genG4,
  learn:[
   {t:tr("שטח של צורה מורכבת",`Area of a complex shape`),x:tr("מחלקים את הצורה למלבנים ומחברים את השטחים. או: מלבן שלם פחות החלק החסר.",`Divide the shape into rectangles and add the areas. Or: the whole rectangle minus the missing part.`),e:tr("צורת L: 4 × 10 + 6 × 3 = 40 + 18 = 58.",`L shape: 4 × 10 + 6 × 3 = 40 + 18 = 58.`)},
   {t:tr("צלע חסרה בהיקף",`A missing side in a perimeter`),x:tr("בצורה עם פינות ישרות: הצלע הארוכה שווה לסכום הצלעות הקצרות שמולה.",`In a shape with right-angle corners, the long side is equal to the sum of the short sides across from it.`),e:tr("למטה 12, למעלה 5 ו־□ ← □ = 12 − 5 = 7.",`Bottom 12, top 5 and □ → □ = 12 − 5 = 7.`)}]},
 {id:"g5",part:1,emoji:"🔄",name:tr("הקשר בין שטח להיקף",`How area and perimeter are connected`),desc:tr("אותו היקף — שטח שונה, הגדלת צלעות",`Same perimeter with a different area, making sides longer`),gen:genG5,
  learn:[
   {t:tr("אותו היקף, שטח שונה",`Same perimeter, different area`),x:tr("לשני מלבנים יכול להיות אותו היקף ושטח שונה (ולהפך). המלבן ״הכי ריבועי״ — השטח הכי גדול.",`Two rectangles can have the same perimeter and different areas (and the other way around). The rectangle that is closest to a square has the greatest area.`),e:tr("היקף 20: מלבן 9 על 1 ← שטח 9. מלבן 5 על 5 ← שטח 25.",`Perimeter 20: a 9 by 1 rectangle → area 9. A 5 by 5 rectangle → area 25.`)},
   {t:tr("הגדלת צלעות",`Making sides longer`),x:tr("מגדילים רק צלע אחת פי 2 ← השטח פי 2. מגדילים את שתי הצלעות פי 2 ← השטח פי 4.",`Make only one side 2 times longer → the area is 2 times greater. Make both sides 2 times longer → the area is 4 times greater.`),e:tr("3 על 4 = 12. 6 על 8 = 48 — פי 4.",`3 by 4 = 12. 6 by 8 = 48, which is 4 times greater.`)}]},
 {id:"w1",part:2,emoji:"📖",name:tr("בעיות מילוליות במספרים גדולים",`Word problems with big numbers`),desc:tr("תושבים, תרומות, ספרייה ואצטדיון",`Residents, donations, a library and a stadium`),gen:genW1,
  learn:[
   {t:tr("המתכון לבעיה מילולית",`The recipe for a word problem`),x:tr("1) קוראים עד הסוף. 2) מה ידוע? מה שואלים? 3) כותבים תרגיל. 4) פותרים. 5) בודקים שהתשובה הגיונית וכותבים אותה במשפט.",`1) Read to the end. 2) What do you know? What is being asked? 3) Write an exercise. 4) Solve it. 5) Check that the answer makes sense and write it in a sentence.`),e:tr("״ביחד״ ← חיבור. ״נשאר / בכמה יותר / ההפרש״ ← חיסור. ״בכל קופסה... בכמה קופסאות״ ← כפל.",`"Together" → add. "Left / how many more / the difference" → subtract. "In each box... in how many boxes" → multiply.`)}]},
 {id:"w2",part:2,emoji:"🏡",name:tr("בעיות מילוליות בשטח והיקף",`Word problems with area and perimeter`),desc:tr("גדר, ריצוף, שטיח וסיבובים מסביב למגרש",`Fences, tiles, carpets and laps around a field`),gen:genW2,
  learn:[
   {t:tr("שטח או היקף?",`Area or perimeter?`),x:tr("״מסביב, גדר, מסגרת, סרט, הקפה״ ← היקף. ״לכסות, לרצף, לצבוע, שטיח, דשא״ ← שטח.",`"Around, fence, frame, ribbon, lap" → perimeter. "Cover, tile, paint, carpet, grass" → area.`),e:tr("גדר לגינה 10 על 6 ← היקף 32 מ׳. דשא לגינה ← שטח 60 מ״ר.",`A fence for a 10 by 6 garden → perimeter 32 m. Grass for the garden → area 60 square m.`)}]}
];
const TOPIC_BY_ID = {}; TOPICS.forEach(t=>TOPIC_BY_ID[t.id]=t);
const PARTS=[
 {emoji:"🔢",name:tr("חלק א׳ — מספרים עד מיליון",`Part A: numbers up to a million`),desc:tr("קריאה, ערך המקום, השוואה, עיגול, חיבור וחיסור",`Reading, place value, comparing, rounding, adding and subtracting`)},
 {emoji:"📐",name:tr("חלק ב׳ — גאומטריה: שטח והיקף",`Part B: geometry, area and perimeter`),desc:tr("מלבן, ריבוע, משבצות וצורות מורכבות",`Rectangle, square, grids and complex shapes`)},
 {emoji:"📖",name:tr("חלק ג׳ — בעיות מילוליות",`Part C: word problems`),desc:tr("מספרים גדולים, שטח והיקף בחיים",`Big numbers, area and perimeter in real life`)}];

const TOPIC_HINTS = {
  n1:tr("קודם האלפים (לפני הפסיק), אחר כך שלוש ספרות אחרי הפסיק.",`First the thousands (before the comma), then three digits after the comma.`),
  n2:tr("מימין: יחידות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים.",`From the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands.`),
  n3:tr("כל ספרה לפי המקום שלה. מקום ריק — 0.",`Every digit by its place. An empty place gets 0.`),
  n4:tr("יותר ספרות — גדול יותר. אחרת משווים משמאל.",`More digits means greater. Otherwise compare from the left.`),
  n5:tr("קפיצה אחת = הפרש ÷ מספר קפיצות. בעיגול: 5 ומעלה — למעלה.",`One jump = the difference ÷ the number of jumps. In rounding: 5 or more, round up.`),
  n6:tr("בטור, מימין לשמאל, עם העברה או פריטה.",`In columns, from right to left, carrying or borrowing.`),
  n7:tr("כפל ב־10, 100, 1,000 — מוסיפים אפסים. חילוק — מורידים.","Multiplying by 10, 100, 1,000: add zeros. Dividing: remove zeros."),
  g1:tr("היקף = מחברים את כל הצלעות מסביב.",`Perimeter = add all the sides around.`),
  g2:tr("שטח — משבצות בפנים. היקף — צלעות מסביב.",`Area: the squares inside. Perimeter: the edges around.`),
  g3:tr("שטח = אורך × רוחב.",`Area = length × width.`),
  g4:tr("מחלקים למלבנים, או מלבן שלם פחות החסר.",`Divide into rectangles, or take the whole rectangle minus the missing part.`),
  g5:tr("מחשבים שטח והיקף לכל מלבן ומשווים.",`Find the area and the perimeter of each rectangle and compare.`),
  w1:tr("״ביחד״ — חיבור. ״נשאר / בכמה יותר״ — חיסור.",`"Together" means add. "Left / how many more" means subtract.`),
  w2:tr("מסביב — היקף. לכסות — שטח.",`Around means perimeter. Cover means area.`)
};

const BANK_N=450;
/* ================= BANKS: BANK_N unique questions per topic ================= */
function buildBank(topic, seed){
  srand(seed);
  const items=[]; const seen=new Set(); TR_.keep();
  let attempts=0;
  while(items.length<BANK_N && attempts<150000){
    attempts++;
    const L=(items.length%3)+1;
    let q=null;
    TR_.collect();
    try { q = topic.bankDraw ? topic.bankDraw(items.length) : topic.gen(L); } catch(e){ q=null; }
    if(!q || !Array.isArray(q.opts)) continue;
    if(q.open){ if(!(q.open.n>0&&q.open.d>0)) continue; } else { if(q.opts.length<2) continue; if(!q.opts.includes(q.ans)) continue; }
    const key=normKey(q);
    if(seen.has(key)) continue;
    seen.add(key);
    TR_.attach(q); q.lvl=L; q.bankIdx=items.length;
    if(!q.steps || !q.steps.length) q.steps = q.why? [q.why] : [];
    if(!q.hint) q.hint = fixMath(TOPIC_HINTS[topic.id]||tr("חשבו צעד־צעד.",`Calculate step by step.`));
    items.push(q);
  }
  return items;
}
