(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dom.js'));
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom) {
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

  function renderHud(container, state, totalTickets, handlers) {
    dom.clearNode(container);
    const clearedCount = Object.keys(state.completed || {}).length;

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
        dom.el('div', { className: 'brand-badge' }, 'CI2'),
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'brand-title' }, '脈絡群島 2.0'),
          dom.el('div', { className: 'brand-sub' }, 'L0→L4 CLOUD AGENT OPS')
        )
      ),
      dom.el(
        'div',
        { className: 'hud-metrics' },
        renderMetricPill('SLA 穩定度', state.metrics.sla, 'sla'),
        renderMetricPill('預算水位', state.metrics.budget, 'budget'),
        renderMetricPill('資安護盾', state.metrics.security, 'security')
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
          '任務看板'
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: `btn btn-ghost btn-sm${state.activeView === 'blueprints' ? ' active' : ''}`,
            onClick: () => handlers.onNavigate('blueprints')
          },
          `架構圖鑑 (${clearedCount}/${totalTickets})`
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-sm',
            title: '切換值班解鎖模式或自由演練模式',
            onClick: () => handlers.onToggleMode(state.mode === 'duty' ? 'free' : 'duty')
          },
          state.mode === 'duty' ? '模式：值班循序' : '模式：自由演練'
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: handlers.onExport
          },
          '匯出備份'
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: () => fileInput.click()
          },
          '匯入'
        ),
        fileInput
      )
    );

    container.appendChild(inner);
  }

  return {
    renderHud
  };
});
