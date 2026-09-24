# 框架架构

## 分层

1. **设计令牌层**：`assets/tokens.css`。全站唯一的颜色/字体/切边/层深来源，三套 CSS 都引它，任何页面都不再自定义 `:root`。改配色只动这一个文件。
2. **总站壳层**：`index.html`、`styles.css`、`app.js`、`data/site.config.js`。
3. **数据提交层**：`data/collection.config.js` + `modules/shared/submit.js`，统一向 CloudBase 云函数提交匿名数据。该配置同时驱动页面上的隐私说明文案，行为与承诺由同一个开关控制。
4. **内容层**：`content/drafts` 与 `content/published`。只有 `published` 面向学生展示。
5. **模块层**：`modules/*`，每个模块可独立运行。共享样式在 `modules/shared/module.css`。
6. **后端**：`backend/cloudbase/jiexian-collect/`，部署为 CloudBase 云函数 + HTTP 访问服务后写入云数据库。
7. **协作层**：`ai-workflow/*`，用于其他 AI 交付和 Claude 审核。

## 主链路

五个模块不是并列入口，而是一条有先后的链。顺序定义在 `data/site.config.js` 的 `chapters`，
首页用 3D 章节 Deck 呈现，每个内页在首屏标出自己的位置（`01 / 05`）和「出口」。

| 段 | 模块 | 出口 |
|----|------|------|
| 00 校准 Calibrate | 首页 `#calibrate`（一道题，配置在 `site.config.js` 的 `calibration`） | 你以为在线内 / 灰区 / 线内 |
| 01 测量 Measure | `modules/quiz/` | 你的盲区在哪 |
| 02 代入 Inhabit | `modules/jiexian-game/` | 你的学期结局 |
| 03 取证 Evidence | `modules/evidence/` | 每条判断都有出处 |
| 04 留痕 Inscribe | `modules/pledge/` | 留给后来的人 |

**证据库为什么合并**：法规告诉你线画在哪，案例告诉你越过去会怎样，对学生这不是两件事。
内容仍分别维护在 `content/published/cases.js` 和 `policies.js`（两种结构不同），
`modules/evidence/module.js` 各用各的模板渲染，只共用一个筛选层。
原 `modules/cases/`、`modules/policy/` 已于 2026-08-11 合并删除，需要时可从 git 历史恢复。

**00 校准题的约束**：场景必须避开 12 题题库，否则剧透。最直觉的选项必须是 0 分——
这道题的作用是制造认知落差，不是考倒人。

**改动顺序时必须同步三处**：`data/site.config.js` 的 `chapters`、各内页首屏的 `mh-idx`/`mh-out`、
各内页底部的 `.chain-next` 指向。目前没有自动校验，改完请人工过一遍。

首页支持深链接 `index.html#step-3`，直接落到第三段。

## 视觉定调

精密仪器（光学测量），不是赛博朋克。低饱和靛蓝光束 + 纸白 + 冷灰蓝中性色；
发丝级细线、直角切边、等宽字做编号与标签；层深靠描边和阴影而不是发光。
理由见 `assets/tokens.css` 顶部注释。

## 约束

- 学生开放页不直接调用在线模型。
- 模块之间通过链接或静态配置连接。
- 新板块先做独立模块，再接入 `data/site.config.js` 的 `chapters`。
- 任何内容进入 `published` 前必须人工确认。
- 学生提交数据只进入 CloudBase 云数据库，不进入 Git 仓库。
- 页面上的隐私说明一律走 `data-notice` 属性，不在 HTML 里硬编码。
- **新写样式一律用 `--jx-*` 令牌**，不要写死颜色。`tokens.css` 底部的旧变量名（`--cyan`、`--accent` 等）只是兼容层。
- **改完 css/js 上线前跑 `python tools/stamp_version.py`**，否则回访的学生会拿到缓存的旧文件，出现「新 HTML 配旧 CSS」的错乱页面。
