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

  const STORAGE_KEY = 'cloud_agent_ops_state_v1';

  function sanitizeState(raw) {
    const base = stateMod.createInitialState();
    if (!raw || typeof raw !== 'object') return null;
    if (raw.version !== stateMod.STATE_VERSION) return null;

    const mode = raw.mode === 'free' ? 'free' : 'duty';
    const metrics = raw.metrics && typeof raw.metrics === 'object'
      ? {
          sla: stateMod.clampMetric(typeof raw.metrics.sla === 'number' ? raw.metrics.sla : 100),
          budget: stateMod.clampMetric(typeof raw.metrics.budget === 'number' ? raw.metrics.budget : 100),
          security: stateMod.clampMetric(typeof raw.metrics.security === 'number' ? raw.metrics.security : 100)
        }
      : { ...base.metrics };

    const completed = {};
    if (raw.completed && typeof raw.completed === 'object') {
      for (const [id, rec] of Object.entries(raw.completed)) {
        if (rec && typeof rec === 'object' && typeof rec.grade === 'string') {
          completed[id] = {
            grade: rec.grade,
            bestGrade: rec.bestGrade || rec.grade,
            mistakes: Number.isFinite(rec.mistakes) ? rec.mistakes : 0,
            bestMistakes: Number.isFinite(rec.bestMistakes) ? rec.bestMistakes : (Number.isFinite(rec.mistakes) ? rec.mistakes : 0),
            attempts: Number.isFinite(rec.attempts) ? rec.attempts : 1,
            predictionReason: typeof rec.predictionReason === 'string' ? rec.predictionReason : '',
            completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : ''
          };
        }
      }
    }

    return {
      ...base,
      mode,
      metrics,
      completed,
      sessions: raw.sessions && typeof raw.sessions === 'object' ? raw.sessions : {}
    };
  }

  function loadState(storageLike) {
    const store = storageLike || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return { state: stateMod.createInitialState(), recovered: false };
    try {
      const rawText = store.getItem(STORAGE_KEY);
      if (!rawText) return { state: stateMod.createInitialState(), recovered: false };
      const parsed = JSON.parse(rawText);
      const clean = sanitizeState(parsed);
      if (!clean) {
        return { state: stateMod.createInitialState(), recovered: true };
      }
      return { state: clean, recovered: false };
    } catch (_err) {
      return { state: stateMod.createInitialState(), recovered: true };
    }
  }

  function saveState(state, storageLike) {
    const store = storageLike || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return false;
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function exportStateJson(state) {
    const payload = {
      app: 'cloud-agent-ops',
      exportedAt: new Date().toISOString(),
      state: {
        version: state.version,
        mode: state.mode,
        metrics: state.metrics,
        completed: state.completed,
        sessions: state.sessions
      }
    };
    return JSON.stringify(payload, null, 2);
  }

  function parseImportedJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const candidate = parsed && parsed.app === 'cloud-agent-ops' ? parsed.state : parsed;
      const clean = sanitizeState(candidate);
      if (!clean) {
        return { ok: false, error: '匯入檔案格式不符或版本不相容（需為雲端代理指揮中心 v1 備份）。' };
      }
      return { ok: true, state: clean };
    } catch (_err) {
      return { ok: false, error: 'JSON 解析失敗，請確認檔案未損毀。' };
    }
  }

  return {
    STORAGE_KEY,
    sanitizeState,
    loadState,
    saveState,
    exportStateJson,
    parseImportedJson
  };
});
