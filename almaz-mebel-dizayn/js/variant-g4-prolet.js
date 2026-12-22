(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  var sec = $('#hero'), sb = $('.sb', sec), li = $$('.sb-l li', sec), caps = $$('.caps li', sec), glass = $('.sb-gl', sec), fly = $('.fly', sec), FLY = .58, cur = -2, cc = -2;
  var place = function (w, h) { return w > 900 ? { x: w * .7, y: h * .53, r: Math.min(w * .215, h * .4) } : { x: w * .5, y: h * .45, r: Math.min(w * .42, h * .23) }; };
  var gem = window.almazSborka(glass, { photo: window.ALMAZ_FOTO, place: place, anchors: innerWidth > 900 ? undefined : [[-.72, -.95], [.8, -.9], [-.75, .85], [.8, .8], [.05, 1.15]] });
  if (calm) { li.forEach(function (x) { x.classList.add('was'); }); return; }

  var trip = null, CAP = [[.10, .27], [.39, .56], [.69, .82], [.90, .985]];
  function steps(p) {
    var n = p < .02 ? 0 : Math.min(4, Math.floor(p + .12)), fin = p > 5.25, k = fin ? 9 : n; if (k === cur) return; cur = k;
    li.forEach(function (x, i) { x.classList.toggle('now', !fin && i === n); x.classList.toggle('was', fin || i < n); });
    sb.classList.toggle('fin', fin);
  }
  function scroll() {
    var r = sec.getBoundingClientRect(), x = cl(-r.top / (r.height - innerHeight)), t = cl(x / FLY), p = cl((x - FLY - .02) / (.98 - FLY)) * 6.5;
    if (trip) trip.set(t, cl((x - FLY + .012) / .03)); if (gem) gem.set(p);
    sb.style.setProperty('--go', cl(t / .055).toFixed(3)); sb.classList.toggle('away', t > .05);
    sb.classList.toggle('sobr', x > FLY); steps(p);
    var c = -1; if (trip) CAP.forEach(function (q, i) { if (t > q[0] && t < q[1]) c = i; });
    if (c !== cc) { cc = c; caps.forEach(function (x, i) { x.classList.toggle('on', i === c); }); }
  }
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();

  function start(w, h) {
    var big = w > 900, hh = big ? h : Math.min(h * .64, w * 1.4), s = Math.max(w / (big ? 2720 : 1040), hh / 1275);
    return { f: 1700 * s, x: big ? (w - 2720 * s) * .14 + 1613 * s : w / 2 + (1613 - 1284) * s, y: (hh - 1275 * s) * (big ? .6 : .5) + 580 * s };
  }
  function launch() {
    trip = window.almazPolet(fly, { photo: function (n) { return window.POLET_FOTO ? window.POLET_FOTO[n] : 'img-g4/' + n + '.webp'; }, start: start, ready: function () { sb.classList.add('fly-on'); scroll(); } });
    if (!trip) { FLY = .04; sec.classList.add('no-fly'); scroll(); }   // нет видеокарты: сразу сборка алмаза поверх обычного фото
  }
  function go() {
    if (location.protocol !== 'file:') { launch(); return; }
    var s = document.createElement('script'); s.src = 'js/almaz-polet-foto.js'; s.onload = s.onerror = launch; document.head.appendChild(s);
  }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
