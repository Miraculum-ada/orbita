/* Флот: слайдер кораблей (кнопки, точки, клавиатура, свайп) и объёмные карточки. */
(function () {
  'use strict';

  /* ---------- Слайдер ---------- */
  var slider = document.querySelector('.slider');
  if (slider) {
    var track = slider.querySelector('.slider__track');
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.slide'));
    var dotsBox = slider.querySelector('.slider__dots');
    var status = slider.querySelector('.slider__status');
    var index = 0;
    var seen = {};

    var dots = slides.map(function (slide, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider__dot';
      dot.setAttribute('aria-label', 'Корабль ' + (i + 1) + ' из ' + slides.length);
      dot.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(dot);
      return dot;
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      slides.forEach(function (slide, k) { slide.inert = k !== index; });
      dots.forEach(function (dot, k) { dot.setAttribute('aria-current', String(k === index)); });
      status.textContent = 'Корабль ' + (index + 1) + ' из ' + slides.length + ': ' + slides[index].dataset.name;
      seen[index] = true;
      if (Object.keys(seen).length === slides.length) window.Orbita.award('fleet');
    }

    slider.querySelector('[data-dir="prev"]').addEventListener('click', function () { go(index - 1); });
    slider.querySelector('[data-dir="next"]').addEventListener('click', function () { go(index + 1); });

    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    // свайп пальцем
    var startX = null;
    track.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    track.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    });
    track.addEventListener('pointercancel', function () { startX = null; });

    go(0);
  }

  /* ---------- Объёмные карточки: наклон за курсором ---------- */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !window.Orbita.reduceMotion) {
    document.querySelectorAll('.tilt').forEach(function (wrap) {
      var cardEl = wrap.querySelector('.tilt__card');
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        cardEl.style.setProperty('--ty', ((x - 0.5) * 16).toFixed(2) + 'deg');
        cardEl.style.setProperty('--tx', ((0.5 - y) * 16).toFixed(2) + 'deg');
        cardEl.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        cardEl.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      wrap.addEventListener('pointerleave', function () {
        cardEl.style.setProperty('--tx', '0deg');
        cardEl.style.setProperty('--ty', '0deg');
      });
    });
  }
})();
