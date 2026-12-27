/* הכוכב החי (27/12/2026): ציור וחיים בתלת־ממד, WebGL1 בלי ספריות. המסך עצמו ב-shared/world.js, הדמויות ב-shared/planet-models.js.
   var p = PLANET(canvas, {still, on}); p.set({have, reg, egg, home, found}) · p.look(אזור) · p.focus(מדבקה) · p.hatch(מדבקה) · p.call(מי, אל מי) · p.night(bool) · p.stop()
   on: {tap(מדבקה או ''), egg(), move(מדבקה, [x,y,z]), meet(מדבקה, מדבקה), topic(מזהה), land(אזור), frame()}
   הכוכב הוא כדור ברדיוס 1, וכל נקודה שייכת למרכז האזור הקרוב אליה. כל אזור מקבל צבע וצמחייה לפי reg[i] = 0..1.
   PLANET.map({land:[סגנון לכל אזור], col:[[צבע, צבע]], n:[כמה בניינים], prop:[צמחייה]}) מחליף את האזורים לאזורי הכיתה (LEARN), ומחזיר מקומות לבניינים. בלי map: 8 אזורי המדבקות.
   p.set מקבל גם: build:[{id, p, m:[ציור לכל שלב], s: שלב, k: גודל}], marks:[ציור לכל אזור], tour:{pts, at, who}, ring:{m, n}, spans:[{a, b, k}] (גשרים בין אזורים). p.rise(id, משלב) מראה בניין שגדל.
   page:true = הכוכב בתוך דף הבית: האצבע מסובבת לצדדים, והדף ממשיך להיגלל. */
(function(G){
  'use strict';
  var PM = typeof module !== 'undefined' && module.exports ? require('./planet-models.js') : G.PM, RAD = Math.PI/180;
  var IDS = ['animals','food','space','sport','sea','dino','city','music'], SCALE = .27;

  /* ---------- חשבון ---------- */
  function dot(a, b){ return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
  function cross(a, b){ return [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]]; }
  function norm(a){ var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
  function mix(a, b, k){ return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k]; }
  function add(a, b, k){ return [a[0] + b[0]*k, a[1] + b[1]*k, a[2] + b[2]*k]; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ang(a, b){ return Math.acos(clamp(dot(a, b), -1, 1)); }
  function geo(lon, lat){ return [Math.sin(lon)*Math.cos(lat), Math.sin(lat), Math.cos(lon)*Math.cos(lat)]; }
  function lonlat(p){ return [Math.atan2(p[0], p[2]), Math.asin(clamp(p[1], -1, 1))]; }
  function tangent(p, d){ var t = add(d, p, -dot(d, p)); return Math.hypot(t[0], t[1], t[2]) < 1e-5 ? norm(cross(p, [.3, .1, .9])) : norm(t); }
  function step(p, to, a){ return norm(add(p.map(function(v){ return v*Math.cos(a); }), tangent(p, to), Math.sin(a))); }
  function mul(a, b){ var o = new Array(16), c, r, k, s; for (c = 0; c < 4; c++) for (r = 0; r < 4; r++) { s = 0; for (k = 0; k < 4; k++) s += a[k*4 + r]*b[c*4 + k]; o[c*4 + r] = s; } return o; }
  var HOME = IDS.map(function(_, i){ return geo((i%4*90 + (i > 3 ? 45 : 0))*RAD, (i > 3 ? -33 : 33)*RAD); }), CEN = HOME, LANDS = IDS.map(function(_, i){ return i; }), TINT = null, PROPS = null, SPOTS = [];
  function near(p){ var b = 0, s = -2, s2 = -2; CEN.forEach(function(c, i){ var d = dot(c, p); if (d > s) { s2 = s; s = d; b = i; } else if (d > s2) s2 = d; }); return [b, s - s2]; }
  function wob(p){ return norm([p[0] + .09*Math.sin(p[1]*9 + 1) + .04*Math.sin(p[2]*21), p[1] + .09*Math.sin(p[2]*8 + 2) + .04*Math.sin(p[0]*19), p[2] + .09*Math.sin(p[0]*9 + 4) + .04*Math.sin(p[1]*23)]); }
  function region(p){ return near(wob(p)); }
  function kind(p){ return LANDS[region(p)[0]]; }
  /* גובה הקרקע: גבעות עדינות, שטוח לים, לעיר ולמגרש */
  var HILL = [.05, .035, .06, .008, 0, .06, .008, .02];
  function ground(p){ var r = region(p), i = LANDS[r[0]], e = clamp(r[1]*6, 0, 1), n = .5 + .5*Math.sin(p[0]*7 + p[1]*3)*Math.sin(p[1]*8 - p[2]*4)*Math.cos(p[2]*6 + 1);
    if (i === 2) { var c = Math.sin(p[0]*17)*Math.sin(p[1]*17)*Math.sin(p[2]*17); return .02 + HILL[2]*n*e - (c > .35 ? .035*e : 0); }
    return i === 4 ? -.012*e : .014 + HILL[i]*n*e; }
  /* 8 מקומות באזור, במרחק שווה זה מזה, ומקום לביצה באמצע */
  function slot(r, k){ var c = HOME[r], l = lonlat(c), a = k*Math.PI/4 + .39, d = k%2 ? .5 : .32; return norm(add(add(c, [Math.cos(l[0]), 0, -Math.sin(l[0])], Math.cos(a)*d), tangent(c, [0, 1, 0]), Math.sin(a)*d)); }

  /* פיזור אחיד של n נקודות על הכוכב, מהמרכז החוצה, כדי שהמקצועות הראשונים יהיו מול הילד */
  function spread(n){ var o = [], i; for (i = 0; i < n; i++) { var y = (1 - (i + .5)*2/n)*.88; o.push(geo(i*2.39996, Math.asin(y))); } return o.sort(function(a, b){ return b[2] - a[2]; }); }
  /* מקומות לבניינים: סמל המקצוע במרכז, והנושאים סביבו, הכי רחוק שאפשר זה מזה ומהגבול */
  function map(m){
    if (!m) { CEN = HOME; LANDS = IDS.map(function(_, i){ return i; }); TINT = PROPS = null; SPOTS = []; return null; }
    CEN = spread(m.land.length); LANDS = m.land; TINT = m.col; PROPS = m.prop; var all = CEN.map(function(){ return []; }), i, N = 2600;
    for (i = 0; i < N; i++) { var y = 1 - (i + .5)*2/N, p = geo(i*2.39996, Math.asin(y)), r = region(p); if (r[1] > .1) all[r[0]].push(p); }
    SPOTS = CEN.map(function(c, r){ var o = [c], k; for (k = 0; k < m.n[r]; k++) { var best = null, far = -1; all[r].forEach(function(p){ var d = 9; o.forEach(function(q, j){ d = Math.min(d, ang(p, q)*(j ? 1 : .8)); }); d = Math.min(d, .16 + region(p)[1]*.9); if (d > far) { far = d; best = p; } }); o.push(best); }
      return o; });
    /* מקום פנוי לביצה: הכי רחוק מכל הבניינים, ומול הילד */
    var egg = null, top = -1; all.forEach(function(L, r){ if (LANDS[r] === 4) return; L.forEach(function(p){ if (p[2] < .2 || Math.abs(p[1]) > .6) return; var d = 9; SPOTS.forEach(function(o){ o.forEach(function(q){ d = Math.min(d, ang(p, q)); }); }); if (d > top) { top = d; egg = p; } }); });
    return {cen:CEN, spots:SPOTS, egg:egg};
  }

  /* ---------- בניית צורות: 14 מספרים לקודקוד: מקום, נורמל, צבע + זוהר, תנועה ---------- */
  function hex(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16)/255; }); }
  var ICO = {};
  function ico(n){
    if (ICO[n]) return ICO[n]; var g = (1 + Math.sqrt(5))/2, i, f;
    if (!n) { var v = [[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(norm);
      f = '0 11 5 0 5 1 0 1 7 0 7 10 0 10 11 1 5 9 5 11 4 11 10 2 10 7 6 7 1 8 3 9 4 3 4 2 3 2 6 3 6 8 3 8 9 4 9 5 2 4 11 6 2 10 8 6 7 9 8 1'.split(' ').map(function(k){ return v[k]; }); return ICO[0] = f; }
    var o = [], s = ico(n - 1); for (i = 0; i < s.length; i += 3) { var a = s[i], b = s[i + 1], c = s[i + 2], d = norm(mix(a, b, .5)), e = norm(mix(b, c, .5)), h = norm(mix(a, c, .5)); o.push(a, d, h, d, b, e, h, e, c, d, e, h); }
    return ICO[n] = o;
  }
  /* כל צורה מחזירה משולשים: [מקום, נורמל] */
  function shape(k, s){
    var o = [], i, j, n; function q(a, b, c, d){ o.push(a, b, c, a, c, d); }
    if (k === 's') return ico(Math.max(s[0], s[1], s[2]) > .16 ? 2 : 1).map(function(p){ return [p, p]; });
    if (k === 'b') { for (i = 0; i < 6; i++) { var ax = i >> 1, d = i & 1 ? 1 : -1, c = [[-1,-1],[1,-1],[1,1],[-1,1]].map(function(u){ var p = [0,0,0], m = [0,0,0]; p[ax] = d; m[ax] = d; p[(ax + 1)%3] = u[0]*d; p[(ax + 2)%3] = u[1]; return [p, m]; }); q(c[0], c[1], c[2], c[3]); } return o; }
    var N = Math.max(s[0], s[2]) > .15 || k === 't' ? 18 : 10;
    if (k === 't') { var th = s[2]/Math.max(s[0], s[1]), R = s[0] >= 1 ? 48 : 22; for (i = 0; i < R; i++) for (j = 0; j < 7; j++) { var T = function(i, j){ var a = i/R*6.28319, b = j/7*6.28319, r = 1 + th*Math.cos(b); return [[Math.cos(a)*r, Math.sin(a)*r, Math.sin(b)], [Math.cos(a)*Math.cos(b), Math.sin(a)*Math.cos(b), Math.sin(b)]]; }; q(T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)); } return o; }
    if (k === 'h') { for (i = 0; i < N; i++) for (j = 0; j < 5; j++) { var H = function(i, j){ var a = -i/N*6.28319, b = j/5*1.5708, p = [Math.cos(a)*Math.cos(b), Math.sin(b), Math.sin(a)*Math.cos(b)]; return [p, p]; }; q(H(i, j), H(i + 1, j), H(i + 1, j + 1), H(i, j + 1)); } return o; }
    for (i = 0; i < N; i++) { var a = -i/N*6.28319, b = -(i + 1)/N*6.28319, A = [Math.cos(a), 0, Math.sin(a)], B = [Math.cos(b), 0, Math.sin(b)], y = k === 'k' ? .5 : 0, U = [0, 1, 0], W = [0, -1, 0], a0 = [[A[0],-1,A[2]], [A[0],y,A[2]]], b0 = [[B[0],-1,B[2]], [B[0],y,B[2]]];
      if (k === 'k') o.push(a0, b0, [[0,1,0], norm([A[0] + B[0], 1, A[2] + B[2]])]); else { q(a0, b0, [[B[0],1,B[2]], B], [[A[0],1,A[2]], A]); o.push([[A[0],1,A[2]], U], [[B[0],1,B[2]], U], [[0,1,0], U]); }
      o.push([[B[0],-1,B[2]], W], [[A[0],-1,A[2]], W], [[0,-1,0], W]); }
    return o;
  }
  function rot(v, r){ var a, c, s; a = r[0]*RAD; c = Math.cos(a); s = Math.sin(a); v = [v[0], v[1]*c - v[2]*s, v[1]*s + v[2]*c]; a = r[1]*RAD; c = Math.cos(a); s = Math.sin(a); v = [v[0]*c + v[2]*s, v[1], -v[0]*s + v[2]*c]; a = r[2]*RAD; c = Math.cos(a); s = Math.sin(a); return [v[0]*c - v[1]*s, v[0]*s + v[1]*c, v[2]]; }
  function part(out, k, col, at, s, r, anim, side){
    var c = hex(PM.COL[col]), glow = PM.GLOW.indexOf(col) >= 0 ? 1 : 0, a = [0, 0, 0, 0], sz = k === 't' ? [s[0], s[1], s[2]] : s;
    if (anim === 'L') a = [at[1] + s[1]*.8, at[2], 1, side > 0 ? 0 : 3.14 ]; else if (anim === 'W') a = [at[1], at[2], 2, 0]; else if (anim === 'F') a = [at[0] - side*s[0]*.9, at[1], 3, side > 0 ? 0 : 3.14];
    else if (anim === 'P') a = [at[0], at[2], 4, 0]; else if (anim === 'T') a = [0, -.25, 5, at[2]]; else if (anim === 'C') a = [0, .66, 6, 0];
    if (anim === 'L' && at[2] < 0) a[3] += 3.14;
    shape(k, s).forEach(function(v){
      var p = rot([v[0][0]*sz[0], v[0][1]*sz[1], v[0][2]*sz[2]], r), n = norm(rot([v[1][0]/sz[0], v[1][1]/sz[1], v[1][2]/sz[2]], r));
      out.push(p[0] + at[0], p[1] + at[1], p[2] + at[2], n[0], n[1], n[2], c[0], c[1], c[2], glow, a[0], a[1], a[2], a[3]);
    });
  }
  /* מתרגם את רשימת החלקים (ראו planet-models.js) למערך קודקודים */
  function build(src){
    var out = [], gray = src[0] === '!'; if (gray) src = src.slice(1);   /* "!" בהתחלה: הכול באפור, לדבר שעוד לא נבנה */
    src.split(';').forEach(function(t){
      var two = t[0] === '*', w = t.replace(/^\*/, '').trim().split(/\s+/), an = '', k = w[0], n;
      if (w[w.length - 1][0] === '~') an = w.pop()[1];
      if (k === 'E') { n = w.slice(1).map(Number); [1, -1].forEach(function(s){ var x = n[0]*s, y = n[1], z = n[2], r = n[3];
        part(out, 's', 'w', [x, y, z], [r, r*1.12, r*.55], [0, 0, 0], '', s); part(out, 's', 'k', [x*.93, y, z + r*.42], [r*.58, r*.72, r*.3], [0, 0, 0], '', s); part(out, 's', 'w', [x*.93 + r*.2, y + r*.3, z + r*.7], [r*.2, r*.2, r*.1], [0, 0, 0], '', s); }); return; }
      if (k === 'M') { n = w.slice(1).map(Number); part(out, 's', 'k', [0, n[0], n[1]], [n[2]*.8, n[2]*.42, .02], [0, 0, 0], ''); part(out, 's', 'P', [0, n[0] - n[2]*.18, n[1] + .008], [n[2]*.45, n[2]*.2, .018], [0, 0, 0], ''); return; }
      if (k === 'Q' || k === 'D') { n = w.slice(2).map(Number); var h = k === 'Q' ? n[3] : n[2], r = k === 'Q' ? n[2] : n[1];
        [1, -1].forEach(function(s){ (k === 'Q' ? [n[1], -n[1]] : [0]).forEach(function(z){ part(out, 'c', w[1], [n[0]*s, h, z], [r, h, r], [0, 0, 0], 'L', s); }); }); return; }
      n = w.slice(2).map(Number); var ro = n.length > 6 ? n.slice(6) : [0, 0, 0];
      part(out, k, w[1], n.slice(0, 3), n.slice(3, 6), ro, an, n[0] < 0 ? -1 : 1);
      if (two) { part(out, k, w[1], [-n[0], n[1], n[2]], n.slice(3, 6), [ro[0], -ro[1], -ro[2]], an, n[0] < 0 ? 1 : -1); }
    });
    if (gray) for (var i = 0; i < out.length; i += 14) { var y = out[i + 6]*.3 + out[i + 7]*.5 + out[i + 8]*.2; out[i + 6] = y*.35 + .52; out[i + 7] = y*.35 + .52; out[i + 8] = y*.35 + .58; out[i + 9] = 0; }
    return new Float32Array(out);
  }
  var LAND = [['#8FD36B','#6BBF5C'],['#FFC9DE','#FFE3B8'],['#8D7BC9','#6E5CAE'],['#5FC66E','#7BD982'],['#3FA9E8','#2F8FD6'],['#B9C75A','#8DAA4B'],['#C9CEDA','#AEB6C6'],['#B07BD8','#8E5CC0']].map(function(a){ return a.map(hex); });
  /* רק הצורה. הצבע של כל אזור, הגבולות, הכבישים והפסים נצבעים בכל נקודה (FS, K=1), כדי שהקווים יהיו חלקים */
  function land(){
    var t = ico(5), out = new Float32Array(t.length*14), o = 0, i, k;
    for (i = 0; i < t.length; i += 3) {
      var q = [t[i], t[i + 1], t[i + 2]].map(function(p){ var h = 1 + ground(p); return [p[0]*h, p[1]*h, p[2]*h]; });
      var n = norm(cross(add(q[1], q[0], -1), add(q[2], q[0], -1)));
      for (k = 0; k < 3; k++) { out.set([q[k][0], q[k][1], q[k][2], n[0], n[1], n[2], 1, 1, 1, 0, 0, 0, 0, 0], o); o += 14; }
    }
    return out;
  }
  var rules = {IDS:IDS, CEN:CEN, build:build, region:region, ground:ground, slot:slot, ang:ang, land:land, map:map};
  if (typeof module !== 'undefined' && module.exports) { module.exports = rules; return; }

  /* ---------- ציור ---------- */
  var VS = 'precision highp float;attribute vec3 p,n;attribute vec4 c,a;uniform mat4 V,M;uniform vec4 U;uniform float K;varying vec3 N,P;varying vec4 vC;' +
    'vec2 r(vec2 v,float g){float s=sin(g),c=cos(g);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}' +
    'void main(){vec3 q=p,m=n;vC=c;if(a.z>.5){float g;if(a.z<1.5){g=sin(U.x*12.+a.w)*.65*U.y;q.yz=a.xy+r(q.yz-a.xy,g);m.yz=r(m.yz,g);}else if(a.z<2.5){g=U.w;q.yz=a.xy+r(q.yz-a.xy,g);m.yz=r(m.yz,g);}' +
    'else if(a.z<3.5){g=(sin(U.x*(3.+U.y*11.))*(.18+U.y*.55))*cos(a.w);q.xy=a.xy+r(q.xy-a.xy,g);m.xy=r(m.xy,g);}else if(a.z<4.5){g=U.x*16.;q.xz=a.xy+r(q.xz-a.xy,g);m.xz=r(m.xz,g);}' +
    'else if(a.z<5.5){g=sin(U.x*(3.+U.y*7.)+a.w*3.)*.28;q.xz=a.xy+r(q.xz-a.xy,g);m.xz=r(m.xz,g);}else{g=U.x*.6;q.xy=a.xy+r(q.xy-a.xy,g);m.xy=r(m.xy,g);}}' +
    'if(K<.5){q.y*=U.z;q.xz*=2.-U.z;}vec4 w=M*vec4(q,1.);P=w.xyz;N=mat3(M)*m;gl_Position=V*w;}';
  var FS = 'precision highp float;varying vec3 N,P;varying vec4 vC;uniform vec3 L,E;uniform float D,T,K;uniform vec4 X;uniform float S[#],Y[#];uniform vec3 Q[#],A[#],B[#];' +
    'vec4 land(vec3 p){vec3 w=normalize(p+.09*sin(p.yzx*vec3(9.,8.,9.)+vec3(1.,2.,4.))+.04*sin(p.zxy*vec3(21.,19.,23.))),q=Q[0],a=A[0],b=B[0];float m=-2.,k=-2.,s=0.,g=0.;' +
    'for(int i=0;i<#;i++){float d=dot(Q[i],w);if(d>m){k=m;m=d;g=Y[i];s=S[i];q=Q[i];a=A[i];b=B[i];}else if(d>k)k=d;}float e=m-k;vec3 r=normalize(cross(vec3(0.,1.,0.),q));vec2 u=vec2(dot(p,r),dot(p,cross(q,r)));' +
    'float t=.5+.5*sin(p.x*23.+p.y*11.)*sin(p.y*19.+p.z*13.);vec3 c=mix(a,b,t);if(g>2.5&&g<3.5){c=mix(a,b,smoothstep(-.12,.12,sin(u.x*26.)));float l=abs(length(u)-.2);c=mix(vec3(1.),c,smoothstep(.007,.011,l));c=mix(vec3(1.),c,max(smoothstep(.007,.011,abs(u.y)),step(.62,abs(u.x))));}' +
    'if(g>5.5&&g<6.5){vec2 h=abs(fract(u*2.3+.25)-.5);float l=min(h.x,h.y);c=mix(vec3(.36,.39,.5),c,smoothstep(.075,.085,l));vec2 f=fract(u*14.);c=mix(vec3(1.,.88,.45),c,max(smoothstep(.008,.014,l),step(.5,h.x<h.y?f.y:f.x)));}' +
    'if(g>6.5)c=mix(b,a,smoothstep(-.1,.1,sin(length(u)*34.)));vec3 z=vec3(.98,.91,.70);float o=smoothstep(.028,.04,e),wt=0.;if(g>3.5&&g<4.5){float f=sin(e*60.-T*1.4);c=mix(vec3(.75,.94,1.),c,smoothstep(.04,.075,e+.008*f));wt=o;}c=mix(z,c,o);' +
    'float y=dot(c,vec3(.3,.5,.2));return vec4(mix(vec3(y*.5+.33),c,s),wt>.5?-1.-s:0.);}' +
    'void main(){if(K>2.5){vec3 n=normalize(N),v=normalize(E-P);float f=pow(clamp(1.-abs(dot(n,v)),0.,1.),1.5);gl_FragColor=vec4(X.rgb,1.)*(1.-f)*X.a;return;}if(K>1.5){gl_FragColor=X*X.a;gl_FragColor.a=X.a;return;}' +
    'vec3 n=normalize(N),v=normalize(E-P),u=normalize(P);float w=0.;vec4 C=K>.5?land(u):vC;if(C.a<-.5){w=-C.a-1.;n=normalize(n+.10*vec3(sin(P.y*42.+T*1.7),sin(P.z*38.+T*1.3),sin(P.x*40.-T*1.5)));}' +
    'float d=dot(n,L),k=clamp(d*.62+.38,0.,1.);vec3 c=C.rgb;vec3 day=c*(mix(vec3(.62,.6,.78),vec3(1.03,1.,.94),k)+.10*max(dot(n,u),0.));vec3 nt=c*(vec3(.24,.27,.52)+vec3(.24,.27,.36)*k);vec3 o=mix(nt,day,D);' +
    'float s=pow(max(dot(n,normalize(L+v)),0.),C.a<-.5?90.:34.);o+=s*(C.a<-.5?.4*w:K>.5?.0:.24)*mix(.35,1.,D);o+=pow(1.-max(dot(n,v),0.),3.)*vec3(.20,.24,.34)*mix(.5,1.,D);if(C.a>.5)o=mix(o,C.rgb*1.08,mix(.86,.45,D));gl_FragColor=vec4(min(o,1.),1.);}';

  G.PLANET = function(cv, opt){
    var gl = cv.getContext('webgl', {antialias:true, alpha:true, premultipliedAlpha:true}) || cv.getContext('experimental-webgl'); if (!gl) return null;
    var prog, U = {}, mesh = {}, dead = false, still = !!opt.still, on = opt.on || {}, IDM = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
    var st = {have:[], reg:CEN.map(function(){ return 0; }), egg:null, found:{}}, page = !!opt.page, blds = [], tours = null, rising = null, lastDraw = 0, shown = st.reg.slice(), who = {}, props = [], bits = [], T0 = 0, last = 0, time = 0, spin = 0, dark = 0, night = 0, sel = '', beat = 0, slow = 0, ratio = Math.min(window.devicePixelRatio || 1, opt.page ? 1.6 : 2);
    var cam = {lon:0, lat:.3, h:3.4}, goal = null, VP = IDM, eye = [0,0,4], W = 1, H = 1, LT = [0,1,0], egg = {jig:0, hide:0}, hatching = null, inertia = [0, 0];

    function init(){
      prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(s){ var h = gl.createShader(s[0]); gl.shaderSource(h, s[1].replace(/#/g, CEN.length)); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); });
      ['p','n','c','a'].forEach(function(n, i){ gl.bindAttribLocation(prog, i, n); }); gl.linkProgram(prog); gl.useProgram(prog);
      ['V','M','U','S','K','L','E','D','T','X','Q','A','B','Y'].forEach(function(n){ U[n] = gl.getUniformLocation(prog, n); }); mesh = {};
      for (var i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
      var flat = function(a){ return [].concat.apply([], a); }; gl.uniform3fv(U.Q, flat(CEN)); var tint = TINT ? TINT.map(function(a){ return a.map(hex); }) : LAND; gl.uniform3fv(U.A, flat(tint.map(function(l){ return l[0]; }))); gl.uniform3fv(U.B, flat(tint.map(function(l){ return l[1]; }))); gl.uniform1fv(U.Y, LANDS);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    function get(k, f){ var m = mesh[k]; if (m) return m; var d = f(); m = mesh[k] = {b:gl.createBuffer(), n:d.length/14}; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return m; }
    function draw(m){ gl.bindBuffer(gl.ARRAY_BUFFER, m.b); [[3,0],[3,12],[4,24],[4,40]].forEach(function(a, i){ gl.vertexAttribPointer(i, a[0], gl.FLOAT, false, 56, a[1]); }); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
    function model(src){ return get(src, function(){ return build(src); }); }
    function basis(pos, up, f, s){ var r = cross(up, f); return [r[0]*s, r[1]*s, r[2]*s, 0, up[0]*s, up[1]*s, up[2]*s, 0, f[0]*s, f[1]*s, f[2]*s, 0, pos[0], pos[1], pos[2], 1]; }
    function put(src, M, move, sq, k){ gl.uniformMatrix4fv(U.M, false, M); gl.uniform4f(U.U, time, move || 0, sq || 1, spin); draw(model(src)); }

    /* ---------- תושבים ---------- */
    /* דמות לא נולדת בתוך בניין: זזים הצידה עד שיש מקום */
    function free(p){ for (var i = 0; i < 30; i++) { var q = i ? norm(add(add(p, tangent(p, [0, 1, .1]), Math.sin(i*2.4)*.06*Math.sqrt(i)), cross(p, tangent(p, [0, 1, .1])), Math.cos(i*2.4)*.06*Math.sqrt(i))) : p, bad = SPOTS.some(function(o){ return o.some(function(x){ return ang(x, q) < .13; }); }); if (!bad) return q; } return p; }
    function rnd(a, b){ return a + Math.random()*(b - a); }
    function resident(e, r, k){
      var m = PM.get(e), p = st.home[e] || free(slot(r, k));
      return {e:e, r:r, m:m[0], how:m[1], s:SCALE*m[2]*(SPOTS.length ? .78 : 1), p:p, home:p, to:null, f:tangent(p, [0, -1, .2]), wait:rnd(.5, 4), up:0, y:0, sq:1, born:1, move:0, held:false, ph:rnd(0, 6), lift:m[1] === 'fly' ? .1 : 0, lean:{drive:.22, fly:.35}[m[1]] || .45};
    }
    function set(s){
      var old = who; st = s; st.home = s.home || {}; who = {};
      s.have.forEach(function(h){ who[h.e] = old[h.e] || resident(h.e, h.r, h.k); });
      var old2 = {}; blds.forEach(function(x){ old2[x.id] = x; }); blds = (s.build || []).map(function(x){ var o = old2[x.id]; return {id:x.id, p:x.p, m:x.m, s:x.s, k:x.k, r:region(x.p)[0], f:tangent(x.p, [0, -1, .25]), born:1, show:o ? o.show : x.s}; });
      if (!rising) blds.forEach(function(x){ x.show = x.s; });
      tours = s.tour || null; if (tours) tours.path = trail(tours.pts);
      props = []; CEN.forEach(function(c, r){ var L = PROPS ? PROPS[r] : PM.PROP[IDS[r]], n = PROPS ? 16 : 14; for (var i = 0; i < n; i++) { var a = i*2.4 + r, d = .24 + .5*Math.sqrt((i + .5)/n), l = lonlat(c), p = norm(add(add(c, [Math.cos(l[0]), 0, -Math.sin(l[0])], Math.cos(a)*d), tangent(c, [0, 1, 0]), Math.sin(a)*d)), g = region(p);
        if (g[0] !== r || g[1] < .06) continue; for (var k = 0, bad = false; !SPOTS.length && k < 8; k++) if (ang(p, slot(r, k)) < .15) bad = true; blds.forEach(function(x){ if (ang(p, x.p) < .15) bad = true; }); if (st.egg && st.egg.p && ang(p, st.egg.p) < .2) bad = true; if (bad) continue;
        props.push({p:p, m:L[i%L.length], r:r, at:(i + 1)/n, s:(PROPS ? .15 : .2)*(1 + .25*Math.sin(i*5)), f:tangent(p, [Math.sin(i*3), -1, .2])}); } });
    }
    /* שביל המסע: נקודות על הקשת הקצרה בין תחנה לתחנה */
    function trail(P){ var o = []; for (var i = 0; i + 1 < P.length; i++) { var p = P[i], d = ang(p, P[i + 1]), n = Math.max(2, Math.round(d/.085)), k; for (k = 1; k < n; k++) o.push({p:step(p, P[i + 1], d*k/n), leg:i, h:Math.sin(k/n*Math.PI)}); } return o; }
    function eggAt(){ return st.egg.p || HOME[st.egg.r]; }
    function target(w){ var best = null, far = -1; for (var i = 0; i < 5; i++) { var a = rnd(0, 6.3), d = rnd(.08, .3), t = tangent(w.home, [0, 1, .01]), p = norm(add(add(w.home, t, Math.cos(a)*d), cross(w.home, t), Math.sin(a)*d)), m = 9; if (region(p)[0] !== region(w.home)[0]) continue; for (var e in who) if (who[e] !== w) m = Math.min(m, ang(p, who[e].p)); blds.forEach(function(x){ m = Math.min(m, ang(p, x.p)*.8); }); if (m > far) { far = m; best = p; } } return best; }
    var SPEED = {walk:.17, hop:.2, swim:.22, drive:.34, fly:.2, still:.13};
    function live(w, dt){
      var sleep = night && !/🦉|🌙|🌟/.test(w.e) && (w.how === 'walk' || w.how === 'hop'), v = SPEED[w.how];
      if (w.born < 1) w.born = Math.min(1, w.born + dt*1.3);
      if (w.held) { w.move += (1 - w.move)*.2; w.up += (.16 - w.up)*.25; return; }
      if (w.join) { var j = who[w.join]; if (!j || ang(w.p, j.p) < .2) { w.join = ''; w.to = null; w.wait = 5; w.home = w.p; if (j) { face(w, j); if (on.move) on.move(w.e, w.p); if (on.meet) on.meet(w.e, j.e); } } else { w.to = j.p; v = .75; } }
      if (!w.to) { w.move += (0 - w.move)*.15; w.wait -= dt; if (w.wait < 0 && !still && !sleep && w.how !== 'still' && sel !== w.e) { w.to = target(w); w.wait = rnd(1.5, 6); } }
      else { var d = ang(w.p, w.to); if (d < .02) { w.to = null; if (w.how !== 'drive' || Math.random() < .4) w.want = tangent(w.p, add(eye, w.p, -1)); } else { w.want = null; w.f = norm(mix(w.f, tangent(w.p, w.to), .12)); w.p = step(w.p, w.to, Math.min(d, v*dt)); w.move += (1 - w.move)*.2; } }
      if (w.want && !w.to) w.f = norm(mix(w.f, w.want, .08)); w.f = tangent(w.p, w.f);
      w.up += (0 - w.up)*.2; if (w.jump > 0) { w.jump -= dt*1.7; if (w.jump < 0) w.jump = 0; }
    }
    function face(a, b){ a.want = tangent(a.p, b.p); b.want = tangent(b.p, a.p); }
    function height(w){
      var y = ground(w.p), sea = kind(w.p) === 4, t = time + w.ph, h = w.up + w.lift, sq = 1; if (sea) y = Math.max(y, -.012);
      if (w.jump) h += Math.sin(w.jump*Math.PI)*.2;
      if (still) return [y + h, 1];
      if (w.how === 'fly') h += Math.sin(t*1.6)*.025;
      else if (w.how === 'hop') { var q = Math.abs(Math.sin(t*(w.move > .3 ? 6 : 1.6))); h += q*(.02 + .09*w.move); sq = .92 + .1*q; }
      else if (w.how === 'swim') { if (w.move > .3) h += Math.sin(t*3.4)*.07 - .015; else h += Math.sin(t*2)*.012 - .015; }
      else if (w.how === 'walk') { h += Math.abs(Math.sin(t*6))*.012*w.move; sq = 1 + Math.sin(t*2.2)*.018; }
      else if (w.how === 'drive') h += Math.abs(Math.sin(t*15))*.004*w.move; else sq = 1 + Math.sin(t*2)*.02;
      if (beat && !w.move) { sq += Math.sin(time*2*Math.PI*1.9)*.06; h += Math.abs(Math.sin(time*Math.PI*1.9))*.03; }
      return [y + h, sq];
    }
    function where(w){ var h = 1 + height(w)[0] + w.s*.5; return w.p.map(function(v){ return v*h; }); }
    function project(p){ var x = VP[0]*p[0] + VP[4]*p[1] + VP[8]*p[2] + VP[12], y = VP[1]*p[0] + VP[5]*p[1] + VP[9]*p[2] + VP[13], w = VP[3]*p[0] + VP[7]*p[1] + VP[11]*p[2] + VP[15]; return [(x/w*.5 + .5)*W, (.5 - y/w*.5)*H, w]; }
    function seen(p){ var n = norm(p); return dot(add(eye, n, -1), n) > 0; }   /* מעל האופק */

    /* ---------- מצלמה ---------- */
    function camera(dt){
      if (goal) { var k = still ? 1 : 1 - Math.pow(.02, dt), g = goal.who && who[goal.who] ? lonlat(who[goal.who].p) : [goal.lon, goal.lat], d = g[0] - cam.lon; d -= Math.round(d/6.28319)*6.28319; cam.lon += d*k; cam.lat += (clamp(g[1], -1.2, 1.2) - cam.lat)*k; if (goal.h) cam.h += (goal.h - cam.h)*k; if (!goal.who && Math.abs(d) < .004 && (!goal.h || Math.abs(goal.h - cam.h) < .01)) goal = null; }
      else if (!drag && !still) { cam.lon += inertia[0]*dt; cam.lat = clamp(cam.lat + inertia[1]*dt, -1.2, 1.2); inertia[0] *= Math.pow(.06, dt); inertia[1] *= Math.pow(.06, dt); }
      var p = geo(cam.lon, cam.lat), t = tangent(p, [0, 1, 0]), z = clamp((cam.h - .9)/2.3, 0, 1), tilt = (70 - 48*Math.pow(z, 1.4))*RAD, at = p.map(function(v){ return v*1.24*(1 - z); }), e = add(add(p.map(function(v){ return v*1.05; }), p, cam.h*Math.cos(tilt)), t, -cam.h*Math.sin(tilt)*(1 - z*.35));
      eye = e; var f = norm(add(at, e, -1)), r = norm(cross(f, t)), u = cross(r, f), n = .1, q = 1/Math.tan(19*RAD), asp = W/H, F = 12;
      var view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1], P = [q/asp, 0, 0, 0, 0, q, 0, 0, 0, 0, -(F + n)/(F - n), -1, 0, 0, -2*F*n/(F - n), 0];
      VP = mul(P, view); LT = norm(add(add(f.map(function(v){ return -v*.55; }), u, .75), r, .6));
    }
    function far(){ return 3.05*Math.max(1, H/W*.98); }

    /* ---------- תמונה אחת ---------- */
    var BLOB = 's k 0 0 0 1 .001 1', BOWL = PM.shell;
    function shadow(p, h, s){ var n = p, g = 1 + ground(p) + .006, M = basis(p.map(function(v){ return v*g; }), n, tangent(n, [0, 1, .1]), s); gl.uniform4f(U.X, .06, .05, .2, clamp(.24 - h*.9, .05, .24)); gl.uniformMatrix4fv(U.M, false, M); draw(model(BLOB)); }
    function frame(now){
      if (dead) return; if (!cv.isConnected) return stop(); requestAnimationFrame(frame);
      if (page && (now - lastDraw < 30 || !visible)) { if (!visible) last = now; return; } lastDraw = now;   /* בדף הבית: 30 תמונות בשנייה, ורק כשרואים אותו */
      if (document.hidden || gl.isContextLost()) { last = now; return; }
      var ms = now - last, dt = Math.min(.05, ms/1000 || .016); last = now; time += dt; spin += dt*9;
      if (ms > (page ? 60 : 34) && ms < 400) { if (++slow > 45 && ratio > 1) { ratio = Math.max(1, ratio*.75); slow = 0; } } else if (slow > 0) slow -= .5;
      var bw = cv.clientWidth, bh = cv.clientHeight; if (!bw) return; if (cv.width !== Math.round(bw*ratio) || cv.height !== Math.round(bh*ratio)) { cv.width = Math.round(bw*ratio); cv.height = Math.round(bh*ratio); } W = bw; H = bh;
      dark += ((night ? 1 : 0) - dark)*(still ? 1 : 1 - Math.exp(-dt*3.5)); shown.forEach(function(v, i){ shown[i] += (st.reg[i] - v)*(still ? 1 : 1 - Math.exp(-dt*2)); });
      var e, w, i; for (e in who) live(who[e], dt); if (drag && drag.w) carry(); camera(dt);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
      gl.uniformMatrix4fv(U.V, false, VP); gl.uniform3fv(U.L, LT); gl.uniform3fv(U.E, eye); gl.uniform1f(U.D, 1 - dark); gl.uniform1f(U.T, still ? 0 : time); gl.uniform1fv(U.S, shown);
      gl.uniform1f(U.K, 1); gl.uniformMatrix4fv(U.M, false, IDM); gl.uniform4f(U.U, time, 0, 1, 0); draw(get('land', land));
      gl.uniform1f(U.K, 0);
      props.forEach(function(p){ var k = clamp((shown[p.r]*1.05 - p.at)*6 + .4, 0, 1); if (k <= .02 || !seen(p.p)) return; var g = 1 + ground(p.p) - .008; put(p.m, basis(p.p.map(function(v){ return v*g; }), p.p, p.f, p.s*k), 0, still ? 1 : 1 + Math.sin(time*1.7 + p.at*20)*.015); });
      var ride = st.found.turtle && who['🐢'] && who['🛹'] && !who['🛹'].held && !who['🐢'].held ? who['🛹'] : null, list = [];
      if (ride) { var tt = who['🐢']; tt.p = ride.p; tt.f = ride.f; tt.to = null; tt.home = ride.home; }
      for (e in who) { w = who[e]; if (hatching && hatching.e === e && hatching.t < 1.15) continue; if (seen(w.p)) list.push(w); }
      list.forEach(function(w){ var h = height(w), k = w.born < 1 ? 1 + Math.sin(w.born*9)*(1 - w.born)*.5 - Math.pow(1 - w.born, 3) : 1, up = 1 + h[0]; if (ride && w.e === '🐢') up = 1 + height(ride)[0] + .29*ride.s;
        w.at = up; var pos = w.p.map(function(v){ return v*up; }), U0 = norm(add(w.p, norm(add(eye, pos, -1)), w.lean));   /* נשענים קצת אל הצופה, כדי שרואים פנים ולא קודקוד */
        put(w.m, basis(pos, U0, tangent(U0, w.f), w.s*k*(sel === w.e ? 1.12 : 1)), w.how === 'drive' && !w.move ? 0 : w.move, h[1]);
        if (st.found.egg && w.e === '🦕') { var b = step(w.p, add(w.p, cross(w.p, w.f), .3), .17); put(w.m, basis(b.map(function(v){ return v*(1 + ground(b) + Math.abs(Math.sin(time*5))*.02); }), b, tangent(b, w.f), w.s*.4), 1, 1); } });
      town(dt); nest(dt);
      if (!still) for (i = 0; i < (page ? 3 : 5); i++) { var cp = geo(i*1.31 + time*.03, Math.sin(i*2.1)*.75); put(PM.cloud, basis(cp.map(function(v){ return v*1.42; }), cp, tangent(cp, [0, 1, 0]), .11 + .03*(i%3)), 0, 1); }
      bits = bits.filter(function(b){ b.l -= dt; if (b.l <= 0) return false; b.v = add(b.v, norm(b.p), -1.6*dt); b.p = add(b.p, b.v, dt); put(b.m, basis(b.p, norm(b.p), tangent(norm(b.p), [0, 1, .1]), b.s*Math.min(1, b.l*2)), 0, 1); return true; });
      /* צללים, קשתות של אזורים מלאים, ואטמוספרה */
      gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(U.K, 2); list.forEach(function(w){ if (kind(w.p) !== 4 || w.lift) shadow(w.p, w.at - 1 - ground(w.p), w.s*.3); });
      if (sel && who[sel]) { var q = who[sel].p, g = 1 + ground(q) + .009; gl.uniform4f(U.X, 1, .85, .25, .55); gl.uniformMatrix4fv(U.M, false, basis(q.map(function(v){ return v*g; }), q, tangent(q, [0, 1, .1]), who[sel].s*(.62 + .05*Math.sin(time*5)))); draw(model('t w 0 0 0 1 1 .09 90 0 0')); }
      var bow = .5*clamp((cam.h - 1.4)*4, 0, 1);   /* מקרוב הקשת מסתירה */
      if (bow) st.reg.forEach(function(v, r){ if (v < 1 || shown[r] < .97) return; var c = CEN[r], u = tangent(c, [0, 1, 0]); ['r','o','y','e','b','v'].forEach(function(k, j){ var h = hex(PM.COL[k]); gl.uniform4f(U.X, h[0], h[1], h[2], bow); gl.uniformMatrix4fv(U.M, false, basis(c.map(function(v){ return v*.93; }), c, u, .5 - j*.016)); draw(model('t w 0 0 0 1 1 .017')); }); });
      gl.uniform1f(U.K, 3); gl.uniform4f(U.X, .45 - .2*dark, .75 - .35*dark, 1, .34); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniformMatrix4fv(U.M, false, [1.17,0,0,0, 0,1.17,0,0, 0,0,1.17,0, 0,0,0,1]); gl.uniform4f(U.U, 0, 0, 1, 0); draw(get('air', function(){ return build('s c 0 0 0 1 1 1'); })); gl.disable(gl.CULL_FACE);
      gl.depthMask(true); if (on.frame) on.frame();
    }
    /* בניינים, סמלי המקצועות, המסע והטבעת */
    function stand(p, m, s, f, sq){ var g = Math.max(1 + ground(p), .99); put(m, basis(p.map(function(v){ return v*g; }), norm(add(p, norm(add(eye, p, -1)), .4)), tangent(p, f), s), 0, sq || 1); }
    /* גשר על פני הכוכב: רשת אחת לכל גשר, כדי שהציור יהיה זול */
    function span(x){ return get('span' + x.a + x.b + x.k, function(){ var d = ang(x.a, x.b), a0 = .1, n = Math.round((d - 2*a0)/.045), out = [], i;
      var M = {deck:build('b t 0 0 0 .5 .1 .46;*b B .5 .22 0 .05 .2 .46'), wood:build('*b T .42 -.9 0 .08 .9 .08'), arch:build('*b g .5 -.05 0 .07 .3 .5'), hang:build('*c r .55 1.1 0 .09 1.6 .09;b r 0 2.4 0 .55 .09 .09'), rope:build('*c w .55 0 0 .03 1 .03')};
      for (i = 0; i <= n; i++) { var u = i/n, p = step(x.a, x.b, a0 + (d - 2*a0)*u), h = 1.02 + .13*Math.pow(Math.sin(Math.PI*u), .7), f = tangent(p, x.b), at = p.map(function(v){ return v*h; }), z = .052;
        copy(M.deck, at, p, f, z, 1); if (x.k === 'wood' && i%2 === 0 && i && i < n) copy(M.wood, at, p, f, z, 1); if (x.k === 'arch') copy(M.arch, add(at, p, .07*Math.sin(Math.PI*u)), p, f, z, 1); if (x.k === 'hang') { var q = Math.abs(u - .5)*2; if (i === Math.round(n*.25) || i === Math.round(n*.75)) copy(M.hang, at, p, f, z, 1); else if (q < .5) copy(M.rope, add(at, p, .03 + .06*q), p, f, z, .5 + 2*q); } }
      return new Float32Array(out);
      function copy(m, at, up, f, s, sy){ var r = cross(up, f); for (var i = 0; i < m.length; i += 14) { var P = add(add(add(at, r, m[i]*s), up, m[i + 1]*s*sy), f, m[i + 2]*s), N = norm(add(add(r.map(function(v){ return v*m[i + 3]; }), up, m[i + 4]), f, m[i + 5])); out.push(P[0], P[1], P[2], N[0], N[1], N[2], m[i + 6], m[i + 7], m[i + 8], 0, 0, 0, 0, 0); } } }); }
    function town(dt){
      gl.uniformMatrix4fv(U.M, false, IDM); gl.uniform4f(U.U, time, 0, 1, 0); (st.spans || []).forEach(function(x){ draw(span(x)); });
      (st.marks || []).forEach(function(m, r){ var p = SPOTS[r] && SPOTS[r][0]; if (!p || !seen(p)) return; var v = shown[r]; stand(p, v > .004 ? m : '!' + m, .2 + .12*Math.sqrt(v), [0, -1, .25], still ? 1 : 1 + Math.sin(time*1.6 + r)*.015); });
      if (rising) { rising.t += dt; var q = rising.b; if (rising.t > 1.3 && q.show < q.s) { q.show = q.s; q.born = 0; burst(q.p, 30, ['y','P','c','w','l']); if (rising.cb) rising.cb(); } if (rising.t > 2.6) rising = null; }
      blds.forEach(function(b){ if (b.born < 1) b.born = Math.min(1, b.born + dt*1.2); if (b.jump > 0) b.jump = Math.max(0, b.jump - dt*1.4); if (!seen(b.p)) return; var k = b.born < 1 ? 1 + Math.sin(b.born*12)*(1 - b.born)*.35 : 1, shake = rising && rising.b === b && rising.t < 1.3 ? 1 + Math.sin(time*45)*.05*rising.t : 1;
        stand(b.p, b.m[b.show], b.k*(b.show ? 1 : .8)*k*(sel === '#' + b.id ? 1.15 : 1), [0, -1, .25], shake*(b.jump ? 1 + Math.sin(b.jump*14)*.18*b.jump : 1)); });
      if (st.ring && st.ring.n) { var n = Math.min(st.ring.n, 24), ax = norm([.28, 1, .12]), u = norm(cross(ax, [0, 0, 1])), w = cross(ax, u); for (var i = 0; i < n; i++) { var a = (still ? 0 : time*.12) - i*Math.min(.24, 6.28/n), d = norm(add(u.map(function(v){ return v*Math.cos(a); }), w, Math.sin(a))), f = norm(cross(ax, d)); put(st.ring.m, basis(d.map(function(v){ return v*1.36; }), d, f, .13), 1, 1); } }
      if (!tours) return;
      tours.path.forEach(function(x, i){ if (!seen(x.p)) return; var past = x.leg < tours.at, now = x.leg === tours.at - 1 && tours.from !== undefined, z = 1 + ground(x.p) + .03 + x.h*.05, s = .013 + (!past && !still ? .006*Math.max(0, Math.sin(time*4 - i*.6)) : 0); put(past ? 's l 0 0 0 1 1 1' : 's W 0 0 0 1 1 1', basis(x.p.map(function(v){ return v*z; }), x.p, tangent(x.p, [0, 1, .1]), s), 0, 1); });
      var to = tours.pts[Math.min(tours.at, tours.pts.length - 1)], me = tours.me || (tours.me = tours.from !== undefined ? tours.pts[tours.from] : to), dd = ang(me, to), rest = .13;
      if (dd > rest) { tours.f = tangent(me, to); tours.me = me = still || dd < rest + .01 ? step(to, me === to ? [0, 1, .1] : me, rest) : step(me, to, Math.min(dd - rest, dt*.55)); } else if (dd < rest*.6) { tours.me = me = step(to, add(to, tangent(to, [.4, -1, .1]), 1), rest); }
      if (seen(me)) { var zz = 1 + ground(me) + .05 + (still ? 0 : Math.abs(Math.sin(time*3))*.025), U1 = norm(add(me, norm(add(eye, me, -1)), .35)); put(tours.who, basis(me.map(function(v){ return v*zz; }), U1, tangent(U1, dd > rest + .02 && tours.f ? tours.f : add(eye, me, -1)), .19), dd > rest + .02 ? 1 : 0, 1); }
      if (tours.at < tours.pts.length && seen(to)) { var hh = 1.3 + ground(to) + (still ? 0 : Math.sin(time*3.4)*.02); put('k y 0 0 0 .55 .6 .55 180 0 0;s w 0 .72 0 .34 .34 .34', basis(to.map(function(v){ return v*hh; }), to, tangent(to, add(eye, to, -1)), .06), 0, 1); }
    }
    /* הביצה: רועדת יותר ככל שיש יותר סדקים. בבקיעה היא נשברת והדמות גדלה מתוכה */
    function nest(dt){
      var r = st.egg ? st.egg.r : -1, p, g, h;
      if (hatching) { h = hatching; h.t += dt; p = h.p; g = 1 + ground(p); var U1 = p.map(function(v){ return v*g; }), sh = h.t < 1.1 ? Math.sin(h.t*38)*.12*h.t : 0, f = tangent(p, add(eye, p, -1));
        if (h.t < 1.15) put(PM.egg(4), basis(U1, norm(add(p, cross(p, f), sh)), f, .3*(1 + h.t*.15)), 0, 1);
        else { if (!h.done) { h.done = 1; var w = who[h.e]; if (w) { w.born = 0; w.jump = 1; w.p = p; w.f = f; w.want = f; w.wait = 4; w.to = null; } burst(p, 34, ['i','P','y','c','v']); if (h.cb) h.cb(); }
          if (h.t < 4) put(BOWL, basis(U1, p, f, .3*clamp(4 - h.t, 0, 1)), 0, 1); else hatching = null; }
        if (hatching) return; }
      if (r < 0) return; p = eggAt(); if (!seen(p)) return; g = 1 + ground(p); f = tangent(p, add(eye, p, -1)); var n = st.egg.n, k = Math.pow(Math.max(0, Math.sin(time*1.4)), 8);
      if (egg.jig > 0) egg.jig -= dt; var a = still ? 0 : Math.sin(time*(18 + n*4))*(.02 + .035*n)*(k + (egg.jig > 0 ? 2 : 0));
      put(PM.egg(n), basis(p.map(function(v){ return v*g; }), norm(add(p, cross(p, f), a)), f, .3), 0, still ? 1 : 1 + Math.sin(time*3)*.02);
    }
    function burst(p, n, cols){ if (still) return; for (var i = 0; i < n; i++) { var v = norm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]); bits.push({p:p.map(function(x){ return x*(1.1 + ground(p)); }), v:add(p.map(function(x){ return x*rnd(.5, 1); }), v, .45), m:'s ' + cols[i%cols.length] + ' 0 0 0 1 1 1', s:rnd(.012, .026), l:rnd(.7, 1.5)}); } }

    /* ---------- אצבע ---------- */
    var drag = null, pts = {}, pinch = 0;
    function xy(e){ var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function hit(q){ var b = '', d = 1e9; for (var e in who) { var w = who[e], c = where(w); if (!seen(w.p)) continue; var s = project(c), t = project(add(c, w.p, w.s*.5)), R = Math.max(26, Math.hypot(t[0] - s[0], t[1] - s[1])*1.1), k = Math.hypot(s[0] - q[0], s[1] - q[1])/R; if (k < 1 && k < d) { d = k; b = e; } } return b; }
    function onEgg(q){ if (!st.egg || !seen(eggAt())) return false; var s = project(eggAt().map(function(v){ return v*1.13; })); return Math.hypot(s[0] - q[0], s[1] - q[1]) < 34; }
    function onTown(q){ var b = '', d = 1; blds.forEach(function(x){ if (!seen(x.p)) return; var s = project(x.p.map(function(v){ return v*(1 + ground(x.p) + x.k*.45); })), t = project(add(x.p, x.p, x.k)), o = project(x.p), R = Math.max(24, Math.hypot(t[0] - o[0], t[1] - o[1])*.75), k = Math.hypot(s[0] - q[0], s[1] - q[1])/R; if (k < d) { d = k; b = x.id; } }); return b; }
    function onLand(q){ var p = under(q), s = project(p); return Math.hypot(s[0] - q[0], s[1] - q[1]) < 12 ? region(p)[0] : -1; }
    /* הנקודה על הכוכב שמתחת לאצבע (ואם יצאנו ממנו, השפה הקרובה) */
    function under(q){
      var nx = q[0]/W*2 - 1, ny = 1 - q[1]/H*2, A = [VP[0], VP[4], VP[8]], B = [VP[1], VP[5], VP[9]], F = [VP[3], VP[7], VP[11]], r = norm(A), d;
      var qx = Math.hypot(A[0], A[1], A[2]), up = norm(cross(r, F)), qy = Math.abs(dot(B, up)) || 1; d = norm(add(add(norm(F), r, nx/qx), up, ny/qy));
      var b = dot(eye, d), c = dot(eye, eye) - 1.06, z = b*b - c; return norm(add(eye, d, z > 0 ? -b - Math.sqrt(z) : -b));
    }
    function carry(){
      var q = drag.q, w = drag.w, m = 46, vx = q[0] < m ? -1 : q[0] > W - m ? 1 : 0, vy = q[1] < m ? 1 : q[1] > H - m ? -1 : 0;
      if (vx || vy) { goal = null; cam.lon += vx*.022; cam.lat = clamp(cam.lat + vy*.018, -1.2, 1.2); }
      var p = under([q[0], q[1] + 22]); w.p = norm(mix(w.p, p, .5)); w.f = tangent(w.p, add(eye, w.p, -1));
    }
    function down(e){
      if (e.button > 0) return; if (!page) { e.preventDefault(); cv.focus({preventScroll:true}); } try { cv.setPointerCapture(e.pointerId); } catch (_) {} var q = xy(e); pts[e.pointerId] = q; var n = Object.keys(pts);
      if (n.length === 2) { drop(true); pinch = Math.hypot(pts[n[0]][0] - pts[n[1]][0], pts[n[0]][1] - pts[n[1]][1]); drag = null; return; } if (n.length > 2) return;
      inertia = [0, 0]; drag = {q:q, s:q, e:page ? '' : hit(q), w:null, moved:false, t:performance.now()};
    }
    function mv(e){
      if (!pts[e.pointerId]) return; var q = xy(e); pts[e.pointerId] = q; var n = Object.keys(pts);
      if (n.length === 2) { var d = Math.hypot(pts[n[0]][0] - pts[n[1]][0], pts[n[0]][1] - pts[n[1]][1]); if (pinch && d) { goal = null; cam.h = clamp(cam.h*pinch/d, .9, far()*1.15); } pinch = d; return; }
      if (!drag) return; var dx = q[0] - drag.q[0], dy = q[1] - drag.q[1];
      if (!drag.moved) { if (Math.hypot(q[0] - drag.s[0], q[1] - drag.s[1]) < 7) return; drag.moved = true; goal = null; if (drag.e) { drag.w = who[drag.e]; drag.w.held = true; drag.w.join = ''; drag.w.to = null; pick(drag.e); goal = null; } }
      drag.q = q; if (drag.w) return; var k = .0021*Math.min(cam.h, 3.6)*Math.min(1.6, 520/H); cam.lon -= dx*k; if (!page) cam.lat = clamp(cam.lat + dy*k, -1.2, 1.2); inertia = [-dx*k*45, page ? 0 : dy*k*45]; drag.t = performance.now();
    }
    function drop(cancel){
      if (!drag) return; var w = drag.w, d = drag; drag = null; if (d.moved && !w && performance.now() - d.t > 80) inertia = [0, 0];
      if (w) { w.held = false; w.home = w.p; w.wait = 3; burst(w.p, 8, ['i','w']); if (on.move) on.move(w.e, w.p); var e, o = '', a = .27; for (e in who) if (e !== w.e) { var g = ang(who[e].p, w.p); if (g < .27 && on.pair && on.pair(w.e, e)) { o = e; break; } } if (o) { face(w, who[o]); if (on.meet) on.meet(w.e, o); } return; }
      if (d.moved || cancel) return; if (d.e) { hop(d.e); pick(d.e); if (on.tap) on.tap(d.e); } else { var tp = onTown(d.q), ld; if (onEgg(d.q)) { egg.jig = .8; if (on.egg) on.egg(); } else if (tp && on.topic) { boing(tp); on.topic(tp); } else { pick(''); if (on.tap) on.tap(''); ld = blds.length ? onLand(d.q) : -1; if (ld >= 0 && on.land) on.land(ld); } }
    }
    function up(e){ delete pts[e.pointerId]; pinch = 0; drop(e.type === 'pointercancel'); }
    function hop(e){ var w = who[e]; if (!w) return; w.jump = 1; w.want = tangent(w.p, add(eye, w.p, -1)); burst(w.p, 6, ['y','P']); }
    function boing(id){ blds.forEach(function(b){ if (b.id === id) { b.jump = 1; if (b.s === 4) burst(b.p, 16, ['y','P','c','w']); } }); }
    function pick(e){ sel = e; }
    var EV = {pointerdown:down, pointermove:mv, pointerup:up, pointercancel:up, wheel:function(e){ if (page) return; e.preventDefault(); goal = null; cam.h = clamp(cam.h*(1 + Math.sign(e.deltaY)*.1), .9, far()*1.15); },
      keydown:function(e){ var d = {ArrowLeft:[-.15, 0], ArrowRight:[.15, 0], ArrowUp:[0, .12], ArrowDown:[0, -.12]}[e.key]; if (d) { goal = null; cam.lon += d[0]; cam.lat = clamp(cam.lat + d[1], -1.2, 1.2); } else if (e.key === '+' || e.key === '=') cam.h = clamp(cam.h*.85, .9, far()*1.15); else if (e.key === '-') cam.h = clamp(cam.h*1.15, .9, far()*1.15); else return; e.preventDefault(); },
      webglcontextlost:function(e){ e.preventDefault(); }, webglcontextrestored:function(){ if (!dead) init(); }};
    Object.keys(EV).forEach(function(k){ cv.addEventListener(k, EV[k], {passive:false}); });
    function stop(){ if (dead) return; dead = true; if (io) io.disconnect(); Object.keys(EV).forEach(function(k){ cv.removeEventListener(k, EV[k]); }); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    var visible = true, io = page && window.IntersectionObserver ? new IntersectionObserver(function(l){ visible = l[l.length - 1].isIntersecting; }) : null; if (io) io.observe(cv);
    init(); W = cv.clientWidth || 360; H = cv.clientHeight || 400; cam.h = far();
    requestAnimationFrame(function(t){ last = t; frame(t); });
    return {
      set:set, stop:stop, hop:hop, pick:pick,
      look:function(id, close){ var l = lonlat(typeof id === 'number' ? CEN[id] : CEN[IDS.indexOf(id)]); goal = {lon:l[0], lat:l[1], h:close || Math.min(1.5, far())}; inertia = [0, 0]; },
      whole:function(){ goal = {lon:cam.lon, lat:.25, h:far()}; },
      focus:function(e){ if (!who[e]) return; sel = e; goal = {who:e, h:1.35}; hop(e); },
      call:function(a, b){ if (!who[a] || !who[b]) return; who[a].join = b; who[a].wait = 9; sel = b; goal = {who:a, h:1.6}; },
      hatch:function(e, cb){ var w = who[e]; if (!w) return; var at = st.nest || HOME[w.r]; hatching = {e:e, p:at, t:0, cb:cb}; w.home = SPOTS.length ? at : slot(w.r, st.have.filter(function(h){ return h.e === e; })[0].k); var l = lonlat(at); cam.lon = l[0] + .5; goal = {lon:l[0], lat:l[1], h:1.25}; },
      party:function(a, b){ [a, b].forEach(function(e){ if (who[e]) { who[e].jump = 1; burst(who[e].p, 18, ['P','y','c','v','l']); } }); },
      night:function(v){ night = v ? 1 : 0; }, beat:function(v){ beat = v; },
      go:function(p, h){ var l = lonlat(p); goal = {lon:l[0], lat:l[1] - (h && h < 1.3 ? .1 : 0), h:h}; inertia = [0, 0]; }, boing:boing,
      rise:function(id, from, cb){ var b = blds.filter(function(x){ return x.id === id; })[0]; if (!b) return; if (rising) rising.b.show = rising.b.s; b.show = from; rising = {b:b, t:still ? 1.3 : 0, cb:cb}; var l = lonlat(b.p); goal = {lon:l[0], lat:l[1], h:page ? 1.9 : 1.25}; inertia = [0, 0]; },
      spot:function(p, up){ var s = project(p.map(function(v){ return v*(1 + (up || 0)); })), d = dot(norm(add(eye, p, -1)), norm(p)); return {x:s[0], y:s[1], ok:d > .12, f:clamp((d - .12)*5, 0, 1)}; }, turn:function(v){ if (!drag && !goal && !still) cam.lon += v; },
      at:function(e){ var w = who[e]; if (!w) return null; var p = project(where(w)); return {x:p[0], y:p[1], ok:seen(w.p)}; },
      busy:function(){ return !!goal || !!hatching; }, cam:cam, slow:function(){ return ratio; }
    };
  };
  G.PLANET.rules = rules; G.PLANET.map = map;
})(this);
