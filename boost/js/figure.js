/* Нарисованная модель для примерочной: верх, низ и обувь — отдельные слои SVG.
   Каждая вещь из data.js ссылается сюда полем look. */
(function () {
  var SKIN = '#efd3bf', SKIN_D = '#ddb79e', HAIR = '#6e4c36';
  var HF = "font-family:'Exo 2',sans-serif;font-style:italic;font-weight:900";

  function mirror(x) { return 300 - x; }
  // зеркалим путь из пар координат "x y" по вертикальной оси x=150
  function mir(d) {
    return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (m, x, y) { return mirror(+x) + ' ' + y; });
  }
  function pair(d, fill, extra) {
    return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>' +
           '<path d="' + mir(d) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }

  /* ---------- тело ---------- */
  var BODY =
    '<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffb3d6" stop-opacity=".85"/><stop offset="1" stop-color="#ff6aa8" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="150" cy="612" rx="125" ry="34" fill="url(#glow)"/>' +
    '<ellipse cx="150" cy="626" rx="82" ry="8" fill="rgba(20,8,40,.45)"/>' +
    pair('M104 122 L80 135 L62 300 L84 306 L102 190 Z', SKIN) +
    '<path d="M104 120 Q150 108 196 120 L200 300 L100 300 Z" fill="' + SKIN + '"/>' +
    '<path d="M104 298 L196 298 L190 584 L160 584 L150 340 L140 584 L110 584 Z" fill="' + SKIN + '"/>' +
    '<path d="M138 90 L162 90 L164 122 Q150 130 136 122 Z" fill="' + SKIN_D + '"/>';

  var HEAD =
    '<ellipse cx="121" cy="68" rx="5" ry="8" fill="' + SKIN_D + '"/><ellipse cx="179" cy="68" rx="5" ry="8" fill="' + SKIN_D + '"/>' +
    '<ellipse cx="150" cy="64" rx="29" ry="34" fill="' + SKIN + '"/>' +
    '<path d="M121 62 Q116 24 150 22 Q186 22 180 60 Q172 38 150 40 Q130 40 121 62 Z" fill="' + HAIR + '"/>' +
    '<g class="face face--calm"><circle cx="139" cy="68" r="3" fill="#2a2230"/><circle cx="161" cy="68" r="3" fill="#2a2230"/>' +
    '<path d="M143 84 Q150 88 157 84" stroke="#8a4a4a" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>' +
    '<g class="face face--happy"><path d="M133 70 Q139 62 145 70 M155 70 Q161 62 167 70" stroke="#2a2230" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="131" cy="80" rx="6" ry="3.5" fill="#ff7aa8" opacity=".55"/><ellipse cx="169" cy="80" rx="6" ry="3.5" fill="#ff7aa8" opacity=".55"/>' +
    '<path d="M140 81 Q150 95 160 81 Z" fill="#b2434f"/></g>';

  var HANDS = '<ellipse cx="73" cy="328" rx="11" ry="14" fill="' + SKIN + '"/><ellipse cx="227" cy="328" rx="11" ry="14" fill="' + SKIN + '"/>';

  /* ---------- верх ---------- */
  function hoodie(c, dark, string, print) {
    return '<path d="M112 126 C108 84 192 84 188 126 Q150 112 112 126 Z" fill="' + dark + '"/>' +
      pair('M104 122 L76 136 L56 300 L88 308 L100 196 Z', c) +
      pair('M56 296 L88 304 L87 320 L57 314 Z', dark) +
      '<path d="M104 118 Q150 106 196 118 L204 196 L206 318 Q150 328 94 318 L96 196 Z" fill="' + c + '"/>' +
      '<path d="M96 196 L98 300 Q104 250 104 200 Z M204 196 L202 300 Q196 250 196 200 Z" fill="rgba(0,0,0,.12)"/>' +
      '<path d="M94 304 Q150 314 206 304 L206 320 Q150 330 94 320 Z" fill="' + dark + '"/>' +
      '<path d="M124 116 Q150 144 176 116 Q150 128 124 116 Z" fill="' + dark + '"/>' +
      '<path d="M116 246 L184 246 L192 292 Q150 298 108 292 Z" fill="rgba(0,0,0,.10)" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>' +
      '<path d="M141 126 L139 176 M159 126 L161 172" stroke="' + string + '" stroke-width="3" stroke-linecap="round"/>' +
      print;
  }
  function longsleeve(c, dark, print) {
    return pair('M106 122 L82 134 L64 300 L90 306 L102 192 Z', c) +
      pair('M64 294 L90 300 L89 314 L65 309 Z', dark) +
      '<path d="M106 120 Q150 110 194 120 L198 196 L198 312 Q150 318 102 312 L102 196 Z" fill="' + c + '"/>' +
      '<path d="M128 114 Q150 134 172 114" stroke="' + dark + '" stroke-width="6" fill="none"/>' +
      '<path d="M102 196 L102 306 Q108 250 108 200 Z M198 196 L198 306 Q192 250 192 200 Z" fill="rgba(0,0,0,.08)"/>' +
      print;
  }
  var TOPS = {
    base: longsleeve('#f4f3f1', '#dcdad6', '') ,
    hoodieRep: hoodie('#18181c', '#0c0c0f', '#e7e7e7',
      '<text x="150" y="200" text-anchor="middle" style="' + HF + ';font-size:27px" fill="#e8b43a" transform="rotate(-6 150 196)">OWNERS</text>' +
      '<text x="150" y="226" text-anchor="middle" style="' + HF + ';font-size:17px" fill="#e8b43a" transform="rotate(-6 150 222)">CLUB</text>'),
    hoodieFog: hoodie('#4b2f28', '#3a231d', '#4b2f28',
      '<text x="150" y="184" text-anchor="middle" style="font-family:\'Exo 2\',sans-serif;font-weight:600;font-size:10px;letter-spacing:2px" fill="#ecdcc8" transform="rotate(-8 150 190)">FEAR OF GOD</text>' +
      '<text x="150" y="202" text-anchor="middle" style="font-family:\'Exo 2\',sans-serif;font-weight:800;font-size:14px;letter-spacing:1px" fill="#ecdcc8" transform="rotate(-8 150 198)">ESSENTIALS</text>'),
    longArmy: longsleeve('#cbcbcf', '#b2b2b7',
      '<circle cx="150" cy="166" r="9" fill="#23315f"/><circle cx="150" cy="166" r="4" fill="#d43a3a"/>' +
      '<text x="150" y="206" text-anchor="middle" style="font-family:\'Exo 2\',sans-serif;font-weight:900;font-size:30px" fill="#1d1d21">ARMY</text>')
  };

  /* ---------- низ ---------- */
  function legs(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
  var BOTTOMS = {
    base: legs('M102 296 L198 296 L200 590 L156 590 L150 350 L144 590 L100 590 Z', '#4a4d55'),
    jeansB2: legs('M100 296 L200 296 L208 588 L156 588 L150 350 L144 588 L92 588 Z', '#6b7386') +
      '<path d="M100 296 L200 296 L200 306 L100 306 Z" fill="#596072"/>' +
      '<path d="M150 306 L150 344 M104 308 L97 584 M196 308 L203 584" stroke="#525a6b" stroke-width="2" fill="none"/>' +
      '<ellipse cx="122" cy="440" rx="9" ry="60" fill="#fff" opacity=".07"/><ellipse cx="178" cy="440" rx="9" ry="60" fill="#fff" opacity=".07"/>' +
      '<path d="M96 560 Q120 554 144 560 M95 574 Q120 568 145 574 M156 560 Q180 554 204 560 M155 574 Q180 568 205 574" stroke="#525a6b" stroke-width="1.6" fill="none"/>',
    pantsNike: legs('M102 296 L198 296 L192 556 L158 558 L150 350 L142 558 L108 556 Z', '#d0d1d5') +
      '<path d="M108 548 L142 550 L140 574 L112 574 Z M192 548 L158 550 L160 574 L188 574 Z" fill="#b8b9be"/>' +
      '<path d="M104 302 L110 548 M196 302 L190 548" stroke="#3a3d45" stroke-width="2.6" fill="none"/>' +
      '<path d="M102 296 L198 296 L198 308 L102 308 Z" fill="#bfc0c5"/>' +
      '<path d="M146 308 L144 330 M154 308 L156 330" stroke="#8d8f95" stroke-width="2" stroke-linecap="round"/>',
    pantsMM: legs('M98 296 L202 296 L212 592 L156 592 L150 350 L144 592 L88 592 Z', '#1f2025') +
      '<path d="M98 296 L202 296 L202 308 L98 308 Z" fill="#17181c"/>' +
      '<path d="M124 310 L118 590 M176 310 L182 590" stroke="#383a42" stroke-width="2" fill="none"/>' +
      '<path d="M150 308 L150 346" stroke="#383a42" stroke-width="2"/>'
  };

  /* ---------- обувь: правая нога в локальных координатах (пятка 0, носок 68, земля 0) ---------- */
  var SHOE_R = {
    base: '<path d="M2 -30 Q4 -40 18 -40 L30 -38 Q44 -28 60 -20 Q68 -16 66 -10 L2 -10 Z" fill="#f2f1ee"/>' +
          '<path d="M0 -12 L68 -12 Q70 -4 66 0 L2 0 Q-1 -6 0 -12 Z" fill="#d7d5d0"/>',
    nb9060: '<path d="M2 -30 Q4 -42 18 -43 L30 -40 Q44 -30 58 -22 Q68 -18 66 -10 L2 -10 Z" fill="#8e9197"/>' +
            '<path d="M8 -36 Q28 -30 46 -18 L30 -12 Q20 -24 6 -26 Z" fill="#6c6f75"/>' +
            '<path d="M36 -30 L44 -24 M40 -33 L48 -26" stroke="#c9cbce" stroke-width="2" stroke-linecap="round"/>' +
            '<path d="M-1 -14 Q12 -10 24 -16 Q42 -10 58 -16 Q70 -12 68 -6 Q70 2 62 1 L2 1 Q-4 -4 -1 -14 Z" fill="#c3c5c8"/>' +
            '<path d="M4 -6 Q18 -2 30 -7 Q46 -2 62 -6" stroke="#9fa2a6" stroke-width="1.6" fill="none"/>',
    af1: '<path d="M3 -46 Q13 -51 23 -47 L23 -42 L3 -42 Z" fill="#2b2b2b"/>' +
         '<path d="M4 -44 L22 -45 Q30 -33 44 -26 Q62 -22 66 -12 L2 -12 Z" fill="#8a8d92"/>' +
         '<path d="M6 -40 L26 -42 L28 -34 L8 -31 Z" fill="#76797e"/>' +
         '<path d="M12 -22 Q36 -15 58 -27 Q40 -17 14 -16 Z" fill="#1c1c1f"/>' +
         '<path d="M0 -13 L68 -13 Q71 -4 66 1 L2 1 Q-2 -6 0 -13 Z" fill="#3b3c40"/>' +
         '<path d="M1 -9 L67 -9" stroke="#55565b" stroke-width="1.5"/>',
    timb: '<path d="M5 -60 Q15 -67 26 -60 Q15 -63 5 -60 Z" fill="#efe2c8"/>' +
          '<path d="M3 -60 Q15 -64 27 -60 L27 -53 L3 -53 Z" fill="#2c2c30"/>' +
          '<path d="M4 -55 L26 -55 L28 -30 Q46 -26 60 -20 Q68 -16 66 -10 L2 -10 Z" fill="#202023"/>' +
          '<path d="M26 -50 L32 -46 M27 -43 L34 -39 M28 -36 L37 -32" stroke="#3d3d42" stroke-width="2.4" stroke-linecap="round"/>' +
          '<circle cx="25" cy="-50" r="1.6" fill="#b8955a"/><circle cx="26" cy="-43" r="1.6" fill="#b8955a"/><circle cx="27" cy="-36" r="1.6" fill="#b8955a"/>' +
          '<path d="M0 -12 L68 -12 Q71 -2 66 2 L2 2 Q-2 -6 0 -12 Z" fill="#111113"/>' +
          '<path d="M6 2 L6 5 M16 2 L16 5 M26 2 L26 5 M36 2 L36 5 M46 2 L46 5 M56 2 L56 5" stroke="#111113" stroke-width="4"/>'
  };
  function shoes(k) {
    var s = SHOE_R[k];
    return '<g transform="translate(156 620) scale(1.12)">' + s + '</g>' +
           '<g transform="translate(144 620) scale(-1.12 1.12)">' + s + '</g>';
  }

  window.Figure = {
    svg: function (look) {
      return '<svg viewBox="0 0 300 640" xmlns="http://www.w3.org/2000/svg">' +
        '<g class="fig">' + BODY +
        '<g class="layer" data-layer="shoes">' + shoes(look.shoes) + '</g>' +
        '<g class="layer" data-layer="bottom">' + BOTTOMS[look.bottom] + '</g>' +
        '<g class="layer" data-layer="top">' + TOPS[look.top] + '</g>' +
        '<g class="head">' + HEAD + '</g>' + HANDS +
        '</g></svg>';
    },
    layer: function (cat, key) {
      if (cat === 'top') return TOPS[key];
      if (cat === 'bottom') return BOTTOMS[key];
      return shoes(key);
    }
  };
})();
