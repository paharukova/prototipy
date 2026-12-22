window.room = (function () {
  'use strict';
  var H = 262, Y = 350, o, n;
  function P(x, y, z) { return ((x - y) * .866).toFixed(1) + ',' + ((x + y) * .5 - z).toFixed(1); }
  function poly(c, pts, more) { o += '<polygon class="' + c + '" points="' + pts.join(' ') + '"' + (more || '') + '/>'; }
  function fy(c, x0, x1, y, z0, z1, m) { poly(c, [P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], m); }
  function fx(c, y0, y1, x, z0, z1, m) { poly(c, [P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], m); }
  function ft(c, x0, x1, y0, y1, z, m) { poly(c, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], m); }
  function box(c, x0, x1, y0, y1, z0, z1) { ft(c + ' t', x0, x1, y0, y1, z1); fx(c + ' x', y0, y1, x1, z0, z1); fy(c + ' y', x0, x1, y1, z0, z1); }
  function line(c, a, b) { o += '<path class="' + c + '" d="M' + a + 'L' + b + '"/>'; }
  function mod(f) { o += '<g class="m" style="--i:' + (n++) + '">'; f(); o += '</g>'; }

  function low(a, b, kind) {
    mod(function () {
      box('kick', a, b, 0, 54, 0, 10); box('fac', a, b, 0, 58, 10, 86);
      if (kind === 'oven') { fy('steel', a + 3, b - 3, 58, 22, 82); fy('glass', a + 7, b - 7, 58, 28, 66); line('hand', P(a + 9, 58, 72), P(b - 9, 58, 72)); }
      else if (kind === 'draw') { line('seam', P(a, 58, 60), P(b, 58, 60)); line('seam', P(a, 58, 36), P(b, 58, 36)); }
    });
  }
  function lowL(a, b, kind) {
    mod(function () {
      box('kick', 0, 54, a, b, 0, 10); box('fac', 0, 58, a, b, 10, 86);
      if (kind === 'draw') { line('seam', P(58, a, 60), P(58, b, 60)); line('seam', P(58, a, 36), P(58, b, 36)); }
    });
  }
  function split(a, b, w) { var k = Math.max(1, Math.round((b - a) / w)), r = [], i; for (i = 0; i < k; i++) r.push([a + (b - a) / k * i, a + (b - a) / k * (i + 1)]); return r; }

  function kitchen(s, L) {
    var up = s.high ? 256 : 214, corner = s.shape === 'corner' || s.shape === 'u';
    var tall = L >= 270 && s.shape !== 'u', end = tall ? L - 60 : L, from = corner ? 60 : 0, leg = 230;
    fy('top y', 0, end, .5, 90, 146); if (corner) fx('top x', 0, leg, .5, 90, 146);
    fy('led', 0, end, .8, 118, 146); if (corner) fx('led', 0, 205, .8, 118, 146);
    if (corner) mod(function () { box('fac', 0, 60, 0, 60, 10, 86); });
    var ms = split(from, end, 60);
    ms.forEach(function (m, i) { low(m[0], m[1], !tall && i === ms.length - 1 ? 'oven' : i % 2 ? 'draw' : ''); });
    mod(function () {
      box('top', 0, end, 0, 61, 86, 90);
      var hm = ms[ms.length - 1], c = (hm[0] + hm[1]) / 2;
      ft('glass', c - 27, c + 27, 9, 51, 90.4);
      [[-13, 20], [13, 20], [-13, 40], [13, 40]].forEach(function (q) { var p = P(c + q[0], q[1], 90.6).split(','); o += '<ellipse class="ring" cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="4.6"/>'; });
      if (!corner && ms.length > 2) sink(ms[1][0] + 4, ms[1][1] - 4);
    });
    split(0, end, 60).forEach(function (m) { mod(function () { box('fac', m[0], m[1], 0, 35, 146, up); }); });
    if (tall) mod(function () {
      box('kick', end, L, 0, 56, 0, 10); box('fac', end, L, 0, 60, 10, up);
      fy('steel', end + 4, L - 4, 60, 76, 136); fy('glass', end + 8, L - 8, 60, 82, 122); line('hand', P(end + 10, 60, 128), P(L - 10, 60, 128));
      fy('steel', end + 4, L - 4, 60, 140, 176); fy('glass', end + 8, L - 18, 60, 145, 171);
      line('seam', P(end, 60, 180), P(L, 60, 180)); line('seam', P(end, 60, 72), P(L, 60, 72));
    });
    if (corner) {
      split(60, leg, 57).forEach(function (m, i) { lowL(m[0], m[1], i % 2 ? '' : 'draw'); });
      mod(function () { box('top', 0, 61, 61, leg + 1, 86, 90); ft('steel', 14, 48, 110, 160, 90.4); ft('basin', 18, 44, 114, 156, 90.6); tap(12, 135); });
      split(35, 205, 57).forEach(function (m) { mod(function () { box('fac', 0, 35, m[0], m[1], 146, up); }); });
    }
    if (s.shape === 'u') {
      split(61, 220, 53).forEach(function (m) { mod(function () { box('kick', L - 54, L - 4, m[0], m[1], 0, 10); box('fac', L - 58, L, m[0], m[1], 10, 86); }); });
      mod(function () { box('top', L - 61, L + 1, 61, 222, 86, 90); });
    }
    if (s.shape === 'island') {
      var w = Math.max(130, Math.min(250, L * .6)), a = Math.max(70, (L - w) / 2 + 20), b = a + w;
      ft('shade', a - 6, b + 26, 186, 288, .2);
      split(a, b - 32, 58).forEach(function (m) { mod(function () { box('kick', m[0], m[1], 192, 272, 0, 8); box('fac', m[0], m[1], 190, 276, 8, 86); }); });
      mod(function () { // ячейки для вина, как в настоящей кухне клиента
        box('wood', b - 32, b, 190, 276, 0, 86);
        for (var i = 0; i < 4; i++) { fy('cell', b - 29, b - 17, 276, 6 + i * 20, 22 + i * 20); fy('cell', b - 15, b - 3, 276, 6 + i * 20, 22 + i * 20); }
      });
      mod(function () { box('top', a - 4, b + 6, 184, 282, 86, 91); });
      mod(function () {
        [.3, .7].forEach(function (k) {
          var x = a + w * k; line('cord', P(x, 233, H + 26), P(x, 233, 196));
          var p = P(x, 233, 186).split(',').map(Number);
          o += '<path class="lamp" d="M' + (p[0] - 6) + ' ' + (p[1] - 12) + 'h12l9 18h-30z"/><ellipse class="glow" cx="' + p[0] + '" cy="' + (p[1] + 6) + '" rx="15" ry="4"/>';
        });
      });
    }
  }
  function tap(x, y) { var p = P(x, y, 90).split(',').map(Number); o += '<path class="tap" d="M' + p[0] + ' ' + p[1] + 'v-24q0-8 8-6t9 11"/>'; }
  function sink(a, b) { ft('steel', a, b, 14, 48, 90.4); ft('basin', a + 4, b - 4, 18, 44, 90.6); tap((a + b) / 2, 11); }

  function wardrobe(s, a, b, z) {
    var bays = split(a, b, 90); if (bays.length < 2) bays = split(a, b, (b - a) / 2);
    mod(function () {
      box('fac', a, b, 0, 60, 0, z);
      var id = 'in' + n;
      o += '<clipPath id="' + id + '"><polygon points="' + [P(a + 3, 60, 6), P(b - 3, 60, 6), P(b - 3, 60, z - 5), P(a + 3, 60, z - 5)].join(' ') + '"/></clipPath><g clip-path="url(#' + id + ')">';
      fy('in-back', a, b, 4, 0, z); ft('in-bot', a, b, 4, 60, 6);
      bays.forEach(function (q, i) {
        fx('in-side', 4, 60, q[0] + 2, 0, z);
        function shelf(h) { ft('in-shelf', q[0] + 2, q[1], 4, 57, h); fy('in-edge', q[0] + 2, q[1], 57, h - 3, h); }
        if (i % 2) {
          [z - 40, z - 84, z - 128, z - 172].forEach(function (h, k) { shelf(h); if (k) for (var j = 0; j < 2; j++) fy('cloth c' + (k + j) % 4, q[0] + 10 + j * 36, q[0] + 40 + j * 36, 46, h, h + 13 + j * 5); });
          [0, 1].forEach(function (k) { fy('drawer', q[0] + 3, q[1], 57, 8 + k * 30, 36 + k * 30); });
        } else {
          shelf(z - 32); line('rod', P(q[0], 32, z - 46), P(q[1], 32, z - 46));
          for (var j = 0; j * 12 < q[1] - q[0] - 24; j++) fy('cloth c' + j % 4, q[0] + 9 + j * 12, q[0] + 19 + j * 12, 34, z - 125 - (j * 17) % 34, z - 49);
          fy('drawer', q[0] + 3, q[1], 57, 8, 36); shelf(39);
        }
      });
      o += '</g>';
      bays.forEach(function (q, i) {
        var w = q[1] - q[0], y = 61 + i % 2 * 2, k = bays.length > 2 ? 1 : 0, go = i > k ? bays[k][0] - q[0] + i * 3 : 0;
        o += '<g class="door" style="--gx:' + (go * .866).toFixed(1) + 'px;--gy:' + (go * .5).toFixed(1) + 'px">';
        fy(s.mirror && i % 2 ? 'mirror' : 'fac y', q[0] + (i ? -2 : 1), q[1] + (i < bays.length - 1 ? 2 : -1), y, 5, z - 4);
        if (s.mirror && i % 2) poly('ray', [P(q[0] + w * .2, y, 5), P(q[0] + w * .42, y, 5), P(q[0] + w * .8, y, z - 4), P(q[0] + w * .58, y, z - 4)]);
        else line('seam', P(q[0] + 1, y, z * .5), P(q[1] - 1, y, z * .5));
        line('grip', P(q[1] - 7, y, z * .42), P(q[1] - 7, y, z * .58));
        o += '</g>';
      });
    });
  }
  function wardLeg(z) {
    split(60, 230, 85).forEach(function (m, i) { mod(function () { box('fac', 0, 60, m[0], m[1], 0, z); line('grip', P(60, i ? m[0] + 7 : m[1] - 7, z * .42), P(60, i ? m[0] + 7 : m[1] - 7, z * .58)); }); });
  }
  function hall(s, L) {
    var z = s.high ? 256 : 220, from = 0, a;
    if (s.shape === 'corner') { mod(function () { box('fac', 0, 60, 0, 60, 0, z); }); a = 60; }
    else { a = Math.max(80, Math.round(L * .5)); wardrobe(s, from, a, z); }
    var e = L;
    mod(function () { fy('wood y', a, e, 3, 44, 204); for (var x = a + 9; x < e; x += 9) line('slat', P(x, 3, 44), P(x, 3, 204)); });
    mod(function () {
      box('fac', a, e, 0, 34, 206, Math.min(z, 236));
      for (var x = a + 16, k = 0; x < e - 34 && k < 5; x += 21, k++) { line('hand', P(x, 3, 168), P(x, 9, 166)); if (k % 2 === 0) fy('cloth c' + k % 4, x - 9, x + 11, 11, 88 + k * 4, 167); }
      if (e - a > 60) fy('mirror', e - 30, e - 6, 5, 60, 196);
    });
    mod(function () { box('fac', a, e, 0, 42, 6, 40); line('seam', P((a + e) / 2, 42, 6), P((a + e) / 2, 42, 40)); box('soft', a + 1, e - 1, 2, 42, 40, 48); });
    if (s.shape === 'corner') wardLeg(z);
  }

  return function (svg, s) {
    var L = s.len * 100, X = Math.max(L + (s.shape === 'niche' ? 60 : 80), 390), i; o = ''; n = 0;
    ft('floor', 0, X, 0, Y, 0);
    for (i = 1; i * 22 < Y; i++) { line('plank', P(0, i * 22, 0), P(X, i * 22, 0)); for (var k = 0; k < 3; k++) { var q = (i * 97 + k * 260) % X; line('plank', P(q, (i - 1) * 22, 0), P(q, i * 22, 0)); } }
    fy('wall-b', 0, X, 0, 0, H); fx('wall-l', 0, Y, 0, 0, H);
    fy('base', 0, X, .4, 0, 7); fx('base', 0, Y, .4, 0, 7);
    fx('frame', 236, 336, 0, 92, 224); fx('sky', 242, 284, .3, 98, 218); fx('sky', 288, 330, .3, 98, 218); box('frame', 0, 9, 230, 342, 88, 92);
    ft('sun', 70, 200, 250, 330, .3);
    ft('cut', -9, X, -9, 0, H); ft('cut', -9, 0, 0, Y, H); fx('cut', -9, 0, X, 0, H); fy('cut', -9, 0, Y, 0, H);
    if (s.type === 'kuhnya') kitchen(s, L);
    else if (s.type === 'shkaf') {
      var z = s.high ? 256 : 224;
      if (s.shape === 'corner') { mod(function () { box('fac', 0, 60, 0, 60, 0, z); }); wardrobe(s, 60, Math.max(L, 180), z); wardLeg(z); }
      else wardrobe(s, 0, L, z);
    } else hall(s, L);
    if (s.shape === 'niche') { box('wall', L, L + 34, 0, 72, 0, H - .5); }
    var e = s.type === 'shkaf' && s.shape === 'corner' ? Math.max(L, 180) : L;
    line('dim', P(0, -9, H + 16), P(e, -9, H + 16)); line('dim', P(0, -9, H + 10), P(0, -9, H + 22)); line('dim', P(e, -9, H + 10), P(e, -9, H + 22));
    var t = P(e / 2, -9, H + 26).split(',');
    o += '<text transform="translate(' + t[0] + ' ' + t[1] + ') rotate(30) skewX(30)">' + s.len.toFixed(1).replace('.', ',') + ' м</text>';
    var x0 = (-9 - Y) * .866 - 6, x1 = X * .866 + 6, y0 = -H - 52, y1 = (X + Y) * .5 + 8;
    svg.setAttribute('viewBox', [x0, y0, x1 - x0, y1 - y0].map(function (v) { return v.toFixed(0); }).join(' '));
    svg.classList.toggle('build', !!s.build);
    svg.innerHTML = o;
  };
})();
