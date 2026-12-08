const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const theme = require('../src/ui/theme.js');

test('沒帶 ?theme= 或代號不認得時不套主題（預設外觀不變）', () => {
  assert.strictEqual(theme.parseTheme(''), null);
  assert.strictEqual(theme.parseTheme('?lang=en'), null);
  assert.strictEqual(theme.parseTheme('?theme=not-a-theme'), null);
  assert.strictEqual(theme.parseTheme('?theme=<script>'), null);
});

test('認得 12 套風格代號，且和 stitch-prompts.json 一致', () => {
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, '../tools/stitch-prompts.json'), 'utf8')).styles.map((s) => s.id);
  assert.deepStrictEqual(Object.keys(theme.THEMES).sort(), ids.slice().sort());
  for (const id of ids) assert.strictEqual(theme.parseTheme(`?lang=ja&theme=${id}`), id);
});

test('每套主題在 themes.css 都有區塊；字型只從 Google Fonts 載入', () => {
  const css = fs.readFileSync(path.join(__dirname, '../styles/themes.css'), 'utf8');
  for (const id of Object.keys(theme.THEMES)) {
    assert.ok(css.includes(`[data-theme="${id}"]`), id);
    const href = theme.fontHref(id);
    if (href) assert.ok(href.startsWith('https://fonts.googleapis.com/css2?'), href);
  }
  assert.strictEqual(theme.fontHref('tactical-night'), null);
});

test('themes.css 只在 data-theme 底下生效，不改 :root 預設', () => {
  const css = fs.readFileSync(path.join(__dirname, '../styles/themes.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = css.match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter((s) => s && !s.startsWith('@media'));
  for (const sel of selectors) assert.ok(sel.includes('data-theme'), `沒限定主題的選擇器：${sel}`);
});
