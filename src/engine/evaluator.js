(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const stateMod = require('./state.js');
    module.exports = factory(stateMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (stateMod) {
  'use strict';

  const GRADE_RANK = { S: 3, A: 2, B: 1 };

  function computeGrade(mistakes) {
    if (mistakes <= 0) return 'S';
    if (mistakes <= 2) return 'A';
    return 'B';
  }

  function pickBetterGrade(prevGrade, nextGrade) {
    if (!prevGrade) return nextGrade;
    return (GRADE_RANK[nextGrade] || 0) > (GRADE_RANK[prevGrade] || 0) ? nextGrade : prevGrade;
  }

  function normalizeLineList(lines) {
    if (!Array.isArray(lines)) return [];
    const set = new Set();
    for (const n of lines) {
      const parsed = Number(n);
      if (Number.isInteger(parsed) && parsed > 0) set.add(parsed);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function sumDeltas(a, b) {
    return {
      sla: (a && a.sla ? a.sla : 0) + (b && b.sla ? b.sla : 0),
      budget: (a && a.budget ? a.budget : 0) + (b && b.budget ? b.budget : 0),
      security: (a && a.security ? a.security : 0) + (b && b.security ? b.security : 0)
    };
  }

  function capAttemptPenalty(delta) {
    return {
      sla: Math.max(-30, delta.sla || 0),
      budget: Math.max(-30, delta.budget || 0),
      security: Math.max(-30, delta.security || 0)
    };
  }

  function ensureSession(state, ticket) {
    return state.sessions[ticket.id] || stateMod.createEmptySession(ticket.id, state.metrics);
  }

  function updateSession(state, ticketId, nextSession, nextMetrics, outageObj) {
    return {
      ...state,
      metrics: nextMetrics,
      outage: outageObj !== undefined ? outageObj : state.outage,
      sessions: {
        ...state.sessions,
        [ticketId]: nextSession
      }
    };
  }

  function requestTriageHint(state, ticket) {
    const session = ensureSession(state, ticket);
    if (session.hintUsed) {
      return { state, hintText: buildHintText(ticket) };
    }
    const delta = { sla: 0, budget: -5, security: 0 };
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, delta);
    const hintText = buildHintText(ticket);
    const nextSession = {
      ...session,
      hintUsed: true,
      logs: [...session.logs, `[HINT] 呼叫自動化靜態掃描（預算 -5%）：${hintText}`]
    };
    const outage = stateMod.isOutage(nextMetrics)
      ? { ticketId: ticket.id, causes: stateMod.getOutageReason(nextMetrics), lastMessage: '靜態掃描耗盡最後預算水位。' }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      hintText,
      metricDelta: delta
    };
  }

  function buildHintText(ticket) {
    const expected = normalizeLineList(ticket.triage.buggyLines);
    const first = expected[0];
    const hintNote = ticket.triage.lineHints && ticket.triage.lineHints[first]
      ? ticket.triage.lineHints[first]
      : `注意第 ${first} 行的設定或邏輯`;
    return `共有 ${expected.length} 處問題行；先檢查第 ${first} 行（${hintNote}）。`;
  }

  function evaluateTriage(state, ticket, selectedLines, selectedOptionId) {
    const session = ensureSession(state, ticket);
    const picked = normalizeLineList(selectedLines);
    const expected = normalizeLineList(ticket.triage.buggyLines);

    if (picked.length === 0 || !selectedOptionId) {
      return {
        state,
        ok: false,
        validationError: '請先點選至少 1 行有問題的程式碼，並選擇一個修復方案。'
      };
    }

    const option = ticket.triage.options.find((o) => o.id === selectedOptionId);
    if (!option) {
      return {
        state,
        ok: false,
        validationError: '找不到所選的修復方案。'
      };
    }

    const linesExact = arraysEqual(picked, expected);
    const optionCorrect = Boolean(option.correct);

    if (linesExact && optionCorrect) {
      const nextLogs = [
        ...session.logs,
        `[TRIAGE] 精準鎖定問題行：L${expected.join(', L')}`,
        ...(ticket.triage.successLogs || ['[OK] 修復方案驗證通過，進入架構護欄階段。'])
      ];
      const nextSession = {
        ...session,
        stage: 'guardrails',
        triagePassed: true,
        selectedLines: picked,
        selectedOptionId,
        logs: nextLogs,
        lastFeedback: {
          stage: 'triage',
          ok: true,
          title: '階段一通過：根因定位正確',
          detail: option.explanation,
          breakdown: ticket.triage.lineBreakdown
        }
      };
      return {
        state: updateSession(state, ticket.id, nextSession, state.metrics, null),
        ok: true,
        metricDelta: { sla: 0, budget: 0, security: 0 },
        feedback: nextSession.lastFeedback
      };
    }

    // Wrong answer diagnosis
    const expectedSet = new Set(expected);
    const hitCount = picked.filter((ln) => expectedSet.has(ln)).length;
    const missedCount = expected.length - hitCount;
    const extraCount = picked.length - hitCount;

    let delta = { sla: 0, budget: 0, security: 0 };
    const diagnosticParts = [];

    if (!linesExact) {
      delta = sumDeltas(delta, ticket.triage.linePenalty || { sla: -8, budget: -5, security: -5 });
      diagnosticParts.push(
        `行號定位偏差：目標共 ${expected.length} 行，你命中 ${hitCount} 行、漏選 ${missedCount} 行、誤選 ${extraCount} 行。`
      );
    } else {
      diagnosticParts.push(`行號定位完全正確（L${expected.join(', L')}），但選用的修復方案有缺陷。`);
    }

    if (!optionCorrect) {
      delta = sumDeltas(delta, option.delta || { sla: -12, budget: -5, security: 0 });
      diagnosticParts.push(`修法問題：${option.explanation}`);
    } else {
      diagnosticParts.push('修復方案方向正確，請再核對標記的問題行號。');
    }

    const cappedDelta = capAttemptPenalty(delta);
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, cappedDelta);
    const newLogs = [
      ...session.logs,
      ...(option.logOutput || [`[FAIL] 修復嘗試未通過：${diagnosticParts[0]}`])
    ];

    const feedback = {
      stage: 'triage',
      ok: false,
      title: '排查未通過，系統指標受損',
      detail: diagnosticParts.join(' '),
      metricDelta: cappedDelta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      selectedLines: picked,
      selectedOptionId,
      logs: newLogs,
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics),
          lastMessage: feedback.detail
        }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      ok: false,
      metricDelta: cappedDelta,
      feedback
    };
  }

  function evaluateGuardrails(state, ticket, slotAssignments) {
    const session = ensureSession(state, ticket);
    const assignments = slotAssignments || {};
    const slots = ticket.guardrails.slots;

    for (const slot of slots) {
      if (!assignments[slot.id]) {
        return {
          state,
          ok: false,
          validationError: `請先為所有護欄槽位填入組件（尚缺：${slot.label}）。`
        };
      }
    }

    const slotResults = [];
    let totalDelta = { sla: 0, budget: 0, security: 0 };
    const failMessages = [];

    for (const slot of slots) {
      const chosenCardId = assignments[slot.id];
      const correct = chosenCardId === slot.acceptCardId;
      const card = ticket.guardrails.cards.find((c) => c.id === chosenCardId);
      slotResults.push({ slotId: slot.id, label: slot.label, chosenCardId, correct });
      if (!correct) {
        totalDelta = sumDeltas(totalDelta, (card && card.wrongDelta) || { sla: -8, budget: -6, security: -6 });
        failMessages.push(
          `【${slot.label}】放入「${card ? card.title : chosenCardId}」不適用：${card ? card.wrongReason : '與該階段職責不符'}`
        );
      }
    }

    const allCorrect = slotResults.every((r) => r.correct);

    if (allCorrect) {
      const nextSession = {
        ...session,
        stage: 'defense',
        guardrailsPassed: true,
        slotAssignments: { ...assignments },
        logs: [
          ...session.logs,
          ...(ticket.guardrails.successLogs || ['[GUARDRAILS] 全部架構護欄驗證通過，準備執行上線前預測。'])
        ],
        lastFeedback: {
          stage: 'guardrails',
          ok: true,
          title: '階段二通過：多層護欄就位',
          detail: ticket.guardrails.takeaway,
          slotResults
        }
      };
      return {
        state: updateSession(state, ticket.id, nextSession, state.metrics, null),
        ok: true,
        metricDelta: { sla: 0, budget: 0, security: 0 },
        feedback: nextSession.lastFeedback
      };
    }

    const cappedDelta = capAttemptPenalty(totalDelta);
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, cappedDelta);
    const feedback = {
      stage: 'guardrails',
      ok: false,
      title: '護欄組裝仍有缺口',
      detail: failMessages.join('；'),
      slotResults,
      metricDelta: cappedDelta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      slotAssignments: { ...assignments },
      logs: [...session.logs, `[GUARDRAILS-FAIL] ${failMessages[0]}`],
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics),
          lastMessage: feedback.detail
        }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      ok: false,
      metricDelta: cappedDelta,
      feedback
    };
  }

  function evaluatePrediction(state, ticket, boundaryOptionId, reasonText) {
    const session = ensureSession(state, ticket);
    const trimmed = typeof reasonText === 'string' ? reasonText.trim() : '';
    const minLen = ticket.defense.minReasonLength || 12;

    if (!boundaryOptionId) {
      return {
        state,
        ok: false,
        validationError: '請先選擇一個最可能失效的邊界條件。'
      };
    }

    if (trimmed.length < minLen) {
      return {
        state,
        ok: false,
        validationError: `請用自己的話寫下至少 ${minLen} 字的預測理由（目前 ${trimmed.length} 字），避免只靠猜測。`
      };
    }

    const option = ticket.defense.boundaryOptions.find((o) => o.id === boundaryOptionId);
    if (!option) {
      return { state, ok: false, validationError: '無效的邊界選項。' };
    }

    if (option.correct) {
      const nextSession = {
        ...session,
        predictionPassed: true,
        selectedBoundaryId: boundaryOptionId,
        predictionReason: trimmed,
        logs: [
          ...session.logs,
          `[PREDICT] 玩家預測紀錄已鎖定，啟動金絲雀部署...`,
          ...(ticket.defense.deployLogs || ['[CANARY] 部署穩定，請回應 L4 架構師追問。'])
        ],
        lastFeedback: {
          stage: 'predict',
          ok: true,
          title: '預測命中：金絲雀部署成功',
          detail: option.explanation,
          selfCheckPoints: ticket.defense.selfCheckPoints || []
        }
      };
      return {
        state: updateSession(state, ticket.id, nextSession, state.metrics, null),
        ok: true,
        metricDelta: { sla: 0, budget: 0, security: 0 },
        feedback: nextSession.lastFeedback
      };
    }

    const delta = capAttemptPenalty(option.delta || { sla: -10, budget: -5, security: 0 });
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, delta);
    const feedback = {
      stage: 'predict',
      ok: false,
      title: '邊界預測偏離真實風險',
      detail: option.explanation,
      metricDelta: delta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      selectedBoundaryId: boundaryOptionId,
      predictionReason: trimmed,
      logs: [...session.logs, `[CANARY-WARN] 預測偏差：${option.explanation}`],
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics),
          lastMessage: feedback.detail
        }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      ok: false,
      metricDelta: delta,
      feedback
    };
  }

  function evaluateInterview(state, ticket, answerId) {
    const session = ensureSession(state, ticket);
    if (!session.predictionPassed) {
      return {
        state,
        ok: false,
        validationError: '請先完成上線前邊界預測與部署驗證。'
      };
    }
    if (!answerId) {
      return {
        state,
        ok: false,
        validationError: '請選擇一個 L4 面試追問的回答。'
      };
    }

    const option = ticket.defense.interview.options.find((o) => o.id === answerId);
    if (!option) {
      return { state, ok: false, validationError: '無效的回答選項。' };
    }

    if (option.correct) {
      const grade = computeGrade(session.mistakes);
      const recovery = { sla: 10, budget: 10, security: 10 };
      const nextMetrics = stateMod.applyMetricDelta(state.metrics, recovery);
      const prevRecord = state.completed[ticket.id];

      const completedRecord = {
        grade,
        bestGrade: pickBetterGrade(prevRecord && prevRecord.bestGrade, grade),
        mistakes: session.mistakes,
        bestMistakes: prevRecord ? Math.min(prevRecord.bestMistakes, session.mistakes) : session.mistakes,
        attempts: (prevRecord ? prevRecord.attempts : 0) + 1,
        predictionReason: session.predictionReason,
        completedAt: new Date().toISOString()
      };

      const nextSession = {
        ...session,
        stage: 'completed',
        interviewPassed: true,
        selectedInterviewId: answerId,
        logs: [
          ...session.logs,
          `[RESOLVED] 工單 ${ticket.id} 結案！評級 ${grade}（失誤 ${session.mistakes} 次），三條指標回復 +10%。`
        ],
        lastFeedback: {
          stage: 'interview',
          ok: true,
          title: `工單結案！評級 ${grade}`,
          detail: option.explanation,
          grade,
          recovery
        }
      };

      const nextState = {
        ...state,
        metrics: nextMetrics,
        outage: null,
        completed: {
          ...state.completed,
          [ticket.id]: completedRecord
        },
        sessions: {
          ...state.sessions,
          [ticket.id]: nextSession
        }
      };

      return {
        state: nextState,
        ok: true,
        grade,
        metricDelta: recovery,
        feedback: nextSession.lastFeedback
      };
    }

    const delta = { sla: -8, budget: 0, security: -5 };
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, delta);
    const feedback = {
      stage: 'interview',
      ok: false,
      title: '面試官追問未過關',
      detail: option.explanation,
      metricDelta: delta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      selectedInterviewId: answerId,
      logs: [...session.logs, `[INTERVIEW] 回答不夠嚴謹：${option.explanation}`],
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics),
          lastMessage: feedback.detail
        }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      ok: false,
      metricDelta: delta,
      feedback
    };
  }

  return {
    computeGrade,
    requestTriageHint,
    evaluateTriage,
    evaluateGuardrails,
    evaluatePrediction,
    evaluateInterview
  };
});
