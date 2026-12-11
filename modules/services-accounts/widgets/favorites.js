import {
  createIcon,
  el,
  ensureWidgetStyles,
  getFavorites,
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
    const favorites = getFavorites(state);

    const root = el('div', { className: 'sa-w' });

    if (favorites.length === 0) {
      root.appendChild(
        el('div', {
          className: 'sa-w-empty',
          textContent: tr('widgets.favorites.empty', 'No favorite services pinned yet.'),
        })
      );
      container.replaceChildren(root);
      return;
    }

    const list = el('ul', { className: 'sa-w-list' });
    const visible = favorites.slice(0, maxItems);

    for (const item of visible) {
      const subText = item.meta ? `${item.subtitle} · ${item.meta}` : item.subtitle;
      const rightNode = item.url
        ? el(
            'a',
            {
              className: 'sa-w-link',
              href: item.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              title: item.url,
            },
            tr('widgets.favorites.open', 'Open'),
            createIcon('external', 11)
          )
        : null;

      list.appendChild(
        el(
          'li',
          { className: 'sa-w-row' },
          el(
            'div',
            { className: 'sa-w-main' },
            el('span', { className: 'sa-w-mono', textContent: item.monogram }),
            el(
              'div',
              { className: 'sa-w-text' },
              el('span', { className: 'sa-w-title', textContent: item.name }),
              el('span', { className: 'sa-w-sub', textContent: subText })
            )
          ),
          rightNode
        )
      );
    }

    root.appendChild(list);

    if (favorites.length > visible.length) {
      root.appendChild(
        el('div', {
          className: 'sa-w-foot',
          textContent: tr('widgets.favorites.more', `+${favorites.length - visible.length} more`, {
            count: favorites.length - visible.length,
          }),
        })
      );
    }

    container.replaceChildren(root);
  }

  subscribeStore(user, () => draw(), signal);
  draw();
}
