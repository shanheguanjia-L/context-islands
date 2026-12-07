(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.SECTOR_1_TICKETS = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return [
    {
      id: 'INC-101',
      sectorId: 'sector-1',
      order: 1,
      severity: 'P1',
      title: '模糊規格改壞月結報表',
      subtitle: 'Prompt 缺少範圍約束與驗收迴圈，代理把相鄰計稅邏輯一併重寫',
      estimatedMinutes: 6,
      serviceTags: ['Antigravity', 'Prompt Spec', 'YAML'],
      dimensions: ['codeReading', 'contextControl', 'agentVerification'],
      brief: {
        alertTime: '09:18 UTC+8',
        environment: 'starisle-billing-repo (staging)',
        symptom: '同事只下了一句「幫我把月結匯出改快一點並順便整理一下程式」，代理改動了 19 個檔案，把四捨五入計稅改成浮點數運算，對帳差了 0.4%。',
        businessImpact: '財務測試對帳失敗，阻斷月底結帳發版。',
        initialLogs: [
          '[AGENT] Received task: "Optimize monthly export and clean up code"',
          '[DIFF] Modified 19 files (+482 / -391 lines), including tax_rounding.py',
          '[ALERT] Staging reconciliation mismatch: expected 128450.00, got 128449.62'
        ]
      },
      triage: {
        prompt: '檢視下方代理任務規格檔，點選導致範圍失控與缺乏驗證的 2 行設定，並選擇正確修法。',
        fileName: 'tasks/export-optimization.yaml',
        language: 'yaml',
        lines: [
          'task_id: billing-export-perf',
          'goal: "讓月結匯出報表跑快一點，順便把附近不乾淨的程式整理一下"',
          'target_files:',
          '  - "services/export_csv.py"',
          'constraints:',
          '  allow_refactor_adjacent_modules: true',
          '  output_encoding: "utf-8"',
          'verification:',
          '  command: "pytest tests/test_export_perf.py"'
        ],
        buggyLines: [2, 6],
        lineHints: {
          2: '目標同時塞了「效能優化」與無邊界的「順便整理附近程式」',
          6: '允許代理自行重構相鄰模組，直接打破檔案邊界約束'
        },
        options: [
          {
            id: 'a',
            label: '換成更強的推理模型並把溫度降到 0，規格保持原樣',
            correct: false,
            delta: { sla: -12, budget: -10, security: 0 },
            logOutput: ['[SIM] Model upgraded, temp=0. Agent still refactored tax_rounding.py because spec explicitly allowed it.'],
            explanation: '這不是模型智商問題，而是規格本身授權了無邊界重構。模型照做反而忠實執行了錯誤指示。'
          },
          {
            id: 'b',
            label: '將目標量化為明確延遲指標、關閉相鄰模組重構，並鎖定小數精度與對帳回歸測試為驗收迴圈',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] Spec bounded to services/export_csv.py; decimal parity verified.'],
            explanation: 'Antigravity Prompting 四要素要求明確目標（Goal）、可驗證約束（Constraints）、範圍邊界與自動回饋迴圈（Feedback Loop）。'
          },
          {
            id: 'c',
            label: '改用更長的文字口頭叮嚀「請小心不要改壞東西」，不改 YAML 欄位',
            correct: false,
            delta: { sla: -10, budget: -5, security: 0 },
            logOutput: ['[SIM] Soft warning ignored when conflicting with allow_refactor_adjacent_modules: true.'],
            explanation: '「請小心」屬於不可驗證的模糊形容詞，無法對抗明確的結構化權限放行。'
          }
        ],
        linePenalty: { sla: -8, budget: -5, security: 0 },
        successLogs: [
          '[OK] 範圍已鎖定於 services/export_csv.py，效能從 14.2s 降至 2.1s',
          '[OK] 財務對帳測試 100% 吻合（0.00 誤差）'
        ],
        lineBreakdown: '第 2 行的「順便整理附近程式」製造了無界任務；第 6 行 `allow_refactor_adjacent_modules: true` 授權代理跨出目標檔案改動核心計稅模組。實務上應把「效能目標」與「重構」拆成兩個獨立工單。'
      },
      guardrails: {
        prompt: '請依 Antigravity 分層指令原則，為這條自動化任務組裝 3 道防線。',
        slots: [
          { id: 'slot-1', label: '防線 1：任務規格邊界', acceptCardId: 'c-scope' },
          { id: 'slot-2', label: '防線 2：專案持久化規則', acceptCardId: 'c-rules' },
          { id: 'slot-3', label: '防線 3：自動化回饋迴圈', acceptCardId: 'c-verify' }
        ],
        cards: [
          {
            id: 'c-scope',
            title: '單一目標＋明確禁止改動清單',
            tag: 'Spec',
            detail: '寫明「只改 export_csv.py、p95 < 3s、禁止碰觸 tax_*.py」',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: '應放在最前面的任務規格層，先界定任務邊界。'
          },
          {
            id: 'c-rules',
            title: '專案級 Rules 固定財務精度鐵律',
            tag: 'Layered Rules',
            detail: '在 repo 規則檔寫死「金額一律用 Decimal，禁止 float」',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: '專案級鐵律應放在持久化規則層，避免每次重寫。'
          },
          {
            id: 'c-verify',
            title: '黃金對帳集＋效能門檻回歸測試',
            tag: 'Feedback Loop',
            detail: '每次修改自動跑數值一致性與執行時間檢查，沒過禁止交卷',
            wrongDelta: { sla: -10, budget: -4, security: 0 },
            wrongReason: '自動化測試屬於最後的回饋驗證層。'
          },
          {
            id: 'c-all-in-one',
            title: '把全部程式碼風格指南貼進單次 Prompt',
            tag: 'Anti-pattern',
            detail: '每次下指令都貼 3000 字規範全文',
            wrongDelta: { sla: -6, budget: -12, security: 0 },
            wrongReason: '每次重貼重複規範只會稀釋注意力並浪費 Token，應分層抽成專案規則檔。'
          },
          {
            id: 'c-manual-eye',
            title: '取消自動測試改靠人工目測 Diff',
            tag: 'Anti-pattern',
            detail: '人眼快速掃過 500 行改動直接合併',
            wrongDelta: { sla: -14, budget: -4, security: 0 },
            wrongReason: '人工目測極易漏看細微的 Decimal/float 精度退化。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 分層指令（專案規則 → 任務規格 → 回歸驗收）已啟用'
        ],
        takeaway: '好 Prompt 不是寫得越客氣越好，而是靠「分層規則＋硬約束＋可執行驗收指令」讓模型自己發現做錯。'
      },
      defense: {
        predictPrompt: '上線前最後預測：即使上述三道防線都就位，以下哪種情況仍可能讓這套流程在未來失效？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '黃金對帳測試集只涵蓋整數金額，漏掉含 5% 營業稅四捨五入與跨月折讓的邊界案例',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完全命中。回饋迴圈的強度取決於測試覆蓋的邊界；若測試集沒測到小數進位，代理仍會「全綠通過但線上出錯」。'
          },
          {
            id: 'b2',
            label: 'YAML 檔案使用兩個空白縮排而非四個空白',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '2 個空白是標準 YAML 縮排，不會導致語意或計稅失效。'
          },
          {
            id: 'b3',
            label: '將效能優化與程式碼重構拆成兩張 PR 會讓 Git 歷史變長',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '拆成獨立小 PR 反而大幅降低回滾成本與審查風險，是標準最佳實務。'
          }
        ],
        selfCheckPoints: [
          '回饋迴圈本身（測試資料）是否覆蓋真正會出事的業務邊界？',
          '是否把「效能變更」與「無關重構」拆開，確保 Diff 可歸因？',
          '持久規範放 Rules、單次限制放 Prompt，不混在一起。'
        ],
        deployLogs: [
          '[CANARY] 匯出任務 p95 延遲：1.94s（門檻 < 3.0s）',
          '[RECON] 含稅四捨五入與折讓測試 420/420 筆完全吻合'
        ],
        interview: {
          role: 'Principal AI Architect（L4 面試官）',
          question: '「你平常用 AI 開發時，什麼樣的規則應該寫進專案 Rules，什麼應該留在單次任務 Prompt？兩者混放會怎樣？」',
          options: [
            {
              id: 'q1',
              label: '跨任務不變的硬性鐵律（精度型別、資安禁忌、測試慣例）放專案 Rules；本次要改的目標檔案、驗收條件與非目標清單放任務 Prompt。混放會導致指令互相覆蓋或每次忘記重貼。',
              correct: true,
              explanation: '精準回答了 Antigravity 的「分層指令（Layer your instructions）」心智模型。'
            },
            {
              id: 'q2',
              label: '全部寫進單次 Prompt 最安全，因為專案 Rules 模型有時候不會讀。',
              correct: false,
              explanation: '把所有專案鐵律都靠人腦每次重貼，遲早會漏貼，而且每次都在消耗工作脈絡。'
            },
            {
              id: 'q3',
              label: '全部寫進全域使用者設定，讓每個專案都套用同一套財務規定。',
              correct: false,
              explanation: '把單一專案的領域規範污染到全域規則，會在做其他專案時造成無關約束與干擾。'
            }
          ]
        }
      },
      blueprint: {
        title: '分層規格與回饋迴圈模式',
        pattern: '全域偏好 → 專案不可違背 Rules → 單次量化規格＋明確 Non-goals → 自動驗收命令。',
        antiPattern: '在一句模糊 Prompt 中同時塞入效能優化與「順便整理程式」，且沒有數值回歸測試。',
        checklist: [
          '目標可量化（時間、錯誤率、輸出格式）',
          '明列禁止觸碰的模組或檔案',
          '附上代理能自己執行驗證的指令與邊界測試資料'
        ],
        references: [
          { label: 'Antigravity Docs — Prompting and instructions', url: 'https://antigravity.google/docs/learn/prompting/' }
        ]
      }
    },

    {
      id: 'INC-102',
      sectorId: 'sector-1',
      order: 2,
      severity: 'P1',
      title: 'Context 膨脹與失憶風暴',
      subtitle: '把整包程式碼硬塞進對話視窗，Token 費用翻 8 倍還漏改關鍵設定檔',
      estimatedMinutes: 6,
      serviceTags: ['Antigravity', 'Tokens', '/compact', '/btw'],
      dimensions: ['contextControl', 'codeReading', 'costSecurity'],
      brief: {
        alertTime: '14:42 UTC+8',
        environment: 'starisle-agent-cli (dev-workstation)',
        symptom: '資深工程師除錯 2 小時都在同一條長對話裡，先貼了 40 個檔案全文與 3 次完整 Docker build log，結果代理開始忘記最早的資料庫連線規則，每次呼叫花費暴衝。',
        businessImpact: '單日 AI 開發 Token 預算用掉 68%，且代理給出的修補遺漏了核心環境變數檢查。',
        initialLogs: [
          '[TOKEN] Active context reached 184,200 tokens (92% capacity)',
          '[WARN] Early system constraints drifted out of high-attention window',
          '[COST] Estimated turn cost: $1.82/turn due to uncompacted build logs'
        ]
      },
      triage: {
        prompt: '檢視下方團隊的 CLI 代理啟動腳本（教學示意包裝腳本，非特定 CLI 真實旗標規格），點選造成 Context 爆炸與雜訊污染的 2 行，並選最佳修法。',
        fileName: 'scripts/run-debug-session.sh',
        language: 'bash',
        lines: [
          '#!/usr/bin/env bash',
          'set -euo pipefail',
          'cat src/**/*.py logs/full_build_12000lines.log > /tmp/prompt_bundle.txt',
          'agy run --attach /tmp/prompt_bundle.txt \\',
          '  --prompt "找出為什麼 worker 偶發逾時，順便幫我查一下昨天問的 Redis 語法" \\',
          '  --max-tool-search 0',
          'echo "Session finished"'
        ],
        buggyLines: [3, 6],
        lineHints: {
          3: '把整個 src 目錄與 12,000 行完整建置日誌全數塞進初始 Prompt',
          6: '關掉工具按需搜尋（--max-tool-search 0），強迫代理只能吃靜態大包'
        },
        options: [
          {
            id: 'a',
            label: '把整包文字壓成單行去空白後繼續貼進去，省一點字元',
            correct: false,
            delta: { sla: -6, budget: -14, security: 0 },
            logOutput: ['[SIM] Minifying 12,000 log lines saved 4% tokens; noise ratio still >95%.'],
            explanation: '去空白對結構化程式碼與日誌幾乎不減噪，真正問題是「把未過濾的雜訊灌進活躍工作集」。'
          },
          {
            id: 'b',
            label: '改採「精簡活躍工作集＋按需搜尋（on-demand search）」：只附最小錯誤摘要，讓代理用工具查檔，並用 /btw 拆離無關岔題、定期 /compact',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] Active context dropped from 184k to 11.4k tokens; root cause found in 2 tool lookups.'],
            explanation: 'Antigravity 的核心脈絡原則：讓活躍視窗只留高訊噪比的工作集，歷史大檔交給搜尋工具按需讀取；臨時岔題用 `/btw`，長對話階段結束用 `/compact`。'
          },
          {
            id: 'c',
            label: '開超大 2M Context 視窗把整個 Git 歷史也一起塞進去',
            correct: false,
            delta: { sla: -10, budget: -18, security: 0 },
            logOutput: ['[SIM] Context grew to 620k tokens. Latency 48s/turn, key constraint still missed.'],
            explanation: '視窗能塞得下不等於注意力能精準聚焦；Stuffing context 會同時拉高延遲、費用並稀釋關鍵約束。'
          }
        ],
        linePenalty: { sla: -6, budget: -10, security: 0 },
        successLogs: [
          '[OK] 活躍脈絡從 184,200 tokens 降至 11,400 tokens（節省 93.8%）',
          '[OK] 代理透過精準搜尋定位到 worker_pool.py 的連線池未釋放'
        ],
        lineBreakdown: '第 3 行將整包原始碼與 12,000 行日誌直接拼接餵給模型，造成嚴重的「Context Stuffing」；第 6 行 `--max-tool-search 0` 禁用按需檢索，逼系統放棄精準工具查詢。另注意第 5 行把無關的 Redis 岔題混進除錯主線，實務應以 `/btw` 隔離。'
      },
      guardrails: {
        prompt: '請為長時段 AI 除錯工作流組裝正確的「脈絡衛生（Context Hygiene）」工具配置。',
        slots: [
          { id: 'slot-1', label: '大型程式碼庫探索', acceptCardId: 'c-search' },
          { id: 'slot-2', label: '除錯途中突然想問無關語法', acceptCardId: 'c-btw' },
          { id: 'slot-3', label: '完成一個里程碑準備進下一階段', acceptCardId: 'c-compact' }
        ],
        cards: [
          {
            id: 'c-search',
            title: '按需檢索（On-demand Search / Graph）',
            tag: 'Active Set',
            detail: '先給失敗訊號，讓代理只讀相關函式與呼叫鏈',
            wrongDelta: { sla: -6, budget: -8, security: 0 },
            wrongReason: '探索大型程式碼庫時最需要按需檢索，避免預先傾倒全檔。'
          },
          {
            id: 'c-btw',
            title: '使用 /btw 旁支提問',
            tag: 'Isolation',
            detail: '問完即走，不把無關問答污染主除錯歷史',
            wrongDelta: { sla: -6, budget: -6, security: 0 },
            wrongReason: '`/btw` 專治臨時岔題，保持主工作流乾淨。'
          },
          {
            id: 'c-compact',
            title: '階段切換時執行 /compact 或開新對話',
            tag: 'Compaction',
            detail: '將已解決的試錯雜訊濃縮成結論與決定，釋放視窗',
            wrongDelta: { sla: -6, budget: -8, security: 0 },
            wrongReason: '里程碑結束後壓縮脈絡，能讓下一階段保留結論但丟棄過期報錯。'
          },
          {
            id: 'c-paste-all',
            title: '每次報錯都貼整份 5,000 行伺服器日誌',
            tag: 'Anti-pattern',
            detail: '不做 grep 過濾直接全貼',
            wrongDelta: { sla: -8, budget: -14, security: 0 },
            wrongReason: '未過濾的日誌會瞬間撐爆 Token 預算並淹沒真正異常堆疊。'
          },
          {
            id: 'c-never-reset',
            title: '一個禮拜的所有工單全部寫在同一條對話裡',
            tag: 'Anti-pattern',
            detail: '以為對話越久模型越懂專案',
            wrongDelta: { sla: -10, budget: -12, security: 0 },
            wrongReason: '跨工單舊上下文會產生嚴重干擾與過時記憶殘留。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 脈絡衛生規則已套用：單回合平均 Token 下降 84%'
        ],
        takeaway: 'Context Window 是昂貴且有限的「工作桌面」，不是倉庫。只把當下解題必要的檔案放上桌面，其他用工具查。'
      },
      defense: {
        predictPrompt: '上線前預測：團隊開始大量使用 `/compact` 壓縮長對話後，最容易出現哪一種次生問題？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '壓縮摘要把精確的欄位名稱、錯誤碼或硬性約束抽象化丟失，導致後續改動出現細微偏移',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '正確！摘要必然有資訊損耗，因此關鍵契約（schema、禁止事項、驗收規格）必須落盤在檔案或 Rules，而不是只存在對話摘要裡。'
          },
          {
            id: 'b2',
            label: '執行 /compact 會把本機磁碟上的 Git 檔案一起刪除',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '`/compact` 只整理對話脈絡，不會刪除工作區程式碼。'
          },
          {
            id: 'b3',
            label: '壓縮後的對話無法再呼叫任何工具',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '壓縮後仍可正常呼叫工具，反而是保留精確約束較容易出問題。'
          }
        ],
        selfCheckPoints: [
          '是否區分「短期工作記憶（對話）」與「長期事實來源（規格檔／Rules）」？',
          '是否先用 grep / 行號縮小日誌再餵給模型？',
          '壓縮前是否已把已拍板的架構決策寫入文件？'
        ],
        deployLogs: [
          '[METRICS] 7 日平均除錯成本下降 76%，首次命中根因率由 54% 升至 89%'
        ],
        interview: {
          role: 'Staff AI Platform Engineer（L4 面試官）',
          question: '「現在很多模型都支援 1M 甚至 2M Token 視窗，為什麼在系統設計上我們還是反對把整個 Repo 直接塞進 Prompt？」',
          options: [
            {
              id: 'q1',
              label: '有三層工程代價：線性/超線性上升的成本與首字延遲（TTFT）、注意力稀釋造成的遺漏與幻覺（Lost in the Middle），以及無法區分最新實作與過時噪音；按需檢索＋精簡工作集在準確率與成本上都顯著更優。',
              correct: true,
              explanation: '同時涵蓋成本、延遲與注意力品質三個 L4 核心工程維度。'
            },
            {
              id: 'q2',
              label: '只是因為網路上傳檔案太慢，如果本機跑大模型就可以全塞進去。',
              correct: false,
              explanation: '即使在本機，KV Cache 記憶體壓力、推論延遲與注意力稀釋問題依然存在。'
            },
            {
              id: 'q3',
              label: '因為模型讀超過 10 個檔案就會自動報錯停機。',
              correct: false,
              explanation: '模型不會因此報錯，但品質下降與成本暴增會悄悄發生。'
            }
          ]
        }
      },
      blueprint: {
        title: '活躍工作集（Active Working Set）管理法',
        pattern: '最小錯誤摘要啟動 → 工具按需檢索 → `/btw` 隔離岔題 → 決策落盤後 `/compact` 或換新對話。',
        antiPattern: '把整包程式碼與萬行未過濾日誌一次傾倒進單條永不重置的長對話。',
        checklist: [
          '先切出失敗的最小重現與關鍵堆疊，不貼整份 build log',
          '重要決定與規格寫進檔案，不依賴對話記憶',
          '發現代理開始重複犯錯或忘記約束，立刻壓縮或重開工作集'
        ],
        references: [
          { label: 'Antigravity Docs — Context windows and tokens', url: 'https://antigravity.google/docs/learn/context-and-tokens/' }
        ]
      }
    },

    {
      id: 'INC-103',
      sectorId: 'sector-1',
      order: 3,
      severity: 'P0',
      title: '代理無限迴圈與工具誤觸',
      subtitle: 'Agent Loop 缺少步數上限與環境護欄，自動重試把測試腳本打向正式 API',
      estimatedMinutes: 7,
      serviceTags: ['Python', 'Agent Loop', 'MCP', '/swarm'],
      dimensions: ['codeReading', 'agentVerification', 'costSecurity'],
      brief: {
        alertTime: '03:05 UTC+8',
        environment: 'starisle-ops-agent (production-adjacent)',
        symptom: '夜間排程的巡檢代理呼叫 MCP 工具查詢帳單狀態失敗，進入無限重試迴圈，40 分鐘內連續呼叫 420 次模型並誤觸 `refund_order` 寫入工具。',
        businessImpact: '產生 18 筆錯誤退款草稿、Token 單小時超支 $95，值班手機響到天亮。',
        initialLogs: [
          '[AGENT] Loop iteration #187 -> tool: query_invoice failed (HTTP 503)',
          '[AGENT] Retrying alternative tool: refund_order(order_id="ORD-9001")',
          '[ALERT] Hourly LLM spend threshold exceeded; MCP write tool invoked without approval'
        ]
      },
      triage: {
        prompt: '檢視下方 Python Agent Loop 程式碼，點選造成無限迴圈與越權呼叫寫入工具的 2 行，並選正確修法。',
        fileName: 'agent/ops_runner.py',
        language: 'python',
        lines: [
          'def run_ops_agent(task: str, mcp_client):',
          '    messages = [{"role": "user", "content": task}]',
          '    tools = mcp_client.list_all_tools(include_write=True)',
          '    while True:',
          '        resp = llm.chat(messages, tools=tools)',
          '        if not resp.tool_calls:',
          '            return resp.text',
          '        for call in resp.tool_calls:',
          '            result = mcp_client.execute(call.name, call.args)',
          '            messages.append({"role": "tool", "content": str(result)})'
        ],
        buggyLines: [3, 4],
        lineHints: {
          3: '巡檢任務不應載入寫入型 MCP 工具（include_write=True）',
          4: 'while True 沒有 max_steps、預算或連續失敗斷路器'
        },
        options: [
          {
            id: 'a',
            label: '在 System Prompt 裡加上「請不要陷入無窮迴圈，也不要亂呼叫退款工具」',
            correct: false,
            delta: { sla: -10, budget: -10, security: -15 },
            logOutput: ['[SIM] Soft prompt instruction bypassed after 12 consecutive 503 errors; refund_order still callable.'],
            explanation: '提示詞是機率性的「建議」，不是硬性安全邊界。只要工具還在清單位、迴圈沒有程式層上限，遲早會被觸發。'
          },
          {
            id: 'b',
            label: '將巡檢代理改為唯讀工具白名單（`include_write=False`），把 `while True` 改成有限 `max_steps`＋連續錯誤斷路器，寫入操作改獨立需人工確認流程',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] Read-only MCP toolset enforced; circuit breaker halted cleanly after 3x HTTP 503.'],
            explanation: '這才是 L4 程式層控制：工具暴露採最小權限、迴圈必設步數與連續失敗上限、高風險寫入工具強制人工確認（Human-in-the-loop）。'
          },
          {
            id: 'c',
            label: '把巡檢任務拆成 8 個平行 `/swarm` 代理同時跑，加速通過 503 錯誤',
            correct: false,
            delta: { sla: -15, budget: -18, security: -10 },
            logOutput: ['[SIM] 8 parallel agents amplified retry storm 8x against degraded upstream!'],
            explanation: '在沒有斷路器且任務高度耦合單一異常端點時開平行 `/swarm`，只會把重試風暴放大 8 倍。'
          }
        ],
        linePenalty: { sla: -10, budget: -8, security: -10 },
        successLogs: [
          '[OK] MCP 巡檢角色已鎖定唯讀白名單（移除 refund_order 等 4 個寫入工具）',
          '[OK] max_steps=12 與連續 3 次 5xx 斷路器驗證通過'
        ],
        lineBreakdown: '第 3 行 `include_write=True` 讓唯讀巡檢代理拿得到高風險寫入工具；第 4 行 `while True:` 完全缺少步數上限與失敗退避，一旦外部 API 異常就會燒光預算並誘發模型亂試其他工具。'
      },
      guardrails: {
        prompt: '依 Antigravity「Choose an agent pattern & Where you stay in control」原則，為三種情境配對正確的代理模式。',
        slots: [
          { id: 'slot-1', label: '單一明確檔案修補與重構', acceptCardId: 'c-single' },
          { id: 'slot-2', label: '同時審查互不衝突的 4 個微服務模組', acceptCardId: 'c-swarm' },
          { id: 'slot-3', label: '涉及正式庫變更或對外退款動作', acceptCardId: 'c-hitl' }
        ],
        cards: [
          {
            id: 'c-single',
            title: '單一代理循環（Single Agent Loop）',
            tag: 'Pattern',
            detail: '低協調開銷，適合單一線性且高度相依的修補',
            wrongDelta: { sla: -6, budget: -6, security: 0 },
            wrongReason: '單一線性任務用單代理最省成本且不易衝突。'
          },
          {
            id: 'c-swarm',
            title: '平行多代理（Subagents / /swarm）',
            tag: 'Parallel',
            detail: '將獨立無共享狀態的子任務分片並行，最後彙整',
            wrongDelta: { sla: -6, budget: -8, security: 0 },
            wrongReason: '平行 Swarm 只適合可獨立分片、寫入範圍不衝突的多模組任務。'
          },
          {
            id: 'c-hitl',
            title: '高風險工具強制人工核准（Approval Gate）',
            tag: 'Control',
            detail: '代理只產出變更提案與 Dry-run 結果，執行需人按確認',
            wrongDelta: { sla: -6, budget: 0, security: -14 },
            wrongReason: '不可逆或影響正式環境的寫入操作必須設人工核准關卡。'
          },
          {
            id: 'c-blind-auto',
            title: '全自動免確認寫入正式環境',
            tag: 'Anti-pattern',
            detail: '信任模型自我檢查，所有工具直接執行',
            wrongDelta: { sla: -10, budget: -6, security: -18 },
            wrongReason: '不可逆寫入若沒有硬性人工關卡，一次幻覺就會釀成線上資安或帳務事故。'
          },
          {
            id: 'c-swarm-same-file',
            title: '開 6 個代理同時改同一個設定檔',
            tag: 'Anti-pattern',
            detail: '讓多個代理競態寫入同一檔案加速',
            wrongDelta: { sla: -14, budget: -10, security: 0 },
            wrongReason: '多代理共享同檔寫入會導致覆蓋衝突與狀態不一致。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 代理編排選型與人機控制邊界已寫入平台政策'
        ],
        takeaway: '代理不是越多越強。先把工具權限切小、加上程式層步數與斷路器，再依任務獨立性決定單代理還是平行 Swarm。'
      },
      defense: {
        predictPrompt: '上線前預測：巡檢代理改為唯讀工具並加上 `max_steps=12` 後，哪個邊界情況仍可能出包？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '某個標記為「唯讀」的 MCP 工具回傳了 5MB 的原始資料表，單次就把 Context 撐爆並造成 OOM／費用暴衝',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '極佳的 L4 意識！除了讀寫權限與步數上限，工具回傳值本身也要設分頁、字元上限（truncation）與逾時保護。'
          },
          {
            id: 'b2',
            label: 'Python 的 `for` 迴圈無法在 12 步以內結束',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '限制迭代上限的迴圈必然在至多 12 步內終止。'
          },
          {
            id: 'b3',
            label: '唯讀工具會導致模型無法閱讀 JSON 格式',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '唯讀權限不影響回傳格式解析。'
          }
        ],
        selfCheckPoints: [
          '迴圈是否同時限制「最大步數」、「單次/總耗時」與「連續失敗次數」？',
          '工具回傳 payload 是否有大小上限與截斷保護？',
          '寫入型工具是否從工具清單移除或強制 Approval Gate？'
        ],
        deployLogs: [
          '[CANARY] 注入 503 故障測試：第 3 次失敗即觸發斷路器並發送告警，零寫入呼叫'
        ],
        interview: {
          role: 'AI Systems Lead（L4 面試官）',
          question: '「如果面試官請你設計一個生產級 Agent Loop，你會在程式裡寫哪四道最基本的硬性護欄？」',
          options: [
            {
              id: 'q1',
              label: '① 最小權限工具白名單與高風險人工核准；② 最大步數／Token 預算／逾時上限；③ 連續錯誤斷路器與指數退避；④ 工具輸出大小截斷與結構化稽核日誌。',
              correct: true,
              explanation: '四道皆是可落實於程式碼的硬性護欄，完全經得起 L4 逐行追問。'
            },
            {
              id: 'q2',
              label: '全部靠 System Prompt 寫清楚四條注意事項，並把模型升級到最高階推理版。',
              correct: false,
              explanation: '把安全與成本護欄寄託在文字提示而非程式碼控制，在生產環境是不合格的設計。'
            },
            {
              id: 'q3',
              label: '只在前端加一個停止按鈕，發現不對勁再請值班人員手動去按。',
              correct: false,
              explanation: '凌晨 3 點沒人盯著螢幕，必須在程式執行層自動煞車。'
            }
          ]
        }
      },
      blueprint: {
        title: '受控代理迴圈（Bounded Agent Loop）',
        pattern: '角色最小工具集 + max_steps/budget 上限 + 斷路器 + 工具回傳截斷 + 高風險人工關卡。',
        antiPattern: '`while True` 無上限迴圈配上全開寫入權限的 MCP 工具集。',
        checklist: [
          '讀寫分離：巡檢代理不掛載任何寫入工具',
          '步數、時間、連續失敗三種終止條件缺一不可',
          '工具回傳需截斷並紀錄結構化稽核 Log'
        ],
        references: [
          { label: 'Antigravity Docs — How AI agents work', url: 'https://antigravity.google/docs/learn/how-agents-work/' }
        ]
      }
    }
  ];
});
