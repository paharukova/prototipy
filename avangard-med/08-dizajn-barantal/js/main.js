/* Авангард-Мед — прототип. Без внешних сервисов и счётчиков. */
(function () {
  var html = document.documentElement;

  /* ---------- версия для слабовидящих: настройки хранятся в браузере посетителя ---------- */
  var KEY = 'am-a11y';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function apply(s) {
    ['fs', 'scheme', 'img'].forEach(function (k) {
      if (s[k]) html.setAttribute('data-' + k, s[k]); else html.removeAttribute('data-' + k);
    });
    if (s.open) html.classList.add('a11y-open'); else html.classList.remove('a11y-open');
    document.querySelectorAll('[data-a11y]').forEach(function (b) {
      var p = b.getAttribute('data-a11y').split(':');
      b.setAttribute('aria-pressed', String((s[p[0]] || '') === p[1]));
    });
    var t = document.querySelector('[data-a11y-toggle]');
    if (t) t.setAttribute('aria-expanded', String(!!s.open));
  }
  var st = load();
  apply(st);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a11y]');
    if (b) { var p = b.getAttribute('data-a11y').split(':'); st[p[0]] = p[1]; st.open = true; save(st); apply(st); return; }
    if (e.target.closest('[data-a11y-toggle]')) { st.open = !st.open; save(st); apply(st); return; }
    if (e.target.closest('[data-a11y-reset]')) { st = {}; save(st); apply(st); return; }
    if (e.target.closest('[data-menu-open]')) { html.classList.add('menu-open'); return; }
    if (e.target.closest('[data-menu-close]') || e.target.closest('.mnav a')) { html.classList.remove('menu-open'); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') html.classList.remove('menu-open'); });

  /* ---------- «Сейчас»: время Кемерово (UTC+7) ---------- */
  var DAYS = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'];
  function plural(n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; if (n > 10 && n < 20) return c; if (m > 1 && m < 5) return b; if (m === 1) return a; return c; }
  function left(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, out = [];
    if (h) out.push(h + ' ' + plural(h, 'час', 'часа', 'часов'));
    if (m) out.push(m + ' ' + plural(m, 'минута', 'минуты', 'минут'));
    return out.join(' ');
  }
  function nextDay(d) { // d: 0..6, день недели сейчас; ближайший будний после сегодня
    var n = (d + 1) % 7; while (n === 0 || n === 6) n = (n + 1) % 7; return n;
  }
  function status() {
    var now = new Date(Date.now() + 7 * 3600 * 1000);
    var d = now.getUTCDay(), t = now.getUTCHours() * 60 + now.getUTCMinutes();
    var weekday = d >= 1 && d <= 5;
    var nd = nextDay(d), when = (nd === (d + 1) % 7) ? 'завтра' : 'в ' + DAYS[nd];
    if (!weekday) return ['closed', 'Сегодня выходной', 'Ждём ' + when + ' с 8:00. Врачи принимают до 12:00, лучше прийти к открытию.'];
    if (t < 480) return ['closed', 'Откроемся сегодня в 8:00', 'Врачи принимают с 8:00 до 12:00. Приходите к открытию, чтобы успеть всех за одно утро.'];
    if (t < 660) return ['open', 'Открыто. Врачи принимают ещё ' + left(720 - t), 'Приём врачей до 12:00, регистратура до 17:00. Очередь живая, записываться не нужно.'];
    if (t < 720) return ['soon', 'Врачи принимают ещё ' + left(720 - t), 'Пройти всех специалистов сегодня, скорее всего, не получится. Надёжнее прийти ' + when + ' к 8:00.'];
    if (t < 780) return ['closed', 'Обед до 13:00', 'Врачи сегодня уже не принимают. Регистратура работает после обеда до 17:00.'];
    if (t < 1020) return ['open', 'Регистратура работает до 17:00', 'Приём врачей сегодня закончился. Ждём ' + when + ' с 8:00.'];
    return ['closed', 'Сегодня уже закрыто', 'Ждём ' + when + ' с 8:00. Врачи принимают до 12:00.'];
  }
  function paint() {
    var s = status();
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.setAttribute('data-state', s[0]);
      el.querySelector('b').textContent = s[1];
      el.querySelector('span').textContent = s[2] + ' В праздничные дни режим уточняйте по телефону.';
    });
  }
  function nowMarker() {
    var now = new Date(Date.now() + 7 * 3600 * 1000);
    var d = now.getUTCDay(), t = now.getUTCHours() * 60 + now.getUTCMinutes();
    document.querySelectorAll('.track .now').forEach(function (m) {
      if (d < 1 || d > 5 || t < 450 || t > 1050) { m.hidden = true; return; }
      m.hidden = false; m.style.left = ((t - 450) / 600 * 100).toFixed(2) + '%';
    });
  }
  paint(); nowMarker(); setInterval(function () { paint(); nowMarker(); }, 60000);

  /* ---------- линия маршрута заполняется по мере прокрутки ---------- */
  var routes = [].slice.call(document.querySelectorAll('ol.route'));
  if (routes.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var raf = 0;
    var upd = function () {
      raf = 0;
      routes.forEach(function (r) {
        var b = r.getBoundingClientRect(), vh = innerHeight;
        var p = (vh * 0.62 - b.top) / b.height;
        r.style.setProperty('--fill', Math.max(0, Math.min(1, p)) * 100 + '%');
      });
    };
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    upd();
  }

  /* ---------- анкета: в прототипе никуда не отправляется ---------- */
  var f = document.querySelector('form.anketa');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    f.classList.add('sent');
    var ok = f.querySelector('.form-ok'); if (ok) ok.focus();
  });

  /* ---------- поиск по сайту ---------- */
  var box = document.getElementById('q');
  if (box && window.SEARCH) {
    var out = document.getElementById('results'), info = document.getElementById('results-info');
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, 'е'); };
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var run = function () {
      var q = norm(box.value.trim());
      out.innerHTML = '';
      if (q.length < 2) { info.textContent = 'Введите хотя бы две буквы: например, «права», «бассейн», «лицензия».'; return; }
      var words = q.split(/\s+/).filter(Boolean);
      var hits = window.SEARCH.map(function (p) {
        var t = norm(p.title), x = norm(p.text), sc = 0;
        for (var i = 0; i < words.length; i++) {
          var w = words[i].length > 4 ? words[i].slice(0, -1) : words[i];
          if (t.indexOf(w) > -1) sc += 5;
          if (x.indexOf(w) > -1) sc += 1; else if (t.indexOf(w) < 0) return null;
        }
        return { p: p, sc: sc, w: words[0].length > 4 ? words[0].slice(0, -1) : words[0] };
      }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
      info.textContent = hits.length ? 'Найдено страниц: ' + hits.length : 'Ничего не нашлось. Попробуйте другое слово или позвоните: +7 3842 90-00-68, доб. 0.';
      hits.slice(0, 20).forEach(function (h) {
        var x = h.p.text, i = norm(x).indexOf(h.w), a = Math.max(0, i - 70);
        var snip = (a ? '…' : '') + x.slice(a, a + 200) + '…';
        var safe = esc(snip), re = new RegExp('(' + h.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
        var el = document.createElement('a'); el.href = h.p.url;
        el.innerHTML = '<b>' + esc(h.p.title) + '</b><span>' + safe.replace(re, '<mark>$1</mark>') + '</span>';
        out.appendChild(el);
      });
    };
    var params = new URLSearchParams(location.search);
    if (params.get('q')) box.value = params.get('q');
    box.addEventListener('input', run); run();
  }
})();
