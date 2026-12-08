# Changelog

## 2026-12-08 — 授權改為 MIT（License changed to MIT）
- 已發出的舊版本（V3.3 以前）仍是 CC BY-SA 4.0；從這個版本起改為 MIT。Releases already published (V3.3 and earlier) remain under CC BY-SA 4.0; starting with this version, the project is licensed under MIT.
- `LICENSE` 換成標準 MIT 全文；4 語 README 授權段落、4 語 CONTRIBUTING、`SOURCES.md`（專案圖示）與網站頁尾 4 語文字（`src/i18n/v3-ui.js` 的 `footerCredit`）都改成 MIT。
- `CODE_OF_CONDUCT.md` 改寫自 Contributor Covenant 2.1，屬第三方文字，不適用 MIT，仍依 Contributor Covenant 原本的授權條款；README 與 `SOURCES.md` 已註明。

## 2026-12-08 — 停用按鈕與已放入護欄卡看得清楚；暖紙底紋不再吃掉小標籤對比；手機關卡頁不再橫向捲動；auto_evolve.js 擋未知參數；分享預覽圖
- 停用按鈕（例如判讀過關後的「靜態掃描提示」）：拿掉整顆 `opacity: 0.45`，改成不透明的灰底（`--bg-elevated`）、虛線框、次要文字色 `--text-muted`、禁止游標；像素掌機另外拿掉硬邊陰影。字的對比（含透明度實測）：陽光 2.13 → 5.02、暖紙 2.20 → 4.97、戰情 2.50 → 5.31、像素 2.29 → 5.32。
- 已放入欄位的護欄卡：拿掉整張 `opacity: 0.4`，改成虛線框＋新增四語「已放入／已放入／Placed／配置済み」標記，卡名和說明用 `--text-muted`。最低對比：陽光 1.89 → 7.10、暖紙 1.91 → 6.79、戰情 2.16 → 6.11、像素 2.00 → 6.75。
- 暖紙書房：點格底紋從 `#ddd2bd` 淡化成 `#e5dccb`；等級徽章、P0／P1 徽章、步驟晶片、「30 秒白話」卡底下墊一層不透明紙色 `--bg-surface`，底紋不再透出來。字壓在點上的最差對比：P0 3.66（實測頁面上 5.04）→ 5.29、等級徽章 3.71 → 5.29、L0 徽章 4.29 → 6.13、P1 4.14 → 5.93、步驟晶片（已完成）4.13 → 5.93、「30 秒白話」標題 4.07 → 5.91、展開／收合 4.31 → 6.27、`hero-kicker` 4.34 → 4.78。
- 手機（≤980px）單欄版面：`grid-template-columns` 從 `1fr` 改成 `minmax(0, 1fr)`。舊版關卡頁在 390px 會被長程式碼撐寬、橫向捲動到 535～967px（基準版 16/16 個關卡頁組合都有），現在 0。
- Playwright 實測 4 主題 × 4 語言 × 1440／390px × 9 個畫面（總覽、CS、AI、實戰 RPG、雷達、架構圖鑑、課程頁、判讀過關的關卡頁、放過護欄卡的關卡頁），共 288 個畫面、約 3.7 萬個文字元素：低於 4.5:1 的一般文字 99 種 → 0；修改前後同一元素逐一比對 28,848 筆，沒有任何一筆對比下降；0 橫向捲動；0 主控台錯誤（只有量測換頁時中斷的 Google Fonts 下載）。
- `tools/auto_evolve.js`：不認得的參數（例如 `--dryrun` 打錯）現在立刻報錯、結束碼 2，不連網、不寫檔；`--help`／`-h` 只印用法。舊版會忽略打錯的參數，直接連網並可能寫回 `src/data/radar-feed.js`。新增 `tests/auto-evolve-cli.test.js`（用前置載入把連網和寫檔換成立即中止，證明這兩種情況都沒碰到）。
- 分享預覽圖：新增 `assets/og-image.png`（1200×630），`index.html` 加 Open Graph 與 X 卡片標籤，文字跟現有 `<title>`／description 一致；新增 `tests/og-meta.test.js`。
- `tests/design-audit.test.js` 加停用元件不准用 opacity、`--text-muted` 對兩種卡片底色 ≥ 4.5:1、「已放入」四語、暖紙底紋點與小標籤墊底的檢查。

## 2026-12-08 — 雷達圖標籤放大到 12px 以上；「反模式陷阱：」紅字對比補到 4.5:1
- 雷達圖（實戰 RPG 分頁）：標籤原本寫 8.8 單位、SVG 畫成 180px（viewBox 220 寬），實際只剩 7.2px。現在所有主題共用 240px 寬、標籤 11.5 單位（寫在 `src/ui/render-board.js` 的 SVG 屬性），實際約 12.55px；像素掌機原本的個別設定併進 `styles/app.css`，也拿掉它的 `overflow: visible`（標籤本來就在畫布內）。
- 關卡完成頁與架構圖鑑的「反模式陷阱：」改用既有的文字專用紅色 `--text-danger`（淺色主題 `#be123c`、戰情深夜 `#fda4af`），不再用給邊框／底色的 `--status-danger`；全站共用的 `--status-danger` 沒動。
- Playwright 實測 4 主題 × 4 語言 × 1440／390px（32 格，15 關完成頁都量）：雷達標籤 7.2px → 12.55px（陽光、暖紙、戰情；像素掌機維持 12.55px），標籤沒有重疊、沒有超出 SVG、沒有撞到右側列表、沒有橫向捲動；「反模式陷阱：」對比 陽光 4.55 → 6.08、暖紙 4.40 → 5.88、戰情 4.45 → 8.64、像素 4.55 → 6.09；0 個 JS 錯誤。
- 新增 `tests/design-audit.test.js`：雷達標籤實際字級 ≥ 12px、四語標籤落在畫布內不重疊、反模式標題用 `--text-danger`、4 套主題 `--text-danger` 對卡片底色 ≥ 4.5:1。

## 2026-12-08 — Correction: the radar workflow is manual and read-only, not an automatic 3-day evolution
- Earlier entries and texts described an "automated 3-day GitHub Actions evolution" / "Zero-Touch Auto-Evolve" that updates the AI lessons by itself. That is not what the project does. `.github/workflows/auto-evolve.yml` only runs when triggered manually (`workflow_dispatch`, no schedule), has read-only permissions, and does three things: a read-only dry-run scan of open-source AI news, a dead-link check, and the test gate. It does not use AI to rewrite lessons, does not write files back, and does not push to `main`.
- Corrected the wording to match in the 4 READMEs, `docs/design-spec.md`, `SOURCES.md`, `index.html`, the site's UI text in all 4 languages (`src/i18n/`, `src/data/tracks.js`, `src/data/radar-feed.js`, `src/data/sources.json`), and code comments / test names. Text only; no behavior changed. `scheduleCron` in `sources.json` is kept as an unused reserved field and is not wired to any schedule.
- The v3.0 entry below keeps its original wording, with a correction note added.

## 2026-12-08 — Community health files
- Added `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1; reports go through GitHub private vulnerability reporting or a detail-free issue, no personal contact details), `CONTRIBUTING.md` with matching `CONTRIBUTING.zh-TW.md` / `CONTRIBUTING.zh-CN.md` / `CONTRIBUTING.ja.md` (issue forms, where curriculum text lives, four-language sync, local checks, maintainers decide merging and publishing), and `.github/pull_request_template.md` (tests, four-language sync, sources, screenshots). All four READMEs link to the guide.

## 2026-12-08 — Page no longer goes blank when the browser blocks site storage
- When a browser blocks `localStorage` (some private modes, Safari "Block all cookies"), simply reading `window.localStorage` threw a `SecurityError` in `src/i18n/index.js` and the whole page stayed blank. All storage access (language, theme, progress — including spaced-repetition schedule, Pomodoro/streak stats and imported backups, which live in the saved state) now goes through the new `src/engine/safe-storage.js`: every read/write is wrapped in try/catch and falls back to in-memory storage, so the page keeps working for the current tab. When saving is impossible, a one-line notice appears under the top bar in all 4 languages, pointing to Export.
- Measured with Playwright (local files, `window.localStorage`/`sessionStorage` getters made to throw): 4 themes × 4 languages × 6 pages (home + CS Core, GenAI Path, Ops RPG, AI Radar, Playbook) went from 0/96 to 96/96 rendering with no uncaught errors; the "readable but `setItem` throws" case also works. Normal browsers are unchanged: 96/96, no notice, and language/theme/progress still persist across reloads.
- Added `tests/safe-storage.test.js` (blocked getter, quota errors, normal pass-through, no direct `localStorage` access outside `safe-storage.js`, 4-language notice text); `tests/theme.test.js` now expects the in-memory fallback instead of `null`.

## 2026-12-08 — Mobile snowball pill on one line; Warm Paper Study serif dropdowns
- Mobile (≤640px) HUD: the snowball pill (`❄️ x1.00 🔥 0d`) now stays on one line instead of stacking into two. Tighter gaps/padding keep all three metric short labels untruncated at 390px; at ≤380px (e.g. 360px) the side padding shrinks by 4px and the metric cells size to their content, so the English labels (`Budget`, `Shield`) also fit (previously `Budget` was cut off at 360px). Measured 4 themes × 4 languages × 360/390/1440px: snowball on one line in 48/48, no horizontal scroll (menu open or closed), 0 console errors. Text contrast: the measurement script reported 72 failures both before and after this change, but all 72 are one false positive counted repeatedly (6 pages × 4 languages × 3 widths): the Sunny Archipelago "CI3" brand badge, whose gradient background the script misread as 1.01:1. Checked by hand, that badge is about 5.2–5.5:1 and passes; there are no real contrast failures.
- Warm Paper Study: the language and theme dropdowns now use the theme's serif font instead of the browser's default sans. Simplified Chinese and Japanese pages use matching serif fonts (Songti SC / Hiragino Mincho ProN and their Noto Serif equivalents, falling back to Noto Serif TC); Traditional Chinese keeps Noto Serif TC.
- Added regression tests in `tests/hud-menu.test.js` and `tests/theme.test.js`.

## 2026-12-08 — Playbook locked blueprint cards: readable contrast
- Locked blueprint cards on the Playbook page no longer use `opacity: 0.5`; they now match the locked mission cards (dashed border, soft background, secondary title color). With opacity included, the lowest text contrast on these cards rose from 2.11–2.71:1 to 5.04–6.75:1 across the 4 themes (35 cards × 4 languages × 390/1440px measured).
- `tests/theme.test.js` now fails if any `.locked` rule in `styles/app.css` dims a whole card with `opacity`.

## 2026-12-08 — Design fixes: mobile HUD menu, paper italics, pixel font floor, locked-card contrast
- Mobile (≤640px) HUD: the brand and a new "☰ Menu" button share one row and the metrics (snowball + SLA/Budget/Shield, using short labels) fit on one row; pages, mode, export, import, language, and theme move into the menu (`aria-expanded`, `aria-controls`, Esc closes it and returns focus to the button). Measured at 390px, the top bar shrinks from 275–334px to 102–110px across 4 themes × 4 languages; the 1440px desktop layout is unchanged (108–119px).
- Warm Paper Study: the `.hero-kicker` italic now applies to English only; Traditional Chinese, Simplified Chinese, and Japanese render upright.
- Cozy Pixel RPG: every text element in the theme is at least 12px (metric bar, brand subtitle, badges, and the radar SVG labels, with the radar enlarged to 240px). The inline 11px hint in `render-incident.js` became the `.primer-toggle-hint` class so themes can override it.
- Ops RPG locked mission cards no longer use `opacity: 0.52`; they use a dashed border and a soft background instead. With opacity included, the lowest text contrast on a locked card rose from 2.19–2.50:1 to 5.04–5.56:1 across the 4 themes.
- Added `tests/hud-menu.test.js` (menu toggle, Esc, 4-language labels, CSS breakpoint) and regression checks for these fixes in `tests/theme.test.js`.

## 2026-12-08 — 4 visual themes, Sunny Archipelago as the new default
- Added a 🎨 theme selector to the top bar with four themes: **Sunny Archipelago** (new default, also for returning visitors who never picked one), **Warm Paper Study**, **Tactical Night** (the original dark look), and **Cozy Pixel RPG**. The choice is saved in `localStorage` (reads/writes wrapped in try/catch); `?theme=<id>` still overrides it. Labels are translated in all 4 languages.
- Moved every hard-coded color in `styles/app.css` into tokens (`styles/tokens.css`); themes live in `styles/themes.css` and `src/ui/theme.js`, which applies the theme before first paint and loads that theme's Google Fonts only when needed (system fonts offline).
- Accessibility: fixed the 15 WCAG AA text-contrast failures in Tactical Night (primary buttons, CI3 badge, muted text, red line flags) and added a visible `:focus-visible` ring for keyboard users. All 4 themes × 4 languages were measured with Playwright across the hub, onboarding, sandboxes, CS Core, GenAI Path, lessons, Ops RPG incidents, AI Radar, and Playbook, including selected/hover/pressed states; no horizontal scroll at 390px.
- Cozy Pixel RPG: Japanese headings use the DotGothic16 pixel font; Chinese headings fall back to the system sans because DotGothic16 lacks some Traditional/Simplified glyphs and would mix two typefaces in one line.

## 2026-12-08 — `tools/auto_publish.js` is now prepare-only
- The preflight tool now only prepares a release: it runs the gates (zh-Hans sync, `node --test tests/*.test.js`, link audit, secret scan), prints the change summary (`git status` / `git diff --stat`), and prints the `git commit` / `git push` commands for the repository owner to run manually after approving. `--commit` still creates a local commit only.
- Added a command guard: the tool refuses to run `git push` or any `gh` command (including switching the default gh account); `--push` is rejected.
- Added tests proving that no commit/push happens without a flag and that `gh auth switch` is never called. Test fixtures no longer contain real account names.

## 2026-12-07 — v3.2 English-First Internationalization & Unified 4-Language v3.1 Experience
- **English as Primary Language**: Promoted English to the default language across the web app, `README.md`, `CHANGELOG.md`, design spec, GitHub Actions workflows, Issue templates, and repository metadata.
- **First-Visit Language Picker Bar**: Added a prominent one-click language selector bar (`English`, `繁體中文`, `简体中文`, `日本語`) on first entry so visitors can immediately pick their preferred language with full shared progress.
- **Full 4-Language v3.1 Localization**: Translated all 20 Dual-World lessons (11 CS Core + 9 GenAI Frontier), all 3 interactive sandboxes, the AI Frontier Radar, Octalysis 8 drives, Pomodoro/Snowball telemetry, and Spaced Repetition UI into English, Traditional Chinese, Simplified Chinese (OpenCC), and Japanese.
- **Restored v3.1 Script Bundles & Hardened i18n Tests**: Fixed `index.html` script loading for all v3.1 modules and expanded `tests/i18n.test.js` to assert zero untranslated CJK characters in English across all 15 RPG missions, 20 Dual-World lessons, Radar items, Sandboxes, and UI dictionaries.

## 2026-12-07 — v3.1 Curriculum Expansion, 3 Interactive Sandboxes, Spaced Repetition & Link Auditor
- Expanded CS Core to 11 lessons (`CS-009` Discrete Math & Graphs, `CS-010` Databases & SQL ACID, `CS-011` LeetCode 6 Patterns) and GenAI Frontier to 9 lessons (`AI-008` Software Testing & AI Evals, `AI-009` 10-Minute Everyday Workflows).
- Added 3 zero-code interactive sandboxes (`src/ui/render-sandbox.js`): Binary Switchboard (`CS-001`), Algorithm Race `O(n)` vs. `O(log n)` (`CS-006`), and Context Rot & `/compact` Simulator (`AI-003`).
- Implemented Ebbinghaus Spaced Repetition (`1 → 3 → 7 → 21 → 60` days) and automated external link auditing (`tools/check_links.js`).

## 2026-12-07 — v3.0 Dual-World Architecture & Zero-Touch Auto-Evolve
- Split curriculum into **CS Core Islands (Evergreen)** and **GenAI Frontier Islands (Rolling)** while preserving the full 15-mission Cloud & Agent Ops RPG.
- Added First-Principles breakdown cards, Octalysis 8 Core Drives dashboard, Pomodoro timer (15/25/5 min), Compound Snowball (`1.01^n`), and automated 3-day GitHub Actions evolution (`tools/auto_evolve.js`, `.github/workflows/auto-evolve.yml`).
- **Correction (2026-12-08):** "Zero-Touch Auto-Evolve" and "automated 3-day GitHub Actions evolution" above are inaccurate. The workflow has no schedule: it runs only when triggered manually, with read-only permissions, and only does a read-only scan of open-source AI news, a dead-link check, and the test gate. It never edits lessons with AI or pushes to `main`. See the 2026-12-08 correction entry at the top.

## 2026-12-07 — v2.1 Four-Language Runtime i18n
- Added zero-dependency 4-language runtime switching (`en`, `zh-Hant`, `zh-Hans`, `ja`) with shared `localStorage` progress and URL `?lang=` support.

## 2026-12-07 — v2.0 Complete Gameplay Refactor (L0 → L4 War Room RPG)
- Refactored Context Islands into an interactive SRE Incident Command RPG covering 5 Sectors × 15 progressive missions aligned with Google Antigravity Learn, Google Cloud Learn, and GCP Docs.

## 2026-11-27 — v1.x Initial Release
- Original 12-week zero-basis Prompt & Context Engineering static course (preserved in Git history).
