(function(){
  var T = window.typo || function(s){return s;};
  var $ = function(s,r){return (r||document).querySelector(s);};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  /* шапка: прозрачная над видео, тёмная при прокрутке */
  var top = $('.top');
  if (top && !top.classList.contains('light')) {
    var onScroll = function(){ top.classList.toggle('solid', window.scrollY > 40); };
    onScroll(); window.addEventListener('scroll', onScroll, {passive:true});
  }
  var burger = $('.burger');
  if (burger) burger.addEventListener('click', function(){ $('.nav').classList.toggle('open'); });
  $$('.nav a').forEach(function(a){ a.addEventListener('click', function(){ $('.nav').classList.remove('open'); }); });

  /* видео: играют, только когда видны */
  var vids = $$('video[data-auto]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function(){}); } else e.target.pause(); });
    }, {threshold:.15});
    vids.forEach(function(v){ v.muted = true; io.observe(v); });
  }

  /* карточки проектов */
  function card(p){
    var media = p.video
      ? '<video src="'+p.video+'" poster="'+p.poster+'" muted loop playsinline preload="none" data-auto></video><span class="cnt"><i class="ti ti-player-play"></i>видео</span>'
      : '<img src="'+p.photos[0]+'" alt="'+esc(p.t)+'" loading="lazy"><span class="cnt"><i class="ti ti-photo"></i>'+p.photos.length+' фото</span>';
    return '<a class="pcard" href="proekt.html?id='+p.id+'" data-dir="'+p.dir+'"><div class="pcard-ph">'+media+'</div><h3>'+esc(T(p.t))+'</h3><p>'+esc(T(window.DIRS[p.dir].t+' · '+p.short))+'</p></a>';
  }
  function observeNew(root){
    if (!('IntersectionObserver' in window)) return;
    $$('video[data-auto]', root).forEach(function(v){ v.muted = true; io.observe(v); });
  }
  var grid = $('#projects');
  if (grid && window.PROJECTS) {
    var limit = +grid.dataset.limit || 999;
    var only = grid.dataset.dir;
    var list = window.PROJECTS.filter(function(p){ return !only || p.dir === only; });
    var pick = grid.dataset.pick ? grid.dataset.pick.split(',') : null;
    if (pick) list = pick.map(function(id){ return window.PROJECTS.filter(function(p){return p.id===id;})[0]; }).filter(Boolean);
    var draw = function(dir){
      var l = list.filter(function(p){ return !dir || dir==='all' || p.dir===dir; }).slice(0, limit);
      grid.innerHTML = l.map(card).join('');
      observeNew(grid);
    };
    var start = (location.hash || '').replace('#','');
    draw(window.DIRS[start] ? start : 'all');
    var f = $('#filters');
    if (f) {
      var counts = {};
      list.forEach(function(p){ counts[p.dir] = (counts[p.dir]||0)+1; });
      f.innerHTML = '<button class="on" data-f="all">Все <sup>'+list.length+'</sup></button>' +
        Object.keys(window.DIRS).filter(function(k){return counts[k];}).map(function(k){
          return '<button data-f="'+k+'">'+window.DIRS[k].t+' <sup>'+counts[k]+'</sup></button>';
        }).join('');
      if (window.DIRS[start]) { $$('button', f).forEach(function(b){ b.classList.toggle('on', b.dataset.f===start); }); }
      f.addEventListener('click', function(e){
        var b = e.target.closest('button'); if (!b) return;
        $$('button', f).forEach(function(x){ x.classList.toggle('on', x===b); });
        draw(b.dataset.f);
        history.replaceState(null,'', b.dataset.f==='all' ? location.pathname : '#'+b.dataset.f);
      });
    }
  }
  /* число проектов на карточках направлений */
  $$('[data-count]').forEach(function(el){
    var n = window.PROJECTS.filter(function(p){return p.dir===el.dataset.count;}).length;
    var w = n%10===1&&n%100!==11 ? 'проект' : (n%10>=2&&n%10<=4&&(n%100<10||n%100>=20) ? 'проекта' : 'проектов');
    el.textContent = n+' '+w+' на сайте';
  });

  /* страница проекта */
  var pp = $('#proj');
  if (pp && window.PROJECTS) {
    var id = new URLSearchParams(location.search).get('id');
    var p = window.PROJECTS.filter(function(x){return x.id===id;})[0] || window.PROJECTS[1];
    document.title = p.t + ' — Мебель pro-ideal, Кемерово';
    $('#p-dir').textContent = window.DIRS[p.dir].t;
    $('#p-dir').href = 'proekty.html#'+p.dir;
    $('#p-title').textContent = T(p.t);
    $('#p-short').textContent = T(p.short);
    var g = '';
    if (p.video) g += '<video class="tall" src="'+p.video+'" poster="'+p.poster+'" muted loop playsinline controls data-auto></video>';
    p.photos.forEach(function(src,i){ g += '<img src="'+src+'" alt="'+esc(p.t)+', фото '+(i+1)+'" loading="lazy"'+(i===0&&!p.video&&p.photos.length%2===1?' class="tall"':'')+'>'; });
    $('#p-gallery').innerHTML = g;
    observeNew($('#p-gallery'));
    var tx = p.text.map(function(s){return '<p>'+esc(T(s))+'</p>';}).join('');
    if (p.list) tx += '<ul>'+p.list.map(function(s){return '<li>'+esc(T(s))+'</li>';}).join('')+'</ul>';
    if (p.after) tx += '<p>'+esc(T(p.after))+'</p>';
    if (p.needText) tx += '<p><span class="need">Нужно от&nbsp;вас</span> пара слов о&nbsp;проекте: материалы, фурнитура, что&nbsp;было важно клиенту</p>';
    $('#p-text').innerHTML = tx;
    $('#p-src').textContent = 'Фото и текст: ' + p.src;
    $('#p-type').textContent = window.DIRS[p.dir].t;
    var same = window.PROJECTS.filter(function(x){return x.dir===p.dir && x.id!==p.id;});
    if (same.length < 3) same = same.concat(window.PROJECTS.filter(function(x){return x.dir!==p.dir && x.id!==p.id;}));
    $('#p-more').innerHTML = same.slice(0,3).map(card).join('');
    observeNew($('#p-more'));
  }

  /* просмотр фото на весь экран */
  var lb = document.createElement('div'); lb.className = 'lb';
  lb.innerHTML = '<button type="button" aria-label="Закрыть"><i class="ti ti-x"></i></button><img alt="">';
  document.body.appendChild(lb);
  document.addEventListener('click', function(e){
    var img = e.target.closest('.gallery img'); if (!img) return;
    $('img', lb).src = img.src; lb.classList.add('on');
  });
  lb.addEventListener('click', function(){ lb.classList.remove('on'); });
  document.addEventListener('keydown', function(e){ if (e.key==='Escape') lb.classList.remove('on'); });

  /* расчёт стоимости по шагам */
  var calc = $('#calc');
  if (calc) {
    var steps = $$('.cstep', calc), side = $$('.calc-side li'), cur = 0, ans = {};
    var show = function(i){
      cur = i;
      steps.forEach(function(s,k){ s.hidden = k!==i; });
      side.forEach(function(li,k){ li.classList.toggle('on', k===i); li.classList.toggle('done', k<i); });
      $('#c-back').style.visibility = i===0 ? 'hidden' : 'visible';
      $('#c-next').hidden = i===steps.length-1;
    };
    calc.addEventListener('click', function(e){
      var o = e.target.closest('.opt'); if (!o) return;
      var box = o.parentElement;
      if (box.dataset.multi) o.classList.toggle('on');
      else { $$('.opt', box).forEach(function(x){ x.classList.toggle('on', x===o); }); }
      ans[box.dataset.q] = $$('.opt.on', box).map(function(x){return x.dataset.v;});
      if (!box.dataset.multi && cur < steps.length-1) setTimeout(function(){ show(cur+1); }, 220);
    });
    $('#c-next').addEventListener('click', function(){ if (cur < steps.length-1) show(cur+1); });
    $('#c-back').addEventListener('click', function(){ if (cur > 0) show(cur-1); });
    show(0);
  }

  /* формы: проверка и демо-отправка */
  $$('form[data-demo]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      $$('[required]', f).forEach(function(inp){
        var fld = inp.closest('.fld'), bad;
        if (inp.type==='checkbox') { bad = !inp.checked; inp.closest('.agree').classList.toggle('bad', bad); }
        else if (inp.type==='tel') bad = inp.value.replace(/\D/g,'').length < 10;
        else bad = !inp.value.trim();
        if (fld) fld.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      var box = f.closest('[data-form-box]') || f.parentElement;
      box.innerHTML = '<div class="done-box"><i class="ti ti-circle-check"></i><h3>Спасибо, заявка принята</h3><p>'+T('Степан или менеджер свяжется с вами в рабочее время, с 10:00 до 19:00.')+'</p><p class="demo-note">Это прототип: заявка никуда не отправилась.</p></div>';
    });
  });

  /* cookie */
  var ck = $('#cookie');
  if (ck && !localStorage.getItem('pi-cookie')) {
    ck.classList.add('on');
    $$('[data-cookie]', ck).forEach(function(b){ b.addEventListener('click', function(){ localStorage.setItem('pi-cookie', b.dataset.cookie); ck.classList.remove('on'); }); });
  }
})();
