#!/usr/bin/env node
'use strict';

/**
 * Context Islands 3.0 — Zero-Dependency Google Stitch Batch Style Generator CLI
 *
 * 直接透過 Google Stitch 官方遠端 MCP 協定（https://stitch.googleapis.com/mcp）
 * 批次生成多套風格 UI、自動下載截圖與 HTML 程式碼，並產出可離線瀏覽的比稿畫廊。
 *
 * 需求：Node.js 22+（內建 fetch，零 npm 依賴）
 * 驗證：讀取使用者自行提供的 STITCH_API_KEY 環境變數（或專案根目錄 .env 內的 STITCH_API_KEY）
 *
 * 常用指令：
 *   STITCH_API_KEY=你的金鑰 node tools/stitch_batch.js --list-tools
 *   STITCH_API_KEY=你的金鑰 node tools/stitch_batch.js --only sunny-archipelago,warm-paper-study,cozy-pixel-rpg
 *   STITCH_API_KEY=你的金鑰 node tools/stitch_batch.js --all --resume
 *   STITCH_API_KEY=你的金鑰 node tools/stitch_batch.js --sync --project 7502807902658257613
 *   STITCH_API_KEY=你的金鑰 node tools/stitch_batch.js --variants <screenId> --count 4 --range REIMAGINE
 *   node tools/stitch_batch.js --dry-run --all
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_ENDPOINT = 'https://stitch.googleapis.com/mcp';
const DEFAULT_PROMPTS_PATH = path.join(__dirname, 'stitch-prompts.json');
const DEFAULT_OUT_DIR = path.join(ROOT, 'docs', 'stitch-gallery');
const DEFAULT_TIMEOUT_MS = 240_000;

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeId(raw) {
  return String(raw || 'screen')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'screen';
}

function loadDotEnvFile(envPath) {
  const result = {};
  if (!fs.existsSync(envPath)) return result;
  const text = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function resolveApiKey(env = process.env, envFilePath = path.join(ROOT, '.env')) {
  if (env && env.STITCH_API_KEY && String(env.STITCH_API_KEY).trim()) {
    return String(env.STITCH_API_KEY).trim();
  }
  const fromFile = loadDotEnvFile(envFilePath);
  if (fromFile.STITCH_API_KEY && fromFile.STITCH_API_KEY.trim()) {
    return fromFile.STITCH_API_KEY.trim();
  }
  return '';
}

function parseArgs(argv) {
  const opts = {
    endpoint: process.env.STITCH_MCP_URL || DEFAULT_ENDPOINT,
    promptsPath: DEFAULT_PROMPTS_PATH,
    outDir: DEFAULT_OUT_DIR,
    projectId: '',
    newProjectTitle: '',
    only: null,
    all: false,
    dryRun: false,
    resume: false,
    listTools: false,
    sync: false,
    variantsScreenId: '',
    variantPrompt: 'Explore distinct cheerful student-friendly visual styles and modular layouts for Context Islands 3.0.',
    variantCount: 4,
    creativeRange: 'REIMAGINE',
    deviceType: 'DESKTOP',
    modelId: '',
    timeoutMs: DEFAULT_TIMEOUT_MS,
    help: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      i += 1;
      return argv[i];
    };

    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--endpoint') {
      opts.endpoint = next();
    } else if (arg === '--prompts') {
      opts.promptsPath = path.resolve(next());
    } else if (arg === '--out') {
      opts.outDir = path.resolve(next());
    } else if (arg === '--project') {
      opts.projectId = next().replace(/^projects\//, '');
    } else if (arg === '--new-project') {
      opts.newProjectTitle = next();
    } else if (arg === '--only') {
      opts.only = next().split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg === '--all') {
      opts.all = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--resume') {
      opts.resume = true;
    } else if (arg === '--list-tools') {
      opts.listTools = true;
    } else if (arg === '--sync') {
      opts.sync = true;
    } else if (arg === '--variants') {
      opts.variantsScreenId = next().replace(/^.*screens\//, '');
    } else if (arg === '--variant-prompt') {
      opts.variantPrompt = next();
    } else if (arg === '--count') {
      opts.variantCount = Math.max(1, Math.min(5, Number(next()) || 3));
    } else if (arg === '--range') {
      opts.creativeRange = next().toUpperCase();
    } else if (arg === '--device') {
      opts.deviceType = next().toUpperCase();
    } else if (arg === '--model') {
      opts.modelId = next();
    } else if (arg === '--timeout-ms') {
      opts.timeoutMs = Math.max(5_000, Number(next()) || DEFAULT_TIMEOUT_MS);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function parseMcpHttpBody(contentType, bodyText, expectedId) {
  const trimmed = String(bodyText || '').trim();
  if (!trimmed) return null;

  const isSse = /text\/event-stream/i.test(String(contentType || '')) || trimmed.startsWith('data:') || trimmed.startsWith('event:');
  if (!isSse) {
    return JSON.parse(trimmed);
  }

  const messages = [];
  let dataLines = [];
  const flush = () => {
    if (dataLines.length === 0) return;
    const payload = dataLines.join('\n').trim();
    dataLines = [];
    if (!payload || payload === '[DONE]') return;
    try {
      messages.push(JSON.parse(payload));
    } catch {
      // Ignore non-JSON SSE keepalive payloads
    }
  };

  for (const line of trimmed.split(/\r?\n/)) {
    if (line === '') {
      flush();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  flush();

  if (messages.length === 0) {
    throw new Error('SSE response contained no JSON-RPC messages');
  }
  if (expectedId != null) {
    const match = messages.find((m) => m && m.id === expectedId);
    if (match) return match;
  }
  return messages[messages.length - 1];
}

function unwrapToolResult(rpcResult) {
  if (!rpcResult || typeof rpcResult !== 'object') return rpcResult;
  if (rpcResult.isError) {
    const msg = Array.isArray(rpcResult.content)
      ? rpcResult.content.map((c) => c.text || JSON.stringify(c)).join('\n')
      : JSON.stringify(rpcResult);
    throw new Error(`Stitch tool returned error: ${msg}`);
  }
  if (rpcResult.structuredContent && typeof rpcResult.structuredContent === 'object') {
    return rpcResult.structuredContent;
  }
  if (Array.isArray(rpcResult.content)) {
    const textParts = rpcResult.content
      .filter((c) => c && c.type === 'text' && typeof c.text === 'string')
      .map((c) => c.text.trim())
      .filter(Boolean);
    if (textParts.length === 1) {
      try {
        return JSON.parse(textParts[0]);
      } catch {
        return { text: textParts[0], content: rpcResult.content };
      }
    }
    if (textParts.length > 1) {
      for (const part of textParts) {
        try {
          return JSON.parse(part);
        } catch {
          // try next text part
        }
      }
      return { text: textParts.join('\n'), content: rpcResult.content };
    }
  }
  return rpcResult;
}

function extractScreensFromResult(payload) {
  const found = [];
  const seen = new Set();

  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }

    const screenshotObj = node.screenshot || node.screenShot;
    const htmlObj = node.htmlCode || node.html_code;
    const hasScreenIdentity =
      (typeof node.name === 'string' && /\/screens\//.test(node.name)) ||
      (screenshotObj && typeof screenshotObj === 'object') ||
      (htmlObj && typeof htmlObj === 'object');

    if (hasScreenIdentity) {
      const key = node.name || (screenshotObj && screenshotObj.name) || (htmlObj && htmlObj.name) || `anon-${found.length}`;
      if (!seen.has(key)) {
        seen.add(key);
        found.push({
          name: node.name || '',
          screenId: typeof node.name === 'string' && /\/screens\//.test(node.name) ? node.name.split('/screens/')[1] : '',
          title: node.title || '',
          screenshotName: screenshotObj && screenshotObj.name ? screenshotObj.name : '',
          htmlName: htmlObj && htmlObj.name ? htmlObj.name : '',
          raw: node
        });
      }
    }

    for (const val of Object.values(node)) {
      if (val && typeof val === 'object') visit(val);
    }
  }

  visit(payload);
  return found;
}

function extractDownloadedAsset(payload) {
  if (!payload || typeof payload !== 'object') return {};
  const html = typeof payload.html === 'string' ? payload.html : '';
  const imageBase64 = typeof payload.image === 'string' ? payload.image : '';
  const meta = payload.image_metadata || payload.imageMetadata || {};
  const mimeType = meta.mime_type || meta.mimeType || 'image/png';
  return { html, imageBase64, mimeType };
}

class StitchMcpClient {
  constructor({ apiKey, endpoint = DEFAULT_ENDPOINT, fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS }) {
    if (!apiKey) {
      throw new Error('Missing STITCH_API_KEY. Set STITCH_API_KEY in your environment or .env file.');
    }
    this.apiKey = apiKey;
    this.endpoint = endpoint;
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
    this.sessionId = '';
    this.nextId = 1;
    this.initialized = false;
  }

  async rpc(method, params, { notification = false, timeoutMs = this.timeoutMs } = {}) {
    const id = notification ? undefined : this.nextId++;
    const body = notification
      ? { jsonrpc: '2.0', method, ...(params ? { params } : {}) }
      : { jsonrpc: '2.0', id, method, ...(params ? { params } : {}) };

    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'X-Goog-Api-Key': this.apiKey
    };
    if (this.sessionId) {
      headers['Mcp-Session-Id'] = this.sessionId;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await this.fetchImpl(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    const sid = response.headers && typeof response.headers.get === 'function'
      ? (response.headers.get('mcp-session-id') || response.headers.get('Mcp-Session-Id'))
      : '';
    if (sid) this.sessionId = sid;

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Stitch MCP HTTP ${response.status} on ${method}: ${errText.slice(0, 400)}`);
    }

    if (notification || response.status === 202 || response.status === 204) {
      return null;
    }

    const text = await response.text();
    const contentType = response.headers && typeof response.headers.get === 'function'
      ? response.headers.get('content-type')
      : 'application/json';
    const parsed = parseMcpHttpBody(contentType, text, id);
    if (parsed && parsed.error) {
      throw new Error(`Stitch RPC error (${parsed.error.code}): ${parsed.error.message}`);
    }
    return parsed ? parsed.result : null;
  }

  async initialize() {
    if (this.initialized) return;
    await this.rpc('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'context-islands-stitch-batch', version: '1.0.0' }
    }, { timeoutMs: 30_000 });
    try {
      await this.rpc('notifications/initialized', undefined, { notification: true, timeoutMs: 10_000 });
    } catch {
      // Some stateless HTTP MCP servers do not require notifications/initialized
    }
    this.initialized = true;
  }

  async listTools() {
    await this.initialize();
    const result = await this.rpc('tools/list', {}, { timeoutMs: 30_000 });
    return (result && Array.isArray(result.tools)) ? result.tools : [];
  }

  async callTool(name, args, { timeoutMs = this.timeoutMs } = {}) {
    await this.initialize();
    const result = await this.rpc('tools/call', { name, arguments: args || {} }, { timeoutMs });
    return unwrapToolResult(result);
  }
}

function buildGalleryHtml(manifest) {
  const items = Array.isArray(manifest.items) ? manifest.items : [];
  const projectId = manifest.projectId || '';
  const generatedAt = manifest.updatedAt || new Date().toISOString();

  const cardsHtml = items.map((item) => {
    const imgHtml = item.screenshotFile
      ? `<a href="${escapeHtml(item.screenshotFile)}" target="_blank" rel="noopener"><img src="${escapeHtml(item.screenshotFile)}" alt="${escapeHtml(item.name || item.id)}" loading="lazy"></a>`
      : `<div class="placeholder">無截圖檔案（請檢查 Stitch 專案畫面）</div>`;

    const htmlLink = item.htmlFile
      ? `<a class="btn btn-primary" href="${escapeHtml(item.htmlFile)}" target="_blank" rel="noopener">開啟 Stitch HTML</a>`
      : '';

    const screenLink = projectId && item.screenId
      ? `<a class="btn" href="https://stitch.withgoogle.com/projects/${encodeURIComponent(projectId)}" target="_blank" rel="noopener">前往 Stitch 專案</a>`
      : '';

    return `
      <article class="card" data-category="${escapeHtml(item.category || 'custom')}">
        <div class="thumb">${imgHtml}</div>
        <div class="body">
          <div class="meta">
            <span class="tag">${escapeHtml(item.category || 'style')}</span>
            <span class="id">${escapeHtml(item.id)}</span>
          </div>
          <h2>${escapeHtml(item.name || item.id)}</h2>
          <p class="mood">${escapeHtml(item.mood || item.title || '')}</p>
          <div class="actions">${htmlLink}${screenLink}</div>
          ${item.prompt ? `<details><summary>查看提示詞</summary><pre>${escapeHtml(item.prompt)}</pre></details>` : ''}
        </div>
      </article>`;
  }).join('\n');

  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>脈絡群島 Context Islands — Google Stitch 多元風格比稿畫廊</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif;
    background: #f6f7fb;
    color: #182030;
    line-height: 1.5;
  }
  header {
    padding: 24px 28px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
  }
  header h1 { margin: 0; font-size: 20px; }
  header .sub { font-size: 13px; color: #64748b; }
  main {
    max-width: 1360px;
    margin: 0 auto;
    padding: 24px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: 20px;
  }
  .card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
    display: flex;
    flex-direction: column;
  }
  .thumb {
    background: #0f172a;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    display: grid;
    place-items: center;
  }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .placeholder { color: #94a3b8; font-size: 13px; padding: 20px; text-align: center; }
  .body { padding: 16px; display: flex; flex-direction: column; gap: 8px; }
  .meta { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
  .tag { background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 999px; font-weight: 700; }
  .body h2 { margin: 0; font-size: 16px; }
  .mood { margin: 0; font-size: 13px; color: #475569; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
  .btn {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
    border: 1px solid #cbd5e1;
    color: #1e293b;
    background: #f8fafc;
  }
  .btn-primary { background: #0ea5a4; border-color: #0ea5a4; color: #ffffff; }
  details { margin-top: 6px; font-size: 12px; color: #475569; }
  pre {
    white-space: pre-wrap;
    word-break: break-word;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 10px;
    font-size: 11px;
  }
</style>
</head>
<body>
  <header>
    <div>
      <h1>🏝️ 脈絡群島 Context Islands — Google Stitch 風格比稿畫廊</h1>
      <div class="sub">Stitch Project: ${escapeHtml(projectId || 'N/A')} · 共 ${items.length} 套畫面 · 更新時間 ${escapeHtml(generatedAt)}</div>
    </div>
    ${projectId ? `<a class="btn btn-primary" href="https://stitch.withgoogle.com/projects/${encodeURIComponent(projectId)}" target="_blank" rel="noopener">在 Google Stitch 開啟專案 ↗</a>` : ''}
  </header>
  <main>
    ${cardsHtml || '<p>尚未生成任何畫面。</p>'}
  </main>
</body>
</html>
`;
}

async function downloadScreenAssets(client, screen, baseId, outDir) {
  const safeBase = sanitizeId(baseId);
  let screenshotFile = '';
  let htmlFile = '';

  if (screen.screenshotName) {
    const res = await client.callTool('download_file', { name: screen.screenshotName }, { timeoutMs: 60_000 });
    const { imageBase64, mimeType } = extractDownloadedAsset(res);
    if (imageBase64) {
      const ext = /jpeg|jpg/i.test(mimeType) ? 'jpg' : /webp/i.test(mimeType) ? 'webp' : 'png';
      screenshotFile = `${safeBase}.${ext}`;
      fs.writeFileSync(path.join(outDir, screenshotFile), Buffer.from(imageBase64, 'base64'));
    }
  }

  if (screen.htmlName) {
    const res = await client.callTool('download_file', { name: screen.htmlName }, { timeoutMs: 60_000 });
    const { html } = extractDownloadedAsset(res);
    if (html) {
      htmlFile = `${safeBase}.html`;
      fs.writeFileSync(path.join(outDir, htmlFile), html, 'utf8');
    }
  }

  return { screenshotFile, htmlFile };
}

function loadExistingManifest(outDir, projectId) {
  const manifestPath = path.join(outDir, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      return {
        projectId: projectId || parsed.projectId || '',
        updatedAt: parsed.updatedAt || '',
        items: Array.isArray(parsed.items) ? parsed.items : []
      };
    } catch {
      // fall through
    }
  }
  return { projectId: projectId || '', updatedAt: '', items: [] };
}

function saveManifestAndGallery(outDir, manifest) {
  fs.mkdirSync(outDir, { recursive: true });
  manifest.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(outDir, 'index.html'), buildGalleryHtml(manifest), 'utf8');
}

function upsertManifestItem(manifest, item) {
  const idx = manifest.items.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    manifest.items[idx] = item;
  } else {
    manifest.items.push(item);
  }
}

async function runBatch(opts, { apiKey, fetchImpl = globalThis.fetch, log = console.log } = {}) {
  const promptConfig = JSON.parse(fs.readFileSync(opts.promptsPath, 'utf8'));
  const styles = Array.isArray(promptConfig.styles) ? promptConfig.styles : [];
  let selectedStyles = styles;
  if (opts.only && opts.only.length > 0) {
    const set = new Set(opts.only);
    selectedStyles = styles.filter((s) => set.has(s.id));
    if (selectedStyles.length === 0) {
      throw new Error(`No matching styles in --only: ${opts.only.join(', ')}. Available: ${styles.map((s) => s.id).join(', ')}`);
    }
  } else if (!opts.all && !opts.listTools && !opts.sync && !opts.variantsScreenId) {
    // Default quick batch: first 4 distinct student-friendly themes
    selectedStyles = styles.slice(0, 4);
  }

  let projectId = opts.projectId || promptConfig.defaultProjectId || '';

  if (opts.dryRun) {
    log(`[DRY-RUN] Stitch Endpoint: ${opts.endpoint}`);
    log(`[DRY-RUN] Project ID: ${projectId || '(will create new project)'}`);
    log(`[DRY-RUN] Output Dir: ${opts.outDir}`);
    log(`[DRY-RUN] Selected styles (${selectedStyles.length}):`);
    for (const s of selectedStyles) {
      log(`  - ${s.id} (${s.name}) [${s.deviceType || opts.deviceType}]`);
    }
    return { dryRun: true, projectId, selectedStyles };
  }

  const client = new StitchMcpClient({
    apiKey,
    endpoint: opts.endpoint,
    fetchImpl,
    timeoutMs: opts.timeoutMs
  });

  if (opts.listTools) {
    const tools = await client.listTools();
    log(`Available Stitch MCP tools (${tools.length}):`);
    for (const t of tools) {
      log(`  - ${t.name}`);
    }
    return { tools };
  }

  if (opts.newProjectTitle || !projectId) {
    const title = opts.newProjectTitle || promptConfig.defaultProjectTitle || 'Context Islands 3.0 — Multi-Style Gallery';
    const created = await client.callTool('create_project', { title }, { timeoutMs: 30_000 });
    projectId = String(created.name || '').replace(/^projects\//, '');
    log(`Created Stitch project: ${projectId} (${title})`);
  }

  fs.mkdirSync(opts.outDir, { recursive: true });
  const manifest = loadExistingManifest(opts.outDir, projectId);
  manifest.projectId = projectId;

  if (opts.sync) {
    const res = await client.callTool('list_screens', { projectId }, { timeoutMs: 60_000 });
    const screens = extractScreensFromResult(res);
    log(`Syncing ${screens.length} screens from project ${projectId}...`);
    for (let idx = 0; idx < screens.length; idx += 1) {
      const sc = screens[idx];
      const itemId = sc.screenId ? `screen-${sc.screenId.slice(0, 8)}` : `screen-${idx + 1}`;
      const assets = await downloadScreenAssets(client, sc, itemId, opts.outDir);
      upsertManifestItem(manifest, {
        id: itemId,
        name: sc.title || itemId,
        category: 'synced',
        mood: 'Synced from Stitch project',
        screenId: sc.screenId,
        screenName: sc.name,
        ...assets
      });
      saveManifestAndGallery(opts.outDir, manifest);
    }
    log(`Gallery saved to ${path.join(opts.outDir, 'index.html')}`);
    return { projectId, manifest };
  }

  if (opts.variantsScreenId) {
    log(`Generating ${opts.variantCount} variants (${opts.creativeRange}) for screen ${opts.variantsScreenId}...`);
    const res = await client.callTool('generate_variants', {
      projectId,
      selectedScreenIds: [opts.variantsScreenId],
      prompt: opts.variantPrompt,
      deviceType: opts.deviceType,
      ...(opts.modelId ? { modelId: opts.modelId } : {}),
      variantOptions: {
        variantCount: opts.variantCount,
        creativeRange: opts.creativeRange
      }
    });
    const screens = extractScreensFromResult(res);
    for (let idx = 0; idx < screens.length; idx += 1) {
      const sc = screens[idx];
      const itemId = `variant-${opts.variantsScreenId.slice(0, 6)}-${idx + 1}`;
      const assets = await downloadScreenAssets(client, sc, itemId, opts.outDir);
      upsertManifestItem(manifest, {
        id: itemId,
        name: sc.title || `Variant #${idx + 1}`,
        category: 'variant',
        mood: `${opts.creativeRange} variant`,
        prompt: opts.variantPrompt,
        screenId: sc.screenId,
        screenName: sc.name,
        ...assets
      });
      saveManifestAndGallery(opts.outDir, manifest);
    }
    log(`Saved ${screens.length} variants to ${path.join(opts.outDir, 'index.html')}`);
    return { projectId, manifest };
  }

  for (const style of selectedStyles) {
    const existing = manifest.items.find((x) => x.id === style.id && x.screenshotFile);
    if (opts.resume && existing) {
      log(`[SKIP] ${style.id} already generated (${existing.screenshotFile})`);
      continue;
    }

    log(`[GEN] ${style.id} — ${style.name} ...`);
    const args = {
      projectId,
      prompt: style.prompt,
      deviceType: style.deviceType || opts.deviceType
    };
    if (opts.modelId) args.modelId = opts.modelId;

    const genResult = await client.callTool('generate_screen_from_text', args);
    const screens = extractScreensFromResult(genResult);
    const primary = screens[0];

    if (!primary) {
      log(`[WARN] No screen payload detected in response for ${style.id}; check Stitch project ${projectId}.`);
      continue;
    }

    const assets = await downloadScreenAssets(client, primary, style.id, opts.outDir);
    upsertManifestItem(manifest, {
      id: style.id,
      name: style.name,
      category: style.category || 'style',
      mood: style.mood || '',
      prompt: style.prompt,
      screenId: primary.screenId,
      screenName: primary.name,
      ...assets
    });
    saveManifestAndGallery(opts.outDir, manifest);
    log(`[OK] ${style.id} -> ${assets.screenshotFile || '(no png)'} / ${assets.htmlFile || '(no html)'}`);
  }

  log(`Done! Open ${path.join(opts.outDir, 'index.html')} in your browser to compare all styles.`);
  return { projectId, manifest };
}

function printHelp() {
  console.log(`
Context Islands 3.0 — Google Stitch Batch Generator (Zero-Dependency)

Usage:
  STITCH_API_KEY=<your-key> node tools/stitch_batch.js [options]

Options:
  --list-tools              List all tools exposed by Google Stitch remote MCP
  --only <id1,id2,...>      Generate specific styles from tools/stitch-prompts.json
  --all                     Generate all 12 curated styles
  --resume                  Skip styles that already have screenshots in manifest.json
  --project <id>            Target Stitch project ID (default from stitch-prompts.json)
  --new-project <title>     Create a brand-new Stitch project first
  --sync                    Download all existing screens from the target Stitch project
  --variants <screenId>     Generate style variants from an existing screen ID
  --count <1-5>             Number of variants (default: 4)
  --range <REFINE|EXPLORE|REIMAGINE>  Creative range for variants (default: REIMAGINE)
  --out <dir>               Output directory (default: docs/stitch-gallery)
  --dry-run                 Preview batch plan without calling Stitch API
  -h, --help                Show this help
`.trim());
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  const apiKey = opts.dryRun ? '' : resolveApiKey();
  await runBatch(opts, { apiKey });
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`[stitch_batch] Error: ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  escapeHtml,
  sanitizeId,
  loadDotEnvFile,
  resolveApiKey,
  parseArgs,
  parseMcpHttpBody,
  unwrapToolResult,
  extractScreensFromResult,
  extractDownloadedAsset,
  buildGalleryHtml,
  StitchMcpClient,
  runBatch
};
