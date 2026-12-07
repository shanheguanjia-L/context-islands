# Context Islands 3.0: Open-Source First-Principles CS × Auto-Evolving GenAI Hub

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
| **🚀 GenAI Frontier Islands** | **Rolling** | 9 lessons: ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → Software Testing & AI Evals → 10-Minute Everyday Workflows | Continuously iterated alongside frontier models (Gemini 4, Claude, GPT) and open-source agent ecosystems |
| **🎮 Cloud & Agent Ops RPG** | **Hands-On Lab** | 5 Sectors × 15 real-world L0→L4 incident missions (line-by-line code/config triage → guardrail pipeline assembly → pre-deploy edge-case prediction + L4 interview defense) | Aligned with [Google Antigravity Learn](https://antigravity.google/docs/learn/), [Google Cloud Learn](https://cloud.google.com/learn), and [GCP Docs](https://docs.cloud.google.com/) |
| **📡 AI Frontier Radar** | **Auto-Scheduled** | Timestamped (`publishedAt`) open-source AI timeline across Prompt, Context, Harness, MCP, Skills, Agents, and Models | Refreshed every 3 days via GitHub Actions, validated by full unit test gates before publishing to `main` |

## Built-In Learning Psychology & Interactive Labs

1. **First Principles**: Every lesson starts with one irreducible truth + a zero-jargon everyday analogy instead of rote syntax memorization.
2. **Octalysis 8 Core Drives**: Live dashboard tracking all 8 motivation drives (Epic Meaning, Accomplishment, Empowerment, Ownership, Social Influence, Scarcity, Curiosity, Loss Avoidance).
3. **Built-In Pomodoro Timer**: 15-minute starter sprints (low activation friction), 25-minute deep focus, and 5-minute breaks that automatically compound your focus streak.
4. **Compound Snowball (`1.01^n`)**: Visualizes daily 1% compounding with 30 / 90 / 365-day projections.
5. **Deliberate Practice + Spaced Repetition**: Recommends exactly 1 CS Core lesson + 1 GenAI lesson per day, paired with Ebbinghaus forgetting-curve reviews (`1 → 3 → 7 → 21 → 60` days).
6. **3 Zero-Code Interactive Sandboxes**:
   - 💡 **Binary Switchboard Lab (`CS-001`)**: Toggle 4 transistor switches to feel how bits encode numbers.
   - 🏁 **Algorithm Race (`CS-006`)**: Scale datasets up to 4 billion rows and race Linear Scan `O(n)` vs. Binary Search `O(log n)`.
   - 🧪 **Context Rot & `/compact` Simulator (`AI-003`)**: Add/remove desk documents to see Signal-to-Noise Ratio and accuracy drop—and recover with `/compact`.

## Zero-Touch Auto-Evolve Pipeline

- **Workflow**: [.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml) (runs every 3 days + manual `workflow_dispatch`)
- **Primary Sources**: [src/data/sources.json](src/data/sources.json) (Anthropic Engineering, MCP Spec, Anthropic Skills, Google Gemini SDK, OpenAI Agents SDK, Hugging Face Blog, Simon Willison)
- **Automated Harness Gate**: [tools/auto_evolve.js](tools/auto_evolve.js) fetches, classifies, deduplicates, and writes [src/data/radar-feed.js](src/data/radar-feed.js); [tools/check_links.js](tools/check_links.js) audits external link health; and **`node --test tests/*.test.js` must pass 100%** before committing to `main`.

## Play Offline & Local Development

- **Play Offline**: Download the repository and double-click `index.html` (zero build step, zero external CDN, no API keys; progress stored in `localStorage` with JSON export/import).
- **Local Preview**:
  ```bash
  python3 -m http.server 8791
  ```
- **Run Full Test Suite (Node.js 22+)**:
  ```bash
  node --test tests/*.test.js
  ```
- **Dry-Run Auto-Evolve Pipeline**:
  ```bash
  node tools/auto_evolve.js --dry-run
  ```

## Documentation

- [CHANGELOG.md](CHANGELOG.md) — Release history (v1.x through v3.2)
- [docs/design-spec.md](docs/design-spec.md) — System architecture, curriculum structure, and verification spec

## License

All curriculum content and source code are licensed under [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/). See [LICENSE](LICENSE) for full terms.
