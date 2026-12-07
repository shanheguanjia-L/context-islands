(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};
    root.CloudAgentOps.I18N_PACKS.jaS34 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return {
    'INC-301': {
      level: 'L3→L4',
      title: 'Cloud Run コールドスタート雪崩と請求額のダブル爆発',
      subtitle: '並列数を 1 かつ上限・最小常駐なしで設定し、ピーク時に 480 インスタンスが一気に起動して下流 DB を道連れにダウン',
      serviceTags: ['Cloud Run', 'gcloud CLI', 'Autoscaling'],
      primer: {
        summary: 'Cloud Run はトラフィックに応じてコンテナ数を自動スケールします。しかし 1 台あたり同時 1 リクエスト（`concurrency=1`）かつ上限なしに設定すると、アクセス集中時に数百台が一気に立ち上がり、請求額と下流データベースのコネクションプールを同時にパンクさせます。',
        terms: [
          { term: 'Cloud Run', meaning: 'GCP のサーバーレスなコンテナ実行基盤。リクエスト量に応じて自動的にスケールイン／スケールアウトします。' },
          { term: 'Concurrency（並列数）', meaning: '1 インスタンスが同時に処理できるリクエスト数。I/O 中心の API は高めに設定するとコスト削減とコールドスタート抑制に効果的です。' }
        ],
        tip: '`gcloud run deploy` の引数から、「1 リクエストごとに 1 台起動してしまう設定」と「インスタンス数の上限が事実上効いていない設定」の 2 行を探してください。'
      },
      brief: {
        alertTime: '12:03 UTC+8',
        environment: 'asia-east1 / starisle-quote-api (Cloud Run)',
        symptom: '昼のピークトラフィックが流入した直後、Cloud Run のインスタンス数が 40 秒足らずで 0 から 480 台へ急増。新規リクエストが毎回 7 秒のコールドスタート待ちになっただけでなく、バックエンドの PostgreSQL の 100 接続上限をすべて食い潰し、課金ダッシュボードも真っ赤に。',
        businessImpact: 'API の 503 エラー率が 62% に達し、下流データベースが新規接続を全面拒否。',
        initialLogs: [
          '[CLOUD-RUN] Active instances scaled 0 -> 480 in 38s (concurrency=1)',
          '[POSTGRES] FATAL: sorry, too many clients already (max_connections=100)',
          '[BILLING] Projected monthly Cloud Run spend jumped +420%'
        ]
      },
      triage: {
        prompt: '以下の `gcloud run deploy` コマンドを確認し、インスタンス急増とコネクションプール枯渇を引き起こした 2 行のパラメータを選択したうえで、正しいチューニング方針を選んでください。',
        fileName: 'deploy/cloud-run-deploy.sh',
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
        lineHints: {
          4: 'I/O バウンドな API に concurrency=1 を指定すると、同時リクエストが 1 件増えるたびに新しいコンテナが 1 台起動してしまう',
          6: 'max-instances=1000 は下流 DB の接続上限を大きく超えており、コストの天井も機能していない'
        },
        options: {
          a: {
            label: '`--memory` を `8Gi` に引き上げ、`--concurrency=1` のまま 1 台あたりのスペックを強化する',
            logOutput: ['[SIM] Still spawned 480 instances, now each costing 8x memory! Postgres still crashed.'],
            explanation: '原因は単一リクエストのメモリ不足ではなく、`concurrency=1` により I/O 待ちリクエストごとにインスタンスを占有し、下流への DB 接続数を爆発させている点にあります。'
          },
          b: {
            label: 'I/O 並列性能に合わせて `--concurrency` を引き上げ（40–80 など）、DB 接続上限から逆算して `--max-instances` を制限（15 など）、コア API に `--min-instances=1` を設定してコールドスタートを抑え、`--timeout` も妥当な値（60s 等）に収める',
            logOutput: ['[SIM] Instances stayed within 1..15; DB connections capped at 75/100; p95 latency 180ms.'],
            explanation: 'Cloud Run 設計の鉄則は「最大インスタンス数 × 1 インスタンスあたりの DB プール数 ≦ DB の安全接続上限」。適切な `concurrency` と組み合わせて高並列をさばき、コールドスタートと請求暴走を同時に防ぎます。'
          },
          c: {
            label: 'コールドスタートをゼロにするため、`--min-instances` を一気に `200` にして常時ウォーム状態にする',
            logOutput: ['[SIM] Idle burn rate skyrocketed 24/7; Postgres connections still exhausted immediately!'],
            explanation: '200 台常駐は 24 時間莫大なアイドル課金が発生するうえ、接続プールを制御しなければ即座に DB を潰してしまいます。'
          }
        },
        successLogs: [
          '[OK] concurrency=50, min-instances=1, max-instances=15, timeout=60s を適用済み',
          '[OK] 負荷試験 500 req/s：インスタンス数は 11 台で安定、Postgres 接続 55/100、503 エラーゼロ'
        ],
        lineBreakdown: '4 行目の `--concurrency=1` はノンブロッキング I/O の Web API で同時リクエストごとに新規コンテナのコールドスタートを引き起こします。6 行目の `--max-instances=1000` は下流 DB の接続上限もクラウド費用の天井も守れていません。'
      },
      guardrails: {
        prompt: 'Cloud Run 本番サービス向けに「性能 × 安定性 × コスト」の三位一体ガードレールを組み立ててください。',
        slots: {
          'slot-1': '容量と DB 接続の保護上限',
          'slot-2': 'ピーク負荷とコールドスタートの両立',
          'slot-3': '遅延リクエストの早期止血'
        },
        cards: {
          'c-max-cap': {
            title: '下流 DB 接続数から max-instances を逆算',
            tag: 'Capacity Math',
            detail: '`max_instances × pool_size < DB max_connections` を厳守する',
            wrongReason: 'max-instances は下流 DB と請求額の両方を守るハード上限の枠に配置します。'
          },
          'c-warm': {
            title: 'min-instances=1 + 適切な concurrency + Startup CPU Boost',
            tag: 'Latency',
            detail: '最小限の 1 台常駐で初動トラフィックを受け、スケール起動も高速化',
            wrongReason: '少数の常駐インスタンスと Startup CPU Boost の組み合わせがコールドスタート対策の要です。'
          },
          'c-timeout': {
            title: '短い Request Timeout + リクエスト単位の予算アラート',
            tag: 'Resilience',
            detail: 'API timeout を 30–60s に抑え、ゾンビリクエストによるスロット占有を防止',
            wrongReason: '適切なタイムアウト設定は、上流障害でワーカー全体が詰まるのを防ぐ止血策です。'
          },
          'c-unauth': {
            title: '`--allow-unauthenticated` を付けて内部管理 API を公開',
            tag: 'Anti-pattern',
            detail: 'IAM Invoker の設定手間を省く',
            wrongReason: '内部サービスを無認証で公開すると、即座にセキュリティ侵害と不正トラフィックの標的になります。'
          },
          'c-no-limit': {
            title: 'すべてのスケール上限を外してクラウドに無限自動拡張を任せる',
            tag: 'Anti-pattern',
            detail: 'サーバーレスなら絶対にパンクしないと信じる',
            wrongReason: '上限なしのオートスケールは、DDoS や無限ループのバグ時に一瞬で高額請求を発生させます。'
          }
        },
        successLogs: [
          '[GUARDRAILS] Cloud Run の容量上限・コールドスタート緩衝・Timeout ルールがすべて負荷試験を通過'
        ],
        takeaway: 'サーバーレスでもキャパシティ計算は必須です。「最大インスタンス数 × 接続プール」と「最悪ケースの 1 時間あたり請求額」は必ず電卓で試算しましょう。'
      },
      defense: {
        predictPrompt: 'リリース前予測：`--concurrency` を 60 まで引き上げた後、この Python FastAPI サービスの中に同期ブロッキングな CPU 集約処理（PDF 変換など）が紛れ込んでいた場合、何が起きますか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: '単一インスタンスのイベントループ／CPU がブロックされ、同じインスタンス上の残り 59 件の正常リクエストも連鎖的に待ちタイムアウトする（Head-of-line blocking）',
            explanation: '大正解！高 concurrency が効くのはノンブロッキング I/O だけです。CPU 集約タスクは独立した Cloud Run Jobs／ワーカー（低 concurrency・専用 CPU）へ分離し、オンライン API を巻き込まない設計にします。'
          },
          b2: {
            label: 'Cloud Run が自動で Python を Go にコンパイルしてブロッキングを解消してくれる',
            explanation: 'Cloud Run はコンテナのスケジューリング基盤であり、言語ランタイムの実行モデルを書き換えてはくれません。'
          },
          b3: {
            label: 'PDF ファイルのサイズが大きくなるだけで、他のリクエストには影響しない',
            explanation: '同一インスタンスの CPU やイベントループを共有しているため、重い同期処理は同居する全リクエストを直接遅延させます。'
          }
        },
        selfCheckPoints: [
          '高並列 I/O のオンライン API と、重いバックグラウンド処理（PDF 生成・バッチ推論等）を別サービスまたは Cloud Run Jobs に分離しているか？',
          '`max_instances × DB pool` を数値で検算したか？',
          'Cloud Billing の予算アラート（Budget Alert）を設定しているか？'
        ],
        deployLogs: [
          '[CANARY] Cloud Run revision v5 serving 100% traffic; p99=240ms; est. monthly cost -68%'
        ],
        interview: {
          role: 'GCP Cloud Architect（L4 面接官）',
          question: '「Cloud Run でアーキテクチャ設計をする際、サービスの `concurrency` と `max-instances` はどうやって決めますか？」',
          options: {
            q1: {
              label: 'まずワークロード特性（I/O 中心なら高め、CPU/メモリ中心なら低めまたは Job 分離）を見極め、目標 p95 を満たす単一インスタンスの限界を負荷試験で計測します。そのうえで下流ボトルネック（DB 接続数・外部 API レート制限）と予算上限から `max-instances` を逆算します。',
              explanation: 'ワークロード特性・負荷試験の実測値・下流および予算制約を組み合わせた、王道の L4 アーキテクト回答です。'
            },
            q2: {
              label: 'Google が最適化しているはずなので、全サービスで公式デフォルト値をそのまま使います。',
              explanation: '公式デフォルト値は、あなたのサービスの下流 DB 接続上限や 1 リクエストあたりのメモリ消費量を知りません。'
            },
            q3: {
              label: 'スレッドセーフの懸念をなくすため、一律 `concurrency=1` にしておくのが一番きれいです。',
              explanation: '一般的な Web API で 1 に固定すると、深刻なコールドスタートとコスト増を招きます。'
            }
          }
        }
      },
      blueprint: {
        title: 'Cloud Run キャパシティ＆コスト二重ガードレール',
        pattern: 'I/O と重い計算の分離 + 負荷試験による concurrency 決定 + 下流接続上限からの max-instances 逆算 + 最小限の min-instances 常駐。',
        antiPattern: 'I/O API に `concurrency=1` かつ `max-instances` 無制限を設定し、コールドスタートと DB 接続枯渇を同時発生させること。',
        checklist: [
          '`max_instances × pool_size < DB limit` を明確に計算する',
          'コア外部向け API には `min-instances >= 1` と適切な timeout を設定する',
          '内部サービスは `--no-allow-unauthenticated` を維持し IAM 認証を通す'
        ],
        references: [
          { label: 'Google Cloud 公式ドキュメント — Cloud Run の同時実行数の設定', url: 'https://docs.cloud.google.com/run/docs/configuring/concurrency?hl=ja' },
          { label: 'Google Cloud Learn — Cloud Engineer パス', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    'INC-302': {
      level: 'L3→L4',
      title: 'GKE／VPC プライベート化後の Google API 接続不能ミステリー',
      subtitle: 'プライベートサブネットから外部パブリック IP を剥奪した途端、Pod が Vertex AI と Cloud Storage に繋がらなくなった——Flow Logs が示す真相',
      serviceTags: ['VPC', 'GKE', 'Firewall', 'Flow Logs'],
      primer: {
        summary: 'セキュリティ強化で GKE ノードから外部パブリック IP を外すと、Private Google Access が無効だったり、ファイアウォールで Egress（外向き通信）を全遮断していたりする場合、Google 自身の AI やストレージサービスにも接続できなくなります。',
        terms: [
          { term: 'VPC / Egress ファイアウォール', meaning: 'クラウド上のプライベートネットワークと外向き通信制御ルール。GCP のファイアウォールは priority の数値が小さいほど優先度が高くなります。' },
          { term: 'Private Google Access & Flow Logs', meaning: '前者は外部 IP なしの内部ノードから安全に Google API へ繋ぐ仕組み。後者はパケットの許可／拒否を記録し、遮断ルールを即特定できます。' }
        ],
        tip: 'コマンドの中から「内部 IP からの Google API アクセスを無効化している行」と「高優先度で全外向き通信を DENY している行」の 2 箇所を見抜いてください。'
      },
      brief: {
        alertTime: '15:40 UTC+8',
        environment: 'vpc-starisle-prod / subnet-asia-east1-private',
        symptom: 'セキュリティ強化で GKE ノードの外部パブリック IP を全廃したところ、内部サービス間の通信は正常なまま、`storage.googleapis.com` と `aiplatform.googleapis.com` へのリクエストだけがすべてタイムアウトするようになった。',
        businessImpact: 'GKE 上の AI 推論およびファイル処理ワークロードが全面停止。',
        initialLogs: [
          '[GKE-POD] HTTPSConnectionPool(host="aiplatform.googleapis.com"): ConnectTimeoutError',
          '[VPC-FLOW] src=10.20.1.14 dst=199.36.153.4:443 bytes_sent=180 disposition=DENIED_EGRESS (restricted.googleapis.com)',
          '[SUBNET] privateIpGoogleAccess: false'
        ]
      },
      triage: {
        prompt: '以下の VPC サブネットとファイアウォール設定（gcloud）を確認し、プライベートノードから Google API に接続できなくしている 2 行を選択し、正しい修正案を選んでください。',
        fileName: 'network/vpc-hardening.sh',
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
        lineHints: {
          3: 'Private Google Access を無効化しているため、外部 IP のないノードが Google 内部経路で Google APIs に到達できない',
          8: '非常に高い優先度（100）の全遮断 EGRESS ルールが、Google APIs 向け 443 通信までまとめてブロックしている'
        },
        options: {
          a: {
            label: '全 GKE ノードに外部パブリック IP を付け直し、ファイアウォールも ALLOW 0.0.0.0/0 に全開放する',
            logOutput: ['[SIM] Connectivity restored, but all private GKE nodes are now exposed to public internet!'],
            explanation: '接続復旧のためにセキュリティの門戸を全開にする逆行措置であり、プライベートクラスタ設計原則に反します。'
          },
          b: {
            label: 'サブネットで `--enable-private-ip-google-access` を有効化し、より高優先度（例：priority=90）の EGRESS ALLOW ルールを追加して `restricted.googleapis.com`（`199.36.153.4/30`）または Private Service Connect エンドポイント向け `tcp:443` を許可する',
            logOutput: ['[SIM] VPC Flow Logs: src=10.20.1.14 -> 199.36.153.4:443 ALLOWED; Vertex AI & GCS latency 12ms!'],
            explanation: 'プライベートサブネットは外部 IP なしで安全に Google API へ接続できます。Private Google Access（または PSC）と高優先度の最小許可 Egress ルールを組み合わせれば、パブリック露出ゼロと安定通信を両立できます。'
          },
          c: {
            label: 'ファイアウォール `deny-all-egress` の `--direction` を `INGRESS` に変えれば外向きパケットを邪魔しない',
            logOutput: ['[SIM] Egress unblocked, but now ALL inbound internal traffic was denied! Cluster collapsed.'],
            explanation: '0.0.0.0/0 の DENY を INGRESS に変更すると VPC 全体の内向き通信が一瞬で遮断され、さらに深刻な障害になります。'
          }
        },
        successLogs: [
          '[OK] Private Google Access を有効化し、Egress 許可ルール（priority=90）で Google API 向け 443 を開放',
          '[OK] VPC Flow Logs 上で GKE ワークロードのパケットドロップゼロ・外部 IP ゼロを確認'
        ],
        lineBreakdown: '3 行目の `--no-enable-private-ip-google-access` により内部 IP のみのノードから Google APIs へルーティングできません。さらに 8 行目の priority=100 の全遮断 Egress ルールは優先度が高く（数値が小さいほど優先）、それを上回る許可ルールがないため `199.36.153.4/30` 宛てを含むすべての外向き通信が破棄されています。'
      },
      guardrails: {
        prompt: 'GCP ネットワーク障害調査とセキュリティ実務に沿って、GKE プライベートネットワークの可観測性と接続ガードレールを組み立ててください。',
        slots: {
          'slot-1': '外部 IP なしでの Google API 接続経路',
          'slot-2': 'L3/L4 ワークロード単位の障害調査根拠',
          'slot-3': 'ファイアウォール変更前の通信断チェック'
        },
        cards: {
          'c-pga': {
            title: 'Private Google Access / Private Service Connect',
            tag: 'Private Access',
            detail: '内部 IP のみのノードから Google バックボーン経由で安全に GCS / Vertex AI を呼び出す',
            wrongReason: 'プライベートノードから Google サービスへ接続する標準経路は Private Google Access または PSC です。'
          },
          'c-flowlogs': {
            title: 'VPC Flow Logs（GKE ワークロード帰属情報付き）',
            tag: 'Observability',
            detail: '追加 Sidecar なしで、どの Pod の通信がどのルールで遮断されたかを特定',
            wrongReason: 'VPC Flow Logs は L3/L4 でのパケット破棄箇所と該当ルールを直接突き止める観測基盤です。'
          },
          'c-conn-test': {
            title: 'Network Intelligence Center Connectivity Tests',
            tag: 'Pre-flight',
            detail: 'ファイアウォール適用前後にエンドポイント間の経路とルール評価をシミュレーション',
            wrongReason: 'Connectivity Tests はルール変更時の優先度上書きや疎通断を事前検証するために使います。'
          },
          'c-public-ip': {
            title: 'トラブル調査が楽なように全ノードへ静的パブリック IP を付与',
            tag: 'Anti-pattern',
            detail: '全ワーカーをインターネットへ直接露出させる',
            wrongReason: '内部コンピュートノードの公開は攻撃面を大幅に広げ、パブリック IP 課金も増やします。'
          },
          'c-ssh-guess': {
            title: '費用節約のため Flow Logs を切り、障害時に 1 台ずつ SSH で推測調査する',
            tag: 'Anti-pattern',
            detail: '根拠なしでネットワーク断を当てずっぽう調査',
            wrongReason: 'ネットワーク可観測性を捨てると、原因特定までの MTTR が何十倍にも膨らみます。'
          }
        },
        successLogs: [
          '[GUARDRAILS] プライベートアクセス＋VPC Flow Logs 帰属分析＋Connectivity Tests 検証フローを配備完了'
        ],
        takeaway: 'GCP のファイアウォールは「数値が小さいほど高優先度」。VPC Flow Logs と Connectivity Tests を揃えれば、ネットワーク障害調査は当てずっぽうから卒業できます。'
      },
      defense: {
        predictPrompt: 'リリース前予測：Private Google Access と `199.36.153.4/30:443` 向け Egress を開放しました。この状態で Pod が外部のサードパーティ決済 API（Google 以外のサービス）を呼ぶ必要がある場合、どうなりますか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: '接続失敗する。Private Google Access は Google APIs 専用のため、外部サードパーティドメインへ繋ぐには Cloud NAT と宛先を絞った Egress 許可ルールが別途必要',
            explanation: '実に的確です！Private Google Access と Cloud NAT は別物で、前者は Google 内部網で Google API へ繋ぐ仕組み、後者がプライベートノードから外部インターネットへ安全に出るための仕組みです。'
          },
          b2: {
            label: 'Private Google Access がインターネット上のあらゆる外部サイトへ自動転送してくれる',
            explanation: 'Private Google Access の対象は Google APIs とサービスに限られ、一般の外部サイトは転送されません。'
          },
          b3: {
            label: 'VPC Flow Logs を有効化しておけば外部 API へのルートが自動生成される',
            explanation: 'Flow Logs は通信ログを記録する観測ツールであり、ルーティング経路は変更しません。'
          }
        },
        selfCheckPoints: [
          'Private Google Access（Google API 向け）と Cloud NAT（外部サードパーティ API 向け）の役割を明確に区別できているか？',
          'ファイアウォールルールの priority（小数字優先）で意図しない上書きが起きていないか？',
          'GKE ワークロード単位の L3/L4 切り分けに VPC Flow Logs を活用できているか？'
        ],
        deployLogs: [
          '[NET-TEST] Connectivity Test: gke-pod -> aiplatform.googleapis.com:443 REACHABLE via Private Google Access'
        ],
        interview: {
          role: 'Cloud Infrastructure Engineer（L4 面接官）',
          question: '「定番の質問です。外部 IP を持たない GKE プライベートノードから、① Cloud Storage へアクセスしたい場合と、② 外部のサードパーティ Webhook へアクセスしたい場合、それぞれどの GCP ネットワークコンポーネントが必要ですか？」',
          options: {
            q1: {
              label: 'Cloud Storage などの Google API へは Private Google Access（または Private Service Connect）、外部サードパーティ Webhook へは Cloud NAT に加えて最小権限の Egress ファイアウォール許可ルールを構成します。',
              explanation: '簡潔かつ正確です。GCP アーキテクト面接や認定試験で必ず問われる頻出ポイントです。'
            },
            q2: {
              label: 'どちらも Cloud Armor を有効にすれば自動で外へ接続できるようになります。',
              explanation: 'Cloud Armor はインバウンド向けの WAF／DDoS 防御サービスであり、アウトバウンドのルーティング機能ではありません。'
            },
            q3: {
              label: 'どちらの場合もノードにパブリック外部 IP を付与しなければ接続できません。',
              explanation: 'いずれも外部 IP なしのプライベートノード構成のまま安全に実現可能です。'
            }
          }
        }
      },
      blueprint: {
        title: 'GCP プライベートネットワーク接続と Flow Logs 調査',
        pattern: 'プライベートサブネット（外部 IP なし）+ Private Google Access（Google API）+ Cloud NAT（外部許可リスト）+ VPC Flow Logs による帰属分析。',
        antiPattern: '接続エラーを理由に全ノードへ外部 IP を付けたり、全遮断 Egress 設定時に priority や PGA を確認し忘れたりすること。',
        checklist: [
          '対象サブネットで Private Google Access が有効か確認する',
          'ファイアウォールの Priority（小数字優先）と暗黙のデフォルトルールを照合する',
          'VPC Flow Logs と Connectivity Tests で L3/L4 経路を実測検証する'
        ],
        references: [
          { label: 'Google Cloud 公式ドキュメント — ネットワーキングと VPC', url: 'https://docs.cloud.google.com/docs/networking?hl=ja' },
          { label: 'Google Cloud 公式ドキュメント — VPC フローログの使用', url: 'https://docs.cloud.google.com/vpc/docs/using-flow-logs?hl=ja' }
        ]
      }
    },

    'INC-303': {
      level: 'L3→L4',
      title: 'Terraform 状態ドリフトで本番データベース削除寸前',
      subtitle: 'コンソール手動変更とローカル tfstate が重なり、CI の auto-approve が本番 Cloud SQL を再作成しかけた',
      serviceTags: ['Terraform', 'IaC', 'Cloud SQL', 'GCS State'],
      primer: {
        summary: 'Terraform はコードでクラウド構成を管理（IaC）し、現在の状態を状態ファイル（tfstate）に記録します。tfstate をローカルに置いたまま DB の削除保護も切っていると、複数人開発で一度ズレただけで本番 DB が丸ごと作り直され、データが消える危険があります。',
        terms: [
          { term: 'IaC / Terraform State', meaning: 'インフラをコードで宣言し、暗号化されたリモート状態ファイル（GCS など）とロック機構で複数人の競合を防ぐ仕組み。' },
          { term: 'forces replacement（-/+）', meaning: '`terraform plan` で最も警戒すべき記号の一つ。既存リソースを削除してから新規作成することを意味します。' }
        ],
        tip: '下の Terraform 設定から「状態をローカル保存している行」と「DB の削除保護を無効化している行」の 2 箇所を探してください。'
      },
      brief: {
        alertTime: '18:55 UTC+8',
        environment: 'starisle-infra-prod (Terraform + Cloud SQL)',
        symptom: 'シニア開発者がテスト用ブランチで DB スペックを微調整して CI にプッシュしたところ、パイプラインがそのまま `terraform apply -auto-approve` を実行。Plan には `1 to destroy`——本番 Cloud SQL インスタンスの破棄と再作成が並んでいた！',
        businessImpact: 'このコマンドを寸前で止められなければ、スターアイル・クラウドの 3 年分の取引データとオンラインサービスが一瞬で消滅していた。',
        initialLogs: [
          '[TF-PLAN] # google_sql_database_instance.orders_db must be replaced',
          '[TF-PLAN] -/+ resource "google_sql_database_instance" "orders_db" (forces replacement)',
          '[WARN] Backend is local file terraform.tfstate; deletion_protection = false!'
        ]
      },
      triage: {
        prompt: '以下の Terraform HCL スニペットを確認し、本番データベースを無防備にし複数人での状態競合を引き起こす 2 行を選択したうえで、正しい修正方針を選んでください。',
        fileName: 'infra/main.tf',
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
        lineHints: {
          2: '本番環境の tfstate をローカルファイル管理にしており、複数人・CI 間で状態ドリフトや競合破損が起きる',
          8: '本番データベースの deletion_protection が false で、lifecycle prevent_destroy も設定されていない'
        },
        options: {
          a: {
            label: '`terraform.tfstate` をそのまま公開 Git リポジトリにコミットして全員で同期する',
            logOutput: ['[SIM] CRITICAL: tfstate committed to Git exposed plaintext DB credentials and private keys!'],
            explanation: '絶対禁止です！`terraform.tfstate` には機密属性やパスワードが平文で含まれることがあり、Git へのコミットは厳禁。しかも Git には並列実行を防ぐ State Locking もありません。'
          },
          b: {
            label: 'Backend をバージョニング有効・暗号化済みの GCS バケット（自動ロック対応）へ移行し、`deletion_protection = true` と `lifecycle { prevent_destroy = true }` を二重設定、さらに CI では `plan` レビュー後に人手承認で `apply` する運用にする',
            logOutput: ['[SIM] GCS remote state locked; Terraform refused destructive replacement due to prevent_destroy!'],
            explanation: '二重の誤削除防止（Terraform の `prevent_destroy` + GCP リソース側の `deletion_protection`）に、GCS リモートロックと人手による Plan レビューを揃えるのが本番 IaC の最低ラインです。'
          },
          c: {
            label: '今後は Terraform をやめて、GCP コンソール上でマウス操作による手動変更に切り替える',
            logOutput: ['[SIM] ClickOps drift worsened; disaster recovery environment cannot be reproduced.'],
            explanation: '手動の ClickOps に後退すると、変更履歴の監査性・再現性・自動災害復旧（DR）能力をすべて失います。'
          }
        },
        successLogs: [
          '[OK] Backend をバージョニング有効・暗号化済みの GCS バケットへ移行済み',
          '[OK] deletion_protection と prevent_destroy の二重ガードが想定外の再作成を確実にブロック'
        ],
        lineBreakdown: '2 行目の `backend "local"` は担当者や CI ごとにバラバラの状態ファイルを生むため、誤ったリソース再作成判定を招きます。8 行目の `deletion_protection = false` は GCP 側の最後の誤削除ゲートを外してしまっています。'
      },
      guardrails: {
        prompt: 'GCP 本番向け Terraform パイプラインに 3 つの IaC 変更ガードレールを組み立ててください。',
        slots: {
          'slot-1': '状態管理と並列実行の競合防止',
          'slot-2': 'データベース誤削除の二重ロック',
          'slot-3': 'CI/CD の変更承認ゲート'
        },
        cards: {
          'c-gcs-state': {
            title: 'GCS Remote Backend（Versioning + State Locking）',
            tag: 'State',
            detail: 'チーム全員と CI が単一の暗号化状態を参照し、同時書き込み破損を防止',
            wrongReason: 'GCS Remote Backend は暗号化された状態の一元保管とロックを担います。'
          },
          'c-protect': {
            title: 'GCP deletion_protection + Terraform prevent_destroy',
            tag: 'Safety Lock',
            detail: 'IaC 層とクラウド API 層の両方から誤った DB 削除をブロック',
            wrongReason: 'ステートフルなデータベースは Terraform 側とクラウド側の両方でロックする必要があります。'
          },
          'c-plan-gate': {
            title: 'PR で自動 `terraform plan` + destroy 含む変更は人手承認必須',
            tag: 'Review Gate',
            detail: '本番環境での `apply -auto-approve` を禁止',
            wrongReason: '本番インフラ変更は必ず Plan の差分確認と人手承認ゲートを通すべきです。'
          },
          'c-git-state': {
            title: 'tfstate を Git にプッシュして全員で pull 同期する',
            tag: 'Anti-pattern',
            detail: 'GCS バケット作成の手間を省く',
            wrongReason: 'tfstate は機密情報を含みロックも効かないため、Git 管理は厳禁です。'
          },
          'c-auto-prod': {
            title: 'main へのコミットは即座に auto-approve で本番適用する',
            tag: 'Anti-pattern',
            detail: '人手レビューを省いて完全自動化を追求する',
            wrongReason: '未レビューの破壊的 Plan は数秒で本番基盤を消し飛ばします。'
          }
        },
        successLogs: [
          '[GUARDRAILS] Terraform リモートロック・二重誤削除防止・Plan 承認ゲートを本番導入完了'
        ],
        takeaway: '`terraform plan` の出力を見るときは、まず赤い `-` と黄色い `-/+ (forces replacement)` に目を通しましょう。ステートフルなデータには必ず二重の削除保護を掛けます。'
      },
      defense: {
        predictPrompt: 'リリース前予測：GCS Remote Backend と二重の削除保護を整えた後でも、同僚が深夜の緊急対応で GCP コンソールから直接ファイアウォールを手動変更した場合、どんな問題が起きますか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: '構成ドリフト（Drift）が発生し、次回誰かが `terraform apply` を実行した際に深夜の緊急修正が静かに旧設定へ上書きされ、障害が再発する恐れがある',
            explanation: 'まさにその通りです！緊急対応後は速やかに Terraform コードへ反映するか、定期的な Drift Detection（`terraform plan -detailed-exitcode`）で差分を即座に検知する運用が不可欠です。'
          },
          b2: {
            label: 'GCP コンソールのアカウントが永久ロックされログインできなくなる',
            explanation: '手動変更でアカウントがロックされることはありません。真のリスクはドリフトによる次回デプロイ時の先祖返りです。'
          },
          b3: {
            label: 'GCS バケットがすべての HCL ファイルを自動で再フォーマットしてしまう',
            explanation: 'GCS は tfstate を保存するだけで、コンソールの手動変更を HCL コードへ自動同期してはくれません。'
          }
        },
        selfCheckPoints: [
          'コンソール手動変更を検知する定期的な Drift Check を回しているか？',
          'ステートフルなリソースはクラウド側・Terraform 側の二重で削除保護を有効化しているか？',
          'リモート状態用バケットでオブジェクトバージョニングと厳格な IAM 制御を有効にしているか？'
        ],
        deployLogs: [
          '[TF-DRIFT] Scheduled plan check: 0 unexpected replacements; prod DB lock verified'
        ],
        interview: {
          role: 'Site Reliability Lead（L4 面接官）',
          question: '「`terraform plan` の結果に `-/+ (forces replacement)` と表示された場合、何を意味しますか？またデータベースに対してなぜ特に危険なのですか？」',
          options: {
            q1: {
              label: 'その属性変更がインプレース更新できず、Terraform が既存リソースを削除して新規作成（または新規作成後に旧削除）することを意味します。DB ではデータ消失とサービス断に直結するため、即中断して原因を調べるか無停止マイグレーションへ切り替える必要があります。',
              explanation: '`-/+` の意味を一瞬で見抜けることは、IaC を安全に扱うための命綱となる基本スキルです。'
            },
            q2: {
              label: '自動でデータバックアップを取り、1 秒以内に無停止アップグレードされる合図なので安心して yes を押せます。',
              explanation: 'Forces replacement はインスタンスの再作成であり、無停止の自動データ移行ではありません。'
            },
            q3: {
              label: 'リソースのラベル（labels）だけを更新する印で、実運用への影響はありません。',
              explanation: 'インプレースでのラベル変更は `~`（update in-place）と表示され、`-/+` にはなりません。'
            }
          }
        }
      },
      blueprint: {
        title: '本番向け Terraform 誤削除防止＆ドリフト統制',
        pattern: '暗号化 GCS Remote State（バージョニング＋ロック）+ クラウド／IaC 二重削除保護 + PR Plan レビュー + 定期 Drift Detection。',
        antiPattern: 'ローカル tfstate + `deletion_protection` 無効 + 本番での盲目的な `apply -auto-approve`。',
        checklist: [
          '`terraform.tfstate` はいかなる理由でも Git リポジトリに入れない',
          '`-/+` や赤い `-` が出たら必ず人手で影響範囲を 1 件ずつ確認する',
          '緊急でコンソール変更したら 24 時間以内に IaC へ書き戻しドリフトを解消する'
        ],
        references: [
          { label: 'Google Cloud 公式ドキュメント — Infrastructure as Code（IaC）', url: 'https://docs.cloud.google.com/docs/iac?hl=ja' }
        ]
      }
    },

    'INC-401': {
      level: 'L4 設計',
      title: 'BigQuery クエリ 1 本で月間予算を焼き尽くす',
      subtitle: 'ダッシュボードが毎分 SELECT * で 4.2TB の未パーティションイベント表を全走査し、わずか 3 時間で四半期予算を消化',
      serviceTags: ['BigQuery', 'SQL', 'bq CLI', 'FinOps'],
      primer: {
        summary: 'BigQuery は「スキャンしたデータ量（TB）」で課金される列指向データウェアハウスです。`SELECT *` は不要な全列を読み込み、日付列に関数を掛けるとパーティションプルーニングが壊れます。しかも `LIMIT` を付けても課金は 1 円も安くなりません！',
        terms: [
          { term: 'Partition（パーティション）と Dry-run', meaning: '日付などでテーブルを区切り必要な区画だけを読む設計。`--dry_run` で実行前にスキャン量を無料見積もりできます。' },
          { term: 'maximum_bytes_billed', meaning: 'BigQuery のコスト強制ブレーキ。スキャン見積もりが上限を超えたクエリを課金前に即中止します。' }
        ],
        tip: '下の SQL から「全カラムを無差別にスキャンしている行」と「時間パーティション列に関数を被せている行」の 2 箇所を探してください。'
      },
      brief: {
        alertTime: '10:12 UTC+8',
        environment: 'starisle-analytics.events_raw (BigQuery On-Demand)',
        symptom: '新規リリースした運用ダッシュボードが直近 1 時間の注文件数を毎分ポーリングしていたが、SQL の書き方とテーブル設計の不備により、毎回 4.2TB の全履歴テーブルをフルスキャン。課金システムから緊急アラートが発報！',
        businessImpact: '1 日あたりの BigQuery スキャン費見込みが 3,600 ドルへ急騰し、月間予算 200 ドルを大幅に超過。',
        initialLogs: [
          '[BQ-BILLING] Query processed 4.21 TB in single run (~$26.31/query)',
          '[SCHEDULER] Dashboard refresh triggered 180 times in last 3 hours',
          '[FINOPS] WARNING: No maximum_bytes_billed guardrail configured!'
        ]
      },
      triage: {
        prompt: '以下の BigQuery SQL と実行コメントを確認し、フルスキャンとコスト暴走を招いている 2 行を選択したうえで、正しい修正案を選んでください。',
        fileName: 'analytics/hourly_kpi.sql',
        lines: [
          '-- BigQuery オンデマンドの毎分ポーリングクエリ',
          'SELECT *',
          'FROM `starisle-ops-prod.analytics.events_raw`',
          'WHERE FORMAT_TIMESTAMP("%Y-%m-%d", event_ts) = "2026-12-07"',
          'ORDER BY event_ts DESC',
          'LIMIT 20;',
          '-- 実行コマンド: bq query --use_legacy_sql=false < hourly_kpi.sql'
        ],
        lineHints: {
          2: 'BigQuery は列指向ストレージのため、SELECT * を書くと不要な数十カラムまで全スキャンされて課金対象になる',
          4: 'パーティション列 event_ts に FORMAT_TIMESTAMP() を適用すると Partition Pruning が効かずフルスキャンになる（LIMIT を付けてもスキャン量は減らない）'
        },
        options: {
          a: {
            label: '`LIMIT 20` を `LIMIT 5` に減らせば、スキャン料金も元の 4 分の 1 に下がる',
            logOutput: ['[SIM] LIMIT 5 still processed 4.21 TB ($26.31)! BigQuery bills by bytes scanned, not rows returned.'],
            explanation: 'BigQuery の典型的な落とし穴です。`LIMIT` は返却行数を絞るだけで、裏側のスキャンバイト数と課金額は減りません。'
          },
          b: {
            label: '必要カラムのみ明示指定（`SELECT *` 廃止）、`event_ts` でパーティション分割（`require_partition_filter=true` 付き）して生の範囲比較 `event_ts >= TIMESTAMP(...)` に書き換え、さらに `--maximum_bytes_billed` と事前の `--dry_run` を必須化する',
            logOutput: ['[SIM] Dry-run estimate dropped from 4.21 TB to 142 MB (-99.996% cost)!'],
            explanation: '列プルーニング（必要列のみ選択）＋パーティションプルーニング（パーティション列を関数で包まない）＋バイト数ハード上限の三本柱で、スキャンコストを 99.9% 以上削減できます。'
          },
          c: {
            label: '`ORDER BY event_ts DESC` を削除すればスキャン量の 90% を節約できる',
            logOutput: ['[SIM] Removed ORDER BY; bytes scanned unchanged at 4.21 TB.'],
            explanation: 'ソートはスロット計算時間に影響しますが、オンデマンド課金の主因は読み込んだ列数とパーティション量です。'
          }
        },
        successLogs: [
          '[OK] `bq query --dry_run` のスキャン見積もり：142 MB（修正前 4.21 TB）',
          '[OK] require_partition_filter と maximum_bytes_billed=1000000000 を有効化済み'
        ],
        lineBreakdown: '2 行目の `SELECT *` は列指向データベースで全カラムを読み込ませます。4 行目で時刻列に `FORMAT_TIMESTAMP(...)` を掛けたことで Partition Pruning が無効化され、`LIMIT 20` があっても全表スキャン料金が発生します。'
      },
      guardrails: {
        prompt: 'BigQuery クエリ基盤（AI エージェントが SQL を生成するケースを含む）向けに、3 層の FinOps コスト防壁を組み立ててください。',
        slots: {
          'slot-1': 'テーブルスキーマ層のポカヨケ',
          'slot-2': 'クエリ実行層の強制ブレーキ',
          'slot-3': '高頻度ダッシュボードのキャッシュ最適化'
        },
        cards: {
          'c-partition': {
            title: 'Partition + Clustering + require_partition_filter=true',
            tag: 'Schema',
            detail: '時間パーティション条件のないクエリを BigQuery 側で実行拒否',
            wrongReason: 'パーティション設計と強制フィルタはテーブル構造層に設定する防壁です。'
          },
          'c-maxbytes': {
            title: '事前 `--dry_run` 見積もり ＋ `maximum_bytes_billed` 強制',
            tag: 'Hard Cap',
            detail: '1 クエリ上限（例：1GB）を超過したら課金せず即エラー終了',
            wrongReason: '`maximum_bytes_billed` は AI 生成 SQL による請求爆発を止める実行時の命綱です。'
          },
          'c-mv': {
            title: '事前集計テーブル / Materialized View + BI Engine キャッシュ',
            tag: 'Serving',
            detail: '高頻度ダッシュボードは極小の集計結果のみ読み、生イベント表を繰り返さない',
            wrongReason: '毎分更新のダッシュボードで TB 級の生テーブルを毎回再集計すべきではありません。'
          },
          'c-limit-only': {
            title: 'AI が書く全 SQL に `LIMIT 100` を義務付けて節約する',
            tag: 'Anti-pattern',
            detail: '返却行数が少なければ安くなると誤認',
            wrongReason: 'オンデマンド課金はスキャン量ベースであり、LIMIT の行数では決まりません。'
          },
          'c-agent-unbounded': {
            title: 'Text-to-SQL エージェントに上限なしで全テーブル直接クエリを許可する',
            tag: 'Anti-pattern',
            detail: 'エージェントが常に最適な SQL を書くと過信する',
            wrongReason: 'AI は `SELECT *` やパーティション条件漏れを非常に起こしやすく、上限なしでは必ず予算超過します。'
          }
        },
        successLogs: [
          '[GUARDRAILS] BigQuery パーティション強制・Dry-run 見積もり・1 クエリバイト上限を本番適用済み'
        ],
        takeaway: '人間が SQL を書く環境でも AI エージェントが SQL を生成する環境でも、`dry_run`＋`maximum_bytes_billed`＋`require_partition_filter` は必須の三種の神器です。'
      },
      defense: {
        predictPrompt: 'リリース前予測：`hourly_kpi.sql` を改修し `maximum_bytes_billed = 1GB` を設定しました。この状態で AI エージェントが「過去 2 年間の日次売上推移を比較して」という依頼を受けた場合、何が起きますか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: '生の明細テーブル `events_raw` を直接叩けば 2 年分のスキャン量が 1GB 上限を超えて安全にブロックされるため、事前に日次集計された `daily_revenue_mv` を参照させるべき',
            explanation: '完璧です！コストガードレールが暴走を防ぎつつ、長期分析には適切な集計モデル（日次集計ビュー）を当てる理想的な設計です。'
          },
          b2: {
            label: 'BigQuery が 1GB 上限を自動でバイパスし、サイレントに課金して実行を続ける',
            explanation: '`maximum_bytes_billed` を超過したクエリは即座に失敗エラーを返し、課金は発生しません。'
          },
          b3: {
            label: 'SQL キーワードを小文字に書き換えれば 1GB 制限を回避できる',
            explanation: 'SQL の大文字・小文字はスキャン見積もり量に一切影響しません。'
          }
        },
        selfCheckPoints: [
          'BigQuery での `SELECT *` や「LIMIT で節約できる」という誤解を完全に払拭したか？',
          'Text-to-SQL エージェントに `maximum_bytes_billed` と読み取り専用権限を強制しているか？',
          '高頻度更新や長期間のレポートは事前集計テーブル／Materialized View を参照させているか？'
        ],
        deployLogs: [
          '[FINOPS] Daily BigQuery spend dropped from $3,600 to $1.42; 0 budget breaches'
        ],
        interview: {
          role: 'Data & Cloud FinOps Architect（L4 面接官）',
          question: '「ビジネス担当者が自然言語で BigQuery に質問できる AI アシスタントを作る場合、コストと権限のガードレールをどう設計しますか？」',
          options: {
            q1: {
              label: '① 読み取り専用かつ精選された事前集計 View／Authorized Views のみ権限付与して機密列を隔離、② 生成 SQL は必ず `dry_run` でバイト数を事前見積もり、③ 実行時に `maximum_bytes_billed` 上限とパーティションフィルタを強制します。',
              explanation: 'セキュリティ（Authorized Views）、コスト（dry_run + 上限）、正確性を同時に押さえた説得力ある設計です。'
            },
            q2: {
              label: 'プロンプトに「安い SQL を書いて必ず LIMIT 50 を付けて」と記載します。',
              explanation: 'LIMIT ではスキャン課金を抑えられず、プロンプト頼みでは権限逸脱も防げません。'
            },
            q3: {
              label: '高速化のため一時テーブルを自作できるよう、アシスタントに BigQuery Admin 権限を渡します。',
              explanation: 'Admin の書き込み権限付与は極めて危険であり、最小権限の原則に反します。'
            }
          }
        }
      },
      blueprint: {
        title: 'BigQuery コスト三層防壁（Text-to-SQL エージェント対応）',
        pattern: '列プルーニング + パーティション／クラスタリング（`require_partition_filter`）+ `dry_run` 事前見積もり + `maximum_bytes_billed` 強制上限 + 事前集計テーブル。',
        antiPattern: '高頻度ポーリングでの `SELECT *`、パーティション列への関数適用、`LIMIT` で課金が減るという誤信。',
        checklist: [
          'パーティション列を関数で包まず、生の時間範囲比較で絞り込む',
          '全プログラムおよび AI エージェントのクエリに `maximum_bytes_billed` を必須付与する',
          '高頻度ダッシュボードは Materialized View や事前集計テーブルから読む'
        ],
        references: [
          { label: 'Google Cloud 公式ドキュメント — BigQuery の費用管理ベストプラクティス', url: 'https://docs.cloud.google.com/bigquery/docs/best-practices-costs?hl=ja' }
        ]
      }
    },

    'INC-402': {
      level: 'L4 設計',
      title: 'Vertex AI RAG の部門横断ハルシネーション＆機密漏洩',
      subtitle: 'ベクトル検索でログインユーザーの権限メタデータを絞らず、CS アシスタントが社内原価表を社外顧客へ回答してしまった',
      serviceTags: ['Vertex AI', 'RAG', 'Metadata Filter', 'Evals'],
      primer: {
        summary: 'RAG（検索拡張生成）はナレッジベースから関連箇所を検索してから AI に回答させます。検索時点でユーザー権限による絞り込みをしないと社外顧客に社内機密が混入し、さらに「拒否禁止」と強制すると存在しない割引コードまで捏造します。',
        terms: [
          { term: 'Pre-filter ACL（検索前アクセス制御）', meaning: 'ベクトル検索の段階で権限外のドキュメントを除外し、機密情報を一切プロンプトへ入れない設計。' },
          { term: 'Grounding とゴールデンセット評価', meaning: '根拠に基づく回答と不明時の拒否を徹底し、固定テストセットで「検索再現率」と「生成忠実度」を分離計測すること。' }
        ],
        tip: '下の Python RAG 関数から「権限フィルタが None になっている行」と「回答を無理に強制している行」の 2 箇所を見つけてください。'
      },
      brief: {
        alertTime: '14:15 UTC+8',
        environment: 'starisle-support-rag (Vertex AI + Vector Search)',
        symptom: 'カスタマーサポート AI が社外顧客から「上位プランの割引条件」を尋ねられた際、「社内営業向け底値・粗利試算表」の内容を回答に混ぜたうえ、実在しない 35% オフのプロモーションコードまで捏造した！',
        businessImpact: '深刻なクロステナント／部門間機密漏洩と誤った値引き確約が発生し、CS 責任者がシステムを緊急停止。',
        initialLogs: [
          '[RAG-RETRIEVE] top_k=8 returned doc_id=internal_margin_2026.pdf (access=internal_only!)',
          '[LLM-GEN] Answer cited internal margin floor & hallucinated promo code "VIP65"',
          '[EVAL] Zero pre-release retrieval ACL & grounding evals found in pipeline'
        ]
      },
      triage: {
        prompt: '以下の Python RAG 検索・回答パイプラインを確認し、部門横断の情報漏洩と根拠なき強引な回答を引き起こした 2 行を選択したうえで、正しい修正方針を選んでください。',
        fileName: 'rag/vertex_answer.py',
        lines: [
          'def answer_customer(query: str, user_role: str, vector_index):',
          '    # ベクトルストアから類似度の高いドキュメント断片を取得',
          '    chunks = vector_index.query(text=query, top_k=8, metadata_filter=None)',
          '    context = "\\n".join(c.text for c in chunks)',
          '    prompt = f"顧客の質問には必ず回答し、拒否しないでください。\\n参照データ：{context}\\n質問：{query}"',
          '    return vertex_model.generate(prompt, temperature=0.8)'
        ],
        lineHints: {
          3: 'metadata_filter=None のため user_role による権限制御が効かず、社内極秘チャンクがそのまま社外顧客向けに取得されている',
          5: '「必ず回答し、拒否しない」と強制しつつ根拠引用や類似度しきい値もないため、割引コードのハルシネーションを誘発している'
        },
        options: {
          a: {
            label: '出力の最後に正規表現フィルタを追加して `"VIP65"` だけ伏せ字にし、他はそのまま維持する',
            logOutput: ['[SIM] Next query leaked internal cost table under a different wording!'],
            explanation: '事後のキーワード置換では機密漏洩もハルシネーションも防げません。権限外の文書はそもそも検索結果に出してプロンプトへ入れてはなりません。'
          },
          b: {
            label: 'ベクトル検索層で `metadata_filter={"access_level": user_role}` による厳格な検索前権限隔離を強制し、類似度しきい値と Grounding（出典明記・根拠不足時は明確に拒否して有人エスカレーション）を導入、低 temperature とゴールデンセットで検索再現率と生成忠実度を分離評価する',
            logOutput: ['[SIM] ACL filter blocked internal_margin_2026.pdf; ungrounded query cleanly escalated to human agent.'],
            explanation: 'RAG セキュリティの鉄則は、アクセス制御を「検索前（Pre-filtering）」に適用すること。プロンプトに入れてからモデルに秘密保持を頼んではいけません。また「検索失敗」と「生成ハルシネーション」は必ず切り分けて計測します。'
          },
          c: {
            label: '`top_k` を `50` まで増やし、公開ドキュメントの比率を高めて社内文書を薄める',
            logOutput: ['[SIM] Internal document still included in top 50; context bloated and leak persisted!'],
            explanation: '`top_k` を増やしても機密文書は混入したままで、トークン消費とノイズだけが悪化します。'
          }
        },
        successLogs: [
          '[OK] ベクトル検索に Pre-filter ACL を強制適用（external ロールでの internal 文書ヒット 0 件）',
          '[OK] ゴールデンセット回帰評価：検索 Recall@5 94%、生成忠実度 99.2%、権限越境リーク 0%'
        ],
        lineBreakdown: '3 行目の `metadata_filter=None` によりドキュメントのアクセス権タグが無視され、機密情報がそのままコンテキストへ流入しています。5 行目で「必ず回答し拒否しない」と強制し（加えて 6 行目の高い `temperature=0.8`）、根拠がない場面でモデルに回答を創作させています。'
      },
      guardrails: {
        prompt: 'エンタープライズ向け Vertex AI RAG システムの 3 つの品質・権限ガードレールを組み立ててください。',
        slots: {
          'slot-1': '検索前のアクセス制御（ACL）',
          'slot-2': 'ハルシネーション防止と拒否制御',
          'slot-3': 'リリース前の定量評価ゲート'
        },
        cards: {
          'c-acl': {
            title: '検索層での強制 Metadata Pre-Filter（ロール／テナント別）',
            tag: 'ACL',
            detail: 'Vector Search 実行時に無権限ドキュメントを除外し、プロンプトに一切渡さない',
            wrongReason: 'アクセス隔離は検索実行前の段階で行い、源流から情報漏洩を断ちます。'
          },
          'c-grounding': {
            title: '類似度しきい値＋出典引用（Grounding）＋明確な拒否＆有人連携',
            tag: 'Grounding',
            detail: '十分な根拠がなければ正直に案内しオペレーターへ引き継ぎ、価格などを推測しない',
            wrongReason: 'Grounding と適切な拒否設計が生成ハルシネーションを抑える中核ガードレールです。'
          },
          'c-evals': {
            title: 'ゴールデンセット分離評価（Retrieval Recall vs Faithfulness）',
            tag: 'Quant Eval',
            detail: 'チャンク分割・プロンプト・モデル変更ごとに権限侵入テスト込みで回帰計測',
            wrongReason: '検索と生成を分けた定量評価がなければ、改修が改善か劣化かを判定できません。'
          },
          'c-prompt-secret': {
            title: '社内文書も普段どおりプロンプトへ入れ、モデルに「社外秘は言わないで」と頼む',
            tag: 'Anti-pattern',
            detail: '言葉の注意書きだけで機密保持を図る',
            wrongReason: '機密がプロンプトに入った時点で、簡単なプロンプトインジェクションで簡単に引き出されます。'
          },
          'c-vibe-check': {
            title: '開発者が適当に 3 問試して良さそうならそのまま本番リリースする',
            tag: 'Anti-pattern',
            detail: '感覚頼みの手動確認でゴールデンセットを代用',
            wrongReason: '数問の手動チェックではロングテールのハルシネーションや権限抜けを検出できません。'
          }
        },
        successLogs: [
          '[GUARDRAILS] Pre-filter ACL＋Grounding 拒否制御＋ゴールデンセット回帰評価ゲートを有効化'
        ],
        takeaway: 'RAG の誤答調査では、まず「検索が正しい文書を取れていない（または余計な文書を取った）のか、生成が勝手に脚色したのか」を切り分けます。権限は検索前にロックし、品質はゴールデンセットで測ります。'
      },
      defense: {
        predictPrompt: 'リリース前予測：検索前 ACL とゴールデンセットを整えた後でも、法務部門がこれまで「公開」だった規約ドキュメントを「社内極秘」へ変更した場合、RAG システムのどこにセキュリティ上のタイムラグ脆弱性が生じやすいですか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: 'ベクトル DB 内の既存インデックスのメタデータが即時同期されず（Index Staleness）、極秘変更後もしばらく社外ロールから検索できてしまう',
            explanation: '企業向け RAG 実務で最も厄介な急所を突いています！インデックス作成時の ACL 付与だけでなく、イベント駆動の権限同期パイプラインや、検索後に権威ある権限ストアへ再照合する二重チェックが重要です。'
          },
          b2: {
            label: 'Vector Search は英語しか保存できず、日本語ファイル名に変えると全件無効になる',
            explanation: '多言語 Embedding モデルは日本語に対応しています。本当のリスクは権限メタデータの同期遅延です。'
          },
          b3: {
            label: 'temperature を下げるとデータベースの暗号化が自動解除される',
            explanation: 'temperature は生成時のサンプリング多様性を制御するだけで、暗号化とは無関係です。'
          }
        },
        selfCheckPoints: [
          'ACL を検索前に強制適用し、ドキュメント権限変更後のインデックス同期遅延も考慮しているか？',
          '評価レポートで「検索再現率（Recall）」と「生成忠実度（Faithfulness）」を別々に集計しているか？',
          '敵対的な権限越境プロンプトのテストケースを評価セットに含めているか？'
        ],
        deployLogs: [
          '[EVAL-GATE] Golden set 150 cases passed | ACL penetration 0/30 leaked | Faithfulness 99.1%'
        ],
        interview: {
          role: 'Principal Applied AI Engineer（L4 面接官）',
          question: '「本番 RAG システムの誤答率が突然 4% から 18% に跳ね上がったとき、どのように切り分けて診断・計測を進めますか？」',
          options: {
            q1: {
              label: '誤答サンプルを 2 つに分類します。① 検索層の失敗（正解チャンクが top_k に入っていない → チャンク分割・Embedding・フィルタ・インデックス鮮度を調査）、② 生成層の失敗（正解は渡っているのに曲解・捏造 → プロンプト競合・コンテキストノイズ・モデル更新を調査）。原因別に修正し、ゴールデンセットで回帰がないことを確認します。',
              explanation: '検索と生成を切り離して原因帰属し、ゴールデンセットをリリースゲートにする——まさに L4 AI エンジニアの体系的なトラブルシューティングです。'
            },
            q2: {
              label: 'まずより高価な上位モデルへ差し替え、プロンプトを 2 倍に伸ばして誤答率が下がるか様子を見ます。',
              explanation: '検索段階で正しい文書が取れていなければ、どれほど高価なモデルに変えても正解は生成できません。'
            },
            q3: {
              label: '取りこぼしをなくすため top_k を 5 から 100 へ引き上げ、すべてコンテキストに詰め込みます。',
              explanation: '闇雲に top_k を増やすとノイズ過多になり、コスト悪化とモデルの注意分散を招きます。'
            }
          }
        }
      },
      blueprint: {
        title: 'エンタープライズ安全 RAG＆分離評価パイプライン',
        pattern: '検索前 ACL Pre-filter + 権限変更の同期 + Grounding／拒否しきい値 + 検索／生成分離のゴールデンセット評価。',
        antiPattern: '無フィルタで全量検索しプロンプト文面だけで「漏らすな」と指示すること、および定量評価なしのリリース。',
        checklist: [
          '無権限ユーザーの Prompt Context には機密データを 1 文字も入れない',
          'Retrieval Recall・Faithfulness に加え、レイテンシと 1 問あたりコストを併せて追跡する',
          '信頼度や根拠が低いときは憶測で約束せず、明確に拒否して有人窓口へ繋ぐ'
        ],
        references: [
          { label: 'Google Cloud 公式ドキュメント — AI と機械学習（Vertex AI）', url: 'https://docs.cloud.google.com/docs/ai-ml?hl=ja' },
          { label: 'Google Cloud Learn — Generative AI 学習パス', url: 'https://cloud.google.com/learn' }
        ]
      }
    },

    'INC-403': {
      level: 'L4 総仕上げ',
      title: '最終演習：エージェント型オープンデータレイクハウス本番総点検',
      subtitle: 'BigLake・Cloud Run・Vertex AI と Antigravity ガードレールを統合し、高並列・コスト・セキュリティの総合試験を突破せよ',
      serviceTags: ['Architecture Center', 'BigLake', 'Vertex AI', 'Antigravity'],
      primer: {
        summary: '最終総点検！これまで L0 から L4 で学んだ全知識を、企業向け「エージェント型オープンデータレイクハウス（BigLake + Cloud Run + Vertex AI + Antigravity ガードレール）」に統合し、セキュリティ・コスト・エージェント制御に潜む 3 つの致命的設定を一気に摘出します。',
        terms: [
          { term: 'BigLake オープンデータレイクハウス', meaning: 'GCP のマルチクラウド対応オープンデータ基盤。行／列レベルの権限とクエリ統制を一元管理します。' },
          { term: 'HITL（Human-in-the-loop）', meaning: '高リスクな本番書き戻し処理に人手承認ゲートを必須化し、オフラインゴールデンセットとカナリア検証で安全にモデル更新する仕組み。' }
        ],
        tip: '致命的な地雷は全部で 3 行あります。`runtime`（権限）、`data_layer`（コスト上限）、`agent_control`（書き込み承認）に 1 つずつ潜んでいます！'
      },
      brief: {
        alertTime: '20:00 UTC+8',
        environment: 'starisle-enterprise-lakehouse (Go-Live Readiness Review)',
        symptom: '明日朝 9 時にスターアイル・クラウドの次世代「エージェント型 AI オープンデータレイクハウス」（GCP Cloud Architecture Center のリファレンス構成準拠）が本番稼働する予定だが、直前の負荷・セキュリティ総合演習で致命的な設定ミスが複合発見された！',
        businessImpact: 'このままリリースすれば、稼働最初の 1 時間でコスト暴走・クロステナント情報漏洩・無承認データ書き換えが同時発生する。',
        initialLogs: [
          '[GO-LIVE-AUDIT] Checking 4 pillars: Data Lakehouse, Runtime, Agent Loop, Verification',
          '[FAIL] Lakehouse agent queries raw BigLake tables with no bytes cap & shared owner SA',
          '[FAIL] Autonomous action pipeline executes write-back without approval gate or eval regression'
        ]
      },
      triage: {
        prompt: '最終レビュー：以下の本番リリース総設定 YAML を精査し、「データ統制・コスト・エージェント安全性を同時に侵害している」致命的な 3 行を選択したうえで、最終是正案を選んでください。',
        fileName: 'release/agentic-lakehouse-prod.yaml',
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
        lineHints: {
          4: '実行 ID に共有の project-owner サービスアカウントを使っており、侵害されるとプロジェクト全体が乗っ取られる',
          9: 'BigQuery/BigLake の maximum_bytes_billed が無制限（0）になっており、クエリ 1 本で月間予算が吹き飛ぶ',
          13: '本番システムへの書き戻しアクションに対する人手承認ゲートが無効化されている'
        },
        options: {
          a: {
            label: 'スケジュール優先でこのままリリースし、1 週目の請求書とエラーログを見てから徐々に権限を絞る',
            logOutput: ['[SIM] Go-live disaster: unbounded query burned $1,900 and agent wrote unverified records to prod!'],
            explanation: 'セキュリティとコストのハード上限は絶対に「後付け」してはいけません。わずか 10 分の穴でも不可逆な重大インシデントになります。'
          },
          b: {
            label: '3 点を一括是正する：最小権限の専用 SA へ差し替え（BigLake の行／列レベル統制と連携）、適切な `maximum_bytes_billed`＋Dry-run を設定、高リスク書き込みに人手承認ゲートを有効化し、正しく設計済みの並列上限とゴールデンセット評価はそのまま維持する',
            logOutput: ['[SIM] ALL 4 PILLARS GREEN: Least-privilege SA, bounded BigLake queries, HITL write gate & evals active!'],
            explanation: '見事な総仕上げです！これまでの 11 チケットで身につけた Antigravity ガードレール、GCP IAM、Cloud Run キャパシティ、BigQuery/BigLake 統制、RAG/Eval がすべて一つの本番稼働システムとして繋がりました。'
          },
          c: {
            label: 'レイテンシ短縮のため、`golden_eval_gate` と `row_level_access_policy` も併せて無効化する',
            logOutput: ['[SIM] Removing row-level policy and eval gate caused immediate cross-tenant leak and regression!'],
            explanation: 'その 2 項目は正しく設計されていた保護機構であり、オフにすれば自ら防壁を破壊することになります。'
          }
        },
        successLogs: [
          '[OK] 実行 ID を独立した最小権限 SA（静的キーなし）へ差し替え完了',
          '[OK] BigLake クエリに行レベル統制＋500MB ハード上限を適用、書き戻しは HITL 承認必須化'
        ],
        lineBreakdown: '4 行目の共有 `project-owner` は最小権限の原則を破り、9 行目の `maximum_bytes_billed: 0` は AI エージェントによる無制限スキャンを許し、13 行目の人手承認無効化はハルシネーションによる本番データ汚染を招きます。一方、5–6 行目・10 行目・12 行目・14 行目は健全な設定であり、レビューでは「直すべき箇所」と「残すべき箇所」を正確に見極めることが重要です。'
      },
      guardrails: {
        prompt: '最終設計：企業向け「エージェント型 AI オープンデータレイクハウス」のエンドツーエンド 3 層ライフサイクルを正しいコンポーネントに割り当ててください。',
        slots: {
          'slot-1': 'オープンデータ＆細粒度ガバナンス層',
          'slot-2': '弾力的な推論＆制御されたエージェント実行層',
          'slot-3': 'リリース前後の継続的品質フィードバックループ'
        },
        cards: {
          'c-biglake': {
            title: 'BigQuery + BigLake（統一的な行／列権限制御＋予算上限）',
            tag: 'Data Lakehouse',
            detail: 'マルチクラウド／オープンフォーマット横断でアクセス権とスキャンコストを一元統制',
            wrongReason: 'オープンレイクハウスの統一権限とコスト統制は BigQuery / BigLake 層が担います。'
          },
          'c-runtime': {
            title: 'Cloud Run（プライベート接続）+ Vertex AI + 有界 Agent Loop',
            tag: 'Agent Runtime',
            detail: '独立 SA、ステップ／予算上限、読み取りと書き込み承認の明確な分離',
            wrongReason: 'サービス実行・モデル推論・エージェント制御は Runtime 層に属します。'
          },
          'c-loop': {
            title: '多層検証（Unit/Contract/Browser）+ ゴールデンセット回帰 + Flow/Audit 監視',
            tag: 'Verification',
            detail: '定量指標でリリースの可否を判定し、異常時は自動ロールバック',
            wrongReason: 'リリース前検証から本番観測までを一貫して繋ぐのが品質フィードバックループです。'
          },
          'c-monolith-key': {
            title: '万能アカウント 1 つ＋無承認自動書き込み＋予算上限なし',
            tag: 'Anti-pattern',
            detail: '最速リリース優先ですべてのガードレールを外す',
            wrongReason: 'SLA・コスト・セキュリティの三重 P0 インシデントを同時に引き起こします。'
          },
          'c-manual-copy': {
            title: '毎日手作業で CSV をエクスポートしメール添付でモデルへ貼り付ける',
            tag: 'Anti-pattern',
            detail: 'データガバナンスを迂回した人力データ移送',
            wrongReason: 'スケールしないだけでなく、監査不能な機密漏洩の温床になります。'
          }
        },
        successLogs: [
          '[GUARDRAILS] 企業向けエージェント型レイクハウスの 3 層ライフサイクル防壁がすべて合格！'
        ],
        takeaway: '本物の L4 システムは単一の最強モデルで作るのではなく、「データ統制・クラウド基盤・有界エージェント・定量検証」を組み合わせ、失敗しても大事故にならない全体構造として設計します。'
      },
      defense: {
        predictPrompt: '最終リリース前予測：稼働から 1 か月安定運用できたところで、コストを 40% 下げるため基盤 LLM をより高速な新モデルへ切り替える計画が持ち上がりました。隠れた品質劣化を防ぐ最もプロフェッショナルな切替手順はどれですか？',
        minReasonLength: 12,
        boundaryOptions: {
          b1: {
            label: 'まずオフラインのゴールデンセットで全面的な回帰比較（正答率・ツール呼び出し適合率・拒否率・p95 レイテンシ・1 リクエスト単価）を行い、合格後に 10% カナリア配信＋自動ロールバック基準付きで段階切替する',
            explanation: 'これぞ定量的なモデル更新規律をクラウド・エージェント基盤全体へ引き上げた姿です！感覚ではなく証拠で切り替えます。'
          },
          b2: {
            label: '新バージョンは旧版より良いはずなので、環境変数を書き換えて一気に 100% トラフィックを切り替える',
            explanation: '新モデルは特定のツール呼び出し形式や境界条件での拒否挙動にドリフトが出やすく、100% 一括切替は極めて危険です。'
          },
          b3: {
            label: '価格が 40% 安くなるなら、評価結果を見ずにそのまま切り替えてしまってよい',
            explanation: '推論コストを 40% 浮かせて誤答や情報漏洩を招けば、失う信用と損失は節約額をはるかに上回ります。'
          }
        },
        selfCheckPoints: [
          'モデル更新・プロンプト改定・チャンク変更のたびに統一されたゴールデンセット比較表を出しているか？',
          '単一スコアだけでなく「品質＋レイテンシ＋コスト＋セキュリティ適合」の 4 軸で評価しているか？',
          'カナリア配信に自動ロールバック条件（Failure Criteria）を事前定義しているか？'
        ],
        deployLogs: [
          '[GO-LIVE] starisle-agentic-lakehouse v1.0 PASSED ALL GATES!',
          '[METRICS] SLA 99.98% | Query Cost within 18% of budget | Security Audit 0 Critical'
        ],
        interview: {
          role: 'VP of Engineering（最終 L4 面接官）',
          question: '「最後の質問です。『AI を使って動くシステムを作れる（L3）』から、『企業向けクラウド・エージェント基盤を独力で設計・レビューし、責任を持って本番稼働させられる（L4）』へ進むうえで、最も本質的な分水嶺は何だと思いますか？」',
          options: {
            q1: {
              label: '「動くかどうか」だけで判断せず、コードとクラウド設定を自ら行単位で読み解き、リスクをモデルの外側（サンドボックス／IAM／予算上限／多層検証）で構造的に封じ込め、失敗時や境界条件でも制御下に収まることを再現可能な定量データで証明できる点です。',
              explanation: '全ステージ制覇おめでとうございます！これこそ本オンコール実践トレーニングの核心であり、L4 へと飛躍するための最強のエンジニアリング防波堤です。'
            },
            q2: {
              label: 'すべての GCP 製品名と最新モデルのパラメータ数を暗記していることです。',
              explanation: '用語の暗記だけでは、午前 3 時の障害ログを読み解き、コード欠陥を特定してガードレールを設計することはできません。'
            },
            q3: {
              label: 'AI を一切使わず、すべてのコードを完全に手書きすることこそが L4 です。',
              explanation: 'L4 とは AI を自在に活かして生産性を引き上げつつ、自らの目で読解・検証・デバッグし、システム全体の安全境界を設計できる実証力を持つことです。'
            }
          }
        }
      },
      blueprint: {
        title: '企業向けエージェント型オープンデータレイクハウス全体設計',
        pattern: 'BigQuery/BigLake 細粒度ガバナンス + プライベート Cloud Run/Vertex AI + 有界 Agent Loop + ゴールデンセットによる定量モデル更新ループ。',
        antiPattern: 'プロトタイプ段階の万能アカウント・無制限クエリ・無承認自動書き込みをそのまま本番へ持ち込むこと。',
        checklist: [
          'セキュリティ：独立最小権限 SA、静的キー廃止、検索前 ACL、書き込み HITL ゲート',
          'コスト：トークン作業セット最適化、Cloud Run 容量上限、BigQuery `maximum_bytes_billed`',
          '品質：Unit/Contract/Browser 多層検証＋オフラインゴールデンセット＋カナリア自動ロールバック基準'
        ],
        references: [
          { label: 'Google Cloud アーキテクチャ センター（日本語）', url: 'https://docs.cloud.google.com/architecture/?hl=ja' },
          { label: 'Antigravity Docs — Learn overview', url: 'https://antigravity.google/docs/learn/' },
          { label: 'Google Cloud Learn — コース＆認定資格', url: 'https://cloud.google.com/learn' }
        ]
      }
    }
  };
});
