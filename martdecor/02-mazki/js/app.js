/* МАРТдекор, вариант «Мазки»: шапка, «прокрашивание» при прокрутке, примерочная, карусель, отзывы, форма-демо. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* шапка: тень и компактность при прокрутке */
  var head = $("#head");
  var onScroll = function () { head.classList.toggle("scrolled", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* меню на телефоне */
  var burger = $(".burger"), nav = $("#nav");
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

  /* мазки прокрашиваются, когда доходят до экрана */
  $$(".sec-head, .facts div, .pro-text, .trust-r, .lead-card, .visit").forEach(function (el) { el.classList.add("rise"); });
  var targets = $$(".paint-in:not(.fit-layer), .rise");
  if (still || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.18 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* примерочная */
  var FIT = [
    { id: "acoustic", name: "Акустические панели", short: "от 8 400 ₽", price: "от 8 400 ₽", unit: "за панель 2750 × 600 мм", text: "Рейки МДФ на войлоке 9 мм: тёплое дерево на стене и тишина в комнате. Монтируются даже поверх старых обоев.", img: "fit-slats", color: "#8a6a50", src: "пост салона, 16 ноября 2024" },
    { id: "gypsum", name: "Гипс-конструктор", short: "от 1 987 ₽", price: "от 1 987 ₽", unit: "за гипсовую 3D-панель", text: "Панели с ровной, вогнутой и фигурной поверхностью: собирайте свой ритм стены и красьте в любой цвет.", img: "fit-panels", color: "#d8cfc2", src: "пост салона, 27 февраля 2025" },
    { id: "panno", name: "Гипсовые панно", short: "под проект", price: "Под проект", unit: "20 панелей 60 × 60 см в одном панно", text: "Скульптурная стена из 20 гипсовых панелей. Можно стыковать по ширине или взять отдельные элементы.", img: "fit-gypsum", color: "#b9a48f", src: "пост салона, 9 декабря 2024" },
    { id: "stone", name: "Гибкий камень", short: "под проект", price: "Под проект", unit: "Decaro Flex Stone · 21 артикул", text: "Повторяет сложные формы и ложится на неподготовленные стены. Приходит под покраску — образцы в салоне уже окрашены.", img: "fit-stone", color: "#9b9186", src: "пост салона, 1 апреля 2026" },
    { id: "wallpaper", name: "Тканевые обои", short: "под проект", price: "Под проект", unit: "Casamance, коллекция Hikari", text: "Французские текстильные обои: сизаль, хлопковый бархат и японская эстетика света.", img: "fit-wallpaper", color: "#b8743f", src: "пост салона, 6 апреля 2026" },
    { id: "moulding", name: "Лепнина", short: "под проект", price: "Под проект", unit: "Rodecor, Orac Decor, Европласт", text: "Карнизы, молдинги и розетки: влагостойкие, простые в установке. На фото — проект Любови Деремовой.", img: "fit-moulding", color: "#8ea98d", src: "пост салона, 25 июня 2024" }
  ];
  var list = $(".fit-list"), stage = $(".fit-stage"), card = $(".fit-card");
  list.innerHTML = FIT.map(function (f, i) {
    return '<li><button type="button" aria-pressed="' + (i === 0) + '" data-i="' + i + '"><span class="dab" style="--c:' + f.color + '"></span><span>' + f.name + "<small>" + f.short + "</small></span></button></li>";
  }).join("");
  stage.innerHTML = FIT.map(function (f, i) {
    return '<div class="fit-layer paint-in' + (i === 0 ? " in" : "") + '" data-dir="x" style="z-index:' + (i === 0 ? 2 : 0) + '"><img src="img/' + f.img + '.jpg" alt="" loading="' + (i === 0 ? "eager" : "lazy") + '"></div>';
  }).join("");
  var layers = $$(".fit-layer", stage), cur = 0, z = 2;
  function fillCard(f) {
    card.innerHTML = "<h3>" + f.name + '</h3><div class="unit">' + f.unit + '</div><div class="pr">' + f.price + "</div><p>" + f.text + '</p><a class="btn btn-wine" href="#zayavka" data-topic="' + f.name + '">Хочу образец <i class="ti ti-arrow-right"></i></a><p class="src">Фото: ' + f.src + "</p>";
  }
  function show(i) {
    if (i === cur) return;
    var L = layers[i];
    L.classList.add("no-anim"); L.classList.remove("in");
    void L.offsetWidth;                       // сбросить положение маски
    L.classList.remove("no-anim");
    L.style.zIndex = ++z;
    requestAnimationFrame(function () { L.classList.add("in"); });
    $$("button", list).forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
    fillCard(FIT[i]); cur = i;
  }
  fillCard(FIT[0]);
  list.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); });
  $$("[data-fit]").forEach(function (a) {
    a.addEventListener("click", function () {
      var k = FIT.findIndex(function (f) { return f.id === a.dataset.fit; });
      if (k > -1) setTimeout(function () { show(k); }, 450);
    });
  });

  /* карусель работ */
  var track = $(".car-track");
  $$(".car-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var step = track.querySelector(".work").offsetWidth + 34;
      track.scrollBy({ left: b.classList.contains("next") ? step : -step, behavior: still ? "auto" : "smooth" });
    });
  });

  /* отзывы (дословно с martdecor.ru) */
  var REV = [
    { name: "Анатолий Лебедь", date: "14 августа 2024", text: "Работал с этим салоном впервые, приобретал гипсовые панели. Все чётко, понятно, в оговорённые сроки и даже раньше…" },
    { name: "Покупатель из Ростова-на-Дону", date: "31 мая 2024", text: "Замечательные специалисты. Индивидуальный подход. Нашли то, что уже давно сняли с производства." },
    { name: "Екатерина А.", date: "13 сентября 2024", text: "Просто огромный выбор! Узнала плюсы и минусы различных материалов, зоны применения. Цены доступные, всё образцы есть…" },
    { name: "Анастасия", date: "22 февраля 2024", text: "Спасибо огромное Martdecor за профессионализм! Я показала дизайн-проект кухни-гостиной, девушки-консультанты быстро подобрали мне…" }
  ];
  var rText = $("#review-text"), rWho = $("#review-who"), dots = $(".review-dots"), ri = 0, timer;
  dots.innerHTML = REV.map(function (r, i) { return '<button type="button" aria-label="Отзыв ' + (i + 1) + '" aria-pressed="' + (i === 0) + '"></button>'; }).join("");
  function rev(i) {
    ri = i;
    rText.style.opacity = 0;
    setTimeout(function () {
      rText.textContent = "«" + REV[i].text + "»";
      rWho.textContent = REV[i].name + " · " + REV[i].date;
      rText.style.opacity = 1;
    }, still ? 0 : 250);
    $$("button", dots).forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  rText.textContent = "«" + REV[0].text + "»"; rWho.textContent = REV[0].name + " · " + REV[0].date;
  dots.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    clearInterval(timer); rev($$("button", dots).indexOf(b));
  });
  if (!still) timer = setInterval(function () { rev((ri + 1) % REV.length); }, 7000);

  /* открыто ли сейчас (время Ростова = Москва, UTC+3) */
  var now = $("#now");
  if (now) {
    var d = new Date(Date.now() + (new Date().getTimezoneOffset() + 180) * 60000);
    var day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    var close = (day === 0 || day === 6) ? 17 : 19;
    now.textContent = (h >= 10 && h < close) ? "сейчас открыто" : "сейчас закрыто";
  }

  /* тема заявки из кнопок + форма в демо-режиме */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-topic]");
    if (a) { var t = $('#zayavka input[name="topic"]'); if (t) t.value = a.dataset.topic; }
  });
  $$(".form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      $$(".field, .check, .btn, .form-note", f).forEach(function (el) { el.hidden = true; el.style.display = "none"; });
      $(".form-ok", f).hidden = false;
    });
  });
})();
