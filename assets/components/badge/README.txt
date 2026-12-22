КОМПОНЕНТ: Badge (бейдж-счётчик)
=================================

Источник: Figma · Web-UI-Library · node 6952:569 («Badge»).
Свойство компонента: numbering = No | Yes | grey.

ВАРИАНТЫ (variants)
  - No    → зелёная точка 8×8, без текста            (класс .badge-dot)
  - Yes   → зелёная «пилюля» со счётчиком, белый текст (.badge, базовый)
  - grey  → серая «пилюля» со счётчиком, тёмный текст  (.badge-grey)

ГЕОМЕТРИЯ (токены --badge-*)
  - height:    18px   (--badge-h)
  - min-width: 17px   (--badge-min-w)
  - padding X: 5px    (--badge-pad-x)
  - radius:    20px   (--badge-radius → var(--radius-pill))
  - dot:       8×8px  (--badge-dot)

ТИПОГРАФИКА
  - Graphik LC Semibold 600 (--font-main / --fw-semibold)
  - 9px / 18px (--badge-fs → --fs-9 / --badge-lh → --lh-18), по центру

ЦВЕТА (совпадают с существующими токенами)
  - Yes  · bg #2FC25D = --c-green-500 (--badge-bg) · text #FFFFFF = --card (--badge-fg)
  - grey · bg #F5F6FA = --gray-bg (--badge-grey-bg) · text #0D0C24 = --txt (--badge-grey-fg)

СОСТОЯНИЯ
  - В Figma состояний hover / active / focus / disabled / loading НЕТ —
    бейдж статичный индикатор. Не добавляем.

ЗАМЕТКИ
  - Компонент собран из div + текст, SVG-эталон неприменим. Эталон — Figma node 6952:569.
  - Витрина: badges.html.

ИСПОЛЬЗОВАНИЕ
  <span class="badge badge-dot"></span>      <!-- точка -->
  <span class="badge">236</span>             <!-- зелёный счётчик -->
  <span class="badge badge-grey">0</span>    <!-- серый счётчик -->
