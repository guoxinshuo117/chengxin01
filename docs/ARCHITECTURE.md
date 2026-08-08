# 框架架构

## 分层

1. 总站壳层：`index.html`、`styles.css`、`app.js`、`data/site.config.js`。
2. 数据提交层：`data/collection.config.js` + `modules/shared/submit.js`，统一向 CloudBase 云函数提交匿名数据。该配置同时驱动页面上的隐私说明文案，行为与承诺由同一个开关控制。
3. 内容层：`content/drafts` 与 `content/published`。只有 `published` 面向学生展示。
4. 模块层：`modules/*`，每个模块可独立运行。
5. 后端：`backend/cloudbase/jiexian-collect/`，部署为 CloudBase 云函数 + HTTP 访问服务后写入云数据库。
6. 协作层：`ai-workflow/*`，用于其他 AI 交付和 Claude 审核。

## 已建模块

- `modules/jiexian-game/`：旧互动游戏模块。
- `modules/cases/`：案例展示壳。
- `modules/policy/`：政策摘要壳。
- `modules/quiz/`：匿名自测、算分、提交汇总结果。
- `modules/pledge/`：本机寄语墙 + 匿名提交。

## 约束

- 学生开放页不直接调用在线模型。
- 模块之间通过链接或静态配置连接。
- 新板块先做独立模块，再接入 `data/site.config.js`。
- 任何内容进入 `published` 前必须人工确认。
- 学生提交数据只进入 CloudBase 云数据库，不进入 Git 仓库。
- 页面上的隐私说明一律走 `data-notice` 属性，不在 HTML 里硬编码。
