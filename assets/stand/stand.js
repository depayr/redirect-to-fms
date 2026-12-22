/* =====================================================================
   Дизайн-дев-стенд · логика каркаса
   - Хаб-главная со списком двух админок и разделов.
   - Навигация по hash: #/jarvis/orders, #/fms/repair, #/…/x/<раздел>.
   - Собранные экраны встраиваются через <iframe … ?embed=1>; для разделов
     без экрана показывается заглушка «в разработке».
   - Пункты общего Side Menu (assets/components/side-menu/side-menu.js)
     превращаются в навигацию стенда.
   ===================================================================== */
(() => {
  'use strict';

  // Собранные экраны: panel → slug → { label (пункт меню), file, title }.
  // slug с «/» — подэкраны (карточки), в меню не подсвечиваются отдельным пунктом.
  const PANELS = {
    jarvis: {
      name: 'Jarvis',
      description: 'Клиентский и операционный контур: заказы, клиенты, верификация, контроль убытков.',
      pages: {
        orders: { label: 'Заказы', file: 'orders.html' },
        clients: { label: 'Клиенты', file: 'registration-verification.html', title: 'Верификация клиента' },
        'orders/offline': { label: 'Заказы', file: 'offline-order.html', title: 'Карточка заказа · Ожидание документов' },
        'orders/card': { label: 'Заказы', file: 'order-card.html', title: 'Карточка заказа · Проверка документов' },
      },
    },
    fms: {
      name: 'FMS',
      description: 'Управление флотом: автомобили, ремонт, задачи, модерация и восстановление документов.',
      pages: {
        vehicles: { label: 'Автомобили', sub: 'Все автомобили', file: 'vehicle-list.html' },
        repair: { label: 'Ремонт', file: 'repair-board.html' },
        'repair/card': { label: 'Ремонт', file: 'repair-card.html', title: 'Карточка ремонта' },
      },
    },
  };

  const view = document.getElementById('stand-view');
  const rail = document.getElementById('stand-rail');
  const crumb = document.getElementById('stand-crumb');
  const switchBtns = [...document.querySelectorAll('.stand-switch [data-panel]')];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const menuEl = (panel) => document.querySelector(`.side-menu[data-menu="${panel}"]`);

  // Пункт меню → slug собранного экрана (верхнеуровневые; подэкраны с «/» не ищутся).
  // Совпадение по основной подписи (label), подпункту группы (sub) или списку
  // псевдонимов (labels) — чтобы и группа «Автомобили», и её дочерний «Все автомобили»
  // вели на один и тот же список.
  function sectionSlugByLabel(panel, label) {
    const pages = PANELS[panel]?.pages ?? {};
    for (const [slug, meta] of Object.entries(pages)) {
      if (slug.includes('/')) continue;
      if (meta.label === label || meta.sub === label || (meta.labels || []).includes(label)) return slug;
    }
    return null;
  }

  function setRail(panel) {
    rail.hidden = !panel;
    ['jarvis', 'fms'].forEach((p) => {
      const el = menuEl(p);
      if (el) el.hidden = p !== panel;
    });
  }

  function setSwitch(panel) {
    switchBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.panel === panel)));
  }

  function setActiveMenu(panel, label, subLabel) {
    const menu = menuEl(panel);
    if (!menu) return;
    menu.querySelectorAll('[aria-current="page"]').forEach((el) => el.removeAttribute('aria-current'));
    menu.querySelectorAll('.side-menu__item.is-current').forEach((el) => el.classList.remove('is-current'));
    if (!label) return;
    const btn = [...menu.querySelectorAll('.side-menu__item')]
      .find((b) => b.getAttribute('aria-label') === label);
    if (!btn) return;

    // Пункт-группа с подразделом: раскрываем, подсвечиваем группу и нужный подпункт.
    const controls = btn.getAttribute('aria-controls');
    if (controls) {
      const list = menu.querySelector(`#${CSS.escape(controls)}`);
      if (list && btn.getAttribute('aria-expanded') !== 'true') btn.click();
      btn.classList.add('is-current');
      if (list && subLabel) {
        const child = [...list.querySelectorAll('.side-menu__item[data-select]')]
          .find((b) => b.getAttribute('aria-label') === subLabel);
        if (child) child.setAttribute('aria-current', 'page');
      }
    } else {
      btn.setAttribute('aria-current', 'page');
    }

    // Пункт внутри подсписка: раскрываем его группу.
    const sub = btn.closest('.side-menu__sublist');
    if (sub) {
      sub.hidden = false;
      const group = sub.parentElement?.querySelector(':scope > .side-menu__item[aria-controls]');
      if (group) { group.setAttribute('aria-expanded', 'true'); group.classList.add('is-current'); }
    }
  }

  function setHTML(html) {
    view.dataset.src = '';
    view.innerHTML = html;
  }

  // Чипы разделов панели — из отрендеренного общего Side Menu (без дублирования списков).
  function panelChips(panel) {
    const menu = menuEl(panel);
    if (!menu) return '';
    const labels = [...menu.querySelectorAll('.side-menu__list > li')]
      .map((li) => li.querySelector(':scope > .side-menu__item'))
      .filter(Boolean)
      .map((b) => b.getAttribute('aria-label'))
      .filter(Boolean);
    return labels.map((label) => {
      const slug = sectionSlugByLabel(panel, label);
      const ready = Boolean(slug);
      const href = ready ? `#/${panel}/${slug}` : `#/${panel}/x/${encodeURIComponent(label)}`;
      const title = ready ? 'Открыть экран' : 'Экран в разработке';
      return `<a class="stand-chip${ready ? ' is-ready' : ''}" href="${href}" title="${esc(title)}">`
        + `${esc(label)}<span class="stand-chip__dot" aria-hidden="true"></span></a>`;
    }).join('');
  }

  function renderHome() {
    setRail(null);
    setSwitch(null);
    setActiveMenu('jarvis', null);
    setActiveMenu('fms', null);
    crumb.textContent = 'Главная';
    const cards = Object.entries(PANELS).map(([key, p]) => `
      <article class="stand-panelcard">
        <header class="stand-panelcard__head">
          <h2 class="title-l">${esc(p.name)}</h2>
          <p class="stand-muted body-regular">${esc(p.description)}</p>
        </header>
        <div class="stand-chips">${panelChips(key)}</div>
        <footer class="stand-panelcard__foot">
          <a class="btn btn-secondary btn-s" href="#/${key}">Открыть ${esc(p.name)}</a>
        </footer>
      </article>`).join('');
    setHTML(`
      <div class="stand-home">
        <header class="stand-hero">
          <p class="caption-bold stand-kicker">СитиДрайв · дизайн-дев-стенд</p>
          <h1 class="title-xl">Актуальные решения по двум админкам</h1>
          <p class="subtitle-regular stand-hero__sub">Ходите по разделам Jarvis и FMS, открывайте собранные экраны и работайте с тестовыми данными. Зелёным отмечены готовые разделы, серым — те, что ещё в разработке.</p>
        </header>
        <div class="stand-panels">${cards}</div>
      </div>`);
  }

  function renderPanelIntro(panel) {
    const p = PANELS[panel];
    setHTML(`
      <div class="stand-placeholder">
        <div class="card stand-placeholder__card">
          <span class="stand-badge">${esc(p.name)}</span>
          <h2 class="title-l">Выберите раздел</h2>
          <p class="body-regular stand-muted">Разделы ${esc(p.name)} — в меню слева. Ниже — что уже собрано на стенде.</p>
          <div class="stand-chips">${panelChips(panel)}</div>
        </div>
      </div>`);
  }

  function renderPlaceholder(panel, label) {
    const p = PANELS[panel];
    setHTML(`
      <div class="stand-placeholder">
        <div class="card stand-placeholder__card">
          <span class="stand-badge">Раздел в разработке</span>
          <h2 class="title-l">${esc(label)}</h2>
          <p class="body-regular stand-muted">Экран «${esc(label)}» ещё не собран. Когда появится решение, оно откроется здесь — в общем каркасе ${esc(p.name)}.</p>
          <p class="stand-placeholder__hint caption-regular">Собранные разделы ${esc(p.name)}:</p>
          <div class="stand-chips">${panelChips(panel)}</div>
          <a class="btn btn-secondary btn-s" href="#/">← На главную</a>
        </div>
      </div>`);
  }

  function renderFrame(panel, meta) {
    const src = `${meta.file}?embed=1`;
    if (view.dataset.src === src) return;
    view.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.className = 'stand-frame';
    frame.src = src;
    frame.title = `${PANELS[panel].name} — ${meta.title || meta.label}`;
    view.appendChild(frame);
    view.dataset.src = src;
  }

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '').trim();
    if (!raw) return { view: 'home' };
    const parts = raw.split('/');
    const panel = parts[0];
    if (!PANELS[panel]) return { view: 'home' };
    if (parts.length === 1) return { view: 'panel', panel };
    if (parts[1] === 'x') return { view: 'placeholder', panel, label: decodeURIComponent(parts.slice(2).join('/')) || 'Раздел' };
    const slug = parts.slice(1).join('/');
    const meta = PANELS[panel].pages?.[slug];
    if (meta) return { view: 'page', panel, slug, meta };
    return { view: 'placeholder', panel, label: slug };
  }

  function render() {
    const r = parseRoute();
    if (r.view === 'home') { renderHome(); return; }

    setRail(r.panel);
    setSwitch(r.panel);

    if (r.view === 'page') {
      setActiveMenu(r.panel, r.meta.label, r.meta.sub);
      crumb.textContent = `${PANELS[r.panel].name} · ${r.meta.title || r.meta.label}`;
      renderFrame(r.panel, r.meta);
    } else if (r.view === 'panel') {
      setActiveMenu(r.panel, null);
      crumb.textContent = PANELS[r.panel].name;
      renderPanelIntro(r.panel);
    } else {
      setActiveMenu(r.panel, r.label);
      crumb.textContent = `${PANELS[r.panel].name} · ${r.label}`;
      renderPlaceholder(r.panel, r.label);
    }
  }

  // --- навигация ---------------------------------------------------------
  document.addEventListener('side-menu:select', (event) => {
    const menu = event.target.closest('.side-menu[data-menu]');
    if (!menu) return;
    const panel = menu.dataset.menu;
    const label = event.detail;
    const slug = sectionSlugByLabel(panel, label);
    location.hash = slug ? `#/${panel}/${slug}` : `#/${panel}/x/${encodeURIComponent(label)}`;
  });

  switchBtns.forEach((b) => {
    b.addEventListener('click', () => { location.hash = `#/${b.dataset.panel}`; });
  });

  // Клик по пункту-группе (например, «Автомобили» в FMS) не диспатчит side-menu:select,
  // поэтому отдельно переходим на экран, если у группы есть собранный раздел.
  ['jarvis', 'fms'].forEach((panel) => {
    const menu = menuEl(panel);
    if (!menu) return;
    menu.addEventListener('click', (event) => {
      const group = event.target.closest('.side-menu__item[aria-controls]');
      if (!group) return;
      const slug = sectionSlugByLabel(panel, group.getAttribute('aria-label'));
      if (slug) location.hash = `#/${panel}/${slug}`;
    });
  });

  window.addEventListener('hashchange', render);
  render();
})();
