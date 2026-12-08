(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const stateMod = require('./state.js');
    const i18nMod = require('../i18n/index.js');
    const recommenderMod = require('./recommender.js');
    const safeMod = require('./safe-storage.js');
    module.exports = factory(stateMod, i18nMod, recommenderMod, safeMod.getSafeStorage);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps.getSafeStorage));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (stateMod, i18nMod, recommenderMod, getSafeStorage) {
  'use strict';

  const STORAGE_KEY = 'cloud_agent_ops_state_v1';

  // 預設走 safe-storage.js 的共用實例：封鎖時改存記憶體，不丟錯
  function defaultStore() {
    return typeof getSafeStorage === 'function' ? getSafeStorage() : null;
  }

  // 這次開頁的進度能不能真的存進瀏覽器（false＝只存在記憶體，關掉分頁就沒了）
  function isStoragePersistent(storageLike) {
    const store = storageLike || defaultStore();
    if (!store) return false;
    if (typeof store.probe === 'function') store.probe();
    return typeof store.isPersistent === 'function' ? store.isPersistent() : true;
  }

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

    const rawPractice = raw.practice && typeof raw.practice === 'object' ? raw.practice : {};
    const completedModules = {};
    if (rawPractice.completedModules && typeof rawPractice.completedModules === 'object') {
      for (const [mid, rec] of Object.entries(rawPractice.completedModules)) {
        if (rec && typeof rec === 'object') {
          completedModules[mid] = {
            completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : '',
            lastPracticedAt: typeof rec.lastPracticedAt === 'string' ? rec.lastPracticedAt : '',
            attempts: Number.isFinite(rec.attempts) ? rec.attempts : 1,
            reflection: typeof rec.reflection === 'string' ? rec.reflection : '',
            reviewStage: Number.isFinite(rec.reviewStage) && rec.reviewStage >= 0 ? Math.floor(rec.reviewStage) : 0,
            reviewCount: Number.isFinite(rec.reviewCount) && rec.reviewCount >= 0 ? Math.floor(rec.reviewCount) : 0,
            nextReviewAt: typeof rec.nextReviewAt === 'string' ? rec.nextReviewAt : ''
          };
        }
      }
    }

    const practice = {
      completedModules,
      pomodorosCompleted: Number.isFinite(rawPractice.pomodorosCompleted) && rawPractice.pomodorosCompleted >= 0
        ? Math.floor(rawPractice.pomodorosCompleted)
        : 0,
      totalFocusMinutes: Number.isFinite(rawPractice.totalFocusMinutes) && rawPractice.totalFocusMinutes >= 0
        ? Math.floor(rawPractice.totalFocusMinutes)
        : 0,
      streakDays: Number.isFinite(rawPractice.streakDays) && rawPractice.streakDays >= 0
        ? Math.floor(rawPractice.streakDays)
        : 0,
      longestStreak: Number.isFinite(rawPractice.longestStreak) && rawPractice.longestStreak >= 0
        ? Math.floor(rawPractice.longestStreak)
        : 0,
      lastPracticeDate: typeof rawPractice.lastPracticeDate === 'string' ? rawPractice.lastPracticeDate : '',
      practiceDates: Array.isArray(rawPractice.practiceDates)
        ? rawPractice.practiceDates.filter((d) => typeof d === 'string').slice(-90)
        : [],
      radarReadIds: Array.isArray(rawPractice.radarReadIds)
        ? Array.from(new Set(rawPractice.radarReadIds.filter((id) => typeof id === 'string')))
        : [],
      profile: recommenderMod && typeof recommenderMod.sanitizeProfile === 'function'
        ? recommenderMod.sanitizeProfile(rawPractice.profile)
        : (rawPractice.profile && typeof rawPractice.profile === 'object' ? { ...rawPractice.profile } : base.practice.profile)
    };

    return {
      ...base,
      mode,
      metrics,
      completed,
      sessions: raw.sessions && typeof raw.sessions === 'object' ? raw.sessions : {},
      practice
    };
  }

  function loadState(storageLike) {
    const store = storageLike || defaultStore();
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
    const store = storageLike || defaultStore();
    if (!store) return false;
    try {
      // safe-storage 寫不進瀏覽器時回 false（不丟錯），照實往上回報
      return store.setItem(STORAGE_KEY, JSON.stringify(state)) !== false;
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
        sessions: state.sessions,
        practice: state.practice
      }
    };
    return JSON.stringify(payload, null, 2);
  }

  function parseImportedJson(jsonText, lang) {
    const tr = (key) => (i18nMod && typeof i18nMod.t === 'function' ? i18nMod.t(lang || 'zh-Hant', key) : key);
    try {
      const parsed = JSON.parse(jsonText);
      const candidate = parsed && parsed.app === 'cloud-agent-ops' ? parsed.state : parsed;
      const clean = sanitizeState(candidate);
      if (!clean) {
        return { ok: false, error: tr('errImportFormat') };
      }
      return { ok: true, state: clean };
    } catch (_err) {
      return { ok: false, error: tr('errImportJson') };
    }
  }

  return {
    STORAGE_KEY,
    sanitizeState,
    loadState,
    saveState,
    isStoragePersistent,
    exportStateJson,
    parseImportedJson
  };
});
