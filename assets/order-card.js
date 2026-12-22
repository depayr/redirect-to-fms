/*
 * Детальная карточка заказа · Автолизинг
 * Ответственный по проверке документов: «Взять в работу» / «Снять с себя» / «Передать».
 * Показывается только для статусов проверки документов. Без бэкенда.
 *
 * Правила процесса:
 *  • если статус — проверка документов, на странице можно взять заказ в работу;
 *  • у заказа один ответственный; «Передать»/«Снять с себя» доступны только ему;
 *  • «Передать» требует выбора менеджера и комментария;
 *  • «Снять с себя» возвращает заказ в свободное состояние;
 *  • все действия («взял в работу», «снял с себя», «передал») пишутся в «События».
 */
/* Текущий менеджер и метка времени — общие для карточки заказа и потока документов. */
const OC_CURRENT_USER = 'Севрюков (дизайнер продукта) Д.И.';

function ocNowStamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())} Мск`;
}

/* Тост в правом верхнем углу — общий для карточки заказа и потока документов. */
function ocShowToast(message, error = false) {
  const toastsEl = document.querySelector('[data-toasts]');
  if (!toastsEl) return;
  const el = document.createElement('div');
  el.className = 'toast' + (error ? ' toast--error' : '');
  el.innerHTML =
    '<div class="toast__body">' +
      '<span class="toast__icon"><img src="assets/icons/general/' + (error ? 'warning' : 'success') + '.svg" alt=""></span>' +
      '<p class="toast__message"></p>' +
      '<button class="toast__close" type="button" aria-label="Закрыть"><img src="assets/icons/control/reset-value.svg" alt=""></button>' +
    '</div>';
  el.querySelector('.toast__message').textContent = message;

  const dismiss = () => {
    el.style.transition = 'opacity .2s ease';
    el.style.opacity = '0';
    setTimeout(() => {
      el.remove();
      if (!toastsEl.children.length && toastsEl.matches(':popover-open')) toastsEl.hidePopover();
    }, 220);
  };
  el.querySelector('.toast__close').addEventListener('click', dismiss);
  toastsEl.appendChild(el);
  // Контейнер тостов — manual-поповер: так уведомление остаётся поверх открытых модалок (top layer)
  if (toastsEl.hasAttribute('popover') && !toastsEl.matches(':popover-open')) toastsEl.showPopover();
  setTimeout(dismiss, 3200);
}

/*
 * Состояние «Проверка закрывающих документов» (макет 2522-80175).
 * Открывается из строки заказа «Ожидание УПД или ТН и СФ» по ссылке
 * order-card.html?state=closing-docs: статус «Активная аренда» с зелёной
 * точкой, четыре виджета (закрывающие документы 2/2, платёж, авто, срок
 * подписки), иконочная кнопка выгрузки для 1С и зелёная «Взять в работу».
 */
function ocApplyClosingDocsState() {
  if (new URLSearchParams(window.location.search).get('state') !== 'closing-docs') return false;
  document.body.dataset.orderState = 'closing-docs';

  const statusEl = document.querySelector('.oc-status-value');
  if (statusEl) {
    const dot = statusEl.querySelector('img.oc-dot');
    if (dot) dot.src = 'assets/icons/status/green.svg';
    statusEl.replaceChildren(...(dot ? [dot] : []), document.createTextNode('Активная аренда'));
  }
  const infoDot = document.querySelector('.oc-info .oc-info__indicator');
  if (infoDot) infoDot.src = 'assets/icons/status/green.svg';
  document.querySelectorAll('[data-info="status"]').forEach(el => { el.textContent = 'Активная аренда'; });

  const docsWidget = document.querySelector('[data-open-docs]');
  if (docsWidget) {
    const label = docsWidget.querySelector('.oc-widget__label');
    if (label) label.textContent = 'Закрывающие документы ожидают проверку • 52:32';
    const count = docsWidget.querySelector('.oc-widget__val');
    if (count) count.textContent = '2/2';
    const widgetsRow = docsWidget.closest('.oc-widgets');
    if (widgetsRow) widgetsRow.classList.add('oc-widgets--four');
  }
  const paymentWidget = document.querySelector('[data-widget-payment]');
  if (paymentWidget) paymentWidget.hidden = false;
  document.querySelectorAll('[data-closing-only]').forEach(el => { el.hidden = false; });
  return true;
}
ocApplyClosingDocsState();

/*
 * Состояние «Проверка СТС» (макет 2529-176288).
 * Открывается из строки таблицы заказов «Активная аренда / Проверка СТС»
 * по ссылке order-card.html?state=sts: статус «Активная аренда» с зелёной
 * точкой, четыре виджета в ряд («СТС ожидает проверки • 45:30» 1/1,
 * «Платеж», «Автомобиль», «Срок подписки 84 месяца»). По клику на виджет
 * открывается скан СТС с полями «Введите номер ГРЗ *» и «Введите номер СТС *»
 * и панелью «Данные об авто» справа. После принятия СТС статус остаётся
 * «Активная аренда», виджет СТС скрывается, в виджете «Автомобиль»
 * появляется ГРЗ.
 */
function ocApplyStsState() {
  if (new URLSearchParams(window.location.search).get('state') !== 'sts') return false;
  document.body.dataset.orderState = 'sts';

  const statusEl = document.querySelector('.oc-status-value');
  if (statusEl) {
    const dot = statusEl.querySelector('img.oc-dot');
    if (dot) dot.src = 'assets/icons/status/green.svg';
    statusEl.replaceChildren(...(dot ? [dot] : []), document.createTextNode('Активная аренда'));
  }
  const infoDot = document.querySelector('.oc-info .oc-info__indicator');
  if (infoDot) infoDot.src = 'assets/icons/status/green.svg';
  document.querySelectorAll('[data-info="status"]').forEach(el => { el.textContent = 'Активная аренда'; });

  /* Виджеты: СТС ожидает проверки → платеж → автомобиль → срок подписки */
  const widgets = document.querySelector('.oc-widgets');
  const docsWidget = document.querySelector('[data-open-docs]');
  if (widgets && docsWidget) {
    widgets.classList.add('oc-widgets--four');
    const docsLabel = docsWidget.querySelector('.oc-widget__label');
    if (docsLabel) {
      docsLabel.textContent = 'СТС ожидает проверки • 45:30';
      docsLabel.classList.add('oc-widget__label--accent');
    }
    docsWidget.querySelector('.oc-widget__icon')?.classList.add('oc-widget__icon--purple');
    // В состоянии СТС виджет открывает просмотрщик скана напрямую, без списка документов
    docsWidget.setAttribute('aria-controls', 'oc-doc-viewer');
    const docsCap = docsWidget.querySelector('.oc-widget__cap');
    if (docsCap) docsCap.textContent = 'Кол-во';
    const docsVal = docsWidget.querySelector('.oc-widget__val');
    if (docsVal) docsVal.textContent = '1/1';
  }
  const paymentWidget = document.querySelector('[data-widget-payment]');
  if (paymentWidget) paymentWidget.hidden = false;

  /* Правая панель просмотрщика: только «Данные об авто» */
  document.querySelectorAll('.oc-info__section:not([data-sts-info])').forEach(section => { section.hidden = true; });
  const stsInfo = document.querySelector('[data-sts-info]');
  if (stsInfo) stsInfo.hidden = false;

  return true;
}
ocApplyStsState();

(() => {
  const CURRENT_USER = OC_CURRENT_USER;

  /* Статусы, для которых нужен ответственный (проверка документов). */
  const CHECK_STATUSES = [
    'Проверка документов',
    'Проверка открывающих документов',
    'Проверка СТС',
    'Проверка закрывающих документов',
    'Ожидает закрывающих документов',
  ];

  const assign = document.querySelector('[data-assign]');
  if (!assign) return;

  const statusText = (document.querySelector('.oc-status-value')?.textContent || '').trim();
  // В состояниях «Проверка закрывающих документов» и «Проверка СТС» статус в карточке —
  // «Активная аренда», но блок ответственного всё равно показывается (и «Взять в работу» доступна).
  const orderState = document.body.dataset.orderState;
  const isReviewState = orderState === 'closing-docs' || orderState === 'sts';
  if (!CHECK_STATUSES.includes(statusText) && !isReviewState) {
    assign.hidden = true; // статус не про проверку документов — блок ответственного не нужен
    return;
  }

  /* ---------- Ссылки ---------- */
  const nameEl    = assign.querySelector('[data-assign-name]');
  const takeBtn   = assign.querySelector('[data-action="take"]');
  const transferBtn = assign.querySelector('[data-action="transfer"]');
  const releaseBtn = assign.querySelector('[data-action="release"]');
  const menu        = assign.querySelector('.oc-assign__menu');
  const menuTrigger = assign.querySelector('[data-assign-menu-trigger]');
  const menuDropdown = assign.querySelector('[data-assign-menu]');

  const toastsEl   = document.querySelector('[data-toasts]');

  /* Модалка передачи */
  const dialog      = document.querySelector('[data-transfer-dialog]');
  const selectRoot  = dialog ? dialog.querySelector('[data-select]') : null;
  const commentEl   = dialog ? dialog.querySelector('[data-transfer-comment]') : null;
  const selectError = dialog ? dialog.querySelector('[data-transfer-error]') : null;
  const helpEl      = dialog ? dialog.querySelector('[data-transfer-help]') : null;
  let transferTarget = null;

  /* ---------- Состояние ---------- */
  const state = { status: 'free', assignee: null };

  /* ---------- Утилиты ---------- */
  /* Новое событие добавляется в начало ленты (модуль «События» ниже). */
  function pushEvent(label, who, time) {
    if (typeof window.ocPushEvent === 'function') window.ocPushEvent(label, who, time);
  }

  /* ---------- Рендер ---------- */
  function render() {
    const mine = state.status === 'in_work' && state.assignee === CURRENT_USER;

    takeBtn.hidden = state.status !== 'free';
    transferBtn.hidden = !mine;
    releaseBtn.hidden = !mine;

    if (state.status === 'free') {
      nameEl.textContent = 'Не назначен';
    } else {
      nameEl.textContent = state.assignee;
    }

    // Состояние на узле: «свободен/назначен» и «моё ли» — для оформления шапки.
    assign.dataset.assignState = state.status;
    assign.dataset.assignMine = mine ? '1' : '0';
    // Доступ к действиям с документами зависит от того, взят ли заказ в работу текущим менеджером.
    document.dispatchEvent(new CustomEvent('oc:assign', {
      detail: { status: state.status, assignee: state.assignee, mine },
    }));
  }

  /* ---------- Действия ---------- */
  assign.addEventListener('click', event => {
    const btn = event.target.closest('[data-action]');
    if (!btn || btn.disabled || btn.hidden) return;

    if (btn.dataset.action === 'take') {
      const t = ocNowStamp();
      state.status = 'in_work';
      state.assignee = CURRENT_USER;
      pushEvent('Взял в работу', CURRENT_USER, t);
      ocShowToast('Заказ взят в работу');
      render();
    }

    if (btn.dataset.action === 'release') {
      const t = ocNowStamp();
      const who = state.assignee;
      state.status = 'free';
      state.assignee = null;
      pushEvent('Снял заказ с себя', who, t);
      ocShowToast('Заказ снова свободен');
      render();
    }

    if (btn.dataset.action === 'transfer') {
      openTransfer();
    }
  });

  /* ---------- Выгрузка информации о заказе для 1С ---------- */
  function collectOrderData() {
    const order = (document.querySelector('.oc-head__title')?.textContent || '').trim();
    const sections = {};
    document.querySelectorAll('.oc-block').forEach(block => {
      const titleEl = block.querySelector('.oc-block__title');
      if (!titleEl) return;
      const rows = {};
      block.querySelectorAll('.oc-row').forEach(row => {
        const key = (row.querySelector('.oc-row__key')?.textContent || '').trim();
        const valEl = row.querySelector('.oc-row__val');
        if (!key || !valEl) return;
        const val = valEl.innerText.replace(/\s+/g, ' ').trim();
        if (val) rows[key] = val;
      });
      if (Object.keys(rows).length) sections[titleEl.textContent.trim()] = rows;
    });
    return {
      order,
      exportedAt: new Date().toISOString(),
      responsible: state.status === 'free' ? null : state.assignee,
      sections,
    };
  }

  function downloadFor1C() {
    const data = collectOrderData();
    const safeOrder = (data.order || 'card').replace(/[^a-zA-Z0-9_-]+/g, '-');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'order-' + safeOrder + '-1c.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    ocShowToast('Файл для 1С скачан');
  }

  document.querySelectorAll('[data-action="download-1c"]').forEach(btn => {
    btn.addEventListener('click', downloadFor1C);
  });

  /* ---------- Передача заказа ---------- */
  function resetSelect() {
    if (!selectRoot) return;
    const value = selectRoot.querySelector('.select__value');
    if (value) value.textContent = '';
    selectRoot.classList.remove('is-filled', 'is-error');
    selectRoot.querySelectorAll('[role="option"]').forEach(o => o.removeAttribute('aria-selected'));
  }

  function openTransfer() {
    if (!dialog) return;
    transferTarget = null;
    resetSelect();
    commentEl.value = '';
    commentEl.removeAttribute('aria-invalid');
    helpEl.hidden = true;
    helpEl.textContent = '';
    selectError.hidden = true;
    dialog.showModal();
  }

  if (selectRoot && commentEl) {
    selectRoot.addEventListener('select:change', event => {
      transferTarget = event.detail.value;
      selectError.hidden = true;
      selectRoot.classList.remove('is-error');
    });
    commentEl.addEventListener('input', () => {
      if (commentEl.value.trim()) {
        commentEl.removeAttribute('aria-invalid');
        helpEl.hidden = true;
        helpEl.textContent = '';
      }
    });
  }

  if (dialog) {
    dialog.querySelector('[data-transfer-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-transfer-cancel]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

    dialog.querySelector('[data-transfer-submit]').addEventListener('click', () => {
      let valid = true;
      if (!transferTarget) { selectError.hidden = false; selectRoot.classList.add('is-error'); valid = false; }
      const comment = commentEl.value.trim();
      if (!comment) {
        commentEl.setAttribute('aria-invalid', 'true');
        helpEl.hidden = false;
        helpEl.textContent = 'Комментарий обязателен';
        valid = false;
      }
      if (!valid) return;

      const t = ocNowStamp();
      const target = transferTarget;
      state.assignee = target; // остаётся «в работе», меняется ответственный
      pushEvent('Передал заказ → ' + target, CURRENT_USER, t);
      dialog.close();
      ocShowToast('Заказ передан: ' + target);
      render();
    });
  }

  /* ---------- Меню действий в шапке ---------- */
  const setMenuOpen = open => {
    if (!menuDropdown || !menuTrigger) return;
    menuDropdown.hidden = !open;
    menuTrigger.setAttribute('aria-expanded', String(open));
  };
  if (menu && menuTrigger && menuDropdown) {
    menuTrigger.addEventListener('click', event => {
      event.stopPropagation();
      setMenuOpen(menuDropdown.hidden);
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) setMenuOpen(false);
    });
    assign.addEventListener('click', event => {
      if (event.target.closest('[data-action]')) setMenuOpen(false);
    });
  }

  render();
})();

/*
 * События · таблица, пагинация и панель фильтров.
 * Колонки как на проде: «#», «Время», «События», «Тип документа», «Детали»,
 * «Комментарий», «Инициатор». По 10 строк на странице, по центру диапазон,
 * справа выбор 10 / 25 строк. «Сбросить» — вторичная кнопка ДС (btn-secondary),
 * неактивна пока не задан ни один фильтр; при нажатии очищает даты и селекты.
 */
(() => {
  const EMPTY = '—';
  const EVENTS = [
    { time: '16.12.2026 14:18, Мск', event: 'Заказ взят в проверку', initiator: 'Цумумуц Павел Мцууцм' },
    { time: '16.12.2026 14:18, Мск', event: 'Проверка завершена', comment: 'Клиент пока недоступен', initiator: '' },
    { time: '16.12.2026 14:16, Мск', event: 'Заказ взят в проверку', initiator: '' },
    { time: '16.12.2026 12:24, Мск', event: 'Открывающие документы отправлены на проверку', details: 'Ожидание документов → Проверка документов', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: ЭПТС. Документ был загружен.', docType: 'ЭПТС', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: Договор купли-продажи (основной). Документ был загружен.', docType: 'ПСА (первичный)', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: Заявление на распоряжение денежными средствами. Документ был загружен.', docType: 'Заявление на распоряжение ДС', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: Квитанция о первоначальном взносе. Документ был загружен.', docType: 'Квитанция о первоначальном взносе', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: Полис КАСКО. Документ был загружен.', docType: 'Полис КАСКО', initiator: 'Система' },
    { time: '16.12.2026 12:24, Мск', event: 'Тип документа: Договор купли-продажи (трёхсторонний). Документ был загружен.', docType: 'ПСА (трёхсторонний)', initiator: 'Система' },
    { time: '16.12.2026 12:23, Мск', event: 'Тип документа: Соглашение о проведении взаимозачёта. Документ был загружен.', docType: 'Соглашение о взаимозачёте', initiator: 'Система' },
    { time: '16.12.2026 12:23, Мск', event: 'Тип документа: Договор трейд-ин. Документ был загружен.', docType: 'Договор трейд-ин', initiator: 'Система' },
    { time: '16.12.2026 12:22, Мск', event: 'Тип документа: Чек о внесении первоначального взноса. Документ был загружен.', docType: 'Чек о внесении ПВ', initiator: 'Система' },
    { time: '16.12.2026 12:22, Мск', event: 'Тип документа: Договор лизинга. Документ был загружен.', docType: 'Договор лизинга', initiator: 'Система' },
    { time: '16.12.2026 12:20, Мск', event: 'Проверка пользователя', initiator: 'Система' },
    { time: '16.12.2026 12:18, Мск', event: 'Телефон подтверждён', initiator: 'Система' },
    { time: '16.12.2026 12:15, Мск', event: 'Телефон не подтверждён', initiator: 'Система' },
    { time: '16.12.2026 12:12, Мск', event: 'Проверка номера телефона', initiator: 'Система' },
    { time: '16.12.2026 12:05, Мск', event: 'Открывающие документы запрошены у клиента', details: 'Ожидание документов', initiator: 'Система' },
    { time: '16.12.2026 12:04, Мск', event: 'Статус изменён: Новый → Проверка документов', details: 'Ожидание документов → Проверка документов', initiator: 'Система' },
    { time: '16.12.2026 12:00, Мск', event: 'Новый', initiator: 'Система' },
  ];

  const tbody = document.querySelector('[data-events-body]');
  const pagesEl = document.querySelector('[data-events-pages]');
  const rangeEl = document.querySelector('[data-events-range]');
  const sizesEl = document.querySelector('[data-events-sizes]');

  let page = 1;
  let pageSize = 10;

  const normalizeTime = value => {
    const t = String(value || '').trim();
    return t ? t.replace(/,?\s*Мск$/, ', Мск') : EMPTY;
  };

  const makeCell = text => {
    const td = document.createElement('td');
    td.textContent = text || EMPTY;
    return td;
  };

  const makeInitiatorCell = initiator => {
    const td = document.createElement('td');
    if (initiator === 'Система') {
      td.textContent = initiator;
    } else {
      const span = document.createElement('span');
      span.className = 'oc-green';
      span.textContent = initiator || EMPTY;
      td.appendChild(span);
    }
    return td;
  };

  const renderRow = (ev, index) => {
    const tr = document.createElement('tr');
    tr.append(
      makeCell(String(index + 1)),
      makeCell(normalizeTime(ev.time)),
      makeCell(ev.event),
      makeCell(ev.docType),
      makeCell(ev.details),
      makeCell(ev.comment),
      makeInitiatorCell(ev.initiator)
    );
    return tr;
  };

  const renderPages = pageCount => {
    pagesEl.replaceChildren();

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'pagination__arrow pagination__arrow--prev';
    prev.dataset.pageAction = 'prev';
    prev.setAttribute('aria-label', 'Предыдущая страница');
    prev.disabled = page <= 1;
    pagesEl.appendChild(prev);

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pagination__cell';
      btn.dataset.page = String(i);
      btn.textContent = String(i);
      btn.setAttribute('aria-label', 'Страница ' + i);
      if (i === page) btn.setAttribute('aria-current', 'page');
      pagesEl.appendChild(btn);
    }

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'pagination__arrow pagination__arrow--next';
    next.dataset.pageAction = 'next';
    next.setAttribute('aria-label', 'Следующая страница');
    next.disabled = page >= pageCount;
    pagesEl.appendChild(next);
  };

  function render() {
    if (!tbody || !pagesEl || !rangeEl || !sizesEl) return;
    const total = EVENTS.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    page = Math.min(Math.max(1, page), pageCount);

    const start = (page - 1) * pageSize;
    const rows = EVENTS.slice(start, start + pageSize);
    tbody.replaceChildren(...rows.map((ev, i) => renderRow(ev, start + i)));

    rangeEl.textContent = total ? `${start + 1}-${start + rows.length} из ${total}` : '0 из 0';
    renderPages(pageCount);
    sizesEl.querySelectorAll('[data-page-size]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.pageSize) === pageSize));
    });
  }

  if (tbody && pagesEl && rangeEl && sizesEl) {
    pagesEl.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.dataset.page) page = Number(btn.dataset.page);
      else if (btn.dataset.pageAction === 'prev') page -= 1;
      else if (btn.dataset.pageAction === 'next') page += 1;
      render();
    });

    sizesEl.addEventListener('click', event => {
      const btn = event.target.closest('[data-page-size]');
      if (!btn) return;
      pageSize = Number(btn.dataset.pageSize) || 10;
      page = 1;
      render();
    });

    window.ocPushEvent = (label, who, time) => {
      EVENTS.unshift({
        time: time || '',
        event: label,
        docType: '',
        details: '',
        comment: '',
        initiator: who || '',
      });
      page = 1;
      render();
    };

    render();
  }

  /* ---------- Фильтры ---------- */
  const form = document.querySelector('.oc-filters');
  if (!form) return;

  const reset = form.querySelector('.oc-reset');
  const selects = [...form.querySelectorAll('[data-select]')];
  const dates = [...form.querySelectorAll('[data-datepicker]')];
  const dateInputs = [...form.querySelectorAll('.datepicker__input')];

  const selectValue = sel => sel.querySelector('.select__value')?.textContent.trim() ?? '';
  const isFiltered = () =>
    selects.some(sel => sel.classList.contains('is-filled') || selectValue(sel) !== '') ||
    dateInputs.some(input => input.value.trim() !== '');

  const sync = () => { if (reset) reset.disabled = !isFiltered(); };

  const clearSelect = sel => {
    sel.classList.remove('is-filled', 'is-open');
    const value = sel.querySelector('.select__value');
    if (value) value.textContent = '';
    const control = sel.querySelector('.select__control');
    if (control) {
      control.setAttribute('aria-expanded', 'false');
      const menu = document.getElementById(control.getAttribute('aria-controls'));
      if (menu) menu.hidden = true;
    }
    sel.querySelectorAll('[role="option"]').forEach(option => option.removeAttribute('aria-selected'));
  };

  selects.forEach(sel => sel.addEventListener('select:change', sync));
  form.addEventListener('input', sync);
  form.addEventListener('change', sync);
  form.addEventListener('click', sync);
  form.addEventListener('keyup', sync);

  form.addEventListener('reset', event => {
    event.preventDefault();
    selects.forEach(clearSelect);
    dates.forEach(date => date.querySelectorAll('.datepicker__clear').forEach(btn => btn.click()));
    dateInputs.forEach(input => { input.value = ''; });
    sync();
  });

  sync();
})();

/*
 * Проверка документов: список документов и просмотр одного документа.
 * Пока заказ не взят в работу текущим менеджером (data-assign-mine !== '1'),
 * экран работает только на просмотр: поля и кнопки недоступны.
 */
(() => {
  const widget = document.querySelector('[data-open-docs]');
  const docsDialog = document.querySelector('[data-docs-dialog]');
  const viewer = document.querySelector('[data-doc-viewer]');
  if (!widget || !docsDialog || !viewer) return;

  const assignEl = document.querySelector('[data-assign]');
  const IS_CLOSING_DOCS_STATE = document.body.dataset.orderState === 'closing-docs';
  const IS_STS_STATE = document.body.dataset.orderState === 'sts';
  // Механика та же, что в остальных флоу: действия с документом доступны только
  // текущему ответственному после взятия заказа в работу.
  let canEdit = assignEl?.dataset.assignMine === '1';

  /* ---------- Ссылки ---------- */
  const docsList = docsDialog.querySelector('[data-docs-list]');
  const docsCloseBtn = docsDialog.querySelector('[data-docs-close]');
  const acceptedCountEl = docsDialog.querySelector('[data-docs-accepted]');
  const revisionCountEl = docsDialog.querySelector('[data-docs-revision]');
  const sendBtn = docsDialog.querySelector('[data-docs-send]');

  const titleEl = viewer.querySelector('[data-doc-title]');
  const counterEl = viewer.querySelector('[data-doc-counter]');
  const statusEl = viewer.querySelector('[data-doc-status]');
  const downloadBtn = viewer.querySelector('[data-doc-download]');
  const prevBtn = viewer.querySelector('[data-doc-prev]');
  const nextBtn = viewer.querySelector('[data-doc-next]');
  const scrollEl = viewer.querySelector('[data-doc-scroll]');
  const stageEl = viewer.querySelector('[data-doc-stage]');
  const pagesEl = viewer.querySelector('[data-doc-pages]');
  const zoomOutBtn = viewer.querySelector('[data-doc-zoom-out]');
  const zoomInBtn = viewer.querySelector('[data-doc-zoom-in]');
  const rotateBtn = viewer.querySelector('[data-doc-rotate]');
  const formEl = viewer.querySelector('[data-doc-form]');
  const stsFormEl = viewer.querySelector('[data-doc-sts-form]');
  const grzInput = viewer.querySelector('[data-sts-grz]');
  const grzHelp = viewer.querySelector('[data-sts-grz-help]');
  const stsInput = viewer.querySelector('[data-sts-number]');
  const stsHelp = viewer.querySelector('[data-sts-number-help]');
  const actionsEl = viewer.querySelector('[data-doc-actions]');
  const lockedEl = viewer.querySelector('[data-doc-locked]');
  const numberInput = viewer.querySelector('[data-doc-number]');
  const numberHelp = viewer.querySelector('[data-doc-number-help]');
  const datepickerRoot = viewer.querySelector('[data-doc-datepicker]');
  const dateInput = viewer.querySelector('[data-doc-date]');
  const acceptBtn = viewer.querySelector('[data-doc-accept]');
  const rejectBtn = viewer.querySelector('[data-doc-reject]');
  const confirmEl = viewer.querySelector('[data-doc-confirm]');
  const confirmBtn = viewer.querySelector('[data-doc-reject-confirm]');
  const acceptConfirmEl = viewer.querySelector('[data-doc-accept-confirm]');
  const acceptConfirmBtn = viewer.querySelector('[data-doc-accept-confirm-btn]');
  const closeBtn = viewer.querySelector('[data-doc-close]');
  const infoPanel = viewer.querySelector('[data-doc-info]');

  /* ---------- Документы ---------- */
  const DOCS = (IS_STS_STATE ? [
    /* Состояние «Проверка СТС» (макет 2529-176288): один документ — скан СТС. */
    { title: 'СТС', viewerTitle: 'СТС', heading: 'Свидетельство о регистрации транспортного средства', kind: 'sts', hasFields: true },
  ] : IS_CLOSING_DOCS_STATE ? [
    /* Состояние «Проверка закрывающих документов»: 2 закрывающих документа. */
    { title: 'Договор УПД', viewerTitle: 'Договор УПД', heading: 'Договор УПД № 7123237613', docDate: '18.05.2026' },
    { title: 'Договор закрывающий', viewerTitle: 'Договор закрывающий', heading: 'Закрывающий документ № 5', docDate: '18.05.2026' },
  ] : [
    { title: 'Счёт на авто', viewerTitle: 'Счёт на авто', heading: 'Счёт на оплату № 5', docDate: '12.10.2023' },
    { title: 'Паспорт + СНИЛС', viewerTitle: 'Паспорт + СНИЛС', heading: 'Паспорт гражданина РФ и СНИЛС', docDate: '12.10.2023' },
    /* Поля «Номер договора *» и «Дата заключения договора *» есть только у трёх договоров;
       остальные документы просто принимаются или отправляются на доработку. */
    { title: 'Первичный ДКП', viewerTitle: 'Первичный ДКП', heading: 'Первичный договор купли-продажи № 5', docDate: '12.10.2023', hasFields: true },
    { title: 'Договор купли-продажи (ДКП)', viewerTitle: 'Договор купли-продажи (ДКП)', heading: 'Договор купли-продажи транспортного средства № 5', docDate: '12.10.2023', hasFields: true },
    { title: 'Договор лизинга (ДЛ)', viewerTitle: 'Договор лизинга', heading: 'Договор лизинга № 5', docDate: '12.10.2023', kind: 'lease', defaultNumber: '12A1232AA', defaultDate: '18.05.2026', hasFields: true },
    { title: 'Чек о внесении ПВ', viewerTitle: 'Чек о внесении ПВ', heading: 'Чек о внесении первоначального взноса № 5', docDate: '12.10.2023' },
    { title: 'Договор трейд-ин', viewerTitle: 'Договор трейд-ин', heading: 'Договор трейд-ин № 5', docDate: '12.10.2023' },
    { title: 'Соглашение о проведении взаимозачёта', viewerTitle: 'Соглашение о проведении взаимозачёта', heading: 'Соглашение о проведении взаимозачёта № 5', docDate: '12.10.2023' },
    { title: 'КАСКО', viewerTitle: 'КАСКО', heading: 'Полис КАСКО № 5', docDate: '12.10.2023' },
    { title: 'ЭПТС', viewerTitle: 'ЭПТС', heading: 'Электронный паспорт транспортного средства № 5', docDate: '12.10.2023' },
  ]).map(doc => ({ ...doc, status: 'pending', number: '', date: '', grz: '', sts: '' }));

  /* ---------- Состояние ---------- */
  let currentIndex = 0;
  let zoom = 1;
  let rot = 0;
  let returnToList = false;
  let dateDraft = '';
  const ZOOM_MIN = 0.5;
  const ZOOM_MAX = 2;
  const ZOOM_STEP = 0.25;

  /* ---------- Правая панель: информация о заказе из детальной карточки ---------- */
  function readOrderRow(label) {
    const rows = document.querySelectorAll('.oc-row');
    for (const row of rows) {
      const key = (row.querySelector('.oc-row__key')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (key !== label) continue;
      const valEl = row.querySelector('.oc-row__val');
      if (!valEl) continue;
      const val = (valEl.innerText || valEl.textContent || '').replace(/\s+/g, ' ').trim();
      if (val) return val;
    }
    return '';
  }

  function fillOrderInfo() {
    if (!infoPanel) return;
    const address = readOrderRow('Адрес регистрации');
    const fields = {
      status: readOrderRow('Статус'),
      client: readOrderRow('Клиент'),
      phone: readOrderRow('Номер телефона'),
      dob: readOrderRow('Дата рождения'),
      city: address ? address.split(',')[0].trim() : '',
      inn: readOrderRow('ИНН'),
      passport: readOrderRow('Паспорт'),
      issuedBy: readOrderRow('Кем выдан'),
      issueDate: readOrderRow('Дата выдачи'),
      deptCode: readOrderRow('Код подразделения'),
      address,
      tariff: readOrderRow('Название тарифа'),
      carPrice: readOrderRow('Стоимость авто'),
      vat: readOrderRow('Из счёта на авто НДС'),
      downPayment: readOrderRow('Первоначальный взнос'),
      tradeIn: readOrderRow('Сумма трейд-ин'),
      totalDebt: readOrderRow('Общий долг'),
      monthly: readOrderRow('Платёж в месяц'),
      carBrand: readOrderRow('Марка'),
      carModel: readOrderRow('Модель'),
      carTrim: readOrderRow('Комплектация'),
      carVin: readOrderRow('VIN номер'),
      carYear: readOrderRow('Год выпуска'),
      carCategory: readOrderRow('Категория ТС'),
      carEngine: readOrderRow('Двигатель'),
      carChassis: readOrderRow('Шасси'),
      carBody: readOrderRow('Кузов'),
      carColor: readOrderRow('Цвет'),
      carExtra: readOrderRow('Доп. оборудование').replace(/\s*Показать еще\s*$/, ''),
      carMaker: readOrderRow('Организация-изготовитель'),
      carPassportType: readOrderRow('Вид паспорта'),
      carPassportSeries: readOrderRow('Серия/номер ПТС'),
      carPassportIssuedBy: readOrderRow('Кем выдан ПТС'),
      carPassportIssueDate: readOrderRow('Когда выдан ПТС'),
      carWarranty: readOrderRow('Гарантийный срок'),
    };
    infoPanel.querySelectorAll('[data-info]').forEach(el => {
      const value = fields[el.dataset.info];
      if (value) el.textContent = value;
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    // Вставляем внутрь модалки (top layer), иначе поле инертно
    viewer.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { /* игнорируем */ }
    ta.remove();
  }

  function copyToClipboard(text, message) {
    if (!text) return;
    const finish = () => ocShowToast(message);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(finish, () => { fallbackCopy(text); finish(); });
    } else {
      fallbackCopy(text);
      finish();
    }
  }

  if (infoPanel) {
    infoPanel.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.copy;
        const text = (infoPanel.querySelector('[data-info="' + key + '"]')?.textContent || '').trim();
        if (!text || text === '—') return;
        copyToClipboard(text, key === 'phone' ? 'Номер телефона скопирован' : 'ИНН скопирован');
      });
    });
  }

  /* ---------- Содержимое документа ---------- */
  function stsPages() {
    /* В макете 2529-176288 скан СТС — это лицевая сторона свидетельства.
       Вторая страница (оборот) в материалах не передана, поэтому не подменяем
       её другим документом. */
    return (
      '<article class="oc-viewer__page oc-viewer__page--image">' +
        '<img src="assets/images/sts/page-1.jpg" alt="Свидетельство о регистрации транспортного средства">' +
      '</article>'
    );
  }

  function leasePages() {
    return (
      '<article class="oc-viewer__page">' +
        '<h3 class="oc-viewer__page-title">Договор лизинга № 5</h3>' +
        '<div class="oc-viewer__page-meta"><span>г. Москва</span><span>12.10.2023</span></div>' +
        '<p>ООО «Орион» (далее — Лизингодатель) в лице генерального директора Лавренова Олега Сергеевича, действующего на основании Устава, с одной стороны и ООО «Пегас» (далее — Лизингополучатель) в лице Виноградова Дмитрия Андреевича, действующего на основании Устава, с другой стороны, совместно именуемые «Стороны», заключили Договор о нижеследующем.</p>' +
        '<h4 class="oc-viewer__page-sub">1. Предмет Договора</h4>' +
        '<p>1.1. Лизингодатель приобретает в собственность у ООО «Медтехнологии» и предоставляет Лизингополучателю за плату во временное владение и пользование сроком на 2 года, с 12.10.2023 до 12.10.2025, стоматологическое оборудование (далее — Оборудование) для предпринимательской деятельности:</p>' +
        '<ul class="oc-viewer__page-list">' +
          '<li>5 стоматологических установок Bondent E200;</li>' +
          '<li>дентальный рентген Ardet Orix HF Plus;</li>' +
          '<li>3 стерилизатора MegaGen MEG-CLEANER;</li>' +
          '<li>моюще-дезинфицирующую машину GreenMED 160L.</li>' +
        '</ul>' +
        '<p>1.2. Лизингополучатель перечисляет лизинговый платеж — 200 000 рублей до 10 числа каждого месяца на расчетный счет Лизингодателя. Цена не включает НДС, потому что лизингодатель применяет УСН.</p>' +
        '<p>1.3. По завершении срока действия Договора Лизингополучатель может приобрести Оборудование в собственность по выкупной стоимости, указанной в Графике платежей.</p>' +
      '</article>' +
      '<article class="oc-viewer__page">' +
        '<h4 class="oc-viewer__page-sub">2. Права и обязанности Сторон</h4>' +
        '<p>2.1. Лизингодатель обязуется передать Оборудование Лизингополучателю во временное владение и пользование, а Лизингополучатель обязуется принять Оборудование и выплачивать лизинговые платежи в соответствии с Графиком платежей.</p>' +
        '<p>2.2. Лизингополучатель обязан использовать Оборудование исключительно в предпринимательской деятельности, поддерживать его в исправном состоянии и осуществлять текущий ремонт за свой счет.</p>' +
        '<h4 class="oc-viewer__page-sub">3. Ответственность Сторон</h4>' +
        '<p>3.1. За неисполнение или ненадлежащее исполнение обязательств по Договору Стороны несут ответственность в соответствии с законодательством Российской Федерации.</p>' +
        '<p>3.2. Договор вступает в силу с момента его подписания обеими Сторонами и действует до полного исполнения Сторонами принятых на себя обязательств.</p>' +
      '</article>'
    );
  }

  function genericPages(doc) {
    return (
      '<article class="oc-viewer__page">' +
        '<h3 class="oc-viewer__page-title">' + doc.heading + '</h3>' +
        '<div class="oc-viewer__page-meta"><span>г. Москва</span><span>' + doc.docDate + '</span></div>' +
        '<p>Настоящий документ «' + doc.title + '» подтверждает сведения, представленные клиентом в рамках заявки на лизинг, и содержит условия, согласованные Сторонами.</p>' +
        '<h4 class="oc-viewer__page-sub">1. Общие положения</h4>' +
        '<p>1.1. Документ составлен в двух экземплярах, имеющих одинаковую юридическую силу, по одному для каждой из Сторон.</p>' +
        '<p>1.2. Все изменения и дополнения к настоящему документу действительны при условии их совершения в письменной форме и подписания уполномоченными представителями Сторон.</p>' +
        '<h4 class="oc-viewer__page-sub">2. Существенные условия</h4>' +
        '<p>2.1. Стороны подтверждают полноту и достоверность указанных сведений и отсутствие взаимных претензий на дату подписания.</p>' +
        '<p>2.2. Споры и разногласия, возникающие в связи с исполнением настоящего документа, разрешаются путем переговоров, а при недостижении согласия — в судебном порядке.</p>' +
      '</article>'
    );
  }

  /* ---------- Список документов ---------- */
  DOCS.forEach((doc, index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'oc-docs__row';
    row.dataset.docRow = String(index);
    row.innerHTML =
      '<span class="oc-docs__mark" data-doc-row-mark data-status="pending"><i aria-hidden="true"></i></span>' +
      '<span class="oc-docs__row-title"></span>' +
      '<span class="oc-docs__row-chev" aria-hidden="true"></span>';
    row.querySelector('.oc-docs__row-title').textContent = doc.title;
    docsList.appendChild(row);
  });

  const STATUS_LABEL = { pending: 'ожидает проверки', accepted: 'принят', revision: 'на доработке' };

  /* ---------- Завершение проверки документов ----------
     Когда приняты все документы, заказ автоматически переходит в статус
     «Ожидает закрывающих документов» с фиолетовой точкой: виджет проверки
     больше не показывается, в сетке остаются 2 виджета (автомобиль и срок
     подписки). В состояниях проверки закрывающих документов (?state=closing-docs)
     и СТС (?state=sts) после принятия документов статус остаётся «Активная аренда»
     с зелёной точкой, виджет скрывается, в сетке остаются 3 виджета в ряд;
     в состоянии СТС в виджете «Автомобиль» появляется ГРЗ.
     После завершения проверки блок ответственного вместе с кнопкой «Взять в работу»
     и меню действий скрывается — заказ больше нельзя взять в работу.
     Кнопка выгрузки для 1С остаётся иконочной 36×36 с тултипом во всех статусах. */
  const STATUS_NEXT = 'Ожидает закрывающих документов';
  const STATUS_NEXT_ACTIVE = 'Активная аренда';
  let docsCheckCompleted = false;

  function setOrderStatus(text) {
    const statusEl = document.querySelector('.oc-status-value');
    if (statusEl) {
      const dot = statusEl.querySelector('img.oc-dot');
      statusEl.replaceChildren(...(dot ? [dot] : []), document.createTextNode(text));
    }
    document.querySelectorAll('[data-info="status"]').forEach(el => { el.textContent = text; });
  }

  function renderCarGrz(grz) {
    if (!grz) return;
    const carWidget = document.querySelector('.oc-widget__icon--car')?.closest('.oc-widget');
    const carBody = carWidget?.querySelector('.oc-widget__body');
    if (!carBody) return;
    const firstInfo = carBody.querySelector('.oc-widget__info');
    const cap = (firstInfo?.querySelector('.oc-widget__cap')?.textContent || 'Марка, модель').trim();
    const val = (firstInfo?.querySelector('.oc-widget__val')?.textContent || '').trim();
    const makeInfo = (capText, valText) => {
      const info = document.createElement('div');
      info.className = 'oc-widget__info';
      const capEl = document.createElement('span');
      capEl.className = 'oc-widget__cap';
      capEl.textContent = capText;
      const valEl = document.createElement('span');
      valEl.className = 'oc-widget__val';
      valEl.textContent = valText;
      info.append(capEl, valEl);
      return info;
    };
    const divider = document.createElement('span');
    divider.className = 'oc-widget__vdiv';
    divider.setAttribute('aria-hidden', 'true');
    carBody.className = 'oc-widget__body oc-widget__body--split';
    carBody.replaceChildren(makeInfo(cap, val), divider, makeInfo('ГРЗ', grz));
  }

  function completeDocsCheck() {
    if (docsCheckCompleted) return;
    if (!DOCS.length || !DOCS.every(doc => doc.status === 'accepted')) return;
    docsCheckCompleted = true;

    const prevStatus = (document.querySelector('.oc-status-value')?.textContent || '').trim()
      || (IS_CLOSING_DOCS_STATE ? 'Активная аренда' : 'Проверка открывающих документов');
    // В проверке закрывающих документов (closing-docs) и СТС (sts) после
    // принятия документов заказ остаётся в активной аренде: статус «Активная
    // аренда» с зелёной точкой, скрывается только виджет проверки.
    const keepsActiveLease = IS_CLOSING_DOCS_STATE || IS_STS_STATE;
    const nextStatus = keepsActiveLease ? STATUS_NEXT_ACTIVE : STATUS_NEXT;
    const nextDot = keepsActiveLease
      ? 'assets/icons/status/green.svg'
      : 'assets/icons/status/purple.svg';
    setOrderStatus(nextStatus);
    const statusDot = document.querySelector('.oc-status-value img.oc-dot');
    if (statusDot) statusDot.src = nextDot;
    const infoDot = document.querySelector('.oc-info .oc-info__indicator');
    if (infoDot) infoDot.src = nextDot;

    if (widget) widget.hidden = true;
    const widgetsRow = widget ? widget.closest('.oc-widgets') : null;
    if (widgetsRow) {
      widgetsRow.classList.remove('oc-widgets--four');
      widgetsRow.classList.toggle('oc-widgets--two', !keepsActiveLease);
    }

    // После проверки СТС в виджете «Автомобиль» появляется ГРЗ из документа.
    if (IS_STS_STATE) {
      const grz = (DOCS.find(doc => doc.kind === 'sts')?.grz || '').trim();
      renderCarGrz(grz);
    }

    /* После завершения проверки заказ больше нельзя брать в работу:
       скрываем блок ответственного вместе с кнопкой «Взять в работу» и меню действий. */
    const assignMenu = document.querySelector('[data-assign-menu]');
    if (assignMenu) assignMenu.hidden = true;
    const assignMenuTrigger = document.querySelector('[data-assign-menu-trigger]');
    if (assignMenuTrigger) assignMenuTrigger.setAttribute('aria-expanded', 'false');
    const assignBlock = document.querySelector('[data-assign]');
    if (assignBlock) assignBlock.hidden = true;

    const stamp = ocNowStamp();
    if (typeof window.ocPushEvent === 'function') {
      window.ocPushEvent('Статус изменён: ' + prevStatus + ' → ' + nextStatus, OC_CURRENT_USER, stamp);
    }
    ocShowToast('Статус заказа: ' + nextStatus);
  }

  function renderList() {
    docsList.querySelectorAll('[data-doc-row]').forEach((row, index) => {
      const doc = DOCS[index];
      row.querySelector('[data-doc-row-mark]').dataset.status = doc.status;
      row.setAttribute('aria-label', doc.title + ' — ' + STATUS_LABEL[doc.status]);
    });
    acceptedCountEl.textContent = String(DOCS.filter(d => d.status === 'accepted').length);
    revisionCountEl.textContent = String(DOCS.filter(d => d.status === 'revision').length);
    const allReviewed = DOCS.every(d => d.status !== 'pending');
    sendBtn.disabled = !(canEdit && allReviewed);
  }

  function openList() {
    renderList();
    if (!docsDialog.open) docsDialog.showModal();
  }

  widget.addEventListener('click', () => {
    if (IS_STS_STATE) {
      openViewer(0, { returnToList: false });
    } else {
      openList();
    }
  });
  docsCloseBtn.addEventListener('click', () => docsDialog.close());
  docsDialog.addEventListener('click', event => {
    if (event.target === docsDialog) docsDialog.close();
  });

  docsList.addEventListener('click', event => {
    const row = event.target.closest('[data-doc-row]');
    if (!row) return;
    const index = Number(row.dataset.docRow);
    docsDialog.close();
    openViewer(index);
  });

  sendBtn.addEventListener('click', () => {
    if (sendBtn.disabled) return;
    docsDialog.close();
    ocShowToast('Документы отправлены');
  });

  /* ---------- Просмотр документа ---------- */
  function anyConfirmOpen() {
    return !confirmEl.hidden || !acceptConfirmEl.hidden;
  }

  function hideConfirms() {
    confirmEl.hidden = true;
    acceptConfirmEl.hidden = true;
  }

  function renderStatus() {
    const doc = DOCS[currentIndex];
    if (doc.status === 'pending') {
      statusEl.hidden = true;
      statusEl.textContent = '';
      statusEl.removeAttribute('data-status');
      delete viewer.dataset.status;
    } else {
      statusEl.hidden = false;
      statusEl.dataset.status = doc.status;
      statusEl.textContent = doc.status === 'accepted' ? 'Принят' : 'На доработке';
      viewer.dataset.status = doc.status;
    }
  }

  function updateStsAccept() {
    const doc = DOCS[currentIndex];
    if (!doc || doc.kind !== 'sts') return;
    const editable = canEdit && doc.status === 'pending';
    const filled = Boolean(grzInput.value.trim() && stsInput.value.trim());
    acceptBtn.disabled = !(editable && filled);
  }

  function setControls(editable) {
    // До взятия заказа в работу на документе нет полей и кнопок действий — только пометка;
    // скачивание документа доступно всегда
    const doc = DOCS[currentIndex];
    const isSts = Boolean(doc && doc.kind === 'sts');
    const hasFields = Boolean(doc && doc.hasFields) && !isSts;
    const locked = !canEdit;
    const fieldsEditable = editable && hasFields;
    const stsEditable = editable && isSts;
    // Поля показываем только у договоров с hasFields (или поля ГРЗ/СТС у скана СТС);
    // кнопки действий — у всех документов
    formEl.hidden = locked || !hasFields;
    stsFormEl.hidden = locked || !isSts;
    actionsEl.hidden = locked;
    downloadBtn.hidden = false;
    lockedEl.hidden = !locked;
    viewer.dataset.locked = locked ? '1' : '0';
    numberInput.disabled = !fieldsEditable;
    dateInput.disabled = !fieldsEditable;
    datepickerRoot.classList.toggle('datepicker--disabled', !fieldsEditable);
    grzInput.disabled = !stsEditable;
    stsInput.disabled = !stsEditable;
    // Для СТС «Принять документ» активна только когда заполнены оба обязательных поля
    if (isSts) updateStsAccept();
    else acceptBtn.disabled = !editable;
    rejectBtn.disabled = !editable;
    viewer.dataset.access = editable ? 'edit' : 'view';
    if (!editable) hideConfirms();
    // Синхронизируем внутреннее состояние DatePicker (кнопка календаря, крестик, ошибки)
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function updateStage() {
    const baseW = pagesEl.offsetWidth || 721;
    const baseH = pagesEl.offsetHeight || 1061;
    const sideways = rot % 180 !== 0;
    // В проверке СТС скан прижат к верху области просмотра (как в макете 2529-176288),
    // поэтому по вертикали не центрируем.
    const isSts = viewer.classList.contains('oc-viewer--sts');
    const shiftY = isSts && !sideways ? '0' : '-50%';
    stageEl.style.width = (sideways ? baseH : baseW) * zoom + 'px';
    stageEl.style.height = (sideways ? baseW : baseH) * zoom + 'px';
    pagesEl.style.transform = 'translate(-50%, ' + shiftY + ') rotate(' + rot + 'deg) scale(' + zoom + ')';
  }

  function loadDoc(index) {
    currentIndex = (index + DOCS.length) % DOCS.length;
    const doc = DOCS[currentIndex];
    const isSts = doc.kind === 'sts';
    const editable = canEdit && doc.status === 'pending';

    zoom = 1;
    rot = 0;
    hideConfirms();
    scrollEl.scrollTop = 0;
    scrollEl.scrollLeft = 0;

    viewer.classList.toggle('oc-viewer--sts', isSts);
    titleEl.textContent = doc.viewerTitle || doc.title;
    counterEl.hidden = isSts;
    counterEl.textContent = isSts ? '' : 'Документ ' + (currentIndex + 1) + ' из ' + DOCS.length;
    pagesEl.innerHTML = isSts ? stsPages() : (doc.kind === 'lease' ? leasePages() : genericPages(doc));

    formEl.reset();
    numberInput.removeAttribute('aria-invalid');
    numberHelp.hidden = true;
    grzInput.removeAttribute('aria-invalid');
    stsInput.removeAttribute('aria-invalid');
    grzHelp.hidden = true;
    stsHelp.hidden = true;
    if (isSts) {
      grzInput.value = doc.status === 'pending' ? (editable ? (doc.grz || '') : '') : (doc.grz || '');
      stsInput.value = doc.status === 'pending' ? (editable ? (doc.sts || '') : '') : (doc.sts || '');
    } else {
      grzInput.value = '';
      stsInput.value = '';
    }

    const numVal = editable
      ? (doc.number || doc.defaultNumber || '')
      : (doc.status === 'pending' ? '' : (doc.number || ''));
    const dateVal = editable
      ? (doc.date || doc.defaultDate || '')
      : (doc.status === 'pending' ? '' : (doc.date || ''));

    numberInput.value = numVal;
    dateInput.value = dateVal;
    dateDraft = dateVal;
    setControls(editable);
    renderStatus();
    updateStage();

    // После сброса формы DatePicker пересчитывает состояние в microtask — синхронизируем значения поверх
    queueMicrotask(() => {
      if (DOCS[currentIndex] !== doc) return;
      if (!isSts) {
        numberInput.value = numVal;
        dateInput.value = dateVal;
        dateDraft = dateVal;
        dateInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      setControls(canEdit && doc.status === 'pending');
      updateStage();
    });
  }

  function openViewer(index, options = {}) {
    returnToList = options.returnToList !== false;
    loadDoc(index);
    if (!viewer.open) viewer.showModal();
    viewer.focus({ preventScroll: true });
  }

  function closeViewer() {
    hideConfirms();
    // Закрываем календарь DatePicker, если он открыт
    datepickerRoot.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    viewer.close();
  }

  viewer.addEventListener('close', () => {
    hideConfirms();
    if (returnToList) {
      returnToList = false;
      // Открываем список следующим тиком: иначе Chromium может закрыть только что
      // открытую модалку тем же нажатием Esc (группировка close watcher).
      setTimeout(openList, 0);
    }
  });

  viewer.addEventListener('click', event => {
    if (anyConfirmOpen() &&
        !event.target.closest('[data-doc-accept-confirm]') &&
        !event.target.closest('[data-doc-accept]') &&
        !event.target.closest('[data-doc-confirm]') &&
        !event.target.closest('[data-doc-reject]')) {
      hideConfirms();
    }
    if (event.target === viewer) {
      // Клик по подложке (вне прямоугольника диалога) закрывает просмотр;
      // клик по прозрачному зазору внутри диалога — нет.
      const rect = viewer.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) closeViewer();
    }
  });

  viewer.addEventListener('cancel', event => {
    if (anyConfirmOpen()) {
      event.preventDefault();
      hideConfirms();
    }
  });

  viewer.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !anyConfirmOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    const acceptOpen = !acceptConfirmEl.hidden;
    hideConfirms();
    (acceptOpen ? acceptBtn : rejectBtn).focus();
  });

  closeBtn.addEventListener('click', closeViewer);
  prevBtn.addEventListener('click', () => loadDoc(currentIndex - 1));
  nextBtn.addEventListener('click', () => loadDoc(currentIndex + 1));

  zoomOutBtn.addEventListener('click', () => {
    zoom = Math.max(ZOOM_MIN, zoom - ZOOM_STEP);
    updateStage();
  });
  zoomInBtn.addEventListener('click', () => {
    zoom = Math.min(ZOOM_MAX, zoom + ZOOM_STEP);
    updateStage();
  });
  rotateBtn.addEventListener('click', () => {
    rot = (rot + 90) % 360;
    updateStage();
  });

  /* Скачивание документа (текстовая версия содержимого) */
  downloadBtn.addEventListener('click', () => {
    const doc = DOCS[currentIndex];
    const text = doc.viewerTitle + '\n\n' + pagesEl.innerText.replace(/\n{3,}/g, '\n\n').trim() + '\n';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.title.replace(/[\\/:*?"<>|]+/g, '').trim() + '.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    ocShowToast('Документ скачан');
  });

  /* Поля формы: сохраняем черновики при переключении документов */
  numberInput.addEventListener('input', () => {
    numberInput.removeAttribute('aria-invalid');
    numberHelp.hidden = true;
    const doc = DOCS[currentIndex];
    if (doc && doc.status === 'pending' && canEdit) doc.number = numberInput.value;
  });

  const saveDateDraft = () => {
    if (dateInput.disabled) return;
    dateDraft = dateInput.value;
    const doc = DOCS[currentIndex];
    if (doc && doc.status === 'pending' && canEdit) doc.date = dateDraft;
  };
  dateInput.addEventListener('input', saveDateDraft);
  dateInput.addEventListener('change', saveDateDraft);

  /* Поля СТС: номер ГРЗ и номер СТС — сохраняем черновик и снимаем ошибки */
  const bindStsField = (input, help) => {
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      help.hidden = true;
      const doc = DOCS[currentIndex];
      if (doc && doc.kind === 'sts' && doc.status === 'pending' && canEdit) {
        if (input === grzInput) doc.grz = input.value;
        else doc.sts = input.value;
      }
      updateStsAccept();
    });
  };
  bindStsField(grzInput, grzHelp);
  bindStsField(stsInput, stsHelp);

  /* Принять документ: подтверждение в поповере над кнопкой */
  function validateAccept(doc) {
    if (doc.kind === 'sts') {
      let valid = true;
      const grz = grzInput.value.trim();
      const sts = stsInput.value.trim();
      if (!grz) {
        grzInput.setAttribute('aria-invalid', 'true');
        grzHelp.hidden = false;
        valid = false;
      }
      if (!sts) {
        stsInput.setAttribute('aria-invalid', 'true');
        stsHelp.hidden = false;
        valid = false;
      }
      if (!valid) return false;
      doc.grz = grz;
      doc.sts = sts;
      return true;
    }
    if (doc.hasFields) {
      let valid = true;
      const num = numberInput.value.trim();
      if (!num) {
        numberInput.setAttribute('aria-invalid', 'true');
        numberHelp.hidden = false;
        valid = false;
      }
      if (!dateInput.value.trim() || !dateInput.checkValidity()) {
        dateInput.dispatchEvent(new Event('invalid'));
        valid = false;
      }
      if (!valid) return false;
      doc.number = num;
      doc.date = dateDraft.trim() || dateInput.value.trim();
    }
    return true;
  }

  acceptBtn.addEventListener('click', () => {
    const doc = DOCS[currentIndex];
    if (acceptBtn.disabled || !doc || !canEdit || doc.status !== 'pending') return;
    hideConfirms();
    if (!validateAccept(doc)) return;
    acceptConfirmEl.hidden = false;
    acceptConfirmBtn.focus();
  });

  acceptConfirmBtn.addEventListener('click', () => {
    const doc = DOCS[currentIndex];
    if (!doc || !canEdit || doc.status !== 'pending') {
      hideConfirms();
      return;
    }
    if (!validateAccept(doc)) {
      hideConfirms();
      return;
    }
    doc.status = 'accepted';

    hideConfirms();
    numberInput.removeAttribute('aria-invalid');
    numberHelp.hidden = true;
    grzInput.removeAttribute('aria-invalid');
    stsInput.removeAttribute('aria-invalid');
    grzHelp.hidden = true;
    stsHelp.hidden = true;
    setControls(false);
    renderStatus();
    renderList();
    ocShowToast('Документ принят');
    completeDocsCheck();
    if (IS_STS_STATE) {
      // После проверки СТС закрываем просмотрщик — на карточке уже видны
      // оставшиеся 3 виджета и ГРЗ в виджете «Автомобиль».
      closeViewer();
    } else {
      // После обработки автоматически перелистываем на следующий документ
      loadDoc(currentIndex + 1);
    }
  });

  /* На доработку: подтверждение в поповере над кнопкой */
  rejectBtn.addEventListener('click', () => {
    const doc = DOCS[currentIndex];
    if (rejectBtn.disabled || !doc || !canEdit || doc.status !== 'pending') return;
    hideConfirms();
    confirmEl.hidden = false;
    confirmBtn.focus();
  });

  confirmBtn.addEventListener('click', () => {
    const doc = DOCS[currentIndex];
    if (!doc || !canEdit || doc.status !== 'pending') return;

    if (doc.hasFields && doc.kind !== 'sts') {
      doc.number = numberInput.value.trim();
      doc.date = dateDraft.trim() || dateInput.value.trim();
    }
    doc.status = 'revision';

    hideConfirms();
    numberInput.removeAttribute('aria-invalid');
    numberHelp.hidden = true;
    setControls(false);
    renderStatus();
    renderList();
    ocShowToast('Документ отправлен на доработку');
    // После обработки автоматически перелистываем на следующий документ
    loadDoc(currentIndex + 1);
  });

  /* Доступ меняется вместе с ответственным по заказу */
  document.addEventListener('oc:assign', event => {
    canEdit = Boolean(event.detail && event.detail.mine);
    renderList();
    if (viewer.open) loadDoc(currentIndex);
  });

  fillOrderInfo();
  renderList();
})();
