document.querySelectorAll('[data-chat-area]').forEach((form) => {
  const input = form.querySelector('textarea');
  const send = form.querySelector('[type="submit"]');
  const file = form.querySelector('input[type="file"]');
  const help = form.querySelector('.chat-area__help');
  function update() { send.disabled = !input.value.trim() && !(file && file.files.length); }
  input.addEventListener('input', update);
  if (file) file.addEventListener('change', () => { update(); if (help) help.textContent = file.files.length ? `Выбрано файлов: ${file.files.length}` : ''; });
  form.querySelectorAll('[data-insert]').forEach((button) => button.addEventListener('click', () => {
    input.setRangeText(button.dataset.insert, input.selectionStart, input.selectionEnd, 'end');
    input.focus(); update();
  }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (send.disabled) return;
    input.value = '';
    if (file) file.value = '';
    if (help) help.textContent = 'Демонстрация: сообщение не отправлено на сервер.';
    update();
  });
  update();
});
