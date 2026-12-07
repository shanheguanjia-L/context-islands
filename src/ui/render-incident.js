(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./dom.js'), require('../data/catalog.js'));
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, catalog) {
  'use strict';

  function renderDeltaChips(delta) {
    if (!delta) return null;
    const entries = [
      { key: 'sla', label: 'SLA' },
      { key: 'budget', label: '預算' },
      { key: 'security', label: '資安' }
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

  function renderFeedbackBox(feedback) {
    if (!feedback) return null;
    return dom.el(
      'div',
      { className: `feedback-box ${feedback.ok ? 'ok' : 'fail'}` },
      dom.el('div', { className: 'feedback-title' }, feedback.title),
      dom.el('div', { style: 'font-size:13px;color:var(--text-primary)' }, feedback.detail),
      feedback.breakdown
        ? dom.el(
            'div',
            { style: 'margin-top:8px;font-size:13px;color:var(--text-secondary);border-top:1px solid var(--border-subtle);padding-top:8px' },
            dom.el('strong', { style: 'color:var(--accent-primary)' }, '逐行解析：'),
            feedback.breakdown
          )
        : null,
      Array.isArray(feedback.selfCheckPoints) && feedback.selfCheckPoints.length > 0
        ? dom.el(
            'div',
            { style: 'margin-top:10px;border-top:1px solid var(--border-subtle);padding-top:8px' },
            dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--status-ok);margin-bottom:4px' }, '請對照你的預測理由與以下 L4 檢核點：'),
            dom.el(
              'ul',
              { className: 'check-list' },
              feedback.selfCheckPoints.map((pt) => dom.el('li', null, pt))
            )
          )
        : null,
      renderDeltaChips(feedback.metricDelta || feedback.recovery)
    );
  }

  function renderTerminalPanel(session, ticket) {
    const logs = session.logs && session.logs.length > 0 ? session.logs : ticket.brief.initialLogs;
    return dom.el(
      'aside',
      { className: 'terminal-panel', 'aria-label': '即時系統日誌' },
      dom.el(
        'div',
        { className: 'terminal-head' },
        dom.el('span', null, dom.el('span', { className: 'terminal-dot' }), `LIVE TELEMETRY · ${ticket.id}`),
        dom.el('span', null, `失誤：${session.mistakes}`)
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

  function renderStage1Triage(ticket, session, draft, handlers) {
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
          ? dom.el('span', { className: 'line-flag ok' }, 'ROOT CAUSE')
          : isSelected
          ? dom.el('span', { className: 'line-flag' }, '已標記')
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
      dom.el('div', { className: 'hero-kicker' }, 'STAGE 1 / 3 · CODE & CONFIG TRIAGE'),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, '逐行找碴與根因修復'),
      dom.el('p', { style: 'margin:0 0 14px;font-size:14px;color:var(--text-secondary)' }, ticket.triage.prompt),
      dom.el(
        'div',
        { className: 'code-window' },
        dom.el(
          'div',
          { className: 'code-header' },
          dom.el('span', null, `${ticket.triage.fileName} (${ticket.triage.language})`),
          dom.el('span', null, `已標記 ${selectedSet.size} 行 · 目標共 ${ticket.triage.buggyLines.length} 處問題行`)
        ),
        dom.el('div', { className: 'code-lines' }, codeLines)
      ),
      dom.el('div', { style: 'font-size:13px;font-weight:700;margin-bottom:8px' }, '選擇修復方案：'),
      dom.el('div', { className: 'option-list' }, optionsList),
      session.lastFeedback && session.lastFeedback.stage === 'triage' ? renderFeedbackBox(session.lastFeedback) : null,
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
          session.hintUsed ? '已使用靜態掃描提示' : '🔍 啟用靜態掃描提示（預算 -5%）'
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary',
            onClick: handlers.onSubmitTriage
          },
          '送出根因排查與修法 →'
        )
      )
    );
  }

  function renderStage2Guardrails(ticket, session, draft, handlers) {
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
              dom.el('div', { style: 'font-size:12px;color:var(--text-muted);margin-top:2px' }, '點擊此槽位可移除重選')
            )
          : dom.el(
              'div',
              { style: 'font-size:12px;color:var(--text-muted)' },
              isActive ? '← 目前選中槽位：請點右側組件卡片填入' : '點擊選取此槽位，或直接點右側卡片依序填入'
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
          dom.el('span', { className: 'tag' }, card.tag)
        ),
        dom.el('div', { className: 'pool-card-detail' }, card.detail)
      );
    });

    return dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, 'STAGE 2 / 3 · ARCHITECTURE & GUARDRAILS'),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, '組裝多層防線與架構護欄'),
      dom.el('p', { style: 'margin:0 0 14px;font-size:14px;color:var(--text-secondary)' }, ticket.guardrails.prompt),
      session.lastFeedback && session.lastFeedback.stage === 'triage' && session.lastFeedback.ok
        ? renderFeedbackBox(session.lastFeedback)
        : null,
      dom.el(
        'div',
        { className: 'assembly-grid' },
        dom.el(
          'div',
          null,
          dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:8px' }, '系統管線槽位（點擊清空或指定）'),
          dom.el('div', { className: 'slot-list' }, slotNodes)
        ),
        dom.el(
          'div',
          null,
          dom.el('div', { style: 'font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:8px' }, '可選護欄組件（點擊填入槽位）'),
          dom.el('div', { className: 'card-pool' }, cardNodes)
        )
      ),
      session.lastFeedback && session.lastFeedback.stage === 'guardrails' ? renderFeedbackBox(session.lastFeedback) : null,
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
          '清空全部槽位'
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-primary',
            onClick: handlers.onSubmitGuardrails
          },
          '驗證架構護欄配置 →'
        )
      )
    );
  }

  function renderStage3Defense(ticket, session, draft, handlers) {
    const letters = ['A', 'B', 'C', 'D'];
    const minLen = ticket.defense.minReasonLength || 12;
    const currentLen = (draft.predictionReason || '').trim().length;

    const counterNode = dom.el(
      'div',
      {
        style: `font-size:12px;font-family:var(--font-mono);color:${currentLen >= minLen ? 'var(--status-ok)' : 'var(--text-muted)'}`
      },
      `預測理由字數：${currentLen} / ${minLen} 字${currentLen >= minLen ? ' ✓' : ''}`
    );

    const predictSection = dom.el(
      'div',
      { className: 'card', style: 'margin-bottom:16px' },
      dom.el('div', { className: 'hero-kicker' }, 'STAGE 3A · PREDICT BEFORE DEPLOY'),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, '先預測邊界失效，再執行金絲雀部署'),
      dom.el('p', { style: 'margin:0 0 12px;font-size:14px;color:var(--text-secondary)' }, ticket.defense.predictPrompt),
      session.lastFeedback && session.lastFeedback.stage === 'guardrails' && session.lastFeedback.ok
        ? renderFeedbackBox(session.lastFeedback)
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
      dom.el('label', { style: 'display:block;font-size:13px;font-weight:700;margin-bottom:6px' }, '用自己的話寫下為什麼這個邊界會出事（至少 12 字，會收錄進你的實戰圖鑑）：'),
      dom.el('textarea', {
        className: 'reason-textarea',
        placeholder: '例如：因為只改了 X，當遇到 Y 情境時仍然會觸發 Z...',
        value: draft.predictionReason || '',
        disabled: session.predictionPassed,
        onInput: (e) => {
          handlers.onUpdateReasonDraft(e.target.value);
          const len = e.target.value.trim().length;
          counterNode.textContent = `預測理由字數：${len} / ${minLen} 字${len >= minLen ? ' ✓' : ''}`;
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
              '鎖定預測並執行金絲雀部署 →'
            )
          : dom.el('span', { style: 'font-size:13px;color:var(--status-ok);font-weight:700' }, '✓ 金絲雀驗證完成')
      ),
      session.lastFeedback && session.lastFeedback.stage === 'predict' ? renderFeedbackBox(session.lastFeedback) : null
    );

    if (!session.predictionPassed) {
      return dom.el('div', null, predictSection);
    }

    const interviewSection = dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, `STAGE 3B · ${ticket.defense.interview.role}`),
      dom.el('h2', { style: 'margin:0 0 8px;font-size:18px' }, 'L4 面試官逐行追問'),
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
      session.lastFeedback && session.lastFeedback.stage === 'interview' ? renderFeedbackBox(session.lastFeedback) : null,
      dom.el(
        'div',
        { className: 'action-row' },
        dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, '通過追問即可結案、回復指標 +10% 並解鎖架構實戰卡'),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-success',
            onClick: handlers.onSubmitInterview
          },
          '提交回答並結案 ✓'
        )
      )
    );

    return dom.el('div', null, predictSection, interviewSection);
  }

  function renderCompletedStage(ticket, session, handlers) {
    const nextTicket = catalog.TICKETS.find((t) => t.order === ticket.order + 1) || null;
    const grade = (session.lastFeedback && session.lastFeedback.grade) || 'A';

    return dom.el(
      'div',
      { className: 'card' },
      dom.el('div', { className: 'hero-kicker' }, 'INCIDENT RESOLVED · POSTMORTEM COMPLETE'),
      dom.el(
        'div',
        { style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px' },
        dom.el('h2', { style: 'margin:0;font-size:22px' }, `工單 ${ticket.id} 結案成功`),
        dom.el('span', { className: `grade-pill grade-${grade}`, style: 'font-size:14px;padding:4px 12px' }, `評級 ${grade}`)
      ),
      session.lastFeedback ? renderFeedbackBox(session.lastFeedback) : null,
      dom.el(
        'div',
        { className: 'blueprint-card', style: 'margin-top:14px;background:var(--bg-elevated)' },
        dom.el('div', { className: 'hero-kicker' }, '已解鎖架構實戰卡'),
        dom.el('h3', { className: 'ticket-title' }, ticket.blueprint.title),
        dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--status-ok)' }, '核心模式：'), ticket.blueprint.pattern),
        dom.el('div', { style: 'font-size:13px' }, dom.el('strong', { style: 'color:var(--status-danger)' }, '反模式陷阱：'), ticket.blueprint.antiPattern),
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
                style: 'color:var(--accent-primary);border-color:rgba(56,189,248,0.35)'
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
          dom.el('button', { type: 'button', className: 'btn', onClick: () => handlers.onNavigate('board') }, '← 回任務看板'),
          dom.el('button', { type: 'button', className: 'btn btn-ghost', onClick: () => handlers.onOpenTicket(ticket.id) }, '重刷本關（拚 S 評級）')
        ),
        nextTicket
          ? dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: () => handlers.onOpenTicket(nextTicket.id)
              },
              `接下一張工單：${nextTicket.id} →`
            )
          : dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-success',
                onClick: () => handlers.onNavigate('blueprints')
              },
              '全 15 關完訓！檢視完整 L0→L4 圖鑑 →'
            )
      )
    );
  }

  function renderPrimerCard(ticket) {
    if (!ticket.primer) return null;
    const defaultOpen = ticket.sectorId === 'sector-0' || ticket.sectorId === 'sector-1';
    return dom.el(
      'details',
      { className: 'primer-card', open: defaultOpen ? '' : null },
      dom.el(
        'summary',
        { className: 'primer-summary' },
        dom.el('span', null, `📖 30 秒白話觀念速讀（${ticket.level}｜新手先看這裡再動手）`),
        dom.el('span', { style: 'font-size:11px;color:var(--text-muted);font-weight:400' }, '點擊展開 / 收合')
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

  function renderIncidentView(container, state, ticket, session, draft, handlers) {
    dom.clearNode(container);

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
          onClick: () => handlers.onNavigate('board')
        },
        '← 返回任務看板'
      )
    );

    const stepper = dom.el(
      'div',
      { className: 'stepper' },
      dom.el(
        'div',
        { className: `step-chip${session.triagePassed ? ' done' : session.stage === 'triage' ? ' active' : ''}` },
        session.triagePassed ? '✓ 1. 逐行找碴' : '1. 逐行找碴'
      ),
      dom.el(
        'div',
        { className: `step-chip${session.guardrailsPassed ? ' done' : session.stage === 'guardrails' ? ' active' : ''}` },
        session.guardrailsPassed ? '✓ 2. 護欄組裝' : '2. 護欄組裝'
      ),
      dom.el(
        'div',
        { className: `step-chip${session.interviewPassed ? ' done' : session.stage === 'defense' ? ' active' : ''}` },
        session.interviewPassed ? '✓ 3. 預測與 L4 追問' : '3. 預測與 L4 追問'
      )
    );

    const briefBox = dom.el(
      'div',
      { className: 'brief-box' },
      dom.el(
        'div',
        { className: 'brief-meta' },
        dom.el('span', null, `告警時間：${ticket.brief.alertTime}`),
        dom.el('span', null, `環境：${ticket.brief.environment}`)
      ),
      dom.el('div', { style: 'font-size:14px;margin-bottom:4px' }, dom.el('strong', null, '事故現象：'), ticket.brief.symptom),
      dom.el('div', { style: 'font-size:13px;color:var(--text-secondary)' }, dom.el('strong', { style: 'color:var(--status-warn)' }, '業務影響：'), ticket.brief.businessImpact)
    );

    let stageNode = null;
    if (session.stage === 'triage') {
      stageNode = renderStage1Triage(ticket, session, draft, handlers);
    } else if (session.stage === 'guardrails') {
      stageNode = renderStage2Guardrails(ticket, session, draft, handlers);
    } else if (session.stage === 'defense') {
      stageNode = renderStage3Defense(ticket, session, draft, handlers);
    } else {
      stageNode = renderCompletedStage(ticket, session, handlers);
    }

    container.appendChild(header);
    container.appendChild(stepper);
    container.appendChild(
      dom.el(
        'div',
        { className: 'incident-layout' },
        dom.el('div', null, briefBox, renderPrimerCard(ticket), stageNode),
        renderTerminalPanel(session, ticket)
      )
    );
  }

  function renderOutageModal(container, outage, handlers) {
    dom.clearNode(container);
    if (!outage) return;

    const backdrop = dom.el(
      'div',
      { className: 'modal-backdrop', role: 'dialog', 'aria-modal': 'true' },
      dom.el(
        'div',
        { className: 'modal-card' },
        dom.el('div', { className: 'hero-kicker', style: 'color:var(--status-danger)' }, 'P0 INCIDENT ESCALATION'),
        dom.el('h2', { style: 'margin:0 0 10px;font-size:20px' }, '系統指標歸零：觸發緊急回滾'),
        dom.el(
          'ul',
          { className: 'check-list', style: 'margin-bottom:12px;color:#fda4af' },
          outage.causes.map((c) => dom.el('li', null, c))
        ),
        dom.el('p', { style: 'font-size:13px;color:var(--text-secondary);margin:0 0 18px' }, `最後失敗訊號：${outage.lastMessage}`),
        dom.el(
          'div',
          { className: 'action-row' },
          dom.el('button', { type: 'button', className: 'btn btn-ghost', onClick: () => handlers.onNavigate('board') }, '先回看板休整'),
          dom.el('button', { type: 'button', className: 'btn btn-primary', onClick: handlers.onRecoverOutage }, '執行緊急回滾（恢復至 60% 重試本關）')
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
