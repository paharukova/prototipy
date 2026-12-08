/* =========================================================
   Блок «Следующий дроп заморожен» (index.html)
   — таймер до пятницы 12:00
   — вещи вмёрзли в лёд; одну можно «подглядеть»: стукнуть 3 раза
   — остальные после этого не бьются: «откроем в пятницу»
   ========================================================= */
(function () {
  const sec = document.getElementById("next");
  if (!sec) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* сообщение внизу экрана (как «добавлено в корзину») */
  const toast = document.getElementById("toast");
  let tt;
  function say(text) {
    if (!toast) return;
    toast.textContent = text; toast.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2800);
  }

  /* ---------- таймер до ближайшей пятницы, 12:00 ---------- */
  function nextDrop() {
    const now = new Date(), d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7));
    if (d <= now) d.setDate(d.getDate() + 7);
    return d;
  }
  const target = nextDrop();
  const cd = {}; $$("[data-cd]", sec).forEach(el => { cd[el.dataset.cd] = el; });
  const pad = n => String(n).padStart(2, "0");
  function tick() {
    let s = Math.max(0, Math.floor((target - new Date()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    if (cd.d) cd.d.textContent = d;
    if (cd.h) cd.h.textContent = pad(h);
    if (cd.m) cd.m.textContent = pad(m);
    if (cd.s) cd.s.textContent = pad(s);
  }
  tick(); setInterval(tick, 1000);

  $$("[data-remind]", sec).forEach(b => b.addEventListener("click", () =>
    say("Здесь будет подписка на бота в Telegram: напомним в пятницу в 12:00. Это концепт.")));

  /* ---------- лёд на карточках ---------- */
  const cards = $$(".ncard", sec);
  let peeked = false;
  const sheets = [];

  function reveal(card) {
    const body = card.querySelector(".ncard-body");
    const img = card.querySelector("img");
    if (img) img.alt = card.dataset.alt || "";
    if (body) body.innerHTML = `
      <div class="card-head"><h3 class="card-name">${card.dataset.name}</h3><p class="card-price">${card.dataset.price}</p></div>
      <p class="card-meta">${card.dataset.meta}</p>
      <p class="ncard-when">Выйдет в&nbsp;пятницу в&nbsp;12:00</p>`;
  }

  cards.forEach(card => {
    const box = card.querySelector(".ncard-photo"), cv = card.querySelector("canvas");
    const img = card.querySelector("img"), tap = card.querySelector(".ncard-tap");
    const locked = card.classList.contains("ncard-more");
    const sheet = window.IceSheet && IceSheet(box, cv, {
      photo: img, base: "#505050", taps: 3, freezeMs: 1500, moveCracks: false, ignore: null, locked,
      /* ровно 3 нажатия: после первого «Трещит… ещё 2», после второго «Ещё разок!», третье разбивает */
      onHit(p, left) { if (tap && left > 0) tap.textContent = left === 1 ? "Ещё разок!" : "Трещит… ещё 2"; },
      onBreak() {
        peeked = true;
        card.classList.add("open");
        if (tap) tap.classList.add("gone");
        /* остальные вещи не бьются до пятницы */
        sheets.forEach(s => { if (s.sheet !== sheet) { s.sheet.lock(true); if (s.tap && !s.more) s.tap.textContent = "Остальное — в пятницу"; } });
      },
      onFallen() { reveal(card); },
      onLockedTap() {
        say(peeked ? "Одну вещь ты уже подглядел. Остальное откроем в пятницу в 12:00." : "Эти вещи покажем в пятницу. Попробуй разбить лёд на другой карточке.");
      }
    });
    if (!sheet) { card.classList.add("noice"); return; }   // анимация выключена — просто размытое фото
    sheets.push({ sheet, tap, more: locked });
  });

  /* лёд нарастает, когда блок появился на экране */
  if (!sheets.length) return;
  const freezeAll = () => sheets.forEach((s, i) => setTimeout(() => s.sheet.freeze(), i * 220));
  const ready = sheets.map((s, i) => {
    const img = cards[i] && cards[i].querySelector("img");
    return !img || (img.complete && img.naturalWidth) ? Promise.resolve() : new Promise(r => img.addEventListener("load", r, { once: true }));
  });
  Promise.all(ready).then(() => {
    if (!("IntersectionObserver" in window)) return freezeAll();
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { io.disconnect(); freezeAll(); }
    }, { threshold: .3 });
    io.observe(sec.querySelector(".next-cards"));
  });
})();
