/* =========================================================
   MINUS 40 — общий файл магазина для всех страниц
   Здесь: настройки магазина, ТОВАРЫ, корзина, шапка, сообщения.
   Поменять цену, остатки или фото — только в этом файле.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- настройки магазина ---------- */
  const STORE = {
    name: "MINUS 40",
    city: "Кемерово",
    address: "ул. Весенняя, 5, 2 этаж",
    hours: "каждый день, 11:00–21:00",
    phone: "+7 900 000-00-00",
    freeFrom: 10000,                 // бесплатная доставка от этой суммы, ₽
    drop: 12,                        // номер текущего дропа
    delivery: [
      { id: "pickup",  title: "Забрать в шоуруме",    note: "Сегодня после 15:00, примерка на месте", price: 0 },
      { id: "courier", title: "Курьер по Кемерово",   note: "В день заказа, примерка при курьере",    price: 300 },
      { id: "cdek",    title: "СДЭК по России",       note: "От 2 дней, до пункта выдачи",            price: 490 }
    ]
  };

  const SIZES = ["S", "M", "L", "XL", "XXL"];

  /* разделы каталога */
  const TYPES = {
    puhovik: "Пуховики",
    parka: "Парки",
    dublenka: "Дублёнки",
    kurtka: "Куртки и бомберы"
  };

  /* =========================================================
     ТОВАРЫ
     warm  — до какого мороза держит (по ней работает фильтр «Твоя зима»)
     stock — сколько осталось каждого размера (0 или нет размера — нет в наличии)
     old   — старая цена, если вещь на скидке
     cut   — фото куртки без человека (на стене студии)
     frozen — вещь следующего дропа, пока «во льду», купить нельзя
     photo: null — фото ещё не готово, вещь на сайте не показывается
     ========================================================= */
  const PRODUCTS = [
    /* Порядок здесь = порядок в каталоге (4 в ряд). Вещи расставлены так,
       чтобы похожие парни на фото не стояли рядом. «Во льду» — всегда в конце. */
    {
      id: "sever", name: "Пуховик «Север»", type: "puhovik", price: 13900,
      color: "Оранжевый", meta: "Оранжевый · капюшон на кнопках", warm: -30,
      photo: "img/catalog/sever-oranzhevyj.jpg?v=3",
      alt: "Парень в ярко-оранжевом пуховике с капюшоном поверх чёрного худи",
      stock: { M: 1, XL: 1 }, hit: { sold: 3, of: 5 },
      about: "Хит дропа: яркий пуховик, который видно в любой метели. Плотный нейлон не промокает в мокрый снег, капюшон снимается.",
      fit: "Прямой, до середины бедра. Обычная посадка: берёшь свой размер.",
      fabric: "Верх — плотный нейлон с водоотталкивающей пропиткой. Утеплитель — 90% пух, 10% перо. Манжеты на резинке."
    },
    {
      id: "bajkal", name: "Пуховик «Байкал»", type: "puhovik", price: 13900, isNew: true,
      color: "Синий", meta: "Ярко-синий · высокий капюшон", warm: -35,
      photo: "img/catalog/puhovik-bajkal-katalog.jpg", alt: "Парень в ярко-синем пуховике-парке с затяжкой на талии на серой стене студии",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Ярко-синий, как байкальский лёд. Высокий капюшон закрывает голову целиком, воротник поднимается до носа.",
      fit: "Свободный, до середины бедра. Обычная посадка: бери свой размер.",
      fabric: "Верх — плотный нейлон, не продувается. Утеплитель — 90% пух, 10% перо."
    },
    {
      id: "shahta", name: "Пуховик «Шахта»", type: "puhovik", price: 13490, isNew: true,
      color: "Чёрный", meta: "Чёрный · оверсайз, капюшон", warm: -30,
      photo: "img/catalog/puhovik-shahta-katalog.jpg", alt: "Парень в чёрном объёмном пуховике с капюшоном на серой стене студии",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Большой чёрный пуховик, в котором не страшен ни ветер, ни мороз. Широкие стёганые секции, капюшон прячется в воротник.",
      fit: "Оверсайз, до бедра. Плечи спущены, рукава с запасом. Бери свой размер.",
      fabric: "Верх — матовый нейлон. Утеплитель — 90% пух, 10% перо. Манжеты на резинке, два кармана на молнии."
    },
    {
      id: "shafran", name: "Пуховик «Шафран»", type: "puhovik", price: 12490, isNew: true,
      color: "Жёлтый", meta: "Жёлтый · затяжка на талии", warm: -30,
      photo: "img/catalog/puhovik-shafran-katalog.jpg", alt: "Парень в жёлтом пуховике с коралловой подкладкой капюшона на серой стене студии",
      stock: { L: 1, XL: 1 },
      about: "Жёлтый пуховик, который видно издалека. Затяжка на талии меняет силуэт: можно носить свободно, можно собрать.",
      fit: "Свободный, до бедра. Под него помещается толстый свитер.",
      fabric: "Верх — матовый нейлон. Утеплитель — синтепух 300 г/м². Капюшон с затяжкой."
    },
    {
      id: "gorod", name: "Пуховик «Город»", type: "puhovik", price: 12490, isNew: true,
      color: "Чёрный", meta: "Чёрный · оверсайз, воротник-стойка", warm: -25,
      photo: "img/catalog/puhovik-chernyj.jpg?v=3", alt: "Парень в чёрном объёмном пуховике и кепке, руки скрещены",
      stock: { S: 1, M: 1, L: 1 },
      about: "Объёмный пуховик свободного кроя: под него влезает толстое худи. Высокий воротник-стойка закрывает шею от ветра.",
      fit: "Оверсайз, до середины бедра. Если ты между размерами — бери меньший.",
      fabric: "Верх — матовый нейлон. Утеплитель — 80% пух, 20% перо. Внутренний карман на молнии."
    },
    {
      id: "polyarka", name: "Пуховик «Полярка»", type: "puhovik", price: 9990, isNew: true,
      color: "Тёмно-синий", meta: "Тёмно-синий · лёгкий, поверх худи", warm: -20,
      photo: "img/catalog/puhovik-polyarka-katalog.jpg", alt: "Парень в тёмно-синем стёганом пуховике поверх красного худи на серой стене студии",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Лёгкий стёганый пуховик на каждый день. Тонкие секции, не сковывает движения, легко сворачивается в рюкзак.",
      fit: "Прямой, до бедра. Под него помещается худи, бери свой размер.",
      fabric: "Верх — нейлон с мягким блеском. Утеплитель — 90% пух, 10% перо. Воротник-стойка, два кармана на молнии."
    },
    {
      id: "tajga", name: "Парка «Тайга»", type: "parka", price: 14900, isNew: true,
      color: "Хаки", meta: "Хаки · мех на капюшоне", warm: -30,
      photo: "img/catalog/parka-haki.jpg", alt: "Парень в длинной парке цвета хаки с мехом на капюшоне",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Длинная парка ниже бедра: можно полчаса ждать автобус и не замёрзнуть. Мех на капюшоне отстёгивается.",
      fit: "Удлинённая, прямой крой. Под неё помещается свитер.",
      fabric: "Верх — хлопок с нейлоном, не продувается. Утеплитель — синтепух 300 г/м². Мех искусственный."
    },
    {
      id: "trassa", name: "Пуховик «Трасса»", type: "puhovik", price: 11490, isNew: true,
      color: "Молочный", meta: "Молочный · полоса по рукаву", warm: -25,
      photo: "img/catalog/puhovik-trassa-katalog.jpg", alt: "Парень в молочном пуховике с тёмно-синей полосой по рукаву на серой стене студии",
      stock: { S: 1, M: 1, L: 1 },
      about: "Короткий пуховик в спортивном стиле: тёмная полоса идёт от воротника по всему рукаву. Носится с джинсами и с карго.",
      fit: "Прямой, до пояса. Свободный, под него помещается худи.",
      fabric: "Верх — нейлон с лёгким блеском. Утеплитель — синтепух 250 г/м². Высокий воротник-стойка."
    },
    {
      id: "aviator", name: "Дублёнка «Авиатор»", type: "dublenka", price: 18900,
      color: "Коричневая замша", meta: "Замша · овчина на воротнике", warm: -35,
      photo: "img/catalog/dublenka.jpg", alt: "Парень в коричневой дублёнке с белым меховым воротником",
      stock: { L: 1 },
      about: "Классическая лётная дублёнка: тяжёлая, тёплая и на много зим. Широкий воротник из овчины поднимается до ушей.",
      fit: "Чуть приталенная, до бедра. Размер L подойдёт на 48–50.",
      fabric: "Натуральная замша, внутри овчина. Чистка только в химчистке."
    },
    {
      id: "noch", name: "Пуховик «Ночь»", type: "puhovik", price: 10900,
      color: "Тёмно-синий", meta: "Тёмно-синий · матовый", warm: -25,
      photo: "img/catalog/puhovik-sinij.jpg", alt: "Светловолосый парень в тёмно-синем пуховике с воротником-стойкой",
      stock: { S: 1, M: 1, L: 1 },
      about: "Спокойный тёмно-синий пуховик на каждый день: в офис, в универ, на выходные за город.",
      fit: "Прямой, до середины бедра. Берёшь свой размер.",
      fabric: "Верх — матовый нейлон. Утеплитель — 70% пух, 30% перо."
    },
    {
      id: "vyuga", name: "Пуховик «Вьюга»", type: "puhovik", price: 16900,
      color: "Чёрный", meta: "Чёрный · длинный, до колена", warm: -40,
      photo: "img/catalog/puhovik-dlinnyj.jpg?v=3", alt: "Парень в длинном чёрном пуховике ниже колена с капюшоном",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Самый тёплый пуховик дропа: закрывает колени, капюшон глубокий. Для тех, кто ходит пешком в −40.",
      fit: "Прямой, ниже колена. Берёшь свой размер, под него влезает свитер.",
      fabric: "Верх — матовый нейлон. Утеплитель — 90% пух, 10% перо. Двусторонняя молния: удобно садиться в машину."
    },
    {
      id: "pesok", name: "Пуховик «Песок»", type: "puhovik", price: 11900,
      color: "Бежевый", meta: "Бежевый · капюшон, два кармана", warm: -20,
      photo: "img/catalog/puhovik-bezhevyj.jpg?v=3", alt: "Светловолосый парень в длинном бежевом пуховике нараспашку",
      stock: { M: 1, L: 1 },
      about: "Светлый пуховик для тех, кому надоел чёрный. Хорош с джинсами и белыми кроссовками.",
      fit: "Прямой, свободный. Берёшь свой размер.",
      fabric: "Верх — нейлон с пропиткой от грязи. Утеплитель — био-пух."
    },
    {
      id: "plombir", name: "Пуховик «Пломбир»", type: "puhovik", price: 12900,
      color: "Молочный", meta: "Молочный · высокий воротник", warm: -25,
      photo: "img/catalog/puhovik-molochnyj.jpg?v=3", alt: "Рыжий парень в коротком объёмном пуховике молочного цвета",
      stock: { M: 1, L: 1 },
      about: "Светлый объёмный пуховик: хорошо смотрится с чёрными брюками и на фото в снегу.",
      fit: "Укороченный, объёмный. Если ты между размерами — бери меньший.",
      fabric: "Верх — нейлон с пропиткой от грязи. Утеплитель — 80% пух, 20% перо."
    },
    {
      id: "brusnika", name: "Пуховик «Брусника»", type: "puhovik", price: 13490,
      color: "Бордовый", meta: "Бордовый · мех на капюшоне", warm: -30,
      photo: "img/catalog/puhovik-bordo.jpg?v=3", alt: "Парень в бордовом пуховике до бедра с мехом на капюшоне",
      stock: { S: 1, M: 1, L: 1 },
      about: "Глубокий бордовый цвет вместо привычного чёрного. Мех на капюшоне отстёгивается.",
      fit: "Прямой, до середины бедра. Берёшь свой размер.",
      fabric: "Верх — матовый нейлон. Утеплитель — 90% пух, 10% перо. Мех искусственный."
    },
    {
      id: "sloj", name: "Жилет «Слой»", type: "kurtka", price: 6490,
      color: "Графит", meta: "Графит · под куртку или поверх худи", warm: -10,
      photo: "img/catalog/zhilet.jpg?v=3", alt: "Светловолосый парень в графитовом пуховом жилете поверх серого худи",
      stock: { S: 1, M: 1, L: 1 },
      about: "Пуховый жилет на межсезонье: поверх худи в октябре, под парку в январе.",
      fit: "Прямой, до бедра. Берёшь свой размер.",
      fabric: "Верх — нейлон. Утеплитель — 80% пух, 20% перо. Воротник-стойка."
    },
    {
      id: "lesorub", name: "Куртка-рубашка «Лесоруб»", type: "kurtka", price: 4490, old: 7490, sale: true,
      color: "Серая клетка", meta: "Серая клетка · шерсть", warm: 0,
      photo: "img/catalog/kurtka-kletka.jpg?v=2", alt: "Парень в утеплённой куртке-рубашке в серо-чёрную клетку",
      stock: { S: 1, M: 1, L: 1 },
      about: "Тёплая рубашка-куртка из шерсти: поверх футболки осенью или под пуховик зимой.",
      fit: "Свободная, можно носить нараспашку.",
      fabric: "60% шерсть, 40% полиэстер. Подкладка стёганая."
    },
    {
      id: "veter", name: "Анорак «Ветер»", type: "kurtka", price: 7900,
      color: "Серо-голубой", meta: "Серо-голубой · через голову, на кулиске", warm: -15,
      photo: "img/catalog/anorak.jpg?v=3", alt: "Темноволосый парень в серо-голубом утеплённом анораке с капюшоном",
      stock: { M: 1, L: 1 },
      about: "Анорак из мембраны: не продувается и не промокает. Надевается через голову, большой карман на животе.",
      fit: "Свободный, до бедра. Низ и капюшон затягиваются кулиской.",
      fabric: "Мембрана 10 000 мм, тонкий утеплитель 100 г/м²."
    },
    {
      id: "pilot", name: "Бомбер «Пилот»", type: "kurtka", price: 5340, old: 8900, sale: true,
      color: "Чёрный", meta: "Чёрный · на осень и весну", warm: -5,
      photo: "img/catalog/bomber.jpg?v=3", alt: "Бородатый парень в чёрном бомбере поверх красной футболки",
      stock: { M: 1, L: 1, XL: 1 },
      about: "Бомбер на межсезонье. Зимой полежит в шкафу, а в апреле будешь рад, что забрал его за полцены.",
      fit: "Укороченный, на резинке по низу.",
      fabric: "Верх — нейлон, тонкий утеплитель 80 г/м²."
    },
    /* ----- следующий дроп: пока во льду ----- */
    {
      id: "tuman", name: "Пуховик «Туман»", type: "puhovik", price: 13490, frozen: true,
      color: "Серый", meta: "Серый · высокий капюшон", warm: -35,
      photo: "img/catalog/puhovik-tuman.jpg?v=3", alt: "Вещь следующего дропа, пока подо льдом"
    },
    {
      id: "ugol", name: "Пуховик «Уголь»", type: "puhovik", price: 13900, frozen: true,
      color: "Чёрный глянец", meta: "Чёрный глянец", warm: -30,
      photo: "img/kurtka-muzhskaya.webp", cut: true, alt: "Вещь следующего дропа, пока подо льдом"
    }

  ];

  /* ---------- мелкие помощники ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rub = n => n.toLocaleString("ru-RU").replace(/\s/g, "&nbsp;") + "&nbsp;₽";
  const deg = n => (n < 0 ? "−" + Math.abs(n) : n) + "°";
  const shown = PRODUCTS.filter(p => p.photo);                  // вещи, у которых уже есть фото
  const byId = id => PRODUCTS.find(p => p.id === id);
  const left = p => SIZES.reduce((a, s) => a + ((p.stock || {})[s] || 0), 0);

  /* метка на фото: «−40%», «1 шт.», «Новинка» */
  function badge(p) {
    if (p.frozen) return '<span class="badge">Дроп 13</span>';
    if (p.old) return `<span class="badge badge-hot">−${Math.round((1 - p.price / p.old) * 100)}%</span>`;
    const n = left(p);
    if (n === 0) return '<span class="badge">Разобрали</span>';
    if (n <= 2) return `<span class="badge badge-hot">${n === 1 ? "1&nbsp;шт." : "Осталось " + n}</span>`;
    if (p.isNew) return '<span class="badge">Новинка</span>';
    return "";
  }

  /* шкала мороза: 0° … −40°, закрашено до того, сколько держит вещь */
  function frostbar(p, big) {
    const pct = Math.min(100, Math.abs(p.warm) / 40 * 100);
    return `<div class="frostbar${big ? " frostbar-big" : ""}" title="Держит до ${deg(p.warm)}">
      <span class="frostbar-line"><i style="--p:${pct}%"></i></span>
      <span class="frostbar-txt">до&nbsp;${deg(p.warm)}</span>
    </div>`;
  }

  const priceHtml = p => (p.old ? `<s>${rub(p.old)}</s> ` : "") + rub(p.price);

  /* карточка товара в сетке (такая же, как на главной) */
  function card(p, i = 0) {
    const href = p.frozen ? "concept3.html#next" : `m40-product.html?id=${p.id}`;
    const ratio = p.w && p.h ? `width="${p.w}" height="${p.h}"` : 'width="1086" height="1448"';
    const sizes = p.frozen
      ? '<p class="card-frozen-note">Разморозим в&nbsp;пятницу в&nbsp;12:00</p>'
      : `<div class="card-sizes" data-quick="${p.id}" aria-label="Быстро добавить в корзину, размер">
          ${SIZES.filter(s => s in (p.stock || {})).map(s =>
            `<button type="button" ${p.stock[s] ? "" : 'disabled title="Нет в наличии"'}>${s}</button>`).join("")}
        </div>`;
    /* вещь следующего дропа: фото во льду (лёд рисует js/ice.js, в каталоге его можно разбить) */
    const photo = p.frozen
      ? `<div class="card-photo" aria-label="Следующий дроп, вещь пока во льду">
        <img src="${p.photo}" ${ratio} alt="${esc(p.alt || p.name)}" loading="lazy">${badge(p)}
        <canvas aria-hidden="true"></canvas>
        <span class="frozen-cap">Заморожена до&nbsp;пятницы</span>
      </div>`
      : `<a class="card-photo" href="${href}">
        <img src="${p.photo}" ${ratio} alt="${esc(p.alt || p.name)}" loading="lazy">${badge(p)}
      </a>`;
    return `<li class="card reveal${p.frozen ? " card-frozen" : ""}${p.cut ? " card-cut" : ""}" style="--i:${i % 3}"${p.frozen ? ` data-id="${p.id}"` : ""}>
      ${photo}
      <div class="card-head"><h3 class="card-name"><a href="${href}">${p.frozen ? "Вещь дропа 13" : esc(p.name)}</a></h3><p class="card-price">${p.frozen ? "скоро" : priceHtml(p)}</p></div>
      <p class="card-meta">${esc(p.meta)}</p>
      ${p.frozen ? "" : frostbar(p)}
      ${sizes}
    </li>`;
  }

  /* =========================================================
     КОРЗИНА — хранится в браузере покупателя
     ========================================================= */
  const KEY = "minus40-cart";
  const cart = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    set(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} paintCount(true); },
    add(id, size) {
      const p = byId(id); if (!p || !p.stock) return false;
      const max = p.stock[size] || 0, items = cart.get();
      const row = items.find(i => i.id === id && i.size === size);
      if (row) { if (row.qty >= max) return "max"; row.qty++; }
      else { if (!max) return false; items.push({ id, size, qty: 1 }); }
      cart.set(items);
      return true;
    },
    qty(id, size, q) {
      const items = cart.get(), p = byId(id), row = items.find(i => i.id === id && i.size === size);
      if (!row || !p) return;
      row.qty = Math.max(1, Math.min((p.stock || {})[size] || 1, q));
      cart.set(items);
    },
    remove(id, size) { cart.set(cart.get().filter(i => !(i.id === id && i.size === size))); },
    lines() { return cart.get().map(i => ({ ...i, p: byId(i.id) })).filter(i => i.p && !i.p.frozen); },
    count() { return cart.lines().reduce((a, i) => a + i.qty, 0); },
    sum() { return cart.lines().reduce((a, i) => a + i.qty * i.p.price, 0); }
  };

  /* счётчик в шапке */
  function paintCount(bump) {
    const el = $("#cart-count"); if (!el) return;
    el.textContent = cart.count();
    if (bump) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  }

  /* сообщение внизу экрана */
  let tt;
  function toast(html, ms = 3400) {
    const t = $("#toast"); if (!t) return;
    t.innerHTML = html; t.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms);
  }

  /* положить в корзину и показать сообщение */
  function addAndSay(id, size) {
    const p = byId(id), res = cart.add(id, size);
    if (res === "max") return toast(`${esc(p.name)}, ${size}: больше этого размера нет, всё уже у&nbsp;тебя в&nbsp;корзине.`), false;
    if (!res) return toast("Этого размера уже нет."), false;
    toast(`<b>${esc(p.name)}</b>, размер ${size} — в&nbsp;корзине. <a class="toast-link" href="m40-cart.html">Открыть корзину</a>`);
    return true;
  }

  /* быстрые размеры под карточкой: нажал — вещь в корзине */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-quick] button");
    if (!b || b.disabled) return;
    const id = b.closest("[data-quick]").dataset.quick;
    if (!byId(id)) return;   // на главной у старых кнопок data-quick без id — их обслуживает concept2.js
    if (addAndSay(id, b.textContent.trim())) {
      b.classList.add("added");
      setTimeout(() => b.classList.remove("added"), 900);
    }
  });

  /* ---------- меню на телефоне ---------- */
  function menu() {
    const btn = $(".menu-btn"), top = $("#site-top");
    if (!btn || !top) return;
    const panel = document.createElement("nav");
    panel.className = "mnav"; panel.id = "mnav"; panel.hidden = true;
    panel.setAttribute("aria-label", "Меню");
    panel.innerHTML = `
      <a href="concept3.html">Главная</a>
      <a href="m40-catalog.html">Каталог</a>
      <a href="m40-catalog.html?sale=1">Сейл −40%</a>
      <a href="concept3.html#next">Следующий дроп</a>
      <a href="concept3.html#showroom">Шоурум</a>
      <a href="m40-cart.html">Корзина</a>`;
    top.after(panel);
    btn.setAttribute("aria-controls", "mnav");
    btn.setAttribute("aria-expanded", "false");
    const set = open => {
      panel.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      document.documentElement.classList.toggle("mnav-open", open);
    };
    btn.addEventListener("click", () => set(panel.hidden));
    panel.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  }

  /* ---------- появление блоков при прокрутке ---------- */
  function reveal(scope = document) {
    const els = $$(".reveal:not(.seen)", scope);
    if (!("IntersectionObserver" in window)) return els.forEach(el => el.classList.add("seen"));
    const io = new IntersectionObserver(en => en.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add("seen"); io.unobserve(x.target); }
    }), { threshold: .12 });
    els.forEach(el => io.observe(el));
  }

  window.M40 = { STORE, SIZES, TYPES, PRODUCTS, shown, byId, left, $, $$, esc, rub, deg, badge, frostbar, priceHtml, card, cart, toast, addAndSay, paintCount, reveal };

  paintCount(false);
  addEventListener("storage", () => paintCount(false));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", menu); else menu();
})();
