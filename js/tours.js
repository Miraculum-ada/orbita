/* Маршруты: каталог с фильтром и сортировкой, модальное окно с подробностями. */
(function () {
  'use strict';

  var data = window.ORBITA_DATA;
  var list = document.getElementById('tours');
  if (!list) return;

  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var sortSelect = document.getElementById('sort');
  var countEl = document.getElementById('tours-count');
  var modal = document.getElementById('tour-modal');
  var filter = 'all';

  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function card(tour, i) {
    var cat = data.cats[tour.cat];
    var el = document.createElement('article');
    el.className = 'ticket';
    el.style.setProperty('--i', i);
    el.innerHTML =
      '<div class="ticket__stub"><span class="planet planet--' + cat.planet + '" aria-hidden="true"></span>' + cat.name + '</div>' +
      '<div class="ticket__body">' +
        '<h3>' + tour.title + '</h3>' +
        '<p>' + tour.short + '</p>' +
        '<ul class="ticket__meta">' +
          '<li><b>' + tour.duration + '</b>в пути</li>' +
          '<li><b>' + data.formatPrice(tour.price) + '</b>за место</li>' +
        '</ul>' +
        '<div class="ticket__foot"><button class="btn btn--ghost btn--small" type="button" data-tour="' + tour.id + '">Подробнее</button></div>' +
      '</div>';
    return el;
  }

  function render() {
    var items = data.tours.filter(function (t) { return filter === 'all' || t.cat === filter; });
    var sort = sortSelect.value;
    items.sort(function (a, b) {
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'days') return a.days - b.days;
      return a.price - b.price;
    });
    list.innerHTML = '';
    items.forEach(function (tour, i) { list.appendChild(card(tour, i)); });
    countEl.textContent = items.length + ' ' + plural(items.length, ['маршрут', 'маршрута', 'маршрутов']);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filter = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      render();
    });
  });

  sortSelect.addEventListener('change', render);

  /* ---------- Модальное окно ---------- */
  function li(items) {
    return items.map(function (text) { return '<li>' + text + '</li>'; }).join('');
  }

  function openTour(id) {
    var tour = data.tourById(id);
    if (!tour) return;
    var cat = data.cats[tour.cat];
    modal.querySelector('[data-m="planet"]').className = 'planet planet--' + cat.planet;
    modal.querySelector('[data-m="title"]').textContent = tour.title;
    modal.querySelector('[data-m="short"]').textContent = tour.short;
    modal.querySelector('[data-m="meta"]').innerHTML =
      '<li><b>' + tour.duration + '</b>в пути</li>' +
      '<li><b>' + tour.distance + '</b>от Земли</li>' +
      '<li><b>' + tour.ship + '</b>корабль</li>' +
      '<li><b>' + data.formatPrice(tour.price) + '</b>за место</li>';
    modal.querySelector('[data-m="program"]').innerHTML = li(tour.program);
    modal.querySelector('[data-m="included"]').innerHTML = li(tour.included);
    modal.querySelector('[data-m="book"]').href = 'contacts.html?tour=' + tour.id;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    window.Orbita.award('route');
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-tour]');
    if (btn) openTour(btn.dataset.tour);
  });

  modal.querySelector('.modal__close').addEventListener('click', function () { modal.close(); });

  // щелчок по затемнению закрывает окно
  modal.addEventListener('click', function (e) {
    if (e.target === modal) modal.close();
  });

  render();
})();
