# Pagination

Компонент из [Web UI Library](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=12902-28890). Подключите `fonts.css`, `tokens.css` и `components.css`. Навигацию и выбор количества строк можно использовать независимо или вместе в подвале таблицы:

```html
<div class="pagination">
  <nav class="pagination__pages" aria-label="Страницы таблицы">
    <button class="pagination__arrow pagination__arrow--prev" type="button" aria-label="Предыдущая страница" disabled></button>
    <button class="pagination__cell" type="button" aria-current="page" aria-label="Страница 1">1</button>
    <button class="pagination__cell" type="button" aria-label="Страница 2">2</button>
    <span class="pagination__cell" aria-hidden="true">...</span>
    <button class="pagination__cell" type="button" aria-label="Страница 100">100</button>
    <button class="pagination__arrow pagination__arrow--next" type="button" aria-label="Следующая страница"></button>
  </nav>
  <div class="pagination__sizes" role="group" aria-label="Строк на странице">
    <button class="pagination__cell" type="button" aria-pressed="true">10</button>
    <button class="pagination__cell" type="button" aria-pressed="false">25</button>
    <button class="pagination__cell" type="button" aria-pressed="false">50</button>
    <button class="pagination__cell" type="button" aria-pressed="false">100</button>
  </div>
</div>
```

Состояние и загрузку данных контролирует приложение. Обновляйте `aria-current`, `aria-pressed` и `disabled` при изменении страницы или размера. `demo.js` обслуживает только [примеры витрины](../../../pagination.html); он не загружает данные.
