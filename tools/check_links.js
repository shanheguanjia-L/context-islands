#!/usr/bin/env node
'use strict';

/**
 * 脈絡群島 3.1 自動死連結巡檢器（零外部依賴，Node 22+ 內建 fetch）
 *
 * 掃描全站所有外部開源連結（tracks.js、radar-feed.js、catalog.js、sources.json），
 * 區分：
 * - ok         (HTTP 200-399)
 * - bot-guarded(HTTP 401/403/405/429/999，多數為 Cloudflare / 防爬蟲但瀏覽器正常)
 * - broken     (HTTP 404/410 或連線失敗)
 */

const fs = require('node:fs');
const path = require('node:path');
const tracks = require('../src/data/tracks.js');
const radar = require('../src/data/radar-feed.js');
const catalog = require('../src/data/catalog.js');
const i18n = require('../src/i18n/index.js');

const ROOT = path.resolve(__dirname, '..');
const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.json');
const REPORT_PATH = path.join(ROOT, 'docs', 'link-health-report.json');

function collectAllUrls() {
  const entries = [];
  const seen = new Set();

  function add(url, origin) {
    if (!url || typeof url !== 'string' || !/^https:\/\//.test(url)) return;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({ url, origin });
  }

  for (const mod of tracks.ALL_MODULES || []) {
    for (const res of mod.openResources || []) {
      add(res.url, `module:${mod.id}`);
    }
  }

  for (const item of radar.RADAR_ITEMS || []) {
    add(item.url, `radar:${item.id}`);
  }

  for (const src of catalog.OFFICIAL_SOURCES || []) {
    add(src.url, `official:${src.id}`);
  }

  for (const tk of catalog.TICKETS || []) {
    for (const ref of (tk.blueprint && tk.blueprint.references) || []) {
      add(ref.url, `ticket:${tk.id}`);
    }
  }

  for (const lang of ['en', 'ja', 'zh-Hans']) {
    const locTracks = i18n.getLocalizedTracks(lang);
    for (const mod of locTracks.ALL_MODULES || []) {
      for (const res of mod.openResources || []) {
        add(res.url, `module:${mod.id}:${lang}`);
      }
    }
    const locCatalog = i18n.getLocalizedCatalog(lang);
    for (const src of locCatalog.OFFICIAL_SOURCES || []) {
      add(src.url, `official:${src.id}:${lang}`);
    }
    for (const tk of locCatalog.TICKETS || []) {
      for (const ref of (tk.blueprint && tk.blueprint.references) || []) {
        add(ref.url, `ticket:${tk.id}:${lang}`);
      }
    }
  }

  if (fs.existsSync(SOURCES_PATH)) {
    const cfg = JSON.parse(fs.readFileSync(SOURCES_PATH, 'utf8'));
    for (const s of cfg.sources || []) {
      if (s.url) add(s.url, `source:${s.id}`);
      if (s.fallbackUrl) add(s.fallbackUrl, `source-fallback:${s.id}`);
    }
  }

  return entries;
}

function classifyHttpStatus(statusCode) {
  if (statusCode >= 200 && statusCode < 400) return 'ok';
  if ([401, 403, 405, 429, 999].includes(statusCode)) return 'bot-guarded';
  if (statusCode === 404 || statusCode === 410) return 'broken';
  return 'warn';
}

function isSuspiciousRedirect(originalUrl, finalUrl) {
  if (!finalUrl || finalUrl === originalUrl) return false;
  try {
    const a = new URL(originalUrl);
    const b = new URL(finalUrl);
    // Flag locale downgrade (e.g., /ja -> /en) or non-root article path collapsing into /news/ or root /
    if (/^\/ja(\/|$)/.test(a.pathname) && /^\/en(\/|$)/.test(b.pathname)) return true;
    if (a.pathname.length > 1 && ((b.pathname === '/' && !b.search) || b.pathname === '/news/')) return true;
  } catch (_err) {
    return false;
  }
  return false;
}

async function probeUrl(url, timeoutMs = 8000) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (compatible; context-islands-link-checker/3.1)'
  };
  for (const method of ['HEAD', 'GET']) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { method, redirect: 'follow', headers, signal: controller.signal });
      clearTimeout(timer);
      let kind = classifyHttpStatus(res.status);
      if (method === 'HEAD' && (res.status === 405 || res.status === 403 || res.status === 404)) {
        continue;
      }
      const redirected = Boolean(res.url && res.url !== url);
      if (kind === 'ok' && isSuspiciousRedirect(url, res.url)) {
        kind = 'warn';
      }
      return { url, finalUrl: res.url || url, redirected, status: res.status, kind };
    } catch (err) {
      clearTimeout(timer);
      if (method === 'GET') {
        return { url, status: 0, kind: 'broken', error: err.message };
      }
    }
  }
  return { url, status: 0, kind: 'broken', error: 'unreachable' };
}

async function runCli() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const writeReport = args.has('--write-report');
  const strict = args.has('--strict');
  const urls = collectAllUrls();

  if (dryRun) {
    console.log(`[LINK-CHECK] --dry-run 模式：共收集 ${urls.length} 筆唯一外部連結，未發送網路請求。`);
    return;
  }

  const results = [];
  const concurrency = 6;
  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    const settled = await Promise.all(
      batch.map(async (entry) => ({
        origin: entry.origin,
        ...(await probeUrl(entry.url))
      }))
    );
    results.push(...settled);
  }

  const summary = {
    checkedAt: new Date().toISOString(),
    total: results.length,
    ok: results.filter((r) => r.kind === 'ok').length,
    botGuarded: results.filter((r) => r.kind === 'bot-guarded').length,
    warn: results.filter((r) => r.kind === 'warn').length,
    broken: results.filter((r) => r.kind === 'broken').length,
    brokenItems: results.filter((r) => r.kind === 'broken')
  };

  console.log(
    `[LINK-CHECK] 共巡檢 ${summary.total} 筆連結：正常 ${summary.ok} / 防爬蟲保護 ${summary.botGuarded} / 警示 ${summary.warn} / 疑似失效 ${summary.broken}`
  );
  for (const b of summary.brokenItems) {
    console.warn(`  [BROKEN] (${b.origin}) HTTP ${b.status} ${b.url}${b.error ? ` — ${b.error}` : ''}`);
  }

  if (writeReport) {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    console.log(`[LINK-CHECK] 已輸出健康報表至 ${REPORT_PATH}`);
  }

  if (strict && (summary.broken > 0 || summary.warn > 0)) {
    throw new Error(`連結巡檢未通過：broken=${summary.broken}, warn=${summary.warn}`);
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(`[LINK-CHECK ERROR] ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  collectAllUrls,
  classifyHttpStatus,
  isSuspiciousRedirect
};
