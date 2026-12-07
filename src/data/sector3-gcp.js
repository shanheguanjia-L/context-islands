(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.SECTOR_3_TICKETS = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return [
    {
      id: 'INC-301',
      sectorId: 'sector-3',
      order: 7,
      severity: 'P1',
      title: 'Cloud Run 冷啟動雪崩與帳單雙爆',
      subtitle: '併發數設成 1 又沒設上限與最小常駐，尖峰瞬間起出 480 個實例拖垮下游資料庫',
      estimatedMinutes: 7,
      serviceTags: ['Cloud Run', 'gcloud CLI', 'Autoscaling'],
      dimensions: ['codeReading', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '12:03 UTC+8',
        environment: 'asia-east1 / starisle-quote-api (Cloud Run)',
        symptom: '午間流量剛進來，Cloud Run 實例數在 40 秒內從 0 暴衝到 480 台，不只每個新請求苦等 7 秒冷啟動，連帶把後端 PostgreSQL 的 100 條連線池全部打爆，帳單儀表板飆紅。',
        businessImpact: 'API 503 錯誤率達 62%，下游資料庫拒絕所有新連線。',
        initialLogs: [
          '[CLOUD-RUN] Active instances scaled 0 -> 480 in 38s (concurrency=1)',
          '[POSTGRES] FATAL: sorry, too many clients already (max_connections=100)',
          '[BILLING] Projected monthly Cloud Run spend jumped +420%'
        ]
      },
      triage: {
        prompt: '檢視下方 `gcloud run deploy` 指令，點選造成實例暴衝與連線池雪崩的 2 行參數，並選出正確調校方案。',
        fileName: 'deploy/cloud-run-deploy.sh',
        language: 'bash',
        lines: [
          'gcloud run deploy starisle-quote-api \\',
          '  --image="asia-east1-docker.pkg.dev/starisle-ops-prod/app/quote-api:v4" \\',
          '  --region="asia-east1" \\',
          '  --concurrency=1 \\',
          '  --min-instances=0 \\',
          '  --max-instances=1000 \\',
          '  --memory="1Gi" \\',
          '  --timeout=60'
        ],
        buggyLines: [4, 6],
        lineHints: {
          4: '對 I/O 密集 API 設 concurrency=1，等於每多 1 個同時請求就多開 1 台容器',
          6: 'max-instances=1000 遠超過下游資料庫連線承受力且失去成本天花板'
        },
        options: [
          {
            id: 'a',
            label: '把 `--memory` 加大到 `8Gi`，維持 `--concurrency=1` 讓每台機器更強',
            correct: false,
            delta: { sla: -10, budget: -18, security: 0 },
            logOutput: ['[SIM] Still spawned 480 instances, now each costing 8x memory! Postgres still crashed.'],
            explanation: '問題不是單一請求缺記憶體，而是 `concurrency=1` 讓每條 I/O 請求獨佔整個實例並放大下游連線數。'
          },
          {
            id: 'b',
            label: '依 I/O 併發能力將 `--concurrency` 調高（如 40–80）、依資料庫連線上限倒推 `--max-instances`（如 15）、為核心 API 設 `--min-instances=1` 消滅冷啟動，並縮短 `--timeout` 至合理值（如 60s）',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] Instances stayed within 1..15; DB connections capped at 75/100; p95 latency 180ms.'],
            explanation: 'Cloud Run 擴縮容的核心公式：`最大實例數 × 單實例 DB 連線池 ≤ 資料庫安全連線上限`，同時用適當的 `concurrency` 吃下高併發、避免冷啟動與帳單失控。'
          },
          {
            id: 'c',
            label: '將 `--min-instances` 直接設為 `200` 永遠預熱，確保零冷啟動',
            correct: false,
            delta: { sla: -4, budget: -22, security: 0 },
            logOutput: ['[SIM] Idle burn rate skyrocketed 24/7; Postgres connections still exhausted immediately!'],
            explanation: '常駐 200 台會造成極高的閒置帳單，且若未控連線池會直接把資料庫壓垮。'
          }
        ],
        linePenalty: { sla: -8, budget: -10, security: 0 },
        successLogs: [
          '[OK] concurrency=50, min-instances=1, max-instances=15, timeout=60s 已套用',
          '[OK] 壓力測試 500 req/s：實例穩定在 11 台、Postgres 連線 55/100、零 503'
        ],
        lineBreakdown: '第 4 行 `--concurrency=1` 在非阻塞 I/O 的 Web API 上會讓每個併發請求都觸發新容器冷啟動；第 6 行 `--max-instances=1000` 既沒保護下游資料庫連線上限，也沒守住雲端成本天花板。'
      },
      guardrails: {
        prompt: '請為 Cloud Run 正式服務組裝「性能 × 穩定 × 成本」三合一防線。',
        slots: [
          { id: 'slot-1', label: '容量與連線保護上限', acceptCardId: 'c-max-cap' },
          { id: 'slot-2', label: '尖峰與冷啟動平衡', acceptCardId: 'c-warm' },
          { id: 'slot-3', label: '慢請求快速止血', acceptCardId: 'c-timeout' }
        ],
        cards: [
          {
            id: 'c-max-cap',
            title: '依下游 DB 連線數反推 max-instances',
            tag: 'Capacity Math',
            detail: '確保 `max_instances × pool_size < DB max_connections`',
            wrongDelta: { sla: -10, budget: -8, security: 0 },
            wrongReason: 'max-instances 是保護下游資料庫與帳單的硬上限。'
          },
          {
            id: 'c-warm',
            title: 'min-instances=1 + 合理 concurrency + Startup CPU Boost',
            tag: 'Latency',
            detail: '用低成本常駐 1 台吸收首波流量，並加速擴容啟動',
            wrongDelta: { sla: -8, budget: -8, security: 0 },
            wrongReason: '低常駐實例搭配 Startup CPU Boost 可有效壓平冷啟動尖刺。'
          },
          {
            id: 'c-timeout',
            title: '短 Request Timeout + 請求層級預算告警',
            tag: 'Resilience',
            detail: '將 API timeout 壓在 30–60s，避免殭屍請求佔滿併發槽',
            wrongDelta: { sla: -8, budget: -8, security: 0 },
            wrongReason: '合理 timeout 可防止上游異常拖死全部工作執行緒。'
          },
          {
            id: 'c-unauth',
            title: '加上 `--allow-unauthenticated` 讓內部管理 API 公開存取',
            tag: 'Anti-pattern',
            detail: '省去 IAM Invoker 設定',
            wrongDelta: { sla: 0, budget: -6, security: -20 },
            wrongReason: '內部服務開無驗證公開存取會立刻成為資安與刷流量破口。'
          },
          {
            id: 'c-no-limit',
            title: '關閉所有擴容限制，讓雲端無限自動擴展',
            tag: 'Anti-pattern',
            detail: '相信 Serverless 永遠不會爆',
            wrongDelta: { sla: -10, budget: -18, security: 0 },
            wrongReason: '無上限擴展在 DDoS 或迴圈 bug 發生時會瞬間產生天價帳單。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] Cloud Run 容量上限、冷啟動緩衝與 Timeout 規則全數通過壓測'
        ],
        takeaway: 'Serverless 不是不用算容量。一定要拿計算機算出「實例上限 × 連線池」與「最壞情境每小時帳單」。'
      },
      defense: {
        predictPrompt: '上線前預測：把 `--concurrency` 調高到 60 後，如果這個 Python FastAPI 服務裡面藏了一段同步阻塞的 CPU 密集 PDF 轉檔函式，會發生什麼事？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '單一實例的 event loop / CPU 被阻塞，同實例上其餘 59 個健康請求全部跟著排隊逾時（Head-of-line blocking）',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完全正確！高 concurrency 只適合非阻塞 I/O；CPU 密集任務應拆成獨立的 Cloud Run Job／Worker（配低 concurrency 與專屬 CPU），避免拖累線上 API。'
          },
          {
            id: 'b2',
            label: 'Cloud Run 會自動把 Python 編譯成 Go 解決阻塞',
            correct: false,
            delta: { sla: -10, budget: -4, security: 0 },
            explanation: 'Cloud Run 只負責容器調度，不會改寫你的語言執行模型。'
          },
          {
            id: 'b3',
            label: '只會讓 PDF 檔案變大，其他請求不受影響',
            correct: false,
            delta: { sla: -10, budget: -4, security: 0 },
            explanation: '共享同一實例 CPU/Event Loop 時，重計算會直接拖慢同實例所有併發請求。'
          }
        ],
        selfCheckPoints: [
          'API（高併發 I/O）與背景重運算（PDF／批次推論）是否拆分成不同服務或 Cloud Run Jobs？',
          '是否已量化計算 `max_instances × DB pool`？',
          '是否設定 Cloud Billing Budget Alert？'
        ],
        deployLogs: [
          '[CANARY] Cloud Run revision v5 serving 100% traffic; p99=240ms; est. monthly cost -68%'
        ],
        interview: {
          role: 'GCP Cloud Architect（L4 面試官）',
          question: '「在 Cloud Run 設計架構時，你如何決定一個服務的 `concurrency` 與 `max-instances`？」',
          options: [
            {
              id: 'q1',
              label: '先看工作負載類型（I/O 密集設高 concurrency、CPU/記憶體密集設低值或拆 Job）並壓測單實例在目標 p95 下的極限；再用下游瓶頸（DB 連線數／第三方限流）與帳單上限反推 `max-instances`。',
              correct: true,
              explanation: '結合工作負載特性、壓測數據與下游／預算雙重約束，標準 L4 架構師答法。'
            },
            {
              id: 'q2',
              label: '全部服務一律套用官方預設值不用改，因為 Google 已經算好了。',
              correct: false,
              explanation: '官方預設值不知道你的下游資料庫連線上限或單次請求記憶體消耗。'
            },
            {
              id: 'q3',
              label: '一律設 concurrency=1 最乾淨，這樣就不會有執行緒安全問題。',
              correct: false,
              explanation: '對多數 Web API 設為 1 會造成嚴重冷啟動與成本浪費。'
            }
          ]
        }
      },
      blueprint: {
        title: 'Cloud Run 容量與成本雙護欄',
        pattern: 'I/O 與重計算拆分 + 壓測定 concurrency + 下游連線反推 max-instances + 低常駐 min-instances。',
        antiPattern: 'I/O API 設 `concurrency=1` 且不限 `max-instances`，讓冷啟動與資料庫連線同時爆炸。',
        checklist: [
          '算清楚 `max_instances × pool_size < DB limit`',
          '核心對外 API 設 `min-instances >= 1` 與合理 timeout',
          '內部服務保持 `--no-allow-unauthenticated` 走 IAM 驗證'
        ],
        references: [
          { label: 'Google Cloud 說明文件 — Cloud Run 設定並行處理', url: 'https://docs.cloud.google.com/run/docs/configuring/concurrency?hl=zh-tw' },
          { label: 'Google Cloud Learn — Cloud Engineer Path', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    {
      id: 'INC-302',
      sectorId: 'sector-3',
      order: 8,
      severity: 'P1',
      title: 'GKE／VPC 跨區與 Google API 斷線謎案',
      subtitle: '私有子網拔掉對外公網 IP 後，Pod 連不到 Vertex AI 與 Cloud Storage，Flow Logs 揭露真相',
      estimatedMinutes: 7,
      serviceTags: ['VPC', 'GKE', 'Firewall', 'Flow Logs'],
      dimensions: ['codeReading', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '15:40 UTC+8',
        environment: 'vpc-starisle-prod / subnet-asia-east1-private',
        symptom: '資安強化把 GKE 節點的外部公網 IP 全部移除後，內網服務互連正常，但呼叫 `storage.googleapis.com` 與 `aiplatform.googleapis.com` 全部卡住直到 timeout。',
        businessImpact: 'GKE 上的 AI 推論與檔案處理工作負載全部停擺。',
        initialLogs: [
          '[GKE-POD] HTTPSConnectionPool(host="aiplatform.googleapis.com"): ConnectTimeoutError',
          '[VPC-FLOW] src=10.20.1.14 dst=199.36.153.4:443 bytes_sent=180 disposition=DENIED_EGRESS (restricted.googleapis.com)',
          '[SUBNET] privateIpGoogleAccess: false'
        ]
      },
      triage: {
        prompt: '檢視下方 VPC 子網與防火牆設定（gcloud），點選造成私有節點連不到 Google API 的 2 行，並選正確修法。',
        fileName: 'network/vpc-hardening.sh',
        language: 'bash',
        lines: [
          'gcloud compute networks subnets update subnet-asia-east1-private \\',
          '  --region=asia-east1 \\',
          '  --no-enable-private-ip-google-access \\',
          '  --enable-flow-logs',
          'gcloud compute firewall-rules create deny-all-egress \\',
          '  --network=vpc-starisle-prod \\',
          '  --direction=EGRESS --priority=100 \\',
          '  --action=DENY --rules=all --destination-ranges=0.0.0.0/0'
        ],
        buggyLines: [3, 8],
        lineHints: {
          3: '關閉了 Private Google Access，導致沒有外部 IP 的節點無法透過 Google 內網路由存取 Google APIs',
          8: '優先度極高（100）的全封鎖 EGRESS 規則把 443 往 Google APIs 的連線全擋掉了'
        },
        options: [
          {
            id: 'a',
            label: '幫所有 GKE 節點重新掛回公開外部 IP，並把防火牆全部設為 ALLOW 0.0.0.0/0',
            correct: false,
            delta: { sla: 0, budget: -6, security: -22 },
            logOutput: ['[SIM] Connectivity restored, but all private GKE nodes are now exposed to public internet!'],
            explanation: '這是為了修連線把資安門戶大開的倒退做法，違反私有叢集架構原則。'
          },
          {
            id: 'b',
            label: '在子網啟用 `--enable-private-ip-google-access`，並新增更高優先度（如 priority=90）的 EGRESS ALLOW 規則放行 `tcp:443` 前往 `restricted.googleapis.com`（`199.36.153.4/30`）或 Private Service Connect 端點',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] VPC Flow Logs: src=10.20.1.14 -> 199.36.153.4:443 ALLOWED; Vertex AI & GCS latency 12ms!'],
            explanation: '私有子網不需要公網 IP 就能安全存取 Google API：靠 Private Google Access（或 PSC）加上高優先度精準 Egress 白名單即可兼顧零公網暴露與穩定連線。'
          },
          {
            id: 'c',
            label: '把防火牆 `deny-all-egress` 的 `--direction` 改成 `INGRESS` 就不會擋出去的封包',
            correct: false,
            delta: { sla: -16, budget: 0, security: -8 },
            logOutput: ['[SIM] Egress unblocked, but now ALL inbound internal traffic was denied! Cluster collapsed.'],
            explanation: '把 0.0.0.0/0 DENY 改成 INGRESS 會瞬間切斷整個 VPC 的入站流量，引發更嚴重斷線。'
          }
        ],
        linePenalty: { sla: -10, budget: 0, security: -8 },
        successLogs: [
          '[OK] Private Google Access 已開啟，Egress 白名單（priority=90）已放行 Google API 443',
          '[OK] VPC Flow Logs 顯示 GKE 工作負載零封包遺失，且維持零外部 IP'
        ],
        lineBreakdown: '第 3 行 `--no-enable-private-ip-google-access` 讓純內網節點無法路由到 Google APIs；第 8 行 priority=100 的全封鎖 Egress 規則優先度太高（數字越小越優先），又沒有更高優先度白名單，直接把所有對外封包（包含 `199.36.153.4/30`）全部丟棄。'
      },
      guardrails: {
        prompt: '請依 GCP 網路排錯與資安實務，組裝 GKE 私有網路的可觀測與連線防線。',
        slots: [
          { id: 'slot-1', label: '不掛公網 IP 存取 Google API', acceptCardId: 'c-pga' },
          { id: 'slot-2', label: 'L3/L4 工作負載層級排錯依據', acceptCardId: 'c-flowlogs' },
          { id: 'slot-3', label: '變更防火牆前的防斷線檢查', acceptCardId: 'c-conn-test' }
        ],
        cards: [
          {
            id: 'c-pga',
            title: 'Private Google Access / Private Service Connect',
            tag: 'Private Access',
            detail: '讓純內網節點透過 Google 骨幹安全呼叫 GCS / Vertex AI',
            wrongDelta: { sla: -10, budget: 0, security: -6 },
            wrongReason: '私有節點存取 Google 服務的標準通路是 Private Google Access 或 PSC。'
          },
          {
            id: 'c-flowlogs',
            title: 'VPC Flow Logs（含 GKE 工作負載歸因）',
            tag: 'Observability',
            detail: '不必裝額外 Sidecar 就能看清哪個 Pod 流量被哪條規則攔截',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: 'VPC Flow Logs 能直接定位 L3/L4 流量被丟棄的確切節點與規則。'
          },
          {
            id: 'c-conn-test',
            title: 'Network Intelligence Center Connectivity Tests',
            tag: 'Pre-flight',
            detail: '套用防火牆規則前後模擬端點到端點路由與規則命中結果',
            wrongDelta: { sla: -10, budget: 0, security: 0 },
            wrongReason: 'Connectivity Tests 能在改規則時快速驗證路徑是否被優先度覆蓋。'
          },
          {
            id: 'c-public-ip',
            title: '全部節點配靜態公網 IP 以免排錯麻煩',
            tag: 'Anti-pattern',
            detail: '每個 Worker 都直接暴露在公網',
            wrongDelta: { sla: 0, budget: -6, security: -20 },
            wrongReason: '公開暴露內部運算節點會大幅擴大攻擊面並增加公網 IP 費用。'
          },
          {
            id: 'c-ssh-guess',
            title: '關閉 Flow Logs 省費用，出事再一台台 SSH 進去猜',
            tag: 'Anti-pattern',
            detail: '盲查網路斷線',
            wrongDelta: { sla: -14, budget: 0, security: -6 },
            wrongReason: '沒有網路可觀測性會讓排錯時間拉長數十倍。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 私有存取＋VPC Flow Logs 歸因＋Connectivity Tests 驗證流程已就位'
        ],
        takeaway: 'GCP 防火牆規則是「數字越小優先度越高」；搭配 VPC Flow Logs 與 Connectivity Tests，網路排錯不再靠盲猜。'
      },
      defense: {
        predictPrompt: '上線前預測：我們已經開放了 Private Google Access 與 `199.36.153.4/30:443` Egress，若 Pod 現在需要呼叫外部第三方金流商 API（非 Google 服務），會怎樣？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '會連線失敗！Private Google Access 只服務 Google APIs，存取外部第三方網域還需 Cloud NAT 加上明確的目標網段 Egress 放行',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '非常精準！Private Google Access 不等於 Cloud NAT：前者走 Google 內網打 Google API，後者才讓私有節點安全出外網呼叫第三方服務。'
          },
          {
            id: 'b2',
            label: 'Private Google Access 會自動轉發到任何網際網路上的外部網站',
            correct: false,
            delta: { sla: -10, budget: 0, security: -6 },
            explanation: 'Private Google Access 僅限存取 Google APIs 與服務，不會轉發一般外部網站。'
          },
          {
            id: 'b3',
            label: '只要開啟 VPC Flow Logs 就會自動幫外部 API 建路由',
            correct: false,
            delta: { sla: -10, budget: 0, security: 0 },
            explanation: 'Flow Logs 只是觀測記錄工具，不會改變網路路由。'
          }
        ],
        selfCheckPoints: [
          '分清楚 Private Google Access（打 Google API）vs Cloud NAT（打外部第三方 API）？',
          '防火牆規則優先度（priority 數字小優先）是否沒互相遮蔽？',
          '是否善用 VPC Flow Logs 做 GKE 工作負載層級 L3/L4 歸因？'
        ],
        deployLogs: [
          '[NET-TEST] Connectivity Test: gke-pod -> aiplatform.googleapis.com:443 REACHABLE via Private Google Access'
        ],
        interview: {
          role: 'Cloud Infrastructure Engineer（L4 面試官）',
          question: '「面試常考：GKE 私有節點（無外部 IP）想存取 Cloud Storage，和想存取外部第三方 Webhook，分別需要什麼 GCP 網路元件？」',
          options: [
            {
              id: 'q1',
              label: '存取 Cloud Storage 等 Google API 用 Private Google Access（或 Private Service Connect）；存取外部第三方 Webhook 則需要配置 Cloud NAT 加上最小化 Egress 防火牆放行。',
              correct: true,
              explanation: '俐落清楚，這是 GCP 架構師面試與認證必考的高頻題。'
            },
            {
              id: 'q2',
              label: '兩者都只需要開啟 Cloud Armor 就能自動連出去。',
              correct: false,
              explanation: 'Cloud Armor 是入站 WAF/DDoS 防護，不是出站路由元件。'
            },
            {
              id: 'q3',
              label: '兩者都必須幫節點加上公開外部 IP 才能連線。',
              correct: false,
              explanation: '兩者皆可在維持無外部 IP 的私有節點下完成。'
            }
          ]
        }
      },
      blueprint: {
        title: 'GCP 私有網路存取與 Flow Logs 排錯',
        pattern: '私有子網（無公網 IP）+ Private Google Access（Google API）+ Cloud NAT（外部白名單）+ VPC Flow Logs 歸因。',
        antiPattern: '因為連線失敗就把節點全開公網 IP，或在設全封 Egress 時忘記檢查優先度與 PGA。',
        checklist: [
          '確認子網已啟用 Private Google Access',
          '核對防火牆 Priority（數字小優先）與隱含預設規則',
          '善用 VPC Flow Logs 與 Connectivity Tests 驗證 L3/L4 路徑'
        ],
        references: [
          { label: 'Google Cloud 說明文件 — 網路與 VPC', url: 'https://docs.cloud.google.com/docs/networking?hl=zh-tw' },
          { label: 'Google Cloud 說明文件 — VPC 流量記錄', url: 'https://docs.cloud.google.com/vpc/docs/using-flow-logs?hl=zh-tw' }
        ]
      }
    },

    {
      id: 'INC-303',
      sectorId: 'sector-3',
      order: 9,
      severity: 'P0',
      title: 'Terraform 狀態漂移險刪正式資料庫',
      subtitle: '有人手動改了 Console 設定又把 tfstate 放本機，CI 跑 auto-approve 差點重建 Cloud SQL',
      estimatedMinutes: 7,
      serviceTags: ['Terraform', 'IaC', 'Cloud SQL', 'GCS State'],
      dimensions: ['codeReading', 'gcpArchitecture', 'costSecurity'],
      brief: {
        alertTime: '18:55 UTC+8',
        environment: 'starisle-infra-prod (Terraform + Cloud SQL)',
        symptom: '資深開發者在測試分支微調資料庫規格後推上 CI，管線直接執行 `terraform apply -auto-approve`，Plan 竟顯示 `1 to destroy`——要直接摧毀並重建正式 Cloud SQL 實例！',
        businessImpact: '若這條指令沒被及時中斷，星嶼雲端 3 年的交易資料與線上服務將瞬間蒸發。',
        initialLogs: [
          '[TF-PLAN] # google_sql_database_instance.orders_db must be replaced',
          '[TF-PLAN] -/+ resource "google_sql_database_instance" "orders_db" (forces replacement)',
          '[WARN] Backend is local file terraform.tfstate; deletion_protection = false!'
        ]
      },
      triage: {
        prompt: '檢視下方 Terraform HCL 片段，點選讓正式資料庫毫無保護、且會引發跨人狀態衝突的 2 行，並選正確修法。',
        fileName: 'infra/main.tf',
        language: 'hcl',
        lines: [
          'terraform {',
          '  backend "local" { path = "terraform.tfstate" }',
          '}',
          'resource "google_sql_database_instance" "orders_db" {',
          '  name                = "starisle-orders-prod"',
          '  region              = "asia-east1"',
          '  database_version    = "POSTGRES_16"',
          '  deletion_protection = false',
          '  settings { tier = "db-custom-2-7680" }',
          '}'
        ],
        buggyLines: [2, 8],
        lineHints: {
          2: '正式環境把 tfstate 存在本機檔案，多人與 CI 會發生狀態漂移與競態損毀',
          8: '正式資料庫關閉了 deletion_protection，且未設 lifecycle prevent_destroy'
        },
        options: [
          {
            id: 'a',
            label: '把 `terraform.tfstate` 直接 commit 進公開 Git 倉庫讓大家同步',
            correct: false,
            delta: { sla: -6, budget: 0, security: -22 },
            logOutput: ['[SIM] CRITICAL: tfstate committed to Git exposed plaintext DB credentials and private keys!'],
            explanation: '絕對禁止！`terraform.tfstate` 內含敏感資源屬性與密碼，絕不可進 Git，且 Git 無法提供併發鎖定（State Locking）。'
          },
          {
            id: 'b',
            label: '將 Backend 改為開版本控管的加密 GCS Bucket（自動支援狀態鎖），開啟 `deletion_protection = true` 並加上 `lifecycle { prevent_destroy = true }`，且 CI 強制先審 `plan` 才人工核准 `apply`',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] GCS remote state locked; Terraform refused destructive replacement due to prevent_destroy!'],
            explanation: '雙重防誤刪（Terraform `prevent_destroy` + GCP 資源層 `deletion_protection`）加上 GCS 遠端鎖定與人工審 Plan，才是正式 IaC 底線。'
          },
          {
            id: 'c',
            label: '之後改用滑鼠直接在 GCP Console 手動點，不要用 Terraform 了',
            correct: false,
            delta: { sla: -14, budget: -6, security: -8 },
            logOutput: ['[SIM] ClickOps drift worsened; disaster recovery environment cannot be reproduced.'],
            explanation: '退回手動 ClickOps 會失去版本稽核、可重現性與自動化災難復原能力。'
          }
        ],
        linePenalty: { sla: -10, budget: -4, security: -10 },
        successLogs: [
          '[OK] Backend 已遷移至開啟 Versioning 的加密 GCS Bucket',
          '[OK] deletion_protection 與 prevent_destroy 雙重護欄已阻擋任何非預期重建'
        ],
        lineBreakdown: '第 2 行使用 `backend "local"` 讓多人與 CI 各自擁有不同步的狀態檔，極易誤判要重建資源；第 8 行 `deletion_protection = false` 移除了 GCP 端最後一道防誤刪閘門。'
      },
      guardrails: {
        prompt: '請為 GCP Terraform 正式環境管線組裝 3 道 IaC 變更護欄。',
        slots: [
          { id: 'slot-1', label: '狀態管理與併發防撞', acceptCardId: 'c-gcs-state' },
          { id: 'slot-2', label: '資料庫防誤刪雙重保險', acceptCardId: 'c-protect' },
          { id: 'slot-3', label: 'CI/CD 變更放行流程', acceptCardId: 'c-plan-gate' }
        ],
        cards: [
          {
            id: 'c-gcs-state',
            title: 'GCS Remote Backend（含 Versioning + 狀態鎖）',
            tag: 'State',
            detail: '多人與 CI 共用唯一加密狀態來源，防止同時寫壞 tfstate',
            wrongDelta: { sla: -10, budget: 0, security: -10 },
            wrongReason: 'GCS Remote Backend 負責集中保存加密狀態與鎖定。'
          },
          {
            id: 'c-protect',
            title: 'GCP deletion_protection + Terraform prevent_destroy',
            tag: 'Safety Lock',
            detail: '從 IaC 與雲端 API 兩端同時阻擋意外刪庫',
            wrongDelta: { sla: -14, budget: 0, security: -6 },
            wrongReason: '有狀態資料庫必須同時在 Terraform 與雲端資源層上鎖。'
          },
          {
            id: 'c-plan-gate',
            title: 'PR 自動跑 `terraform plan` + 含 destroy 強制人工簽核',
            tag: 'Review Gate',
            detail: '禁止正式環境直接 `apply -auto-approve`',
            wrongDelta: { sla: -12, budget: -4, security: -6 },
            wrongReason: '正式基礎架構變更必經 Plan 審查與人工放行。'
          },
          {
            id: 'c-git-state',
            title: '把 tfstate 推到 Git 讓大家 pull 最新版',
            tag: 'Anti-pattern',
            detail: '省去開 GCS Bucket',
            wrongDelta: { sla: -6, budget: 0, security: -22 },
            wrongReason: 'tfstate 含機敏資訊且無併發鎖，嚴禁進 Git。'
          },
          {
            id: 'c-auto-prod',
            title: '任何 commit 推上 main 就直接 auto-approve 套用正式環境',
            tag: 'Anti-pattern',
            detail: '追求極致自動化不做人工審查',
            wrongDelta: { sla: -18, budget: -6, security: -8 },
            wrongReason: '未經審查的破壞性 Plan 會在數秒內抹除正式基礎設施。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] Terraform 遠端鎖定、防誤刪雙鎖與 Plan 審查閘門已上線'
        ],
        takeaway: '看 `terraform plan` 輸出時，眼睛要先掃紅色 `-` 與黃色 `-/+ (forces replacement)`；有狀態資料永遠要上雙重防刪鎖。'
      },
      defense: {
        predictPrompt: '上線前預測：即使你設了 GCS Remote Backend 與雙重防刪鎖，如果同事半夜緊急救火直接去 GCP Console 手動改了防火牆，會造成什麼問題？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '產生配置漂移（Drift），下次有人跑 `terraform apply` 時可能會把半夜救火的規則無聲覆蓋回舊版，導致舊事故復發',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完全命中！救火後一定要補齊 Terraform 程式碼或跑排程 Drift Detection（定期 `terraform plan -detailed-exitcode`）即時發現偏差。'
          },
          {
            id: 'b2',
            label: 'GCP Console 會永久鎖定帳號不准登入',
            correct: false,
            delta: { sla: -8, budget: 0, security: -4 },
            explanation: '手動修改不會鎖帳號，真正的風險是狀態漂移造成下次部署回退救火變更。'
          },
          {
            id: 'b3',
            label: 'GCS Bucket 會自動把所有 HCL 檔案重新格式化',
            correct: false,
            delta: { sla: -8, budget: 0, security: 0 },
            explanation: 'GCS 只存 tfstate，不會自動同步 Console 手動變更回你的 HCL 程式碼。'
          }
        ],
        selfCheckPoints: [
          '是否有定期 Drift Check 偵測 Console 手動改動？',
          '有狀態資源是否同時開啟雲端層與 Terraform 層防誤刪？',
          '遠端狀態 Bucket 是否開啟 Object Versioning 與嚴格 IAM？'
        ],
        deployLogs: [
          '[TF-DRIFT] Scheduled plan check: 0 unexpected replacements; prod DB lock verified'
        ],
        interview: {
          role: 'Site Reliability Lead（L4 面試官）',
          question: '「在閱讀 `terraform plan` 時看到 `-/+ (forces replacement)` 代表什麼？為什麼對資料庫特別危險？」',
          options: [
            {
              id: 'q1',
              label: '代表該屬性變更無法原地更新（in-place），Terraform 會先刪掉舊資源再建一個新的（或建新刪舊）；對資料庫來說等於資料清空與中斷，必須立刻中止並查明原因或改用無停機遷移方案。',
              correct: true,
              explanation: '一眼看懂 `-/+` 的含義，是操作 IaC 最救命的基本功。'
            },
            {
              id: 'q2',
              label: '代表系統會自動備份資料並在 1 秒內無縫升級，可以放心按 yes。',
              correct: false,
              explanation: 'Forces replacement 會重建實例，絕不是自動無縫資料遷移。'
            },
            {
              id: 'q3',
              label: '代表只是更新了資源標籤（labels），沒有實際影響。',
              correct: false,
              explanation: '原地改標籤會顯示 `~`（update in-place），不是 `-/+`。'
            }
          ]
        }
      },
      blueprint: {
        title: '生產級 Terraform 防誤刪與漂移治理',
        pattern: '加密 GCS Remote State（含版本與鎖）+ 雲端/IaC 雙防刪鎖 + PR Plan 審查 + 定期 Drift Detection。',
        antiPattern: '本機 tfstate + 關掉 deletion_protection + 正式環境盲跑 `apply -auto-approve`。',
        checklist: [
          '嚴禁將 `terraform.tfstate` 放進 Git 倉庫',
          '看到 `-/+` 或紅色 `-` 必須人工逐項確認影響範圍',
          '緊急 Console 修改後 24 小時內必須回補 IaC 消除 Drift'
        ],
        references: [
          { label: 'Google Cloud 說明文件 — 基礎架構即程式碼（IaC）', url: 'https://docs.cloud.google.com/docs/iac?hl=zh-tw' }
        ]
      }
    }
  ];
});
