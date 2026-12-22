document.addEventListener('click', event => {
  const button = event.target.closest('button.ds-input__clear');
  if (!button) return;
  const field = button.closest('.ds-input').querySelector('.ds-input__value');
  field.value = '';
  field.focus();
  field.dispatchEvent(new Event('input', { bubbles: true }));
});
