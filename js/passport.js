/* Бортовой паспорт: штампы за действия на сайте, звание и имя владельца. */
(function () {
  'use strict';

  var box = document.getElementById('stamps');
  if (!box) return;

  var stamps = window.ORBITA_DATA.stamps;
  var nameInput = document.getElementById('owner');
  var rankEl = document.getElementById('rank');
  var progress = document.getElementById('progress');
  var progressText = document.getElementById('progress-text');
  var resetBtn = document.getElementById('reset');

  var RANKS = [
    [0, 'Пассажир'],
    [2, 'Кандидат в экипаж'],
    [4, 'Бортинженер'],
    [6, 'Командир корабля']
  ];

  function formatDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('ru-RU');
  }

  function render() {
    var state = window.Orbita.getState();
    var earned = window.Orbita.earnedCount();

    box.innerHTML = '';
    stamps.forEach(function (stamp, i) {
      var date = state.stamps[stamp.id];
      var item = document.createElement('li');
      item.className = 'stamp' + (date ? ' is-earned' : '');
      item.style.setProperty('--c', stamp.color);
      item.style.setProperty('--r', stamp.rot + 'deg');
      item.style.setProperty('--i', i);
      item.innerHTML = date
        ? '<div class="stamp__seal"><span>ORBITA</span><span>' + stamp.title + '</span><span>' + formatDate(date) + '</span></div>' +
          '<span>Получен</span>'
        : '<div class="stamp__seal"><span>Место для штампа</span></div>' +
          '<span><b>' + stamp.title + '</b><br><a href="' + stamp.href + '">' + stamp.how + '</a></span>';
      box.appendChild(item);
    });

    var rank = RANKS[0][1];
    RANKS.forEach(function (r) { if (earned >= r[0]) rank = r[1]; });
    rankEl.textContent = rank;
    progress.style.setProperty('--w', (earned / stamps.length * 100) + '%');
    progressText.textContent = earned === stamps.length
      ? 'Все штампы собраны. Экипаж ждёт своего командира.'
      : 'Собрано ' + earned + ' из ' + stamps.length + '. Каждый штамп выдаётся за действие на сайте.';
    resetBtn.hidden = earned === 0 && !state.name;
  }

  nameInput.value = window.Orbita.getState().name || '';
  nameInput.addEventListener('input', function () {
    window.Orbita.setName(nameInput.value.trim().slice(0, 40));
    resetBtn.hidden = false;
  });

  resetBtn.addEventListener('click', function () {
    if (window.confirm('Стереть все штампы и имя в паспорте?')) {
      window.Orbita.reset();
      nameInput.value = '';
      render();
    }
  });

  document.addEventListener('orbita:stamp', render);
  render();
})();
