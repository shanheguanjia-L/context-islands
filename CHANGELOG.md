# Changelog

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

## 2026-12-07 — v2.1 Four-Language Runtime i18n
- Added zero-dependency 4-language runtime switching (`en`, `zh-Hant`, `zh-Hans`, `ja`) with shared `localStorage` progress and URL `?lang=` support.

## 2026-12-07 — v2.0 Complete Gameplay Refactor (L0 → L4 War Room RPG)
- Refactored Context Islands into an interactive SRE Incident Command RPG covering 5 Sectors × 15 progressive missions aligned with Google Antigravity Learn, Google Cloud Learn, and GCP Docs.

## 2026-11-27 — v1.x Initial Release
- Original 12-week zero-basis Prompt & Context Engineering static course (preserved in Git history).
