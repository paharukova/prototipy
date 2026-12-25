/* Версия 24 (тёмный тёплый визуал): большая надпись «ГК Санэпидаудит-Кузбасс» на первом экране
   подгоняется точно под ширину страницы. На компьютере — одна строка, на телефоне — три. */
(function () {
  var box = document.querySelector(".esp-word");
  if (!box) return;
  var word = box.querySelector("span");
  function fit() {
    var cs = getComputedStyle(box);
    var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = "100px";
    var w = word.getBoundingClientRect().width;
    if (w > 0 && avail > 0) word.style.fontSize = Math.min(100 * avail / w, 160).toFixed(1) + "px";
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("load", fit);
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(fit, 80); });
})();
