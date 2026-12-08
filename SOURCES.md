# Sources, Provenance & Attributions

Context Islands is an open-source, non-profit curriculum. To prevent misinformation, misattribution, or AI-generated citation drift, this file documents **every external source, original theorist, paper, official documentation set, feed trust tier, and pedagogical simplification** used in the repository.

---

## 1. Learning Psychology & Design Frameworks

| Concept Used in App | Original Creator / Reference | Notes & Adaptation in Context Islands |
| :--- | :--- | :--- |
| **First Principles** | **Aristotle** (*Metaphysics*); popularized in modern engineering by Elon Musk | Each lesson distills one irreducible core truth plus an everyday analogy. |
| **Octalysis Framework (8 Core Drives)** | **Yu-kai Chou (周郁凱)**, *Actionable Gamification* (2015) | The app implements a simplified progress telemetry radar mapped to the 8 Core Drives (`CD1`–`CD8`). |
| **Pomodoro Technique** | **Francesco Cirillo** (late 1980s) | Classic Pomodoro is 25m focus / 5m break; the 15m "Starter Sprint" preset is this project's own low-friction adaptation. |
| **Deliberate Practice** | **K. Anders Ericsson** et al. (1993) / *Peak* (2016, with Robert Pool) | Adapted into focused daily drills with immediate explanation and reflection notes. |
| **Spaced Repetition (`1 → 3 → 7 → 21 → 60` days)** | Inspired by **Hermann Ebbinghaus** (*Über das Gedächtnis*, 1885), **Sebastian Leitner** (1972), and **Piotr Woźniak** (SuperMemo SM-2, 1987) | The exact `1 → 3 → 7 → 21 → 60`-day schedule is a practical modern heuristic, **not** an original formula from Ebbinghaus (1885). |
| **Compound Snowball (`1.01^n`)** | Popularized by **James Clear**, *Atomic Habits* (2018) (`1.01^365 ≈ 37.78`) | The projection benchmarks display `1.01^30`, `1.01^90`, and `1.01^365`; the live learner multiplier computes `1.01^units` over weighted activity units (`modules×3 + reviews×2 + tickets×4 + pomodoros×2 + radar + activeDays`). |
| **Software Testing Pyramid** | **Mike Cohn**, *Succeeding with Agile* (2009) | Referenced in `AI-008` alongside Unit, Integration, and E2E verification. |

---

## 2. Generative AI Papers, Engineering Articles & Industry Terms

All publication dates below were verified directly against primary sources (official page metadata or GitHub repository timestamps):

| Topic / Term | Primary Source & Author | Verified Date | Canonical URL |
| :--- | :--- | :---: | :--- |
| **Transformer / Self-Attention** | Vaswani et al. (Google), *"Attention Is All You Need"* (arXiv:1706.03762) | 2017-06-12 | <https://arxiv.org/abs/1706.03762> |
| **Lost in the Middle** | Nelson F. Liu et al. (Stanford / UC Berkeley), TACL 2024 (arXiv:2307.03172) | 2023-07-06 | <https://arxiv.org/abs/2307.03172> |
| **Model Context Protocol (MCP)** | Anthropic / MCP Open-Source Specification | 2024-11-25 (spec rev. 2026-07-28) | <https://modelcontextprotocol.io/introduction> |
| **Building Effective Agents** | Anthropic Engineering | 2024-12-19 | <https://www.anthropic.com/engineering/building-effective-agents> |
| **Deep Dive into LLMs like ChatGPT** | Andrej Karpathy | 2025-02-05 | <https://www.youtube.com/watch?v=7xTGNNLPyMI> |
| **Multi-Agent Research System** | Anthropic Engineering | 2025-06-13 | <https://www.anthropic.com/engineering/multi-agent-research-system> |
| **Lethal Trifecta (AI Agent Security)** | Simon Willison, *"The lethal trifecta for AI agents"* | 2025-06-16 | <https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/> |
| **Context Engineering 4 Operations (`Write / Select / Compress / Isolate`)** | Lance Martin / LangChain, *"Context Engineering for Agents"* | 2025-07 | <https://blog.langchain.com/context-engineering-for-agents/> |
| **Context Rot** | Chroma Research, *"Context Rot: How Increasing Input Tokens Impacts LLM Performance"* | 2025-07 | <https://research.trychroma.com/context-rot> |
| **Agent Skills Repository (`SKILL.md`)** | Anthropic (`anthropics/skills` on GitHub) | 2025-09-22 (repo created) | <https://github.com/anthropics/skills> |
| **Effective Context Engineering for AI Agents** | Anthropic Engineering | 2025-09-29 | <https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents> |
| **Demystifying Evals for AI Agents** | Anthropic Engineering | 2026-01-09 | <https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents> |
| **Harness Engineering** | OpenAI Engineering (Ryan Lopopolo), *"Harness engineering: leveraging Codex in an agent-first world"* | 2026-02-11 | <https://openai.com/index/harness-engineering/> |
| **Gemini 4 Generation** | Google DeepMind (Argon 2026-09-30; Carbon 2026-11-10; Hydrogen 2026-11-12; Neon 2026-11-18) | 2026-09 – 2026-11 | <https://ai.google.dev/gemini-api/docs> |
| **Transformer Explainer** | Georgia Tech Polo Club of Data Science (Aeree Cho et al.) | 2024 | <https://poloclub.github.io/transformer-explainer/> |
| **3Blue1Brown — Transformers (GPT)** | Grant Sanderson | 2024-04-01 | <https://www.3blue1brown.com/lessons/gpt> |
| **OpenAI Evals** | OpenAI (`openai/evals`) | 2023-01-23 | <https://github.com/openai/evals> |
| **Awesome AI Agents** | E2B Community List (`e2b-dev/awesome-ai-agents`) | 2023-06-19 | <https://github.com/e2b-dev/awesome-ai-agents> |

---

## 3. Evergreen CS Core Open-Source Curricula (`CS-001` – `CS-011`)

- **Harvard CS50x & CS50P** — David J. Malan, Harvard University (<https://cs50.harvard.edu/x/>, <https://cs50.harvard.edu/python/>)
- **Nand2Tetris** — Noam Nisan & Shimon Schocken (<https://www.nand2tetris.org/>)
- **CrashCourse Computer Science** — PBS Digital Studios / Carrie Anne Philbin (<https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo>)
- **OSTEP (Operating Systems: Three Easy Pieces)** — Remzi & Andrea Arpaci-Dusseau, UW-Madison (<https://pages.cs.wisc.edu/~remzi/OSTEP/>)
- **Latency Numbers Every Programmer Should Know** — Originally Jeff Dean (Google) & Peter Norvig, transcribed by Jonas Bonér (`jboner`, ~2012 baseline; note modern NVMe/DDR5 latencies are faster) (<https://gist.github.com/jboner/2841832>)
- **3Blue1Brown** — Grant Sanderson, Essence of Calculus & Essence of Linear Algebra (<https://www.3blue1brown.com/topics/calculus>, <https://www.3blue1brown.com/topics/linear-algebra>)
- **Khan Academy Calculus 1** — (<https://www.khanacademy.org/math/calculus-1>)
- **Seeing Theory** — Daniel Kunin et al., Brown University (<https://seeing-theory.brown.edu/>)
- **VisuAlgo** — Dr. Steven Halim, National University of Singapore (<https://visualgo.net/en>, <https://visualgo.net/zh>)
- **Hello Algo** — Krahets (靳宇棟) (<https://www.hello-algo.com/en/>, <https://www.hello-algo.com/zh-hant/>)
- **MIT OpenCourseWare** — 6.006 Introduction to Algorithms (Spring 2020) & 6.042J Mathematics for Computer Science (Fall 2010) (<https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/>, <https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/>)
- **MIT Missing Semester** — MIT CSAIL (<https://missing.csail.mit.edu/>)
- **MDN Web Docs** — Mozilla Developer Network (<https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview>)
- **Learn Git Branching** — Peter Cottle (<https://learngitbranching.js.org/>)
- **SQLBolt** — (<https://sqlbolt.com/>)
- **CMU 15-445 Database Systems** — Andy Pavlo, Carnegie Mellon University (<https://15445.courses.cs.cmu.edu/>)
- **NeetCode Roadmap** — Navdeep Singh (<https://neetcode.io/roadmap>)
- **Taiwan APCS** — National Taiwan Normal University / Ministry of Education (<https://apcs.csie.ntnu.edu.tw/>)

---

## 4. Cloud & Agent Ops RPG Official Alignment vs. Pedagogical Simplifications

### Official Documentation References
- **Google Antigravity Docs (Learn)**: <https://antigravity.google/docs/learn/> (`/prompting/`, `/context-and-tokens/`, `/how-agents-work/`, `/verification-and-guardrails/`)
- **Google Cloud Learn**: <https://cloud.google.com/learn>
- **Google Cloud Documentation**: IAM Service Account Best Practices, Cloud Run Concurrency, Networking & VPC Flow Logs (`private.googleapis.com` `199.36.153.8/30`, `restricted.googleapis.com` `199.36.153.4/30`), Infrastructure as Code (Terraform), BigQuery Cost Controls ($6.25/TiB on-demand baseline), Vertex AI, and Cloud Architecture Center (*Agentic AI: borderless open data lakehouse* / BigLake).

### Explicit Pedagogical / Fictional Boundaries
- **Fictional Company & Domains**: All incident tickets use fictional company `StarIsle Ops` (`starisle-*`) and RFC 2606 `.example` domains.
- **Simplified Conceptual Code Snippets**:
  - `INC-102` (`scripts/run-debug-session.sh`) uses an illustrative wrapper command (`agy run --attach ... --max-tool-search 0`) to teach context stuffing vs. on-demand search; these flags are pedagogical pseudocode, not verbatim CLI flags.
  - `INC-202` (`config/agent-security-policy.example.json`) uses a simplified conceptual JSON schema to teach sandboxing, deny rules, and pre-tool hooks. Real Google Antigravity configures sandboxing via `agy --sandbox` / `"enableTerminalSandbox": true`, Permissions, and Lifecycle Hooks.

---

## 5. Radar Scan Feed Sources & Trust Tiers (`src/data/sources.json`)

These sources are scanned read-only when a maintainer manually triggers `.github/workflows/auto-evolve.yml` (no schedule); the scan does not rewrite lessons or push to `main`.

| Source ID | Type | Trust Tier | Upstream |
| :--- | :--- | :---: | :--- |
| `mcp-spec-releases` | GitHub Releases | **Official** | `modelcontextprotocol/modelcontextprotocol` |
| `anthropic-skills-commits` | GitHub Commits | **Official** | `anthropics/skills` |
| `google-gemini-sdk` | GitHub Releases | **Official** | `googleapis/js-genai` |
| `openai-agents-sdk` | GitHub Releases | **Official** | `openai/openai-agents-python` |
| `huggingface-blog` | RSS | **Official** | `https://huggingface.co/blog/feed.xml` |
| `simon-willison-ai` | Atom | **Official** | `https://simonwillison.net/atom/everything/` |
| `anthropic-engineering` | RSS | **Community Mirror** | `Olshansk/rss-feeds` (`feed_anthropic_engineering.xml`) — unofficial third-party mirror because Anthropic does not publish an official Engineering RSS feed. |

---

## 6. Build Tooling & Localization Provenance

- **Simplified Chinese (`zh-Hans`) packs**: Generated deterministically from `zh-Hant` sources via `tools/build_zh_hans.py` using **OpenCC** (`tw2sp`) plus a domain glossary table.
- **Project icons**: `icons/favicon.svg`, `icons/favicon-32.png`, and `icons/apple-touch-icon.png` are original first-party vector/raster icons created for Context Islands and released under the MIT License (V3.3 and earlier releases: CC BY-SA 4.0).
- **Code of Conduct**: `CODE_OF_CONDUCT.md` is adapted from the **Contributor Covenant 2.1** (<https://www.contributor-covenant.org/version/2/1/code_of_conduct.html>). It is third-party text, is not covered by this repository's MIT License, and remains under the Contributor Covenant's own license terms.
- **Development provenance**: Initial v1.x drafts and subsequent refactors were developed by `shanheguanjia-L` with AI-assisted coding workflows and verified via automated unit tests (`node --test tests/*.test.js`).
