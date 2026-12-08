'use strict';
// 分享預覽（Open Graph／X 卡片）：標籤齊全、文字跟 <title>／description 一致、圖檔存在且是 1200×630 PNG。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const head = html.slice(0, html.indexOf('</head>'));
const SITE = 'https://shanheguanjia-l.github.io/context-islands/';

function meta(attr, key) {
  const m = head.match(new RegExp(`<meta ${attr}="${key.replace(/[.:]/g, '\\$&')}" content="([^"]*)">`));
  return m ? m[1] : null;
}

test('分享預覽標籤齊全，文字跟 title／description 一致', () => {
  const title = head.match(/<title>([^<]+)<\/title>/)[1];
  const desc = meta('name', 'description');
  assert.equal(meta('property', 'og:title'), title);
  assert.equal(meta('property', 'og:description'), desc);
  assert.equal(meta('name', 'twitter:title'), title);
  assert.equal(meta('name', 'twitter:description'), desc);
  assert.equal(meta('property', 'og:url'), SITE);
  assert.equal(meta('property', 'og:image'), SITE + 'assets/og-image.png');
  assert.equal(meta('name', 'twitter:image'), SITE + 'assets/og-image.png');
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
});

test('assets/og-image.png 是 1200×630 的 PNG，大小合理（< 1 MB）', () => {
  const file = path.join(ROOT, 'assets', 'og-image.png');
  const buf = fs.readFileSync(file);
  assert.deepEqual([...buf.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
  assert.ok(buf.length < 1024 * 1024, `圖檔 ${buf.length} bytes 太大`);
  assert.equal(meta('property', 'og:image:width'), '1200');
  assert.equal(meta('property', 'og:image:height'), '630');
});
