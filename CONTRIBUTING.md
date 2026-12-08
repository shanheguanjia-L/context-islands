# Contributing to Context Islands

**Other languages:** [繁體中文](CONTRIBUTING.zh-TW.md) · [简体中文](CONTRIBUTING.zh-CN.md) · [日本語](CONTRIBUTING.ja.md)

Thank you for helping improve Context Islands! This is a non-profit, open-source curriculum. All four language versions of this guide say the same thing; if they ever disagree, please open an issue.

By participating, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## 1. Reporting a problem or proposing content

Please use one of the two issue forms:

- **[Report an Issue or Outdated Content](../../issues/new?template=report.yml)** — broken link, confusing lesson, wrong answer, outdated tool behavior, or translation issue. Include the Lesson / Mission ID (e.g. `CS-001`, `AI-003`, `OPS-001`).
- **[Propose a New Incident Mission or Lesson](../../issues/new?template=case.yml)** — a real-world failure scenario with a first-principles diagnosis and guardrails, plus primary or open-source references.

Never include real company data, personal data, credentials, or internal hostnames. Use fictional or anonymized data (`.example` domains).

## 2. Changing the curriculum

- **Lesson and mission content**: the source text is Traditional Chinese, in `src/data/` (`tracks.js`, `sector*.js`, `primers.js`, `radar-feed.js`).
- **English and Japanese**: overlays in `src/i18n/` (`en-*.js`, `v3-en-*.js`, `ja-*.js`, `v3-ja-*.js`, `ui.js`, `v3-ui.js`).
- **Simplified Chinese**: generated from Traditional Chinese with OpenCC by `python3 tools/build_zh_hans.py` (writes `src/i18n/zh-hans-data.js` and `src/i18n/v3-zh-hans.js`). Do not hand-edit the generated files; fix the source or the term list in the script.
- **Sources**: every new fact, quote, theory, or external link needs a primary or official source. Add it to [SOURCES.md](SOURCES.md) when it introduces a new reference.
- Keep lessons zero-install: no new JavaScript/CSS CDN, no API keys, no build step.

## 3. All four languages must stay in sync

Every user-visible change must land in **English, Traditional Chinese, Simplified Chinese, and Japanese** in the same pull request. This applies to lessons, UI labels, and the four READMEs (`README.md`, `README.zh-TW.md`, `README.zh-CN.md`, `README.ja.md`). If you cannot write one of the languages, say so in the pull request and a maintainer or another contributor will help; the change will not be merged until all four are present. `tests/i18n.test.js` fails when English still contains untranslated CJK text.

## 4. Checks to run locally (Node.js 22+)

```bash
node --test tests/*.test.js     # full test suite — must pass 100%
node tools/check_links.js       # external link health audit (needs network)
```

`tools/check_links.js` rewrites `docs/link-health-report.json`; only commit that file if the link changes are part of your pull request. Links reported as `bot-guarded` (HTTP 401/403/429…) usually work in a browser; `broken` (404/410 or connection failure) must be fixed.

## 5. Pull requests and publishing

- Fill in the pull request checklist (tests, four-language sync, sources, screenshots for UI changes).
- Keep each pull request focused on one topic, and add a line to [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
- **Merging, pushing to `main`, and publishing are decided by the maintainers.** Opening a pull request does not guarantee it will be merged, and automated tools in this repository never push on their own (`tools/auto_publish.js` only prepares a release).

## 6. License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE), the same license as the rest of the project.
