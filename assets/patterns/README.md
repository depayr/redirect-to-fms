# Шаблоны сборки экранов

Здесь хранится каталог проверенных композиций экранов. Перед сборкой нового макета найдите близкий по структуре пример и используйте его вместе с компонентами и токенами из `DESIGN_SYSTEM.md`.

## Как устроены шаблоны

Сами страницы-шаблоны лежат в **корне проекта** (как и остальные витрины) — так они открываются двойным кликом по `file://`, потому что браузер не даёт странице читать общие файлы из родительских папок. Всё, что относится к конкретному шаблону, сгруппировано в его папке здесь:

```
assets/patterns/
  README.md                          ← этот каталог: список шаблонов и их связи с ДС
  <имя-шаблона>/
    preview.png                      ← эталонный скриншот для сверки
    README.md                        ← заметки: источник в Figma, отличия от ДС, ограничения
    assets/                          ← только уникальные картинки/SVG шаблона
```

Страница-шаблон подключает общие стили и скрипты как `assets/...` из корня. Уникальные изображения — по пути `assets/patterns/<имя-шаблона>/assets/...`.

## Список шаблонов

| Шаблон | Страница | Папка с ассетами и заметками |
|---|---|---|
| Верификация клиента | [registration-verification.html](../../registration-verification.html) | [`registration-verification/`](registration-verification/README.md) |
| Карточка ремонта | [repair-card.html](../../repair-card.html) | [`repair-card/`](repair-card/README.md) |
| Все автомобили (FMS) | [vehicle-list.html](../../vehicle-list.html) | [`vehicle-list/`](vehicle-list/README.md) |
| Заказы · таблица (Автолизинг) | [orders-table.html](../../orders-table.html) | [`orders-table/`](orders-table/README.md) |
| Переезд в FMS (пустое состояние) | [migrated-to-fms.html](../../migrated-to-fms.html) | [`migrated-to-fms/`](migrated-to-fms/README.md) |
| Переезд в FMS · вариант 2 (картинка) | [migrated-to-fms-v2.html](../../migrated-to-fms-v2.html) | [`migrated-to-fms/`](migrated-to-fms/README.md) |
| Переезд в FMS · вариант 3 (доставка) | [migrated-to-fms-v3.html](../../migrated-to-fms-v3.html) | [`migrated-to-fms/`](migrated-to-fms/README.md) |
