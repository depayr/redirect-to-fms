# Input

[Матрица из 79 вариантов](../../../input.html) · [Figma](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6921-4)

Стили в `components.css`, токены `--input-*` в `tokens.css`. Базовый `.ds-input` — M (240×44); `.ds-input--s` — 240×36, `.ds-input--l` — 290×52. `.ds-input--narrow` используется для пяти экземпляров M/Left шириной 238 px в матрице.

```html
<div class="ds-input">
  <div class="ds-input__box">
    <div class="ds-input__content">
      <label class="ds-input__label" for="name">Название поля</label>
      <input class="ds-input__value" id="name" name="name" type="text"
             placeholder="Название поля" aria-describedby="name-help">
    </div>
    <button class="ds-input__clear" type="button" aria-label="Очистить поле">
      <img src="assets/icons/control/input-reset-16.svg" alt="">
    </button>
  </div>
  <p class="ds-input__help" id="name-help">Текст подсказки</p>
</div>
```

- Используйте уникальный `id`. Для ошибки задайте `aria-invalid="true"` и свяжите сообщение с полем через `aria-describedby`. Для Disabled используйте нативный `disabled`. Если подсказки нет, уберите её и `aria-describedby`.
- Левая иконка (`.ds-input__icon`) ставится перед `.ds-input__content`, правая — после вместо кнопки очистки. В продукте подставьте нужный SVG из каталога; пунктирный слот — только для матрицы. Размер SVG сброса: 16 px (S/M), 20 px (L).
- При очистке сбрасывайте значение, возвращайте фокус в поле и обновляйте модель формы; `demo.js` реализует это для обычного HTML-примера через событие `input`.
- `data-state` предназначен для статических превью. У настоящего поля hover и focus задаются браузером; заполненность определяется по `:placeholder-shown`, поэтому передайте непустой `placeholder`. TabFocus использует тот же зелёный контур, что Focus.
