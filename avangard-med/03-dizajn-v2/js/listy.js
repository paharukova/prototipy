/* «Лист на лист» (01.12.2026).
   Нижний лист прилипает к экрану. Короткий — прямо под шапкой сайта,
   длинный (выше экрана) — только когда его низ дошёл до низа экрана, чтобы его успели дочитать.
   Пока верхний лист наезжает, нижний чуть темнеет и уменьшается (--lst-k от 0 до 1). */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var wraps = [].slice.call(document.querySelectorAll('.lst'));
  if (!wraps.length) return;
  document.documentElement.classList.add('lst-on');

  var head = document.querySelector('header.top');
  var items = wraps.map(function (w) {
    return { pin: w.querySelector('.lst-pin'), sheet: w.querySelector('.lst-sheet'), top: 0 };
  });

  function headH() {
    if (!head) return 0;
    var p = getComputedStyle(head).position;
    return (p === 'sticky' || p === 'fixed') ? head.offsetHeight : 0;
  }

  function layout() {
    var vh = window.innerHeight, hh = headH();
    items.forEach(function (it) {
      it.top = Math.min(hh, vh - it.pin.offsetHeight);
      it.pin.style.top = it.top + 'px';
    });
    tick();
  }

  function tick() {
    var vh = window.innerHeight;
    items.forEach(function (it) {
      // 0 — верхний лист ещё внизу экрана, 1 — он доехал до верха нижнего листа
      var t = it.sheet.getBoundingClientRect().top;
      var from = vh, to = Math.max(it.top, 0);
      var k = (from - t) / (from - to);
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      it.pin.style.setProperty('--lst-k', k.toFixed(3));
    });
  }

  var raf = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; tick(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  // высота блоков может поменяться (подбор справки, шрифты) — пересчитываем
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(layout);
    items.forEach(function (it) { ro.observe(it.pin); });
  }
  layout();
})();
