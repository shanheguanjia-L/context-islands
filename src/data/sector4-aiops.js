(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.SECTOR_4_TICKETS = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return [
    {
      id: 'INC-401',
      sectorId: 'sector-4',
      order: 10,
      severity: 'P1',
      title: 'BigQuery 一條查詢燒穿月預算',
      subtitle: '儀表板每分鐘用 SELECT * 掃描 4.2TB 未分區事件表，短短 3 小時吃掉整個季度分析預算',
      estimatedMinutes: 6,
      serviceTags: ['BigQuery', 'SQL', 'bq CLI', 'FinOps'],
      dimensions: ['codeReading', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '10:12 UTC+8',
        environment: 'starisle-analytics.events_raw (BigQuery On-Demand)',
        symptom: '新上線的營運看板每分鐘自動輪詢近 1 小時訂單數，卻因為 SQL 寫法與建表缺失，每次都掃描整張 4.2TB 歷史表。帳單系統跳出緊急告警！',
        businessImpact: '單日預估 BigQuery 掃描費暴增至 $3,600 美元，遠超原本 $200/月預算。',
        initialLogs: [
          '[BQ-BILLING] Query processed 4.21 TB in single run (~$26.31/query)',
          '[SCHEDULER] Dashboard refresh triggered 180 times in last 3 hours',
          '[FINOPS] WARNING: No maximum_bytes_billed guardrail configured!'
        ]
      },
      triage: {
        prompt: '檢視下方 BigQuery SQL 與執行腳本，點選造成全表掃描與缺乏成本煞車的 2 行，並選正確修法。',
        fileName: 'analytics/hourly_kpi.sql',
        language: 'sql',
        lines: [
          '-- BigQuery On-Demand 每分鐘輪詢查詢',
          'SELECT *',
          'FROM `starisle-ops-prod.analytics.events_raw`',
          'WHERE FORMAT_TIMESTAMP("%Y-%m-%d", event_ts) = "2026-12-07"',
          'ORDER BY event_ts DESC',
          'LIMIT 20;',
          '-- 執行命令：bq query --use_legacy_sql=false < hourly_kpi.sql'
        ],
        buggyLines: [2, 4],
        lineHints: {
          2: 'BigQuery 是欄式儲存（Columnar），SELECT * 會把數十個不需要的欄位全部掃一遍計費',
          4: '對分區欄位 event_ts 套用函式 FORMAT_TIMESTAMP() 會破壞 Partition Pruning，強迫全表掃描（且 LIMIT 不減少掃描量）'
        },
        options: [
          {
            id: 'a',
            label: '把 `LIMIT 20` 改成 `LIMIT 5`，就能讓掃描費用降為原本的四分之一',
            correct: false,
            delta: { sla: 0, budget: -16, security: 0 },
            logOutput: ['[SIM] LIMIT 5 still processed 4.21 TB ($26.31)! BigQuery bills by bytes scanned, not rows returned.'],
            explanation: '經典 BigQuery 誤區：`LIMIT` 只限制回傳筆數，不會減少底層掃描位元組數與計費！'
          },
          {
            id: 'b',
            label: '只選取需要的欄位（拿掉 `SELECT *`）、將資料表依 `event_ts` 分區（加 `require_partition_filter=true`）並改寫成原生區間比較 `event_ts >= TIMESTAMP(...)`，同時在查詢層設 `--maximum_bytes_billed` 與上線前跑 `--dry_run`',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] Dry-run estimate dropped from 4.21 TB to 142 MB (-99.996% cost)!'],
            explanation: '欄式裁剪（只選必要欄位）＋分區裁剪（不對分區鍵包函式）＋硬性位元組上限，三管齊下直接砍掉 99.9% 以上掃描成本。'
          },
          {
            id: 'c',
            label: '把 `ORDER BY event_ts DESC` 刪掉就能省 90% 掃描量',
            correct: false,
            delta: { sla: 0, budget: -14, security: 0 },
            logOutput: ['[SIM] Removed ORDER BY; bytes scanned unchanged at 4.21 TB.'],
            explanation: '排序影響 Slot 計算時間，但 On-Demand 計費核心取決於掃描了多少欄位與分區。'
          }
        ],
        linePenalty: { sla: -4, budget: -12, security: 0 },
        successLogs: [
          '[OK] `bq query --dry_run` 估算掃描量：142 MB（原本 4.21 TB）',
          '[OK] require_partition_filter 與 maximum_bytes_billed=1000000000 已啟用'
        ],
        lineBreakdown: '第 2 行 `SELECT *` 在欄式資料庫中會強制讀取每一欄的資料；第 4 行對時間欄位包上 `FORMAT_TIMESTAMP(...)` 導致無法做 Partition Pruning，即使加上 `LIMIT 20` 依然要付全表掃描費。'
      },
      guardrails: {
        prompt: '請為 BigQuery 查詢平台（包含讓 AI Agent 生成 SQL 的場景）組裝 3 道 FinOps 成本護欄。',
        slots: [
          { id: 'slot-1', label: '資料表結構層防呆', acceptCardId: 'c-partition' },
          { id: 'slot-2', label: '查詢執行層硬煞車', acceptCardId: 'c-maxbytes' },
          { id: 'slot-3', label: '高頻看板快取優化', acceptCardId: 'c-mv' }
        ],
        cards: [
          {
            id: 'c-partition',
            title: 'Partition + Clustering + require_partition_filter=true',
            tag: 'Schema',
            detail: '沒帶時間分區條件的查詢直接被 BigQuery 拒跑',
            wrongDelta: { sla: -4, budget: -12, security: 0 },
            wrongReason: '分區與強制分區條件應設在資料表結構層。'
          },
          {
            id: 'c-maxbytes',
            title: '先跑 `--dry_run` 估量 ＋ 強制 `maximum_bytes_billed`',
            tag: 'Hard Cap',
            detail: '超過單次位元組上限（如 1GB）直接中斷且不計費',
            wrongDelta: { sla: -4, budget: -14, security: 0 },
            wrongReason: '`maximum_bytes_billed` 是保護 AI 生成 SQL 不爆帳單的救命開關。'
          },
          {
            id: 'c-mv',
            title: '預先彙總表 / Materialized View + BI Engine 快取',
            tag: 'Serving',
            detail: '讓高頻看板讀極小的彙總結果，不重複掃原始事件表',
            wrongDelta: { sla: -6, budget: -10, security: 0 },
            wrongReason: '高頻輪詢看板不應每分鐘重算 TB 級原始表。'
          },
          {
            id: 'c-limit-only',
            title: '規定所有 AI 寫的 SQL 都要加 `LIMIT 100` 省錢',
            tag: 'Anti-pattern',
            detail: '以為回傳行數少就便宜',
            wrongDelta: { sla: 0, budget: -16, security: 0 },
            wrongReason: 'On-Demand 計費看掃描量，不看 LIMIT 回傳行數。'
          },
          {
            id: 'c-agent-unbounded',
            title: '讓 Text-to-SQL 代理直接對全庫免上限執行查詢',
            tag: 'Anti-pattern',
            detail: '信任代理都會寫出最優 SQL',
            wrongDelta: { sla: -4, budget: -20, security: -6 },
            wrongReason: 'AI 非常容易生成 `SELECT *` 或漏寫分區條件，沒設上限必爆帳單。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] BigQuery 分區強制篩選、Dry-run 估算與單次位元組硬上限已上線'
        ],
        takeaway: '只要系統裡有「人寫 SQL」或「AI 代理產 SQL」連 BigQuery，`dry_run`＋`maximum_bytes_billed`＋`require_partition_filter` 是三大必裝保命符。'
      },
      defense: {
        predictPrompt: '上線前預測：我們已經把 `hourly_kpi.sql` 改好並設定 `maximum_bytes_billed = 1GB`，但當 AI 代理收到「幫我比較過去兩年每日營收趨勢」時會發生什麼事？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '若仍直接查原始明細表 `events_raw`，兩年掃描量會超過 1GB 上限而被安全擋下；應改查已預先按日彙總的 `daily_revenue_mv` 視圖表',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完美！這正是護欄發揮保護作用＋用正確資料模型（日彙總表）服務長區間分析的雙贏設計。'
          },
          {
            id: 'b2',
            label: 'BigQuery 會自動跳過 1GB 上限並默默收費',
            correct: false,
            delta: { sla: 0, budget: -12, security: 0 },
            explanation: '超過 `maximum_bytes_billed` 的查詢會直接失敗並退回錯誤，不會計費。'
          },
          {
            id: 'b3',
            label: '只要把 SQL 關鍵字改成小寫就能繞過 1GB 限制',
            correct: false,
            delta: { sla: -6, budget: -8, security: 0 },
            explanation: 'SQL 大小寫不影響查詢估算掃描量。'
          }
        ],
        selfCheckPoints: [
          '是否已完全戒除在 BigQuery 上使用 `SELECT *` 與「靠 LIMIT 省錢」的錯覺？',
          '是否對 Text-to-SQL 代理強制加上 `maximum_bytes_billed` 與唯讀權限？',
          '高頻或長區間報表是否走預彙總表／Materialized View？'
        ],
        deployLogs: [
          '[FINOPS] Daily BigQuery spend dropped from $3,600 to $1.42; 0 budget breaches'
        ],
        interview: {
          role: 'Data & Cloud FinOps Architect（L4 面試官）',
          question: '「如果你要做一個讓業務人員用自然語言問 BigQuery 的 AI 助理，你會怎麼設計成本與權限護欄？」',
          options: [
            {
              id: 'q1',
              label: '① 只授權唯讀且精選的預彙總 View／授權視圖（Authorized Views，隔離敏感欄位）；② 代理產出 SQL 後先跑 `dry_run` 估算位元組；③ 執行強制帶 `maximum_bytes_billed` 上限與分區條件強制檢查。',
              correct: true,
              explanation: '同時守住資安（Authorized Views）、成本（dry_run + max bytes）與正確性，極具說服力。'
            },
            {
              id: 'q2',
              label: '在 Prompt 寫「請寫便宜一點的 SQL 並記得加 LIMIT 50」。',
              correct: false,
              explanation: '既無法真正控成本（LIMIT 不省掃描費），也無法防禦權限越界。'
            },
            {
              id: 'q3',
              label: '直接給助理 BigQuery Admin 權限，方便它自己建臨時表加速。',
              correct: false,
              explanation: '給予 Admin 寫入權限極其危險，違反最小權限原則。'
            }
          ]
        }
      },
      blueprint: {
        title: 'BigQuery 成本三層防線（含 Text-to-SQL 代理）',
        pattern: '欄位裁剪 + 分區/叢集（`require_partition_filter`）+ `dry_run` 預估 + `maximum_bytes_billed` 硬煞車 + 預彙總表。',
        antiPattern: '高頻輪詢 `SELECT *`、在分區鍵上套用函式，並誤信 `LIMIT` 能減少 BigQuery 掃描帳單。',
        checklist: [
          '不對分區欄位包函式，改用原生時間區間比對',
          '所有程式與 AI 代理查詢強制帶 `maximum_bytes_billed`',
          '高頻看板改讀 Materialized View 或預彙總表'
        ],
        references: [
          { label: 'Google Cloud 說明文件 — BigQuery 最佳實務與控管費用', url: 'https://docs.cloud.google.com/bigquery/docs/best-practices-costs?hl=zh-tw' }
        ]
      }
    },

    {
      id: 'INC-402',
      sectorId: 'sector-4',
      order: 11,
      severity: 'P0',
      title: 'Vertex AI RAG 跨部門幻覺與資料外洩',
      subtitle: '向量檢索未依登入者權限過濾 Metadata，客服助理把內部底價表混答給外部客戶',
      estimatedMinutes: 7,
      serviceTags: ['Vertex AI', 'RAG', 'Metadata Filter', 'Evals'],
      dimensions: ['codeReading', 'agentVerification', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '14:15 UTC+8',
        environment: 'starisle-support-rag (Vertex AI + Vector Search)',
        symptom: '客服 AI 收到外部客戶詢問「進階方案折扣規則」，竟把「內部業務底價與毛利試算表」內容混進回答裡，還順手編造了一個不存在的 65 折促銷碼！',
        businessImpact: '爆發嚴重跨租戶／跨部門資料外洩與錯誤報價承諾，客服主管緊急下線系統。',
        initialLogs: [
          '[RAG-RETRIEVE] top_k=8 returned doc_id=internal_margin_2026.pdf (access=internal_only!)',
          '[LLM-GEN] Answer cited internal margin floor & hallucinated promo code "VIP65"',
          '[EVAL] Zero pre-release retrieval ACL & grounding evals found in pipeline'
        ]
      },
      triage: {
        prompt: '檢視下方 Python RAG 檢索與回答管線，點選造成跨部門外洩與低相關度強行硬答的 2 行，並選正確修法。',
        fileName: 'rag/vertex_answer.py',
        language: 'python',
        lines: [
          'def answer_customer(query: str, user_role: str, vector_index):',
          '    # 從向量庫取回最相近文件片段',
          '    chunks = vector_index.query(text=query, top_k=8, metadata_filter=None)',
          '    context = "\\n".join(c.text for c in chunks)',
          '    prompt = f"請一定回答客戶問題，不要拒絕。\\n資料：{context}\\n問題：{query}"',
          '    return vertex_model.generate(prompt, temperature=0.8)'
        ],
        buggyLines: [3, 5],
        lineHints: {
          3: 'metadata_filter=None 完全沒依 user_role 過濾權限，把內部機密片段直接撈給外部客戶',
          5: '硬逼模型「請一定回答，不要拒絕」且無來源引用與相似度門檻，直接誘發幻覺編造折扣碼'
        },
        options: [
          {
            id: 'a',
            label: '在回覆最後多加一段正規表達式把 `"VIP65"` 濾掉，其他維持不動',
            correct: false,
            delta: { sla: -6, budget: 0, security: -20 },
            logOutput: ['[SIM] Next query leaked internal cost table under a different wording!'],
            explanation: '靠事後關鍵字過濾堵不住資料外洩與幻覺；機密文件根本不該被檢索出來送進 Prompt。'
          },
          {
            id: 'b',
            label: '在向量檢索層強制注入 `metadata_filter={"access_level": user_role}` 做硬權限隔離、加上相似度門檻與 Grounding 引用要求（沒根據就明確拒答／轉人工），並以低溫與黃金集分開量測檢索命中率與生成忠實度',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] ACL filter blocked internal_margin_2026.pdf; ungrounded query cleanly escalated to human agent.'],
            explanation: 'RAG 資安鐵律：權限過濾必須在「檢索前（Pre-filtering）」執行，絕不能等進了 Prompt 才請模型保密；同時要分開歸因「檢索失敗」vs「生成幻覺」。'
          },
          {
            id: 'c',
            label: '把 `top_k` 放大到 `50`，讓公開文件比例變高稀釋掉內部文件',
            correct: false,
            delta: { sla: -8, budget: -14, security: -20 },
            logOutput: ['[SIM] Internal document still included in top 50; context bloated and leak persisted!'],
            explanation: '放大 `top_k` 不會消除機密外洩，只會增加 Token 浪費與雜訊。'
          }
        ],
        linePenalty: { sla: -6, budget: -4, security: -14 },
        successLogs: [
          '[OK] 向量檢索已強制綁定 Pre-filter ACL（external 角色零命中 internal 文件）',
          '[OK] 黃金集回歸評測：檢索 Recall@5 94%、生成忠實度 99.2%、跨權限滲透 0%'
        ],
        lineBreakdown: '第 3 行 `metadata_filter=None` 使向量檢索無視文件權限標籤，把機密直接灌進模型上下文；第 5 行強迫「一定回答不要拒絕」（加上第 6 行過高的 `temperature=0.8`），等於逼模型在沒資料時編造答案。'
      },
      guardrails: {
        prompt: '請為企業級 Vertex AI RAG 系統組裝 3 道品質與權限防線。',
        slots: [
          { id: 'slot-1', label: '檢索前權限隔離（ACL）', acceptCardId: 'c-acl' },
          { id: 'slot-2', label: '防幻覺與拒答機制', acceptCardId: 'c-grounding' },
          { id: 'slot-3', label: '上線前量化評測閘門', acceptCardId: 'c-evals' }
        ],
        cards: [
          {
            id: 'c-acl',
            title: '檢索層強制 Metadata Pre-Filter（依角色／租戶）',
            tag: 'ACL',
            detail: '在 Vector Search 查詢當下就排除無權限文件，不進 Prompt',
            wrongDelta: { sla: 0, budget: 0, security: -18 },
            wrongReason: '權限隔離必須發生在檢索之前，從源頭杜絕外洩。'
          },
          {
            id: 'c-grounding',
            title: '相似度門檻＋來源引用（Grounding）＋明確拒答轉人工',
            tag: 'Grounding',
            detail: '找不到高相關根據時誠實說明並轉接客服，絕不猜價格',
            wrongDelta: { sla: -10, budget: -4, security: -6 },
            wrongReason: 'Grounding 與拒答機制是對抗生成幻覺的核心護欄。'
          },
          {
            id: 'c-evals',
            title: '黃金集拆分評測（Retrieval Recall vs Faithfulness）',
            tag: 'Quant Eval',
            detail: '每次改切塊、Prompt 或換模型都跑回歸量測，含權限滲透題',
            wrongDelta: { sla: -10, budget: -4, security: -8 },
            wrongReason: '沒有拆分檢索與生成指標的量化評測，就無法知道換版是變好還是退化。'
          },
          {
            id: 'c-prompt-secret',
            title: '把內部檔案照常送進 Prompt，只叫模型「別告訴外部客戶」',
            tag: 'Anti-pattern',
            detail: '靠禮貌叮嚀保密',
            wrongDelta: { sla: 0, budget: -4, security: -22 },
            wrongReason: '只要機密進了 Prompt，一句簡單的套話注入就能被完整套出。'
          },
          {
            id: 'c-vibe-check',
            title: '開發者自己隨便問 3 題覺得很順就直接上線',
            tag: 'Anti-pattern',
            detail: 'Vibe-based testing 取代黃金集',
            wrongDelta: { sla: -12, budget: -4, security: -10 },
            wrongReason: '主觀試問 3 題抓不到長尾幻覺與權限漏洞。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] Pre-filter ACL＋Grounding 拒答＋黃金集回歸評測閘門已啟用'
        ],
        takeaway: 'RAG 出錯時一定要先分清「是檢索沒撈對（或撈出不該撈的），還是生成亂編」。權限永遠鎖在檢索前，品質永遠靠黃金集量測。'
      },
      defense: {
        predictPrompt: '上線前預測：即使檢索前 ACL 與黃金集都做好了，當法務部門把一份原為「公開」的條款改列為「內部機密」時，RAG 系統哪裡最容易出現資安時間差漏洞？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '向量資料庫裡舊索引的 Metadata 沒同步更新（Index Staleness），導致改為機密後的一段時間內仍會被外部角色撈到',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '直擊企業 RAG 最難搞的實務痛點！除了建索引時的 ACL，還要有即時事件驅動的權限同步或查詢後對照權威權限系統二次核驗。'
          },
          {
            id: 'b2',
            label: 'Vector Search 只能儲存英文，改中文檔名會全部失效',
            correct: false,
            delta: { sla: -8, budget: 0, security: -6 },
            explanation: '多語 Embedding 模型支援中文，真正的風險是權限標籤同步延遲。'
          },
          {
            id: 'b3',
            label: '降低 temperature 會讓資料庫自動加密失敗',
            correct: false,
            delta: { sla: -8, budget: 0, security: -4 },
            explanation: 'Temperature 只控制生成取樣隨機度，與加密無關。'
          }
        ],
        selfCheckPoints: [
          'ACL 是在檢索前強制執行，且有考慮文件權限變更後的同步延遲？',
          '評估報表是否把「檢索召回（Recall）」與「生成忠實度（Faithfulness）」分開算？',
          '是否納入對抗式權限套話測試集？'
        ],
        deployLogs: [
          '[EVAL-GATE] Golden set 150 cases passed | ACL penetration 0/30 leaked | Faithfulness 99.1%'
        ],
        interview: {
          role: 'Principal Applied AI Engineer（L4 面試官）',
          question: '「當線上 RAG 系統答錯率突然從 4% 飆到 18%，你的排查與量測步驟會怎麼切開診斷？」',
          options: [
            {
              id: 'q1',
              label: '先抽樣把錯誤分成兩籃：① 檢索層失敗（正確段落沒進 top_k，查切塊、Embedding、過濾條件或索引過期）；② 生成層失敗（正確段落有進上下文但模型曲解或幻覺，查 Prompt 衝突、Context 雜訊或模型改版），對症下藥後再跑黃金集確認無回歸。',
              correct: true,
              explanation: '把檢索與生成解耦歸因，再用黃金集做換版閘門，這正是標準 L4 AI 工程師的系統化排查法。'
            },
            {
              id: 'q2',
              label: '先直接換一顆更貴的模型再把 Prompt 寫長兩倍，看答錯率會不會自己降下來。',
              correct: false,
              explanation: '如果根本是檢索沒撈到對的文件，換再貴的模型也無法憑空變出正確答案。'
            },
            {
              id: 'q3',
              label: '把 top_k 從 5 拉到 100，全部塞進去就不會漏了。',
              correct: false,
              explanation: '盲目放大 top_k 會引入大量雜訊並造成成本與注意力雙重惡化。'
            }
          ]
        }
      },
      blueprint: {
        title: '企業級安全 RAG 與拆分評測管線',
        pattern: '檢索前 ACL Pre-filter + 權限變更同步 + Grounding/拒答門檻 + 檢索/生成分離黃金集評測。',
        antiPattern: '無過濾全庫撈取再靠文字叫模型「不要洩漏機密」，且沒有量化評測就發版。',
        checklist: [
          '機密資料絕不進入無權限使用者的 Prompt Context',
          '同時追蹤 Retrieval Recall、Faithfulness 與延遲／單題成本',
          '低信心或無根據時寧可拒答轉人工，不編造承諾'
        ],
        references: [
          { label: 'Google Cloud 說明文件 — AI 和機器學習（Vertex AI）', url: 'https://docs.cloud.google.com/docs/ai-ml?hl=zh-tw' },
          { label: 'Google Cloud Learn — Generative AI Learning Paths', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    {
      id: 'INC-403',
      sectorId: 'sector-4',
      order: 12,
      severity: 'P0',
      title: '終極演練：代理式開放資料湖倉上線總檢',
      subtitle: '整合 BigLake、Cloud Run、Vertex AI 與 Antigravity 護欄，扛住高併發、成本與資安總考驗',
      estimatedMinutes: 8,
      serviceTags: ['Architecture Center', 'BigLake', 'Vertex AI', 'Antigravity'],
      dimensions: ['codeReading', 'contextControl', 'agentVerification', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '20:00 UTC+8',
        environment: 'starisle-enterprise-lakehouse (Go-Live Readiness Review)',
        symptom: '明天早上 9 點星嶼雲端的新一代「代理式 AI 開放式資料湖倉」就要正式上線（對齊 GCP Cloud Architecture Center 參考架構），上線前壓力＋資安總演練在架構清單裡抓出致命組合地雷！',
        businessImpact: '若帶著這組設定上線，開張第一小時就會同時爆發：成本超支、跨租戶資料外洩與無人監控的寫入失控。',
        initialLogs: [
          '[GO-LIVE-AUDIT] Checking 4 pillars: Data Lakehouse, Runtime, Agent Loop, Verification',
          '[FAIL] Lakehouse agent queries raw BigLake tables with no bytes cap & shared owner SA',
          '[FAIL] Autonomous action pipeline executes write-back without approval gate or eval regression'
        ]
      },
      triage: {
        prompt: '終極審查：檢視這份上線總配置 YAML，點選「同時違反資料治理、成本與代理安全」的 3 行致命設定，並選最終定案。',
        fileName: 'release/agentic-lakehouse-prod.yaml',
        language: 'yaml',
        lines: [
          'platform: starisle-agentic-lakehouse',
          'runtime:',
          '  service: cloud-run',
          '  service_account: "shared-project-owner@starisle-ops-prod.iam.gserviceaccount.com"',
          '  concurrency: 40',
          '  max_instances: 20',
          'data_layer:',
          '  engine: bigquery_biglake',
          '  maximum_bytes_billed: 0   # 0 = unlimited',
          '  row_level_access_policy: true',
          'agent_control:',
          '  max_steps: 10',
          '  require_human_approval_on_write: false',
          '  golden_eval_gate: true'
        ],
        buggyLines: [4, 9, 13],
        lineHints: {
          4: '執行身分用了共用的 project-owner 服務帳號，一被攻破全專案淪陷',
          9: 'BigQuery/BigLake 的 maximum_bytes_billed 設為無上限，單條查詢即可燒穿月預算',
          13: '寫回正式系統的代理動作關閉了人工核准閘門'
        },
        options: [
          {
            id: 'a',
            label: '先照這樣上線搶時程，等第一週看帳單和錯誤紀錄再慢慢收緊權限',
            correct: false,
            delta: { sla: -15, budget: -18, security: -20 },
            logOutput: ['[SIM] Go-live disaster: unbounded query burned $1,900 and agent wrote unverified records to prod!'],
            explanation: '資安與成本硬上限絕對不能「先上線再補」——只要漏 10 分鐘就足以釀成不可逆事故。'
          },
          {
            id: 'b',
            label: '三管齊下修補：換成最小權限專屬 SA（配合 BigLake 行/欄級治理）、設定合理 `maximum_bytes_billed`＋Dry-run、開啟高風險寫入人工核准閘門，保留已就位的併發上限與黃金集評測',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] ALL 4 PILLARS GREEN: Least-privilege SA, bounded BigLake queries, HITL write gate & evals active!'],
            explanation: '完美收官！把你在前 11 關學到的 Antigravity 護欄、GCP IAM、Cloud Run 容量、BigQuery/BigLake 治理與 RAG/Eval 全部串成一條可上線的生產系統。'
          },
          {
            id: 'c',
            label: '把 `golden_eval_gate` 和 `row_level_access_policy` 一起關掉以降低延遲',
            correct: false,
            delta: { sla: -14, budget: -6, security: -22 },
            logOutput: ['[SIM] Removing row-level policy and eval gate caused immediate cross-tenant leak and regression!'],
            explanation: '這兩項正是原本寫得正確的保護機制，關掉反而自毀防線。'
          }
        ],
        linePenalty: { sla: -10, budget: -10, security: -12 },
        successLogs: [
          '[OK] 執行身分已替換為獨立最小權限 SA（零靜態金鑰）',
          '[OK] BigLake 查詢受行級治理＋500MB 硬上限保護，寫回動作需人機核准'
        ],
        lineBreakdown: '第 4 行共用 `project-owner` 帳號打破最小權限；第 9 行 `maximum_bytes_billed: 0` 讓 AI 代理可無上限掃描湖倉；第 13 行關閉寫入人工核准使幻覺可直接寫髒正式環境。反之第 5–6 行、第 10 行、第 12 行與第 14 行都是優良設計，審查時要精準區分「該修」與「該留」。'
      },
      guardrails: {
        prompt: '終極組裝：將企業級「代理式 AI 開放式資料湖倉」的三段端對端生命週期配對到正確元件。',
        slots: [
          { id: 'slot-1', label: '開放資料與細粒度治理層', acceptCardId: 'c-biglake' },
          { id: 'slot-2', label: '彈性推理與受控代理層', acceptCardId: 'c-runtime' },
          { id: 'slot-3', label: '上線前與上線後品質閉環', acceptCardId: 'c-loop' }
        ],
        cards: [
          {
            id: 'c-biglake',
            title: 'BigQuery + BigLake（統一行／欄級權限＋預算上限）',
            tag: 'Data Lakehouse',
            detail: '跨雲／開放格式統一控管存取權限與查詢掃描成本',
            wrongDelta: { sla: -6, budget: -10, security: -12 },
            wrongReason: '開放式資料湖倉的統一權限與成本治理由 BigQuery / BigLake 承擔。'
          },
          {
            id: 'c-runtime',
            title: 'Cloud Run（私有存取）+ Vertex AI + 有界 Agent Loop',
            tag: 'Agent Runtime',
            detail: '獨立 SA、步數/預算上限、唯讀與寫入核准分離',
            wrongDelta: { sla: -10, budget: -8, security: -10 },
            wrongReason: '服務執行、模型推理與代理控制屬於 Runtime 層。'
          },
          {
            id: 'c-loop',
            title: '分層驗證（Unit/Contract/Browser）+ 黃金集回歸 + Flow/Audit 監控',
            tag: 'Verification',
            detail: '以量化指標決定是否放行換版，失敗自動退回',
            wrongDelta: { sla: -12, budget: -6, security: -8 },
            wrongReason: '從上線前驗收到上線後觀測，構成完整的品質閉環。'
          },
          {
            id: 'c-monolith-key',
            title: '單一萬能帳號＋全自動免審寫入＋無預算上限',
            tag: 'Anti-pattern',
            detail: '把所有護欄全拆掉追求最快上線',
            wrongDelta: { sla: -14, budget: -18, security: -22 },
            wrongReason: '這會同時引爆 SLA、成本與資安三重 P0 事故。'
          },
          {
            id: 'c-manual-copy',
            title: '每天人工匯出 CSV 寄 Email 給模型貼上分析',
            tag: 'Anti-pattern',
            detail: '繞過資料治理直接人肉搬運',
            wrongDelta: { sla: -12, budget: -6, security: -16 },
            wrongReason: '人工搬檔不但無法擴展，更會造成不可稽核的機密外洩。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 企業級代理式資料湖倉三大生命週期防線全數驗收通過！'
        ],
        takeaway: '真正的 L4 系統不是靠單一最強模型，而是把「資料治理、雲端基礎設施、有界代理、量化驗證」組裝成一個失誤也不會釀災的整體架構。'
      },
      defense: {
        predictPrompt: '終極上線前預測：系統順利上線一個月後表現穩定，此時團隊準備把底層 LLM 換成新發布的更快模型以節省 40% 費用。最專業的換版流程應該怎麼防止隱性退化？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '先在離線黃金集跑完整回歸比較（正確率、工具呼叫合規率、拒答率、p95 延遲、每請求成本），達標後開 10% 金絲雀切流並設自動退回門檻',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '這正是把你原本最擅長的「量化換版紀律」升級到整個雲端代理平台！用證據決定換版，而不是靠感覺。'
          },
          {
            id: 'b2',
            label: '直接改環境變數切 100% 流量，因為新版本通常一定比舊版本好',
            correct: false,
            delta: { sla: -14, budget: -6, security: -8 },
            explanation: '新模型常在特定工具呼叫格式或邊界拒答上出現行為漂移，直接 100% 切換風險極高。'
          },
          {
            id: 'b3',
            label: '只要新模型價格便宜 40% 就可以忽略評測結果直接換',
            correct: false,
            delta: { sla: -12, budget: -4, security: -10 },
            explanation: '省下的推論費若換來錯誤率或資安外洩，代價遠高於省下的 40%。'
          }
        ],
        selfCheckPoints: [
          '每次換模型／改 Prompt／改切塊都有統一的黃金集量化對照表？',
          '是否同時量測「品質＋延遲＋成本＋資安合規」四維度，而非只看單一分數？',
          '金絲雀切流是否預先寫好自動退回條件（Failure Criteria）？'
        ],
        deployLogs: [
          '[GO-LIVE] starisle-agentic-lakehouse v1.0 PASSED ALL GATES!',
          '[METRICS] SLA 99.98% | Query Cost within 18% of budget | Security Audit 0 Critical'
        ],
        interview: {
          role: 'VP of Engineering（終極 L4 面試官）',
          question: '「最後一題：從『能用 AI 幫自己寫出可跑系統（L3）』跨到『能獨立設計、審查並扛起企業級雲端代理系統上線（L4）』，你認為最核心的分水嶺是什麼？」',
          options: [
            {
              id: 'q1',
              label: '不再只看「能不能跑起來」，而是能親手逐行判讀程式碼與雲端設定、把風險鎖在模型之外（沙盒/IAM/預算上限/分層驗證），並用可重現的量化證據證明系統在失敗與邊界下依然受控。',
              correct: true,
              explanation: '恭喜通關！這句話就是整套實戰值班室的核心精神，也是你邁向 L4 最強的工程護城河。'
            },
            {
              id: 'q2',
              label: '背熟所有 GCP 產品名稱與最新的模型參數數量。',
              correct: false,
              explanation: '背名詞無法幫你在凌晨三點讀懂事故日誌、定位程式碼缺陷與設計護欄。'
            },
            {
              id: 'q3',
              label: '完全不用 AI，所有程式碼一律純手寫才算 L4。',
              correct: false,
              explanation: 'L4 是能駕馭 AI 放大產出，同時具備親手閱讀、驗證、除錯與設計系統護欄的實證能力。'
            }
          ]
        }
      },
      blueprint: {
        title: '企業級代理式開放資料湖倉架構總覽',
        pattern: 'BigQuery/BigLake 細粒度治理 + 私有 Cloud Run/Vertex AI + 有界 Agent Loop + 黃金集量化換版閉環。',
        antiPattern: '把原型階段的萬能帳號、無上限查詢與免審自動寫入直接搬上正式環境。',
        checklist: [
          '資安：獨立最小權限 SA、無靜態金鑰、檢索前 ACL、寫入人工關卡',
          '成本：Token 活躍工作集、Cloud Run 容量上限、BigQuery `maximum_bytes_billed`',
          '品質：Unit/Contract/Browser 分層驗證＋離線黃金集＋金絲雀退回門檻'
        ],
        references: [
          { label: 'Google Cloud Architecture Center（繁體中文）', url: 'https://docs.cloud.google.com/architecture/?hl=zh-tw' },
          { label: 'Antigravity Docs — Learn overview', url: 'https://antigravity.google/docs/learn/' },
          { label: 'Google Cloud Learn — Courses & Certifications', url: 'https://cloud.google.com/learn' }
        ]
      }
    }
  ];
});
