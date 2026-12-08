# Context Islands 3.0: Open-Source First-Principles CS × Evolving GenAI Hub

**English** · [繁體中文](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

A **zero-install, offline-ready, non-profit** gamified learning platform in **4 languages** (English, Traditional Chinese, Simplified Chinese, and Japanese—choose your language on arrival or switch anytime from the top-right selector with shared progress). Built on **First Principles**, **Octalysis**, **Pomodoro**, **Compound Snowball**, and **Deliberate Practice**, it takes complete beginners from zero coding background all the way to L4 Cloud & AI Agent Engineering in 15 focused minutes a day.

- **Play Online (English — Default)**: <https://shanheguanjia-l.github.io/context-islands/>
- **繁體中文**: <https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **简体中文**: <https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **日本語**: <https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## Dual-World Architecture: Evergreen Core × Rolling AI Frontier

| World | Lifecycle | Curriculum Scope | Update Policy |
| :--- | :--- | :--- | :--- |
| **🏛️ CS Core Islands** | **Evergreen** | 11 lessons: 0s & 1s / Logic Gates → CPU, RAM & OS → Calculus, Linear Algebra & Discrete Math → Data Structures & Big-O → LeetCode 6 Patterns → HTTP/API, Git & SQL (ACID) | Timeless fundamentals curated once and paired with Harvard CS50, Nand2Tetris, 3Blue1Brown, VisuAlgo, MIT OCW, CMU & NeetCode |
| **🚀 GenAI Frontier Islands** | **Rolling** | 9 lessons: ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → Software Testing & AI Evals → 10-Minute Everyday Workflows | Updated by maintainers alongside frontier models (Gemini 4, Claude, GPT) and open-source agent ecosystems (no scheduled or AI-driven automatic edits) |
| **🎮 Cloud & Agent Ops RPG** | **Hands-On Lab** | 5 Sectors × 15 real-world L0→L4 incident missions (line-by-line code/config triage → guardrail pipeline assembly → pre-deploy edge-case prediction + L4 interview defense) | Aligned with [Google Antigravity Learn](https://antigravity.google/docs/learn/), [Google Cloud Learn](https://cloud.google.com/learn), and [GCP Docs](https://docs.cloud.google.com/) |
| **📡 AI Frontier Radar** | **Verified Feed** | Timestamped (`publishedAt`) open-source AI timeline across Prompt, Context, Harness, MCP, Skills, Agents, and Models | Curated from primary open-source feeds and validated by full unit test & link health gates |

## Built-In Learning Psychology & Interactive Labs

1. **First Principles** (Aristotle): Every lesson starts with one irreducible truth + a zero-jargon everyday analogy instead of rote syntax memorization.
2. **Octalysis 8 Core Drives** (Yu-kai Chou, *Actionable Gamification*): Live dashboard tracking all 8 motivation drives (Epic Meaning, Accomplishment, Empowerment, Ownership, Social Influence, Scarcity, Curiosity, Loss Avoidance).
3. **Built-In Pomodoro Timer** (Francesco Cirillo): 15-minute starter sprints (project adaptation for low activation friction), classic 25-minute deep focus, and 5-minute breaks that automatically compound your focus streak.
4. **Compound Snowball (`1.01^n`)** (popularized by James Clear, *Atomic Habits*): Shows 30 / 90 / 365-day compounding benchmarks alongside a live activity-weighted multiplier (`1.01^units`).
5. **Deliberate Practice** (K. Anders Ericsson) **+ Spaced Repetition**: Recommends focused CS Core + GenAI drills paired with a practical `1 → 3 → 7 → 21 → 60`-day review schedule (inspired by Ebbinghaus's forgetting curve and modern spaced-repetition systems).
6. **3 Zero-Code Interactive Sandboxes**:
   - 💡 **Binary Switchboard Lab (`CS-001`)**: Toggle 4 transistor switches to feel how bits encode numbers.
   - 🏁 **Algorithm Race (`CS-006`)**: Scale datasets up to 4 billion rows and race Linear Scan `O(n)` vs. Binary Search `O(log n)`.
   - 🧪 **Context Rot & `/compact` Simulator (`AI-003`)**: Add/remove desk documents to see Signal-to-Noise Ratio and accuracy drop—and recover with `/compact`.

## Radar Feed & Verification Pipeline

- **Workflow**: [.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml) — runs **only when triggered manually** (`workflow_dispatch`, no schedule) with read-only permissions. It does three things: a read-only dry-run scan of open-source AI news, a dead-link check, and the test gate. It does not use AI to rewrite lessons, does not write files back, and does not push to `main`.
- **Feed Sources**: [src/data/sources.json](src/data/sources.json) — 6 official sources (MCP Spec, Anthropic Skills, Google Gemini SDK, OpenAI Agents SDK, Hugging Face Blog, Simon Willison) + 1 community RSS mirror (`Olshansk/rss-feeds` for Anthropic Engineering)
- **Harness Gate**: [tools/auto_evolve.js](tools/auto_evolve.js) fetches, classifies, deduplicates, and validates candidate items for [src/data/radar-feed.js](src/data/radar-feed.js) (it writes the file only when a maintainer runs it locally without `--dry-run`, and the result is reviewed before committing); [tools/check_links.js](tools/check_links.js) audits external link health; and **`node --test tests/*.test.js` must pass 100%** before any local commit.

## Play Offline & Local Development

- **Play Offline**: Download the repository and double-click `index.html` (zero build step, no JavaScript/CSS CDN, no API keys; progress stored in `localStorage` with JSON export/import). Theme fonts are fetched from Google Fonts when online and fall back to system fonts offline.
- **4 Visual Themes**: Sunny Archipelago (default), Warm Paper Study, Tactical Night (the original dark look), and Cozy Pixel RPG. Switch from the 🎨 selector in the top bar (saved in `localStorage`) or with `?theme=sunny-archipelago | warm-paper-study | tactical-night | cozy-pixel-rpg`. All four are checked for WCAG AA text contrast in all 4 languages.
- **Local Preview**:
  ```bash
  python3 -m http.server 8791
  ```
- **Run Full Test Suite (Node.js 22+)**:
  ```bash
  node --test tests/*.test.js
  ```
- **Dry-Run Radar Scan (read-only)**:
  ```bash
  node tools/auto_evolve.js --dry-run
  ```
- **Local Preflight Gate (prepare only, never publishes)**:
  ```bash
  node tools/auto_publish.js             # zh-Hans sync, unit tests, link audit & secret scan, then print the change summary (git status / diff --stat) and the commit & push commands to run manually after the repository owner approves
  node tools/auto_publish.js --commit    # same gates, then create a local commit only
  ```
  The tool never runs `git push` and never runs any `gh` command (including switching the default gh account); `--push` is rejected.

## Documentation

- [SOURCES.md](SOURCES.md) — Complete provenance, original theorist/paper attributions, verified dates, and feed trust tiers
- [CHANGELOG.md](CHANGELOG.md) — Release history (v1.x through v3.2)
- [docs/design-spec.md](docs/design-spec.md) — System architecture, curriculum structure, and verification spec

## Contributing

Bug reports, lesson proposals, and fixes are welcome — read the [Contributing Guide](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## License

All curriculum content, source code, and original project icons (`icons/favicon.svg`, `icons/favicon-32.png`, `icons/apple-touch-icon.png`) are licensed under the [MIT License](LICENSE). See [LICENSE](LICENSE) for full terms.

Releases already published (V3.3 and earlier) remain under CC BY-SA 4.0; starting with this version, the project is licensed under MIT.

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) is adapted from the Contributor Covenant 2.1 and is not covered by the MIT License; it remains under the Contributor Covenant's own license terms.
