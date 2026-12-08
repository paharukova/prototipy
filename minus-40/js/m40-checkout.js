/* =========================================================
   Оформление заказа MINUS 40 (демо)
   Ничего никуда не отправляется: после «Подтвердить» корзина очищается
   и показывается номер заказа. Чтобы заказы приходили по-настоящему,
   подключается обработчик заявок (Telegram, почта, таблица).
   ========================================================= */
(function () {
  "use strict";
  const { STORE, $, $$, esc, rub, cart } = window.M40;
  const box = $("#co");
  const lines = cart.lines();

  if (!lines.length) {
    box.innerHTML = `<div class="empty"><p class="empty-h">Корзина пустая</p>
      <p class="sec-lead">Добавь вещи, а&nbsp;потом возвращайся сюда.</p>
      <a class="btn" href="m40-catalog.html">В каталог <svg class="ic"><use href="#i-arrow"/></svg></a></div>`;
    return;
  }

  const sum = cart.sum();
  const delPrice = d => (d.price && sum < STORE.freeFrom ? d.price : 0);
  const field = (id, label, type, attrs = "", hint = "") => `
    <div class="field">
      <label for="${id}">${label}</label>
      <input id="${id}" name="${id}" type="${type}" ${attrs}>
      ${hint ? `<p class="field-hint">${hint}</p>` : ""}
      <p class="field-err" id="${id}-err"></p>
    </div>`;

  box.innerHTML = `
  <form class="co" id="form" novalidate>
    <div class="co-main">
      <fieldset class="step">
        <legend><span class="step-n">01</span>Контакты</legend>
        <div class="fields two">
          ${field("name", "Имя", "text", 'autocomplete="given-name" required')}
          ${field("phone", "Телефон", "tel", 'autocomplete="tel" inputmode="tel" placeholder="+7 900 000-00-00" required', "Позвоним, чтобы подтвердить заказ")}
        </div>
      </fieldset>

      <fieldset class="step">
        <legend><span class="step-n">02</span>Как получить</legend>
        <div class="opts">
          ${STORE.delivery.map((d, i) => `<label class="opt">
            <input type="radio" name="delivery" value="${d.id}" ${i === 0 ? "checked" : ""}>
            <span class="opt-body"><b>${esc(d.title)}</b><small>${esc(d.note)}</small></span>
            <span class="opt-price">${delPrice(d) ? rub(delPrice(d)) : "бесплатно"}</span>
          </label>`).join("")}
        </div>
        <p class="co-note" id="pickup-note">Шоурум: ${esc(STORE.city)}, ${esc(STORE.address)}, ${esc(STORE.hours)}. Вещи будут ждать тебя 3&nbsp;дня.</p>
        <div id="addr" hidden>
          ${field("address", "Адрес: город, улица, дом, квартира", "text", 'autocomplete="street-address"')}
        </div>
      </fieldset>

      <fieldset class="step">
        <legend><span class="step-n">03</span>Оплата</legend>
        <div class="opts">
          <label class="opt">
            <input type="radio" name="pay" value="online" checked>
            <span class="opt-body"><b>Онлайн: картой или&nbsp;СБП</b><small>Откроется страница банка. В&nbsp;демо этот шаг пропускаем</small></span>
          </label>
          <label class="opt" id="pay-later">
            <input type="radio" name="pay" value="later">
            <span class="opt-body"><b>При получении</b><small>Сначала примеришь, потом платишь</small></span>
          </label>
        </div>
      </fieldset>

      <div class="field">
        <label for="comment">Комментарий <span class="opt-mark">необязательно</span></label>
        <textarea id="comment" name="comment" rows="3" placeholder="Например: позвонить за&nbsp;час до&nbsp;доставки"></textarea>
      </div>
    </div>

    <aside class="summary">
      <p class="sum-h">Твой заказ</p>
      <ul class="co-mini">
        ${lines.map(l => `<li>
          <span class="line-img${l.p.cut ? " line-cut" : ""}"><img src="${l.p.photo}" alt=""></span>
          <span class="mini-name">${esc(l.p.name)}<small>${l.size} · ${l.qty}&nbsp;шт.</small></span>
          <b>${rub(l.p.price * l.qty)}</b></li>`).join("")}
      </ul>
      <dl class="sum-list">
        <div><dt>Вещи</dt><dd>${rub(sum)}</dd></div>
        <div><dt>Доставка</dt><dd id="sum-del">бесплатно</dd></div>
        <div class="sum-total"><dt>К оплате</dt><dd id="sum-total">${rub(sum)}</dd></div>
      </dl>
      <button class="btn sum-btn" type="submit" id="send">Подтвердить заказ</button>
      <p class="form-err" id="form-err" role="alert"></p>
      <p class="sum-small">Нажимая кнопку, ты соглашаешься на&nbsp;обработку контактов, чтобы мы могли связаться по&nbsp;заказу.</p>
    </aside>
  </form>`;

  const form = $("#form"), F = form.elements;
  const digits = v => v.replace(/\D/g, "");

  /* сумма и поля меняются от способа доставки */
  function total() {
    const d = STORE.delivery.find(x => x.id === F.delivery.value), dp = delPrice(d);
    $("#sum-del").innerHTML = dp ? rub(dp) : "бесплатно";
    $("#sum-total").innerHTML = rub(sum + dp);
    $("#addr").hidden = d.id === "pickup";
    $("#pickup-note").hidden = d.id !== "pickup";
    /* СДЭК — только онлайн-оплата */
    const later = $("#pay-later"), cdek = d.id === "cdek";
    later.classList.toggle("off", cdek);
    later.querySelector("input").disabled = cdek;
    if (cdek) F.pay.value = "online";
    return { d, paid: sum + dp };
  }
  $$("input[name=delivery]").forEach(r => r.addEventListener("change", total));
  total();

  /* телефон сам приводится к виду +7 900 123-45-67 */
  F.phone.addEventListener("input", e => {
    let d = digits(e.target.value);
    if (d[0] === "8") d = "7" + d.slice(1);
    if (d && d[0] !== "7") d = "7" + d;
    d = d.slice(0, 11);
    const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
    e.target.value = d ? "+7" + (p[0] ? " " + p[0] : "") + (p[1] ? " " + p[1] : "") + (p[2] ? "-" + p[2] : "") + (p[3] ? "-" + p[3] : "") : "";
  });

  function setErr(id, text) {
    $("#" + id + "-err").textContent = text;
    F[id].setAttribute("aria-invalid", text ? "true" : "false");
    if (text) F[id].setAttribute("aria-describedby", id + "-err"); else F[id].removeAttribute("aria-describedby");
  }
  function check() {
    const errs = {};
    if (F.name.value.trim().length < 2) errs.name = "Напиши, как к тебе обращаться";
    if (digits(F.phone.value).length !== 11) errs.phone = "Нужен номер из 11 цифр, например +7 900 123-45-67";
    if (!$("#addr").hidden && F.address.value.trim().length < 6) errs.address = "Укажи адрес полностью: город, улица, дом";
    ["name", "phone", "address"].forEach(k => setErr(k, errs[k] || ""));
    return Object.keys(errs);
  }
  /* ошибка пропадает, как только поле исправили */
  ["name", "phone", "address"].forEach(k => F[k].addEventListener("blur", () => { if (F[k].getAttribute("aria-invalid") === "true") check(); }));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const bad = check();
    if (bad.length) { $("#form-err").textContent = "Проверь отмеченные поля"; F[bad[0]].focus(); return; }
    $("#form-err").textContent = "";
    const btn = $("#send");
    btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Отправляем…';
    const { d, paid } = total(), name = F.name.value.trim(), online = F.pay.value === "online";
    const no = "M40-" + String(Date.now()).slice(-5);
    setTimeout(() => {
      cart.set([]);
      $("#page-h").textContent = "Заказ принят";
      document.title = "Заказ принят — MINUS 40";
      $(".page-top .sec-lead").remove();
      box.innerHTML = `<div class="done">
        <p class="small">Заказ ${no}</p>
        <p class="done-h">${esc(name)}, спасибо!</p>
        <p class="sec-lead">${online ? `Сумма ${rub(paid)}. В&nbsp;настоящем магазине здесь открылась бы оплата картой или&nbsp;СБП.` : `К&nbsp;оплате при получении ${rub(paid)}.`}
        ${d.id === "pickup" ? "Вещи ждут тебя в&nbsp;шоуруме сегодня после 15:00." : d.id === "courier" ? "Позвоним в&nbsp;течение 15&nbsp;минут и&nbsp;договоримся о&nbsp;времени курьера." : "Позвоним и&nbsp;пришлём трек-номер СДЭК."}</p>
        <p class="done-demo">Это демо: заказ никуда не&nbsp;отправлен, деньги не&nbsp;списаны.</p>
        <div class="done-btns"><a class="btn" href="m40-catalog.html">Вернуться в&nbsp;каталог</a><a class="btn btn-line" href="index.html">На главную</a></div>
      </div>`;
      scrollTo({ top: 0 });
    }, 1100);
  });
})();
