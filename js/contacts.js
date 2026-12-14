/* Контакты: форма заявки с проверкой данных и посадочным талоном после отправки. */
(function () {
  'use strict';

  var form = document.getElementById('booking-form');
  if (!form) return;

  var data = window.ORBITA_DATA;
  var tourSelect = form.elements.tour;
  var dateInput = form.elements.date;
  var message = form.elements.message;
  var counter = document.getElementById('message-count');
  var MAX = 400;

  /* список маршрутов и предвыбор из адреса (?tour=...) */
  data.tours.forEach(function (tour) {
    var option = document.createElement('option');
    option.value = tour.id;
    option.textContent = tour.title;
    tourSelect.appendChild(option);
  });

  var preset = new URLSearchParams(window.location.search).get('tour');
  if (preset && data.tourById(preset)) tourSelect.value = preset;

  /* подставляем имя из паспорта, если оно есть */
  var savedName = window.Orbita.getState().name;
  if (savedName) form.elements.name.value = savedName;

  function isoDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  var today = new Date();
  dateInput.min = isoDate(today);

  /* правила: функция возвращает текст ошибки или пустую строку */
  var RULES = {
    name: function (v) {
      if (!v) return 'Укажите имя: так мы подпишем посадочный талон.';
      if (v.length < 2) return 'Имя слишком короткое: нужно хотя бы 2 буквы.';
      if (!/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі\s'-]+$/.test(v)) return 'В имени допустимы только буквы, пробел и дефис.';
      return '';
    },
    email: function (v) {
      if (!v) return 'Укажите почту: на неё придёт ответ.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Проверьте адрес. Пример: aigerim@example.kz';
      return '';
    },
    phone: function (v) {
      if (!v) return '';
      var digits = v.replace(/\D/g, '');
      if (!/^[\d\s()+-]+$/.test(v) || digits.length < 10 || digits.length > 15) return 'В номере должно быть от 10 до 15 цифр. Пример: +7 700 000 00 00';
      return '';
    },
    tour: function (v) {
      return v ? '' : 'Выберите маршрут из списка.';
    },
    date: function (v) {
      if (!v) return 'Выберите желаемую дату старта.';
      if (v < isoDate(new Date())) return 'Дата уже прошла. Выберите сегодняшний день или позже.';
      return '';
    },
    message: function (v) {
      return v.length > MAX ? 'Сократите сообщение до ' + MAX + ' знаков.' : '';
    },
    consent: function (v, el) {
      return el.checked ? '' : 'Без согласия мы не можем принять заявку.';
    }
  };

  function validate(name) {
    var el = form.elements[name];
    var field = el.closest('.field');
    var error = RULES[name](el.value.trim(), el);
    var errorEl = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', Boolean(error));
    field.classList.toggle('is-valid', !error && Boolean(el.value.trim()) && el.type !== 'checkbox');
    el.setAttribute('aria-invalid', String(Boolean(error)));
    errorEl.textContent = error;
    return !error;
  }

  Object.keys(RULES).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener('blur', function () { validate(name); });
    el.addEventListener('input', function () {
      if (el.closest('.field').classList.contains('is-invalid')) validate(name);
    });
    el.addEventListener('change', function () { validate(name); });
  });

  message.addEventListener('input', function () {
    counter.textContent = message.value.length + ' / ' + MAX;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(RULES).forEach(function (name) {
      if (!validate(name) && !firstBad) firstBad = form.elements[name];
    });
    if (firstBad) { firstBad.focus(); return; }

    var tour = data.tourById(tourSelect.value);
    var name = form.elements.name.value.trim();
    var code = 'OR-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    var pass = document.getElementById('boarding');

    pass.querySelector('[data-b="name"]').textContent = name;
    pass.querySelector('[data-b="tour"]').textContent = tour.title;
    pass.querySelector('[data-b="date"]').textContent = new Date(dateInput.value).toLocaleDateString('ru-RU');
    pass.querySelector('[data-b="ship"]').textContent = tour.ship;
    pass.querySelector('[data-b="code"]').textContent = code;

    document.getElementById('form-wrap').hidden = true;
    pass.hidden = false;
    pass.setAttribute('tabindex', '-1');
    pass.focus();
    window.Orbita.setName(name);
    window.Orbita.award('booking');
  });

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    counter.textContent = '0 / ' + MAX;
    form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('is-valid', 'is-invalid'); });
    document.getElementById('boarding').hidden = true;
    document.getElementById('form-wrap').hidden = false;
    form.elements.name.focus();
  });
})();
