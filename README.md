# 《界线》AI 时代学术诚信教育总站

这是一个新的干净框架项目，位于 `E:\AI\项目\诚信\jiexian-edu-portal`。

## 定位

总站面向学生开放，用于 AI 时代学术诚信宣传教育、匿名自测、互动游戏体验、案例政策学习、留言寄语和调研反馈。旧《界线》互动游戏已复制到 `modules/jiexian-game/`，作为重点体验板块接入。

当前优先部署为 GitHub Pages 纯静态公开版：不接入集中数据后端，不上传学生反馈。自测结果、留言和反馈只在学生浏览器本机生成或暂存。后续效果确认后，再按需要接入 Google Apps Script / Sheets 或其他后端。

## 目录

- `index.html`：总站首页。
- `data/site.config.js`：总站模块、流程、审核项配置。
- `modules/jiexian-game/`：旧互动游戏模块。
- `modules/cases/`：诚信案例模块壳。
- `modules/policy/`：政策法律模块壳。
- `modules/quiz/`：AI 使用自测模块壳。
- `modules/pledge/`：留言寄语模块壳。
- `modules/project-archive/`：项目档案模块壳。
- `content/drafts/`：AI 生成草稿落点。
- `content/published/`：人工确认后的正式内容。
- `ai-workflow/inbox/`：其他 AI 的输入交付口。
- `ai-workflow/review-package/`：交给 Claude 的审核包。
- `backend/apps-script/`：Google Apps Script + Sheets 后端模板。
- `docs/`：框架文档。

## 安全

API key 只允许放在本机环境变量或私有 `.env`。不要写入前端、配置、文档、草稿或审核包。

当前公开版不上传学生提交数据。`content/drafts/`、`ai-workflow/inbox/`、`ai-workflow/review-package/` 默认被 `.gitignore` 忽略，避免未审核草稿和审核材料随 Pages 发布。

## 内容接入

- 案例：编辑 `content/published/cases.js`。
- 政策：编辑 `content/published/policies.js`。
- 自测：编辑 `content/published/questions.js`。
- 项目档案：编辑 `content/published/project.js`。
- 具体字段见 `docs/CONTENT_SCHEMA.md`。

## 数据后端（二阶段）

当前 `data/collection.config.js` 保持 `enabled: false`，不向任何后端提交数据。

需要集中调研时再执行：

1. 按 `backend/apps-script/README.md` 创建 Google Sheet 和 Apps Script Web App。
2. 将 Web App `/exec` URL 填入 `data/collection.config.js` 的 `endpoint`。
3. 将 `enabled` 改为 `true`。
4. 本地和线上测试匿名反馈、自测结果、寄语提交是否写入 Sheets。

## 部署

部署到 GitHub Pages 前，按 `docs/DEPLOYMENT.md` 检查：

- 没有 `.env`、API key、学生数据、未审核草稿。
- 第一阶段保持 `data/collection.config.js` 的 `enabled: false`。
- GitHub Pages 选择仓库根目录作为发布源。
