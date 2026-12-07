(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const i18nMod = require('../i18n/index.js');
    const recommenderMod = require('./recommender.js');
    module.exports = factory(i18nMod, recommenderMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (i18nMod, recommenderMod) {
  'use strict';

  const STATE_VERSION = 1;

  const DEFAULT_METRICS = Object.freeze({
    sla: 100,
    budget: 100,
    security: 100
  });

  function tr(lang, key, vars) {
    return i18nMod && typeof i18nMod.t === 'function' ? i18nMod.t(lang || 'zh-Hant', key, vars) : key;
  }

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

  function getOutageReason(metrics, lang) {
    const causes = [];
    if (metrics.sla <= 0) causes.push(tr(lang, 'causeSla'));
    if (metrics.budget <= 0) causes.push(tr(lang, 'causeBudget'));
    if (metrics.security <= 0) causes.push(tr(lang, 'causeSecurity'));
    return causes;
  }

  function createEmptySession(ticketId, currentMetrics) {
    return {
      ticketId,
      stage: 'triage',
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
      mode: 'duty',
      activeView: 'board',
      activeTicketId: null,
      activeModuleId: null,
      metrics: { ...DEFAULT_METRICS },
      completed: {},
      sessions: {},
      outage: null,
      practice: {
        completedModules: {},
        pomodorosCompleted: 0,
        totalFocusMinutes: 0,
        streakDays: 0,
        longestStreak: 0,
        lastPracticeDate: '',
        practiceDates: [],
        radarReadIds: [],
        profile: recommenderMod && typeof recommenderMod.createDefaultProfile === 'function'
          ? recommenderMod.createDefaultProfile()
          : {
              completed: false,
              dismissed: false,
              background: 'non-cs',
              goal: 'hands-on-rpg',
              style: 'top-down',
              dailyMinutes: '15',
              updatedAt: ''
            }
      }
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
    if (!['board', 'cs', 'ai', 'rpg', 'radar', 'module', 'incident', 'blueprints'].includes(view)) return state;
    return {
      ...state,
      activeView: view
    };
  }

  function openModule(state, moduleId) {
    if (!moduleId) return state;
    return {
      ...state,
      activeView: 'module',
      activeModuleId: moduleId
    };
  }

  function recoverFromOutage(state, ticket, lang) {
    if (!ticket) return state;
    const baseMetrics = {
      sla: Math.max(60, state.metrics.sla),
      budget: Math.max(60, state.metrics.budget),
      security: Math.max(60, state.metrics.security)
    };
    const fresh = createEmptySession(ticket.id, baseMetrics);
    if (ticket.brief && Array.isArray(ticket.brief.initialLogs)) {
      fresh.logs = [
        tr(lang, 'postmortemLog'),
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
    openModule,
    navigateView,
    recoverFromOutage,
    resetAllProgress
  };
});
