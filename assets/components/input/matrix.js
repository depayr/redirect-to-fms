(() => {
  const matrix = document.querySelector('#input-matrix');
  const showHelp = document.querySelector('#input-show-help');
  const states = ['Default', 'Hover', 'Focus', 'Focus+', 'TabFocus+', 'Default+', 'Disabled', 'Disabled+', 'Error', 'Error+'];
  // Each column lists actual Figma nodes in canvas order; «+» means Filed=Yes.
  const groups = [
    ['Без иконки', 'no', [
      ['0:1750', '0:1755', '0:1760', '0:1766', null, '0:1771', '0:1777', null, '8157:4908', '8157:4903'],
      ['88:145', '88:146', '88:147', '88:148', null, '88:149', '88:150', '14165:15249', '8157:4918', '8157:4913'],
      ['0:1824', '88:0', '0:1835', '0:1840', '7195:6', '0:1845', '0:1851', '2169:236', '8157:4888', '8157:4923']
    ]],
    ['Иконка слева', 'left', [
      ['5682:5254', '6922:28', '5698:145', '5698:153', null, '5698:146', '6921:99', null, '8157:4935', '8157:4929'],
      ['5682:5255', '6922:24', '5698:152', '5698:151', null, '5698:147', '6921:95', '14165:15266', '8157:4947', '8157:4941'],
      ['5682:5256', '6922:36', '5698:149', '7590:3927', null, '5698:148', '6922:168', '6921:90', '8157:4870', '8157:4953']
    ]],
    ['Иконка справа', 'right', [
      ['7633:155', '7633:148', '7633:142', '7633:138', null, '7633:130', '7633:158', null, '11367:9616', '11367:9607'],
      ['11367:9758', '11367:9763', '11367:9768', '11367:9773', null, '11367:9778', '11367:9799', '14165:15287', '11367:9792', '11367:9785'],
      ['7633:106', '7633:103', '7633:96', '7633:119', null, '7633:99', '7633:89', '7633:92', '11367:9637', '11367:9645']
    ]]
  ];
  const sizes = ['S', 'M', 'L'];
  const dimensions = ['240 × 36', '240 × 44', '290 × 52'];
  const dummy = '<span class="ds-input__icon input-demo-dummy" aria-hidden="true"></span>';

  function sample(id, size, icon, variant) {
    const filled = variant.endsWith('+');
    const state = variant.replace('+', '');
    const focus = state === 'Focus' || state === 'TabFocus';
    const floating = size !== 'S' && (filled || focus);
    const narrow = size === 'M' && icon === 'left' && ['5698:147', '6921:95', '14165:15266', '8157:4947', '8157:4941'].includes(id);
    const mutedAlt = id === '6922:28' || id === '6922:168';
    const label = 'Название поля';
    const singleLineName = size === 'L' && state === 'Disabled' && icon !== 'right';
    const value = size === 'S' ? 'Введите значение' : filled || singleLineName ? 'Александра Кожарская' : label;
    const helper = state !== 'Error' || icon === 'right' || (filled && icon === 'no') ? 'Текст подсказки'
      : filled ? 'Текст ошибки' : icon === 'left' ? 'Поле обязательно для заполнения' : 'Поле не может быть пустым';
    const helperClass = { '7633:138': ' input-demo-help--tracking', '0:1777': ' input-demo-help--tall', '8157:4888': ' input-demo-help--leading' }[id] || '';
    const reset = focus && filled && icon !== 'right'
      ? `<span class="ds-input__clear" aria-hidden="true"><img src="assets/icons/control/input-reset-${size === 'L' ? '20' : '16'}.svg" alt=""></span>` : '';
    return `<figure class="input-demo-item">
      <figcaption class="caption-regular guide-meta">${state} · ${filled ? 'заполнено' : 'пусто'}${narrow ? ' · 238 px' : ''}</figcaption>
      <div class="ds-input${size === 'M' ? '' : ` ds-input--${size.toLowerCase()}`}${narrow ? ' ds-input--narrow' : ''}${mutedAlt ? ' input-demo-muted-alt' : ''}" data-state="${state.toLowerCase()}" data-figma-node="${id}">
        <div class="ds-input__box">
          ${icon === 'left' ? dummy : ''}
          <div class="ds-input__content">
            ${floating ? `<span class="ds-input__label">${label}</span>` : ''}
            <span class="ds-input__sample${!filled ? ' is-placeholder' : ''}${floating && !filled ? ' input-demo-empty-line' : ''}"${floating && !filled ? ' aria-hidden="true"' : ''}>${value}</span>
          </div>
          ${icon === 'right' ? dummy : reset}
        </div>
        <p class="ds-input__help${helperClass}" hidden>${helper}</p>
      </div>
    </figure>`;
  }

  matrix.innerHTML = groups.map(([title, icon, columns]) => `
    <section class="guide-demo" aria-labelledby="input-${icon}-title">
      <h3 id="input-${icon}-title" class="title-m">${title}</h3>
      <div class="input-demo-columns">${columns.map((nodes, col) => {
        const indices = states.map((_, i) => i);
        if (icon === 'right' && col === 0) indices.splice(-2, 2, 9, 8);
        return `<div class="input-demo-column"><h4 class="body-bold">${sizes[col]} · ${dimensions[col]} px</h4>
          ${indices.filter(i => nodes[i]).map(i => sample(nodes[i], sizes[col], icon, states[i])).join('')}
        </div>`;
      }).join('')}</div>
    </section>`).join('');
  function updateHelp() {
    matrix.querySelectorAll('.ds-input__help').forEach(help => { help.hidden = !showHelp.checked; });
  }
  showHelp.addEventListener('change', updateHelp);
  updateHelp();
})();
