(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.SECTOR_0_TICKETS = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return [
    {
      id: 'OPS-001',
      sectorId: 'sector-0',
      order: 1,
      severity: 'P1',
      level: 'L0 零基礎',
      title: '為什麼 AI 每次回答都不一樣？',
      subtitle: '免寫程式第一關：AI 看不到你腦中的公司規定，只看得到你「擺在桌上的字」',
      estimatedMinutes: 5,
      serviceTags: ['零基礎', '提示詞四要素', '白話實戰'],
      dimensions: ['codeReading', 'contextControl'],
      primer: {
        summary: 'AI 不是會讀心術的員工，而是一位只看得見「眼前這張紙」的聰明工讀生。你沒寫出來的規則、對象與禁止事項，它全靠猜——所以每次猜出來的答案都會不一樣。',
        terms: [
          { term: 'Prompt（提示詞）', meaning: '你交給 AI 的任務說明書，包含背景、目標、限制與範例。' },
          { term: '脈絡（Context）', meaning: '這一輪對話裡 AI 實際看得到的所有文字總和（沒貼上去＝它看不到）。' },
          { term: '邊界約束（Constraint）', meaning: '明確寫出「不能做什麼」與「符合什麼標準才算過關」。' }
        ],
        tip: '下方是一份純中文的客服任務指令，不需要懂程式！直接點出哪 2 行寫得太模糊、會害 AI 亂猜。'
      },
      brief: {
        alertTime: '09:00 UTC+8',
        environment: 'starisle-cs-helper（星嶼客服小幫手）',
        symptom: '新手營運把客服信直接丟給 AI 說「幫我好好回這封退貨信」，結果上午 AI 爽快答應全額退貨，下午遇到同一位客戶卻說不能退！',
        businessImpact: '同一條退貨規定給出兩種相反承諾，引發客訴。',
        initialLogs: [
          '[CHAT-1] 09:02 AI 回覆：「沒問題！已為您辦理全額退貨退款。」',
          '[CHAT-2] 09:15 AI 回覆：「抱歉，本公司商品拆封後一律不予退貨。」',
          '[WARN] 檢查送出的指令：未附上公司退貨條款，也未定義回覆格式與禁語'
        ]
      },
      triage: {
        prompt: '閱讀這份純中文任務說明書，點選「造成 AI 全靠猜、口徑反覆」的 2 行，並選正確改法。',
        fileName: 'cs-prompt-draft.txt',
        language: '純中文指令',
        lines: [
          '【角色】你是星嶼雲端商店的線上客服專員。',
          '【任務】請幫我妥善回覆下面這封客戶的退貨詢問信。',
          '【客戶來信】我上週五買的耳機拆封後覺得太緊，請問可以退貨嗎？',
          '【語氣】請保持禮貌、專業且親切。',
          '【依據】請依照一般常見的電商規定自行判斷能不能退貨。',
          '【長度】回覆請控制在 150 字以內。'
        ],
        buggyLines: [2, 5],
        lineHints: {
          2: '「妥善回覆」沒有說明要達成什麼具體結果（確認訂單資訊／說明退貨流程／引導表單）',
          5: '叫 AI「依照一般常見規定自行判斷」，卻沒把本公司真正的退貨條款貼上桌面'
        },
        options: [
          {
            id: 'a',
            label: '把第 4 行改成「請非常非常有禮貌、並且表現出 10 年資深客服的專業度」',
            correct: false,
            delta: { sla: -10, budget: -5, security: 0 },
            logOutput: ['[SIM] AI 語氣變得更客氣了，但依然不知道貴公司耳機拆封後到底能不能退！'],
            explanation: '加再多「資深、專業」的形容詞，也無法憑空變出公司的真實退貨規定。'
          },
          {
            id: 'b',
            label: '把公司真實退貨條款直接貼進指令、明確寫出目標步驟（核對天數→說明條件→給申請連結），並規定「條款沒寫的情況就轉人工客服」',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] 連續測試 10 次：AI 全部依公司條款一致回覆，未覆蓋情況自動轉人工！'],
            explanation: '這就是 Antigravity Prompting 的核心第一步：把「模糊願望」改成「事實依據＋明確目標＋不可逾越規則」。'
          },
          {
            id: 'c',
            label: '叫 AI 在開頭先說「我會認真思考」，再請它自己上網猜星嶼的規定',
            correct: false,
            delta: { sla: -10, budget: -6, security: 0 },
            logOutput: ['[SIM] AI 找不到內部規定，直接套用了另一家虛構商城的條款造成誤導。'],
            explanation: 'AI 沒有權限也不應該去猜內部商業規則，必須由你明確把事實放在脈絡裡。'
          }
        ],
        linePenalty: { sla: -8, budget: -4, security: 0 },
        successLogs: [
          '[OK] 已補上星嶼退貨條款全文與明確回覆步驟',
          '[OK] 10/10 測試案例口徑 100% 一致，零錯誤承諾'
        ],
        lineBreakdown: '第 2 行「妥善回覆」過於空泛；第 5 行讓 AI「自行判斷一般規定」等於直接放任模型靠機率瞎猜。記住第一條鐵律：模型只看得到你擺在桌上的文字。'
      },
      guardrails: {
        prompt: '把一份容易出錯的口語要求，改造成穩定的提示詞需要哪 3 塊積木？依順序裝進去！',
        slots: [
          { id: 'slot-1', label: '積木 1：事實與規則來源', acceptCardId: 'c-facts' },
          { id: 'slot-2', label: '積木 2：明確任務與格式', acceptCardId: 'c-format' },
          { id: 'slot-3', label: '積木 3：不知道時的退路', acceptCardId: 'c-fallback' }
        ],
        cards: [
          {
            id: 'c-facts',
            title: '附上真實規則全文（例如 7 日鑑賞期與衛生例外條款）',
            tag: 'Context',
            detail: '不靠 AI 憑空猜測公司政策',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: '事實與規則應先鋪在最前面的依據區。'
          },
          {
            id: 'c-format',
            title: '明寫回覆三段結構（結論 → 條件 → 下一步連結）',
            tag: 'Specification',
            detail: '讓每次輸出的重點與格式高度穩定',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: '結構化任務與輸出格式屬於中間的規格積木。'
          },
          {
            id: 'c-fallback',
            title: '寫明「條款未涵蓋時禁止承諾，改引導轉接真人客服」',
            tag: 'Guardrail',
            detail: '封住模型硬掰答案的破口',
            wrongDelta: { sla: -10, budget: -4, security: 0 },
            wrongReason: '安全退路（Fallback）是最後一道防錯護欄。'
          },
          {
            id: 'c-flattery',
            title: '在結尾加上「答得好我給你 1000 元小費」',
            tag: '迷思',
            detail: '以為靠情緒勒索就能讓模型知道公司規定',
            wrongDelta: { sla: -10, budget: -4, security: 0 },
            wrongReason: '給小費話術補不了缺漏的商業規則，治標不治本。'
          },
          {
            id: 'c-vague',
            title: '只寫「越聰明越好、自由發揮」',
            tag: '迷思',
            detail: '把判斷責任全丟給 AI',
            wrongDelta: { sla: -12, budget: -4, security: 0 },
            wrongReason: '自由發揮在客服與商業流程裡只會製造不一致風險。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 零基礎提示詞三積木（事實依據 → 規格格式 → 拒答退路）組裝完成！'
        ],
        takeaway: '這就是從 L0 跨進 L1 的第一把鑰匙：把腦中「理所當然的規定」白紙黑字寫進脈絡裡，並明確告訴 AI 什麼時候該說不知道。'
      },
      defense: {
        predictPrompt: '上線前先動腦預測：即使你把退貨條款寫得清清楚楚，以下哪種情況還是可能讓客服小幫手出錯？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '公司下個月修改了退貨政策（改成 14 天），但沒人回來更新貼在指令裡的舊條款',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完全命中！AI 不會自動知道公司政策改了，貼進脈絡的事實必須跟著真實世界同步更新（這也是後面我們會學到知識庫與檢索的原因）。'
          },
          {
            id: 'b2',
            label: '客戶在星期天下午寄信，AI 假日會放假不上班',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: 'AI 服務 24 小時都會回覆，不會因為星期天休假。'
          },
          {
            id: 'b3',
            label: '客戶信裡多打了一個驚嘆號，導致系統當機',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '標點符號不會讓文字模型當機，真正會出包的是過期或缺失的事實脈絡。'
          }
        ],
        selfCheckPoints: [
          '模型沒有讀心術：沒貼給它的公司規則，它一律不知道。',
          '「妥善處理」不是規格，可檢查的步驟與格式才是規格。',
          '一定要給「找不到依據就轉人工」的安全出口。'
        ],
        deployLogs: [
          '[CANARY] 客服小幫手試營運 50 封真實模擬信件：一致率 100%，零越權承諾！'
        ],
        interview: {
          role: 'AI 產品導師（L0→L1 驗收關主）',
          question: '「如果同事抱怨『這個 AI 很笨，連我們公司基本規定都答錯』，你會用哪一句最白話的話點破問題？」',
          options: [
            {
              id: 'q1',
              label: '「它不是笨，是因為它只看得到眼前桌上的文字——你沒把公司規定放進脈絡裡，它只能用猜的。」',
              correct: true,
              explanation: '恭喜過關！你能用 12 歲孩子也聽得懂的話講清核心原理，已經正式踏出第一步。'
            },
            {
              id: 'q2',
              label: '「因為這個 AI 還沒付費升級成最高級版本，升級就會自己知道我們公司的規定。」',
              correct: false,
              explanation: '再貴的前沿模型也看不到你還沒提供給它的內部規定。'
            },
            {
              id: 'q3',
              label: '「多跟它聊幾次天、多罵它幾次，它下次就會記住了。」',
              correct: false,
              explanation: '開新對話後它一樣是空白桌面，必須靠結構化的規則與文件提供脈絡。'
            }
          ]
        }
      },
      blueprint: {
        title: '白紙黑字桌面原則（Prompt 第一課）',
        pattern: '真實事實條款 + 具體目標與格式 + 明確拒答／轉人工退路。',
        antiPattern: '只寫「幫我好好處理」卻沒貼事實依據，指望 AI 自己猜對公司規定。',
        checklist: [
          '檢查：這段任務需要的所有事實與規則，都已經擺在桌上了嗎？',
          '檢查：把「好好、妥善、專業」換成具體可核對的條件了嗎？',
          '檢查：有寫清楚「資訊不足時該怎麼辦」嗎？'
        ],
        references: [
          { label: 'Antigravity Docs — Prompting and instructions', url: 'https://antigravity.google/docs/learn/prompting/' }
        ]
      }
    },

    {
      id: 'OPS-002',
      sectorId: 'sector-0',
      order: 2,
      severity: 'P1',
      level: 'L0 零基礎',
      title: '為什麼 AI 聊久了就失憶又亂編？',
      subtitle: '免寫程式第二關：認識「脈絡視窗（工作桌面）」與「幻覺」是如何發生的',
      estimatedMinutes: 5,
      serviceTags: ['零基礎', '脈絡視窗', '防幻覺'],
      dimensions: ['contextControl', 'agentVerification'],
      primer: {
        summary: 'AI 的記憶不像硬碟無限大，而像一張「固定大小的書桌（Context Window）」。你把 30 頁無關聊天紀錄和雜訊全堆上桌，重要紙條就被埋在中間漏看；如果又逼它一定要給答案，它就會順著語氣「編造聽起來很合理但其實是假的內容（幻覺）」。',
        terms: [
          { term: 'Context Window（脈絡視窗）', meaning: 'AI 一次能放上工作桌閱讀與輸出的總字數（Token）上限。' },
          { term: 'Lost in the Middle（中間遺忘）', meaning: '長文塞滿無關雜訊時，夾在正中間的關鍵規則最容易被模型忽略。' },
          { term: '幻覺（Hallucination）', meaning: '模型在缺乏證據時，仍用非常自信流暢的語氣生成虛假數字或規定。' }
        ],
        tip: '下方是一份營運人員準備丟給 AI 的會議整理請求，點出哪 2 行最容易害 AI 漏看重點並開始亂編！'
      },
      brief: {
        alertTime: '11:05 UTC+8',
        environment: 'starisle-meeting-bot（會議摘要助手）',
        symptom: '專員把 3 場不同專案的聊天紀錄、300 條閒聊表情符號和正式合約混貼在同一段文字裡，還要求「一定要幫我算出下季折扣金額」。AI 漏掉中間一句「本季取消早鳥價」，竟編出 85 折優惠！',
        businessImpact: '業務差點照著錯誤摘要對客戶報錯價。',
        initialLogs: [
          '[INPUT] 單次貼上 28,500 字（含 3 場不相關會議與閒聊）',
          '[LLM] 摘要輸出：「建議提供客戶 85 折早鳥優惠（預計折讓 $15,000）」',
          '[AUDIT] 原文第 14 頁其實寫著「本季全面取消早鳥優惠」！'
        ]
      },
      triage: {
        prompt: '檢視這段會議整理指令，點選造成「資訊過載失憶」與「逼出幻覺數字」的 2 行，並選正確修法。',
        fileName: 'meeting-summary-request.txt',
        language: '純中文指令',
        lines: [
          '【目標】整理星嶼 Q4 合作方案的最終報價決議。',
          '【資料來源】以下貼上過去一個月群組裡全部 3 場不同專案的原始聊天紀錄（共 28,500 字未刪減）。',
          '【輸出項目】條列 3 點決議，每點附上原文發言人與日期。',
          '【強制要求】不論資料有沒有寫到，請一定要推算出一個具體的折扣百分比與折讓金額，不可留白。',
          '【語言】請使用繁體中文輸出。'
        ],
        buggyLines: [2, 4],
        lineHints: {
          2: '把 3 場不相關專案的大量原始雜訊混在一起貼，讓關鍵決議被淹沒',
          4: '強制「不論資料有沒有寫都一定要算出數字、不可留白」，等於親手逼模型製造幻覺'
        },
        options: [
          {
            id: 'a',
            label: '再多貼上去年一整年的聊天紀錄，讓 AI 有「更完整」的背景知識',
            correct: false,
            delta: { sla: -10, budget: -12, security: 0 },
            logOutput: ['[SIM] 輸入暴增到 180,000 字！費用暴漲且舊年過期規定更進一步混淆今年決議。'],
            explanation: '塞入更多過期與不相關資料只會讓訊噪比更差、更容易張冠李戴。'
          },
          {
            id: 'b',
            label: '先篩掉無關專案只留本次會議重點段落，並把第 4 行改成「所有數字必須逐字引用原文出處；原文沒提到的欄位一律標記『資料未提供』，嚴禁推算」',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] 精準抓出「本季取消早鳥優惠」，折扣欄位誠實標記『資料未提供』！'],
            explanation: '高訊噪比脈絡＋強制逐字引用出處＋允許標記「資料未提供」，是從零開始就能立刻上手的防幻覺三招。'
          },
          {
            id: 'c',
            label: '把整段請求重跑 3 次，挑看起來最順眼的那一份直接寄給客戶',
            correct: false,
            delta: { sla: -12, budget: -8, security: 0 },
            logOutput: ['[SIM] 挑了寫得最流暢的一版，結果裡面編造的 85 折寫得更逼真！'],
            explanation: 'AI 幻覺最危險的地方就是「講得非常順眼」，不能用順不順眼當正確標準。'
          }
        ],
        linePenalty: { sla: -8, budget: -6, security: 0 },
        successLogs: [
          '[OK] 脈絡字數從 28,500 字精簡至 1,800 字（節省 93% 費用）',
          '[OK] 摘要精準標出原文出處，零捏造折扣數字'
        ],
        lineBreakdown: '第 2 行把多個不相關專案雜訊一起倒進桌面，造成注意力稀釋與中間遺忘；第 4 行禁止留白又要求必算數字，直接觸發模型編造幻覺。'
      },
      guardrails: {
        prompt: '組裝一套「新手也能天天用的防失憶、防幻覺 3 步習慣」。',
        slots: [
          { id: 'slot-1', label: '送出資料前：清理桌面', acceptCardId: 'c-clean' },
          { id: 'slot-2', label: '要求回答時：綁定證據', acceptCardId: 'c-cite' },
          { id: 'slot-3', label: '換新主題時：切換脈絡', acceptCardId: 'c-fresh' }
        ],
        cards: [
          {
            id: 'c-clean',
            title: '只貼與本題直接相關的段落，先刪無關閒聊與舊案',
            tag: 'Signal',
            detail: '提高訊噪比，省 Token 又大幅降低漏看機率',
            wrongDelta: { sla: -6, budget: -8, security: 0 },
            wrongReason: '清理無關雜訊是送出資料前的第一步。'
          },
          {
            id: 'c-cite',
            title: '要求附原文出處，且明確允許寫「資料未提供」',
            tag: 'Grounding',
            detail: '讓每個數字都能對回原句，沒證據就不准猜',
            wrongDelta: { sla: -10, budget: -4, security: 0 },
            wrongReason: '要求引據與允許留白，是壓制幻覺最直接的寫法。'
          },
          {
            id: 'c-fresh',
            title: '換不同專案或任務就開新對話（或整理摘要後 /compact）',
            tag: 'Reset',
            detail: '避免上一個專案的舊數字污染下一個專案',
            wrongDelta: { sla: -8, budget: -8, security: 0 },
            wrongReason: '換任務開新對話能防止跨專案串味與視窗膨脹。'
          },
          {
            id: 'c-force-guess',
            title: '規定「不准回答不知道，一定要猜一個最接近的答案」',
            tag: '迷思',
            detail: '強迫模型在沒資料時也要給結論',
            wrongDelta: { sla: -14, budget: -4, security: 0 },
            wrongReason: '強迫回答是製造嚴重商業幻覺的頭號元兇。'
          },
          {
            id: 'c-one-thread',
            title: '全年所有工作都擠在同一個聊天視窗裡不換頁',
            tag: '迷思',
            detail: '以為聊越久 AI 越懂你',
            wrongDelta: { sla: -10, budget: -12, security: 0 },
            wrongReason: '過長歷史不只貴，還會讓半年前的過期決定干擾現在。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 防失憶與防幻覺工作流已建立：訊噪比提升、零無據數字'
        ],
        takeaway: '「講得很順但是錯」是 AI 最常見的坑。永遠給它乾淨桌面、要求對應原句、並大方允許它說「原文沒寫」。'
      },
      defense: {
        predictPrompt: '上線前預測：你要求 AI「每個數字都要附上原文引句」，但有時候它連引句本身都會稍微改字甚至編造。最可靠的最後檢查方式是什麼？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '對涉及金額、日期、條款的關鍵引句，實際回到原始文件用搜尋（Ctrl+F）核對一次是否存在',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '太棒了！凡涉及錢、合約與對外承諾，引用必須回原檔驗證；後面進入工程階段後，這件事就能交給自動化驗證腳本與工具幫你查。'
          },
          {
            id: 'b2',
            label: '再問同一個 AI 一次「你確定沒有編造嗎？」，它說沒有就放心了',
            correct: false,
            delta: { sla: -10, budget: -4, security: 0 },
            explanation: '直接問模型「你確定嗎」常常會引發盲目附和或反而把對的改成錯的，不能取代核對原始來源。'
          },
          {
            id: 'b3',
            label: '把字體調大一點 AI 就不會漏看重點',
            correct: false,
            delta: { sla: -8, budget: -4, security: 0 },
            explanation: '模型讀取的是文字 Token，不是畫面上字體大小。'
          }
        ],
        selfCheckPoints: [
          '有沒有先砍掉不相關專案的雜訊再送出？',
          '有沒有明確授權模型回答「資料未提供」？',
          '對關鍵數字與承諾，有沒有回原始來源核對？'
        ],
        deployLogs: [
          '[CANARY] 會議摘要試跑 20 份文件：關鍵決議遺漏 0 次、虛假數字 0 次'
        ],
        interview: {
          role: 'AI 產品導師（L0→L1 驗收關主）',
          question: '「為什麼我們說『換一個無關任務時，開新對話往往比在同一條超長對話裡繼續問更準又更省錢』？」',
          options: [
            {
              id: 'q1',
              label: '因為模型每一輪都會重讀整條對話紀錄：開新對話能清掉無關舊雜訊，既省下重複計費的 Token，又避免舊任務的規則干擾新任務。',
              correct: true,
              explanation: '完全抓到脈絡視窗的本質！這也是後面進入 Antigravity `/compact` 與活躍工作集控制的根基。'
            },
            {
              id: 'q2',
              label: '因為同一條對話講超過 10 句系統就會自動收十倍手續費。',
              correct: false,
              explanation: '不是固定倍數罰款，而是每輪都要把前面所有歷史 Token 重送一次，總量自然越滾越大。'
            },
            {
              id: 'q3',
              label: '開新對話其實沒差，只是畫面看起來比較乾淨。',
              correct: false,
              explanation: '差距非常大，它同時直接影響準確率、注意力品質與 Token 成本。'
            }
          ]
        }
      },
      blueprint: {
        title: '乾淨書桌與強制引據防幻覺法',
        pattern: '刪雜訊提純輸入 → 強制逐項附原文出處＋允許「資料未提供」→ 跨任務開新對話 → 關鍵數字回原檔驗證。',
        antiPattern: '把多場不相關紀錄整坨塞進一條永不重開的長對話，又禁止 AI 留白。',
        checklist: [
          '不把不同專案混在同一條對話裡',
          '金額與條款任務必加「沒寫就標註資料未提供」',
          '對外發出的關鍵數字一定要核對原始文件'
        ],
        references: [
          { label: 'Antigravity Docs — Context windows and tokens', url: 'https://antigravity.google/docs/learn/context-and-tokens/' }
        ]
      }
    },

    {
      id: 'OPS-003',
      sectorId: 'sector-0',
      order: 3,
      severity: 'P1',
      level: 'L1 入門',
      title: '看懂你的第一份結構化設定檔',
      subtitle: '零程式到讀懂設定的橋樑：用中文註解無痛看懂 YAML 與欄位契約',
      estimatedMinutes: 6,
      serviceTags: ['L1 銜接', 'YAML 入門', 'JSON Schema'],
      dimensions: ['codeReading', 'contextControl', 'costSecurity'],
      primer: {
        summary: '當你想讓 AI 不只是「陪你聊天」，而是能自動把結果寫進表單、ERP 或雲端服務時，就會開始遇到 YAML / JSON 設定檔。其實它一點都不可怕——就是「欄位名稱: 設定值」加上縮排分層，像一張整齊的表格！',
        terms: [
          { term: 'YAML', meaning: '人類好讀的設定檔格式，用「欄位: 值」和「縮排」表示階層（`#` 開頭是給人看的註解）。' },
          { term: '結構化輸出（Schema）', meaning: '規定 AI 必須照固定欄位吐資料（例如金額必為數字），下游程式才不會解析報錯。' },
          { term: '權限旗標（Boolean）', meaning: '開關型設定，`true` 代表開啟、`false` 代表關閉；一個開關設錯就可能出大事。' }
        ],
        tip: '這是你的第一份設定檔找碴！每一行都有中文註解，慢慢讀就能一眼抓出哪 2 個開關或欄位設錯了。'
      },
      brief: {
        alertTime: '13:30 UTC+8',
        environment: 'starisle-intake-bot（自動整理客戶詢價單）',
        symptom: '團隊把 AI 接進詢價表單，但系統一直報錯寫不進資料庫，而且還沒經過業務看過，AI 就自動把草稿直接寄信給客戶了！',
        businessImpact: '表單入庫失敗率 40%，且寄出 3 封尚未確認的報價草稿。',
        initialLogs: [
          '[PARSER] 無法寫入表單：收到一段自由散文，而非預期 JSON 欄位',
          '[MAILER] 已自動寄出報價信給 buyer@demo-client.example（未經人工審核）',
          '[HINT] 請檢查自動化設定檔 intake-workflow.yaml'
        ]
      },
      triage: {
        prompt: '搭配中文註解閱讀下方 8 行 YAML 設定檔，點選「造成無法入庫」與「未審就自動寄信」的 2 行，並選正確修法。',
        fileName: 'config/intake-workflow.yaml',
        language: 'yaml',
        lines: [
          'workflow_name: "詢價單整理小幫手"   # 工作流名稱',
          'model_tier: "standard"              # 使用的模型等級',
          'output_format: "free_text"          # 輸出格式：自由散文（而非固定 JSON 欄位）',
          'required_fields:',
          '  - "customer_name"                 # 必填：客戶名稱',
          '  - "requested_qty"                 # 必填：詢價數量',
          'auto_send_email_to_customer: true   # 整理完直接自動寄信給外部客戶（不需審核）',
          'save_draft_to_sheet: true           # 將整理結果存入內部草稿表單'
        ],
        buggyLines: [3, 7],
        lineHints: {
          3: '下游表單程式需要固定欄位，設成 free_text 自由散文會讓程式無法解析',
          7: '把自動寄信給外部客戶設成 true，跳過了人工確認關卡'
        },
        options: [
          {
            id: 'a',
            label: '把 `model_tier` 換成最貴的模型，第 3 行與第 7 行保持不動',
            correct: false,
            delta: { sla: -10, budget: -10, security: -8 },
            logOutput: ['[SIM] 模型變貴了，但設定檔仍要求輸出 free_text 且繼續未審自動寄信！'],
            explanation: '設定檔的開關直接決定程式行為；開關沒改，換模型也沒用。'
          },
          {
            id: 'b',
            label: '將 `output_format` 改為 `json_schema`（搭配驗證重試），並把 `auto_send_email_to_customer` 改為 `false`，先存內部草稿待業務確認後再寄出',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            logOutput: ['[SIM] JSON Schema 解析成功率 100%；所有對外報價信皆停在內部草稿區等待確認！'],
            explanation: '太棒了！你剛剛已經親手讀懂一份真實設定檔、抓出格式契約與對外安全開關兩大問題——正式具備進入進階戰區的能力！'
          },
          {
            id: 'c',
            label: '把 `required_fields` 全部刪掉，這樣就永遠不會因為缺欄位報錯',
            correct: false,
            delta: { sla: -12, budget: -4, security: -6 },
            logOutput: ['[SIM] 空白訂單全部被塞進資料庫，業務完全不知道誰來詢價！'],
            explanation: '刪掉必填檢查只會讓髒資料長驅直入，不會讓系統變正確。'
          }
        ],
        linePenalty: { sla: -8, budget: -4, security: -6 },
        successLogs: [
          '[OK] 輸出契約已鎖定為 json_schema，表單入庫 100% 正常',
          '[OK] auto_send_email_to_customer=false，對外信件一律經人工放行'
        ],
        lineBreakdown: '第 3 行 `output_format: "free_text"` 讓模型吐出無固定結構的散文，程式無法穩定寫入表單；第 7 行 `auto_send_email_to_customer: true` 讓 AI 繞過人直接對外發信。其實看懂設定檔的核心，就是先抓「資料格式契約」與「對外/寫入權限開關」。'
      },
      guardrails: {
        prompt: '當 AI 開始「接進真實工作流」時，請幫它組裝 3 道基本工程防線。',
        slots: [
          { id: 'slot-1', label: '資料格式防線', acceptCardId: 'c-schema' },
          { id: 'slot-2', label: '資料驗證防線', acceptCardId: 'c-validate' },
          { id: 'slot-3', label: '對外動作防線', acceptCardId: 'c-draft' }
        ],
        cards: [
          {
            id: 'c-schema',
            title: '強制結構化 JSON Schema 輸出',
            tag: 'Format',
            detail: '固定欄位名稱與型別（數量為整數、日期為 YYYY-MM-DD）',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: '結構化輸出規定負責鎖定第一道資料格式。'
          },
          {
            id: 'c-validate',
            title: '程式層欄位驗證＋缺漏欄位標註待補',
            tag: 'Validation',
            detail: '寫入前先用程式檢查必填欄位與數值合理性',
            wrongDelta: { sla: -8, budget: -4, security: 0 },
            wrongReason: 'AI 吐出 JSON 後仍須由確定性程式做型別與必填驗證。'
          },
          {
            id: 'c-draft',
            title: '對外寄信／下單一律先存草稿，由人按送出',
            tag: 'Human Gate',
            detail: '把「AI 整理草稿」與「對外生效動作」切開',
            wrongDelta: { sla: -4, budget: 0, security: -12 },
            wrongReason: '凡涉及外部客戶與金流動作，必須在最後保留人工確認。'
          },
          {
            id: 'c-free-auto',
            title: '讓 AI 寫自由文章並直接寄給客戶省時間',
            tag: 'Anti-pattern',
            detail: '不驗證格式、不看草稿直接發送',
            wrongDelta: { sla: -10, budget: -4, security: -16 },
            wrongReason: '一次錯誤報價或幻覺就會直接傷害公司商譽與帳務。'
          },
          {
            id: 'c-no-log',
            title: '關閉執行紀錄以免檔案太佔空間',
            tag: 'Anti-pattern',
            detail: '不保留 AI 處理過程的紀錄',
            wrongDelta: { sla: -10, budget: 0, security: -8 },
            wrongReason: '沒有紀錄就無法在出錯時回頭追查是哪一封信或哪一步壞掉。'
          }
        ],
        successLogs: [
          '[GUARDRAILS] 恭喜完成 S0 啟航訓練營！你已準備好進入進階代理工程與雲端架構戰區。'
        ],
        takeaway: '從「聊天用 AI」跨到「做系統用 AI」，差別就在三件事：結構化契約（Schema）、程式層驗證、對外動作留人工關卡。'
      },
      defense: {
        predictPrompt: '上線前預測：我們已經把輸出改成 `json_schema` 且關閉自動寄信。如果客戶寄來的詢價信根本沒寫「數量」，系統最健康的行為應該是？',
        minReasonLength: 12,
        boundaryOptions: [
          {
            id: 'b1',
            label: '將 `requested_qty` 標記為 `null` 並把這筆單放進「缺欄位待業務補問」清單，絕不讓 AI 自己猜一個數字填入',
            correct: true,
            delta: { sla: 0, budget: 0, security: 0 },
            explanation: '完美！結構化 Schema 也要明確定義「缺資料時填 null」，否則模型為了滿足必填數字就會自己亂填 1 或 100。'
          },
          {
            id: 'b2',
            label: '讓 AI 自動幫客戶填數量 100 筆，等客戶收到報價自己更正',
            correct: false,
            delta: { sla: -10, budget: -4, security: -6 },
            explanation: '讓 AI 猜測業務數字會製造嚴重報價錯誤。'
          },
          {
            id: 'b3',
            label: '直接把整封客戶詢價信靜默刪掉當作沒收到',
            correct: false,
            delta: { sla: -14, budget: 0, security: 0 },
            explanation: '靜默丟棄商機信件會直接造成業務損失，應轉入待補件佇列。'
          }
        ],
        selfCheckPoints: [
          '看設定檔時，第一眼會先找「輸出格式」與「自動寫入/對外開關」嗎？',
          'Schema 設計有沒有允許資訊不足時回傳 `null`（避免逼出猜測值）？',
          '對外寄信或改資料庫前，有沒有人機確認關卡？'
        ],
        deployLogs: [
          '[CANARY] 詢價單小幫手上線：100 封測試信件 JSON 解析 100%、缺件正確標記 null、零誤寄！'
        ],
        interview: {
          role: 'AI 系統教練（S0 結業驗收）',
          question: '「恭喜來到 S0 最後一題！如果有人說『我不會寫程式，所以我看設定檔或 AI 產出的東西完全沒辦法幫忙把關』，你的看法是？」',
          options: [
            {
              id: 'q1',
              label: '即使從零開始，只要抓住「資料來源對不對、格式契約穩不穩、對外／寫入權限開關有沒有鎖好」這三個檢查點，就能擋掉 8 成以上最致命的線上事故。',
              correct: true,
              explanation: 'S0 啟航訓練營全數通關！接下來進入 S1～S4，每關依然附有白話名詞速讀卡，陪你一路打到 L4 雲端架構師！'
            },
            {
              id: 'q2',
              label: '沒錯，在學完三年資工之前完全不需要看任何設定檔。',
              correct: false,
              explanation: '你剛剛就已經親手抓出 YAML 的兩個真實地雷了，把關能力是能一步步練出來的！'
            },
            {
              id: 'q3',
              label: '只要把所有設定檔都設成 `true` 打開最強功能就好。',
              correct: false,
              explanation: '盲目全開權限開關正是許多線上外洩與誤操作事故的開端。'
            }
          ]
        }
      },
      blueprint: {
        title: '從聊天到工作流：Schema 與草稿安全閘門',
        pattern: 'YAML/JSON 契約設定 → 強制結構化輸出（允許 null）→ 確定性驗證 → 對外動作停在草稿由人放行。',
        antiPattern: '輸出自由散文硬塞表單，並開啟未審自動對外寄信。',
        checklist: [
          '串接系統一律改用結構化 JSON Schema，不用自由文字',
          'Schema 明確允許缺漏欄位回傳 `null` 並導向待補件清單',
          '對外寄信、退款、刪除等開關預設一律 `false`'
        ],
        references: [
          { label: 'Antigravity Docs — Learn overview', url: 'https://antigravity.google/docs/learn/' },
          { label: 'Google Cloud Learn — Get Started', url: 'https://cloud.google.com/learn' }
        ]
      }
    }
  ];
});
