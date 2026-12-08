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
   * 脈絡群島 3.0 雙世界課綱架構
   * 世界 A：傳統資工底層（evergreen，固定底層邏輯，從 0 與 1 向上堆疊）
   * 世界 B：生成式 AI 演進（rolling，依時間軸持續更新：ML/DL → Prompt → Context → Harness → MCP → Skill → Agent）
   */

  const OCTALYSIS_DRIVES = [
    { id: 'meaning', code: 'CD1', name: '重大使命與呼召', en: 'Epic Meaning', desc: '非營利開源共學：從零打造屬於自己的底層思維與 AI 工具箱' },
    { id: 'accomplishment', code: 'CD2', name: '發展與成就', en: 'Accomplishment', desc: '能力雷達、模組徽章與實戰 S/A/B 評級，讓進步看得見' },
    { id: 'empowerment', code: 'CD3', name: '創意與即時回饋', en: 'Empowerment', desc: '第一性原理互動推演與架構組裝，每次選擇立即看到原因' },
    { id: 'ownership', code: 'CD4', name: '所有權與收藏', en: 'Ownership', desc: '解鎖專屬知識藍圖、保存個人反思筆記並可隨時匯出備份' },
    { id: 'social', code: 'CD5', name: '開源共學脈絡', en: 'Social Influence', desc: '串聯全球頂級免費開源教材與社群前沿討論，不再孤單摸索' },
    { id: 'scarcity', code: 'CD6', name: '節奏與專注稀缺', en: 'Scarcity', desc: '內建番茄鐘（15/25 分）與每日刻意練習焦點，專注當下這一題' },
    { id: 'curiosity', code: 'CD7', name: '未知與前沿好奇', en: 'Curiosity', desc: '持續更新的 AI 前沿雷達站，每次回來都有新發現' },
    { id: 'avoidance', code: 'CD8', name: '複利雪球與防失誤', en: 'Loss Avoidance', desc: '守護每日連續天數與複利滾雪球係數，不讓努力歸零' }
  ];

  const WORLDS = [
    {
      id: 'cs-core',
      badge: 'EVERGREEN · 固化底層',
      lifecycle: 'evergreen',
      title: '傳統資工底層群島',
      subtitle: '從最底層的 0 與 1、微積分、資料結構一路向上搭：底層邏輯數十年不變，整理一次受用一輩子。',
      updatePolicy: '底層原理已固化（僅做錯誤修正與開源連結維護）',
      accent: '#34d399'
    },
    {
      id: 'ai-frontier',
      badge: 'ROLLING · 持續更新',
      lifecycle: 'rolling',
      title: '生成式 AI 演進群島',
      subtitle: '從機器學習／Transformer 到 Prompt → Context → Harness → MCP → Skill → AI Agent，結合前沿模型與生活實戰，隨開源生態持續更新。',
      updatePolicy: '由維護者追蹤前沿開源來源並持續擴充（GitHub Actions 只做手動觸發的唯讀掃描）',
      accent: '#38bdf8'
    }
  ];

  const CS_MODULES = [
    {
      id: 'CS-001',
      worldId: 'cs-core',
      trackId: 'cs-hardware',
      trackName: '層級 0｜數位邏輯與計算機底層',
      order: 1,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '底層 L0',
      estimatedMinutes: 15,
      octalysisDrive: 'meaning',
      title: '一切的起點：為什麼電腦只懂 0 與 1 卻能做任何事？',
      subtitle: '電晶體開關 → 邏輯閘 → 二進位加法：從物理電流看懂所有數位世界的根基',
      firstPrinciple: '電腦不是魔法，而是幾十億個「開（1）與關（0）」的微觀電開關，透過 AND / OR / NOT 三種基本邏輯閘組裝出的確定性機器。',
      analogy: '就像摩斯密碼只靠「點」與「劃」就能傳遞整部百科全書；只要約定好編碼規則，0 與 1 就能表示數字、文字、圖片、音樂，甚至 AI 權重。',
      coreQuestions: [
        '為什麼人類用十進位，電腦卻堅持用二進位？（抗干擾：電壓只要分「高／低」兩段就不容易算錯）',
        '8 個 bit（位元）= 1 Byte（位元組），能表達 2⁸ = 256 種狀態，剛好裝下英文符號。',
        '所有複雜計算（包含 3D 遊戲與大型語言模型）拆到底都是「邏輯閘的組合＋重複」。'
      ],
      drill: {
        prompt: '【第一性原理推演】假設你要用最少的電燈開關（每個開關只有亮=1、暗=0 兩種狀態）表示 16 種不同的訊號，最少需要幾個開關？',
        options: [
          { id: 'a', label: '16 個開關（一種訊號配一個開關）', correct: false, explanation: '那樣太浪費了！每個開關都能讓組合數量「乘以 2」，這就是指數的威力。' },
          { id: 'b', label: '4 個開關（2 × 2 × 2 × 2 = 16 種組合）', correct: true, explanation: '完全正確！每多 1 個 bit，能表達的狀態就翻倍（2⁴ = 16）。這就是二進位能用極少硬體表達龐大資訊的底層原因。' },
          { id: 'c', label: '8 個開關（因為 16 除以 2 等於 8）', correct: false, explanation: '開關組合不是加法或除法，而是乘法（2ⁿ）。8 個開關已經能表達 256 種狀態了。' }
        ],
        reflectionPrompt: '用自己的話寫一句：今天你看懂了「0 與 1 怎麼變成文字或圖片」的哪個關鍵？'
      },
      blueprint: {
        takeaway: '所有資訊皆可編碼成位元（Bit），所有邏輯皆可拆解成 AND / OR / NOT。',
        pitfall: '把電腦當成黑盒子死背操作步驟，遇到編碼亂碼、溢位或精度誤差時完全無從下手。'
      },
      openResources: [
        { label: 'Harvard CS50 Lecture 0（二進位與抽象）', url: 'https://cs50.harvard.edu/x/', source: 'Harvard' },
        { label: 'Nand2Tetris（從邏輯閘親手造出一台電腦）', url: 'https://www.nand2tetris.org/', source: 'Nand2Tetris' },
        { label: 'CrashCourse Computer Science #1-#4', url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo', source: 'CrashCourse' }
      ]
    },
    {
      id: 'CS-002',
      worldId: 'cs-core',
      trackId: 'cs-hardware',
      trackName: '層級 0｜數位邏輯與計算機底層',
      order: 2,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '底層 L0',
      estimatedMinutes: 15,
      octalysisDrive: 'curiosity',
      title: 'CPU、記憶體、硬碟與作業系統：電腦打開程式時到底發生了什麼？',
      subtitle: '從「廚房工作台」一次看懂速度與容量的物理取捨（記憶體階層）',
      firstPrinciple: '計算機架構的核心矛盾是「越快越貴越近，越慢越便宜越大」——所以才必須分成 CPU 快取、RAM 記憶體與 SSD 硬碟三層。',
      analogy: 'CPU 是大廚的手，RAM 是流理台桌面，SSD 是大冰箱，作業系統（OS）則是廚房總管，負責排班決定哪道菜先上桌、誰不能偷拿別人的食材。',
      coreQuestions: [
        '為什麼開太多分頁電腦會卡？因為流理台（RAM）放滿了，系統被迫一直跑去冰箱（SSD）翻找（Swap）。',
        '為什麼 AI 模型特別吃顯卡記憶體（VRAM）？因為 GPU 有數千隻小手同時算矩陣，資料離得越近越快。',
        '作業系統提供的核心抽象：行程（Process）、記憶體隔離、檔案系統。'
      ],
      drill: {
        prompt: '【第一性原理推演】如果你的程式需要重複讀取同一份 50MB 的對照表 100 萬次，把它放在哪一層會最快？',
        options: [
          { id: 'a', label: '每次需要時從硬碟（SSD）重新打開檔案讀取', correct: false, explanation: 'SSD 雖然比傳統硬碟快，但跟記憶體相比仍慢上數百到上千倍。' },
          { id: 'b', label: '啟動時一次載入記憶體（RAM），之後全程在記憶體查詢', correct: true, explanation: '答對了！這就是「快取（Caching）」與「空間換時間」的第一性原理——避免反覆走慢速 I/O。' },
          { id: 'c', label: '每次都透過網路向遠端伺服器請求一次', correct: false, explanation: '網路往返延遲（毫秒級）比記憶體存取（奈秒級）慢了百萬倍！' }
        ],
        reflectionPrompt: '回想一次你遇過電腦／手機變卡或程式很慢的經驗，它可能是哪一層瓶頸？'
      },
      blueprint: {
        takeaway: '效能優化的本質，90% 都在減少「跨越慢速邊界（硬碟／網路）」的次數。',
        pitfall: '忽略硬體速度差了幾個數量級，在迴圈裡反覆讀寫硬碟或打 API。'
      },
      openResources: [
        { label: 'OSTEP：作業系統三部曲（免費開源聖經）', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', source: 'UW-Madison' },
        { label: 'Latency Numbers Every Programmer Should Know（原出自 Jeff Dean / Peter Norvig，2012 基準表）', url: 'https://gist.github.com/jboner/2841832', source: 'Jeff Dean / jboner' }
      ]
    },
    {
      id: 'CS-003',
      worldId: 'cs-core',
      trackId: 'cs-math',
      trackName: '層級 1｜數學與微積分直覺（免考試算題）',
      order: 3,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '數學 L1',
      estimatedMinutes: 15,
      octalysisDrive: 'empowerment',
      title: '微積分其實只有兩件事：看懂「瞬間斜率（導數）」與「累積面積（積分）」',
      subtitle: '不背公式！搞懂為什麼整個現代 AI 訓練（梯度下降）都建在微積分上',
      firstPrinciple: '微分＝把變化切到極細看「當下往哪裡變最快（斜率）」；積分＝把無數極細的小片「加總成整體」。兩者互為逆運算。',
      analogy: '你被矇眼放在一座大霧瀰漫的山坡上想走到山谷最低點：用腳感受「哪個方向往下斜（導數／梯度）」，就往那個方向跨一步——這就是 AI 訓練的「梯度下降」！',
      coreQuestions: [
        '車速表顯示「時速 60 公里」是位置對時間的「導數」；里程表紀錄「開了 120 公里」是速度對時間的「積分」。',
        'AI 怎麼變聰明？計算「誤差函數」的導數，往誤差變小的方向微調幾十億個參數。',
        '步子太大（學習率過高）會直接跨過山谷左右震盪；步子太小則走到天荒地老。'
      ],
      drill: {
        prompt: '【第一性原理推演】你在霧中找山谷最低點（讓誤差最小）。當你往右踩一步發現地面「往上坡（斜率為正）」時，下一步應該怎麼調整？',
        options: [
          { id: 'a', label: '繼續往右大步衝，衝過山頂再說', correct: false, explanation: '斜率為正代表往右會越來越高（誤差越來越大），這會讓你離最低點越來越遠。' },
          { id: 'b', label: '往反方向（左邊）走一小步，朝下坡方向前進', correct: true, explanation: '正是如此！數學上寫作 w = w - η · (斜率)，減號的意思就是「永遠往斜率的反方向下坡」。這一行就是深度學習訓練的心臟。' },
          { id: 'c', label: '停在原地完全不動，等待大霧散去', correct: false, explanation: '不動就永遠無法降低誤差；梯度下降靠的是反覆小步試探與修正。' }
        ],
        reflectionPrompt: '用一句生活白話解釋「梯度下降」給沒學過微積分的朋友聽：'
      },
      blueprint: {
        takeaway: '微分看局部方向（梯度），積分看全局累積；優化問題本質就是沿著負梯度一步步逼近谷底。',
        pitfall: '把微積分當成背誦積分公式的考試科目，卻沒看懂它描述的是「變化」與「優化」。'
      },
      openResources: [
        { label: '3Blue1Brown：微積分的本質（視覺動畫神作）', url: 'https://www.3blue1brown.com/topics/calculus', source: '3Blue1Brown' },
        { label: 'Khan Academy：Calculus 1（免費互動練習）', url: 'https://www.khanacademy.org/math/calculus-1', source: 'Khan Academy' }
      ]
    },
    {
      id: 'CS-004',
      worldId: 'cs-core',
      trackId: 'cs-math',
      trackName: '層級 1｜數學與微積分直覺（免考試算題）',
      order: 4,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '數學 L1',
      estimatedMinutes: 15,
      octalysisDrive: 'empowerment',
      title: '線性代數與機率：為什麼文字、圖片都能變成「空間裡的箭頭（向量）」？',
      subtitle: '懂了向量距離與條件機率，你就拿到了看懂搜尋引擎與大型語言模型的鑰匙',
      firstPrinciple: '線性代數把任何事物編碼成一串數字（向量），讓「語意相似度」變成幾何距離；機率則讓系統在充滿不確定性的世界裡，估算最合理的下一個結果。',
      analogy: '如果把每道菜用 [辣度, 甜度, 價格] 三個數字標在地圖上，麻婆豆腐跟宮保雞丁會靠得很近，跟提拉米蘇離很遠——這就是 AI 裡的 Embedding（向量嵌入）。',
      coreQuestions: [
        '向量點積／餘弦相似度：量測兩支箭頭「指的方向有多像」，也是 RAG 語意搜尋的核心。',
        '矩陣乘法：一次對成千上萬筆向量同時做「旋轉、縮放、投影」，剛好最適合 GPU 平行運算。',
        '條件機率 P(下一個字 | 前面所有字)：就是語言模型生成回答的數學本質。'
      ],
      drill: {
        prompt: '【第一性原理推演】為什麼把文章轉成向量（Embedding）後，搜尋「手機沒電」也能找到寫著「行動電源推薦」的文章，即使兩個詞一個字都沒重疊？',
        options: [
          { id: 'a', label: '因為程式把所有同義詞手工寫進了一張超級大的 Excel 對照表', correct: false, explanation: '人工窮舉同義詞永遠寫不完，也無法處理上下文語意差異。' },
          { id: 'b', label: '因為語意相關的概念在向量空間裡會落在彼此附近，靠距離就能找到', correct: true, explanation: '完全正確！向量把「字面比對」升級成「語意空間距離」，這就是現代搜尋與 RAG 能聽懂人話的秘密。' },
          { id: 'c', label: '因為電腦隨機猜測了幾個高點擊率的網頁', correct: false, explanation: '這不是隨機猜測，而是精確計算高維向量之間的夾角或距離。' }
        ],
        reflectionPrompt: '如果你要把自己常看的書或電影變成「3 個維度的向量」，你會選哪 3 個特徵？'
      },
      blueprint: {
        takeaway: '向量把「概念」變成可計算的座標；機率把「猜測」變成可量化的信心分布。',
        pitfall: '以為向量搜尋一定 100% 精準——其實精確單號／型號查詢仍需要傳統關鍵字比對（混合搜尋）。'
      },
      openResources: [
        { label: '3Blue1Brown：線性代數的本質', url: 'https://www.3blue1brown.com/topics/linear-algebra', source: '3Blue1Brown' },
        { label: 'Seeing Theory（互動視覺化機率與統計）', url: 'https://seeing-theory.brown.edu/', source: 'Brown Univ.' }
      ]
    },
    {
      id: 'CS-005',
      worldId: 'cs-core',
      trackId: 'cs-dsa',
      trackName: '層級 2｜資料結構與演算法',
      order: 5,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '資結 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'accomplishment',
      title: '資料結構的本質：陣列、雜湊表與樹，決定了找資料要 1 毫秒還是 10 分鐘',
      subtitle: '資料怎麼「擺放」，就決定了你「找、改、刪」的物理成本',
      firstPrinciple: '資料結構沒有誰最好，全是「讀取、插入、刪除、記憶體空間」之間的物理權衡（Trade-off）。',
      analogy: '陣列像「連號電影院座位」（知道第幾號瞬間找到，但中間硬塞一個人後面全得挪位）；雜湊表像「直達號碼櫃」（靠門牌直接開門 O(1)）；樹像「多層資料夾／字典索引」（每翻一層就砍掉一大半候選）。',
      coreQuestions: [
        'Array（陣列）：連續記憶體，按編號查超快 O(1)，中間插刪慢 O(n)。',
        'Hash Table（雜湊表／Python dict）：用算式把名字直接轉成櫃子編號，平均查詢 O(1)。',
        'Tree / B-Tree（樹）：資料庫索引的靈魂，10 億筆資料排序後只要比對 ~30 次就找得到！'
      ],
      drill: {
        prompt: '【第一性原理推演】你有 100 萬個會員帳號，需要「每次使用者登入時，瞬間檢查這個帳號存不存在」。哪種資料結構最直接合適？',
        options: [
          { id: 'a', label: '未排序的陣列，每次從第 1 筆一路比對到第 100 萬筆', correct: false, explanation: '最壞要檢查 100 萬次（O(n)），同時一萬人登入伺服器直接當機。' },
          { id: 'b', label: '雜湊表（Hash Map / Set），直接把帳號雜湊成索引位置一步命中', correct: true, explanation: '精準！雜湊表平均只要 O(1) 常數時間就能確認存在與否，跟資料量大小幾乎無關。' },
          { id: 'c', label: '存成一整段純文字字串，每次用全文搜尋掃描', correct: false, explanation: '全文掃描每筆字元都要逐一比對，速度甚至比陣列還慢。' }
        ],
        reflectionPrompt: '生活中有哪些地方其實用了「雜湊表」或「樹狀索引」來加快尋找速度？'
      },
      blueprint: {
        takeaway: '選對資料結構，程式不用寫得多聰明就能快上千倍。',
        pitfall: '不管資料規模，一律用清單線性掃描（迴圈包迴圈），資料長大後效能雪崩。'
      },
      openResources: [
        { label: 'VisuAlgo（超直覺資料結構與演算法動畫）', url: 'https://visualgo.net/zh', source: 'NUS VisuAlgo' },
        { label: 'Hello Algo（開源圖解演算法繁中書）', url: 'https://www.hello-algo.com/zh-hant/', source: 'Hello Algo' }
      ]
    },
    {
      id: 'CS-006',
      worldId: 'cs-core',
      trackId: 'cs-dsa',
      trackName: '層級 2｜資料結構與演算法',
      order: 6,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '演算法 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'accomplishment',
      title: '演算法與 Big-O：為什麼「二分搜尋」查 40 億筆資料只要 32 步？',
      subtitle: '不刷 LeetCode 也能懂的核心思維：分治、拆解與成長率直覺',
      firstPrinciple: '演算法的核心不是炫技，而是「利用資料的結構特徵，每次動作淘汰掉最大比例的無效選項」。Big-O 描述的是當資料放大 1000 倍時，工作量會爆炸得多快。',
      analogy: '猜 1 到 1000 的數字：從 1 開始一個個問最多要問 1000 次（O(n)）；每次猜中間、聽「太大或太小」，每次砍半只要 10 次（O(log n)）！',
      coreQuestions: [
        'O(1) 瞬間完成 ＜ O(log n) 每次砍半 ＜ O(n) 逐一檢查 ＜ O(n²) 兩兩配對（資料十倍、時間百倍！）。',
        '分治法（Divide & Conquer）：把大問題切小、各自解決再合併（例如 Merge Sort、地圖路徑）。',
        '動態規劃（DP）白話版：把「已經算過的小題答案記在筆記本裡」，下次遇到直接查表別重算。'
      ],
      drill: {
        prompt: '【第一性原理推演】你要在「已經照筆畫排好序」的 1,000,000 筆字典裡查一個字。如果改用二分搜尋（每次翻正中間砍掉一半），最多大約需要翻幾次？',
        options: [
          { id: 'a', label: '約 500,000 次（平均找一半）', correct: false, explanation: '那是從頭一頁一頁翻的平均次數（O(n)），完全沒利用到「已經排好序」的優勢。' },
          { id: 'b', label: '約 20 次（因為 2²⁰ ≈ 1,048,576）', correct: true, explanation: '沒錯！每翻一次少一半，20 步就能從 100 萬筆裡鎖定唯一目標。這就是 O(log n) 的震撼威力。' },
          { id: 'c', label: '約 1,000 次（開根號）', correct: false, explanation: '每次砍半是對數級 log₂(n)，遠比開根號還快得多！' }
        ],
        reflectionPrompt: '想想看，除了查字典，二分搜尋（每次切一半排查）還能怎麼用在日常生活找問題（例如抓電腦當機原因）？'
      },
      blueprint: {
        takeaway: '先問「資料擴大 100 倍會變多慢」，再善用排序、砍半（分治）與記憶化（快取）消除重複工作。',
        pitfall: '在沒有前提條件（例如資料沒排序）時盲目套用二分搜尋，結果永遠找不到正確答案。'
      },
      openResources: [
        { label: 'Hello Algo：複雜度分析與搜尋排序動畫', url: 'https://www.hello-algo.com/zh-hant/chapter_computational_complexity/', source: 'Hello Algo' },
        { label: 'MIT 6.006 Introduction to Algorithms（公開課）', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', source: 'MIT OCW' }
      ]
    },
    {
      id: 'CS-007',
      worldId: 'cs-core',
      trackId: 'cs-systems',
      trackName: '層級 3｜程式思維、網路與現代軟體地基',
      order: 7,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '系統 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'ownership',
      title: '程式語言忘了沒關係：所有語言都只是「狀態、判斷、重複、抽象」四件事',
      subtitle: '跳脫背語法焦慮！看懂 Python / Java / JS 背後共用的唯一骨架',
      firstPrinciple: '程式語言的語法只是方言，所有軟體底層都只有 4 種積木：變數（記住狀態）、條件（做決定）、迴圈（自動重複）、函式（把步驟打包命名）。',
      analogy: '學過 Python、Java 又忘了很正常——就像你忘記法文單字，但沒忘記「主詞＋動詞＋受詞」的溝通結構。AI 時代語法可以查或讓 AI 寫，但「拆解步驟與驗證邏輯」必須長在你腦裡。',
      coreQuestions: [
        '狀態（Variable / Data）：程式記住了哪些事實？',
        '分支（If / Else）與迴圈（For / While）：在什麼條件下做什麼？要重複到何時停下來？',
        '抽象（Function / Module）：把複雜細節收進黑盒，只暴露乾淨的輸入與輸出介面。'
      ],
      drill: {
        prompt: '【第一性原理推演】你以前學過 Python 但語法全忘了，現在想叫 AI 幫你寫一支「自動把資料夾裡超過 30 天的截圖移到歸檔資料夾」的腳本。哪件事最不能省？',
        options: [
          { id: 'a', label: '先花三個月從頭背完 Python 所有標準函式庫語法再動手', correct: false, explanation: '死背語法是最容易半途而廢的路。先把需求拆清楚，邊做邊查、邊讀 AI 寫的步驟才學得住。' },
          { id: 'b', label: '把輸入（哪個資料夾）、條件（超過 30 天且是圖片）、動作（搬移而非刪除）與試跑驗證講清楚，再讀懂 AI 寫的關鍵判斷行', correct: true, explanation: '正是如此！語法可以查，但「明確定義邊界條件與安全驗證（先乾跑不誤刪）」才是工程思維的本質。' },
          { id: 'c', label: '把整段 AI 產出的程式直接複製貼上執行，出錯再說', correct: false, explanation: '看不懂檔案操作就盲跑，很容易把重要檔案誤刪。至少要讀懂條件判斷與目標路徑。' }
        ],
        reflectionPrompt: '寫一個你日常生活中想自動化的小煩惱，並把它拆成「輸入 → 條件 → 動作」：'
      },
      blueprint: {
        takeaway: '忘記語法不可恥，掌握「狀態、條件、迴圈、抽象＋邊界驗證」就能跨任何語言與 AI 協作。',
        pitfall: '陷入「還沒把一整本語法書看完就不敢動手」的學習陷阱，永遠停在 Hello World。'
      },
      openResources: [
        { label: 'MIT Missing Semester（資工系沒教但最實用的工具課）', url: 'https://missing.csail.mit.edu/', source: 'MIT' },
        { label: 'CS50P：Introduction to Programming with Python', url: 'https://cs50.harvard.edu/python/', source: 'Harvard' }
      ]
    },
    {
      id: 'CS-008',
      worldId: 'cs-core',
      trackId: 'cs-systems',
      trackName: '層級 3｜程式思維、網路與現代軟體地基',
      order: 8,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '系統 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'social',
      title: '網路、HTTP、API 與 Git：現代軟體與 AI 工具互相對話的共同語言',
      subtitle: '打開一個網頁、呼叫一次 AI API、推上 GitHub，背後其實是同一套郵政系統',
      firstPrinciple: '網路是分層封包傳遞（TCP/IP），HTTP/API 是標準化點餐單（Request → Response，常用 JSON 裝資料），Git 則是專案的「時光機快照樹」。',
      analogy: 'API 就像餐廳菜單：你（Client）照菜單寫好 JSON 訂單（GET/POST）交給服務生（HTTP），廚房（Server / AI 模型）做好再把結果包成 JSON 端回來，雙方不用知道對方內部怎麼實作。',
      coreQuestions: [
        'DNS 把網址（github.com）翻成門牌（IP），HTTPS 幫信件加上防偷看加密封套。',
        '狀態碼直覺：200 成功、400 你點錯餐、401/403 沒帶證件、429 點太快被限流、500 廚房失火。',
        'Git Commit 不是存差異而已，而是給整個專案拍一張可隨時倒轉的快照；這也是之後做 AI 自動排程與安全回滾的地基。'
      ],
      drill: {
        prompt: '【第一性原理推演】你呼叫一個外部 AI API 時收到 HTTP 狀態碼 `429 Too Many Requests`，這代表問題出在哪裡？',
        options: [
          { id: 'a', label: '你的 API Key 打錯或過期了', correct: false, explanation: '憑證錯誤通常是 401 Unauthorized 或 403 Forbidden。' },
          { id: 'b', label: '短時間內送出太多請求撞到速率上限，需要等待退避（Backoff）後重試', correct: true, explanation: '正確！4xx 代表請求端問題，429 特指超過 Rate Limit。加上指數退避重試與快取就能優雅處理。' },
          { id: 'c', label: '對方的機房硬碟壞掉了', correct: false, explanation: '伺服器端內部故障會回傳 5xx（如 500、502、503）。' }
        ],
        reflectionPrompt: '下次遇到網頁或 AI 工具跳出 401 / 404 / 429 / 500 時，你會先判斷是誰那邊的問題？'
      },
      blueprint: {
        takeaway: '看懂 HTTP 請求／回應、JSON 結構與 Git 快照，你就具備串接任何開源工具與 AI API 的入場券。',
        pitfall: '把 API Key 直接寫死在公開前端程式碼並推上 GitHub，幾秒內就會被爬蟲盜刷。'
      },
      openResources: [
        { label: 'MDN Web Docs：HTTP 概覽（最權威開源文件）', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview', source: 'MDN' },
        { label: 'Learn Git Branching（互動視覺化 Git 遊戲）', url: 'https://learngitbranching.js.org/?locale=zh_TW', source: 'Open Source' }
      ]
    },
    {
      id: 'CS-009',
      worldId: 'cs-core',
      trackId: 'cs-math',
      trackName: '層級 1｜數學與微積分直覺（免考試算題）',
      order: 9,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '離散 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'curiosity',
      title: '離散數學與圖論直覺：為什麼地圖導航、社交網路與知識圖譜全是「點與線」？',
      subtitle: '資工系必修大刀科目白話版：集合、布林邏輯與圖（Graph）一次看懂',
      firstPrinciple: '離散數學研究「一個一個可數的東西」：把世界抽象成「節點（Vertex）」與「關聯邊（Edge）」組成的圖（Graph），就能用統一演算法解決導航、推薦、依賴排序與 AI 知識圖譜問題。',
      analogy: '台北捷運路線圖就是一張「圖（Graph）」：每個車站是節點，軌道是邊，站與站的行車時間就是權重；Google Maps 幫你找最快路線，本質就是算圖上的最短路徑！',
      coreQuestions: [
        '集合（Set）與布林邏輯（AND / OR / NOT）：資料庫篩選、權限交集與白名單全靠它。',
        '有向無環圖（DAG）：決定了「先修課順序」、CI/CD 任務管線與多代理工作流怎麼排才不會死鎖。',
        'BFS（一層一層往外擴散找最少轉乘）vs. DFS（一路走到底再回頭找所有可能路徑）。'
      ],
      drill: {
        prompt: '【第一性原理推演】你要在社交網路裡找出「我跟某位目標人物之間，最少需要透過幾層朋友介紹（轉乘次數最少）」，應該用哪種走訪方式？',
        options: [
          { id: 'a', label: '先抓第一位朋友一路問 50 層下去直到盡頭才回頭（深度優先 DFS）', correct: false, explanation: 'DFS 可能會繞一大圈遠路才撞到目標，無法保證第一次找到的就是最少層數。' },
          { id: 'b', label: '先問完所有 1 度朋友，再問所有 2 度朋友，像水波一樣逐層往外找（廣度優先 BFS）', correct: true, explanation: '完全正確！在無權重圖裡，BFS 像同心圓往外擴散，第一次碰到目標時保證就是「最少轉乘／最短路徑」。' },
          { id: 'c', label: '隨機亂選幾個帳號問問看', correct: false, explanation: '隨機抽樣既可能重複問同一個人，也可能永遠找不到已經相連的目標。' }
        ],
        reflectionPrompt: '想想你生活或工作裡，有哪個問題其實可以畫成「點與線（Graph）」來理清關係？'
      },
      blueprint: {
        takeaway: '遇到複雜關聯（依賴、權限、路線、推薦）就先畫成「點與邊（Graph）」；找最少步用 BFS，找所有可能用 DFS。',
        pitfall: '忘記記錄「已經拜訪過的節點（Visited Set）」，遇到環狀關係（A 連 B、B 又連回 A）程式直接無限迴圈當掉。'
      },
      openResources: [
        { label: 'MIT 6.042J Mathematics for Computer Science（離散數學聖經公開課）', url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/', source: 'MIT OCW' },
        { label: 'VisuAlgo：圖論走訪與最短路徑動畫', url: 'https://visualgo.net/zh/graphds', source: 'NUS VisuAlgo' }
      ]
    },
    {
      id: 'CS-010',
      worldId: 'cs-core',
      trackId: 'cs-systems',
      trackName: '層級 3｜程式思維、網路與現代軟體地基',
      order: 10,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '資料庫 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'avoidance',
      title: '資料庫與 SQL 底層：為什麼銀行轉帳到一半停電，你的錢不會憑空消失？',
      subtitle: '一次看懂資料表關聯、B-Tree 索引與 ACID 交易護欄',
      firstPrinciple: '資料庫的本質不是「大號 Excel」，而是在多人同時讀寫且硬體隨時可能斷電的世界裡，用交易（ACID）守住資料一致性，並用索引（B-Tree）把億級查詢壓進毫秒內。',
      analogy: '轉帳 1000 元給朋友包含兩步：「你扣 1000」＋「朋友加 1000」。ACID 的原子性（Atomicity）就像保險箱封條：要嘛兩步一起生效，要嘛停電時全部撤銷回原狀，絕不允許只扣不加！',
      coreQuestions: [
        'SQL 四大動作（CRUD）：SELECT 查、INSERT 增、UPDATE 改、DELETE 刪（改刪忘記寫 WHERE 是經典災難）。',
        '索引（Index）像書本目錄：查詢快百倍，但每新增一筆資料也得多更新目錄，所以不是每個欄位都亂加。',
        'ACID 四字訣：原子性（全成功或全撤銷）、一致性、隔離性（多人搶票不超賣）、持久性（寫進日誌不怕停電）。'
      ],
      drill: {
        prompt: '【第一性原理推演】演唱會開賣最後 1 張票，兩位買家在同 1 毫秒同時按下「結帳」。如果系統沒做資料庫交易隔離／鎖定，最可能發生什麼事？',
        options: [
          { id: 'a', label: '兩個人都讀到「剩餘 1 張」，同時扣款成功，結果同一張座位被超賣給兩個人', correct: true, explanation: '正是經典的「競態條件（Race Condition）」！必須靠資料庫交易隔離、條件更新或行級鎖確保同一刻只有一人扣庫存成功。' },
          { id: 'b', label: '資料庫會自動把 1 張票平分成兩張半票', correct: false, explanation: '程式只會傻傻執行「讀 1 → 寫 0」，兩邊覆蓋彼此結果造成超賣。' },
          { id: 'c', label: '網路會自動讓其中一個人的電腦關機', correct: false, explanation: '網路只負責送封包，併發正確性必須靠資料庫與後端交易護欄保證。' }
        ],
        reflectionPrompt: '想想還有哪些生活系統（搶高鐵票、庫存出貨、點數折抵）非常依賴資料庫的「原子性與防超賣」？'
      },
      blueprint: {
        takeaway: '涉及金錢、名額、庫存的動作一律包進資料庫交易（Transaction），並善用索引避免全表掃描。',
        pitfall: '用純檔案或無鎖變數記錄庫存，流量一來就出現超賣或資料寫一半毀損。'
      },
      openResources: [
        { label: 'SQLBolt（免費互動式 SQL 入門遊戲）', url: 'https://sqlbolt.com/', source: 'SQLBolt' },
        { label: 'CMU 15-445 Database Systems（世界頂級免費資料庫公開課）', url: 'https://15445.courses.cs.cmu.edu/', source: 'CMU' }
      ]
    },
    {
      id: 'CS-011',
      worldId: 'cs-core',
      trackId: 'cs-dsa',
      trackName: '層級 2｜資料結構與演算法',
      order: 11,
      lifecycle: 'evergreen',
      publishedAt: '2026-12-07',
      status: 'evergreen',
      level: '考場思維 L3',
      estimatedMinutes: 20,
      octalysisDrive: 'accomplishment',
      title: 'LeetCode 6 大核心思維 × APCS 讀程式觀念：外面到底在考什麼？',
      subtitle: '不硬背 300 題！用第一性原理看穿刷題、APCS 觀念題與 AI 時代的程式碼審查',
      firstPrinciple: 'APCS 觀念題考「人肉追蹤程式每一步狀態」，LeetCode 考「把暴力 O(n²) 降階成 O(n) 或 O(n log n) 的 6 種重複套路」；AI 時代懂這些套路，就能一眼看出 AI 寫的程式會不會慢死或藏 Bug。',
      analogy: '就像學下棋不用背 10 萬張棋譜，先記住「定石（常見套路）」：看到「找配對」就想到雜湊表、看到「已排序區間」就想到雙指標或二分、看到「連續子區間」就想到滑動視窗。',
      coreQuestions: [
        'LeetCode 6 大高頻模式：1. 雜湊表查配對（Two Sum） 2. 雙指標夾擊 3. 滑動視窗（連續區間） 4. 二分搜尋（單調條件） 5. 樹／圖 BFS & DFS 6. 動態規劃（記下算過的結果）。',
        'APCS 觀念題核心訓練：拿紙筆一步步追蹤變數值變化（Trace），這跟現在「幫 AI Debug」是完全同一種能力！',
        '2026 實務真相：除非目標是特定大廠白板考，否則不用硬刷幾百題；看懂 6 大模式＋會讀懂並驗證 AI 寫的程式，投資報酬率最高。'
      ],
      drill: {
        prompt: '【經典 LeetCode #1 Two Sum 思維】給你 10 萬筆商品價格清單，要找出「哪兩樣商品加起來剛好等於 1000 元」。哪種改法把時間從 100 億次比對直接壓到 10 萬次？',
        options: [
          { id: 'a', label: '用兩層迴圈把每一件商品跟其他所有商品兩兩相加檢查（O(n²)）', correct: false, explanation: '10 萬 × 10 萬 = 100 億次運算，網頁直接卡死超時（TLE）！' },
          { id: 'b', label: '一邊走過清單，一邊把看過的價格放進雜湊表，直接 O(1) 查「1000 − 目前價格」有沒有出現過（O(n)）', correct: true, explanation: '太漂亮了！這就是 LeetCode 第一題最核心的「空間換時間」心法：用一個雜湊表記住過去，一次掃描就搞定。' },
          { id: 'c', label: '叫使用者自己拿計算機一筆一筆按', correct: false, explanation: '演算法的價值正是把人類算不完的工作交給聰明的結構在毫秒內算完。' }
        ],
        reflectionPrompt: '懂了「用雜湊表記住看過的資料（空間換時間）」，你覺得這跟自己平常做筆記／查索引有什麼共通點？'
      },
      blueprint: {
        takeaway: '看懂 6 大解題模式＋會逐行追蹤變數狀態，就能同時應對 APCS 觀念、面試基礎題與 AI 程式碼審查。',
        pitfall: '還沒搞懂資料結構本質就去硬背 LeetCode 程式碼解答，題目稍微換個包裝就完全寫不出來。'
      },
      openResources: [
        { label: 'NeetCode Roadmap（最清晰免費 LeetCode 模式分類地圖）', url: 'https://neetcode.io/roadmap', source: 'NeetCode' },
        { label: '台灣 APCS 大學程式設計先修檢測官方網站與範例題', url: 'https://apcs.csie.ntnu.edu.tw/', source: 'APCS 官方' },
        { label: 'Hello Algo：演算法解題思維總覽', url: 'https://www.hello-algo.com/zh-hant/', source: 'Hello Algo' }
      ]
    }
  ];

  const AI_MODULES = [
    {
      id: 'AI-001',
      worldId: 'ai-frontier',
      trackId: 'ai-foundations',
      trackName: '演進 0｜從機器學習、深度學習到 Transformer',
      order: 1,
      lifecycle: 'rolling',
      era: '2017 → 2026',
      publishedAt: '2026-12-07',
      status: 'classic',
      level: 'AI 基礎',
      estimatedMinutes: 15,
      octalysisDrive: 'curiosity',
      title: 'ML → DL → Transformer：大型語言模型到底是怎麼「長出智慧」的？',
      subtitle: '不寫數學推導，3 分鐘看懂 Token、Attention 注意力機制與幻覺的根源',
      firstPrinciple: '傳統程式是「人類寫規則」；機器學習是「給資料讓機器自己找規則」；Transformer 大模型則是透過 Attention 機制同時比對整段文字的關聯，以極高精準度預測「下一個最合理的 Token」。',
      analogy: '讀到「他走進銀行，坐在河邊釣魚」時，人類的大腦會立刻把「銀行」跟「河邊」連起來，發現這句其實在講「河岸（bank）」——Transformer 的 Self-Attention 做的就是這個「動態抓上下文關聯」的動作。',
      coreQuestions: [
        'ML（機器學習）→ DL（多層神經網路自動學特徵）→ LLM（千億參數 Transformer＋海量文本預訓練＋對齊微調）。',
        '為什麼會產生幻覺？因為它本質上是「機率接龍大師」，當脈絡裡沒有事實依據時，它仍會流暢地接出「聽起來最像真的字」。',
        '2025–2026 新演進：推理模型（Reasoning / Test-time Compute）會先在內部多步思考再作答，大幅提升複雜拆解能力。'
      ],
      drill: {
        prompt: '【第一性原理推演】為什麼同樣是問一題公司內部報銷規定，就算升級到最新最強的頂級推理模型（如 Gemini 4 / Claude / GPT 最新代），它仍然可能「自信地答錯」？',
        options: [
          { id: 'a', label: '因為模型參數量還不夠大，等下一代就會自動知道你公司的內部規定', correct: false, explanation: '再強的模型也不可能憑空讀取你未公開的私密文件；模型能力再強也受限於「給它看什麼資訊」。' },
          { id: 'b', label: '因為它只能依賴訓練資料與當前脈絡中的文字做機率推理，沒放進脈絡的私有事實它無從得知', correct: true, explanation: '一針見血！這就是為什麼我們從 Prompt Engineering 一路演進到 Context Engineering、RAG 與 MCP 的根本原因。' },
          { id: 'c', label: '因為沒有在開頭稱讚 AI 很聰明', correct: false, explanation: '情緒價值無法替代事實脈絡。' }
        ],
        reflectionPrompt: '理解了 LLM 本質是「依脈絡推理下一個 Token」，你以後問 AI 問題時最會改變哪個習慣？'
      },
      blueprint: {
        takeaway: '模型負責「推理與語言能力」，但「事實與邊界」必須靠你透過 Context、工具與驗證補齊。',
        pitfall: '把 LLM 當作內建全宇宙即時事實的資料庫，而不提供參考資料與檢核機制。'
      },
      openResources: [
        { label: 'Andrej Karpathy：Deep Dive into LLMs（必看神級白話課）', url: 'https://www.youtube.com/watch?v=7xTGNNLPyMI', source: 'Karpathy' },
        { label: '3Blue1Brown：Transformers 視覺化圖解', url: 'https://www.3blue1brown.com/lessons/gpt', source: '3Blue1Brown' },
        { label: 'Transformer Explainer（瀏覽器即時互動模型）', url: 'https://poloclub.github.io/transformer-explainer/', source: 'Georgia Tech' }
      ]
    },
    {
      id: 'AI-002',
      worldId: 'ai-frontier',
      trackId: 'ai-prompt',
      trackName: '演進 1｜Prompt Engineering（提示詞工程）',
      order: 2,
      lifecycle: 'rolling',
      era: '2022 → 2026',
      publishedAt: '2026-12-07',
      status: 'classic',
      level: 'AI 實戰 L1',
      estimatedMinutes: 15,
      octalysisDrive: 'empowerment',
      title: 'Prompt Engineering 的本質：不是背咒語，而是寫清楚「規格與驗收標準」',
      subtitle: '懶得背幾十種 Prompt 模板？只要記住 4 個不可拆的底層要素就夠用一輩子',
      firstPrinciple: '好 Prompt 不是華麗咒語，而是降低歧義的「任務規格書」：清楚交代 1. 背景事實 2. 具體目標 3. 輸出格式/範例 4. 禁止與退路規則。',
      analogy: '就像請一位超聰明但第一天報到的實習生幫忙：你說「幫我弄一下報告」他只能瞎猜；你給他「過去範例＋要解決的問題＋不要做的事」，他馬上能交出 90 分成品。',
      coreQuestions: [
        '現代強模型已經不需要「深呼吸、你是一位擁有 30 年經驗的大師」這類空泛口號，重點變成「清晰結構與具體範例（Few-shot）」。',
        '反問技巧：懶得寫長 Prompt？直接告訴 AI「先問我 3 個最關鍵的澄清問題，再幫我產出」——讓 AI 幫你補齊規格！',
        '給 AI 退路：「如果資料不足，直接說不知道並列出缺什麼」，能大幅壓低胡扯。'
      ],
      drill: {
        prompt: '【第一性原理推演】你懶得自己寫很長的 Prompt，但又想讓 AI 幫你規劃一份「完全符合你預算與體力的 5 天日本自由行」。哪種偷懶方式最有效？',
        options: [
          { id: 'a', label: '只打「幫我排 5 天日本旅遊」然後看它自由發揮', correct: false, explanation: '缺少城市、預算、同行者與步調限制，AI 只會吐出千篇一律的觀光罐頭清單。' },
          { id: 'b', label: '說「我要去東京 5 天，預算 3 萬台幣、不愛早起；在你排行程前，先問我 3 個會影響路線的關鍵問題」', correct: true, explanation: '超聰明！你只花 10 秒給核心邊界，把「補齊細節」的體力活交給 AI 主動訪談，這是高槓桿用法。' },
          { id: 'c', label: '去網路上複製一段 2000 字的「超級旅遊大師咒語」但完全沒改內容', correct: false, explanation: '冗長空泛的咒語只會塞滿雜訊，沒有你的真實限制一樣排不好。' }
        ],
        reflectionPrompt: '寫一個你這週可以用「先問我 3 個問題再動手」丟給 AI 解決的生活任務：'
      },
      blueprint: {
        takeaway: '別背 Prompt 咒語！改用「核心邊界＋範例＋讓 AI 反問澄清」就能省力又精準。',
        pitfall: '花大把時間收藏幾百個 Prompt 模板，卻從沒定義過自己真正想要的驗收標準。'
      },
      openResources: [
        { label: 'Anthropic Prompt Engineering 互動指南', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', source: 'Anthropic' },
        { label: 'Google Gemini Prompting Strategies', url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies', source: 'Google' },
        { label: 'Google Antigravity Learn：Prompting', url: 'https://antigravity.google/docs/learn/prompting/', source: 'Antigravity' }
      ]
    },
    {
      id: 'AI-003',
      worldId: 'ai-frontier',
      trackId: 'ai-context',
      trackName: '演進 2｜Context Engineering（脈絡工程）',
      order: 3,
      lifecycle: 'rolling',
      era: '2024 → 2026',
      publishedAt: '2026-12-07',
      status: 'active',
      level: 'AI 實戰 L2',
      estimatedMinutes: 15,
      octalysisDrive: 'empowerment',
      title: 'Context Engineering：為什麼「給 AI 看什麼」比「怎麼問」更重要？',
      subtitle: '從單次對話進化到「動態組裝高訊噪比的工作桌面」',
      firstPrinciple: '模型的注意力視窗（Context Window）是有限的稀缺資源；塞進越多無關雜訊，模型對關鍵規則的注意力就會被稀釋（Context Rot / Lost in the Middle）。',
      analogy: '就算給你一張 10 公尺長的大書桌，如果你把三個月前的發票、廢紙跟今天的合約全堆在一起，你照樣會看錯條文——整理出「此刻真正需要的 3 張紙」就是 Context Engineering。',
      coreQuestions: [
        'Context 四大操作：寫入外部記憶（Write）、精選檢索（Select / RAG）、定期摘要壓縮（Compress）、不同任務隔離視窗（Isolate）。',
        '聊太久覺得 AI 變笨？不要在同一個對話裡一直吵，把目前結論摘要成 10 行，開一個乾淨的新對話貼上去！',
        '結構化記憶檔（如 `CLAUDE.md` / `GEMINI.md` / 專案規格書）讓 AI 每次開工不用重頭解釋。'
      ],
      drill: {
        prompt: '【第一性原理推演】你跟 AI 在同一個視窗連續聊了 80 輪修 bug，發現它開始忘記你最早定好的規則，甚至反覆改回錯的版本。最根本的解法是？',
        options: [
          { id: 'a', label: '在同一個對話裡打全大寫罵它「我不是說過不要改這裡嗎！」', correct: false, explanation: '舊的錯誤嘗試與長長對話紀錄依然占滿視窗，持續干擾模型注意力。' },
          { id: 'b', label: '把目前已確認的規則與最新狀態整理成精簡摘要，開一個乾淨的新對話（或執行壓縮 /compact）重新開始', correct: true, explanation: '答對了！清掉歷史雜訊、只保留高訊噪比的狀態快照，模型智商會立刻「復活」。' },
          { id: 'c', label: '把整個專案的 500 個檔案全部複製貼上塞進同一則訊息', correct: false, explanation: '硬塞無關檔案會導致嚴重的脈絡稀釋與 Token 費用暴漲。' }
        ],
        reflectionPrompt: '你平常使用 AI 時，有沒有遇過「越聊越笨」的瞬間？下次你打算什麼時候主動開新視窗？'
      },
      blueprint: {
        takeaway: '高訊噪比的小脈絡 ＞ 塞滿垃圾的超大視窗；善用「摘要、隔離、外部記憶檔」。',
        pitfall: '把所有聊天、試錯、無關文件全堆在單一長對話裡，最後把模型拖進失憶泥淖。'
      },
      openResources: [
        { label: 'Anthropic：Effective Context Engineering for AI Agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', source: 'Anthropic' },
        { label: 'Google Antigravity Learn：Context & Tokens', url: 'https://antigravity.google/docs/learn/context-and-tokens/', source: 'Antigravity' }
      ]
    },
    {
      id: 'AI-004',
      worldId: 'ai-frontier',
      trackId: 'ai-harness',
      trackName: '演進 3｜Harness Engineering（護欄與驗證工程）',
      order: 4,
      lifecycle: 'rolling',
      era: '2025 → 2026',
      publishedAt: '2026-12-07',
      status: 'active',
      level: 'AI 工程 L3',
      estimatedMinutes: 15,
      octalysisDrive: 'avoidance',
      title: 'Harness Engineering：不靠運氣祈禱，用「自動驗證迴圈」馴服 AI',
      subtitle: '為什麼同樣的模型，包上一層好 Harness（測試、沙盒、檢查器）成功率直接翻倍？',
      firstPrinciple: 'AI 單次生成是機率性的，必然會偶爾出錯；Harness 的本質是在模型外圍架設「確定性的自動驗收系統（測試、型別檢查、沙盒、重試上限）」，把機率產出收斂成可靠結果。',
      analogy: '就像馬的韁繩與護欄（Harness）：你不需要馬永遠不偏離路中央，你只要裝上護欄＋路標回饋，牠一偏出去就會立刻自動修正回來。',
      coreQuestions: [
        '什麼是 Harness？包含：任務拆解迴圈、沙盒權限邊界、自動化測試驗證（Verification）、失敗回饋與停止條件（Max Retries）。',
        '就像本專案的測試閘門：任何新課程或雷達條目都必須先通過 `node --test` Schema 體檢才能合併，沒過就攔截——這就是真實的 Harness！',
        '沒有驗證的 AI 產出只是「看起來像對的草稿」；有驗證迴圈的 AI 才是可交付的工程系統。'
      ],
      drill: {
        prompt: '【第一性原理推演】你要讓 AI 全自動每週更新一個開源學習網站，且你不想每次人工審查合併。最關鍵的安全設計是什麼？',
        options: [
          { id: 'a', label: '在 Prompt 裡寫十次「請絕對不要寫錯，拜託一定要完美」', correct: false, explanation: '口頭拜託沒有強制力，模型依然可能漏掉欄位或產出壞連結。' },
          { id: 'b', label: '建立自動化測試閘門（驗證格式、去重、防 XSS、防空值），全部通過才自動 commit，任一失敗就攔截中止', correct: true, explanation: '這就是 Harness Engineering 的核心！用確定性的程式碼測試守住品質底線，你才能放心把權限交給自動化。' },
          { id: 'c', label: '換成最貴的模型就不需要任何測試', correct: false, explanation: '再強的模型都仍有非零錯誤率；自動化系統一定要有程式級護欄。' }
        ],
        reflectionPrompt: '想想你用 AI 幫你做的一件事（寫信、算帳、寫程式），你可以幫它加一個什麼簡單的「自動或快速驗收標準」？'
      },
      blueprint: {
        takeaway: '模型決定上限，Harness 決定下限與可靠度：把規則從「口頭提醒」升級成「自動檢查閘門」。',
        pitfall: '只追求換更強的新模型，卻沒有給 AI 任何可執行的驗證回饋，結果每次都要人肉幫它擦屁股。'
      },
      openResources: [
        { label: 'Anthropic：Building Effective Agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', source: 'Anthropic' },
        { label: 'Google Antigravity：Verification & Guardrails', url: 'https://antigravity.google/docs/learn/verification-and-guardrails/', source: 'Antigravity' },
        { label: 'OpenAI：Harness engineering: leveraging Codex in an agent-first world（2026-02-11）', url: 'https://openai.com/index/harness-engineering/', source: 'OpenAI' }
      ]
    },
    {
      id: 'AI-005',
      worldId: 'ai-frontier',
      trackId: 'ai-mcp',
      trackName: '演進 4｜MCP（Model Context Protocol）',
      order: 5,
      lifecycle: 'rolling',
      era: '2024.11 → 2026',
      publishedAt: '2026-12-07',
      status: 'active',
      level: 'AI 工程 L3',
      estimatedMinutes: 15,
      octalysisDrive: 'social',
      title: 'MCP 是什麼？AI 世界的「USB-C 萬用接頭」',
      subtitle: '告別每個工具都要重寫一次串接膠水：讓任何 AI 都能安全接上日曆、資料庫與 GitHub',
      firstPrinciple: '當 M 個 AI 模型要接 N 個外部工具，原本需要寫 M × N 套客製整合；MCP 定義了統一標準協定，把複雜度降成 M + N——工具寫一次，所有支援 MCP 的 AI 都能插上就用。',
      analogy: '以前每支手機都有專屬充電線（M×N 惡夢）；現在統一用 USB-C（MCP），不管是筆電、手機還是耳機，插上去就知道怎麼供電與傳資料。',
      coreQuestions: [
        'MCP 三大原語：Tools（讓 AI 動手執行動作）、Resources（讓 AI 唯讀外部資料）、Prompts（預設標準流程模板）。',
        '資安鐵律：接上越多 MCP 工具，攻擊面越大——務必遵守「最小權限（先給唯讀，寫入／刪除要人工確認或沙盒隔離）」。',
        'MCP 不只是給工程師用：連上 Google Calendar、Notion、Gmail、本地資料夾後，AI 就能直接幫你管理生活。'
      ],
      drill: {
        prompt: '【第一性原理推演】你剛裝好一個可以讀寫你公司資料庫的 MCP Server，想讓 AI 幫你分析每週營收趨勢。最安全的權限配置是哪一種？',
        options: [
          { id: 'a', label: '直接給最高管理員（Admin）帳號，這樣 AI 做什麼都不會報權限錯', correct: false, explanation: '萬一遇到提示詞注入或模型誤判執行 DELETE/DROP，整座資料庫直接蒸發！' },
          { id: 'b', label: '只開「唯讀（Read-Only）」權限與查詢筆數上限，禁止任何寫入或刪除動作', correct: true, explanation: '完全正確！做分析不需要寫入權限，把風險鎖死在協定與權限層，而不是賭 AI 不會手滑。' },
          { id: 'c', label: '把資料庫帳號密碼寫在公開聊天訊息裡讓 AI 自己連', correct: false, explanation: '機密憑證應透過環境變數或安全密鑰庫注入 MCP Server，絕不暴露在對話脈絡中。' }
        ],
        reflectionPrompt: '如果你可以幫自己的 AI 插上 2 個「USB-C 工具（MCP）」，你最想先接哪兩個生活或工作軟體？'
      },
      blueprint: {
        takeaway: 'MCP 把工具整合標準化成 USB-C；開啟能力的同時，永遠先鎖住最小權限。',
        pitfall: '一股腦裝進 20 個 MCP Server，不只把 Context 撐爆（每個工具定義都吃 Token），還放大誤觸風險。'
      },
      openResources: [
        { label: 'Model Context Protocol 官方規格與文件', url: 'https://modelcontextprotocol.io/introduction', source: 'MCP Official' },
        { label: 'MCP 官方參考 Servers（GitHub）', url: 'https://github.com/modelcontextprotocol/servers', source: 'GitHub' }
      ]
    },
    {
      id: 'AI-006',
      worldId: 'ai-frontier',
      trackId: 'ai-skills',
      trackName: '演進 5｜Skills & Workflows（技能封裝與工作流）',
      order: 6,
      lifecycle: 'rolling',
      era: '2025 → 2026',
      publishedAt: '2026-12-07',
      status: 'evolving',
      level: 'AI 實戰 L3',
      estimatedMinutes: 15,
      octalysisDrive: 'ownership',
      title: 'Skills（技能模組）：把「每次都要重講的經驗」封裝成 AI 的外掛記憶卡',
      subtitle: '從一次性對話升級為「可累積、可分享、按需載入」的複利資產',
      firstPrinciple: 'Skill 是「按需載入的結構化 SOP＋腳本＋檢查清單」：平常不佔用 Context，只有遇到對應任務時才自動啟動，讓你的個人經驗像程式碼一樣產生複利。',
      analogy: 'MCP 是給 AI「工具（鍋鏟、菜刀）」；Skill 是給 AI「獨門食譜與品管流程（先熱鍋、幾分熟起鍋、起鍋前試味道）」。兩者合起來才能端出穩定好菜！',
      coreQuestions: [
        '為什麼不要把全部 SOP 都塞進系統提示詞？因為會撐爆 Context；Skill 採用「漸進揭露（Progressive Disclosure）」，只看標題判斷要用時才打開全文。',
        '好的 Skill 包含：什麼時候觸發、標準步驟、禁止踩的雷、驗收標準與可重複執行的腳本。',
        '複利效應：你每解決一次麻煩事，就請 AI 幫你把做法存成一個 Skill——以後這件事永遠只要一句話。'
      ],
      drill: {
        prompt: '【第一性原理推演】你每次都要叫 AI 幫你整理發票與記帳，每次都得重複交代「欄位格式、分類規則、匯率換算」。怎樣做最符合複利思維？',
        options: [
          { id: 'a', label: '每次打開新對話再憑記憶重新打一遍長長的要求', correct: false, explanation: '這是線性勞動，完全沒有複利，而且每次漏講一條結果就不一致。' },
          { id: 'b', label: '請 AI 把規則、分類表與檢查步驟寫成一份固定 Skill（`SKILL.md`），之後每次丟發票就自動照這份標準跑', correct: true, explanation: '正是複利雪球的真諦！把「一次性的對話努力」沉澱成「可重複呼叫的結構化資產」。' },
          { id: 'c', label: '把所有記帳規則跟寫程式規則、旅遊規劃規則全混在同一份 50 頁檔案裡每次一起貼', correct: false, explanation: '全部混在一起會嚴重汙染 Context，按領域拆成獨立 Skill 才是正途。' }
        ],
        reflectionPrompt: '列出一個你每個月會重複做超過 3 次的動作，想像它變成一個 Skill 後會幫你省下多少時間：'
      },
      blueprint: {
        takeaway: 'MCP 給工具，Skill 給方法論；把每次解題經驗存成 Skill，就是最實際的個人知識複利。',
        pitfall: '把 Skill 寫得像散文一樣模糊，沒有明確的觸發條件與完成標準。'
      },
      openResources: [
        { label: 'Anthropic：Agent Skills 開源概念與實作', url: 'https://github.com/anthropics/skills', source: 'GitHub' },
        { label: 'Anthropic Engineering Blog（最新 Agent 實踐）', url: 'https://www.anthropic.com/engineering', source: 'Anthropic' }
      ]
    },
    {
      id: 'AI-007',
      worldId: 'ai-frontier',
      trackId: 'ai-agents',
      trackName: '演進 6｜AI Agents、前沿模型與生活實戰',
      order: 7,
      lifecycle: 'rolling',
      era: '2025 → 2026+',
      publishedAt: '2026-12-07',
      status: 'evolving',
      level: 'AI 實戰 L4',
      estimatedMinutes: 20,
      octalysisDrive: 'meaning',
      title: 'AI Agent 與生活落地：從「你問它答」到「它自己規劃、動手、驗證並回報」',
      subtitle: '結合 Gemini 4 / Claude / GPT 最新世代能力，把 AI 變成真正幫你分擔生活的數位隊友',
      firstPrinciple: 'AI Agent = 強大推理模型（大腦）＋ Context（記憶）＋ MCP（手腳）＋ Skill（經驗）＋ Harness（護欄驗證）所組成的自主迴圈（Observe → Plan → Act → Verify）。',
      analogy: '傳統 Chatbot 像「只會動口的顧問」；AI Agent 像「會自己查資料、操作軟體、做完還先幫你檢查一遍才交卷的專案助理」。',
      coreQuestions: [
        '什麼時候該用簡單 Workflow，什麼時候才需要自主 Agent？步驟固定用 Workflow（穩且省錢）；路徑不確定才開 Agent 迴圈。',
        '前沿模型世代（Gemini 4、Claude 新代、GPT 新代）越強，我們反而越需要學會「定目標、看懂關鍵風險、設計自動驗證」，而不是比誰會背語法。',
        '生活落地三原則：從小痛點開始（整理帳單、學習排程、讀長報告）→ 先在唯讀安全區試跑 → 穩定後才交給排程全自動執行。'
      ],
      drill: {
        prompt: '【第一性原理推演】你設計了一個能自動幫你「每週追蹤開源 AI 新知並更新課程網站」的 Agent 排程系統。哪一套設計最能讓它長期穩定運轉又不翻車？',
        options: [
          { id: 'a', label: '只靠單一提示詞叫它上網隨便抓 100 篇新聞直接改寫網頁原始碼', correct: false, explanation: '沒有來源白名單、沒有固定資料 Schema、也沒有測試護欄，改兩次網站就會整個壞掉。' },
          { id: 'b', label: '資料與程式徹底分離：排程只讀精選來源清單、輸出固定 JSON/JS 結構、強制跑過全部單元測試才自動推上線', correct: true, explanation: '這正是我們幫脈絡群島 3.0 打造的真實架構！把 AI 的創造力鎖在安全的資料層與測試閘門內。' },
          { id: 'c', label: '每次更新都發 50 封通知叫人類逐行手改程式碼再手動合併', correct: false, explanation: '高摩擦的人工介入會讓人類很快疲乏放棄，違背全自動複利的初衷。' }
        ],
        reflectionPrompt: '寫下你最想用 AI Agent 幫你長期自動化的一件「生活或學習小事」，以及你會怎麼確認它沒做錯：'
      },
      blueprint: {
        takeaway: 'Agent 落地公式＝精選來源／工具（MCP）＋ 清楚做法（Skill）＋ 自動驗證（Harness）＋ 定期複利排程。',
        pitfall: '把還沒驗證穩定的自主 Agent 直接接上不可逆動作（轉帳、刪檔、群發訊息）。'
      },
      openResources: [
        { label: 'Google DeepMind / Gemini 最新技術與開發者文件', url: 'https://ai.google.dev/gemini-api/docs', source: 'Google' },
        { label: 'Anthropic：Multi-Agent Research System 架構解析', url: 'https://www.anthropic.com/engineering/multi-agent-research-system', source: 'Anthropic' },
        { label: 'GitHub：Awesome AI Agents 開源合輯', url: 'https://github.com/e2b-dev/awesome-ai-agents', source: 'GitHub' }
      ]
    },
    {
      id: 'AI-008',
      worldId: 'ai-frontier',
      trackId: 'ai-evals',
      trackName: '演進 7｜軟體測試金字塔 × AI Eval 驗收官',
      order: 8,
      lifecycle: 'rolling',
      era: '2025 → 2026+',
      publishedAt: '2026-12-07',
      status: 'active',
      level: 'AI 驗收 L3',
      estimatedMinutes: 15,
      octalysisDrive: 'avoidance',
      title: '不會手寫全部程式也能當「驗收官」：軟體測試金字塔與 AI Eval 評測',
      subtitle: '2026 最值錢的跨界能力：怎麼證明 AI 寫的程式或回答「真的變好了」而不是感覺變好？',
      firstPrinciple: '傳統軟體測試驗收「確定性邏輯」（輸入 X 永遠產出 Y）；AI 評測（Eval）驗收「機率性品質」（準備 20–50 個真實案例＋明確打分標準，改完 Prompt 或換模型後自動跑分對比）。',
      analogy: '就像開餐廳換了新廚師或新食譜：不能只靠老闆試吃一口說「好像不錯」，而要準備 10 道招牌菜盲測表（鹹度、熟度、出餐速度），每次改動都照同一張表打分才不會越改越糟！',
      coreQuestions: [
        '軟體測試三層金字塔：Unit Test（單一函式對不對）→ Integration Test（模組接起來對不對）→ E2E Test（真人點網頁從頭到尾通不通）。',
        'AI Eval 三招：1. 規則檢查（格式 JSON 對不對、有沒有漏欄位） 2. 黃金案例集（收集你曾踩過的 10 個真實刁鑽問題） 3. LLM-as-a-Judge（用明確評分表請強模型幫忙初審）。',
        '為什麼零基礎也能做？因為「定義什麼叫合格、舉出容易出錯的生活邊界案例」靠的是常識與領域理解，而不是背程式語法！'
      ],
      drill: {
        prompt: '【第一性原理推演】你做了一個 AI 客服機器人，今天想把模型從舊版升級到最新一代，並修改了系統提示詞。怎樣確認這次更新「真的變更好，沒有改壞原本會的題目」？',
        options: [
          { id: 'a', label: '隨便問它 2 個簡單問題，看它語氣很順就直接全面上線', correct: false, explanation: '只靠「感覺很順」是經典盲區，很容易把原本正常的退款或資安邊界悄悄改壞（迴歸錯誤 Regression）。' },
          { id: 'b', label: '用過去收集的 20 題真實客戶難題（含陷阱題）同時跑新舊版本，對照評分清單看通過率有沒有上升、關鍵紅線有沒有零違規', correct: true, explanation: '標準滿分答案！建立「固定黃金測試集＋紅線檢查」就是 AI Eval 的精髓，讓每次迭代都有客觀證據。' },
          { id: 'c', label: '問新模型「你覺得自己比舊版厲害嗎？」如果它說有就上線', correct: false, explanation: '模型無法客觀評估自己是否符合你的業務規則，必須用外部測試資料驗證。' }
        ],
        reflectionPrompt: '如果今天你要幫一個「幫你整理每月花費的 AI 工具」設計 3 個最刁鑽的驗收測試案例，你會測哪 3 種情況？'
      },
      blueprint: {
        takeaway: '感覺會騙人，固定測試集（Eval）不會；AI 時代就算不自己寫程式，也要學會設計驗收清單與邊界測資。',
        pitfall: '每次微調 Prompt 只看最新這題有沒有修好，卻沒回頭跑舊案例，結果修好 A 卻弄壞 B。'
      },
      openResources: [
        { label: 'Anthropic：Demystifying Evals for AI Agents（2026-01-09 評測實戰）', url: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents', source: 'Anthropic' },
        { label: 'OpenAI Evals 開源評測框架（GitHub）', url: 'https://github.com/openai/evals', source: 'GitHub' }
      ]
    },
    {
      id: 'AI-009',
      worldId: 'ai-frontier',
      trackId: 'ai-life',
      trackName: '演進 8｜生活 10 分鐘實戰任務包（學以致用）',
      order: 9,
      lifecycle: 'rolling',
      era: '2026 實戰',
      publishedAt: '2026-12-07',
      status: 'active',
      level: '生活落地',
      estimatedMinutes: 15,
      octalysisDrive: 'meaning',
      title: '學以致用第一步：挑一個 10 分鐘生活任務，今天就把 AI 用出真實價值',
      subtitle: '不要只停在「看懂文章」：三選一零門檻微任務，讓知識立刻變成你生活裡的幫手',
      firstPrinciple: '學習最怕只進不出（假性理解）。把學到的 Prompt、Context、Skill、驗證四件事，套進你「今天真的覺得煩的一件生活小事」，大腦才會真正記住並愛上持續迭代。',
      analogy: '就像學游泳不能只看 100 支教學影片，只要下水踢 5 分鐘感受到浮力，你對這件事的興趣跟信心就會徹底翻轉。',
      coreQuestions: [
        '任務 A（整理資料）：丟 3 筆消費紀錄或一段雜亂會議筆記給 AI，請它依你定義的 4 個欄位整理成表格，並補一條「缺資訊就標記【待確認】不准瞎猜」。',
        '任務 B（封裝個人 Skill）：把你每週都會問 AI 的一件事，請 AI 幫你寫成一份 15 行的個人標準流程卡，存進備忘錄下次直接貼上用。',
        '任務 C（做一個 1 頁小工具）：請 AI 幫你做一個單檔 `index.html`（例如「喝水倒數計時器」或「分帳計算機」），雙擊在瀏覽器打開，親手點 3 個邊界數字（0、負數、超大數）做驗收測試！'
      ],
      drill: {
        prompt: '【學以致用檢核】當你第一次用 AI 做出一個生活小工具（例如分帳計算機網頁），哪一個動作最能幫你真正學到東西、又避免拿到爛成品？',
        options: [
          { id: 'a', label: '看到畫面長得很漂亮就直接收工，完全不輸入數字測試', correct: false, explanation: 'AI 做出來的介面常常看起來很美，但一按按鈕才發現小數點或除以 0 直接壞掉。' },
          { id: 'b', label: '親手試 3 個邊界情況（例如人數填 0、金額有小數、總額不均），把發現的問題精準描述給 AI 修正，順便請它用白話解釋改了哪一行', correct: true, explanation: '太棒了！你同時練到了「需求定義、邊界驗收（Testing）、讀懂關鍵邏輯」三項核心能力，這就是最棒的刻意練習。' },
          { id: 'c', label: '覺得自己要先學完三年資工系課程才有資格叫 AI 做小工具', correct: false, explanation: '先做出能解決生活小痛點的東西獲得正回饋，再回頭補好奇的底層原理，才是可持續的複利學習！' }
        ],
        reflectionPrompt: '從上面任務 A / B / C 選一個你今天願意花 10 分鐘試試看的小任務，寫下你的題目：'
      },
      blueprint: {
        takeaway: '每學一個新觀念，24 小時內找一件 10 分鐘生活小事落地實作＋做 3 個邊界測試，才算真正內化。',
        pitfall: '一直收藏教學影片與開源清單，卻從未親手用它解決自己生活裡的任何一個真實問題。'
      },
      openResources: [
        { label: 'Google AI Studio（免費瀏覽器直接實驗 Gemini 模型）', url: 'https://aistudio.google.com/', source: 'Google' },
        { label: 'Claude.ai（體驗長脈絡與 Artifacts 互動小工具）', url: 'https://claude.ai/', source: 'Anthropic' }
      ]
    }
  ];

  const ALL_MODULES = [...CS_MODULES, ...AI_MODULES];
  const MODULE_BY_ID = Object.fromEntries(ALL_MODULES.map((m) => [m.id, m]));

  function getModulesByWorld(worldId) {
    return ALL_MODULES.filter((m) => m.worldId === worldId).sort((a, b) => a.order - b.order);
  }

  function getModuleById(id) {
    return MODULE_BY_ID[id] || null;
  }

  function validateModule(mod) {
    const errors = [];
    const prefix = mod && mod.id ? `[${mod.id}]` : '[UNKNOWN-MOD]';
    if (!mod || typeof mod !== 'object') return [`${prefix} 模組必須是物件`];

    const req = ['id', 'worldId', 'trackId', 'trackName', 'lifecycle', 'publishedAt', 'title', 'subtitle', 'firstPrinciple', 'analogy'];
    for (const k of req) {
      if (typeof mod[k] !== 'string' || !mod[k].trim()) {
        errors.push(`${prefix} 缺少必填欄位 ${k}`);
      }
    }
    if (!['cs-core', 'ai-frontier'].includes(mod.worldId)) {
      errors.push(`${prefix} 無效的 worldId: ${mod.worldId}`);
    }
    if (!['evergreen', 'rolling'].includes(mod.lifecycle)) {
      errors.push(`${prefix} 無效的 lifecycle: ${mod.lifecycle}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(mod.publishedAt || '')) {
      errors.push(`${prefix} publishedAt 格式應為 YYYY-MM-DD`);
    }
    if (!mod.drill || !mod.drill.prompt || !Array.isArray(mod.drill.options) || mod.drill.options.length < 3) {
      errors.push(`${prefix} drill 需包含題目與至少 3 個選項`);
    } else {
      const correctCount = mod.drill.options.filter((o) => o.correct === true).length;
      if (correctCount !== 1) {
        errors.push(`${prefix} drill 必須恰好 1 個正確選項`);
      }
    }
    if (!Array.isArray(mod.openResources) || mod.openResources.length < 1) {
      errors.push(`${prefix} 至少需提供 1 個開源學習資源連結`);
    } else {
      for (const r of mod.openResources) {
        if (!r.url || !/^https:\/\//.test(r.url)) {
          errors.push(`${prefix} 資源連結必須使用 https:// (${r.url})`);
        }
      }
    }
    return errors;
  }

  return {
    OCTALYSIS_DRIVES,
    WORLDS,
    CS_MODULES,
    AI_MODULES,
    ALL_MODULES,
    getModulesByWorld,
    getModuleById,
    validateModule
  };
});
