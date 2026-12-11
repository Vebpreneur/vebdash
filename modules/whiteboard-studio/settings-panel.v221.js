/**
 * Whiteboard Studio 2.0 — Shared Settings Panel
 * Used by both Whiteboard Hub > Settings and Vebdash native settings.js entrypoint.
 * 5 structured sections: General, Appearance, Drawing, Storage & Backup, Keyboard Shortcuts.
 */

import {
  DEFAULT_PREFS,
  DEFAULT_SHORTCUTS,
  analyzeImportConflicts,
  applyImportPayload,
  clearArchivedBoards,
  emptyTrash,
  exportFullLibraryBackup,
  getPreferences,
  getStorageStats,
  listWorkspaces,
  savePreferences,
  validateImportPayload,
} from './store.v221.js';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function renderSettingsPanel(targetEl, { userId, t, onPrefsUpdated = () => {}, onDataChanged = () => {}, embedded = false } = {}) {
  let prefs = await getPreferences(userId);
  let stats = await getStorageStats(userId);
  let workspaces = await listWorkspaces(userId);
  let activeTab = 'general';

  const statusLine = el('div', { className: 'wbs-settings-status', role: 'status', 'aria-live': 'polite' });
  const importInput = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  const conflictArea = el('div', { className: 'wbs-conflict-box', hidden: true });

  const root = el('div', {
    className: embedded ? 'wbs-settings-embedded' : 'wbs-settings-root',
    dataset: { theme: prefs.theme === 'dark' ? 'dark' : 'light' },
  });

  const setStatus = (msg) => {
    statusLine.textContent = msg;
    setTimeout(() => {
      if (statusLine.textContent === msg) statusLine.textContent = '';
    }, 3200);
  };

  const updatePref = async (patch) => {
    prefs = await savePreferences(userId, patch);
    if (patch.theme && !embedded) {
      root.dataset.theme = patch.theme === 'dark' ? 'dark' : 'light';
    }
    setStatus(t('toasts.settingsSaved'));
    onPrefsUpdated(prefs);
  };

  const mkRow = (label, desc, control) =>
    el('div', { className: 'wbs-settings-row' }, [
      el('div', { className: 'wbs-settings-row-info' }, [
        el('div', { className: 'wbs-settings-row-label', text: label }),
        desc ? el('div', { className: 'wbs-settings-row-desc', text: desc }) : null,
      ]),
      control,
    ]);

  const mkSwitch = (checked, onToggle) => {
    const btn = el('button', {
      type: 'button',
      className: `wbs-switch${checked ? ' is-on' : ''}`,
      'aria-pressed': String(checked),
      onClick: () => {
        const next = !btn.classList.contains('is-on');
        btn.classList.toggle('is-on', next);
        btn.setAttribute('aria-pressed', String(next));
        onToggle(next);
      },
    });
    return btn;
  };

  const mkSelect = (options, currentValue, onChange) =>
    el(
      'select',
      {
        className: 'wbs-select',
        onChange: (e) => onChange(e.target.value),
      },
      options.map(([val, lbl]) => el('option', { value: val, text: lbl, selected: String(currentValue ?? '') === String(val) }))
    );

  // Import handler with validation & duplicate conflict resolution
  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const check = validateImportPayload(parsed);
      if (!check.valid) {
        setStatus(check.error || t('toasts.importError'));
        return;
      }
      const conflicts = await analyzeImportConflicts(userId, parsed);
      const executeImport = async (mode) => {
        conflictArea.hidden = true;
        conflictArea.innerHTML = '';
        const res = await applyImportPayload(userId, parsed, { conflictMode: mode });
        stats = await getStorageStats(userId);
        workspaces = await listWorkspaces(userId);
        setStatus(t('backup.importSummary', { boards: res.boards, templates: res.personalTemplates }));
        onDataChanged();
        renderContent();
      };

      if (conflicts.hasDuplicates) {
        conflictArea.innerHTML = '';
        conflictArea.hidden = false;
        conflictArea.append(
          el('strong', { text: t('backup.duplicatesFoundTitle') }),
          el('p', {
            text: t('backup.duplicatesFoundDesc', {
              boards: conflicts.duplicateBoards,
              workspaces: conflicts.duplicateWorkspaces,
              templates: conflicts.duplicateTemplates,
            }),
          }),
          el('div', { className: 'wbs-settings-actions', style: 'padding:8px 0 0;' }, [
            el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-primary', text: t('backup.modeDuplicate'), onClick: () => executeImport('duplicate') }),
            el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline', text: t('backup.modeSkip'), onClick: () => executeImport('skip') }),
            el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm wbs-btn-outline wbs-btn-danger', text: t('backup.modeOverwrite'), onClick: () => executeImport('overwrite') }),
            el('button', { type: 'button', className: 'wbs-btn wbs-btn-sm', text: t('actions.cancel'), onClick: () => { conflictArea.hidden = true; } }),
          ])
        );
      } else {
        await executeImport('duplicate');
      }
    } catch {
      setStatus(t('toasts.importError'));
    }
  });

  const tabs = [
    ['general', t('settings.tabs.general')],
    ['appearance', t('settings.tabs.appearance')],
    ['drawing', t('settings.tabs.drawing')],
    ['storage', t('settings.tabs.storage')],
    ['shortcuts', t('settings.tabs.shortcuts')],
  ];

  const tabBar = el('div', { className: 'wbs-settings-tabs' });
  const bodyHost = el('div', { className: 'wbs-settings-body' });

  function renderTabs() {
    tabBar.innerHTML = '';
    for (const [id, lbl] of tabs) {
      tabBar.appendChild(
        el('button', {
          type: 'button',
          className: `wbs-tab-btn${activeTab === id ? ' is-active' : ''}`,
          text: lbl,
          onClick: () => {
            activeTab = id;
            renderTabs();
            renderContent();
          },
        })
      );
    }
  }

  function renderContent() {
    bodyHost.innerHTML = '';

    if (activeTab === 'general') {
      const wsOptions = [['', t('hub.none')], ...workspaces.filter((w) => !w.archived).map((w) => [w.id, w.name])];
      const namingIn = el('input', {
        type: 'text',
        className: 'wbs-input',
        style: 'max-width:210px;',
        value: prefs.defaultBoardNaming || 'Untitled Board',
        onChange: (e) => updatePref({ defaultBoardNaming: e.target.value.trim() || 'Untitled Board' }),
      });

      bodyHost.appendChild(
        el('section', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-settings-card-head', text: t('settings.tabs.general') }),
          el('div', { className: 'wbs-settings-notice' }, [
            el('strong', { text: t('settings.scopeTitle') }),
            el('span', { text: t('settings.scopeDesc') }),
          ]),
          mkRow(
            t('settings.language'),
            t('settings.languageDesc'),
            mkSelect(
              [
                ['auto', t('settings.languageAuto')],
                ['en', 'English'],
                ['sv', 'Svenska'],
              ],
              prefs.language,
              (val) => updatePref({ language: val })
            )
          ),
          mkRow(
            t('settings.defaultOpenView'),
            t('settings.defaultOpenViewDesc'),
            mkSelect(
              [
                ['editor', t('settings.openEditor')],
                ['hub', t('settings.openHub')],
              ],
              prefs.defaultOpenView,
              (val) => updatePref({ defaultOpenView: val })
            )
          ),
          mkRow(
            t('settings.defaultWorkspace'),
            t('settings.defaultWorkspaceDesc'),
            mkSelect(wsOptions, prefs.defaultWorkspaceId || '', (val) => updatePref({ defaultWorkspaceId: val || null }))
          ),
          mkRow(t('settings.defaultBoardNaming'), t('settings.defaultBoardNamingDesc'), namingIn),
          mkRow(
            t('settings.preferredBoardDisplay'),
            t('settings.preferredBoardDisplayDesc'),
            mkSelect(
              [
                ['grid', t('hub.viewGrid')],
                ['list', t('hub.viewList')],
                ['compact', t('hub.viewCompact')],
              ],
              prefs.preferredBoardDisplay,
              (val) => updatePref({ preferredBoardDisplay: val })
            )
          ),
          mkRow(
            t('settings.preferredInteractionMode'),
            t('settings.preferredInteractionModeDesc'),
            mkSelect(
              [
                ['design', t('interaction.design')],
                ['interactive', t('interaction.interactive')],
              ],
              prefs.preferredInteractionMode || 'design',
              (val) => updatePref({ preferredInteractionMode: val })
            )
          ),
        ])
      );
    } else if (activeTab === 'appearance') {
      bodyHost.appendChild(
        el('section', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-settings-card-head', text: t('settings.tabs.appearance') }),
          mkRow(
            t('settings.canvasTheme'),
            t('settings.canvasThemeDesc'),
            mkSelect(
              [
                ['light', t('properties.light')],
                ['dark', t('properties.dark')],
              ],
              prefs.theme,
              (val) => updatePref({ theme: val })
            )
          ),
          mkRow(
            t('settings.hubTheme'),
            t('settings.hubThemeDesc'),
            mkSelect(
              [
                ['auto', t('settings.hubThemeAuto')],
                ['light', t('properties.light')],
                ['dark', t('properties.dark')],
              ],
              prefs.hubTheme || 'auto',
              (val) => updatePref({ hubTheme: val })
            )
          ),
          mkRow(
            t('settings.canvasPattern'),
            t('settings.canvasPatternDesc'),
            mkSelect(
              [
                ['dots', t('properties.patternDots')],
                ['grid', t('properties.patternGrid')],
                ['plain', t('properties.patternPlain')],
              ],
              prefs.background,
              (val) => updatePref({ background: val })
            )
          ),
          mkRow(
            t('settings.gridSize'),
            t('settings.gridSizeDesc'),
            mkSelect(
              [
                [16, '16px'],
                [20, '20px'],
                [24, '24px'],
                [32, '32px'],
                [48, '48px'],
              ],
              prefs.gridSize,
              (val) => updatePref({ gridSize: Number(val) })
            )
          ),
          mkRow(
            t('settings.showPropertiesPanel'),
            t('settings.showPropertiesPanelDesc'),
            mkSwitch(prefs.showPropertiesPanel !== false, (v) => updatePref({ showPropertiesPanel: v }))
          ),
          mkRow(
            t('settings.showContextualToolbar'),
            t('settings.showContextualToolbarDesc'),
            mkSwitch(prefs.showContextualToolbar !== false, (v) => updatePref({ showContextualToolbar: v }))
          ),
          mkRow(
            t('settings.showMinimap'),
            t('settings.showMinimapDesc'),
            mkSwitch(prefs.showMinimap !== false, (v) => updatePref({ showMinimap: v }))
          ),
          mkRow(
            t('settings.showTabBar'),
            t('settings.showTabBarDesc'),
            mkSwitch(prefs.showTabBar !== false, (v) => updatePref({ showTabBar: v }))
          ),
          mkRow(
            t('settings.panelWidth'),
            t('settings.panelWidthDesc'),
            mkSelect(
              [
                [240, '240px'],
                [280, '280px'],
                [320, '320px'],
                [380, '380px'],
              ],
              prefs.panelWidth || 280,
              (val) => updatePref({ panelWidth: Number(val) })
            )
          ),
        ])
      );
    } else if (activeTab === 'drawing') {
      const penColorIn = el('input', {
        type: 'color',
        className: 'wbs-color-picker',
        value: prefs.defaultPenColor || '#171717',
        onChange: (e) => updatePref({ defaultPenColor: e.target.value }),
      });
      const fillColorIn = el('input', {
        type: 'color',
        className: 'wbs-color-picker',
        value: prefs.defaultFillColor || '#ffffff',
        onChange: (e) => updatePref({ defaultFillColor: e.target.value }),
      });

      bodyHost.appendChild(
        el('section', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-settings-card-head', text: t('settings.tabs.drawing') }),
          mkRow(t('settings.defaultPenColor'), t('settings.defaultPenColorDesc'), penColorIn),
          mkRow(t('settings.defaultFillColor'), t('settings.defaultFillColorDesc'), fillColorIn),
          mkRow(
            t('settings.defaultStrokeWidth'),
            t('settings.defaultStrokeWidthDesc'),
            mkSelect(
              [
                [1, '1px'],
                [2, '2px'],
                [3, '3px'],
                [4, '4px'],
                [6, '6px'],
              ],
              prefs.defaultStrokeWidth,
              (val) => updatePref({ defaultStrokeWidth: Number(val) })
            )
          ),
          mkRow(
            t('settings.defaultFont'),
            t('settings.defaultFontDesc'),
            mkSelect(
              [
                ['sans', 'Sans'],
                ['serif', 'Serif'],
                ['mono', 'Mono'],
                ['hand', 'Hand'],
              ],
              prefs.defaultFont,
              (val) => updatePref({ defaultFont: val })
            )
          ),
          mkRow(
            t('settings.snapToGrid'),
            t('settings.snapToGridDesc'),
            mkSwitch(Boolean(prefs.snapToGrid), (v) => updatePref({ snapToGrid: v }))
          ),
          mkRow(
            t('settings.smartGuides'),
            t('settings.smartGuidesDesc'),
            mkSwitch(prefs.smartGuides !== false, (v) => updatePref({ smartGuides: v }))
          ),
          mkRow(
            t('settings.snapshotRetention'),
            t('settings.snapshotRetentionDesc'),
            mkSelect(
              [
                [5, '5'],
                [10, '10'],
                [15, '15'],
                [25, '25'],
                [50, '50'],
              ],
              prefs.snapshotRetention || 15,
              (val) => updatePref({ snapshotRetention: Number(val) })
            )
          ),
        ])
      );
    } else if (activeTab === 'storage') {
      const statsGrid = el('div', { className: 'wbs-stats-grid' }, [
        el('div', { className: 'wbs-stat-cell' }, [
          el('div', { className: 'wbs-stat-value', text: String(stats.activeBoards) }),
          el('div', { className: 'wbs-stat-label', text: t('settings.statsBoards') }),
        ]),
        el('div', { className: 'wbs-stat-cell' }, [
          el('div', { className: 'wbs-stat-value', text: String(stats.personalTemplateCount) }),
          el('div', { className: 'wbs-stat-label', text: t('hub.nav.myTemplates') }),
        ]),
        el('div', { className: 'wbs-stat-cell' }, [
          el('div', { className: 'wbs-stat-value', text: String(stats.assetCount + stats.customAssetCount) }),
          el('div', { className: 'wbs-stat-label', text: t('settings.statsAssets') }),
        ]),
        el('div', { className: 'wbs-stat-cell' }, [
          el('div', { className: 'wbs-stat-value', text: formatBytes(stats.estimatedBytes) }),
          el('div', { className: 'wbs-stat-label', text: t('settings.statsSize') }),
        ]),
      ]);

      bodyHost.appendChild(
        el('section', { className: 'wbs-settings-card' }, [
          el('div', { className: 'wbs-settings-card-head', text: t('settings.storageSection') }),
          el('div', { className: 'wbs-settings-notice' }, [
            el('strong', { text: t('settings.storageNoticeTitle') }),
            el('span', { text: t('settings.storageNoticeBody', { userId }) }),
          ]),
          statsGrid,
          el('div', { className: 'wbs-settings-actions' }, [
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-primary',
              text: t('backup.exportFull'),
              onClick: async () => {
                const bundle = await exportFullLibraryBackup(userId);
                downloadJson(bundle, `whiteboard-studio-backup-${new Date().toISOString().slice(0, 10)}.json`);
                setStatus(t('settings.backupExported'));
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline',
              text: t('backup.importFull'),
              onClick: () => {
                importInput.value = '';
                importInput.click();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline',
              text: t('settings.clearArchived'),
              onClick: async () => {
                const removed = await clearArchivedBoards(userId);
                stats = await getStorageStats(userId);
                setStatus(removed > 0 ? t('settings.archivedCleared') : t('settings.noArchivedToClear'));
                onDataChanged();
                renderContent();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline wbs-btn-danger',
              text: t('hub.emptyTrash'),
              onClick: async () => {
                const n = await emptyTrash(userId);
                stats = await getStorageStats(userId);
                setStatus(n > 0 ? t('toasts.trashEmptied') : t('hub.trashEmpty'));
                onDataChanged();
                renderContent();
              },
            }),
            el('button', {
              type: 'button',
              className: 'wbs-btn wbs-btn-outline',
              text: t('settings.resetDefaults'),
              onClick: async () => {
                prefs = await savePreferences(userId, { ...DEFAULT_PREFS, lastBoardId: prefs.lastBoardId });
                setStatus(t('settings.defaultsReset'));
                onPrefsUpdated(prefs);
                renderContent();
              },
            }),
          ]),
          conflictArea,
        ])
      );
    } else if (activeTab === 'shortcuts') {
      const sc = { ...DEFAULT_SHORTCUTS, ...(prefs.shortcuts || {}) };
      const card = el('section', { className: 'wbs-settings-card' }, [
        el('div', { className: 'wbs-settings-card-head wbs-flex-between' }, [
          el('span', { text: t('settings.tabs.shortcuts') }),
          el('button', {
            type: 'button',
            className: 'wbs-btn wbs-btn-sm wbs-btn-outline',
            text: t('settings.restoreShortcuts'),
            onClick: async () => {
              await updatePref({ shortcuts: { ...DEFAULT_SHORTCUTS } });
              renderContent();
            },
          }),
        ]),
      ]);

      for (const toolId of Object.keys(DEFAULT_SHORTCUTS)) {
        const keyInput = el('input', {
          type: 'text',
          className: 'wbs-input wbs-kbd-input',
          maxlength: 1,
          value: String(sc[toolId] || '').toUpperCase(),
          'aria-label': t(`shortcuts.items.${toolId}`),
          onKeydown: (e) => {
            e.stopPropagation();
            if (e.key.length === 1 && /^[a-zA-Z0-9]$/.test(e.key)) {
              e.preventDefault();
              const nextChar = e.key.toLowerCase();
              const conflictTool = Object.entries(sc).find(([id, k]) => id !== toolId && k === nextChar);
              if (conflictTool) {
                setStatus(t('settings.shortcutConflict', { key: nextChar.toUpperCase() }));
                return;
              }
              sc[toolId] = nextChar;
              keyInput.value = nextChar.toUpperCase();
              updatePref({ shortcuts: { ...sc } });
            }
          },
        });
        card.appendChild(mkRow(t(`shortcuts.items.${toolId}`), '', keyInput));
      }
      bodyHost.appendChild(card);
    }
  }

  root.append(
    !embedded
      ? el('div', { className: 'wbs-settings-head' }, [
          el('h2', { text: t('settings.title') }),
          el('p', { text: t('settings.subtitle') }),
        ])
      : null,
    tabBar,
    bodyHost,
    statusLine,
    importInput
  );

  renderTabs();
  renderContent();

  targetEl.innerHTML = '';
  targetEl.appendChild(root);

  return {
    refresh: async () => {
      prefs = await getPreferences(userId);
      stats = await getStorageStats(userId);
      workspaces = await listWorkspaces(userId);
      renderContent();
    },
  };
}
