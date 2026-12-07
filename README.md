# 脈絡群島 3.0：非營利開源共學基地（傳統資工底層 × 生成式 AI 自動演進）

[English](README.en.md) ・ [日本語](README.ja.md)

一套**零安裝、打開瀏覽器就能玩、非營利且可全自動持續更新**的遊戲化學習平台：結合 **第一性原理（First Principles）**、**八角框架（Octalysis）**、**番茄鐘（Pomodoro）**、**複利滾雪球（Compound Snowball）** 與 **刻意練習（Deliberate Practice）**，讓完全零基礎的人也能每天花 15 分鐘無痛起步、學以致用。

- **線上直接玩（繁體中文）**：<https://shanheguanjia-l.github.io/context-islands/>
- **简体中文版**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **English**：<https://shanheguanjia-l.github.io/context-islands/?lang=en>
- **日本語**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## 雙世界混合架構：底層固化 × AI 全自動迭代

| 世界 | 生命週期 | 內容範圍 | 更新策略 |
| :--- | :--- | :--- | :--- |
| **🏛️ 傳統資工底層群島** | **Evergreen（固化）** | 11 堂課：0 與 1／邏輯閘 → CPU/記憶體/OS → 微積分／線性代數／離散數學與圖論 → 資料結構與演算法（Big-O）→ LeetCode 6 大思維 × APCS 觀念 → 程式思維、HTTP/API、Git 與資料庫 SQL（ACID） | 底層邏輯數十年不變，一次整理固化，串聯 Harvard CS50、Nand2Tetris、3Blue1Brown、VisuAlgo、Hello Algo、MIT、CMU、NeetCode、APCS 等頂級免費開源教材 |
| **🚀 生成式 AI 演進群島** | **Rolling（持續迭代）** | 9 堂課：ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → 軟體測試與 AI Eval 驗收官 → 10 分鐘生活落地任務包 | 隨前沿模型（Gemini 4、Claude、GPT 新代）與開源工具持續迭代 |
| **🎮 雲端代理指揮中心 RPG** | **完整保留 2.0 精華** | 5 大戰區 × 15 張 L0→L4 真實事故工單（逐行找碴 → 護欄組裝 → 先預測再上線＋追問驗收） | 支援四語系即時切換與五維能力雷達 |
| **📡 AI 前沿雷達站** | **全自動排程** | 標註時間點（`publishedAt`）的開源 AI 動態時間軸，依 Prompt / Context / Harness / MCP / Skills / Agents / Models 分類 | 由 GitHub Actions 每 3 天自動巡檢開源來源、通過全部單元測試後直推 `main`（免人工合併） |

## 內建五大遊戲化學習機制

1. **第一性原理（First Principles）**：每堂課先拆解「不可再拆的一句底層真相」＋「零基礎生活類比」，拒絕死背公式與語法。
2. **八角框架（Octalysis 8 Core Drives）**：即時追蹤 8 大人類學習驅動力（重大使命、成就感、即時回饋、知識所有權、開源共學、稀缺節奏、前沿好奇、損失避免）。
3. **內建番茄鐘（Pomodoro）**：支援 **15 分入門番茄**（大幅降低啟動阻力）、**25 分標準番茄** 與 **5 分休息**，完成自動累積專注分鐘。
4. **複利與滾雪球（Compound Snowball）**：以 `1.01^n` 呈現每日 1% 累積效應與 30 / 90 / 365 天複利預估。
5. **每日刻意練習＋遺忘曲線保溫（Spaced Repetition）**：首頁永遠只推「1 課傳統資工＋1 課 AI 演進」，並依艾賓浩斯遺忘曲線（`1 → 3 → 7 → 21 → 60` 天）自動提醒 1 分鐘雪球保溫複習。
6. **免寫程式微型互動沙盒**：內建「💡 二進位開關燈泡」「🏁 二分搜尋 vs. 逐一掃描賽跑」「🧪 Context 視窗水位與 `/compact` 失憶模擬器」，直接動手玩懂底層原理。

## 全自動排程演化機制（Zero-Touch Auto-Evolve）

- **排程設定**：[.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml)（預設每 3 天執行一次，亦支援手動觸發 `workflow_dispatch`）
- **開源來源清單**：[src/data/sources.json](src/data/sources.json)（Anthropic Engineering、MCP Spec、Anthropic Skills、Google Gemini SDK、OpenAI Agents SDK、Hugging Face Blog、Simon Willison 等一手開源來源）
- **自動化護欄（Harness Gate）**：[tools/auto_evolve.js](tools/auto_evolve.js) 擷取、分類、去重並產出 [src/data/radar-feed.js](src/data/radar-feed.js)，同時執行 [tools/check_links.js](tools/check_links.js) 巡檢全站開源連結防 404 腐化，最後**強制執行 `node --test tests/*.test.js`**；全部 100% 通過才會自動提交並直推 `main` 觸發 GitHub Pages 更新，任何驗證失敗則自動攔截中止。
- **選配 AI 白話摘要**：若於 GitHub Repository Secrets 設定 `GEMINI_API_KEY`，排程會自動將新擷取的英文開源動態精煉成台灣繁體中文白話摘要；未設定時亦可零金鑰完整運作。

## 離線遊玩與本機驗證

- **直接離線開玩**：下載專案後雙擊打開 `index.html`（零外部依賴、不需 API Key、進度存於瀏覽器 `localStorage`，支援右上角 JSON 匯出／匯入備份）。
- **本機靜態伺服器預覽**：
  ```bash
  python3 -m http.server 8791
  ```
- **執行完整自動化測試（需 Node.js 22+）**：
  ```bash
  node --test tests/*.test.js
  ```
- **手動試跑自動演化管線（不寫檔）**：
  ```bash
  node tools/auto_evolve.js --dry-run
  ```

## 授權

本專案（課程內容與程式碼）採用 [創用 CC 姓名標示－相同方式分享 4.0 國際（CC BY-SA 4.0）](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant) 授權，全文見 [LICENSE](LICENSE)。
