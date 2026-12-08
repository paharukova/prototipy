/* =========================================================
   Страница товара MINUS 40: m40-product.html?id=sever
   Фото с крупными планами, шкала мороза, размеры, корзина,
   «отложить в шоуруме», таблица размеров, похожие вещи
   ========================================================= */
(function () {
  "use strict";
  const { STORE, SIZES, TYPES, shown, byId, left, $, $$, esc, rub, deg, priceHtml, card, addAndSay, toast, reveal } = window.M40;
  const box = $("#pp");
  const id = new URLSearchParams(location.search).get("id");
  const p = byId(id);

  /* нет такого товара или он ещё «во льду» */
  if (!p || !p.photo || p.frozen) {
    box.innerHTML = `<div class="empty">
      <p class="small">Товар</p>
      <h1 class="empty-h">${p && p.frozen ? "Эта вещь пока во&nbsp;льду" : "Такой вещи нет"}</h1>
      <p class="sec-lead">${p && p.frozen ? "Её разморозим в&nbsp;пятницу в&nbsp;12:00. А&nbsp;пока загляни в&nbsp;текущий дроп." : "Возможно, её уже разобрали. Посмотри, что есть сейчас."}</p>
      <a class="btn" href="m40-catalog.html">Весь каталог</a></div>`;
    return;
  }
  document.title = `${p.name} — MINUS 40`;

  /* подпись к морозу — как в фильтре «Твоя зима» */
  const say = t => t >= 40 ? "Настоящая сибирская зима" : t >= 35 ? "Крещенские морозы" : t >= 30 ? "Можно ждать автобус на&nbsp;остановке"
    : t >= 25 ? "Обычная зима в&nbsp;городе" : t >= 15 ? "Лёгкий морозец, до&nbsp;метро и&nbsp;обратно" : t >= 5 ? "Слякоть и&nbsp;первый снег" : "Осень и&nbsp;весна, без&nbsp;мороза";

  const t = Math.abs(p.warm), n = left(p);
  const views = p.cut ? ["Целиком", "Капюшон", "Карманы"] : ["Целиком", "Ворот и&nbsp;капюшон", "Ткань и&nbsp;фурнитура"];
  const sizeRows = [
    ["S", "44–46", "92–96", "170–176"],
    ["M", "48", "96–100", "176–182"],
    ["L", "50", "100–104", "178–184"],
    ["XL", "52", "104–110", "180–188"],
    ["XXL", "54–56", "110–116", "182–190"]
  ];

  /* похожие: сначала тот же раздел, потом остальное; без самой вещи и без «льда» */
  const more = shown.filter(x => x.id !== p.id && !x.frozen)
    .sort((a, b) => (b.type === p.type) - (a.type === p.type) || Math.abs(a.warm - p.warm) - Math.abs(b.warm - p.warm))
    .slice(0, 4);

  box.innerHTML = `
  <p class="small crumbs"><a href="concept3.html">Главная</a> / <a href="m40-catalog.html">Каталог</a> / <a href="m40-catalog.html?${p.sale ? "sale=1" : "type=" + p.type}">${p.sale ? "Сейл" : TYPES[p.type]}</a></p>

  <div class="pp-grid">
    <div class="pp-media">
      <div class="pp-main${p.cut ? " pp-cut" : ""}" data-view="0">
        <div class="pp-stage"${p.cut && p.w ? ` style="aspect-ratio:${p.w}/${p.h}"` : ""}>
          <img src="${p.photo}" ${p.w ? `width="${p.w}" height="${p.h}"` : 'width="1086" height="1448"'} alt="${esc(p.alt)}">
          ${p.spots ? p.spots.map((s, i) => `<div class="spot ${s.side}" style="--x:${s.x}%;--y:${s.y}%;--d:${.4 + i * .2}s"><span class="spot-dot"></span><span class="spot-label">${esc(s.text)}</span></div>`).join("") : ""}
        </div>
        <span class="badges">${p.old ? `<span class="badge badge-hot">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : ""}${p.isNew ? '<span class="badge">Новинка</span>' : ""}</span>
      </div>
      <div class="pp-thumbs" role="group" aria-label="Ракурсы">
        ${views.map((v, i) => `<button type="button" class="pp-thumb${p.cut ? " pp-cut" : ""}" data-view="${i}" aria-pressed="${i === 0}">
          <span class="pp-thumb-img" data-view="${i}"><img src="${p.photo}" alt="" loading="lazy"></span><span class="pp-thumb-txt">${v}</span></button>`).join("")}
      </div>
    </div>

    <div class="pp-info">
      <p class="small">Дроп ${STORE.drop} · ${TYPES[p.type]}</p>
      <h1 class="pp-h">${esc(p.name)}</h1>
      <p class="pp-price">${priceHtml(p)}</p>
      <p class="pp-meta">${esc(p.color)}${p.old ? " · скидка до&nbsp;31&nbsp;декабря" : ""}</p>

      ${p.hit ? `<div class="pp-hit">
        <div class="stock"><span style="--p:${Math.round(p.hit.sold / p.hit.of * 100)}%"></span></div>
        <p class="stock-txt"><b>Хит дропа:</b> возим небольшими партиями, в&nbsp;этой осталось ${p.hit.of - p.hit.sold} из&nbsp;${p.hit.of}. Следующая партия — в&nbsp;пятницу.</p>
      </div>` : ""}

      <div class="pp-warm">
        <div class="pp-warm-top">
          <p class="pp-warm-num">до&nbsp;${deg(p.warm)}</p>
          <p class="pp-warm-say">${say(t)}</p>
        </div>
        <div class="pp-scale" aria-hidden="true">
          <span class="pp-scale-fill" style="--p:${Math.min(100, t / 40 * 100)}%"></span>
          <span class="pp-scale-marks"><i>0°</i><i>−10°</i><i>−20°</i><i>−30°</i><i>−40°</i></span>
        </div>
        <p class="pp-note">Если под&nbsp;низом свитер или худи. Проверено на&nbsp;кемеровской зиме.</p>
      </div>

      <div class="pp-buy" id="buy">
        <div class="pp-sizes-top">
          <p class="pp-label" id="size-label">Размер</p>
          <span class="pp-size-links">
            ${n ? '<button class="link-btn" type="button" data-fit-toggle aria-expanded="false" aria-controls="fit">Подобрать размер</button>' : ""}
            <button class="link-btn" type="button" data-open-sizes>Таблица размеров</button>
          </span>
        </div>
        ${n ? `<!-- подбор размера по росту и весу (js/size-fit.js), раскрывается по ссылке «Подобрать размер» -->
        <form class="fit pp-fit" id="fit" data-fit hidden aria-label="Подобрать размер" onsubmit="return false">
          <label class="fit-row"><span class="fit-name">Рост</span><output data-out="h">180 см</output>
            <input type="range" name="h" min="160" max="200" step="1" value="180"></label>
          <label class="fit-row"><span class="fit-name">Вес</span><output data-out="w">75 кг</output>
            <input type="range" name="w" min="50" max="120" step="1" value="75"></label>
          <fieldset class="fit-how">
            <legend class="fit-name">Как должна сидеть куртка</legend>
            <label><input type="radio" name="how" value="0" checked><span>По&nbsp;фигуре</span></label>
            <label><input type="radio" name="how" value="1"><span>Свободно</span></label>
            <label><input type="radio" name="how" value="2"><span>Оверсайз</span></label>
          </fieldset>
          <div class="fit-res" aria-live="polite">
            <b class="fit-size" data-res>M</b>
            <div><p class="fit-txt" data-res-txt>Твой размер — M.</p><p class="fit-note" data-res-note></p></div>
          </div>
          <button class="btn fit-pick" type="button" data-fit-pick>Выбрать M</button>
        </form>` : ""}
        <div class="sizes pp-sizes" role="radiogroup" aria-labelledby="size-label">
          ${SIZES.map(s => {
            const k = (p.stock || {})[s] || 0;
            return `<button type="button" role="radio" aria-checked="false" data-size="${s}" ${k ? "" : 'disabled title="Нет в наличии"'}>${s}</button>`;
          }).join("")}
        </div>
        <p class="pp-msg" id="pp-msg" role="alert"></p>
        ${n ? `<button class="btn pp-add" type="button" id="add"><svg class="ic"><use href="#i-bag"/></svg> В&nbsp;корзину</button>
        <button class="btn btn-line pp-hold" type="button" id="hold">Отложить в&nbsp;шоуруме на&nbsp;сутки</button>`
        : '<button class="btn pp-add" type="button" disabled>Разобрали</button>'}
        <p class="pp-left">${n === 1 ? "Осталась последняя" : n <= 3 ? `Осталось ${n}&nbsp;шт. на&nbsp;все размеры` : "Есть в&nbsp;шоуруме на&nbsp;Весенней, 5"}</p>
      </div>

      <div class="pp-acc">
        <details open><summary>Описание <svg class="ic"><use href="#i-plus"/></svg></summary><p>${esc(p.about)}</p></details>
        <details><summary>Посадка <svg class="ic"><use href="#i-plus"/></svg></summary><p>${esc(p.fit)}</p></details>
        <details><summary>Состав и&nbsp;уход <svg class="ic"><use href="#i-plus"/></svg></summary><p>${esc(p.fabric)}</p></details>
        <details id="size-table"><summary>Таблица размеров <svg class="ic"><use href="#i-plus"/></svg></summary>
          <table class="sz">
            <thead><tr><th>Размер</th><th>Российский</th><th>Грудь, см</th><th>Рост, см</th></tr></thead>
            <tbody>${sizeRows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th>${c}</th>`).join("")}</tr>`).join("")}</tbody>
          </table>
          <p>Сомневаешься — приходи примерить в&nbsp;шоурум или закажи курьера с&nbsp;примеркой.</p>
        </details>
        <details><summary>Доставка и&nbsp;примерка <svg class="ic"><use href="#i-plus"/></svg></summary>
          <p>По&nbsp;Кемерово курьер привезёт в&nbsp;день заказа, ${rub(300)}. Примеришь при&nbsp;курьере: не&nbsp;подошло — отдаёшь обратно и&nbsp;платишь только за&nbsp;доставку. По&nbsp;России — СДЭК от&nbsp;2&nbsp;дней. Бесплатно от&nbsp;${rub(STORE.freeFrom)}.</p></details>
        <details><summary>Обмен 14&nbsp;дней <svg class="ic"><use href="#i-plus"/></svg></summary>
          <p>Поменяем размер или вернём деньги, если вещь не&nbsp;носили и&nbsp;бирки на&nbsp;месте.</p></details>
      </div>
    </div>
  </div>

  ${more.length ? `<section class="pp-more" aria-labelledby="more-h">
    <div class="sec-top"><div><p class="small">Дроп ${STORE.drop}</p><h2 class="sec-h" id="more-h">Ещё из&nbsp;дропа</h2></div>
    <a class="btn btn-line" href="m40-catalog.html">Весь каталог <svg class="ic"><use href="#i-arrow"/></svg></a></div>
    <ul class="cards cat-grid">${more.map(card).join("")}</ul>
  </section>` : ""}`;

  reveal(box);

  /* --- ракурсы: крупные планы того же фото --- */
  const main = $(".pp-main", box);
  $$(".pp-thumb", box).forEach(b => b.addEventListener("click", () => {
    main.dataset.view = b.dataset.view;
    $$(".pp-thumb", box).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  }));

  /* --- размер --- */
  let size = null;
  const msg = $("#pp-msg"), buy = $("#buy");
  $$(".pp-sizes button", box).forEach(b => b.addEventListener("click", () => {
    if (b.disabled) return;
    size = b.dataset.size;
    $$(".pp-sizes button", box).forEach(x => x.setAttribute("aria-checked", String(x === b)));
    msg.textContent = ""; buy.classList.remove("need");
  }));
  /* если в наличии один размер — выбираем его сразу */
  const avail = $$(".pp-sizes button:not(:disabled)", box);
  if (avail.length === 1) avail[0].click();

  function needSize() {
    msg.textContent = "Сначала выбери размер";
    buy.classList.remove("need"); void buy.offsetWidth; buy.classList.add("need");
    const first = $(".pp-sizes button:not(:disabled)", box);
    if (first) first.focus();
  }

  const add = $("#add");
  if (add) add.addEventListener("click", () => {
    if (!size) return needSize();
    if (addAndSay(p.id, size)) {
      add.classList.add("done");
      add.innerHTML = "Добавлено ✓";
      setTimeout(() => { add.classList.remove("done"); add.innerHTML = '<svg class="ic"><use href="#i-bag"/></svg> В&nbsp;корзину'; }, 1800);
    }
  });

  const hold = $("#hold");
  if (hold) hold.addEventListener("click", () => {
    if (!size) return needSize();
    toast(`Отложили <b>${esc(p.name)}</b>, размер ${size}, до&nbsp;завтра 21:00. Шоурум: ${esc(STORE.address)}. В&nbsp;демо бронь не&nbsp;сохраняется.`, 5200);
  });

  /* --- «Таблица размеров»: открыть и показать --- */
  const table = $("#size-table");
  function openSizes(e) {
    if (e) e.preventDefault();
    table.open = true;
    table.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  $$("[data-open-sizes]").forEach(b => b.addEventListener("click", openSizes));
  if (location.hash === "#size-table") setTimeout(openSizes, 300);
})();
