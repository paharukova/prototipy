(function () {
  var D = window.BOOST;
  var byId = {}; D.items.forEach(function (it) { byId[it.id] = it; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rub = function (n) { return n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽'; };
  // неразрывные пробелы: после коротких слов и перед последним словом
  var nb = function (t) { return t.replace(/(^|\s)([а-яёa-z]{1,2})\s/gi, '$1$2 ').replace(/\s(\S{1,5})$/, ' $1'); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Примерочная ================= */
  // Готовые фото образов на модели (PNG без фона): положите файл в img/looks/ — и при этом
  // сочетании вместо рисунка покажется фото. Ключ: верх|низ|обувь (id вещей из data.js).
  var LOOK_PHOTOS = {
    'hoodie-represent|jeans-b2|nb-9060': 'img/looks/look-1.png',
    'hoodie-fog|pants-mm|timberland-6': 'img/looks/look-2.png',
    'long-army|pants-nike|af1-mid': 'img/looks/look-3.png',
    'hoodie-represent|pants-mm|af1-mid': 'img/looks/look-4.png'
  };
  var fitItems = D.items.filter(function (it) { return it.look; });
  var outfit = { top: null, bottom: null, shoes: null };   // id вещей
  var sizes = {};                                          // id -> размер
  var tries = 0, giftShown = false, curCat = 'top';
  var fig = $('#figure'), fx = $('#fx'), bubble = $('#bubble');
  var PHRASES = ['Огонь!', 'Сидит идеально', 'Беру!', 'Вот это образ', 'Стильно!', 'Заценили?'];

  function lookKeys() {
    return {
      top: outfit.top ? byId[outfit.top].look : 'base',
      bottom: outfit.bottom ? byId[outfit.bottom].look : 'base',
      shoes: outfit.shoes ? byId[outfit.shoes].look : 'base'
    };
  }
  fig.innerHTML = Figure.svg(lookKeys());

  function renderRack() {
    var list = fitItems.filter(function (it) { return it.cat === curCat; });
    $('#rack').innerHTML = list.map(function (it) {
      var on = outfit[it.cat] === it.id;
      return '<button type="button" class="hanger' + (on ? ' is-on' : '') + '" data-id="' + it.id + '" aria-pressed="' + on + '">' +
        '<span class="hanger__img"><img src="img/items/' + it.id + '.jpg" alt="" loading="lazy"></span>' +
        '<span class="hanger__name">' + nb(it.name) + '</span>' +
        '<span class="hanger__price">' + rub(it.price) + '</span>' +
        (on ? '<span class="hanger__on">надето</span>' : '') + '</button>';
    }).join('');
  }

  function renderOutfit() {
    var sum = 0, html = '';
    ['top', 'bottom', 'shoes'].forEach(function (c) {
      var it = outfit[c] && byId[outfit[c]];
      if (!it) { html += '<li class="slot slot--empty"><span class="slot__cat">' + D.cats[c] + '</span><span>не выбрано</span></li>'; return; }
      sum += it.price;
      if (!sizes[it.id]) sizes[it.id] = it.sizes[Math.min(2, it.sizes.length - 1)];
      html += '<li class="slot"><img src="img/items/' + it.id + '.jpg" alt="">' +
        '<span class="slot__info"><span class="slot__cat">' + D.cats[c] + '</span><b>' + it.name + '</b><span>' + rub(it.price) + '</span></span>' +
        '<label class="slot__size"><span class="sr">Размер</span><select data-size="' + it.id + '">' +
        it.sizes.map(function (s) { return '<option' + (sizes[it.id] === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></label></li>';
    });
    $('#outfit').innerHTML = html;
    $('#outfitSum').innerHTML = rub(sum);
    var full = outfit.top && outfit.bottom && outfit.shoes;
    $('#orderLook').hidden = !giftShown;
    $('#orderLook').textContent = full ? 'Заказать весь образ' : 'Заказать выбранное';
  }

  function burst() {
    if (reduce) return;
    var bits = ['❤', '✦', '❤', '✧', '❤', '✦', '♥'];
    for (var i = 0; i < 9; i++) {
      var s = document.createElement('span');
      s.className = 'spark' + (i % 3 === 0 ? ' spark--star' : '');
      s.textContent = bits[i % bits.length];
      s.style.left = (30 + Math.random() * 40) + '%';
      s.style.top = (18 + Math.random() * 30) + '%';
      s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      s.style.setProperty('--d', (0.9 + Math.random() * 0.7) + 's');
      s.style.fontSize = (14 + Math.random() * 16) + 'px';
      fx.appendChild(s);
      setTimeout((function (el) { return function () { el.remove(); }; })(s), 1800);
    }
  }

  var bubbleT;
  function say(t) {
    bubble.textContent = t;
    bubble.classList.remove('is-on'); void bubble.offsetWidth; bubble.classList.add('is-on');
    clearTimeout(bubbleT); bubbleT = setTimeout(function () { bubble.classList.remove('is-on'); }, 1700);
  }

  function updatePhoto() {
    var key = [outfit.top, outfit.bottom, outfit.shoes].join('|');
    var src = LOOK_PHOTOS[key], ph = $('#lookPhoto');
    var stage = $('#stage');
    ph.classList.remove('is-on'); stage.classList.remove('has-photo');
    if (!src) return;
    var img = new Image();
    img.onload = function () {
      if ([outfit.top, outfit.bottom, outfit.shoes].join('|') !== key) return;
      ph.src = src; ph.classList.add('is-on'); stage.classList.add('has-photo');
      ph.classList.remove('is-jump'); void ph.offsetWidth; ph.classList.add('is-jump');
    };
    img.src = src;
  }

  function wear(id) {
    var it = byId[id];
    if (outfit[it.cat] === id) return;
    outfit[it.cat] = id;
    var layer = $('[data-layer="' + it.cat + '"]', fig);
    layer.innerHTML = Figure.layer(it.cat, it.look);
    var svg = $('svg', fig);
    layer.classList.remove('is-new'); svg.classList.remove('is-jump', 'is-happy');
    void layer.getBBox();
    layer.classList.add('is-new'); svg.classList.add('is-jump', 'is-happy');
    clearTimeout(wear.t); wear.t = setTimeout(function () { svg.classList.remove('is-happy'); }, 1500);
    burst();
    say(PHRASES[tries % PHRASES.length]);
    tries++;
    var left = 3 - tries;
    if (left > 0) $('#tries').innerHTML = 'Ещё ' + left + '&nbsp;' + (left === 1 ? 'вещь' : 'вещи') + '&nbsp;— и&nbsp;откроется подарок';
    else if (!giftShown) {
      giftShown = true;
      $('#tries').textContent = 'Подарок открыт!';
      var g = $('#gift'); g.hidden = false; g.classList.add('is-pop');
      setTimeout(burst, 250);
    }
    renderRack(); renderOutfit(); updatePhoto();
  }

  $('#rack').addEventListener('click', function (e) {
    var b = e.target.closest('.hanger'); if (b) wear(b.dataset.id);
  });
  $$('.rack__tab').forEach(function (t) {
    t.addEventListener('click', function () {
      curCat = t.dataset.cat;
      $$('.rack__tab').forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      renderRack();
    });
  });
  $('#outfit').addEventListener('change', function (e) {
    var s = e.target.closest('[data-size]'); if (s) sizes[s.dataset.size] = s.value;
  });
  $('#orderLook').addEventListener('click', function () {
    ['top', 'bottom', 'shoes'].forEach(function (c) { if (outfit[c]) addToCart(outfit[c], sizes[outfit[c]], true); });
    if (giftShown) cart.promo = true;
    openCart();
  });
  // кнопка «Примерить» в каталоге
  function tryOn(id) {
    var it = byId[id];
    curCat = it.cat;
    $$('.rack__tab').forEach(function (x) { var on = x.dataset.cat === curCat; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    $('#primerochnaya').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { wear(id); }, reduce ? 0 : 450);
  }

  renderRack(); renderOutfit();

  /* ================= Каталог ================= */
  var filt = 'all', sizeF = '';
  function renderGrid() {
    var list = D.items.filter(function (it) {
      if (filt === 'warm' && !it.warm) return false;
      if (filt !== 'all' && filt !== 'warm' && it.cat !== filt) return false;
      if (sizeF && it.sizes.indexOf(sizeF) < 0) return false;
      return true;
    });
    $('#grid').innerHTML = list.length ? list.map(function (it) {
      return '<article class="card">' +
        '<div class="card__img tilt"><img src="img/items/' + it.id + '.jpg" alt="' + it.name + '" loading="lazy">' +
        '<span class="card__tag">' + it.tag + '</span></div>' +
        '<div class="card__body"><h3>' + nb(it.name) + '</h3><p class="card__note">' + nb(it.note) + '</p>' +
        '<p class="card__sizes">' + it.sizes[0] + '–' + it.sizes[it.sizes.length - 1] + '</p>' +
        '<div class="card__row"><b class="card__price">' + rub(it.price) + '</b>' +
        '<span class="card__stock">в наличии</span></div>' +
        '<div class="card__btns">' +
        (it.look ? '<button class="btn btn--ghost btn--sm" data-try="' + it.id + '">Примерить</button>' : '') +
        '<button class="btn btn--dark btn--sm" data-add="' + it.id + '">В корзину</button></div></div></article>';
    }).join('') : '<p class="empty">Такого размера в выборке нет. Спросите менеджера: возможно, он уже едет.</p>';
    bindTilt();
  }
  $('#catChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    filt = c.dataset.f;
    $$('.chip', $('#catChips')).forEach(function (x) { x.classList.toggle('is-on', x === c); });
    renderGrid();
  });
  $('#sizeFilter').addEventListener('change', function () { sizeF = this.value; renderGrid(); });
  $('#grid').addEventListener('click', function (e) {
    var t = e.target.closest('[data-try]'); if (t) return tryOn(t.dataset.try);
    var a = e.target.closest('[data-add]'); if (a) { var it = byId[a.dataset.add]; addToCart(it.id, it.sizes[Math.min(2, it.sizes.length - 1)]); }
  });
  renderGrid();

  /* ================= Корзина ================= */
  var cart = { lines: [], promo: false, step: 'list' };
  function addToCart(id, size, silent) {
    var ex = cart.lines.filter(function (l) { return l.id === id && l.size === size; })[0];
    if (!ex) cart.lines.push({ id: id, size: size });
    cart.step = 'list';
    updCount();
    if (!silent) toast(byId[id].name + ' — в корзине');
  }
  function updCount() { $$('[data-cart-count]').forEach(function (n) { n.textContent = cart.lines.length; }); }
  function total() { return cart.lines.reduce(function (s, l) { return s + byId[l.id].price; }, 0) - (cart.promo && cart.lines.length ? 500 : 0); }

  function renderCart() {
    var b = $('#cartBody');
    if (cart.step === 'done') {
      b.innerHTML = '<div class="done"><p class="done__big">Заказ принят!</p><p>Менеджер напишет вам в&nbsp;Telegram или позвонит, чтобы подтвердить размер и&nbsp;доставку.</p>' +
        '<p class="done__demo">Это прототип: заказ никуда не&nbsp;отправлен.</p><button class="btn btn--dark" data-close-cart>Хорошо</button></div>';
      return;
    }
    if (!cart.lines.length) { b.innerHTML = '<p class="empty">Пока пусто. Загляните в&nbsp;примерочную&nbsp;— соберите образ.</p>'; return; }
    var lines = cart.lines.map(function (l, i) {
      var it = byId[l.id];
      return '<li class="cl"><img src="img/items/' + it.id + '.jpg" alt=""><span><b>' + it.name + '</b><small>Размер ' + l.size + '</small></span>' +
        '<span class="cl__p">' + rub(it.price) + '</span><button class="x x--sm" data-del="' + i + '" aria-label="Убрать">×</button></li>';
    }).join('');
    var promo = cart.promo ? '<p class="cl__promo">Промокод БУСТОБРАЗ: −500&nbsp;₽ <small>(для примера)</small></p>' : '';
    if (cart.step === 'list') {
      b.innerHTML = '<ul class="cl-list">' + lines + '</ul>' + promo +
        '<div class="cl__sum"><span>Итого</span><b>' + rub(total()) + '</b></div>' +
        '<button class="btn btn--grad btn--wide" data-step="form">Оформить</button>';
    } else {
      b.innerHTML = '<ul class="cl-list cl-list--mini">' + lines + '</ul>' + promo +
        '<div class="cl__sum"><span>Итого</span><b>' + rub(total()) + '</b></div>' +
        '<form class="form" id="orderForm" novalidate>' +
        '<label>Имя<input name="name" autocomplete="name" required></label>' +
        '<label>Телефон или ник в&nbsp;Telegram<input name="phone" autocomplete="tel" required></label>' +
        '<fieldset><legend>Как получить</legend>' +
        '<label class="radio"><input type="radio" name="get" value="dz" checked> Забрать: Дзержинского, 8</label>' +
        '<label class="radio"><input type="radio" name="get" value="cum"> Забрать: ЦУМ, 3&nbsp;этаж, бутик 40</label>' +
        '<label class="radio"><input type="radio" name="get" value="city"> Доставка по&nbsp;Кемерову</label>' +
        '<label class="radio"><input type="radio" name="get" value="rf"> Доставка по&nbsp;России</label></fieldset>' +
        '<p class="form__err" id="formErr" hidden>Заполните имя и&nbsp;телефон</p>' +
        '<button class="btn btn--grad btn--wide" type="submit">Отправить заказ</button>' +
        '<p class="form__small">Нажимая кнопку, вы&nbsp;соглашаетесь на&nbsp;обработку персональных данных.</p></form>';
    }
  }
  function openCart() { renderCart(); $('#drawer').classList.add('is-open'); $('#drawer').setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); }
  function closeCart() { $('#drawer').classList.remove('is-open'); $('#drawer').setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); if (cart.step === 'done') { cart.step = 'list'; } }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-cart]')) openCart();
    else if (e.target.closest('[data-close-cart]')) closeCart();
    var del = e.target.closest('[data-del]');
    if (del) { cart.lines.splice(+del.dataset.del, 1); updCount(); renderCart(); }
    var st = e.target.closest('[data-step]');
    if (st) { cart.step = st.dataset.step; renderCart(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'orderForm') return;
    e.preventDefault();
    var f = e.target;
    if (!f.name.value.trim() || !f.phone.value.trim()) { $('#formErr').hidden = false; return; }
    cart.lines = []; cart.promo = false; cart.step = 'done'; updCount(); renderCart();
  });

  var toastT;
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('is-on'); }, 1800); }

  /* ================= Объёмные карточки ================= */
  function bindTilt() {
    if (reduce || !window.matchMedia('(hover: hover)').matches) return;
    $$('.tilt').forEach(function (el) {
      if (el.dataset.tb) return; el.dataset.tb = 1;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(0) + '%');
        el.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(0) + '%');
        el.classList.add('is-tilt');
      });
      el.addEventListener('mouseleave', function () { el.classList.remove('is-tilt'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }
  bindTilt();

  /* ================= Открыто сейчас ================= */
  (function () {
    var now = new Date(), h = now.getUTCHours() + 7, m = now.getUTCMinutes(); // Кемерово, UTC+7
    h = (h + 24) % 24;
    var mins = h * 60 + m, open = mins >= 660 && mins < 1140;
    $$('[data-open]').forEach(function (el) {
      el.textContent = open ? 'Сейчас открыто' : 'Сейчас закрыто, откроемся в 11:00';
      el.classList.toggle('is-closed', !open);
    });
  })();
})();
