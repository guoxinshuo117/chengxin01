# 框架架构

## 分层

1. 总站壳层：`index.html`、`styles.css`、`app.js`、`data/site.config.js`。
2. 数据提交层：`data/collection.config.js` + `modules/shared/submit.js`，统一向 Apps Script 提交匿名数据。
3. 内容层：`content/drafts` 与 `content/published`。只有 `published` 面向学生展示。
4. 模块层：`modules/*`，每个模块可独立运行。
5. 后端模板：`backend/apps-script/Code.gs`，部署为 Apps Script Web App 后写入 Google Sheets。
6. 协作层：`ai-workflow/*`，用于其他 AI 交付和 Claude 审核。

## 已建模块

- `modules/jiexian-game/`：旧互动游戏模块。
- `modules/cases/`：案例展示壳。
- `modules/policy/`：政策摘要壳。
- `modules/quiz/`：匿名自测、算分、提交汇总结果。
- `modules/pledge/`：本机寄语墙 + 匿名提交。
- `modules/project-archive/`：项目档案入口。

## 约束

- 学生开放页不直接调用在线模型。
- 模块之间通过链接或静态配置连接。
- 新板块先做独立模块，再接入 `data/site.config.js`。
- 任何内容进入 `published` 前必须人工确认。
- 学生提交数据只进入 Google Sheets，不进入 GitHub 仓库。
