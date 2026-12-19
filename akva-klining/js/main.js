/* Аква клининг: данные и интерактив прототипа.
   Источники: прайс и отзывы — карточка 2ГИС (19.12.2026), работы — посты группы ВК (номер поста указан). */
(function () {
  var T = window.typo || function (s) { return s; };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rub(n) { return n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽'; }

  /* ---------- до / после ---------- */
  var PAIRS = [
    { id: 'matras', tab: 'Матрас', b: 'vk-matras-do', a: 'vk-matras-posle', h: 'Матрас 140×200', p: 'Въевшиеся пятна мочи и полное удаление запаха. Чистили с одной стороны, по просьбе заказчика.', time: '1 ч 50 мин', price: '1 800 ₽', src: 'пост в ВК от 19.01.2026' },
    { id: 'kuhnya', tab: 'Кухня', b: 'kuhnya-do', a: 'kuhnya-posle', h: 'Уборка кухни', p: 'Кухня до и после уборки. Фото от владельца в 2ГИС.', time: '', price: 'от 3 500 ₽', src: 'фото и прайс из 2ГИС' },
    { id: 'komnata', tab: 'Комната', b: 'komnata-do', a: 'komnata-posle', h: 'Уборка комнаты', p: 'Комната до и после уборки. Фото от владельца в 2ГИС.', time: '', price: 'от 160 ₽/м²', src: 'фото и прайс из 2ГИС' },
    { id: 'plita', tab: 'Плита', b: 'plita-do', a: 'plita-posle', h: 'Плита и фартук', p: 'Плита и стеновая панель до и после уборки кухни.', time: '', price: 'входит в уборку кухни', src: 'фото из 2ГИС' },
    { id: 'okno', tab: 'Окно', b: 'okno-do', a: 'okno-posle', h: 'Мытьё окна', p: 'Окно и подоконник до и после мытья.', time: '', price: 'от 500 ₽', src: 'фото и прайс из 2ГИС' },
    { id: 'stulya', tab: 'Стулья', b: 'vk-stulya-do', a: 'vk-stulya-posle', h: '4 кухонных стула', p: 'Въевшиеся следы еды и напитков.', time: '1 ч 45 мин', price: '2 000 ₽', src: 'пост в ВК от 19.01.2026' }
  ];
  var tabs = $('#ba-tabs'), side = $('#ba-side');
  tabs.innerHTML = PAIRS.map(function (p, i) { return '<button class="tab" aria-pressed="' + (i ? 'false' : 'true') + '" data-i="' + i + '">' + esc(p.tab) + '</button>'; }).join('');
  function showPair(i) {
    var p = PAIRS[i];
    $('#ba-b').src = 'img/' + p.b + '.jpg'; $('#ba-b').alt = p.h + ', до';
    $('#ba-a').src = 'img/' + p.a + '.jpg'; $('#ba-a').alt = p.h + ', после';
    side.innerHTML = '<h3>' + T(esc(p.h)) + '</h3><p>' + T(esc(p.p)) + '</p><div class="meta">' +
      (p.time ? '<span><i class="ti ti-clock"></i>' + T(esc(p.time)) + '</span>' : '') +
      '<span><i class="ti ti-receipt-2"></i>' + T(esc(p.price)) + '</span></div>' +
      '<p class="src" style="margin-top:14px">Источник: ' + esc(p.src) + '</p>' +
      '<p style="margin-top:18px"><button class="btn small" data-book data-what="' + esc(p.h) + '">Хочу так же</button></p>';
    var r = $('#ba-main input'); r.value = 50; setBa($('#ba-main'), 50);
    var img = $('#ba-b'), box = $('#ba-main');
    function fit() { if (!img.naturalWidth) return; var k = Math.max(.8, Math.min(2.15, img.naturalWidth / img.naturalHeight)); box.style.aspectRatio = k; box.style.maxWidth = Math.round(560 * k) + 'px'; }
    if (img.complete) fit(); img.onload = fit;
  }
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    $$('.tab', tabs).forEach(function (t) { t.setAttribute('aria-pressed', t === b ? 'true' : 'false'); });
    showPair(+b.dataset.i);
  });
  function setBa(el, v) {
    $('.after', el).style.clipPath = 'inset(0 0 0 ' + v + '%)';
    $('.line', el).style.left = v + '%'; $('.knob', el).style.left = v + '%';
  }
  $$('[data-ba]').forEach(function (el) {
    var r = $('input', el);
    r.addEventListener('input', function () { setBa(el, r.value); });
  });
  showPair(0);

  /* ---------- услуги ---------- */
  var SVC = {
    him: [
      { h: 'Диваны', p: '2-местные, 3-местные, угловые и модульные. Пятна, запахи, следы маркера.', price: 'от 3 000 ₽', img: 'divan-seryj' },
      { h: 'Матрасы', p: 'С одной или двух сторон. Моча, пот, плесень, кровь.', price: 'от 2 000 ₽', img: 'matras' },
      { h: 'Кресла и стулья', p: 'Кухонные стулья, кресла, пуфики, кухонные уголки.', price: 'стул от 400 ₽', img: 'stul-posle' },
      { h: 'Ковры и ковролин', p: 'Чистим у вас дома, везти никуда не нужно. Ищем следы ультрафиолетом.', price: 'от 350 ₽', img: 'stok/pexels-4107278', stock: 1 },
      { h: 'Кожаная мебель', p: 'Только вручную, без пара и щелочи. После чистки консервация кожи.', price: 'кресло от 3 000 ₽', img: 'vk-kozha' },
      { h: 'Угловые диваны', p: 'Пот, жир и пятна по всей поверхности. Сушим оборудованием прямо на месте.', price: 'от 4 000 ₽', img: 'vk-divan-sushka' },
      { h: 'Озонация', p: 'Устраняет неприятные запахи в квартире или помещении.', price: 'от 2 000 ₽', icon: 'ti-wind' },
      { h: 'Сделать по-своему', p: 'Не нашли нужное? Пришлите фото, скажем, возьмёмся ли и сколько это стоит.', price: 'по фото', icon: 'ti-camera' }
    ],
    kl: [
      { h: 'Поддерживающая уборка', p: 'Пыль, полы, кухня и санузел, чтобы дома было чисто каждую неделю.', price: 'от 80 ₽/м²', img: 'stok/pexels-4008518', stock: 1 },
      { h: 'Генеральная уборка', p: 'Вся квартира: шкафы внутри и снаружи, плинтусы, плафоны, двери.', price: 'от 160 ₽/м²', img: 'spalnya' },
      { h: 'После ремонта', p: 'Строительная пыль на всех поверхностях, следы краски и затирки.', price: 'от 200 ₽/м²', img: 'komnata-posle' },
      { h: 'После квартирантов', p: 'Перед сдачей или продажей: кухня, санузел, мебель, запахи.', price: 'от 200 ₽/м²', img: 'kuhnya-chistaya' },
      { h: 'Окна и балкон', p: 'Стёкла без разводов, рамы, подоконники. Балкон целиком.', price: 'окно от 500 ₽', img: 'stok/pexels-4440537', stock: 1 },
      { h: 'Ванная и санузел', p: 'Плитка, сантехника, швы, зеркала, налёт и ржавчина.', price: 'от 2 500 ₽', img: 'stok/pexels-4239129', stock: 1 },
      { h: 'Натяжные потолки', p: 'Моем без разводов, не повреждая полотно.', price: 'от 120 ₽/м²', icon: 'ti-sun-high' },
      { h: 'Кухня целиком', p: 'Фасады, фартук, плита, духовка, вытяжка.', price: 'от 3 500 ₽', img: 'plita-posle' }
    ]
  };
  var svc = $('#svc');
  function renderSvc(dir) {
    svc.innerHTML = SVC[dir].map(function (s) {
      var ph = s.img ? '<img src="img/' + s.img + '.jpg" alt="' + esc(s.h) + '" loading="lazy">' + (s.stock ? '<span class="stock">фото для примера</span>' : '') : '<span class="ico"><i class="ti ' + s.icon + '"></i></span>';
      return '<article class="svc"><div class="ph">' + ph + '</div><div class="bd"><h3>' + T(esc(s.h)) + '</h3><p>' + T(esc(s.p)) + '</p><span class="price">' + T(esc(s.price)) + '</span></div></article>';
    }).join('');
  }
  $$('.switch button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.switch button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderSvc(b.dataset.dir);
    });
  });
  renderSvc('him');

  var PRICE = [
    ['Уборка', [['Поддерживающая', 'от 80 ₽/м²'], ['Генеральная', 'от 160 ₽/м²'], ['После ремонта', 'от 200 ₽/м²'], ['После квартирантов', 'от 200 ₽/м²'], ['Ванная и санузел', 'от 2 500 ₽'], ['Кухня', 'от 3 500 ₽']]],
    ['Мытьё', [['Натяжной потолок', 'от 120 ₽/м²'], ['Окна', 'от 500 ₽'], ['Балкон', 'от 4 500 ₽']]],
    ['Химчистка', [['Стул', 'от 400 ₽'], ['Кресло', 'от 1 500 ₽'], ['Матрас', 'от 2 000 ₽'], ['Диван 2-местный', 'от 3 000 ₽'], ['Кожаное кресло', 'от 3 000 ₽'], ['Диван 3-местный', 'от 3 500 ₽'], ['Угловой диван', 'от 4 000 ₽'], ['Кожаный диван', 'от 6 000 ₽']]],
    ['Ковры и запахи', [['Ковры, ковролин', 'от 350 ₽'], ['Озонация помещения', 'от 2 000 ₽']]]
  ];
  $('#pricelist').innerHTML = PRICE.map(function (g) {
    return '<div><h4>' + esc(g[0]) + '</h4><ul>' + g[1].map(function (r) { return '<li><span>' + T(esc(r[0])) + '</span><b>' + T(esc(r[1])) + '</b></li>'; }).join('') + '</ul></div>';
  }).join('') + '<p class="src" style="grid-column:1/-1">Прайс из карточки 2ГИС, обновлён 30 июля 2026. Ковры: <span class="need">уточнить, цена за м² или за ковёр</span></p>';

  /* ---------- калькулятор ---------- */
  var CALC = [
    ['divan2', 'Диван 2-местный', 3000], ['divan3', 'Диван 3-местный', 3500], ['divanU', 'Угловой диван', 4000],
    ['kreslo', 'Кресло', 1500], ['stul', 'Стул', 400], ['matras', 'Матрас', 2000]
  ];
  var q = {};
  $('#calc-items').innerHTML = CALC.map(function (c) {
    q[c[0]] = 0;
    return '<div class="row"><span class="nm">' + T(esc(c[1])) + '<small>от ' + rub(c[2]) + '</small></span><span class="cnt"><button type="button" data-k="' + c[0] + '" data-d="-1" aria-label="Убрать: ' + esc(c[1]) + '">−</button><output id="q-' + c[0] + '">0</output><button type="button" data-k="' + c[0] + '" data-d="1" aria-label="Добавить: ' + esc(c[1]) + '">+</button></span></div>';
  }).join('');
  var summary = '';
  function calc() {
    var sum = 0, lines = [];
    CALC.forEach(function (c) { if (q[c[0]]) { sum += q[c[0]] * c[2]; lines.push(c[1] + ' × ' + q[c[0]]); } });
    var t = $('#calc-type'), rate = +t.value, m2 = Math.max(0, +$('#calc-m2').value || 0);
    if (rate && m2) { sum += rate * m2; lines.push(t.options[t.selectedIndex].text.split(',')[0] + ' уборка, ' + m2 + ' м²'); }
    $('#calc-sum').textContent = rub(sum);
    $('#calc-list').innerHTML = lines.length ? lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') : '<li>Пока ничего не выбрано</li>';
    summary = lines.length ? lines.join('; ') + '. Примерно от ' + rub(sum) : '';
  }
  $('#calc-items').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]'); if (!b) return;
    var k = b.dataset.k; q[k] = Math.max(0, Math.min(20, q[k] + (+b.dataset.d)));
    $('#q-' + k).textContent = q[k]; calc();
  });
  $('#calc-type').addEventListener('change', calc);
  $('#calc-m2').addEventListener('input', calc);
  calc();

  /* ---------- работы из группы ВК ---------- */
  var WORKS = [
    { img: 'vk-divan-marker', h: 'Диван 2-местный', p: 'Пот и жир, следы маркера, ручки и туши.', time: '2 ч 45 мин', price: '3 500 ₽', post: 9 },
    { img: 'vk-kover', h: 'Ковёр 2,7 × 5,8 м', p: 'Следы и запах собаки. Глазом не видно, нашли под ультрафиолетом.', time: '4 ч', price: '5 000 ₽', post: 19 },
    { img: 'vk-matrasy', h: '2 матраса 90 × 200', p: 'С двух сторон: плесень, грибок, пот, моча. Кондиционирование и сушка.', time: '4 ч 15 мин', price: '4 500 ₽', post: 25 },
    { img: 'vk-divan-sushka', h: 'Диван и кресло-кровать', p: 'Строительная пыль после ремонта. Сушили оборудованием на месте.', time: '3 ч 30 мин', price: '6 000 ₽', post: 40 },
    { img: 'vk-ugolok', h: 'Кухонный уголок', p: 'Пыль после ремонта, кондиционирование и сушка.', time: '1 ч 45 мин', price: '2 500 ₽', post: 47 },
    { img: 'vk-divan-modul', h: 'Модульный диван 3,2 × 2 м', p: 'Загрязнения разного происхождения по всей поверхности.', time: '4 ч 30 мин', price: '4 500 ₽', post: 2 }
  ];
  $('#works').innerHTML = WORKS.map(function (w) {
    return '<article class="work"><div class="ph"><img src="img/' + w.img + '.jpg" alt="' + esc(w.h) + '" loading="lazy"></div><div class="bd"><h3>' + T(esc(w.h)) + '</h3><p>' + T(esc(w.p)) + '</p><div class="meta"><span><i class="ti ti-clock"></i>' + T(esc(w.time)) + '</span><b>' + T(esc(w.price)) + '</b></div></div></article>';
  }).join('');

  /* ---------- отзывы (2ГИС, дословно, имя сокращено) ---------- */
  var REVS = [
    { t: 'Все происходит оперативно, каждый процесс Дмитрий рассказывает и показывает, дает советы как правильно ухаживать в дальнейшем!', n: 'Анна Х.', d: '24.11.2026', w: 'детский матрас' },
    { t: 'Четкие и понятные условия по оказанию услуг (фото, цена и вперед) без всяких непоняток.', n: 'Городской житель', d: '19.09.2026', w: 'кухонный уголок' },
    { t: 'Ковёр старый, ещё советский. Очень сложно найти время, чтобы куда-то самим увезти такую объёмную вещь… а так, мастер сам приехал, привёз кучу оборудования, всё прошло на ура!', n: 'Ксения О.', d: '17.10.2026', w: 'ковёр 2 × 3' },
    { t: 'Подготавливала квартиру к сдаче, кухня как новая, я в полнейшем восторге… очень понравилось, что ребята быстро отвечают на сообщения.', n: 'Валерия Е.', d: '12.10.2026', w: 'уборка квартиры' },
    { t: 'Нужно было срочно удалить неприятные запахи после кошки… Была приятно удивлена оперативностью оказания услуги (в день обращения).', n: 'Светлана Л.', d: '21.09.2026', w: 'диван' },
    { t: 'Крутой сервис всё быстро качественно мастер всё объясняет и рассказывает что к чему цену в течении работы не меняет.', n: 'Ванек М.', d: '26.10.2026', w: 'химчистка' }
  ];
  $('#revs').innerHTML = REVS.map(function (r) {
    return '<article class="rev"><q>' + T(esc(r.t)) + '</q><div class="who"><span><b>' + esc(r.n) + '</b>, ' + esc(r.w) + '</span><span>' + esc(r.d) + '</span></div></article>';
  }).join('');

  /* ---------- открыто сейчас (Кемерово, UTC+7) ---------- */
  function openState() {
    var now = new Date(Date.now() + (7 * 60 + new Date().getTimezoneOffset()) * 60000);
    var d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    var wk = d >= 1 && d <= 5, from = wk ? 420 : 540, to = wk ? 1320 : 1200;
    return { open: m >= from && m < to, txt: m >= from && m < to ? 'Сейчас открыто до ' + (wk ? '22:00' : '20:00') : 'Сейчас закрыто, откроемся в ' + (m < from ? (wk ? '07:00' : '09:00') : 'утром') };
  }
  var st = openState();
  $$('[data-open]').forEach(function (el) { el.textContent = st.open ? 'открыто до ' + (st.txt.slice(-5)) : 'сейчас закрыто'; });
  $$('[data-open2]').forEach(function (el) { el.textContent = st.txt; el.classList.toggle('closed', !st.open); });

  /* ---------- заявка ---------- */
  var dlg = $('#book'), form = $('form', dlg);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book]');
    if (b) {
      dlg.classList.remove('sent'); form.reset(); $('#drop-t').textContent = 'Приложить фото (необязательно)'; $('#drop').classList.remove('has');
      $$('.fld', form).forEach(function (f) { f.classList.remove('bad'); });
      if (b.dataset.what) $('#f-what').value = b.dataset.what;
      if (b.id === 'calc-send' && summary) $('#f-what').value = summary;
      dlg.showModal(); setTimeout(function () { $('#f-name').focus(); }, 50);
    }
    if (e.target.closest('[data-close]')) dlg.close();
  });
  $('#calc-send').setAttribute('data-book', '');
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  $('#f-photo').addEventListener('change', function () {
    var n = this.files.length; $('#drop-t').textContent = n ? 'Фото приложено: ' + n : 'Приложить фото (необязательно)'; $('#drop').classList.toggle('has', !!n);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    var nm = $('#f-name'), tl = $('#f-tel');
    nm.parentNode.classList.toggle('bad', !nm.value.trim()); if (!nm.value.trim()) ok = false;
    var digits = tl.value.replace(/\D/g, ''); var tOk = digits.length >= 10 && digits.length <= 12;
    tl.parentNode.classList.toggle('bad', !tOk); if (!tOk) ok = false;
    var agree = $('#f-ok').checked; $('#ok-err').classList.toggle('bad', !agree); if (!agree) ok = false;
    if (ok) dlg.classList.add('sent');
  });

  /* ---------- меню, cookie, появление ---------- */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
  var ck = $('#cookie');
  try { if (!localStorage.getItem('akva-ck')) ck.classList.add('show'); } catch (e) { ck.classList.add('show'); }
  $$('[data-cookie]').forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem('akva-ck', b.dataset.cookie); } catch (e) {} ck.classList.remove('show'); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .12 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
})();
