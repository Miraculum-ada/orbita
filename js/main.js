/* Общий скрипт для всех страниц:
   тема, мобильное меню, звёздный фон, появление блоков,
   счётчики и бортовой паспорт (штампы в localStorage). */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Хранилище ---------- */
  var KEY = 'orbita.passport';

  /* Данные из localStorage считаем недоверенными: берём только известные
     штампы и строки ограниченной длины, всё остальное отбрасываем. */
  function load() {
    var clean = { name: '', stamps: {} };
    try {
      var data = JSON.parse(localStorage.getItem(KEY));
      if (data && typeof data === 'object') {
        if (typeof data.name === 'string') clean.name = data.name.slice(0, 40);
        if (data.stamps && typeof data.stamps === 'object') {
          window.ORBITA_DATA.stamps.forEach(function (s) {
            var value = data.stamps[s.id];
            if (typeof value === 'string' && !isNaN(Date.parse(value))) clean.stamps[s.id] = value;
          });
        }
      }
    } catch (e) { /* хранилище недоступно: работаем без сохранения */ }
    return clean;
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* игнорируем */ }
  }

  var state = load();
  var STAMPS = window.ORBITA_DATA.stamps;

  function earnedCount() {
    return STAMPS.filter(function (s) { return state.stamps[s.id]; }).length;
  }

  function renderCount() {
    var text = earnedCount() + '/' + STAMPS.length;
    document.querySelectorAll('[data-stamp-count]').forEach(function (el) { el.textContent = text; });
  }

  /* ---------- Уведомление о штампе ---------- */
  var toastTimer;

  function toast(stamp) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.innerHTML = '<span class="toast__seal" aria-hidden="true">✓</span>' +
      '<p>Новый штамп в паспорте: <b></b>.<br><a href="passport.html">Открыть паспорт</a></p>';
    el.querySelector('b').textContent = '«' + stamp.title + '»';
    requestAnimationFrame(function () { el.classList.add('is-shown'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-shown'); }, 6000);
  }

  /* Выдать штамп. Возвращает true, если штамп получен впервые. */
  function award(id) {
    var stamp = STAMPS.filter(function (s) { return s.id === id; })[0];
    if (!stamp || state.stamps[id]) return false;
    state.stamps[id] = new Date().toISOString();
    save(state);
    renderCount();
    var chip = document.querySelector('.passport-chip');
    if (chip) {
      chip.classList.remove('is-bump');
      void chip.offsetWidth; // перезапуск анимации
      chip.classList.add('is-bump');
    }
    toast(stamp);
    document.dispatchEvent(new CustomEvent('orbita:stamp', { detail: id }));
    return true;
  }

  window.Orbita = {
    award: award,
    getState: function () { return state; },
    setName: function (name) { state.name = String(name).slice(0, 40); save(state); },
    reset: function () { state = { name: '', stamps: {} }; save(state); renderCount(); },
    earnedCount: earnedCount,
    reduceMotion: reduceMotion
  };

  renderCount();

  /* ---------- Тема ---------- */
  var themeBtn = document.querySelector('[data-theme-toggle]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  }

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('orbita.theme', next); } catch (e) { /* игнорируем */ }
    });
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');

  function closeNav() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeNav(); burger.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !burger.contains(e.target)) closeNav();
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) closeNav(); });
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Счётчики: число «набегает», когда блок появляется ---------- */
  function countUp(el) {
    var target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = target.toLocaleString('ru-RU'); return; }
    var start = performance.now();
    var from = Number(el.dataset.from || 0);
    var duration = 1400;
    function tick(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (target - from) * eased).toLocaleString('ru-RU');
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); countObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- Заголовок: слова поднимаются по очереди ---------- */
  document.querySelectorAll('.rise').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.innerHTML = words.map(function (word, i) {
      return '<span aria-hidden="true" style="--w:' + i + '">' + word + '</span>';
    }).join(' ');
  });

  /* ---------- Звёздный фон ---------- */
  var canvas = document.querySelector('.stars');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var meteor = null;
    var w = 0, h = 0, raf = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(w * h / 9000);
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.3,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.0015 + 0.0005,
          gold: Math.random() < 0.12
        });
      }
    }

    function draw(time) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.phase + time * s.speed));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.gold ? '#f7c948' : '#dfe6ff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // редкий метеор
      if (!meteor && Math.random() < 0.003) {
        meteor = { x: Math.random() * w, y: Math.random() * h * 0.4, life: 0 };
      }
      if (meteor) {
        meteor.life += 1;
        meteor.x += 9;
        meteor.y += 4;
        var grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - 90, meteor.y - 40);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.max(0, 1 - meteor.life / 40);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(meteor.x - 90, meteor.y - 40);
        ctx.stroke();
        if (meteor.life > 40) meteor = null;
      }
      ctx.globalAlpha = 1;
    }

    function loop(time) {
      draw(time);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(raf);
      if (root.dataset.theme === 'light' || document.hidden) return;
      if (reduceMotion) { draw(0); return; }
      raf = requestAnimationFrame(loop);
    }

    resize();
    start();
    window.addEventListener('resize', function () { resize(); start(); });
    document.addEventListener('visibilitychange', start);
    new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
})();
