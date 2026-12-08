'use strict';
// 測試用前置載入：任何連網或寫檔企圖都立刻以結束碼 99 中止，並在 stderr 留下 GUARD_VIOLATION。
// 用法：node --require tests/helpers/no-net-no-write.js tools/auto_evolve.js <參數>
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');

function violation(what) {
  return function () {
    process.stderr.write(`GUARD_VIOLATION ${what}\n`);
    process.exit(99);
  };
}

globalThis.fetch = violation('fetch');
for (const name of ['writeFile', 'writeFileSync', 'appendFile', 'appendFileSync', 'createWriteStream',
  'mkdir', 'mkdirSync', 'rename', 'renameSync', 'unlink', 'unlinkSync', 'rm', 'rmSync', 'copyFile', 'copyFileSync']) {
  fs[name] = violation(`fs.${name}`);
}
for (const name of ['writeFile', 'appendFile', 'mkdir', 'rename', 'unlink', 'rm', 'copyFile', 'open']) {
  fs.promises[name] = violation(`fs.promises.${name}`);
}
http.request = http.get = violation('http.request');
https.request = https.get = violation('https.request');
net.connect = net.createConnection = violation('net.connect');
