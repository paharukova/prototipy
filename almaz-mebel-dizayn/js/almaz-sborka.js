(function () {
  'use strict';
  var P = [], GR = [];
  function ring(n, off, deg, up, r, z, part) {
    var a = deg * Math.PI / 180;
    for (var i = 0; i < n; i++) {
      var f = (i + off) / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a) * up, x = Math.cos(f);
      P.push([s * x, c, s * Math.sin(f), s * r + c * z]);
      GR.push(part < 0 ? 4 : part + (Math.abs(x) < .01 ? (Math.sin(f) > 0 ? 0 : 1) : x < 0 ? 0 : 1));
    }
  }
  P.push([0, 1, 0, .33]); GR.push(4);
  ring(8, 0, 34, 1, 1, .025, 2);
  ring(8, .5, 43, 1, 1.035, .025, 2);
  ring(8, .5, 19, 1, .62, .315, -1);
  ring(8, 0, 41.5, -1, 1, -.025, 0);
  ring(8, .5, 44, -1, 1.035, -.025, 0);
  var N = P.length;

  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mixv(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  function facet(i) {
    var n = P[i], u = norm(cross(n, Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u), o = [n[0] * n[3], n[1] * n[3], n[2] * n[3]];
    var q = [[-3, -3], [3, -3], [3, 3], [-3, 3]].map(function (k) { return [0, 1, 2].map(function (j) { return o[j] + u[j] * k[0] + w[j] * k[1]; }); });
    for (var m = 0; m < N && q.length; m++) {
      if (m === i) continue;
      var out = [];
      for (var k = 0; k < q.length; k++) {
        var a = q[k], b = q[(k + 1) % q.length], da = dot(P[m], a) - P[m][3], db = dot(P[m], b) - P[m][3];
        if (da <= 1e-6) out.push(a);
        if ((da < -1e-6 && db > 1e-6) || (da > 1e-6 && db < -1e-6)) out.push(mixv(a, b, da / (da - db)));
      }
      q = out;
    }
    return q;
  }
  var data = [], plates = [];
  P.forEach(function (n, i) {
    var q = facet(i); if (q.length < 3) return;
    var c = [0, 0, 0]; q.forEach(function (p) { c = [c[0] + p[0] / q.length, c[1] + p[1] / q.length, c[2] + p[2] / q.length]; });
    var start = data.length / 7, H = .075;
    var inn = q.map(function (p) { var k = mixv(p, c, .1); return [k[0] - n[0] * H, k[1] - n[1] * H, k[2] - n[2] * H]; });
    var ci = [c[0] - n[0] * H, c[1] - n[1] * H, c[2] - n[2] * H];
    function v(p, nn, e) { data.push(p[0] - c[0], p[1] - c[1], p[2] - c[2], nn[0], nn[1], nn[2], e); }
    var back = [-n[0], -n[1], -n[2]];
    q.forEach(function (p, k) { var k1 = (k + 1) % q.length; v(inn[k], back, 0); v(inn[k1], back, 0); v(ci, back, 1); });
    q.forEach(function (p, k) {
      var k1 = (k + 1) % q.length, s = norm(cross(mixv(q[k1], q[k], 2), n)), mid = mixv(q[k], q[k1], .5);
      s = norm(cross([q[k1][0] - q[k][0], q[k1][1] - q[k][1], q[k1][2] - q[k][2]], n));
      if (dot(s, [mid[0] - c[0], mid[1] - c[1], mid[2] - c[2]]) < 0) s = [-s[0], -s[1], -s[2]];
      v(q[k], s, .12); v(q[k1], s, .12); v(inn[k1], s, .5); v(q[k], s, .12); v(inn[k1], s, .5); v(inn[k], s, .5);
    });
    q.forEach(function (p, k) { var k1 = (k + 1) % q.length; v(q[k], n, 0); v(q[k1], n, 0); v(c, n, 1); });
    plates.push({ c: c, n: n, g: GR[i], start: start, count: data.length / 7 - start, id: i });
  });

  var ENV = [
    'uniform sampler2D A;uniform vec3 K;',
    'float box(vec3 d,vec3 c,vec3 u,vec3 w,float a,float b){float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,w))/z);return smoothstep(a+.05,a-.05,q.x)*smoothstep(b+.05,b-.05,q.y);}',
    'vec3 env(vec3 d){float u=abs(atan(d.x,d.z)/3.14159);float w=clamp(.5-d.y*.62,0.,1.);',
    '  vec3 t=pow(texture2D(A,vec2(u,w)).rgb,vec3(1.7))*2.1*K;',
    '  float l=box(d,normalize(vec3(-.55,.75,.45)),normalize(vec3(.63,0.,.77)),vec3(0.,1.,0.),.34,.2)*3.2;',
    '  l+=box(d,normalize(vec3(.8,.35,.4)),normalize(vec3(-.45,0.,.9)),vec3(0.,1.,0.),.1,.6)*2.6;',
    '  l+=box(d,normalize(vec3(.1,.95,-.2)),vec3(1.,0.,0.),vec3(0.,0.,1.),.5,.12)*2.4;',
    '  l+=box(d,normalize(vec3(-.8,-.3,-.5)),normalize(vec3(-.5,0.,.85)),vec3(0.,1.,0.),.12,.4)*1.3;',
    '  return t+l*mix(vec3(1.),K,.8);}'
  ].join('\n');
  var VT = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  var FT = ['precision highp float;varying vec2 v;uniform vec4 P[' + N + '];uniform vec2 R;uniform vec3 C;uniform float F;uniform float M;uniform mat3 Q;', ENV,
    'void hit(vec3 o,vec3 d,out float t0,out float t1,out vec3 n0,out vec3 n1){t0=-1e4;t1=1e4;n0=n1=vec3(0.);',
    '  for(int i=0;i<' + N + ';i++){vec4 q=P[i];float k=dot(q.xyz,d);float t=(q.w-dot(q.xyz,o))/k;',
    '    if(k<0.){if(t>t0){t0=t;n0=q.xyz;}}else if(t<t1){t1=t;n1=q.xyz;}}}',
    'float fr(float c){return .172+.828*pow(1.-c,5.);}',
    'void main(){vec2 s=(v-C.xy)*R*.5/C.z;vec3 o=Q*vec3(s+vec2(0.,-.21),6.);vec3 d=Q*normalize(vec3(s*.03,-1.));',
    '  float a,b;vec3 n,m;hit(o,d,a,b,n,m);float g=b-a;if(g<=0.){gl_FragColor=vec4(0.);return;}',
    '  vec3 p=o+d*a;float f=fr(clamp(-dot(d,n),0.,1.));vec3 c=env(reflect(d,n))*f;float T=1.-f;vec3 r=refract(d,n,1./2.42);',
    '  for(int i=0;i<6;i++){float x,y;vec3 e,h;hit(p-r*1e-3,r,x,y,e,h);p=p-r*1e-3+r*y;vec3 k=refract(r,-h,2.42);',
    '    if(dot(k,k)>.01){float q=fr(clamp(dot(k,h),0.,1.));vec3 kr=refract(r,-h,2.40),kb=refract(r,-h,2.445);if(dot(kr,kr)<.01)kr=k;if(dot(kb,kb)<.01)kb=k;',
    '      c+=T*(1.-q)*vec3(env(kr).r,env(k).g,env(kb).b);T*=q;}',
    '    r=reflect(r,-h);T*=.965;}',
    '  c+=T*env(r)*.5;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.62);c*=1.22+F*1.1;c=c/(1.+c*.42)*1.28;c=pow(clamp(c,0.,1.),vec3(.84));',
    '  float al=smoothstep(0.,.03,g)*M;gl_FragColor=vec4(c*al,al);}'].join('\n');
  var VP = ['attribute vec3 p;attribute vec3 n;attribute float e;uniform mat3 B;uniform vec3 T;uniform vec4 G;uniform vec2 R;uniform vec3 C;varying vec3 w;varying float h;',
    'void main(){vec3 q=B*(p*G.x)+T;w=B*n;h=e;vec2 s=vec2(q.x,q.y+.21)/(1.+G.y*(6.-q.z));gl_Position=vec4(C.xy+s*C.z*2./R,0.,1.);}'].join('\n');
  var FP = ['precision highp float;varying vec3 w;varying float h;uniform vec4 S;uniform vec3 L;', ENV,
    'void main(){vec3 n=normalize(w);if(n.z<0.)n=-n;vec3 d=vec3(0.,0.,-1.);float f=.1+.9*pow(1.-clamp(n.z,0.,1.),3.);',
    '  vec3 c=env(reflect(d,n))*(f+.16)*1.25+env(normalize(vec3(n.xy*.9,-.75)))*.26;c*=S.x;',
    '  float ed=1.-smoothstep(0.,.07,h);c+=L*ed*(.22+.75*S.y)*S.x;c+=L*S.y*(.10+.34*(1.-smoothstep(0.,.9,h)));c+=L*S.z*(.35+.8*ed);',
    '  c=c/(1.+c*.42)*1.3;c=pow(clamp(c,0.,1.),vec3(.86));float a=clamp(.42+f*.4+ed*.35+S.z*.3,0.,1.)*S.w;gl_FragColor=vec4(c*a,a);}'].join('\n');

  window.almazSborka = function (cv, opt) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function prog(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (k) {
        var s = gl.createShader(k[0]); gl.shaderSource(s, k[1]); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
      var u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var x = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[x] = gl.getUniformLocation(p, x); }
      return { p: p, u: u };
    }
    var tr, pl;
    try { tr = prog(VT, FT); pl = prog(VP, FP); } catch (e) { console.warn('almaz-sborka:', e.message); return null; }
    var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var mesh = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([70, 54, 40]));
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); draw(); }; im.src = opt.photo;

    var K = opt.tint || [1.1, 1.02, .92], L = opt.light || [1, .72, .4];
    var AN = opt.anchors || [[-1.25, -1.05], [1.4, -1.0], [-1.35, .75], [1.45, .7], [.15, 1.35]];
    function rnd(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return (x - Math.floor(x)) * 2 - 1; }
    plates.forEach(function (f, i) {
      f.off = [rnd(i, 1) * .5, rnd(i, 2) * .42, rnd(i, 3) * 1.1];
      f.ax = norm([rnd(i, 4), rnd(i, 5), rnd(i, 6)]); f.an = 1.6 + Math.abs(rnd(i, 7)) * 2.6; f.lag = Math.abs(rnd(i, 8)) * .34;
    });
    function rot(ax, a) {
      var c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = ax[0], y = ax[1], z = ax[2];
      return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
    }
    function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function io(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

    var goal = 0, p = 0, time = 0, spin = 0, fl = [0, 0, 0, 0, 0], was = [0, 0, 0, 0, 0], full = 0, fullWas = 0, px = 0, tx = 0, q = 1, slow = 0, last = 0, raf = 0, visible = false;
    function size() {
      var k = Math.min(devicePixelRatio || 1, 1.6) * q, W = Math.max(2, Math.round(cv.clientWidth * k)), H = Math.max(2, Math.round(cv.clientHeight * k));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    }
    function draw() {
      size();
      var W = cv.width, H = cv.height, cw = cv.clientWidth || 1, ch = cv.clientHeight || 1, z = W / cw, pos = opt.place(cw, ch);
      var C = [pos.x / cw * 2 - 1, 1 - pos.y / ch * 2, pos.r * z];
      var done = cl(p - 5), a = -.2 + Math.sin(time * .35) * .1 + p * .07 + spin * done + px, ti = .33;
      var ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(ti), st = Math.sin(ti);
      var Q = [ca, 0, -sa, -sa * st, ct, -ca * st, sa * ct, st, ca * ct];
      function view(v) { return [Q[0] * v[0] + Q[1] * v[1] + Q[2] * v[2], Q[3] * v[0] + Q[4] * v[1] + Q[5] * v[2], Q[6] * v[0] + Q[7] * v[1] + Q[8] * v[2]]; }
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var trace = cl((done - .12) / .5);
      if (trace < 1) {
        gl.useProgram(pl.p); gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
        [['p', 3, 0], ['n', 3, 12], ['e', 1, 24]].forEach(function (k) { var l = gl.getAttribLocation(pl.p, k[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k[1], gl.FLOAT, false, 28, k[2]); });
        gl.uniform1i(pl.u.A, 0); gl.uniform3fv(pl.u.K, K); gl.uniform3fv(pl.u.L, L); gl.uniform2f(pl.u.R, W, H); gl.uniform3fv(pl.u.C, C);
        var src = opt.from ? opt.from() : null, list = plates.map(function (f, i) {
          var k = io(cl((p - f.g - (opt.delay || .08) - f.lag * (opt.delay ? .3 : .55)) / (opt.delay ? .5 : .62))), home = view(f.c), dr = 1 - k, s = f.g, an = AN[s];
          var sc = [an[0] + f.off[0] + Math.sin(time * .4 + i) * .05, an[1] - .21 + f.off[1] + Math.cos(time * .33 + i * 1.7) * .06, f.off[2]];
          var v = mixv(sc, home, k); v[0] += Math.sin(k * Math.PI) * (an[1] > 0 ? .22 : -.22) * (s % 2 ? 1 : -1);
          if (src) { var sx = (src.x - pos.x) / pos.r * 1.18, sy = (pos.y - src.y) / pos.r * 1.18 - .21, arc = Math.sin(k * Math.PI); v = [sx + (home[0] - sx) * (1 - dr * dr) + f.off[0] * arc * .6, sy + (home[1] - sy) * k * k + f.off[1] * arc * .3, home[2] * k]; }
          return { f: f, k: k, v: v, dr: dr, i: i, home: home };
        });
        if (opt.ghost) list.slice().sort(function (x, y) { return x.home[2] - y.home[2]; }).forEach(function (o) {
          if (o.k >= 1 || o.home[2] < 0) return;
          gl.uniformMatrix3fv(pl.u.B, false, new Float32Array([Q[0], Q[3], Q[6], Q[1], Q[4], Q[7], Q[2], Q[5], Q[8]])); gl.uniform3fv(pl.u.T, o.home);
          gl.uniform4f(pl.u.G, .965, .03, 0, 0); gl.uniform4f(pl.u.S, .42, 0, 0, opt.ghost * (1 - o.k)); gl.drawArrays(gl.TRIANGLES, o.f.start, o.f.count);
        });
        list.sort(function (x, y) { return x.v[2] - y.v[2]; }).forEach(function (o) {
          var f = o.f, m = rot(f.ax, f.an * o.dr + o.dr * time * .12), B = [], r, c;
          for (c = 0; c < 3; c++) for (r = 0; r < 3; r++) B.push(Q[r * 3] * m[0][c] + Q[r * 3 + 1] * m[1][c] + Q[r * 3 + 2] * m[2][c]);
          gl.uniformMatrix3fv(pl.u.B, false, new Float32Array(B)); gl.uniform3fv(pl.u.T, o.v);
          if (src && o.k <= 0) return;
          gl.uniform4f(pl.u.G, (.965 + .035 * done) * (src ? .3 + .7 * o.k : 1), src ? .03 : .03 + .05 * o.dr, 0, 0);
          gl.uniform4f(pl.u.S, .82 + .18 * o.k, o.k * o.k * .55, fl[f.g] * o.k, (1 - trace) * (src ? cl(o.k * 6) : 1));
          gl.drawArrays(gl.TRIANGLES, f.start, f.count);
        });
      }
      if (trace > 0) {
        gl.useProgram(tr.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        for (var i = 1; i < 3; i++) gl.disableVertexAttribArray(i);
        var l = gl.getAttribLocation(tr.p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4fv(tr.u.P, new Float32Array([].concat.apply([], P))); gl.uniform1i(tr.u.A, 0); gl.uniform3fv(tr.u.K, K);
        gl.uniform2f(tr.u.R, W, H); gl.uniform3fv(tr.u.C, C); gl.uniform1f(tr.u.F, full); gl.uniform1f(tr.u.M, trace); gl.uniformMatrix3fv(tr.u.Q, false, new Float32Array(Q));
        var R = C[2] * 1.12, X = (C[0] + 1) / 2 * W, Y = (C[1] + 1) / 2 * H;
        gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(X - R), Math.floor(Y - R), Math.ceil(R * 2), Math.ceil(R * 2));
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
      }
    }
    function loop(now) {
      raf = 0; if (!visible) { last = 0; return; }
      var dt = last ? Math.min(now - last, 100) : 16; last = now; time += dt / 1000;
      if (dt > 34) { if (++slow > 14 && q > .55) { q -= .15; slow = 0; } } else if (slow) slow--;
      p += (goal - p) * (1 - Math.exp(-dt / 190)); if (Math.abs(goal - p) < .0008) p = goal;
      for (var i = 0; i < 5; i++) { var on = p > i + .88 ? 1 : 0; if (on && !was[i]) fl[i] = 1; was[i] = on; fl[i] *= Math.exp(-dt / 420); }
      var fu = p > 5.3 ? 1 : 0; if (fu && !fullWas) full = 1; fullWas = fu; full *= Math.exp(-dt / 700);
      if (p > 5) spin += dt * .00022; else spin *= .97;
      px += (tx - px) * .05;
      draw(); if (opt.onframe) opt.onframe(p); raf = requestAnimationFrame(loop);
    }
    if (calm) { p = 6; time = 1; addEventListener('resize', draw); draw(); return { set: function () {}, calm: true }; }
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '60px' }).observe(cv);
    addEventListener('pointermove', function (e) { if (visible && e.pointerType === 'mouse') tx = (e.clientX / innerWidth - .5) * .3; }, { passive: true });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); visible = false; });
    return { set: function (v) { goal = v; }, jump: function (v) { goal = p = v; draw(); } };
  };
})();
