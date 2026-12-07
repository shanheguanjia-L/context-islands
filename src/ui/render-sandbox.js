(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dom.js'));
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom) {
  'use strict';

  /**
   * 3 個免寫程式微型互動沙盒（Interactive Labs）：
   * 1. binary  (CS-001)：二進位開關燈泡實驗室
   * 2. race    (CS-006)：二分搜尋 vs. 逐一掃描賽跑
   * 3. context (AI-003)：Context 視窗水位與失憶模擬器
   */

  const CONTEXT_CARDS = [
    { id: 'rules', label: '公司最新退貨條款全文', tokens: 1200, kind: 'signal', desc: '高價值事實依據' },
    { id: 'spec', label: '本次任務規格與驗收標準', tokens: 800, kind: 'signal', desc: '核心目標邊界' },
    { id: 'chatlog', label: '前 60 輪試錯與閒聊紀錄', tokens: 38000, kind: 'noise', desc: '大量過期試錯雜訊' },
    { id: 'logs', label: '未篩選的 200 份伺服器雜訊日誌', tokens: 52000, kind: 'noise', desc: '淹沒模型注意力' },
    { id: 'oldpolicy', label: '半年前已廢除的舊規定草稿', tokens: 18000, kind: 'conflict', desc: '與新規衝突引發幻覺' }
  ];

  const RACE_SIZES = [
    { id: '100', n: 100, label: '100 筆' },
    { id: '10k', n: 10000, label: '1 萬筆' },
    { id: '1m', n: 1000000, label: '100 萬筆' },
    { id: '4b', n: 4000000000, label: '40 億筆' }
  ];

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

  function computeAlgoRace(n) {
    const linearAvg = Math.max(1, Math.round(n / 2));
    const binaryMax = Math.max(1, Math.ceil(Math.log2(n)));
    const speedup = Math.round(linearAvg / binaryMax);
    const trace = [];
    let remain = n;
    let step = 0;
    while (remain > 1 && step < 7) {
      step += 1;
      remain = Math.ceil(remain / 2);
      trace.push(`第 ${step} 步 → 砍半剩 ${remain.toLocaleString()} 筆`);
    }
    if (remain > 1) {
      trace.push(`... 共 ${binaryMax} 步鎖定唯一目標！`);
    }
    return { n, linearAvg, binaryMax, speedup, trace };
  }

  function computeContextMetrics(selectedIds) {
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
    let verdict = '桌面空空的：AI 看不到規則，只能瞎猜。';
    let level = 'warn';
    if (signalTokens >= 1200 && noiseTokens === 0) {
      accuracy = 96;
      verdict = '黃金工作集！高訊噪比、零衝突，模型幾乎能穩定精準作答。';
      level = 'ok';
    } else if (totalTokens > capacity) {
      accuracy = 32;
      verdict = '視窗爆表（Context Overflow）！早期核心規則被截斷，AI 開始嚴重失憶。';
      level = 'danger';
    } else if (hasConflict || snr < 15) {
      accuracy = 48;
      verdict = '注意力稀釋（Context Rot）！雜訊與舊條款淹沒重點，AI 容易口徑反覆或亂編。';
      level = 'danger';
    } else if (signalTokens > 0) {
      accuracy = 74;
      verdict = '可用但偏雜：建議執行 /compact 壓縮無關紀錄，能同時省 Token 又提準確度。';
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
      verdict,
      level
    };
  }

  function buildBinarySandboxNode(sb, handlers) {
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
        dom.el('div', null,
          dom.el('div', { className: 'sandbox-title' }, '💡 二進位開關燈泡實驗室（CS-001 互動體驗）'),
          dom.el('div', { className: 'sandbox-sub' }, '點擊下方 4 顆電晶體開關（亮=1、暗=0），親手感受 4 個位元如何拼出 0～15 所有數字')
        ),
        dom.el(
          'div',
          { className: `sandbox-target${hit ? ' hit' : ''}` },
          hit ? `🎯 命中目標 ${sb.binaryTarget}！` : `🎯 挑戰：請撥出數字 ${sb.binaryTarget}`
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
        dom.el('span', { className: 'readout-chip' }, `二進位：${binStr}`),
        dom.el('span', { className: 'readout-chip strong' }, `十進位：${value}`),
        dom.el('span', { className: 'readout-chip' }, `十六進位：${hexStr}`),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: handlers.onNextBinaryTarget
          },
          '🎲 換一個目標數字'
        )
      )
    );
  }

  function buildAlgoRaceNode(sb, handlers) {
    const sizeObj = RACE_SIZES.find((r) => r.id === sb.raceSizeId) || RACE_SIZES[2];
    const res = computeAlgoRace(sizeObj.n);
    const binBarPct = Math.max(2, Math.min(100, Math.round((res.binaryMax / Math.max(1, res.linearAvg)) * 100)));

    return dom.el(
      'div',
      { className: 'sandbox-panel' },
      dom.el(
        'div',
        { className: 'sandbox-head' },
        dom.el('div', null,
          dom.el('div', { className: 'sandbox-title' }, '🏁 演算法賽跑：逐一掃描 O(n) vs. 二分搜尋 O(log n)（CS-006）'),
          dom.el('div', { className: 'sandbox-sub' }, '切換資料規模，親眼看「資料放大 100 萬倍時，好演算法快了多少倍」')
        ),
        dom.el('span', { className: 'sandbox-target hit' }, `⚡ 二分搜尋快了 ${res.speedup.toLocaleString()} 倍`)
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
            sz.label
          )
        )
      ),
      dom.el(
        'div',
        { className: 'race-bars' },
        dom.el(
          'div',
          { className: 'race-row' },
          dom.el('div', { className: 'race-label' }, `🐢 逐一掃描 O(n) 平均需檢查：${res.linearAvg.toLocaleString()} 次`),
          dom.el('div', { className: 'dim-bar' }, dom.el('div', { className: 'dim-fill race-slow', style: 'width:100%' }))
        ),
        dom.el(
          'div',
          { className: 'race-row' },
          dom.el('div', { className: 'race-label' }, `🚀 二分搜尋 O(log₂ n) 最多只需：${res.binaryMax} 次`),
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

  function buildContextRotNode(sb, handlers) {
    const selectedSet = new Set(sb.contextSelected || []);
    const m = computeContextMetrics(sb.contextSelected);

    return dom.el(
      'div',
      { className: 'sandbox-panel' },
      dom.el(
        'div',
        { className: 'sandbox-head' },
        dom.el('div', null,
          dom.el('div', { className: 'sandbox-title' }, '🧪 Context 視窗水位與失憶模擬器（AI-003 互動體驗）'),
          dom.el('div', { className: 'sandbox-sub' }, '勾選要擺上 AI 書桌的文件，觀察塞入太多雜訊時「訊噪比」與「回答準確度」怎麼雪崩')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            onClick: handlers.onCompactContextSandbox
          },
          '🧹 執行 /compact 清雜訊'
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
              dom.el('strong', null, `${active ? '☑' : '☐'} ${card.label}`),
              dom.el('span', { className: 'ctx-tok' }, `${(card.tokens / 1000).toFixed(1)}k tok`)
            ),
            dom.el('div', { className: 'ctx-card-desc' }, card.desc)
          );
        })
      ),
      dom.el(
        'div',
        { className: `sandbox-verdict ${m.level}` },
        dom.el(
          'div',
          { className: 'sandbox-readout', style: 'margin-bottom:6px' },
          dom.el('span', { className: 'readout-chip' }, `視窗水位：${(m.totalTokens / 1000).toFixed(1)}k / 100k (${m.fillPct}%)`),
          dom.el('span', { className: 'readout-chip' }, `訊噪比：${m.snr}%`),
          dom.el('span', { className: 'readout-chip strong' }, `預估回答準確度：${m.accuracy}%`)
        ),
        dom.el('div', { style: 'font-size:13px' }, m.verdict)
      )
    );
  }

  function renderSandboxForModule(moduleId, sb, handlers) {
    if (moduleId === 'CS-001') return buildBinarySandboxNode(sb, handlers);
    if (moduleId === 'CS-006') return buildAlgoRaceNode(sb, handlers);
    if (moduleId === 'AI-003') return buildContextRotNode(sb, handlers);
    return null;
  }

  function renderHubSandboxSection(sb, handlers) {
    const active = sb.activeTab || 'binary';
    const tabs = [
      { id: 'binary', label: '💡 二進位開關（CS-001）' },
      { id: 'race', label: '🏁 演算法賽跑（CS-006）' },
      { id: 'context', label: '🧪 Context 失憶模擬（AI-003）' }
    ];

    let bodyNode = null;
    if (active === 'race') bodyNode = buildAlgoRaceNode(sb, handlers);
    else if (active === 'context') bodyNode = buildContextRotNode(sb, handlers);
    else bodyNode = buildBinarySandboxNode(sb, handlers);

    return dom.el(
      'section',
      { className: 'card sandbox-card' },
      dom.el('div', { className: 'hero-kicker' }, 'INTERACTIVE PLAYGROUND · 免寫程式微型互動沙盒'),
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
