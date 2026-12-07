(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../engine/practice.js'),
      require('../i18n/index.js'),
      require('./render-sandbox.js'),
      require('../engine/recommender.js'),
      require('./render-onboarding.js')
    );
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(
      root.CloudAgentOps,
      factory(
        root.CloudAgentOps,
        root.CloudAgentOps,
        root.CloudAgentOps,
        root.CloudAgentOps,
        root.CloudAgentOps,
        root.CloudAgentOps
      )
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, practiceMod, i18n, sandboxMod, recommenderMod, onboardingUi) {
  'use strict';

  const REPO_ISSUES_URL = 'https://github.com/shanheguanjia-L/context-islands/issues/new';

  function buildIssueUrl(title, body) {
    const params = new URLSearchParams({ title, body });
    return `${REPO_ISSUES_URL}?${params.toString()}`;
  }

  function formatClock(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds || 0));
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderLanguageWelcomeBar(lang, handlers) {
    return dom.el(
      'section',
      { className: 'lang-welcome-bar', 'aria-label': 'Choose language' },
      dom.el('div', { className: 'lang-welcome-label' }, '🌐 Choose your language · 選擇語言 · 选择语言 · 言語を選択'),
      dom.el(
        'div',
        { className: 'lang-welcome-pills' },
        i18n.LANGUAGES.map((l) =>
          dom.el(
            'button',
            {
              type: 'button',
              className: `btn btn-sm${l.id === lang ? ' btn-primary' : ''}`,
              onClick: () => handlers.onChangeLang(l.id)
            },
            l.label
          )
        )
      )
    );
  }

  function renderPomodoroPanel(pomodoro, snowball, lang, handlers) {
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const presetButtons = practiceMod.POMODORO_PRESETS.map((preset) =>
      dom.el(
        'button',
        {
          type: 'button',
          className: `btn btn-sm${pomodoro.presetId === preset.id ? ' btn-primary' : ' btn-ghost'}`,
          onClick: () => handlers.onSelectPomodoroPreset(preset.id)
        },
        tr(preset.labelKey)
      )
    );

    return dom.el(
      'section',
      { className: 'card focus-card' },
      dom.el('div', { className: 'hero-kicker' }, tr('pomoKicker')),
      dom.el(
        'div',
        { className: 'focus-grid' },
        dom.el(
          'div',
          { className: 'pomodoro-box' },
          dom.el('div', { className: 'pomodoro-clock', id: 'pomodoro-clock' }, formatClock(pomodoro.remainingSeconds)),
          dom.el('div', { className: 'pomodoro-status' }, pomodoro.running ? tr('pomoRunning') : tr('pomoIdle')),
          dom.el('div', { className: 'pomodoro-presets' }, presetButtons),
          dom.el(
            'div',
            { className: 'pomodoro-controls' },
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                onClick: handlers.onTogglePomodoro
              },
              pomodoro.running ? tr('pomoPause') : tr('pomoStart')
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: handlers.onResetPomodoro
              },
              tr('pomoReset')
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: handlers.onCompletePomodoroNow
              },
              tr('pomoCompleteNow')
            )
          )
        ),
        dom.el(
          'div',
          { className: 'snowball-box' },
          dom.el(
            'div',
            { className: 'snowball-head' },
            dom.el('div', { className: 'snowball-badge' }, snowball.tier),
            dom.el('div', { className: 'snowball-mult' }, `x${snowball.multiplier.toFixed(2)}`)
          ),
          dom.el(
            'p',
            { className: 'snowball-desc' },
            tr('snowballDesc', {
              units: snowball.units,
              streak: snowball.streakDays,
              pomos: snowball.pomodorosCompleted,
              mins: snowball.totalFocusMinutes,
              mods: snowball.modulesCleared,
              tickets: snowball.ticketsCleared
            })
          ),
          dom.el(
            'div',
            { className: 'snowball-proj' },
            dom.el('span', { className: 'proj-chip' }, tr('proj30', { val: snowball.projections.day30 })),
            dom.el('span', { className: 'proj-chip' }, tr('proj90', { val: snowball.projections.day90 })),
            dom.el('span', { className: 'proj-chip highlight' }, tr('proj365', { val: snowball.projections.day365 }))
          )
        )
      )
    );
  }

  function renderHubView(container, state, mastery, pomodoro, sandboxState, localizedTracks, localizedRadar, lang, showLangBar, handlers, onboardingCtx) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const snowball = practiceMod.computeSnowball(state, lang);
    const quests = practiceMod.getDailyDeliberateQuests(state, localizedTracks);
    const reviews = practiceMod.getDueReviews(state, null, localizedTracks);
    const octalysis = practiceMod.computeOctalysisProfile(state, localizedTracks, localizedRadar);
    const meta = localizedRadar.EVOLUTION_META;
    const latestRadar = (localizedRadar.RADAR_ITEMS || []).slice(0, 3);
    const csWorld = localizedTracks.WORLDS.find((w) => w.id === 'cs-core') || localizedTracks.WORLDS[0];
    const aiWorld = localizedTracks.WORLDS.find((w) => w.id === 'ai-frontier') || localizedTracks.WORLDS[1];

    const ctx = onboardingCtx || {};
    const profile = recommenderMod && typeof recommenderMod.getProfileFromState === 'function'
      ? recommenderMod.getProfileFromState(state)
      : { completed: false };
    const showCompass = Boolean(ctx.open);
    const catalogForPlan = ctx.localizedCatalog || null;

    if (showLangBar) {
      container.appendChild(renderLanguageWelcomeBar(lang, handlers));
    }

    // 0. Onboarding Compass (first-visit or user-triggered) OR Personalized Route Card
    if (showCompass && onboardingUi && typeof onboardingUi.renderOnboardingCompass === 'function') {
      const draftProfile = ctx.draftProfile || profile;
      const previewState = {
        ...state,
        practice: {
          ...(state.practice || {}),
          profile: { ...draftProfile, completed: true }
        }
      };
      const previewPlan = recommenderMod.buildPersonalizedPlan(previewState, localizedTracks, catalogForPlan);
      container.appendChild(onboardingUi.renderOnboardingCompass(draftProfile, previewPlan, lang, handlers));
    } else if (profile.completed && onboardingUi && typeof onboardingUi.renderPersonalizedPlanCard === 'function') {
      const plan = recommenderMod.buildPersonalizedPlan(state, localizedTracks, catalogForPlan);
      const planNode = onboardingUi.renderPersonalizedPlanCard(plan, lang, handlers);
      if (planNode) container.appendChild(planNode);
    }

    // 1. Hero banner
    container.appendChild(
      dom.el(
        'section',
        { className: 'card hub-hero' },
        dom.el('div', { className: 'hero-kicker' }, tr('hubKicker')),
        dom.el('h1', { className: 'hero-title' }, tr('hubTitle')),
        dom.el('p', { className: 'hero-desc' }, tr('hubDesc')),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill cs' }, `🏛️ ${meta.csPolicy}`),
          dom.el('span', { className: 'meta-pill ai' }, `🚀 ${meta.aiPolicy}`),
          dom.el('span', { className: 'meta-pill auto' }, tr('hubAutoLabel', { date: meta.lastRunAt.slice(0, 10), cadence: meta.cadenceLabel })),
          !showCompass && handlers && typeof handlers.onOpenOnboarding === 'function'
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  onClick: () => handlers.onOpenOnboarding()
                },
                profile.completed ? tr('obRetakeBtn') : tr('obOpenBtn')
              )
            : null
        )
      )
    );

    // 2. Pomodoro + Compound Snowball
    container.appendChild(renderPomodoroPanel(pomodoro, snowball, lang, handlers));

    // 2.5 Spaced Repetition Review Bar
    if (reviews.due.length > 0 || reviews.upcoming.length > 0) {
      const nextUp = reviews.upcoming[0];
      container.appendChild(
        dom.el(
          'section',
          { className: `card review-card${reviews.due.length > 0 ? ' due' : ''}` },
          dom.el('div', { className: 'hero-kicker' }, tr('reviewKicker')),
          reviews.due.length > 0
            ? dom.el(
                'div',
                { className: 'review-list' },
                dom.el(
                  'div',
                  { style: 'font-size:14px;font-weight:700;margin-bottom:8px;color:var(--status-warn)' },
                  tr('reviewDueTitle', { count: reviews.due.length })
                ),
                reviews.due.slice(0, 3).map((item) =>
                  dom.el(
                    'div',
                    { className: 'review-item-row' },
                    dom.el(
                      'div',
                      null,
                      dom.el('strong', null, `${item.module.id} · ${item.module.title}`),
                      dom.el('div', { style: 'font-size:12px;color:var(--text-secondary)' }, `${tr('reviewRecallPrefix')}${item.module.firstPrinciple}`)
                    ),
                    dom.el(
                      'div',
                      { style: 'display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0' },
                      dom.el(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-primary btn-sm',
                          onClick: () => handlers.onCompleteSpacedReview(item.module.id)
                        },
                        tr('reviewBtnKeep')
                      ),
                      dom.el(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-ghost btn-sm',
                          onClick: () => handlers.onOpenModule(item.module.id)
                        },
                        tr('reviewBtnReopen')
                      )
                    )
                  )
                )
              )
            : dom.el(
                'div',
                { style: 'font-size:13px;color:var(--text-secondary)' },
                tr('reviewAllWarm', {
                  id: nextUp.module.id,
                  title: nextUp.module.title,
                  date: nextUp.nextReviewAt,
                  days: nextUp.daysUntil
                })
              )
        )
      );
    }

    // 3. Daily Deliberate Practice — Dual Worlds
    const csQuestCard = dom.el(
      'article',
      { className: 'card world-split-card world-cs' },
      dom.el(
        'div',
        { className: 'world-head-row' },
        dom.el('span', { className: 'lifecycle-badge evergreen' }, csWorld.badge),
        dom.el('span', { className: 'world-progress' }, tr('worldProgressCount', { done: quests.cs.done, total: quests.cs.total }))
      ),
      dom.el('h2', { className: 'world-title' }, tr('csWorldTitle')),
      dom.el('p', { className: 'world-sub' }, tr('csWorldDesc')),
      quests.cs.module
        ? dom.el(
            'div',
            { className: 'daily-quest-box' },
            dom.el('div', { className: 'quest-kicker' }, `${tr('dailyFocusCs')}${quests.cs.module.id} (${tr('modMin', { min: quests.cs.module.estimatedMinutes })})`),
            dom.el('div', { className: 'quest-title' }, quests.cs.module.title),
            dom.el('div', { className: 'quest-fp' }, `${tr('reviewRecallPrefix')}${quests.cs.module.firstPrinciple}`)
          )
        : null,
      dom.el(
        'div',
        { className: 'world-actions' },
        quests.cs.module
          ? dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: () => handlers.onOpenModule(quests.cs.module.id)
              },
              tr('btnEnterCsLesson')
            )
          : null,
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost',
            onClick: () => handlers.onNavigate('cs')
          },
          tr('btnExploreCs', { count: quests.cs.total })
        )
      )
    );

    const aiQuestCard = dom.el(
      'article',
      { className: 'card world-split-card world-ai' },
      dom.el(
        'div',
        { className: 'world-head-row' },
        dom.el('span', { className: 'lifecycle-badge rolling' }, aiWorld.badge),
        dom.el('span', { className: 'world-progress' }, tr('worldProgressCount', { done: quests.ai.done, total: quests.ai.total }))
      ),
      dom.el('h2', { className: 'world-title' }, tr('aiWorldTitle')),
      dom.el('p', { className: 'world-sub' }, tr('aiWorldDesc')),
      quests.ai.module
        ? dom.el(
            'div',
            { className: 'daily-quest-box' },
            dom.el('div', { className: 'quest-kicker' }, `${tr('dailyFocusAi')}${quests.ai.module.id}${quests.ai.module.era ? ` · ${quests.ai.module.era}` : ''}`),
            dom.el('div', { className: 'quest-title' }, quests.ai.module.title),
            dom.el('div', { className: 'quest-fp' }, `${tr('reviewRecallPrefix')}${quests.ai.module.firstPrinciple}`)
          )
        : null,
      dom.el(
        'div',
        { className: 'world-actions' },
        quests.ai.module
          ? dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: () => handlers.onOpenModule(quests.ai.module.id)
              },
              tr('btnEnterAiLesson')
            )
          : null,
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost',
            onClick: () => handlers.onNavigate('ai')
          },
          tr('btnExploreAi', { count: quests.ai.total })
        )
      )
    );

    container.appendChild(dom.el('div', { className: 'worlds-split-grid' }, csQuestCard, aiQuestCard));

    // 3.5 Interactive Visual Sandboxes
    if (sandboxMod && typeof sandboxMod.renderHubSandboxSection === 'function') {
      container.appendChild(sandboxMod.renderHubSandboxSection(sandboxState, lang, handlers));
    }

    // 4. Secondary Strip: Cloud Agent RPG + Auto-Evolving AI Radar
    const rpgCard = dom.el(
      'article',
      { className: 'card feature-link-card' },
      dom.el('div', { className: 'hero-kicker' }, tr('rpgHubKicker')),
      dom.el('h3', { className: 'world-title', style: 'font-size:18px' }, tr('rpgBridgeTitle')),
      dom.el(
        'p',
        { className: 'world-sub' },
        tr('rpgHubSub', {
          cleared: mastery.clearedTotal,
          total: mastery.ticketTotal,
          score: mastery.overallScore
        })
      ),
      dom.el(
        'button',
        {
          type: 'button',
          className: 'btn btn-sm',
          onClick: () => handlers.onNavigate('rpg')
        },
        tr('rpgBridgeBtn', { cleared: mastery.clearedTotal, total: mastery.ticketTotal })
      )
    );

    const radarPreviewCard = dom.el(
      'article',
      { className: 'card feature-link-card' },
      dom.el('div', { className: 'hero-kicker' }, tr('radarHubKicker', { count: latestRadar.length })),
      dom.el('h3', { className: 'world-title', style: 'font-size:18px' }, tr('radarLatestTitle')),
      dom.el(
        'ul',
        { className: 'radar-mini-list' },
        latestRadar.map((item) =>
          dom.el(
            'li',
            null,
            dom.el('span', { className: 'radar-date' }, item.publishedAt),
            dom.el('span', null, item.title)
          )
        )
      ),
      dom.el(
        'button',
        {
          type: 'button',
          className: 'btn btn-sm',
          onClick: () => handlers.onNavigate('radar')
        },
        tr('radarViewAll')
      )
    );

    container.appendChild(dom.el('div', { className: 'worlds-split-grid' }, rpgCard, radarPreviewCard));

    // 5. Octalysis 8 Core Drives Telemetry
    container.appendChild(
      dom.el(
        'section',
        { className: 'card' },
        dom.el('div', { className: 'hero-kicker' }, tr('octKicker')),
        dom.el('p', { className: 'sector-sub', style: 'margin-bottom:14px' }, tr('octDesc')),
        dom.el(
          'div',
          { className: 'octalysis-grid' },
          octalysis.map((drive) =>
            dom.el(
              'div',
              { className: 'oct-item' },
              dom.el(
                'div',
                { className: 'oct-head' },
                dom.el('span', { className: 'oct-code' }, drive.code),
                dom.el('strong', { className: 'oct-name' }, drive.name),
                dom.el('span', { className: 'oct-score' }, `${drive.score}%`)
              ),
              dom.el('div', { className: 'dim-bar' }, dom.el('div', { className: 'dim-fill', style: `width:${drive.score}%` })),
              dom.el('div', { className: 'oct-desc' }, drive.desc)
            )
          )
        ),
        dom.el(
          'div',
          { className: 'module-nav-row', style: 'margin-top:16px' },
          dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, tr('footerCredit')),
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl(tr('issueWishTitle'), tr('issueWishBody')),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            tr('btnReportWish')
          )
        )
      )
    );
  }

  function renderWorldView(container, state, worldId, localizedTracks, lang, handlers) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const world = localizedTracks.WORLDS.find((w) => w.id === worldId) || localizedTracks.WORLDS[0];
    const modules = localizedTracks.getModulesByWorld(world.id);
    const p = practiceMod.ensurePractice(state);
    const completedCount = modules.filter((m) => Boolean(p.completedModules[m.id])).length;

    container.appendChild(
      dom.el(
        'section',
        { className: 'card world-banner' },
        dom.el(
          'div',
          { className: 'world-head-row' },
          dom.el('span', { className: `lifecycle-badge ${world.lifecycle}` }, world.badge),
          dom.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: () => handlers.onNavigate('board')
            },
            tr('worldBackHub')
          )
        ),
        dom.el('h1', { className: 'hero-title', style: 'margin-top:8px' }, world.title),
        dom.el('p', { className: 'hero-desc' }, world.subtitle),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill' }, tr('worldDoneMeta', { done: completedCount, total: modules.length })),
          dom.el('span', { className: 'meta-pill' }, tr('worldPolicyMeta', { policy: world.updatePolicy })),
          world.id === 'ai-frontier'
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-sm btn-primary',
                  onClick: () => handlers.onNavigate('rpg')
                },
                tr('worldBtnAiRpg')
              )
            : null,
          world.id === 'ai-frontier'
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-sm',
                  onClick: () => handlers.onNavigate('radar')
                },
                tr('worldBtnAiRadar')
              )
            : null
        )
      )
    );

    const tracks = [];
    const byTrack = new Map();
    for (const mod of modules) {
      if (!byTrack.has(mod.trackId)) {
        const grp = { id: mod.trackId, name: mod.trackName, items: [] };
        byTrack.set(mod.trackId, grp);
        tracks.push(grp);
      }
      byTrack.get(mod.trackId).items.push(mod);
    }

    for (const grp of tracks) {
      const doneInTrack = grp.items.filter((m) => Boolean(p.completedModules[m.id])).length;
      const cards = grp.items.map((mod) => {
        const done = p.completedModules[mod.id];
        const drive = localizedTracks.OCTALYSIS_DRIVES.find((d) => d.id === mod.octalysisDrive);
        return dom.el(
          'article',
          {
            className: `ticket-card clickable${done ? ' cleared' : ''}`,
            role: 'button',
            tabindex: '0',
            onClick: () => handlers.onOpenModule(mod.id),
            onKeydown: (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handlers.onOpenModule(mod.id);
              }
            }
          },
          dom.el(
            'div',
            { className: 'ticket-top' },
            dom.el('span', { className: 'ticket-id' }, mod.id),
            dom.el(
              'div',
              { style: 'display:flex;gap:6px;align-items:center;flex-wrap:wrap' },
              dom.el('span', { className: 'level-badge' }, mod.level),
              mod.era ? dom.el('span', { className: 'era-badge' }, mod.era) : null,
              done ? dom.el('span', { className: 'grade-pill grade-S' }, tr('modCleared')) : null
            )
          ),
          dom.el('h3', { className: 'ticket-title' }, mod.title),
          dom.el('p', { className: 'ticket-sub' }, mod.subtitle),
          dom.el('div', { className: 'fp-preview' }, `💡 ${mod.firstPrinciple}`),
          dom.el(
            'div',
            { className: 'tag-row' },
            drive ? dom.el('span', { className: 'tag' }, tr('worldOctTag', { code: drive.code, name: drive.name })) : null,
            dom.el('span', { className: 'tag' }, tr('worldResTag', { count: mod.openResources.length })),
            dom.el('span', { className: 'tag' }, tr('worldUpdTag', { date: mod.publishedAt }))
          ),
          dom.el(
            'div',
            { className: 'ticket-foot' },
            dom.el('span', null, tr('worldPomoTag', { min: mod.estimatedMinutes })),
            dom.el('span', { style: 'color:var(--accent-primary);font-weight:600' }, done ? tr('modReview') : tr('modStart'))
          )
        );
      });

      container.appendChild(
        dom.el(
          'section',
          { className: 'sector-block' },
          dom.el(
            'div',
            { className: 'sector-head' },
            dom.el('h2', { className: 'sector-name' }, grp.name),
            dom.el('div', { style: 'font-family:var(--font-mono);font-size:12px;color:var(--text-muted)' }, tr('worldTrackDone', { done: doneInTrack, total: grp.items.length }))
          ),
          dom.el('div', { className: 'ticket-grid' }, cards)
        )
      );
    }
  }

  function renderModuleView(container, state, mod, moduleDraft, sandboxState, localizedTracks, lang, handlers) {
    dom.clearNode(container);
    if (!mod) return;
    const tr = (key, vars) => i18n.t(lang, key, vars);

    const p = practiceMod.ensurePractice(state);
    const done = p.completedModules[mod.id];
    const siblings = localizedTracks.getModulesByWorld(mod.worldId);
    const idx = siblings.findIndex((m) => m.id === mod.id);
    const prevMod = idx > 0 ? siblings[idx - 1] : null;
    const nextMod = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
    const backView = mod.worldId === 'cs-core' ? 'cs' : 'ai';
    const worldObj = localizedTracks.WORLDS.find((w) => w.id === mod.worldId);

    container.appendChild(
      dom.el(
        'div',
        { className: 'incident-header' },
        dom.el(
          'div',
          null,
          dom.el(
            'div',
            { className: 'hero-kicker' },
            `${mod.trackName} · ${mod.id}${mod.era ? tr('modEraTag', { era: mod.era }) : tr('modEvergreenTag')}`
          ),
          dom.el('h1', { className: 'hero-title', style: 'margin-bottom:4px' }, mod.title),
          dom.el('div', { className: 'sector-sub' }, mod.subtitle)
        ),
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn',
            onClick: () => handlers.onNavigate(backView)
          },
          tr('modBackWorld', { world: worldObj ? worldObj.title : '' })
        )
      )
    );

    // Section 1: First Principles Breakdown
    container.appendChild(
      dom.el(
        'section',
        { className: 'card fp-card' },
        dom.el('div', { className: 'hero-kicker' }, tr('modStep1Kicker')),
        dom.el(
          'div',
          { className: 'fp-core-box' },
          dom.el('div', { className: 'fp-label' }, tr('modFirstPrincipleLabel')),
          dom.el('div', { className: 'fp-statement' }, mod.firstPrinciple)
        ),
        dom.el(
          'div',
          { className: 'fp-analogy-box' },
          dom.el('strong', null, `${tr('modAnalogyLabel')}: `),
          mod.analogy
        ),
        dom.el(
          'ul',
          { className: 'check-list' },
          (mod.coreQuestions || []).map((q) => dom.el('li', null, q))
        )
      )
    );

    // Section 1.5: Embedded Interactive Sandbox
    const embeddedSandbox = sandboxMod && typeof sandboxMod.renderSandboxForModule === 'function'
      ? sandboxMod.renderSandboxForModule(mod.id, sandboxState, lang, handlers)
      : null;
    if (embeddedSandbox) {
      container.appendChild(
        dom.el(
          'section',
          { className: 'card sandbox-card' },
          dom.el('div', { className: 'hero-kicker' }, tr('modLabKicker')),
          embeddedSandbox
        )
      );
    }

    // Section 2: Deliberate Practice Interactive Drill
    const feedback = moduleDraft.feedback;
    const optionsList = mod.drill.options.map((opt) => {
      const selected = moduleDraft.selectedOptionId === opt.id;
      const isRightRevealed = feedback && feedback.ok && opt.correct;
      const isWrongPicked = feedback && !feedback.ok && feedback.wrongOptionId === opt.id;
      const cls = [
        'option-card',
        selected ? 'selected' : '',
        isRightRevealed ? 'correct' : '',
        isWrongPicked ? 'wrong' : ''
      ]
        .filter(Boolean)
        .join(' ');

      return dom.el(
        'button',
        {
          type: 'button',
          className: cls,
          onClick: () => handlers.onSelectModuleOption(opt.id)
        },
        dom.el('span', { className: 'opt-badge' }, opt.id.toUpperCase()),
        dom.el('span', null, opt.label)
      );
    });

    container.appendChild(
      dom.el(
        'section',
        { className: 'card' },
        dom.el('div', { className: 'hero-kicker' }, tr('modDrillKicker')),
        dom.el('p', { style: 'font-size:15px;font-weight:600;margin-top:0' }, mod.drill.prompt),
        dom.el('div', { className: 'options-stack' }, optionsList),
        dom.el(
          'div',
          { style: 'margin-top:14px' },
          dom.el('label', { className: 'field-label', for: 'module-reflection-input' }, `${tr('modReflectLabel')} ${mod.drill.reflectionPrompt}`),
          dom.el('textarea', {
            id: 'module-reflection-input',
            className: 'reason-input',
            rows: '3',
            placeholder: tr('modReflectPlaceholder'),
            value: typeof moduleDraft.reflection === 'string' ? moduleDraft.reflection : (done ? done.reflection || '' : ''),
            onInput: (e) => handlers.onUpdateModuleReflection(e.target.value)
          })
        ),
        dom.el(
          'div',
          { style: 'margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center' },
          dom.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary',
              onClick: () => handlers.onSubmitModuleDrill(mod.id)
            },
            tr('modSubmitDrill')
          ),
          done
            ? dom.el(
                'span',
                { style: 'font-size:13px;color:var(--status-ok)' },
                tr('modDoneMeta', {
                  attempts: done.attempts,
                  next: done.nextReviewAt ? tr('modNextRevMeta', { date: done.nextReviewAt }) : ''
                })
              )
            : null,
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl(
                tr('modIssueTitle', { id: mod.id, title: mod.title }),
                tr('modIssueBody', { id: mod.id, title: mod.title })
              ),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            tr('modReportBtn')
          )
        ),
        feedback
          ? dom.el(
              'div',
              { className: `feedback-banner ${feedback.ok ? 'ok' : 'err'}` },
              dom.el('strong', null, feedback.ok ? tr('modDrillCorrect') : tr('modDrillWrong')),
              dom.el('div', { style: 'margin-top:4px' }, feedback.explanation)
            )
          : null,
        done && mod.blueprint
          ? dom.el(
              'div',
              { className: 'module-blueprint-unlocked' },
              dom.el('div', null, dom.el('strong', { style: 'color:var(--status-ok)' }, tr('modTakeawayLabel')), mod.blueprint.takeaway),
              dom.el('div', { style: 'margin-top:4px' }, dom.el('strong', { style: 'color:var(--status-danger)' }, tr('modPitfallLabel')), mod.blueprint.pitfall)
            )
          : null
      )
    );

    // Section 3: Open-Source Originals
    container.appendChild(
      dom.el(
        'section',
        { className: 'card' },
        dom.el('div', { className: 'hero-kicker' }, tr('modResourcesTitle')),
        dom.el('p', { className: 'sector-sub', style: 'margin-bottom:12px' }, tr('modResSub')),
        dom.el(
          'div',
          { className: 'sources-grid' },
          mod.openResources.map((res) =>
            dom.el(
              'a',
              {
                className: 'source-link-card',
                href: res.url,
                target: '_blank',
                rel: 'noopener noreferrer'
              },
              dom.el('div', { style: 'font-weight:700;font-size:14px;margin-bottom:4px' }, `${res.label} ↗`),
              dom.el('div', { style: 'font-size:12px;color:var(--text-secondary)' }, tr('modResSource', { source: res.source }))
            )
          )
        ),
        dom.el(
          'div',
          { className: 'module-nav-row' },
          prevMod
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-ghost btn-sm',
                  onClick: () => handlers.onOpenModule(prevMod.id)
                },
                tr('modPrev', { id: prevMod.id })
              )
            : dom.el('span', null, ''),
          nextMod
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  onClick: () => handlers.onOpenModule(nextMod.id)
                },
                tr('modNext', { id: nextMod.id })
              )
            : dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  onClick: () => handlers.onNavigate(backView === 'cs' ? 'ai' : 'rpg')
                },
                backView === 'cs' ? tr('modNextToAi') : tr('modNextToRpg')
              )
        )
      )
    );
  }

  function renderRadarView(container, state, activeTopic, localizedRadar, lang, handlers) {
    dom.clearNode(container);
    const tr = (key, vars) => i18n.t(lang, key, vars);
    const meta = localizedRadar.EVOLUTION_META;
    const allItems = localizedRadar.RADAR_ITEMS || [];
    const p = practiceMod.ensurePractice(state);
    const readSet = new Set(p.radarReadIds || []);

    const topics = [
      { id: 'all', label: tr('radarFilterAll') },
      { id: 'models', label: tr('radarTopicModels') },
      { id: 'prompt', label: 'Prompt' },
      { id: 'context', label: 'Context' },
      { id: 'harness', label: 'Harness' },
      { id: 'mcp', label: 'MCP' },
      { id: 'skill', label: 'Skills' },
      { id: 'agent', label: 'Agents' },
      { id: 'ml-dl', label: 'ML / DL' }
    ];

    const filtered = activeTopic && activeTopic !== 'all'
      ? allItems.filter((item) => item.topic === activeTopic)
      : allItems;

    container.appendChild(
      dom.el(
        'section',
        { className: 'card world-banner' },
        dom.el(
          'div',
          { className: 'world-head-row' },
          dom.el('span', { className: 'lifecycle-badge rolling' }, tr('radarAutoBadge')),
          dom.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: () => handlers.onNavigate('board')
            },
            tr('worldBackHub')
          )
        ),
        dom.el('h1', { className: 'hero-title', style: 'margin-top:8px' }, tr('radarPageTitle')),
        dom.el('p', { className: 'hero-desc' }, tr('radarPageDesc')),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill auto' }, tr('radarMetaLast', { date: meta.lastRunAt.slice(0, 10) })),
          dom.el('span', { className: 'meta-pill' }, tr('radarMetaCadence', { cadence: meta.cadenceLabel })),
          dom.el('span', { className: 'meta-pill' }, tr('radarMetaCount', { total: allItems.length, read: readSet.size }))
        ),
        dom.el(
          'div',
          { className: 'topic-filter-row' },
          topics.map((tp) =>
            dom.el(
              'button',
              {
                type: 'button',
                className: `btn btn-sm${(activeTopic || 'all') === tp.id ? ' btn-primary' : ' btn-ghost'}`,
                onClick: () => handlers.onFilterRadar(tp.id)
              },
              tp.label
            )
          )
        )
      )
    );

    if (filtered.length === 0) {
      container.appendChild(
        dom.el('section', { className: 'card' }, dom.el('p', { className: 'sector-sub' }, tr('radarEmpty')))
      );
      return;
    }

    container.appendChild(
      dom.el(
        'div',
        { className: 'radar-timeline' },
        filtered.map((item) => {
          const isRead = readSet.has(item.id);
          return dom.el(
            'article',
            { className: `card radar-card${isRead ? ' read' : ''}` },
            dom.el(
              'div',
              { className: 'ticket-top' },
              dom.el(
                'div',
                { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' },
                dom.el('span', { className: 'radar-date-pill' }, item.publishedAt),
                dom.el('span', { className: 'level-badge' }, item.topicLabel),
                dom.el('span', { className: 'tag' }, item.source)
              ),
              dom.el(
                'span',
                { className: `status-dot status-${item.status}` },
                item.status === 'active'
                  ? tr('radarStatusActive')
                  : item.status === 'classic'
                  ? tr('radarStatusClassic')
                  : tr('radarStatusEvolving')
              )
            ),
            dom.el('h3', { className: 'ticket-title', style: 'margin-top:8px' }, item.title),
            dom.el('p', { className: 'ticket-sub' }, item.summary),
            item.firstPrincipleHint
              ? dom.el('div', { className: 'fp-preview' }, `💡 ${tr('radarFirstPrinciplePrefix')}${item.firstPrincipleHint}`)
              : null,
            dom.el(
              'div',
              { className: 'world-actions', style: 'margin-top:12px' },
              dom.el(
                'a',
                {
                  className: 'btn btn-sm btn-primary',
                  href: item.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  onClick: () => handlers.onMarkRadarRead(item.id)
                },
                tr('radarReadOriginal')
              ),
              item.relatedModuleId
                ? dom.el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-sm btn-ghost',
                      onClick: () => handlers.onOpenModule(item.relatedModuleId)
                    },
                    tr('radarJumpLesson', { id: item.relatedModuleId })
                  )
                : null,
              dom.el(
                'button',
                {
                  type: 'button',
                  className: `btn btn-sm${isRead ? ' btn-ghost' : ''}`,
                  onClick: () => handlers.onMarkRadarRead(item.id)
                },
                isRead ? tr('radarReadDone') : tr('radarMarkRead')
              )
            )
          );
        })
      )
    );
  }

  return {
    formatClock,
    renderHubView,
    renderWorldView,
    renderModuleView,
    renderRadarView
  };
});
