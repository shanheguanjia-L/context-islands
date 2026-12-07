#!/usr/bin/env node
'use strict';

/**
 * 脈絡群島 3.0 — 本機發布前安全閘門與驗證工具（零外部依賴，Node 22+）
 *
 * 設計規範：
 * - 嚴格遵守工作區規定：**絕不自動執行 git push，也絕不切換 gh 預設登入帳號**（推送一律由倉庫擁有者人工決定）。
 * - 預設僅執行完整本機驗證與預覽（等同 --dry-run）；若明確傳入 --commit，才會在本機建立 commit（仍不推送）。
 *
 * 執行順序（任一閘門失敗即立即中止）：
 * 1. 若有繁中資料變動且偵測到 OpenCC，自動重編簡體中文覆蓋檔（可用 --skip-zh-hans 略過）
 * 2. 強制通過全站單元測試（node --test tests/*.test.js）
 * 3. 巡檢外部連結健康（node tools/check_links.js --strict，可用 --skip-links 略過）
 * 4. 掃描待提交檔案清單與文字內容，攔截 .env / 私鑰 / API Token 等敏感資訊
 * 5. 預覽建議的繁體中文 commit 訊息；僅在傳入 --commit 時寫入本機 git commit
 *
 * 用法：
 *   node tools/auto_publish.js                        # 僅跑全套本機驗證閘門與預覽（不寫入 git、不推送）
 *   node tools/auto_publish.js --dry-run              # 同上，僅驗證與預覽
 *   node tools/auto_publish.js --commit -m "修正..."   # 閘門全過後僅建立本機 commit（不執行 push）
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');

const FORBIDDEN_PATH_PATTERNS = [
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)\.evolve\//i,
  /(^|\/)\.claude\//i,
  /(^|\/)node_modules\//i,
  /sa-key.*\.json$/i,
  /credentials.*\.json$/i,
  /\.(pem|key|p12|pfx)$/i,
  /(^|\/)id_(rsa|ed25519)(\.pub)?$/i
];

const SECRET_CONTENT_PATTERNS = [
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{30,}\b/ },
  { name: 'GitHub Classic PAT', regex: /\bghp_[0-9A-Za-z]{30,}\b/ },
  { name: 'GitHub Fine-Grained PAT', regex: /\bgithub_pat_[0-9A-Za-z_]{30,}\b/ },
  { name: 'OpenAI/Anthropic Secret Key', regex: /\bsk-(?:proj-|ant-)?[0-9A-Za-z_-]{24,}\b/ },
  { name: 'PEM Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Google Stitch/OAuth Key', regex: /\bAQ\.Ab8[0-9A-Za-z_-]{20,}\b/ }
];

const BINARY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.zip', '.woff', '.woff2']);

function parseArgs(argv) {
  const opts = {
    dryRun: true,
    commit: false,
    skipLinks: false,
    skipZhHans: false,
    writeLinkReport: false,
    message: ''
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run' || a === '--no-push') {
      opts.dryRun = true;
      opts.commit = false;
    } else if (a === '--commit') {
      opts.commit = true;
      opts.dryRun = false;
    } else if (a === '--push') {
      throw new Error('依工作區規範，本工具已停用自動 git push 與 gh 帳號切換；請於本機驗證後自行決定是否推送。');
    } else if (a === '--skip-links') {
      opts.skipLinks = true;
    } else if (a === '--skip-zh-hans') {
      opts.skipZhHans = true;
    } else if (a === '--write-link-report') {
      opts.writeLinkReport = true;
    } else if ((a === '-m' || a === '--message') && argv[i + 1]) {
      opts.message = argv[++i];
    } else if (a.startsWith('--message=')) {
      opts.message = a.slice('--message='.length);
    }
  }
  return opts;
}

function parsePorcelainStatus(stdout) {
  const files = [];
  for (const rawLine of String(stdout || '').split('\n')) {
    if (!rawLine || rawLine.length < 4) continue;
    const status = rawLine.slice(0, 2);
    let filePath = rawLine.slice(3).trim();
    if (filePath.includes(' -> ')) {
      filePath = filePath.split(' -> ').pop().trim();
    }
    if (filePath.startsWith('"') && filePath.endsWith('"')) {
      filePath = filePath.slice(1, -1);
    }
    files.push({ status, path: filePath, deleted: status.includes('D') });
  }
  return files;
}

function detectForbiddenFiles(filePaths) {
  const hits = [];
  for (const fp of filePaths) {
    for (const pattern of FORBIDDEN_PATH_PATTERNS) {
      if (pattern.test(fp)) {
        hits.push({ path: fp, reason: `Matched forbidden pattern ${pattern}` });
        break;
      }
    }
  }
  return hits;
}

function scanTextForSecrets(text, filePath = '') {
  const findings = [];
  const content = String(text || '');
  for (const rule of SECRET_CONTENT_PATTERNS) {
    if (rule.regex.test(content)) {
      findings.push({ path: filePath, rule: rule.name });
    }
  }
  return findings;
}

function buildAutoCommitMessage(files, now = new Date()) {
  const scopes = new Set();
  for (const f of files) {
    const p = typeof f === 'string' ? f : f.path;
    if (p === 'SOURCES.md' || p.startsWith('README') || p.startsWith('docs/')) scopes.add('文件');
    else if (p.startsWith('src/data/')) scopes.add('課綱資料');
    else if (p.startsWith('src/i18n/')) scopes.add('多語系');
    else if (p.startsWith('src/engine/') || p.startsWith('src/ui/') || p.startsWith('styles/') || p === 'index.html') scopes.add('前端介面');
    else if (p.startsWith('tools/') || p.startsWith('.github/')) scopes.add('工具腳本');
    else if (p.startsWith('tests/')) scopes.add('測試');
    else scopes.add('倉庫設定');
  }
  const ordered = ['課綱資料', '前端介面', '多語系', '工具腳本', '文件', '測試', '倉庫設定'].filter((s) => scopes.has(s));
  const dateStr = now.toISOString().slice(0, 10);
  const scopeLabel = ordered.length > 0 ? ordered.join('、') : '倉庫設定';
  return `更新${scopeLabel}（共 ${files.length} 個檔案，${dateStr}）`;
}

function runCmd(cmd, args, cwd = ROOT, inherit = false) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe']
  });
}

function findOpenCcPython() {
  const candidates = [];
  if (process.env.OPENCC_PYTHON) candidates.push(process.env.OPENCC_PYTHON);
  const localCfgPath = path.join(ROOT, '.evolve', 'local.json');
  if (fs.existsSync(localCfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(localCfgPath, 'utf8'));
      if (cfg && cfg.opencc_python) candidates.push(cfg.opencc_python);
    } catch (_err) {
      // ignore invalid local.json
    }
  }
  candidates.push('python3');

  for (const bin of candidates) {
    try {
      runCmd(bin, ['-c', 'import opencc']);
      return bin;
    } catch (_err) {
      // try next candidate
    }
  }
  return null;
}

function scanChangedFilesForSecrets(entries) {
  const forbidden = detectForbiddenFiles(entries.map((e) => e.path));
  const secretHits = [];

  for (const entry of entries) {
    if (entry.deleted) continue;
    const abs = path.join(ROOT, entry.path);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) continue;
    const ext = path.extname(entry.path).toLowerCase();
    if (BINARY_EXTS.has(ext) || stat.size > 2 * 1024 * 1024) continue;
    if (entry.path === 'tools/auto_publish.js' || entry.path === 'tests/auto-publish.test.js') continue;
    const text = fs.readFileSync(abs, 'utf8');
    secretHits.push(...scanTextForSecrets(text, entry.path));
  }

  return { forbidden, secretHits };
}

function runCli() {
  const opts = parseArgs(process.argv.slice(2));
  const branch = runCmd('git', ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  const initialStatus = parsePorcelainStatus(runCmd('git', ['status', '--porcelain', '-uall']));

  // Gate 1: Rebuild zh-Hans overlay packs if zh-Hant data files changed
  const zhDataTouched = initialStatus.some((e) =>
    /^src\/data\/(tracks|radar-feed|primers|catalog|schema|sector\d)/.test(e.path)
  );
  if (!opts.skipZhHans && zhDataTouched) {
    const py = findOpenCcPython();
    if (py) {
      console.log(`[PREFLIGHT] 偵測到繁中資料變動，重編簡中語系檔 (${py})...`);
      runCmd(py, ['tools/build_zh_hans.py'], ROOT, true);
    } else {
      console.warn('[PREFLIGHT] 找不到 OpenCC Python 環境，略過簡中重編。');
    }
  }

  // Gate 2: Run 100% unit test suite
  console.log('[PREFLIGHT] 執行全站單元測試閘門...');
  const testFiles = fs
    .readdirSync(path.join(ROOT, 'tests'))
    .filter((f) => f.endsWith('.test.js'))
    .sort()
    .map((f) => path.join('tests', f));
  runCmd(process.execPath, ['--test', ...testFiles], ROOT, true);

  // Gate 3: Audit external links (strict exit on broken/warn; does not dirty report unless --write-link-report)
  if (!opts.skipLinks) {
    console.log('[PREFLIGHT] 執行 4 語系外部連結健康巡檢...');
    const linkArgs = ['tools/check_links.js', '--strict'];
    if (opts.writeLinkReport) linkArgs.push('--write-report');
    runCmd(process.execPath, linkArgs, ROOT, true);
  }

  const finalEntries = parsePorcelainStatus(runCmd('git', ['status', '--porcelain', '-uall']));
  if (finalEntries.length === 0) {
    console.log('[PREFLIGHT] 所有測試與檢查皆通過，目前工作區無未提交變更。');
    return;
  }

  // Gate 4: Secret & forbidden file scan
  console.log(`[PREFLIGHT] 執行敏感檔名與密鑰掃描（共 ${finalEntries.length} 檔）...`);
  const { forbidden, secretHits } = scanChangedFilesForSecrets(finalEntries);
  if (forbidden.length > 0) {
    throw new Error(`偵測到禁止提交的敏感檔案：\n${forbidden.map((x) => `  - ${x.path}: ${x.reason}`).join('\n')}`);
  }
  if (secretHits.length > 0) {
    throw new Error(`偵測到疑似密鑰內容：\n${secretHits.map((x) => `  - ${x.path}: ${x.rule}`).join('\n')}`);
  }

  const commitMsg = opts.message.trim() || buildAutoCommitMessage(finalEntries);

  console.log(`[PREFLIGHT] 當前分支：${branch}`);
  console.log(`[PREFLIGHT] 建議 Commit 訊息：${commitMsg}`);

  if (!opts.commit || opts.dryRun) {
    console.log('[PREFLIGHT] 預覽完成：所有安全閘門皆通過（未執行 git commit，亦不會自動 push）。');
    return;
  }

  runCmd('git', ['add', '-A'], ROOT, true);
  runCmd('git', ['commit', '-m', commitMsg], ROOT, true);
  console.log('[PREFLIGHT] 已完成本機 commit（依規範不自動執行 git push，請於確認後自行決定是否推送）。');
}

if (require.main === module) {
  try {
    runCli();
  } catch (err) {
    console.error(`[PREFLIGHT ABORTED] ${err.message}`);
    process.exit(1);
  }
}

module.exports = {
  parseArgs,
  parsePorcelainStatus,
  detectForbiddenFiles,
  scanTextForSecrets,
  buildAutoCommitMessage
};
