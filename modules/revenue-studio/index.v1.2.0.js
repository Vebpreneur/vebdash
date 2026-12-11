/**
 * Revenue Studio — Native Vebdash / Yuvomi Module Entry Point (v1.1.0)
 * Renders exclusively inside the supplied host container with geometry-aware height sizing,
 * collapsible internal navigation, ResizeObserver, AbortSignal cleanup, and full SV/EN localization.
 */

import { el } from './core/utils.v1.2.0.js';
import { iconSvg } from './core/icons.v1.2.0.js';
import { loadLocale, t } from './core/i18n.v1.2.0.js';
import { RevenueStudioStore } from './store.v1.2.0.js';
import { renderOverviewView, renderTemplatesView, renderMyComponentsView } from './views/overview.v1.2.0.js';
import { renderStudioView } from './editor/studio.v1.2.0.js';
import {
  renderPartnersView,
  renderProductsView,
  renderOffersView,
  renderLinksView,
  renderCollectionsView,
} from './views/registries.v1.2.0.js';
import { renderCampaignsView, renderWebsitesView, renderPlacementsView } from './views/campaigns.v1.2.0.js';
import { renderMediaView, renderBrandPresetsView } from './views/media-brands.v1.2.0.js';
import { renderPerformanceView } from './views/performance.v1.2.0.js';
import { renderExportCenterView } from './views/export-center.v1.2.0.js';
import { renderArchiveView, renderSettingsView } from './views/archive-settings.v1.2.0.js';

const NAV_GROUPS = [
  {
    key: 'navGroups.workspace',
    items: [
      { id: 'overview', icon: 'layout-dashboard', labelKey: 'nav.overview' },
      { id: 'studio', icon: 'layers', labelKey: 'nav.studio' },
      { id: 'templates', icon: 'grid', labelKey: 'nav.templates' },
      { id: 'components', icon: 'box', labelKey: 'nav.components' },
    ],
  },
  {
    key: 'navGroups.commercial',
    items: [
      { id: 'partners', icon: 'handshake', labelKey: 'nav.partners' },
      { id: 'products', icon: 'package', labelKey: 'nav.products' },
      { id: 'offers', icon: 'tag', labelKey: 'nav.offers' },
      { id: 'links', icon: 'link', labelKey: 'nav.links' },
      { id: 'collections', icon: 'folder', labelKey: 'nav.collections' },
    ],
  },
  {
    key: 'navGroups.distribution',
    items: [
      { id: 'campaigns', icon: 'megaphone', labelKey: 'nav.campaigns' },
      { id: 'websites', icon: 'globe', labelKey: 'nav.websites' },
      { id: 'placements', icon: 'map-pin', labelKey: 'nav.placements' },
    ],
  },
  {
    key: 'navGroups.assets',
    items: [
      { id: 'media', icon: 'image', labelKey: 'nav.media' },
      { id: 'brands', icon: 'palette', labelKey: 'nav.brands' },
    ],
  },
  {
    key: 'navGroups.operations',
    items: [
      { id: 'performance', icon: 'bar-chart', labelKey: 'nav.performance' },
      { id: 'export', icon: 'download', labelKey: 'nav.export' },
      { id: 'archive', icon: 'archive', labelKey: 'nav.archive' },
      { id: 'settings', icon: 'settings', labelKey: 'nav.settings' },
    ],
  },
];

async function detectInitialLocale(context, savedSettings) {
  if (context?.locale) return context.locale;
  if (savedSettings?.locale) return savedSettings.locale;
  try {
    const htmlLang = document.documentElement.lang;
    if (htmlLang) return htmlLang.toLowerCase().startsWith('sv') ? 'sv' : 'en';
  } catch (_) { /* ignore */ }
  return 'sv';
}

export async function render(container, context = {}) {
  if (!container) return;
  const signal = context?.signal;
  const userId = context?.user?.id || context?.user?.email || context?.userId || 'local';

  const store = new RevenueStudioStore(userId);
  await store.init();
  if (signal?.aborted) return;

  const settings = await store.getSettings();
  const initialLocale = await detectInitialLocale(context, settings);
  await loadLocale('en'); // ensure fallback loaded
  await loadLocale(initialLocale);
  if (signal?.aborted) return;

  const app = {
    store,
    context,
    activeRoute: context?.initialRoute || 'overview',
    sidebarCollapsed: Boolean(settings.sidebarCollapsed),
    mobileNavOpen: false,
    activeComponent: null,
    activeComponentIsUnsaved: false,
    exportComponentId: null,
    templateInitialCategory: null,
    navigate: null,
    rerenderAll: null,
  };

  container.innerHTML = '';
  const root = el('div', { className: 'rs-root' });
  const sidebar = el('nav', { className: 'rs-nav', 'aria-label': 'Revenue Studio navigation' });
  const main = el('main', { className: 'rs-main' });
  root.append(sidebar, main);
  container.appendChild(root);

  // Host theme detection & sync (light / dark)
  const syncTheme = () => {
    const docEl = document.documentElement;
    const isDark = docEl.classList.contains('dark')
      || docEl.getAttribute('data-theme') === 'dark'
      || document.body?.classList.contains('dark')
      || context?.theme === 'dark';
    root.classList.toggle('rs-dark', Boolean(isDark));
  };
  syncTheme();

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

  // Dynamic workspace height calculation using actual host container geometry (never uses 100vw)
  const syncGeometry = () => {
    if (!root.isConnected) return;
    const rect = container.getBoundingClientRect();
    const availableHeight = Math.max(540, Math.floor(window.innerHeight - Math.max(0, rect.top)));
    root.style.height = `${availableHeight}px`;
    root.classList.toggle('is-narrow', rect.width < 960);
  };
  syncGeometry();

  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncGeometry) : null;
  if (resizeObserver) resizeObserver.observe(container);
  window.addEventListener('resize', syncGeometry, { signal });

  const cleanup = () => {
    themeObserver.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
  };
  if (signal) {
    signal.addEventListener('abort', cleanup, { once: true });
  }

  function renderSidebar() {
    sidebar.innerHTML = '';
    root.classList.toggle('is-sidebar-collapsed', app.sidebarCollapsed);

    const head = el('div', { className: 'rs-nav-head' }, [
      el('div', { className: 'rs-brand-lockup' }, [
        el('span', { className: 'rs-brand-icon', html: iconSvg('chart-combined', 17) }),
        !app.sidebarCollapsed ? el('span', { className: 'rs-brand-name', text: t('appTitle') }) : null,
      ]),
      el('button', {
        type: 'button',
        className: 'rs-btn-icon',
        title: app.sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation',
        'aria-label': app.sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation',
        html: iconSvg(app.sidebarCollapsed ? 'chevron-right' : 'chevron-left', 15),
        onClick: async () => {
          app.sidebarCollapsed = !app.sidebarCollapsed;
          await store.saveSettings({ sidebarCollapsed: app.sidebarCollapsed });
          renderSidebar();
        },
      }),
    ]);

    const scroll = el('div', { className: 'rs-nav-scroll' });
    NAV_GROUPS.forEach((group) => {
      if (!app.sidebarCollapsed) {
        scroll.appendChild(el('div', { className: 'rs-nav-group-label', text: t(group.key) }));
      }
      group.items.forEach((item) => {
        const isActive = app.activeRoute === item.id;
        scroll.appendChild(el('button', {
          type: 'button',
          className: `rs-nav-item${isActive ? ' is-active' : ''}`,
          title: t(item.labelKey),
          onClick: () => app.navigate(item.id),
        }, [
          el('span', { className: 'rs-nav-ico', html: iconSvg(item.icon, 16) }),
          !app.sidebarCollapsed ? el('span', { className: 'rs-nav-txt', text: t(item.labelKey) }) : null,
        ]));
      });
    });

    sidebar.append(head, scroll);
  }

  async function renderActiveView() {
    if (signal?.aborted) return;
    main.innerHTML = '';
    main.scrollTop = 0;
    const route = app.activeRoute;
    try {
      if (route === 'overview') await renderOverviewView(main, app);
      else if (route === 'studio') await renderStudioView(main, app);
      else if (route === 'templates') await renderTemplatesView(main, app);
      else if (route === 'components') await renderMyComponentsView(main, app);
      else if (route === 'partners') await renderPartnersView(main, app);
      else if (route === 'products') await renderProductsView(main, app);
      else if (route === 'offers') await renderOffersView(main, app);
      else if (route === 'links') await renderLinksView(main, app);
      else if (route === 'collections') await renderCollectionsView(main, app);
      else if (route === 'campaigns') await renderCampaignsView(main, app);
      else if (route === 'websites') await renderWebsitesView(main, app);
      else if (route === 'placements') await renderPlacementsView(main, app);
      else if (route === 'media') await renderMediaView(main, app);
      else if (route === 'brands') await renderBrandPresetsView(main, app);
      else if (route === 'performance') await renderPerformanceView(main, app);
      else if (route === 'export') await renderExportCenterView(main, app);
      else if (route === 'archive') await renderArchiveView(main, app);
      else if (route === 'settings') await renderSettingsView(main, app);
      else await renderOverviewView(main, app);
    } catch (err) {
      main.appendChild(el('div', { className: 'rs-empty-box', style: { margin: '24px' } }, [
        el('p', { text: `Unable to render view "${route}": ${err?.message || 'Unexpected error'}` }),
      ]));
    }
  }

  app.navigate = async (routeId) => {
    app.activeRoute = routeId;
    renderSidebar();
    await renderActiveView();
  };

  app.rerenderAll = async () => {
    renderSidebar();
    await renderActiveView();
  };

  renderSidebar();
  await renderActiveView();

  return { destroy: cleanup };
}
