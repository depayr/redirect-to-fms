document.querySelectorAll('[data-select]').forEach(select => {
  const control = select.querySelector('.select__control');
  const menu = document.getElementById(control.getAttribute('aria-controls'));
  const options = [...menu.querySelectorAll('[role="option"]')];
  const value = select.querySelector('.select__value');

  function close(restoreFocus = false) {
    menu.hidden = true;
    select.classList.remove('is-open');
    control.setAttribute('aria-expanded', 'false');
    if (restoreFocus) control.focus();
  }

  function open(fallback = options[0]) {
    menu.hidden = false;
    select.classList.add('is-open');
    control.setAttribute('aria-expanded', 'true');
    (options.find(option => option.getAttribute('aria-selected') === 'true') || fallback)?.focus();
  }

  control.addEventListener('click', () => menu.hidden ? open() : close());
  control.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    open(event.key === 'ArrowUp' ? options.at(-1) : options[0]);
  });

  options.forEach(option => option.addEventListener('click', () => {
    options.forEach(item => item.setAttribute('aria-selected', String(item === option)));
    value.textContent = option.textContent;
    select.classList.add('is-filled');
    close(true);
    select.dispatchEvent(new CustomEvent('select:change', { bubbles: true, detail: { value: option.textContent.trim() } }));
  }));

  menu.addEventListener('keydown', event => {
    const index = options.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = Math.min(index + 1, options.length - 1);
    else if (event.key === 'ArrowUp') next = Math.max(index - 1, 0);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    options[next]?.focus();
  });

  select.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.hidden) return;
    event.preventDefault();
    close(true);
  });
  select.addEventListener('focusout', event => {
    if (!select.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.hidden && !select.contains(event.target)) close();
  });
});
