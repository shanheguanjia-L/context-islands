# 脉络群岛 3.0：非营利开源共学基地（传统计科底层 × 生成式 AI 演进）

[English](README.md) · [繁體中文](README.zh-TW.md) · **简体中文** · [日本語](README.ja.md)

一套**零安装、打开浏览器就能玩、非营利且持续更新**的四语系游戏化学习平台（支持 English、繁體中文、简体中文、日本語，进入即可一键选择语言、四语进度完全共享）：结合 **第一性原理（First Principles）**、**八角框架（Octalysis，周郁凯提出）**、**番茄钟（Pomodoro，Francesco Cirillo）**、**复利滚雪球（`1.01^n`，James Clear 推广）** 与 **刻意练习（K. Anders Ericsson）**，让零基础学习者也能每天花 15 分钟无痛起步、学以致用。完整出处与来源核查见 [SOURCES.md](SOURCES.md)。

- **在线直接玩（简体中文）**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hans>
- **English (Default)**：<https://shanheguanjia-l.github.io/context-islands/>
- **繁體中文**：<https://shanheguanjia-l.github.io/context-islands/?lang=zh-Hant>
- **日本語**：<https://shanheguanjia-l.github.io/context-islands/?lang=ja>

## 双世界混合架构：底层固化 × AI 持续更新

| 世界 | 生命周期 | 内容范围 | 更新策略 |
| :--- | :--- | :--- | :--- |
| **🏛️ 传统计科底层群岛** | **Evergreen（固化）** | 11 堂课：0 与 1／逻辑门 → CPU/内存/OS → 微积分／线性代数／离散数学 → 数据结构与算法（Big-O）→ LeetCode 6 大思维 → 编程思维、HTTP/API、Git 与 SQL（ACID） | 底层逻辑数十年不变，串联 Harvard CS50、Nand2Tetris、3Blue1Brown、VisuAlgo、Hello Algo、MIT OCW 等免费开源教材 |
| **🚀 生成式 AI 演进群岛** | **Rolling（持续迭代）** | 9 堂课：ML/DL/Transformer → Prompt → Context → Harness → MCP → Skills → AI Agents → 软件测试与 AI Eval → 10 分钟生活落地任务 | 由维护者随前沿模型与开源生态持续更新（没有定时任务，也不会用 AI 自动修改课程） |
| **🎮 云端代理指挥中心 RPG** | **实战值班室** | 5 大战区 × 15 张 L0→L4 真实事故工单（逐行找茬 → 护栏组装 → 先预测再上线＋追问验收） | 对齐 Google Antigravity、Google Cloud Learn 与 GCP 官方技术文档 |
| **📡 AI 前沿雷达站** | **滚动核查** | 标注已核查发布日期的开源 AI 演进时间轴 | 巡检 [sources.json](src/data/sources.json)（6 个官方源＋1 个社区 RSS 镜像），通过全站测试与链接体检后，由维护者更新 |

## 离线游玩与本地测试

- **直接离线开玩**：下载项目后双击打开 `index.html`（无需构建、不使用任何 JavaScript／CSS 外部包、免 API Key、进度存于 `localStorage` 并支持 JSON 导入导出）。主题字体在联网时从 Google Fonts 加载，离线时自动改用系统字体。
- **4 套外观主题**：阳光群岛（默认）、暖纸书房、战情深夜（原来的深色）、像素掌机。从顶栏的 🎨 菜单切换（保存在 `localStorage`），或使用网址 `?theme=sunny-archipelago | warm-paper-study | tactical-night | cozy-pixel-rpg`。四套在四种语言下的文字对比度均已检测，达到 WCAG AA。
- **本地预览**：`python3 -m http.server 8791`
- **运行完整测试（Node.js 22+）**：`node --test tests/*.test.js`
- **雷达巡检工作流**：[.github/workflows/auto-evolve.yml](.github/workflows/auto-evolve.yml) **只能手动触发**（`workflow_dispatch`，没有定时任务）、权限只读，只做三件事：开源 AI 动态的只读扫描（`node tools/auto_evolve.js --dry-run`）、死链接检查、测试闸门。不会用 AI 修改课程、不写回文件、不推送到 `main`。
- **本地发布前安全闸门（只准备、不发布）**：`node tools/auto_publish.js`（检查简中同步、全站测试、4 语链接巡检与密钥扫描，接着打印改动摘要（git status／diff --stat）与「仓库拥有者同意后」要手动执行的 commit、push 命令；加 `--commit` 只创建本地提交）。本工具绝不执行 `git push`，也不执行任何 `gh` 命令（包括切换 gh 默认账号）；传入 `--push` 会直接报错。

## 参与贡献

欢迎反馈问题、提案课程或提交修正，请先阅读[贡献指南](CONTRIBUTING.zh-CN.md)与[行为准则](CODE_OF_CONDUCT.md)。

## 授权

本项目采用 [MIT 许可证](LICENSE)，全文见 [LICENSE](LICENSE)。

已发布的旧版本（V3.3 及以前）仍是 CC BY-SA 4.0；从这个版本起改为 MIT。

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 改编自 Contributor Covenant 2.1，不适用 MIT 许可证，仍依 Contributor Covenant 原本的许可条款。
