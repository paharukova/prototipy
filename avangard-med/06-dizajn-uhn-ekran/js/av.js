/* «Авангард-Мед», дизайн по референсу: меню, шапка при прокрутке, появление блоков, подбор справки. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* Страницы, которые уже есть в этом дизайне. Остальные ссылки ведут на основной дизайн 03 */
  var HERE = ["index.html", "spravki.html", "spravka-dlya-voditelej.html"];
  function url(u) { var page = u.split("#")[0]; return HERE.indexOf(page) >= 0 || /^(#|tel:|https?:)/.test(u) ? u : "../03-dizajn-v2/" + u; }

  /* Меню на телефоне */
  var burger = $(".burger"), menu = $(".mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });
  }

  /* Подсказка для того, что появится позже */
  var toast = document.createElement("div");
  toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
  var tt;
  $$("[data-soon]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); toast.textContent = a.getAttribute("data-soon"); toast.classList.add("show");
      clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 2800);
    });
  });

  /* Шапка и кнопка «наверх» */
  var head = $(".site-head"), up = $(".up");
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (head) head.classList.toggle("is-scrolled", y > 40);
    /* Вариант 4б: листаем вниз — шапка уезжает, чтобы блок был виден целиком; листаем вверх — возвращается */
    if (head && Math.abs(y - lastY) > 6) { head.classList.toggle("is-hidden", y > lastY && y > 200); lastY = y; }
    if (up) up.classList.toggle("show", y > 900);
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Блоки мягко появляются при прокрутке */
  var items = $$(".rv");
  if ("IntersectionObserver" in window && location.search.indexOf("vse") < 0) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("in"); });

  /* Подбор справки в 3 шага (логика та же, что в дизайне 03) */
  var pb = $("[data-podbor]"), pbd = document.getElementById("pb-data");
  if (pb && pbd) (function () {
    var D = JSON.parse(pbd.textContent), goal = null;
    var panes = $$(".pb-pane", pb), bar = $$(".pb-bar li", pb);
    function go(n) {
      panes.forEach(function (p) { p.classList.toggle("on", +p.getAttribute("data-step") === n); });
      bar.forEach(function (li, i) { li.classList.toggle("on", i < n); });
      var f = $(".pb-pane.on button, .pb-pane.on a", pb); if (f && n > 1) f.focus({ preventScroll: true });
    }
    function list(a) { return "<ul>" + a.map(function (x) { return "<li>" + D.check + "<span>" + x + "</span></li>"; }).join("") + "</ul>"; }
    function result(id) {
      var s = D.svc[id];
      $("[data-pb-res]", pb).innerHTML =
        '<div class="pb-res"><div class="pb-res-head"><span class="pb-ic">' + s.icon + "</span><div><small>" + s.sit + "</small><h3>" + s.name + '</h3></div><div class="pb-price">' + s.price + (s.note ? "<small>" + s.note + "</small>" : "") + "</div></div>" +
        '<div class="pb-cols"><div><p class="pb-l">Что входит</p>' + (s.inc.length ? list(s.inc) : "<p>" + D.need.replace("полный список документов", "что входит") + "</p>") + "</div>" +
        '<div><p class="pb-l">Взять с собой</p>' + list(s.bring) + '<p class="pb-n">' + (s.ask || D.need) + "</p></div>" +
        '<div><p class="pb-l">На руках</p><p>' + s.result + '</p><p class="pb-l">Когда</p><p>Пн–пт, врачи с 8:00 до 12:00. Без записи.</p></div></div>' +
        '<div class="btns"><a class="btn btn-blue" href="' + url(s.url + "#marshrut") + '">Подробнее и маршрут ' + D.arr + '</a><a class="btn btn-line" href="' + D.tel + '">' + D.phone + "Позвонить</a></div></div>";
      go(3);
    }
    pb.addEventListener("click", function (e) {
      var o = e.target.closest("[data-goal]"), sub = e.target.closest("[data-svc]"), back = e.target.closest("[data-pb-back]");
      if (o) {
        goal = o.getAttribute("data-goal");
        var g = D.goals[goal];
        if (goal === "org") {
          $("[data-pb-res]", pb).innerHTML = '<div class="pb-res"><div class="pb-res-head"><span class="pb-ic">' + D.factory + '</span><div><small>Я от организации</small><h3>Медосмотры сотрудников по договору</h3></div></div><p>Периодические и предварительные медосмотры сотрудников по договору, в центре на Кузнецком или с выездом врачей на предприятие.</p><div class="btns"><a class="btn btn-blue" href="' + url("organizaciyam.html") + '">Для организаций ' + D.arr + '</a><a class="btn btn-line" href="' + D.tel + '">' + D.phone + "Позвонить</a></div></div>";
          go(3); return;
        }
        if (g.ids.length === 1) { result(g.ids[0]); return; }
        $("[data-pb-q]", pb).textContent = g.label + ": что именно?";
        $("[data-pb-sub]", pb).innerHTML = g.ids.map(function (id) { var s = D.svc[id]; return '<button type="button" class="pb-opt" data-svc="' + id + '">' + s.icon + "<span>" + s.sit + "<small>" + s.name + "</small></span></button>"; }).join("");
        go(2); return;
      }
      if (sub) { result(sub.getAttribute("data-svc")); return; }
      if (back) { var cur = +$(".pb-pane.on", pb).getAttribute("data-step"); go(cur === 3 && goal && D.goals[goal].ids.length > 1 ? 2 : 1); }
    });
  })();
})();
