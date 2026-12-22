# Side Menu · Jarvis / FMS

Подключите общие `fonts.css`, `tokens.css`, `components.css` и скрипт с `defer`:

```html
<script src="assets/components/side-menu/side-menu.js" defer></script>
<div class="side-menu" data-menu="jarvis" data-user="Имя пользователя"></div>
<div class="side-menu is-collapsed" data-menu="fms" data-user="Имя пользователя"></div>
```

По умолчанию меню развёрнуто. `is-collapsed` задаёт начальное компактное состояние. `Ctrl+S` переключает экземпляр, с которым пользователь последним взаимодействовал мышью или клавиатурой; в полях ввода комбинация не перехватывается.

Витрина демонстрирует выбор раздела, но не выполняет переход или выход. Для интеграции обработайте всплывающие события `side-menu:select` (название выбранного пункта в `event.detail`) и `side-menu:logout`. В приложении высоту контейнера задаёт раскладка; размеры 1200/900 px используются только для сверки на витрине.

[Витрина](../../../side-menu.html)
