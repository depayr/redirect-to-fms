# Toast

Toast — короткое уведомление об успехе или ошибке.

```html
<div class="toast toast--error">
  <div class="toast__body">
    <span class="toast__icon"><img src="assets/icons/general/warning.svg" alt=""></span>
    <div class="toast__content">
      <p class="toast__message">Выплата денег прошла успешно.</p>
      <button class="toast__action" type="button">Восстановить</button>
    </div>
    <button class="toast__close" type="button" aria-label="Закрыть">
      <img src="assets/icons/control/reset-value.svg" alt="">
    </button>
  </div>
</div>
```

Подключите `assets/fonts/fonts.css`, `assets/tokens/tokens.css` и
`assets/components/components.css`. Для success уберите `toast--error` и
замените warning на success.
