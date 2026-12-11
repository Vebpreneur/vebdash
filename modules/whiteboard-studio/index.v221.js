/**
 * Whiteboard Studio 2.2.1 — Native Yuvomi/Vebdash Module Entrypoint
 *
 * Contract:
 *   async function renderInternal(container, context)
 *
 * Responsibilities:
 * - Loads version-specific scoped stylesheet (style.v221.css) to eliminate browser
 *   cache collisions during Vebdash upgrades.
 * - Preserves dynamic vertical workspace height synchronization inside host
 *   containers without overlapping host sidebars or causing page overflow.
 * - Orchestrates seamless switching between the multi-tab Canvas Editor (with
 *   Design/Interactive Mode, Split View, Live Widgets, and Global Content Search focus)
 *   and Whiteboard Hub (with Personal Widget Builder and Global Search).
 * - Cleans up all observers, listeners, and views on unmount / context.signal abort.
 */

import {
  getPreferences,
  loadTranslator,
  normalizeUserId,
  resolveLocaleCode,
} from './store.v221.js';
import { mountEditor } from './editor.v221.js';
import { mountHub } from './hub.v221.js';

const STYLE_VERSION = '2.2.1';

function ensureStylesheetLoaded() {
  if (typeof document === 'undefined') return;
  const selector = `link[data-wbs-style="${STYLE_VERSION}"]`;
  if (document.querySelector(selector)) return;

  // Remove any stale older stylesheet link if upgrading in-session
  document.querySelectorAll('link[data-wbs-style], link#wbs-module-stylesheet').forEach((oldLink) => {
    if (oldLink.getAttribute('data-wbs-style') !== STYLE_VERSION) {
      oldLink.remove();
    }
  });

  const href = new URL(`./style.v221.css?v=${STYLE_VERSION}`, import.meta.url).href;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.wbsStyle = STYLE_VERSION;
  document.head.appendChild(link);
}

/**
 * Computes the exact available workspace height inside the host container
 * without relying on `height: 100%` resolving inside an `height: auto` parent.
 */
function computeAvailableWorkspaceHeight(container, root) {
  if (typeof window === 'undefined' || !container) return 600;
  if (document.fullscreenElement === root) return null;

  const containerRect = container.getBoundingClientRect();
  const topOffset = Math.max(0, containerRect.top);
  const parent = container.parentElement;

  let bottomPad = 0;
  let parentBoundedHeight = null;

  if (parent && parent !== document.body && parent !== document.documentElement) {
    const parentStyle = window.getComputedStyle(parent);
    const parsedPadBottom = parseFloat(parentStyle.paddingBottom) || 0;
    bottomPad = Math.min(48, Math.max(0, parsedPadBottom));

    const parentRect = parent.getBoundingClientRect();
    const isBoundedParent =
      (parentStyle.overflowY === 'hidden' || parentStyle.overflowY === 'clip') &&
      parentRect.height >= 280 &&
      parentRect.bottom <= window.innerHeight + 6;

    if (isBoundedParent) {
      parentBoundedHeight = Math.floor(parentRect.bottom - topOffset - bottomPad);
    }
  }

  const viewportAvailable = Math.floor(window.innerHeight - topOffset - bottomPad);
  let targetHeight = viewportAvailable;
  if (parentBoundedHeight !== null && parentBoundedHeight >= 280) {
    targetHeight = Math.min(viewportAvailable, parentBoundedHeight);
  }

  return Math.max(360, targetHeight);
}

async function renderInternal(container, context = {}) {
  if (!container) return () => {};
  ensureStylesheetLoaded();

  const userId = normalizeUserId(context?.user);
  const hostLocale = context?.locale || context?.user?.locale || context?.query?.locale;
  let prefs = await getPreferences(userId);
  let t = await loadTranslator(resolveLocaleCode(hostLocale, prefs.language));

  if (context?.signal?.aborted) return () => {};

  container.innerHTML = '';

  const root = document.createElement('div');
  root.className = 'wbs-root';
  root.dataset.theme = prefs.theme || 'light';
  root.style.width = '100%';
  root.style.maxWidth = '100%';
  container.appendChild(root);

  let lastAppliedHeight = null;
  let heightRaf = 0;
  let destroyed = false;

  const applyWorkspaceHeight = () => {
    heightRaf = 0;
    if (destroyed || !root.isConnected) return;
    if (document.fullscreenElement === root) {
      if (lastAppliedHeight !== 'fullscreen') {
        root.style.height = '100%';
        root.style.maxHeight = 'none';
        lastAppliedHeight = 'fullscreen';
      }
      return;
    }

    const nextHeight = computeAvailableWorkspaceHeight(container, root);
    if (nextHeight !== null && nextHeight !== lastAppliedHeight) {
      root.style.height = `${nextHeight}px`;
      root.style.maxHeight = `${nextHeight}px`;
      lastAppliedHeight = nextHeight;
    }
  };

  const scheduleHeightSync = () => {
    if (destroyed || heightRaf) return;
    heightRaf = requestAnimationFrame(applyWorkspaceHeight);
  };

  applyWorkspaceHeight();
  requestAnimationFrame(applyWorkspaceHeight);

  const heightObserver = new ResizeObserver(() => {
    scheduleHeightSync();
  });
  heightObserver.observe(container);
  if (container.parentElement && container.parentElement !== document.body) {
    heightObserver.observe(container.parentElement);
  }

  window.addEventListener('resize', scheduleHeightSync);
  window.addEventListener('orientationchange', scheduleHeightSync);
  window.addEventListener('scroll', scheduleHeightSync, { passive: true });
  document.addEventListener('fullscreenchange', scheduleHeightSync);

  let activeView = null; // 'editor' | 'hub'
  let activeSection = 'home';
  let activeHandle = null;
  let lastActiveBoardId = context?.query?.board || prefs.lastBoardId || null;
  let viewNonce = 0;

  function unmountActiveView() {
    if (activeHandle && typeof activeHandle.cleanup === 'function') {
      try {
        activeHandle.cleanup();
      } catch {
        // ignore child cleanup errors
      }
    }
    activeHandle = null;
    root.innerHTML = '';
    root.classList.remove('has-panel-open', 'has-tabbar', 'is-focus-mode', 'is-presenting');
  }

  async function handlePrefsChanged(nextPrefs) {
    if (destroyed || !nextPrefs) return;
    prefs = nextPrefs;
    const nextLang = resolveLocaleCode(hostLocale, prefs.language);
    if (nextLang !== t.lang) {
      t = await loadTranslator(nextLang);
      if (destroyed) return;
      if (activeView === 'hub') {
        await openHubView(activeSection);
      } else {
        const currentBoardId = activeHandle?.getActiveBoard?.()?.id || lastActiveBoardId;
        await openEditorView({ boardId: currentBoardId });
      }
    }
  }

  async function openEditorView({ boardId = null, pendingInsertElements = null, focusElementId = null } = {}) {
    if (destroyed) return;
    const nonce = ++viewNonce;
    unmountActiveView();
    activeView = 'editor';
    root.dataset.view = 'editor';
    root.dataset.theme = prefs.theme || 'light';

    const handle = await mountEditor(root, {
      userId,
      initialBoardId: boardId || lastActiveBoardId,
      initialFocusElementId: focusElementId || null,
      t,
      prefs,
      onOpenHub: (section = 'home') => {
        const b = handle?.getActiveBoard?.();
        if (b?.id) lastActiveBoardId = b.id;
        openHubView(section);
      },
      onPrefsChanged: handlePrefsChanged,
    });

    if (destroyed || nonce !== viewNonce) {
      handle?.cleanup?.();
      return;
    }

    activeHandle = handle;
    const mountedBoard = handle?.getActiveBoard?.();
    if (mountedBoard?.id) lastActiveBoardId = mountedBoard.id;

    if (Array.isArray(pendingInsertElements) && pendingInsertElements.length) {
      handle.insertTemplateElements(pendingInsertElements);
    }

    scheduleHeightSync();
  }

  async function openHubView(section = 'home') {
    if (destroyed) return;
    const nonce = ++viewNonce;
    const currentBoard = activeHandle?.getActiveBoard?.();
    if (currentBoard?.id) lastActiveBoardId = currentBoard.id;

    unmountActiveView();
    activeView = 'hub';
    activeSection = section;
    root.dataset.view = 'hub';

    const hubTheme =
      prefs.hubTheme === 'light' || prefs.hubTheme === 'dark'
        ? prefs.hubTheme
        : prefs.theme || 'light';
    root.dataset.theme = hubTheme;

    const handle = await mountHub(root, {
      userId,
      t,
      prefs,
      initialSection: section,
      lastActiveBoardId,
      onOpenBoard: (boardId, opts = {}) => {
        if (boardId) lastActiveBoardId = boardId;
        openEditorView({ boardId, focusElementId: opts?.focusElementId || null });
      },
      onInsertIntoBoard: (instantiatedElements) => {
        openEditorView({
          boardId: lastActiveBoardId,
          pendingInsertElements: instantiatedElements,
        });
      },
      onPrefsChanged: handlePrefsChanged,
    });

    if (destroyed || nonce !== viewNonce) {
      handle?.cleanup?.();
      return;
    }

    activeHandle = handle;
    scheduleHeightSync();
  }

  const requestedView = context?.query?.view;
  if (requestedView === 'hub') {
    await openHubView(context?.query?.section || 'home');
  } else if (context?.query?.board) {
    await openEditorView({
      boardId: context.query.board,
      focusElementId: context?.query?.focus || null,
    });
  } else if (prefs.defaultOpenView === 'hub') {
    await openHubView('home');
  } else {
    await openEditorView({ boardId: lastActiveBoardId });
  }

  const teardown = () => {
    if (destroyed) return;
    destroyed = true;
    viewNonce++;
    if (heightRaf) cancelAnimationFrame(heightRaf);
    heightObserver.disconnect();
    window.removeEventListener('resize', scheduleHeightSync);
    window.removeEventListener('orientationchange', scheduleHeightSync);
    window.removeEventListener('scroll', scheduleHeightSync);
    document.removeEventListener('fullscreenchange', scheduleHeightSync);
    unmountActiveView();
    if (root.parentNode === container) {
      root.remove();
    }
  };

  if (context?.signal) {
    if (context.signal.aborted) {
      teardown();
    } else {
      context.signal.addEventListener('abort', teardown, { once: true });
    }
  }

  return teardown;
}

export async function render(container, context = {}) {
  try { return await renderInternal(container, context); }
  catch (error) {
    console.error('[Whiteboard Studio] Startup failed:', error);
    if (!container || context.signal?.aborted) return;
    const panel = document.createElement('div');
    panel.style.cssText = 'padding:24px;max-width:760px;margin:24px auto;color:inherit';
    const title = document.createElement('h2'); title.textContent = 'Whiteboard Studio — kunde inte starta / startup failed';
    const detail = document.createElement('p'); detail.textContent = String(error?.message || error);
    const retry = document.createElement('button'); retry.textContent = 'Ladda om / Reload'; retry.addEventListener('click', () => location.reload());
    panel.append(title, detail, retry); container.replaceChildren(panel);
  }
}
