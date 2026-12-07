(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const tracksMod = require('../data/tracks.js');
    const radarMod = require('../data/radar-feed.js');
    const i18nMod = require('../i18n/index.js');
    const recommenderMod = require('./recommender.js');
    module.exports = factory(tracksMod, radarMod, i18nMod, recommenderMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (tracksMod, radarMod, i18nMod, recommenderMod) {
  'use strict';

  const POMODORO_PRESETS = Object.freeze([
    { id: 'quick', labelKey: 'pomoQuick', label: '15m Starter', minutes: 15, kind: 'focus' },
    { id: 'classic', labelKey: 'pomoClassic', label: '25m Focus', minutes: 25, kind: 'focus' },
    { id: 'break', labelKey: 'pomoBreak', label: '5m Break', minutes: 5, kind: 'break' }
  ]);

  const REVIEW_INTERVALS_DAYS = Object.freeze([1, 3, 7, 21, 60]);

  function tr(lang, key, vars) {
    return i18nMod && typeof i18nMod.t === 'function' ? i18nMod.t(lang || 'en', key, vars) : key;
  }

  function addDays(dateStr, days) {
    const base = dateStr ? new Date(`${dateStr}T00:00:00Z`) : new Date();
    if (Number.isNaN(base.getTime())) return getTodayKey();
    const next = new Date(base.getTime() + days * 86400000);
    return next.toISOString().slice(0, 10);
  }

  function getTodayKey(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffDays(dateStrA, dateStrB) {
    if (!dateStrA || !dateStrB) return null;
    const a = new Date(`${dateStrA}T00:00:00Z`).getTime();
    const b = new Date(`${dateStrB}T00:00:00Z`).getTime();
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return Math.round((b - a) / 86400000);
  }

  function createInitialPractice() {
    return {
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
        : null
    };
  }

  function ensurePractice(state) {
    const p = state && state.practice && typeof state.practice === 'object' ? state.practice : {};
    return {
      completedModules: p.completedModules && typeof p.completedModules === 'object' ? { ...p.completedModules } : {},
      pomodorosCompleted: Number.isFinite(p.pomodorosCompleted) && p.pomodorosCompleted >= 0 ? Math.floor(p.pomodorosCompleted) : 0,
      totalFocusMinutes: Number.isFinite(p.totalFocusMinutes) && p.totalFocusMinutes >= 0 ? Math.floor(p.totalFocusMinutes) : 0,
      streakDays: Number.isFinite(p.streakDays) && p.streakDays >= 0 ? Math.floor(p.streakDays) : 0,
      longestStreak: Number.isFinite(p.longestStreak) && p.longestStreak >= 0 ? Math.floor(p.longestStreak) : 0,
      lastPracticeDate: typeof p.lastPracticeDate === 'string' ? p.lastPracticeDate : '',
      practiceDates: Array.isArray(p.practiceDates) ? p.practiceDates.filter((d) => typeof d === 'string').slice(-90) : [],
      radarReadIds: Array.isArray(p.radarReadIds) ? Array.from(new Set(p.radarReadIds.filter((id) => typeof id === 'string'))) : [],
      profile: recommenderMod && typeof recommenderMod.sanitizeProfile === 'function'
        ? recommenderMod.sanitizeProfile(p.profile)
        : (p.profile && typeof p.profile === 'object' ? { ...p.profile } : null)
    };
  }

  function touchDailyStreak(practice, todayStr) {
    const today = todayStr || getTodayKey();
    const dates = new Set(practice.practiceDates || []);
    dates.add(today);

    let nextStreak = practice.streakDays || 0;
    if (!practice.lastPracticeDate) {
      nextStreak = 1;
    } else if (practice.lastPracticeDate === today) {
      nextStreak = Math.max(1, nextStreak);
    } else {
      const gap = diffDays(practice.lastPracticeDate, today);
      nextStreak = gap === 1 ? nextStreak + 1 : 1;
    }

    return {
      ...practice,
      streakDays: nextStreak,
      longestStreak: Math.max(practice.longestStreak || 0, nextStreak),
      lastPracticeDate: today,
      practiceDates: Array.from(dates).sort().slice(-90)
    };
  }

  function recordPomodoro(state, minutes, todayStr) {
    const mins = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 15;
    const prev = ensurePractice(state);
    const updated = touchDailyStreak(
      {
        ...prev,
        pomodorosCompleted: prev.pomodorosCompleted + 1,
        totalFocusMinutes: prev.totalFocusMinutes + mins
      },
      todayStr
    );
    return {
      ...state,
      practice: updated
    };
  }

  function evaluateModuleDrill(state, mod, selectedOptionId, reflectionText, todayStr, lang) {
    if (!mod || !mod.drill) {
      return { ok: false, state, error: tr(lang, 'errModMissing') };
    }
    if (!selectedOptionId) {
      return { ok: false, state, error: tr(lang, 'errModChoose') };
    }
    const chosen = mod.drill.options.find((o) => o.id === selectedOptionId);
    if (!chosen) {
      return { ok: false, state, error: tr(lang, 'errModInvalid') };
    }
    if (!chosen.correct) {
      return {
        ok: false,
        state,
        explanation: chosen.explanation,
        wrongOptionId: chosen.id
      };
    }

    const cleanNote = String(reflectionText || '').trim();
    const prev = ensurePractice(state);
    const existing = prev.completedModules[mod.id];
    const nowIso = new Date().toISOString();
    const today = todayStr || getTodayKey();
    const nextStage = existing ? Math.min(REVIEW_INTERVALS_DAYS.length - 1, (existing.reviewStage || 0) + 1) : 0;
    const intervalDays = REVIEW_INTERVALS_DAYS[nextStage];
    const updated = touchDailyStreak(
      {
        ...prev,
        completedModules: {
          ...prev.completedModules,
          [mod.id]: {
            completedAt: existing ? existing.completedAt : nowIso,
            lastPracticedAt: nowIso,
            attempts: existing ? (existing.attempts || 1) + 1 : 1,
            reflection: typeof reflectionText === 'string' ? cleanNote : (existing ? existing.reflection : ''),
            reviewStage: nextStage,
            reviewCount: existing ? (existing.reviewCount || 0) + 1 : 0,
            nextReviewAt: addDays(today, intervalDays)
          }
        }
      },
      today
    );

    return {
      ok: true,
      state: {
        ...state,
        practice: updated
      },
      explanation: chosen.explanation
    };
  }

  function completeSpacedReview(state, moduleId, todayStr) {
    const prev = ensurePractice(state);
    const existing = prev.completedModules[moduleId];
    if (!existing) return state;
    const today = todayStr || getTodayKey();
    const nextStage = Math.min(REVIEW_INTERVALS_DAYS.length - 1, (existing.reviewStage || 0) + 1);
    const intervalDays = REVIEW_INTERVALS_DAYS[nextStage];
    const updated = touchDailyStreak(
      {
        ...prev,
        completedModules: {
          ...prev.completedModules,
          [moduleId]: {
            ...existing,
            lastPracticedAt: new Date().toISOString(),
            reviewStage: nextStage,
            reviewCount: (existing.reviewCount || 0) + 1,
            nextReviewAt: addDays(today, intervalDays)
          }
        }
      },
      today
    );
    return {
      ...state,
      practice: updated
    };
  }

  function getDueReviews(state, todayStr, localizedTracks) {
    const p = ensurePractice(state);
    const today = todayStr || getTodayKey();
    const tSource = localizedTracks || tracksMod;
    const due = [];
    const upcoming = [];

    for (const [modId, rec] of Object.entries(p.completedModules || {})) {
      const mod = tSource.getModuleById(modId);
      if (!mod) continue;
      const targetDate = rec.nextReviewAt || addDays((rec.completedAt || '').slice(0, 10) || today, 1);
      const daysUntil = diffDays(today, targetDate);
      const entry = {
        module: mod,
        nextReviewAt: targetDate,
        daysUntil: Number.isFinite(daysUntil) ? daysUntil : 0,
        reviewStage: rec.reviewStage || 0,
        reviewCount: rec.reviewCount || 0
      };
      if (entry.daysUntil <= 0) due.push(entry);
      else upcoming.push(entry);
    }

    due.sort((a, b) => a.daysUntil - b.daysUntil);
    upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
    return { due, upcoming };
  }

  function markRadarRead(state, radarId, todayStr) {
    if (!radarId) return state;
    const prev = ensurePractice(state);
    if (prev.radarReadIds.includes(radarId)) return state;
    const updated = touchDailyStreak(
      {
        ...prev,
        radarReadIds: [...prev.radarReadIds, radarId]
      },
      todayStr
    );
    return {
      ...state,
      practice: updated
    };
  }

  function computeSnowball(state, lang) {
    const p = ensurePractice(state);
    const modulesCleared = Object.keys(p.completedModules).length;
    const reviewBonus = Object.values(p.completedModules).reduce((acc, m) => acc + ((m && m.reviewCount) || 0), 0);
    const ticketsCleared = Object.keys((state && state.completed) || {}).length;
    const pomodoros = p.pomodorosCompleted;
    const radarRead = p.radarReadIds.length;
    const activeDays = p.practiceDates.length;

    const units = modulesCleared * 3 + reviewBonus * 2 + ticketsCleared * 4 + pomodoros * 2 + radarRead + activeDays;
    const multiplier = Number(Math.pow(1.01, units).toFixed(2));
    const growthPercent = Math.round((multiplier - 1) * 100);

    let tierKey = 'tierSeed';
    if (units >= 60) tierKey = 'tierFlywheel';
    else if (units >= 25) tierKey = 'tierMomentum';
    else if (units >= 3) tierKey = 'tierRolling';

    return {
      units,
      multiplier,
      growthPercent,
      tier: tr(lang, tierKey),
      streakDays: p.streakDays,
      longestStreak: p.longestStreak,
      activeDays,
      pomodorosCompleted: pomodoros,
      totalFocusMinutes: p.totalFocusMinutes,
      modulesCleared,
      ticketsCleared,
      radarRead,
      projections: {
        day30: Number(Math.pow(1.01, 30).toFixed(2)),
        day90: Number(Math.pow(1.01, 90).toFixed(2)),
        day365: Number(Math.pow(1.01, 365).toFixed(2))
      }
    };
  }

  function computeOctalysisProfile(state, localizedTracks, localizedRadar) {
    const p = ensurePractice(state);
    const tSource = localizedTracks || tracksMod;
    const rSource = localizedRadar || radarMod;
    const modules = tSource.ALL_MODULES || [];
    const radarItems = rSource.RADAR_ITEMS || [];
    const modulesCleared = Object.keys(p.completedModules).length;
    const ticketsCleared = Object.keys((state && state.completed) || {}).length;
    const notesWritten =
      Object.values(p.completedModules).filter((m) => m && m.reflection && m.reflection.length >= 6).length +
      Object.values((state && state.completed) || {}).filter((t) => t && t.predictionReason && t.predictionReason.length >= 10).length;

    const scores = {
      meaning: Math.min(100, 25 + modulesCleared * 10 + ticketsCleared * 5),
      accomplishment: Math.min(100, Math.round(((modulesCleared + ticketsCleared) / Math.max(1, modules.length + 15)) * 100)),
      empowerment: Math.min(100, 20 + modulesCleared * 12 + ticketsCleared * 6),
      ownership: Math.min(100, 15 + notesWritten * 18 + modulesCleared * 5),
      social: Math.min(100, 25 + p.radarReadIds.length * 12 + modulesCleared * 5),
      scarcity: Math.min(100, 15 + p.pomodorosCompleted * 20 + p.streakDays * 10),
      curiosity: Math.min(100, 20 + Math.round((p.radarReadIds.length / Math.max(1, radarItems.length)) * 80)),
      avoidance: Math.min(100, 20 + p.streakDays * 15 + Math.round((((state && state.metrics && state.metrics.sla) || 100) / 100) * 35))
    };

    return (tSource.OCTALYSIS_DRIVES || []).map((drive) => ({
      ...drive,
      score: scores[drive.id] !== undefined ? scores[drive.id] : 20
    }));
  }

  function getDailyDeliberateQuests(state, localizedTracks) {
    const p = ensurePractice(state);
    const tSource = localizedTracks || tracksMod;
    const csList = tSource.getModulesByWorld('cs-core');
    const aiList = tSource.getModulesByWorld('ai-frontier');

    const nextCs = csList.find((m) => !p.completedModules[m.id]) || csList[0] || null;
    const nextAi = aiList.find((m) => !p.completedModules[m.id]) || aiList[0] || null;

    const csDone = csList.filter((m) => Boolean(p.completedModules[m.id])).length;
    const aiDone = aiList.filter((m) => Boolean(p.completedModules[m.id])).length;

    return {
      cs: { module: nextCs, done: csDone, total: csList.length },
      ai: { module: nextAi, done: aiDone, total: aiList.length }
    };
  }

  return {
    POMODORO_PRESETS,
    REVIEW_INTERVALS_DAYS,
    getTodayKey,
    addDays,
    createInitialPractice,
    ensurePractice,
    recordPomodoro,
    evaluateModuleDrill,
    completeSpacedReview,
    getDueReviews,
    markRadarRead,
    computeSnowball,
    computeOctalysisProfile,
    getDailyDeliberateQuests
  };
});
