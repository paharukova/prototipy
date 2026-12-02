/* Авангард-Мед — вариант дизайна 2: рентген-линза и анимации. Без внешних библиотек. */
(function () {
  var html = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 01.12: где начинается первый экран — чтобы он целиком помещался в окно (v2.css, --hero-top) ---------- */
  var heroEl = document.querySelector('.x-hero');
  if (heroEl) {
    var setHeroTop = function () { html.style.setProperty('--hero-top', Math.round(heroEl.getBoundingClientRect().top + scrollY) + 'px'); };
    setHeroTop(); addEventListener('resize', setHeroTop); addEventListener('load', setHeroTop);
  }

  /* ---------- шапка уменьшается при прокрутке ---------- */
  var onScroll = function () { html.classList.toggle('scrolled', scrollY > 30); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- рентген-линза ---------- */
  var st = document.querySelector('[data-xray]');
  if (st) {
    var pts = [].slice.call(st.querySelectorAll('.xr-pt')).map(function (el) {
      return { el: el, x: +el.getAttribute('data-x'), y: +el.getAttribute('data-y') };
    });
    var read = st.querySelector('[data-xr-read]'), lens = st.querySelector('.xr-lens');
    var path = (st.getAttribute('data-path') || '.5,.47,.24,.27').split(',').map(Number); // центр и размах «прогулки» линзы
    var x = 0.5, y = 0.62, tx = x, ty = y, user = 0, t0 = performance.now(), visible = true, running = false;
    var pad = function (n) { n = Math.round(n); return ('00' + n).slice(-3); };
    var draw = function () {
      st.style.setProperty('--x', (x * 100).toFixed(2) + '%');
      st.style.setProperty('--y', (y * 100).toFixed(2) + '%');
      var w = st.clientWidth, h = st.clientHeight;
      var r = lens.offsetWidth / 2 || 110;
      var box = (st.closest('section') || document.body).getBoundingClientRect();
      pts.forEach(function (p) {
        var dx = (p.x - x) * w, dy = (p.y - y) * h, on = dx * dx + dy * dy < r * r * 0.85;
        if (on && !p.el.classList.contains('on')) {
          // подпись не помещается слева — переносим её на правую сторону точки (и наоборот)
          var em = p.el.querySelector('em'), er = em.getBoundingClientRect();
          if (p.el.classList.contains('l') && er.left < box.left + 8) { p.el.classList.remove('l'); p.el.classList.add('r'); }
          else if (p.el.classList.contains('r') && er.right > box.right - 8) { p.el.classList.remove('r'); p.el.classList.add('l'); }
        }
        p.el.classList.toggle('on', on);
      });
      if (read) read.textContent = pad(x * 440) + ' / ' + pad(y * 580);
    };
    var loop = function (now) {
      if (!visible) { running = false; return; }
      if (!user || now - user > 2600) {
        user = 0;
        var t = (now - t0) / 1000;
        tx = path[0] + path[2] * Math.sin(t * 0.5);
        ty = path[1] + path[3] * Math.sin(t * 0.33 + 1.3);
      }
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      draw();
      requestAnimationFrame(loop);
    };
    var start = function () { if (!running && !reduce) { running = true; requestAnimationFrame(loop); } };
    st.addEventListener('pointermove', function (e) {
      var b = st.getBoundingClientRect();
      tx = Math.max(0.05, Math.min(0.95, (e.clientX - b.left) / b.width));
      ty = Math.max(0.05, Math.min(0.9, (e.clientY - b.top) / b.height));
      user = performance.now();
      if (reduce) { x = tx; y = ty; draw(); }
    });
    st.addEventListener('pointerleave', function () { user = performance.now() - 1800; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(st);
    }
    if (reduce) { x = 0.42; y = 0.66; draw(); } else start();
    addEventListener('resize', draw);
  }

  /* ---------- ЭКГ → объёмное контурное сердце логотипа: поле точек, линия, удары, волны ---------- */
  var eh = document.querySelector('.x-hero-ekg');
  if (eh) (function () {
    var cv = eh.querySelector('.ekg-canvas'), ctx = cv.getContext('2d'), anchor = eh.querySelector('.ekg-anchor');
    var HEART = 'M400 700 C200 560 90 430 110 280 C125 170 230 120 310 140 C350 150 385 180 400 210 C415 180 450 150 490 140 C570 120 675 170 690 280 C710 430 600 560 400 700';
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(svg);
    function sample(d, from, to, n) { // точки вдоль контура (в координатах 800×800)
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.appendChild(p);
      var L = p.getTotalLength(), out = [];
      for (var i = 0; i <= n; i++) { var q = p.getPointAtLength(L * (from + (to - from) * i / n)); out.push([q.x, q.y]); }
      svg.removeChild(p); return out;
    }
    // сердце одной линией с разрывом слева сверху (как на логотипе), в разрыве — контур крестика
    var hA = sample(HEART, 0, 0.305, 70), hB = sample(HEART, 0.435, 1, 130);
    var cr = [[228,150],[292,150],[292,212],[354,212],[354,276],[292,276],[292,338],[228,338],[228,276],[166,276],[166,212],[228,212],[228,150]];
    var DPR = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, sc = 1, ox = 0, oy = 0, hc = [0, 0], tipP = [0, 0], FOC = 900;
    var segs = [], total = 0, dots = [], rings = [], mouse = null, beatAt = -9999, t0 = 0, running = false, visible = true;
    var rot = { x: 0, y: 0 }, beatK = 1;
    var INTRO = 3200, BEAT = 1150;
    var PAL = { // [тёмный, светлый] — для заливки боковой ленты; neon — цвет светящегося края
      heart: { dark: [120, 10, 34], light: [255, 96, 122], neon: '255,92,118' },
      cross: { dark: [10, 96, 56], light: [96, 232, 160], neon: '110,231,160' }
    };
    var GLOW = '255,92,118'; // свечение за сердцем
    // 29.11: пробная копия с логотипом «Неон» (data-ekg-pal="neon"): сердце мятное, крестик белый. На основном сайте атрибута нет.
    if (eh.getAttribute('data-ekg-pal') === 'neon') {
      PAL.heart = { dark: [6, 74, 80], light: [127, 243, 225], neon: '127,243,225' };
      PAL.cross = { dark: [110, 130, 158], light: [255, 255, 255], neon: '225,245,255' };
      GLOW = '127,243,225';
    }
    function ecg(u) { // форма одного удара, u от 0 до 1
      var g = function (c, w, a) { return a * Math.exp(-Math.pow((u - c) / w, 2)); };
      return g(.18, .035, .12) - g(.38, .012, .18) + g(.42, .014, 1) - g(.46, .014, .32) + g(.66, .05, .22);
    }
    function build() {
      var r = eh.getBoundingClientRect(), a = anchor.getBoundingClientRect();
      W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      var S = Math.min(a.width, a.height); sc = S / 800;
      ox = a.left - r.left + (a.width - S) / 2; oy = a.top - r.top + (a.height - S) / 2;
      var bt = eh.querySelector('.btns'), tk = eh.querySelector('.x-ticker'), tx = eh.querySelector('.x-text'), ld = eh.querySelector('.lead');
      if (innerWidth > 980 && ld && bt) {
        // 02.12: на компьютере линия ЭКГ идёт между текстом и кнопками, сердце стоит на ней справа
        var base0 = (ld.getBoundingClientRect().bottom + bt.getBoundingClientRect().top) / 2 - r.top;
        var hr = eh.querySelector('.x-chip-hours'), topLim = (hr ? hr.getBoundingClientRect().bottom - r.top : 40) + 22;
        sc = Math.max(.2, Math.min(sc, (base0 - topLim) / 600)); // верх сердца (с запасом на удар и свечение) — ниже плашки «Открыто»
        ox = a.left - r.left + (a.width - 800 * sc) / 2; oy = base0 - 700 * sc;
      } else {
        // телефон: линия идёт ниже кнопок, сердце под текстом
        var want = oy + 700 * sc;
        if (bt) want = Math.max(want, bt.getBoundingClientRect().bottom - r.top + 44);
        if (tk) want = Math.min(want, tk.getBoundingClientRect().top - r.top - 26);
        oy += want - (oy + 700 * sc);
      }
      var T = function (p) { return [ox + p[0] * sc, oy + p[1] * sc]; };
      var tip = T([400, 700]), base = tip[1], amp = Math.max(46, 110 * sc), per = Math.max(150, 300 * sc);
      var textR = tx ? tx.getBoundingClientRect().right - r.left : 0;
      hc = T([400, 420]); tipP = tip; FOC = Math.max(700, 1500 * sc);
      var left = [], right = [tip], x;
      for (x = 0; x <= tip[0]; x += 3) {
        var u = ((tip[0] - x) / per) % 1, k = Math.max(0, Math.min(1, (x - textR + 60) / Math.max(60, tip[0] - textR + 60)));
        var m = textR && tip[0] > textR ? .3 + .7 * k * k * (3 - 2 * k) : 1; // под текстом удары низкие, к сердцу растут
        left.push([x, base - amp * m * ecg(1 - u)]);
      }
      left.push(tip);
      for (x = tip[0] + 3; x <= W + 3; x += 3) { var v = ((x - tip[0]) / per + .35) % 1; right.push([x, base - amp * .55 * ecg(v)]); }
      // порядок прорисовки: линия слева → левая половина сердца → крестик → правая половина → линия вправо
      segs = [
        { pts: left, col: 'line' },
        { pts: hA.map(T), col: 'heart' },
        { pts: cr.map(T), col: 'cross' },
        { pts: hB.map(T), col: 'heart' },
        { pts: right, col: 'line' }
      ];
      total = 0;
      segs.forEach(function (s) { s.len = 0; s.cum = [0]; for (var i = 1; i < s.pts.length; i++) { s.len += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]); s.cum.push(s.len); } s.start = total; total += s.len; });
      dots = []; var g = W < 700 ? 22 : 28;
      for (var yy = g / 2; yy < H; yy += g) for (var xx = g / 2; xx < W; xx += g) dots.push([xx, yy]);
    }
    // 3D: сердце стоит кончиком на линии и поворачивается вокруг него; z — толщина ленты
    function P(p, z) {
      var cy = Math.cos(rot.y), sy = Math.sin(rot.y), cx = Math.cos(rot.x), sx = Math.sin(rot.x);
      var X = hc[0] + (p[0] - hc[0]) * beatK - tipP[0], Y = hc[1] + (p[1] - hc[1]) * beatK - tipP[1], Z = z;
      var X1 = X * cy - Z * sy, Z1 = X * sy + Z * cy, Y1 = Y * cx - Z1 * sx, Z2 = Y * sx + Z1 * cx;
      var k = FOC / (FOC + Z2); return [tipP[0] + X1 * k, tipP[1] + Y1 * k, Z2, X1, Y1];
    }
    var LIGHT = (function () { var l = [-.5, -.65, -.55], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
    function mix(c1, c2, t) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(c1[i] + (c2[i] - c1[i]) * t); }).join(',') + ')'; }
    function cut(s, upto) { // часть контура до расстояния upto
      var out = [s.pts[0]];
      for (var i = 1; i < s.pts.length; i++) {
        if (s.cum[i] > upto) { var k = (upto - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1]); out.push([s.pts[i - 1][0] + (s.pts[i][0] - s.pts[i - 1][0]) * k, s.pts[i - 1][1] + (s.pts[i][1] - s.pts[i - 1][1]) * k]); break; }
        out.push(s.pts[i]);
      }
      return out;
    }
    var DEPTH = 40;
    function ribbon(s, upto) { // сплошная объёмная лента вдоль контура: залитые стенки + светящиеся края
      if (upto <= 0) return;
      var pts = cut(s, upto); if (pts.length < 2) return;
      var pal = PAL[s.col], zF = -DEPTH / 2, zB = DEPTH / 2;
      var F = pts.map(function (p) { return P(p, zF); }), B = pts.map(function (p) { return P(p, zB); }), quads = [];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = F[i], b = F[i + 1], c = B[i + 1], d = B[i];
        var ux = b[3] - a[3], uy = b[4] - a[4], uz = b[2] - a[2], vx = d[3] - a[3], vy = d[4] - a[4], vz = d[2] - a[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
        var lit = Math.abs((nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / nl);
        quads.push({ q: [a, b, c, d], z: (a[2] + b[2] + c[2] + d[2]) / 4, lit: lit });
      }
      // задний светящийся край
      ctx.beginPath(); ctx.moveTo(B[0][0], B[0][1]); for (i = 1; i < B.length; i++) ctx.lineTo(B[i][0], B[i][1]);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(' + pal.neon + ',.55)'; ctx.stroke();
      // залитая лента: от дальних кусочков к ближним
      quads.sort(function (p, q) { return q.z - p.z; }).forEach(function (o) {
        var A = o.q; ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); ctx.lineTo(A[1][0], A[1][1]); ctx.lineTo(A[2][0], A[2][1]); ctx.lineTo(A[3][0], A[3][1]); ctx.closePath();
        ctx.fillStyle = mix(pal.dark, pal.light, Math.min(1, .15 + o.lit * 1.05)); ctx.fill();
        ctx.lineWidth = .8; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
      });
      // передний светящийся край: неон со светлой серединой
      ctx.beginPath(); ctx.moveTo(F[0][0], F[0][1]); for (i = 1; i < F.length; i++) ctx.lineTo(F[i][0], F[i][1]);
      ctx.globalCompositeOperation = 'lighter';
      [[14, .10], [6, .35], [2.6, 1]].forEach(function (w) { ctx.lineWidth = w[0]; ctx.strokeStyle = 'rgba(' + pal.neon + ',' + w[1] + ')'; ctx.stroke(); });
      ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    function pathSeg(s, upto, tf) {
      var pts = s.pts; ctx.beginPath(); var p0 = tf(pts[0]); ctx.moveTo(p0[0], p0[1]);
      for (var i = 1; i < pts.length; i++) {
        if (s.cum[i] > upto) { var k = (upto - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1]); var a = tf(pts[i - 1]), b2 = tf(pts[i]); ctx.lineTo(a[0] + (b2[0] - a[0]) * k, a[1] + (b2[1] - a[1]) * k); break; }
        var p = tf(pts[i]); ctx.lineTo(p[0], p[1]);
      }
    }
    var ID = function (p) { return p; };
    function lineSeg(s, upto) { // линия ЭКГ: неоновая трубка со светлой серединой и отражением снизу
      if (upto <= 0) return;
      ctx.globalCompositeOperation = 'lighter';
      pathSeg(s, upto, ID);
      [[16, 'rgba(127,243,225,.06)'], [7, 'rgba(127,243,225,.2)'], [3, 'rgba(127,243,225,.95)'], [1.1, 'rgba(255,255,255,.9)']].forEach(function (w) { ctx.lineWidth = w[0]; ctx.strokeStyle = w[1]; ctx.stroke(); });
      var base = tipP[1];
      pathSeg(s, upto, function (p) { return [p[0], base + (base - p[1]) * .45 + 4]; });
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(127,243,225,.10)'; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    function pointAt(dist) { // точка на всей линии по расстоянию от начала (на сердце — с учётом поворота)
      for (var j = 0; j < segs.length; j++) { var s = segs[j]; if (dist <= s.start + s.len) { var d = dist - s.start; for (var i = 1; i < s.pts.length; i++) if (s.cum[i] >= d) { var k = (d - s.cum[i - 1]) / ((s.cum[i] - s.cum[i - 1]) || 1); var p = [s.pts[i - 1][0] + (s.pts[i][0] - s.pts[i - 1][0]) * k, s.pts[i - 1][1] + (s.pts[i][1] - s.pts[i - 1][1]) * k]; return s.col === 'line' ? p : P(p, -DEPTH / 2); } } }
      return null;
    }
    function frame(now) {
      if (!visible) { running = false; return; }
      var el = now - t0, prog = reduce ? 1 : Math.min(1, el / INTRO), ease = prog < 1 ? 1 - Math.pow(1 - prog, 2.2) : 1, drawn = ease * total;
      if (prog >= 1 && !reduce && now - beatAt > BEAT) { beatAt = now; rings.push(now); if (rings.length > 4) rings.shift(); }
      var db = now - beatAt, bump = function (c, w) { return Math.exp(-Math.pow((db - c) / w, 2)); };
      var beat = prog >= 1 && !reduce ? .05 * bump(60, 70) + .028 * bump(260, 70) : 0;
      beatK = 1 + beat; DEPTH = Math.max(22, 64 * sc);
      // поворот: сердце само покачивается, а за мышкой наклоняется
      var ty = reduce ? -.35 : .5 * Math.sin(el * .0005) + (mouse ? (mouse[0] / W - .6) * .8 : 0);
      var tx2 = reduce ? .1 : .12 * Math.sin(el * .0004 + 1) + (mouse ? (mouse[1] / H - .5) * -.35 : 0);
      rot.y += (ty - rot.y) * .06; rot.x += (tx2 - rot.x) * .06;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      // поле точек: отталкиваются от курсора, вспыхивают на волне
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], x = d[0], y = d[1], al = .10, sz = 1.3;
        if (mouse) { var mx = x - mouse[0], my = y - mouse[1], md = Math.hypot(mx, my); if (md < 150) { var f = Math.pow(1 - md / 150, 2); x += mx / (md || 1) * f * 26; y += my / (md || 1) * f * 26; al += f * .6; sz += f * 1.4; } }
        for (var k = 0; k < rings.length; k++) { var rr = (now - rings[k]) * .55, hx = d[0] - hc[0], hy = d[1] - hc[1], hd = Math.hypot(hx, hy), w = Math.abs(hd - rr); if (w < 46) { var fw = (1 - w / 46) * Math.max(0, 1 - rr / Math.max(W, H)); al += fw * .55; sz += fw * 1.2; x += hx / (hd || 1) * fw * 7; y += hy / (hd || 1) * fw * 7; } }
        ctx.fillStyle = 'rgba(156,200,255,' + Math.min(.85, al) + ')'; ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      }
      if (prog > .5) { // мягкое красное свечение за сердцем
        var gl = ctx.createRadialGradient(hc[0], hc[1], 0, hc[0], hc[1], 340 * sc);
        gl.addColorStop(0, 'rgba(' + GLOW + ',' + (.12 + beat * 2.4) + ')'); gl.addColorStop(1, 'rgba(' + GLOW + ',0)');
        ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      segs.forEach(function (s) { if (s.col === 'line') lineSeg(s, drawn - s.start); });
      segs.forEach(function (s) { if (s.col !== 'line') ribbon(s, drawn - s.start); });
      // бегущая искра: при прорисовке — на кончике линии, потом бегает по кругу
      var spark = prog < 1 ? drawn : ((el - INTRO) * .5) % total, sp = pointAt(spark);
      if (sp && !reduce) {
        ctx.globalCompositeOperation = 'lighter';
        var sg = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], 26);
        sg.addColorStop(0, 'rgba(255,255,255,.95)'); sg.addColorStop(.25, 'rgba(127,243,225,.55)'); sg.addColorStop(1, 'rgba(127,243,225,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sp[0], sp[1], 26, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      if (!reduce) requestAnimationFrame(frame); else running = false;
    }
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
    build(); t0 = performance.now(); start();
    addEventListener('resize', function () { build(); if (reduce) start(); });
    // шрифт догружается позже и сдвигает текст — пересчитать, где идёт линия
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { build(); if (reduce) start(); });
    eh.addEventListener('pointermove', function (e) { var r = eh.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; });
    eh.addEventListener('pointerleave', function () { mouse = null; });
    eh.addEventListener('click', function (e) { if (!e.target.closest('a,button')) { beatAt = performance.now(); rings.push(beatAt); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !reduce) start(); }).observe(eh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  })();

  /* ---------- подбор справки в 3 клика ---------- */
  var pb = document.querySelector('[data-podbor]'), pbd = document.getElementById('pb-data');
  if (pb && pbd) (function () {
    var D = JSON.parse(pbd.textContent), goal = null;
    var panes = pb.querySelectorAll('.pb-pane'), bar = pb.querySelectorAll('.pb-bar li');
    function go(n) {
      panes.forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-step') === n); });
      bar.forEach(function (li, i) { li.classList.toggle('on', i < n); });
      var f = pb.querySelector('.pb-pane.on button, .pb-pane.on a'); if (f && n > 1) f.focus({ preventScroll: true });
    }
    function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + D.check + '<span>' + x + '</span></li>'; }).join('') + '</ul>'; }
    function result(id) {
      var s = D.svc[id];
      pb.querySelector('[data-pb-res]').innerHTML =
        '<div class="pb-res"><div class="pb-res-head"><span class="pb-ic">' + s.icon + '</span><div><small>' + s.sit + '</small><h3>' + s.name + '</h3></div><div class="pb-price">' + s.price + (s.note ? '<small>' + s.note + '</small>' : '') + '</div></div>' +
        '<div class="pb-cols"><div><p class="pb-l">Что входит</p>' + (s.inc.length ? list(s.inc) : '<p>' + D.need.replace('полный список документов', 'что входит') + '</p>') + '</div>' +
        '<div><p class="pb-l">Взять с собой</p>' + list(s.bring) + '<p class="pb-n">' + (s.ask || D.need) + '</p></div>' +
        '<div><p class="pb-l">На руках</p><p>' + s.result + '</p><p class="pb-l">Когда</p><p>Пн–пт, врачи с 8:00 до 12:00. Без записи.</p></div></div>' +
        '<div class="btns"><a class="btn btn-blue" href="' + s.url + '#marshrut">Подробнее и маршрут ' + D.arr + '</a><a class="btn btn-line" href="' + D.tel + '">' + D.phone + 'Позвонить</a></div></div>';
      go(3);
    }
    pb.addEventListener('click', function (e) {
      var o = e.target.closest('[data-goal]'), sub = e.target.closest('[data-svc]'), back = e.target.closest('[data-pb-back]');
      if (o) {
        goal = o.getAttribute('data-goal');
        var g = D.goals[goal];
        if (goal === 'org') {
          pb.querySelector('[data-pb-res]').innerHTML = '<div class="pb-res"><div class="pb-res-head"><span class="pb-ic">' + D.factory + '</span><div><small>Я от организации</small><h3>Медосмотры сотрудников по договору</h3></div></div><p>Периодические и предварительные медосмотры сотрудников по договору, в центре на Кузнецком или с выездом врачей на предприятие.</p><div class="btns"><a class="btn btn-blue" href="../03-dizajn-v2/organizaciyam.html">Для организаций ' + D.arr + '</a><a class="btn btn-line" href="' + D.tel + '">' + D.phone + 'Позвонить</a></div></div>';
          go(3); return;
        }
        if (g.ids.length === 1) { result(g.ids[0]); return; }
        pb.querySelector('[data-pb-q]').textContent = g.label + ': что именно?';
        pb.querySelector('[data-pb-sub]').innerHTML = g.ids.map(function (id) { var s = D.svc[id]; return '<button type="button" class="pb-opt" data-svc="' + id + '">' + s.icon + '<span>' + s.sit + '<small>' + s.name + '</small></span></button>'; }).join('');
        go(2); return;
      }
      if (sub) { result(sub.getAttribute('data-svc')); return; }
      if (back) { var cur = +pb.querySelector('.pb-pane.on').getAttribute('data-step'); go(cur === 3 && goal && D.goals[goal].ids.length > 1 ? 2 : 1); }
    });
  })();

  /* ---------- появление блоков при прокрутке ---------- */
  var rv = [].slice.call(document.querySelectorAll('[data-rv]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); count(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- цифры набегают ---------- */
  function count(root) {
    if (reduce) return;
    [].slice.call(root.querySelectorAll('[data-count]')).concat(root.hasAttribute('data-count') ? [root] : []).forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), t0 = performance.now(), dur = 1400;
      var step = function (now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = (to * e).toFixed(dec).replace('.', ',');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- линия маршрута светится по мере прокрутки ---------- */
  var steps = document.querySelector('[data-steps]');
  if (steps) {
    var lis = [].slice.call(steps.children), raf = 0;
    var upd = function () {
      raf = 0;
      var b = steps.getBoundingClientRect(), vh = innerHeight, vertical = getComputedStyle(steps).gridTemplateColumns.split(' ').length < 2;
      var p = vertical ? (vh * 0.6 - b.top) / b.height : (vh * 0.85 - b.top) / (vh * 0.45);
      p = Math.max(0, Math.min(1, p));
      if (reduce) p = 1;
      steps.style.setProperty('--p', p.toFixed(3));
      lis.forEach(function (li, i) { li.classList.toggle('lit', p >= (lis.length > 1 ? i / (lis.length - 1) : 0) - 0.001); });
    };
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); upd();
  }

  /* ---------- верхняя строка: открыто ли сейчас (часы Кемерова, UTC+7) ---------- */
  // 29.11, анализ конкурентов п. 6. Режим из build.py: врачи 8–12, обед 12–13, регистратура до 17, сб и вс выходной.
  var hl = document.querySelector('[data-hours-live]');
  if (hl) {
    var DN = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
    var dur = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + ' ч' : '') + (h && r ? ' ' : '') + (r || !h ? r + ' мин' : ''); };
    var liveLine = function () {
      var now = new Date(Date.now() + 7 * 3600 * 1000), d = now.getUTCDay(), t = now.getUTCHours() * 60 + now.getUTCMinutes();
      var n = (d + 1) % 7; while (n === 0 || n === 6) n = (n + 1) % 7;
      var next = n === (d + 1) % 7 ? 'завтра' : DN[n];
      if (d === 0 || d === 6) return ['closed', 'Сегодня выходной. Ждём ' + next + ' с 8:00'];
      if (t < 480) return ['closed', 'Откроемся в 8:00. Врачи принимают до 12:00'];
      if (t < 720) return ['open', 'Открыто. Врачи принимают ещё ' + dur(720 - t)];
      if (t < 780) return ['closed', 'Обед до 13:00. Врачи сегодня уже не принимают'];
      if (t < 1020) return ['open', 'Регистратура открыта до 17:00. Врачи — ' + next + ' с 8:00'];
      return ['closed', 'Сейчас закрыто. Ждём ' + next + ' с 8:00'];
    };
    var paintLine = function () {
      var s = liveLine();
      hl.setAttribute('data-state', s[0]);
      hl.innerHTML = '<i class="hl-dot" aria-hidden="true"></i>' + s[1];
      hl.title = 'Пн–пт: регистратура 8:00–17:00, врачи 8:00–12:00, обед 12:00–13:00';
    };
    paintLine(); setInterval(paintLine, 60000);
  }

  /* ---------- подсветка карточек за курсором ---------- */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.spot');
    if (!c) return;
    var b = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - b.left) + 'px');
    c.style.setProperty('--my', (e.clientY - b.top) + 'px');
  });
})();
