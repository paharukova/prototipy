(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var top = $('#top'), burger = $('.burger');
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width: 1001px)').addEventListener('change', function () { menu(false); });
  var links = $$('#nav a');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + e.target.id); }); });
  }, { rootMargin: '-45% 0px -50%' });
  $$('main > section').forEach(function (s) { spy.observe(s); });

  var room = $('#room'), sw = $$('#lights button'), touched = false;
  function lamp(b, on) { room.classList.toggle('on-' + b.dataset.l, on); b.setAttribute('aria-pressed', on); }
  sw.forEach(function (b) { b.addEventListener('click', function () { touched = true; lamp(b, b.getAttribute('aria-pressed') !== 'true'); }); });
  if (!calm) {
    sw.forEach(function (b) { lamp(b, false); });
    var ready = Promise.all($$('img', room).map(function (i) { return i.complete ? 0 : new Promise(function (r) { i.onload = i.onerror = r; }); }));
    ready.then(function () { [1, 2, 0].forEach(function (n, k) { setTimeout(function () { if (!touched) lamp(sw[n], true); }, 500 + k * 750); }); });
  }

  var noHover = matchMedia('(hover: none)').matches;
  var lit = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('lit', e.isIntersecting); });
  }, { rootMargin: noHover ? '-22% 0px -22%' : '0px' });
  if (noHover) $$('.tiles > button').forEach(function (b) { lit.observe(b); });

  var doors = $('.doors'), stick = $('.stick'), way = $('#way'), tick = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function onScroll() {
    tick = false;
    var vh = innerHeight;
    top.classList.toggle('solid', scrollY > (innerWidth > 1000 ? $('#hero').offsetHeight - 90 : 120));
    if (calm) return;
    var d = doors.getBoundingClientRect(), p = clamp((-d.top - vh * .08) / (d.height - vh * 1.35));
    stick.style.setProperty('--o', (p * p * (3 - 2 * p)).toFixed(4));
    var w = way.getBoundingClientRect();
    way.style.setProperty('--p', clamp((vh * .86 - w.top) / (vh * .5)).toFixed(4));
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  if (window.gem3d) window.gem3d.photo('img-c/hero-grafit-m.webp');

  var F = [['dub', 'дуб'], ['oreh', 'орех'], ['dub-t', 'тёмный дуб'], ['grafit', 'графит'], ['moloko', 'молочный'], ['vino', 'вишня']];
  var S = [['kamen-t', 'тёмный камень'], ['kamen-s', 'светлый камень'], ['oreh', 'орех'], ['dub', 'дуб']];
  var pick = { f: F[0], s: S[0] }, chosen = false;
  var a = $('.s-a'), b = $('.s-b'), c = $('.s-c');
  function url(m) { return 'url("' + new URL('img-g/m-' + m[0] + '.webp', location.href).href + '")'; }
  function tex(el, m) { el.style.setProperty('--t', url(m)); }
  tex(a, F[0]); tex(b, F[1]); tex(c, S[0]);
  function swap(el, m) {
    if (calm) { tex(el, m); return; }
    el.classList.add('up');
    setTimeout(function () { tex(el, m); el.classList.remove('up'); }, 330);
  }
  function build(box, list, key, label) {
    list.forEach(function (m) {
      var t = document.createElement('button'); t.type = 'button';
      t.style.backgroundImage = url(m); t.title = m[1]; t.setAttribute('aria-label', m[1]);
      t.setAttribute('aria-pressed', m === pick[key]);
      t.addEventListener('click', function () {
        if (m === pick[key]) return;
        var old = pick[key]; pick[key] = m; chosen = true;
        $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', x === t); });
        label.textContent = m[1];
        if (key === 'f') { swap(a, m); setTimeout(function () { tex(b, old); }, calm ? 0 : 330); } else swap(c, m);
        showPick();
      });
      box.appendChild(t);
    });
  }
  build($('#sw-f'), F, 'f', $('#m-f')); build($('#sw-s'), S, 's', $('#m-s'));
  function showPick() {
    var p = $('#picked'); p.hidden = !chosen;
    p.textContent = 'Сочетание: фасад «' + pick.f[1] + '», столешница «' + pick.s[1] + '»';
  }
  $('.mats .btn').addEventListener('click', function () { chosen = true; showPick(); what('Кухня'); });
  var mats = $('.mats'), scene = $('#scene');
  if (!calm && !noHover) mats.addEventListener('pointermove', function (e) {
    var r = mats.getBoundingClientRect();
    scene.style.setProperty('--rx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    scene.style.setProperty('--ry', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });

  var R = [
    ['Ксения Счастливая', '20 октября 2026', 'В цвет попали идеально, никаких зазоров, непонятных швов и расстояний до стен'],
    ['Анна Я', '19 ноября 2026', 'Заказывала кухню под мою нестандартную планировку и осталась довольна! При замерах Александр все подробно расспросил и предложили варианты решения «проблемных» зон.'],
    ['Сергей Алехин', '10 декабря 2026', 'сделали все качественно и раньше срока!'],
    ['Елена Елена', '19 ноября 2026', '4 года назад заказывали шкаф с зеркалом от потолка до пола, в процессе эксплуатации произошла трещина зеркала. Гарантия на тот момент уже закончилась. Позвонила Александру, он очень оперативно решил проблему - приехал, демонтировал дверь, поменял зеркало, все установил... и шкаф как новый.'],
    ['Степан Долгушин', '1 декабря 2026', 'сделали специальные секции для колонок и они идеально вошли'],
    ['Виктория Серова', '20 ноября 2026', 'пришли в салон, рассказали какую мебель мы хотим, выбрали материалы сразу же на месте, в течении дня нам все посчитали'],
    ['Лариса Матренина', '11 ноября 2026', 'Заказывали 3 шкафа, один большой в прихожей и два поменьше в комнатах, шкафы получились идеальные как и в первый раз в квартире.']
  ];
  var pics = ['b-klass', 't-gost', 'b-bakl', 't-kupe', 't-gost', 'b-svet', 't-ugol'];
  var spots = [2, 5, 7, 10, 15, 18, 22], house = $('#house'), quote = $('#quote');
  function read(n, btn) {
    $$('button', house).forEach(function (x) { x.setAttribute('aria-pressed', x === btn); });
    $('p', quote).textContent = '«' + R[n][2] + '»';
    $('p', quote).style.fontSize = R[n][2].length > 200 ? 'clamp(20px, 1.55vw, 25px)' : '';
    $('footer', quote).textContent = R[n][0] + ', ' + R[n][1];
    quote.classList.remove('in'); void quote.offsetWidth; quote.classList.add('in');
  }
  for (var i = 0; i < 24; i++) {
    var w = document.createElement('div'); w.className = 'w';
    var n = spots.indexOf(i), g = document.createElement(n < 0 ? 'i' : 'button');
    if (n >= 0) {
      g.type = 'button'; g.setAttribute('aria-label', 'Отзыв: ' + R[n][0]);
      var pic = document.createElement('i'); pic.style.backgroundImage = 'url(img-g/' + pics[n] + '.webp)'; g.appendChild(pic);
      g.addEventListener('click', read.bind(null, n, g));
    }
    w.appendChild(g); house.appendChild(w);
  }
  read(0, $('button', house)); quote.classList.remove('in');

  var W = {
    kuhni: [['img-g/t-kuhnya', 'Серая кухня с бордовыми деталями'], ['img-c/k-baklazhan', 'Угловая кухня «баклажан»'], ['img-c/k-slivka', 'Светлая классика с патиной'], ['img-c/k-seraya', 'Серая кухня днём'], ['img-c/k-belaya', 'Прямая белая кухня'], ['img-c/k-glyanec', 'Угловая, белый глянец'], ['img-c/k-svet', 'Кухня с подсветкой'], ['img-c/k-uzkaya', 'Кухня в узком помещении']],
    kupe: [['img-g/t-kupe', 'Шкаф-купе с зеркалом'], ['img-c/sk-uzor', 'Растительный узор на стекле'], ['img-c/sk-ramka', 'Встроенный в нишу'], ['img-c/sk-vnutri', 'Шкаф с ящиками внутри']],
    ugol: [['img-g/t-ugol', 'Угловой шкаф с рисунком'], ['img-c/sk-ugol', 'Он же днём'], ['img-c/gard', 'Гардеробная, наполнение']],
    prih: [['img-g/t-prih', 'Прихожая с мягкой стенкой'], ['img-c/prih-kozha', 'Она же днём'], ['img-c/prih-zerkalo', 'Прихожая с зеркалом и подсветкой']],
    gost: [['img-g/t-gost', 'Стенка под телевизор'], ['img-c/gost', 'Она же днём'], ['img-c/det', 'Рабочее место в детской']],
    vann: [['img-g/t-vann', 'Тумба под раковину с патиной']]
  };
  W.all = [].concat(W.kuhni, W.kupe, W.ugol, W.prih, W.gost, W.vann);
  var dlg = $('#zoom'), reel = $('#reel'), cnt = $('#reel-n'), cur = 0;
  function near() {
    var m = reel.scrollLeft + reel.clientWidth / 2, best = 0, bd = 1e9;
    $$('figure', reel).forEach(function (f, k) { var d = Math.abs(f.offsetLeft - reel.offsetLeft + f.offsetWidth / 2 - m); if (d < bd) { bd = d; best = k; } });
    cur = best; cnt.textContent = cur + 1 + ' из ' + reel.children.length;
  }
  function go(k, fast) {
    var f = reel.children[Math.max(0, Math.min(reel.children.length - 1, k))];
    reel.scrollTo({ left: f.offsetLeft - reel.offsetLeft + f.offsetWidth / 2 - reel.clientWidth / 2, behavior: fast || calm ? 'auto' : 'smooth' });
  }
  function open(set, k) {
    reel.textContent = '';
    var wait = W[set].map(function (x) {
      var f = document.createElement('figure'), im = new Image(), cap = document.createElement('figcaption');
      im.src = x[0] + '.webp'; im.alt = x[1]; cap.textContent = x[1]; f.append(im, cap); reel.append(f);
      return im.decode().catch(function () {});
    });
    dlg.showModal(); document.body.style.overflow = 'hidden'; near();
    Promise.all(wait).then(function () { go(k || 0, true); near(); });
  }
  $$('[data-set]').forEach(function (x) { x.addEventListener('click', function () { open(x.dataset.set, +x.dataset.n || 0); }); });
  reel.addEventListener('scroll', near, { passive: true });
  $$('.reel-nav button').forEach(function (x) { x.addEventListener('click', function () { go(cur + +x.dataset.d); }); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
  $('.x', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', function () { document.body.style.overflow = ''; });

  var form = $('#form'), rf = $('#room-f'), msg = $('#m'), tel = $('#t');
  function digits() { return tel.value.replace(/\D/g, '').length; }
  function lights() {
    rf.classList.toggle('on-2', !!form.what.value);
    rf.classList.toggle('on-3', form.name.value.trim().length > 1);
    rf.classList.toggle('on-1', digits() >= 11);
  }
  function what(v) { var r = $('input[value="' + v + '"]', form); if (r) { r.checked = true; lights(); } }
  form.addEventListener('input', function () { tel.removeAttribute('aria-invalid'); msg.textContent = ''; lights(); });
  $$('[data-what]').forEach(function (x) { x.addEventListener('click', function () { what(x.dataset.what); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (digits() < 11) { tel.setAttribute('aria-invalid', true); msg.textContent = 'Проверьте телефон: нужно 11 цифр, например +7 900 000-00-00.'; tel.focus(); return; }
    if (!form.ok.checked) { msg.textContent = 'Поставьте галочку согласия, без неё мы не можем вам перезвонить.'; form.ok.focus(); return; }
    msg.textContent = 'Это макет: заявка пока никуда не отправляется.';
  });
})();
