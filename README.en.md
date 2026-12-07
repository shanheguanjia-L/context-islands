# Context Islands 2.0: From Zero to L4 Cloud & AI Agent War Room

[繁體中文](README.md) ・ [日本語](README.ja.md)

A **zero-install, offline-ready** interactive learning game in **4 languages** (Traditional Chinese, Simplified Chinese, English, and Japanese—switch anytime from the top-right selector with shared progress). Start with **zero coding background (L0)** and level up to **L4 Cloud & AI Agent Architecture**, aligned directly with Google Antigravity, Google Cloud Learn, and GCP Docs.

- **Play Online (English)**: <https://shanheguanjia-l.github.io/context-islands/?lang=en>
- **繁體中文**: <https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **简体中文**: <https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **日本語**: <https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## Dual-Track Onboarding (Zero-to-L4)

- **🌱 Starting from Zero (L0 → L4)**: Begin at **Sector 0 (Launchpad Camp)** with plain-language customer support and meeting scenarios—zero coding required—then transition smoothly to reading your first annotated YAML config. Every mission includes a **30-second plain-language primer & glossary**.
- **⚡ Experienced Builders (L3 → L4 Fast-Track)**: Enable **Free Practice Mode** with one click to jump straight into Antigravity guardrails, Cloud Run scaling math, VPC Flow Logs, Terraform state safety, BigQuery FinOps, and Vertex AI RAG security.

## Core Gameplay: SRE Incident Command RPG

You operate as the on-call architect for a fictional company (**StarIsle Ops**, all data strictly fictional with `.example` domains), protecting three live metrics:

- **SLA Stability (0–100%)**: Availability, consistency, and regression safety
- **Budget Runway (0–100%)**: Token efficiency, BigQuery scan caps, and autoscaling limits
- **Security Shield (0–100%)**: Least-privilege IAM, keyless auth, sandboxing, and data-leak defense

Every mission runs a **3-stage loop** (depleting any metric to `0%` triggers a P0 Emergency Rollback without erasing cleared missions):

1. **Stage 1 — Line-by-Line Triage**: Click the exact buggy lines in the prompt, config, CLI, SQL, Python, or HCL snippet and pick the right remediation (optional `-5%` budget static scan hint).
2. **Stage 2 — Guardrail Pipeline Assembly**: Place the right defense components into each pipeline slot to experience real architectural trade-offs.
3. **Stage 3 — Predict Before Deploy + Defense Interview**: Predict which edge case can still break the fix, explain why in your own words (saved into your Playbook), run Canary verification, and pass an L4 technical follow-up to earn an **S / A / B** grade and update your **Five-Axis Mastery Radar**.

## 5 Sectors × 15 Progressive Missions

| Sector | Tier | Missions | Official Sources |
| :--- | :--- | :--- | :--- |
| **S0 Launchpad Camp** | L0 → L1 | `OPS-001` Why AI Answers Vary<br>`OPS-002` Context Amnesia & Hallucinations<br>`OPS-003` Reading Your First YAML Config | Zero-to-One · [Antigravity Learn](https://antigravity.google/docs/learn/) |
| **S1 Agent Specs & Context** | L1 → L2 | `INC-101` Vague Spec Breaks Billing<br>`INC-102` Context Bloat & Amnesia Storm<br>`INC-103` Runaway Agent Loop & Write Tool Misuse | [Antigravity Learn](https://antigravity.google/docs/learn/) |
| **S2 Verification & Security** | L2 → L3 | `INC-201` All-Green Mocks, White-Screen Prod<br>`INC-202` Missing Sandbox & Deny Rules<br>`INC-203` Leaked Service Account Key & Owner Role | [Antigravity Guardrails](https://antigravity.google/docs/learn/verification-and-guardrails/) + [GCP Docs](https://docs.cloud.google.com/) |
| **S3 GCP Compute, Net & IaC** | L3 → L4 | `INC-301` Cloud Run Cold-Start & Bill Spike<br>`INC-302` Private GKE/VPC Google API Outage<br>`INC-303` Terraform Drift Threatens Prod DB | [Google Cloud Learn](https://cloud.google.com/learn) + [GCP Docs](https://docs.cloud.google.com/) |
| **S4 Lakehouse & Agentic AI** | L4 Capstone | `INC-401` Single BigQuery Query Burns Budget<br>`INC-402` Vertex AI RAG Cross-Department Leak<br>`INC-403` Capstone: Agentic Open Lakehouse Go-Live | [GCP Architecture Center](https://docs.cloud.google.com/architecture/) + Vertex AI |

## Play Offline & Run Tests

- **Offline**: Download the repository and double-click `index.html` (no build step, no external CDN, no API keys; progress saved in `localStorage` with JSON export/import).
- **Local Preview**: `python3 -m http.server 8791`
- **Automated Tests (Node.js 18+)**:
  ```bash
  node --test tests/*.test.js
  ```

## License

Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See [LICENSE](LICENSE) for full terms.
