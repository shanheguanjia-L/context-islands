const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const theme = require('../src/ui/theme.js');
const uiMod = require('../src/i18n/ui.js');

const ALL_LANGS = ['en', 'zh-Hant', 'zh-Hans', 'ja'];
const EXPECTED = ['sunny-archipelago', 'warm-paper-study', 'tactical-night', 'cozy-pixel-rpg'];

function memoryStore(initial) {
  const data = { ...(initial || {}) };
  return {
    data,
    getItem: (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); }
  };
}

const throwingStore = {
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('QuotaExceededError'); }
};

// 極簡假 DOM：只實作 dom.el / renderHud / applyTheme 會用到的部分
function fakeNode(tag) {
  return {
    tagName: String(tag).toUpperCase(),
    children: [],
    attributes: {},
    listeners: {},
    dataset: {},
    className: '',
    value: '',
    textContent: '',
    get firstChild() { return this.children[0] || null; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    appendChild(c) { this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); return c; },
    click() {}
  };
}
function fakeDocument() {
  const head = fakeNode('head');
  const doc = {
    documentElement: fakeNode('html'),
    head,
    createElement: fakeNode,
    createTextNode: (t) => ({ textContent: String(t), children: [] }),
    querySelector: (sel) => {
      const m = sel.match(/data-theme-font="([^"]+)"/);
      return m ? head.children.find((c) => c.getAttribute && c.getAttribute('data-theme-font') === m[1]) || null : null;
    }
  };
  return doc;
}
function findAll(node, pred, out = []) {
  if (!node || !node.children) return out;
  if (pred(node)) out.push(node);
  node.children.forEach((c) => findAll(c, pred, out));
  return out;
}
function textOf(node) {
  if (!node.children || !node.children.length) return node.textContent || '';
  return node.children.map(textOf).join('');
}

test('正式主題只剩 4 套，預設是陽光群島', () => {
  assert.deepStrictEqual(theme.THEMES.map((t) => t.id), EXPECTED);
  assert.strictEqual(theme.DEFAULT_THEME, 'sunny-archipelago');
});

test('沒選過主題（含舊使用者、localStorage 空白或壞掉）一律用陽光群島', () => {
  assert.strictEqual(theme.resolveTheme('', null), 'sunny-archipelago');
  assert.strictEqual(theme.resolveTheme('', memoryStore()), 'sunny-archipelago');
  assert.strictEqual(theme.resolveTheme('?lang=ja', memoryStore({ cloud_agent_ops_state_v1: '{}' })), 'sunny-archipelago');
  assert.strictEqual(theme.resolveTheme('', memoryStore({ [theme.STORAGE_KEY]: 'neo-pop-zine' })), 'sunny-archipelago');
  assert.strictEqual(theme.resolveTheme('', throwingStore), 'sunny-archipelago');
});

test('localStorage 存的選擇會被讀回；?theme= 網址參數優先於存檔', () => {
  const store = memoryStore();
  assert.strictEqual(theme.saveTheme('cozy-pixel-rpg', store), true);
  assert.strictEqual(store.data[theme.STORAGE_KEY], 'cozy-pixel-rpg');
  assert.strictEqual(theme.resolveTheme('', store), 'cozy-pixel-rpg');
  assert.strictEqual(theme.resolveTheme('?lang=en&theme=tactical-night', store), 'tactical-night');
  assert.strictEqual(theme.resolveTheme('?theme=not-a-theme', store), 'cozy-pixel-rpg');
  assert.strictEqual(theme.parseTheme('?theme=<script>'), null);
});

test('localStorage 讀寫失敗不會丟錯（try/catch）', () => {
  assert.strictEqual(theme.saveTheme('warm-paper-study', throwingStore), false);
  assert.strictEqual(theme.loadTheme(throwingStore), null);
  assert.strictEqual(theme.saveTheme('not-a-theme', memoryStore()), false);
  // 封鎖網站資料：拿到的是記憶體備援（不丟錯、這次分頁內選的主題照樣記得），並標記無法保存
  const win = { get localStorage() { throw new Error('blocked'); } };
  const store = theme.safeStorage(win);
  assert.ok(store);
  assert.strictEqual(theme.saveTheme('warm-paper-study', store), false);
  assert.strictEqual(theme.resolveTheme('', store), 'warm-paper-study');
  assert.strictEqual(store.isPersistent(), false);
  assert.strictEqual(theme.safeStorage(win), store, '同一個視窗共用同一個實例');
});

test('applyTheme 設定 data-theme，字型只從 Google Fonts 載入且不重複插入', () => {
  const doc = fakeDocument();
  assert.strictEqual(theme.applyTheme(doc, 'warm-paper-study'), 'warm-paper-study');
  assert.strictEqual(doc.documentElement.getAttribute('data-theme'), 'warm-paper-study');
  theme.applyTheme(doc, 'warm-paper-study');
  assert.strictEqual(doc.head.children.length, 1);
  assert.ok(doc.head.children[0].href.startsWith('https://fonts.googleapis.com/css2?'));
  assert.strictEqual(theme.applyTheme(doc, 'bogus'), 'sunny-archipelago');
  theme.applyTheme(doc, 'tactical-night');
  assert.strictEqual(doc.documentElement.getAttribute('data-theme'), 'tactical-night');
  assert.strictEqual(theme.fontHref('tactical-night'), null);
});

test('每套主題在 themes.css 都有區塊，且移除的 8 套不再出現', () => {
  const css = fs.readFileSync(path.join(__dirname, '../styles/themes.css'), 'utf8');
  for (const id of EXPECTED) assert.ok(css.includes(`[data-theme="${id}"]`), id);
  for (const gone of ['matcha-calm-studio', 'sakura-stationery', 'claymorphism-playground', 'swiss-blueprint', 'lofi-study-cafe', 'aurora-glass', 'storybook-sketch', 'neo-pop-zine']) {
    assert.ok(!css.includes(gone), `已移除的主題還在：${gone}`);
  }
});

test('主題選單四語標籤都有翻譯，且彼此不同', () => {
  for (const lang of ALL_LANGS) {
    const dict = uiMod.UI_STRINGS[lang];
    assert.ok(dict.themeLabel && dict.themeLabel.trim(), `${lang}.themeLabel`);
    const labels = theme.THEMES.map((t) => dict[t.labelKey]);
    labels.forEach((l, i) => assert.ok(l && l.trim(), `${lang}.${theme.THEMES[i].labelKey}`));
    assert.strictEqual(new Set(labels).size, 4, `${lang} 主題名稱重複`);
  }
});

test('HUD 會畫出主題選單：4 個選項、四語標籤、選目前主題、切換時呼叫 onChangeTheme', () => {
  const prevDoc = global.document;
  global.document = fakeDocument();
  try {
    delete require.cache[require.resolve('../src/ui/render-hud.js')];
    const hud = require('../src/ui/render-hud.js');
    const i18n = require('../src/i18n/index.js');
    const state = { completed: {}, metrics: { sla: 100, budget: 100, security: 100 }, activeView: 'board', mode: 'duty' };
    for (const lang of ALL_LANGS) {
      let picked = null;
      const container = global.document.createElement('header');
      hud.renderHud(container, state, 15, lang, {
        theme: { THEMES: theme.THEMES, current: 'warm-paper-study' },
        onChangeTheme: (id) => { picked = id; },
        onChangeLang() {}, onNavigate() {}, onToggleMode() {}, onExport() {}, onImportFile() {}
      });
      const selects = findAll(container, (n) => String(n.className).includes('theme-select'));
      assert.strictEqual(selects.length, 1, lang);
      const sel = selects[0];
      assert.strictEqual(sel.getAttribute('aria-label'), i18n.t(lang, 'themeLabel'));
      assert.strictEqual(sel.value, 'warm-paper-study');
      const opts = sel.children;
      assert.deepStrictEqual(opts.map((o) => o.value), EXPECTED);
      opts.forEach((o, i) => assert.ok(textOf(o).includes(i18n.t(lang, theme.THEMES[i].labelKey)), `${lang} 選項 ${i}`));
      sel.listeners.change({ target: { value: 'cozy-pixel-rpg' } });
      assert.strictEqual(picked, 'cozy-pixel-rpg');
    }
    // 沒有主題 API（例如舊環境）時不畫選單、不會壞
    const c2 = global.document.createElement('header');
    hud.renderHud(c2, state, 15, 'en', { onChangeLang() {}, onNavigate() {}, onToggleMode() {}, onExport() {}, onImportFile() {} });
    assert.strictEqual(findAll(c2, (n) => String(n.className).includes('theme-select')).length, 0);
  } finally {
    global.document = prevDoc;
  }
});

test('設計修正：暖紙斜體只限英文、像素主題小字拉到 12px、未解鎖卡不再整張降透明度', () => {
  const themesCss = fs.readFileSync(path.join(__dirname, '../styles/themes.css'), 'utf8');
  const appCss = fs.readFileSync(path.join(__dirname, '../styles/app.css'), 'utf8');
  // 暖紙：預設不斜，只有 :lang(en) 斜
  assert.match(themesCss, /\[data-theme="warm-paper-study"\] \.hero-kicker \{[^}]*font-style: normal;/);
  assert.match(themesCss, /\[data-theme="warm-paper-study"\]:lang\(en\) \.hero-kicker \{ font-style: italic; \}/);
  // 像素：app.css 裡每個小於 12px 的選擇器，都要在像素主題的 12px 清單裡
  const pixelBlock = themesCss.match(/\[data-theme="cozy-pixel-rpg"\] :is\(([^)]*)\) \{ font-size: 12px; \}/);
  assert.ok(pixelBlock, '找不到像素主題 12px 清單');
  const listed = new Set(pixelBlock[1].split(',').map((s) => s.trim()));
  const noComments = appCss.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of noComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const size = m[2].match(/font-size:\s*([0-9.]+)px/);
    if (!size || Number(size[1]) >= 12) continue;
    const selectors = m[1].split('\n').pop().split(',').map((s) => s.trim()).filter(Boolean);
    for (const sel of selectors) assert.ok(listed.has(sel), `像素主題漏了 ${sel}（${size[1]}px）`);
  }
  // 未解鎖任務卡：不用 opacity（舊版 0.52 讓文字對比只剩 2.2～2.5:1）
  const locked = appCss.match(/\.ticket-card\.locked \{([^}]*)\}/);
  assert.ok(locked);
  assert.ok(!/opacity/.test(locked[1]), '.ticket-card.locked 不該再用 opacity');
  // 設計圖鑑頁的未解鎖藍圖卡同理（舊版 opacity 0.5，對比 2.1～2.7:1）
  const lockedBp = appCss.match(/\.blueprint-card\.locked \{([^}]*)\}/);
  assert.ok(lockedBp);
  assert.ok(!/opacity/.test(lockedBp[1]), '.blueprint-card.locked 不該再用 opacity');
  // 任何 .locked 規則都不准再用 opacity 把整張卡調淡
  for (const m of appCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*\.locked[^{}]*)\{([^{}]*)\}/g)) {
    assert.ok(!/opacity/.test(m[2]), `${m[1].trim()} 不該用 opacity`);
  }
});

test('暖紙書房：語言、主題下拉選單用主題的襯線字；簡中、日文換成對應的襯線字型', () => {
  const themesCss = fs.readFileSync(path.join(__dirname, '../styles/themes.css'), 'utf8');
  // 兩個下拉選單都有 .lang-select（主題選單是 .lang-select.theme-select）
  assert.match(themesCss, /\[data-theme="warm-paper-study"\] \.lang-select \{ font-family: var\(--font-sans\); \}/);
  const serifOf = (lang) => {
    const re = new RegExp(':root\\[data-theme="warm-paper-study"\\]:lang\\(' + lang + '\\) \\{([^}]*)\\}');
    const m = themesCss.match(re);
    assert.ok(m, `找不到暖紙 :lang(${lang}) 字型設定`);
    return m[1];
  };
  const ja = serifOf('ja');
  assert.match(ja, /--font-sans:[^;]*"Hiragino Mincho ProN"[^;]*serif;/);
  assert.match(ja, /--font-display:[^;]*"Hiragino Mincho ProN"[^;]*serif;/);
  const sc = serifOf('zh-Hans');
  assert.match(sc, /--font-sans:[^;]*"Songti SC"[^;]*serif;/);
  assert.match(sc, /--font-display:[^;]*"Songti SC"[^;]*serif;/);
  // 繁中沿用主題本來的 Noto Serif TC
  assert.match(themesCss, /--font-sans: "Noto Serif TC", "Songti TC", Georgia, serif;/);
});
