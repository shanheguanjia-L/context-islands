(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * 由 tools/auto_evolve.js 全自動排程維護的 AI 前沿雷達站資料。
   * 每一筆皆標註時間點（publishedAt）、演進主題（topic）與生命週期（status），
   * 讓學習者看見 AI 技術如何隨時間迭代。
   */
  const EVOLUTION_META = {
    lastRunAt: '2026-12-07T14:00:00.000Z',
    cadenceLabel: '每 3 天自動排程更新（GitHub Actions 直推 main）',
    mode: 'auto-scheduled',
    totalRuns: 1,
    csPolicy: '傳統資工底層已固化（Evergreen）',
    aiPolicy: '生成式 AI 與前沿工具持續自動迭代（Rolling）'
  };

  const RADAR_ITEMS = [
    {
      id: 'RADAR-2026-12-HARNESS',
      publishedAt: '2026-12-01',
      topic: 'harness',
      topicLabel: 'Harness & 驗證工程',
      status: 'active',
      source: 'Anthropic / Google Antigravity',
      title: '從 Prompt 到 Harness：2026 代理工程的核心已轉向「自動驗證迴圈」',
      summary: '隨著新一代推理模型能力大幅躍升，瓶頸不再是「模型寫不寫得出來」，而是外圍有沒有沙盒、自動化測試、規格檢核與回滾機制。',
      firstPrincipleHint: '把對 AI 的期待，從「口頭提醒」轉換成「可執行的自動化測試閘門」。',
      relatedModuleId: 'AI-004',
      url: 'https://antigravity.google/docs/learn/verification-and-guardrails/'
    },
    {
      id: 'RADAR-2026-11-SKILLS',
      publishedAt: '2026-11-18',
      topic: 'skill',
      topicLabel: 'Skills 技能封裝',
      status: 'active',
      source: 'GitHub Open Source',
      title: '漸進揭露型 Skill 成為主流：按需載入 SOP 避免撐爆 Context',
      summary: '不再把所有指令塞進單一超大系統提示詞，而是拆成獨立 `SKILL.md` 技能卡，讓 Agent 只在偵測到對應任務時才載入細節與腳本。',
      firstPrincipleHint: '日常重複做超過 3 次的事，都值得抽成獨立 Skill 產生複利。',
      relatedModuleId: 'AI-006',
      url: 'https://github.com/anthropics/skills'
    },
    {
      id: 'RADAR-2026-10-CONTEXT',
      publishedAt: '2026-10-12',
      topic: 'context',
      topicLabel: 'Context Engineering',
      status: 'active',
      source: 'Anthropic Engineering',
      title: 'Effective Context Engineering：上下文壓縮、工作集隔離與外部記憶分層',
      summary: '長視窗不代表可以無腦塞資料；主動摘要（Compaction）、子代理隔離研究與結構化筆記，能顯著減少長任務失憶與漂移。',
      firstPrincipleHint: '高訊噪比的小脈絡，永遠打贏塞滿歷史雜訊的超大視窗。',
      relatedModuleId: 'AI-003',
      url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents'
    },
    {
      id: 'RADAR-2026-09-MCP',
      publishedAt: '2026-09-05',
      topic: 'mcp',
      topicLabel: 'MCP 工具協定',
      status: 'active',
      source: 'Model Context Protocol',
      title: 'MCP 生態成熟：統一接頭連接檔案、瀏覽器、資料庫與雲端服務',
      summary: '開發者與一般使用者都能透過標準化 MCP Server 擴充 AI 手腳，同時搭配唯讀預設與人工確認邊界控管資安風險。',
      firstPrincipleHint: '標準協定把 M×N 的整合成本降為 M+N，開啟權限前先鎖最小權限。',
      relatedModuleId: 'AI-005',
      url: 'https://modelcontextprotocol.io/introduction'
    },
    {
      id: 'RADAR-2026-08-AGENTS',
      publishedAt: '2026-08-20',
      topic: 'agent',
      topicLabel: 'AI Agents & 多代理',
      status: 'evolving',
      source: 'Anthropic Engineering',
      title: '多代理協作模式：協調者分派、子代理平行研究與獨立驗證角色',
      summary: '將單一龐大任務拆給「探索者、實作者、審查者」分工，避免單一視窗混雜太多目標，讓複雜任務可控且可驗證。',
      firstPrincipleHint: '分工的本質是隔離脈絡與互相交叉驗收。',
      relatedModuleId: 'AI-007',
      url: 'https://www.anthropic.com/engineering/multi-agent-research-system'
    },
    {
      id: 'RADAR-2026-07-MODELS',
      publishedAt: '2026-07-10',
      topic: 'models',
      topicLabel: '前沿模型迭代',
      status: 'evolving',
      source: 'Google / OpenAI / Anthropic',
      title: '新一代多模態與長程推理模型：工具呼叫與自主除錯成為基本盤',
      summary: '隨著 Gemini 4 與各大前沿模型在長上下文、程式碼推演與多步驟工具呼叫持續突破，學習重心已轉向問題拆解、架構直覺與真實生活應用。',
      firstPrincipleHint: '模型迭代越快，越要抓住不變的第一性原理與驗證習慣。',
      relatedModuleId: 'AI-001',
      url: 'https://ai.google.dev/gemini-api/docs'
    }
  ];

  function validateRadarItem(item) {
    const errors = [];
    const prefix = item && item.id ? `[${item.id}]` : '[UNKNOWN-RADAR]';
    if (!item || typeof item !== 'object') return [`${prefix} 雷達項目必須是物件`];
    for (const key of ['id', 'publishedAt', 'topic', 'topicLabel', 'status', 'source', 'title', 'summary', 'url']) {
      if (typeof item[key] !== 'string' || !item[key].trim()) {
        errors.push(`${prefix} 缺少必填欄位 ${key}`);
      }
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.publishedAt || '')) {
      errors.push(`${prefix} publishedAt 格式錯誤: ${item.publishedAt}`);
    }
    if (!/^https:\/\//.test(item.url || '')) {
      errors.push(`${prefix} url 必須以 https:// 開頭`);
    }
    return errors;
  }

  return {
    EVOLUTION_META,
    RADAR_ITEMS,
    validateRadarItem
  };
});
