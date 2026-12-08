# Context Islands 3.0 — Architecture & Design Specification

- **Date**: 2026-12-07
- **Repository**: `context-islands/`
- **Primary Language**: English (with instant 4-language runtime switching: `en`, `zh-Hant`, `zh-Hans`, `ja`)
- **Official Alignment**:
  1. [Google Antigravity Learn](https://antigravity.google/docs/learn/) (Prompting, Context & Tokens, Agent Loops, Verification & Guardrails)
  2. [Google Cloud Learn](https://cloud.google.com/learn) (Cloud Engineer, Cloud Architect, Generative AI learning paths)
  3. [Google Cloud Documentation](https://docs.cloud.google.com/) (IAM/WIF, Cloud Run, VPC Flow Logs, Terraform, BigQuery, Vertex AI, Cloud Architecture Center)
  4. Evergreen CS Originals (Harvard CS50, Nand2Tetris, OSTEP, 3Blue1Brown, VisuAlgo, MIT OCW, CMU, NeetCode)

## 1. Dual-World + War Room RPG Architecture

Context Islands separates timeless fundamentals from fast-moving AI engineering while uniting them under one gamified habit engine:

1. **CS Core Islands (`evergreen`)**: 11 First-Principles modules (`CS-001`–`CS-011`) from bits & logic gates through calculus, linear algebra, discrete math, data structures, Big-O, SQL ACID, and LeetCode problem-solving patterns.
2. **GenAI Frontier Islands (`rolling`)**: 9 evolving modules (`AI-001`–`AI-009`) spanning ML/DL/Transformers, Prompt, Context, Harness, MCP, Skills, AI Agents, AI Evals, and everyday workflows.
3. **Cloud & AI Agent War Room RPG (`L0 → L4`)**: 5 Sectors × 15 production incident simulations (`OPS-001`–`OPS-003`, `INC-101`–`INC-403`) with 3 live operational metrics (`SLA`, `Budget`, `Security`) and a 3-stage loop (Line-by-Line Triage → Guardrail Pipeline Assembly → Pre-Deploy Edge-Case Prediction + L4 Defense Interview).
4. **Interactive Micro-Sandboxes**: Binary Switchboard (`CS-001`), Linear vs. Binary Search Race (`CS-006`), and Context Rot / `/compact` Simulator (`AI-003`).
5. **AI Frontier Radar**: Maintainer-curated timeline. The GitHub Actions workflow (`.github/workflows/auto-evolve.yml`) runs only when triggered manually (`workflow_dispatch`, no schedule, read-only permissions) and performs a read-only dry-run scan of open-source AI news (`tools/auto_evolve.js --dry-run`), a dead-link check (`tools/check_links.js`), and the test gate. It does not use AI to edit lessons and does not push to `main`. The local preflight tool `tools/auto_publish.js` is prepare-only: it runs the gates and prints the manual commit/push commands, but never pushes and never switches the gh account.

## 2. Zero-Dependency Technical Design

- **Dual-Environment UMD Modules**: Every data, i18n, engine, and UI script works directly over `file://` (no bundler or server required) and via CommonJS `require()` inside `node --test`.
- **Single Source of Truth for i18n**: Structural logic (`buggyLines`, `correct`, `delta`, `acceptCardId`, `order`, `dimensions`) lives once in `src/data/`; localized copy merges by stable IDs in `src/i18n/`. Default language is `en`, with a first-visit language selector bar and persistent top-right dropdown.
- **Unidirectional State Flow**: `User Event → src/ui/app.js → Pure Engine (state / evaluator / mastery / practice) → storage.js (localStorage) → UI Render`.
- **Security & Privacy**: All user-entered notes render strictly through `textContent` (no `innerHTML`). All scenarios use fictional entities (`StarIsle Ops`, `.example` domains), verified by automated tests.

## 3. Verification & Quality Gates

- `node --test tests/*.test.js` runs in CI on every push/PR and inside the manually triggered radar audit workflow, verifying:
  - Schema validity, line bounds, and fictionality across all 15 RPG missions
  - Schema validity across all 20 Dual-World modules, 6 Radar items, and 3 Sandboxes
  - Full 15-mission playthrough, P0 outage recovery, Pomodoro/Snowball/Spaced Repetition math, and save-file resilience
  - 100% key parity across all 4 languages and zero untranslated CJK characters in English
