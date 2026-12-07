'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const stitchBatch = require('../tools/stitch_batch.js');

const PROMPTS_PATH = path.resolve(__dirname, '..', 'tools', 'stitch-prompts.json');

test('stitch-prompts.json 包含 12 套唯一且完整的風格提示詞', () => {
  const cfg = JSON.parse(fs.readFileSync(PROMPTS_PATH, 'utf8'));
  assert.ok(Array.isArray(cfg.styles));
  assert.equal(cfg.styles.length, 12);

  const ids = new Set();
  for (const s of cfg.styles) {
    assert.ok(s.id && !ids.has(s.id), `Duplicate or missing style id: ${s.id}`);
    ids.add(s.id);
    assert.ok(s.name && s.name.length >= 3);
    assert.ok(s.prompt && s.prompt.length >= 80, `Prompt too short for ${s.id}`);
    assert.ok(['DESKTOP', 'MOBILE', 'TABLET', 'AGNOSTIC'].includes(s.deviceType));
  }
});

test('parseArgs 可正確解析所有批次參數與旗標', () => {
  const opts = stitchBatch.parseArgs([
    '--project', 'projects/7502807902658257613',
    '--only', 'sunny-archipelago,warm-paper-study',
    '--resume',
    '--dry-run',
    '--count', '5',
    '--range', 'explore'
  ]);
  assert.equal(opts.projectId, '7502807902658257613');
  assert.deepEqual(opts.only, ['sunny-archipelago', 'warm-paper-study']);
  assert.equal(opts.resume, true);
  assert.equal(opts.dryRun, true);
  assert.equal(opts.variantCount, 5);
  assert.equal(opts.creativeRange, 'EXPLORE');
});

test('parseMcpHttpBody 可同時解析標準 JSON 與 SSE 事件串流回應', () => {
  const jsonObj = stitchBatch.parseMcpHttpBody(
    'application/json',
    JSON.stringify({ jsonrpc: '2.0', id: 2, result: { tools: [{ name: 'generate_screen_from_text' }] } }),
    2
  );
  assert.equal(jsonObj.result.tools[0].name, 'generate_screen_from_text');

  const sseRaw = [
    'event: message',
    'data: {"jsonrpc":"2.0","method":"notifications/progress","params":{"progress":1}}',
    '',
    'event: message',
    'data: {"jsonrpc":"2.0","id":7,"result":{"content":[{"type":"text","text":"{\\"ok\\":true}"}]}}',
    ''
  ].join('\n');
  const sseObj = stitchBatch.parseMcpHttpBody('text/event-stream', sseRaw, 7);
  assert.equal(sseObj.id, 7);
  assert.deepEqual(stitchBatch.unwrapToolResult(sseObj.result), { ok: true });
});

test('buildGalleryHtml 會安全轉義文字並嵌入截圖與 HTML 連結', () => {
  const html = stitchBatch.buildGalleryHtml({
    projectId: '7502807902658257613',
    updatedAt: '2026-12-07T23:30:00Z',
    items: [
      {
        id: 'sunny-archipelago',
        name: '陽光群島 <script>alert(1)</script>',
        category: 'bright',
        mood: '明快海島',
        prompt: 'Design <b>joyful</b> island',
        screenId: 'abc123',
        screenshotFile: 'sunny-archipelago.png',
        htmlFile: 'sunny-archipelago.html'
      }
    ]
  });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('src="sunny-archipelago.png"'));
  assert.ok(html.includes('href="sunny-archipelago.html"'));
});

test('runBatch 透過模擬遠端 Stitch MCP 完成生成、下載圖片與 HTML 並產出離線比稿畫廊', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'stitch-batch-test-'));
  const calls = [];
  const fakePngBase64 = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).toString('base64');

  const mockFetch = async (_url, init) => {
    const req = JSON.parse(init.body);
    calls.push({ method: req.method, tool: req.params && req.params.name, apiKey: init.headers['X-Goog-Api-Key'] });

    if (req.method === 'initialize') {
      return {
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'application/json'], ['mcp-session-id', 'sess-99']]),
        text: async () => JSON.stringify({ jsonrpc: '2.0', id: req.id, result: { protocolVersion: '2025-03-26' } })
      };
    }
    if (req.method === 'notifications/initialized') {
      return { ok: true, status: 202, headers: new Map(), text: async () => '' };
    }
    if (req.method === 'tools/call' && req.params.name === 'generate_screen_from_text') {
      return {
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'application/json']]),
        text: async () => JSON.stringify({
          jsonrpc: '2.0',
          id: req.id,
          result: {
            content: [{
              type: 'text',
              text: JSON.stringify({
                output_components: [{
                  design: {
                    screens: [{
                      name: 'projects/7502807902658257613/screens/scr_sunny_01',
                      title: 'Sunny Archipelago Hub',
                      screenshot: { name: 'projects/7502807902658257613/files/file_png_01' },
                      html_code: { name: 'projects/7502807902658257613/files/file_html_01' }
                    }]
                  }
                }]
              })
            }]
          }
        })
      };
    }
    if (req.method === 'tools/call' && req.params.name === 'download_file') {
      const isPng = req.params.arguments.name.includes('png');
      const payload = isPng
        ? { image: fakePngBase64, image_metadata: { mime_type: 'image/png' } }
        : { html: '<!doctype html><html><body><h1>Sunny Island</h1></body></html>' };
      return {
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'application/json']]),
        text: async () => JSON.stringify({
          jsonrpc: '2.0',
          id: req.id,
          result: { content: [{ type: 'text', text: JSON.stringify(payload) }] }
        })
      };
    }
    throw new Error(`Unexpected mock call: ${req.method}`);
  };

  try {
    const opts = stitchBatch.parseArgs([
      '--only', 'sunny-archipelago',
      '--out', tmpDir,
      '--project', '7502807902658257613'
    ]);
    const res = await stitchBatch.runBatch(opts, {
      apiKey: 'test-key-xyz',
      fetchImpl: mockFetch,
      log: () => {}
    });

    assert.equal(res.projectId, '7502807902658257613');
    assert.equal(res.manifest.items.length, 1);
    assert.ok(fs.existsSync(path.join(tmpDir, 'sunny-archipelago.png')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'sunny-archipelago.html')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'manifest.json')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'index.html')));
    assert.ok(calls.some((c) => c.tool === 'generate_screen_from_text' && c.apiKey === 'test-key-xyz'));

    // Test --resume skips already-generated style
    const beforeCount = calls.length;
    const resumeOpts = stitchBatch.parseArgs([
      '--only', 'sunny-archipelago',
      '--out', tmpDir,
      '--project', '7502807902658257613',
      '--resume'
    ]);
    await stitchBatch.runBatch(resumeOpts, {
      apiKey: 'test-key-xyz',
      fetchImpl: mockFetch,
      log: () => {}
    });
    assert.equal(calls.length, beforeCount);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
