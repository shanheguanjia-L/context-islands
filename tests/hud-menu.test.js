const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const theme = require('../src/ui/theme.js');
const uiMod = require('../src/i18n/ui.js');

const ALL_LANGS = ['en', 'zh-Hant', 'zh-Hans', 'ja'];

// 極簡假 DOM：只實作 dom.el / renderHud 會用到的部分，另外記錄 focus() 落在哪個節點
function fakeDocument() {
  const doc = { activeElement: null };
  doc.createElement = (tag) => ({
    tagName: String(tag).toUpperCase(),
    children: [],
    attributes: {},
    listeners: {},
    dataset: {},
    className: '',
    value: '',
    get firstChild() { return this.children[0] || null; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    appendChild(c) { this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); return c; },
    focus() { doc.activeElement = this; },
    click() {}
  });
  doc.createTextNode = (t) => ({ textContent: String(t), children: [] });
  return doc;
}

function findAll(node, pred, out = []) {
  if (!node || !node.children) return out;
  if (pred(node)) out.push(node);
  node.children.forEach((c) => findAll(c, pred, out));
  return out;
}
const hasClass = (n, c) => String(n.className || '').split(/\s+/).includes(c);
const textOf = (n) => (n.children ? n.children.map((c) => (c.children && c.children.length ? textOf(c) : c.textContent || '')).join('') : n.textContent || '');

function renderFor(lang) {
  const prevDoc = global.document;
  global.document = fakeDocument();
  try {
    delete require.cache[require.resolve('../src/ui/render-hud.js')];
    const hud = require('../src/ui/render-hud.js');
    const state = { completed: {}, metrics: { sla: 100, budget: 100, security: 100 }, activeView: 'board', mode: 'duty' };
    const container = global.document.createElement('header');
    hud.renderHud(container, state, 15, lang, {
      theme: { THEMES: theme.THEMES, current: 'sunny-archipelago' },
      onChangeTheme() {}, onChangeLang() {}, onNavigate() {}, onToggleMode() {}, onExport() {}, onImportFile() {}
    });
    const doc = global.document;
    const inner = findAll(container, (n) => hasClass(n, 'hud-inner'))[0];
    const toggle = findAll(container, (n) => hasClass(n, 'hud-menu-toggle'))[0];
    const actions = findAll(container, (n) => hasClass(n, 'hud-actions'))[0];
    return { doc, inner, toggle, actions };
  } finally {
    global.document = prevDoc;
  }
}

test('HUD 選單按鈕：四語標籤、aria-expanded 預設收合、aria-controls 指向收起來的那一區', () => {
  for (const lang of ALL_LANGS) {
    const { toggle, actions } = renderFor(lang);
    assert.ok(toggle, `${lang} 沒有選單按鈕`);
    assert.strictEqual(toggle.tagName, 'BUTTON');
    assert.strictEqual(toggle.getAttribute('type'), 'button');
    assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false');
    assert.strictEqual(toggle.getAttribute('aria-controls'), actions.getAttribute('id'));
    assert.ok(actions.getAttribute('id'));
    assert.ok(textOf(toggle).includes(uiMod.UI_STRINGS[lang].menuLabel), `${lang} 選單文字`);
    // 收進選單的東西：6 個分頁＋模式＋匯出＋匯入（9 個按鈕）、語言、主題
    const buttons = findAll(actions, (n) => n.tagName === 'BUTTON');
    const selects = findAll(actions, (n) => n.tagName === 'SELECT');
    assert.strictEqual(buttons.length, 9, `${lang} 按鈕數`);
    assert.strictEqual(selects.length, 2, `${lang} 語言＋主題選單`);
    assert.ok(selects.some((s) => hasClass(s, 'theme-select')));
  }
});

test('HUD 選單按鈕：按一下展開、再按一下收合，展開時 hud-inner 加上 menu-open', () => {
  const { inner, toggle } = renderFor('zh-Hant');
  toggle.listeners.click({});
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'true');
  assert.ok(hasClass(inner, 'menu-open'));
  assert.ok(hasClass(inner, 'hud-inner'), '原本的 class 不能被洗掉');
  toggle.listeners.click({});
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(!hasClass(inner, 'menu-open'));
  assert.ok(hasClass(inner, 'hud-inner'));
});

test('HUD 選單：按 Esc 收合並把焦點還給選單按鈕；收合時按 Esc 不做事', () => {
  const { doc, inner, toggle } = renderFor('ja');
  inner.listeners.keydown({ key: 'Escape' });
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false');
  assert.strictEqual(doc.activeElement, null, '收合時不該搶焦點');

  toggle.listeners.click({});
  inner.listeners.keydown({ key: 'Enter' });
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'true', '別的鍵不會關');
  inner.listeners.keydown({ key: 'Escape' });
  assert.strictEqual(toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(!hasClass(inner, 'menu-open'));
  assert.strictEqual(doc.activeElement, toggle);
});

test('數值列手機短名稱：四語都有翻譯，且會畫進 HUD', () => {
  for (const lang of ALL_LANGS) {
    const dict = uiMod.UI_STRINGS[lang];
    for (const k of ['metricSlaShort', 'metricBudgetShort', 'metricSecurityShort', 'menuLabel', 'menuOpenTitle']) {
      assert.ok(dict[k] && dict[k].trim(), `${lang}.${k}`);
    }
    const { inner } = renderFor(lang);
    const shorts = findAll(inner, (n) => hasClass(n, 'metric-label-short')).map(textOf);
    assert.deepStrictEqual(shorts, [dict.metricSlaShort, dict.metricBudgetShort, dict.metricSecurityShort]);
  }
});

test('CSS：桌機隱藏選單按鈕；手機（≤640px）收起分頁區、menu-open 才顯示', () => {
  const css = fs.readFileSync(path.join(__dirname, '../styles/app.css'), 'utf8');
  assert.match(css, /\.hud-menu-toggle\s*\{\s*display:\s*none;\s*\}/);
  const i = css.indexOf('/* ===== HUD 手機版');
  assert.ok(i >= 0);
  const block = css.slice(i);
  assert.match(block, /@media \(max-width: 640px\)/);
  assert.match(block, /\.hud-actions\s*\{[^}]*display:\s*none;/);
  assert.match(block, /\.hud-inner\.menu-open \.hud-actions\s*\{\s*display:\s*flex;/);
  assert.match(block, /\.hud-menu-toggle\s*\{[^}]*display:\s*inline-flex;/);
});

test('CSS：手機數值列的雪球格保持一行（「x1.00 0d」不斷成兩行）', () => {
  const css = fs.readFileSync(path.join(__dirname, '../styles/app.css'), 'utf8');
  const block = css.slice(css.indexOf('/* ===== HUD 手機版'));
  const pill = block.match(/\n  \.snowball-pill \{([^}]*)\}/);
  assert.ok(pill, '手機版找不到 .snowball-pill 規則');
  assert.match(pill[1], /flex-direction:\s*row;/);
  assert.match(pill[1], /flex-wrap:\s*nowrap;/);
  assert.match(pill[1], /white-space:\s*nowrap;/);
  assert.ok(!/column/.test(pill[1]), '手機版雪球格不該再改成上下兩行');
  assert.match(block, /\.snowball-pill-val,\s*\.snowball-pill-meta\s*\{\s*white-space:\s*nowrap;/);
  // 360px 這類更窄的螢幕：指標格依內容分寬，英文短名稱才放得下
  assert.match(block, /@media \(max-width: 380px\)[\s\S]*\.hud-metrics\s*\{[^}]*grid-template-columns:\s*auto repeat\(3, auto\);/);
});
