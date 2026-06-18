# GitHub Pages 部署步骤

## 1. 上线前检查

在项目根目录检查：

使用本机密钥扫描命令检查常见 API key、token 和私钥模式。不要把真实密钥或可识别的密钥前缀写进仓库文档。

确认以下内容不会上传：

- `.env`
- API key
- `content/drafts/` 中的未审核 AI 草稿
- `ai-workflow/inbox/`
- `ai-workflow/review-package/`
- 学生提交数据

## 2. 第一阶段：保持静态公开版

第一阶段先不上 Google 后端，确认 `data/collection.config.js` 保持：

```js
endpoint: "",
enabled: false
```

此时自测、反馈和寄语只在浏览器本机生成或暂存，不会上传集中数据库。

## 3. 初始化 Git

```powershell
git init
git add .
git status --short
git commit -m "Build student-facing Jiexian portal"
```

如果 `git status` 里出现 `.env`、草稿 JSON、审核包或截图，先停止并修正 `.gitignore`。

## 4. 推送 GitHub

```powershell
git branch -M main
git remote add origin https://github.com/<owner>/<repo>.git
git push -u origin main
```

## 5. 开启 Pages

GitHub 仓库 Settings > Pages：

- Source: Deploy from a branch
- Branch: `main`
- Folder: `/root`

等待 GitHub Pages 生成链接后，测试：

- 首页可打开
- 自测可完成
- 反馈和寄语显示为本机保存，不上传
- 手机端布局正常

## 6. 第二阶段：接入数据后端

效果确认后再执行：

1. 按 `backend/apps-script/README.md` 部署 Apps Script。
2. 将 Web App `/exec` URL 填入 `data/collection.config.js`。
3. 将 `enabled` 改为 `true`。
4. 用本地页面提交一次反馈，确认 Google Sheets 有新行。
5. 重新核对页面隐私说明，确保实际收集字段和公开说明一致。
