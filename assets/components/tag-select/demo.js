document.querySelectorAll('[data-tag-select]').forEach(root => {
  const toggle = root.querySelector('.tag-select__toggle');
  const options = root.querySelector('.tag-select__options');
  const values = root.querySelector('.tag-select__values');
  const placeholder = root.querySelector('.tag-select__placeholder');
  const template = root.querySelector('template');
  const inputs = [...options.querySelectorAll('input[type="checkbox"]')];

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    options.hidden = !open;
  }

  function render() {
    const chips = inputs.filter(input => input.checked).map(input => {
      const chip = template.content.firstElementChild.cloneNode(true);
      const remove = chip.querySelector('button');
      chip.querySelector('span').textContent = input.value;
      remove.setAttribute('aria-label', `Удалить: ${input.value}`);
      remove.addEventListener('click', () => {
        const nextFocus = chip.nextElementSibling?.querySelector('button') ||
          chip.previousElementSibling?.querySelector('button') || toggle;
        input.checked = false;
        chip.remove();
        placeholder.hidden = inputs.some(option => option.checked);
        nextFocus.focus();
      });
      return chip;
    });
    values.replaceChildren(...chips);
    placeholder.hidden = chips.length > 0;
  }

  toggle.addEventListener('click', () => setOpen(options.hidden));
  options.addEventListener('change', render);
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || options.hidden) return;
    event.preventDefault();
    setOpen(false);
    toggle.focus();
  });
  document.addEventListener('click', event => {
    if (!root.contains(event.target)) setOpen(false);
  });
  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget) && event.relatedTarget) setOpen(false);
  });
  render();
});
