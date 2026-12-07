# コンテキスト諸島 2.0：ゼロから学ぶ L4 クラウド＆AI エージェント指令室

[繁體中文](README.md) ・ [English](README.en.md)

**インストール不要・ブラウザを開くだけですぐ遊べる** 4 言語対応（繁體中文・简体中文・English・日本語／右上から即時切替・進捗共有）のインタラクティブ学習ゲームです。**プログラミング未経験（L0）** からスタートし、Google Antigravity・Google Cloud Learn・GCP 公式ドキュメントに準拠した **L4 クラウド＆エージェント設計の実戦力** まで段階的に鍛えられます。

- **オンラインでプレイ（日本語）**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>
- **繁體中文**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **简体中文**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **English**：<https://shanheguanjia-l.github.io/context-islands/?lang=en>

## 2 つのスタートルート（L0 → L4）

- **🌱 ゼロから始める（L0 → L4 段階攻略）**：コード不要の **S0 入門ブートキャンプ** から開始。日本語のカスタマーサポートや議事録ケースで基礎を掴み、コメント付き YAML 設定の読解へ無理なく進めます。全 15 問に「**30 秒やさしく解説＆用語カード**」を標準搭載。
- **⚡ 開発・運用経験者（L3 → L4 自由スキップ）**：ワンクリックで**自由演習モード**を解放し、Antigravity のガードレール設計、Cloud Run 並列数計算、VPC フローログ、Terraform 誤削除防止、BigQuery コスト制御、Vertex AI RAG 権限設計へ直行できます。

## コアゲームプレイ：SRE インシデント指令室 RPG

架空企業「スターアイル・クラウド（StarIsle Ops、全データ架空・`.example` ドメイン使用）」のオンコール担当として、3 つの稼働指標を守りながら障害を解決します：

- **SLA 安定度（0–100%）**：可用性・品質・リグレッション防止
- **予算残量（0–100%）**：トークン効率・BigQuery スキャン上限・オートスケール制御
- **セキュリティ盾（0–100%）**：最小権限 IAM・キーレス認証・サンドボックス・情報漏洩防止

各ミッションは **3 段階ループ** で進行します（いずれかが 0% になると P0 緊急ロールバックが発生しますが、クリア済み記録は消えません）：

1. **ステージ 1｜行単位トリアージ**：プロンプト・設定・CLI・SQL・Python・HCL の中から原因行をクリックして特定し、正しい修正方針を選択（`-5%` 予算で静的スキャンヒント利用可）。
2. **ステージ 2｜ガードレール構築**：適切な防御コンポーネントをパイプラインの各スロットへ配置し、設計トレードオフを体感。
3. **ステージ 3｜デプロイ前予測＋口頭試問**：残存する境界リスクを予測して自分の言葉で記述（図鑑へ保存）→ カナリア検証 → L4 技術面接フォローアップに回答して **S / A / B** 評価と **5 軸スキルレーダー** を更新。

## 全 5 セクター × 15 ミッション

| セクター | レベル | ミッション一覧 | 準拠する公式教材 |
| :--- | :--- | :--- | :--- |
| **S0 入門ブートキャンプ** | L0 → L1 | `OPS-001` AI の回答が毎回変わる理由<br>`OPS-002` 記憶喪失とハルシネーション入門<br>`OPS-003` 初めての YAML 設定ファイル読解 | ゼロから入門 · [Antigravity Learn](https://antigravity.google/docs/learn/) |
| **S1 仕様とコンテキスト** | L1 → L2 | `INC-101` 曖昧な仕様による請求ロジック破損<br>`INC-102` コンテキスト肥大化と文脈喪失<br>`INC-103` 無限エージェントループと誤書き込み | [Antigravity Learn](https://antigravity.google/docs/learn/) |
| **S2 検証とセキュリティ** | L2 → L3 | `INC-201` 過剰モックによる本番ホワイトアウト<br>`INC-202` サンドボックス不在と危険コマンド実行<br>`INC-203` サービスアカウント鍵漏洩と過剰権限 | [Antigravity Guardrails](https://antigravity.google/docs/learn/verification-and-guardrails/) + [GCP Docs](https://docs.cloud.google.com/?hl=ja) |
| **S3 GCP 基盤・NW・IaC** | L3 → L4 | `INC-301` Cloud Run コールドスタートと課金急騰<br>`INC-302` プライベート GKE/VPC 通信遮断<br>`INC-303` Terraform ドリフトと本番 DB 削除危機 | [Google Cloud Learn](https://cloud.google.com/learn) + [GCP Docs](https://docs.cloud.google.com/?hl=ja) |
| **S4 レイクハウス＆AI** | L4 総仕上げ | `INC-401` BigQuery 単発クエリの予算超過<br>`INC-402` Vertex AI RAG の部門横断情報漏洩<br>`INC-403` 総点検：エージェント対応オープンレイクハウス | [GCP Architecture Center](https://docs.cloud.google.com/architecture/?hl=ja) + Vertex AI |

## オフライン実行とテスト

- **オフライン実行**：ダウンロードして `index.html` をダブルクリックするだけ（ビルド不要・API キー不要・`localStorage` 保存＆JSON バックアップ対応）。
- **ローカルプレビュー**：`python3 -m http.server 8791`
- **自動テスト（Node.js 18+）**：
  ```bash
  node --test tests/*.test.js
  ```

## ライセンス

[クリエイティブ・コモンズ 表示 - 継承 4.0 国際（CC BY-SA 4.0）](https://creativecommons.org/licenses/by-sa/4.0/deed.ja) の下で公開されています。詳細は [LICENSE](LICENSE) を参照してください。
