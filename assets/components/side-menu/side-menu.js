(() => {
  const icons = new URL('../../icons/', document.currentScript.src);
  const submenu = ['Модерация фото', 'Окно дежурного ДТП', 'События', 'Штрафы', 'Нарушения'];
  // FMS · «Автомобили» — раздел с подразделами (как в макете списка авто, node 22910:35953).
  const submenuFms = ['Все автомобили', 'Надолго', 'Исключенные авто'];
  const items = {
    jarvis: [
      ['Клиенты', 'jarvis-clients'], ['Заказы', 'list'],
      ['Автолизинг', 'jarvis-leasing', ['Заказы', 'Тарифы']],
      ['Контроль убытков', 'jarvis-loss-control', submenu], ['Автомобили', 'orders'],
      ['Селфи-проверка', 'selfie-check'], ['Заправки', 'jarvis-refueling'], ['Тарифы', 'rates'],
      ['Configs', 'jarvis-configs'], ['Маркетинг', 'jarvis-marketing'],
      ['Телеметрия', 'jarvis-configs', null, 'telemetry'], ['Зоны на карте', 'jarvis-map-zones'],
      ['Обращения', 'support'], ['Юр. документы', 'docs'], ['Треки', 'jarvis-tracks'],
      ['Сервис парковок', 'jarvis-parking'], ['Чат поддержки', 'chat-support'], ['В старую версию', 'back'],
    ],
    fms: [
      ['Автомобили', 'orders', submenuFms], ['Каталог', 'structure'], ['Задачи', 'list'],
      ['Исполнители', 'jarvis-clients'], ['Телеметрия', 'telemetry'],
      ['Конструктор задач', 'fms-task-builder'], ['Окно модератора', 'fms-moderator'],
      ['Восстановление документов', 'fms-document-recovery'], ['Ремонт', 'car-accident'],
      ['Экспорт / Импорт', 'download'],
    ],
  };
  const asset = name => new URL(`side-menu/${name}.svg`, icons).href;
  const glyph = name => `<span class="side-menu__icon" aria-hidden="true" style="--side-menu-glyph:url('${asset(name)}')"></span>`;
  const roots = [...document.querySelectorAll('.side-menu[data-menu]')].filter(root => Object.hasOwn(items, root.dataset.menu));
  let shortcutTarget = roots.find(root => !root.classList.contains('is-collapsed'));

  roots.forEach((root, index) => {
    const id = `side-menu-${index + 1}`;
    const kind = root.dataset.menu;
    const label = kind === 'jarvis' ? 'Jarvis' : 'FMS';
    const action = (text, icon = '') => `<button type="button" class="side-menu__item" data-select aria-label="${text}">${icon}<span${icon ? ' class="side-menu__label"' : ''}>${text}</span></button>`;
    // Открытая по умолчанию группа и текущий пункт задаются через data-open / data-current.
    const openLabel = root.dataset.open ?? '';
    const currentLabel = root.dataset.current ?? '';

    const listHtml = items[kind].map(([text, icon, children, compactIcon], idx) => children ? `
      <li>
        <button type="button" class="side-menu__item" aria-expanded="false" aria-controls="${id}-sublist-${idx}" aria-label="${text}">
          ${glyph(icon)}<span class="side-menu__label">${text}</span><span class="side-menu__icon side-menu__chevron" aria-hidden="true"></span>
        </button>
        <ul class="side-menu__sublist" id="${id}-sublist-${idx}" hidden>${children.map(child => `<li>${action(child)}</li>`).join('')}</ul>
      </li>` : `<li>${action(text, compactIcon ? `<span class="side-menu__swap">${glyph(icon)}${glyph(compactIcon)}</span>` : glyph(icon))}</li>`).join('');

    root.innerHTML = `
      <nav class="side-menu__panel" id="${id}-nav" aria-label="Навигация ${label}">
        <div class="side-menu__brand">
          <img data-wide src="${asset('citydrive-logo')}" width="160" height="24" alt="Ситидрайв">
          <img data-compact src="${asset('citydrive-logo-compact')}" width="32" height="15" alt="Ситидрайв" hidden>
        </div>
        <ul class="side-menu__list">
          ${listHtml}
        </ul>
      </nav>
      <div class="side-menu__fold">
        <button type="button" class="side-menu__toggle" aria-controls="${id}-nav" aria-describedby="${id}-hint" aria-keyshortcuts="Control+S">
          ${glyph('menu-fold')}<span class="side-menu__label">Свернуть меню</span>
        </button>
        <span class="side-menu__tooltip" id="${id}-hint" role="tooltip" hidden>
          <span class="side-menu__tooltip-tail"><img src="${asset('menu-tooltip-tail')}" width="12" height="6" alt=""></span>
          <span class="side-menu__tooltip-text">Сочетание клавиш «Control + S»</span>
        </span>
      </div>
      <div class="side-menu__user">
        <span class="side-menu__name"></span>
        <button type="button" class="side-menu__logout" aria-label="Выйти" title="Выйти">${glyph('menu-logout')}</button>
      </div>`;
    root.querySelector('.side-menu__name').textContent = root.dataset.user ?? 'Иванов (дизайнер продукта) Д.И.';

    const toggle = root.querySelector('.side-menu__toggle');
    const groups = [...root.querySelectorAll('.side-menu__item[aria-controls]')];
    const sublistOf = group => document.getElementById(group.getAttribute('aria-controls'));
    const openState = new Map(groups.map(group => [group, false]));
    groups.forEach(group => { if (openLabel && group.getAttribute('aria-label') === openLabel) openState.set(group, true); });
    const tip = root.querySelector('.side-menu__tooltip');
    let collapsed = root.classList.contains('is-collapsed');

    const render = () => {
      if (collapsed) {
        groups.forEach(group => { if (sublistOf(group)?.contains(document.activeElement)) toggle.focus(); });
      }
      root.classList.toggle('is-collapsed', collapsed);
      root.querySelector('[data-wide]').hidden = collapsed;
      root.querySelector('[data-compact]').hidden = !collapsed;
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? 'Развернуть меню' : 'Свернуть меню');
      groups.forEach(group => {
        const open = !collapsed && Boolean(openState.get(group));
        group.setAttribute('aria-expanded', String(open));
        sublistOf(group).hidden = !open;
      });
      root.querySelectorAll('.side-menu__list > li > button').forEach(button => {
        if (collapsed) button.title = button.getAttribute('aria-label');
        else button.removeAttribute('title');
      });
    };
    render();

    const markCurrent = button => {
      root.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'page');
      groups.forEach(group => group.classList.toggle('is-current', sublistOf(group).contains(button)));
    };

    // Стартовый текущий пункт (при необходимости ищем внутри открытой группы, чтобы
    // не спутать одноимённый подпункт «Заказы» с верхнеуровневым «Заказы»).
    if (currentLabel) {
      let target = null;
      if (openLabel) {
        const openGroup = groups.find(group => group.getAttribute('aria-label') === openLabel);
        if (openGroup) target = [...sublistOf(openGroup).querySelectorAll('[data-select]')].find(button => button.getAttribute('aria-label') === currentLabel) ?? null;
      }
      if (!target) target = [...root.querySelectorAll('[data-select]')].find(button => button.getAttribute('aria-label') === currentLabel) ?? null;
      if (target) {
        target.setAttribute('aria-current', 'page');
        groups.forEach(group => { if (sublistOf(group).contains(target)) group.classList.add('is-current'); });
      }
    }

    toggle.addEventListener('click', () => { collapsed = !collapsed; render(); });
    groups.forEach(group => group.addEventListener('click', () => {
      openState.set(group, collapsed ? true : !openState.get(group));
      collapsed = false;
      render();
    }));

    root.addEventListener('click', event => {
      const button = event.target.closest('[data-select]');
      if (button) {
        markCurrent(button);
        root.dispatchEvent(new CustomEvent('side-menu:select', { bubbles: true, detail: button.getAttribute('aria-label') }));
      } else if (event.target.closest('.side-menu__logout')) {
        root.dispatchEvent(new CustomEvent('side-menu:logout', { bubbles: true }));
      }
    });
    const activate = () => { shortcutTarget = root; };
    root.addEventListener('focusin', activate);
    root.addEventListener('click', activate);

    let hovering = false;
    let focused = false;
    let dismissed = false;
    const updateTip = () => { tip.hidden = dismissed || (!hovering && !focused); };
    toggle.addEventListener('pointerenter', () => { hovering = true; dismissed = false; updateTip(); });
    toggle.addEventListener('pointerleave', () => { hovering = false; updateTip(); });
    toggle.addEventListener('focus', () => { focused = toggle.matches(':focus-visible'); dismissed = false; updateTip(); });
    toggle.addEventListener('blur', () => { focused = false; updateTip(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !tip.hidden) {
        dismissed = true;
        updateTip();
      }
    });
  });

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || !event.ctrlKey || event.altKey || event.shiftKey ||
        event.metaKey || event.code !== 'KeyS' || event.target.isContentEditable ||
        event.target.closest?.('input, textarea, select')) return;
    const root = shortcutTarget ?? roots[0];
    if (!root) return;
    event.preventDefault();
    root.querySelector('.side-menu__toggle').click();
  });
})();
