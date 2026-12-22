/*
 * Заказы · таблица — поведение панели фильтров.
 * Кнопка «Сбросить» неактивна, пока не задан ни один фильтр, и становится
 * активной при любом заданном фильтре (поиск или значение в селекте).
 * Нажатие сбрасывает все фильтры и снова отключает кнопку.
 * Принцип зафиксирован в DESIGN_SYSTEM.md → «Принципы сборки экранов».
 */
(() => {
  const form = document.querySelector('.ot-filters');
  if (!form) return;

  const reset = form.querySelector('.ot-reset');
  const search = form.querySelector('.ds-input__value');
  const selects = [...form.querySelectorAll('[data-select]')];

  const selectValue = select => select.querySelector('.select__value')?.textContent.trim() ?? '';
  const isFiltered = () => Boolean(search?.value.trim()) || selects.some(select => select.classList.contains('is-filled') || selectValue(select) !== '');

  const sync = () => { if (reset) reset.disabled = !isFiltered(); };

  const clearSelect = select => {
    select.classList.remove('is-filled', 'is-open');
    const value = select.querySelector('.select__value');
    if (value) value.textContent = '';
    const control = select.querySelector('.select__control');
    if (control) {
      control.setAttribute('aria-expanded', 'false');
      const menu = document.getElementById(control.getAttribute('aria-controls'));
      if (menu) menu.hidden = true;
    }
    select.querySelectorAll('[role="option"]').forEach(option => option.removeAttribute('aria-selected'));
  };

  search?.addEventListener('input', sync);
  // select.js отправляет select:change при выборе значения.
  selects.forEach(select => select.addEventListener('select:change', sync));

  form.addEventListener('reset', event => {
    event.preventDefault();
    if (search) search.value = '';
    selects.forEach(clearSelect);
    sync();
  });

  sync();
})();

/*
 * Строки-ссылки: клик или Enter/Space по строке с [data-href] открывает
 * детальную карточку заказа. Клики по вложенным ссылкам/кнопкам не перехватываем.
 */
(() => {
  document.addEventListener('click', event => {
    const row = event.target.closest('[data-href]');
    if (!row) return;
    if (event.target.closest('a, button')) return;
    window.location.href = row.dataset.href;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const row = event.target.closest('[data-href]');
    if (!row || event.target !== row) return;
    event.preventDefault();
    window.location.href = row.dataset.href;
  });
})();
