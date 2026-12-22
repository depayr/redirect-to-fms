# Дизайн-система · каркас для проектов

Единый источник данных для сборки макетов «как в дизайне».
Этот файл — **карта**. Агент обязан читать его (и `AGENTS.md`) перед сборкой
любого экрана и брать значения **только отсюда**.

> Это шаблон-каркас. Скопируй папку в новый проект, положи свои экспорты из
> Figma в `assets/` и собирай экраны по этим правилам.

## Структура

```
assets/
  tokens/
    tokens.css            ← ЦВЕТА, РАДИУСЫ, ОТСТУПЫ, ТЕНИ, ТИПОГРАФИКА (главный источник)
    primitives.tokens.json← экспорт Figma Variables (пример, типографика)
    semantic.tokens.json  ← экспорт Figma Variables (пример, типографика)
  fonts/
    fonts.css             ← @font-face (подключён в экраны)
    citymobil/            ← Citymobil Sans (ширинное семейство, Regular 400)
    graphik/              ← Graphik LC (Regular 400 / Semibold 600)
  icons/                  ← SVG по разделам библиотеки Figma; каталог — icons.html
  components/
    components.css        ← повторяемые компоненты на токенах (.card .btn .tag .badge .field .icon-btn)
    button/               ← эталоны кнопок из Figma (45 SVG: 3 размера × 3 типа × 5 состояний)
    icon-button/          ← эталоны иконочных кнопок из Figma (24 SVG: 3 размера × 2 типа × 4 состояния)
    badge/                ← README компонента Badge (счётчик; эталон — Figma node 6952:569)
    checkbox/             ← описание Checkbox и пример разметки (Figma node 6939:41)
    README.txt            ← куда класть эталоны/скриншоты компонентов
  ref/                    ← эталонные скриншоты экранов @1x/@2x (ПОКА ПУСТО)
```

## Токены

Все значения заданы CSS-переменными в `assets/tokens/tokens.css`.
В разметке и стилях использовать **только** `var(--…)`. Hex/px для
цветов/радиусов/отступов в макетах не хардкодить.

### Цвета
| Переменная | Значение | Назначение |
|---|---|---|
| `--bg` | `#F5F6FA` | фон приложения |
| `--card` / `--surface` | `#FFFFFF` | поверхность карточки |
| `--txt` | `#0D0C24` | основной текст |
| `--txt-2` | `#717184` | вторичный текст |
| `--icon` | `#9292A2` | иконки, шапки таблиц |
| `--line` / `--field-line` | `#D7D9E0` | границы, разделители |
| `--green` / `--green-bg` | `#32D264` / `#EFFBF3` | успех |
| `--red` / `--red-bg` | `#F75C50` / `#FFF1F0` | ошибка |
| `--purple` / `--purple-bg` | `#9D62E8` / `#F4EDFC` | ручная проверка / инфо |
| `--orange` / `--orange-bg` | `#FF8726` / `#FFF1E6` | предупреждение |
| `--gray-bg` | `#F5F6FA` | нейтральный бейдж |

### Радиусы и отступы
`--radius:16px` (карточки) · `--radius-sm:8px` · `--radius-pill:20px`
`--space-1…6`: 4 / 8 / 12 / 16 / 24 / 32 px (шаг 4px)

### Тени
`--shadow-card` · `--shadow-pop`

### Типографика
Семейства (`--font-display`, `--font-main`) → `assets/fonts/fonts.css`.
Классы: `.title-xl/.title-l/.title-m` (Citymobil Sans, 400),
`.subtitle-*/body-*/caption-*` (Graphik LC, 400/600). Подробно — `tokens.css`.

## Шрифты
- Заголовки — **Citymobil Sans** (ширинное семейство; вес один — Regular 400).
- Текст — **Graphik LC** (Regular 400 / Semibold 600). Жирнее 600 не использовать.
- Свои шрифты не подставлять. Файлы: `assets/fonts/`.

## Иконки
- [Каталог иконок](icons.html) — превью, размеры, поиск по имени, файлу и ID слоя.
- Импортировано 549 SVG: 507 из [ICONS](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=9122-8915) и 42 из [Side menu](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=9488-7248) (37 отдельных глифов и 5 листов сравнения).
- Использовать SVG из `assets/icons/`. Нейтральные монохромные глифы окрашивать через `currentColor`; флаги, цветные знаки и листы сравнения сохраняют цвета Figma.
- Файлы `*-comparison.svg` предназначены для сверки; для интерфейса брать отдельные глифы из того же раздела. Не рисовать заглушки вместо системных иконок.

## Принципы сборки экранов

Общие правила поведения и раскладки, которые действуют на всех экранах поверх
компонентов дизайн-системы. При сборке нового экрана сверяйся с этим списком.

1. **Кнопка «Сбросить» в панели фильтров.** Пока не задан ни один фильтр —
   кнопка неактивна (`disabled`). Как только задан хотя бы один фильтр
   (непустой поиск, выбранное значение в любом селекте, выбранная дата и т. п.) —
   кнопка становится активной. Нажатие сбрасывает все фильтры к исходному
   состоянию и снова делает кнопку неактивной. Эталон: `orders-table.html` +
   `assets/orders-table.js`; для селектов используется событие `select:change`
   из `assets/components/select.js`.
2. **Toast всегда в правом верхнем углу.** Уведомления (`.toast`) показываются в
   фиксированном контейнере в правом верхнем углу экрана и складываются в
   колонку сверху вниз (новые — ниже). Отступ от краёв экрана — `--space-5`.
   Эталон разметки — блок «Toast» в `styleguide.html#toast`; пример — тосты
   карточки заказа (`.oc-toasts` в `assets/order-card.css`).
3. **Модалка с формой: размер Modal Page — M, поля — L.** Если в `Modal Page`
   есть поля для заполнения, сама модалка берётся размера `M`
   (`.modal-page--m`), а поля ввода, селекты и текстовые поля — размера `L`
   (`.ds-input--l`, `.select--l`, `.ds-textarea--l`). Внутри одной формы не
   смешиваем размеры полей. Лейбл — штатный (`placeholder` / плавающий
   `.select__label` / `.ds-textarea__label`), отдельный текст-подпись над полем
   не добавляем. Ошибки поля — через `.is-error` (селект) и `aria-invalid`
   (инпут/textarea), текст ошибки — `.select__help` / `.ds-*-__help`.
4. **Названия кнопок в модалке.** Основное действие называем глаголом операции
   («Передать», «Сохранить», «Удалить»), вторичное — «Отменить» (не «Отмена»).
   Порядок: основное действие слева, «Отменить» справа.

## Компоненты и состояния
- Эталоны — `assets/components/` (код или скриншоты вариантов из Figma).
- Обязательные состояния: default / hover / active / focus / disabled / loading.

### Widgets
- Источник: [Widgets](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=15275-4366). Базовые статические карточки `.widget`, компактный вариант `.widget--compact`, блоки `.widget__head`, `.widget__details`, `.widget__detail`. [Примеры семи групп](widgets.html) и [общая витрина](styleguide.html#widgets).
- Это визуальные примеры: редактирование и переходы не подключены. Иконки оборудования и начисления пени экспортированы из соответствующих узлов Figma в `assets/icons/widgets/`.

### Chat area
- Источник: [Web UI Library, Chat area](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=13985-4881).
- Варианты: с chips и без; Default, Hover, Focus, заполненное поле, File, Loading, Disabled, Error. Свойства Editor и Help text опциональны.
- Стили `.chat-area` и токены `--chat-*`; иконки attach, send и magic из `assets/icons/`. Примеры: [варианты](chat-area.html), [рабочая демонстрация](styleguide.html#chat-area).
- Демо не отправляет сообщения на сервер, показывает число выбранных файлов. Форматирование текста и реальная загрузка файлов не реализованы. Отдельное состояние Active в исходном компоненте не показано.

### Кнопки ✅ (наполнено из Figma-компонента Button)
- Источник: Web-UI-Library, страница «🟢Button» (node `6408:0`).
- Варианты: 3 размера (**S 36 / M 44 / L 52**) × 3 типа (**Primary / Secondary /
  Destroy**) × 5 состояний (**Default / Hover / Active / Disabled / Loading**).
- **Свойства компонента:** `iconLeft` / `iconRight` (boolean — иконка слева/справа),
  `labelValue` (text — подпись). В ZIP-экспорте этих свойств не было.
- Классы: `.btn` (+ `.btn-s` / `.btn-l`; M — по умолчанию), типы `.btn-primary` /
  `.btn-secondary` / `.btn-danger` (алиас `.btn-destroy`), состояние `.is-loading`.
  Иконка — `<span class="btn__icon">…SVG…</span>` слева/справа от подписи,
  цвет через `currentColor`.
- Токены — блок «КНОПКИ» в `tokens.css` (`--btn-*`, `--c-*`): радиус 10,
  кегль 13 (S/M) / 15 (L), Graphik LC **600**, паддинги 20 / 24,
  зазор иконка↔текст 8 (`--btn-gap`), размеры иконок 16/16/20 (`--btn-icon-s/m/l`).
- Иконки примера (из компонента): `assets/icons/icon-minus.svg`, `icon-plus.svg`.
- Focus для кнопок **не предусмотрен** (по решению — вместо него hover);
  отдельный фокус-ринг не задаётся.
- Витрина: `buttons.html` (матрица + блок «с иконками» + сверка с эталоном 1:1).

### Иконочные кнопки ✅ (наполнено из Figma-экспорта Icon button)
- Источник: `Icon button.zip`; эталоны — `assets/components/icon-button/*.svg`
  (3 размера × 2 типа × 4 состояния = 24 SVG).
- Варианты: 3 размера (**S 36 / M 44 / L 52**) × 2 типа (**Primary / Secondary**) ×
  4 состояния (**Default / Hover / Active / Disabled**).
- Классы: `.icon-btn` (+ `.icon-btn-s` / `.icon-btn-l`; M — по умолчанию), типы
  `.icon-btn-primary` / `.icon-btn-secondary`. Кнопка квадратная, иконка 16/16/20 px
  (`--icon-btn-icon-s/m/l`).
- Цвета, радиус (10) и рамка — общие кнопочные токены `--btn-*` (палитра совпадает с `.btn`):
  Secondary — белая с обводкой `--line`, hover/active — инверсия в `--txt`;
  Disabled — фон `--btn-disabled-bg`, иконка `--btn-disabled-fg`.
- Иконка — дочерний `<svg>` с `fill="currentColor"` (цвет наследуется от кнопки).
- Loading и тип Danger в экспорте **отсутствуют** — не добавляем; отдельного Focus нет
  (вместо него hover).
- Витрина: `icon-buttons.html` (матрица + сверка с эталоном 1:1).

### Бейджи-счётчики ✅ (наполнено из Figma-компонента Badge)
- Источник: Web-UI-Library, node `6952:569` («Badge»).
- **Свойство компонента:** `numbering` = **No** (зелёная точка 8×8) / **Yes** (зелёная
  «пилюля» со счётчиком) / **grey** (серая «пилюля» со счётчиком).
- Классы: `.badge` (Yes/базовый, зелёный), `.badge-grey` (серый), `.badge-dot` (точка).
  Текст — Graphik LC **600**, кегль 9 / line-height 18 (по центру); высота 18,
  min-width 17, паддинг по X 5, радиус pill.
- Токены — блок «БЕЙДЖИ» в `tokens.css` (`--badge-*`). Цвета совпадают с уже
  существующими: фон `#2FC25D` = `--c-green-500`, текст `#FFFFFF` = `--card`,
  фон grey `#F5F6FA` = `--gray-bg`, текст grey `#0D0C24` = `--txt`. Кегль 9px — из
  нового примитива `--fs-9`.
- Состояний hover / active / focus / disabled / loading в Figma **нет** — бейдж статичный.
- Витрина: `badges.html`.
- **Статусные «пилюли»** (прежние `.badge-ok/no/warn/info/neutral`) переименованы в
  `.tag` / `.tag-*`, т.к. имя `.badge` теперь занято реальным компонентом Badge.

### Статусы ✅ (Status Badge и Status Indicator)
- [Status Badge](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=13769-6052) — однострочная плашка для таблиц: `.tag.status-badge` + `.tag-ok`, `.tag-warn`, `.tag-no`, `.tag-neutral`, `.status-badge--blue`, `.tag-info` или `.status-badge--yellow`. Graphik LC Regular 12/16, высота 22px, радиус 20px. Старые `.tag` без `.status-badge` не меняются.
- [Status Indicator](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=13769-6659) — `.status-indicator` с декоративной SVG-точкой `.status-indicator__dot` (`alt=""`) из `assets/icons/status/`. Для подстатуса обернуть обе строки в `.status-indicator__text`, второй строке задать `.status-indicator__detail`. Если в разделе есть Indicator, используйте его и для однострочных статусов этого раздела.
- Оба компонента статичные. [Витрина со всеми семью цветами каждого типа](tags.html).

### Календарь ✅ (собран из Figma-компонента Calendar)
- Источник: Web-UI-Library, node `6933:0` («Calendar»).
- **Свойства компонента (18 комбинаций):** `Calendar` = **Single | Double**;
  `Type` = **Date | Period | Month | Year | Weekdays**; `Menu` = **No | Yes**;
  `Button` = **No | Yes**; `Range` = **No | Yes**.
- Классы (на токенах блока «КАЛЕНДАРЬ» в `tokens.css`):
  - карточка `.cal` → `.cal__main` → `.cal__panes` (×1/×2 панели) + опц. `.cal__footer`;
  - левое меню `.cal__menu` / `.cal__menu-item` (+ `.is-active`);
  - панель месяца `.cal__pane` (+ `.cal__pane--picker` для узких 236), шапка
    `.cal__head` / `.cal__title` (`.cal__month` + `.cal__year` зелёный), стрелки
    `.cal__nav--prev/--next`;
  - сетка дней `.cal__grid` / `.cal__dow` / `.cal__day` + состояния
    `.is-weekend` · `.is-muted` (дни др. месяца) · `.is-selected` · `.in-range` (диапазон);
  - выбор месяца/года `.cal__grid--months` / `.cal__grid--years` · `.cal__mcell` (+ `.is-selected`);
  - «Дни недели» `.cal__checks` + чекбокс `.cal-check` (`__input/__box/__label`);
  - подвал `.cal__footer` — обычные `.btn` (в макете `Подтвердить` primary + `Отмена` secondary, размер S).
- Геометрия: ячейка дня **32×32**, шаг 36 (зазор 4), радиус выбранного **8**;
  ячейка месяц/год **40×32**; карточка радиус **10**, тень DropDown (2 слоя);
  меню ширина **116**, пункт **40** выс.; чекбокс **18**, радиус **4**.
- Токены (`--cal-*`): `--cal-radius`, `--cal-pad` (20), `--cal-cell`, `--cal-cell-gap`,
  `--cal-cell-radius`, `--cal-mcell-w/-h`, `--cal-fs/-lh` (13/18), `--cal-head-fs/-lh` (15/22),
  `--cal-selected-bg/-fg`, `--cal-range-bg`, `--cal-muted`, `--cal-weekend`, `--cal-menu-*`,
  `--cal-check-*`, `--cal-shadow`, `--cal-divider`.
- Иконки: `assets/icons/icon-chevron.svg` (стрелки — поворот ±90°), `icon-check.svg`
  (галочка чекбокса); цвет через `currentColor`.
- Состояний hover/active/focus/disabled/loading у самого календаря в Figma нет
  (статичный макет) — добавлен только мягкий `:hover` для дней/стрелок/пунктов меню.
- Витрина: `calendar.html` (все типы + все переключатели + сверка с Figma).
- ⚠ **Известное отклонение 1px** (осознанно): разделитель панелей/меню рисуется внутри
  блока (`inset`/`border-box`) и не добавляет ширины → Double/Period 576 (Figma 577),
  Date+Menu 404 (Figma 405); Year по высоте 207 (Figma 208, окно `--cal-years-h` 160 vs 161).
  На глаз невидимо. Рецепт точной доводки до 1:1 — в комментарии `components.css`
  у `.cal__panes` / `.cal__menu`.

### Чекбокс ✅ (собран из Figma-компонента Checkbox)
- Источник: Web-UI-Library, node `6939:41` («Checkbox»).
- **Свойства компонента:** `Size` = **M** (18) / **Mobile** (24) / **L**
  (коробка 18, но текст крупнее 15/22); `State` = **Default / Hover / Focus /
  Disabled**; `Checked` и `Indetermined`; `content` = **Empty | Text**
  (+ опция `description`).
- Классы (на токенах блока «ЧЕКБОКС» в `tokens.css`):
  - `.checkbox` → реальный `<input class="checkbox__input" type="checkbox">` +
    `.checkbox__box` (коробка) + `.checkbox__text` (`.checkbox__label` /
    `.checkbox__desc`);
  - `.checkbox--mobile` — коробка 24×24, радиус 5;
  - `.checkbox--l` — крупный текст (15/22), коробка та же 18×18.
- Состояния: `:hover`, `:focus-visible`, `:checked`, `:indeterminate`, `:disabled`
  «из коробки»; для статичной витрины hover/focus форсируются классами
  `.is-hover` / `.is-focus` (как в других витринах).
- Геометрия: коробка **18×18** (M) / **24×24** (Mobile), радиус **4 / 5**,
  обводка **2**; глифы «галочка» / горизонтальная «черта»; зазоры коробка↔текст **8**,
  строки **2**.
- Цвета (совпали с существующими токенами): unchecked фон `#FFFFFF` = `--card`,
  обводка default `#D7D9E0` = `--field-line`, hover `#C5C5CE` (новый токен
  `--checkbox-border-hover`), focus `#2FC25D` = `--c-green-500`; checked/indetermined
  фон `#2FC25D / #00B45D / #009E59` = `--c-green-500/600/700`, глиф белый = `--card`;
  disabled фон `#E0E2EB` = `--c-gray-150`, обводка `#D7D9E0`, глиф `#9292A2` = `--icon`.
- Токены (`--checkbox-*`): `--checkbox-size(-mobile)`, `--checkbox-radius(-mobile)`,
  `--checkbox-border-width`, `--checkbox-gap`, `--checkbox-text-gap`, фоны/обводки
  состояний, `--checkbox-dash-*`, типографика `--checkbox-label-*` / `--checkbox-desc-*`.
- Иконка галочки — `assets/icons/icon-check.svg` (тот же путь). «Черта» indeterminate —
  прямоугольник (не отдельный SVG), рисуется токенами `--checkbox-dash-*`.
- Mobile: focus-обводка `#00B45D`; indeterminate Default — заливка `#009E59`.
- Витрина: `checkbox.html` (размеры + матрицы M/Mobile + текст + спецификация).
- **Известные ограничения текущей реализации:**
  - В Figma не представлены варианты Mobile hover и focus для indeterminate;
    их поведение в коде не подтверждено эталоном.
  - Галочки сейчас продублированы inline в витрине; мобильная галочка и
    прямоугольная черта Checkbox пока не оформлены как SVG в `assets/icons/`.
    Пример разметки зависит от объявленных на странице SVG-символов.

### DatePicker ✅ (48 статических вариантов из Figma)
- Источник: [Web UI Library, DatePicker](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6936-110).
- Свойства: `Size` = **S | M | L**; `Range` = **Yes | No**; `Filled` = **Yes | No**;
  `State` = **Default | Focus | Disabled | Error**. Отдельное boolean-свойство Figma `help text`
  управляет видимостью подсказки в Error и не увеличивает число вариантов в матрице.

  | Размер | Высота поля | Ширина Single / Range | Боковой отступ | Иконка | Значение / подпись |
  |---|---:|---:|---:|---:|---|
  | S | 36 px | 124 / 248 px | 12 px | 16×16 | 13/18, отдельной подписи нет |
  | M | 44 px | 124 / 248 px | 12 px | 16×16 | 13/18 и 12/16 |
  | L | 52 px | 148 / 296 px | 16 px | 20×20 | 15/22 и 13/18 |

- Радиус 10 px; в диапазоне два равных сегмента. У M Range в Error ширина 247 px, как в Figma.
- У M/L подпись показана над значением в заполненном поле, а в пустом поле — только в Focus, над `дд.мм.гггг`. У S всегда одна строка.
- **Default:** белый фон и рамка `--field-line`. **Focus:** зелёная рамка 2 px и зелёная подпись; в заполненном поле календарь заменяется на сброс.
  **Disabled:** фон `--c-gray-150`, текст и иконка `--icon`. **Error:** красная рамка 1 px, без иконки на ошибочном поле;
  красная подсказка 12/16 через 8 px под всей группой: «Обязательно для заполнения» или «Текст подсказки» для заполненного примера.
- В диапазоне Focus и Error в Figma показаны на правом сегменте; слева остаётся заполненное поле с иконкой календаря, даже при `Filled=No`.
- Разметка: `.datepicker` (S по умолчанию, `.datepicker--m` / `--l`, `--range` для периода) → `.datepicker__control` → `.datepicker__field` ×1/×2.
  Внутри сегмента `.datepicker__content` с `.datepicker__label` (если нужна) и `.datepicker__text` (+ `.is-placeholder`).
  `.is-focus` / `.is-error` ставятся на нужный сегмент; `.datepicker--disabled` / `.datepicker--error` — на обёртку.
  `.datepicker__help` — после `.datepicker__control`; при `help text = false` не добавлять этот элемент.
- Иконки: [`calendar`](assets/icons/control/calendar.svg) и [`reset-value`](assets/icons/control/reset-value.svg). Стили в `components.css`, токены `--datepicker-*` в `tokens.css`.
- [Витрина](datepicker.html#live-datepicker) содержит рабочие примеры одиночной даты и диапазона; ниже — неизменяемая матрица Figma. Рабочий диапазон есть и в [общем styleguide](styleguide.html#datepicker).
- Для интерактивного поля подключить `assets/components/datepicker.js` с `defer` и взять разметку примера с `data-datepicker`. Выпадающая панель использует [Calendar](calendar.html) (Single / Date, классы `.cal`), подсвечивает выбранные даты и дни между ними. Кнопка или `Alt+↓` открывает календарь; стрелки перемещают фокус по дням, `Page Up` / `Page Down` меняют месяц, `Enter` выбирает день, `Escape` закрывает календарь.
- Ввод — `дд.мм.гггг`. Проверяются существование даты, обязательность (`required`) и порядок границ; одинаковые начало и конец допустимы. В фокусе заполненную дату можно очистить крестиком. При интеграции с формой `input[type="hidden"]` отдаёт валидное значение в формате `гггг-мм-дд`.

### File Attach 📝 (спецификация по Figma)
- Источник: [Web-UI-Library, File Attach](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=10876-7809), node `10876:7809`.
- Варианты: `SIze` = **S | M | L** (написание свойства сохранено как в Figma),
  `State` = **Default | File | Multi File**; всего 9 вариантов. Дополнительные
  boolean-свойства: `Button`, `Error`, `Label`.
- Default содержит область `InputDnd` с текстом «Перетащите сюда файл»; File —
  один `Tag` с примером имени `Document.pdf`; Multi File — несколько таких тегов.
  В тегах присутствует экземпляр иконки `close`. Используется кнопка типа
  Secondary соответствующего размера; в Multi File её видимость связана с `Button`.
- `Label` управляет видимостью подписи «Фото документа», `Error` — сообщения
  «Неверный формат файла». Это примеры текста из макета, не ограничения формата.
- Размеры представленных экземпляров при ширине **475px**:

  | Размер | Default / File | Multi File |
  |---|---:|---:|
  | S | 62px | 158px |
  | M | 70px | 182px |
  | L | 78px | 206px |

  Высоты относятся к показанным экземплярам, а не обязательно ко всем сочетаниям
  boolean-свойств или произвольному количеству файлов.
- Статическая разметка `.file-attach` в `assets/components/components.css` и
  витрина `file-attach.html` обновлены по содержимому Figma: кнопка слева,
  пунктирная область, теги файлов, миниатюра и иконка закрытия. Миниатюра —
  пример из макета; использовать для неё пользовательские данные при интеграции.
  Выбор, перенос и удаление файлов не реализованы; ограничения и интерактивные
  состояния требуют уточнения. Размеры в таблице выше включают подпись.

### Tag select ✅ (Figma node `11338:9141`)
- Источник: [Web-UI-Library, Tag select](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=11338-9141). Всего 9 вариантов: S — только Default; M и L — Default, Focus, Disabled, Error.
- Ширина в макете — 384 px, высота поля S/M/L — 36/44/52 px, горизонтальный отступ — 12/12/16 px. Радиусы поля и тегов — 10 и 6 px; зазор между тегами — 4 px у S/M и 8 px у L.
- S: один тег 22 px, текст 13/18, без отдельной подписи. M/L: теги 18 px с текстом 12/16; подпись над тегами — 12/16 у M и 13/18 у L.
- Focus: зелёные рамка 2 px и подпись, шеврон вверх. Disabled: серое поле без обводки, приглушённый текст и теги без отдельной заливки. Error: красная рамка 1 px, розовый фон только у ошибочных тегов, красная подсказка через 8 px под полем.
- Разметка и стили: `.tag-select`, размеры `--s` / `--l` (M по умолчанию), состояния `--focus` / `--disabled` / `--error`, ошибочный тег `.tag-select__chip.is-invalid`. Токены `--tag-select-*`, SVG в `assets/icons/tag-select/`. Статусные `.tag` не затронуты.
- [Все варианты](tag-select.html) и [рабочая демка](styleguide.html#tag-select). Список, пустое состояние и удаление тегов — поведение демки, не отдельные варианты Figma. [Разметка и подключение](assets/components/tag-select/README.md).

### Select ✅ (Figma node `6936:1`)
- Витрина: `select.html`; рабочий пример добавлен в общую `styleguide.html`.
- Варианты: размеры `S / M / L`; состояния `Default / Hover / Focus / Disabled / Tab Focus / Error`; заполненное и пустое поле; опциональная подсказка и счётчик.
- Классы: `.select`, `.select--s`, `.select--m`, `.select--l`, `.is-filled`, `.is-hover`, `.is-focus`, `.is-tab-focus`, `.is-disabled`, `.is-error`.
- Размеры: S 260×36, M 260×44, L 290×52; радиус 10; отступы 12/12/16; иконки 16/20.
- Dropdown: открытое меню `.select__menu.dropdown` позиционируется под полем, использует общий `.dropdown`, поддерживает выбор `role=option`, клавиши стрелок/Home/End/Escape и закрытие по клику вне компонента. Витрина: `select.html`.

### Dropdown (Figma node `6913:1281`)
- Витрина: `dropdown.html`; стили `.dropdown`, `.dropdown__item`, `.dropdown__empty` — в `assets/components/components.css`.
- Варианты: список, мультивыбор, пустой результат и хвосты top/bottom/left/right. Токены `--dropdown-*` в `tokens.css`, хвосты экспортированы в `assets/icons/dropdown-tail-*.svg`.
- В Figma показаны только статические списки; hover и focus добавлены для удобства. Поведение открытия и выбора одиночного значения макетом не задано.

### Tooltip (Figma node `6952:181`)
- Компонент контекстной подсказки `.tooltip`; направление задаётся модификаторами
  `.tooltip--top`, `.tooltip--bottom`, `.tooltip--left`, `.tooltip--right`.
- Текст размещается в `.tooltip__content`, декоративный хвост — в
  `.tooltip__tail`. Для подсказки, привязанной к интерактивному элементу,
  используйте `role="tooltip"` и связывайте её с элементом через `aria-describedby`.
- Геометрия, палитра и тень вынесены в токены `--tooltip-*` в `tokens.css`.
- Рабочий пример добавлен в общую витрину: `styleguide.html#tooltip`.

### GroupButton ✅ (Figma node `12725:2004`)
- Источник: [Web-UI-Library, GroupButton](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=12725-2004).
- Размеры контейнера: **M** — высота 44px, **L** — 52px; ширина зависит от подписей.
  Два сегмента видимы всегда, boolean-свойства `3`, `4`, `5`, `6` показывают дополнительные четыре.
- Сегмент [.Group_Button](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=12725-1995):
  `State` = **Default | Hover | Active | Disabled** для обоих размеров. Active —
  выбранный вариант, а не временное нажатие мышью; Hover и Active: фон `--gray-bg`,
  текст `--txt`; Default: прозрачный фон, текст `--txt-2`; Disabled: фон
  `--c-gray-150`, текст `--icon`. Focus и loading в Figma не представлены;
  фокус клавиатуры остаётся стандартным браузерным.
- Контейнер: белый фон, обводка `--line`, радиус 10px, внутренний отступ и
  промежуток 4px. Сегменты: радиус 6px, отступ по горизонтали 8px, высота
  36px / 44px; Graphik LC Regular 13/18 / 15/22 для M / L.
- Классы `.group-button`, `.group-button--l`, `.group-button__item`;
  выбор отображается через `aria-pressed="true"`. Интерактивность витрины
  переключает один выбранный сегмент внутри группы; при встраивании в приложение
  состояние и соответствующее действие нужно связать с его логикой.
- Токены `--group-button-*` в `assets/tokens/tokens.css`; витрина и матрица —
  `group-button.html`, пример — `assets/components/group-button/README.md`.

### Loader ✅ (Figma node `6952:589`)
- Источник: [Web-UI-Library, Loader](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6952-589).
- Варианты: **16×16** и **32×32**; зелёная дуга с прозрачным сектором, предназначена для анимации вращения.
- Классы `.loader.loader--s` и `.loader.loader--l`; локальные эталоны `assets/components/loader/loader-16.svg` и `loader-32.svg`; стили и анимация — в `assets/components/components.css`.
- Витрина: [loader.html](loader.html), живой пример — [styleguide.html#loader](styleguide.html#loader).

### Pagination ✅ (Figma node `12902:28890`)
- Варианты: **Pagination** — номера страниц, многоточие и стрелки; **Row count** — выбор 10 / 25 / 50 / 100 строк. В подвале таблицы их можно объединить обёрткой `.pagination`.
- Ячейки `.pagination__cell`: высота и минимальная ширина 32 px, радиус 8 px, отступ по горизонтали 8 px, зазор 4 px. Текст — Graphik LC Regular 13/18. Default: `--card` / `--txt-2`; Hover и Active: `--gray-bg` / `--txt`. Стрелки 24×24, недоступная стрелка — `--c-gray-150`.
- Текущая страница — `aria-current="page"`, выбранное количество строк — `aria-pressed="true"`. Стрелки на границах отключаются через `disabled`; клавиатурный фокус — браузерный. В демо выбор количества строк возвращает на первую страницу.
- Токены `--pagination-*` в `tokens.css`. [Витрина](pagination.html) · [Пример подключения](assets/components/pagination/README.md).

### Side Menu ✅ (Jarvis и FMS)
- Источники: [Jarvis](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=13763-4038), [FMS](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=13766-1770), [правила поведения](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=15238-6994).
- Общий компонент `.side-menu` с `data-menu="jarvis"` или `"fms"`. Expanded — 224 px, Collapsed (`.is-collapsed`) — 64 px. Высоты 1200/900 px относятся к витрине; в приложении высоту задаёт раскладка.
- Переключение — кнопкой или `Ctrl+S`, подсказка показывается при наведении и клавиатурном фокусе. В Jarvis нажатие на «Контроль убытков» в компактном режиме раскрывает и меню, и список подразделов. У выбранного раздела зелёным выделяются текст и иконка, в том числе в компактном режиме. Текущий подраздел и его родитель тоже выделяются зелёным.
- Стили — `assets/components/components.css`, токены — `--side-menu-*`, SVG — `assets/icons/side-menu/` и `assets/icons/arrows/`. Витрина — [side-menu.html](side-menu.html); подключение и события — [README компонента](assets/components/side-menu/README.md).

### RadioButton ✅ (Figma node `6450:5855`)
- Источник: [Web-UI-Library, RadioButton](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6450-5855).
- Размеры M и L: круг 18×18; Mobile — 24×24. L использует подпись 15/22, M — 13/18; описание — соответственно 13/18 и 12/16. Зазоры: 8 до текста и 2 между строками.
- Состояния `Default`, `Hover`, `Active`, `Disadled` (название из Figma); выбранный и невыбранный вариант. Mobile в макете без текста и без Hover. Для клавиатуры добавлен отдельный видимый focus-ring, не представленный в макете.
- `.radio`, `.radio--l`, `.radio--mobile` используют нативный `input[type=radio]`; связанные варианты объединяются одинаковым `name`. `.is-hover` и `.is-active` — для статичных образцов. [Пример в общей витрине](styleguide.html#radio) · [разметка](assets/components/radio/README.md).

### Switcher ✅ (Figma node `11838:2173`)
- Источник: [Web-UI-Library, Switcher](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=11838-2173).
- `Active` — **Off / On**, не состояние нажатия. `State` — **Default / Hover / Disabled**. В Figma 34 варианта: M — без подписи, слева или справа; L — слева или справа; Mobile — без подписи, только Default и Disabled. Отдельных Focus и Loading в макете нет; в коде клавиатурный фокус виден.
- Дорожка M/L — **40×20**, Mobile — **48×24**. Зазор до подписи **8 px**; Graphik LC Regular **13/18** для M и **15/22** для L. `labelValue` задаёт подпись, `discription` (опечатка в Figma) показывает дополнительное описание **12/16** для M и **13/18** для L.
- `.switcher` (M), `.switcher--l`, `.switcher--mobile`; `.switcher--left` ставит подпись слева. Используется нативный `input[type="checkbox"]` с `role="switch"`, `checked` и `disabled`. Переключение — нажатием, в том числе по подписи, или пробелом в фокусе.
- Стили — `components.css`, токены — `--switcher-*`, SVG — `assets/components/switcher/`. [Рабочий пример](styleguide.html#switcher), [матрица вариантов](switcher.html), [разметка](assets/components/switcher/README.md).

### Tabs ✅ (Web UI Library, component `Tabs`)
- Компонент навигации по связанным панелям: `.tabs` с кнопками `.tabs__item` и панелями `.tabs__panel`.
- Выбранная вкладка задаётся `aria-selected="true"`; доступность связывается через `role="tablist"`, `role="tab"` и `aria-controls` / `aria-labelledby`. Переключение в демо работает кликом и клавишами ArrowLeft/ArrowRight/Home/End.
- Состояния: default, hover, active (выбранная), focus и disabled. Токены `--tabs-*` в `assets/tokens/tokens.css`.
- [Рабочий пример в общей витрине](styleguide.html#tabs) · [все варианты](tabs.html).

### Toast ✅ (Figma node `6942:3618`)
- Уведомление об успехе или ошибке: `.toast` и `.toast--error`; варианты с действием используют `.toast__action`, закрытие — `.toast__close`.
- Фиксированная ширина по макету — 387px без действия и 373px для вариантов с действием; `.toast--hug` оставляет ширину по содержимому.
- Иконки берутся из `assets/icons/general/success.svg`, `warning.svg` и `assets/icons/control/reset-value.svg`. Токены — `--toast-*` в `assets/tokens/tokens.css`.
- Пример закрытия добавлен в [общую витрину](styleguide.html#toast); действие «Восстановить» демонстрационное и не связано с операцией. В Figma отдельные hover/active/loading состояния Toast не представлены.

## Эталон и сверка
- Скриншоты экранов — `assets/ref/` (@1x и @2x).
- Viewport: **1440px**, контент `max-width:1440px`, сетка 24px, отступы страницы 24px.

### Input ✅ (Figma node `6921:4`)
- Источник: [Web-UI-Library, Input](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6921-4).
- Свойства: `Size` = **S / M / L**; `Icon` = **No / Left / Right**; `Filed` (имя свойства в Figma) = **No / Yes**; `Help text` — опциональная подсказка. Матрица содержит **79** реально существующих вариантов, не декартово произведение свойств.
- Размеры поля (без подсказки): **S 240×36**, **M 240×44**, **L 290×52**. У пяти M/Left (заполненный Default, оба Disabled и оба Error) ширина **238**. Радиус **10**; горизонтальный отступ **12/12/16**; слот иконки **16/16/20**; подсказка отстоит на **8**.
- Состояния: **Default** (рамка 1 px), **Hover** (`#C5C5CE`), **Focus** / **TabFocus** (зелёная рамка 2 px), **Disabled** (серый фон без рамки), **Error** (красные рамка и подсказка). `TabFocus` в Figma представлен только для заполненного L без иконки; поле в коде доступно с клавиатуры во всех размерах. Active и Loading в макете не представлены.
- S — одна строка, 13/18. У M и L label поднимается при фокусе или заполнении: M — label 12/16, значение 13/18; L — label 13/18, значение 15/22. В заполненном Focus для No/Left показан сброс; Right сохраняет свой слот.
- Код: `.ds-input` (M), `.ds-input--s`, `.ds-input--l`; токены `--input-*`. [Разметка и интеграция](assets/components/input/README.md), [все варианты](input.html), [живой пример в общей витрине](styleguide.html#field). Старый класс `.field` не менялся.

### Text area ✅ (Figma node `6933:14`)
- [Источник](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=6933-14) · [витрина](textarea.html) · [рабочий пример](styleguide.html#textarea).
- Обычное поле M / L: ширина 360 px, минимальная высота 100 px; Default, Hover, Focus, Disabled, Error; пустое / заполненное, необязательная подсказка. В Figma заполненный Hover не представлен. Подпись поднимается при фокусе или заполнении.
- `.ds-textarea`, `.ds-textarea--l`, `.ds-textarea__box`, `.ds-textarea__label`, `.ds-textarea__value`, `.ds-textarea__help`. Используйте настоящий `textarea`, уникальный `id`, `disabled`, `aria-invalid` и `aria-describedby` по необходимости. Состояние `data-state` — для статической матрицы.
- Editor L: 382×178 px, панель показана как визуальный образец; форматирование, изображения и переменные не реализованы. Стрелка раскрытия переменных отсутствует в образце: точная иконка пока не подтверждена.

### TimeSelect ✅ (Figma node `8168:4870`)
- [Источник](https://www.figma.com/design/heJq7T7vX3RIBrrYGP1hTq/Web-UI-Library?node-id=8168-4870) · [все состояния](time-select.html) · [рабочий пример](styleguide.html#time-select).
- Размеры S/M/L: высота 36/44/52, ширина одного поля 100/100/112, диапазона — 200/200/224 px. Состояния Default, Focus, Disabled, Error; пустое и заполненное поле; необязательная подсказка ошибки. Для M/L подпись поднимается при фокусе или заполнении.
- `.time-select` с модификаторами `--s`, `--l`, `--range`, `--disabled`; сегменты `.time-select__field` и поля `.time-select__input`. Иконки: `assets/icons/general/time.svg`, `assets/icons/control/input-reset-16.svg` и `input-reset-20.svg`. Токены — `--time-select-*`, а также общие `--input-*`.
- `assets/components/time-select.js` подключается с `defer`. Демонстрация позволяет вводить время в формате ЧЧ:ММ и выбирать часы и минуты, очищать значение, открывать список через Alt+↓ и закрывать через Escape. Недопустимый формат проверяется при изменении; проверка порядка диапазона не реализована. Интерактивность — интерпретация статичного макета.

## Чего ещё нет (нужно добавить из Figma)
- [ ] Карточка документа верификации с миниатюрами, историей и статусом и пунктирная область «Запросить документ» — локальная композиция экрана [верификации](registration-verification.html), отдельные компоненты и состояния в ДС не подтверждены.
- [ ] Пункт «Верификация клиентов» в общем Side Menu отсутствует (вариант «Автолизинг» с подпунктами «Заказы / Тарифы» уже добавлен в `side-menu.js`).
- [x] Modal Page (node `12315:3482`) — Popup и Promo, S/M/L и дополнительные свойства в [витрине](modal-page.html); пример в [общей витрине](styleguide.html#modal-page). Заголовок Citymobil Sans VF, ось `wdth` 730 (Wide).
- [ ] TimeSelect — уточнить правила диапазона через полночь и точное поведение прокрутки выбора времени: Figma показывает внешний вид, но не спецификацию взаимодействия.
- [ ] Text area Editor — подтвердить точную иконку раскрытия переменных и реализовать поведение панели редактора при наличии требований.
- [x] Select (node `6936:1`) — стили, токены, интерактивная витрина и пример в общем styleguide добавлены.
- [~] File Attach (node `10876:7809`) — статическая разметка и витрина добавлены;
      необходимы поведение выбора/переноса/удаления и проверка состояний.
- [x] DatePicker (node `6936:110`) — все 48 визуальных вариантов в [витрине](datepicker.html).
- [x] DatePicker — интерактивный ввод, открытие Calendar, выбор, сброс и валидация даты.
- [ ] `assets/tokens/*.tokens.json` — экспорт **цветов/отступов/радиусов/теней** из Figma Variables
      (сейчас цвета/отступы/радиусы/тени заданы приблизительно в `tokens.css` — см. `TOKENS_TODO.md`).
- [x] Иконки обоих фреймов Figma — локальные SVG и [каталог](icons.html).
- [ ] Логотип — отдельный SVG-экспорт, если потребуется.
- [ ] Иконки Checkbox: мобильная галочка и точная черта для indeterminate в
      `assets/icons/`; убрать дублирование inline-символов из витрины.
- [ ] Проверить поведение Mobile hover/focus для indeterminate по эталону Figma,
      если соответствующие варианты появятся.
- [x] `assets/components/` — UI-kit компонентов со состояниями: **кнопки, иконочные
      кнопки, бейджи-счётчики, календарь и чекбокс готовы** (`assets/components/button/`,
      `assets/components/icon-button/`, `assets/components/badge/`,
      `assets/components/checkbox/`, `components.css`;
      см. `buttons.html`, `icon-buttons.html`, `badges.html`, `calendar.html`, `checkbox.html`).
      Остальные компоненты (field/card + статусные `.tag`) — пока черновые.
- [x] Tag select (node `11338:9141`) — матрица размеров/состояний, интерактивный выбор и удаление тегов в [витрине](tag-select.html).
- [x] Ссылки на фреймы Figma (node-id): Badge — `6952:569`; Calendar — `6933:0`;
      Checkbox — `6939:41`.

## Как начать новый проект с этого каркаса
1. Скопируй папку `DS-scaffold` в новый проект.
2. Положи в `assets/` свои экспорты: `tokens/*.tokens.json`, `icons/*.svg`,
   `components/*`, `ref/*.png`.
3. Обнови значения в `tokens.css`, если палитра/типографика отличаются.
4. Собирай экраны, подключая `assets/fonts/fonts.css` и `assets/tokens/tokens.css`.
5. Сверяй с `assets/ref/` перед сдачей.
