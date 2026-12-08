# 脈絡群島 3.0：非營利開源共學基地（傳統資工底層 × 生成式 AI 演進）

[English](README.md) · **繁體中文** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

一套**零安裝、打開瀏覽器就能玩、非營利且持續更新**的四語系遊戲化學習平台（支援 English、繁體中文、简体中文、日本語，開門即可一鍵選擇語言、四語進度完全共用）：結合 **第一性原理（First Principles）**、**八角框架（Octalysis，周郁凱提出）**、**番茄鐘（Pomodoro，Francesco Cirillo）**、**複利滾雪球（`1.01^n`，James Clear 推廣）** 與 **刻意練習（K. Anders Ericsson）**，讓完全零基礎的人也能每天花 15 分鐘無痛起步、學以致用。完整出處與來源查核見 [SOURCES.md](SOURCES.md)。

- **線上直接玩（繁體中文）**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **English (Default)**：<https://shanheguanjia-l.github.io/context-islands/>
- **简体中文版**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **日本語**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## 雙世界混合架構：底層固化 × AI 持續更新

| 世界 | 生命週期 | 內容範圍 | 更新策略 |
| :--- | :--- | :--- | :--- |
| **🏛️ 傳統資工底層群島** | **Evergreen（固化）** | 11 堂課：0 與 1／邏輯閘 → CPU/記憶體/OS → 微積分／線性代數／離散數學與圖論 → 資料結構與演算法（Big-O）→ LeetCode 6 大思維 × APCS 觀念 → 程式思維、HTTP/API、Git 與資料庫 SQL（ACID） | 底層邏輯數十年不變，一次整理固化，串聯 Harvard CS50、Nand2Tetris、3Blue1Brown、VisuAlgo、Hello Algo、MIT、CMU、NeetCode 等免費開源教材 |
| **🚀 生成式 AI 演進群島** | **Rolling（持續迭代）** | 9 堂課：ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → 軟體測試與 AI Eval 驗收官 → 10 分鐘生活落地任務包 | 由維護者隨前沿模型（Gemini 4、Claude、GPT 新代）與開源工具持續更新（沒有排程，也不會用 AI 自動改課程） |
| **🎮 雲端代理指揮中心 RPG** | **實戰值班室** | 5 大戰區 × 15 張 L0→L4 真實事故工單（逐行找碴 → 護欄組裝 → 先預測再上線＋追問驗收） | 對齊 Google Antigravity、Google Cloud Learn 與 GCP 官方技術文件 |
| **📡 AI 前沿雷達站** | **滾動查核** | 標註已查核發布日期（`publishedAt`）的開源 AI 動態時間軸 | 巡檢 [sources.json](src/data/sources.json)（6 個官方源＋1 個社群 RSS 鏡像），通過全站測試與死連結體檢後，由維護者更新 |

## 離線遊玩與本機驗證

- **直接離線開玩**：下載專案後雙擊打開 `index.html`（不需建置、不用任何 JavaScript／CSS 外部套件、免 API Key、進度存於 `localStorage` 並支援 JSON 匯出／匯入）。主題字型在有網路時從 Google Fonts 載入，離線時自動改用系統字型。
- **4 套外觀主題**：陽光群島（預設）、暖紙書房、戰情深夜（原本的深色）、像素掌機。從頂端的 🎨 選單切換（存在 `localStorage`），或用網址 `?theme=sunny-archipelago | warm-paper-study | tactical-night | cozy-pixel-rpg`。四套在四種語言下的文字對比都量過，達 WCAG AA。
- **本機靜態伺服器**：`python3 -m http.server 8791`
- **執行完整測試（Node.js 22+）**：`node --test tests/*.test.js`
- **雷達巡檢工作流程**：[.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml) **只能手動觸發**（`workflow_dispatch`，沒有排程）、權限唯讀，只做三件事：開源 AI 動態的唯讀掃描（`node tools/auto_evolve.js --dry-run`）、死連結檢查、測試閘門。不會用 AI 改課程、不寫回檔案、不推上 `main`。
- **本機發布前安全閘門（只準備、不發佈）**：`node tools/auto_publish.js`（檢查簡中同步、全站測試、4 語連結巡檢與密鑰掃描，接著印出改動摘要（git status／diff --stat）與「倉庫擁有者同意後」要手動執行的 commit、push 指令；加 `--commit` 只建立本機提交）。本工具絕不執行 `git push`，也不執行任何 `gh` 指令（包含切換 gh 預設帳號）；傳入 `--push` 會直接報錯。

## 參與貢獻

歡迎回報問題、提案課程或送修正，請先看[貢獻指南](CONTRIBUTING.zh-TW.md)與[行為準則](CODE_OF_CONDUCT.md)。

## 授權

本專案採用 [MIT 授權](LICENSE)，全文見 [LICENSE](LICENSE)。

已發出的舊版本（V3.3 以前）仍是 CC BY-SA 4.0；從這個版本起改為 MIT。

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 改寫自 Contributor Covenant 2.1，不適用 MIT 授權，仍依 Contributor Covenant 原本的授權條款。
