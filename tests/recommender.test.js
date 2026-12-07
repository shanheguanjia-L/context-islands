'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const stateMod = require('../src/engine/state.js');
const practiceMod = require('../src/engine/practice.js');
const storageMod = require('../src/engine/storage.js');
const recommender = require('../src/engine/recommender.js');
const tracksMod = require('../src/data/tracks.js');
const catalogMod = require('../src/data/catalog.js');
const i18n = require('../src/i18n/index.js');

test('新訪客應顯示 30 秒航海羅盤問卷，略過或已有進度老手則不強制打斷', () => {
  const fresh = stateMod.createInitialState();
  assert.equal(recommender.shouldShowOnboarding(fresh), true);

  const dismissed = recommender.dismissOnboardingProfile(fresh);
  assert.equal(recommender.shouldShowOnboarding(dismissed), false);

  const veteran = {
    ...fresh,
    completed: { 'OPS-001': { grade: 'S', mistakes: 0, attempts: 1 } }
  };
  assert.equal(recommender.shouldShowOnboarding(veteran), false);
});

test('零 Token 推薦引擎依背景與目標自動分流：非資工實戰派直接切入職場任務，不硬逼從 0 與 1 開始', () => {
  const base = stateMod.createInitialState();

  // Case 1: Non-CS learner wants hands-on workplace RPG right away
  const rpgState = recommender.saveOnboardingProfile(base, {
    background: 'non-cs',
    goal: 'hands-on-rpg',
    style: 'top-down',
    dailyMinutes: '15'
  });
  const rpgPlan = recommender.buildPersonalizedPlan(rpgState, tracksMod, catalogMod);
  assert.equal(rpgPlan.primaryStep.kind, 'ticket');
  assert.equal(rpgPlan.primaryStep.id, 'OPS-001');
  assert.equal(rpgPlan.recommendedPomodoroPreset, 'quick');
  assert.ok(rpgPlan.justInTimeCapsules.length >= 2);

  // Case 2: Non-CS learner wants immediate workplace quick wins
  const workState = recommender.saveOnboardingProfile(base, {
    background: 'non-cs',
    goal: 'workplace-now',
    style: 'top-down',
    dailyMinutes: '15'
  });
  const workPlan = recommender.buildPersonalizedPlan(workState, tracksMod, catalogMod);
  assert.equal(workPlan.primaryStep.kind, 'module');
  assert.equal(workPlan.primaryStep.id, 'AI-009');

  // Case 3: Engineer wants hands-on RPG -> skips beginner sector-0 straight to real INC-101
  const engRpgState = recommender.saveOnboardingProfile(base, {
    background: 'engineer',
    goal: 'hands-on-rpg',
    style: 'top-down',
    dailyMinutes: '25'
  });
  const engRpgPlan = recommender.buildPersonalizedPlan(engRpgState, tracksMod, catalogMod);
  assert.equal(engRpgPlan.primaryStep.kind, 'ticket');
  assert.equal(engRpgPlan.primaryStep.id, 'INC-101');
  assert.equal(engRpgPlan.recommendedPomodoroPreset, 'classic');

  // Case 4: CS Foundation bottom-up starts from CS-001
  const csState = recommender.saveOnboardingProfile(base, {
    background: 'non-cs',
    goal: 'cs-foundation',
    style: 'bottom-up',
    dailyMinutes: '25'
  });
  const csPlan = recommender.buildPersonalizedPlan(csState, tracksMod, catalogMod);
  assert.equal(csPlan.primaryStep.kind, 'module');
  assert.equal(csPlan.primaryStep.id, 'CS-001');
});

test('完成當前推薦步驟後，推薦引擎會自動推進到下一個未完成里程碑', () => {
  let st = recommender.saveOnboardingProfile(stateMod.createInitialState(), {
    background: 'non-cs',
    goal: 'hands-on-rpg',
    style: 'top-down',
    dailyMinutes: '15'
  });

  const before = recommender.buildPersonalizedPlan(st, tracksMod, catalogMod);
  assert.equal(before.primaryStep.id, 'OPS-001');
  assert.equal(before.curatedDone, 0);

  st = {
    ...st,
    completed: { 'OPS-001': { grade: 'A', mistakes: 1, attempts: 1 } }
  };
  const after = recommender.buildPersonalizedPlan(st, tracksMod, catalogMod);
  assert.equal(after.primaryStep.id, 'OPS-002');
  assert.equal(after.curatedDone, 1);
});

test('全部 15 張實戰工單都能零 Token 自動配對出對應的按需底層急救膠囊', () => {
  const st = stateMod.createInitialState();
  for (const lang of ['en', 'zh-Hant', 'zh-Hans', 'ja']) {
    const locCatalog = i18n.getLocalizedCatalog(lang);
    const locTracks = i18n.getLocalizedTracks(lang);
    for (const ticket of locCatalog.TICKETS) {
      const jit = recommender.getJustInTimeModulesForTicket(ticket, st, locTracks);
      assert.ok(jit.length >= 1 && jit.length <= 2, `Missing JIT modules for ${lang}/${ticket.id}`);
      for (const m of jit) {
        assert.ok(m.id && m.title && m.firstPrinciple);
      }
    }
  }
});

test('問卷設定 profile 在番茄鐘記錄、存檔匯出匯入與舊版相容時皆不會遺失', () => {
  let st = recommender.saveOnboardingProfile(stateMod.createInitialState(), {
    background: 'some-code',
    goal: 'build-agent',
    style: 'balanced',
    dailyMinutes: '25'
  });

  // Survives practice.js recordPomodoro (ensurePractice)
  st = practiceMod.recordPomodoro(st, 25, '2026-12-07');
  assert.equal(st.practice.profile.completed, true);
  assert.equal(st.practice.profile.goal, 'build-agent');
  assert.equal(st.practice.profile.dailyMinutes, '25');

  // Survives JSON export & re-import
  const exported = storageMod.exportStateJson(st);
  const imported = storageMod.parseImportedJson(exported, 'zh-Hant');
  assert.equal(imported.ok, true);
  assert.equal(imported.state.practice.profile.completed, true);
  assert.equal(imported.state.practice.profile.goal, 'build-agent');
  assert.equal(imported.state.practice.profile.background, 'some-code');

  // Legacy save without profile loads cleanly with safe defaults
  const legacyRaw = JSON.parse(exported);
  delete legacyRaw.state.practice.profile;
  const legacyImported = storageMod.parseImportedJson(JSON.stringify(legacyRaw), 'en');
  assert.equal(legacyImported.ok, true);
  assert.equal(legacyImported.state.practice.profile.completed, false);
  assert.equal(legacyImported.state.practice.profile.goal, 'hands-on-rpg');
});
