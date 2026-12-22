(() => {
  const pad = (n, length = 2) => String(n).padStart(length, '0');
  const makeDate = (y, m, d = 1) => {
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(y, m, d);
    return date;
  };
  const year = date => date.getUTCFullYear();
  const month = date => date.getUTCMonth();
  const day = date => date.getUTCDate();
  const supported = date => year(date) >= 1 && year(date) <= 9999;
  const numeric = date => `${pad(day(date))}.${pad(month(date) + 1)}.${pad(year(date), 4)}`;
  const iso = date => `${pad(year(date), 4)}-${pad(month(date) + 1)}-${pad(day(date))}`;
  const parse = raw => {
    const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(raw.trim());
    if (!match) return null;
    const [, d, m, y] = match.map(Number);
    const date = makeDate(y, m - 1, d);
    return supported(date) && day(date) === d && month(date) === m - 1 ? date : null;
  };
  const today = () => {
    const now = new Date();
    return makeDate(now.getFullYear(), now.getMonth(), now.getDate());
  };
  const locale = options => new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', ...options });
  const longDate = locale({ dateStyle: 'long' });
  const monthName = locale({ month: 'long' });
  const months = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const shortDate = date => `${day(date)} ${months[month(date)]} ${pad(year(date), 4)}`;

  document.querySelectorAll('[data-datepicker]').forEach((root, index) => {
    const id = `dp-${index + 1}`;
    const range = root.classList.contains('datepicker--range');
    const compact = !root.matches('.datepicker--m, .datepicker--l');
    const fields = [...root.querySelectorAll('.datepicker__field')].map(field => ({
      field,
      input: field.querySelector('.datepicker__input'),
      value: field.querySelector('input[type="hidden"]'),
      toggle: field.querySelector('.datepicker__toggle'),
      clear: field.querySelector('.datepicker__clear'),
      touched: false,
      dirty: false,
      editing: false,
      date: null
    }));
    const help = root.querySelector('.datepicker__help');
    help.id = `${id}-help`;
    const popup = document.createElement('div');
    popup.className = 'datepicker__popup cal';
    popup.id = `${id}-calendar`;
    popup.setAttribute('popover', 'manual');
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-labelledby', `${id}-month`);
    popup.innerHTML = `<div class="cal__main"><div class="cal__panes"><div class="cal__pane">
      <div class="cal__head">
        <button type="button" class="cal__nav cal__nav--prev" aria-label="Предыдущий месяц"></button>
        <div class="cal__title" id="${id}-month" aria-live="polite"><span class="cal__month"></span><span class="cal__year"></span></div>
        <button type="button" class="cal__nav cal__nav--next" aria-label="Следующий месяц"></button>
      </div>
      <div class="cal__grid" aria-label="Дни месяца" role="group"></div>
    </div></div></div>`;
    root.append(popup);
    const grid = popup.querySelector('.cal__grid');
    const prev = popup.querySelector('.cal__nav--prev');
    const next = popup.querySelector('.cal__nav--next');
    let active = null;
    let cursor = today();

    function update() {
      const reversed = range && fields[0].date && fields[1].date && fields[0].date > fields[1].date;
      let message = '';
      fields.forEach((f, i) => {
        const raw = f.input.value.trim();
        const error = f.input.disabled ? '' : !raw && f.input.required ? 'Обязательно для заполнения'
          : raw && !f.date ? 'Введите корректную дату в формате дд.мм.гггг'
          : reversed && i === 1 ? 'Окончание не может быть раньше начала' : '';
        const visibleError = Boolean(error && (f.touched || (i === 1 && reversed && fields[0].touched)));
        f.input.setCustomValidity(error);
        f.input.setAttribute('aria-invalid', String(visibleError));
        if (visibleError) f.input.setAttribute('aria-describedby', help.id);
        else f.input.removeAttribute('aria-describedby');
        f.value.value = !error && f.date ? iso(f.date) : '';
        f.value.disabled = f.input.disabled;
        f.field.classList.toggle('is-error', visibleError);
        f.field.classList.toggle('is-focus', f.editing || active === f);
        f.field.classList.toggle('is-raised', !compact && Boolean(raw || f.editing || active === f));
        f.input.placeholder = f.editing || active === f ? 'дд.мм.гггг' : f.input.dataset.label;
        f.toggle.disabled = f.input.disabled;
        f.clear.disabled = f.input.disabled || !raw;
        f.toggle.setAttribute('aria-expanded', String(active === f));
        f.clear.hidden = f.input.disabled || !raw || active === f || !(f.editing || document.activeElement === f.clear);
        f.toggle.hidden = !f.clear.hidden;
        if (visibleError && !message) message = error;
      });
      root.classList.toggle('datepicker--error', Boolean(message));
      help.textContent = message;
      help.hidden = !message;
    }

    function format(f) {
      if (f.date) f.input.value = f.editing ? numeric(f.date) : shortDate(f.date);
    }

    function position() {
      if (!active) return;
      const rect = active.field.getBoundingClientRect();
      const style = getComputedStyle(popup);
      const gap = parseFloat(style.marginTop);
      const edge = parseFloat(style.marginLeft);
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const left = Math.max(edge, Math.min(rect.left, width - popup.offsetWidth - edge));
      const below = rect.bottom + gap;
      const above = rect.top - popup.offsetHeight - gap;
      const top = below + popup.offsetHeight <= height - edge || above < edge ? below : above;
      popup.style.left = `${left - edge}px`;
      popup.style.top = `${Math.max(edge, Math.min(top, height - popup.offsetHeight - edge)) - gap}px`;
    }

    function render(focusDay = false) {
      const y = year(cursor), m = month(cursor);
      const first = makeDate(y, m);
      const weekday = (first.getUTCDay() + 6) % 7;
      const total = day(makeDate(y, m + 1, 0));
      const now = today().getTime();
      popup.querySelector('.cal__month').textContent = monthName.format(cursor);
      popup.querySelector('.cal__year').textContent = y;
      prev.disabled = !supported(makeDate(y, m - 1));
      next.disabled = !supported(makeDate(y, m + 1));
      grid.replaceChildren();
      ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((label, i) => {
        const heading = document.createElement('span');
        heading.className = `cal__dow${i >= 5 ? ' is-weekend' : ''}`;
        heading.textContent = label;
        heading.setAttribute('aria-hidden', 'true');
        grid.append(heading);
      });
      let target;
      for (let i = 0; i < Math.ceil((weekday + total) / 7) * 7; i++) {
        const date = makeDate(y, m, i - weekday + 1);
        const muted = month(date) !== m;
        const selected = fields.some(f => f.date?.getTime() === date.getTime());
        const between = range && fields[0].date < date && date < fields[1].date && fields.every(f => f.date);
        const cell = document.createElement(muted ? 'span' : 'button');
        cell.className = `cal__day${muted ? ' is-muted' : i % 7 >= 5 ? ' is-weekend' : ''}${!muted && selected ? ' is-selected' : ''}${between ? ' in-range' : ''}`;
        cell.textContent = day(date);
        if (muted) cell.setAttribute('aria-hidden', 'true');
        else {
          cell.type = 'button';
          cell.tabIndex = day(date) === day(cursor) ? 0 : -1;
          cell.dataset.day = day(date);
          cell.setAttribute('aria-label', longDate.format(date));
          cell.setAttribute('aria-pressed', String(selected));
          if (date.getTime() === now) cell.setAttribute('aria-current', 'date');
          if (cell.tabIndex === 0) target = cell;
          cell.addEventListener('click', () => select(date));
        }
        grid.append(cell);
      }
      if (focusDay) target?.focus({ preventScroll: true });
      position();
    }

    function open(f) {
      if (f.input.disabled) return;
      if (active && active !== f) close();
      active = f;
      cursor = f.date || fields.find(other => other.date)?.date || today();
      if (!popup.matches(':popover-open')) popup.showPopover();
      render(true);
      update();
    }

    function close(returnFocus = false) {
      if (!active) return;
      const f = active;
      active = null;
      popup.hidePopover();
      if (returnFocus) f.input.focus({ preventScroll: true });
      update();
    }

    function select(date) {
      const f = active;
      f.date = date;
      f.touched = true;
      f.input.value = numeric(date);
      close(true);
      f.input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function moveMonth(delta, focusDay = false) {
      const first = makeDate(year(cursor), month(cursor) + delta);
      if (!supported(first)) return;
      const last = day(makeDate(year(first), month(first) + 1, 0));
      cursor = makeDate(year(first), month(first), Math.min(day(cursor), last));
      render(focusDay);
    }

    prev.addEventListener('click', () => moveMonth(-1));
    next.addEventListener('click', () => moveMonth(1));
    grid.addEventListener('keydown', event => {
      const cell = event.target.closest('button[data-day]');
      if (!cell) return;
      cursor = makeDate(year(cursor), month(cursor), Number(cell.dataset.day));
      const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
      if (offset) {
        event.preventDefault();
        const date = makeDate(year(cursor), month(cursor), day(cursor) + offset);
        if (supported(date)) { cursor = date; render(true); }
      } else if (event.key === 'PageUp' || event.key === 'PageDown') {
        event.preventDefault();
        moveMonth(event.key === 'PageUp' ? -1 : 1, true);
      }
    });

    fields.forEach(f => {
      f.toggle.setAttribute('aria-haspopup', 'dialog');
      f.toggle.setAttribute('aria-controls', popup.id);
      f.date = parse(f.input.value);
      if (f.date) f.input.value = shortDate(f.date);
      f.toggle.addEventListener('click', () => active === f ? close(true) : open(f));
      f.clear.addEventListener('mousedown', event => event.preventDefault());
      f.clear.addEventListener('click', () => {
        f.date = null;
        f.touched = false;
        f.dirty = false;
        f.input.value = '';
        f.input.focus();
        if (active) close();
        update();
        f.input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      f.input.addEventListener('focus', () => {
        f.editing = true;
        if (f.date) f.input.value = numeric(f.date);
        update();
      });
      f.input.addEventListener('blur', () => {
        f.editing = false;
        if (f.dirty) f.touched = true;
        format(f);
        queueMicrotask(update);
      });
      f.input.addEventListener('input', () => {
        f.dirty = true;
        f.date = parse(f.input.value);
        update();
      });
      f.input.addEventListener('invalid', () => { f.touched = true; update(); });
      f.input.addEventListener('keydown', event => {
        if (event.altKey && event.key === 'ArrowDown') {
          event.preventDefault();
          open(f);
        } else if (event.key === 'Enter') {
          f.touched = true;
          update();
        }
      });
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active) {
        event.preventDefault();
        close(true);
      }
    });
    root.addEventListener('focusout', event => {
      if (event.relatedTarget && !root.contains(event.relatedTarget)) close();
      queueMicrotask(update);
    });
    document.addEventListener('pointerdown', event => {
      if (active && !root.contains(event.target)) close();
    });
    window.addEventListener('resize', position);
    document.addEventListener('scroll', position, true);
    fields[0].input.form?.addEventListener('reset', () => queueMicrotask(() => {
      close();
      fields.forEach(f => {
        f.touched = false;
        f.dirty = false;
        f.date = parse(f.input.value);
        format(f);
      });
      update();
    }));
    update();
  });
})();
