(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const tracksMod = require('../data/tracks.js');
    const radarMod = require('../data/radar-feed.js');
    module.exports = factory(tracksMod, radarMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (tracksMod, radarMod) {
  'use strict';

  /**
   * 學習心理引擎：
   * 1. 複利與滾雪球（Compound Snowball）：1.01^n 視覺化每日 1% 累積效應
   * 2. 刻意練習（Deliberate Practice）：每日單一焦點任務、連續天數、錯誤回饋與反思紀錄
   * 3. 八角框架（Octalysis 8 Core Drives）：依真實行為動態計算 8 大動機驅力
   * 4. 番茄鐘（Pomodoro）：15 分入門 / 25 分標準 / 5 分休息純函式計時工具
   */

  const POMODORO_PRESETS = Object.freeze([
    { id: 'quick', label: '15 分入門番茄', minutes: 15, kind: 'focus' },
    { id: 'classic', label: '25 分標準番茄', minutes: 25, kind: 'focus' },
    { id: 'break', label: '5 分大腦休息', minutes: 5, kind: 'break' }
  ]);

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
      radarReadIds: []
    };
  }

  function ensurePractice(state) {
    const base = createInitialPractice();
    const p = state && state.practice && typeof state.practice === 'object' ? state.practice : {};
    return {
      completedModules: p.completedModules && typeof p.completedModules === 'object' ? { ...p.completedModules } : {},
      pomodorosCompleted: Number.isFinite(p.pomodorosCompleted) && p.pomodorosCompleted >= 0 ? Math.floor(p.pomodorosCompleted) : 0,
      totalFocusMinutes: Number.isFinite(p.totalFocusMinutes) && p.totalFocusMinutes >= 0 ? Math.floor(p.totalFocusMinutes) : 0,
      streakDays: Number.isFinite(p.streakDays) && p.streakDays >= 0 ? Math.floor(p.streakDays) : 0,
      longestStreak: Number.isFinite(p.longestStreak) && p.longestStreak >= 0 ? Math.floor(p.longestStreak) : 0,
      lastPracticeDate: typeof p.lastPracticeDate === 'string' ? p.lastPracticeDate : '',
      practiceDates: Array.isArray(p.practiceDates) ? p.practiceDates.filter((d) => typeof d === 'string').slice(-90) : [],
      radarReadIds: Array.isArray(p.radarReadIds) ? Array.from(new Set(p.radarReadIds.filter((id) => typeof id === 'string'))) : []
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

  function evaluateModuleDrill(state, mod, selectedOptionId, reflectionText, todayStr) {
    if (!mod || !mod.drill) {
      return { ok: false, state, error: '找不到模組題目' };
    }
    if (!selectedOptionId) {
      return { ok: false, state, error: '請先選擇一個你認為最符合第一性原理的答案。' };
    }
    const chosen = mod.drill.options.find((o) => o.id === selectedOptionId);
    if (!chosen) {
      return { ok: false, state, error: '無效的選項。' };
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
    const updated = touchDailyStreak(
      {
        ...prev,
        completedModules: {
          ...prev.completedModules,
          [mod.id]: {
            completedAt: existing ? existing.completedAt : nowIso,
            lastPracticedAt: nowIso,
            attempts: existing ? (existing.attempts || 1) + 1 : 1,
            reflection: cleanNote || (existing ? existing.reflection : '')
          }
        }
      },
      todayStr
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

  /**
   * 複利與滾雪球引擎：
   * 每完成 1 個刻意練習動作（模組通關、工單結案、完成 1 顆番茄、閱讀 1 則前沿雷達）
   * 都會讓知識雪球以每天 1% 複利精神（1.01^n）向上滾動。
   */
  function computeSnowball(state) {
    const p = ensurePractice(state);
    const modulesCleared = Object.keys(p.completedModules).length;
    const ticketsCleared = Object.keys((state && state.completed) || {}).length;
    const pomodoros = p.pomodorosCompleted;
    const radarRead = p.radarReadIds.length;
    const activeDays = p.practiceDates.length;

    const units = modulesCleared * 3 + ticketsCleared * 4 + pomodoros * 2 + radarRead + activeDays;
    const multiplier = Number(Math.pow(1.01, units).toFixed(2));
    const growthPercent = Math.round((multiplier - 1) * 100);

    let tier = '起點雪球（Seed）';
    if (units >= 60) tier = '複利飛輪（Flywheel）';
    else if (units >= 30) tier = '加速滾動（Momentum）';
    else if (units >= 12) tier = '初見複利（Compounding）';
    else if (units >= 3) tier = '啟動滾球（Rolling）';

    return {
      units,
      multiplier,
      growthPercent,
      tier,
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

  /**
   * 八角框架（Octalysis 8 Core Drives）即時驅力盤點
   */
  function computeOctalysisProfile(state) {
    const p = ensurePractice(state);
    const modules = tracksMod.ALL_MODULES || [];
    const radarItems = radarMod.RADAR_ITEMS || [];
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

    return (tracksMod.OCTALYSIS_DRIVES || []).map((drive) => ({
      ...drive,
      score: scores[drive.id] !== undefined ? scores[drive.id] : 20
    }));
  }

  /**
   * 每日刻意練習推薦（刻意減少選擇癱瘓，永遠只給 1 個傳統資工焦點 + 1 個 AI 演進焦點）
   */
  function getDailyDeliberateQuests(state) {
    const p = ensurePractice(state);
    const csList = tracksMod.getModulesByWorld('cs-core');
    const aiList = tracksMod.getModulesByWorld('ai-frontier');

    const nextCs = csList.find((m) => !p.completedModules[m.id]) || csList[0] || null;
    const nextAi = aiList.find((m) => !p.completedModules[m.id]) || aiList[0] || null;

    const csDone = csList.filter((m) => Boolean(p.completedModules[m.id])).length;
    const aiDone = aiList.filter((m) => Boolean(p.completedModules[m.id])).length;

    return {
      cs: {
        module: nextCs,
        done: csDone,
        total: csList.length
      },
      ai: {
        module: nextAi,
        done: aiDone,
        total: aiList.length
      }
    };
  }

  return {
    POMODORO_PRESETS,
    getTodayKey,
    createInitialPractice,
    ensurePractice,
    recordPomodoro,
    evaluateModuleDrill,
    markRadarRead,
    computeSnowball,
    computeOctalysisProfile,
    getDailyDeliberateQuests
  };
});
