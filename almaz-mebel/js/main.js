/* Алмаз мебель — интерактив прототипа */
document.documentElement.classList.add('js');
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var T = window.typo || function (s) { return s; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽'; };
  var q = new URLSearchParams(location.search);

  /* меню на телефоне */
  var burger = $('.burger'), nav = $('.nav');
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });

  /* открыто сейчас: Пн–Пт 10–19, Сб–Вс 10–17 (время Кемерово, UTC+7) */
  function openNow() {
    var now = new Date(Date.now() + (7 * 60 + new Date().getTimezoneOffset()) * 60000);
    var d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    var close = (d === 0 || d === 6) ? 17 : 19;
    return { open: h >= 10 && h < close, close: close };
  }
  $$('[data-open]').forEach(function (el) {
    var s = openNow();
    el.innerHTML = s.open
      ? '<span class="open-dot"></span>Открыто до ' + s.close + ':00'
      : '<span class="open-dot off"></span>Откроемся в 10:00';
  });

  /* появление при прокрутке */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  /* ---------- калькулятор (ставки для примера) ---------- */
  var RATES = { // ₽ за погонный метр: эконом / стандарт / премиум
    kuhnya:  { name: 'Кухня',       r: [35000, 55000, 85000], min: 1.5, max: 6, def: 3 },
    kupe:    { name: 'Шкаф-купе',   r: [22000, 32000, 48000], min: 1,   max: 5, def: 2.4 },
    garder:  { name: 'Гардеробная', r: [18000, 28000, 42000], min: 1,   max: 6, def: 2.5 },
    prihozh: { name: 'Прихожая',    r: [25000, 38000, 55000], min: 1,   max: 4, def: 1.8 }
  };
  var CLS = ['Эконом', 'Стандарт', 'Премиум'];
  var calc = $('#calc');
  if (calc) {
    var st = { t: 'kuhnya', c: 1, len: 3 };
    var range = $('#len', calc), lenV = $('#lenV', calc);
    function setRange() {
      var R = RATES[st.t]; range.min = R.min; range.max = R.max; range.step = 0.1;
      if (st.len < R.min || st.len > R.max) st.len = R.def;
      range.value = st.len;
    }
    function draw() {
      var R = RATES[st.t], base = R.r[st.c] * st.len;
      var lo = base * 0.85, hi = base * 1.15;
      lenV.textContent = st.len.toFixed(1).replace('.', ',') + ' м';
      $('#sum').textContent = money(Math.round(lo / 1000) * 1000) + ' — ' + money(Math.round(hi / 1000) * 1000);
      $('#first').textContent = money(Math.round(base * 0.5 / 100) * 100);
      $('#month').textContent = money(Math.round(base * 0.5 / 6 / 100) * 100);
      $('#what').textContent = R.name + ', ' + CLS[st.c].toLowerCase() + ', ' + st.len.toFixed(1).replace('.', ',') + ' м';
    }
    $$('[data-t]', calc).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-t]', calc).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); st.t = b.dataset.t; st.len = RATES[st.t].def; setRange(); draw();
      });
    });
    $$('[data-c]', calc).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-c]', calc).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); st.c = +b.dataset.c; draw();
      });
    });
    range.addEventListener('input', function () { st.len = +range.value; draw(); });
    $('#toForm').addEventListener('click', function () {
      var m = $('#f-msg'); if (m) m.value = 'Расчёт на сайте: ' + $('#what').textContent + ', ориентир ' + $('#sum').textContent + '. Хочу точный расчёт после замера.';
      var s = $('#f-type'); if (s) s.value = RATES[st.t].name;
    });
    setRange(); draw();
  }

  /* ---------- работы на главной: фильтр ---------- */
  var works = $('#works');
  if (works && window.WORKS) {
    var pick = ['ostrov', 'sk-zerkalo', 'k-glyanec', 'k-svet', 'gard', 'k-klassika', 'prih-kozha', 'k-bezh', 'sk-uzor', 'gost', 'k-belaya', 'det', 'sk-ugol', 'vann'];
    works.innerHTML = pick.map(function (id) {
      var w = WORKS.filter(function (x) { return x.id === id; })[0]; if (!w) return '';
      var cls = id === 'ostrov' ? 'big' : (w.size === 'tall' ? 'tall' : '');
      return '<a class="work ' + cls + '" data-cat="' + w.cat + '" href="item.html?id=' + w.id + '">' +
        '<img src="' + w.img + '" alt="' + esc(w.title) + '" loading="lazy">' +
        '<div class="cap"><span>' + esc(T(w.title)) + '</span><i class="ti ti-arrow-up-right"></i></div></a>';
    }).join('');
    $$('#workFilter .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#workFilter .chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var c = b.dataset.f;
        $$('.work', works).forEach(function (w) { w.hidden = !(c === 'all' || w.dataset.cat === c); });
      });
    });
  }

  /* ---------- отзывы ---------- */
  var revs = $('#revs');
  if (revs && window.REVIEWS) {
    revs.innerHTML = REVIEWS.map(function (r) {
      var ini = r.name.split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2);
      return '<article class="card rev rv"><span class="tag2">' + esc(r.tag) + '</span><q>' + esc(T(r.text)) + '</q>' +
        '<div class="who"><span class="ini">' + esc(ini) + '</span><div><b>' + esc(r.name) + '</b><small>' + esc(r.date) + ' · 2ГИС</small></div></div></article>';
    }).join('');
    $$('.rev', revs).forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- каталог работ ---------- */
  var grid = $('#grid');
  if (grid && window.WORKS) {
    var cur = q.get('cat') || 'all', text = '', style = 'all';
    var chipsC = $('#catChips'), chipsS = $('#styleChips'), inp = $('#search');
    chipsC.innerHTML = '<button class="chip" data-v="all">Все работы</button>' +
      Object.keys(CATS).map(function (k) { return '<button class="chip" data-v="' + k + '">' + CATS[k].name + '</button>'; }).join('');
    function paint() {
      $$('.chip', chipsC).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === cur); });
      $$('.chip', chipsS).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === style); });
      var list = WORKS.filter(function (w) {
        var hay = (w.title + ' ' + w.color + ' ' + w.style + ' ' + CATS[w.cat].name + ' ' + w.feat.join(' ')).toLowerCase();
        return (cur === 'all' || w.cat === cur) && (style === 'all' || w.style.toLowerCase().indexOf(style) === 0) && (!text || hay.indexOf(text) >= 0);
      });
      $('#count').textContent = list.length;
      grid.innerHTML = list.length ? list.map(function (w) {
        return '<a class="card wcard" href="item.html?id=' + w.id + '"><div class="im"><img src="' + w.img + '" alt="' + esc(w.title) + '" loading="lazy"></div>' +
          '<div class="tx"><span class="t">' + CATS[w.cat].one + ' · ' + esc(w.style) + '</span><h3>' + esc(T(w.title)) + '</h3><p>' + esc(T(w.color)) + '</p></div></a>';
      }).join('') : '<div class="empty card">Ничего не нашлось. Попробуйте другое слово или <a href="index.html#zamer">опишите, что нужно, — посчитаем</a>.</div>';
      var h = $('#catTitle'); if (h) h.textContent = cur === 'all' ? 'Наши работы' : CATS[cur].name;
    }
    chipsC.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { cur = b.dataset.v; paint(); } });
    chipsS.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { style = b.dataset.v; paint(); } });
    inp.addEventListener('input', function () { text = inp.value.trim().toLowerCase(); paint(); });
    paint();
  }

  /* ---------- карточка работы ---------- */
  var item = $('#item');
  if (item && window.WORKS) {
    var w = WORKS.filter(function (x) { return x.id === q.get('id'); })[0] || WORKS[0];
    document.title = w.title + ' — Алмаз мебель, Кемерово';
    $('#crumbCat').textContent = CATS[w.cat].name; $('#crumbCat').href = 'catalog.html?cat=' + w.cat;
    $('#crumbT').textContent = w.title;
    item.innerHTML =
      '<div class="item-photo"><img src="' + w.img + '" alt="' + esc(w.title) + '"></div>' +
      '<div class="card item-info"><span class="kicker">' + CATS[w.cat].one + '</span><h1>' + esc(T(w.title)) + '</h1>' +
      '<ul class="specs"><li><span>Стиль</span><b>' + esc(w.style) + '</b></li><li><span>Цвет и материалы</span><b>' + esc(T(w.color)) + '</b></li>' +
      '<li><span>Срок изготовления</span><b>в среднем 24 дня</b></li><li><span>Гарантия</span><b>1 год</b></li></ul>' +
      '<p style="margin:0 0 8px;font-weight:600">Что в этом проекте</p><ul class="feat">' + w.feat.map(function (f) { return '<li>' + esc(T(f)) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn" style="width:100%" href="index.html#zamer" data-like="' + esc(w.title) + '"><i class="ti ti-ruler-measure"></i>Хочу похожую — на замер</a>' +
      '<p class="demo-line">Сделаем под ваши размеры, цвет и бюджет. Замер бесплатный.</p></div>';
    var like = $('[data-like]');
    like.addEventListener('click', function () { try { sessionStorage.setItem('like', like.dataset.like); } catch (e) {} });
    var more = $('#more');
    if (more) more.innerHTML = WORKS.filter(function (x) { return x.cat === w.cat && x.id !== w.id; }).slice(0, 3).map(function (x) {
      return '<a class="card wcard" href="item.html?id=' + x.id + '"><div class="im"><img src="' + x.img + '" alt="" loading="lazy"></div><div class="tx"><span class="t">' + esc(x.style) + '</span><h3>' + esc(T(x.title)) + '</h3></div></a>';
    }).join('');
  }
  try { var lk = sessionStorage.getItem('like'); if (lk && $('#f-msg')) { $('#f-msg').value = 'Хочу похожую мебель: «' + lk + '»'; sessionStorage.removeItem('like'); } } catch (e) {}

  /* ---------- статья ---------- */
  var art = $('#art');
  if (art && window.ARTICLES) {
    var id = q.get('id') || 'ot-zvonka-do-kuhni', a = ARTICLES[id] || ARTICLES['ot-zvonka-do-kuhni'];
    document.title = a.title + ' — Алмаз мебель';
    $('#artT').textContent = T(a.title); $('#artLead').textContent = T(a.lead);
    $('#artImg').src = a.img; $('#artCap').textContent = a.cap;
    $('#artBody').innerHTML = a.body.map(function (b) { return b[0] === 'h' ? '<h2>' + esc(T(b[1])) + '</h2>' : '<p>' + esc(T(b[1])) + '</p>'; }).join('');
    var other = Object.keys(ARTICLES).filter(function (k) { return k !== id; });
    $('#artMore').innerHTML = other.map(function (k) {
      var o = ARTICLES[k];
      return '<a class="card wcard" href="article.html?id=' + k + '"><div class="im"><img src="' + o.img + '" alt="" loading="lazy"></div><div class="tx"><span class="t">Совет</span><h3>' + esc(T(o.title)) + '</h3></div></a>';
    }).join('');
  }

  /* ---------- форма: согласие, файл, отправка (демо) ---------- */
  $$('form.form-js').forEach(function (f) {
    var box = $('input[name=agree]', f), btn = $('button[type=submit]', f);
    function sync() { btn.disabled = !box.checked; }
    box.addEventListener('change', sync); sync();
    var file = $('input[type=file]', f);
    if (file) file.addEventListener('change', function () {
      $('.file-name', f).textContent = file.files.length ? file.files[0].name : 'Прикрепить эскиз или фото комнаты';
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      f.closest('.form').classList.add('sent');
    });
  });

  /* ---------- cookie ---------- */
  var ck = $('#cookie');
  if (ck) {
    var seen = false; try { seen = localStorage.getItem('almaz-cookie'); } catch (e) {}
    if (!seen) setTimeout(function () { ck.classList.add('show'); }, 900);
    $$('[data-cookie]', ck).forEach(function (b) {
      b.addEventListener('click', function () { try { localStorage.setItem('almaz-cookie', b.dataset.cookie); } catch (e) {} ck.classList.remove('show'); });
    });
  }
})();
