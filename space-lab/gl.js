/* מנוע החלל ב-WebGL2, בלי ספריות ובלי תמונות להורדה (26/12/2026): כדורים, שמש, אטמוספרה, טבעות, מסלולים וכוכבים.
   var g=SKY(canvas); g.frame(cam,rect); g.ball({...}); g.ring({...}); g.glow({...}) — הארץ מצוירת מ-world.js, הירח מכתשים אקראיים קבועים */
(function (G) {
  'use strict';
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function persp(f, asp, n, fr) { var t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]; }
  function look(e, t) { var z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ---------- ציורי המפות ---------- */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function earthMap() {
    var W = 2048, H = 1024, c = canvas(W, H), x = c.getContext('2d'), k = W / 360;
    var px = function (lo) { return (lo + 180) * k; }, py = function (la) { return (90 - la) * k; };
    function blob(lo, la, rx, ry, col) { x.save(); x.translate(px(lo), py(la)); x.scale(rx * k, ry * k); var g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(.55, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
    var path = new Path2D();
    G.WORLD.split(';').forEach(function (r) { var a = r.split(' ').map(Number), X = 0, Y = 0; for (var i = 0; i < a.length; i += 2) { X += a[i]; Y += a[i + 1]; path[i ? 'lineTo' : 'moveTo'](px(X / 5), py(Y / 5)); } path.closePath(); });
    var s = x.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#2B5F92'); s.addColorStop(.3, '#0F4A8A'); s.addColorStop(.5, '#0C5C9E'); s.addColorStop(.7, '#0F4A8A'); s.addColorStop(1, '#2B5F92'); x.fillStyle = s; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(70,170,200,.35)'; x.lineWidth = 12; x.lineJoin = 'round'; x.stroke(path);
    x.save(); x.clip(path, 'evenodd');
    x.fillStyle = '#4F8A3E'; x.fillRect(0, 0, W, H);
    [[-62, -5, 20, 14], [22, 0, 16, 9], [110, 2, 26, 12], [102, 18, 12, 9], [-85, 13, 9, 7]].forEach(function (b) { blob(b[0], b[1], b[2], b[3], 'rgba(28,98,42,.95)'); });
    [[5, 23, 32, 12], [28, 23, 18, 11], [46, 23, 17, 11], [60, 33, 14, 9], [70, 42, 20, 7], [98, 41, 22, 8], [132, -25, 20, 10], [-110, 33, 11, 10], [20, -24, 9, 8], [-69, -25, 5, 13], [-68, -43, 6, 9]].forEach(function (b) { blob(b[0], b[1], b[2], b[3], 'rgba(214,176,112,.95)'); });
    [[88, 32, 13, 5], [-113, 47, 8, 12], [-72, -18, 5, 14]].forEach(function (b) { blob(b[0], b[1], b[2], b[3], 'rgba(150,132,104,.8)'); });
    blob(35.2, 32.2, 3, 2.6, 'rgba(96,140,72,.9)');
    [[90, 61, 72, 9], [-100, 57, 40, 9]].forEach(function (b) { blob(b[0], b[1], b[2], b[3], 'rgba(52,104,66,.8)'); });
    var n = x.createLinearGradient(0, py(78), 0, py(62)); n.addColorStop(0, 'rgba(240,246,250,1)'); n.addColorStop(1, 'rgba(240,246,250,0)'); x.fillStyle = n; x.fillRect(0, 0, W, py(62));
    blob(-41, 73, 26, 14, 'rgba(244,249,252,1)'); x.fillStyle = '#F1F7FB'; x.fillRect(0, py(-60), W, H);
    x.restore();
    blob(0, 90, 400, 9, 'rgba(236,244,250,.9)'); x.fillStyle = '#F1F7FB'; x.fillRect(0, py(-83), W, H);
    var q = rnd(7), d = x.getImageData(0, 0, W, H), a = d.data;
    for (var i = 0; i < a.length; i += 4) { var v = (q() - .5) * 14; a[i] += v; a[i + 1] += v; a[i + 2] += v; }
    x.putImageData(d, 0, 0);
    return c;
  }
  /* אורות של ערים אמיתיות, לצד הלילה */
  var CITY = '35 32 3,31 30 3,29 41 3,45 33 2,51 36 3,46 25 2,55 25 3,67 25 2,73 19 3,77 28 3,88 23 3,80 13 2,90 24 2,100 14 3,107 11 2,104 1 2,107 -6 3,121 15 3,114 22 3,121 31 3,116 40 3,127 37 3,140 36 4,135 35 3,121 25 2,151 -34 3,145 -38 3,153 -27 2,116 -32 2,175 -37 1,28 -26 3,18 -34 2,31 -30 2,3 6 3,15 -4 2,37 -1 2,39 9 1,-8 34 2,3 37 2,10 37 2,37 56 4,30 60 3,30 50 2,21 52 2,13 52 3,9 50 3,5 51 4,2 49 4,0 51 4,-4 40 3,2 41 3,-9 39 2,12 42 3,9 45 3,24 38 3,19 47 2,16 48 2,18 59 2,-74 41 4,-77 39 4,-71 42 3,-80 26 3,-84 34 3,-79 44 3,-88 42 4,-83 42 3,-95 30 3,-97 33 3,-105 40 2,-112 33 2,-118 34 4,-122 38 3,-122 47 3,-123 49 2,-99 19 4,-103 21 2,-90 15 2,-74 5 3,-67 10 3,-77 -12 3,-71 -33 3,-58 -35 4,-56 -35 2,-47 -23 4,-43 -23 4,-48 -16 2,-38 -13 2,-35 -8 2';
  function nightMap() {
    var c = canvas(1024, 512), x = c.getContext('2d'), k = 1024 / 360, q = rnd(11); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.globalCompositeOperation = 'lighter';
    CITY.split(',').forEach(function (s) { var a = s.split(' ').map(Number); for (var i = 0; i < a[2] * 7; i++) { var r = i ? a[2] * 1.5 * Math.sqrt(q()) : 0, t = q() * 6.283, z = i ? .7 + q() * .8 : 1.6, X = (a[0] + 180 + r * Math.cos(t)) * k, Y = (90 - a[1] + r * .8 * Math.sin(t)) * k, g = x.createRadialGradient(X, Y, 0, X, Y, z * 1.6); g.addColorStop(0, 'rgba(255,205,120,.85)'); g.addColorStop(1, 'rgba(255,170,70,0)'); x.fillStyle = g; x.fillRect(X - 4, Y - 4, 8, 8); } });
    return c;
  }
  function moonMap() {
    var W = 1024, H = 512, c = canvas(W, H), x = c.getContext('2d'), k = W / 360, q = rnd(29); x.fillStyle = '#B9B6B0'; x.fillRect(0, 0, W, H);
    /* הימים הכהים בצד שפונה אלינו, במקומם בערך. אורך חיובי = ימין הירח */
    [[-57, 18, 20, 22], [-16, 33, 17, 13], [17, 28, 11, 10], [31, 9, 13, 10], [59, 17, 8, 7], [51, -8, 9, 11], [34, -15, 7, 7], [-39, -24, 8, 8], [-17, -21, 12, 9], [-30, 5, 14, 12]].forEach(function (b) { for (var i = 0; i < 9; i++) { var X = (b[0] + 180 + (q() - .5) * b[2]) * k, Y = (90 - b[1] + (q() - .5) * b[3]) * k, r = (b[2] + b[3]) / 3 * k, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(84,84,92,.5)'); g.addColorStop(.7, 'rgba(84,84,92,.36)'); g.addColorStop(1, 'rgba(92,92,98,0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } });
    function crater(lo, la, r, o) { var X = (lo + 180) * k, Y = (90 - la) * k, R = r * k, sx = 1 / Math.max(.25, Math.cos(la * Math.PI / 180)); x.save(); x.translate(X, Y); x.scale(sx, 1); var g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(120,118,114,' + o + ')'); g.addColorStop(.72, 'rgba(105,103,100,' + o + ')'); g.addColorStop(.86, 'rgba(228,226,220,' + o + ')'); g.addColorStop(1, 'rgba(228,226,220,0)'); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); }
    for (var i = 0; i < 900; i++) { var la = Math.asin(q() * 2 - 1) * 57.3, lo = q() * 360 - 180; crater(lo, la, .8 + Math.pow(q(), 6) * 4, .12 + q() * .3); }
    [[-11, -43, 3.4], [-20, 10, 3], [-38, 8, 2]].forEach(function (t) { x.strokeStyle = 'rgba(240,238,232,.22)'; for (var i = 0; i < 16; i++) { var a = q() * 6.283, l = t[2] * (3 + q() * 6) * k; x.lineWidth = 1 + q() * 2.5; x.beginPath(); x.moveTo((t[0] + 180) * k, (90 - t[1]) * k); x.lineTo((t[0] + 180) * k + l * Math.cos(a), (90 - t[1]) * k + l * Math.sin(a)); x.stroke(); } crater(t[0], t[1], t[2], .9); });
    return c;
  }

  /* ---------- תוכניות ---------- */
  var HEAD = '#version 300 es\nprecision highp float;\n',
    NOISE = 'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
      'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}',
    VS = HEAD + 'layout(location=0)in vec3 p;uniform mat4 VP,M;out vec3 O,N,W;void main(){O=p;N=mat3(M)*p;vec4 w=M*vec4(p,1.);W=w.xyz;gl_Position=VP*w;}',
    FS = HEAD + 'in vec3 O,N,W;out vec4 o;uniform mat4 M;uniform vec3 E,L,A,B,C;uniform int K;uniform float T;uniform sampler2D D,Q;' + NOISE +
      'const float PI=3.14159265;vec4 map(sampler2D s,vec3 q){vec2 u=vec2(atan(q.y,q.x)/(2.*PI)+.5,.5-asin(clamp(q.z,-1.,1.))/PI);vec2 a=dFdx(u),b=dFdy(u);a.x-=round(a.x);b.x-=round(b.x);return textureGrad(s,u,a,b);}' +
      'vec3 lin(vec3 c){return pow(c,vec3(2.2));}void main(){vec3 q=normalize(O),n=normalize(N),v=normalize(E-W),c;float l=dot(n,L),r=1.-max(dot(n,v),0.);' +
      'if(K==5){o=vec4(A,1.);return;}' +
      'if(K==2){float f=fbm(q*5.+T*.15),g=fbm(q*14.-T*.1);c=mix(vec3(1.,.42,.05),vec3(1.,.86,.38),smoothstep(.25,.7,f*.7+g*.4));c=mix(c,vec3(1.,.97,.8),pow(1.-r,2.)*.6);o=vec4(c,1.);return;}' +
      'if(K==0){bool nr=B.x>1.5;vec3 q0=q;if(nr){vec3 y=q*42.,w=vec3(ns(y),ns(y+11.),ns(y+23.))-.5+.5*(vec3(ns(y*2.3),ns(y*2.3+5.),ns(y*2.3+17.))-.5);q=normalize(q+w*.017);}vec3 d=lin(map(D,q).rgb);float sea=smoothstep(.02,.14,d.b-d.r);float day=smoothstep(-.10,.16,l);if(nr){float r1=fbm(q0*70.),r2=fbm(q0*190.);d*=mix(.55+.9*r1*(.6+.8*r2),1.,sea*.8);d=mix(d,d*d*1.6,.35*(1.-sea));}float cl;if(!nr)cl=smoothstep(.50,.74,fbm(vec3(q.xy*2.6,q.z*4.6)+vec3(0.,T*.02,3.)))*.8;else{float a=fbm(q0*vec3(9.,9.,14.)+vec3(T*.02)),e=fbm(q0*46.+a*2.5);cl=smoothstep(.50,.78,a*.62+e*.42)*.92;}' +
        'float sp=pow(max(dot(n,normalize(L+v)),0.),140.)*sea*.22*(1.-cl);c=mix(d,vec3(.93),cl)*(max(l,0.)*1.15+.05)*day+sp*vec3(1.,.9,.7);vec3 ct=lin(map(Q,q).rgb);if(nr&&day<1.)ct*=smoothstep(.42,.72,fbm(q0*210.))*3.;c+=ct*2.2*(1.-day)*(1.-cl*.6);c+=d*vec3(.05,.07,.13)*(1.-day);' +
        'c+=vec3(.9,.35,.12)*.022*smoothstep(.14,.0,abs(l-.02));c+=vec3(.22,.5,1.)*pow(r,2.6)*.95*smoothstep(-.25,.45,l);' +
        'if(C.x<0.){float w=max(fwidth(q.z)*1.3,.012);c=mix(c,vec3(1.,.62,.05),1.-smoothstep(w*.6,w,abs(q.z-C.y)));c=mix(c,vec3(.9),1.-smoothstep(w*.6,w,abs(q.z-C.z)));}}' +
      'else if(K==1){float e=.012;vec3 t=normalize(cross(vec3(0,0,1),q)+1e-5),u=cross(q,t);float h=map(D,q).r,x=map(D,normalize(q+t*e)).r-h,y=map(D,normalize(q+u*e)).r-h;' +
        'float b=clamp(-(x*dot(mat3(M)*t,L)+y*dot(mat3(M)*u,L))/max(length(mat3(M)*t),1e-4)*3.,-.4,.5);c=lin(map(D,q).rgb)*(smoothstep(-.03,.10,l)*(.45+.75*max(l,0.))*(1.+b)+A*.006);}' +
      'else if(K==3){float f=fbm(q*3.2+B*9.),g=fbm(q*11.);c=mix(A,B,smoothstep(.3,.68,f*.75+g*.3));c=mix(c,C,smoothstep(.93,.98,abs(q.z)+g*.03));c*=(max(l,0.)*1.1+.045);}' +
      'else{float w=fbm(vec3(q.xy*2.5,q.z*7.))*.09,b=.5+.5*sin((q.z+w)*T),z=.5+.5*sin((q.z+w*.6)*T*2.3+1.);c=mix(A,B,b);c=mix(c,C,z*.45);' +
        'if(T>18.9&&T<19.1){vec2 s=vec2(atan(q.y,q.x)-1.2,q.z+.36)*vec2(1.,2.1);c=mix(vec3(.62,.16,.07),c,smoothstep(.16,.26,length(s)));}c*=(max(l,0.)*1.1+.04);c+=B*pow(r,3.)*.25*max(l,0.);}' +
      'o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}',
    /* שכבת אוויר סביב הארץ */
    FA = HEAD + 'in vec3 O,N,W;out vec4 o;uniform vec3 E,L,A,B;void main(){vec3 d=normalize(W-E),m=B-E;float t=dot(m,d);vec3 c=E+d*t-B;float b=length(c),R=A.x;float k=clamp(1.-(b-R)/(R*.11),0.,1.);if(b<R)k=0.;float s=smoothstep(-.35,.5,dot(normalize(c),L));o=vec4(vec3(.25,.55,1.)*k*k*k*s*.95,0.);}',
    /* הילת השמש, מסלולים, טבעות, כוכבים */
    VG = HEAD + 'layout(location=0)in vec3 p;uniform mat4 VP;uniform vec3 A,B,C;out vec2 X;void main(){X=p.xy;gl_Position=VP*vec4(C+A*p.x+B*p.y,1.);}',
    FG = HEAD + 'in vec2 X;out vec4 o;void main(){float r=length(X);float k=max(0.,1.-r);float a=k*k*k*.9+smoothstep(.36,.2,r)*.25;o=vec4(vec3(1.,.66,.25)*a,0.);}',
    VR = HEAD + 'layout(location=0)in vec2 p;uniform mat4 VP,M;uniform vec2 R;out vec2 X;out vec3 W;void main(){float r=mix(R.x,R.y,p.y);X=vec2(p.x,p.y);vec4 w=M*vec4(cos(p.x)*r,sin(p.x)*r,0.,1.);W=w.xyz;gl_Position=VP*w;}',
    FR = HEAD + 'in vec2 X;in vec3 W;out vec4 o;uniform vec4 A;uniform vec3 L,B;uniform float S,U;void main(){vec4 c=A;if(S>0.){float fw=fwidth(X.y);float b=.55+.3*sin(X.y*37.)*smoothstep(.08,.03,fw)+.15*sin(X.y*91.+1.)*smoothstep(.035,.012,fw);if(X.y>.62&&X.y<.7)b=.06;c.a*=b*smoothstep(0.,.06,X.y)*smoothstep(1.,.96,X.y);vec3 d=W-B;float t=dot(d,L);if(t<0.&&length(d-L*t)<S)c.rgb*=.12;}' +
      'else{c.a*=smoothstep(0.,.35,X.y)*smoothstep(1.,.65,X.y);if(U>=0.){float g=mod(U-X.x,6.2831853)/6.2831853;c.a*=.25+.75*pow(1.-g,1.6);}}o=vec4(c.rgb*c.a,c.a);}',
    VT = HEAD + 'layout(location=0)in vec4 p;uniform mat4 VP;uniform vec3 E;uniform float R;out float Z;void main(){Z=p.w;gl_Position=VP*vec4(E+p.xyz*80.,1.);gl_PointSize=R*(.8+p.w*1.9);}',
    FT = HEAD + 'in float Z;out vec4 o;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5))*(.25+.75*Z);o=vec4(vec3(.86,.91,1.)*a,a);}';

  G.SKY = function (cv) {
    var gl = cv.getContext('webgl2', { alpha: false, antialias: true });
    if (!gl) return null;
    var P, buf, tex, maps, cur;
    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    function vao(size, data, index) { var a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); } return { a: a, n: index ? index.length : data.length / size }; }
    function texture(c) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function init() {
      P = { ball: prog(VS, FS), air: prog(VS, FA), glow: prog(VG, FG), ring: prog(VR, FR), star: prog(VT, FT) };
      var v = [], ix = [], a = 72, b = 48, i, j;
      for (j = 0; j <= b; j++) for (i = 0; i <= a; i++) { var t = j / b * Math.PI, f = i / a * 2 * Math.PI; v.push(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)); if (i < a && j < b) { var k = j * (a + 1) + i; ix.push(k, k + a + 1, k + a + 2, k, k + a + 2, k + 1); } }
      var ring = []; for (i = 0; i <= 160; i++) ring.push(i / 160 * 2 * Math.PI, 0, i / 160 * 2 * Math.PI, 1);
      var q = rnd(5), st = []; for (i = 0; i < 1500; i++) { var z = q() * 2 - 1, w = q() * 6.283, s = Math.sqrt(1 - z * z); st.push(s * Math.cos(w), z, s * Math.sin(w), Math.pow(q(), 5)); }
      buf = { ball: vao(3, v, ix), ring: vao(2, ring), star: vao(4, st), quad: vao(3, [-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]) };
      maps = maps || [earthMap(), nightMap(), moonMap()]; tex = maps.map(texture);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.SCISSOR_TEST);
    }
    init();
    function use(p, m) { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.VP, false, cur.VP); if (m) gl.uniformMatrix4fv(p.u.M, false, m); return p.u; }
    function v3(u, v) { if (u && v) gl.uniform3fv(u, v); }
    /* ax = שלושה צירים בעולם, r = רדיוס או שלושה */
    function model(o) { var x = o.ax || [[1, 0, 0], [0, 0, -1], [0, 1, 0]], r = o.r.length ? o.r : [o.r, o.r, o.r], p = o.p || [0, 0, 0]; return [x[0][0] * r[0], x[0][1] * r[0], x[0][2] * r[0], 0, x[1][0] * r[1], x[1][1] * r[1], x[1][2] * r[1], 0, x[2][0] * r[2], x[2][1] * r[2], x[2][2] * r[2], 0, p[0], p[1], p[2], 1]; }
    function blend(on) { if (on) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } }
    var KIND = { earth: 0, moon: 1, sun: 2, rock: 3, gas: 4, flat: 5 };
    var api = {
      onrestore: null, lost: function () { return gl.isContextLost(); },
      /* cam {eye, at, fov}; rect = [שמאל, למעלה, רוחב, גובה] בפיקסלים של הדף, או כלום לכל המסך */
      frame: function (cam, rect) {
        var dpr = Math.min(G.devicePixelRatio || 1, cam.dpr || 2), w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        var q = rect ? [rect[0] * dpr, h - (rect[1] + rect[3]) * dpr, rect[2] * dpr, rect[3] * dpr].map(Math.round) : [0, 0, w, h];
        gl.viewport(q[0], q[1], q[2], q[3]); gl.scissor(q[0], q[1], q[2], q[3]); gl.depthMask(true); gl.clearColor(.016, .024, .075, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        cur = { VP: mul(persp(cam.fov, q[2] / q[3], .05, 200), look(cam.eye, cam.at)), eye: cam.eye, at: cam.at, fov: cam.fov, w: q[2] / dpr, h: q[3] / dpr, dpr: dpr };
        if (cam.shift) { cur.VP = mul([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, cam.shift[0], cam.shift[1], 0, 1], cur.VP); }
        blend(true); var u = use(P.star); v3(u.E, cam.eye); gl.uniform1f(u.R, dpr * (rect ? 1 : 1.8)); gl.bindVertexArray(buf.star.a); gl.drawArrays(gl.POINTS, 0, buf.star.n); blend(false); return cur;
      },
      ball: function (o) {
        var u = use(P.ball, model(o)); v3(u.E, cur.eye); v3(u.L, o.L || [1, 0, 0]); v3(u.A, o.A || [1, 1, 1]); v3(u.B, o.B || [1, 1, 1]); v3(u.C, o.C || [1, 1, 1]); gl.uniform1i(u.K, KIND[o.k]); gl.uniform1f(u.T, o.t || 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[o.k === 'moon' ? 2 : 0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]); gl.uniform1i(u.D, 0); gl.uniform1i(u.Q, 1);
        gl.bindVertexArray(buf.ball.a); gl.drawElements(gl.TRIANGLES, buf.ball.n, gl.UNSIGNED_SHORT, 0);
        if (o.k === 'earth') { blend(true); u = use(P.air, model({ ax: o.ax, p: o.p, r: o.r * 1.13 })); v3(u.E, cur.eye); v3(u.L, o.L); v3(u.A, [o.r, 0, 0]); v3(u.B, o.p || [0, 0, 0]); gl.drawElements(gl.TRIANGLES, buf.ball.n, gl.UNSIGNED_SHORT, 0); blend(false); }
      },
      /* טבעת שטוחה: R=[פנימי, חיצוני]. planet = רדיוס הכוכב שמטיל עליה צל. from = זווית שממנה הקו מתעמעם */
      ring: function (o) { blend(true); gl.disable(gl.CULL_FACE); var u = use(P.ring, model({ ax: o.ax, p: o.p, r: 1 })); gl.uniform2fv(u.R, o.R); gl.uniform4fv(u.A, o.c); gl.uniform1f(u.S, o.planet || 0); gl.uniform1f(u.U, o.from === undefined ? -1 : o.from); v3(u.L, o.L || [1, 0, 0]); v3(u.B, o.p || [0, 0, 0]); gl.bindVertexArray(buf.ring.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, buf.ring.n); gl.enable(gl.CULL_FACE); blend(false); },
      /* קו מסלול ברוחב של כ-2 פיקסלים בכל מרחק */
      orbit: function (r, c, from) { var d = Math.hypot(cur.eye[0] - cur.at[0], cur.eye[1] - cur.at[1], cur.eye[2] - cur.at[2]), w = Math.max(.012, d * 1.9 * Math.tan(cur.fov / 2) / cur.h * 2); api.ring({ R: [r - w, r + w], c: c, from: from }); },
      glow: function (p, r) { var z = norm([cur.eye[0] - p[0], cur.eye[1] - p[1], cur.eye[2] - p[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); blend(true); var u = use(P.glow); v3(u.A, x.map(function (v) { return v * r; })); v3(u.B, y.map(function (v) { return v * r; })); v3(u.C, p); gl.bindVertexArray(buf.quad.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); blend(false); },
      screen: function (p) { var m = cur.VP, o = [0, 1, 3].map(function (r) { return m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]; }); return o[2] <= 0 ? null : [(o[0] / o[2] * .5 + .5) * cur.w, (.5 - o[1] / o[2] * .5) * cur.h]; }
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    cv.addEventListener('webglcontextrestored', function () { init(); if (api.onrestore) api.onrestore(); });
    return api;
  };
  G.SKY.norm = norm; G.SKY.cross = cross; G.SKY.dot = dot;
})(window);
