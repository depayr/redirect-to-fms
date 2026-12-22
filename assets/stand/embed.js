/* Дев-стенд: включается, когда экран открыт внутри каркаса index.html (?embed=1).
   Прячет собственное боковое меню экрана и растягивает контент на всю ширину
   области предпросмотра. При обычном открытии экрана (без параметра) — ничего не делает. */
if (new URLSearchParams(location.search).has('embed')) {
  document.documentElement.classList.add('stand-embed');
}
