(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width:1000px)');

  var C = {
    shalfey: ['шалфей', '#93a98b', '#a9bca0'], blue: ['пыльно-голубой', '#7f9db4', '#8fadc4'], grafit: ['графит', '#4a515a', '#5a626c'],
    pesok: ['песочный', '#cdbb9f', '#dcc9ab'], vishnya: ['вишня', '#642f3e', '#74394a'], ink: ['тёмно-синий', '#34465e', '#4a6080']
  };
  var F = ['Все', 'Кухни', 'Шкафы-купе', 'Гостиные', 'Прихожие и гардеробные'];
  var G = [
    ['k-belaya', 900, 675, 'Прямая кухня', 'глянец и столешница под дерево', 1, ['белый', '#f4f4f2'], ['blue', 'shalfey', 'grafit'], '213,77 331,66 339,253 224,251|333,65 466,53 468,252 341,253|467,52 636,37 633,154 469,162|637,36 827,17 821,250 631,251|90,402 195,408 205,574 104,558|196,408 315,418 322,595 205,574|316,418 450,430 452,612 322,595|452,586 616,612 616,644 452,614|619,444 765,458 756,668 618,646'],
    ['sk-ugol', 966, 960, 'Угловой шкаф', 'матовое стекло и дерево', 2, ['белое стекло', '#e6efeb'], ['shalfey', 'pesok', 'ink'], '508,137 632,127 631,294 504,297|503,303 631,299 628,467 501,464|501,470 627,473 623,638 500,629|500,636 622,644 617,802 498,786|639,121 784,111 782,291 637,294|637,299 781,296 777,474 634,470|634,476 776,481 771,655 630,644|629,650 770,661 762,830 625,808', '60% 40%'],
    ['gost', 1400, 1050, 'Стенка под телевизор', 'глянец и полки под дерево', 3, ['белый', '#f4f4f2'], ['grafit', 'blue', 'vishnya'], '219,159 618,140 614,366 225,353|624,141 733,183 733,245 627,250|627,262 720,270 716,368 619,366|233,783 462,836 462,896 233,843|463,836 744,896 743,970 463,897|750,895 799,852 798,925 750,971', '40% 50%'],
    ['sk-ramka', 750, 1000, 'Шкаф в нишу', 'стекло в тёмной раме', 2, ['молочное стекло', '#ece6d8'], ['blue', 'shalfey', 'vishnya'], '112,60 364,62 367,278 122,278|123,286 368,285 369,489 131,490|131,498 369,496 369,684 141,687|142,695 369,692 368,863 151,869|374,70 606,76 601,284 376,281|376,290 600,292 594,487 377,487|377,494 593,494 585,676 377,680|377,688 583,684 576,850 377,857'],
    ['k-svet', 900, 506, 'Кухня с подсветкой', 'светлый верх, тёмный низ', 1, ['ваниль', '#e9e2d2'], ['shalfey', 'pesok', 'vishnya'], '85,46 184,53 190,350 97,361|184,53 273,61 273,158 188,156|191,312 276,304 276,338 191,349|337,84 716,22 711,143 341,146', '30% 50%'],
    ['prih-zerkalo', 1050, 1400, 'Прихожая с зеркалом', 'дерево и подсветка в карнизе', 4, null, [], '', '50% 30%'],
    ['sk-vnutri', 576, 768, 'Шкаф с ящиками', 'полки и ящики под ваши вещи', 2, ['светлое стекло', '#e8ebe4'], ['grafit', 'blue', 'pesok'], '146,64 244,42 263,592 176,572|268,38 395,12 403,500 400,562 383,566 384,622 287,602'],
    ['k-baklazhan', 900, 675, 'Угловая классика', 'баклажан с золотой патиной', 1, null, [], ''],
    ['gard', 960, 1280, 'Гардеробная', 'тёмное дерево, полки и штанги', 4, null, [], '', '50% 55%']
  ];
  function mask(g) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + g[1] + '" height="' + g[2] + '" viewBox="0 0 ' + g[1] + ' ' + g[2] + '">' + g[8].split('|').map(function (p) { return '<polygon points="' + p + '"/>'; }).join('') + '</svg>').replace(/'/g, '%27') + '")';
  }
  var goods = $('#goods');
  goods.innerHTML = G.map(function (g, i) {
    var dots = g[6] ? '<div class="dots" role="group" aria-label="Цвет фасадов">' +
      '<button type="button" aria-pressed="true" data-c="" style="--c:' + g[6][1] + '"><span class="vh">' + g[6][0] + ', как у клиента</span></button>' +
      g[7].map(function (k) { return '<button type="button" aria-pressed="false" data-c="' + k + '" style="--c:' + C[k][1] + '"><span class="vh">' + C[k][0] + '</span></button>'; }).join('') + '</div>' : '';
    return '<article class="good" data-f="' + g[5] + '" data-i="' + i + '" style="--pos:' + (g[9] || '50% 50%') + '">' +
      '<div class="ph"><div class="ph-in"><img src="img-c/' + g[0] + '.webp" width="' + g[1] + '" height="' + g[2] + '" alt="' + g[3] + ', ' + g[4] + '" loading="lazy">' + '</div>' +
      '<button class="round" type="button" aria-label="Открыть крупно: ' + g[3] + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></button></div>' +
      '<div class="cap-row"><div><h3>' + g[3] + '</h3><p class="sub">' + g[4] + '</p></div>' + dots + '</div>' +
      '<a class="want" href="#kontakty"><span>Хочу похожую мебель</span></a></article>';
  }).join('');
  $$('.good', goods).forEach(function (a) {
    var g = G[+a.dataset.i]; if (!g[8]) return;
    var box = $('.ph-in', a), m = mask(g);
    var t = document.createElement('i'); t.className = 'tint'; t.style.webkitMaskImage = t.style.maskImage = m; box.appendChild(t);
  });
  function paint(a, key) {
    var g = G[+a.dataset.i], t = $('.tint', a);
    $$('.dots button', a).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === key); });
    t.style.backgroundColor = key ? C[key][2] : '#fff'; a.dataset.color = key;
    $('.sub', a).textContent = key ? 'фасады: ' + C[key][0] : g[4];
    $('.want span', a).textContent = key ? 'Хочу в этом цвете' : 'Хочу похожую мебель';
  }
  goods.addEventListener('click', function (e) {
    var a = e.target.closest('.good'); if (!a) return;
    var d = e.target.closest('.dots button'), w = e.target.closest('.want');
    if (d) { touched = true; return paint(a, d.dataset.c); }
    if (w) return pick(a);
    if (e.target.closest('.ph')) open([[G[+a.dataset.i][0], G[+a.dataset.i][3] + ', ' + G[+a.dataset.i][4]]], 0);
  });
  var touched = false;
  if (!calm && 'IntersectionObserver' in window) {
    var demo = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; demo.disconnect();
      setTimeout(function () { if (!touched) paint($('.good', goods), 'blue'); }, 700);
    }, { threshold: .6 });
    demo.observe($('.good', goods));
  }
  var filter = $('#filter');
  filter.innerHTML = F.map(function (f, i) { return '<button type="button" data-f="' + i + '" aria-pressed="' + !i + '">' + f + '</button>'; }).join('');
  function sift(f) {
    function set() {
      goods.classList.toggle('some', f > 0);
      $$('.good', goods).forEach(function (a) { a.hidden = !!f && +a.dataset.f !== f; });
      goods.scrollLeft = 0;
      $$('button', filter).forEach(function (b, i) { b.setAttribute('aria-pressed', i === f); });
    }
    if (document.startViewTransition && !calm) {
      $$('.good', goods).forEach(function (a, i) { a.style.viewTransitionName = 'g' + i; });
      document.startViewTransition(set).finished.finally(function () { $$('.good', goods).forEach(function (a) { a.style.viewTransitionName = ''; }); });
    } else set();
  }
  filter.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) sift(+b.dataset.f); });
  $$('.foot [data-f]').forEach(function (a) { a.addEventListener('click', function () { sift(+a.dataset.f); }); });

  var form = $('.form'), picked = $('#picked');
  function pick(a) {
    var g = G[+a.dataset.i], k = a.dataset.color;
    var v = ['', 'Кухня', 'Шкаф-купе', 'Гостиная', 'Прихожая'][g[5]];
    $$('#chips input').forEach(function (r) { r.checked = r.value === v; });
    picked.hidden = false; $('i', picked).style.background = k ? C[k][1] : (g[6] ? g[6][1] : '#5b4438');
    $('span', picked).textContent = 'Как на фото: ' + g[3].toLowerCase() + (k ? ', ' + C[k][0] : '');
  }
  $('button', picked).addEventListener('click', function () { picked.hidden = true; });

  var W = [
    ['Классика', [['k-slivka', 'Классическая кухня со стеклянными дверцами'], ['k-baklazhan', 'Угловая кухня, баклажан с золотой патиной']]],
    ['Тёмные фасады', [['k-seraya', 'Кухня с полкой для вина, серый и бордо'], ['k-svet', 'Кухня с подсветкой столешницы'], ['gard', 'Гардеробная, тёмное дерево']]],
    ['Светлый глянец', [['k-bezh', 'Бежевая кухня с барной стойкой'], ['k-uzkaya', 'Кухня в узком помещении'], ['k-glyanec', 'Угловая кухня, белый глянец'], ['k-belaya', 'Прямая кухня, белый глянец']]],
    ['Зеркала и стекло', [['sk-uzor', 'Шкаф с узором на стекле'], ['sk-zerkalo', 'Встроенный шкаф, зеркало и бежевое стекло'], ['sk-ugol', 'Угловой шкаф, дерево и матовое стекло'], ['sk-ramka', 'Шкаф в нише, молочное стекло']]],
    ['Прихожие', [['prih-kozha', 'Прихожая с мягкой спинкой'], ['prih-zerkalo', 'Прихожая со шкафом-купе']]]
  ];
  function word(n) { return n + ' фото'; }
  var fan = $('#fan');
  fan.innerHTML = W.map(function (w, i) {
    return '<button type="button" class="leaf' + (i === 1 ? ' on' : '') + '" data-i="' + i + '" aria-label="' + w[0] + ', открыть ' + word(w[1].length) + '"><img src="img-c/' + w[1][0][0] + '.webp" alt="" loading="lazy"><span class="leaf-t"><b>' + w[0] + '</b><em>' + word(w[1].length) + '</em></span></button>';
  }).join('');
  function leaf(b) { $$('.leaf', fan).forEach(function (x) { x.classList.toggle('on', x === b); }); }
  fan.addEventListener('pointerover', function (e) { var b = e.target.closest('.leaf'); if (b && e.pointerType === 'mouse') leaf(b); });
  fan.addEventListener('focusin', function (e) { var b = e.target.closest('.leaf'); if (b && b.matches(':focus-visible')) leaf(b); });
  fan.addEventListener('click', function (e) { var b = e.target.closest('.leaf'); if (b) open(W[+b.dataset.i][1], 0); });

  var zoom = $('#zoom'), zs = [], zk = 0;
  function pic(k) {
    zk = (k + zs.length) % zs.length;
    var im = $('img', zoom); im.src = 'img-c/' + zs[zk][0] + '.webp'; im.alt = zs[zk][1];
    $('figcaption', zoom).textContent = zs[zk][1] + (zs.length > 1 ? ', ' + (zk + 1) + ' из ' + zs.length : '');
    $$('.arr', zoom).forEach(function (a) { a.style.visibility = zs.length < 2 ? 'hidden' : ''; });
  }
  function open(list, k) { zs = list; pic(k); zoom.showModal(); }
  zoom.addEventListener('click', function (e) {
    var a = e.target.closest('.arr');
    if (a) pic(zk + +a.dataset.d); else if (e.target.nodeName !== 'IMG') zoom.close();
  });
  zoom.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') pic(zk - 1); if (e.key === 'ArrowRight') pic(zk + 1); });

  var sh = $$('#sheets li'), wn = $$('#way-nav li');
  function sheets() {
    var now = 0;
    sh.forEach(function (l, i) {
      var r = l.getBoundingClientRect(), nx = sh[i + 1];
      if (r.top < innerHeight * .5) now = i;
      if (calm || !nx) return;
      var over = Math.max(0, Math.min(1, 1 - (nx.getBoundingClientRect().top - r.top) / l.offsetHeight));
      l.style.setProperty('--o', over.toFixed(3));
    });
    wn.forEach(function (l, i) { l.classList.toggle('on', i === now); l.classList.toggle('past', i < now); });
  }

  var top = $('#top'), burger = $('.burger'), nav = $('#nav'), pill = $('.nav-pill'), links = $$('a', nav), cur = null;
  function pillTo(a) {
    if (!a) { pill.style.opacity = 0; links.forEach(function (l) { l.classList.remove('on'); }); return; }
    pill.style.opacity = 1; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    links.forEach(function (l) { l.classList.toggle('on', l === a); });
  }
  var secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function scroll() {
    top.classList.toggle('solid', scrollY > 30);
    var a = null; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .45) a = links[i]; });
    if (a !== cur) { cur = a; pillTo(a); links.forEach(function (l) { if (l === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); }); }
    sheets();
  }
  addEventListener('scroll', scroll, { passive: true }); scroll();
  addEventListener('resize', function () { pillTo(cur); sheets(); });
  if (document.fonts) document.fonts.ready.then(function () { pillTo(cur); });
  nav.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); if (a && e.pointerType === 'mouse' && wide.matches) pillTo(a); });
  nav.addEventListener('pointerleave', function () { pillTo(cur); });
  function menu(o) { top.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  (function () {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/SCRIPT|STYLE/.test(n.parentNode.nodeName)) continue;
      n.nodeValue = n.nodeValue.replace(/(^|[\s«(])([а-яёА-ЯЁ]{1,2}|для|без|под|при|или|над|пр\.) (?=\S)/g, '$1$2\u00a0')
        .replace(/(\d) (?=(дн|мес|мм|год|₽))/g, '$1\u00a0');
    }
  })();

  (function () {
    var say = $('#say'), parts = [];
    Array.prototype.slice.call(say.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) { parts.push(n); return; }
      var f = document.createDocumentFragment();
      n.nodeValue.split(/( +)/).forEach(function (w) {
        if (!w.trim()) { f.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span'); s.textContent = w; f.appendChild(s); parts.push(s);
      });
      say.replaceChild(f, n);
    });
    if (calm) return;
    say.classList.add('live');
    function show() {
      var r = say.getBoundingClientRect(), k = (innerHeight * .9 - r.top) / (r.height + innerHeight * .3);
      parts.forEach(function (p, i) { p.classList.toggle('lit', i / parts.length < k); });
    }
    addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); show();
  })();

  if (window.gem3d) window.gem3d.photo('img-c/hero-denim-m.webp');
  document.documentElement.classList.add('ready');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tel = form.elements.tel, ok = form.elements.ok, m = $('.msg', form);
    var good = tel.value.replace(/\D/g, '').length >= 10;
    tel.setAttribute('aria-invalid', !good);
    if (!good) { m.textContent = 'Проверьте телефон: в номере должно быть не меньше 10 цифр.'; tel.focus(); return; }
    if (!ok.checked) { m.textContent = 'Поставьте галочку согласия, без неё мы не можем вам перезвонить.'; ok.focus(); return; }
    m.textContent = 'Это макет дизайна: заявка пока никуда не отправляется. На готовом сайте здесь будет «Спасибо, перезвоним».';
  });
})();
