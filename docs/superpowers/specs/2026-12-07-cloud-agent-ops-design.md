# 脈絡群島 2.0：從零開始到 L4 雲端代理指揮中心設計規格書

- **日期**：2026-12-07
- **專案目錄**：`context-islands/`（v2.0 全面重構版）
- **目標對象**：從零基礎學習者（L0，不需寫程式背景）到具備 AI 系統整合經驗（L3）準備邁向 L4 雲端架構與代理工程師的漸進式學習者。
- **知識來源對齊**：
  1. [Google Antigravity Learn](https://antigravity.google/docs/learn/)（Prompting & Instructions、Context Windows & Tokens、How AI Agents Work、Verification & Guardrails）
  2. [Google Cloud Learn](https://cloud.google.com/learn)（Cloud Engineer / Architect / GenAI 學習路徑與實作思維）
  3. [Google Cloud 繁體中文說明文件](https://docs.cloud.google.com/?hl=zh-tw)（IAM/VPC、Cloud Run、BigQuery、Terraform/gcloud、Vertex AI、Cloud Architecture Center）

## 1. 產品定位與核心循環

玩家扮演虛構公司 **星嶼雲端（StarIsle Ops，網域一律使用 `.example`）** 的主值班架構師。遊戲提供 **4 大戰區 × 12 張真實上線事故工單**，並維護三條全系統營運指標：

- **SLA 穩定度（`sla`，0–100）**：可用性、延遲與系統正確性
- **預算水位（`budget`，0–100）**：Token 消耗、查詢掃描量與雲端擴縮成本控制
- **資安護盾（`security`，0–100）**：最小權限、密鑰安全、沙盒邊界與防資料外洩

### 單張工單三階段閉環
1. **階段一：逐行找碴（`triage`）**
   - 呈現帶行號的真實語法程式碼／CLI／設定檔（Python、YAML、`gcloud`、SQL、Terraform HCL、JSON Policy）。
   - 玩家須點選出有問題的行號，並選擇正確的修復策略。
   - 送出後輸出模擬系統終端日誌；若答錯，依選項的真實影響扣減三條指標並給出診斷提示，玩家可調整重試。
2. **階段二：架構護欄組裝（`guardrails`）**
   - 提供 2–3 個管線槽位（例如：入站驗證 → 權限隔離 → 成本／驗證護欄）與 5–6 張組件卡片。
   - 玩家點擊卡片填入／移出槽位，送出後檢查每個槽位配置與架構取捨，立即回饋系統行為與指標變化。
3. **階段三：先預測、再上線＋面試追問（`defense`）**
   - 玩家先選擇「這套修法在什麼邊界條件下仍可能失效」，並寫下一段至少 12 字的自身預測理由。
   - 按下「部署驗證」後模擬上線監控日誌並揭露標準檢核要點（自檢對照）。
   - 接著回答 1 題 **L4 面試官逐行追問**，答對後完成本關，結算評級（S / A / B）、更新 L4 五維能力雷達，並解鎖該關「實戰架構藍圖卡」進入圖鑑。

### 雙模式與事故升級機制
- **值班模式（`duty`）**：依序解鎖 12 張工單（每完成一關解鎖下一關），三條指標跨關延續；每次過關會依表現回復部分指標。若任一指標歸零，觸發 **P0 事故升級視窗**，整理肇因並允許重設本關指標重試，不會清除已通關紀錄。
- **自由演練模式（`free`）**：12 張工單全部開放，可依五維能力弱點自由挑選工單反覆練習。

## 2. 5 大戰區與 15 張漸進式工單（L0 → L4）

0. **戰區零：啟航訓練營（L0 → L1 零基礎免寫程式）**
   - `OPS-001`：為什麼 AI 每次回答都不一樣？（純中文客服對話找碴、Prompt 桌面原則）
   - `OPS-002`：為什麼 AI 聊久了就失憶又亂編？（純中文脈絡視窗、雜訊清理與防幻覺引據）
   - `OPS-003`：看懂你的第一份結構化設定檔（中文註解 YAML 入門、JSON Schema 與對外寄信安全開關）
1. **戰區一：代理規格與脈絡控管（L1 → L2，Antigravity Foundations）**
   - `INC-101`：模糊規格改壞報表（Prompting 四要素、明確約束與回饋迴圈）
   - `INC-102`：Context 膨脹與失憶風暴（Token 預算、Active working set vs on-demand search、`/compact`、`/btw`）
   - `INC-103`：代理無限迴圈與工具誤觸（Agent Loop、MCP 邊界、單代理 vs `/swarm` 選型）
2. **戰區二：驗證護欄與安全邊界（Antigravity Guardrails + GCP Security）**
   - `INC-201`：單元測試全綠但線上爆掉（過度 Mock 陷阱、分層驗證與 `/browser` 實測）
   - `INC-202`：缺沙盒與危險指令放行（Hooks、Deny Rules JSON、防幻覺上線檢查）
   - `INC-203`：Service Account 金鑰外洩與過度授權（Dockerfile 藏鑰、IAM 最小權限、Workload Identity Federation）
3. **戰區三：GCP 運算、網路與 IaC 排錯（GCP Core Ops）**
   - `INC-301`：Cloud Run 冷啟動與帳單雙爆（`concurrency`、`min/max-instances`、CPU throttling、`timeout`）
   - `INC-302`：GKE／VPC 跨區流量斷線謎案（VPC Firewall Egress、Private Google Access、VPC Flow Logs）
   - `INC-303`：Terraform 狀態漂移險刪正式庫（`terraform plan` 判讀、`prevent_destroy`、Remote State Lock）
4. **戰區四：資料湖倉與企業代理式 AI（GCP Data & Vertex AI）**
   - `INC-401`：BigQuery 一條查詢燒穿月預算（Partition/Cluster、避免 `SELECT *`、`--dry_run`、`maximum_bytes_billed`）
   - `INC-402`：Vertex AI RAG 跨部門幻覺外洩（Metadata Filter 權限隔離、檢索 vs 生成歸因、黃金集回歸評測）
   - `INC-403`：終極演練：跨雲代理式開放資料湖倉上線（BigLake + Cloud Run + Vertex AI + Antigravity 驗證護欄整合）

## 3. 技術架構與資料流

- **零依賴純前端**：純 HTML5 + CSS3 + 原生 JavaScript（雙環境 UMD-lite 模組，支援 `file://` 直接雙擊與 `node --test` 直接 `require`）。
- **目錄結構**：
  - `src/data/`：`schema.js`、`sector1-agent.js`、`sector2-guard.js`、`sector3-gcp.js`、`sector4-aiops.js`、`catalog.js`
  - `src/engine/`：`state.js`、`evaluator.js`、`mastery.js`、`storage.js`
  - `src/ui/`：`dom.js`、`render-hud.js`、`render-board.js`、`render-incident.js`、`app.js`
  - `styles/`：`tokens.css`、`app.css`
  - `tests/`：`engine.test.js`、`storage.test.js`、`curriculum.test.js`
- **單向資料流**：`UI Event -> app.js -> engine (純函式) -> storage (localStorage) -> UI Render`。
- **安全與脫敏**：所有使用者輸入一律以 `textContent` 渲染；題庫由自動化測試驗證無真實敏感資料、全部行號與選項合法。

## 4. 驗證與測試標準

- `node --test tests/*.test.js` 全數通過（覆蓋三階段引擎邏輯、血條上下限、解鎖、存檔容錯、12 張工單結構與脫敏體檢）。
- 本機啟動靜態伺服器於瀏覽器實測：確認頁面排版、五維雷達、實際走完一張完整工單（階段一 → 二 → 三 → 圖鑑解鎖）、匯出／匯入存檔與 Console 零錯誤。
