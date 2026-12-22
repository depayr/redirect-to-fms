# RadioButton

Источник: Web UI Library, Figma node `6450:5855`.

Варианты компонента: `Size` — `M`, `L`, `Mobile`; `State` — `Default`, `Hover`,
`Active`, `Disadled` (опечатка сохранена из Figma); `Checked` — `No` / `Yes`;
`Content` — `Empty` / `text`; `Description` — дополнительная строка.

Компонент использует настоящий `<input type="radio">`, поэтому поддерживает
клавиатуру, группировку по `name` и нативное состояние `disabled`. Для статичных
образцов витрины состояния можно форсировать классами `.is-hover` и `.is-active`.

```html
<label class="radio radio--l">
  <input class="radio__input" type="radio" name="delivery" checked>
  <span class="radio__control" aria-hidden="true"></span>
  <span class="radio__text">
    <span class="radio__label">Текст</span>
    <span class="radio__desc">Дополнительное описание</span>
  </span>
</label>
```
