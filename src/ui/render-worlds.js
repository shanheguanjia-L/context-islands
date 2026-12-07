(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./dom.js'),
      require('../data/tracks.js'),
      require('../data/radar-feed.js'),
      require('../engine/practice.js'),
      require('../i18n/index.js'),
      require('./render-sandbox.js')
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
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dom, tracksMod, radarMod, practiceMod, i18n, sandboxMod) {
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

  function renderPomodoroPanel(pomodoro, snowball, handlers) {
    const presetButtons = practiceMod.POMODORO_PRESETS.map((preset) =>
      dom.el(
        'button',
        {
          type: 'button',
          className: `btn btn-sm${pomodoro.presetId === preset.id ? ' btn-primary' : ' btn-ghost'}`,
          onClick: () => handlers.onSelectPomodoroPreset(preset.id)
        },
        preset.label
      )
    );

    return dom.el(
      'section',
      { className: 'card focus-card' },
      dom.el('div', { className: 'hero-kicker' }, 'POMODORO × COMPOUND SNOWBALL · 番茄鐘與複利滾雪球'),
      dom.el(
        'div',
        { className: 'focus-grid' },
        dom.el(
          'div',
          { className: 'pomodoro-box' },
          dom.el('div', { className: 'pomodoro-clock', id: 'pomodoro-clock' }, formatClock(pomodoro.remainingSeconds)),
          dom.el(
            'div',
            { className: 'pomodoro-status' },
            pomodoro.running
              ? '專注倒數中 — 關掉干擾，只攻克眼前這一題'
              : '刻意練習節奏：先從 15 分入門番茄開始，降低啟動阻力'
          ),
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
              pomodoro.running ? '⏸ 暫停專注' : '▶ 開始番茄鐘'
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: handlers.onResetPomodoro
              },
              '↺ 重設'
            ),
            dom.el(
              'button',
              {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                onClick: handlers.onCompletePomodoroNow
              },
              '✓ 紀錄完成 1 顆'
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
            `每日 1% 複利雪球（1.01^${snowball.units}）：已累積 ${snowball.streakDays} 天連續練習 · ${snowball.pomodorosCompleted} 顆番茄（${snowball.totalFocusMinutes} 分鐘）· 完成 ${snowball.modulesCleared} 堂底層／AI 課題與 ${snowball.ticketsCleared} 張實戰工單。`
          ),
          dom.el(
            'div',
            { className: 'snowball-proj' },
            dom.el('span', { className: 'proj-chip' }, `30 天複利：x${snowball.projections.day30}`),
            dom.el('span', { className: 'proj-chip' }, `90 天複利：x${snowball.projections.day90}`),
            dom.el('span', { className: 'proj-chip highlight' }, `365 天複利：x${snowball.projections.day365}`)
          )
        ),
        dom.el(
          'div',
          { className: 'module-nav-row', style: 'margin-top:16px' },
          dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, '非營利開源共學專案 · 採用 CC BY-SA 4.0 授權 · 歡迎回報看不懂的地方或許願新課題'),
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl('[許願/共學回饋] 想新增的主題或卡關建議', '## 我想許願的新主題 / 回報的問題\n\n- 領域（傳統資工 / 生成式 AI）：\n- 具體說明：\n'),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            '💬 回報問題 / 許願新課題 ↗'
          )
        )
      )
    );
  }

  function renderHubView(container, state, mastery, pomodoro, sandboxState, lang, handlers) {
    dom.clearNode(container);
    const snowball = practiceMod.computeSnowball(state);
    const quests = practiceMod.getDailyDeliberateQuests(state);
    const reviews = practiceMod.getDueReviews(state);
    const octalysis = practiceMod.computeOctalysisProfile(state);
    const meta = radarMod.EVOLUTION_META;
    const latestRadar = (radarMod.RADAR_ITEMS || []).slice(0, 3);

    // 1. Hero banner: Non-profit Open-Source Learning Hub
    container.appendChild(
      dom.el(
        'section',
        { className: 'card hub-hero' },
        dom.el('div', { className: 'hero-kicker' }, 'CONTEXT ISLANDS 3.0 · 第一性原理 × 八角框架 × 番茄鐘 × 複利雪球'),
        dom.el('h1', { className: 'hero-title' }, '脈絡群島 3.0：非營利開源共學基地'),
        dom.el(
          'p',
          { className: 'hero-desc' },
          '把「傳統資工底層（一次固化、終身受用）」與「生成式 AI 演進（全自動排程持續迭代）」徹底分開。不用背語法、不靠死記硬背：每天抽 15 分鐘開一顆番茄鐘，用第一性原理做一題刻意練習，讓知識像滾雪球一樣複利成長。'
        ),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill cs' }, `🏛️ ${meta.csPolicy}`),
          dom.el('span', { className: 'meta-pill ai' }, `🚀 ${meta.aiPolicy}`),
          dom.el('span', { className: 'meta-pill auto' }, `🤖 自動排程更新：${meta.lastRunAt.slice(0, 10)} · ${meta.cadenceLabel}`)
        )
      )
    );

    // 2. Pomodoro + Compound Snowball Focus Bar
    container.appendChild(renderPomodoroPanel(pomodoro, snowball, handlers));

    // 2.5 Spaced Repetition Review Bar (Ebbinghaus curve)
    if (reviews.due.length > 0 || reviews.upcoming.length > 0) {
      const nextUp = reviews.upcoming[0];
      container.appendChild(
        dom.el(
          'section',
          { className: `card review-card${reviews.due.length > 0 ? ' due' : ''}` },
          dom.el('div', { className: 'hero-kicker' }, 'SPACED REPETITION · 艾賓浩斯遺忘曲線（1 → 3 → 7 → 21 → 60 天雪球保溫）'),
          reviews.due.length > 0
            ? dom.el(
                'div',
                { className: 'review-list' },
                dom.el(
                  'div',
                  { style: 'font-size:14px;font-weight:700;margin-bottom:8px;color:var(--status-warn)' },
                  `🔥 今日有 ${reviews.due.length} 堂學過的課到期需要「1 分鐘雪球保溫」，避免遺忘融化：`
                ),
                reviews.due.slice(0, 3).map((item) =>
                  dom.el(
                    'div',
                    { className: 'review-item-row' },
                    dom.el(
                      'div',
                      null,
                      dom.el('strong', null, `${item.module.id} · ${item.module.title}`),
                      dom.el('div', { style: 'font-size:12px;color:var(--text-secondary)' }, `第一性原理回顧：${item.module.firstPrinciple}`)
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
                        '✓ 記住了（+2 雪球）'
                      ),
                      dom.el(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-ghost btn-sm',
                          onClick: () => handlers.onOpenModule(item.module.id)
                        },
                        '重看本課 →'
                      )
                    )
                  )
                )
              )
            : dom.el(
                'div',
                { style: 'font-size:13px;color:var(--text-secondary)' },
                `✓ 今日所有學過的課都在記憶保溫區！下一堂排程複習：${nextUp.module.id}「${nextUp.module.title}」（${nextUp.nextReviewAt}，還有 ${nextUp.daysUntil} 天）。`
              )
        )
      );
    }

    // 3. Daily Deliberate Practice — Cleanly Separated CS vs. AI
    const csQuestCard = dom.el(
      'article',
      { className: 'card world-split-card world-cs' },
      dom.el(
        'div',
        { className: 'world-head-row' },
        dom.el('span', { className: 'lifecycle-badge evergreen' }, 'EVERGREEN · 固化底層'),
        dom.el('span', { className: 'world-progress' }, `${quests.cs.done} / ${quests.cs.total} 堂`)
      ),
      dom.el('h2', { className: 'world-title' }, '🏛️ 傳統資工底層群島'),
      dom.el(
        'p',
        { className: 'world-sub' },
        '從 0 與 1、邏輯閘、CPU/記憶體、微積分與向量直覺、資料結構、演算法到程式思維與網路——全部是數十年不變的底層邏輯。'
      ),
      quests.cs.module
        ? dom.el(
            'div',
            { className: 'daily-quest-box' },
            dom.el('div', { className: 'quest-kicker' }, `今日刻意練習推薦 · ${quests.cs.module.id}（約 ${quests.cs.module.estimatedMinutes} 分）`),
            dom.el('div', { className: 'quest-title' }, quests.cs.module.title),
            dom.el('div', { className: 'quest-fp' }, `第一性原理：${quests.cs.module.firstPrinciple}`)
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
              '開始今日資工 15 分練習 →'
            )
          : null,
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost',
            onClick: () => handlers.onNavigate('cs')
          },
          '瀏覽全部資工課綱'
        )
      )
    );

    const aiQuestCard = dom.el(
      'article',
      { className: 'card world-split-card world-ai' },
      dom.el(
        'div',
        { className: 'world-head-row' },
        dom.el('span', { className: 'lifecycle-badge rolling' }, 'ROLLING · 全自動持續迭代'),
        dom.el('span', { className: 'world-progress' }, `${quests.ai.done} / ${quests.ai.total} 堂`)
      ),
      dom.el('h2', { className: 'world-title' }, '🚀 生成式 AI 演進群島'),
      dom.el(
        'p',
        { className: 'world-sub' },
        '獨立於傳統資工：從 ML/DL/Transformer 出發，沿著 Prompt → Context → Harness → MCP → Skills → AI Agents 與生活落地持續演進。'
      ),
      quests.ai.module
        ? dom.el(
            'div',
            { className: 'daily-quest-box' },
            dom.el('div', { className: 'quest-kicker' }, `今日刻意練習推薦 · ${quests.ai.module.id} · ${quests.ai.module.era}`),
            dom.el('div', { className: 'quest-title' }, quests.ai.module.title),
            dom.el('div', { className: 'quest-fp' }, `第一性原理：${quests.ai.module.firstPrinciple}`)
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
              '開始今日 AI 15 分練習 →'
            )
          : null,
        dom.el(
          'button',
          {
            type: 'button',
            className: 'btn btn-ghost',
            onClick: () => handlers.onNavigate('ai')
          },
          '瀏覽全部 AI 演進課綱'
        )
      )
    );

    container.appendChild(dom.el('div', { className: 'worlds-split-grid' }, csQuestCard, aiQuestCard));

    // 3.5 Interactive Visual Sandboxes right on the Hub
    if (sandboxMod && typeof sandboxMod.renderHubSandboxSection === 'function') {
      container.appendChild(sandboxMod.renderHubSandboxSection(sandboxState, handlers));
    }

    // 4. Secondary Power Strip: Cloud Agent RPG (2.0 preserved) + Auto-Evolving AI Radar
    const rpgCard = dom.el(
      'article',
      { className: 'card feature-link-card' },
      dom.el('div', { className: 'hero-kicker' }, 'HANDS-ON WAR ROOM · 2.0 完整保留'),
      dom.el('h3', { className: 'world-title', style: 'font-size:18px' }, '🎮 雲端代理指揮中心 RPG（15 關實戰）'),
      dom.el(
        'p',
        { className: 'world-sub' },
        `已結案 ${mastery.clearedTotal}/${mastery.ticketTotal} 張事故工單（綜合戰力 ${mastery.overallScore}%）。逐行找碴、護欄組裝、先預測再上線＋追問驗收，四語系即時切換。`
      ),
      dom.el(
        'button',
        {
          type: 'button',
          className: 'btn btn-sm',
          onClick: () => handlers.onNavigate('rpg')
        },
        '進入 15 關實戰任務看板 →'
      )
    );

    const radarPreviewCard = dom.el(
      'article',
      { className: 'card feature-link-card' },
      dom.el('div', { className: 'hero-kicker' }, `AUTO-EVOLVING RADAR · 最新 ${latestRadar.length} 則追蹤`),
      dom.el('h3', { className: 'world-title', style: 'font-size:18px' }, '📡 AI 前沿雷達站（全自動排程）'),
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
        '打開完整時間軸與開源雷達 →'
      )
    );

    container.appendChild(dom.el('div', { className: 'worlds-split-grid' }, rpgCard, radarPreviewCard));

    // 5. Octalysis 8 Core Drives Telemetry
    container.appendChild(
      dom.el(
        'section',
        { className: 'card' },
        dom.el('div', { className: 'hero-kicker' }, 'OCTALYSIS 8 CORE DRIVES · 八角框架遊戲化學習驅力'),
        dom.el(
          'p',
          { className: 'sector-sub', style: 'margin-bottom:14px' },
          '我們把人性學習的八大核心驅動力設計進日常操作：從重大使命、即時回饋、知識收藏到番茄鐘稀缺節奏與複利雪球，讓學習像打遊戲一樣停不下來。'
        ),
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
          dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, '非營利開源共學專案 · 採用 CC BY-SA 4.0 授權 · 歡迎回報看不懂的地方或許願新課題'),
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl('[許願/共學回饋] 想新增的主題或卡關建議', '## 我想許願的新主題 / 回報的問題\n\n- 領域（傳統資工 / 生成式 AI）：\n- 具體說明：\n'),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            '💬 回報問題 / 許願新課題 ↗'
          )
        )
      )
    );
  }

  function renderWorldView(container, state, worldId, lang, handlers) {
    dom.clearNode(container);
    const world = tracksMod.WORLDS.find((w) => w.id === worldId) || tracksMod.WORLDS[0];
    const modules = tracksMod.getModulesByWorld(world.id);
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
            '← 返回總覽中樞'
          )
        ),
        dom.el('h1', { className: 'hero-title', style: 'margin-top:8px' }, world.title),
        dom.el('p', { className: 'hero-desc' }, world.subtitle),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill' }, `已完成：${completedCount} / ${modules.length} 課`),
          dom.el('span', { className: 'meta-pill' }, `更新策略：${world.updatePolicy}`),
          world.id === 'ai-frontier'
            ? dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-sm btn-primary',
                  onClick: () => handlers.onNavigate('rpg')
                },
                '🎮 前往 15 關雲端代理實戰 RPG →'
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
                '📡 查看自動更新前沿雷達 →'
              )
            : null
        )
      )
    );

    // Group by trackId preserving order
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
        const drive = tracksMod.OCTALYSIS_DRIVES.find((d) => d.id === mod.octalysisDrive);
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
              done ? dom.el('span', { className: 'grade-pill grade-S' }, '✓ 已掌握') : null
            )
          ),
          dom.el('h3', { className: 'ticket-title' }, mod.title),
          dom.el('p', { className: 'ticket-sub' }, mod.subtitle),
          dom.el('div', { className: 'fp-preview' }, `💡 第一性原理：${mod.firstPrinciple}`),
          dom.el(
            'div',
            { className: 'tag-row' },
            drive ? dom.el('span', { className: 'tag' }, `八角 ${drive.code} · ${drive.name}`) : null,
            dom.el('span', { className: 'tag' }, `${mod.openResources.length} 個頂級開源原典`),
            dom.el('span', { className: 'tag' }, `更新 ${mod.publishedAt}`)
          ),
          dom.el(
            'div',
            { className: 'ticket-foot' },
            dom.el('span', null, `🍅 約 ${mod.estimatedMinutes} 分鐘（1 顆入門番茄）`),
            dom.el('span', { style: 'color:var(--accent-primary);font-weight:600' }, done ? '重刷刻意練習 →' : '開始拆解第一性原理 →')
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
            dom.el('div', { style: 'font-family:var(--font-mono);font-size:12px;color:var(--text-muted)' }, `${doneInTrack}/${grp.items.length} 完成`)
          ),
          dom.el('div', { className: 'ticket-grid' }, cards)
        )
      );
    }
  }

  function renderModuleView(container, state, mod, moduleDraft, sandboxState, lang, handlers) {
    dom.clearNode(container);
    if (!mod) return;

    const p = practiceMod.ensurePractice(state);
    const done = p.completedModules[mod.id];
    const siblings = tracksMod.getModulesByWorld(mod.worldId);
    const idx = siblings.findIndex((m) => m.id === mod.id);
    const prevMod = idx > 0 ? siblings[idx - 1] : null;
    const nextMod = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
    const backView = mod.worldId === 'cs-core' ? 'cs' : 'ai';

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
            `${mod.trackName} · ${mod.id}${mod.era ? ` · 時間軸 ${mod.era}` : ' · 固化底層'}`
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
          backView === 'cs' ? '← 返回傳統資工底層' : '← 返回生成式 AI 演進'
        )
      )
    );

    // Section 1: First Principles Breakdown
    container.appendChild(
      dom.el(
        'section',
        { className: 'card fp-card' },
        dom.el('div', { className: 'hero-kicker' }, 'STEP 1 · FIRST PRINCIPLES（第一性原理拆解）'),
        dom.el(
          'div',
          { className: 'fp-core-box' },
          dom.el('div', { className: 'fp-label' }, '不可再拆的底層真相'),
          dom.el('div', { className: 'fp-statement' }, mod.firstPrinciple)
        ),
        dom.el(
          'div',
          { className: 'fp-analogy-box' },
          dom.el('strong', null, '🧠 零基礎生活類比：'),
          mod.analogy
        ),
        dom.el(
          'ul',
          { className: 'check-list' },
          (mod.coreQuestions || []).map((q) => dom.el('li', null, q))
        )
      )
    );

    // Section 1.5: Embedded Interactive Sandbox (if this module has one)
    const embeddedSandbox = sandboxMod && typeof sandboxMod.renderSandboxForModule === 'function'
      ? sandboxMod.renderSandboxForModule(mod.id, sandboxState, handlers)
      : null;
    if (embeddedSandbox) {
      container.appendChild(
        dom.el(
          'section',
          { className: 'card sandbox-card' },
          dom.el('div', { className: 'hero-kicker' }, 'HANDS-ON LAB · 本課專屬互動實驗室（免寫程式直接玩）'),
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
        dom.el('div', { className: 'hero-kicker' }, 'STEP 2 · DELIBERATE PRACTICE（刻意練習推演）'),
        dom.el('p', { style: 'font-size:15px;font-weight:600;margin-top:0' }, mod.drill.prompt),
        dom.el('div', { className: 'options-stack' }, optionsList),
        dom.el(
          'div',
          { style: 'margin-top:14px' },
          dom.el('label', { className: 'field-label', for: 'module-reflection-input' }, `✍️ 學以致用一句話筆記（選填，會永久收錄進你的知識圖鑑）：${mod.drill.reflectionPrompt}`),
          dom.el('textarea', {
            id: 'module-reflection-input',
            className: 'reason-input',
            rows: '2',
            placeholder: '寫下你自己的白話理解或想應用在生活裡的想法...',
            value: moduleDraft.reflection || (done ? done.reflection : ''),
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
            done ? '再次驗證並更新筆記 ✓' : '驗證推演並累加複利雪球 →'
          ),
          done
            ? dom.el(
                'span',
                { style: 'font-size:13px;color:var(--status-ok)' },
                `✓ 已完成（練習 ${done.attempts} 次${done.nextReviewAt ? ` · 遺忘曲線下次複習 ${done.nextReviewAt}` : ''}）`
              )
            : null,
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl(`[課程回饋] ${mod.id} ${mod.title}`, `## 課程編號：${mod.id}\n\n### 哪一段看不懂、或哪個連結失效？\n\n`),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            '💬 這題看不懂／回報連結 ↗'
          )
        ),
        feedback
          ? dom.el(
              'div',
              { className: `feedback-banner ${feedback.ok ? 'ok' : 'err'}` },
              dom.el('strong', null, feedback.ok ? '🎯 推演命中！知識雪球已推進＋解鎖本課藍圖：' : '💡 還差一點，從第一性原理再想一下：'),
              dom.el('div', { style: 'margin-top:4px' }, feedback.explanation)
            )
          : null,
        done && mod.blueprint
          ? dom.el(
              'div',
              { className: 'module-blueprint-unlocked' },
              dom.el('div', null, dom.el('strong', { style: 'color:var(--status-ok)' }, '核心帶走原則：'), mod.blueprint.takeaway),
              dom.el('div', { style: 'margin-top:4px' }, dom.el('strong', { style: 'color:var(--status-danger)' }, '常見誤區：'), mod.blueprint.pitfall)
            )
          : null
      )
    );

    // Section 3: World-Class Free Open-Source Originals
    container.appendChild(
      dom.el(
        'section',
        { className: 'card' },
        dom.el('div', { className: 'hero-kicker' }, 'STEP 3 · OPEN-SOURCE ORIGINALS（精選全球頂級免費開源教材）'),
        dom.el('p', { className: 'sector-sub', style: 'margin-bottom:12px' }, '我們不重複造輪子：上面幫你用 3 分鐘抓到核心直覺，想看深度完整課程可直接點開以下權威開源原典：'),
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
              dom.el('div', { style: 'font-size:12px;color:var(--text-secondary)' }, `開源出處：${res.source}`)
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
                `← 上一課：${prevMod.id}`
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
                `下一課：${nextMod.id} · ${nextMod.title.slice(0, 18)} →`
              )
            : dom.el(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  onClick: () => handlers.onNavigate(backView === 'cs' ? 'ai' : 'rpg')
                },
                backView === 'cs' ? '前往生成式 AI 演進群島 →' : '挑戰 15 關雲端代理實戰 RPG →'
              )
        ),
        dom.el(
          'div',
          { className: 'module-nav-row', style: 'margin-top:16px' },
          dom.el('span', { style: 'font-size:12px;color:var(--text-muted)' }, '非營利開源共學專案 · 採用 CC BY-SA 4.0 授權 · 歡迎回報看不懂的地方或許願新課題'),
          dom.el(
            'a',
            {
              className: 'btn btn-ghost btn-sm',
              href: buildIssueUrl('[許願/共學回饋] 想新增的主題或卡關建議', '## 我想許願的新主題 / 回報的問題\n\n- 領域（傳統資工 / 生成式 AI）：\n- 具體說明：\n'),
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            '💬 回報問題 / 許願新課題 ↗'
          )
        )
      )
    );
  }

  function renderRadarView(container, state, activeTopic, lang, handlers) {
    dom.clearNode(container);
    const meta = radarMod.EVOLUTION_META;
    const allItems = radarMod.RADAR_ITEMS || [];
    const p = practiceMod.ensurePractice(state);
    const readSet = new Set(p.radarReadIds || []);

    const topics = [
      { id: 'all', label: '全部時間軸' },
      { id: 'models', label: '前沿模型' },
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
          dom.el('span', { className: 'lifecycle-badge rolling' }, 'AUTONOMOUS PIPELINE · 全自動排程'),
          dom.el(
            'button',
            {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: () => handlers.onNavigate('board')
            },
            '← 返回總覽中樞'
          )
        ),
        dom.el('h1', { className: 'hero-title', style: 'margin-top:8px' }, '📡 AI 前沿雷達站（自動演進時間軸）'),
        dom.el(
          'p',
          { className: 'hero-desc' },
          '傳統資工底層已經固化，而 AI 領域每月甚至每週都在演進。這裡由 GitHub Actions 定期巡檢 Anthropic、MCP、Google Gemini、OpenAI、Hugging Face 與開源社群，自動分類、驗證 Schema 並直推上線——無需人工審查合併。'
        ),
        dom.el(
          'div',
          { className: 'hub-meta-strip' },
          dom.el('span', { className: 'meta-pill auto' }, `最近自動巡檢：${meta.lastRunAt.slice(0, 10)}`),
          dom.el('span', { className: 'meta-pill' }, `排程策略：${meta.cadenceLabel}`),
          dom.el('span', { className: 'meta-pill' }, `累計收錄 ${allItems.length} 則 · 已讀 ${readSet.size} 則`)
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
        dom.el('section', { className: 'card' }, dom.el('p', { className: 'sector-sub' }, '目前這個篩選分類尚無新條目，排程會在下次自動巡檢時補入最新開源動態。'))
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
              dom.el('span', { className: `status-dot status-${item.status}` }, item.status === 'active' ? '現行有效' : '持續演進')
            ),
            dom.el('h3', { className: 'ticket-title', style: 'margin-top:8px' }, item.title),
            dom.el('p', { className: 'ticket-sub' }, item.summary),
            item.firstPrincipleHint
              ? dom.el('div', { className: 'fp-preview' }, `💡 第一性原理視角：${item.firstPrincipleHint}`)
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
                '閱讀開源原文 ↗'
              ),
              item.relatedModuleId
                ? dom.el(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-sm btn-ghost',
                      onClick: () => handlers.onOpenModule(item.relatedModuleId)
                    },
                    `對應課題 ${item.relatedModuleId} →`
                  )
                : null,
              dom.el(
                'button',
                {
                  type: 'button',
                  className: `btn btn-sm${isRead ? ' btn-ghost' : ''}`,
                  onClick: () => handlers.onMarkRadarRead(item.id)
                },
                isRead ? '✓ 已計入複利雪球' : '+ 標記已讀（滾動雪球）'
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
