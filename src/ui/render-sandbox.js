(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dom.js'), require('../i18n/index.js'));
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, i18n) {
  'use strict';

  const CONTEXT_CARDS = [
    { id: 'rules', labelKey: 'sbCtxCardRules', descKey: 'sbCtxCardRulesDesc', tokens: 1200, kind: 'signal' },
    { id: 'spec', labelKey: 'sbCtxCardSpec', descKey: 'sbCtxCardSpecDesc', tokens: 800, kind: 'signal' },
    { id: 'chatlog', labelKey: 'sbCtxCardChat', descKey: 'sbCtxCardChatDesc', tokens: 38000, kind: 'noise' },
    { id: 'logs', labelKey: 'sbCtxCardLogs', descKey: 'sbCtxCardLogsDesc', tokens: 52000, kind: 'noise' },
    { id: 'oldpolicy', labelKey: 'sbCtxCardOld', descKey: 'sbCtxCardOldDesc', tokens: 18000, kind: 'conflict' }
  ];

  const RACE_SIZES = [
    { id: '100', n: 100, labelKey: 'sbRaceSize100' },
    { id: '10k', n: 10000, labelKey: 'sbRaceSize10k' },
    { id: '1m', n: 1000000, labelKey: 'sbRaceSize1m' },
    { id: '4b', n: 4000000000, labelKey: 'sbRaceSize4b' }
  ];

  function tr(lang, key, vars) {
    return i18n && typeof i18n.t === 'function' ? i18n.t(lang || 'en', key, vars) : key;
  }

  function createInitialSandboxState() {
    return {
      activeTab: 'binary',
      binaryBits: [1, 0, 1, 0],
      binaryTarget: 13,
      raceSizeId: '1m',
      raceRan: true,
      contextSelected: ['rules', 'spec', 'chatlog', 'oldpolicy']
    };
  }

  function computeBinaryValue(bits) {
    const weights = [8, 4, 2, 1];
    return weights.reduce((sum, w, idx) => sum + (bits[idx] ? w : 0), 0);
  }

  function computeAlgoRace(n, lang) {
    const linearAvg = Math.max(1, Math.round(n / 2));
    const binaryMax = Math.max(1, Math.ceil(Math.log2(n)));
    const speedup = Math.round(linearAvg / binaryMax);
    const trace = [];
    let remain = n;
    let step = 0;
    while (remain > 1 && step < 7) {
      step += 1;
      remain = Math.ceil(remain / 2);
      trace.push(tr(lang, 'sbRaceStep', { step, remain: remain.toLocaleString() }));
    }
    if (remain > 1) {
      trace.push(tr(lang, 'sbRaceDone', { max: binaryMax }));
    }
    return { n, linearAvg, binaryMax, speedup, trace };
  }

  function computeContextMetrics(selectedIds, lang) {
    const set = new Set(selectedIds || []);
    const picked = CONTEXT_CARDS.filter((c) => set.has(c.id));
    const capacity = 100000;
    let signalTokens = 0;
    let noiseTokens = 0;
    let hasConflict = false;
    for (const c of picked) {
      if (c.kind === 'signal') signalTokens += c.tokens;
      else {
        noiseTokens += c.tokens;
        if (c.kind === 'conflict') hasConflict = true;
      }
    }
    const totalTokens = signalTokens + noiseTokens;
    const fillPct = Math.min(100, Math.round((totalTokens / capacity) * 100));
    const snr = totalTokens > 0 ? Math.round((signalTokens / totalTokens) * 100) : 0;

    let accuracy = 20;
    let verdictKey = 'sbCtxEmpty';
    let level = 'warn';
    if (signalTokens >= 1200 && noiseTokens === 0) {
      accuracy = 96;
      verdictKey = 'sbCtxGolden';
      level = 'ok';
    } else if (totalTokens > capacity) {
      accuracy = 32;
      verdictKey = 'sbCtxOverflow';
      level = 'danger';
    } else if (hasConflict || snr < 15) {
      accuracy = 48;
      verdictKey = 'sbCtxRot';
      level = 'danger';
    } else if (signalTokens > 0) {
      accuracy = 74;
      verdictKey = 'sbCtxNoisy';
      level = 'warn';
    }

    return {
      capacity,
      totalTokens,
      signalTokens,
      noiseTokens,
      fillPct,
      snr,
      accuracy,
      verdict: tr(lang, verdictKey),
      level
    };
  }

  function buildBinarySandboxNode(sb, lang, handlers) {
    const weights = [8, 4, 2, 1];
    const bits = sb.binaryBits || [1, 0, 1, 0];
    const value = computeBinaryValue(bits);
    const hit = value === sb.binaryTarget;
    const binStr = bits.join('');
    const hexStr = `0x${value.toString(16).toUpperCase()}`;

    return dom.el(
      'div',
      { className: 'sandbox-panel' },
      dom.el(
        'div',
        { className: 'sandbox-head' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'sandbox-title' }, tr(lang, 'sbBinTitle')),
          dom.el('div', { className: 'sandbox-sub' }, tr(lang, 'sbBinSub'))
        ),
        dom.el(
          'div',
          { className: `sandbox-target${hit ? ' hit' : ''}` },
          hit ? tr(lang, 'sbBinHit', { target: sb.binaryTarget }) : tr(lang, 'sbBinGoal', { target: sb.binaryTarget })
        )
      ),
      dom.el(
        'div',
        { className: 'binary-switches' },
        weights.map((w, idx) => {
          const on = Boolean(bits[idx]);
          return dom.el(
            'button',
            {
              type: 'button',
              className: `bit-switch${on ? ' on' : ''}`,
              onClick: () => handlers.onToggleBinaryBit(idx)
            },
            dom.el('span', { className: 'bit-weight' }, `2^${3 - idx} = ${w}`),
            dom.el('span', { className: 'bit-bulb' }, on ? '💡 1' : '○ 0'),
            dom.el('span', { className: 'bit-contrib' }, on ? `+${w}` : '+0')
          );
        })
      ),
      dom.el(
        'div',
        { className: 'sandbox-readout' },
        dom.el('span', { className: 'readout-chip' }, tr(lang, 'sbBinReadBin', { val: binStr })),
        dom.el('span', { className: 'readout-chip strong' }, tr(lang, 'sbBinReadDec', { val: value })),
        dom.el('span', { className: 'readout-chip' }, tr(lang, 'sbBinReadHex', { val: hexStr })),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: handlers.onNextBinaryTarget
          },
          tr(lang, 'sbBinNext')
        )
      )
    );
  }

  function buildAlgoRaceNode(sb, lang, handlers) {
    const sizeObj = RACE_SIZES.find((r) => r.id === sb.raceSizeId) || RACE_SIZES[2];
    const res = computeAlgoRace(sizeObj.n, lang);
    const binBarPct = Math.max(2, Math.min(100, Math.round((res.binaryMax / Math.max(1, res.linearAvg)) * 100)));

    return dom.el(
      'div',
      { className: 'sandbox-panel' },
      dom.el(
        'div',
        { className: 'sandbox-head' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'sandbox-title' }, tr(lang, 'sbRaceTitle')),
          dom.el('div', { className: 'sandbox-sub' }, tr(lang, 'sbRaceSub'))
        ),
        dom.el('span', { className: 'sandbox-target hit' }, tr(lang, 'sbRaceSpeedup', { x: res.speedup.toLocaleString() }))
      ),
      dom.el(
        'div',
        { className: 'topic-filter-row', style: 'margin-top:8px;margin-bottom:12px' },
        RACE_SIZES.map((sz) =>
          dom.el(
            'button',
            {
              type: 'button',
              className: `btn btn-sm${sz.id === sizeObj.id ? ' btn-primary' : ' btn-ghost'}`,
              onClick: () => handlers.onSelectRaceSize(sz.id)
            },
            tr(lang, sz.labelKey)
          )
        )
      ),
      dom.el(
        'div',
        { className: 'race-bars' },
        dom.el(
          'div',
          { className: 'race-row' },
          dom.el('div', { className: 'race-label' }, tr(lang, 'sbRaceLinear', { val: res.linearAvg.toLocaleString() })),
          dom.el('div', { className: 'dim-bar' }, dom.el('div', { className: 'dim-fill race-slow', style: 'width:100%' }))
        ),
        dom.el(
          'div',
          { className: 'race-row' },
          dom.el('div', { className: 'race-label' }, tr(lang, 'sbRaceBinary', { val: res.binaryMax })),
          dom.el('div', { className: 'dim-bar' }, dom.el('div', { className: 'dim-fill race-fast', style: `width:${binBarPct}%` }))
        )
      ),
      dom.el(
        'div',
        { className: 'race-trace' },
        res.trace.map((stepText) => dom.el('span', { className: 'tag' }, stepText))
      )
    );
  }

  function buildContextRotNode(sb, lang, handlers) {
    const selectedSet = new Set(sb.contextSelected || []);
    const m = computeContextMetrics(sb.contextSelected, lang);

    return dom.el(
      'div',
      { className: 'sandbox-panel' },
      dom.el(
        'div',
        { className: 'sandbox-head' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'sandbox-title' }, tr(lang, 'sbCtxTitle')),
          dom.el('div', { className: 'sandbox-sub' }, tr(lang, 'sbCtxSub'))
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            onClick: handlers.onCompactContextSandbox
          },
          tr(lang, 'sbCtxCompact')
        )
      ),
      dom.el(
        'div',
        { className: 'context-cards-grid' },
        CONTEXT_CARDS.map((card) => {
          const active = selectedSet.has(card.id);
          return dom.el(
            'button',
            {
              type: 'button',
              className: `ctx-toggle-card ${card.kind}${active ? ' active' : ''}`,
              onClick: () => handlers.onToggleContextCard(card.id)
            },
            dom.el(
              'div',
              { className: 'ctx-card-top' },
              dom.el('strong', null, `${active ? '☑' : '☐'} ${tr(lang, card.labelKey)}`),
              dom.el('span', { className: 'ctx-tok' }, `${(card.tokens / 1000).toFixed(1)}k tok`)
            ),
            dom.el('div', { className: 'ctx-card-desc' }, tr(lang, card.descKey))
          );
        })
      ),
      dom.el(
        'div',
        { className: `sandbox-verdict ${m.level}` },
        dom.el(
          'div',
          { className: 'sandbox-readout', style: 'margin-bottom:6px' },
          dom.el('span', { className: 'readout-chip' }, tr(lang, 'sbCtxFill', { pct: m.fillPct, tokens: `${(m.totalTokens / 1000).toFixed(1)}k` })),
          dom.el('span', { className: 'readout-chip' }, tr(lang, 'sbCtxSnr', { snr: m.snr })),
          dom.el('span', { className: 'readout-chip strong' }, tr(lang, 'sbCtxAcc', { acc: m.accuracy }))
        ),
        dom.el('div', { style: 'font-size:13px' }, m.verdict)
      )
    );
  }

  function renderSandboxForModule(moduleId, sb, lang, handlers) {
    if (moduleId === 'CS-001') return buildBinarySandboxNode(sb, lang, handlers);
    if (moduleId === 'CS-006') return buildAlgoRaceNode(sb, lang, handlers);
    if (moduleId === 'AI-003') return buildContextRotNode(sb, lang, handlers);
    return null;
  }

  function renderHubSandboxSection(sb, lang, handlers) {
    const active = sb.activeTab || 'binary';
    const tabs = [
      { id: 'binary', label: tr(lang, 'sbTabBinary') },
      { id: 'race', label: tr(lang, 'sbTabRace') },
      { id: 'context', label: tr(lang, 'sbTabContext') }
    ];

    let bodyNode = null;
    if (active === 'race') bodyNode = buildAlgoRaceNode(sb, lang, handlers);
    else if (active === 'context') bodyNode = buildContextRotNode(sb, lang, handlers);
    else bodyNode = buildBinarySandboxNode(sb, lang, handlers);

    return dom.el(
      'section',
      { className: 'card sandbox-card' },
      dom.el('div', { className: 'hero-kicker' }, tr(lang, 'sbHubKicker')),
      dom.el(
        'div',
        { className: 'topic-filter-row', style: 'margin-top:6px;margin-bottom:12px' },
        tabs.map((tb) =>
          dom.el(
            'button',
            {
              type: 'button',
              className: `btn btn-sm${active === tb.id ? ' btn-primary' : ' btn-ghost'}`,
              onClick: () => handlers.onSelectSandboxTab(tb.id)
            },
            tb.label
          )
        )
      ),
      bodyNode
    );
  }

  return {
    CONTEXT_CARDS,
    RACE_SIZES,
    createInitialSandboxState,
    computeBinaryValue,
    computeAlgoRace,
    computeContextMetrics,
    renderSandboxForModule,
    renderHubSandboxSection
  };
});
