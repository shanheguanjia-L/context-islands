'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const tracks = require('../src/data/tracks.js');
const radar = require('../src/data/radar-feed.js');
const stateMod = require('../src/engine/state.js');
const practiceMod = require('../src/engine/practice.js');
const storageMod = require('../src/engine/storage.js');
const sandboxMod = require('../src/ui/render-sandbox.js');
const autoEvolve = require('../tools/auto_evolve.js');
const checkLinks = require('../tools/check_links.js');

test('傳統資工底層（evergreen）與生成式 AI 演進（rolling）徹底分離且全數通過 Schema 驗證', () => {
  const cs = tracks.getModulesByWorld('cs-core');
  const ai = tracks.getModulesByWorld('ai-frontier');

  assert.equal(cs.length, 11);
  assert.equal(ai.length, 9);

  for (const mod of cs) {
    assert.equal(mod.lifecycle, 'evergreen', `${mod.id} 應為固化底層 evergreen`);
    assert.deepEqual(tracks.validateModule(mod), []);
  }
  for (const mod of ai) {
    assert.equal(mod.lifecycle, 'rolling', `${mod.id} 應為持續迭代 rolling`);
    assert.deepEqual(tracks.validateModule(mod), []);
  }
});

test('AI 前沿雷達站與自動排程來源清單（sources.json）格式皆完整有效', () => {
  assert.ok(radar.RADAR_ITEMS.length >= 6);
  for (const item of radar.RADAR_ITEMS) {
    assert.deepEqual(radar.validateRadarItem(item), []);
  }

  const sourcesPath = path.join(__dirname, '..', 'src', 'data', 'sources.json');
  const cfg = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
  assert.ok(cfg.cadence && typeof cfg.cadence.scheduleCron === 'string');
  assert.ok(Array.isArray(cfg.sources) && cfg.sources.length >= 5);
  for (const src of cfg.sources) {
    assert.ok(['official', 'community-mirror'].includes(src.tier), `來源 ${src.id} 必須標註 tier (official/community-mirror)`);
  }
});

test('番茄鐘、連續天數、刻意練習推演與複利雪球計算正確', () => {
  let s = stateMod.createInitialState();
  const baseSnow = practiceMod.computeSnowball(s);
  assert.equal(baseSnow.multiplier, 1);

  s = practiceMod.recordPomodoro(s, 15, '2026-12-07');
  assert.equal(s.practice.pomodorosCompleted, 1);
  assert.equal(s.practice.totalFocusMinutes, 15);
  assert.equal(s.practice.streakDays, 1);

  // 隔天再完成一顆番茄，連續天數應變成 2
  s = practiceMod.recordPomodoro(s, 25, '2026-12-08');
  assert.equal(s.practice.streakDays, 2);
  assert.equal(s.practice.totalFocusMinutes, 40);

  // 刻意練習：先選錯答案不應通關，選對答案才記錄反思並推進複利雪球
  const cs1 = tracks.getModuleById('CS-001');
  const wrong = cs1.drill.options.find((o) => !o.correct);
  const right = cs1.drill.options.find((o) => o.correct);

  const failRes = practiceMod.evaluateModuleDrill(s, cs1, wrong.id, '', '2026-12-08');
  assert.equal(failRes.ok, false);
  assert.equal(Boolean(failRes.state.practice.completedModules['CS-001']), false);

  const okRes = practiceMod.evaluateModuleDrill(s, cs1, right.id, '每加一個開關就能讓組合翻倍', '2026-12-08');
  assert.equal(okRes.ok, true);
  s = okRes.state;
  assert.equal(s.practice.completedModules['CS-001'].reflection, '每加一個開關就能讓組合翻倍');

  const grown = practiceMod.computeSnowball(s);
  assert.ok(grown.multiplier > baseSnow.multiplier);

  // 每日刻意練習推薦：CS 應推進到 CS-002，AI 維持獨立起點 AI-001
  const quests = practiceMod.getDailyDeliberateQuests(s);
  assert.equal(quests.cs.module.id, 'CS-002');
  assert.equal(quests.ai.module.id, 'AI-001');

  // 八角框架回傳完整 8 項驅力
  const oct = practiceMod.computeOctalysisProfile(s);
  assert.equal(oct.length, 8);
  for (const d of oct) {
    assert.ok(d.score >= 0 && d.score <= 100);
  }
});

test('舊版 v2 存檔（不含 practice 欄位）可無痛相容升級且新欄位可匯出匯入', () => {
  const legacyV2 = {
    version: 1,
    mode: 'duty',
    metrics: { sla: 95, budget: 90, security: 100 },
    completed: {},
    sessions: {}
  };
  const clean = storageMod.sanitizeState(legacyV2);
  assert.ok(clean && clean.practice);
  assert.equal(clean.practice.pomodorosCompleted, 0);

  const s = practiceMod.recordPomodoro(clean, 15, '2026-12-07');
  const exported = storageMod.exportStateJson(s);
  const imported = storageMod.parseImportedJson(exported);
  assert.equal(imported.ok, true);
  assert.equal(imported.state.practice.pomodorosCompleted, 1);
  assert.equal(imported.state.practice.totalFocusMinutes, 15);
});

test('全自動演化腳本可正確解析 RSS/Atom、分類主題、去重並產出合法 JS 模組', () => {
  const rssSample = `
    <rss><channel>
      <item>
        <title>Building Reliable MCP Servers with Sandbox Guardrails</title>
        <link>https://example.org/mcp-guardrails</link>
        <pubDate>Mon, 07 Dec 2026 02:00:00 GMT</pubDate>
        <description><![CDATA[<p>Practical guide for Model Context Protocol permissions.</p>]]></description>
      </item>
    </channel></rss>
  `;
  const atomSample = `
    <feed>
      <entry>
        <title>Agent Skills &amp; Workflow Compaction</title>
        <link href="https://example.org/skills-workflow" />
        <updated>2026-12-06T08:00:00Z</updated>
        <summary>How progressive disclosure skills save context tokens.</summary>
      </entry>
    </feed>
  `;

  const rssItems = autoEvolve.parseFeedItems(rssSample, { name: 'Test RSS', defaultTopic: 'agent' });
  const atomItems = autoEvolve.parseFeedItems(atomSample, { name: 'Test Atom', defaultTopic: 'agent' });
  assert.equal(rssItems.length, 1);
  assert.equal(atomItems.length, 1);

  const norm1 = autoEvolve.normalizeRadarEntry(rssItems[0]);
  const norm2 = autoEvolve.normalizeRadarEntry(atomItems[0]);
  assert.equal(norm1.topic, 'mcp');
  assert.equal(norm2.topic, 'skill');
  assert.deepEqual(radar.validateRadarItem(norm1), []);
  assert.deepEqual(radar.validateRadarItem(norm2), []);

  // 去重測試：重複塞入同一筆不應增加兩次
  const m1 = autoEvolve.mergeRadarItems(radar.RADAR_ITEMS, [norm1, norm1, norm2], 60, 8);
  assert.equal(m1.addedCount, 2);

  // 產出的 JS 程式碼應包含 EVOLUTION_META 與 RADAR_ITEMS，且自動擷取項目須內附零 CJK 英文 fallback
  const rendered = autoEvolve.renderRadarFeedJs(radar.EVOLUTION_META, m1.merged);
  assert.ok(rendered.includes('EVOLUTION_META'));
  assert.ok(rendered.includes('https://example.org/mcp-guardrails'));
  assert.ok(norm1.i18n && norm1.i18n.en);
  assert.equal(/[\u4e00-\u9fff]/.test(JSON.stringify(norm1.i18n.en)), false, '自動演化條目的英文 fallback 不得含 CJK 字元');
});

test('三大微型互動沙盒計算正確（二進位、演算法賽跑、Context 失憶模擬）', () => {
  // 1. 二進位開關：1101 = 8 + 4 + 0 + 1 = 13
  assert.equal(sandboxMod.computeBinaryValue([1, 1, 0, 1]), 13);
  assert.equal(sandboxMod.computeBinaryValue([0, 0, 0, 0]), 0);
  assert.equal(sandboxMod.computeBinaryValue([1, 1, 1, 1]), 15);

  // 2. 二分搜尋 vs 暴力掃描：100 萬筆最多 20 步
  const race = sandboxMod.computeAlgoRace(1000000);
  assert.equal(race.binaryMax, 20);
  assert.ok(race.speedup >= 20000);

  // 3. Context 模擬器：純訊號時準確度 > 90%，塞滿雜訊與衝突舊稿時準確度驟降
  const cleanCtx = sandboxMod.computeContextMetrics(['rules', 'spec']);
  assert.equal(cleanCtx.snr, 100);
  assert.equal(cleanCtx.level, 'ok');

  const noisyCtx = sandboxMod.computeContextMetrics(['rules', 'chatlog', 'logs', 'oldpolicy']);
  assert.equal(noisyCtx.level, 'danger');
  assert.ok(noisyCtx.accuracy < cleanCtx.accuracy);
});

test('艾賓浩斯遺忘曲線間隔重複引擎（1→3→7→21→60 天）排程與雪球保溫正確', () => {
  let s = stateMod.createInitialState();
  const cs1 = tracks.getModuleById('CS-001');
  const right = cs1.drill.options.find((o) => o.correct);

  const res = practiceMod.evaluateModuleDrill(s, cs1, right.id, '理解二進位', '2026-12-07');
  s = res.state;
  assert.equal(s.practice.completedModules['CS-001'].nextReviewAt, '2026-12-08');

  // 當天尚未到期，應在 upcoming
  const sameDay = practiceMod.getDueReviews(s, '2026-12-07');
  assert.equal(sameDay.due.length, 0);
  assert.equal(sameDay.upcoming.length, 1);

  // 隔天到期，應進入 due 清單
  const nextDay = practiceMod.getDueReviews(s, '2026-12-08');
  assert.equal(nextDay.due.length, 1);
  assert.equal(nextDay.due[0].module.id, 'CS-001');

  // 完成保溫複習後，間隔自動拉長為 +3 天（2026-12-11）且雪球倍數上升
  const beforeSnow = practiceMod.computeSnowball(s).multiplier;
  s = practiceMod.completeSpacedReview(s, 'CS-001', '2026-12-08');
  assert.equal(s.practice.completedModules['CS-001'].nextReviewAt, '2026-12-11');
  assert.ok(practiceMod.computeSnowball(s).multiplier > beforeSnow);
});

test('自動死連結巡檢器可收集全部開源連結並正確分類 HTTP 狀態', () => {
  const urls = checkLinks.collectAllUrls();
  assert.ok(urls.length >= 30, `應收集至少 30 筆唯一開源連結（目前 ${urls.length}）`);
  for (const u of urls) {
    assert.ok(/^https:\/\//.test(u.url));
  }
  assert.equal(checkLinks.classifyHttpStatus(200), 'ok');
  assert.equal(checkLinks.classifyHttpStatus(301), 'ok');
  assert.equal(checkLinks.classifyHttpStatus(403), 'bot-guarded');
  assert.equal(checkLinks.classifyHttpStatus(429), 'bot-guarded');
  assert.equal(checkLinks.classifyHttpStatus(404), 'broken');
  assert.equal(checkLinks.classifyHttpStatus(410), 'broken');
  assert.equal(checkLinks.isSuspiciousRedirect('https://openai.com/index/', 'https://openai.com/news/'), true);
  assert.equal(checkLinks.isSuspiciousRedirect('https://visualgo.net/ja', 'https://visualgo.net/en'), true);
  assert.equal(checkLinks.isSuspiciousRedirect('https://www.3blue1brown.com/topics/calculus', 'https://www.3blue1brown.com/?topic=calculus'), false);
});
