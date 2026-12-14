/* Подключается в <head>: тема применяется до отрисовки, чтобы страница не мигала.
   Вынесено в отдельный файл, чтобы политика безопасности (CSP) могла
   запретить любые встроенные скрипты. */
(function () {
  var d = document.documentElement, t = 'dark';
  d.classList.add('js');
  try { t = localStorage.getItem('orbita.theme') || 'dark'; } catch (e) { /* хранилище недоступно */ }
  d.dataset.theme = t === 'light' ? 'light' : 'dark';
})();
