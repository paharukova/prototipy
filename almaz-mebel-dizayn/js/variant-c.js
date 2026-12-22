(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = matchMedia('(max-width:1099px)');

  (function () {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/SCRIPT|STYLE/.test(n.parentNode.nodeName)) continue;
      n.nodeValue = n.nodeValue.replace(/(^|[\s«(])([а-яёА-ЯЁ]{1,2}|для|без|под|при|или|над|пр\.) (?=\S)/g, '$1$2\u00a0')
        .replace(/(\d) (?=(дн|мес|мм|год|м\b|₽))/g, '$1\u00a0');
    }
  })();

  var top = $('#top'), burger = $('.burger');
  function solid() { top.classList.toggle('solid', scrollY > 40); }
  addEventListener('scroll', solid, { passive: true }); solid();
  function menu(o) { top.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  var NAMES = { grafit: 'графит', shalfey: 'шалфей', denim: 'деним', moloko: 'молочный', vishnya: 'вишня' };
  var base = $('.s-base'), next = $('.s-next'), src = $('.stage source');
  var color = 'grafit', job = 0, touched = false;
  function file(c) { return 'img-c/hero-' + c + (narrow.matches ? '-m' : '') + '.webp'; }
  function settle(c) {
    src.srcset = 'img-c/hero-' + c + '-m.webp';
    base.src = 'img-c/hero-' + c + '.webp';
    return base.decode ? base.decode().catch(function () {}) : Promise.resolve();
  }
  function paint(c) {
    var my = ++job;
    next.classList.remove('go');
    next.src = file(c);
    (next.decode ? next.decode().catch(function () {}) : Promise.resolve()).then(function () {
      if (my !== job) return;
      void next.offsetWidth;
      next.classList.add('go');
      setTimeout(function () {
        if (my !== job) return;
        settle(c).then(function () { if (my === job) next.classList.remove('go'); });
      }, calm ? 30 : 1300);
    });
  }
  $('#sw2').innerHTML = $('#sw').innerHTML.replace(/name="c"/g, 'name="c2"');
  function choose(c) {
    if (c === color) return;
    color = c;
    root.dataset.c = c;
    $$('[name=c],[name=c2]').forEach(function (i) { i.checked = i.value === c; });
    paint(c); plan();
    if (window.gem3d) window.gem3d.photo('img-c/hero-' + c + '-m.webp');
  }
  $$('#sw,#sw2').forEach(function (b) {
    b.addEventListener('change', function (e) { touched = true; choose(e.target.value); });
  });
  addEventListener('load', function () {
    Object.keys(NAMES).forEach(function (c) { (new Image()).src = file(c); });
    if (calm) return;
    setTimeout(function () {
      if (touched || scrollY > 200) return;
      choose('shalfey');
      setTimeout(function () { if (!touched) choose('grafit'); }, 3200);
    }, 1900);
  });

  $('.call-btn').addEventListener('click', function () {
    var o = this.getAttribute('aria-expanded') !== 'true';
    this.setAttribute('aria-expanded', o);
    if (o) setTimeout(function () { $('#t1').focus({ preventScroll: true }); }, 350);
  });

  var W = [
    ['k', 'k-seraya', 'Кухня с полкой для вина', 'серый и бордо', 900, 675],
    ['s', 'sk-zerkalo', 'Встроенный шкаф-купе', 'зеркало и бежевое стекло', 960, 1280],
    ['k', 'k-uzkaya', 'Кухня в узком помещении', 'белый глянец', 784, 1400],
    ['g', 'gost', 'Стенка под телевизор', 'белый глянец и дерево', 1400, 1050],
    ['s', 'sk-ugol', 'Угловой шкаф', 'тёмное дерево и молочное стекло', 966, 960],
    ['k', 'k-svet', 'Кухня с подсветкой столешницы', 'светлый верх, тёмный низ', 900, 506],
    ['k', 'hero-grafit-m', 'Кухня с островом', 'графит и дуб', 1072, 945],
    ['p', 'prih-kozha', 'Прихожая с мягкой спинкой', 'тёмно-коричневая', 864, 1152],
    ['k', 'k-glyanec', 'Угловая кухня', 'белый глянец', 900, 675],
    ['s', 'gard', 'Гардеробная', 'тёмное дерево', 960, 1280],
    ['k', 'k-baklazhan', 'Угловая классика', 'баклажан с золотой патиной', 900, 675],
    ['p', 'prih-zerkalo', 'Прихожая со шкафом-купе', 'дерево и зеркало', 1050, 1400],
    ['k', 'k-belaya', 'Прямая кухня', 'белый и светлое дерево', 900, 675],
    ['s', 'sk-ramka', 'Шкаф-купе в нише', 'молочное стекло в тёмной рамке', 750, 1000]
  ];
  var rail = $('#rail'), zoom = $('#zoom'), moved = 0;
  rail.innerHTML = W.map(function (w, i) {
    return '<figure data-cat="' + w[0] + '"><button type="button" data-i="' + i + '" aria-label="Открыть фото: ' + w[2] + '"><img src="img-c/' + w[1] + '.webp" width="' + w[4] + '" height="' + w[5] + '" alt="' + w[2] + ', ' + w[3] + '" loading="lazy" draggable="false"></button><figcaption>' + w[2] + '<small>' + w[3] + '</small></figcaption></figure>';
  }).join('');
  var arrows = $$('.arrows button');
  function edge() {
    arrows[0].disabled = rail.scrollLeft < 8;
    arrows[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  }
  rail.addEventListener('scroll', edge, { passive: true });
  addEventListener('resize', edge); addEventListener('load', edge);
  arrows.forEach(function (b) {
    b.addEventListener('click', function () { rail.scrollBy({ left: b.dataset.d * rail.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); });
  });
  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('button', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    function apply() {
      $$('figure', rail).forEach(function (f) { f.hidden = b.dataset.f !== 'all' && f.dataset.cat !== b.dataset.f; });
      rail.scrollLeft = 0; edge();
    }
    if (calm || !rail.animate) return apply();
    rail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).onfinish = function () {
      apply();
      rail.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
  });
  var sx = null, sl = 0;
  rail.addEventListener('pointerdown', function (e) { moved = 0; if (e.pointerType === 'mouse' && e.button === 0) { sx = e.clientX; sl = rail.scrollLeft; } });
  addEventListener('pointermove', function (e) {
    if (sx === null) return;
    moved = Math.abs(e.clientX - sx);
    if (moved > 5) { rail.classList.add('drag'); rail.scrollLeft = sl - (e.clientX - sx); }
  });
  addEventListener('pointerup', function () { sx = null; rail.classList.remove('drag'); });
  rail.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || moved > 5) return;
    var w = W[b.dataset.i], im = $('img', zoom);
    im.src = 'img-c/' + w[1] + '.webp'; im.alt = w[2];
    $('p', zoom).textContent = w[2] + ', ' + w[3];
    zoom.showModal();
  });
  zoom.addEventListener('click', function (e) { if (e.target.nodeName !== 'IMG') zoom.close(); });

  if (window.gem3d) {
    window.gem3d.photo('img-c/hero-grafit-m.webp');
    $$('#facts li').forEach(function (li, i) {
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') window.gem3d.spin(i < 2 ? -1 : 1); });
    });
  }

  var SHAPES = {
    kuhnya: [['island', 'С островом', 'Кухня с островом', 2.8, 6], ['line', 'Прямая', 'Прямая кухня', 1.8, 6], ['corner', 'Угловая', 'Угловая кухня', 1.8, 6], ['u', 'П-образная', 'П-образная кухня', 2.6, 6]],
    shkaf: [['niche', 'В нише', 'Шкаф-купе в нишу', 1.4, 4.5], ['line', 'Вдоль стены', 'Шкаф-купе вдоль стены', 1.4, 4.5], ['corner', 'Угловой', 'Угловой шкаф-купе', 1.8, 4.5]],
    prihozhaya: [['line', 'Вдоль стены', 'Прихожая вдоль стены', 1.6, 4], ['corner', 'Угловая', 'Угловая прихожая', 1.8, 4], ['niche', 'В нише', 'Прихожая в нишу', 1.6, 4]]
  };
  var TOPS = { dub: ['#c79d72', 'под дуб'], svet: ['#dedad3', 'светлая'], temn: ['#3a3c41', 'тёмная'] };
  var type = 'kuhnya', shape = 'island', topc = 'dub', len = $('#len'), svg = $('#room'), seen = false;
  function cur() { return SHAPES[type].filter(function (s) { return s[0] === shape; })[0]; }
  function fmt(v) { return v.toFixed(1).replace('.', ','); }
  function shapes() {
    if (!cur()) shape = SHAPES[type][0][0];
    $('#q-shape').innerHTML = SHAPES[type].map(function (s) {
      return '<label><input type="radio" name="shape" value="' + s[0] + '"' + (s[0] === shape ? ' checked' : '') + '><span>' + s[1] + '</span></label>';
    }).join('');
  }
  function plan(build) {
    var s = cur(), v = Math.min(s[4], Math.max(s[3], +len.value)), k = type === 'kuhnya';
    len.min = s[3]; len.max = s[4]; len.value = v;
    var doors = type === 'shkaf' || (type === 'prihozhaya' && shape !== 'corner');
    $('#f-top').hidden = !k; $('#l-mirror').hidden = !doors; $('#q-open').hidden = !doors;
    root.style.setProperty('--wt', TOPS[topc][0]);
    window.room(svg, { type: type, shape: shape, len: v, high: $('#q-high').checked, mirror: $('#q-mirror').checked, build: build && !calm });
    $('#len-o').textContent = fmt(v) + ' м';
    len.style.setProperty('--v', (v - s[3]) / (s[4] - s[3]) * 100 + '%');
    $('#sum').textContent = s[2] + ', ' + fmt(v) + '\u00a0м, фасады «' + NAMES[color] + '»' + (k ? ', столешница ' + TOPS[topc][1] : '');
  }
  function doorsOpen(o) { svg.classList.toggle('open', o); var b = $('#q-open'); b.setAttribute('aria-pressed', o); b.textContent = o ? 'Закрыть двери' : 'Заглянуть внутрь'; }
  $('#q-type').addEventListener('change', function (e) { type = e.target.value; doorsOpen(false); shapes(); plan(true); });
  $('#q-shape').addEventListener('change', function (e) { shape = e.target.value; plan(true); });
  $('#q-top').addEventListener('change', function (e) { topc = e.target.value; plan(); });
  $('#q-high').addEventListener('change', function () { plan(); });
  $('#q-mirror').addEventListener('change', function () { plan(); });
  $('#q-open').addEventListener('click', function () { doorsOpen(!svg.classList.contains('open')); });
  len.addEventListener('input', function () { plan(); });
  shapes(); plan();
  if (!calm && 'IntersectionObserver' in window) new IntersectionObserver(function (e, io) {
    if (e[0].isIntersecting && !seen) { seen = true; io.disconnect(); plan(true); }
  }, { threshold: .35 }).observe(svg);
  $('#to-form').addEventListener('click', function () {
    var p = $('#picked'); p.hidden = false; p.textContent = 'Ваш выбор: ' + $('#sum').textContent;
  });

  var R = [
    ['Ксения Счастливая', '20 октября 2026', 'Без проблем установили отличную кухню. В цвет попали идеально, никаких зазоров, непонятных швов и расстояний до стен, все супер)'],
    ['Степан Долгушин', '1 декабря 2026', 'Все можно сделать по индивидуальным размерам, таким образом мы сделали специальные секции для колонок и они идеально вошли и получились как встроенные в стенку, выглядит классно.'],
    ['Лариса Матренина', '11 ноября 2026', 'Заказывали 3 шкафа, один большой в прихожей и два поменьше в комнатах, шкафы получились идеальные как и в первый раз в квартире.'],
    ['Анна Я', '19 ноября 2026', 'Заказывала кухню под мою нестандартную планировку и осталась довольна! При замерах Александр все подробно расспросил и предложили варианты решения «проблемных» зон.'],
    ['Дарья Д', '4 апреля 2026', 'Помогали определиться с деталями на этапе проектирования кухни, предлагали разнообразные варианты её улучшения) Сама кухня сделана в срок, очень довольны.'],
    ['Сергей Алехин', '10 декабря 2026', 'сделали все качественно и раньше срока!']
  ];
  var TAG = [['#2f3643'], ['#d8d1c3', '#1d2024'], ['#4d6176'], ['#c79d72', '#1d1409'], ['#5b2130'], ['#55644e']];
  var fan = $('#fan'), at = 0;
  fan.innerHTML = R.map(function (r, i) {
    return '<article class="tag" data-i="' + i + '" style="--s:' + TAG[i][0] + (TAG[i][1] ? ';--t:' + TAG[i][1] : '') + '"><p>«' + r[2].replace(/(^|\s)([а-яё]{1,2}|для|без|под|при) (?=\S)/gi, '$1$2\u00a0') + '»</p><footer><b>' + r[0] + '</b>' + r[1] + '</footer></article>';
  }).join('');
  function deal(k) {
    var n = R.length; at = (k + n) % n;
    $$('.tag', fan).forEach(function (t, i) {
      var d = (i - at + n) % n; if (d > n / 2) d -= n;
      t.style.setProperty('--d', d); t.style.setProperty('--a', Math.abs(d));
      t.classList.toggle('on', !d); t.setAttribute('aria-hidden', !!d);
    });
  }
  deal(0);
  $('#fan-nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) deal(at + +b.dataset.d); });
  var fxs = null;
  fan.addEventListener('pointerdown', function (e) { fxs = e.clientX; });
  addEventListener('pointerup', function (e) {
    if (fxs === null) return;
    var dx = e.clientX - fxs, t = e.target.closest && e.target.closest('.tag'); fxs = null;
    if (Math.abs(dx) > 36) deal(at + (dx < 0 ? 1 : -1));
    else if (t && !t.classList.contains('on')) deal(+t.dataset.i);
  });
  addEventListener('pointercancel', function () { fxs = null; });

  $$('form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var tel = f.elements.tel, ok = f.elements.ok, m = $('.msg', f);
      var good = tel.value.replace(/\D/g, '').length >= 10;
      (tel.closest('.row') || tel).classList.toggle('bad', !good);
      tel.setAttribute('aria-invalid', !good);
      if (!good) { m.textContent = 'Проверьте телефон: в номере должно быть не меньше 10 цифр.'; tel.focus(); return; }
      if (!ok.checked) { m.textContent = 'Поставьте галочку согласия, без неё мы не можем вам перезвонить.'; ok.focus(); return; }
      m.textContent = 'Это макет дизайна: заявка пока никуда не отправляется. На готовом сайте здесь будет «Спасибо, перезвоним».';
    });
  });
})();
