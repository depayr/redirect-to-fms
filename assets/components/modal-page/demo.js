(() => {
  const form = document.querySelector('[data-modal-controls]');
  const sample = document.querySelector('[data-modal-sample]');
  const update = () => {
    const promo = form.elements.type.value === 'promo';
    const size = form.elements.size.value;
    sample.classList.toggle('modal-page--promo', promo);
    ['s', 'm', 'l'].forEach(value => sample.classList.toggle(`modal-page--${value}`, value === size));
    sample.querySelector('[data-promo]').hidden = !promo;
    sample.querySelector('[data-popup]').hidden = promo;
    sample.querySelectorAll('[data-description]').forEach(element => element.hidden = !form.elements.description.checked);
    ['input', 'content', 'more'].forEach(name => {
      form.elements[name].disabled = promo;
      sample.querySelector(`[data-${name}]`).hidden = promo || !form.elements[name].checked;
    });
    sample.querySelector('[data-secondary]').hidden = promo;
    const primary = sample.querySelector('[data-primary]');
    primary.classList.toggle('btn-primary', !promo);
    primary.classList.toggle('modal-page__promo-button', promo);
    sample.querySelectorAll('.btn').forEach(button => button.classList.toggle('btn-l', size === 'l'));
  };
  form.addEventListener('change', update);
  update();
})();
