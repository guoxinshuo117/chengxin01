# 《界线》AI 时代学术诚信教育总站

《界线》是 2026 年「筑梦基金」立项作品，面向大学生的 AI 时代学术诚信教育站点。
纯静态前端 + 一个云函数，部署在腾讯云 CloudBase。

## 定位

面向学生开放，用于 AI 时代学术诚信宣传教育、匿名自测、互动游戏体验、案例政策学习、
留言寄语和调研反馈。核心体验板块是 `modules/jiexian-game/` 的校园地图互动游戏。

## 目录

- `index.html`：总站首页。
- `assets/tokens.css`：**全站设计令牌（颜色/字体/切边/层深）唯一来源**，改配色只动这里。
- `data/site.config.js`：主链路五段（`chapters`）与首页内容配置。
- `data/collection.config.js`：数据收集开关 + 页面隐私文案（两者由同一处驱动）。
- `modules/jiexian-game/`：校园地图互动游戏，核心体验板块。
- `modules/quiz/`：12 题 AI 使用自测，带逐题解析。
- `modules/evidence/`：证据库（真实案例 + 法规条文合并为一层，共用筛选）。
- `modules/pledge/`：留言寄语。
- `modules/shared/`：跨模块的提交层、样式和工具。
- `content/drafts/`：AI 生成草稿落点（不发布）。
- `content/published/`：人工确认后的正式内容。
- `backend/cloudbase/`：CloudBase 云函数数据后端。
- `tools/serve.py`：本地预览服务器（禁用缓存）。
- `tools/stamp_version.py`：给 css/js 引用打版本号，上线前必跑。
- `docs/`：项目文档。

## 本地预览

```
python tools/serve.py
```

打开 http://localhost:8123 。这个服务器对所有响应发 `no-store`，改完代码直接刷新即可。
（不要用 `python -m http.server`：它会让浏览器缓存 css/js，改了看不到变化，很容易误判成「改了没效果」。）

## 主链路

四个模块是一条有先后的链，不是并列入口：
`01 测量 → 02 代入 → 03 取证 → 04 留痕`。首页另有一道 `00 校准` 题作为入口。
顺序定义在 `data/site.config.js` 的 `chapters`，改顺序要同步内页首屏编号和底部「下一段」链接，
详见 `docs/ARCHITECTURE.md`。

## 安全与内容红线

**API key** 只允许放在本机环境变量或私有 `.env`，不得写入前端、配置、文档或草稿。
`content/drafts/`、`ai-workflow/` 默认被 `.gitignore` 忽略。

**项目进度、成果状态等申报类内容一律手写，不经 AI 生成。**
AI 会编出看似合理的假进度（曾经发生过：生成的项目档案里写着"基于 React""已通过校内初审"
"白皮书已完成"，全部与事实不符），这与本项目的主题直接冲突。

**页面上的隐私说明不要硬编码在 HTML 里。** 统一用 `data-notice="key"` 属性，
文案来自 `data/collection.config.js` 的 `notices`，随 `enabled` 开关自动切换。
这样不会出现「代码在传数据、页面还在说不会上传」的情况。

## 内容接入

- 案例：编辑 `content/published/cases.js`
- 政策：编辑 `content/published/policies.js`
- 自测：编辑 `content/published/questions.js`
- 游戏题库与剧情：`modules/jiexian-game/questions.js`、`story.js`
- 具体字段见 `docs/CONTENT_SCHEMA.md`

出题标准见 `modules/jiexian-game/README.md`：情境必须具体、必须有「看似安全实则灰色」
的选项、不能让人一眼看出标准答案。总站自测题同样遵守这套标准。

## 数据收集

默认关闭（`data/collection.config.js` 的 `enabled: false`），所有提交只存在学生本机。

开启方式见 `backend/cloudbase/README.md`。要点：

1. 建数据库集合 `jiexian_responses`，**权限必须设为「仅管理端可读写」**
2. 部署云函数 `jiexian-collect`，开启 HTTP 访问服务
3. 把地址填进 `endpoint`，`enabled` 改成 `true`

收什么、不收什么见 `docs/DATA_HANDLING.md`。简述：不收 IP、不收姓名学号、
自测只上传题号和分值不上传选项原文。

## 部署

见 `docs/DEPLOYMENT.md`。上线前的完整检查清单见 `docs/STUDENT_OPEN_CHECKLIST.md`。
