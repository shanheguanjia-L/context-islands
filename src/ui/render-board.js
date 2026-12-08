(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../engine/state.js'),
      require('../i18n/index.js'),
      require('../data/tracks.js'),
      require('../engine/practice.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(
      root.CloudAgentOps,
      factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps)
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, stateMod, i18n, tracksMod, practiceMod) {
  'use strict';

  function buildRadarSvg(dimensions, ariaLabel) {
    const cx = 110;
    const cy = 94;
    const radius = 58;
    const count = dimensions.length;

    function polar(index, ratio) {
      const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * radius * ratio,
        y: cy + Math.sin(angle) * radius * ratio
      };
    }

    const svg = dom.svgEl('svg', {
      viewBox: '0 0 220 188',
      class: 'radar-svg',
      role: 'img',
      'aria-label': ariaLabel
    });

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

      const labelPos = polar(idx, 1.26);
      svg.appendChild(
        dom.svgEl(
          'text',
          {
            x: labelPos.x.toFixed(1),
            y: labelPos.y.toFixed(1),
            fill: '#98a8be',
            'font-size': '8.8',
            'text-anchor': 'middle',
            'dominant-baseline': 'middle'
          },
          dim.shortLabel
        )
      );
    });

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

  function renderBoardView(container, state, mastery, localizedCatalog, lang, showLangBar, handlers) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const recTicket = mastery.recommendedTicket;

    if (showLangBar) {
      container.appendChild(
        dom.el(
          'section',
          { className: 'lang-welcome-bar', 'aria-label': 'Choose language' },
          dom.el('div', { className: 'lang-welcome-label' }, '🌐 Choose your language · 選擇語言 · 选择语言 · 言語を選択'),
          dom.el(
            'div',
            { className: 'lang-welcome-pills' },
            i18n.LANGUAGES.map((l) =>
              dom.el(
                'button',
                {
                  type: 'button',
                  className: `btn btn-sm${l.id === lang ? ' btn-primary' : ''}`,
                  onClick: () => handlers.onChangeLang(l.id)
                },
                l.label
              )
            )
          )
        )
      );
    }

    const heroLeft = dom.el(
      'section',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, tr('heroKicker', { label: mastery.readinessLabel })),
      dom.el('h1', { className: 'hero-title' }, tr('heroTitle')),
      dom.el('p', { className: 'hero-desc' }, tr('heroDesc')),
      dom.el(
        'div',
        { className: 'hero-stats' },
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, tr('statCleared')),
          dom.el('div', { className: 'stat-value' }, `${mastery.clearedTotal} / ${mastery.ticketTotal}`)
        ),
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, tr('statOverall')),
          dom.el('div', { className: 'stat-value' }, `${mastery.overallScore}%`)
        ),
        dom.el(
          'div',
          { className: 'stat-box' },
          dom.el('div', { className: 'stat-label' }, tr('statWeakest')),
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
                tr('recHeader', { id: recTicket.id, level: recTicket.level })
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
                mastery.clearedTotal === 0
                  ? tr('btnStartZero')
                  : state.completed[recTicket.id]
                  ? tr('btnPracticeAgain')
                  : tr('btnStartTicket')
              ),
              mastery.clearedTotal < 3 && state.mode === 'duty'
                ? dom.el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-ghost btn-sm',
                      onClick: handlers.onStartAdvancedTrack
                    },
                    tr('btnJumpAdvanced')
                  )
                : null
            )
          )
        : null
    );

    const heroRight = dom.el(
      'section',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, tr('radarKicker')),
      dom.el(
        'div',
        { className: 'radar-wrap' },
        buildRadarSvg(mastery.dimensions, tr('radarAria')),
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

    localizedCatalog.SECTORS.forEach((sector) => {
      const tickets = localizedCatalog.getTicketsBySector(sector.id);
      const clearedInSector = tickets.filter((t) => Boolean(state.completed[t.id])).length;

      const cards = tickets.map((ticket) => {
        const unlocked = stateMod.isTicketUnlocked(state, ticket, localizedCatalog.TICKETS);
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
                ? dom.el('span', { className: `grade-pill grade-${rec.bestGrade}` }, tr('gradeLabel', { grade: rec.bestGrade }))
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
            dom.el('span', null, tr('ticketTime', { min: ticket.estimatedMinutes })),
            dom.el(
              'span',
              { style: unlocked ? 'color:var(--accent-primary);font-weight:600' : '' },
              !unlocked
                ? tr('ticketLocked')
                : rec
                ? tr('ticketCleared')
                : inProgress
                ? tr('ticketInProgress')
                : tr('ticketOpen')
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

    const sourcesSection = dom.el(
      'section',
      { className: 'card' },
      dom.el(
        'div',
        { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, tr('sourcesKicker')),
          dom.el('div', { style: 'font-size:14px;color:var(--text-secondary)' }, tr('sourcesDesc'))
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-danger btn-sm',
            onClick: handlers.onResetAll
          },
          tr('btnResetAll')
        )
      ),
      dom.el(
        'div',
        { className: 'sources-grid' },
        localizedCatalog.OFFICIAL_SOURCES.map((src) =>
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

  function renderBlueprintsView(container, state, localizedCatalog, lang, handlers) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const clearedCount = Object.keys(state.completed || {}).length;

    container.appendChild(
      dom.el(
        'div',
        { className: 'incident-header' },
        dom.el(
          'div',
          null,
          dom.el('div', { className: 'hero-kicker' }, tr('bpKicker')),
          dom.el('h1', { className: 'hero-title', style: 'margin-bottom:4px' }, tr('bpTitle', { cleared: clearedCount, total: localizedCatalog.TICKETS.length })),
          dom.el('div', { className: 'sector-sub' }, tr('bpSubtitle'))
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn',
            onClick: () => handlers.onNavigate('board')
          },
          tr('btnBackBoard')
        )
      )
    );

    const grid = dom.el(
      'div',
      { className: 'blueprint-grid' },
      localizedCatalog.TICKETS.map((ticket) => {
        const rec = state.completed[ticket.id];
        const unlocked = Boolean(rec);
        const canOpen = stateMod.isTicketUnlocked(state, ticket, localizedCatalog.TICKETS);

        if (!unlocked) {
          return dom.el(
            'article',
            { className: 'blueprint-card locked' },
            dom.el(
              'div',
              { className: 'ticket-top' },
              dom.el('span', { className: 'ticket-id' }, tr('bpLockedMeta', { id: ticket.id })),
              dom.el('span', { className: `sev-badge sev-${ticket.severity}` }, ticket.severity)
            ),
            dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
            dom.el('p', { className: 'ticket-sub' }, tr('bpLockedHint', { title: ticket.title })),
            canOpen
              ? dom.el(
                  'button',
                  {
                    type: 'button',
                    className: 'btn btn-sm',
                    style: 'align-self:flex-start',
                    onClick: () => handlers.onOpenTicket(ticket.id)
                  },
                  tr('bpGoChallenge')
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
            dom.el('span', { className: `grade-pill grade-${rec.bestGrade}` }, tr('bestGradeLabel', { grade: rec.bestGrade }))
          ),
          dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
          dom.el(
            'div',
            { style: 'font-size:13px' },
            dom.el('strong', { style: 'color:var(--status-ok)' }, tr('bpPattern')),
            ticket.blueprint.pattern
          ),
          dom.el(
            'div',
            { style: 'font-size:13px' },
            dom.el('strong', { style: 'color:var(--status-danger)' }, tr('bpAntiPattern')),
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
                dom.el('strong', { style: 'color:var(--accent-primary)' }, tr('bpYourNote')),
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
                  style: 'color:var(--accent-primary);border-color:rgb(var(--tint-info) / 0.35)'
                },
                `${ref.label} ↗`
              )
            )
          )
        );
      })
    );

    const p = practiceMod && typeof practiceMod.ensurePractice === 'function'
      ? practiceMod.ensurePractice(state)
      : { completedModules: {} };
    const localizedTracks = i18n.getLocalizedTracks(lang);
    const allModules = (localizedTracks && localizedTracks.ALL_MODULES) || [];
    const unlockedModules = allModules.filter((m) => Boolean(p.completedModules[m.id]));

    if (allModules.length > 0) {
      container.appendChild(
        dom.el(
          'section',
          { className: 'sector-block', style: 'margin-bottom:24px' },
          dom.el(
            'div',
            { className: 'sector-head' },
            dom.el('h2', { className: 'sector-name' }, tr('bpFpTitle', { done: unlockedModules.length, total: allModules.length })),
            dom.el('div', { style: 'font-size:12px;color:var(--text-muted)' }, tr('bpFpSub'))
          ),
          dom.el(
            'div',
            { className: 'blueprint-grid' },
            allModules.map((mod) => {
              const rec = p.completedModules[mod.id];
              if (!rec) {
                return dom.el(
                  'article',
                  { className: 'blueprint-card locked' },
                  dom.el(
                    'div',
                    { className: 'ticket-top' },
                    dom.el('span', { className: 'ticket-id' }, tr('bpLockedMeta', { id: mod.id })),
                    dom.el('span', { className: 'level-badge' }, mod.worldId === 'cs-core' ? tr('navCs') : tr('navAi'))
                  ),
                  dom.el('h3', { className: 'ticket-title' }, mod.title),
                  dom.el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-sm',
                      style: 'align-self:flex-start',
                      onClick: () => handlers.onOpenModule(mod.id)
                    },
                    tr('bpFpGo')
                  )
                );
              }
              return dom.el(
                'article',
                { className: 'blueprint-card' },
                dom.el(
                  'div',
                  { className: 'ticket-top' },
                  dom.el('span', { className: 'ticket-id' }, `${mod.id} · ${mod.trackName}`),
                  dom.el('span', { className: 'grade-pill grade-S' }, tr('modCleared'))
                ),
                dom.el('h3', { className: 'ticket-title' }, mod.title),
                dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--status-ok)' }, tr('reviewRecallPrefix')), mod.firstPrinciple),
                mod.blueprint
                  ? dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--accent-primary)' }, tr('modTakeawayLabel')), mod.blueprint.takeaway)
                  : null,
                rec.reflection
                  ? dom.el(
                      'div',
                      { style: 'background:var(--bg-code);border:1px solid var(--border-subtle);border-radius:6px;padding:8px 10px;font-size:12px;color:var(--text-secondary)' },
                      dom.el('strong', { style: 'color:var(--accent-primary)' }, tr('bpFpNote')),
                      rec.reflection
                    )
                  : null
              );
            })
          )
        )
      );
    }

    container.appendChild(
      dom.el(
        'div',
        { className: 'sector-head', style: 'margin-bottom:12px' },
        dom.el('h2', { className: 'sector-name' }, tr('bpRpgSection', { cleared: clearedCount, total: localizedCatalog.TICKETS.length }))
      )
    );
    container.appendChild(grid);
  }

  return {
    renderBoardView,
    renderBlueprintsView
  };
});
