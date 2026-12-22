document.querySelectorAll('[data-pagination-demo]').forEach(demo => {
  const pages = demo.querySelector('.pagination__pages');
  const sizes = demo.querySelector('.pagination__sizes');
  const status = demo.querySelector('[data-pagination-status]');
  const total = Number(demo.dataset.paginationDemo);
  let page = 1;
  let size = 10;

  function render() {
    const last = Math.ceil(total / size);
    const firstVisible = Math.min(Math.max(page - 2, 1), Math.max(last - 5, 1));
    const numbers = new Set([1, last]);
    for (let i = firstVisible; i <= Math.min(firstVisible + 5, last); i++) numbers.add(i);

    const arrow = (direction, label, disabled) => `<button type="button" class="pagination__arrow pagination__arrow--${direction}" data-step="${direction}" aria-label="${label}"${disabled ? ' disabled' : ''}></button>`;
    let previous = 0;
    const cells = [...numbers].sort((a, b) => a - b).map(number => {
      const gap = number - previous > 1 ? '<span class="pagination__cell" aria-hidden="true">...</span>' : '';
      previous = number;
      return `${gap}<button type="button" class="pagination__cell" data-page="${number}" aria-label="Страница ${number}"${number === page ? ' aria-current="page"' : ''}>${number}</button>`;
    }).join('');
    pages.innerHTML = arrow('prev', 'Предыдущая страница', page === 1) + cells + arrow('next', 'Следующая страница', page === last);
    sizes.querySelectorAll('[data-size]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.size) === size));
    });
    status.textContent = `Страница ${page} из ${last}. Строки ${(page - 1) * size + 1}–${Math.min(page * size, total)} из ${total}.`;
  }

  pages.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { step } = button.dataset;
    const next = step ? page + (step === 'next' ? 1 : -1) : Number(button.dataset.page);
    if (next === page) return;
    page = next;
    render();
    const arrow = step && pages.querySelector(`[data-step="${step}"]:enabled`);
    (arrow || pages.querySelector('[aria-current="page"]')).focus();
  });

  sizes.addEventListener('click', event => {
    const button = event.target.closest('[data-size]');
    if (!button || Number(button.dataset.size) === size) return;
    size = Number(button.dataset.size);
    page = 1;
    render();
  });

  render();
});
