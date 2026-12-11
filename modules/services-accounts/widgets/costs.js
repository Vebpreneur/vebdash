import {
  el,
  ensureWidgetStyles,
  formatCurrencyAmount,
  getCostsByCurrency,
  loadState,
  subscribeStore,
  tr,
} from '../store.js';

export async function renderWidget(container, { size, options, user } = {}) {
  ensureWidgetStyles();
  const signal = options?.signal;
  const isCompact = String(size || '2x2').toLowerCase().endsWith('x1');

  function draw() {
    if (signal?.aborted) return;
    const state = loadState(user);
    const groups = getCostsByCurrency(state);

    const root = el('div', { className: 'sa-w' });

    if (groups.length === 0) {
      root.appendChild(
        el('div', {
          className: 'sa-w-empty',
          textContent: tr('widgets.costs.empty', 'No active recurring costs.'),
        })
      );
      container.replaceChildren(root);
      return;
    }

    for (const group of groups) {
      root.appendChild(
        el(
          'div',
          { className: 'sa-w-currency-group' },
          el(
            'div',
            { className: 'sa-w-currency-top' },
            el('span', {
              className: 'sa-w-currency-amount',
              textContent: formatCurrencyAmount(group.monthlyTotal, group.currency),
            }),
            el('span', {
              className: 'sa-w-currency-code',
              textContent: `${group.currency} · ${tr('widgets.costs.monthly', 'per month')}`,
            })
          ),
          el('div', {
            className: 'sa-w-currency-meta',
            textContent: `${tr(
              'widgets.costs.yearly',
              `${formatCurrencyAmount(group.yearlyTotal, group.currency)} / yr`,
              { amount: formatCurrencyAmount(group.yearlyTotal, group.currency) }
            )} · ${tr('widgets.costs.paidCount', `${group.accountCount} paid`, {
              count: group.accountCount,
            })}`,
          })
        )
      );
    }

    if (!isCompact) {
      const topItems = groups
        .flatMap((g) => g.items.map((item) => ({ ...item, currency: g.currency })))
        .slice(0, 3);

      if (topItems.length > 0) {
        root.appendChild(
          el('div', {
            className: 'sa-w-section-label',
            textContent: tr('widgets.costs.topItems', 'Largest recurring items'),
          })
        );
        const list = el('ul', { className: 'sa-w-list' });
        for (const entry of topItems) {
          list.appendChild(
            el(
              'li',
              { className: 'sa-w-row' },
              el(
                'div',
                { className: 'sa-w-text' },
                el('span', { className: 'sa-w-title', textContent: entry.service.name }),
                el('span', {
                  className: 'sa-w-sub',
                  textContent: entry.account.planName
                    ? `${entry.account.label} · ${entry.account.planName}`
                    : entry.account.label,
                })
              ),
              el('span', {
                className: 'sa-w-num',
                textContent: formatCurrencyAmount(entry.monthly, entry.currency),
              })
            )
          );
        }
        root.appendChild(list);
      }
    }

    container.replaceChildren(root);
  }

  subscribeStore(user, () => draw(), signal);
  draw();
}
