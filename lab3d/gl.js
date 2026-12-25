/* מנוע תלת־ממד קטן ב-WebGL2, בלי ספריות (25/12/2026): קוביות מעוגלות, אור, צל רך ורצפה.
   שימוש: var g=GL3(canvas); g.begin(); g.box(matrix,color); g.end(camera) */
(function (G) {
  'use strict';
  var M = {
    mul: function (a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    move: function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
    size: function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; },
    rotX: function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    rotZ: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    persp: function (f, asp, n, fr) { var t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]; },
    ortho: function (r, n, f) { return [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]; },
    look: function (e, t) {
      var z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
    },
    point: function (m, p) { var o = []; for (var r = 0; r < 4; r++) o.push(m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return o; }
  };
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  /* קובייה מעוגלת 1×1×1 */
  function cube(R) {
    var g = [-.5, -.5 + R * .35, -.5 + R, .5 - R, .5 - R * .35, .5], v = [], ix = [], I = .5 - R;
    for (var f = 0; f < 6; f++) {
      var ax = f >> 1, s = f & 1 ? 1 : -1, b = v.length / 6;
      for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
        var p = [0, 0, 0]; p[ax] = s * .5; p[(ax + 1) % 3] = g[i] * s; p[(ax + 2) % 3] = g[j];
        var q = p.map(function (x) { return Math.max(-I, Math.min(I, x)); }), n = norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
        v.push(q[0] + n[0] * R, q[1] + n[1] * R, q[2] + n[2] * R, n[0], n[1], n[2]);
        if (i < 5 && j < 5) { var a = b + i * 6 + j; ix.push(a, a + 6, a + 7, a, a + 7, a + 1); }
      }
    }
    return { v: new Float32Array(v), i: new Uint16Array(ix) };
  }
  var HEAD = '#version 300 es\nprecision highp float;\n',
    VS = HEAD + 'layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in mat4 m;layout(location=6)in vec3 c;uniform mat4 VP,LP;out vec3 N,C,P;out vec4 S;' +
      'void main(){vec4 w=m*vec4(p,1.);P=w.xyz;vec3 s=vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz));N=mat3(m)*(n/s);C=c;S=LP*w;gl_Position=VP*w;}',
    SH = 'uniform highp sampler2DShadow T;float shade(vec4 S,float bias){vec3 q=S.xyz/S.w*.5+.5;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;q.z-=bias;float a=0.;vec2 e=1./vec2(textureSize(T,0));' +
      'for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++)a+=texture(T,vec3(q.xy+vec2(x,y)*e*1.3,q.z));return a/25.;}',
    FS = HEAD + 'in vec3 N,C,P;in vec4 S;uniform vec3 E,D;out vec4 o;' + SH +
      'void main(){vec3 n=normalize(N),v=normalize(E-P);float l=max(dot(n,D),0.),s=l>0.?shade(S,.0035):0.;vec3 a=mix(vec3(.40,.35,.33),vec3(.66,.72,.82),n.y*.5+.5);' +
      'float h=pow(max(dot(n,normalize(D+v)),0.),46.)*.32*s;float r=pow(1.-max(dot(n,v),0.),3.)*.10;vec3 k=C*(a*.78+l*s*vec3(1.02,.97,.88)*.86)+h+r;o=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),1.);}',
    FV = HEAD + 'layout(location=0)in vec3 p;uniform mat4 VP,LP;uniform float R;out vec4 S;out vec2 X;void main(){X=p.xz;vec4 w=vec4(p.x*R,0.,p.z*R,1.);S=LP*w;gl_Position=VP*w;}',
    FF = HEAD + 'in vec4 S;in vec2 X;out vec4 o;' + SH + 'void main(){float f=1.-smoothstep(.45,1.,length(X));float a=(1.-shade(S,.002))*.30*f;o=vec4(vec3(.16,.12,.24)*a,a);}',
    DV = HEAD + 'layout(location=0)in vec3 p;layout(location=2)in mat4 m;uniform mat4 LP;void main(){gl_Position=LP*m*vec4(p,1.);}', DF = HEAD + 'void main(){}';

  G.GL3 = function (cv) {
    var gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    var MAXN = 700, data = new Float32Array(MAXN * 19), n = 0, res;
    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      var u = {}; ['VP', 'LP', 'E', 'D', 'T', 'R'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
      return { p: p, u: u };
    }
    function init() {
      var c = cube(.09), r = { main: prog(VS, FS), floor: prog(FV, FF), depth: prog(DV, DF), count: c.i.length, sz: 1536 };
      r.vao = gl.createVertexArray(); gl.bindVertexArray(r.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, c.v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, c.i, gl.STATIC_DRAW);
      r.inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, r.inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      for (var i = 0; i < 5; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, i < 4 ? 4 : 3, gl.FLOAT, false, 76, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
      r.fv = gl.createVertexArray(); gl.bindVertexArray(r.fv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      r.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, r.sz, r.sz, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (t) { gl.texParameteri(gl.TEXTURE_2D, t[0], t[1]); });
      r.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, r.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, r.tex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      res = r;
    }
    init();
    var api = {
      M: M, onrestore: null,
      begin: function () { n = 0; },
      box: function (m, c) { if (n >= MAXN) return; data.set(m, n * 19); data.set(c, n * 19 + 16); n++; },
      /* cam: {eye, at, fov, r} — r הוא רדיוס הסצנה */
      end: function (cam) {
        if (gl.isContextLost()) return null;
        var dpr = Math.min(G.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        var D = norm([-.62, 1, .34]), R = cam.r * 1.25, at = cam.at,
          VP = M.mul(M.persp(cam.fov, w / h, .5, 200), M.look(cam.eye, at)),
          LP = M.mul(M.ortho(R, 1, 90), M.look([at[0] + D[0] * 45, at[1] + D[1] * 45, at[2] + D[2] * 45], at));
        gl.bindVertexArray(res.vao); gl.bindBuffer(gl.ARRAY_BUFFER, res.inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 19);
        gl.bindFramebuffer(gl.FRAMEBUFFER, res.fb); gl.viewport(0, 0, res.sz, res.sz); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.depthMask(true);
        gl.useProgram(res.depth.p); gl.uniformMatrix4fv(res.depth.u.LP, false, LP); if (n) gl.drawElementsInstanced(gl.TRIANGLES, res.count, gl.UNSIGNED_SHORT, 0, n);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.tex);
        gl.useProgram(res.main.p); gl.uniformMatrix4fv(res.main.u.VP, false, VP); gl.uniformMatrix4fv(res.main.u.LP, false, LP); gl.uniform3fv(res.main.u.E, cam.eye); gl.uniform3fv(res.main.u.D, D); gl.uniform1i(res.main.u.T, 0);
        if (n) gl.drawElementsInstanced(gl.TRIANGLES, res.count, gl.UNSIGNED_SHORT, 0, n);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        gl.useProgram(res.floor.p); gl.uniformMatrix4fv(res.floor.u.VP, false, VP); gl.uniformMatrix4fv(res.floor.u.LP, false, LP); gl.uniform1f(res.floor.u.R, cam.r * 2.2); gl.uniform1i(res.floor.u.T, 0);
        gl.bindVertexArray(res.fv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
        api.VP = VP; return VP;
      },
      /* נקודה במרחב → פיקסלים על הקנבס */
      screen: function (p) { var q = M.point(api.VP, p); return [(q[0] / q[3] * .5 + .5) * cv.clientWidth, (.5 - q[1] / q[3] * .5) * cv.clientHeight]; }
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    cv.addEventListener('webglcontextrestored', function () { init(); if (api.onrestore) api.onrestore(); });
    return api;
  };
})(window);
