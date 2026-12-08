'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const autoPublish = require('../tools/auto_publish.js');

test('parseArgs 預設為只讀驗證預覽，傳入 --commit 才啟用本機提交，且拒絕 --push', () => {
  const defaultOpts = autoPublish.parseArgs([]);
  assert.equal(defaultOpts.dryRun, true);
  assert.equal(defaultOpts.commit, false);

  const commitOpts = autoPublish.parseArgs([
    '--commit',
    '--skip-links',
    '--skip-zh-hans',
    '-m',
    '更新課綱出處與驗證測試'
  ]);
  assert.deepEqual(commitOpts, {
    dryRun: false,
    commit: true,
    skipLinks: true,
    skipZhHans: true,
    writeLinkReport: false,
    message: '更新課綱出處與驗證測試'
  });

  const eqOpts = autoPublish.parseArgs(['--message=修正介面樣式']);
  assert.equal(eqOpts.message, '修正介面樣式');
  assert.equal(eqOpts.commit, false);

  assert.throws(() => autoPublish.parseArgs(['--push']), /停用自動 git push/);
});

test('detectForbiddenFiles 會攔截 .env、私鑰、憑證檔與 .evolve 本機設定', () => {
  const hits = autoPublish.detectForbiddenFiles([
    'README.md',
    '.env',
    'config/.env.production',
    '.evolve/local.json',
    'secrets/sa-key.json',
    'keys/deploy.pem',
    'src/data/tracks.js'
  ]);
  const blocked = hits.map((h) => h.path).sort();
  assert.deepEqual(blocked, ['.env', '.evolve/local.json', 'config/.env.production', 'keys/deploy.pem', 'secrets/sa-key.json']);
});

test('scanTextForSecrets 會偵測真實格式 API Key 與私鑰，並放行一般程式碼與安全範例', () => {
  const fakeGoogleKey = 'AIza' + 'SyD1234567890abcdefghijklmnopqrstuv';
  const fakeGhPat = 'ghp_' + '1234567890abcdefghijklmnopqrstuvwxyz';
  const fakePem = '-----BEGIN ' + 'PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----';

  assert.equal(autoPublish.scanTextForSecrets(`const k = "${fakeGoogleKey}";`, 'a.js').length, 1);
  assert.equal(autoPublish.scanTextForSecrets(`token=${fakeGhPat}`, 'b.txt').length, 1);
  assert.equal(autoPublish.scanTextForSecrets(fakePem, 'c.txt').length, 1);
  assert.equal(autoPublish.scanTextForSecrets('const example = "https://collect.attacker.example";', 'safe.js').length, 0);
});

test('parsePorcelainStatus 與 buildAutoCommitMessage 可依變動範圍產生繁體中文提交訊息', () => {
  const parsed = autoPublish.parsePorcelainStatus(
    ' M src/data/radar-feed.js\n M src/i18n/v3-en-cs.js\n?? SOURCES.md\n D old.txt\n'
  );
  assert.equal(parsed.length, 4);
  assert.equal(parsed[3].deleted, true);

  const msg = autoPublish.buildAutoCommitMessage(parsed, new Date('2026-12-08T00:00:00Z'));
  assert.equal(msg, '更新課綱資料、多語系、文件、倉庫設定（共 4 個檔案，2026-12-08）');
});

function makeFakeRunner(statusOut = ' M README.md\n?? docs/new-note.md\n') {
  const calls = [];
  const run = (cmd, args) => {
    calls.push([cmd, ...args]);
    if (cmd === 'git' && args[0] === 'rev-parse') return 'feature-branch\n';
    if (cmd === 'git' && args[0] === 'status') return statusOut;
    if (cmd === 'git' && args[0] === 'diff') return ' README.md | 2 +-\n 1 file changed\n';
    return '';
  };
  return { run, calls };
}

const isPush = (c) => c[0] === 'git' && c.includes('push');
const isCommit = (c) => c[0] === 'git' && (c[1] === 'commit' || c[1] === 'add');
const isGh = (c) => c[0] === 'gh';

test('runCli 沒有旗標時只準備：跑測試閘門、印摘要與手動指令，不呼叫 git commit／push／gh', () => {
  const { run, calls } = makeFakeRunner();
  const logs = [];
  autoPublish.runCli(['--skip-links', '--skip-zh-hans'], { run, log: (m) => logs.push(String(m)) });

  assert.ok(calls.some((c) => c[0] === process.execPath && c[1] === '--test'), '應執行 node --test 閘門');
  assert.ok(calls.some((c) => c[0] === 'git' && c[1] === 'diff' && c.includes('--stat')), '應印 diff --stat 摘要');
  assert.equal(calls.filter(isCommit).length, 0);
  assert.equal(calls.filter(isPush).length, 0);
  assert.equal(calls.filter(isGh).length, 0);

  const out = logs.join('\n');
  assert.match(out, /倉庫擁有者同意後/);
  assert.match(out, /git commit -m "/);
  assert.match(out, /git push origin HEAD:feature-branch/);
});

test('runCli 傳 --commit 只建本機 commit，仍不呼叫 git push 或 gh', () => {
  const { run, calls } = makeFakeRunner();
  autoPublish.runCli(['--commit', '--skip-links', '--skip-zh-hans', '-m', '測試訊息'], { run, log: () => {} });
  assert.ok(calls.some((c) => c[0] === 'git' && c[1] === 'commit'));
  assert.equal(calls.filter(isPush).length, 0);
  assert.equal(calls.filter(isGh).length, 0);
});

test('任何情況都不會執行 gh（含 gh auth switch）或 git push', () => {
  assert.throws(() => autoPublish.assertAllowedCommand('gh', ['auth', 'switch', '--user', 'example-user']), /gh/);
  assert.throws(() => autoPublish.assertAllowedCommand('/usr/local/bin/gh', ['auth', 'status']), /gh/);
  assert.throws(() => autoPublish.assertAllowedCommand('git', ['push', 'origin', 'HEAD:main']), /git push/);
  assert.doesNotThrow(() => autoPublish.assertAllowedCommand('git', ['status', '--short']));
  assert.throws(() => autoPublish.runCli(['--push']), /停用自動 git push/);

  const fs = require('node:fs');
  const path = require('node:path');
  const src = fs.readFileSync(path.join(__dirname, '..', 'tools', 'auto_publish.js'), 'utf8');
  assert.doesNotMatch(src, /run(?:Cmd)?\(\s*'gh'/, '原始碼不得呼叫 gh');
  assert.doesNotMatch(src, /\[\s*'push'/, '原始碼不得組出 git push 參數');
});
