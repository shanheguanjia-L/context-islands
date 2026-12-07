(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.v3JaAi = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    modules: {
      'AI-001': {
        trackName: '進化 0｜機械学習・ディープラーニングから Transformer へ',
        level: 'AI 基礎',
        title: 'ML → DL → Transformer：大規模言語モデルはどのように「知性」を生み出しているのか？',
        subtitle: '数式の導出なしで、Token・Attention（注意機構）・ハルシネーションの根本原因を 3 分で理解する',
        firstPrinciple: '従来のプログラムは「人間がルールを書く」方式、機械学習は「データから機械自身がルールを見つける」方式。そして Transformer ベースの大規模モデル（LLM）は、Attention 機構で文章全体の関連性を同時に参照し、「次に最も自然な Token」を高精度に予測する仕組みです。',
        analogy: '「He walked to the bank and sat by the river to fish（彼は bank へ歩いていき、川辺に座って釣りをした）」と読むと、人間の脳は瞬時に「bank」と「川辺（river）」を結びつけ、これが銀行ではなく「川岸」を指していると判断します——Transformer の Self-Attention が行っているのも、まさにこの「文脈に応じて単語同士の関連性を動的に捉える」処理です。',
        coreQuestions: [
          'ML（機械学習）→ DL（多層ニューラルネットワークによる特徴量の自動学習）→ LLM（数千億パラメータの Transformer＋膨大なテキストによる事前学習＋アライメント調整）。',
          'なぜハルシネーション（幻覚）が起きるのか？本質は「確率的な続き予測マシン」であるため、コンテキストに事実の根拠がなくても「それらしく聞こえる言葉」を流暢に繋げてしまうからです。',
          '2025–2026 年の最新トレンド：推論モデル（Reasoning / Test-time Compute）は回答前に内部で複数ステップの思考を行うことで、複雑な問題分解の精度を飛躍的に高めています。'
        ],
        drill: {
          prompt: '【第一原理ドリル】社内の経費精算ルールについて質問したとき、最新・最強クラスの推論モデル（Gemini 4 / Claude / GPT の最新世代など）にアップグレードしても、なお「自信満々に誤答する」ことがあるのはなぜでしょうか？',
          reflectionPrompt: 'LLM の本質が「コンテキストをもとに次の Token を確率的に推論する仕組み」だと理解した今、今後 AI に質問するとき最も変えたい習慣は何ですか？',
          options: {
            a: {
              label: 'モデルのパラメータ数がまだ足りないから。次世代になれば自社の社内規定も自動で知ってくれるはず',
              explanation: 'どれほど強力なモデルでも、公開されていない社内の非公開ドキュメントを勝手に読むことはできません。モデルの能力が高くても「何の情報を見せたか」に制約されます。'
            },
            b: {
              label: 'モデルは学習データと現在のコンテキスト内にあるテキストから確率的に推論するしかなく、コンテキストに渡されていない社内固有の事実は知り得ないから',
              explanation: '核心を突いています！これこそが、Prompt Engineering から Context Engineering、RAG、そして MCP へとエコシステムが進化してきた根本的な理由です。'
            },
            c: {
              label: '冒頭で「あなたはとても優秀な AI です」と褒めなかったから',
              explanation: '感情的なフレーズで事実コンテキストの不足を補うことはできません。'
            }
          }
        },
        blueprint: {
          takeaway: 'モデルが担うのは「推論力と言語処理能力」。「事実と制約境界」は、人間側が Context・ツール・検証によって補完する必要がある。',
          pitfall: '参照資料やチェック機構を渡さないまま、LLM を「世界中の最新事実がすべて入ったデータベース」のように扱ってしまうこと。'
        },
        openResources: [
          { label: 'Andrej Karpathy：Deep Dive into LLMs（必聴の超わかりやすい LLM 講義）', url: 'https://www.youtube.com/watch?v=7xTGNNLPyMI', source: 'Karpathy' },
          { label: '3Blue1Brown：Transformers の視覚的解説', url: 'https://www.3blue1brown.com/lessons/gpt', source: '3Blue1Brown' },
          { label: 'Transformer Explainer（ブラウザ上で動くリアルタイム可視化モデル）', url: 'https://poloclub.github.io/transformer-explainer/', source: 'Georgia Tech' }
        ]
      },

      'AI-002': {
        trackName: '進化 1｜Prompt Engineering（プロンプトエンジニアリング）',
        level: 'AI 実践 L1',
        title: 'Prompt Engineering の本質：呪文を暗記するのではなく「仕様と受け入れ基準」を明文化する',
        subtitle: '何十ものテンプレートを覚える必要はありません。分解できない 4 つの基本要素だけ押さえれば一生使えます',
        firstPrinciple: '良いプロンプトとは華麗な「呪文」ではなく、曖昧さを削ぎ落とす「タスク仕様書」です。1. 背景となる事実 2. 具体的なゴール 3. 出力形式・具体例 4. 禁止事項と逃げ道（不明時の振る舞い）の 4 点を明確に伝えます。',
        analogy: '極めて優秀だが今日が入社初日のインターンに仕事を頼む場面を想像してください。「いい感じにレポートまとめて」だけでは当て推量するしかありませんが、「過去のサンプル＋解決したい課題＋やってはいけないこと」を渡せば、一発で 90 点の成果物を出してくれます。',
        coreQuestions: [
          '最新の高性能モデルでは「深呼吸して」「あなたは経験 30 年の達人です」といった空虚なロール設定はほぼ不要になり、「明確な構造」と「具体例（Few-shot）」が鍵になっています。',
          '逆質問テクニック：長いプロンプトを書くのが面倒なときは、「出力する前に、結果を左右する重要な確認質問を 3 つ先に聞いてください」と AI に仕様補完を任せましょう。',
          'AI に逃げ道を用意する：「情報が足りない場合は推測せず、分からないと明記して不足項目を列挙すること」と指示するだけで、でっち上げを大幅に減らせます。'
        ],
        drill: {
          prompt: '【第一原理ドリル】長いプロンプトを自分で書くのは手間だけれど、「自分の予算と体力にぴったり合う 5 日間の日本自由旅行プラン」を AI に作らせたいとき、最もレバレッジの高い「賢い手抜き」はどれでしょうか？',
          reflectionPrompt: '今週の生活や仕事の中で、「先に 3 つ質問してから進めて」と AI に投げられそうなタスクを 1 つ書いてみましょう：',
          options: {
            a: {
              label: '「5 日間の日本旅行プランを作って」とだけ入力し、AI のセンスに丸投げする',
              explanation: '訪問都市・予算・同行者・移動ペースの制約が欠けているため、ありきたりな定番観光リストしか返ってきません。'
            },
            b: {
              label: '「東京に 5 日間行きます。予算は 15 万円、早起きは苦手です。日程を組む前に、ルート設計に影響する重要な質問を 3 つ先に聞いてください」と伝える',
              explanation: '抜群にスマートです！10 秒でコアな境界条件だけを渡し、細部のヒアリング作業を AI に主導させる高レバレッジな活用法です。'
            },
            c: {
              label: 'ネットで見つけた 2,000 文字の「最強トラベルマスター呪文」を一切編集せずコピペする',
              explanation: '冗長で中身のない呪文はノイズを増やすだけです。自分の現実的な制約条件が入っていなければ良いプランにはなりません。'
            }
          }
        },
        blueprint: {
          takeaway: 'プロンプトの呪文暗記はやめよう。「コアな境界条件＋具体例＋AI からの逆質問」で省力化と高精度を両立できる。',
          pitfall: '何百個ものプロンプトテンプレートを集めることに時間を費やし、肝心の「自分にとっての合格基準」を一度も定義していないこと。'
        },
        openResources: [
          { label: 'Anthropic Prompt Engineering ガイド', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', source: 'Anthropic' },
          { label: 'Google Gemini Prompting Strategies', url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies', source: 'Google' },
          { label: 'Google Antigravity Learn：Prompting', url: 'https://antigravity.google/docs/learn/prompting/', source: 'Antigravity' }
        ]
      },

      'AI-003': {
        trackName: '進化 2｜Context Engineering（コンテキストエンジニアリング）',
        level: 'AI 実践 L2',
        title: 'Context Engineering：なぜ「どう聞くか」より「AI に何を見せるか」のほうが重要なのか？',
        subtitle: '単発のチャットから「高い S/N 比を持つ作業机を動的に組み立てる設計」への進化',
        firstPrinciple: 'モデルのコンテキストウィンドウ（注意を向けられる容量）は有限かつ希少な資源です。無関係なノイズを詰め込むほど、重要なルールに対するモデルの注意力は希薄化します（Context Rot / Lost in the Middle）。',
        analogy: 'たとえ幅 10 メートルの巨大な作業机があっても、3 か月前の領収書や不要なメモと今日の契約書がごちゃ混ぜに積まれていれば条文を見落とします。「今この瞬間に本当に必要な 3 枚だけ」を机に揃えることこそが Context Engineering です。',
        coreQuestions: [
          'Context の 4 大オペレーション：外部記憶への書き出し（Write）、厳選した検索・抽出（Select / RAG）、定期的な要約・圧縮（Compress）、別タスクごとのウィンドウ分離（Isolate）。',
          '長くチャットするうちに AI が急にポンコツになったと感じたら？同じスレッドで言い争うのではなく、確定事項を 10 行に要約してクリーンな新規スレッドへ貼り直しましょう。',
          '構造化された記憶ファイル（`CLAUDE.md` / `GEMINI.md` / プロジェクト仕様書など）を用意しておけば、毎回の作業開始時に前提を一から説明し直す手間が省けます。'
        ],
        drill: {
          prompt: '【第一原理ドリル】同じチャットウィンドウで AI と 80 往復もバグ修正を続けていたところ、最初に決めたルールを忘れ始め、以前ミスした実装へ何度も巻き戻すようになりました。最も根本的な対処法はどれでしょうか？',
          reflectionPrompt: '普段 AI を使っていて「会話が長くなるほど精度が落ちた」と感じた経験はありますか？次からはどのタイミングで新しいスレッドに切り替えますか？',
          options: {
            a: {
              label: '同じスレッドのまま強い口調で「ここは触るなと言っただろ！」と叱り続ける',
              explanation: '過去の誤った試行錯誤と膨大な会話ログがそのままウィンドウを占有し続けるため、モデルへのノイズ干渉は解消されません。'
            },
            b: {
              label: '現時点で確定したルールと最新状態を簡潔なサマリーにまとめ、新しいクリーンなスレッドを開く（または `/compact` で圧縮する）',
              explanation: '大正解です！過去のノイズを一掃し、S/N 比の高い状態スナップショットだけを残せば、モデルの推論精度は一気に回復します。'
            },
            c: {
              label: 'プロジェクト内の 500 ファイルすべてを 1 メッセージに貼り付けて送り直す',
              explanation: '無関係なファイルを大量投入すると、深刻なコンテキスト希薄化とトークンコストの急増を招きます。'
            }
          }
        },
        blueprint: {
          takeaway: 'S/N 比の高い小さなコンテキスト ＞ ノイズまみれの巨大なウィンドウ。「要約・分離・外部記憶ファイル」を使いこなそう。',
          pitfall: '雑談・失敗ログ・無関係な資料を 1 つの長大なスレッドに溜め込み、自らモデルを記憶喪失の泥沼に沈めてしまうこと。'
        },
        openResources: [
          { label: 'Anthropic：Effective Context Engineering for AI Agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', source: 'Anthropic' },
          { label: 'Google Antigravity Learn：Context & Tokens', url: 'https://antigravity.google/docs/learn/context-and-tokens/', source: 'Antigravity' }
        ]
      },

      'AI-004': {
        trackName: '進化 3｜Harness Engineering（ハーネス＆検証エンジニアリング）',
        level: 'AI エンジニアリング L3',
        title: 'Harness Engineering：運任せの祈りから脱却し、「自動検証ループ」で AI を飼い慣らす',
        subtitle: 'なぜ同じモデルでも、優れた Harness（テスト・サンドボックス・チェッカー）で包むだけで成功率が倍増するのか？',
        firstPrinciple: 'AI の単発生成は確率的であり、一定の確率で必ずミスが起きます。Harness の本質は、モデルの外側に「決定論的な自動検収システム（テスト、型チェック、サンドボックス、リトライ上限）」を張り巡らせ、確率的な出力を信頼できる品質へ収束させることにあります。',
        analogy: '馬につける手綱やコースのガードレール（Harness）と同じです。馬が絶対にコース中央から外れないことを祈る必要はありません。ガードレールとフィードバック機構があれば、少しでも逸れた瞬間に自動で軌道修正できます。',
        coreQuestions: [
          'Harness を構成する要素：タスク分解ループ、サンドボックスによる権限境界、自動テストによる検証（Verification）、失敗時のフィードバック返却、停止条件（Max Retries）。',
          'このプロジェクトの自動更新パイプラインも好例です。AI が新コンテンツを生成しても、`node --test` のスキーマ検証をすべて通過しない限り自動公開をブロックします——これこそが実践的な Harness です。',
          '検証のない AI 出力は「正しそうに見える下書き」にすぎません。自動検証ループを備えて初めて、納品可能なエンジニアリングシステムになります。'
        ],
        drill: {
          prompt: '【第一原理ドリル】オープンソース学習サイトを AI に毎週全自動で更新させたいのですが、毎回人間が手動レビューしてマージする手間は省きたいと考えています。最も重要な安全設計はどれでしょうか？',
          reflectionPrompt: '普段 AI に任せている作業（メール作成、集計、コード生成など）に対して、どんなシンプルな「自動チェックまたはクイック検収基準」を追加できそうですか？',
          options: {
            a: {
              label: 'プロンプトに「絶対に間違えないでください、必ず完璧に書いてください」と 10 回書く',
              explanation: '言葉によるお願いには強制力がなく、モデルの欠落フィールドやリンク切れを確実に防ぐことはできません。'
            },
            b: {
              label: '自動テストゲート（形式検証・重複排除・XSS 対策・空値チェック）を構築し、全通過時のみ自動 commit、1 件でも落ちたら即ブロックして中断する',
              explanation: 'まさに Harness Engineering の真髄です！決定論的なコードテストで品質のボトムラインを守ることで、初めて自動化に権限を委譲できます。'
            },
            c: {
              label: '一番高価なモデルを使えばテストは一切不要になる',
              explanation: 'どれほど高性能なモデルでもエラー率はゼロにはなりません。自動化システムにはコードレベルのガードレールが必須です。'
            }
          }
        },
        blueprint: {
          takeaway: 'モデルが上限を決め、Harness が下限と信頼性を決める。ルールを「口頭の注意書き」から「自動チェックゲート」へ昇格させよう。',
          pitfall: 'より賢い新モデルへ乗り換えることばかり追いかけ、AI に実行可能な検証フィードバックを一切与えず、毎回人間が尻拭いをしてしまうこと。'
        },
        openResources: [
          { label: 'Anthropic：Building Effective Agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', source: 'Anthropic' },
          { label: 'Google Antigravity：Verification & Guardrails', url: 'https://antigravity.google/docs/learn/verification-and-guardrails/', source: 'Antigravity' },
          { label: 'OpenAI：Harness engineering: leveraging Codex in an agent-first world（2026-02-11）', url: 'https://openai.com/index/harness-engineering/', source: 'OpenAI' }
        ]
      },

      'AI-005': {
        trackName: '進化 4｜MCP（Model Context Protocol）',
        level: 'AI エンジニアリング L3',
        title: 'MCP とは何か？AI 世界の「USB-C 万能コネクタ」',
        subtitle: 'ツールごとに連携用のグルーコードを書き直す時代は終わり。あらゆる AI をカレンダー・DB・GitHub へ安全に接続する',
        firstPrinciple: 'M 個の AI モデルを N 個の外部ツールに繋ぐ場合、従来は M × N 通りの個別実装が必要でした。MCP は共通プロトコルを定義することで複雑さを M + N へ引き下げます。ツールを一度実装すれば、MCP 対応のあらゆる AI に挿すだけで使えるようになります。',
        analogy: 'かつては端末ごとに専用充電ケーブルが必要でした（M × N の悪夢）。今では USB-C（MCP）に統一され、ノート PC でもスマホでもイヤホンでも挿せばすぐ給電・データ転送ができるのと同じです。',
        coreQuestions: [
          'MCP の 3 大プリミティブ：Tools（AI にアクションを実行させる）、Resources（外部データを読み取り専用で参照させる）、Prompts（定型ワークフローのテンプレート）。',
          'セキュリティの鉄則：接続する MCP ツールが増えるほど攻撃面（Attack Surface）も広がります。必ず「最小権限の原則（まず Read-Only、書き込み・削除は人間承認またはサンドボックス隔離）」を守りましょう。',
          'MCP はエンジニアだけのものではありません。Google カレンダー、Notion、Gmail、ローカルフォルダに繋ぐだけで、日常業務を AI が直接サポートしてくれます。'
        ],
        drill: {
          prompt: '【第一原理ドリル】自社データベースへアクセスできる MCP Server をセットアップし、AI に毎週の売上トレンドを分析させたいと考えています。最も安全な権限設定はどれでしょうか？',
          reflectionPrompt: '自分の AI に「USB-C ツール（MCP）」を 2 つ挿せるとしたら、まずどの生活アプリや業務ツールを接続してみたいですか？',
          options: {
            a: {
              label: '権限エラーが出ないよう、最初から管理者（Admin）アカウントを渡しておく',
              explanation: 'プロンプトインジェクションやモデルの誤判断で DELETE / DROP が実行された瞬間、データベース全体が吹き飛ぶ危険があります！'
            },
            b: {
              label: '読み取り専用（Read-Only）権限と取得件数上限だけを許可し、書き込みや削除操作は一切禁止する',
              explanation: '完璧です！分析タスクに書き込み権限は不要です。「AI がうっかりしないこと」に賭けるのではなく、プロトコルと権限層でリスクを物理的に封じ込めましょう。'
            },
            c: {
              label: 'DB のアカウントとパスワードを通常のチャット文面に直接書いて AI に接続させる',
              explanation: 'シークレット認証情報は環境変数やシークレットマネージャー経由で MCP Server に注入すべきであり、会話コンテキストに露出させてはいけません。'
            }
          }
        },
        blueprint: {
          takeaway: 'MCP はツール連携を USB-C のように標準化する。能力を解放するときほど、まず最小権限でロックをかけること。',
          pitfall: '勢いで 20 個もの MCP Server を一気に有効化し、ツール定義だけでコンテキスト（トークン）を圧迫したうえに誤操作リスクまで増大させてしまうこと。'
        },
        openResources: [
          { label: 'Model Context Protocol 公式仕様＆ドキュメント', url: 'https://modelcontextprotocol.io/introduction', source: 'MCP Official' },
          { label: 'MCP 公式リファレンス Servers（GitHub）', url: 'https://github.com/modelcontextprotocol/servers', source: 'GitHub' }
        ]
      },

      'AI-006': {
        trackName: '進化 5｜Skills & Workflows（スキルパッケージ化＆ワークフロー）',
        level: 'AI 実践 L3',
        title: 'Skills（スキルモジュール）：「毎回説明し直すノウハウ」を AI の外付けメモリーカード化する',
        subtitle: '使い捨ての単発チャットから「蓄積でき、共有でき、オンデマンドで読み込める」複利資産へ',
        firstPrinciple: 'Skill とは「必要になったときだけ読み込まれる構造化 SOP＋スクリプト＋チェックリスト」です。普段はコンテキストを消費せず、該当タスクに遭遇したときだけ自動ロードされるため、個人のノウハウがコードのように複利で積み上がります。',
        analogy: 'MCP が AI に渡す「調理器具（フライパンや包丁）」だとすれば、Skill は「秘伝のレシピと品質管理手順（予熱のタイミング、焼き加減の目安、仕上げ前の味見）」です。両方が揃って初めて安定した料理を出せます。',
        coreQuestions: [
          'なぜ全 SOP をシステムプロンプトに詰め込んではいけないのか？コンテキストがパンクするからです。Skill は「段階的開示（Progressive Disclosure）」を採用し、見出しから必要と判断したときだけ本文を展開します。',
          '良い Skill に含める要素：発火条件（いつ使うか）、標準手順、踏んではいけない地雷、完了・検収基準、そして再利用可能なスクリプト。',
          '複利効果：面倒な作業を一度解決したら、その手順を AI に Skill として保存させましょう。次回からはたった一言で再現できるようになります。'
        ],
        drill: {
          prompt: '【第一原理ドリル】毎月 AI に領収書の整理と家計簿入力を頼んでいますが、毎回「カラム形式・費目分類ルール・為替換算方法」を最初から打ち直しています。最も複利思考に沿った改善策はどれでしょうか？',
          reflectionPrompt: '毎月 3 回以上繰り返している定型作業を 1 つ挙げ、それを Skill 化したらどれくらいの時間が浮くかイメージしてみましょう：',
          options: {
            a: {
              label: '毎回新しいチャットを開き、記憶を頼りに長い指示文を打ち直す',
              explanation: '毎回ゼロから労力がかかる線形作業であり、複利が効きません。条件を 1 つ伝え忘れるだけで出力品質もブレます。'
            },
            b: {
              label: '分類ルール・出力形式・チェック手順を AI に整理させて固定の Skill（`SKILL.md`）として保存し、次回からは領収書を渡すだけで自動実行させる',
              explanation: 'まさに複利スノーボールの体現です！「一度きりの会話の労力」を「何度でも呼び出せる構造化資産」へ定着させましょう。'
            },
            c: {
              label: '家計簿ルール・開発ルール・旅行計画ルールをすべて 1 つの 50 ページ文書に詰め込み、毎回丸ごと貼り付ける',
              explanation: '無関係な領域のルールを混ぜるとコンテキストがひどく汚染されます。領域ごとに独立した Skill に分割するのが定石です。'
            }
          }
        },
        blueprint: {
          takeaway: 'MCP は道具を与え、Skill は方法論を与える。課題解決のたびにノウハウを Skill 化することが、最も現実的な個人知識の複利運用。',
          pitfall: 'Skill をエッセイのように曖昧な文章で書いてしまい、明確な発火条件も完了基準も定義していないこと。'
        },
        openResources: [
          { label: 'Anthropic：Agent Skills オープンソース仕様＆実装例', url: 'https://github.com/anthropics/skills', source: 'GitHub' },
          { label: 'Anthropic Engineering Blog（最新の Agent 実践記事）', url: 'https://www.anthropic.com/engineering', source: 'Anthropic' }
        ]
      },

      'AI-007': {
        trackName: '進化 6｜AI Agents・最先端モデルと日常への社会実装',
        level: 'AI 実践 L4',
        title: 'AI Agent と実生活への実装：「聞いたら答える」から「自ら計画・実行・検証・報告する」へ',
        subtitle: 'Gemini 4 / Claude / GPT 最新世代の能力を組み合わせ、AI を本当に頼れるデジタル相棒にする',
        firstPrinciple: 'AI Agent ＝ 強力な推論モデル（頭脳）＋ Context（記憶）＋ MCP（手足）＋ Skill（経験知）＋ Harness（ガードレール検証）で構成される自律ループ（Observe → Plan → Act → Verify）です。',
        analogy: '従来のチャットボットが「口頭で助言するだけのコンサルタント」なら、AI Agent は「自分で資料を調べ、ツールを操作し、仕上げにセルフチェックまで済ませてから提出してくれるプロジェクトアシスタント」です。',
        coreQuestions: [
          'シンプルな Workflow と自律 Agent の使い分け：手順が固定されているなら Workflow（安定かつ低コスト）、探索経路が状況次第で変わる場合だけ Agent ループを使うのが鉄則です。',
          '最先端モデル（Gemini 4・Claude 最新世代・GPT 最新世代）が進化するほど、人間に求められる力は「構文暗記」ではなく「ゴール定義・リスクの見極め・自動検証の設計」へシフトします。',
          '日常導入の 3 原則：小さなペインから始める（請求書整理・学習スケジュール・長文要約）→ まず Read-Only の安全圏で試運転 → 安定稼働を確認してから定期スケジュールで全自動化。'
        ],
        drill: {
          prompt: '【第一原理ドリル】「毎週オープンソース AI の最新動向を収集し、学習サイトを自動更新する」Agent スケジュールシステムを設計します。長期的に安定稼働させ、事故を防ぐアーキテクチャはどれでしょうか？',
          reflectionPrompt: 'AI Agent に長期的に自動化させたい「生活や学習のちょっとした作業」を 1 つ書き、ミスしていないかどう確認するか考えてみましょう：',
          options: {
            a: {
              label: '単一のプロンプトだけでネット上からニュースを 100 件ランダムに拾わせ、サイトのソースコードを直接書き換えさせる',
              explanation: '情報ソースのホワイトリストも、固定データスキーマも、テストガードレールもないため、2 回も更新すればサイト全体が壊れてしまいます。'
            },
            b: {
              label: 'データ層とアプリコードを完全に分離し、厳選ソースリストのみを読み取って決まった JSON/JS スキーマで出力、全ユニットテスト通過時のみ自動デプロイする',
              explanation: 'まさにこの「コンテキスト諸島 3.0」を支えている実運用アーキテクチャです！AI の創造性を安全なデータ層とテストゲートの内側に閉じ込めています。'
            },
            c: {
              label: '更新のたびに 50 通の通知を飛ばし、人間が毎回 1 行ずつ手修正して手動マージする',
              explanation: '摩擦が大きすぎる運用はすぐに人間側が疲弊して続かなくなり、全自動複利の本来の目的から外れてしまいます。'
            }
          }
        },
        blueprint: {
          takeaway: 'Agent 実装の方程式 ＝ 厳選ソース／ツール（MCP）＋ 明確な手順（Skill）＋ 自動検証（Harness）＋ 定期実行による複利化。',
          pitfall: 'まだ検証しきれていない自律 Agent を、取り消せない破壊的操作（送金・ファイル削除・一斉送信）に直接接続してしまうこと。'
        },
        openResources: [
          { label: 'Google DeepMind / Gemini 最新技術・開発者ドキュメント', url: 'https://ai.google.dev/gemini-api/docs', source: 'Google' },
          { label: 'Anthropic：Multi-Agent Research System アーキテクチャ解説', url: 'https://www.anthropic.com/engineering/multi-agent-research-system', source: 'Anthropic' },
          { label: 'GitHub：Awesome AI Agents オープンソースまとめ', url: 'https://github.com/e2b-dev/awesome-ai-agents', source: 'GitHub' }
        ]
      },

      'AI-008': {
        trackName: '進化 7｜ソフトウェアテストピラミッド × AI Eval 検収官',
        level: 'AI 評価 L3',
        title: '全コードを自力で書けなくても「検収官」になれる：テストピラミッドと AI Eval 評価入門',
        subtitle: '2026 年に最も価値のある越境スキル：AI のコードや回答が「気分ではなく本当に良くなった」とどう証明するか？',
        firstPrinciple: '従来のソフトウェアテストは「決定論的ロジック」（入力 X なら必ず出力 Y）を検証します。一方、AI 評価（Eval）は「確率的な品質」を検証します——20〜50 件の実ケースと明確な採点基準を用意し、プロンプト改定やモデル変更のたびに自動採点で比較する仕組みです。',
        analogy: 'レストランで新シェフや新レシピを試すとき、オーナーが一口食べて「まあ美味しい気がする」で決めてはいけません。看板メニュー 10 品のブラインド評価表（塩味・火入れ・提供時間）を用意し、変更のたびに同じ基準で採点して初めて劣化を防げます。',
        coreQuestions: [
          'ソフトウェアテストの 3 層ピラミッド：Unit Test（単一関数が正しいか）→ Integration Test（モジュール連携が正しいか）→ E2E Test（実際のブラウザ操作が最後まで通るか）。',
          'AI Eval の 3 本柱：1. ルールベース検証（JSON 形式や必須フィールド欠落チェック） 2. ゴールデンデータセット（過去に踏んだ厄介な実問題 10 件以上） 3. LLM-as-a-Judge（明確なルーブリックを渡し上位モデルに一次採点させる）。',
          'プログラミング未経験でも担える理由：「何が合格で、現場でどんな意地悪なエッジケースが起きるか」を定義するのは、構文暗記ではなくドメイン知識と常識だからです。'
        ],
        drill: {
          prompt: '【第一原理ドリル】自社で運用している AI カスタマーサポートボットについて、モデルを最新世代へ切り替え、システムプロンプトも刷新しました。この更新が「既存の正解ケースを壊さずに本当に改善された」ことを確認する方法はどれでしょうか？',
          reflectionPrompt: '「毎月の支出を整理してくれる AI ツール」を検収するとしたら、あなたが用意する最も意地悪なテストケース 3 パターンは何ですか？',
          options: {
            a: {
              label: '簡単な質問を 2 つだけ試し、文体が自然だったのでそのまま本番へ全面リリースする',
              explanation: '「なんとなく良さそう（Vibe Check）」は典型的な落とし穴です。従来は正しく処理できていた返金条件やセキュリティ境界を密かに壊すデグレード（リグレッション）を見逃します。'
            },
            b: {
              label: '過去に収集した 20 件のリアルな難問（ひっかけ質問を含む）を旧版・新版の両方で流し、採点表で合格率向上と重要レッドラインの違反ゼロを確認する',
              explanation: '満点の回答です！「固定のゴールデンテストセット＋絶対違反禁止ルール（レッドライン）検証」こそが AI Eval の核心であり、すべての改善を客観的なエビデンスに変えます。'
            },
            c: {
              label: '新しいモデル自身に「旧バージョンより賢くなりましたか？」と聞き、はいと答えたらリリースする',
              explanation: 'モデルは自社の業務ルールへの適合度を客観評価できません。必ず外部のテストデータと基準で検証する必要があります。'
            }
          }
        },
        blueprint: {
          takeaway: '主観的な手応えは裏切るが、固定テストセット（Eval）は嘘をつかない。AI 時代はコードを書かない立場でも「検収リストと境界テストデータ」を設計できるようになろう。',
          pitfall: 'プロンプトを調整するたびに直近の 1 問が直ったことだけを見て、過去ケースを再実行せず「A を直して B を壊す」を繰り返すこと。'
        },
        openResources: [
          { label: 'Anthropic：Demystifying Evals for AI Agents（2026-01-09 評価実践ガイド）', url: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents', source: 'Anthropic' },
          { label: 'OpenAI Evals オープンソース評価フレームワーク（GitHub）', url: 'https://github.com/openai/evals', source: 'GitHub' }
        ]
      },

      'AI-009': {
        trackName: '進化 8｜日常 10 分実践タスクパック（学びを現実へ）',
        era: '2026 実践',
        level: '日常実装',
        title: '学びを行動に変える最初の一歩：10 分の日常タスクを選び、今日 AI から本物の価値を引き出す',
        subtitle: '「記事を読んで分かった気」で終わらせない：3 択の超低ハードル実践ミッションで、知識を即座に生活の味方にする',
        firstPrinciple: '学習で最も怖いのはインプット過多による「分かったつもり（仮性理解）」です。学んだ Prompt・Context・Skill・検証の 4 つを「今日ちょっと面倒だと感じた日常の小事」に当てはめて初めて、脳に定着し継続的な改善が楽しくなります。',
        analogy: '水泳の解説動画を 100 本見ても泳げるようにはなりませんが、プールに入って 5 分バタ足して浮力を体感した瞬間、興味と自信が一気にひっくり返るのと同じです。',
        coreQuestions: [
          'ミッション A（情報整理）：支出メモ 3 件や乱雑な会議メモを AI に渡し、自分で定義した 4 カラムの表に整形させる。さらに「情報不足の項目は推測せず【要確認】と明記」という逃げ道ルールも添える。',
          'ミッション B（個人 Skill 化）：毎週のように AI へ頼んでいる定番作業を 1 つ選び、15 行の個人用標準手順カードにまとめさせてメモ帳に保存。次回からは貼るだけで再利用する。',
          'ミッション C（1 ページミニツール作成）：単一ファイルの `index.html`（例：水分補給タイマーや割り勘計算機）を AI に作らせ、ブラウザで開いて境界値 3 パターン（0、負数、極端に大きい数）を自分で入力して検収テストする！'
        ],
        drill: {
          prompt: '【実践チェック】初めて AI と一緒に日常ミニツール（例：割り勘計算機の Web ページ）を作ったとき、学びを最大化し、なおかつバグだらけの成果物を避けるために最も効果的な行動はどれでしょうか？',
          reflectionPrompt: '上のミッション A / B / C から、今日 10 分だけ試してみるタスクを 1 つ選び、あなたの具体的なテーマを書いてみましょう：',
          options: {
            a: {
              label: '画面デザインがきれいに見えたので、数字を一切入力せずそのまま完了にする',
              explanation: 'AI が生成した UI は見た目が立派でも、いざ使ってみると小数点処理やゼロ除算で即座に壊れるケースがよくあります。'
            },
            b: {
              label: '境界ケースを 3 つ（人数 0 人、小数点のある金額、割り切れない端数など）自分で試し、見つけた不具合を的確に伝えて AI に直させ、どの行をどう直したか噛み砕いて説明してもらう',
              explanation: '素晴らしい！「要件定義・境界テスト（Testing）・重要ロジックの読解」という 3 大コアスキルを同時に鍛えられる、最高にコスパの良い意図的練習です。'
            },
            c: {
              label: '大学 3 年分のコンピュータサイエンスを履修し終えるまで、AI にツールを作らせるのはまだ早いと先延ばしにする',
              explanation: 'まずは身近な不便を解決して小さな成功体験を得てから、気になった底層原理へ遡って深掘りするほうが、ずっと続く複利型の学習になります！'
            }
          }
        },
        blueprint: {
          takeaway: '新しい概念を学んだら 24 時間以内に 10 分の日常タスクへ適用＋境界テストを 3 つ実施。これで初めて血肉になる。',
          pitfall: '解説動画やオープンソース教材のブックマークばかり増やし、自分の生活のリアルな課題を 1 つも解決していない状態に留まること。'
        },
        openResources: [
          { label: 'Google AI Studio（ブラウザから無料で Gemini モデルを直接試せる実験場）', url: 'https://aistudio.google.com/', source: 'Google' },
          { label: 'Claude.ai（長文コンテキストと Artifacts インタラクティブツールを体験）', url: 'https://claude.ai/', source: 'Anthropic' }
        ]
      }
    }
  };
});
