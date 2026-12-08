'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SCRIPT = path.join(ROOT, 'tools', 'auto_evolve.js');
const GUARD = path.join(__dirname, 'helpers', 'no-net-no-write.js');
const RADAR = path.join(ROOT, 'src', 'data', 'radar-feed.js');
const { parseCliArgs } = require('../tools/auto_evolve.js');

function hashRadar() {
  return crypto.createHash('sha256').update(fs.readFileSync(RADAR)).digest('hex');
}

function runGuarded(args) {
  return spawnSync(process.execPath, ['--require', GUARD, SCRIPT, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, GEMINI_API_KEY: '' },
    timeout: 20000
  });
}

test('parseCliArgs：認得的旗標正確解析，不認得的列入 unknown', () => {
  assert.deepEqual(parseCliArgs([]), { dryRun: false, offline: false, help: false, unknown: [] });
  assert.deepEqual(parseCliArgs(['--dry-run', '--offline']).unknown, []);
  assert.equal(parseCliArgs(['-h']).help, true);
  assert.deepEqual(parseCliArgs(['--dryrun', 'foo', '--dry-run']).unknown, ['--dryrun', 'foo']);
});

test('防護前置載入本身有效：一碰 fetch 就以 99 結束', () => {
  const r = spawnSync(process.execPath, ['--require', GUARD, '-e', 'fetch("https://example.com")'], { encoding: 'utf8' });
  assert.equal(r.status, 99);
  assert.match(r.stderr, /GUARD_VIOLATION fetch/);
});

for (const args of [['--bogus'], ['--dry-run', '--typo'], ['--dryrun'], ['extra-positional']]) {
  test(`未知參數 ${args.join(' ')}：非 0 結束、不連網、不寫檔`, () => {
    const before = hashRadar();
    const r = runGuarded(args);
    assert.equal(r.status, 2, `結束碼應為 2，實際 ${r.status}；stderr=${r.stderr}`);
    assert.doesNotMatch(r.stderr, /GUARD_VIOLATION/);
    assert.match(r.stderr, /不認得的參數/);
    assert.equal(hashRadar(), before);
  });
}

for (const flag of ['--help', '-h']) {
  test(`${flag}：只印用法、結束碼 0、不連網、不寫檔`, () => {
    const before = hashRadar();
    const r = runGuarded([flag]);
    assert.equal(r.status, 0, `stderr=${r.stderr}`);
    assert.doesNotMatch(r.stderr, /GUARD_VIOLATION/);
    assert.match(r.stdout, /用法：node tools\/auto_evolve\.js/);
    assert.doesNotMatch(r.stdout, /AUTO-EVOLVE\]/);
    assert.equal(hashRadar(), before);
  });
}

test('--help 搭配未知參數時以報錯為優先（不印成功用法、非 0）', () => {
  const r = runGuarded(['--help', '--bogus']);
  assert.equal(r.status, 2);
  assert.doesNotMatch(r.stderr, /GUARD_VIOLATION/);
});
