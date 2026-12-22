(function () {
  'use strict';
  var host = document.querySelector('.gem3d');
  if (!host) return;
  var cv = document.createElement('canvas');
  var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { host.classList.add('gem'); return; }
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var P = [];
  function ring(n, off, deg, up, r, z) {
    var a = deg * Math.PI / 180;
    for (var i = 0; i < n; i++) {
      var f = (i + off) / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a) * up;
      P.push(s * Math.cos(f), c, s * Math.sin(f), s * r + c * z);
    }
  }
  P.push(0, 1, 0, 0.33);
  ring(8, 0, 34, 1, 1, 0.025);
  ring(8, .5, 43, 1, 1.035, 0.025);
  ring(8, .5, 19, 1, 0.62, 0.315);
  ring(8, 0, 41.5, -1, 1, -0.025);
  ring(8, .5, 44, -1, 1.035, -0.025);
  var N = P.length / 4;

  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;uniform vec4 P[' + N + '];uniform vec2 R;uniform float F;uniform float M;uniform sampler2D A;uniform sampler2D B;',
    'float box(vec3 d,vec3 c,vec3 u,vec3 w,float a,float b){float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,w))/z);return smoothstep(a+.05,a-.05,q.x)*smoothstep(b+.05,b-.05,q.y);}',
    'vec3 env(vec3 d){',
    '  float u=atan(d.x,d.z)/3.14159;u=abs(u);float w=clamp(.5-d.y*.62,0.,1.);',
    '  vec3 t=mix(texture2D(A,vec2(u,w)).rgb,texture2D(B,vec2(u,w)).rgb,M);',
    '  t=mix(vec3(dot(t,vec3(.3,.59,.11))),t,.24);t=pow(t,vec3(2.1))*vec3(1.18,1.26,1.38);',
    '  float l=box(d,normalize(vec3(-.55,.75,.45)),normalize(vec3(.63,0.,.77)),vec3(0.,1.,0.),.34,.2)*3.2;',
    '  l+=box(d,normalize(vec3(.8,.35,.4)),normalize(vec3(-.45,0.,.9)),vec3(0.,1.,0.),.1,.6)*2.6;',
    '  l+=box(d,normalize(vec3(.1,.95,-.2)),vec3(1.,0.,0.),vec3(0.,0.,1.),.5,.12)*2.4;',
    '  l+=box(d,normalize(vec3(-.8,-.3,-.5)),normalize(vec3(-.5,0.,.85)),vec3(0.,1.,0.),.12,.4)*1.3;',
    '  return t+l*vec3(1.05,1.08,1.12);}',
    'void hit(vec3 o,vec3 d,out float t0,out float t1,out vec3 n0,out vec3 n1){t0=-1e4;t1=1e4;n0=n1=vec3(0.);',
    '  for(int i=0;i<' + N + ';i++){vec4 q=P[i];float k=dot(q.xyz,d);float t=(q.w-dot(q.xyz,o))/k;',
    '    if(k<0.){if(t>t0){t0=t;n0=q.xyz;}}else if(t<t1){t1=t;n1=q.xyz;}}}',
    'float fr(float c){return .172+.828*pow(1.-c,5.);}',
    'uniform mat3 Q;',
    'void main(){',
    '  vec2 s=v*vec2(R.x/R.y,1.)*.93;vec3 o=Q*vec3(s+vec2(0.,-.21),6.);vec3 d=Q*normalize(vec3(s*.03,-1.));',
    '  float a,b;vec3 n,m;hit(o,d,a,b,n,m);float g=b-a;if(g<=0.){gl_FragColor=vec4(0.);return;}',
    '  vec3 p=o+d*a;float f=fr(clamp(-dot(d,n),0.,1.));vec3 c=env(reflect(d,n))*f;float T=1.-f;',
    '  vec3 r=refract(d,n,1./2.42);',
    '  for(int i=0;i<6;i++){float x,y;vec3 e,h;hit(p-r*1e-3,r,x,y,e,h);p=p-r*1e-3+r*y;',
    '    vec3 k=refract(r,-h,2.42);',
    '    if(dot(k,k)>.01){float q=fr(clamp(dot(k,h),0.,1.));',
    '      vec3 kr=refract(r,-h,2.40),kb=refract(r,-h,2.445);if(dot(kr,kr)<.01)kr=k;if(dot(kb,kb)<.01)kb=k;',
    '      c+=T*(1.-q)*vec3(env(kr).r,env(k).g,env(kb).b);T*=q;}',
    '    r=reflect(r,-h);T*=.965;}',
    '  c+=T*env(r)*.5;',
    '  c=mix(vec3(dot(c,vec3(.3,.55,.15)))*vec3(.97,1.,1.05),c,.42);c*=1.+F*.55;c=c/(1.+c*.42)*1.28;c=pow(clamp(c,0.,1.),vec3(.84));',
    '  float al=smoothstep(0.,.03,g);gl_FragColor=vec4(c*al,al);}'
  ].join('\n');
  function sh(t, s) {
    var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    return o;
  }
  var pr;
  try {
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) { console.warn('gem3d:', e.message); host.classList.add('gem'); return; }
  host.appendChild(cv);
  [[20, 12, 26], [83, 20, 34], [91, 33, 18]].forEach(function (s, i) {
    host.insertAdjacentHTML('beforeend', '<svg class="spark s' + i + '" viewBox="0 0 20 20" style="left:' + s[0] + '%;top:' + s[1] + '%;width:' + s[2] + 'px"><path d="M10 0Q10 10 20 10 10 10 10 20 10 10 0 10 10 10 10 0Z"/></svg>');
  });
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['P', 'R', 'F', 'M', 'A', 'B', 'Q'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform4fv(U.P, new Float32Array(P));

  function tex(unit, img) {
    var t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([60, 64, 72]));
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    return t;
  }
  tex(0); tex(1);
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  var mix = 1, prev = null, want = '';
  function photo(url) {
    want = url;
    var im = new Image();
    im.onload = function () {
      if (want !== url) return;
      var c = document.createElement('canvas'); c.width = 512; c.height = 256;
      c.getContext('2d').drawImage(im, 0, 0, 512, 256);
      if (prev) tex(0, prev);
      tex(1, c); mix = prev && !calm ? 0 : 1; prev = c; draw();
    };
    im.src = url;
  }

  var ang = .2, vel = 0, aim = null, flash = 0, tiltX = 0, tx = 0, visible = false, q = 1, slow = 0, last = 0, raf = 0;
  function size() {
    var w = host.clientWidth, h = cv.clientHeight || w * .8, k = Math.min(Math.max(devicePixelRatio || 1, 1.5), 1.75) * q;
    var W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  }
  function draw() {
    size();
    var sc = calm ? 0 : scrollY * .0016, a = ang + sc, t = .33 + tiltX;
    var ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(t), st = Math.sin(t);
    gl.uniformMatrix3fv(U.Q, false, new Float32Array([ca, 0, -sa, -sa * st, ct, -ca * st, sa * ct, st, ca * ct]));
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.F, flash); gl.uniform1f(U.M, mix);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    raf = 0;
    if (!visible) { last = 0; return; }
    var dt = last ? Math.min(now - last, 100) : 16; last = now;
    if (dt > 34) { if (++slow > 12 && q > .5) { q -= .2; slow = 0; } } else if (slow) slow--;
    vel += ((aim === null ? .00016 : 0) - vel) * .05;
    if (aim !== null) { ang += (aim - ang) * .06; if (Math.abs(aim - ang) < .004) aim = null; } else ang += vel * dt;
    tiltX += (tx - tiltX) * .06; flash *= .94; if (mix < 1) mix = Math.min(1, mix + dt / 900);
    draw(); raf = requestAnimationFrame(loop);
  }
  if (calm) addEventListener('resize', draw);
  else {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(host);
    addEventListener('pointermove', function (e) {
      if (!visible || e.pointerType !== 'mouse') return;
      tx = (e.clientY / innerHeight - .5) * .28;
    }, { passive: true });
  }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); visible = false; });
  window.gem3d = {
    photo: photo,
    spin: function (dir) { if (calm) return; aim = (aim === null ? ang : aim) + dir * .7; flash = 1; }
  };
  draw();
})();
