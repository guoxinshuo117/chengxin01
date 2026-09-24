# 《界线》AI 时代学术诚信教育总站

2026 年「筑梦基金」立项作品，面向大学生。纯静态前端 + 一个 CloudBase 云函数。
详细说明见 `README.md` 与 `docs/`。本文件只放**每次都必须遵守、忘了就出事**的规则。

## 红线（不可违反）

1. **申报类内容一律手写，禁止 AI 生成。**
   项目进度、成果状态、评审情况、完成度——这类内容我不得生成、不得润色、不得"帮忙补全"。
   有前科：曾生成过"基于 React""已通过校内初审""白皮书已完成"，**全部与事实不符**。
   这与本项目的主题（学术诚信）直接冲突，是本项目最严重的失误类型。
   如果用户要求我写这类内容，先提醒这条规则，由用户自己决定。

2. **API key 绝不写入任何项目文件。**
   只允许放本机环境变量或私有 `.env`。不进前端、不进配置、不进文档、不进草稿。

3. **AI 生成的案例不得描述成真实处分案例**，除非有可核验来源并已脱敏。
   未经确认的政策摘要不得当成正式规则。

## 硬约定

- **改配色只动 `assets/tokens.css`。** 全站颜色/字体/切边/层深的唯一来源，三套 CSS 都引它。
  任何页面都不再自定义 `:root`。
- **本地预览用 `python tools/serve.py`（端口 8123）。**
  不要用 `python -m http.server`——它会让浏览器缓存 css/js，改了看不到变化，
  很容易误判成"改了没效果"。`.claude/launch.json` 已配好，可直接启动。
- **改完 css/js、上线前必跑 `python tools/stamp_version.py`。**
  纯静态站没有构建步骤、文件名固定，不打版本号回访学生会看到
  "新 HTML 配旧 CSS"的错乱页面。
- **隐私说明不要硬编码在 HTML 里。** 统一用 `data-notice="key"` 属性，
  文案来自 `data/collection.config.js` 的 `notices`，随 `enabled` 开关自动切换。
  目的是杜绝"代码在传数据、页面还说不会上传"。
- **只有 `content/published/` 面向学生展示。**
  `content/drafts/`、`ai-workflow/` 是未确认区，且已被 `.gitignore` 忽略。

## Git：注意推错仓库

这个仓库有两个 remote，容易推错：

| 分支 | 跟踪 | 仓库 |
|------|------|------|
| `codex/chengxin02`（当前活跃） | `chengxin02/main` | `guoxinshuo117/chengxin02` |
| `main`（较旧） | `origin/main` | `guoxinshuo117/chengxin01` |

**`origin` 指向的是 chengxin01，不是当前在用的仓库。** 推送前确认目标，
不要习惯性 `git push origin`。未经用户明确要求不要推送。

## 主链路

五段有先后顺序，不是并列入口：`00 校准 → 01 测量 → 02 代入 → 03 取证 → 04 留痕`。
顺序定义在 `data/site.config.js` 的 `chapters`。
改顺序要同步内页首屏编号和底部「下一段」链接。

## 出题标准

情境必须具体；必须有"看似安全实则灰色"的选项；不能让人一眼看出标准答案。
总站自测题与游戏题库同样遵守。详见 `modules/jiexian-game/README.md`。

## 细节去哪查

| 需要 | 看 |
|------|-----|
| 分层与模块职责 | `docs/ARCHITECTURE.md` |
| 内容字段格式 | `docs/CONTENT_SCHEMA.md` |
| 收集什么数据 | `docs/DATA_HANDLING.md` |
| 部署 | `docs/DEPLOYMENT.md` |
| 上线检查清单 | `docs/STUDENT_OPEN_CHECKLIST.md` |
| 与其他 AI 的协作约定 | `docs/AI_COLLABORATION.md` |
| 云函数与数据库配置 | `backend/cloudbase/README.md` |
