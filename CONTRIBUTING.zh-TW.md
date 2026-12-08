# 參與脈絡群島

**其他語言：** [English](CONTRIBUTING.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [日本語](CONTRIBUTING.ja.md)

謝謝你幫忙改善脈絡群島！這是非營利的開源課程。本指南四種語言內容相同；若發現彼此不一致，請開 issue 告訴我們。

參與本專案即表示你同意遵守[行為準則](CODE_OF_CONDUCT.md)。

## 1. 回報問題或提案內容

請使用以下兩份 issue 表單之一：

- **[回報問題或過時內容（Report an Issue or Outdated Content）](../../issues/new?template=report.yml)**：死連結、看不懂的課、答案錯誤、工具行為已過時、翻譯問題。請填上課程／任務編號（例如 `CS-001`、`AI-003`、`OPS-001`）。
- **[提案新的事故任務或課程（Propose a New Incident Mission or Lesson）](../../issues/new?template=case.yml)**：真實世界的失敗情境，附第一性原理診斷、護欄，以及官方或開源參考資料。

請勿放入真實公司資料、個人資料、帳密或內部主機名稱。請使用虛構或去識別化的資料（`.example` 網域）。

## 2. 修改課程

- **課程與任務內容**：原文是繁體中文，放在 `src/data/`（`tracks.js`、`sector*.js`、`primers.js`、`radar-feed.js`）。
- **英文與日文**：覆蓋層在 `src/i18n/`（`en-*.js`、`v3-en-*.js`、`ja-*.js`、`v3-ja-*.js`、`ui.js`、`v3-ui.js`）。
- **簡體中文**：由 `python3 tools/build_zh_hans.py` 用 OpenCC 從繁體中文產生（寫入 `src/i18n/zh-hans-data.js` 與 `src/i18n/v3-zh-hans.js`）。請不要手改產生出來的檔案；要改就改原文，或改腳本裡的用語對照表。
- **出處**：每個新的事實、引言、理論或外部連結都要有一手或官方來源。若引入新的參考資料，請加進 [SOURCES.md](SOURCES.md)。
- 課程維持零安裝：不新增 JavaScript／CSS 外部套件、不需 API Key、不需建置步驟。

## 3. 四種語言必須同步

所有使用者看得到的改動，都要在同一個 pull request 裡同時改好**英文、繁體中文、簡體中文、日文**。這包含課程、介面文字，以及四份 README（`README.md`、`README.zh-TW.md`、`README.zh-CN.md`、`README.ja.md`）。如果你不會寫其中某種語言，請在 pull request 裡說明，維護者或其他貢獻者會協助；四語沒有到齊之前不會合併。英文裡若還留著沒翻譯的中日文字，`tests/i18n.test.js` 會失敗。

## 4. 本機要跑的檢查（Node.js 22+）

```bash
node --test tests/*.test.js     # 完整測試，必須 100% 通過
node tools/check_links.js       # 外部連結健康檢查（需要網路）
```

`tools/check_links.js` 會改寫 `docs/link-health-report.json`；只有連結改動本來就屬於你這次 pull request 時才提交這個檔案。標成 `bot-guarded`（HTTP 401／403／429 等）的連結通常用瀏覽器打得開；標成 `broken`（404／410 或連不上）的一定要修。

## 5. Pull request 與發布

- 請填寫 pull request 勾選清單（測試、四語同步、出處、介面改動附截圖）。
- 每個 pull request 只處理一個主題；使用者看得到的改動請在 [CHANGELOG.md](CHANGELOG.md) 加一行。
- **合併、推送到 `main`、發布都由維護者決定。** 開了 pull request 不代表一定會合併；本倉庫的自動化工具也從不自己推送（`tools/auto_publish.js` 只負責準備發布）。

## 6. 授權

貢獻即表示你同意你的貢獻採用與本專案相同的 [CC BY-SA 4.0](LICENSE) 授權。
