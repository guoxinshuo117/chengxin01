# Google Apps Script + Sheets 后端

这个目录里的 `Code.gs` 是学生开放版的数据接收后端模板。

## 部署步骤

1. 新建一个 Google Sheet，命名如 `界线_学生开放版_匿名反馈`。
2. 复制 Sheet URL 中 `/d/` 和 `/edit` 之间的 ID。
3. 打开 [Apps Script](https://script.google.com/)，新建项目。
4. 把 `Code.gs` 内容复制进去。
5. 将 `CONFIG.spreadsheetId` 改成你的 Sheet ID。
6. 先运行一次 `setupSheets()`，授权后会创建：
   - `responses`
   - `pledges`
   - `feedback`
   - `events`
   - `content_flags`
7. 点击 Deploy > New deployment > Web app。
8. Execute as 选择自己；Who has access 选择 Anyone。
9. 复制 `/exec` 结尾的 Web App URL。
10. 回到前端 `data/collection.config.js`：
    - `endpoint` 填入 Web App URL。
    - `enabled` 改成 `true`。

## 数据原则

- 默认匿名，不收姓名、学号、手机号。
- 联系方式只允许学生自愿填写。
- Google Sheet 不要公开分享。
- 如需公开展示寄语，请先人工筛选，避免直接把原始提交公开。

