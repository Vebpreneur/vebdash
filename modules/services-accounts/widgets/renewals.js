import {
  el,
  ensureWidgetStyles,
  formatCurrencyAmount,
  formatDaysRemaining,
  formatShortDate,
  getUpcomingEvents,
  loadState,
  subscribeStore,
  tr,
} from '../store.js';

function getMaxItems(size) {
  const s = String(size || '2x2').toLowerCase();
  if (s.endsWith('x1')) return 3;
  if (s.endsWith('x3') || s.endsWith('x4')) return 8;
  return 5;
}

export async function renderWidget(container, { size, options, user } = {}) {
  ensureWidgetStyles();
  const signal = options?.signal;
  const maxItems = Number(options?.limit) > 0 ? Number(options.limit) : getMaxItems(size);

  function draw() {
    if (signal?.aborted) return;
    const state = loadState(user);
    const windowDays = state.preferences.renewalWindowDays || 30;
    const events = getUpcomingEvents(state);

    const root = el('div', { className: 'sa-w' });

    if (events.length === 0) {
      root.appendChild(
        el('div', {
          className: 'sa-w-empty',
          textContent: tr('widgets.renewals.empty', 'No scheduled renewals or expiration dates.'),
        })
      );
      container.replaceChildren(root);
      return;
    }

    const list = el('ul', { className: 'sa-w-list' });
    const visible = events.slice(0, maxItems);

    for (const ev of visible) {
      const urgencyClass =
        ev.days < 0
          ? 'sa-w-status-overdue'
          : ev.days <= windowDays
          ? 'sa-w-status-soon'
          : 'sa-w-status-ok';

      const subParts = [ev.subtitle];
      if (ev.amount != null) {
        subParts.push(formatCurrencyAmount(ev.amount, ev.currency));
      } else {
        subParts.push(ev.detail);
      }

      list.appendChild(
        el(
          'li',
          { className: 'sa-w-row' },
          el(
            'div',
            { className: 'sa-w-text' },
            el('span', { className: 'sa-w-title', textContent: ev.title }),
            el('span', { className: 'sa-w-sub', textContent: subParts.join(' · ') })
          ),
          el(
            'div',
            { className: 'sa-w-right' },
            el('span', { className: urgencyClass, textContent: formatDaysRemaining(ev.days) }),
            el('span', { className: 'sa-w-sub', textContent: formatShortDate(ev.date) })
          )
        )
      );
    }

    root.appendChild(list);

    if (events.length > visible.length) {
      root.appendChild(
        el('div', {
          className: 'sa-w-foot',
          textContent: tr('widgets.favorites.more', `+${events.length - visible.length} more`, {
            count: events.length - visible.length,
          }),
        })
      );
    }

    container.replaceChildren(root);
  }

  subscribeStore(user, () => draw(), signal);
  draw();
}
