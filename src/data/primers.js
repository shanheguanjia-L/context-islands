(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.TICKET_META = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    'INC-101': {
      order: 4,
      level: 'L1→L2',
      primer: {
        summary: '叫 AI 改程式時如果把「優化效能」和「順便整理附近程式」混在同一個任務裡，它往往會多改一大堆你沒檢查到的核心邏輯（例如計稅精度）。',
        terms: [
          { term: 'Decimal vs Float', meaning: 'Float（浮點數）會有 0.1+0.2≠0.3 的微小誤差；財務金額一律用精確的 Decimal。' },
          { term: '回歸測試（Regression Test）', meaning: '每次改動後自動重跑舊案例，確認沒把原本正確的功能改壞。' }
        ],
        tip: '看下方 YAML 時，找「讓目標變模糊」與「放行跨檔案重構」那兩行。'
      }
    },
    'INC-102': {
      order: 5,
      level: 'L2 實務',
      primer: {
        summary: '把整個專案和一萬行日誌全部塞進對話框，不只 Token 費用翻倍，還會讓 AI 抓不到重點。正確做法是只給最小錯誤摘要，讓工具按需搜尋，並用 `/compact`、`/btw` 保持桌面整潔。',
        terms: [
          { term: 'Token', meaning: 'AI 讀寫與計費的基本文字切片單位；塞越多字，每次呼叫越貴也越慢。' },
          { term: '/compact 與 /btw', meaning: 'Antigravity 內建指令：`/compact` 濃縮長對話歷史，`/btw` 問臨時岔題不污染主線。' }
        ],
        tip: '看腳本時注意 `cat` 指令把什麼塞進了檔案，以及哪個旗標把搜尋工具關掉了。'
      }
    },
    'INC-103': {
      order: 6,
      level: 'L2 實務',
      primer: {
        summary: 'AI 代理（Agent）會用迴圈反覆「思考 → 呼叫工具 → 看結果」。如果迴圈沒寫步數上限，又把退款等寫入工具交給巡檢機器人，網路一不穩就會陷入瘋狂重試甚至誤觸高危動作。',
        terms: [
          { term: 'Agent Loop（代理迴圈）', meaning: '模型持續呼叫工具直到完成任務的程式迴圈；生產環境必設步數與斷路器上限。' },
          { term: 'MCP（Model Context Protocol）', meaning: '讓 AI 代理標準化連接外部資料庫、API 與工具的協定。' }
        ],
        tip: '就算不熟 Python，也能讀懂 `include_write=True`（載入寫入工具）和 `while True:`（沒有上限的迴圈）！'
      }
    },
    'INC-201': {
      order: 7,
      level: 'L2→L3',
      primer: {
        summary: 'AI 很會寫出「看起來全綠通過」的單元測試，但有時它會把被測函式或外部資料全部換成假物件（Mock），結果測的只是自己想像的世界，一上線立刻白畫面。',
        terms: [
          { term: 'Mock（假物件替身）', meaning: '測試時用來模擬外部服務的假物件；若連受測主體都 Mock 掉，測試就形同作弊。' },
          { term: '分層驗證（Layered Verification）', meaning: '單元測試＋真實介面契約測試＋實機瀏覽器 `/browser` 檢查三層互補。' }
        ],
        tip: '看這段 Python 測試時，注意 `monkeypatch.setattr` 把哪些東西換成假的了。'
      }
    },
    'INC-202': {
      order: 8,
      level: 'L3 系統',
      primer: {
        summary: '外部文件或網頁裡可能藏著惡意指令（間接提示詞注入），誘導 AI 偷偷執行系統命令外傳機密。不能只靠口頭叫 AI 小心，必須在模型之外架設沙盒與 Deny Rules 硬性阻擋。',
        terms: [
          { term: 'Sandbox（沙盒）', meaning: '作業系統層級的隔離籠，限制代理只能碰專案資料夾、不能隨意連外網或讀憑證。' },
          { term: 'Deny Rules / Hooks', meaning: '明確封鎖危險指令（如讀 `.env`）的硬性規則，以及執行前的自動化檢查腳本。' }
        ],
        tip: '讀這份 JSON 安全設定檔時，檢查哪 3 個欄位把保護網整個關掉或留白了。'
      }
    },
    'INC-203': {
      order: 9,
      level: 'L3 系統',
      primer: {
        summary: '在 Google Cloud（GCP）裡，服務彼此溝通靠的是「服務帳號（Service Account）」與 IAM 權限。把長期 JSON 私鑰包進容器，又給最高管理員權限，是雲端資安頭號地雷。',
        terms: [
          { term: 'IAM 最小權限（Least Privilege）', meaning: '只給服務完成任務所需的最小角色與單一資源範圍，絕不亂給 `roles/owner`。' },
          { term: 'ADC / WIF（無金鑰驗證）', meaning: 'GCP 內跑服務直接走短期自動憑證（ADC），外部 CI 用 WIF 換短期憑證，完全免下載私鑰檔。' }
        ],
        tip: '看這段部署指令，抓出「把私鑰檔塞進建置目錄」與「授權過大角色」那兩行。'
      }
    },
    'INC-301': {
      order: 10,
      level: 'L3→L4',
      primer: {
        summary: 'Cloud Run 會依流量自動增減容器數量。但如果設成每台一次只處理 1 個請求（`concurrency=1`）又不設上限，流量一來會瞬間開出幾百台容器，同時把帳單和後端資料庫連線池一起打爆。',
        terms: [
          { term: 'Cloud Run', meaning: 'GCP 的無伺服器（Serverless）容器託管服務，按用量自動擴縮。' },
          { term: 'Concurrency（併發數）', meaning: '單一容器實例同時能服務的請求數量；I/O 型 API 應設高以省成本並減冷啟動。' }
        ],
        tip: '看 `gcloud run deploy` 的參數，找出造成「每條請求開一台」與「失去實例上限」的兩行。'
      }
    },
    'INC-302': {
      order: 11,
      level: 'L3→L4',
      primer: {
        summary: '為了資安把雲端伺服器（GKE）的公網 IP 拔掉後，若沒開啟 Private Google Access 或防火牆把出站（Egress）全封死，程式就會連不上 Google 自己的 AI 與儲存服務。',
        terms: [
          { term: 'VPC / Egress 防火牆', meaning: '雲端私有網路與出站規則；GCP 防火牆數字越小優先度越高。' },
          { term: 'Private Google Access & Flow Logs', meaning: '前者讓無公網 IP 的內網節點安全連 Google API；後者記錄封包流向方便抓出是哪條規則擋住。' }
        ],
        tip: '看指令中哪一行關掉了內網存取 Google API，以及哪條高優先度規則把所有出站流量都 DENY 掉了。'
      }
    },
    'INC-303': {
      order: 12,
      level: 'L3→L4',
      primer: {
        summary: 'Terraform 用程式碼管理雲端資源（IaC），並把現況記在狀態檔（tfstate）。若把狀態檔放本機又關掉資料庫防誤刪保護，多人協作時一次失手就可能重建並清空正式資料庫。',
        terms: [
          { term: 'IaC / Terraform State', meaning: '用程式碼宣告雲端架構，並靠遠端加密狀態檔（如 GCS）與鎖定機制避免多人撞車。' },
          { term: 'forces replacement（-/+）', meaning: '`terraform plan` 裡最危險的符號之一，代表會先刪掉舊資源再建一個新的。' }
        ],
        tip: '讀下方 Terraform 設定，找出「狀態存本機」與「關閉資料庫防誤刪」兩行。'
      }
    },
    'INC-401': {
      order: 13,
      level: 'L4 架構',
      primer: {
        summary: 'BigQuery 是按「掃描資料量（TB）」計費的欄式資料倉儲。寫 `SELECT *` 會把所有欄位全掃一遍，對日期欄位套函式會破壞分區裁剪，而且加上 `LIMIT` 並不會省錢！',
        terms: [
          { term: 'Partition（分區）與 Dry-run', meaning: '依日期切分資料表，查詢時只掃當天分區；`--dry_run` 可免費先預估會掃幾 GB。' },
          { term: 'maximum_bytes_billed', meaning: 'BigQuery 的成本硬煞車：查詢掃描量超過上限就直接拒跑不計費。' }
        ],
        tip: '看這段 SQL：找出「把所有欄位全掃出來」和「對時間分區鍵套函式」那兩行。'
      }
    },
    'INC-402': {
      order: 14,
      level: 'L4 架構',
      primer: {
        summary: 'RAG（檢索增強生成）會先從知識庫撈出相關段落再請 AI 回答。如果撈資料前沒先依使用者身分過濾權限，外部客戶就可能問出內部機密；如果又逼 AI 不能拒答，就會編造假折扣。',
        terms: [
          { term: 'Pre-filter ACL（檢索前權限過濾）', meaning: '在搜尋向量庫當下就排除無權限文件，機密根本不進 Prompt。' },
          { term: 'Grounding 與黃金集評測', meaning: '強制依來源回答並允許拒答；用固定題庫分開量測「檢索準不準」與「生成忠實度」。' }
        ],
        tip: '看這段 Python RAG 函式，抓出「權限過濾設為 None」和「強迫不可拒絕」那兩行。'
      }
    },
    'INC-403': {
      order: 15,
      level: 'L4 終極',
      primer: {
        summary: '終極總檢！把前面從 L0 到 L4 學到的全部觀念整合進一套企業級「代理式開放資料湖倉（BigLake + Cloud Run + Vertex AI + Antigravity 護欄）」，一次揪出資安、成本與代理控制三處致命設定。',
        terms: [
          { term: 'BigLake 開放資料湖倉', meaning: 'GCP 跨雲開放式資料治理架構，統一控管行／欄級權限與查詢治理。' },
          { term: 'HITL（Human-in-the-loop）', meaning: '高風險寫回動作強制保留人工確認關卡，搭配離線黃金集與金絲雀驗證換版。' }
        ],
        tip: '總共有 3 行致命地雷：分別藏在 `runtime`（權限）、`data_layer`（成本上限）與 `agent_control`（寫入核准）裡！'
      }
    }
  };
});
