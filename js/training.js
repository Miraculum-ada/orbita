/* Подготовка: печатающаяся радиограмма, тест и калькулятор полёта. */
(function () {
  'use strict';

  var data = window.ORBITA_DATA;

  /* ---------- Радиограмма: текст печатается по буквам ---------- */
  var radio = document.querySelector('.radio__text');
  if (radio) {
    var phrases = [
      'Байконур, я «Орбита». Самочувствие отличное.',
      'Прошли линию Кармана. Невесомость.',
      'Вижу Балхаш. Он и правда двух цветов.',
      'Заря, я «Орбита». Иду на второй виток.'
    ];
    if (window.Orbita.reduceMotion) {
      radio.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, erasing = false;
      (function type() {
        var phrase = phrases[pi];
        ci += erasing ? -1 : 1;
        radio.textContent = phrase.slice(0, ci);
        var delay = erasing ? 22 : 48;
        if (!erasing && ci === phrase.length) { erasing = true; delay = 2200; }
        else if (erasing && ci === 0) { erasing = false; pi = (pi + 1) % phrases.length; delay = 400; }
        setTimeout(type, delay);
      })();
    }
  }

  /* ---------- Тест ---------- */
  var quiz = document.getElementById('quiz-box');
  if (quiz) {
    var QUESTIONS = [
      {
        q: 'На какой высоте проходит линия Кармана, условная граница космоса?',
        opts: ['12 км', '50 км', '100 км', '400 км'], right: 2,
        why: '100 км. Выше воздух настолько разрежен, что крылья уже не держат самолёт.'
      },
      {
        q: 'Сколько длился первый полёт человека в космос? Юрий Гагарин стартовал с Байконура 12 апреля 1961 года.',
        opts: ['18 минут', '108 минут', '8 часов', 'Сутки'], right: 1,
        why: '108 минут: один виток вокруг Земли и посадка в Саратовской области.'
      },
      {
        q: 'Почему на орбитальной станции всё плавает?',
        opts: ['Там нет притяжения Земли', 'Станция постоянно падает вокруг Земли', 'На станции откачан воздух', 'Так работают двигатели'], right: 1,
        why: 'Притяжение на высоте 400 км почти земное. Невесомость возникает из-за непрерывного свободного падения по орбите.'
      },
      {
        q: 'Сколько рассветов встречает экипаж станции за одни земные сутки?',
        opts: ['Один', 'Два', 'Около шестнадцати', 'Ни одного'], right: 2,
        why: 'Около шестнадцати: виток занимает примерно 90 минут.'
      },
      {
        q: 'Вы весите 60 кг. Что покажут весы на Луне?',
        opts: ['Около 10 кг', 'Около 23 кг', '60 кг', '0 кг'], right: 0,
        why: 'Около 10 кг: сила тяжести на Луне в шесть раз слабее земной.'
      }
    ];

    var step = 0, score = 0;

    function showQuestion() {
      var item = QUESTIONS[step];
      quiz.innerHTML =
        '<div class="quiz__bar" aria-hidden="true"><i style="--w:' + (step / QUESTIONS.length * 100) + '%"></i></div>' +
        '<span class="quiz__count">Вопрос ' + (step + 1) + ' из ' + QUESTIONS.length + '</span>' +
        '<p class="quiz__q" id="quiz-q">' + item.q + '</p>' +
        '<div class="quiz__opts" role="group" aria-labelledby="quiz-q">' +
          item.opts.map(function (opt, i) {
            return '<button class="quiz__opt" type="button" data-i="' + i + '">' + opt + '</button>';
          }).join('') +
        '</div>' +
        '<p class="quiz__why" aria-live="polite"></p>' +
        '<button class="btn btn--primary" type="button" data-next hidden>' +
          (step === QUESTIONS.length - 1 ? 'Узнать результат' : 'Следующий вопрос') + '</button>';
    }

    function showResult() {
      var passed = score >= 4;
      var verdict = passed
        ? 'Вы годны к полёту. Медкомиссия впереди, но теорию вы знаете.'
        : 'До допуска не хватило совсем немного. Ответы теперь известны: попробуйте ещё раз.';
      quiz.innerHTML =
        '<div class="quiz__bar" aria-hidden="true"><i style="--w:100%"></i></div>' +
        '<p class="quiz__score">' + score + ' из ' + QUESTIONS.length + '</p>' +
        '<p class="quiz__q">' + (passed ? 'Допуск получен' : 'Нужна ещё одна попытка') + '</p>' +
        '<p>' + verdict + '</p>' +
        '<div class="actions">' +
          '<button class="btn btn--ghost" type="button" data-retry>Пройти заново</button>' +
          (passed ? '<a class="btn btn--primary" href="tours.html">Выбрать маршрут</a>' : '') +
        '</div>';
      if (passed) window.Orbita.award('quiz');
    }

    quiz.addEventListener('click', function (e) {
      var opt = e.target.closest('.quiz__opt');
      if (opt && !opt.disabled) {
        var item = QUESTIONS[step];
        var chosen = Number(opt.dataset.i);
        var buttons = quiz.querySelectorAll('.quiz__opt');
        buttons.forEach(function (b) { b.disabled = true; });
        buttons[item.right].classList.add('is-right');
        if (chosen === item.right) score += 1;
        else opt.classList.add('is-wrong');
        quiz.querySelector('.quiz__why').textContent = (chosen === item.right ? 'Верно. ' : 'Неверно. ') + item.why;
        var next = quiz.querySelector('[data-next]');
        next.hidden = false;
        next.focus();
        return;
      }
      if (e.target.closest('[data-next]')) {
        step += 1;
        if (step < QUESTIONS.length) showQuestion(); else showResult();
        return;
      }
      if (e.target.closest('[data-retry]')) {
        step = 0; score = 0;
        showQuestion();
      }
    });

    showQuestion();
  }

  /* ---------- Калькулятор полёта ---------- */
  var form = document.getElementById('calc-form');
  if (form) {
    var tourSelect = form.elements.tour;
    var weightInput = form.elements.weight;
    var seatsOut = form.querySelector('.stepper output');
    var seats = 1;
    var touched = false;
    var SPACEWALK = 40; // млн ₸ за человека
    var FILM = 5;       // млн ₸ за группу

    data.tours.forEach(function (tour) {
      var option = document.createElement('option');
      option.value = tour.id;
      option.textContent = tour.title + ' — ' + data.formatPrice(tour.price);
      tourSelect.appendChild(option);
    });

    function set(name, value) {
      document.querySelector('[data-r="' + name + '"]').textContent = value;
    }

    function weightText(tour, kg) {
      if (!kg) return 'Укажите вес, и мы посчитаем, сколько вы будете весить в точке назначения.';
      if (tour.g === 0) return 'В полёте ваш вес: 0 кг. Весы покажут ноль, потому что вы в невесомости.';
      var there = Math.round(kg * tour.g * 10) / 10;
      return 'На месте вы будете весить ' + String(there).replace('.', ',') + ' кг вместо ' + kg + ' кг.';
    }

    function calc() {
      var tour = data.tourById(tourSelect.value);
      var cabin = form.querySelector('input[name="cabin"]:checked');
      var k = Number(cabin.value);
      var extras = 0;
      if (form.elements.spacewalk.checked) extras += SPACEWALK * seats;
      if (form.elements.film.checked) extras += FILM;
      var total = tour.price * k * seats + extras;
      var kg = Math.round(Number(weightInput.value));
      var validWeight = kg >= 30 && kg <= 200;

      set('tour', tour.title);
      set('seats', seats);
      set('cabin', cabin.dataset.label);
      set('extras', extras ? data.formatPrice(extras) : 'нет');
      set('total', data.formatPrice(total));
      set('per', seats > 1 ? 'По ' + data.formatPrice(total / seats) + ' с человека' : 'Цена за одного путешественника');
      set('weight', weightText(tour, validWeight ? kg : 0));
      document.querySelector('[data-r="book"]').href = 'contacts.html?tour=' + tour.id;

      if (touched) window.Orbita.award('calc');
    }

    form.addEventListener('input', function () { touched = true; calc(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    form.querySelectorAll('.stepper button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        seats = Math.max(1, Math.min(6, seats + Number(btn.dataset.step)));
        seatsOut.textContent = seats;
        touched = true;
        calc();
      });
    });

    calc();
  }
})();
