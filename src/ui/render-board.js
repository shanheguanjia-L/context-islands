(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../data/catalog.js'),
      require('../engine/state.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, catalog, stateMod) {
  'use strict';

  function buildRadarSvg(dimensions) {
    const size = 180;
    const cx = 90;
    const cy = 90;
    const radius = 62;
    const count = dimensions.length;

    function polar(index, ratio) {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * radius * ratio,
        y: cy + Math.sin(angle) * radius * ratio
      };
    }

    const svg = dom.svgEl('svg', {
      viewBox: `0 0 ${size} ${size}`,
      class: 'radar-svg',
      role: 'img',
      'aria-label': 'L4 五維能力雷達圖'
    });

    // Concentric pentagons
    [0.33, 0.66, 1].forEach((r) => {
      const pts = dimensions
        .map((_, idx) => {
          const p = polar(idx, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');
      svg.appendChild(
        dom.svgEl('polygon', {
          points: pts,
          fill: 'none',
          stroke: '#243247',
          'stroke-width': '1'
        })
      );
    });

    // Axes & labels
    dimensions.forEach((dim, idx) => {
      const outer = polar(idx, 1);
      svg.appendChild(
        dom.svgEl('line', {
          x1: cx,
          y1: cy,
          x2: outer.x.toFixed(1),
          y2: outer.y.toFixed(1),
          stroke: '#243247',
          'stroke-width': '1'
        })
      );

      const labelPos = polar(idx, 1.24);
      svg.appendChild(
        dom.svgEl(
          'text',
          {
            x: labelPos.x.toFixed(1),
            y: labelPos.y.toFixed(1),
            fill: '#98a8be',
            'font-size': '9.5',
            'text-anchor': 'middle',
            'dominant-baseline': 'middle'
          },
          dim.shortLabel
        )
      );
    });

    // Player polygon
    const dataPts = dimensions
      .map((dim, idx) => {
        const p = polar(idx, Math.max(0.1, dim.score / 100));
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

    svg.appendChild(
      dom.svgEl('polygon', {
        points: dataPts,
        fill: 'rgba(56, 189, 248, 0.24)',
        stroke: '#38bdf8',
        'stroke-width': '2'
      })
    );

    dimensions.forEach((dim, idx) => {
      const p = polar(idx, Math.max(0.1, dim.score / 100));
      svg.appendChild(
        dom.svgEl('circle', {
          cx: p.x.toFixed(1),
          cy: p.y.toFixed(1),
          r: '3',
          fill: '#34d399'
        })
      );
    });

    return svg;
  }

  function renderBoardView(container, state, mastery, handlers) {
    dom.clearNode(container);

    const recTicket = mastery.recommendedTicket;

    // 1. Hero + Radar Grid
    const heroLeft = dom.el(
      'section',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, `當前階段｜${mastery.readinessLabel}`),
      dom.el('h1', { className: 'hero-title' }, '脈絡群島 2.0：從零開始到 L4 雲端代理指揮中心'),
      dom.el(
        'p',
        { className: 'hero-desc' },
        '完全不會寫程式也能從 S0 啟航訓練營起步，每關皆附白話名詞速讀；已有開發經驗者可一鍵開啟自由模式直跳 L3→L4 雲端架構實戰。全 15 張工單對齊 Antigravity、Google Cloud Learn 與繁中技術文件。'
      ),
      dom.el(
        'div',
        { className: 'hero-stats' },
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, '已結案工單'),
          dom.el('div', { className: 'stat-value' }, `${mastery.clearedTotal} / ${mastery.ticketTotal}`)
        ),
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, 'L0→L4 綜合戰力'),
          dom.el('div', { className: 'stat-value' }, `${mastery.overallScore}%`)
        ),
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, '最需補強維度'),
          dom.el(
            'div',
            { className: 'stat-value', style: 'font-size:15px;padding-top:4px' },
            mastery.weakestDimension ? mastery.weakestDimension.shortLabel : '—'
          )
        )
      ),
      recTicket
        ? dom.el(
            'div',
            { className: 'recommend-banner' },
            dom.el(
              'div',
              null,
              dom.el(
                'div',
                { style: 'font-size:12px;color:var(--accent-primary);font-weight:700' },
                `建議下一關｜${recTicket.id} · ${recTicket.level}`
              ),
              dom.el('div', { style: 'font-size:14px;font-weight:700' }, recTicket.title)
            ),
            dom.el(
              'div',
              { className: 'track-actions', style: 'margin-top:0' },
              dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary',
                  onClick: () => handlers.onOpenTicket(recTicket.id)
                },
                mastery.clearedTotal === 0 ? '🌱 從零開始第一關 →' : state.completed[recTicket.id] ? '再次演練' : '立即接單排查 →'
              ),
              mastery.clearedTotal < 3 && state.mode === 'duty'
                ? dom.el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-ghost btn-sm',
                      onClick: handlers.onStartAdvancedTrack
                    },
                    '⚡ 已有開發經驗：解鎖自由跳級'
                  )
                : null
            )
          )
        : null
    );

    const heroRight = dom.el(
      'section',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, 'L4 FIVE-AXIS MASTERY'),
      dom.el(
        'div',
        { className: 'radar-wrap' },
        buildRadarSvg(mastery.dimensions),
        dom.el(
          'div',
          { className: 'dim-list' },
          mastery.dimensions.map((d) =>
            dom.el(
              'div',
              null,
              dom.el(
                'div',
                { className: 'dim-item-head' },
                dom.el('span', null, d.label),
                dom.el(
                  'span',
                  { style: 'font-family:var(--font-mono);color:var(--text-secondary)' },
                  `${d.score}% (${d.clearedCount}/${d.totalCount})`
                )
              ),
              dom.el(
                'div',
                { className: 'dim-bar' },
                dom.el('div', { className: 'dim-fill', style: `width:${d.score}%` })
              )
            )
          )
        )
      )
    );

    container.appendChild(dom.el('div', { className: 'hero-grid' }, heroLeft, heroRight));

    // 2. Sectors & Ticket Cards
    catalog.SECTORS.forEach((sector) => {
      const tickets = catalog.getTicketsBySector(sector.id);
      const clearedInSector = tickets.filter((t) => Boolean(state.completed[t.id])).length;

      const cards = tickets.map((ticket) => {
        const unlocked = stateMod.isTicketUnlocked(state, ticket, catalog.TICKETS);
        const rec = state.completed[ticket.id];
        const session = state.sessions[ticket.id];
        const inProgress = session && session.stage !== 'completed' && (session.triagePassed || session.mistakes > 0);

        const cls = [
          'ticket-card',
          unlocked ? 'clickable' : 'locked',
          rec ? 'cleared' : ''
        ]
          .filter(Boolean)
          .join(' ');

        return dom.el(
          'article',
          {
            className: cls,
            role: unlocked ? 'button' : 'region',
            tabindex: unlocked ? '0' : null,
            dataset: { ticketId: ticket.id },
            onClick: unlocked ? () => handlers.onOpenTicket(ticket.id) : null,
            onKeydown: unlocked
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlers.onOpenTicket(ticket.id);
                  }
                }
              : null
          },
          dom.el(
            'div',
            { className: 'ticket-top' },
            dom.el('span', { className: 'ticket-id' }, `${ticket.id}`),
            dom.el(
              'div',
              { style: 'display:flex;gap:6px;align-items:center;flex-wrap:wrap' },
              dom.el(
                'span',
                { className: `level-badge${ticket.sectorId === 'sector-0' ? ' level-zero' : ''}` },
                ticket.level
              ),
              dom.el('span', { className: `sev-badge sev-${ticket.severity}` }, ticket.severity),
              rec
                ? dom.el('span', { className: `grade-pill grade-${rec.bestGrade}` }, `評級 ${rec.bestGrade}`)
                : null
            )
          ),
          dom.el('h3', { className: 'ticket-title' }, ticket.title),
          dom.el('p', { className: 'ticket-sub' }, ticket.subtitle),
          dom.el(
            'div',
            { className: 'tag-row' },
            ticket.serviceTags.map((tag) => dom.el('span', { className: 'tag' }, tag))
          ),
          dom.el(
            'div',
            { className: 'ticket-foot' },
            dom.el('span', null, `約 ${ticket.estimatedMinutes} 分鐘`),
            dom.el(
              'span',
              { style: unlocked ? 'color:var(--accent-primary);font-weight:600' : '' },
              !unlocked
                ? '🔒 完成前一張工單解鎖'
                : rec
                ? '✓ 已結案（可重刷）'
                : inProgress
                ? '● 排查進行中 →'
                : '接單排查 →'
            )
          )
        );
      });

      const sectorSection = dom.el(
        'section',
        { className: 'sector-block' },
        dom.el(
          'div',
          { className: 'sector-head' },
          dom.el(
            'div',
            null,
            dom.el(
              'div',
              { className: 'sector-title-row' },
              dom.el('span', { className: 'sector-code' }, sector.code),
              dom.el(
                'span',
                { className: `level-badge${sector.id === 'sector-0' ? ' level-zero' : ''}` },
                sector.levelRange
              ),
              dom.el('h2', { className: 'sector-name' }, sector.title)
            ),
            dom.el('div', { className: 'sector-sub' }, sector.subtitle)
          ),
          dom.el(
            'div',
            { style: 'font-family:var(--font-mono);font-size:12px;color:var(--text-muted)' },
            `${sector.sourceLabel} · ${clearedInSector}/${tickets.length}`
          )
        ),
        dom.el('div', { className: 'ticket-grid' }, cards)
      );

      container.appendChild(sectorSection);
    });

    // 3. Official Reference Sources Footer
    const sourcesSection = dom.el(
      'section',
      { className: 'card' },
      dom.el(
        'div',
        { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, 'OFFICIAL CURRICULUM SOURCES'),
          dom.el('div', { style: 'font-size:14px;color:var(--text-secondary)' }, '全部 15 張從零到 L4 工單皆對應以下三份 Google 官方教材，點開即可對照原文深入複習')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            onClick: handlers.onResetAll
          },
          '重設全部進度'
        )
      ),
      dom.el(
        'div',
        { className: 'sources-grid' },
        catalog.OFFICIAL_SOURCES.map((src) =>
          dom.el(
            'a',
            {
              className: 'source-link-card',
              href: src.url,
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            dom.el('div', { style: 'font-weight:700;font-size:14px;margin-bottom:4px' }, `${src.title} ↗`),
            dom.el('div', { style: 'font-size:12px;color:var(--text-secondary)' }, src.subtitle)
          )
        )
      )
    );

    container.appendChild(sourcesSection);
  }

  function renderBlueprintsView(container, state, handlers) {
    dom.clearNode(container);

    const clearedCount = Object.keys(state.completed || {}).length;
    container.appendChild(
      dom.el(
        'div',
        { className: 'incident-header' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, 'ARCHITECTURE PLAYBOOK'),
          dom.el('h1', { className: 'hero-title', style: 'margin-bottom:4px' }, `L4 實戰架構藍圖圖鑑（已解鎖 ${clearedCount}/${catalog.TICKETS.length}）`),
          dom.el('div', { className: 'sector-sub' }, '每結案一張事故工單，就會永久解鎖對應的架構模式、反模式警告、你的預測筆記與官方原文連結。')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn',
            onClick: () => handlers.onNavigate('board')
          },
          '← 返回任務看板'
        )
      )
    );

    const grid = dom.el(
      'div',
      { className: 'blueprint-grid' },
      catalog.TICKETS.map((ticket) => {
        const rec = state.completed[ticket.id];
        const unlocked = Boolean(rec);
        const canOpen = stateMod.isTicketUnlocked(state, ticket, catalog.TICKETS);

        if (!unlocked) {
          return dom.el(
            'article',
            { className: 'blueprint-card locked' },
            dom.el(
              'div',
              { className: 'ticket-top' },
              dom.el('span', { className: 'ticket-id' }, `${ticket.id} · 未解鎖`),
              dom.el('span', { className: `sev-badge sev-${ticket.severity}` }, ticket.severity)
            ),
            dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
            dom.el('p', { className: 'ticket-sub' }, `完成事故工單「${ticket.title}」即可解鎖完整實戰藍圖與檢查清單。`),
            canOpen
              ? dom.el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-sm',
                    style: 'align-self:flex-start',
                    onClick: () => handlers.onOpenTicket(ticket.id)
                  },
                  '前往挑戰此工單 →'
                )
              : null
          );
        }

        return dom.el(
          'article',
          { className: 'blueprint-card' },
          dom.el(
            'div',
            { className: 'ticket-top' },
            dom.el('span', { className: 'ticket-id' }, `${ticket.id} · ${ticket.title}`),
            dom.el('span', { className: `grade-pill grade-${rec.bestGrade}` }, `最佳評級 ${rec.bestGrade}`)
          ),
          dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
          dom.el(
            'div',
            { style: 'font-size:13px' },
            dom.el('strong', { style: 'color:var(--status-ok)' }, '核心模式：'),
            ticket.blueprint.pattern
          ),
          dom.el(
            'div',
            { style: 'font-size:13px' },
            dom.el('strong', { style: 'color:var(--status-danger)' }, '反模式陷阱：'),
            ticket.blueprint.antiPattern
          ),
          dom.el(
            'ul',
            { className: 'check-list' },
            ticket.blueprint.checklist.map((item) => dom.el('li', null, item))
          ),
          rec.predictionReason
            ? dom.el(
                'div',
                {
                  style: 'background:var(--bg-code);border:1px solid var(--border-subtle);border-radius:6px;padding:8px 10px;font-size:12px;color:var(--text-secondary)'
                },
                dom.el('strong', { style: 'color:var(--accent-primary)' }, '你的上線預測筆記：'),
                rec.predictionReason
              )
            : null,
          dom.el(
            'div',
            { className: 'tag-row', style: 'margin-top:4px' },
            ticket.blueprint.references.map((ref) =>
              dom.el(
                'a',
                {
                  href: ref.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'tag',
                  style: 'color:var(--accent-primary);border-color:rgba(56,189,248,0.35)'
                },
                `${ref.label} ↗`
              )
            )
          )
        );
      })
    );

    container.appendChild(grid);
  }

  return {
    renderBoardView,
    renderBlueprintsView
  };
});
