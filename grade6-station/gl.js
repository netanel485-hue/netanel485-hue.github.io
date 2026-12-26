/* ציור התחנה ב-WebGL2, על אותו קנבס של SKY (space-lab/gl.js מצייר כוכבים, ארץ וזוהר). 26/12/2026, בלי ספריות.
   var h=HULL(canvas); h.begin(); h.put('cyl', matrix, {c:[r,g,b], k:'hull'}); h.end(cur, sun, day, t)
   צורות ברדיוס 1 ובגובה 1 לאורך Y, מרכזן בראשית. k = חומר: hull גוף, plain, gold, solar, glow חלון מואר, glass, blink, leaf */
(function (G) {
  'use strict';
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  /* גוף סיבוב: רשימת [רדיוס, גובה, נורמל רדיאלי, נורמל Y] */
  function lathe(pr, seg, flat) {
    var v = [], ix = [], i, j; for (j = 0; j < pr.length; j++) for (i = 0; i <= seg; i++) { var a = i / seg * 2 * Math.PI; v.push(Math.cos(a) * pr[j][0], pr[j][1], -Math.sin(a) * pr[j][0], Math.cos(a) * pr[j][2], pr[j][3], -Math.sin(a) * pr[j][2]); }
    for (j = 0; j < pr.length - 1; j++) for (i = 0; i < seg; i++) { var p = j * (seg + 1) + i, q = p + seg + 1; ix.push(p, p + 1, q, p + 1, q + 1, q); }
    return flat ? facet({ v: v, i: ix }) : { v: v, i: ix };
  }
  function facet(m) { var v = [], ix = []; for (var i = 0; i < m.i.length; i += 3) { var p = [0, 1, 2].map(function (k) { return m.v.slice(m.i[i + k] * 6, m.i[i + k] * 6 + 3); }), n = cross([p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]); if (Math.hypot(n[0], n[1], n[2]) < 1e-9) continue; n = norm(n); p.forEach(function (q) { ix.push(v.length / 6); v.push(q[0], q[1], q[2], n[0], n[1], n[2]); }); } return { v: v, i: ix }; }
  function can(r, b) { return [[0, -.5, 0, -1], [r - b, -.5, 0, -1], [r - b * .3, -.5 + b * .3, .7, -.7], [r, -.5 + b, 1, 0], [r, .5 - b, 1, 0], [r - b * .3, .5 - b * .3, .7, .7], [r - b, .5, 0, 1], [0, .5, 0, 1]]; }
  function ball(from, to, n) { var a = []; for (var i = 0; i <= n; i++) { var t = from + (to - from) * i / n; a.push([Math.sin(t), -Math.cos(t), Math.sin(t), -Math.cos(t)]); } return a; }
  function torus(R) { var v = [], ix = [], A = 64, B = 12; for (var i = 0; i <= A; i++) for (var j = 0; j <= B; j++) { var a = i / A * 6.28318, b = j / B * 6.28318, c = Math.cos(b), s = Math.sin(b); v.push(Math.cos(a) * (1 + R * c), R * s, -Math.sin(a) * (1 + R * c), Math.cos(a) * c, s, -Math.sin(a) * c); if (i < A && j < B) { var p = i * (B + 1) + j; ix.push(p, p + B + 1, p + 1, p + 1, p + B + 1, p + B + 2); } } return { v: v, i: ix }; }
  function box(b) {
    var g = [-.5, -.5 + b, .5 - b, .5], v = [], ix = [];
    for (var f = 0; f < 6; f++) { var ax = f >> 1, s = f & 1 ? 1 : -1, o = v.length / 6; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var p = [0, 0, 0], e = i % 3 ? 0 : 1, h = j % 3 ? 0 : 1; p[ax] = s * (.5 - (e || h ? b * .5 : 0)); p[(ax + 1) % 3] = g[i] * s; p[(ax + 2) % 3] = g[j]; var n = [0, 0, 0]; n[ax] = s; if (e) n[(ax + 1) % 3] = Math.sign(g[i] * s) * .7; if (h) n[(ax + 2) % 3] = Math.sign(g[j]) * .7; n = norm(n); v.push(p[0], p[1], p[2], n[0], n[1], n[2]); if (i < 3 && j < 3) { var q = o + i * 4 + j; ix.push(q, q + 4, q + 5, q, q + 5, q + 1); } } }
    return { v: v, i: ix };
  }
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n',
    VS = HEAD + 'layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 VP,M,LP;out vec3 N,P,O,Q;out vec4 S;void main(){vec4 w=M*vec4(p,1.);P=w.xyz;O=p;Q=n;vec3 s=vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz));N=mat3(M)*(n/s);S=LP*w;gl_Position=VP*w;}',
    FS = HEAD + 'in vec3 N,P,O,Q;in vec4 S;out vec4 o;uniform vec3 E,L,C,Z;uniform int K;uniform float D,T,F;uniform highp sampler2DShadow H;' +
      'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float h3(vec3 p){return h2(p.xy+p.z*17.3);}' +
      'float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
      'float shade(float b){vec3 q=S.xyz*.5+.5;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;q.z-=b;float a=0.;vec2 e=1./vec2(textureSize(H,0));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)a+=texture(H,vec3(q.xy+vec2(x,y)*e*1.2,q.z));return a/9.;}' +
      'float ln(float x,float w){float f=fwidth(x),d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+f*1.5,d);}' +
      /* סביבה: שחור למעלה, אור כחול מהארץ למטה */
      'vec3 env(vec3 r,float g){float e=smoothstep(.1+g*.5,-.45-g*.3,r.y);return mix(vec3(.018,.024,.05),mix(vec3(.05,.10,.22),vec3(.30,.52,.86),D),e)+vec3(1.,.95,.85)*D*pow(max(dot(r,L),0.),mix(220.,14.,g))*mix(3.,.5,g);}' +
      'void main(){vec3 n=normalize(N),v=normalize(E-P);if(!gl_FrontFacing)n=-n;vec3 c=C;float m=0.,g=.45,al=1.;vec3 em=vec3(0.);float ang=atan(O.z,O.x)/6.2831853;bool side=abs(Q.y)<.5;vec2 u=side?vec2(ang*8.,O.y*Z.y*3.2):O.xz*Z.xz*3.;' +
      'if(K==0){float k=max(ln(u.x,.012),ln(u.y,.014));vec2 id=floor(u);float r=h2(id+C.xy);c*=.90+.13*r;c*=1.-k*.55;g=.38+.2*r;m=.12;c*=.94+.06*ns(P*9.);}' +
      'else if(K==2){n=normalize(n+.35*(vec3(ns(P*22.),ns(P*22.+9.),ns(P*22.+17.))-.5));c=vec3(1.,.66,.22);m=1.;g=.3;}' +
      'else if(K==3){if(abs(Q.y)>.5){vec2 q=vec2(O.x*Z.x,O.z*Z.z)*9.;float k=max(ln(q.x,.05),ln(q.y,.05));float b=ln(O.z*4.,.03);c=mix(vec3(.018,.045,.17)*(1.+.7*h2(floor(q))),vec3(.45,.5,.6),k*.6);c=mix(c,vec3(.8,.6,.25),b);m=.55;g=.2;}else{c=vec3(.6);m=.6;}}' +
      'else if(K==4){float w=mix(1.,.35,D);em=C*(w*1.9)*(.85+.15*sin(T*.7+P.x*3.));c*=.25;g=.12;}' +
      'else if(K==5){g=.06;c=C*.12;al=.26+.6*pow(1.-max(dot(n,v),0.),2.5);}' +
      'else if(K==6){em=C*(pow(.5+.5*sin(T*2.6+F),10.)*5.+.12);}' +
      'else if(K==7){c=mix(vec3(.10,.35,.08),vec3(.35,.62,.14),ns(P*16.));n=normalize(n+.8*(vec3(ns(P*18.),ns(P*18.+5.),ns(P*18.+11.))-.5));g=.8;em=vec3(.10,.22,.05)*(1.-D)*.8;}' +
      'else if(K==8){em=C*1.6*(.6+.4*sin(T*4.));al=.55;}' +
      'else{m=.35;g=.35;}' +
      'float l=max(dot(n,L),0.),s=l>0.?shade(.0022):0.;vec3 hv=normalize(L+v);float a2=g*g*g*g,nh=max(dot(n,hv),0.),dd=nh*nh*(a2-1.)+1.,sp=a2/(3.14*dd*dd)*.25;vec3 f0=mix(vec3(.04),c,m);float fr=pow(1.-max(dot(n,v),0.),5.);' +
      'vec3 amb=mix(vec3(.05,.06,.10),mix(vec3(.05,.08,.16),vec3(.26,.40,.62),D),.5-.5*n.y);vec3 sun=vec3(1.,.96,.88)*3.1*D;' +
      'vec3 k=c*(1.-m)*(amb*1.3+sun*l*s*.56)+(f0+(1.-f0)*fr*(1.-g))*env(reflect(-v,n),g)*1.1+f0*min(sp,9.)*sun*l*s*1.4+em;k+=c*vec3(1.,.82,.55)*.06*(1.-D);' +
      'k=k*(1.+k*.12)/(1.+k*.55);o=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),1.);if(al<1.)o=vec4(o.rgb*mix(al,1.,.25),al);}',
    DV = HEAD + 'layout(location=0)in vec3 p;uniform mat4 LP,M;void main(){gl_Position=LP*M*vec4(p,1.);}', DF = HEAD + 'void main(){}';
  var KIND = { hull: 0, plain: 1, gold: 2, solar: 3, glow: 4, glass: 5, blink: 6, leaf: 7, ghost: 8 };

  G.HULL = function (cv) {
    var gl = cv.getContext('webgl2'); if (!gl) return null; var P, V, tex, fb, list = [], SZ = 1024;
    function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
    function mesh(m) { var a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW); gl.bindVertexArray(null); return { a: a, n: m.i.length }; }
    function init() {
      P = { main: prog(VS, FS), dep: prog(DV, DF) };
      V = { cyl: mesh(lathe(can(1, .08), 40)), tube: mesh(lathe(can(1, .02), 20)), hex: mesh(lathe(can(1, .08), 6, true)), sph: mesh(lathe(ball(0, Math.PI, 20), 36)), dome: mesh(lathe(ball(Math.PI / 2, Math.PI, 10), 36)), dish: mesh(lathe(ball(0, .95, 10).map(function (q) { return [q[0] * 1.23, (q[1] + 1) * 1.23, -q[2], -q[3]]; }), 36)), cone: mesh(lathe([[0, -.5, 0, -1], [1, -.5, 0, -1], [1, -.5, .9, .3], [.55, .5, .9, .3], [.55, .5, 0, 1], [0, .5, 0, 1]], 36)), horn: mesh(lathe([[.25, -.5, 1, 0], [.35, 0, .9, -.4], [1, .5, .7, -.7]], 28)), ring: mesh(torus(.1)), thin: mesh(torus(.035)), box: mesh(box(.06)), slab: mesh(box(.01)) };
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
      [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    init();
    function draw(u, d) { gl.uniformMatrix4fv(u.M, false, d.m); gl.bindVertexArray(V[d.s].a); gl.drawElements(gl.TRIANGLES, V[d.s].n, gl.UNSIGNED_SHORT, 0); }
    return {
      init: init, begin: function () { list.length = 0; }, put: function (s, m, o) { list.push({ s: s, m: m, c: o.c || [.8, .82, .86], k: KIND[o.k || 'plain'], f: o.f || 0 }); }, count: function () { return list.length; },
      end: function (cur, sun, day, t) {
        /* צל: מבט אורתוגרפי מכיוון השמש */
        var R = 7, z = sun, x = norm(cross(Math.abs(z[1]) > .95 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x), LP = [x[0] / R, y[0] / R, -z[0] / 14, 0, x[1] / R, y[1] / R, -z[1] / 14, 0, x[2] / R, y[2] / R, -z[2] / 14, 0, 0, 0, 0, 1], vp = gl.getParameter(gl.VIEWPORT), sc = gl.getParameter(gl.SCISSOR_BOX), clear = list.filter(function (d) { return d.k === 5 || d.k === 8; }), solid = list.filter(function (d) { return d.k !== 5 && d.k !== 8; });
        gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.scissor(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT);
        if (day > .02) { gl.useProgram(P.dep.p); gl.uniformMatrix4fv(P.dep.u.LP, false, LP); solid.forEach(function (d) { if (d.k !== 6) draw(P.dep.u, d); }); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.scissor(sc[0], sc[1], sc[2], sc[3]); gl.clear(gl.DEPTH_BUFFER_BIT);
        var u = P.main.u; gl.useProgram(P.main.p); gl.uniformMatrix4fv(u.VP, false, cur.VP); gl.uniformMatrix4fv(u.LP, false, LP); gl.uniform3fv(u.E, cur.eye); gl.uniform3fv(u.L, sun); gl.uniform1f(u.D, day); gl.uniform1f(u.T, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.H, 0);
        function one(d) { gl.uniform3fv(u.C, d.c); gl.uniform1i(u.K, d.k); gl.uniform1f(u.F, d.f); gl.uniform3f(u.Z, Math.hypot(d.m[0], d.m[1], d.m[2]), Math.hypot(d.m[4], d.m[5], d.m[6]), Math.hypot(d.m[8], d.m[9], d.m[10])); draw(u, d); }
        solid.forEach(one); if (clear.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); clear.forEach(one); gl.disable(gl.BLEND); gl.depthMask(true); } gl.enable(gl.CULL_FACE); gl.bindVertexArray(null);
      }
    };
  };
  G.HULL.mul = mul; G.HULL.norm = norm; G.HULL.cross = cross;
})(window);
