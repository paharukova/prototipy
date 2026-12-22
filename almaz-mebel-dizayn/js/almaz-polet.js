(function () {
  'use strict';
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, x) { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  var WAY = [
    [0, 0, 1.6, 0, 32.3], [.10, -.05, 1.58, 1.5, 27], [.22, -.25, 1.52, 3.9, 8], [.32, -.49, 1.5, 6.2, -8], [.38, -.45, 1.6, 7.2, -21],
    [.46, -.7, 1.72, 7.95, -27], [.56, -2.6, 1.62, 9.0, -29], [.64, -4.2, 1.5, 10.1, -8], [.70, -4.52, 1.5, 11.2, 14], [.77, -4.45, 1.5, 11.65, 25],
    [.87, -3.3, 1.45, 12.5, 8], [.94, -2.82, 1.4, 13.2, 0], [1, -2.82, 1.36, 13.6, 0]];
  function pose(t) {
    var i = 0; t = cl(t); while (i < WAY.length - 2 && t > WAY[i + 1][0]) i++;
    var a = WAY[i], b = WAY[i + 1], p = WAY[i - 1] || a, q = WAY[i + 2] || b, h = b[0] - a[0], s = (t - a[0]) / h, s2 = s * s, s3 = s2 * s, o = [];
    for (var k = 1; k < 5; k++) {
      var d = (b[k] - a[k]) / h, m = i ? (b[k] - p[k]) / (b[0] - p[0]) : d * .4, n = i < WAY.length - 2 ? (q[k] - a[k]) / (q[0] - a[0]) : d * .2;
      o.push((2 * s3 - 3 * s2 + 1) * a[k] + (s3 - 2 * s2 + s) * h * m + (3 * s2 - 2 * s3) * b[k] + (s3 - s2) * h * n);
    }
    return o;
  }
  var VS = 'attribute vec3 p;attribute vec3 q;attribute vec4 c;attribute float s;uniform vec3 C;uniform vec2 Y,V,O;uniform float X;varying vec3 vq;varying vec4 vc;varying float vs,vz;' +
    'void main(){vec3 d=p-C;d.x+=X;float x=d.x*Y.x-d.z*Y.y,z=d.x*Y.y+d.z*Y.x;vq=q;vc=c;vs=s;vz=length(d);gl_Position=vec4(O.x*z+V.x*x,O.y*z+V.y*d.y,z*1.00401-.1604,z);}';
  var FS = 'precision highp float;uniform sampler2D T;uniform float L;varying vec3 vq;varying vec4 vc;varying float vs,vz;' +
    'void main(){vec3 c=vc.rgb;if(vc.a>.5){float z=max(vq.z,.02);vec2 u=vq.xy/z,o=max(max(-u,u-1.),0.);c=texture2D(T,clamp(u,.002,.998)).rgb*exp(-length(o)*2.2-max(u.y-1.,0.)*9.);}' +
    'c*=vs*L*mix(1.,.72,smoothstep(3.5,9.,vz));gl_FragColor=vec4(c,1.);}';

  window.almazPolet = function (cv, opt) {
    var G = window.POLET_GEO, g2 = true, gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) { g2 = false; gl = cv.getContext('webgl', { alpha: false, antialias: true }); }
    if (!gl || !G) return null;
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('almaz-polet:', gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var U = {}; ['C', 'Y', 'V', 'O', 'X', 'L', 'T'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var data = [], runs = [], key = '', keys = G.q.slice().sort(function (a, b) { return (a.r + a.g) < (b.r + b.g) ? -1 : (a.r + a.g) > (b.r + b.g) ? 1 : 0; });
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    keys.forEach(function (f) {
      var c = G.cam[f.r], v = f.p.map(function (p, i) {
        var t = f.t[i], y = t[1] - c.h, e = [0, 1, 2].map(function (k) { return t[0] * c.A[k] + y * c.U[k] + t[2] * c.N[k]; });
        return p.concat([(c.cx * e[2] + c.f * e[0]) / c.W, (c.cy * e[2] + c.f * e[1]) / c.H, e[2]], f.c ? f.c.concat(0) : [0, 0, 0, 1], f.s);
      });
      if (f.r + f.g !== key) { key = f.r + f.g; runs.push({ r: f.r, g: f.g, a: data.length / 11, n: 0 }); }
      [0, 1, 2, 0, 2, 3].forEach(function (i) { data.push.apply(data, v[i]); }); runs[runs.length - 1].n += 6;
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    [['p', 3, 0], ['q', 3, 12], ['c', 4, 24], ['s', 1, 40]].forEach(function (k) { var l = gl.getAttribLocation(pr, k[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k[1], gl.FLOAT, false, 44, k[2]); });
    gl.enable(gl.DEPTH_TEST);
    var tex = {}, left = 4;
    Object.keys(G.cam).forEach(function (n) {
      var im = new Image(); im.onload = function () {
        var t = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (g2) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, g2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        if (!--left) { dirty = true; draw(); if (opt.ready) opt.ready(); wake(); }
      }; im.src = opt.photo(n);
    });

    var goal = 0, now = 0, dim = 0, dimNow = 0, raf = 0, last = 0, seen = false, dirty = true, q = 1, slow = 0;
    function draw() {
      if (left > 0) return;
      var w = cv.clientWidth || 1, h = cv.clientHeight || 1, r = Math.min(devicePixelRatio || 1, 1.75) * q, W = Math.round(w * r), H = Math.round(h * r);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var t = now, p = pose(t), a = p[3] * Math.PI / 180, s = opt.start(w, h), k = sm(0, .2, t), big = w > 900;
      var f = s.f * (1 - k) + (big ? Math.max(w * .78, h * 1.1) : h * .84) * k, px = s.x * (1 - k) + w * .5 * k, py = s.y * (1 - k) + h * (big ? .47 : .43) * k;
      gl.viewport(0, 0, W, H); gl.clearColor(.03, .022, .016, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(U.C, p[0], p[1], p[2]); gl.uniform2f(U.Y, Math.cos(a), Math.sin(a)); gl.uniform2f(U.V, 2 * f / w, 2 * f / h); gl.uniform2f(U.O, 2 * px / w - 1, 1 - 2 * py / h);
      var d = 1 - .9 * dimNow, op = sm(.765, .89, t);
      var L = { k: 1 - .45 * sm(.24, .34, t), g: .08 + .92 * sm(.03, .17, t) - .3 * sm(.6, .7, t), s: .12 + 1.0 * sm(.55, .68, t), i: .35 + .78 * op };
      runs.forEach(function (x) {
        gl.bindTexture(gl.TEXTURE_2D, tex[x.r]); gl.uniform1f(U.L, L[x.r] * d);
        gl.uniform1f(U.X, x.g === 'l' ? -op * G.door.slide[0] * .985 : x.g === 'r' ? op * G.door.slide[1] * .985 : 0);
        gl.drawArrays(gl.TRIANGLES, x.a, x.n);
      });
    }
    function loop(n) {
      raf = 0; if (!seen) { last = 0; return; }
      var dt = last ? Math.min(n - last, 100) : 16; last = n;
      if (dt > 34) { if (++slow > 14 && q > .6) { q -= .15; slow = 0; dirty = true; } } else if (slow) slow--;
      var e = 1 - Math.exp(-dt / 150); now += (goal - now) * e; dimNow += (dim - dimNow) * e;
      var still = Math.abs(goal - now) < .00004 && Math.abs(dim - dimNow) < .002; if (still) { now = goal; dimNow = dim; }
      draw(); if (still && !dirty) { last = 0; return; } dirty = false; raf = requestAnimationFrame(loop);
    }
    function wake() { if (seen && !raf) raf = requestAnimationFrame(loop); }
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; wake(); }).observe(cv);
    addEventListener('resize', function () { dirty = true; wake(); });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); seen = false; cv.style.opacity = 0; });
    return { set: function (t, d) { goal = cl(t); dim = cl(d || 0); wake(); } };
  };
})();
