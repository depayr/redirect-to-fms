(() => {
  document.querySelectorAll('[data-tabs]').forEach((tabs) => {
    const items = [...tabs.querySelectorAll('[role="tab"]')];
    const panels = [...tabs.parentElement.querySelectorAll('[role="tabpanel"]')];
    const select = (item, focus = false) => {
      items.forEach((tab) => {
        const selected = tab === item;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => { panel.hidden = panel.id !== item.getAttribute('aria-controls'); });
      if (focus) item.focus();
    };
    items.forEach((item, index) => {
      item.addEventListener('click', () => select(item));
      item.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
        select(items[next], true);
      });
    });
  });
})();
