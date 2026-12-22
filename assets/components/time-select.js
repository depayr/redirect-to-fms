document.querySelectorAll('[data-time-select]').forEach((root) => {
  root.querySelectorAll('.time-select__field').forEach((field) => {
    const input = field.querySelector('.time-select__input');
    const toggle = field.querySelector('.time-select__toggle');
    const clear = field.querySelector('.time-select__clear');
    if (!input || !toggle || !clear || input.disabled) return;
    const initialPlaceholder = input.placeholder;
    const popup = document.createElement('div');
    popup.className = 'time-select__popup';
    popup.hidden = true;
    popup.setAttribute('role', 'group');
    popup.setAttribute('aria-label', 'Выбор часов и минут');
    const columns = [24, 60].map((count, part) => {
      const col = document.createElement('div');
      col.className = 'time-select__column';
      col.setAttribute('role', 'group');
      col.setAttribute('aria-label', part ? 'Минуты' : 'Часы');
      for (let i = 0; i < count; i++) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'time-select__option';
        button.textContent = String(i).padStart(2, '0');
        button.setAttribute('aria-label', `${part ? 'Минуты' : 'Часы'}: ${button.textContent}`);
        button.addEventListener('click', () => {
          const current = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(input.value) || ['','00','00'];
          current[part + 1] = button.textContent;
          input.value = `${current[1]}:${current[2]}`;
          input.dispatchEvent(new Event('input', { bubbles:true }));
          input.dispatchEvent(new Event('change', { bubbles:true }));
          refresh();
        });
        col.append(button);
      }
      return col;
    });
    const colon = document.createElement('span'); colon.textContent = ':'; colon.setAttribute('aria-hidden', 'true');
    popup.append(columns[0], colon, columns[1]); field.append(popup);
    function refresh() {
      field.classList.toggle('is-filled', !!input.value);
      const parts = input.value.split(':');
      columns.forEach((col, part) => col.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(button.textContent === parts[part]))));
    }
    function close() { popup.hidden = true; toggle.setAttribute('aria-expanded', 'false'); }
    function open() {
      root.querySelectorAll('.time-select__popup').forEach((other) => { if (other !== popup) { other.hidden = true; other.parentElement.querySelector('.time-select__toggle').setAttribute('aria-expanded', 'false'); } });
      popup.hidden = false; toggle.setAttribute('aria-expanded', 'true'); refresh();
      columns.forEach((col) => col.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'center'}));
    }
    toggle.addEventListener('click', () => { if (popup.hidden) open(); else close(); });
    clear.addEventListener('click', () => { input.value = ''; input.dispatchEvent(new Event('input', {bubbles:true})); input.dispatchEvent(new Event('change', {bubbles:true})); input.focus(); close(); });
    input.addEventListener('focus', () => { input.placeholder = 'ЧЧ:ММ'; });
    input.addEventListener('blur', () => { input.placeholder = initialPlaceholder; });
    input.addEventListener('input', () => { refresh(); input.setCustomValidity(''); });
    input.addEventListener('change', () => { input.setCustomValidity(!input.value || /^([01]\d|2[0-3]):[0-5]\d$/.test(input.value) ? '' : 'Введите время в формате ЧЧ:ММ'); });
    field.addEventListener('keydown', (event) => { if (event.key === 'Escape') { close(); input.focus(); } if (event.altKey && event.key === 'ArrowDown') { event.preventDefault(); open(); } });
    document.addEventListener('pointerdown', (event) => { if (!field.contains(event.target)) close(); });
    refresh();
  });
});
