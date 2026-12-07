(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const tracksMod = require('../data/tracks.js');
    const catalogMod = require('../data/catalog.js');
    module.exports = factory(tracksMod, catalogMod);
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory(root.CloudAgentOps, root.CloudAgentOps));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (tracksMod, catalogMod) {
  'use strict';

  /**
   * 脈絡群島 3.0 — 零 Token 決定性客製化學習推薦引擎（Onboarding Compass + Just-in-Time Learning）
   *
   * 設計原則：
   * 1. 100% 純前端規則與加權評分引擎：零 LLM Token、零外部 API、離線也能毫秒完成路線計算。
   * 2. 解決「非資工新手進首頁迷茫、想從職場實戰切入」的痛點：
   *    - Top-Down 實戰派直接派發生活落地任務或 L0→L1 真實事故工單，卡關時才按需推播底層急救包。
   *    - Bottom-Up 打底派走傳統資工底層群島逐步向上堆疊。
   * 3. 擴充全自動兼容：未來新增課程或工單即使未手動登記權重，也會依 worldId / sectorId / dimensions 自動推論納管。
   */

  const VALID_BACKGROUNDS = Object.freeze(['non-cs', 'some-code', 'engineer']);
  const VALID_GOALS = Object.freeze(['workplace-now', 'hands-on-rpg', 'build-agent', 'cs-foundation']);
  const VALID_STYLES = Object.freeze(['top-down', 'balanced', 'bottom-up']);
  const VALID_MINUTES = Object.freeze(['15', '25']);

  const ONBOARDING_QUESTIONS = Object.freeze([
    {
      id: 'background',
      titleKey: 'obQ1Title',
      options: [
        { id: 'non-cs', icon: '🌱', labelKey: 'obBgNonCs', descKey: 'obBgNonCsDesc' },
        { id: 'some-code', icon: '🧭', labelKey: 'obBgSomeCode', descKey: 'obBgSomeCodeDesc' },
        { id: 'engineer', icon: '⚙️', labelKey: 'obBgEngineer', descKey: 'obBgEngineerDesc' }
      ]
    },
    {
      id: 'goal',
      titleKey: 'obQ2Title',
      options: [
        { id: 'workplace-now', icon: '💼', labelKey: 'obGoalWorkplace', descKey: 'obGoalWorkplaceDesc' },
        { id: 'hands-on-rpg', icon: '🎮', labelKey: 'obGoalRpg', descKey: 'obGoalRpgDesc' },
        { id: 'build-agent', icon: '🤖', labelKey: 'obGoalAgent', descKey: 'obGoalAgentDesc' },
        { id: 'cs-foundation', icon: '🏛️', labelKey: 'obGoalCs', descKey: 'obGoalCsDesc' }
      ]
    },
    {
      id: 'style',
      titleKey: 'obQ3Title',
      options: [
        { id: 'top-down', icon: '⚡', labelKey: 'obStyleTopDown', descKey: 'obStyleTopDownDesc' },
        { id: 'balanced', icon: '⚖️', labelKey: 'obStyleBalanced', descKey: 'obStyleBalancedDesc' },
        { id: 'bottom-up', icon: '🧱', labelKey: 'obStyleBottomUp', descKey: 'obStyleBottomUpDesc' }
      ]
    },
    {
      id: 'dailyMinutes',
      titleKey: 'obQ4Title',
      options: [
        { id: '15', icon: '🍅', labelKey: 'obMin15', descKey: 'obMin15Desc' },
        { id: '25', icon: '🔥', labelKey: 'obMin25', descKey: 'obMin25Desc' }
      ]
    }
  ]);

  // Curated ordered sequences per goal × background (pure deterministic rules, zero tokens)
  const GOAL_SEQUENCES = Object.freeze({
    'workplace-now': {
      'non-cs': [
        { kind: 'module', id: 'AI-009', reasonKey: 'recReasonQuickWin' },
        { kind: 'module', id: 'AI-002', reasonKey: 'recReasonPromptSpec' },
        { kind: 'ticket', id: 'OPS-001', reasonKey: 'recReasonFirstDrill' },
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'ticket', id: 'OPS-002', reasonKey: 'recReasonMemoryDrill' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'module', id: 'AI-008', reasonKey: 'recReasonVerifyOutput' }
      ],
      'some-code': [
        { kind: 'module', id: 'AI-009', reasonKey: 'recReasonQuickWin' },
        { kind: 'module', id: 'AI-002', reasonKey: 'recReasonPromptSpec' },
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'ticket', id: 'INC-101', reasonKey: 'recReasonRealIncident' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'module', id: 'AI-008', reasonKey: 'recReasonVerifyOutput' }
      ],
      engineer: [
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'ticket', id: 'INC-102', reasonKey: 'recReasonRealIncident' },
        { kind: 'module', id: 'AI-004', reasonKey: 'recReasonHarnessLoop' },
        { kind: 'module', id: 'AI-005', reasonKey: 'recReasonMcpConnect' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'ticket', id: 'INC-202', reasonKey: 'recReasonGuardrailDrill' }
      ]
    },
    'hands-on-rpg': {
      'non-cs': [
        { kind: 'ticket', id: 'OPS-001', reasonKey: 'recReasonZeroToAction' },
        { kind: 'ticket', id: 'OPS-002', reasonKey: 'recReasonMemoryDrill' },
        { kind: 'module', id: 'AI-009', reasonKey: 'recReasonQuickWin' },
        { kind: 'ticket', id: 'OPS-003', reasonKey: 'recReasonConfigDrill' },
        { kind: 'ticket', id: 'INC-101', reasonKey: 'recReasonRealIncident' },
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' }
      ],
      'some-code': [
        { kind: 'ticket', id: 'OPS-001', reasonKey: 'recReasonZeroToAction' },
        { kind: 'ticket', id: 'INC-101', reasonKey: 'recReasonRealIncident' },
        { kind: 'ticket', id: 'INC-102', reasonKey: 'recReasonMemoryDrill' },
        { kind: 'ticket', id: 'INC-103', reasonKey: 'recReasonGuardrailDrill' },
        { kind: 'module', id: 'AI-004', reasonKey: 'recReasonHarnessLoop' },
        { kind: 'ticket', id: 'INC-201', reasonKey: 'recReasonVerifyOutput' }
      ],
      engineer: [
        { kind: 'ticket', id: 'INC-101', reasonKey: 'recReasonRealIncident' },
        { kind: 'ticket', id: 'INC-103', reasonKey: 'recReasonGuardrailDrill' },
        { kind: 'ticket', id: 'INC-202', reasonKey: 'recReasonGuardrailDrill' },
        { kind: 'ticket', id: 'INC-203', reasonKey: 'recReasonCloudSecurity' },
        { kind: 'ticket', id: 'INC-301', reasonKey: 'recReasonCloudScale' },
        { kind: 'ticket', id: 'INC-402', reasonKey: 'recReasonRagSafety' }
      ]
    },
    'build-agent': {
      'non-cs': [
        { kind: 'module', id: 'AI-002', reasonKey: 'recReasonPromptSpec' },
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'module', id: 'AI-005', reasonKey: 'recReasonMcpConnect' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'module', id: 'AI-007', reasonKey: 'recReasonAgentLoop' },
        { kind: 'ticket', id: 'OPS-002', reasonKey: 'recReasonMemoryDrill' },
        { kind: 'module', id: 'AI-008', reasonKey: 'recReasonVerifyOutput' }
      ],
      'some-code': [
        { kind: 'module', id: 'AI-002', reasonKey: 'recReasonPromptSpec' },
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'module', id: 'AI-004', reasonKey: 'recReasonHarnessLoop' },
        { kind: 'module', id: 'AI-005', reasonKey: 'recReasonMcpConnect' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'module', id: 'AI-007', reasonKey: 'recReasonAgentLoop' },
        { kind: 'ticket', id: 'INC-103', reasonKey: 'recReasonGuardrailDrill' }
      ],
      engineer: [
        { kind: 'module', id: 'AI-003', reasonKey: 'recReasonContextFix' },
        { kind: 'module', id: 'AI-004', reasonKey: 'recReasonHarnessLoop' },
        { kind: 'module', id: 'AI-005', reasonKey: 'recReasonMcpConnect' },
        { kind: 'module', id: 'AI-006', reasonKey: 'recReasonReuseSkill' },
        { kind: 'module', id: 'AI-007', reasonKey: 'recReasonAgentLoop' },
        { kind: 'module', id: 'AI-008', reasonKey: 'recReasonVerifyOutput' },
        { kind: 'ticket', id: 'INC-202', reasonKey: 'recReasonGuardrailDrill' },
        { kind: 'ticket', id: 'INC-403', reasonKey: 'recReasonRagSafety' }
      ]
    },
    'cs-foundation': {
      'non-cs': [
        { kind: 'module', id: 'CS-001', reasonKey: 'recReasonCsRoot' },
        { kind: 'module', id: 'CS-002', reasonKey: 'recReasonCsHardware' },
        { kind: 'module', id: 'CS-007', reasonKey: 'recReasonCsThinking' },
        { kind: 'module', id: 'CS-005', reasonKey: 'recReasonCsAlgo' },
        { kind: 'module', id: 'CS-006', reasonKey: 'recReasonCsAlgo' },
        { kind: 'module', id: 'CS-008', reasonKey: 'recReasonCsWeb' },
        { kind: 'module', id: 'CS-010', reasonKey: 'recReasonCsDb' }
      ],
      'some-code': [
        { kind: 'module', id: 'CS-005', reasonKey: 'recReasonCsAlgo' },
        { kind: 'module', id: 'CS-006', reasonKey: 'recReasonCsAlgo' },
        { kind: 'module', id: 'CS-008', reasonKey: 'recReasonCsWeb' },
        { kind: 'module', id: 'CS-010', reasonKey: 'recReasonCsDb' },
        { kind: 'module', id: 'CS-011', reasonKey: 'recReasonCsExam' },
        { kind: 'module', id: 'AI-001', reasonKey: 'recReasonAiMath' }
      ],
      engineer: [
        { kind: 'module', id: 'CS-004', reasonKey: 'recReasonAiMath' },
        { kind: 'module', id: 'CS-009', reasonKey: 'recReasonCsAlgo' },
        { kind: 'module', id: 'CS-010', reasonKey: 'recReasonCsDb' },
        { kind: 'module', id: 'CS-011', reasonKey: 'recReasonCsExam' },
        { kind: 'module', id: 'AI-001', reasonKey: 'recReasonAiMath' },
        { kind: 'ticket', id: 'INC-301', reasonKey: 'recReasonCloudScale' }
      ]
    }
  });

  // Just-in-time foundation capsules mapped by ticket dimension & sector (zero tokens)
  const DIMENSION_TO_MODULES = Object.freeze({
    contextControl: ['AI-003', 'AI-002'],
    agentVerification: ['AI-004', 'AI-008', 'AI-007'],
    codeReading: ['CS-007', 'CS-008', 'CS-001'],
    costSecurity: ['AI-004', 'CS-008', 'CS-010'],
    gcpArchitecture: ['CS-008', 'CS-002', 'CS-010']
  });

  const GOAL_JIT_CAPSULES = Object.freeze({
    'workplace-now': ['CS-001', 'AI-001', 'CS-008'],
    'hands-on-rpg': ['AI-002', 'AI-003', 'CS-008', 'AI-004'],
    'build-agent': ['CS-008', 'CS-007', 'AI-001'],
    'cs-foundation': ['AI-001', 'AI-002', 'OPS-001']
  });

  const PERSONA_META = Object.freeze({
    'workplace-now': { badgeKey: 'recPersonaWorkplace', summaryKey: 'recSummaryWorkplace' },
    'hands-on-rpg': { badgeKey: 'recPersonaHandsOn', summaryKey: 'recSummaryHandsOn' },
    'build-agent': { badgeKey: 'recPersonaAgent', summaryKey: 'recSummaryAgent' },
    'cs-foundation': { badgeKey: 'recPersonaFoundation', summaryKey: 'recSummaryFoundation' }
  });

  function createDefaultProfile() {
    return {
      completed: false,
      dismissed: false,
      background: 'non-cs',
      goal: 'hands-on-rpg',
      style: 'top-down',
      dailyMinutes: '15',
      updatedAt: ''
    };
  }

  function sanitizeProfile(raw) {
    const base = createDefaultProfile();
    if (!raw || typeof raw !== 'object') return base;
    return {
      completed: Boolean(raw.completed),
      dismissed: Boolean(raw.dismissed),
      background: VALID_BACKGROUNDS.includes(raw.background) ? raw.background : base.background,
      goal: VALID_GOALS.includes(raw.goal) ? raw.goal : base.goal,
      style: VALID_STYLES.includes(raw.style) ? raw.style : base.style,
      dailyMinutes: VALID_MINUTES.includes(String(raw.dailyMinutes)) ? String(raw.dailyMinutes) : base.dailyMinutes,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : ''
    };
  }

  function getProfileFromState(state) {
    return sanitizeProfile(state && state.practice ? state.practice.profile : null);
  }

  function saveOnboardingProfile(state, answers) {
    const clean = sanitizeProfile({
      ...getProfileFromState(state),
      ...(answers || {}),
      completed: true,
      dismissed: false,
      updatedAt: new Date().toISOString()
    });
    const prevPractice = state && state.practice && typeof state.practice === 'object' ? state.practice : {};
    return {
      ...state,
      practice: {
        ...prevPractice,
        profile: clean
      }
    };
  }

  function dismissOnboardingProfile(state) {
    const clean = sanitizeProfile({
      ...getProfileFromState(state),
      dismissed: true
    });
    const prevPractice = state && state.practice && typeof state.practice === 'object' ? state.practice : {};
    return {
      ...state,
      practice: {
        ...prevPractice,
        profile: clean
      }
    };
  }

  function shouldShowOnboarding(state) {
    const profile = getProfileFromState(state);
    if (profile.completed || profile.dismissed) return false;
    // Also don't interrupt returning veterans who already cleared lessons/tickets before this feature existed
    const completedTickets = Object.keys((state && state.completed) || {}).length;
    const completedModules = Object.keys((state && state.practice && state.practice.completedModules) || {}).length;
    return completedTickets === 0 && completedModules === 0;
  }

  function resolveStepItem(ref, state, tracks, catalog) {
    const completedModules = (state && state.practice && state.practice.completedModules) || {};
    const completedTickets = (state && state.completed) || {};

    if (ref.kind === 'ticket') {
      const ticket = catalog && typeof catalog.getTicketById === 'function'
        ? catalog.getTicketById(ref.id)
        : (catalog && catalog.TICKETS || []).find((t) => t.id === ref.id);
      if (!ticket) return null;
      return {
        kind: 'ticket',
        id: ticket.id,
        title: ticket.title,
        subtitle: ticket.subtitle,
        level: ticket.level,
        estimatedMinutes: 12,
        reasonKey: ref.reasonKey || 'recReasonRealIncident',
        done: Boolean(completedTickets[ticket.id]),
        order: ticket.order
      };
    }

    const mod = tracks && typeof tracks.getModuleById === 'function'
      ? tracks.getModuleById(ref.id)
      : (tracks && tracks.ALL_MODULES || []).find((m) => m.id === ref.id);
    if (!mod) return null;
    return {
      kind: 'module',
      id: mod.id,
      title: mod.title,
      subtitle: mod.subtitle,
      level: mod.level,
      worldId: mod.worldId,
      estimatedMinutes: mod.estimatedMinutes || 15,
      reasonKey: ref.reasonKey || 'recReasonQuickWin',
      done: Boolean(completedModules[mod.id])
    };
  }

  function applyStyleOrdering(sequence, style) {
    if (style === 'top-down') {
      // Prioritize tickets and hands-on AI modules first while keeping relative order within groups
      const handsOn = [];
      const concepts = [];
      for (const step of sequence) {
        if (step.kind === 'ticket' || step.id === 'AI-009' || step.id === 'AI-002' || step.id === 'AI-003') {
          handsOn.push(step);
        } else {
          concepts.push(step);
        }
      }
      return [...handsOn, ...concepts];
    }
    if (style === 'bottom-up') {
      // Prioritize foundational CS/AI modules before incident tickets
      const modules = sequence.filter((s) => s.kind === 'module');
      const tickets = sequence.filter((s) => s.kind === 'ticket');
      return [...modules, ...tickets];
    }
    return [...sequence];
  }

  function buildPersonalizedPlan(state, localizedTracks, localizedCatalog) {
    const tracks = localizedTracks || tracksMod;
    const catalog = localizedCatalog || catalogMod;
    const profile = getProfileFromState(state);

    const goalGroup = GOAL_SEQUENCES[profile.goal] || GOAL_SEQUENCES['hands-on-rpg'];
    const rawSeq = goalGroup[profile.background] || goalGroup['non-cs'];
    const orderedRefs = applyStyleOrdering(rawSeq, profile.style);

    // Append any uncompleted modules/tickets as automatic fallback if user finishes the curated sequence
    const seenKeys = new Set(orderedRefs.map((r) => `${r.kind}:${r.id}`));
    const fullSteps = [];

    for (const ref of orderedRefs) {
      const resolved = resolveStepItem(ref, state, tracks, catalog);
      if (resolved) fullSteps.push(resolved);
    }

    const allModules = (tracks && tracks.ALL_MODULES) || [];
    for (const mod of allModules) {
      const key = `module:${mod.id}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        const resolved = resolveStepItem({ kind: 'module', id: mod.id, reasonKey: 'recReasonNextExplore' }, state, tracks, catalog);
        if (resolved && !resolved.done && fullSteps.length < 10) {
          fullSteps.push(resolved);
        }
      }
    }

    const remaining = fullSteps.filter((s) => !s.done);
    const curatedCount = orderedRefs.length;
    const curatedDone = fullSteps.slice(0, curatedCount).filter((s) => s.done).length;
    const primaryStep = remaining[0] || fullSteps[0] || null;
    const nextSteps = remaining.slice(1, 4);

    // Just-in-time foundation capsules paired with the active goal / primary step
    const capsuleIds = [];
    if (primaryStep && primaryStep.kind === 'ticket') {
      const ticketObj = catalog && typeof catalog.getTicketById === 'function'
        ? catalog.getTicketById(primaryStep.id)
        : null;
      const jitForTicket = getJustInTimeModulesForTicket(ticketObj, state, tracks);
      for (const m of jitForTicket) capsuleIds.push(m.id);
    }
    for (const cid of GOAL_JIT_CAPSULES[profile.goal] || []) {
      if (!capsuleIds.includes(cid)) capsuleIds.push(cid);
    }

    const justInTimeCapsules = capsuleIds
      .filter((id) => !primaryStep || primaryStep.id !== id)
      .map((id) => {
        const kind = id.startsWith('OPS-') || id.startsWith('INC-') ? 'ticket' : 'module';
        return resolveStepItem({ kind, id, reasonKey: 'recReasonJitCapsule' }, state, tracks, catalog);
      })
      .filter(Boolean)
      .slice(0, 3);

    const persona = PERSONA_META[profile.goal] || PERSONA_META['hands-on-rpg'];

    return {
      profile,
      personaBadgeKey: persona.badgeKey,
      summaryKey: persona.summaryKey,
      recommendedPomodoroPreset: profile.dailyMinutes === '25' ? 'classic' : 'quick',
      primaryStep,
      nextSteps,
      justInTimeCapsules,
      curatedDone,
      curatedTotal: curatedCount,
      allCuratedCleared: curatedCount > 0 && curatedDone >= curatedCount
    };
  }

  function getJustInTimeModulesForTicket(ticket, state, localizedTracks) {
    const tracks = localizedTracks || tracksMod;
    if (!ticket || !tracks) return [];
    const completedModules = (state && state.practice && state.practice.completedModules) || {};

    const candidateIds = [];
    const dims = Array.isArray(ticket.dimensions) ? ticket.dimensions : [];
    for (const dim of dims) {
      for (const mid of DIMENSION_TO_MODULES[dim] || []) {
        if (!candidateIds.includes(mid)) candidateIds.push(mid);
      }
    }

    if (ticket.sectorId === 'sector-0' && !candidateIds.includes('AI-009')) {
      candidateIds.unshift('AI-009');
    }

    const resolved = candidateIds
      .map((id) => (typeof tracks.getModuleById === 'function' ? tracks.getModuleById(id) : null))
      .filter(Boolean);

    // Prefer modules the learner hasn't cleared yet, then fallback to already-cleared review capsules
    const notCleared = resolved.filter((m) => !completedModules[m.id]);
    const cleared = resolved.filter((m) => Boolean(completedModules[m.id]));
    return [...notCleared, ...cleared].slice(0, 2);
  }

  return {
    VALID_BACKGROUNDS,
    VALID_GOALS,
    VALID_STYLES,
    VALID_MINUTES,
    ONBOARDING_QUESTIONS,
    createDefaultProfile,
    sanitizeProfile,
    getProfileFromState,
    saveOnboardingProfile,
    dismissOnboardingProfile,
    shouldShowOnboarding,
    buildPersonalizedPlan,
    getJustInTimeModulesForTicket
  };
});
