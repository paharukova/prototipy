/* =========================================================
   Первый экран index.html: «надпись пальцем по запотевшему стеклу»
   1) стекло запотевает, по краям иней
   2) «палец» сам крупно пишет на стекле MINUS 40, по буквам стекают капли
   3) через 2 секунды стекло оттаивает: от букв во все стороны,
      неровным краем, пока не станет совсем прозрачным (как после дыхания на окно);
      перед этим буквы замерзают — покрываются мелкими осколками льда и ледяной крошкой,
      осколки взлетают в шапку и собираются в логотип MINUS 40°
   4) шапка магазина закрепляется сверху, когда начинаешь листать
   ========================================================= */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);

  /* ---------- шапка: на фото прозрачная, после прокрутки — тёмная полоса ---------- */
  const bar = $("#site-top");
  if (bar) {
    const onScroll = () => bar.classList.toggle("stuck", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const hero = $(".hero"), cv = $(".hero .frost"), photo = $(".hero .v2-photo");
  if (!hero || !cv || !photo) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* если анимация выключена в системе — стекла нет, остаётся просто фото */
  if (reduce) { hero.classList.remove("fog-wait"); return; }

  /* ---------- буквы «пальцем»: каждая — набор линий в квадрате высотой 1 ---------- */
  function curve(pts, n) {   // плавная линия через точки (сплайн Катмулла — Рома)
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  const GLYPH = {
    M: { w: .82, s: [[[0, 1], [0, 0], [.41, .62], [.82, 0], [.82, 1]]] },
    I: { w: 0, s: [[[0, 0], [0, 1]]] },
    N: { w: .66, s: [[[0, 1], [0, 0], [.66, 1], [.66, 0]]] },
    U: { w: .66, s: [[[0, 0], [0, .6], ...arc(.33, .6, .33, .4, Math.PI, 0, 14).slice(1), [.66, 0]]] },
    S: { w: .6, s: [curve([[.6, .13], [.45, 0], [.15, .02], [0, .2], [.12, .42], [.45, .55], [.6, .76], [.5, .95], [.2, 1], [0, .86]], 6)] },
    "4": { w: .66, s: [[[.5, 1], [.5, 0], [0, .66], [.7, .66]]] },
    "0": { w: .62, s: [arc(.31, .5, .31, .5, -Math.PI / 2, Math.PI * 1.55, 30)] }
  };
  const GAP = .24, SPACE = .5;
  const wordWidth = w => [...w].reduce((s, ch, i) => s + (ch === " " ? SPACE : GLYPH[ch].w) + (i ? GAP : 0), 0);

  /* раскладываем надпись по экрану: на телефоне в две строки */
  function layout() {
    const lines = W < 700 ? ["MINUS", "40"] : ["MINUS 40"];
    const maxW = W < 700 ? W * .8 : W * .84;
    let h = Math.min(H * (W < 700 ? .17 : .3), ...lines.map(l => maxW / wordWidth(l)));
    const top = W < 700 ? H * .16 : Math.max(96, H * .2);
    const strokes = [];
    lines.forEach((ln, li) => {
      let x = W / 2 - wordWidth(ln) * h / 2;
      const y = top + li * h * 1.4;
      [...ln].forEach(ch => {
        if (ch === " ") { x += (SPACE + GAP) * h; return; }
        const g = GLYPH[ch];
        g.s.forEach(st => strokes.push(st.map(([px, py]) =>
          [x + px * h + rnd(-1, 1) * h * .012, y + py * h + rnd(-1, 1) * h * .012])));   // чуть неровно, как рукой
        x += (g.w + GAP) * h;
      });
    });
    return { strokes, h };
  }
  /* ---------- запотевшее стекло ---------- */
  const ctx = cv.getContext("2d");
  let written = false, W = 0, H = 0, off = null, cold = 1, started = false, intro = false, running = true, thawing = false, finished = false;

  /* плавный «шум»: случайные значения в узлах сетки, между узлами — мягкий переход.
     Нужен, чтобы иней лёг неровными пятнами, а не ровной полосой */
  function makeNoise(cell) {
    const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, g = new Float32Array(gw * gh).map(() => Math.random());
    const sm = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = sm(fx - ix), ty = sm(fy - iy);
      const v = (i, j) => g[(iy + j) * gw + ix + i];
      return (v(0, 0) * (1 - tx) + v(1, 0) * tx) * (1 - ty) + (v(0, 1) * (1 - tx) + v(1, 1) * tx) * ty;
    };
  }

  function build() {
    const r = hero.getBoundingClientRect();
    W = cv.width = Math.round(r.width);
    H = cv.height = Math.round(r.height);
    off = document.createElement("canvas"); off.width = W; off.height = H;
    const o = off.getContext("2d");
    o.fillStyle = "#5c5a5b"; o.fillRect(0, 0, W, H);
    /* фото размываем; если браузер не умеет размывать на холсте — уменьшаем и растягиваем */
    const ih = H, iw = H * photo.naturalWidth / photo.naturalHeight;
    if ("filter" in o) {
      o.filter = "blur(18px) brightness(1.14) saturate(.6)";
      o.drawImage(photo, (W - iw) / 2, 0, iw, ih);
      o.filter = "none";
    } else {
      const f = 12, sm = document.createElement("canvas"); sm.width = Math.ceil(W / f); sm.height = Math.ceil(H / f);
      const sx = sm.getContext("2d"); sx.fillStyle = "#5c5a5b"; sx.fillRect(0, 0, sm.width, sm.height);
      sx.drawImage(photo, (W - iw) / 2 / f, 0, iw / f, ih / f);
      o.imageSmoothingQuality = "high"; o.drawImage(sm, 0, 0, W, H);
    }
    /* дымка: по краям гуще; чем холоднее, тем плотнее */
    const g = o.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .12, W / 2, H / 2, Math.hypot(W, H) * .6);
    g.addColorStop(0, `rgba(222,226,229,${(.16 + .06 * cold).toFixed(2)})`);
    g.addColorStop(1, `rgba(222,226,229,${(.52 + .14 * cold).toFixed(2)})`);
    o.fillStyle = g; o.fillRect(0, 0, W, H);
    /* иней: ледяная корочка у краёв стекла, гуще всего внизу и в углах, к середине сходит на нет.
       Корочка — это мягкая белёсая дымка и тысячи мелких кристалликов,
       которые в каждом месте смотрят примерно в одну сторону (как растёт настоящий лёд) */
    const M = Math.min(W, H), big = makeNoise(M * .22), small = makeNoise(M * .06), flow = makeNoise(M * .3);
    const dens = (x, y) => {
      const e = Math.min(x / (M * .32), (W - x) / (M * .32), y / (M * .26), (H - y) / (M * .42));   // расстояние до края
      const base = Math.pow(Math.max(0, 1 - e), 1.5);
      const n = big(x, y) * .65 + small(x, y) * .35;
      return Math.max(0, Math.min(1, base * (.25 + n * 1.25) - .08)) * (.4 + .6 * cold);
    };
    /* 1) белёсая дымка корочки: считаем на маленькой сетке и растягиваем — края получаются мягкими */
    const hf = 6, hw = Math.ceil(W / hf), hh = Math.ceil(H / hf);
    const hc = document.createElement("canvas"); hc.width = hw; hc.height = hh;
    const hx = hc.getContext("2d"), hi = hx.createImageData(hw, hh);
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
      const i = (y * hw + x) * 4, d = dens(x * hf, y * hf);
      hi.data[i] = hi.data[i + 1] = hi.data[i + 2] = 246; hi.data[i + 3] = d * d * 130;
    }
    hx.putImageData(hi, 0, 0);
    o.imageSmoothingQuality = "high"; o.drawImage(hc, 0, 0, W, H);
    /* 2) кристаллики: короткие иголочки под углами 60°, некоторые с отросточком;
       рисуем пачками по прозрачности, чтобы было быстро */
    o.lineCap = "round";
    const buckets = [[], [], [], []], tries = Math.round(W * H / 55);
    for (let k = 0; k < tries; k++) {
      const x = Math.random() * W, y = Math.random() * H, d = dens(x, y);
      if (Math.random() > d) continue;
      const a = flow(x, y) * Math.PI * 2 + Math.floor(Math.random() * 3) * Math.PI / 3 + rnd(-.12, .12);
      const len = rnd(2, 4 + 16 * d);
      const seg = [x, y, x + Math.cos(a) * len, y + Math.sin(a) * len];
      if (len > 7 && Math.random() < .5) {   // отросточек из середины под 60°
        const m = rnd(.3, .7), s2 = Math.random() < .5 ? 1 : -1, b2 = a + s2 * Math.PI / 3, l2 = len * rnd(.25, .45);
        const mx = x + Math.cos(a) * len * m, my = y + Math.sin(a) * len * m;
        seg.push(mx, my, mx + Math.cos(b2) * l2, my + Math.sin(b2) * l2);
      }
      buckets[Math.min(3, Math.floor(d * 4 * Math.random() + d))].push(seg);
    }
    buckets.forEach((list, bi) => {
      o.strokeStyle = `rgba(255,255,255,${(.07 + bi * .06).toFixed(2)})`; o.lineWidth = bi > 1 ? 1 : .7;
      o.beginPath();
      for (const sg of list) for (let j = 0; j < sg.length; j += 4) { o.moveTo(sg[j], sg[j + 1]); o.lineTo(sg[j + 2], sg[j + 3]); }
      o.stroke();
    });
    /* 3) редкие искорки там, где иней гуще */
    for (let k = 0; k < W * H / 900; k++) {
      const x = Math.random() * W, y = Math.random() * H, d = dens(x, y);
      if (Math.random() > d) continue;
      o.fillStyle = `rgba(255,255,255,${rnd(.25, .6).toFixed(2)})`; o.fillRect(x, y, rnd(.8, 1.6), rnd(.8, 1.6));
    }
    /* мелкие капельки конденсата */
    for (let k = 0; k < W * H / 2500; k++) {
      const x = Math.random() * W, y = Math.random() * H, rr = Math.pow(Math.random(), 3) * 2.2 + .3;
      o.beginPath(); o.arc(x, y, rr, 0, Math.PI * 2);
      o.fillStyle = "rgba(255,255,255,.22)"; o.fill();
    }
    /* зерно */
    const n = document.createElement("canvas"); n.width = n.height = 96;
    const nc = n.getContext("2d"), id = nc.createImageData(96, 96);
    for (let q = 0; q < id.data.length; q += 4) {
      const v = 205 + Math.random() * 50;
      id.data[q] = id.data[q + 1] = id.data[q + 2] = v; id.data[q + 3] = Math.random() * 28;
    }
    nc.putImageData(id, 0, 0);
    o.fillStyle = o.createPattern(n, "repeat"); o.fillRect(0, 0, W, H);
  }

  /* протереть стекло по линии; soft — мягкий край (ладонь), иначе чёткий (палец, капля) */
  function wipe(x0, y0, x1, y1, r, soft) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / (r * .25)));
    ctx.globalCompositeOperation = "destination-out";
    for (let k = 0; k <= steps; k++) {
      const x = x0 + (x1 - x0) * k / steps, y = y0 + (y1 - y0) * k / steps;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(soft ? .5 : .75, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    return dist;
  }

  /* капли: стекают вниз рывками и оставляют дорожку */
  let drips = [];
  function addDrip(x, y, r) {
    drips.push({ x, y, r: r * rnd(.28, .4), left: rnd(30, 110) * (r / 14), v: rnd(.018, .04), wait: rnd(150, 900) });
  }
  function moveDrips(dt) {
    drips = drips.filter(d => {
      if (d.wait > 0) { d.wait -= dt; return true; }
      const step = Math.min(d.left, d.v * dt);
      const nx = d.x + rnd(-.25, .25);
      wipe(d.x, d.y, nx, d.y + step, d.r, false);
      d.x = nx; d.y += step; d.left -= step;
      if (Math.random() < .006) d.wait = rnd(200, 700);   // капля замирает и снова ползёт
      if (d.left <= 0) { wipe(d.x, d.y, d.x, d.y, d.r * 1.35, false); return false; }
      return true;
    });
  }

  /* каждый кадр стекло понемногу запотевает обратно; надпись держится долго */
  let lastT = 0, acc = 0;
  function frame(now) {
    if (!running || finished) { lastT = 0; return; }
    const dt = lastT ? Math.min(now - lastT, 200) : 16.7;
    lastT = now;
    if (off && started) {
      /* во время заморозки — каждый кадр; потом — 4 раза в секунду, так легче слабым компьютерам */
      acc += dt;
      if (!thawing && (intro || acc >= 250)) {
        const perFrame = intro ? .07 : .00045;
        ctx.globalAlpha = 1 - Math.pow(1 - perFrame, acc / 16.7);
        ctx.drawImage(off, 0, 0);
        ctx.globalAlpha = 1;
        acc = 0;
      }
      if (drips.length) moveDrips(dt);
    }
    requestAnimationFrame(frame);
  }

  /* палец пишет надпись с постоянной скоростью, между линиями отрывается от стекла */
  function write(done) {
    const { strokes, h } = layout();
    const seeds = [].concat(...strokes).map(p => [p[0], p[1]]);   // точки букв — отсюда начнёт оттаивать
    /* толщина пальца: на телефоне буквы мелкие, поэтому и линия тоньше, иначе надпись сливается */
    const r = W < 700 ? Math.max(5, h * .07) : Math.max(12, h * .105);
    const speed = Math.max(1.1, h / 70);   // пикселей в миллисекунду (09.12: Татьяне нравится именно эта скорость письма)
    /* точки вдоль всех линий букв через равные промежутки — отсюда потом взлетят крупинки инея */
    const trail = [];
    strokes.forEach(st => {
      for (let i = 0; i < st.length - 1; i++) {
        const a = st[i], b = st[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (h * .03)));
        for (let k = 0; k < n; k++) trail.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
      }
    });
    let si = 0, pi = 0, carry = 0, pause = 0, prev = 0;
    (function step(now) {
      const dt = prev ? Math.min(now - prev, 120) : 16; prev = now;
      if (pause > 0) { pause -= dt; return requestAnimationFrame(step); }
      let budget = speed * dt + carry;
      while (budget > 0 && si < strokes.length) {
        const st = strokes[si];
        if (pi >= st.length - 1) {
          /* линия закончилась: иногда из её нижней точки стекает капля */
          const low = st.reduce((a, p) => (p[1] > a[1] ? p : a), st[0]);
          if (Math.random() < .55) addDrip(low[0], low[1] + r * .4, r);
          si++; pi = 0; pause = rnd(90, 170); budget = 0; break;
        }
        const a = st[pi], b = st[pi + 1], seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (seg <= budget) { wipe(a[0], a[1], b[0], b[1], r, false); budget -= seg; pi++; }
        else {
          const k = budget / seg, m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
          wipe(a[0], a[1], m[0], m[1], r, false); st[pi] = m; budget = 0;
        }
      }
      carry = 0;
      if (si < strokes.length) requestAnimationFrame(step); else if (done) done(seeds, trail, r);
    })(performance.now());
  }

  /* ---------- оттаивание: прозрачное пятно растёт от букв, край неровный ---------- */
  function thaw(seeds) {
    thawing = true;
    const f = 8, gw = Math.ceil(W / f), gh = Math.ceil(H / f);
    const pts = seeds.filter((_, i) => i % Math.max(1, Math.ceil(seeds.length / 400)) === 0);
    /* для каждой клеточки: как далеко до ближайшей буквы (плюс «волна», чтобы край был живым) */
    const a1 = rnd(0, 6), a2 = rnd(0, 6), a3 = rnd(0, 6);
    const dist = new Float32Array(gw * gh);
    let maxD = 0;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const px = x * f, py = y * f;
      let m = Infinity;
      for (const p of pts) { const dx = p[0] - px, dy = p[1] - py, d = dx * dx + dy * dy; if (d < m) m = d; }
      const wave = Math.sin(px * .011 + a1) * Math.sin(py * .014 + a2) * 55 + Math.sin(px * .029 + py * .021 + a3) * 22;
      const d = Math.sqrt(m) + wave;
      dist[y * gw + x] = d; if (d > maxD) maxD = d;
    }
    const mc = document.createElement("canvas"); mc.width = gw; mc.height = gh;
    const mx = mc.getContext("2d"), img = mx.createImageData(gw, gh), data = img.data;
    const EDGE = 90, DUR = 3200, t0 = performance.now();   // 09.12: оттаивает быстрее, было 4200
    (function step(now) {
      const k = Math.min((now - t0) / DUR, 1);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // плавно разгоняется и плавно затихает
      const T = e * (maxD + EDGE * 2);
      for (let i = 0; i < dist.length; i++) {
        const v = (T - dist[i]) / EDGE;
        data[i * 4 + 3] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255;
      }
      mx.putImageData(img, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(mc, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      if (k < 1) return requestAnimationFrame(step);
      ctx.clearRect(0, 0, W, H);
      finished = true; drips = [];
      cv.style.display = "none";   // стекло чистое — холст больше не нужен
    })(t0);
  }

  /* ---------- надпись улетает в шапку: крупинки инея взлетают с букв и собираются в логотип ---------- */
  const root = document.documentElement;
  const showLogo = () => root.classList.remove("logo-wait");
  setTimeout(showLogo, 15000);   // запасной выход: что бы ни случилось, логотип не останется спрятанным
  let flown = false;
  function flyToLogo(trail, r) {
    const logo = $(".site-top .logo");
    if (flown || !logo || !trail.length) return showLogo();
    flown = true;
    const hr = cv.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    if (hr.bottom < lr.bottom + 40) return showLogo();   // первый экран уже пролистали — просто показываем логотип

    /* куда лететь: рисуем логотип тем же шрифтом на маленьком холсте и берём точки, где есть буквы */
    const pad = 6, tw = Math.ceil(lr.width) + pad * 2, th = Math.ceil(lr.height) + pad * 2;
    const tc = document.createElement("canvas"); tc.width = tw; tc.height = th;
    const tx = tc.getContext("2d");
    tx.fillStyle = "#fff"; tx.textBaseline = "middle";
    const walk = document.createTreeWalker(logo, NodeFilter.SHOW_TEXT);
    for (let node; (node = walk.nextNode());) {
      const rg = document.createRange(); rg.selectNodeContents(node);
      const rr = rg.getBoundingClientRect(), cs = getComputedStyle(node.parentElement);
      tx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in tx) tx.letterSpacing = cs.letterSpacing;
      tx.fillText(node.textContent, rr.left - lr.left + pad, rr.top - lr.top + pad + rr.height / 2);
    }
    const px = tx.getImageData(0, 0, tw, th).data, targets = [];
    for (let y = 0; y < th; y += 2) for (let x = 0; x < tw; x += 2)
      if (px[(y * tw + x) * 4 + 3] > 120) targets.push([lr.left - pad + x, lr.top - pad + y]);
    if (!targets.length) return showLogo();

    /* откуда: точки букв на стекле, рассыпанные по ширине мазка пальцем */
    const N = Math.min(900, trail.length * 2), src = [];
    for (let i = 0; i < N; i++) {
      const p = trail[Math.floor(Math.random() * trail.length)], a = rnd(0, Math.PI * 2), d = Math.sqrt(Math.random()) * r * .7;
      src.push([hr.left + p[0] + Math.cos(a) * d, hr.top + p[1] + Math.sin(a) * d]);
    }

    /* осколки льда: неровные острые кусочки, как от расколотой корочки на стекле.
       Каждый рисуем один раз на маленьком холсте, потом только копируем */
    function shard() {
      const S = 64, c = document.createElement("canvas"); c.width = c.height = S;
      const g = c.getContext("2d");
      g.translate(S / 2, S / 2);
      /* 3–5 углов по кругу, один угол вытянут — осколок получается острым и вытянутым */
      const n = 3 + Math.floor(Math.random() * 3), long = Math.floor(Math.random() * n), pts = [];
      let a = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) {
        const r = S * (i === long ? rnd(.4, .47) : rnd(.13, .27));
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        a += Math.PI * 2 / n * rnd(.65, 1.35);
      }
      const shape = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
      /* мягкая тень — чтобы светлый осколок читался и на светлом запотевшем стекле */
      g.filter = "blur(2px)"; g.fillStyle = "rgba(30,31,33,.34)"; shape(); g.fill(); g.filter = "none";
      /* тело осколка: полупрозрачный лёд, с одной стороны светлее (свет падает сверху) */
      const lg = g.createLinearGradient(-S * .3, -S * .3, S * .3, S * .3);
      lg.addColorStop(0, "rgba(255,255,255,.95)"); lg.addColorStop(.55, "rgba(222,223,224,.72)"); lg.addColorStop(1, "rgba(176,178,180,.62)");
      g.fillStyle = lg; shape(); g.fill();
      /* грань внутри осколка — тонкая светлая линия от угла к углу */
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(...pts[long]); g.lineTo(...pts[(long + 2) % n]); g.stroke();
      /* блестящая кромка */
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.4; g.lineJoin = "miter"; shape(); g.stroke();
      return c;
    }
    const glint = document.createElement("canvas"); glint.width = glint.height = 32;   // мелкая ледяная крошка-искорка
    const gg = glint.getContext("2d"), gr = gg.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(244,244,242,.85)"); gr.addColorStop(1, "rgba(230,230,228,0)");
    gg.fillStyle = gr; gg.fillRect(0, 0, 32, 32);
    const SHARDS = Array.from({ length: 10 }, shard);

    /* левые буквы летят в левую часть логотипа, правые — в правую */
    src.sort((a, b) => a[0] - b[0]);
    targets.sort((a, b) => a[0] - b[0]);
    const minX = src[0][0], spanX = Math.max(1, src[N - 1][0] - minX);
    const FREEZE = 400;   // сколько буквы «замерзают» на стекле, прежде чем взлететь
    const parts = src.map(([sx, sy], i) => {
      const [ex, ey] = targets[Math.floor(i * targets.length / N)];
      const xn = (sx - minX) / spanX, q = Math.random();
      /* 14% — крупные осколки (тают в полёте), 40% — мелкие осколки, остальное — ледяная крошка */
      const kind = q < .14 ? "big" : q < .54 ? "small" : "glint";
      const img = kind === "glint" ? glint : SHARDS[Math.floor(Math.random() * SHARDS.length)];
      const d0 = kind === "big" ? rnd(13, 22) : kind === "small" ? rnd(6, 10) : rnd(8, 15);
      return {
        sx, sy, ex: ex + rnd(-.6, .6), ey: ey + rnd(-.6, .6),
        c1x: sx + rnd(-50, 50), c1y: sy - rnd(30, 110),       // сначала отрываются от стекла вверх
        c2x: ex + rnd(-90, 90), c2y: ey + rnd(70, 220),       // потом подлетают к логотипу снизу
        grow: xn * 280 + rnd(0, 150),                          // иней расползается по буквам слева направо
        delay: FREEZE + xn * 300 + rnd(0, 250), dur: rnd(1100, 1500),   // летят плавно, без рывка
        kind, img, d0, d1: kind === "glint" ? 6 : kind === "small" ? 4 : 8,
        rot: rnd(0, Math.PI * 2), spin: rnd(-2.2, 2.2) / 1000, tw: rnd(0, 6)
      };
    });
    const endAt = Math.max(...parts.map(p => p.delay + p.dur));

    const fc = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1);
    fc.className = "fly-frost"; fc.setAttribute("aria-hidden", "true");
    fc.width = innerWidth * dpr; fc.height = innerHeight * dpr;
    document.body.appendChild(fc);
    const fx = fc.getContext("2d");
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const t0 = performance.now();
    let landed = false;
    (function step(now) {
      const t = now - t0;
      fx.setTransform(1, 0, 0, 1, 0, 0);
      fx.clearRect(0, 0, fc.width, fc.height);
      for (const p of parts) {
        const g = Math.min(Math.max((t - p.grow) / 350, 0), 1);   // снежинка вырастает на месте буквы
        if (g <= 0) continue;
        const k = Math.min(Math.max((t - p.delay) / p.dur, 0), 1), e = ease(k), u = 1 - e;
        const x = u * u * u * p.sx + 3 * u * u * e * p.c1x + 3 * u * e * e * p.c2x + e * e * e * p.ex;
        const y = u * u * u * p.sy + 3 * u * u * e * p.c1y + 3 * u * e * e * p.c2y + e * e * e * p.ey;
        const d = (p.d0 + (p.d1 - p.d0) * e) * (.4 + .6 * g);
        let a = g * (.75 + .25 * Math.sin(t * .02 + p.tw));      // мерцают
        if (p.kind === "big" && k > .55) a *= Math.max(0, 1 - (k - .55) / .35);   // крупные тают, не долетая
        if (a <= 0) continue;
        const an = p.rot + p.spin * t * (k > 0 ? 1 : .15), c = Math.cos(an) * dpr, sn = Math.sin(an) * dpr;
        fx.globalAlpha = a;
        fx.setTransform(c, sn, -sn, c, x * dpr, y * dpr);
        fx.drawImage(p.img, -d / 2, -d / 2, d, d);
      }
      fx.globalAlpha = 1;
      if (!landed && t > endAt - 120) {   // крупинки долетели — логотип вспыхивает инеем
        landed = true;
        showLogo(); logo.classList.add("frost-in");
        fc.classList.add("gone");
        setTimeout(() => { fc.remove(); logo.classList.remove("frost-in"); }, 1400);
      }
      if (t < endAt + 700) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- запуск: фото загрузилось → стекло запотевает → палец пишет ---------- */
  /* 08.12: стекло уже запотевшее с первой секунды — чистое фото до надписи не мелькает.
     Пока фото грузится, вместо него серая «дымка» из CSS (класс fog-wait у героя) */
  function start() {
    build();
    started = true;
    ctx.drawImage(off, 0, 0);   // сразу полностью запотевшее стекло
    hero.classList.remove("fog-wait");
    setTimeout(() => {
      setTimeout(() => write((seeds, trail, r) => {
        written = true;
        setTimeout(() => {   // надпись держится 1,5 секунды, потом замерзает инеем и улетает в шапку, а стекло оттаивает
          flyToLogo(trail, r);
          setTimeout(() => thaw(seeds), 300);
        }, 1500);
      }), 150);
    }, 250);
    requestAnimationFrame(frame);
  }

  if (photo.complete && photo.naturalWidth) start(); else {
    photo.addEventListener("load", start, { once: true });
    photo.addEventListener("error", () => hero.classList.remove("fog-wait"), { once: true });
  }

  if ("IntersectionObserver" in window) {   // первый экран не виден — не тратим силы
    new IntersectionObserver(([en]) => {
      const was = running; running = en.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(hero);
  }
  let rt, lastW = innerWidth;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (!started || thawing || Math.abs(innerWidth - lastW) < 2) return;   // на телефоне прячется адресная строка — не перерисовываем
      lastW = innerWidth; build(); ctx.drawImage(off, 0, 0);
      drips = [];
      if (written) write((seeds, trail, r) => setTimeout(() => { flyToLogo(trail, r); setTimeout(() => thaw(seeds), 300); }, 1500));   // надпись стёрлась вместе со стеклом — пишем заново
    }, 200);
  });
})();
