#!/usr/bin/env node
'use strict';

/**
 * 脈絡群島 3.0 AI 前沿雷達掃描腳本（零外部依賴，Node 22+ 內建 fetch）
 *
 * 執行方式：只在手動執行時跑，沒有排程。.github/workflows/auto-evolve.yml 只能手動觸發，
 * 而且只跑 --dry-run（唯讀掃描、不寫回）；不加 --dry-run 在本機跑時才會寫回 radar-feed.js，
 * 要由維護者自己檢查後再提交。
 *
 * 職責：
 * 1. 讀取 src/data/sources.json 的精選開源 AI 來源（Anthropic / MCP / Google Gemini / OpenAI / Hugging Face / OSS）
 * 2. 傳統資工底層（cs-core）已固化不更動；僅針對生成式 AI 前沿（radar-feed.js）自動巡檢與增量更新
 * 3. 自動分類至 Prompt / Context / Harness / MCP / Skill / Agent / Models / ML-DL 並附上時間戳與第一性原理視角
 * 4. 若環境變數設定 GEMINI_API_KEY，可選擇性自動將英文動態精煉成繁體中文白話摘要（未設定時也能完整運作）
 * 5. 寫回 src/data/radar-feed.js 前強制通過 validateRadarItem 體檢，確保絕不破壞線上網站
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const radarMod = require('../src/data/radar-feed.js');

const ROOT = path.resolve(__dirname, '..');
const SOURCES_PATH = path.join(ROOT, 'src', 'data', 'sources.json');
const RADAR_PATH = path.join(ROOT, 'src', 'data', 'radar-feed.js');

const TOPIC_MAP = {
  prompt: {
    label: 'Prompt Engineering',
    enLabel: 'Prompt Engineering',
    moduleId: 'AI-002',
    hint: '回到第一性原理：把模糊期待寫成具體目標、範例與邊界約束。',
    enHint: 'First principle: turn vague wishes into concrete goals, examples, and boundary constraints.'
  },
  context: {
    label: 'Context Engineering',
    enLabel: 'Context Engineering',
    moduleId: 'AI-003',
    hint: '高訊噪比的小脈絡，永遠比塞滿歷史雜訊的超大視窗更準確。',
    enHint: 'A small, high signal-to-noise context always beats a giant window stuffed with noise.'
  },
  harness: {
    label: 'Harness & 驗證工程',
    enLabel: 'Harness & Verification Engineering',
    moduleId: 'AI-004',
    hint: '別靠口頭祈禱 AI 不犯錯，用自動化測試與沙盒鎖住品質下限。',
    enHint: 'Never rely on verbal wishes alone—lock down quality floors with automated tests and sandboxes.'
  },
  mcp: {
    label: 'MCP 工具協定',
    enLabel: 'MCP Tool Protocol',
    moduleId: 'AI-005',
    hint: '標準協定讓 AI 接上外部工具，開啟能力前先鎖住最小權限。',
    enHint: 'Standard protocols connect AI to external tools—enforce least-privilege access before enabling writes.'
  },
  skill: {
    label: 'Skills 技能封裝',
    enLabel: 'Skill Packaging',
    moduleId: 'AI-006',
    hint: '把重複做超過 3 次的好做法封裝成 Skill，讓經驗產生複利。',
    enHint: 'Package any workflow repeated more than three times into a standalone Skill for compounding leverage.'
  },
  agent: {
    label: 'AI Agents & 多代理',
    enLabel: 'AI Agents & Multi-Agent Systems',
    moduleId: 'AI-007',
    hint: 'Agent = 大腦＋脈絡＋工具＋技能＋護欄；先唯讀試跑再自動化。',
    enHint: 'Agent = reasoning + context + tools + skills + guardrails; dry-run read-only before automating.'
  },
  models: {
    label: '前沿模型迭代',
    enLabel: 'Frontier Model Evolution',
    moduleId: 'AI-001',
    hint: '模型越強，越要把精力放在問題拆解、架構直覺與真實生活應用。',
    enHint: 'As models advance, invest your energy in problem decomposition, architectural intuition, and verification.'
  },
  'ml-dl': {
    label: 'ML / DL 與開源權重',
    enLabel: 'ML / DL & Open Weights',
    moduleId: 'AI-001',
    hint: '看懂向量、梯度下降與 Attention，就不怕新名詞層出不窮。',
    enHint: 'Master vectors, gradient descent, and Attention once so new buzzwords never overwhelm you.'
  }
};

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function toIsoDate(raw) {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function classifyTopic(text, fallbackTopic) {
  const hay = String(text || '').toLowerCase();
  if (/\bmcp\b|model context protocol/.test(hay)) return 'mcp';
  if (/\bskill|skills\.md|workflow/.test(hay)) return 'skill';
  if (/\bharness|guardrail|eval|verification|sandbox|benchmark/.test(hay)) return 'harness';
  if (/\bcontext\b|compaction|memory|\brag\b|retrieval/.test(hay)) return 'context';
  if (/\bprompt/.test(hay)) return 'prompt';
  if (/\bagent|agentic|subagent|multi-agent/.test(hay)) return 'agent';
  if (/\bgemini|claude|opus|gpt|sonnet|reasoning model|release\b/.test(hay)) return 'models';
  if (/\btransformer|diffusion|lora|fine-tun|open weight|hugging/.test(hay)) return 'ml-dl';
  return TOPIC_MAP[fallbackTopic] ? fallbackTopic : 'agent';
}

function parseFeedItems(xmlText, source) {
  const items = [];
  const raw = String(xmlText || '');

  // RSS <item> blocks
  const rssMatches = raw.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of rssMatches) {
    const title = decodeXmlEntities((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const link = decodeXmlEntities((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = decodeXmlEntities((block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const desc = decodeXmlEntities(
      (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || ''
    );
    if (title && /^https:\/\//.test(link)) {
      items.push({ title, url: link, publishedAt: toIsoDate(pubDate), rawSummary: desc, source });
    }
  }

  // Atom <entry> blocks
  if (items.length === 0) {
    const atomMatches = raw.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const block of atomMatches) {
      const title = decodeXmlEntities((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const linkMatch = block.match(/<link[^>]+href=["'](https:\/\/[^"']+)["']/i);
      const link = linkMatch ? linkMatch[1].trim() : '';
      const updated = decodeXmlEntities(
        (block.match(/<(?:published|updated)[^>]*>([\s\S]*?)<\/(?:published|updated)>/i) || [])[1] || ''
      );
      const desc = decodeXmlEntities(
        (block.match(/<(?:summary|content)[^>]*>([\s\S]*?)<\/(?:summary|content)>/i) || [])[1] || ''
      );
      if (title && /^https:\/\//.test(link)) {
        items.push({ title, url: link, publishedAt: toIsoDate(updated), rawSummary: desc, source });
      }
    }
  }

  return items;
}

function stripCjk(str) {
  return String(str || '').replace(/[\u4e00-\u9fff]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeRadarEntry(rawItem) {
  const combined = `${rawItem.title} ${rawItem.rawSummary || ''}`;
  const topic = classifyTopic(combined, rawItem.source && rawItem.source.defaultTopic);
  const topicInfo = TOPIC_MAP[topic] || TOPIC_MAP.agent;
  const hash = crypto.createHash('sha1').update(rawItem.url).digest('hex').slice(0, 8).toUpperCase();
  const publishedAt = toIsoDate(rawItem.publishedAt);
  const sourceName = rawItem.source ? rawItem.source.name : 'Open Source';
  const enTitle = stripCjk(rawItem.enTitle || rawItem.title).slice(0, 120) || `${sourceName} update`;
  const enSummary = stripCjk(rawItem.enSummary || rawItem.rawSummary || '').slice(0, 180) || `Latest open-source update from ${sourceName}: ${enTitle}`;
  const cleanSummary = (rawItem.rawSummary || '').slice(0, 180) || `${sourceName} 最新開源更新：${rawItem.title}`;

  return {
    id: `RADAR-${publishedAt.slice(0, 7)}-${hash}`,
    publishedAt,
    topic,
    topicLabel: topicInfo.label,
    status: 'evolving',
    source: sourceName,
    title: rawItem.title.slice(0, 120),
    summary: cleanSummary,
    firstPrincipleHint: topicInfo.hint,
    relatedModuleId: topicInfo.moduleId,
    url: rawItem.url,
    i18n: {
      en: {
        topicLabel: topicInfo.enLabel,
        title: enTitle,
        summary: enSummary,
        firstPrincipleHint: topicInfo.enHint
      }
    }
  };
}

function mergeRadarItems(existingItems, incomingItems, maxTotal = 60, maxNew = 8) {
  const seenUrls = new Set(existingItems.map((i) => i.url));
  const seenIds = new Set(existingItems.map((i) => i.id));
  const accepted = [];

  for (const item of incomingItems) {
    if (accepted.length >= maxNew) break;
    if (!item || seenUrls.has(item.url) || seenIds.has(item.id)) continue;
    const errors = radarMod.validateRadarItem(item);
    if (errors.length > 0) continue;
    seenUrls.add(item.url);
    seenIds.add(item.id);
    accepted.push(item);
  }

  const merged = [...accepted, ...existingItems]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, maxTotal);

  return { merged, addedCount: accepted.length, addedItems: accepted };
}

async function fetchWithTimeout(url, headers = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'context-islands-auto-evolve/3.0',
        ...headers
      },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSourceItems(source) {
  const ghHeaders = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }
    : { Accept: 'application/vnd.github+json' };

  if (source.type === 'github-releases') {
    const res = await fetchWithTimeout(
      `https://api.github.com/repos/${source.repo}/releases?per_page=3`,
      ghHeaders
    );
    const json = await res.json();
    if (!Array.isArray(json)) return [];
    return json
      .filter((r) => r && !r.draft && r.html_url)
      .map((r) => {
        const releaseLabel = `${source.name} ${r.tag_name || r.name || 'Release'}${r.name && r.name !== r.tag_name ? `: ${r.name}` : ''}`;
        const bodyClean = decodeXmlEntities(r.body || '').slice(0, 180);
        return {
          title: releaseLabel,
          enTitle: releaseLabel,
          url: r.html_url,
          publishedAt: toIsoDate(r.published_at || r.created_at),
          rawSummary: bodyClean,
          enSummary: bodyClean,
          source
        };
      });
  }

  if (source.type === 'github-commits') {
    const res = await fetchWithTimeout(
      `https://api.github.com/repos/${source.repo}/commits?per_page=3`,
      ghHeaders
    );
    const json = await res.json();
    if (!Array.isArray(json)) return [];
    return json
      .filter((c) => c && c.html_url && c.commit && c.commit.message)
      .map((c) => {
        const firstLine = String(c.commit.message).split('\n')[0].trim();
        return {
          title: `${source.name} 更新：${firstLine}`,
          enTitle: `${source.name} update: ${firstLine}`,
          url: c.html_url,
          publishedAt: toIsoDate(c.commit.author && c.commit.author.date),
          rawSummary: `來自 ${source.repo} 的開源提交紀錄：${firstLine}`,
          enSummary: `Open-source commit in ${source.repo}: ${firstLine}`,
          source
        };
      });
  }

  if (source.type === 'rss') {
    const urls = [source.url, source.fallbackUrl].filter(Boolean);
    for (const u of urls) {
      try {
        const res = await fetchWithTimeout(u);
        const xml = await res.text();
        const parsed = parseFeedItems(xml, source);
        if (parsed.length > 0) return parsed.slice(0, 3);
      } catch (_err) {
        // try next fallback URL
      }
    }
  }
  return [];
}

async function enrichWithGeminiPost(items) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || items.length === 0) return items;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const out = [];
  for (const item of items) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: [
                    '請把以下開源 AI 動態轉成繁體中文（台灣用語）純 JSON，不要包 ```json。',
                    '格式：{"title":"35字內標題","summary":"90字內白話重點","firstPrincipleHint":"40字內第一性原理啟發"}',
                    `來源：${item.source}`,
                    `原標題：${item.title}`,
                    `原摘要：${item.summary}`
                  ].join('\n')
                }
              ]
            }
          ]
        })
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
      const jsonStr = String(text || '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(jsonStr);
      if (parsed && typeof parsed.title === 'string' && typeof parsed.summary === 'string') {
        out.push({
          ...item,
          title: parsed.title.trim().slice(0, 120) || item.title,
          summary: parsed.summary.trim().slice(0, 220) || item.summary,
          firstPrincipleHint: typeof parsed.firstPrincipleHint === 'string' && parsed.firstPrincipleHint.trim()
            ? parsed.firstPrincipleHint.trim().slice(0, 100)
            : item.firstPrincipleHint
        });
      } else {
        out.push(item);
      }
    } catch (_err) {
      out.push(item);
    }
  }
  return out;
}

function renderRadarFeedJs(meta, items) {
  return `(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * AI 前沿雷達站資料：由維護者整理；tools/auto_evolve.js 只在手動觸發時做唯讀掃描（workflow 跑 --dry-run，不寫回）。
   * 每一筆皆標註時間點（publishedAt）、演進主題（topic）與生命週期（status），
   * 讓學習者看見 AI 技術如何隨時間迭代。
   */
  const EVOLUTION_META = ${JSON.stringify(meta, null, 2).replace(/\n/g, '\n  ')};

  const RADAR_ITEMS = ${JSON.stringify(items, null, 2).replace(/\n/g, '\n  ')};

  function validateRadarItem(item) {
    const errors = [];
    const prefix = item && item.id ? \`[\${item.id}]\` : '[UNKNOWN-RADAR]';
    if (!item || typeof item !== 'object') return [\`\${prefix} 雷達項目必須是物件\`];
    for (const key of ['id', 'publishedAt', 'topic', 'topicLabel', 'status', 'source', 'title', 'summary', 'url']) {
      if (typeof item[key] !== 'string' || !item[key].trim()) {
        errors.push(\`\${prefix} 缺少必填欄位 \${key}\`);
      }
    }
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(item.publishedAt || '')) {
      errors.push(\`\${prefix} publishedAt 格式錯誤: \${item.publishedAt}\`);
    }
    if (!/^https:\\/\\//.test(item.url || '')) {
      errors.push(\`\${prefix} url 必須以 https:// 開頭\`);
    }
    return errors;
  }

  return {
    EVOLUTION_META,
    RADAR_ITEMS,
    validateRadarItem
  };
});
`;
}

const KNOWN_FLAGS = ['--dry-run', '--offline', '--help', '-h'];

const USAGE = `用法：node tools/auto_evolve.js [--dry-run] [--offline] [--help]

  --dry-run   掃描並體檢，但不寫回 src/data/radar-feed.js
  --offline   不連網，只用現有條目重新體檢
  --help, -h  只印這段說明，不連網、不寫檔

注意：不帶任何參數會連網擷取來源，並在有新條目時寫回 src/data/radar-feed.js。
遇到不認得的參數會立刻報錯結束（結束碼 2），不連網、不寫檔。`;

/**
 * 解析命令列參數；任何不認得的參數都回報為錯誤，讓呼叫端在連網或寫檔之前就停下。
 * @param {string[]} argv 不含 node 與腳本路徑的參數陣列
 * @returns {{ dryRun: boolean, offline: boolean, help: boolean, unknown: string[] }}
 */
function parseCliArgs(argv) {
  const unknown = argv.filter((a) => !KNOWN_FLAGS.includes(a));
  return {
    dryRun: argv.includes('--dry-run'),
    offline: argv.includes('--offline'),
    help: argv.includes('--help') || argv.includes('-h'),
    unknown
  };
}

async function runCli() {
  const parsed = parseCliArgs(process.argv.slice(2));
  if (parsed.unknown.length > 0) {
    console.error(`[AUTO-EVOLVE ERROR] 不認得的參數：${parsed.unknown.join(' ')}（未連網、未寫檔）`);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }
  if (parsed.help) {
    console.log(USAGE);
    return;
  }
  const dryRun = parsed.dryRun;
  const offline = parsed.offline;

  const config = JSON.parse(fs.readFileSync(SOURCES_PATH, 'utf8'));
  const collected = [];

  if (!offline) {
    for (const src of config.sources || []) {
      try {
        const rawList = await fetchSourceItems(src);
        for (const r of rawList) {
          collected.push(normalizeRadarEntry(r));
        }
      } catch (err) {
        console.warn(`[WARN] 來源 ${src.id} 擷取略過：${err.message}`);
      }
    }
  }

  const maxNew = (config.cadence && config.cadence.maxNewItemsPerRun) || 8;
  const maxTotal = (config.cadence && config.cadence.maxTotalRadarItems) || 60;
  const preMerged = mergeRadarItems(radarMod.RADAR_ITEMS, collected, maxTotal, maxNew);

  let finalItems = preMerged.merged;
  if (preMerged.addedItems.length > 0 && process.env.GEMINI_API_KEY) {
    const enrichedNew = await enrichWithGeminiPost(preMerged.addedItems);
    finalItems = [...enrichedNew, ...radarMod.RADAR_ITEMS]
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, maxTotal);
  }

  const nextMeta = {
    ...radarMod.EVOLUTION_META,
    lastRunAt: new Date().toISOString(),
    totalRuns: (radarMod.EVOLUTION_META.totalRuns || 0) + 1
  };

  for (const item of finalItems) {
    const errs = radarMod.validateRadarItem(item);
    if (errs.length > 0) {
      throw new Error(`體檢失敗：${errs.join('; ')}`);
    }
  }

  console.log(`[AUTO-EVOLVE] 擷取候選 ${collected.length} 筆，新增 ${preMerged.addedCount} 筆，總計 ${finalItems.length} 筆。`);

  if (!dryRun && preMerged.addedCount > 0) {
    const output = renderRadarFeedJs(nextMeta, finalItems);
    fs.writeFileSync(RADAR_PATH, output, 'utf8');
    console.log(`[AUTO-EVOLVE] 已寫入 ${RADAR_PATH}`);
  } else if (dryRun) {
    console.log('[AUTO-EVOLVE] --dry-run 模式：未寫入檔案。');
  } else {
    console.log('[AUTO-EVOLVE] 尚無新條目，維持現有檔案不產生空提交。');
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(`[AUTO-EVOLVE ERROR] ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  TOPIC_MAP,
  KNOWN_FLAGS,
  parseCliArgs,
  decodeXmlEntities,
  classifyTopic,
  parseFeedItems,
  normalizeRadarEntry,
  mergeRadarItems,
  renderRadarFeedJs,
  enrichWithGeminiPost
};
