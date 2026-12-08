/* =========================================================
   MINUS 40 — блок «Почти sold out»: «последние штуки»
   Когда блок появляется на экране, огромная цифра за курткой
   и счётчик «Осталось» бегут с 5 до 1, полоска заполняется.
   (08.12: было 30 → 2, но это спорило с текстом про штучный товар.
   Теперь каждый размер в одном экземпляре: 5 размеров = 5 курток, остался последний)
   (Тепловизор и иней убраны 08.12, старая версия — _src/do-pravok-08-12-vecher/sold-fx.js)
   ========================================================= */
(() => {
  const sec = document.getElementById("hit");
  if (!sec) return;
  const stage = sec.querySelector(".v1-stage");
  if (!stage) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* огромная цифра за курткой */
  const big = document.createElement("div");
  big.className = "fx-big"; big.setAttribute("aria-hidden", "true");
  big.innerHTML = "<b>1</b><span>остался</span>";
  stage.before(big);
  const bigNum = big.querySelector("b"), bigWord = big.querySelector("span");

  const stockBar = sec.querySelector(".stock span");
  const stockTxt = sec.querySelector(".stock-txt b"), stockWord = sec.querySelector(".stock-txt span");
  const soldTxt = sec.querySelector(".v1-left-top .small");
  sec.dataset.fx = "2";

  let run = 0;
  function runCount() {
    const id = ++run, t0 = performance.now(), dur = reduce ? 0 : 1800;
    sec.classList.remove("fx-done");
    const step = now => {
      if (id !== run) return;
      const p = dur ? clamp((now - t0) / dur, 0, 1) : 1;
      const e = 1 - Math.pow(1 - p, 3);              // в конце замедляется
      const left = Math.round(5 - 4 * e), word = left === 1 ? "остался" : "осталось";
      bigNum.textContent = left; bigWord.textContent = word;
      if (stockTxt) stockTxt.textContent = left + " из 5";
      if (stockWord) stockWord.textContent = word[0].toUpperCase() + word.slice(1);
      if (soldTxt) soldTxt.innerHTML = `<b>Хит дропа</b> · разобрали ${5 - left} из&nbsp;5`;
      if (stockBar) stockBar.style.width = (100 * (5 - left) / 5).toFixed(1) + "%";
      if (p < 1) requestAnimationFrame(step); else sec.classList.add("fx-done");
    };
    requestAnimationFrame(step);
  }

  /* счёт запускается каждый раз, когда блок заново появляется на экране */
  if ("IntersectionObserver" in window) {
    let visible = false;
    new IntersectionObserver(([en]) => {
      const was = visible; visible = en.isIntersecting;
      if (visible && !was) runCount();
    }, { threshold: .3 }).observe(sec);
  } else sec.classList.add("fx-done");
})();
