(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../i18n/index.js'),
      require('../engine/recommender.js'),
      require('./render-onboarding.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, i18n, recommenderMod, onboardingUi) {
  'use strict';

  function renderDeltaChips(delta, lang) {
    if (!delta) return null;
    const tr = (key) => i18n.t(lang, key);
    const entries = [
      { key: 'sla', label: tr('metricSla') },
      { key: 'budget', label: tr('metricBudget') },
      { key: 'security', label: tr('metricSecurity') }
    ].filter((e) => delta[e.key] && delta[e.key] !== 0);

    if (entries.length === 0) return null;
    return dom.el(
      'div',
      { className: 'delta-chips' },
      entries.map((e) => {
        const val = delta[e.key];
        const sign = val > 0 ? '+' : '';
        return dom.el(
          'span',
          { className: `delta-chip ${val > 0 ? 'pos' : 'neg'}` },
          `${e.label} ${sign}${val}%`
        );
      })
    );
  }

  function renderFeedbackBox(feedback, lang) {
    if (!feedback) return null;
    const tr = (key) => i18n.t(lang, key);
    return dom.el(
      'div',
      { className: `feedback-box ${feedback.ok ? 'ok' : 'fail'}` },
      dom.el('div', { className: 'feedback-title' }, feedback.title),
      dom.el('div', { style: 'font-size:13px;color:var(--text-primary)' }, feedback.detail),
      feedback.breakdown
        ? dom.el(
            'div',
            { style: 'margin-top:8px;font-size:13px;color:var(--text-secondary);border-top:1px solid var(--border-subtle);padding-top:8px' },
            dom.el('strong', { style: 'color:var(--accent-primary)' }, tr('breakdownLabel')),
            feedback.breakdown
          )
        : null,
      Array.isArray(feedback.selfCheckPoints) && feedback.selfCheckPoints.length > 0
        ? dom.el(
            'div',
            { style: 'margin-top:10px;border-top:1px solid var(--border-subtle);padding-top:8px' },
            dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--status-ok);margin-bottom:4px' }, tr('selfCheckTitle')),
            dom.el(
              'ul',
              { className: 'check-list' },
              feedback.selfCheckPoints.map((pt) => dom.el('li', null, pt))
            )
          )
        : null,
      renderDeltaChips(feedback.metricDelta || feedback.recovery, lang)
    );
  }

  function renderTerminalPanel(session, ticket, lang) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const logs = session.logs && session.logs.length > 0 ? session.logs : ticket.brief.initialLogs;
    return dom.el(
      'aside',
      { className: 'terminal-panel', 'aria-label': tr('terminalTitle', { id: ticket.id }) },
      dom.el(
        'div',
        { className: 'terminal-head' },
        dom.el('span', null, dom.el('span', { className: 'terminal-dot' }), tr('terminalTitle', { id: ticket.id })),
        dom.el('span', null, tr('terminalMistakes', { count: session.mistakes }))
      ),
      dom.el(
        'div',
        { className: 'terminal-body' },
        logs.map((line) => {
          let cls = 'log-line';
          if (/\[(ALERT|FAIL|ERROR|CRITICAL|GUARDRAILS-FAIL|SEC-SCAN)\]/.test(line)) cls += ' log-err';
          else if (/\[(OK|RESOLVED|GUARDRAILS|CANARY|GO-LIVE|EVAL-GATE|FINOPS|NET-TEST|IAM-VERIFY)\]/.test(line)) cls += ' log-ok';
          else if (/\[(WARN|HINT|CANARY-WARN|POSTMORTEM|INTERVIEW)\]/.test(line)) cls += ' log-warn';
          return dom.el('div', { className: cls }, line);
        })
      )
    );
  }

  function renderStage1Triage(ticket, session, draft, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const selectedSet = new Set(draft.selectedLines || []);
    const buggySet = new Set(ticket.triage.buggyLines);
    const letters = ['A', 'B', 'C', 'D'];

    const codeLines = ticket.triage.lines.map((lineText, idx) => {
      const lineNum = idx + 1;
      const isSelected = selectedSet.has(lineNum);
      const isVerifiedBug = session.triagePassed && buggySet.has(lineNum);
      const cls = [
        'code-line-btn',
        isVerifiedBug ? 'verified-bug' : isSelected ? 'selected' : ''
      ]
        .filter(Boolean)
        .join(' ');

      return dom.el(
        'button',
        {
          type: 'button',
          className: cls,
          disabled: session.triagePassed,
          onClick: () => handlers.onToggleCodeLine(lineNum)
        },
        dom.el('span', { className: 'line-num' }, String(lineNum)),
        dom.el('span', { className: 'line-code' }, lineText || ' '),
        isVerifiedBug
          ? dom.el('span', { className: 'line-flag ok' }, tr('flagRootCause'))
          : isSelected
          ? dom.el('span', { className: 'line-flag' }, tr('flagSelected'))
          : dom.el('span', null, '')
      );
    });

    const optionsList = ticket.triage.options.map((opt, idx) =>
      dom.el(
        'button',
        {
          type: 'button',
          className: `option-card${draft.selectedOptionId === opt.id ? ' selected' : ''}`,
          disabled: session.triagePassed,
          onClick: () => handlers.onSelectTriageOption(opt.id)
        },
        dom.el('span', { className: 'option-key' }, letters[idx] || String(idx + 1)),
        dom.el('span', null, opt.label)
      )
    );

    return dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, tr('stage1Kicker')),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, tr('stage1Title')),
      dom.el('p', { style: 'margin:0 0 14px;font-size:14px;color:var(--text-secondary)' }, ticket.triage.prompt),
      dom.el(
        'div',
        { className: 'code-window' },
        dom.el(
          'div',
          { className: 'code-header' },
          dom.el('span', null, `${ticket.triage.fileName} (${ticket.triage.language})`),
          dom.el('span', null, tr('codeLineStats', { selected: selectedSet.size, target: ticket.triage.buggyLines.length }))
        ),
        dom.el('div', { className: 'code-lines' }, codeLines)
      ),
      dom.el('div', { style: 'font-size:13px;font-weight:700;margin-bottom:8px' }, tr('chooseFixLabel')),
      dom.el('div', { className: 'option-list' }, optionsList),
      session.lastFeedback && session.lastFeedback.stage === 'triage' ? renderFeedbackBox(session.lastFeedback, lang) : null,
      dom.el(
        'div',
        { className: 'action-row' },
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            disabled: session.triagePassed,
            onClick: handlers.onRequestHint
          },
          session.hintUsed ? tr('btnHintUsed') : tr('btnHint')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary',
            onClick: handlers.onSubmitTriage
          },
          tr('btnSubmitTriage')
        )
      )
    );
  }

  function renderStage2Guardrails(ticket, session, draft, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const assignments = draft.slotAssignments || {};
    const usedCardIds = new Set(Object.values(assignments).filter(Boolean));
    const slotResultMap = {};
    if (session.lastFeedback && session.lastFeedback.stage === 'guardrails' && Array.isArray(session.lastFeedback.slotResults)) {
      session.lastFeedback.slotResults.forEach((r) => {
        slotResultMap[r.slotId] = r;
      });
    }

    const slotNodes = ticket.guardrails.slots.map((slot, idx) => {
      const assignedId = assignments[slot.id];
      const assignedCard = assignedId ? ticket.guardrails.cards.find((c) => c.id === assignedId) : null;
      const isActive = draft.activeSlotId === slot.id;
      const result = slotResultMap[slot.id];
      const cls = [
        'slot-box',
        isActive ? 'active-slot' : '',
        assignedCard ? 'filled' : '',
        result ? (result.correct ? 'slot-ok' : 'slot-err') : ''
      ]
        .filter(Boolean)
        .join(' ');

      return dom.el(
        'div',
        {
          className: cls,
          role: 'button',
          tabindex: '0',
          onClick: () => handlers.onClickSlot(slot.id),
          onKeydown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlers.onClickSlot(slot.id);
            }
          }
        },
        dom.el('div', { className: 'slot-label' }, `${idx + 1}. ${slot.label}`),
        assignedCard
          ? dom.el(
              'div',
              null,
              dom.el('div', { style: 'font-size:13px;font-weight:700' }, assignedCard.title),
              dom.el('div', { style: 'font-size:12px;color:var(--text-muted);margin-top:2px' }, tr('slotRemoveHint'))
            )
          : dom.el(
              'div',
              { style: 'font-size:12px;color:var(--text-muted)' },
              isActive ? tr('slotActiveHint') : tr('slotEmptyHint')
            )
      );
    });

    const cardNodes = ticket.guardrails.cards.map((card) => {
      const isUsed = usedCardIds.has(card.id);
      return dom.el(
        'button',
        {
          type: 'button',
          className: 'pool-card',
          disabled: isUsed,
          onClick: () => handlers.onPickGuardrailCard(card.id)
        },
        dom.el(
          'div',
          { className: 'pool-card-head' },
          dom.el('span', { className: 'pool-card-title' }, card.title),
          isUsed
            ? dom.el(
                'span',
                { className: 'pool-card-head-tags' },
                dom.el('span', { className: 'pool-card-used' }, tr('cardUsedTag')),
                dom.el('span', { className: 'tag' }, card.tag)
              )
            : dom.el('span', { className: 'tag' }, card.tag)
        ),
        dom.el('div', { className: 'pool-card-detail' }, card.detail)
      );
    });

    return dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, tr('stage2Kicker')),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, tr('stage2Title')),
      dom.el('p', { style: 'margin:0 0 14px;font-size:14px;color:var(--text-secondary)' }, ticket.guardrails.prompt),
      session.lastFeedback && session.lastFeedback.stage === 'triage' && session.lastFeedback.ok
        ? renderFeedbackBox(session.lastFeedback, lang)
        : null,
      dom.el(
        'div',
        { className: 'assembly-grid' },
        dom.el(
          'div',
          null,
          dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:8px' }, tr('slotsHeader')),
          dom.el('div', { className: 'slot-list' }, slotNodes)
        ),
        dom.el(
          'div',
          null,
          dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:8px' }, tr('cardsHeader')),
          dom.el('div', { className: 'card-pool' }, cardNodes)
        )
      ),
      session.lastFeedback && session.lastFeedback.stage === 'guardrails' ? renderFeedbackBox(session.lastFeedback, lang) : null,
      dom.el(
        'div',
        { className: 'action-row' },
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost btn-sm',
            onClick: handlers.onClearSlots
          },
          tr('btnClearSlots')
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary',
            onClick: handlers.onSubmitGuardrails
          },
          tr('btnSubmitGuardrails')
        )
      )
    );
  }

  function renderStage3Defense(ticket, session, draft, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const letters = ['A', 'B', 'C', 'D'];
    const minLen = ticket.defense.minReasonLength || 12;
    const currentLen = (draft.predictionReason || '').trim().length;

    const counterNode = dom.el(
      'div',
      {
        style: `font-size:12px;font-family:var(--font-mono);color:${currentLen >= minLen ? 'var(--status-ok)' : 'var(--text-muted)'}`
      },
      tr('reasonCounter', { len: currentLen, min: minLen, ok: currentLen >= minLen ? ' ✓' : '' })
    );

    const predictSection = dom.el(
      'div',
      { className: 'card', style: 'margin-bottom:16px' },
      dom.el('div', { className: 'hero-kicker' }, tr('stage3aKicker')),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, tr('stage3aTitle')),
      dom.el('p', { style: 'margin:0 0 12px;font-size:14px;color:var(--text-secondary)' }, ticket.defense.predictPrompt),
      session.lastFeedback && session.lastFeedback.stage === 'guardrails' && session.lastFeedback.ok
        ? renderFeedbackBox(session.lastFeedback, lang)
        : null,
      dom.el(
        'div',
        { className: 'option-list' },
        ticket.defense.boundaryOptions.map((opt, idx) =>
          dom.el(
            'button',
            {
              type: 'button',
              className: `option-card${draft.selectedBoundaryId === opt.id ? ' selected' : ''}`,
              disabled: session.predictionPassed,
              onClick: () => handlers.onSelectBoundaryOption(opt.id)
            },
            dom.el('span', { className: 'option-key' }, letters[idx] || String(idx + 1)),
            dom.el('span', null, opt.label)
          )
        )
      ),
      dom.el('label', { style: 'display:block;font-size:13px;font-weight:700;margin-bottom:6px' }, tr('reasonLabel', { min: minLen })),
      dom.el('textarea', {
        className: 'reason-textarea',
        placeholder: tr('reasonPlaceholder'),
        value: draft.predictionReason || '',
        disabled: session.predictionPassed,
        onInput: (e) => {
          handlers.onUpdateReasonDraft(e.target.value);
          const len = e.target.value.trim().length;
          counterNode.textContent = tr('reasonCounter', { len, min: minLen, ok: len >= minLen ? ' ✓' : '' });
          counterNode.style.color = len >= minLen ? 'var(--status-ok)' : 'var(--text-muted)';
        }
      }),
      dom.el(
        'div',
        { className: 'action-row', style: 'margin-top:4px' },
        counterNode,
        !session.predictionPassed
          ? dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: handlers.onSubmitPrediction
              },
              tr('btnDeploy')
            )
          : dom.el('span', { style: 'font-size:13px;color:var(--status-ok);font-weight:700' }, tr('canaryDone'))
      ),
      session.lastFeedback && session.lastFeedback.stage === 'predict' ? renderFeedbackBox(session.lastFeedback, lang) : null
    );

    if (!session.predictionPassed) {
      return dom.el('div', null, predictSection);
    }

    const interviewSection = dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, `STAGE 3B · ${ticket.defense.interview.role}`),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, tr('stage3bTitle')),
      dom.el(
        'p',
        { style: 'margin:0 0 14px;font-size:15px;font-weight:600;color:var(--text-primary)' },
        ticket.defense.interview.question
      ),
      dom.el(
        'div',
        { className: 'option-list' },
        ticket.defense.interview.options.map((opt, idx) =>
          dom.el(
            'button',
            {
              type: 'button',
              className: `option-card${draft.selectedInterviewId === opt.id ? ' selected' : ''}`,
              onClick: () => handlers.onSelectInterviewOption(opt.id)
            },
            dom.el('span', { className: 'option-key' }, letters[idx] || String(idx + 1)),
            dom.el('span', null, opt.label)
          )
        )
      ),
      session.lastFeedback && session.lastFeedback.stage === 'interview' ? renderFeedbackBox(session.lastFeedback, lang) : null,
      dom.el(
        'div',
        { className: 'action-row' },
        dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, tr('interviewHint')),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-success',
            onClick: handlers.onSubmitInterview
          },
          tr('btnSubmitInterview')
        )
      )
    );

    return dom.el('div', null, predictSection, interviewSection);
  }

  function renderCompletedStage(ticket, session, localizedCatalog, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const nextTicket = localizedCatalog.TICKETS.find((t) => t.order === ticket.order + 1) || null;
    const grade = (session.lastFeedback && session.lastFeedback.grade) || 'A';

    return dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, tr('doneKicker')),
      dom.el(
        'div',
        { style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px' },
        dom.el('h2', { style: 'margin:0;font-size:22px' }, tr('doneTitle', { id: ticket.id })),
        dom.el('span', { className: `grade-pill grade-${grade}`, style: 'font-size:14px;padding:4px 12px' }, tr('gradeLabel', { grade }))
      ),
      session.lastFeedback ? renderFeedbackBox(session.lastFeedback, lang) : null,
      dom.el(
        'div',
        { className: 'blueprint-card', style: 'margin-top:14px;background:var(--bg-elevated)' },
        dom.el('div', { className: 'hero-kicker' }, tr('doneBlueprintKicker')),
        dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
        dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--status-ok)' }, tr('bpPattern')), ticket.blueprint.pattern),
        dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--text-danger)' }, tr('bpAntiPattern')), ticket.blueprint.antiPattern),
        dom.el(
          'ul',
          { className: 'check-list' },
          ticket.blueprint.checklist.map((item) => dom.el('li', null, item))
        ),
        dom.el(
          'div',
          { className: 'tag-row' },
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
      ),
      dom.el(
        'div',
        { className: 'action-row', style: 'margin-top:18px' },
        dom.el(
          'div',
          { style: 'display:flex;gap:8px;flex-wrap:wrap' },
          dom.el('button', { type: 'button', className: 'btn', onClick: () => handlers.onNavigate('rpg') }, tr('btnBackBoard')),
          dom.el('button', { type: 'button', className: 'btn btn-ghost', onClick: () => handlers.onOpenTicket(ticket.id) }, tr('btnReplay'))
        ),
        nextTicket
          ? dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: () => handlers.onOpenTicket(nextTicket.id)
              },
              tr('btnNextTicket', { id: nextTicket.id })
            )
          : dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-success',
                onClick: () => handlers.onNavigate('blueprints')
              },
              tr('btnAllDone')
            )
      )
    );
  }

  function renderPrimerCard(ticket, lang) {
    if (!ticket.primer) return null;
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const defaultOpen = ticket.sectorId === 'sector-0' || ticket.sectorId === 'sector-1';
    return dom.el(
      'details',
      { className: 'primer-card', open: defaultOpen ? '' : null },
      dom.el(
        'summary',
        { className: 'primer-summary' },
        dom.el('span', null, tr('primerTitle', { level: ticket.level })),
        dom.el('span', { className: 'primer-toggle-hint' }, tr('primerToggle'))
      ),
      dom.el(
        'div',
        { className: 'primer-body' },
        dom.el('div', null, ticket.primer.summary),
        dom.el(
          'div',
          { className: 'term-grid' },
          ticket.primer.terms.map((item) =>
            dom.el(
              'div',
              { className: 'term-item' },
              dom.el('div', { className: 'term-name' }, item.term),
              dom.el('div', { className: 'term-meaning' }, item.meaning)
            )
          )
        ),
        ticket.primer.tip ? dom.el('div', { className: 'primer-tip' }, `💡 ${ticket.primer.tip}`) : null
      )
    );
  }

  function renderIncidentView(container, state, ticket, session, draft, localizedCatalog, lang, handlers, localizedTracks) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);

    const header = dom.el(
      'div',
      { className: 'incident-header' },
      dom.el(
        'div',
        null,
        dom.el(
          'div',
          { style: 'display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap' },
          dom.el(
            'span',
            { className: `level-badge${ticket.sectorId === 'sector-0' ? ' level-zero' : ''}` },
            ticket.level
          ),
          dom.el('span', { className: `sev-badge sev-${ticket.severity}` }, ticket.severity),
          dom.el('span', { className: 'ticket-id' }, `${ticket.id} · ${ticket.brief.environment}`)
        ),
        dom.el('h1', { className: 'hero-title', style: 'margin-bottom:4px' }, ticket.title),
        dom.el('div', { className: 'sector-sub' }, ticket.subtitle)
      ),
      dom.el(
        'button',
        {
          type: 'button',
          className: 'btn',
          onClick: () => handlers.onNavigate('rpg')
        },
        tr('btnBackBoard')
      )
    );

    const stepper = dom.el(
      'div',
      { className: 'stepper' },
      dom.el(
        'div',
        { className: `step-chip${session.triagePassed ? ' done' : session.stage === 'triage' ? ' active' : ''}` },
        session.triagePassed ? tr('step1Done') : tr('step1')
      ),
      dom.el(
        'div',
        { className: `step-chip${session.guardrailsPassed ? ' done' : session.stage === 'guardrails' ? ' active' : ''}` },
        session.guardrailsPassed ? tr('step2Done') : tr('step2')
      ),
      dom.el(
        'div',
        { className: `step-chip${session.interviewPassed ? ' done' : session.stage === 'defense' ? ' active' : ''}` },
        session.interviewPassed ? tr('step3Done') : tr('step3')
      )
    );

    const briefBox = dom.el(
      'div',
      { className: 'brief-box' },
      dom.el(
        'div',
        { className: 'brief-meta' },
        dom.el('span', null, tr('briefTime', { time: ticket.brief.alertTime })),
        dom.el('span', null, tr('briefEnv', { env: ticket.brief.environment }))
      ),
      dom.el('div', { style: 'font-size:14px;margin-bottom:4px' }, dom.el('strong', null, tr('briefSymptom')), ticket.brief.symptom),
      dom.el('div', { style: 'font-size:13px;color:var(--text-secondary)' }, dom.el('strong', { style: 'color:var(--status-warn)' }, tr('briefImpact')), ticket.brief.businessImpact)
    );

    let stageNode = null;
    if (session.stage === 'triage') {
      stageNode = renderStage1Triage(ticket, session, draft, lang, handlers);
    } else if (session.stage === 'guardrails') {
      stageNode = renderStage2Guardrails(ticket, session, draft, lang, handlers);
    } else if (session.stage === 'defense') {
      stageNode = renderStage3Defense(ticket, session, draft, lang, handlers);
    } else {
      stageNode = renderCompletedStage(ticket, session, localizedCatalog, lang, handlers);
    }

    const jitModules = recommenderMod && typeof recommenderMod.getJustInTimeModulesForTicket === 'function'
      ? recommenderMod.getJustInTimeModulesForTicket(ticket, state, localizedTracks)
      : [];
    const jitNode = onboardingUi && typeof onboardingUi.renderJustInTimeIncidentCard === 'function'
      ? onboardingUi.renderJustInTimeIncidentCard(ticket, session, jitModules, lang, handlers)
      : null;

    container.appendChild(header);
    container.appendChild(stepper);
    container.appendChild(
      dom.el(
        'div',
        { className: 'incident-layout' },
        dom.el('div', null, briefBox, renderPrimerCard(ticket, lang), stageNode, jitNode),
        renderTerminalPanel(session, ticket, lang)
      )
    );
  }

  function renderOutageModal(container, outage, lang, handlers) {
    dom.clearNode(container);
    if (!outage) return;
    const tr = (key, vars) => i18n.t(lang, key, vars);

    const backdrop = dom.el(
      'div',
      { className: 'modal-backdrop', role: 'dialog', 'aria-modal': 'true' },
      dom.el(
        'div',
        { className: 'modal-card' },
        dom.el('div', { className: 'hero-kicker', style: 'color:var(--status-danger)' }, tr('outageKicker')),
        dom.el('h2', { style: 'margin:0 0 10px;font-size:20px' }, tr('outageTitle')),
        dom.el(
          'ul',
          { className: 'check-list', style: 'margin-bottom:12px;color:var(--text-danger)' },
          outage.causes.map((c) => dom.el('li', null, c))
        ),
        dom.el('p', { style: 'font-size:13px;color:var(--text-secondary);margin:0 0 18px' }, tr('outageLastSignal', { msg: outage.lastMessage })),
        dom.el(
          'div',
          { className: 'action-row' },
          dom.el('button', { type: 'button', className: 'btn btn-ghost', onClick: () => handlers.onNavigate('rpg') }, tr('outageBack')),
          dom.el('button', { type: 'button', className: 'btn btn-primary', onClick: handlers.onRecoverOutage }, tr('outageRecover'))
        )
      )
    );

    container.appendChild(backdrop);
  }

  return {
    renderIncidentView,
    renderOutageModal
  };
});
