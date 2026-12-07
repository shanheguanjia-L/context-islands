(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STATE_VERSION = 1;

  const DEFAULT_METRICS = Object.freeze({
    sla: 100,
    budget: 100,
    security: 100
  });

  function clampMetric(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) return 0;
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function applyMetricDelta(metrics, delta) {
    const d = delta || {};
    return {
      sla: clampMetric(metrics.sla + (d.sla || 0)),
      budget: clampMetric(metrics.budget + (d.budget || 0)),
      security: clampMetric(metrics.security + (d.security || 0))
    };
  }

  function isOutage(metrics) {
    return metrics.sla <= 0 || metrics.budget <= 0 || metrics.security <= 0;
  }

  function getOutageReason(metrics) {
    const causes = [];
    if (metrics.sla <= 0) causes.push('SLA 穩定度歸零（線上服務中斷）');
    if (metrics.budget <= 0) causes.push('預算水位耗盡（雲端與 Token 成本失控）');
    if (metrics.security <= 0) causes.push('資安護盾擊穿（權限或資料外洩事件）');
    return causes;
  }

  function createEmptySession(ticketId, currentMetrics) {
    return {
      ticketId,
      stage: 'triage', // 'triage' | 'guardrails' | 'defense' | 'completed'
      triagePassed: false,
      guardrailsPassed: false,
      predictionPassed: false,
      interviewPassed: false,
      mistakes: 0,
      hintUsed: false,
      selectedLines: [],
      selectedOptionId: null,
      slotAssignments: {},
      selectedBoundaryId: null,
      predictionReason: '',
      selectedInterviewId: null,
      logs: [],
      lastFeedback: null,
      snapshotMetrics: { ...currentMetrics }
    };
  }

  function createInitialState() {
    return {
      version: STATE_VERSION,
      mode: 'duty', // 'duty' | 'free'
      activeView: 'board', // 'board' | 'incident' | 'blueprints'
      activeTicketId: null,
      metrics: { ...DEFAULT_METRICS },
      completed: {
        // [ticketId]: { grade, bestGrade, mistakes, completedAt, predictionReason, attempts }
      },
      sessions: {
        // [ticketId]: sessionState
      },
      outage: null // { ticketId, causes, lastMessage } | null
    };
  }

  function isTicketUnlocked(state, ticket, allTickets) {
    if (state.mode === 'free') return true;
    if (!ticket) return false;
    if (ticket.order === 1) return true;
    const prev = allTickets.find((t) => t.order === ticket.order - 1);
    if (!prev) return true;
    return Boolean(state.completed[prev.id]);
  }

  function setMode(state, mode) {
    if (mode !== 'duty' && mode !== 'free') return state;
    return {
      ...state,
      mode
    };
  }

  function openTicket(state, ticket, allTickets) {
    if (!ticket) return state;
    if (!isTicketUnlocked(state, ticket, allTickets)) return state;

    const existing = state.sessions[ticket.id];
    const shouldFresh = !existing || existing.stage === 'completed';
    const session = shouldFresh
      ? createEmptySession(ticket.id, state.metrics)
      : { ...existing };

    if (shouldFresh && ticket.brief && Array.isArray(ticket.brief.initialLogs)) {
      session.logs = [...ticket.brief.initialLogs];
    }

    return {
      ...state,
      activeView: 'incident',
      activeTicketId: ticket.id,
      outage: null,
      sessions: {
        ...state.sessions,
        [ticket.id]: session
      }
    };
  }

  function navigateView(state, view) {
    if (!['board', 'incident', 'blueprints'].includes(view)) return state;
    return {
      ...state,
      activeView: view
    };
  }

  function recoverFromOutage(state, ticket) {
    if (!ticket) return state;
    const baseMetrics = {
      sla: Math.max(60, state.metrics.sla),
      budget: Math.max(60, state.metrics.budget),
      security: Math.max(60, state.metrics.security)
    };
    const fresh = createEmptySession(ticket.id, baseMetrics);
    if (ticket.brief && Array.isArray(ticket.brief.initialLogs)) {
      fresh.logs = [
        '[POSTMORTEM] 已完成 P0 事故回滾，三條指標恢復至最低應急水位（60%），重新進入排查。',
        ...ticket.brief.initialLogs
      ];
    }
    return {
      ...state,
      metrics: baseMetrics,
      outage: null,
      sessions: {
        ...state.sessions,
        [ticket.id]: fresh
      }
    };
  }

  function resetAllProgress() {
    return createInitialState();
  }

  return {
    STATE_VERSION,
    DEFAULT_METRICS,
    clampMetric,
    applyMetricDelta,
    isOutage,
    getOutageReason,
    createEmptySession,
    createInitialState,
    isTicketUnlocked,
    setMode,
    openTicket,
    navigateView,
    recoverFromOutage,
    resetAllProgress
  };
});
