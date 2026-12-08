# コンテキスト諸島への貢献

**他の言語：** [English](CONTRIBUTING.md) · [繁體中文](CONTRIBUTING.zh-TW.md) · [简体中文](CONTRIBUTING.zh-CN.md)

コンテキスト諸島の改善にご協力いただきありがとうございます。本プロジェクトは非営利のオープンソース教材です。このガイドは 4 言語とも同じ内容です。食い違いを見つけた場合は issue でお知らせください。

参加することで、[行動規範](CODE_OF_CONDUCT.md)に従うことに同意したものとみなします。

## 1. 問題の報告・内容の提案

次の 2 つの issue フォームのいずれかを使ってください。

- **[問題・古くなった内容の報告（Report an Issue or Outdated Content）](../../issues/new?template=report.yml)**：リンク切れ、分かりにくいレッスン、誤った解答、古くなったツールの挙動、翻訳の問題。レッスン／ミッション ID（例：`CS-001`、`AI-003`、`OPS-001`）を記入してください。
- **[新しいインシデントミッション・レッスンの提案（Propose a New Incident Mission or Lesson）](../../issues/new?template=case.yml)**：実際の障害シナリオに、第一原理による診断とガードレール、公式またはオープンソースの参考資料を添えてください。

実在する企業のデータ、個人情報、認証情報、社内ホスト名は絶対に含めないでください。架空または匿名化したデータ（`.example` ドメイン）を使ってください。

## 2. カリキュラムの変更

- **レッスン・ミッション本文**：原文は繁体字中国語で、`src/data/`（`tracks.js`、`sector*.js`、`primers.js`、`radar-feed.js`）にあります。
- **英語・日本語**：`src/i18n/` の上書きデータ（`en-*.js`、`v3-en-*.js`、`ja-*.js`、`v3-ja-*.js`、`ui.js`、`v3-ui.js`）です。
- **簡体字中国語**：`python3 tools/build_zh_hans.py` が OpenCC で繁体字から生成します（`src/i18n/zh-hans-data.js` と `src/i18n/v3-zh-hans.js` に出力）。生成ファイルは手で編集せず、原文かスクリプト内の用語対応表を直してください。
- **出典**：新しい事実・引用・理論・外部リンクには、一次情報または公式の出典が必要です。新しい参考資料を加える場合は [SOURCES.md](SOURCES.md) に追記してください。
- インストール不要の方針を守ってください。JavaScript／CSS の外部 CDN、API キー、ビルド手順は追加しません。

## 3. 4 言語は必ず同期させる

ユーザーに見える変更は、同じ pull request の中で**英語・繁体字中国語・簡体字中国語・日本語**のすべてに反映してください。レッスン、UI の文言、4 つの README（`README.md`、`README.zh-TW.md`、`README.zh-CN.md`、`README.ja.md`）が対象です。書けない言語がある場合は pull request にその旨を書いてください。メンテナーや他の貢献者が手伝います。4 言語がそろうまではマージしません。英語に未翻訳の中国語・日本語が残っていると `tests/i18n.test.js` が失敗します。

## 4. ローカルで実行するチェック（Node.js 22 以上）

```bash
node --test tests/*.test.js     # 全テスト：100% 合格が必須
node tools/check_links.js       # 外部リンクの健全性チェック（ネットワークが必要）
```

`tools/check_links.js` は `docs/link-health-report.json` を書き換えます。リンクの変更がその pull request の一部である場合だけコミットしてください。`bot-guarded`（HTTP 401／403／429 など）と表示されるリンクは通常ブラウザでは開けます。`broken`（404／410 または接続失敗）は必ず修正してください。

## 5. Pull request と公開

- pull request のチェックリスト（テスト、4 言語の同期、出典、UI 変更のスクリーンショット）を記入してください。
- 1 つの pull request では 1 つのテーマに絞り、ユーザーに見える変更は [CHANGELOG.md](CHANGELOG.md) に 1 行追加してください。
- **マージ、`main` への push、公開はメンテナーが判断します。** pull request を出しても必ずマージされるとは限りません。また、このリポジトリの自動化ツールが自分で push することはありません（`tools/auto_publish.js` は公開の準備だけを行います）。

## 6. ライセンス

貢献した内容は、本プロジェクトと同じ [CC BY-SA 4.0](LICENSE) で提供されることに同意したものとみなします。
