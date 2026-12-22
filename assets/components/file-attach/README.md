# File Attach

Источник: Web-UI-Library, node `10876:7809`.

Статический черновик реализован классом `.file-attach` в общем файле
`assets/components/components.css`. Витрина вариантов находится в
`file-attach.html`.

## Варианты

- Размер: `file-attach--s`, базовый M, `file-attach--l`.
- Состояние/состав: базовый Default, `file-attach--file`,
  `file-attach--multi`.
- `file-attach__label` и `file-attach__error` включаются разметкой при необходимости.
- Для файлов используется `.file-attach__file`, имя — `.file-attach__name`,
  действие удаления — `.file-attach__remove`.

`assets/icons/icon-close.svg` и `document-preview.png` экспортированы из Figma;
миниатюра предназначена только для примера. Выбор, перенос и удаление файлов
не реализованы: разметка и витрина статические, логика подключается приложением.
