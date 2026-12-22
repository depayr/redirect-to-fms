const examples = document.querySelector('#chat-examples');
const states = [
  ['Default', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus'],
  ['Focus · заполнено', 'is-focus filled'], ['Default · заполнено', 'filled'],
  ['File', 'filled file'], ['Loading', 'filled loading'], ['Disabled', 'is-disabled'], ['Error', 'is-error']
];
const message = 'Равным образом, сложившаяся структура организации не даёт нам иного выбора, кроме определения системы обучения кадров, соответствующей насущным потребностям. Повседневная практика показывает, что базовый вектор развития влечет за';
states.forEach(([title, state]) => {
  const section = document.createElement('section');
  section.className = 'guide-section';
  const heading = document.createElement('h2');
  heading.className = 'subtitle-bold';
  heading.textContent = title;
  section.append(heading);
  [false, true].forEach((chips) => {
    const preview = document.createElement('div');
    preview.className = 'guide-preview';
    const filled = state.includes('filled');
    const disabled = state.includes('is-disabled');
    const files = state.includes('file') ? `<div class="chat-area__files">${[1, 2].map(() => '<div class="chat-area__file"><img src="assets/components/file-attach/document-preview.png" alt=""><span>Document.pdf</span><button class="chat-area__remove" type="button" aria-label="Удалить файл"></button></div>').join('')}</div>` : '';
    const actions = `<div class="chat-area__actions"><span class="chat-area__attach" aria-hidden="true"></span><button class="icon-btn icon-btn-primary${state.includes('loading') ? ' is-loading' : ''}" type="button" aria-label="Отправить" ${!filled || state.includes('loading') ? 'disabled' : ''}>${state.includes('loading') ? '<span class="btn__spinner"></span>' : '<span class="chat-area__send-icon" aria-hidden="true"></span>'}</button></div>`;
    const chipsMarkup = '<div class="chat-area__chips"><button class="chat-area__chip" type="button">Вставить имя</button><button class="chat-area__chip" type="button"><span class="chat-area__magic" aria-hidden="true"></span>AI-подсказка</button><button class="chat-area__chip" type="button">Шаблон</button></div>';
    const value = filled ? (state.includes('is-focus') ? message : 'Введите сообщение') : '';
    preview.innerHTML = `<div class="chat-area ${chips ? 'chat-area--chips' : ''} ${state}">${files}<div class="chat-area__field"><div class="chat-area__body"><textarea class="chat-area__input" aria-label="Сообщение" placeholder="Введите сообщение" readonly ${disabled ? 'disabled' : ''}>${value}</textarea>${chips ? '' : actions}</div>${chips ? `<div class="chat-area__bottom">${chipsMarkup}${actions}</div>` : ''}</div></div>`;
    preview.inert = true;
    section.append(preview);
  });
  examples.append(section);
});
