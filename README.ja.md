# コンテキスト諸島 3.0：第一原理 CS 基礎 × 進化し続ける生成 AI 共学ハブ

[English](README.md) · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · **日本語**

**インストール不要・ブラウザを開くだけですぐ学べる** 4 言語対応（English・繁體中文・简体中文・日本語／トップ画面からワンクリック選択・進捗完全共有）の非営利オープンソース学習プラットフォームです。**第一原理思考**・**オクタリシス（Yu-kai Chou 提唱）**・**ポモドーロ（Francesco Cirillo）**・**複利スノーボール（`1.01^n`、James Clear）**・**間隔反復復習**を組み合わせ、未経験から L4 クラウド＆AI エージェント設計まで 1 日 15 分で積み上げられます。出典と一次情報の完全一覧は [SOURCES.md](SOURCES.md) を参照してください。

- **オンラインでプレイ（日本語）**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>
- **English (Default)**：<https://shanheguanjia-l.github.io/context-islands/>
- **繁體中文**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **简体中文**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>

## 2 つのワールド構成：不変の CS 基礎 × 継続更新される AI

| ワールド | ライフサイクル | カリキュラム範囲 | 更新方針 |
| :--- | :--- | :--- | :--- |
| **🏛️ CS 基礎諸島** | **Evergreen（不変）** | 全 11 講座：0 と 1・論理ゲート → CPU/メモリ/OS → 微積分・線形代数・離散数学 → データ構造と Big-O → LeetCode 6 思考 → HTTP/API・Git・SQL（ACID） | Harvard CS50、Nand2Tetris、3Blue1Brown、VisuAlgo、MIT OCW など世界最高水準の無料一次教材と連携 |
| **🚀 生成 AI 進化諸島** | **Rolling（継続更新）** | 全 9 講座：ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → テスト＆AI Eval → 10 分実践タスク | 最前線モデルとオープンソース動向に合わせてメンテナーが継続更新（定期実行や AI による講座の自動書き換えはなし） |
| **🎮 クラウド＆AI 指令室 RPG** | **実践障害対応** | 5 セクター × 15 インシデント（行単位トリアージ → ガードレール構築 → 事前予測＆L4 面接試問） | Google Antigravity・Google Cloud Learn・GCP 公式ドキュメント準拠 |
| **📡 AI 最前線レーダー** | **継続検証** | 一次情報に基づき検証した公開日付き AI タイムライン | [sources.json](src/data/sources.json)（公式 6 ソース＋コミュニティ RSS ミラー 1 件）を巡回し、自動テストとリンク検査を通過した後にメンテナーが反映 |

## オフライン実行とテスト

- **オフライン実行**：ダウンロードして `index.html` をダブルクリック（ビルド不要・外部 JavaScript／CSS ライブラリ不要・API キー不要・`localStorage` 保存＆JSON バックアップ対応）。テーマ用フォントはオンライン時に Google Fonts から読み込み、オフライン時はシステムフォントに切り替わります。
- **4 種類の外観テーマ**：陽だまり群島（既定）、和紙の書斎、夜間作戦室（従来のダーク）、ドット絵RPG。上部バーの 🎨 メニューで切り替え（`localStorage` に保存）、または URL の `?theme=sunny-archipelago | warm-paper-study | tactical-night | cozy-pixel-rpg`。4 テーマとも 4 言語で文字コントラストを測定し、WCAG AA を満たしています。
- **ローカルプレビュー**：`python3 -m http.server 8791`
- **自動テスト（Node.js 22+）**：`node --test tests/*.test.js`
- **レーダー巡回ワークフロー**：[.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml) は**手動実行のみ**（`workflow_dispatch`、定期実行なし）・読み取り専用権限で、オープンソース AI 動向の読み取り専用スキャン（`node tools/auto_evolve.js --dry-run`）、リンク切れ検査、テストゲートの 3 つだけを行います。AI による講座の書き換え、ファイルの書き戻し、`main` への push はしません。
- **ローカル公開前チェック（準備のみ・公開しない）**：`node tools/auto_publish.js`（簡体字同期・全テスト・4 言語リンク検査・シークレットスキャンを実行し、変更概要（git status／diff --stat）と、リポジトリ所有者の承認後に手動で実行する commit・push コマンドを表示。`--commit` を付けるとローカル commit のみ作成）。このツールは `git push` も `gh` コマンド（gh の既定アカウント切り替えを含む）も一切実行しません。`--push` はエラーになります。

## 貢献

問題の報告、レッスンの提案、修正を歓迎します。まず[貢献ガイド](CONTRIBUTING.ja.md)と[行動規範](CODE_OF_CONDUCT.md)をお読みください。

## ライセンス

[MIT ライセンス](LICENSE) の下で公開されています。詳細は [LICENSE](LICENSE) を参照してください。

すでに公開済みの旧バージョン（V3.3 以前）は引き続き CC BY-SA 4.0 です。このバージョンから MIT に変更しました。

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) は Contributor Covenant 2.1 を翻案したもので、MIT ライセンスの対象外です。Contributor Covenant 本来のライセンス条件に従います。
