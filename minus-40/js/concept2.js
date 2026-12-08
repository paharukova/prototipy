/* =========================================================
   Концепт 2 — кнопки и движение (общие для трёх вариантов)
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* --- Размер: выбрать можно только один --- */
  $$("[data-sizes]").forEach(group => {
    group.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      $$("button", group).forEach(x => x.setAttribute("aria-checked", x === b ? "true" : "false"));
    });
  });

  /* --- Корзина: в концепте только счётчик и сообщение --- */
  let count = 0, timer;
  const cnt = $("#cart-count"), toast = $("#toast");
  function addToCart(name, size) {
    count++;
    cnt.textContent = count;
    cnt.classList.remove("bump"); void cnt.offsetWidth; cnt.classList.add("bump");
    toast.textContent = `${name}${size ? ", размер " + size : ""} — в корзине. Это концепт, заказ оформить пока нельзя.`;
    toast.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("on"), 2800);
  }

  /* кнопка «В корзину» на плашке */
  $$("[data-add]").forEach(btn => btn.addEventListener("click", () => {
    const box = btn.closest(".tag");
    /* на index.html настоящая корзина: товар по id из js/m40.js */
    if (window.M40 && M40.byId(btn.dataset.id)) {
      const picked = box && $('[aria-checked="true"]', box);
      if (!picked) return M40.toast("Сначала выбери размер");
      return M40.addAndSay(btn.dataset.id, picked.textContent.trim());
    }
    const name = box && $(".tag-name", box) ? $(".tag-name", box).textContent : "Вещь";
    const size = box && $('[aria-checked="true"]', box);
    addToCart(name, size && size.textContent);
  }));

  /* размеры под карточкой: нажал — вещь сразу в корзине */
  $$("[data-quick]").forEach(group => group.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (window.M40 && M40.byId(group.dataset.quick)) return;   // такие кнопки обслуживает js/m40.js
    addToCart(group.dataset.name, b.textContent);
    b.classList.add("added");
    setTimeout(() => b.classList.remove("added"), 900);
  }));

  /* --- Разделы появляются, когда до них долистали --- */
  const toReveal = $$(".reveal, .week");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("seen"); io.unobserve(en.target); }
    }), { threshold: .18 });
    toReveal.forEach(el => io.observe(el));
  } else {
    toReveal.forEach(el => el.classList.add("seen"));
  }

  if (reduce) return;

  /* --- Вариант 1: куртка чуть поворачивается за мышкой --- */
  /* переменные ставим на рамку куртки: их подхватывает и куртка, и слой эффектов поверх неё */
  const v1 = $(".v1"), jacket1 = $(".v1-jacket"), stage1 = jacket1 && jacket1.parentElement;
  if (v1 && jacket1 && canHover) {
    v1.addEventListener("pointermove", e => {
      const r = v1.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      stage1.style.setProperty("--mx", (x * 18).toFixed(1) + "px");
      stage1.style.setProperty("--my", (y * 12).toFixed(1) + "px");
      stage1.style.setProperty("--rot", (x * 2.4).toFixed(2) + "deg");
    });
    v1.addEventListener("pointerleave", () => {
      ["--mx", "--my", "--rot"].forEach(p => stage1.style.removeProperty(p));
    });
  }

  /* --- Вариант 3: при прокрутке куртка поднимается быстрее текста --- */
  const jacket3 = $(".v3-jacket");
  if (jacket3 && innerWidth > 760) {
    addEventListener("scroll", () => {
      jacket3.style.setProperty("--sy", (-scrollY * .35).toFixed(1) + "px");
    }, { passive: true });
  }

  /* =========================================================
     Первый экран MINUS 40:
     градусник падает с 0 до −40, стекло замерзает,
     провёл мышкой или пальцем — протёр, потом снова запотевает
     ========================================================= */
  const hero = $(".hero"), cv = $(".frost"), photo = $(".hero .v2-photo");
  const tempEl = $("#temp-num"), hint = $("#frost-hint");
  /* на страницах с data-effect («лёд», «надпись») первым экраном управляет свой скрипт */
  if (!hero || !cv || !photo || document.documentElement.dataset.effect) return;

  const ctx = cv.getContext("2d");
  let W = 0, H = 0, off = null, intro = false, started = false, running = true, last = null, wiped = 0;
  const brush = () => (W < 700 ? 44 : 62);

  /* ветка инея: короткая линия, от неё две поменьше */
  function branch(o, x, y, a, len, depth) {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    o.beginPath(); o.moveTo(x, y); o.lineTo(x2, y2); o.stroke();
    if (depth > 0) {
      branch(o, x2, y2, a + .62, len * .55, depth - 1);
      branch(o, x2, y2, a - .62, len * .55, depth - 1);
    }
  }

  /* рисуем «замёрзшую» копию первого экрана в запасной холст */
  function build() {
    const r = hero.getBoundingClientRect();
    W = cv.width = Math.round(r.width);
    H = cv.height = Math.round(r.height);
    off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d");
    o.fillStyle = "#5c5a5b"; o.fillRect(0, 0, W, H);
    const ir = photo.getBoundingClientRect();
    o.filter = "blur(18px) brightness(1.16) saturate(.55)";
    o.drawImage(photo, ir.left - r.left, ir.top - r.top, ir.width, ir.height);
    o.filter = "none";
    /* дымка: по краям гуще, в центре тоньше — как на настоящем окне */
    const g = o.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .12, W / 2, H / 2, Math.hypot(W, H) * .6);
    g.addColorStop(0, "rgba(218,228,236,.12)");
    g.addColorStop(1, "rgba(218,228,236,.6)");
    o.fillStyle = g; o.fillRect(0, 0, W, H);
    /* узоры инея — больше у краёв */
    o.strokeStyle = "rgba(255,255,255,.2)"; o.lineWidth = 1;
    const count = Math.round(W * H / 1500);
    for (let k = 0; k < count; k++) {
      const d = Math.pow(Math.random(), 2.4) * Math.min(W, H) * .5, side = k % 4;
      const x = side === 2 ? d : side === 3 ? W - d : Math.random() * W;
      const y = side === 0 ? d : side === 1 ? H - d : Math.random() * H;
      branch(o, x, y, Math.random() * Math.PI * 2, 5 + Math.random() * 20, 2);
    }
    /* мелкое зерно льда */
    const n = document.createElement("canvas"); n.width = n.height = 96;
    const nc = n.getContext("2d"), id = nc.createImageData(96, 96);
    for (let q = 0; q < id.data.length; q += 4) {
      const v = 205 + Math.random() * 50;
      id.data[q] = id.data[q + 1] = id.data[q + 2] = v; id.data[q + 3] = Math.random() * 28;
    }
    nc.putImageData(id, 0, 0);
    o.fillStyle = o.createPattern(n, "repeat"); o.fillRect(0, 0, W, H);
  }

  /* каждый кадр стекло понемногу запотевает обратно */
  let lastT = 0, acc = 0;
  function frame(now) {
    if (!running) { lastT = 0; return; }
    const dt = lastT ? Math.min(now - lastT, 200) : 16.7;
    lastT = now;
    if (off && started) {
      /* скорость запотевания по времени, а не по кадрам;
         после заморозки обновляем 4 раза в секунду — так легче слабым компьютерам */
      acc += dt;
      if (intro || acc >= 250) {
        const perFrame = intro ? .07 : .0011;
        ctx.globalAlpha = 1 - Math.pow(1 - perFrame, acc / 16.7);
        ctx.drawImage(off, 0, 0);
        ctx.globalAlpha = 1;
        acc = 0;
      }
    }
    requestAnimationFrame(frame);
  }

  /* протереть стекло по линии от точки до точки */
  function wipe(x0, y0, x1, y1, fromUser) {
    const r = brush(), dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / (r * .25)));
    ctx.globalCompositeOperation = "destination-out";
    for (let k = 0; k <= steps; k++) {
      const x = x0 + (x1 - x0) * k / steps, y = y0 + (y1 - y0) * k / steps;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(.55, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    if (fromUser) { wiped += dist; if (wiped > 500 && hint) hint.classList.remove("on"); }
  }

  /* кружок-«варежка» за курсором */
  const ring = canHover ? document.createElement("span") : null;
  if (ring) { ring.className = "wipe-ring"; hero.appendChild(ring); }

  function point(e) {
    const r = hero.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  hero.addEventListener("pointermove", e => {
    const p = point(e);
    if (ring) { ring.style.left = p.x + "px"; ring.style.top = p.y + "px"; ring.style.setProperty("--s", brush() * 2 + "px"); }
    if (last && started && !intro) wipe(last.x, last.y, p.x, p.y, true);
    last = p;
  });
  hero.addEventListener("pointerdown", e => { last = point(e); });
  hero.addEventListener("pointerleave", () => { last = null; });
  hero.addEventListener("pointercancel", () => { last = null; });

  /* после заморозки «рука» сама протирает лицо зигзагом */
  function autoWipe(done) {
    const r = hero.getBoundingClientRect(), ir = photo.getBoundingClientRect();
    const cx = ir.left - r.left + ir.width / 2, top = ir.top - r.top;
    const base = Math.min(ir.width, W * .9);
    const pts = [];
    /* ряды разной ширины — пятно выходит овальным, как от ладони */
    [[.13, .16], [.22, .25], [.31, .29], [.40, .28], [.49, .22]].forEach(([f, w], i) => {
      const y = top + ir.height * f, span = base * w;
      pts.push([cx + (i % 2 ? span : -span), y], [cx + (i % 2 ? -span : span), y + ir.height * .02]);
    });
    /* идём по ломаной с постоянной скоростью: 1,6 пикселя в миллисекунду */
    const lens = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
    const total = lens.reduce((s, l) => s + l, 0);
    const at = d => {
      for (let i = 0; i < lens.length; i++) {
        if (d <= lens[i]) { const k = d / lens[i], a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
        d -= lens[i];
      }
      return pts[pts.length - 1];
    };
    let prevD = 0, t0 = 0;
    (function step(now) {
      if (!t0) t0 = now;
      const d = Math.min((now - t0) * 1.6, total);
      /* даже если кадров мало, проходим путь мелкими шажками — без срезания углов */
      for (let s = prevD; s < d; s += 12) {
        const a = at(s), b = at(Math.min(s + 12, d));
        wipe(a[0], a[1], b[0], b[1], false);
      }
      prevD = d;
      if (d < total) requestAnimationFrame(step); else if (done) done();
    })(performance.now());
  }

  /* градусник: 0 → −40 за 2 секунды, вместе с ним замерзает стекло */
  function start() {
    build();
    started = true; intro = true;
    const t0 = performance.now(), dur = 2000;
    (function tick(now) {
      const k = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(-40 * e);
      if (tempEl) tempEl.textContent = v === 0 ? "0" : "−" + Math.abs(v);
      if (k < 1) return requestAnimationFrame(tick);
      intro = false;
      ctx.drawImage(off, 0, 0);   // стекло полностью замёрзло
      setTimeout(() => autoWipe(() => hint && hint.classList.add("on")), 250);
    })(t0);
    requestAnimationFrame(frame);
  }

  if (tempEl) tempEl.textContent = "0";
  if (photo.complete && photo.naturalWidth) start();
  else photo.addEventListener("load", start, { once: true });

  /* пока первый экран не виден — не тратим силы телефона */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      const was = running; running = en.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(hero);
  }

  /* поменяли размер окна — перерисовываем иней */
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (!started) return; build(); ctx.drawImage(off, 0, 0); }, 200);
  });
})();
