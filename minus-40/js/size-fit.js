/* =========================================================
   MINUS 40 — «Подобрать размер» на странице товара (m40-product.html)
   Ссылка «Подобрать размер» над размерами раскрывает форму.
   Рост + вес дают «свой» размер, посадка сдвигает его вверх:
   по фигуре — свой, свободно — на 1 больше, оверсайз — на 2 больше.
   Кнопка «Выбрать …» сразу отмечает этот размер у товара.
   Размерная сетка как в таблице размеров (S…XXL).
   (08.12 перенесено с главной, из блока «Примерь до покупки»)
   ========================================================= */
(() => {
  const form = document.querySelector("[data-fit]");
  if (!form) return;
  const SIZES = ["S", "M", "L", "XL", "XXL"];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const out = n => form.querySelector(`[data-out="${n}"]`);
  const res = form.querySelector("[data-res]");
  const txt = form.querySelector("[data-res-txt]");
  const note = form.querySelector("[data-res-note]");
  const pick = form.querySelector("[data-fit-pick]");
  const toggle = document.querySelector("[data-fit-toggle]");
  const sizeBtn = s => document.querySelector(`.pp-sizes button[data-size="${s}"]`);

  /* открыть / закрыть форму */
  if (toggle) toggle.addEventListener("click", () => {
    const open = form.hidden;
    form.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Скрыть подбор" : "Подобрать размер";
  });

  // «свой» размер: вес решает больше, рост — меньше (длина рукава и спины)
  function ownSize(h, w) {
    const byW = (w - 62) / 9;      // 62 кг ≈ S, 71 ≈ M, 80 ≈ L, 89 ≈ XL, 98 ≈ XXL
    const byH = (h - 172) / 5;     // 172 см ≈ S, 177 ≈ M, 182 ≈ L, 187 ≈ XL, 192 ≈ XXL
    return clamp(Math.round(byW * .7 + byH * .3), 0, SIZES.length - 1);
  }

  let best = "M";
  function update() {
    const h = +form.h.value, w = +form.w.value, how = +form.querySelector("[name=how]:checked").value;
    out("h").textContent = h + " см";
    out("w").textContent = w + " кг";
    const own = ownSize(h, w), want = own + how, i = clamp(want, 0, SIZES.length - 1);
    const o = SIZES[own], p = SIZES[i];
    best = p;

    let t;
    if (how === 0) t = `Твой размер — ${o}. Сядет по фигуре, под низ — свитер или лонгслив.`;
    else if (want > i) t = `Твой размер — ${o}. Больше XXL у нас нет: XXL сядет свободнее обычного.`;
    else if (how === 1) t = `Твой размер — ${o}, бери ${p}: останется место под толстое худи.`;
    else t = `Твой размер — ${o}, для оверсайза бери ${p}: плечи спущены, рукава длиннее.`;

    if (res.textContent !== p) {                       // буква «перещёлкивается»
      res.textContent = p;
      res.classList.remove("pop"); void res.offsetWidth; res.classList.add("pop");
    }
    txt.textContent = t;
    note.textContent = how > 0 && i !== own
      ? `Вещи с пометкой «оверсайз» уже скроены свободно: их бери в своём размере ${o}.`
      : "";

    // есть ли этот размер у товара
    if (pick) {
      const b = sizeBtn(p), ok = b && !b.disabled;
      pick.disabled = !ok;
      pick.textContent = ok ? `Выбрать ${p}` : `${p} сейчас нет в наличии`;
    }
    // заливка ползунков до бегунка
    form.querySelectorAll("input[type=range]").forEach(r => {
      r.style.setProperty("--fill", ((r.value - r.min) / (r.max - r.min) * 100).toFixed(1) + "%");
    });
  }

  if (pick) pick.addEventListener("click", () => {
    const b = sizeBtn(best);
    if (!b || b.disabled) return;
    b.click();                                       // отмечаем размер у товара
    form.hidden = true;
    if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.textContent = "Подобрать размер"; }
    const add = document.getElementById("add");
    if (add) add.focus({ preventScroll: true });
    b.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
})();
