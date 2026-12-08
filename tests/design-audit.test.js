// 回歸測試：2026-12-08 全站畫面檢查找到的 2 項
// 1) 前沿雷達／實戰 RPG 的雷達圖標籤實際字級要 ≥ 12px，而且標籤要落在 SVG 畫布內（不靠 overflow）。
// 2) 關卡完成頁與架構圖鑑的「反模式陷阱：」紅字，在 4 套主題的卡片底色上對比要 ≥ 4.5:1。
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const appCss = read('styles/app.css');
const themesCss = read('styles/themes.css');
const tokensCss = read('styles/tokens.css');
const boardJs = read('src/ui/render-board.js');
const incidentJs = read('src/ui/render-incident.js');

// 取出「選擇器 { ... }」的內容（只比對選擇器開頭完全相同的區塊）
function block(css, selector) {
  const i = css.indexOf(selector + ' {');
  if (i < 0) return null;
  const start = css.indexOf('{', i);
  return css.slice(start + 1, css.indexOf('}', start));
}
function prop(body, name) {
  const m = body && body.match(new RegExp('(?:^|[;\\s{])' + name.replace(/[-]/g, '\\-') + '\\s*:\\s*([^;]+);'));
  return m ? m[1].trim() : null;
}

function radarGeometry() {
  const vb = boardJs.match(/viewBox:\s*'0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)'/);
  assert.ok(vb, '找不到雷達圖 viewBox');
  const cx = Number(boardJs.match(/const cx = (\d+(?:\.\d+)?);/)[1]);
  const cy = Number(boardJs.match(/const cy = (\d+(?:\.\d+)?);/)[1]);
  const radius = Number(boardJs.match(/const radius = (\d+(?:\.\d+)?);/)[1]);
  const labelRatio = Number(boardJs.match(/const labelPos = polar\(idx, (\d+(?:\.\d+)?)\);/)[1]);
  return { vbW: Number(vb[1]), vbH: Number(vb[2]), cx, cy, radius, labelRatio };
}

function radarFont() {
  return parseFloat(boardJs.match(/'font-size': '(\d+(?:\.\d+)?)'/)[1]);
}

test('雷達圖：所有主題的標籤實際字級 ≥ 12px', () => {
  const g = radarGeometry();
  const svg = block(appCss, '.radar-svg');
  const width = parseFloat(prop(svg, 'width'));
  const height = parseFloat(prop(svg, 'height'));
  const font = radarFont();
  // 預設 preserveAspectRatio（xMidYMid meet）：縮放倍率取寬高比較小的那個
  const scale = Math.min(width / g.vbW, height / g.vbH);
  const px = font * scale;
  assert.ok(px >= 12, `雷達圖標籤實際約 ${px.toFixed(2)}px，要 ≥ 12px`);
  // 主題和 app.css 都不可以再用 CSS 把雷達圖縮小或改標籤字級（CSS 會蓋過 SVG 屬性）
  assert.ok(!/\.radar-svg\s*\{[^}]*width/.test(themesCss), 'themes.css 不應再個別設定 .radar-svg 寬度');
  for (const css of [appCss, themesCss]) {
    assert.ok(!/(\.radar-svg|svg) text\s*\{[^}]*font-size/.test(css), 'CSS 不應設定雷達標籤字級');
  }
  assert.match(prop(block(appCss, '.radar-wrap'), 'grid-template-columns'), new RegExp('^' + width + 'px '));
});

test('雷達圖：四語標籤都落在 SVG 畫布內、彼此不重疊', () => {
  const g = radarGeometry();
  const font = radarFont();
  const sources = ['src/data/schema.js', 'src/i18n/zh-hans-data.js', 'src/i18n/en-meta.js', 'src/i18n/ja-meta.js'];
  // 估字寬：全形字 1em、半形 0.62em（比實際略寬，保守）
  const textWidth = (s) => [...s].reduce((w, ch) => w + (/[⺀-￯]/.test(ch) ? 1 : 0.62), 0) * font;
  for (const file of sources) {
    const labels = [...read(file).matchAll(/"?shortLabel"?:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
    assert.equal(labels.length, 5, `${file} 應有 5 個雷達標籤`);
    const boxes = labels.map((label, idx) => {
      const angle = (Math.PI * 2 * idx) / labels.length - Math.PI / 2;
      const x = g.cx + Math.cos(angle) * g.radius * g.labelRatio;
      const y = g.cy + Math.sin(angle) * g.radius * g.labelRatio;
      const w = textWidth(label);
      return { label, l: x - w / 2, r: x + w / 2, t: y - font / 2, b: y + font / 2 };
    });
    for (const b of boxes) {
      assert.ok(b.l >= 0 && b.r <= g.vbW && b.t >= 0 && b.b <= g.vbH, `${file}「${b.label}」超出雷達圖畫布`);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const c = boxes[j];
        const hit = a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b;
        assert.ok(!hit, `${file}「${a.label}」和「${c.label}」重疊`);
      }
    }
  }
});

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance([r, g, b]) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a, b) {
  const [l1, l2] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test('「反模式陷阱：」改用文字專用紅色 --text-danger', () => {
  for (const [name, src] of [['render-incident.js', incidentJs], ['render-board.js', boardJs]]) {
    assert.match(src, /\{ style: 'color:var\(--text-danger\)' \}, tr\('bpAntiPattern'\)/, `${name} 的反模式標題要用 --text-danger`);
    assert.doesNotMatch(src, /--status-danger\)' \}, tr\('bpAntiPattern'\)/, `${name} 不可再用 --status-danger`);
  }
});

test('「反模式陷阱：」在 4 套主題的卡片底色上對比 ≥ 4.5:1', () => {
  const lightShared = themesCss.slice(themesCss.indexOf(':root:is('), themesCss.indexOf(':root[data-theme="sunny-archipelago"] {'));
  const themeBlock = (id) => block(themesCss, `:root[data-theme="${id}"]`);
  const pick = (name, ...bodies) => bodies.map((b) => prop(b, name)).find(Boolean);
  const cases = {
    'sunny-archipelago': [themeBlock('sunny-archipelago'), lightShared],
    'warm-paper-study': [themeBlock('warm-paper-study'), lightShared],
    'cozy-pixel-rpg': [themeBlock('cozy-pixel-rpg'), lightShared],
    'tactical-night': [block(tokensCss, ':root')]
  };
  for (const [id, bodies] of Object.entries(cases)) {
    const fg = pick('--text-danger', ...bodies);
    // 完成頁卡片底 --bg-elevated；架構圖鑑卡片底 --bg-surface，兩個都要過
    for (const bgVar of ['--bg-elevated', '--bg-surface']) {
      const bg = pick(bgVar, ...bodies);
      assert.ok(fg && bg, `${id} 找不到 --text-danger 或 ${bgVar}`);
      const ratio = contrast(fg, bg);
      assert.ok(ratio >= 4.5, `${id} 反模式紅字 ${fg} 對 ${bgVar} ${bg} 只有 ${ratio.toFixed(2)}:1`);
    }
  }
});

// ===== 2026-12-08 第 3、4 項：停用元件與暖紙點格底紋 =====
const uiI18n = read('src/i18n/ui.js');

function themeVars(id) {
  const lightShared = themesCss.slice(themesCss.indexOf(':root:is('), themesCss.indexOf(':root[data-theme="sunny-archipelago"] {'));
  const bodies = id === 'tactical-night'
    ? [block(tokensCss, ':root')]
    : [block(themesCss, `:root[data-theme="${id}"]`), lightShared, block(tokensCss, ':root')];
  return (name) => bodies.map((b) => prop(b, name)).find(Boolean);
}

test('停用按鈕與已放入的護欄卡：不再整個元素調 opacity', () => {
  for (const sel of ['.btn:disabled', '.pool-card:disabled']) {
    const i = appCss.indexOf(sel);
    assert.ok(i >= 0, `找不到 ${sel}`);
    const body = appCss.slice(appCss.indexOf('{', i) + 1, appCss.indexOf('}', i));
    assert.ok(!/opacity/.test(body), `${sel} 不可再用 opacity 把字變淡`);
    assert.match(body, /cursor:\s*not-allowed/, `${sel} 要保留禁止游標`);
    assert.match(body, /border-style:\s*dashed/, `${sel} 要用虛線框表示停用`);
  }
  assert.ok(!/:disabled[^{]*\{[^}]*opacity/.test(themesCss), 'themes.css 不可用 opacity 調停用元件');
});

test('停用按鈕／已放入卡片的次要文字色，在 4 套主題底色上 ≥ 4.5:1', () => {
  for (const id of ['sunny-archipelago', 'warm-paper-study', 'tactical-night', 'cozy-pixel-rpg']) {
    const v = themeVars(id);
    const fg = v('--text-muted');
    for (const bgVar of ['--bg-elevated', '--bg-surface']) {
      const bg = v(bgVar);
      assert.ok(fg && bg, `${id} 找不到 --text-muted 或 ${bgVar}`);
      const ratio = contrast(fg, bg);
      assert.ok(ratio >= 4.5, `${id} 停用文字 ${fg} 對 ${bgVar} ${bg} 只有 ${ratio.toFixed(2)}:1`);
    }
  }
});

test('「已放入」標記四語都有翻譯，並且只在用過的卡片上出現', () => {
  const hits = uiI18n.match(/cardUsedTag: '[^']+'/g) || [];
  assert.equal(hits.length, 4, '四種語言都要有 cardUsedTag');
  assert.match(incidentJs, /isUsed\s*\?[\s\S]{0,200}tr\('cardUsedTag'\)/);
});

test('暖紙書房：點格底紋夠淡，accent 文字壓在點上仍 ≥ 4.5:1', () => {
  const v = themeVars('warm-paper-study');
  const paint = v('--canvas-paint');
  const dot = paint.match(/radial-gradient\(circle, (#[0-9a-f]{6})/i)[1];
  for (const name of ['--accent-primary', '--text-info', '--text-muted', '--text-secondary']) {
    const ratio = contrast(v(name), dot);
    assert.ok(ratio >= 4.5, `${name} ${v(name)} 壓在底紋點 ${dot} 上只有 ${ratio.toFixed(2)}:1`);
  }
});

test('暖紙書房：半透明小標籤底下都墊了不透明紙色', () => {
  for (const sel of ['.sev-P0', '.sev-P1', '.level-badge', '.level-badge.level-zero', '.step-chip.active', '.step-chip.done', '.primer-card']) {
    const body = block(themesCss, `[data-theme="warm-paper-study"] ${sel}`);
    assert.ok(body, `暖紙書房缺少 ${sel} 的底色規則`);
    assert.match(prop(body, 'background'), /\)\) var\(--bg-surface\)$/, `${sel} 最底層要是不透明的 --bg-surface`);
  }
});
