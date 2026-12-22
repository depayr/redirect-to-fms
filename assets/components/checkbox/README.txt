КОМПОНЕНТ: Checkbox (чекбокс)
=================================

Источник: Figma · Web-UI-Library · node 6939:41 («Checkbox»).

СВОЙСТВА КОМПОНЕНТА (variants)
  Size     = M (18) | Mobile (24) | L (коробка 18, текст 15/22)
  State    = Default | Hover | Focus | Disabled
  Checked  = Yes | No
  Indetermined = Yes | No          (→ :indeterminate, включается программно)
  content  = Empty | Text
  description = доп. строка под подписью (только при content=Text)

КЛАССЫ
  .checkbox                     базовая строка (input + коробка + текст)
  .checkbox__input              реальный <input type="checkbox">
  .checkbox__box                видимая коробка
  .checkbox__tick--m / --mob    галочка (галочка M 18 / Mobile 24)
  .checkbox__dash               «черта» (indeterminate)
  .checkbox__text / __label / __desc   текстовая часть
  .checkbox--mobile             размер Mobile (коробка 24, радиус 5)
  .checkbox--l                  размер L (текст 15/22, коробка 18)
  .is-hover / .is-focus         форс hover/focus для статичной витрины

ГЕОМЕТРИЯ (токены --checkbox-*)
  - коробка M:        18×18, радиус 4   (--checkbox-size / --checkbox-radius)
  - коробка Mobile:   24×24, радиус 5   (--checkbox-size-mobile / --checkbox-radius-mobile)
  - обводка:          2px               (--checkbox-border-width)
  - зазор коробка↔текст: 8              (--checkbox-gap)
  - зазор подпись↔описание: 2           (--checkbox-text-gap)
  - «черта» M / Mobile: 9×2.25 / 16×2.25 (--checkbox-dash-*)

ТИПОГРАФИКА
  - подпись M: body-regular 13/18  (--checkbox-label-fs / -lh)
  - подпись L: subtitle-regular 15/22 (--checkbox-label-fs-l / -lh-l)
  - описание M: caption-regular 12/16; L: body-regular 13/18 (--checkbox-desc-*)

ЦВЕТА (совпадают с существующими токенами)
  unchecked: bg #FFFFFF = --card; обводка #D7D9E0 = --field-line
  hover:     обводка #C5C5CE = --checkbox-border-hover (новое значение)
  focus:     обводка #2FC25D = --c-green-500
  checked / indetermined:
             заливка #2FC25D / #00B45D / #009E59 = --c-green-500/600/700;
             глиф #FFFFFF = --card
  disabled:  bg #E0E2EB = --c-gray-150; обводка #D7D9E0; глиф #9292A2 = --icon

СОСТОЯНИЯ
  :hover, :focus-visible, :checked, :indeterminate, :disabled.
  Для статичной витрины hover/focus дополнительно форсируются классами
  .is-hover / .is-focus (псевдоклассы в статике не воспроизвести).

ЗАМЕТКИ
  - Реализован на реальном <input type="checkbox"> (доступность, клавиатура).
  - Indetermined выставляется свойством input.indeterminate = true (не атрибутом).
  - Галочка — assets/icons/icon-check.svg (тот же путь). «Черта» — прямоугольник
    (не отдельный SVG), задаётся токенами --checkbox-dash-*.
  - Mobile focus-обводка #00B45D; indeterminate Default — #009E59.
  - Mobile hover/focus для indeterminate в эталоне не представлены.
  - Мобильная галочка и черта пока не выделены в assets/icons/: витрина содержит
    inline SVG-символы, а черта реализована CSS. Это отклонение от правил проекта.
  - Витрина: checkbox.html.

ИСПОЛЬЗОВАНИЕ
  <label class="checkbox">
    <input class="checkbox__input" type="checkbox" checked>
    <span class="checkbox__box" aria-hidden="true">
      <svg class="checkbox__tick checkbox__tick--m"><use href="#cb-check"/></svg>
      <svg class="checkbox__tick checkbox__tick--mob"><use href="#cb-check-mob"/></svg>
      <span class="checkbox__dash"></span>
    </span>
    <span class="checkbox__text"><span class="checkbox__label">Текст</span></span>
  </label>
  (символы #cb-check / #cb-check-mob объявляются в <svg><defs> страницы)
