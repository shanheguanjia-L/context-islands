# 参与脉络群岛

**其他语言：** [English](CONTRIBUTING.md) · [繁體中文](CONTRIBUTING.zh-TW.md) · [日本語](CONTRIBUTING.ja.md)

谢谢你帮忙改进脉络群岛！这是非营利的开源课程。本指南四种语言内容相同；若发现彼此不一致，请开 issue 告诉我们。

参与本项目即表示你同意遵守[行为准则](CODE_OF_CONDUCT.md)。

## 1. 反馈问题或提案内容

请使用以下两份 issue 表单之一：

- **[反馈问题或过时内容（Report an Issue or Outdated Content）](../../issues/new?template=report.yml)**：失效链接、看不懂的课、答案错误、工具行为已过时、翻译问题。请填写课程／任务编号（例如 `CS-001`、`AI-003`、`OPS-001`）。
- **[提案新的事故任务或课程（Propose a New Incident Mission or Lesson）](../../issues/new?template=case.yml)**：真实世界的失败场景，附第一性原理诊断、护栏，以及官方或开源参考资料。

请勿放入真实公司数据、个人数据、账号密码或内部主机名。请使用虚构或去标识化的数据（`.example` 域名）。

## 2. 修改课程

- **课程与任务内容**：原文是繁体中文，放在 `src/data/`（`tracks.js`、`sector*.js`、`primers.js`、`radar-feed.js`）。
- **英文与日文**：覆盖层在 `src/i18n/`（`en-*.js`、`v3-en-*.js`、`ja-*.js`、`v3-ja-*.js`、`ui.js`、`v3-ui.js`）。
- **简体中文**：由 `python3 tools/build_zh_hans.py` 用 OpenCC 从繁体中文生成（写入 `src/i18n/zh-hans-data.js` 与 `src/i18n/v3-zh-hans.js`）。请不要手改生成的文件；要改就改原文，或改脚本里的术语对照表。
- **出处**：每个新的事实、引言、理论或外部链接都要有一手或官方来源。若引入新的参考资料，请加进 [SOURCES.md](SOURCES.md)。
- 课程保持零安装：不新增 JavaScript／CSS 外部依赖、不需要 API Key、不需要构建步骤。

## 3. 四种语言必须同步

所有用户看得到的改动，都要在同一个 pull request 里同时改好**英文、繁体中文、简体中文、日文**。这包括课程、界面文字，以及四份 README（`README.md`、`README.zh-TW.md`、`README.zh-CN.md`、`README.ja.md`）。如果你不会写其中某种语言，请在 pull request 里说明，维护者或其他贡献者会协助；四语没有到齐之前不会合并。英文里若还留着没翻译的中日文字，`tests/i18n.test.js` 会失败。

## 4. 本地要运行的检查（Node.js 22+）

```bash
node --test tests/*.test.js     # 完整测试，必须 100% 通过
node tools/check_links.js       # 外部链接健康检查（需要网络）
```

`tools/check_links.js` 会改写 `docs/link-health-report.json`；只有链接改动本来就属于你这次 pull request 时才提交这个文件。标为 `bot-guarded`（HTTP 401／403／429 等）的链接通常用浏览器打得开；标为 `broken`（404／410 或连不上）的一定要修。

## 5. Pull request 与发布

- 请填写 pull request 勾选清单（测试、四语同步、出处、界面改动附截图）。
- 每个 pull request 只处理一个主题；用户看得到的改动请在 [CHANGELOG.md](CHANGELOG.md) 加一行。
- **合并、推送到 `main`、发布都由维护者决定。** 开了 pull request 不代表一定会合并；本仓库的自动化工具也从不自己推送（`tools/auto_publish.js` 只负责准备发布）。

## 6. 许可

贡献即表示你同意你的贡献采用与本项目相同的 [CC BY-SA 4.0](LICENSE) 许可。
