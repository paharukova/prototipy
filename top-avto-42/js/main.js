/* Топ Авто 42: схема автомобиля, подбор марки, отзывы, запись, режим работы */
(function () {
  var T = window.typo || function (s) { return s; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* только пробелы у знаков препинания, слова автора не меняем */
  function clean(x) { return x.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').replace(/\s+([,.!?])/g, '$1').replace(/,(?=[А-Яа-яA-Za-z])/g, ', ').replace(/\s{2,}/g, ' '); }

  /* ---------- данные: всё из отзывов и карточки 2ГИС, источники в facts.md ---------- */
  var SPOTS = {
    engine: { title: 'Двигатель и ТО', does: 'Диагностика и ТО, замена масла, ремонт бензиновых двигателей, капитальный ремонт ДВС.',
      q: 'Уже 7 лет обслуживаю свои автомобили здесь, ребята знают свое дело! С любой проблемой в авто разбираются быстро и за разумные деньги!', who: 'Андрей С.', date: '19 октября 2024' },
    align: { title: 'Развал-схождение и шины', does: 'Развал-схождение, шиномонтаж.',
      q: 'Делали развал схождения на BMW , быстро , оперативно , машина едет прямее некуда ! Предупредили о неисправности развального болта, показали, там же заказали…', who: 'Иль П.', date: '10 ноября 2026' },
    chassis: { title: 'Ходовая и подвеска', does: 'Ремонт ходовой части и пневмоподвески.',
      q: 'Первый раз посетил этот сервис, с проблемой подвески, по факту рассказали, что не так и что нужно. Они же заказали и в течение двух часов проблема была устранена…', who: 'Антонио Ф.', date: '20 июля 2023' },
    gearbox: { title: 'Коробка передач', does: 'Компьютерная диагностика автомобилей.',
      q: 'Отличный автосервис, приехала про диагностировать коробку передач, в итоге ребята много чего по мимо коробки починили, с большим объёмом работы справились в короткие сроки, спасибо!', who: 'Алеся Ф.', date: '6 августа 2026',
      need: 'Знаем эту работу из отзыва. Подтвердите, что берёте ремонт коробок.' },
    ac: { title: 'Кондиционер', does: 'Поиск неисправности и ремонт.',
      q: 'Ездила по разным сервисам не могли найти проблему почему не работает кондиционер в авто, приехала к ребятам все быстро нашли и исправили цены адекватные ,так же провели бесплатную диагностику ходовки', who: 'Полина S.', date: '30 июля 2026',
      need: 'Знаем эту работу из отзыва. Подтвердите, что берёте кондиционеры.' },
    shaft: { title: 'Карданный вал', does: 'Ремонт карданных валов.',
      q: 'Балансировал карданы на ниве, всё отлично, вибрация ушла, балансируют прямо при тебе, всё чётко!', who: 'Андрей', date: '5 декабря 2024' },
    exhaust: { title: 'Выхлопная система', does: 'Ремонт выхлопных систем, тюнинг выхлопной системы.',
      need: 'Пример работы или фото: покажем здесь до и после.' }
  };
  var BRANDS = ['Haval', 'Chery', 'Geely', 'Changan', 'JAC', 'Exeed', 'Omoda', 'Jetour', 'Tenet', 'Dongfeng', 'FAW', 'BYD', 'Другая марка'];
  var REVS = [
    { t: 'Ездила по разным сервисам не могли найти проблему почему не работает кондиционер в авто, приехала к ребятам все быстро нашли и исправили цены адекватные ,так же провели бесплатную диагностику ходовки', n: 'Полина S.', d: '30 июля 2026', hl: 1 },
    { t: 'Делали развал схождения на BMW , быстро , оперативно , машина едет прямее некуда ! Предупредили о неисправности развального болта , показали , там же заказали , при замене старый обломало , молодцы ребята , глаз алмаз !', n: 'Иль П.', d: '10 ноября 2026' },
    { t: 'Отличный автосервис,приехала про диагностировать коробку передач, в итоге ребята много чего по мимо коробки починили,с большим объёмом работы справились в короткие сроки, спасибо!', n: 'Алеся Ф.', d: '6 августа 2026' },
    { t: 'был недавно, мастера с большим опытом работы, делают всё на качество, цены приемнемые и скорость работы на уровне, особенно советую посещать это место владельцам JDM, от мелкого до глабального ремонта, ребята решат любую задачу под ваш бюджет в крачайшие сроки!', n: 'Евгений', d: '10 августа 2026' },
    { t: 'Уже 7 лет обслуживаю свои автомобили здесь , ребята знают свое дело ! С любой проблемой в авто разбираются быстро и за разумные деньги !', n: 'Андрей С.', d: '19 октября 2024', hl: 1 },
    { t: 'Заехали, показали авто, парни загнали на подъёмник, затем открыли капот и т д. Весь ужас, который творился в машине, оперативно заменили. Проверили, вся работа выполнена качественно. На будущее посоветовали как и что нужно будет сделать. Специалисты на все вопросы дали ответы.', n: 'Ноябрь 47', d: '30 января 2025' },
    { t: 'Перестали работать форсунки омывателя , не смотря на позднее время прихода , сделали , за это большое спасибо 🙂 Так же есть комфортная клиентская зона , где можно зарядить телефон и попить горячие напитки ))', n: 'Ольга К.', d: '13 марта 2025' },
    { t: 'Отличный сервис, все рассказали и показали. Очень благодарен механикам которые смотрели мою машину, если бы не они, то купил бы убитую машину', n: 'Александр С.', d: '4 августа 2023' }
  ];

  /* ---------- схема автомобиля ---------- */
  var panel = $('#panel'), spots = $$('.spot'), cur = null;
  function showSpot(k, first) {
    var s = SPOTS[k]; if (!s) return;
    cur = k;
    spots.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); });
    var html = '<h2>' + T(esc(s.title)) + '</h2><p class="does">' + T(esc(s.does)) + '</p>';
    if (s.q) html += '<blockquote>«' + T(esc(clean(s.q))) + '»<cite><b>' + esc(s.who) + '</b> · ' + esc(s.date) + ' · отзыв в 2ГИС</cite></blockquote>';
    if (s.need) html += '<div class="need-dark"><span class="need">Нужно от вас</span>' + T(esc(s.need)) + '</div>';
    html += '<div class="go"><button class="btn lime small" data-book data-what="' + esc(s.title) + '">Записаться: ' + T(esc(s.title.toLowerCase())) + '</button></div>';
    if (first) { panel.innerHTML = html; return; }
    panel.classList.add('swap');
    setTimeout(function () { panel.innerHTML = html; panel.classList.remove('swap'); }, 170);
  }
  spots.forEach(function (b) { b.addEventListener('click', function () { $('.car').classList.add('touched'); showSpot(b.dataset.k); }); });
  showSpot('ac', true);

  /* ---------- подбор марки ---------- */
  var chips = $('#chips'), result = $('#result');
  chips.innerHTML = BRANDS.map(function (b) { return '<button class="chip" aria-pressed="false" data-b="' + esc(b) + '">' + esc(b) + '</button>'; }).join('') +
    '<p class="note">Список марок для примера, уточним у вас.</p>';
  function renderResult(b) {
    var other = (b === 'Другая марка');
    var h = other ? 'Другая марка? Спросите нас' : esc(b) + ': приезжайте на ТО или диагностику';
    var p = other ? 'Позвоните или напишите, ответим, возьмёмся ли.' : 'Назовите модель и пробег, и мастер подскажет, что нужно сделать и сколько это стоит.';
    result.innerHTML = '<h3>' + T(h) + '</h3><p>' + T(p) + '</p><ul><li><i class="ti ti-check"></i>ТО и замена масла</li><li><i class="ti ti-check"></i>Компьютерная диагностика</li><li><i class="ti ti-check"></i>Ходовая часть и развал-схождение</li></ul>' +
      '<div class="btn-wrap"><button class="btn lime" data-book data-car="' + (other ? '' : esc(b)) + '">' + (other ? 'Спросить про мою машину' : 'Записаться на ' + esc(b)) + '</button></div>';
  }
  result.innerHTML = '<h3>Выберите марку</h3><p>Покажем, как записаться на ТО или диагностику, и что вас ждёт.</p><div class="btn-wrap"><button class="btn lime" data-book>Записаться без выбора</button></div>';
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    $$('.chip', chips).forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
    renderResult(b.dataset.b);
  });

  /* ---------- отзывы ---------- */
  $('#revs').innerHTML = REVS.map(function (r) {
    return '<article class="rev card' + (r.hl ? ' hl' : '') + '"><span class="stars" aria-label="5 из 5">★★★★★</span><p style="margin-top:10px">' + T(esc(clean(r.t))) + '</p><footer><b>' + esc(r.n) + '</b><span>' + esc(r.d) + ', 2ГИС</span></footer></article>';
  }).join('');

  /* ---------- режим работы: ежедневно 09:00–20:00, Кемерово UTC+7 ---------- */
  function openState() {
    var h = 12, m = 0;
    try {
      var parts = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Novosibirsk', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      parts.forEach(function (p) { if (p.type === 'hour') h = +p.value % 24; if (p.type === 'minute') m = +p.value; });
    } catch (e) { }
    var t = h * 60 + m;
    return t >= 540 && t < 1200 ? { open: true, text: 'Открыто сейчас, до 20:00' } : { open: false, text: 'Сейчас закрыто, откроемся в 09:00' };
  }
  var st = openState();
  $$('[data-open]').forEach(function (n) { n.textContent = st.text; if (st.open) n.classList.add('is-open'); });
  $$('[data-open2]').forEach(function (n) { n.textContent = st.text; });

  /* ---------- окно записи ---------- */
  var dlg = $('#book'), form = $('form', dlg), fName = $('#f-name'), fTel = $('#f-tel'), fCar = $('#f-car'), fWhat = $('#f-what'), fOk = $('#f-ok');
  function openBook(what, car) {
    $('#book-form').style.display = ''; $('#book-ok').classList.remove('show');
    form.reset(); $$('.fld.bad', dlg).forEach(function (f) { f.classList.remove('bad'); });
    if (car) fCar.value = car;
    if (what) fWhat.value = what;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(function () { fName.focus(); }, 60);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book]');
    if (b) { e.preventDefault(); openBook(b.dataset.what || '', b.dataset.car || ''); return; }
    if (e.target.closest('[data-close]')) { dlg.close(); return; }
    if (e.target === dlg) dlg.close();
  });
  fTel.addEventListener('input', function () { fTel.value = fTel.value.replace(/[^\d+()\-\s]/g, ''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okName = fName.value.trim().length > 1, okTel = fTel.value.replace(/\D/g, '').length >= 10, okAgree = fOk.checked;
    fName.parentNode.classList.toggle('bad', !okName);
    fTel.parentNode.classList.toggle('bad', !okTel);
    $('#ok-err').classList.toggle('bad', !okAgree);
    if (!(okName && okTel && okAgree)) { (!okName ? fName : !okTel ? fTel : fOk).focus(); return; }
    $('#book-form').style.display = 'none'; $('#book-ok').classList.add('show');
  });

  /* ---------- меню на телефоне ---------- */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });

  /* ---------- cookie ---------- */
  var ck = $('#cookie'), seen = false;
  try { seen = localStorage.getItem('ta42-cookie'); } catch (e) { }
  if (!seen) setTimeout(function () { ck.classList.add('show'); }, 1200);
  ck.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cookie]'); if (!b) return;
    try { localStorage.setItem('ta42-cookie', b.dataset.cookie); } catch (er) { }
    ck.classList.remove('show');
  });

  /* ---------- появление при прокрутке ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (n) { io.observe(n); });
  } else { rv.forEach(function (n) { n.classList.add('in'); }); }
})();
