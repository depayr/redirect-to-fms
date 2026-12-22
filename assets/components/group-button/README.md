# GroupButton

Источник: [Figma, GroupButton](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=12725-2004). Витрина: `group-button.html`.

Группа из двух обязательных и до четырёх дополнительных сегментов. Размер M — 44px, L — 52px (`.group-button--l`). [Сегмент в Figma](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=12725-1995) имеет состояния Default, Hover, Active (выбранный) и Disabled. Hover и Active выглядят одинаково. Для Disabled используйте атрибут `disabled`; focus и loading в Figma не представлены, стандартный фокус браузера сохраняется.

```html
<div class="group-button" role="group" aria-label="Вид представления">
  <button class="group-button__item" type="button" aria-pressed="true">На карте</button>
  <button class="group-button__item" type="button" aria-pressed="false">Список</button>
</div>
```

Подключите `assets/fonts/fonts.css`, `assets/tokens/tokens.css` и `assets/components/components.css`. При выборе обновляйте `aria-pressed` у всех кнопок группы и выполняйте соответствующее действие приложения. Пример переключения есть в витрине; CSS сам по себе состояние не меняет. Класс `.is-hover` предназначен для статичного показа Hover на витрине.
