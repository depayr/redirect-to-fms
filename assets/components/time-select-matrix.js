const matrix = document.querySelector('#time-select-matrix');
if (matrix) {
  ['s', 'm', 'l'].forEach((size) => {
    const section = document.createElement('section');
    section.className = 'guide-section';
    const title = document.createElement('h3'); title.className = 'subtitle-bold'; title.textContent = `Размер ${size.toUpperCase()}`; section.append(title);
    ['default', 'focus', 'disabled', 'error'].forEach((state) => {
      const heading = document.createElement('p'); heading.className = 'body-bold'; heading.textContent = state; section.append(heading);
      const row = document.createElement('div'); row.className = 'time-select-matrix-row';
      [false,true].forEach((range) => [false,true].forEach((filled) => {
        const root = document.createElement('div'); root.className = `time-select time-select--${size}${range ? ' time-select--range' : ''}${state === 'disabled' ? ' time-select--disabled' : ''}`;
        const control = document.createElement('div'); control.className = 'time-select__control';
        for (let i = 0; i < (range ? 2 : 1); i++) {
          const active = !range || i === 1;
          const hasValue = filled || (range && i === 0 && (state === 'focus' || state === 'error'));
          const label = range ? (i ? 'До' : 'С') : 'Время';
          const field = document.createElement('div'); field.className = `time-select__field${hasValue ? ' is-filled' : ''}${active && state === 'focus' ? ' is-focus' : ''}${active && state === 'error' ? ' is-error' : ''}`;
          const content = document.createElement('span'); content.className = 'time-select__content';
          const caption = document.createElement('span'); caption.className = 'time-select__label'; caption.textContent = label;
          const input = document.createElement('input'); input.className = 'time-select__input'; input.setAttribute('aria-label', label); input.readOnly = true; input.disabled = state === 'disabled'; input.value = hasValue ? (i ? '19:30' : '19:00') : ''; input.placeholder = state === 'focus' && active ? 'ЧЧ:ММ' : (range ? label : 'ЧЧ:ММ');
          content.append(caption, input); field.append(content);
          const icon = document.createElement('span'); icon.className = `time-select__${state === 'focus' && active && hasValue ? 'clear' : 'toggle'}`; icon.setAttribute('aria-hidden','true'); field.append(icon); control.append(field);
        }
        root.append(control);
        if (state === 'error') { const help = document.createElement('p'); help.className = 'time-select__help'; help.textContent = filled ? 'Текст подсказки' : 'Обязательно для заполнения'; root.append(help); }
        row.append(root);
      }));
      section.append(row);
    });
    matrix.append(section);
  });
}
