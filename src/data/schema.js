(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DIMENSIONS = [
    {
      id: 'codeReading',
      label: '規格與程式碼判讀',
      shortLabel: '規格判讀',
      description: '從白話需求、YAML/JSON 到 Python、gcloud、SQL 與 Terraform 逐行找出問題'
    },
    {
      id: 'contextControl',
      label: '脈絡與 Token 控制',
      shortLabel: '脈絡控制',
      description: '精準規格化需求、控制工作集大小、避免 Context 膨脹與失憶'
    },
    {
      id: 'agentVerification',
      label: '代理編排與驗證',
      shortLabel: '代理驗證',
      description: '設計多層驗證迴圈、MCP 邊界、沙盒護欄與防幻覺評測'
    },
    {
      id: 'gcpArchitecture',
      label: 'GCP 雲端架構',
      shortLabel: 'GCP 架構',
      description: '掌握 Cloud Run、VPC/GKE、Terraform、BigQuery 與 Vertex AI 設計取捨'
    },
    {
      id: 'costSecurity',
      label: '成本與資安護欄',
      shortLabel: '成本資安',
      description: '以最小權限、預算上限、乾跑驗證與可觀測性守住線上系統底線'
    }
  ];

  const DIMENSION_IDS = new Set(DIMENSIONS.map((d) => d.id));

  const SECTORS = [
    {
      id: 'sector-0',
      code: 'S0',
      levelRange: 'L0 → L1',
      title: '啟航訓練營（零基礎免寫程式）',
      subtitle: '完全沒寫過程式也能玩懂：從白話對話找碴、理解失憶幻覺，跨出看懂設定檔的第一步',
      sourceLabel: '零基礎入門 · Antigravity'
    },
    {
      id: 'sector-1',
      code: 'S1',
      levelRange: 'L1 → L2',
      title: '代理規格與脈絡控管',
      subtitle: 'Antigravity Foundations：規格約束、Token 預算、/compact、/btw 與 Agent Loop',
      sourceLabel: 'Antigravity Learn'
    },
    {
      id: 'sector-2',
      code: 'S2',
      levelRange: 'L2 → L3',
      title: '驗證護欄與安全邊界',
      subtitle: '分層驗證防假綠燈、沙盒 Deny Rules 與 GCP IAM 無金鑰最小權限',
      sourceLabel: 'Antigravity + GCP IAM'
    },
    {
      id: 'sector-3',
      code: 'S3',
      levelRange: 'L3 → L4',
      title: 'GCP 運算、網路與 IaC',
      subtitle: 'Cloud Run 擴縮數學、VPC Flow Logs 排錯與 Terraform 防誤刪護欄',
      sourceLabel: 'GCP Docs + Learn'
    },
    {
      id: 'sector-4',
      code: 'S4',
      levelRange: 'L4 終極',
      title: '資料湖倉與企業代理式 AI',
      subtitle: 'BigQuery 成本防線、Vertex AI RAG 權限評測與跨雲開放式資料湖倉總檢',
      sourceLabel: 'GCP Architecture Center'
    }
  ];

  const SECTOR_IDS = new Set(SECTORS.map((s) => s.id));

  function validateTicket(ticket) {
    const errors = [];
    const prefix = ticket && ticket.id ? `[${ticket.id}]` : '[UNKNOWN]';

    if (!ticket || typeof ticket !== 'object') {
      return [`${prefix} 工單必須是物件`];
    }

    const requiredStrings = ['id', 'sectorId', 'severity', 'level', 'title', 'subtitle'];
    for (const key of requiredStrings) {
      if (typeof ticket[key] !== 'string' || !ticket[key].trim()) {
        errors.push(`${prefix} 缺少必填字串欄位 ${key}`);
      }
    }

    if (!SECTOR_IDS.has(ticket.sectorId)) {
      errors.push(`${prefix} 無效的 sectorId: ${ticket.sectorId}`);
    }

    if (typeof ticket.order !== 'number' || ticket.order < 1) {
      errors.push(`${prefix} order 必須是正整數`);
    }

    if (!Array.isArray(ticket.dimensions) || ticket.dimensions.length < 1) {
      errors.push(`${prefix} dimensions 至少需包含 1 個能力維度`);
    } else {
      for (const dim of ticket.dimensions) {
        if (!DIMENSION_IDS.has(dim)) {
          errors.push(`${prefix} 未知的能力維度: ${dim}`);
        }
      }
    }

    // Plain-language concept primer (for zero-basis accessibility)
    if (!ticket.primer || !ticket.primer.summary || !Array.isArray(ticket.primer.terms) || ticket.primer.terms.length < 2) {
      errors.push(`${prefix} primer 需包含白話 summary 與至少 2 個名詞解釋`);
    }

    // Brief
    if (!ticket.brief || !ticket.brief.symptom || !Array.isArray(ticket.brief.initialLogs) || ticket.brief.initialLogs.length === 0) {
      errors.push(`${prefix} brief 需包含 symptom 與非空的 initialLogs`);
    }

    // Stage 1: Triage
    const tr = ticket.triage;
    if (!tr || !Array.isArray(tr.lines) || tr.lines.length < 3) {
      errors.push(`${prefix} triage.lines 至少需 3 行內容`);
    } else {
      if (!Array.isArray(tr.buggyLines) || tr.buggyLines.length < 1) {
        errors.push(`${prefix} triage.buggyLines 至少需 1 行`);
      } else {
        for (const ln of tr.buggyLines) {
          if (!Number.isInteger(ln) || ln < 1 || ln > tr.lines.length) {
            errors.push(`${prefix} triage.buggyLines 行號越界: ${ln} (總行數 ${tr.lines.length})`);
          }
        }
      }
    }

    if (!tr || !Array.isArray(tr.options) || tr.options.length < 3) {
      errors.push(`${prefix} triage.options 至少需 3 個選項`);
    } else {
      const correctCount = tr.options.filter((o) => o.correct === true).length;
      if (correctCount !== 1) {
        errors.push(`${prefix} triage.options 必須恰好有 1 個正確選項 (目前 ${correctCount})`);
      }
    }

    // Stage 2: Guardrails
    const gr = ticket.guardrails;
    if (!gr || !Array.isArray(gr.slots) || gr.slots.length < 2 || !Array.isArray(gr.cards) || gr.cards.length < gr.slots.length + 2) {
      errors.push(`${prefix} guardrails 需至少 2 個槽位且卡片數量多於槽位至少 2 張`);
    } else {
      const cardIds = new Set(gr.cards.map((c) => c.id));
      for (const slot of gr.slots) {
        if (!cardIds.has(slot.acceptCardId)) {
          errors.push(`${prefix} guardrails 槽位 ${slot.id} 指定了不存在的卡片 ${slot.acceptCardId}`);
        }
      }
    }

    // Stage 3: Defense
    const df = ticket.defense;
    if (!df || !Array.isArray(df.boundaryOptions) || df.boundaryOptions.length < 3) {
      errors.push(`${prefix} defense.boundaryOptions 至少需 3 個選項`);
    } else {
      const correctB = df.boundaryOptions.filter((o) => o.correct === true).length;
      if (correctB !== 1) {
        errors.push(`${prefix} defense.boundaryOptions 必須恰好有 1 個正確選項`);
      }
    }

    if (!df || !df.interview || !Array.isArray(df.interview.options) || df.interview.options.length < 3) {
      errors.push(`${prefix} defense.interview 至少需 3 個選項`);
    } else {
      const correctQ = df.interview.options.filter((o) => o.correct === true).length;
      if (correctQ !== 1) {
        errors.push(`${prefix} defense.interview.options 必須恰好有 1 個正確選項`);
      }
    }

    // Blueprint & References
    const bp = ticket.blueprint;
    if (!bp || !bp.title || !bp.pattern || !Array.isArray(bp.references) || bp.references.length < 1) {
      errors.push(`${prefix} blueprint 需包含 title、pattern 與至少 1 筆官方參考連結`);
    } else {
      for (const ref of bp.references) {
        if (!ref.url || !/^https:\/\/(antigravity\.google|cloud\.google\.com|docs\.cloud\.google\.com)/.test(ref.url)) {
          errors.push(`${prefix} blueprint 參考連結非指定官方網域: ${ref.url}`);
        }
      }
    }

    return errors;
  }

  return {
    DIMENSIONS,
    SECTORS,
    validateTicket
  };
});
