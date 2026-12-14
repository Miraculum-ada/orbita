/* Главная: история полёта при прокрутке.
   Прогресс p (0..1) считается по положению секции .flight,
   от него зависят цвет неба, ракета, облака, высотомер и подписи. */
(function () {
  'use strict';

  var flight = document.getElementById('flight');
  if (!flight) return;

  var stage = flight.querySelector('.flight__stage');
  var caps = Array.prototype.slice.call(flight.querySelectorAll('.flight__cap'));
  var altEl = flight.querySelector('[data-alt]');
  var phaseEl = flight.querySelector('.flight__alt [data-phase]');

  /* опорные точки: прогресс -> цвета неба (верх, низ) */
  var SKY = [
    [0.00, [111, 168, 214], [246, 200, 154]],
    [0.30, [47, 111, 181], [142, 195, 232]],
    [0.50, [21, 42, 99], [59, 111, 176]],
    [0.72, [11, 15, 43], [27, 42, 99]],
    [1.00, [7, 9, 32], [18, 20, 46]]
  ];

  /* опорные точки: прогресс -> высота в км */
  var ALT = [[0, 0], [0.1, 0], [0.3, 12], [0.5, 50], [0.72, 100], [1, 400]];

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }

  function lerpStops(stops, p, index) {
    for (var i = 1; i < stops.length; i++) {
      if (p <= stops[i][0]) {
        var a = stops[i - 1], b = stops[i];
        var t = (p - a[0]) / (b[0] - a[0]);
        if (typeof a[index] === 'number') return a[index] + (b[index] - a[index]) * t;
        return a[index].map(function (c, k) { return Math.round(c + (b[index][k] - c) * t); });
      }
    }
    return stops[stops.length - 1][index];
  }

  function rgb(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }

  var ticking = false;
  var awarded = false;

  function update() {
    ticking = false;
    var rect = flight.getBoundingClientRect();
    var total = flight.offsetHeight - window.innerHeight;
    var p = clamp(-rect.top / total);
    var s = stage.style;

    s.setProperty('--p', p.toFixed(4));
    s.setProperty('--sky-top', rgb(lerpStops(SKY, p, 1)));
    s.setProperty('--sky-bot', rgb(lerpStops(SKY, p, 2)));
    s.setProperty('--ground', (ease(clamp((p - 0.1) / 0.14)) * 60).toFixed(2));
    s.setProperty('--lift', (ease(clamp((p - 0.1) / 0.2)) * 22).toFixed(2));
    s.setProperty('--rot', (ease(clamp((p - 0.72) / 0.25)) * 62).toFixed(2));
    s.setProperty('--flame', p > 0.06 && p < 0.8 ? (0.6 + clamp((p - 0.06) / 0.1) * 0.4).toFixed(2) : 0);
    s.setProperty('--cloud', (clamp((p - 0.12) / 0.32) * 100).toFixed(2));
    s.setProperty('--stars', clamp((p - 0.35) / 0.3).toFixed(3));
    s.setProperty('--earth', ease(clamp((p - 0.7) / 0.3)).toFixed(3));
    s.setProperty('--sun', (1 - clamp(p / 0.3)).toFixed(3));

    stage.classList.toggle('is-space', p > 0.24);
    altEl.textContent = Math.round(lerpStops(ALT, p, 1));

    caps.forEach(function (cap) {
      var active = p >= Number(cap.dataset.from) && p < Number(cap.dataset.to);
      if (active !== cap.classList.contains('is-active')) {
        cap.classList.toggle('is-active', active);
        cap.inert = !active;
        if (active) phaseEl.textContent = cap.dataset.phase;
      }
    });

    if (!awarded && p > 0.9) {
      awarded = true;
      window.Orbita.award('start');
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  caps.forEach(function (cap) { cap.inert = !cap.classList.contains('is-active'); });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
