(() => {
  const clients = [
    'Мария Белова', 'Артём Соколов', 'Анна Волкова', 'Илья Кузнецов',
    'Софья Лебедева', 'Никита Морозов', 'Елена Павлова', 'Дмитрий Орлов',
    'Полина Крылова', 'Михаил Новиков', 'Ксения Романова', 'Максим Власов',
  ];
  const cars = [
    ['Haval Jolion', 'М248РК 797'], ['Geely Coolray', 'К619МТ 799'],
    ['Chery Tiggo 4 Pro', 'В572АС 797'], ['Kia Rio X', 'Н306КВ 777'],
    ['Volkswagen Polo', 'Т904ОР 799'], ['Hyundai Solaris', 'С751ЕМ 797'],
    ['Changan CS35 Plus', 'А183НХ 777'], ['Škoda Rapid', 'О468СР 799'],
  ];
  const statuses = [
    ['В поездке', 'info'], ['Забронирован', 'ok'], ['Завершён', 'neutral'],
    ['Отменён', 'no'], ['Завершён', 'neutral'], ['Завершён', 'neutral'],
  ];
  const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
  const today = new Date();
  const orders = Array.from({ length: 38 }, (_, i) => {
    const date = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - Math.floor(i / 2)));
    const [day] = date.toISOString().split('T');
    const [model, plate] = cars[i % cars.length];
    const [status, tone] = statuses[i < 2 ? i : 2 + i % 4];
    const clock = i % 2 ? '09:42' : '12:18';
    return { id: String(10482 - i), day, clock, model, plate, status, tone,
      client: clients[i % clients.length], amount: tone === 'neutral' ? rubles.format(390 + 47 * (i % 26)) : '—' };
  });

  const $ = id => document.getElementById(id);
  const form = $('orders-filters');
  const search = $('orders-search');
  const dateFields = [...form.querySelectorAll('.datepicker__input')];
  const rows = $('orders-rows');
  const pages = $('orders-pages');
  let page = 1;
  let size = 10;
  let ascending = false;
  let period = ['', ''];

  function render() {
    if (dateFields.every(field => field.validity.valid)) {
      period = [form.elements.start.value, form.elements.end.value];
    }
    const [start, end] = period;
    const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, '');
    const terms = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const filtered = orders.filter(order => {
      const text = normalize(`${order.id} ${order.client} ${order.model} ${order.plate}`);
      return (!start || order.day >= start) && (!end || order.day <= end) && terms.every(term => text.includes(term));
    });
    if (ascending) filtered.reverse();
    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / size));
    page = Math.min(page, pageCount);
    const offset = (page - 1) * size;
    const currentRows = filtered.slice(offset, offset + size);
    rows.innerHTML = currentRows.map(order => `
      <tr>
        <th scope="row" class="body-bold">${order.id}</th>
        <td><time datetime="${order.day}T${order.clock}">${order.day.split('-').reverse().join('.')} <span class="orders-muted">${order.clock}, Мск</span></time></td>
        <td><span class="tag tag-${order.tone}">${order.status}</span></td>
        <td>${order.client}</td>
        <td>${order.model} <span class="orders-muted">· ${order.plate}</span></td>
        <td class="orders-amount">${order.amount}</td>
      </tr>`).join('');
    $('orders-empty').hidden = Boolean(total);
    $('orders-table-scroll').hidden = !total;
    $('orders-pagination').hidden = !total;
    $('orders-count').textContent = total ? `Показано ${offset + 1}–${offset + currentRows.length} из ${total}` : 'Найдено: 0';
    $('orders-filter-reset').hidden = !search.value && dateFields.every(field => !field.value);
    const arrow = (direction, label, target, disabled) => `<button class="orders-page-button" type="button" data-step="${direction}" data-page="${target}" aria-label="${label}" ${disabled ? 'disabled' : ''}><span class="orders-glyph orders-glyph--${direction}" aria-hidden="true"></span></button>`;
    pages.innerHTML = arrow('prev', 'Предыдущая страница', page - 1, page === 1)
      + Array.from({ length: pageCount }, (_, i) => `<button class="orders-page-button" type="button" data-page="${i + 1}" aria-label="Страница ${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('')
      + arrow('next', 'Следующая страница', page + 1, page === pageCount);
    $('orders-page-sizes').querySelectorAll('[data-size]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.size) === size)));
  }

  const applyFilters = () => { page = 1; render(); };
  form.addEventListener('input', applyFilters);
  form.addEventListener('change', applyFilters);
  form.addEventListener('submit', event => { event.preventDefault(); applyFilters(); });
  form.addEventListener('reset', () => {
    queueMicrotask(() => { applyFilters(); search.focus(); });
  });
  $('orders-sort').addEventListener('click', event => {
    ascending = !ascending;
    event.currentTarget.closest('th').setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
    page = 1;
    render();
  });
  pages.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button) return;
    page = Number(button.dataset.page);
    render();
    const step = button.dataset.step && pages.querySelector(`[data-step="${button.dataset.step}"]:enabled`);
    (step || pages.querySelector('[aria-current="page"]')).focus();
  });
  $('orders-page-sizes').addEventListener('click', event => {
    const button = event.target.closest('[data-size]');
    if (!button) return;
    size = Number(button.dataset.size);
    page = 1;
    render();
  });

  const menu = document.querySelector('.side-menu[data-menu="jarvis"]');
  const current = menu.querySelector('[data-select][aria-label="Заказы"]');
  current.setAttribute('aria-current', 'page');
  menu.addEventListener('side-menu:select', event => {
    menu.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
    menu.querySelector('.side-menu__item.is-current')?.classList.remove('is-current');
    current.setAttribute('aria-current', 'page');
    $('orders-notice').textContent = event.detail === 'Заказы' ? '' : `«${event.detail}» не входит в этот прототип.`;
  });
  menu.addEventListener('side-menu:logout', () => {
    $('orders-notice').textContent = 'Выход недоступен в прототипе.';
  });
  render();
})();
