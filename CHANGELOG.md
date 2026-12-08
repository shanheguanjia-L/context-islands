# Changelog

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
