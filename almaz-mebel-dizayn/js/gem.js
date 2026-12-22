(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var F = [
    ['16,112 96,24 144,112', 1],
    ['96,24 192,24 144,112', 2],
    ['192,24 144,112 240,112', 0],
    ['192,24 288,24 240,112', 2],
    ['288,24 368,112 240,112', 1],
    ['16,112 80,112 192,280', 2],
    ['80,112 144,112 192,280', 0],
    ['144,112 240,112 192,280', 1],
    ['240,112 304,112 192,280', 0],
    ['304,112 368,112 192,280', 2]
  ];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gems = [];
  var n = 0;

  function el(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function build(host) {
    var id = 'gem-sheen-' + (n++);
    var svg = el('svg', { viewBox: '0 0 384 304', preserveAspectRatio: 'xMidYMid meet' });
    var defs = el('defs', {});
    var g = el('linearGradient', { id: id, gradientUnits: 'userSpaceOnUse', x1: '0', y1: '0', x2: '260', y2: '160' });
    [[0, 'var(--gem-a)', 0], [0.38, 'var(--gem-a)', 0], [0.44, 'var(--gem-a)', 0.3], [0.49, '#ffffff', 0.85], [0.54, 'var(--gem-b)', 0.3], [0.62, 'var(--gem-b)', 0], [1, 'var(--gem-b)', 0]]
      .forEach(function (s) {
        var st = el('stop', { offset: s[0] });
        st.setAttribute('style', 'stop-color:' + s[1] + ';stop-opacity:' + s[2]);
        g.appendChild(st);
      });
    defs.appendChild(g);
    svg.appendChild(defs);

    var base = el('g', { 'class': 'gem-base' });
    var sheen = el('g', { 'class': 'gem-sheen', fill: 'url(#' + id + ')' });
    var lines = el('g', { 'class': 'gem-lines' });
    F.forEach(function (f) {
      base.appendChild(el('polygon', { points: f[0], 'class': 'gem-f t' + f[1] }));
      sheen.appendChild(el('polygon', { points: f[0] }));
      lines.appendChild(el('polygon', { points: f[0] }));
    });
    svg.appendChild(base);
    svg.appendChild(sheen);
    svg.appendChild(lines);

    var sp = el('g', { 'class': 'gem-sparks' });
    [[330, 30, 1], [356, 60, 0.6], [40, 70, 0.7]].forEach(function (s, i) {
      var r = 10 * s[2];
      var p = el('path', {
        d: 'M' + s[0] + ',' + (s[1] - r) + ' Q' + s[0] + ',' + s[1] + ' ' + (s[0] + r) + ',' + s[1] +
           ' Q' + s[0] + ',' + s[1] + ' ' + s[0] + ',' + (s[1] + r) +
           ' Q' + s[0] + ',' + s[1] + ' ' + (s[0] - r) + ',' + s[1] +
           ' Q' + s[0] + ',' + s[1] + ' ' + s[0] + ',' + (s[1] - r) + 'Z',
        'class': 'gem-spark s' + i
      });
      sp.appendChild(p);
    });
    svg.appendChild(sp);

    host.appendChild(svg);
    gems.push({ host: host, grad: g, svg: svg });
  }

  function update() {
    var vh = window.innerHeight;
    gems.forEach(function (o) {
      var r = o.host.getBoundingClientRect();
      var p = (vh - r.top) / (vh + r.height);
      p = Math.max(0, Math.min(1, p));
      var x = -360 + p * 900;
      o.grad.setAttribute('gradientTransform', 'translate(' + x.toFixed(1) + ' ' + (x * 0.25).toFixed(1) + ')');
      o.host.style.setProperty('--gem-p', p.toFixed(3));
    });
  }

  function init() {
    document.querySelectorAll('.gem').forEach(build);
    if (reduce) {
      gems.forEach(function (o) { o.grad.setAttribute('gradientTransform', 'translate(60 15)'); });
      return;
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
