(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../i18n/index.js'),
      require('../engine/practice.js'),
      require('../data/tracks.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, i18n, practiceMod, tracksMod) {
  'use strict';

  function renderMetricPill(label, value, kind) {
    const isDanger = value <= 30;
    return dom.el(
      'div',
      { className: `metric-pill${isDanger ? ' danger' : ''}` },
      dom.el(
        'div',
        { className: 'metric-row' },
        dom.el('span', { className: 'metric-label' }, label),
        dom.el('span', { className: 'metric-val' }, `${value}%`)
      ),
      dom.el(
        'div',
        { className: 'metric-bar' },
        dom.el('div', {
          className: `metric-fill ${isDanger ? 'critical' : kind}`,
          style: `width: ${value}%`
        })
      )
    );
  }

  function renderHud(container, state, totalTickets, lang, handlers) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const clearedCount = Object.keys(state.completed || {}).length;
    const totalModules = tracksMod && Array.isArray(tracksMod.ALL_MODULES) ? tracksMod.ALL_MODULES.length : 0;
    const snowball = practiceMod && typeof practiceMod.computeSnowball === 'function'
      ? practiceMod.computeSnowball(state, lang)
      : { multiplier: 1, streakDays: 0, modulesCleared: 0 };

    const fileInput = dom.el('input', {
      type: 'file',
      accept: 'application/json,.json',
      style: 'display:none',
      onChange: (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) handlers.onImportFile(file);
        e.target.value = '';
      }
    });

    const langSelect = dom.el(
      'select',
      {
        className: 'lang-select',
        'aria-label': tr('langLabel'),
        onChange: (e) => handlers.onChangeLang(e.target.value)
      },
      i18n.LANGUAGES.map((l) =>
        dom.el('option', { value: l.id, selected: l.id === lang }, l.label)
      )
    );
    langSelect.value = lang;

    // 外觀主題選單：主題清單與目前主題由 src/ui/theme.js 提供（在 Node 測試環境可能不存在）
    const themeApi = handlers.theme || null;
    const themeSelect = themeApi && Array.isArray(themeApi.THEMES)
      ? dom.el(
          'select',
          {
            className: 'lang-select theme-select',
            'aria-label': tr('themeLabel'),
            title: tr('themeLabel'),
            onChange: (e) => handlers.onChangeTheme(e.target.value)
          },
          themeApi.THEMES.map((th) =>
            dom.el('option', { value: th.id, selected: th.id === themeApi.current }, `🎨 ${tr(th.labelKey)}`)
          )
        )
      : null;
    if (themeSelect) themeSelect.value = themeApi.current;

    const inner = dom.el(
      'div',
      { className: 'hud-inner' },
      dom.el(
        'div',
        {
          className: 'brand-group',
          role: 'button',
          tabindex: '0',
          onClick: () => handlers.onNavigate('board'),
          onKeydown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') handlers.onNavigate('board');
          }
        },
        dom.el('div', { className: 'brand-badge' }, 'CI3'),
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'brand-title' }, tr('brandTitle')),
          dom.el('div', { className: 'brand-sub' }, tr('brandSub'))
        )
      ),
      dom.el(
        'div',
        { className: 'hud-metrics' },
        dom.el(
          'div',
          { className: 'snowball-pill', title: tr('snowballTooltip') },
          dom.el('span', { className: 'snowball-pill-val' }, `❄️ x${snowball.multiplier.toFixed(2)}`),
          dom.el('span', { className: 'snowball-pill-meta' }, `🔥 ${snowball.streakDays}d`)
        ),
        renderMetricPill(tr('metricSla'), state.metrics.sla, 'sla'),
        renderMetricPill(tr('metricBudget'), state.metrics.budget, 'budget'),
        renderMetricPill(tr('metricSecurity'), state.metrics.security, 'security')
      ),
      dom.el(
        'div',
        { className: 'hud-actions' },
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'board' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('board')
          },
          tr('navHub')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'cs' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('cs')
          },
          tr('navCs')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'ai' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('ai')
          },
          tr('navAi')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'rpg' || state.activeView === 'incident' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('rpg')
          },
          tr('navRpg')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'radar' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('radar')
          },
          tr('navRadar')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'blueprints' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('blueprints')
          },
          tr('navBlueprints', { cleared: clearedCount + snowball.modulesCleared, total: totalTickets + totalModules })
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm',
            title: tr('modeToggleTitle'),
            onClick: () => handlers.onToggleMode(state.mode === 'duty' ? 'free' : 'duty')
          },
          state.mode === 'duty' ? tr('modeDuty') : tr('modeFree')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: handlers.onExport
          },
          tr('btnExport')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: () => fileInput.click()
          },
          tr('btnImport')
        ),
        langSelect,
        themeSelect,
        fileInput
      )
    );

    container.appendChild(inner);
  }

  return {
    renderHud
  };
});
