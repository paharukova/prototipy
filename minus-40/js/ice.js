/* =========================================================
   MINUS 40 — «Лёд»: заготовка, которую можно положить на любой блок
   (первый экран, карточка товара).

   const ice = IceSheet(блок, холст, { photo: картинка-под-льдом, ... });
   ice.freeze()  — стекло обмерзает от краёв к центру
   дальше: водишь мышкой / жмёшь / касаешься — трещины,
   трещин набралось — лёд раскалывается и куски осыпаются.
   ========================================================= */
(function () {
  "use strict";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const TAU = Math.PI * 2;
  const CRACK_SPEED = .8;   // скорость роста трещины, пикселей в миллисекунду

  /* ---------- шум: мягкие пятна для мутного льда ---------- */
  function noiseCanvas(w, h, octaves) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
    x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
    octaves.forEach(([n, a]) => {
      const t = document.createElement("canvas");
      t.width = n; t.height = Math.max(2, Math.round(n * h / w));
      const tx = t.getContext("2d"), d = tx.createImageData(t.width, t.height);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      tx.putImageData(d, 0, 0);
      x.globalAlpha = a; x.drawImage(t, 0, 0, w, h);
    });
    x.globalAlpha = 1;
    return c;
  }
  function noiseValues(c) {
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    const v = new Float32Array(c.width * c.height);
    let lo = 255, hi = 0;
    for (let i = 0; i < v.length; i++) { v[i] = d[i * 4]; lo = Math.min(lo, v[i]); hi = Math.max(hi, v[i]); }
    for (let i = 0; i < v.length; i++) v[i] = (v[i] - lo) / (hi - lo || 1);
    return v;
  }
  /* ветка инея: короткая линия, от неё две поменьше */
  function branch(o, x, y, a, len, depth) {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    o.beginPath(); o.moveTo(x, y); o.lineTo(x2, y2); o.stroke();
    if (depth > 0) {
      branch(o, x2, y2, a + .6, len * .55, depth - 1);
      branch(o, x2, y2, a - .6, len * .55, depth - 1);
    }
  }
  function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function path(c, poly) {
    c.beginPath(); c.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]);
    c.closePath();
  }
  /* отрезаем от многоугольника всё, что по ту сторону линии */
  function clip(poly, mx, my, nx, ny) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  }
  /* как выглядит трещина в толстом льду: светлый ореол, тёмная тень, яркая линия и блик-плоскость */
  function drawSeg(c, s) {
    c.lineCap = "round";
    c.strokeStyle = "rgba(239,239,239,.12)"; c.lineWidth = s.w * 5; line(c, s.x1, s.y1, s.x2, s.y2);
    c.strokeStyle = "rgba(20,20,20,.38)"; c.lineWidth = Math.max(.6, s.w * .8); line(c, s.x1 + .8, s.y1 + 1, s.x2 + .8, s.y2 + 1);
    if (s.w > 1.1) {
      const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1) || 1;
      const ox = -(s.y2 - s.y1) / L * 2.4, oy = (s.x2 - s.x1) / L * 2.4;
      c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = s.w * 2.2; line(c, s.x1 + ox, s.y1 + oy, s.x2 + ox, s.y2 + oy);
    }
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = s.w; line(c, s.x1, s.y1, s.x2, s.y2);
  }
  function drawCrush(c, p) {
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(.5, "rgba(243,243,243,.35)"); g.addColorStop(1, "rgba(243,243,243,0)");
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
  }

  function IceSheet(host, cv, options) {
    const opt = Object.assign({
      photo: null,          // картинка, которая просвечивает сквозь лёд
      base: "#5c5a5b",      // цвет под льдом, если картинки нет
      breakAt: 4.2,         // сколько «ударов» выдерживает лёд
      taps: 0,              // если задано — лёд ломается ровно с этого нажатия (движение мышкой не считается)
      freezeMs: 2300,       // сколько замерзает
      moveCracks: true,     // трещины от движения мышкой
      ignore: "a, button",  // клик по этим элементам лёд не трогает
      locked: false,        // лёд не бьётся (только вздрагивает)
      onFreeze: null, onFrozen: null, onHit: null, onBreak: null, onFallen: null, onLockedTap: null
    }, options || {});
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

    const ctx = cv.getContext("2d");
    let W = 0, H = 0, DPR = 1, sf = 1;
    let ice = null, ic = null;
    let state = "idle";                 // idle → freezing → frozen → cracking → breaking → fallen
    let segs = [], pending = [], crush = [], hits = [];
    let stress = 0, taps = 0, travel = 0, lastP = null, dirty = false;
    let freezeT0 = 0, mask = null, mctx = null, mdata = null, field = null, fmax = 1;
    let shards = [], dust = [], edges = [], breakT0 = 0, edgeSpeed = 1;
    let visible = true, looping = false, lastT = 0;

    /* ---------- рисуем толстый лёд ---------- */
    function buildIce() {
      const r = host.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      sf = Math.max(.4, Math.min(1, Math.min(W, H) / 650));   // на маленьких блоках всё мельче
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ice = document.createElement("canvas");
      ice.width = cv.width; ice.height = cv.height;
      ic = ice.getContext("2d");
      ic.setTransform(DPR, 0, 0, DPR, 0, 0);
      const o = ic;

      /* 1. сквозь лёд еле видно фото: уменьшаем и растягиваем обратно — выходит размытие */
      o.fillStyle = opt.base; o.fillRect(0, 0, W, H);
      const p = opt.photo;
      if (p && p.naturalWidth) {
        const f = Math.max(6, Math.min(16, Math.min(W, H) / 55));
        const ir = p.getBoundingClientRect();
        let dx = ir.left - r.left, dy = ir.top - r.top, dw = ir.width, dh = ir.height;
        const fit = getComputedStyle(p).objectFit;
        if (fit === "cover" || fit === "contain") {
          const s = (fit === "cover" ? Math.max : Math.min)(dw / p.naturalWidth, dh / p.naturalHeight);
          const w = p.naturalWidth * s, h = p.naturalHeight * s;
          dx += (dw - w) / 2; dy += (dh - h) / 2; dw = w; dh = h;
        }
        if ("filter" in o) {   // браузер умеет размывать сам — так мягче
          o.filter = `blur(${Math.round(f * 1.5)}px)`;
          o.drawImage(p, dx, dy, dw, dh);
          o.filter = "none";
        } else {               // иначе уменьшаем и растягиваем обратно
          const sm = document.createElement("canvas");
          sm.width = Math.max(4, Math.round(W / f)); sm.height = Math.max(4, Math.round(H / f));
          const sx = sm.getContext("2d");
          sx.imageSmoothingQuality = "high";
          sx.fillStyle = opt.base; sx.fillRect(0, 0, sm.width, sm.height);
          sx.drawImage(p, dx / f, dy / f, dw / f, dh / f);
          o.imageSmoothingEnabled = true; o.imageSmoothingQuality = "high";
          o.drawImage(sm, 0, 0, W, H);
        }
      }

      /* 2. лёд серебристый, без голубизны — в цвет сайта (графит и белый) */
      o.globalCompositeOperation = "color";
      o.fillStyle = "rgba(156,156,156,.75)"; o.fillRect(0, 0, W, H);
      o.globalCompositeOperation = "screen";
      o.fillStyle = "rgba(116,116,116,.38)"; o.fillRect(0, 0, W, H);
      o.globalCompositeOperation = "source-over";

      /* 3. мутные белые разводы внутри льда */
      const cw = Math.max(8, Math.ceil(W / 6)), ch = Math.max(8, Math.ceil(H / 6));
      const cloud = noiseCanvas(cw, ch, [[5, 1], [11, .55], [23, .4], [47, .3], [95, .2]]);
      const cvals = noiseValues(cloud);
      const cx = cloud.getContext("2d"), cd = cx.createImageData(cw, ch);
      for (let i = 0; i < cvals.length; i++) {
        const a = clamp01((cvals[i] - .32) / .55);
        cd.data[i * 4] = cd.data[i * 4 + 1] = cd.data[i * 4 + 2] = 242;
        cd.data[i * 4 + 3] = a * a * (3 - 2 * a) * 150;
      }
      cx.putImageData(cd, 0, 0);
      o.drawImage(cloud, 0, 0, W, H);

      /* 4. плоскости внутри льда: длинные светлые прожилки */
      o.lineCap = "round"; o.lineJoin = "round";
      const veins = Math.round(W * H / 70000) + 4;
      for (let i = 0; i < veins; i++) {
        let x = rnd(0, W), y = rnd(0, H), a = rnd(-.5, .5) + (Math.random() < .35 ? Math.PI / 2 : 0);
        const len = rnd(80, 380) * sf, wide = Math.random() < .35;
        o.beginPath(); o.moveTo(x, y);
        for (let d = 0; d < len; d += 12) { a += rnd(-.1, .1); x += Math.cos(a) * 12; y += Math.sin(a) * 12; o.lineTo(x, y); }
        if (wide) { o.strokeStyle = "rgba(255,255,255,.05)"; o.lineWidth = rnd(10, 22) * sf; o.stroke(); }
        o.strokeStyle = `rgba(255,255,255,${rnd(.06, .2).toFixed(2)})`; o.lineWidth = rnd(.5, 1.6); o.stroke();
      }

      /* 5. пузырьки воздуха — кучками и цепочками */
      const bubble = (bx, by, br) => {
        o.beginPath(); o.arc(bx, by, br, 0, TAU);
        o.fillStyle = "rgba(239,239,239,.12)"; o.fill();
        o.strokeStyle = "rgba(255,255,255,.42)"; o.lineWidth = .6; o.stroke();
        o.beginPath(); o.arc(bx - br * .35, by - br * .35, Math.max(.4, br * .28), 0, TAU);
        o.fillStyle = "rgba(255,255,255,.75)"; o.fill();
      };
      const clusters = Math.round(W * H / 45000) + 3;
      for (let c = 0; c < clusters; c++) {
        const kx = rnd(0, W), ky = rnd(0, H), spread = rnd(8, 55) * sf, n = Math.round(rnd(4, 22));
        for (let i = 0; i < n; i++) {
          const a = rnd(0, TAU), d = Math.pow(Math.random(), 1.6) * spread;
          bubble(kx + Math.cos(a) * d, ky + Math.sin(a) * d, Math.pow(Math.random(), 2.2) * 2.8 + .4);
        }
      }
      for (let c = 0; c < clusters / 2; c++) {   // цепочки поднимающихся пузырьков
        let bx = rnd(0, W), by = rnd(0, H);
        const n = Math.round(rnd(5, 14));
        for (let i = 0; i < n; i++) { bubble(bx, by, rnd(.4, 1.4)); bx += rnd(-2, 2); by -= rnd(4, 9); }
      }

      /* 6. иней узорами — гуще у краёв, как на окне */
      o.strokeStyle = "rgba(255,255,255,.22)"; o.lineWidth = .9;
      const count = Math.round(W * H / 1700);
      for (let k = 0; k < count; k++) {
        const d = Math.pow(Math.random(), 2.6) * Math.min(W, H) * .45, side = k % 4;
        const x = side === 2 ? d : side === 3 ? W - d : Math.random() * W;
        const y = side === 0 ? d : side === 1 ? H - d : Math.random() * H;
        branch(o, x, y, Math.random() * TAU, (5 + Math.random() * 18) * (.6 + sf * .4), 2);
      }

      /* 7. у краёв лёд толще и белее */
      const edge = Math.min(W, H) * .16;
      [[0, 0, 0, edge], [0, H, 0, H - edge], [0, 0, edge, 0], [W, 0, W - edge, 0]].forEach(([x1, y1, x2, y2]) => {
        const g = o.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, "rgba(243,243,243,.5)"); g.addColorStop(1, "rgba(243,243,243,0)");
        o.fillStyle = g; o.fillRect(0, 0, W, H);
      });

      /* 8. блик по диагонали — лёд блестит */
      const sh = o.createLinearGradient(0, 0, W, H);
      sh.addColorStop(0, "rgba(255,255,255,0)");
      sh.addColorStop(.3, "rgba(255,255,255,0)");
      sh.addColorStop(.4, "rgba(255,255,255,.13)");
      sh.addColorStop(.45, "rgba(255,255,255,.03)");
      sh.addColorStop(.53, "rgba(255,255,255,.09)");
      sh.addColorStop(.6, "rgba(255,255,255,0)");
      o.fillStyle = sh; o.fillRect(0, 0, W, H);

      /* 9. мелкое зерно */
      const n = document.createElement("canvas"); n.width = n.height = 96;
      const nc = n.getContext("2d"), id = nc.createImageData(96, 96);
      for (let q = 0; q < id.data.length; q += 4) {
        const v = 200 + Math.random() * 55;
        id.data[q] = id.data[q + 1] = id.data[q + 2] = v; id.data[q + 3] = Math.random() * 26;
      }
      nc.putImageData(id, 0, 0);
      o.fillStyle = o.createPattern(n, "repeat"); o.fillRect(0, 0, W, H);
    }

    /* ---------- маска замерзания: от краёв к центру, неровным краем ---------- */
    function buildMask() {
      const mw = Math.max(8, Math.ceil(W / 6)), mh = Math.max(8, Math.ceil(H / 6));
      mask = document.createElement("canvas"); mask.width = mw; mask.height = mh;
      mctx = mask.getContext("2d"); mdata = mctx.createImageData(mw, mh);
      const nz = noiseValues(noiseCanvas(mw, mh, [[4, 1], [9, .6], [19, .45], [38, .3]]));
      field = new Float32Array(mw * mh); fmax = 0;
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        const e = Math.min(x / (mw - 1), 1 - x / (mw - 1), y / (mh - 1), 1 - y / (mh - 1)) * 2;
        const i = y * mw + x;
        field[i] = e * .72 + nz[i] * .5;
        fmax = Math.max(fmax, field[i]);
      }
    }
    function drawFreeze(k) {
      const e = 1 - Math.pow(1 - k, 2.2);
      const front = e * (fmax + .2);
      const d = mdata.data;
      for (let i = 0; i < field.length; i++) {
        const diff = front - field[i];
        const a = clamp01(diff / .12);
        const rim = Math.max(0, 1 - Math.abs(diff) / .06);   // светлая кромка там, где лёд нарастает
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255;
        d[i * 4 + 3] = Math.max(a, rim * .75) * 255;
      }
      mctx.putImageData(mdata, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(ice, 0, 0, W, H);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      if (opt.onFreeze) opt.onFreeze(e);
    }

    /* ---------- трещины ---------- */
    function addSeg(x1, y1, x2, y2, t, w) {
      const s = { x1, y1, x2, y2, t, w };
      segs.push(s); pending.push(s);
    }
    /* луч трещины: ломаная, иногда ветвится; возвращает свои точки */
    function ray(x, y, a, len, t0, w, depth) {
      const pts = [{ x, y, d: 0 }];
      let d = 0;
      while (d < len) {
        const step = rnd(8, 22) * (.6 + sf * .4);
        a += rnd(-.28, .28);
        const nx = x + Math.cos(a) * step, ny = y + Math.sin(a) * step;
        const k = 1 - (d / len) * .7;
        addSeg(x, y, nx, ny, t0 + d / CRACK_SPEED, w * k);
        d += step; x = nx; y = ny;
        pts.push({ x, y, d });
        if (depth > 0 && Math.random() < .09 && len - d > 25 * sf) {
          ray(x, y, a + (Math.random() < .5 ? -1 : 1) * rnd(.35, .9), (len - d) * rnd(.3, .65), t0 + d / CRACK_SPEED, w * k * .75, depth - 1);
        }
      }
      return pts;
    }
    const pointAt = (pts, d) => pts.find(p => p.d >= d) || null;
    /* неровная перемычка между двумя точками */
    function link(A, B, t0, w) {
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const n = Math.max(2, Math.round(len / 14));
      const nx = -(B.y - A.y) / (len || 1), ny = (B.x - A.x) / (len || 1);
      let px = A.x, py = A.y;
      for (let i = 1; i <= n; i++) {
        const f = i / n, off = i === n ? 0 : rnd(-1, 1) * Math.min(8, len * .08);
        const x = A.x + (B.x - A.x) * f + nx * off, y = A.y + (B.y - A.y) * f + ny * off;
        addSeg(px, py, x, y, t0 + (len * f) / CRACK_SPEED, w);
        px = x; py = y;
      }
    }
    function shake(px) {
      if (!cv.animate) return;
      cv.animate([
        { transform: "translate(0,0)" },
        { transform: `translate(${rnd(-px, px)}px,${rnd(-px, px)}px)` },
        { transform: `translate(${rnd(-px, px)}px,${rnd(-px, px)}px)` },
        { transform: "translate(0,0)" }
      ], { duration: 220, easing: "ease-out" });
    }
    /* удар по льду: паутина из лучей и колец */
    function impact(x, y, s) {
      const now = performance.now();
      const n = 5 + Math.round(s * 4 + Math.random() * 2);
      const reach = (70 + 170 * s) * sf * (W < 700 && sf === 1 ? .75 : 1);
      const base = rnd(0, TAU), rays = [];
      const wMain = (1.2 + s * .8) * (.6 + sf * .4);
      for (let i = 0; i < n; i++) {
        const a = base + i * TAU / n + rnd(-.3, .3);
        rays.push(ray(x, y, a, reach * rnd(.55, 1.25), now, wMain, 2));
      }
      (s > .75 ? [.28, .6] : [.45]).forEach(f => {
        for (let i = 0; i < n; i++) {
          if (Math.random() < .25) continue;
          const A = pointAt(rays[i], f * reach * rnd(.85, 1.1)), B = pointAt(rays[(i + 1) % n], f * reach * rnd(.85, 1.1));
          if (A && B) link(A, B, now + (f * reach) / CRACK_SPEED, .7 + s * .3);
        }
      });
      for (let i = 0; i < 8 + s * 12; i++) {   // крошка в точке удара
        const a = rnd(0, TAU), l = rnd(3, 6 + 12 * s) * sf;
        addSeg(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, now, .8);
      }
      const c = { x, y, r: (6 + s * 10) * (.6 + sf * .4) };
      crush.push(c); drawCrush(ic, c); dirty = true;
      /* трещина тянется к соседнему удару — получается сетка */
      let near = null, best = 420 * sf;
      hits.forEach(h => { const d = Math.hypot(h.x - x, h.y - y); if (d < best) { best = d; near = h; } });
      if (near) link({ x, y }, near, now + 60, 1.1 * (.6 + sf * .4));
      hits.push({ x, y });
      shake((2 + s * 3) * (.5 + sf * .5));
    }
    function hit(x, y, s, tap) {
      if (state !== "frozen") return;
      if (opt.locked) { shake(3); if (opt.onLockedTap) opt.onLockedTap(); return; }
      impact(x, y, s);
      stress += s;
      if (tap) taps++;
      const done = opt.taps ? taps >= opt.taps : stress >= opt.breakAt;
      if (opt.onHit) opt.onHit(opt.taps ? Math.min(1, taps / opt.taps) : Math.min(1, stress / opt.breakAt), opt.taps ? opt.taps - taps : null);
      if (done) {
        state = "cracking";
        if (opt.onBreak) opt.onBreak();
        setTimeout(() => shatter(x, y), 650);   // даём трещинам дорасти
      }
      kick();
    }
    function flushCracks(now) {
      if (pending.length) {
        const left = [];
        for (const s of pending) { if (s.t <= now) { drawSeg(ic, s); dirty = true; } else left.push(s); }
        pending = left;
      }
      if (dirty) { ctx.clearRect(0, 0, W, H); ctx.drawImage(ice, 0, 0, W, H); dirty = false; }
    }

    /* ---------- раскол: делим лёд на куски (ячейки Вороного) ---------- */
    function shatter(ox, oy) {
      flushCracks(Infinity);
      state = "breaking";
      const seeds = [];
      const tryAdd = (x, y, min) => {
        if (x < 0 || y < 0 || x > W || y > H || seeds.length > 240) return;
        for (const s of seeds) if ((s[0] - x) ** 2 + (s[1] - y) ** 2 < min * min) return;
        seeds.push([x, y]);
      };
      /* у удара и вдоль трещин куски мелкие, дальше крупные */
      for (let i = 0; i < 50; i++) { const a = rnd(0, TAU), r = Math.pow(Math.random(), 1.4) * 170 * sf; tryAdd(ox + Math.cos(a) * r, oy + Math.sin(a) * r, 20 * sf); }
      for (let i = 0; i < segs.length; i += 2) tryAdd(segs[i].x2 + rnd(-10, 10), segs[i].y2 + rnd(-10, 10), 36 * sf);
      const cell = Math.max(46, Math.min(W, H) / 4.2);
      for (let y = cell / 2; y < H + cell / 2; y += cell)
        for (let x = cell / 2; x < W + cell / 2; x += cell) tryAdd(x + rnd(-.42, .42) * cell, y + rnd(-.42, .42) * cell, cell * .55);

      const box = [[-3, -3], [W + 3, -3], [W + 3, H + 3], [-3, H + 3]];
      edges = []; shards = []; dust = [];
      let far = 0;
      seeds.forEach((s, i) => {
        let poly = box;
        for (let j = 0; j < seeds.length && poly.length >= 3; j++) {
          if (j === i) continue;
          const t = seeds[j], dx = t[0] - s[0], dy = t[1] - s[1];
          let rad = 0; for (const p of poly) rad = Math.max(rad, Math.hypot(p[0] - s[0], p[1] - s[1]));
          if (Math.hypot(dx, dy) > rad * 2) continue;
          poly = clip(poly, (s[0] + t[0]) / 2, (s[1] + t[1]) / 2, dx, dy);
        }
        if (poly.length < 3) return;
        let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity, ax = 0, ay = 0, A = 0;
        for (let k = 0; k < poly.length; k++) {
          const p = poly[k], q = poly[(k + 1) % poly.length], cr = p[0] * q[1] - q[0] * p[1];
          A += cr; ax += (p[0] + q[0]) * cr; ay += (p[1] + q[1]) * cr;
          minx = Math.min(minx, p[0]); miny = Math.min(miny, p[1]); maxx = Math.max(maxx, p[0]); maxy = Math.max(maxy, p[1]);
          edges.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], d: Math.hypot((p[0] + q[0]) / 2 - ox, (p[1] + q[1]) / 2 - oy), w: 1, on: false });
        }
        const cx = A ? ax / (3 * A) : (minx + maxx) / 2, cy = A ? ay / (3 * A) : (miny + maxy) / 2;
        const bw = maxx - minx, bh = maxy - miny;
        if (bw < 1 || bh < 1) return;
        /* вырезаем кусок льда в отдельный маленький холст */
        const c = document.createElement("canvas");
        c.width = Math.ceil(bw * DPR) + 1; c.height = Math.ceil(bh * DPR) + 1;
        const x = c.getContext("2d");
        x.setTransform(DPR, 0, 0, DPR, -minx * DPR, -miny * DPR);
        path(x, poly); x.save(); x.clip();
        x.drawImage(ice, 0, 0, W, H);
        x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 7 * (.5 + sf * .5); x.stroke();   // толщина льда на сколе
        x.restore();
        x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.3; path(x, poly); x.stroke();
        const d = Math.hypot(cx - ox, cy - oy), ux = (cx - ox) / (d || 1), uy = (cy - oy) / (d || 1);
        far = Math.max(far, d);
        shards.push({
          c, minx, miny, bw, bh, cx, cy,
          start: 380 + d * .42 + rnd(0, 160),
          on: false, x: 0, y: 0, rot: 0, flip: 0,
          vx: (ux * rnd(.03, .12) + rnd(-.03, .03)) * (.5 + sf * .5),
          vy: (uy * rnd(.02, .07) - rnd(.02, .11)) * (.5 + sf * .5),
          vr: rnd(-.0032, .0032), vf: rnd(-.005, .005)
        });
      });
      edges.sort((a, b) => a.d - b.d);
      edgeSpeed = Math.max(far, Math.hypot(W, H) * .6) / 380;
      breakT0 = performance.now();
      shake(6 * sf);
      kick();
    }
    function breakFrame(now, dt) {
      const t = now - breakT0;
      if (t < 380) {   // сначала по всему стеклу разбегаются трещины
        const r = t * edgeSpeed;
        for (const e of edges) { if (e.d > r) break; if (!e.on) { e.on = true; drawSeg(ctx, e); } }
        return;
      }
      ctx.clearRect(0, 0, W, H);   // потом куски падают
      const g = .0022 * (.55 + sf * .45);
      let alive = 0;
      for (const s of shards) {
        if (s.gone) continue;
        alive++;
        if (!s.on) {
          if (t >= s.start) {
            s.on = true;
            for (let i = 0; i < 3; i++) dust.push({ x: s.cx + rnd(-s.bw, s.bw) * .3, y: s.cy + rnd(-s.bh, s.bh) * .3, vx: rnd(-.08, .08), vy: rnd(-.1, .02), r: rnd(.8, 2.4), life: 1 });
          } else { ctx.drawImage(s.c, s.minx, s.miny, s.bw, s.bh); }
        }
      }
      for (const s of shards) {
        if (s.gone || !s.on) continue;
        s.vy += g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; s.flip += s.vf * dt;
        const a = 1 - clamp01((s.y - H * .3) / (H * .55));
        if (a <= 0 || s.cy + s.y - s.bh > H + 40) { s.gone = true; continue; }
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(s.cx + s.x, s.cy + s.y);
        ctx.rotate(s.rot);
        ctx.scale(Math.max(.12, Math.abs(Math.cos(s.flip))), 1);
        ctx.drawImage(s.c, s.minx - s.cx, s.miny - s.cy, s.bw, s.bh);
        ctx.restore();
      }
      ctx.fillStyle = "#fff";   // ледяная крошка
      dust = dust.filter(p => {
        p.vy += g * .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt / 1100;
        if (p.life <= 0) return false;
        ctx.globalAlpha = p.life * .85; ctx.fillRect(p.x, p.y, p.r, p.r);
        return true;
      });
      ctx.globalAlpha = 1;
      if (!alive && !dust.length) fallen();
    }
    function fallen() {
      state = "fallen";
      ctx.clearRect(0, 0, W, H);
      shards = []; edges = []; ice = null; ic = null;
      if (opt.onFallen) opt.onFallen();
    }

    /* ---------- главный цикл ---------- */
    function frame(now) {
      looping = false;
      if (!visible) return;
      const dt = lastT ? Math.min(now - lastT, 40) : 16;
      lastT = now;
      if (state === "freezing") {
        const k = Math.min((now - freezeT0) / opt.freezeMs, 1);
        drawFreeze(k);
        if (k >= 1) { state = "frozen"; dirty = true; if (opt.onFrozen) opt.onFrozen(); }
      } else if (state === "frozen" || state === "cracking") {
        flushCracks(now);
      } else if (state === "breaking") {
        breakFrame(now, dt);
      }
      /* крутимся, только пока есть что рисовать */
      const busy = state === "freezing" || state === "breaking" || state === "cracking" || pending.length || dirty;
      if (busy) kick();
    }
    function kick() { if (!looping && visible) { looping = true; requestAnimationFrame(frame); } }

    function freeze() {
      buildIce(); buildMask();
      segs = []; pending = []; crush = []; hits = []; shards = []; dust = []; edges = [];
      stress = 0; taps = 0; travel = 0; lastP = null;
      state = "freezing"; freezeT0 = performance.now(); lastT = 0;
      kick();
    }

    /* ---------- что делает человек ---------- */
    function pt(e) { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function moveTo(p) {
      if (state !== "frozen" || !opt.moveCracks || opt.locked) { lastP = p; return; }
      if (lastP) travel += Math.hypot(p.x - lastP.x, p.y - lastP.y);
      lastP = p;
      const need = W < 700 ? 150 : 230;
      if (travel < need) return;
      const far = hits.every(h => Math.hypot(h.x - p.x, h.y - p.y) > 80);
      if (far || travel > need * 2.5) { travel = 0; hit(p.x, p.y, rnd(.42, .6)); }
    }
    host.addEventListener("pointermove", e => moveTo(pt(e)));
    host.addEventListener("pointerleave", () => { lastP = null; });
    host.addEventListener("pointerdown", e => {
      if (opt.ignore && e.target.closest(opt.ignore) && e.target.closest(opt.ignore) !== host) return;
      const p = pt(e); lastP = p;
      hit(p.x, p.y, e.pointerType === "mouse" ? rnd(.95, 1.1) : rnd(.8, .95), true);
    });
    if (opt.moveCracks) {   // на телефоне палец двигает страницу — считаем и это
      host.addEventListener("touchmove", e => { const t = e.touches[0]; if (t) moveTo(pt(t)); }, { passive: true });
    }

    if ("IntersectionObserver" in window) {   // пока блок не виден — ничего не считаем
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible) { lastT = 0; kick(); }
      }).observe(host);
    }

    /* поменяли размер окна — перерисовываем лёд вместе с трещинами */
    let rt, lastW = 0, lastH = 0;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const r = host.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 120) return;
        lastW = r.width; lastH = r.height;
        if (state === "freezing") { buildIce(); buildMask(); }
        else if (state === "frozen" || state === "cracking") {
          buildIce();
          const now = performance.now();
          crush.forEach(c => drawCrush(ic, c));
          segs.forEach(s => { if (s.t <= now) drawSeg(ic, s); });
          pending = segs.filter(s => s.t > now);
          dirty = true; kick();
        }
      }, 200);
    });
    { const r = host.getBoundingClientRect(); lastW = r.width; lastH = r.height; }

    return {
      freeze,
      get state() { return state; },
      lock(v) { opt.locked = !!v; }
    };
  }

  window.IceSheet = IceSheet;
})();
