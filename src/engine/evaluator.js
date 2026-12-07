(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const stateMod = require('./state.js');
    const i18nMod = require('../i18n/index.js');
    module.exports = factory(stateMod, i18nMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (stateMod, i18nMod) {
  'use strict';

  const GRADE_RANK = { S: 3, A: 2, B: 1 };

  function tr(lang, key, vars) {
    return i18nMod && typeof i18nMod.t === 'function' ? i18nMod.t(lang || 'zh-Hant', key, vars) : key;
  }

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

  function buildHintText(ticket, lang) {
    const expected = normalizeLineList(ticket.triage.buggyLines);
    const first = expected[0];
    const hintNote = ticket.triage.lineHints && ticket.triage.lineHints[first]
      ? ticket.triage.lineHints[first]
      : tr(lang, 'hintFallbackNote', { line: first });
    return tr(lang, 'hintSummary', { count: expected.length, line: first, note: hintNote });
  }

  function requestTriageHint(state, ticket, lang) {
    const session = ensureSession(state, ticket);
    const hintText = buildHintText(ticket, lang);
    if (session.hintUsed) {
      return { state, hintText };
    }
    const delta = { sla: 0, budget: -5, security: 0 };
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, delta);
    const nextSession = {
      ...session,
      hintUsed: true,
      logs: [...session.logs, tr(lang, 'hintLog', { hint: hintText })]
    };
    const outage = stateMod.isOutage(nextMetrics)
      ? { ticketId: ticket.id, causes: stateMod.getOutageReason(nextMetrics, lang), lastMessage: tr(lang, 'hintOutageMsg') }
      : null;

    return {
      state: updateSession(state, ticket.id, nextSession, nextMetrics, outage),
      hintText,
      metricDelta: delta
    };
  }

  function evaluateTriage(state, ticket, selectedLines, selectedOptionId, lang) {
    const session = ensureSession(state, ticket);
    const picked = normalizeLineList(selectedLines);
    const expected = normalizeLineList(ticket.triage.buggyLines);

    if (picked.length === 0 || !selectedOptionId) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valTriageNeed')
      };
    }

    const option = ticket.triage.options.find((o) => o.id === selectedOptionId);
    if (!option) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valOptionMissing')
      };
    }

    const linesExact = arraysEqual(picked, expected);
    const optionCorrect = Boolean(option.correct);

    if (linesExact && optionCorrect) {
      const nextLogs = [
        ...session.logs,
        tr(lang, 'triagePassLog', { lines: expected.join(', L') }),
        ...(ticket.triage.successLogs || ['[OK] Stage 1 verified.'])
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
          title: tr(lang, 'triagePassTitle'),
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

    const expectedSet = new Set(expected);
    const hitCount = picked.filter((ln) => expectedSet.has(ln)).length;
    const missedCount = expected.length - hitCount;
    const extraCount = picked.length - hitCount;

    let delta = { sla: 0, budget: 0, security: 0 };
    const diagnosticParts = [];

    if (!linesExact) {
      delta = sumDeltas(delta, ticket.triage.linePenalty || { sla: -8, budget: -5, security: -5 });
      diagnosticParts.push(
        tr(lang, 'triageLineMiss', {
          expected: expected.length,
          hit: hitCount,
          missed: missedCount,
          extra: extraCount
        })
      );
    } else {
      diagnosticParts.push(tr(lang, 'triageLineExact', { lines: expected.join(', L') }));
    }

    if (!optionCorrect) {
      delta = sumDeltas(delta, option.delta || { sla: -12, budget: -5, security: 0 });
      diagnosticParts.push(tr(lang, 'triageFixWrong', { reason: option.explanation }));
    } else {
      diagnosticParts.push(tr(lang, 'triageFixRight'));
    }

    const cappedDelta = capAttemptPenalty(delta);
    const nextMetrics = stateMod.applyMetricDelta(state.metrics, cappedDelta);
    const newLogs = [
      ...session.logs,
      ...(option.logOutput || [`[FAIL] ${diagnosticParts[0]}`])
    ];

    const feedback = {
      stage: 'triage',
      ok: false,
      title: tr(lang, 'triageFailTitle'),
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
          causes: stateMod.getOutageReason(nextMetrics, lang),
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

  function evaluateGuardrails(state, ticket, slotAssignments, lang) {
    const session = ensureSession(state, ticket);
    const assignments = slotAssignments || {};
    const slots = ticket.guardrails.slots;

    for (const slot of slots) {
      if (!assignments[slot.id]) {
        return {
          state,
          ok: false,
          validationError: tr(lang, 'valSlotMissing', { label: slot.label })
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
          tr(lang, 'guardSlotErr', {
            slot: slot.label,
            card: card ? card.title : chosenCardId,
            reason: card ? card.wrongReason : ''
          })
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
          ...(ticket.guardrails.successLogs || ['[GUARDRAILS] Stage 2 verified.'])
        ],
        lastFeedback: {
          stage: 'guardrails',
          ok: true,
          title: tr(lang, 'guardPassTitle'),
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
      title: tr(lang, 'guardFailTitle'),
      detail: failMessages.join(' '),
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
          causes: stateMod.getOutageReason(nextMetrics, lang),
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

  function evaluatePrediction(state, ticket, boundaryOptionId, reasonText, lang) {
    const session = ensureSession(state, ticket);
    const trimmed = typeof reasonText === 'string' ? reasonText.trim() : '';
    const minLen = ticket.defense.minReasonLength || 12;

    if (!boundaryOptionId) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valBoundaryNeed')
      };
    }

    if (trimmed.length < minLen) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valReasonShort', { min: minLen, len: trimmed.length })
      };
    }

    const option = ticket.defense.boundaryOptions.find((o) => o.id === boundaryOptionId);
    if (!option) {
      return { state, ok: false, validationError: tr(lang, 'valOptionMissing') };
    }

    if (option.correct) {
      const nextSession = {
        ...session,
        predictionPassed: true,
        selectedBoundaryId: boundaryOptionId,
        predictionReason: trimmed,
        logs: [
          ...session.logs,
          tr(lang, 'predictPassLog'),
          ...(ticket.defense.deployLogs || ['[CANARY] Healthy.'])
        ],
        lastFeedback: {
          stage: 'predict',
          ok: true,
          title: tr(lang, 'predictPassTitle'),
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
      title: tr(lang, 'predictFailTitle'),
      detail: option.explanation,
      metricDelta: delta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      selectedBoundaryId: boundaryOptionId,
      predictionReason: trimmed,
      logs: [...session.logs, `[CANARY-WARN] ${option.explanation}`],
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics, lang),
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

  function evaluateInterview(state, ticket, answerId, lang) {
    const session = ensureSession(state, ticket);
    if (!session.predictionPassed) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valNeedPredict')
      };
    }
    if (!answerId) {
      return {
        state,
        ok: false,
        validationError: tr(lang, 'valInterviewNeed')
      };
    }

    const option = ticket.defense.interview.options.find((o) => o.id === answerId);
    if (!option) {
      return { state, ok: false, validationError: tr(lang, 'valOptionMissing') };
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
          tr(lang, 'interviewPassLog', { id: ticket.id, grade, mistakes: session.mistakes })
        ],
        lastFeedback: {
          stage: 'interview',
          ok: true,
          title: tr(lang, 'interviewPassTitle', { grade }),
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
      title: tr(lang, 'interviewFailTitle'),
      detail: option.explanation,
      metricDelta: delta
    };

    const nextSession = {
      ...session,
      mistakes: session.mistakes + 1,
      selectedInterviewId: answerId,
      logs: [...session.logs, `[INTERVIEW] ${option.explanation}`],
      lastFeedback: feedback
    };

    const outage = stateMod.isOutage(nextMetrics)
      ? {
          ticketId: ticket.id,
          causes: stateMod.getOutageReason(nextMetrics, lang),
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
