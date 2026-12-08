/* =========================================================
   Корзина MINUS 40: вещи, количество, сумма, до бесплатной доставки
   ========================================================= */
(function () {
  "use strict";
  const { STORE, shown, $, esc, rub, deg, card, cart, reveal } = window.M40;
  const box = $("#cart"), num = $("#cart-num");

  const thumb = p => `<span class="line-img${p.cut ? " line-cut" : ""}"><img src="${p.photo}" alt="" loading="lazy"></span>`;

  function render() {
    const lines = cart.lines(), n = cart.count();
    num.textContent = n || "";

    if (!lines.length) {
      const pick = shown.filter(p => !p.frozen && !p.sale).slice(0, 4);
      box.innerHTML = `
        <div class="empty">
          <p class="empty-h">Пока пусто</p>
          <p class="sec-lead">Новый дроп выходит каждую пятницу, каждый размер в&nbsp;одном экземпляре. Начни с&nbsp;того, что уже есть.</p>
          <a class="btn" href="m40-catalog.html">В каталог <svg class="ic"><use href="#i-arrow"/></svg></a>
        </div>
        <ul class="cards cat-grid">${pick.map(card).join("")}</ul>`;
      reveal(box);
      return;
    }

    const sum = cart.sum(), need = Math.max(0, STORE.freeFrom - sum);
    box.innerHTML = `
      <div class="cart-grid">
        <ul class="lines">
          ${lines.map(l => {
            const max = (l.p.stock || {})[l.size] || 0;
            return `<li class="line" data-id="${l.id}" data-size="${l.size}">
              <a class="line-photo" href="m40-product.html?id=${l.id}" tabindex="-1" aria-hidden="true">${thumb(l.p)}</a>
              <div class="line-info">
                <a class="line-name" href="m40-product.html?id=${l.id}">${esc(l.p.name)}</a>
                <p class="line-meta">${esc(l.p.color)} · размер ${l.size} · до&nbsp;${deg(l.p.warm)}</p>
                ${max <= 1 ? '<p class="line-warn">Последняя в&nbsp;этом размере</p>' : ""}
              </div>
              <div class="qty" role="group" aria-label="Количество: ${esc(l.p.name)}">
                <button type="button" data-q="-1" aria-label="Меньше" ${l.qty <= 1 ? "disabled" : ""}>−</button>
                <span class="qty-n" aria-live="polite">${l.qty}</span>
                <button type="button" data-q="1" aria-label="Больше" ${l.qty >= max ? 'disabled title="Больше нет в наличии"' : ""}>+</button>
              </div>
              <p class="line-sum">${l.p.old ? `<s>${rub(l.p.old * l.qty)}</s>` : ""}${rub(l.p.price * l.qty)}</p>
              <button class="line-x" type="button" data-x aria-label="Убрать ${esc(l.p.name)}, размер ${l.size}">Убрать</button>
            </li>`;
          }).join("")}
        </ul>

        <aside class="summary" aria-label="Итого">
          <dl class="sum-list">
            <div><dt>Вещи, ${n}&nbsp;шт.</dt><dd>${rub(sum)}</dd></div>
            <div><dt>Доставка</dt><dd>${need ? "посчитаем дальше" : "бесплатно"}</dd></div>
            <div class="sum-total"><dt>Итого</dt><dd>${rub(sum)}</dd></div>
          </dl>
          <div class="free">
            <div class="stock"><span style="--p:${Math.min(100, sum / STORE.freeFrom * 100)}%"></span></div>
            <p class="stock-txt">${need ? `До&nbsp;бесплатной доставки <b>${rub(need)}</b>` : "<b>Доставка бесплатно</b> — сумма больше " + rub(STORE.freeFrom)}</p>
          </div>
          <a class="btn sum-btn" href="m40-checkout.html">Оформить заказ <svg class="ic"><use href="#i-arrow"/></svg></a>
          <a class="btn btn-line sum-btn" href="m40-catalog.html">Продолжить покупки</a>
          <ul class="sum-perks">
            <li>Примерка при&nbsp;курьере по&nbsp;Кемерово</li>
            <li>Можно забрать в&nbsp;шоуруме сегодня</li>
            <li>Обмен и&nbsp;возврат 14&nbsp;дней</li>
          </ul>
        </aside>
      </div>`;
  }

  box.addEventListener("click", e => {
    const li = e.target.closest(".line");
    if (!li) return;
    const { id, size } = li.dataset;
    const row = cart.get().find(i => i.id === id && i.size === size);
    if (e.target.closest("[data-x]")) {
      cart.remove(id, size); render();
      const next = $(".line-x") || $(".empty .btn"); if (next) next.focus();
      return;
    }
    const q = e.target.closest("[data-q]");
    if (q && row && !q.disabled) {
      cart.qty(id, size, row.qty + +q.dataset.q); render();
      const again = $(`.line[data-id="${id}"][data-size="${size}"] [data-q="${q.dataset.q}"]`);
      if (again && !again.disabled) again.focus();
    }
  });
  addEventListener("storage", render);
  render();
})();
