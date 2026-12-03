/* Вариант 08 «Барантал»: высота шапки -> --hdr, чтобы первое фото начиналось от верха окна, под шапкой. */
(function () {
  var head = document.querySelector('header.top');
  if (!head) return;
  function set() { document.documentElement.style.setProperty('--hdr', head.offsetHeight + 'px'); }
  set();
  addEventListener('resize', set);
  addEventListener('load', set);
})();
