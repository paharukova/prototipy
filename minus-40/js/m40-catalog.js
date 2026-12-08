/* =========================================================
   Каталог MINUS 40: фильтр «Твоя зима», разделы, поиск, сортировка
   Выбранные фильтры пишутся в адрес страницы — ссылкой можно поделиться
   ========================================================= */
(function () {
  "use strict";
  const { shown, card, deg, $, $$, reveal, byId, esc, rub, toast } = window.M40;

  const grid = $("#grid"), found = $("#found"), num = $("#found-num"), empty = $("#empty");
  const range = $("#winter"), out = $("#winter-num"), say = $("#winter-say");
  const q = $("#q"), sort = $("#sort");

  /* что сейчас выбрано */
  const url = new URLSearchParams(location.search);
  const st = {
    t: clampT(+url.get("t") || 0),                                    // мороз: 0 … 40
    type: url.get("sale") ? "sale" : (url.get("type") || ""),
    q: url.get("q") || "",
    sort: url.get("sort") || ""
  };
  function clampT(v) { return Math.max(0, Math.min(40, Math.round(Math.abs(v) / 5) * 5)); }

  /* подпись под градусником */
  const SAY = [
    [0,  "Показываем всё: от&nbsp;осенних курток до&nbsp;дублёнок"],
    [5,  "Слякоть и&nbsp;первый снег"],
    [15, "Лёгкий морозец, до&nbsp;метро и&nbsp;обратно"],
    [25, "Обычная зима в&nbsp;городе"],
    [30, "Ждать автобус на&nbsp;остановке"],
    [35, "Крещенские морозы"],
    [40, "Настоящая сибирская зима"]
  ];
  function paintWinter() {
    range.value = st.t;
    range.style.setProperty("--v", (st.t / 40 * 100) + "%");
    out.textContent = st.t ? deg(-st.t) : "любая";
    let text = SAY[0][1];
    SAY.forEach(([from, s]) => { if (st.t >= from) text = s; });
    say.innerHTML = text;
    $$(".winter-marks button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.t === st.t)));
  }

  /* слово «вещь» в нужной форме: 1 вещь, 2 вещи, 5 вещей */
  const word = n => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return "вещь";
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "вещи";
    return "вещей";
  };

  /* сейл — отдельный простой экран: свой заголовок и плашка −40%, без фильтра «Твоя зима»
     (осенние вещи и так на слабый мороз) */
  const CAT = {
    title: $("#page-title").textContent, crumb: $("#crumb").innerHTML, lead: $("#page-lead").innerHTML, doc: document.title
  };
  function paintMode() {
    const sale = st.type === "sale";
    document.body.classList.toggle("is-sale", sale);
    $("#page-title").textContent = sale ? "Сейл" : CAT.title;
    $("#crumb").innerHTML = sale ? '<a href="index.html">Главная</a> / <a href="m40-catalog.html">Каталог</a> / Сейл' : CAT.crumb;
    $("#page-lead").innerHTML = sale ? "Финал осени: забери сейчас за&nbsp;полцены, весной пригодится." : CAT.lead;
    $("#sale-head").hidden = !sale;
    $("#winter-box").hidden = sale;
    document.title = sale ? "Сейл −40% — MINUS 40" : CAT.doc;
    const nc = $("#nav-cat"), ns = $("#nav-sale");
    if (nc && ns) {
      if (sale) { nc.removeAttribute("aria-current"); ns.setAttribute("aria-current", "page"); }
      else { ns.removeAttribute("aria-current"); nc.setAttribute("aria-current", "page"); }
    }
    if (sale) st.t = 0;
  }

  let first = true;
  function render() {
    paintMode();
    const text = st.q.trim().toLowerCase().replace(/ё/g, "е");
    let list = shown.filter(p => {
      if (st.type === "sale" ? !p.sale : st.type && p.type !== st.type) return false;
      if (st.t && p.warm > -st.t) return false;   // держит слабее, чем твоя зима
      if (text) {
        const hay = (p.name + " " + p.meta + " " + p.color).toLowerCase().replace(/ё/g, "е");
        if (!text.split(/\s+/).every(w => hay.includes(w))) return false;
      }
      return true;
    });

    if (st.sort === "warm") list.sort((a, b) => a.warm - b.warm);
    if (st.sort === "cheap") list.sort((a, b) => a.price - b.price);
    if (st.sort === "dear") list.sort((a, b) => b.price - a.price);
    /* вещи следующего дропа всегда в конце */
    list.sort((a, b) => (a.frozen ? 1 : 0) - (b.frozen ? 1 : 0));

    const buy = list.filter(p => !p.frozen).length, ice = list.length - buy;
    num.textContent = buy || "";
    found.innerHTML = buy
      ? `${buy} ${word(buy)}${st.t ? " для&nbsp;" + deg(-st.t) : ""}${ice ? ` <span>+ ${ice} в&nbsp;следующем дропе</span>` : ""}`
      : "";
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    /* плавное появление — только при первом показе, при смене фильтра карточки сразу на месте */
    if (first) { reveal(grid); first = false; }
    else grid.querySelectorAll(".reveal").forEach(el => el.classList.add("seen"));
    iceUp();

    /* адрес страницы = выбранные фильтры */
    const u = new URLSearchParams();
    if (st.type === "sale") u.set("sale", "1"); else if (st.type) u.set("type", st.type);
    if (st.t) u.set("t", st.t);
    if (st.q) u.set("q", st.q);
    if (st.sort) u.set("sort", st.sort);
    history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash);
  }

  /* --- вещи следующего дропа во льду, как на главной ---
     стукни по карточке 3 раза — лёд разобьётся и покажет вещь;
     подглядеть можно только одну, остальные откроем в пятницу */
  let peek = null;                       // id вещи, которую уже открыли
  function showItem(li) {
    const p = byId(li.dataset.id); if (!p) return;
    li.classList.add("open");
    const img = li.querySelector("img"); if (img) img.alt = p.name;
    const head = li.querySelector(".card-head");
    if (head) head.innerHTML = `<h3 class="card-name">${esc(p.name)}</h3><p class="card-price">${rub(p.price)}</p>`;
    const meta = li.querySelector(".card-meta"); if (meta) meta.textContent = p.meta;
    const note = li.querySelector(".card-frozen-note"); if (note) note.innerHTML = "Выйдет в&nbsp;пятницу в&nbsp;12:00";
  }
  function iceUp() {
    const cards = $$(".card-frozen", grid);
    if (!cards.length || !window.IceSheet) return;
    const sheets = [];
    cards.forEach(li => {
      li.classList.add("iced");
      const box = li.querySelector(".card-photo"), cv = li.querySelector("canvas");
      const img = li.querySelector("img"), cap = li.querySelector(".frozen-cap");
      if (li.dataset.id === peek) { cv.hidden = true; showItem(li); return; }   // эту уже открыли
      const sheet = IceSheet(box, cv, {
        photo: img, base: "#505050", taps: 3, freezeMs: 1500, moveCracks: false, ignore: null, locked: !!peek,
        onHit(_, left) { if (cap && left > 0) cap.textContent = left === 1 ? "Ещё разок!" : "Трещит… ещё 2"; },
        onBreak() {
          peek = li.dataset.id;
          li.classList.add("open");
          sheets.forEach(s => { if (s.sheet !== sheet) { s.sheet.lock(true); if (s.cap) s.cap.innerHTML = "Откроем в&nbsp;пятницу"; } });
        },
        onFallen() { showItem(li); },
        onLockedTap() { toast("Одну вещь ты уже подглядел. Остальное откроем в&nbsp;пятницу в&nbsp;12:00."); }
      });
      if (!sheet) { li.classList.toggle("iced", false); return; }   // анимация выключена в системе — просто размытое фото
      if (cap) cap.innerHTML = peek ? "Откроем в&nbsp;пятницу" : "Стукни 3&nbsp;раза";
      sheets.push({ sheet, cap });
      const go = () => sheet.freeze();
      if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go, { once: true });
    });
  }

  /* --- ползунок и подписи под ним --- */
  range.addEventListener("input", () => { st.t = clampT(range.value); paintWinter(); render(); });
  $$(".winter-marks button").forEach(b => b.addEventListener("click", () => {
    st.t = +b.dataset.t; paintWinter(); render();
  }));

  /* --- разделы --- */
  const chips = $$("#chips button");
  const paintChips = () => chips.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.type === st.type)));
  chips.forEach(b => b.addEventListener("click", () => { st.type = b.dataset.type; paintChips(); render(); }));

  /* --- поиск и сортировка --- */
  let qt;
  q.value = st.q;
  q.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => { st.q = q.value; render(); }, 180); });
  sort.value = st.sort;
  sort.addEventListener("change", () => { st.sort = sort.value; render(); });

  /* «Поиск» в шапке — сразу в поле поиска */
  $$("[data-focus-search]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); q.focus({ preventScroll: true });
    q.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  $("#reset").addEventListener("click", () => {
    Object.assign(st, { t: 0, type: "", q: "", sort: "" });
    q.value = ""; sort.value = ""; paintWinter(); paintChips(); render();
  });

  paintWinter(); paintChips(); render();
  if (location.hash === "#q") q.focus();
})();
