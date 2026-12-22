# Switcher

[Источник в Figma](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=11838-2173) · [Витрина вариантов](../../../switcher.html) · [Общая витрина](../../../styleguide.html#switcher)

Переключатель включает или выключает одну настройку. Подключите `fonts.css`, `tokens.css` и `components.css`. JavaScript для переключения не нужен.

```html
<label class="switcher">
  <span class="switcher__control">
    <input class="switcher__input" type="checkbox" role="switch"
           name="processedPhotos" value="yes" checked
           aria-labelledby="photos-label" aria-describedby="photos-description">
    <span class="switcher__track" aria-hidden="true"></span>
  </span>
  <span class="switcher__label">
    <span class="switcher__text" id="photos-label">Обработанные фото</span>
    <span class="switcher__description" id="photos-description">Показывать только фото после обработки</span>
  </span>
</label>
```

- M — по умолчанию. Добавьте `.switcher--l` для L или `.switcher--mobile` для Mobile.
- Подпись справа по умолчанию; `.switcher--left` переносит её влево. В варианте без подписи уберите `.switcher__label` и ссылки на её ID, задайте `aria-label`. При отсутствии описания уберите `aria-describedby`.
- `checked` задаёт начальное состояние On, `disabled` запрещает переключение. В приложении читайте `input.checked` на событии `change`.
- Пробел переключает настройку в фокусе. Для Mobile не добавлен Hover: такого варианта нет в Figma. `.is-hover` и `.is-default` используются только для фиксации состояния в матрице.
