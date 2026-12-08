'use strict';

// 回歸測試：瀏覽器封鎖 localStorage（無痕、Safari 封鎖網站資料）時頁面不能壞掉
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const safe = require('../src/engine/safe-storage.js');
const i18n = require('../src/i18n/index.js');
const storageMod = require('../src/engine/storage.js');
const stateMod = require('../src/engine/state.js');
const uiMod = require('../src/i18n/ui.js');

const ROOT = path.join(__dirname, '..');

function memoryBackend() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

function blockedWindow() {
  return {
    location: { search: '' },
    get localStorage() {
      const err = new Error('The operation is insecure.');
      err.name = 'SecurityError';
      throw err;
    }
  };
}

// 暫時把 globalThis.window 換成指定物件，跑完一定還原
function withWindow(win, fn) {
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prev = globalThis.window;
  globalThis.window = win;
  try {
    return fn();
  } finally {
    if (had) globalThis.window = prev;
    else delete globalThis.window;
  }
}

test('連讀 localStorage 屬性都丟錯時：讀寫刪都不丟錯，改存記憶體並標記無法保存', () => {
  const store = safe.createSafeStorage(() => blockedWindow().localStorage);
  assert.equal(store.getItem('k'), null);
  assert.equal(store.setItem('k', 'v'), false);
  assert.equal(store.getItem('k'), 'v');
  assert.equal(store.removeItem('k'), false);
  assert.equal(store.getItem('k'), null);
  assert.equal(store.probe(), false);
  assert.equal(store.isPersistent(), false);
});

test('讀得到但寫入丟 QuotaExceededError：寫入值留在記憶體、優先讀回', () => {
  const backend = memoryBackend();
  backend.setItem('k', 'old');
  backend.setItem = () => { throw new Error('QuotaExceededError'); };
  const store = safe.createSafeStorage(() => backend);
  assert.equal(store.getItem('k'), 'old');
  assert.equal(store.isPersistent(), true);
  assert.equal(store.setItem('k', 'new'), false);
  assert.equal(store.getItem('k'), 'new');
  assert.equal(store.isPersistent(), false);
});

test('正常瀏覽器：照常寫進 localStorage，probe 不留下測試鍵', () => {
  const backend = memoryBackend();
  const store = safe.createSafeStorage(() => backend);
  assert.equal(store.probe(), true);
  assert.equal(backend.map.size, 0);
  assert.equal(store.setItem('k', 1), true);
  assert.equal(backend.map.get('k'), '1');
  assert.equal(store.getItem('k'), '1');
  assert.equal(store.isPersistent(), true);
});

test('封鎖時：語言偵測／儲存、進度讀寫都不丟錯，分頁內仍記得', () => {
  withWindow(blockedWindow(), () => {
    assert.doesNotThrow(() => i18n.detectInitialLang());
    assert.equal(i18n.detectInitialLang(), 'en');
    assert.equal(i18n.hasExplicitLangPreference(), false);
    assert.equal(i18n.saveLang('ja'), 'ja');
    assert.equal(i18n.detectInitialLang(), 'ja');
    assert.equal(i18n.hasExplicitLangPreference(), true);

    const loaded = storageMod.loadState();
    assert.equal(loaded.recovered, false, '封鎖不是存檔損毀，不該跳「已重設」提示');
    const s = stateMod.setMode(loaded.state, 'free');
    assert.equal(storageMod.saveState(s), false, '寫不進瀏覽器要照實回 false');
    assert.equal(storageMod.loadState().state.mode, 'free', '同一分頁內讀得回記憶體裡的進度');
    assert.equal(storageMod.isStoragePersistent(), false);
  });
});

test('正常情況：進度寫進 localStorage、isStoragePersistent 為 true', () => {
  const backend = memoryBackend();
  withWindow({ location: { search: '' }, localStorage: backend }, () => {
    assert.equal(storageMod.isStoragePersistent(), true);
    assert.equal(storageMod.saveState(stateMod.createInitialState()), true);
    assert.ok(backend.map.has(storageMod.STORAGE_KEY));
    i18n.saveLang('zh-Hant');
    assert.equal(backend.map.get(i18n.LANG_STORAGE_KEY), 'zh-Hant');
  });
});

test('原始碼裡只有 safe-storage.js（和 theme.js 的備援）直接碰 localStorage／sessionStorage', () => {
  const allowed = new Set(['src/engine/safe-storage.js', 'src/ui/theme.js']);
  const offenders = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.js')) {
        const rel = path.relative(ROOT, full).split(path.sep).join('/');
        const code = fs.readFileSync(full, 'utf8');
        if (/\.(localStorage|sessionStorage)\b/.test(code) && !allowed.has(rel)) offenders.push(rel);
      }
    }
  })(path.join(ROOT, 'src'));
  assert.deepEqual(offenders, []);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const safeAt = html.indexOf('src="src/engine/safe-storage.js"');
  const themeAt = html.indexOf('src="src/ui/theme.js"');
  assert.ok(safeAt > 0 && safeAt < themeAt, 'safe-storage.js 要在 theme.js 之前同步載入');
  assert.ok(!/<script[^>]*defer[^>]*safe-storage\.js/.test(html), 'safe-storage.js 不能 defer');
});

test('「進度不會保存」提示四種語言都有', () => {
  for (const lang of ['en', 'zh-Hant', 'zh-Hans', 'ja']) {
    const text = uiMod.UI_STRINGS[lang].storageBlocked;
    assert.ok(typeof text === 'string' && text.length > 10, `${lang} 缺 storageBlocked`);
  }
  assert.equal(/[㐀-鿿]/.test(uiMod.UI_STRINGS.en.storageBlocked), false);
});
