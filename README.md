# 脈絡群島 2.0：從零開始到 L4 雲端代理指揮中心

[English](README.en.md) ・ [日本語](README.ja.md)

一套**零安裝、打開瀏覽器就能玩**的四語系互動式學習遊戲（**繁體中文／简体中文／English／日本語**，右上角可隨時即時切換且進度完全共用）：帶你從**完全不會寫程式（L0）**起步，一路練到能獨立審查 AI 代理、讀懂關鍵程式碼／設定檔、設計 **Google Cloud（GCP）＋ Antigravity 護欄**的 **L4 實戰水準**。

- **線上直接玩（繁體中文）**：<https://shanheguanjia-l.github.io/context-islands/>
- **简体中文版**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **English**：<https://shanheguanjia-l.github.io/context-islands/?lang=en>
- **日本語**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## 誰適合玩？雙起點分流設計

- **🌱 完全零基礎（L0 → L4 完整旅程）**：從 **S0 啟航訓練營**開始，不需任何程式基礎，先用純中文客服與會議案例建立核心觀念，再無痛跨入看懂第一份帶中文註解的 YAML 設定檔；每一關上方皆附「**30 秒白話觀念速讀與名詞卡**」。
- **⚡ 已有 AI 系統或開發經驗（L3 → L4 跳級實戰）**：首頁一鍵開啟「**自由演練模式**」，直接切入 Antigravity 代理護欄、Cloud Run、VPC、Terraform、BigQuery 與 Vertex AI RAG 事故工單。

## 核心玩法：SRE 事故指揮中心 RPG

玩家扮演虛構公司「星嶼雲端（StarIsle Ops，資料全虛構，網域皆用 `.example`）」的值班人員，同時守住三條即時指標：

- **SLA 穩定度（0–100%）**：服務可用性、口徑一致與防隱性 bug
- **預算水位（0–100%）**：Token 消耗、BigQuery 掃描量與雲端擴縮成本
- **資安護盾（0–100%）**：最小權限、無金鑰驗證、沙盒與防資料外洩

每張工單皆採 **3 階段實戰閉環**（任一指標歸零將觸發 P0 緊急回滾，不會清除已通關紀錄）：

1. **階段一｜逐行找碴**：親手點出有問題的指令、設定或程式碼行號，並選對修復方案（可消耗 `-5%` 預算啟動靜態掃描提示）。
2. **階段二｜護欄組裝**：從組件池挑出正確防線填入管線槽位，體驗不同架構取捨的真實後果。
3. **階段三｜先預測再上線＋追問驗收**：先預測這套修法在哪個邊界仍會失效並寫下至少 12 字理由（自動收錄進你的實戰圖鑑），執行金絲雀部署後回答關主／L4 面試官追問，結案評級（S / A / B）並更新 **五維能力雷達**。

## 5 大戰區 × 15 張漸進式工單（對齊三份 Google 官方教材）

| 戰區 | 程度 | 工單編號與主題 | 知識來源對齊 |
| :--- | :--- | :--- | :--- |
| **S0 啟航訓練營** | L0 → L1 | `OPS-001` 為什麼 AI 回答反覆？<br>`OPS-002` 為什麼 AI 失憶又亂編？<br>`OPS-003` 看懂第一份 YAML 設定檔 | 零基礎入門 · [Antigravity Learn](https://antigravity.google/docs/learn/) |
| **S1 代理規格與脈絡** | L1 → L2 | `INC-101` 模糊規格改壞月結報表<br>`INC-102` Context 膨脹與失憶風暴<br>`INC-103` 代理無限迴圈與工具誤觸 | [Antigravity Learn](https://antigravity.google/docs/learn/)（Prompting / Tokens / Agents） |
| **S2 驗證護欄與安全** | L2 → L3 | `INC-201` 單元測試全綠但線上白畫面<br>`INC-202` 缺沙盒與危險指令放行<br>`INC-203` Service Account 金鑰外洩 | [Antigravity Guardrails](https://antigravity.google/docs/learn/verification-and-guardrails/) + [GCP IAM 文件](https://docs.cloud.google.com/?hl=zh-tw) |
| **S3 GCP 運算與網路** | L3 → L4 | `INC-301` Cloud Run 冷啟動與帳單雙爆<br>`INC-302` GKE／VPC 跨區斷線謎案<br>`INC-303` Terraform 漂移險刪正式庫 | [Google Cloud Learn](https://cloud.google.com/learn) + [GCP 繁中文件](https://docs.cloud.google.com/?hl=zh-tw) |
| **S4 資料湖倉與代理 AI** | L4 終極 | `INC-401` BigQuery 一條查詢燒穿預算<br>`INC-402` Vertex AI RAG 跨部門幻覺外洩<br>`INC-403` 終極演練：代理式開放資料湖倉 | [GCP Architecture Center](https://docs.cloud.google.com/architecture/?hl=zh-tw) + Vertex AI |

## 離線遊玩與本機開發

- **直接離線開玩**：下載專案後雙擊打開 `index.html`（零外部依賴、不需 API Key、進度存於瀏覽器 `localStorage`，支援右上角 JSON 匯出／匯入備份）。
- **本機靜態伺服器預覽**：
  ```bash
  python3 -m http.server 8791
  ```
- **執行自動化測試（需 Node.js 18+）**：
  ```bash
  node --test tests/*.test.js
  ```

## 檔案架構

- `index.html`：主入口頁
- `styles/`：`tokens.css`（SRE 戰術指揮中心色票變數）、`app.css`（響應式版面與互動樣式）
- `src/data/`：`schema.js`（題庫驗證規格）、`primers.js`（白話名詞速讀）、`sector0-zero.js` ～ `sector4-aiops.js`、`catalog.js`
- `src/engine/`：`state.js`、`evaluator.js`、`mastery.js`、`storage.js`（純函式引擎，無 DOM 依賴）
- `src/ui/`：`dom.js`（全 `textContent` 防 XSS）、`render-hud.js`、`render-board.js`、`render-incident.js`、`app.js`
- `tests/`：Node 內建測試套件（題庫體檢、脫敏掃描、15 關通關模擬與存檔容錯）

## 授權

本專案（課程內容與程式碼）採用 [創用 CC 姓名標示－相同方式分享 4.0 國際（CC BY-SA 4.0）](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant) 授權，全文見 [LICENSE](LICENSE)。
