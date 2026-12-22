(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = [
    ['img-d/kuhnya-foto', 1680, 945, 'Кухня', 'Кухня с островом, графит и дуб', '#ddd7d2', 80, [0, 50], [33, 50]],
    ['img-c/prih-zerkalo', 1050, 1400, 'Прихожая', 'Прихожая со шкафом-купе', '#dcd5cd', 54, [50, 40], [50, 24]],
    ['img-c/gost', 1400, 1050, 'Гостиная', 'Стенка под телевизор, белый глянец и дерево', '#dfd5ca', 72, [45, 50], [48, 50]],
    ['img-c/sk-ugol', 966, 960, 'Шкаф', 'Угловой шкаф-купе, дерево и стекло', '#d3d6d9', 60, [50, 40], [40, 50]]
  ];
  var stage = $('#stage'), names = $('#names'), hero = $('#hero'), at = 0, timer = 0, small = matchMedia('(max-width:999px)');
  stage.innerHTML = S.map(function (s, i) {
    return '<figure class="ph' + (i ? '' : ' on') + '" style="--w:' + s[6] + 'vw;--p:' + s[7].join('% ') + '%;--pm:' + s[8].join('% ') + '%"' + (i ? ' aria-hidden="true"' : '') + '><img src="' + s[0] + '.webp" width="' + s[1] + '" height="' + s[2] + '" alt="' + s[4] + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' draggable="false"></figure>';
  }).join('');
  names.innerHTML = S.map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + !i + '">' + s[3] + '</button>'; }).join('');
  hero.style.setProperty('--tint', S[0][5]);
  function show(k) {
    var n = S.length, was = at; at = (k + n) % n;
    if (was === at) return;
    $$('.ph', stage).forEach(function (o, i) {
      o.classList.toggle('on', i === at); o.classList.toggle('out', i === was);
      if (i === at) o.removeAttribute('aria-hidden'); else o.setAttribute('aria-hidden', 'true');
    });
    $$('button', names).forEach(function (b, i) { b.setAttribute('aria-pressed', i === at); });
    hero.style.setProperty('--tint', S[at][5]);
  }
  function stop() { clearInterval(timer); timer = 0; hero.classList.remove('auto'); }
  $('.hero-nav').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    stop(); show(b.dataset.i ? +b.dataset.i : at + +b.dataset.d);
  });
  addEventListener('load', function () {
    $$('.ph img', stage).forEach(function (im) { im.loading = 'eager'; });
    if (calm) return;
    var left = S.length; hero.classList.add('auto');
    timer = setInterval(function () {
      if (document.hidden || scrollY > innerHeight * .6) return;
      show(at + 1); if (!--left) stop();
    }, 5200);
  });
  hero.addEventListener('focusin', stop);
  var hx = null;
  stage.addEventListener('pointerdown', function (e) { hx = e.clientX; });
  addEventListener('pointerup', function (e) {
    if (hx === null) return; var d = e.clientX - hx; hx = null;
    if (Math.abs(d) > 40) { stop(); show(at + (d < 0 ? 1 : -1)); }
  });
  addEventListener('pointercancel', function () { hx = null; });

  var G = [
    ['k-baklazhan', 'Угловые кухни', 'баклажан с золотой патиной', 0, 4],
    ['sk-zerkalo', 'Шкафы-купе', 'зеркало и бежевое стекло', 1, 2],
    ['prih-kozha', 'Прихожие', 'мягкая спинка и сиденье с ящиком', 3, 1],
    ['gard', 'Гардеробные', 'тёмное дерево, полки и штанги', 2, 0],
    ['sk-vnutri', 'Шкафы с ящиками', 'всё внутри под ваши вещи', 1, 3],
    ['k-svet', 'Кухни с подсветкой', 'светлый верх, тёмный низ', 0, 3]
  ];
  $('#goods').innerHTML = G.map(function (g, i) {
    return '<figure class="good g' + i + '"><button type="button" data-c="' + g[3] + '" data-k="' + g[4] + '" aria-label="' + g[1] + ': открыть фото">' +
      '<span class="crop"><img src="img-c/' + g[0] + '.webp" alt="" loading="lazy"></span><span class="fr"><i class="dot a"></i><i class="dot b"></i><i class="dot c"></i><i class="dot d"></i></span></button>' +
      '<figcaption><b>' + g[1] + '</b>' + g[2] + '</figcaption></figure>';
  }).join('');
  $('#goods').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) open(b); });

  var T = [
    [21, 51, 'Кофейный уголок', 'Открытая ниша под кофемашину, чашки и бокалы.', 'r'],
    [52, 24, 'Шкафы до потолка', 'Занимают всю стену, и пыль сверху не копится.', 'r'],
    [39.5, 42, 'Встроенная техника', 'Духовка и микроволновка на удобной высоте.', 'r'],
    [32.8, 80, 'Ячейки для бутылок', 'Сделали в торце острова, чтобы место не пустовало.', 'r']
  ];
  var spots = $('#spots');
  spots.innerHTML = T.map(function (t, i) {
    return '<div class="spot" style="left:' + t[0] + '%;top:' + t[1] + '%"><button type="button" aria-expanded="false" aria-controls="sp' + i + '"><span class="vh">' + t[2] + '</span></button><div class="tip" id="sp' + i + '"><b>' + t[2] + '</b>' + t[3] + '</div></div>';
  }).join('');
  function spot(b, force) {
    $$('button', spots).forEach(function (x) { x.setAttribute('aria-expanded', x === b && (force || x.getAttribute('aria-expanded') !== 'true')); });
  }
  spots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) spot(b, e.pointerType === 'mouse'); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.spot button')) spot(null); });
  spots.addEventListener('pointerover', function (e) { var b = e.target.closest('button'); if (b && e.pointerType === 'mouse') spot(b, true); });

  var win = $('#win'), look = $('#look'), grip = $('#grip'), part = 100, drag = false, sweep = 0;
  $('#draft').innerHTML = window.chertezh;
  function split(v) {
    part = Math.max(0, Math.min(100, v));
    var W = win.clientWidth, x = W * part / 100, off = x - look.offsetLeft;
    look.style.setProperty('--x', off + 'px'); grip.style.transform = 'translateX(' + x + 'px)';
    grip.classList.toggle('lo', part < 14); grip.classList.toggle('hi', part > 86);
    grip.setAttribute('aria-valuenow', Math.round(part));
    $$('.spot', spots).forEach(function (s, i) { s.classList.toggle('ink', T[i][0] / 100 * look.clientWidth < off); });
  }
  function glide(to, ms) {
    var from = part, t0 = 0; cancelAnimationFrame(sweep);
    sweep = requestAnimationFrame(function step(t) {
      t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      split(from + (to - from) * e); if (k < 1) sweep = requestAnimationFrame(step);
    });
  }
  function rest() { return small.matches ? 47 : 36; }
  function move(e) { split((e.clientX - win.getBoundingClientRect().left) / win.clientWidth * 100); }
  win.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.spot') || e.button) return;
    if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
    cancelAnimationFrame(sweep); drag = true; win.setPointerCapture(e.pointerId); win.classList.add('drag'); move(e); e.preventDefault();
  });
  win.addEventListener('pointermove', function (e) { if (drag) move(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { win.addEventListener(n, function () { drag = false; win.classList.remove('drag'); }); });
  grip.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[e.key];
    if (d) { e.preventDefault(); cancelAnimationFrame(sweep); split(part + d); }
  });
  addEventListener('resize', function () { split(part); }); addEventListener('load', function () { split(part); });
  if (calm || !('IntersectionObserver' in window)) split(rest());
  else { split(100); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); glide(rest(), 2600); } }, { threshold: .45 }).observe(win); }

  var W = [
    ['Кухни', [['k-slivka', 'Классическая кухня со стеклянными дверцами'], ['k-uzkaya', 'Кухня в узком помещении, белый глянец'], ['k-seraya', 'Кухня с полкой для вина, серый и бордо'], ['k-svet', 'Кухня с подсветкой столешницы'], ['k-baklazhan', 'Угловая классика, баклажан с патиной'], ['k-glyanec', 'Угловая кухня, белый глянец'], ['k-bezh', 'Бежевая кухня с барной стойкой'], ['k-belaya', 'Прямая кухня, белый глянец']]],
    ['Шкафы-купе', [['sk-ugol', 'Угловой шкаф, дерево и матовое стекло'], ['sk-ramka', 'Шкаф в нише, молочное стекло'], ['sk-zerkalo', 'Встроенный шкаф, зеркало и бежевое стекло'], ['sk-vnutri', 'Шкаф с открытыми полками и ящиками'], ['sk-uzor', 'Шкаф с узором на зеркале']]],
    ['Гардеробные', [['gard', 'Гардеробная, тёмное дерево']]],
    ['Прихожие', [['prih-zerkalo', 'Прихожая со шкафом-купе'], ['prih-kozha', 'Прихожая с мягкой спинкой']]],
    ['Гостиные и детские', [['gost', 'Стенка под телевизор'], ['det', 'Рабочее место и шкаф в детской']]]
  ];
  var cats = $('#cats');
  cats.innerHTML = W.map(function (w, i) {
    var p = w[1];
    function ph(k, c) { return p[k] ? '<button type="button" class="' + c + '" data-c="' + i + '" data-k="' + k + '" aria-label="Открыть фото: ' + p[k][1] + '"><img src="img-c/' + p[k][0] + '.webp" alt="' + p[k][1] + '" loading="lazy"></button>' : ''; }
    return '<div class="cat' + (i ? '' : ' on') + '"><h3><button type="button" class="cat-b" aria-expanded="' + !i + '" aria-controls="cat' + i + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg><span class="caps">' + w[0] + '</span><sup>' + p.length + '</sup></button></h3>' +
      '<div class="pan" id="cat' + i + '"><div class="pan-in n' + Math.min(p.length, 2) + '">' + ph(0, 'p1') + ph(1, 'p2') +
      (p.length > 2 ? '<button type="button" class="more" data-c="' + i + '" data-k="0">Смотреть все ' + p.length + '</button>' : '') + '</div></div></div>';
  }).join('');
  var wide = matchMedia('(min-width:1000px)');
  function cat(c, toggle) {
    $$('.cat', cats).forEach(function (x) {
      var o = x === c && !(toggle && !wide.matches && x.classList.contains('on'));
      x.classList.toggle('on', o); $('.cat-b', x).setAttribute('aria-expanded', o);
    });
  }
  cats.addEventListener('pointerover', function (e) { var b = e.target.closest('.cat-b'); if (b && e.pointerType === 'mouse' && wide.matches) cat(b.closest('.cat')); });

  var zoom = $('#zoom'), zc = 0, zk = 0;
  function pic(k) {
    var p = W[zc][1]; zk = (k + p.length) % p.length;
    var im = $('img', zoom); im.src = 'img-c/' + p[zk][0] + '.webp'; im.alt = p[zk][1];
    $('figcaption', zoom).textContent = p[zk][1] + (p.length > 1 ? ', ' + (zk + 1) + ' из ' + p.length : '');
    $$('.arr', zoom).forEach(function (a) { a.hidden = p.length < 2; });
  }
  function open(b) { zc = +b.dataset.c; pic(+b.dataset.k); zoom.showModal(); }
  cats.addEventListener('click', function (e) {
    var t = e.target.closest('.cat-b'), b = e.target.closest('[data-c]');
    if (t) return cat(t.closest('.cat'), true);
    if (b) open(b);
  });
  zoom.addEventListener('click', function (e) {
    var a = e.target.closest('.arr');
    if (a) pic(zk + +a.dataset.d); else if (e.target.nodeName !== 'IMG') zoom.close();
  });
  zoom.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') pic(zk - 1); if (e.key === 'ArrowRight') pic(zk + 1); });

  var R = [
    ['Ксения Счастливая', '20 октября 2026', 'В цвет попали идеально, никаких зазоров, непонятных швов и расстояний до стен', 'Без зазоров', '#18204a'],
    ['Анна Я', '19 ноября 2026', 'Заказывала кухню под мою нестандартную планировку и осталась довольна! При замерах Александр все подробно расспросил и предложили варианты решения «проблемных» зон.', 'Сложная планировка', '#d3c8ba', 1],
    ['Сергей Алехин', '10 декабря 2026', 'сделали все качественно и раньше срока!', 'Раньше срока', '#3c3f49'],
    ['Елена Елена', '19 ноября 2026', 'Гарантия на тот момент уже закончилась. Позвонила Александру, он очень оперативно решил проблему - приехал, демонтировал дверь, поменял зеркало, все установил... и шкаф как новый.', 'После гарантии', '#b4bbcb', 1],
    ['Степан Долгушин', '1 декабря 2026', 'сделали специальные секции для колонок и они идеально вошли', 'Под свои вещи', '#2b3873'],
    ['Лариса Матренина', '11 ноября 2026', 'Заказывали 3 шкафа, один большой в прихожей и два поменьше в комнатах, шкафы получились идеальные как и в первый раз в квартире.', 'Заказали снова', '#e4dfd8', 1]
  ];
  var doors = $('#doors');
  doors.innerHTML = R.map(function (r, i) {
    return '<div class="door' + (i ? '' : ' on') + (r[5] ? ' lt' : '') + (r[2].length < 90 ? ' big' : '') + '" style="--c:' + r[4] + '"><h3><button type="button" aria-expanded="' + !i + '" aria-controls="door' + i + '"><span>' + r[3] + '</span></button></h3>' +
      '<div class="door-in" id="door' + i + '"><blockquote><p>«' + r[2] + '»</p><footer>' + r[0] + '<span>' + r[1] + '</span></footer></blockquote></div></div>';
  }).join('');
  doors.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('.door', doors).forEach(function (d) { var o = d.contains(b); d.classList.toggle('on', o); $('button', d).setAttribute('aria-expanded', o); });
  });

  (function () {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/SCRIPT|STYLE/.test(n.parentNode.nodeName)) continue;
      n.nodeValue = n.nodeValue.replace(/(^|[\s«(])([а-яёА-ЯЁ]{1,2}|для|без|под|при|или|над|пр\.) (?=\S)/g, '$1$2\u00a0')
        .replace(/(\d) (?=(дн|мес|мм|год|м\b|₽))/g, '$1\u00a0');
    }
  })();
  var top = $('#top'), burger = $('.burger');
  function solid() { top.classList.toggle('solid', scrollY > 30); }
  addEventListener('scroll', solid, { passive: true }); solid();
  function menu(o) { top.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); spot(null); } });

  var draw = $$('.shop, .ruled, .gem-box' + (matchMedia('(hover:none)').matches ? ', .good' : ''));
  if (calm || !('IntersectionObserver' in window)) draw.forEach(function (d) { d.classList.add('drawn'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('drawn'); io.unobserve(e.target); } });
    }, { threshold: .2 });
    draw.forEach(function (d) { io.observe(d); });
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('ready'); }); });

  (function () {
    var ol = $('#path'), li = $$('li', ol), NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'way'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path class="w0"/><path class="w1"/>'; ol.appendChild(svg);
    var star = document.createElement('i'); star.className = 'rider'; ol.appendChild(star);
    var a = $('.w0', svg), b = $('.w1', svg), len = 0, marks = [];
    function build() {
      var r = ol.getBoundingClientRect(), d = '', L = 0, px, py;
      function to(x, y) { d += (d ? 'L' : 'M') + x + ' ' + y; if (px !== undefined) L += Math.abs(x - px) + Math.abs(y - py); px = x; py = y; }
      marks = li.map(function (l, i) {
        var q = l.getBoundingClientRect(), x = q.left - r.left, y = q.top - r.top;
        if (small.matches) { to(.5, y + 12); return L; }
        if (i) to(x, py); to(x, y); var m = L;
        if (i === li.length - 1) to(r.width, y);
        return m;
      });
      a.setAttribute('d', d); b.setAttribute('d', d); len = b.getTotalLength(); b.style.strokeDasharray = len; ride();
    }
    function ride() {
      var r = ol.getBoundingClientRect(), k = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * .86 - r.top) / (r.height + innerHeight * (small.matches ? .1 : .34))));
      var p = b.getPointAtLength(len * k); b.style.strokeDashoffset = len * (1 - k);
      star.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
      li.forEach(function (l, i) { l.classList.toggle('past', len * k >= marks[i] - 1); });
    }
    addEventListener('scroll', ride, { passive: true }); addEventListener('resize', build); addEventListener('load', build); build();
    if (document.fonts) document.fonts.ready.then(build);
  })();

  if (window.gem3d) {
    window.gem3d.photo('img-c/hero-grafit-m.webp');
    $$('.term').forEach(function (t, i) { t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') window.gem3d.spin(i < 2 ? -1 : 1); }); });
  }

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var tel = this.elements.tel, ok = this.elements.ok, m = $('.msg', this);
    var good = tel.value.replace(/\D/g, '').length >= 10;
    tel.setAttribute('aria-invalid', !good);
    if (!good) { m.textContent = 'Проверьте телефон: в номере должно быть не меньше 10 цифр.'; tel.focus(); return; }
    if (!ok.checked) { m.textContent = 'Поставьте галочку согласия, без неё мы не можем вам перезвонить.'; ok.focus(); return; }
    m.textContent = 'Это макет дизайна: заявка пока никуда не отправляется. На готовом сайте здесь будет «Спасибо, перезвоним».';
  });
})();
