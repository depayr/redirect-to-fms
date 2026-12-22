const matrix = document.querySelector('#textarea-matrix');
for (const size of ['M', 'L']) {
  const section = document.createElement('section');
  const title = document.createElement('h3');
  title.className = 'subtitle-bold';
  title.textContent = `Размер ${size}`;
  section.append(title);
  const row = document.createElement('div');
  row.className = 'guide-row';
  for (const [state, filled] of [['default', false], ['hover', false], ['focus', false], ['focus', true], ['default', true], ['disabled', false], ['disabled', true], ['error', false], ['error', true]]) {
    const item = document.createElement('div');
    item.className = 'ds-textarea' + (size === 'L' ? ' ds-textarea--l' : '');
    item.dataset.state = state;
    const id = `textarea-${size}-${state}-${filled}`;
    const box = document.createElement('div');
    box.className = 'ds-textarea__box';
    const label = document.createElement('label');
    label.className = 'ds-textarea__label';
    label.htmlFor = id;
    label.textContent = size === 'L' ? 'Название поля' : 'Введите значение';
    const input = document.createElement('textarea');
    input.id = id;
    input.className = 'ds-textarea__value';
    input.placeholder = 'Введите значение';
    input.value = filled ? 'Александра Кожарская' : '';
    input.disabled = state === 'disabled';
    input.readOnly = true;
    input.tabIndex = -1;
    if (state === 'error') input.setAttribute('aria-invalid', 'true');
    box.append(label, input);
    item.append(box);
    row.append(item);
  }
  section.append(row);
  matrix.append(section);
}
