# 部署步骤

主部署目标是**腾讯云 CloudBase 静态托管**（境内可达，与数据后端同环境）。
GitHub Pages 作为备用镜像保留。

## 1. 上线前检查

确认以下内容不在仓库里：

- `.env`、任何 API key、SecretId / SecretKey
- `content/drafts/` 中未审核的 AI 草稿
- `ai-workflow/inbox/`、`ai-workflow/review-package/`
- 任何学生提交数据

以及：

- 页面上的隐私说明与 `data/collection.config.js` 的 `enabled` 实际状态一致
  （文案由 `notices` 驱动，正常情况下会自动一致，改过 HTML 的话要复查）
- `content/published/` 里没有 AI 生成后未经人工核实的内容，尤其是项目进度类表述

## 2. 部署静态站点到 CloudBase

1. 腾讯云 → 云开发 CloudBase → 选择环境 → 静态网站托管 → 开启
2. 把仓库根目录整体上传（`index.html` 必须在根）
3. 拿到默认域名，形如 `https://<环境ID>.tcloudbaseapp.com`

不需要 `.nojekyll`（那是 GitHub Pages 专用的），留着无害。

**关于域名备案**：用 CloudBase 默认域名可以直接访问，不需要备案。
如果要绑定自己的域名并指向境内服务器，需要完成 ICP 备案，流程通常 1–3 周，
请提前算进项目时间表。

## 3. 部署数据后端

见 `backend/cloudbase/README.md`。顺序是：

1. 建数据库集合 `jiexian_responses`，**权限设为「仅管理端可读写」**
2. 部署云函数 `jiexian-collect`
3. 开启 HTTP 访问服务，拿到 endpoint
4. 把 endpoint 填进 `data/collection.config.js`，`enabled` 改成 `true`
5. 重新上传静态文件

`enabled` 改成 `true` 的同时，页面上对学生的隐私说明会自动切换。
这是有意设计的：不存在「代码在传数据、页面还在说不会上传」这种状态。

## 4. 上线后验证

- 首页、自测、游戏、案例、法律、寄语六个入口都能打开
- 完整做一次 12 题自测，结果页的逐题回看正常显示，来源链接可点开
- 提交一次反馈，CloudBase 数据库出现新记录
- 记录里**没有 IP 字段**，自测记录里**没有题干和选项原文**
- 浏览器开发者工具 Network 里请求返回 200，没有被 CORS 拦截
- 用手机打开一次（当前版本以桌面/投屏 16:9 为主，竖屏体验尚未适配）

## 5. GitHub Pages 备用镜像（可选）

```bash
git push origin main
```

仓库 Settings → Pages → Deploy from a branch → `main` → `/root`。

注意 `github.io` 在境内访问不稳定，只作为备份和源码展示，不要作为对学生分发的主链接。
**同一时间只对外公布一个地址**，否则同学看到的可能是旧版本。

## 6. 关闭数据收集

把 `data/collection.config.js` 的 `enabled` 改回 `false` 并重新上传即可。
前端立即停止发送，页面文案自动切回「不会上传」那一套。
