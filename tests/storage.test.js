'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const stateMod = require('../src/engine/state.js');
const storageMod = require('../src/engine/storage.js');

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    }
  };
}

test('存檔與讀檔往返一致', () => {
  const store = createMemoryStorage();
  const s = stateMod.setMode(stateMod.createInitialState(), 'free');
  s.metrics.sla = 88;
  s.completed['OPS-001'] = {
    grade: 'S',
    bestGrade: 'S',
    mistakes: 0,
    bestMistakes: 0,
    attempts: 1,
    predictionReason: '公司政策更新後如果沒同步更新貼在脈絡裡的條款就會出錯',
    completedAt: '2026-12-07T12:00:00.000Z'
  };

  assert.equal(storageMod.saveState(s, store), true);
  const loaded = storageMod.loadState(store);
  assert.equal(loaded.recovered, false);
  assert.equal(loaded.state.mode, 'free');
  assert.equal(loaded.state.metrics.sla, 88);
  assert.equal(loaded.state.completed['OPS-001'].bestGrade, 'S');
});

test('損毀或版本不符的 localStorage 會安全回退並標記 recovered', () => {
  const badJsonStore = createMemoryStorage();
  badJsonStore.setItem(storageMod.STORAGE_KEY, '{not valid json');
  const r1 = storageMod.loadState(badJsonStore);
  assert.equal(r1.recovered, true);
  assert.equal(r1.state.metrics.sla, 100);

  const badVerStore = createMemoryStorage();
  badVerStore.setItem(storageMod.STORAGE_KEY, JSON.stringify({ version: 999 }));
  const r2 = storageMod.loadState(badVerStore);
  assert.equal(r2.recovered, true);
  assert.equal(r2.state.version, stateMod.STATE_VERSION);
});

test('JSON 匯出與匯入校驗正常運作，並拒絕非法檔案', () => {
  const s = stateMod.createInitialState();
  s.metrics.budget = 77;
  const exported = storageMod.exportStateJson(s);

  const imported = storageMod.parseImportedJson(exported);
  assert.equal(imported.ok, true);
  assert.equal(imported.state.metrics.budget, 77);

  const badImport = storageMod.parseImportedJson('{"hello":"world"}');
  assert.equal(badImport.ok, false);
  assert.ok(badImport.error);
});
