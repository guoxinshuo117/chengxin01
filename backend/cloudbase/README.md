# 腾讯云 CloudBase 数据后端部署

《界线》的匿名数据收集后端。一个云函数 + 一个数据库集合，前端通过 HTTP 访问服务写入。

---

## ⚠️ 最重要的一条：数据库权限

创建集合后**必须**把权限设为「**仅管理端可读写**」（也叫「仅创建者可读写」之外的最严格那档，控制台里的措辞可能是「自定义安全规则」中的 `{"read": false, "write": false}`）。

云函数用的是管理员权限，不受这条限制，写入照常。但如果集合权限是「所有用户可读」，任何人都能通过 CloudBase 的 Web SDK 把整张表拉走——里面有学生自愿填写的**联系方式**。

**这一条配错，就是一次真实的数据泄露。** 部署完请务必回到控制台确认一次。

---

## 零、先在本地验证（不需要腾讯云账号）

改过云函数之后、上传之前，先跑这两个：

```bash
node backend/cloudbase/local-test/test.js
```

23 项断言，覆盖请求校验、consent、蜜罐、去重、字段裁剪、题干与选项原文不入库、
无 IP 字段。退出码 0 表示全通过。

```bash
node backend/cloudbase/local-test/serve.js
```

把真实的云函数挂在 `http://127.0.0.1:8898/jiexian-collect`（内存假数据库）。
再起一个静态服务跑前端，在浏览器控制台临时指过去，就能完整走一遍提交流程：

```js
JIEXIAN_COLLECTION.enabled  = true;
JIEXIAN_COLLECTION.endpoint = 'http://127.0.0.1:8898/jiexian-collect';
JiexianData.applyNotices();
```

访问 `http://127.0.0.1:8898/__dump` 看收到了什么。
**注意用控制台临时改，不要改仓库里的 `collection.config.js`**，免得误提交。

## 一、创建环境

1. 登录腾讯云 → 云开发 CloudBase → 新建环境
2. 计费方式按量计费即可，这个项目的量级基本落在免费额度内
3. 记下**环境 ID**，后面每一步都要用

## 二、创建数据库集合

1. 云开发控制台 → 数据库 → 新建集合
2. 集合名：`jiexian_responses`（必须一致，云函数里写死了）
3. **权限设置 → 仅管理端可读写**（见上面的警告）

建议在 `recordId` 字段上建一个索引（唯一索引更好）。云函数按这个字段去重，数据量上来后没索引会变慢。

## 三、部署云函数

1. 云开发控制台 → 云函数 → 新建云函数
2. 函数名：`jiexian-collect`
3. 运行环境：Node.js 16 及以上
4. 提交方式：本地上传文件夹，选择本仓库的 `backend/cloudbase/jiexian-collect/` 整个目录
   （里面的 `package.json` 声明了 `@cloudbase/node-sdk`，CloudBase 会自动安装依赖）
5. 函数入口保持默认 `index.main`

### 环境变量（可选但建议）

| 变量名 | 值 | 作用 |
|---|---|---|
| `ALLOW_ORIGIN` | 你的正式站点地址，如 `https://jiexian-xxxx.tcloudbaseapp.com` | 限制只有你的站点能调这个接口。不配则默认 `*`，谁都能调 |

先用 `*` 跑通，确认能写入后再收紧。

## 四、开启 HTTP 访问服务

1. 云开发控制台 → 访问服务（或「HTTP 访问服务」）
2. 新建触发路径，例如 `/jiexian-collect`，绑定到 `jiexian-collect` 云函数
3. 拿到完整地址，形如：

```
https://<环境ID>.service.tcloudbase.com/jiexian-collect
```

## 五、接入前端

编辑 `data/collection.config.js`：

```js
endpoint: "https://<环境ID>.service.tcloudbase.com/jiexian-collect",
enabled: true,
```

改成 `true` 的同时，**页面上对学生的隐私说明会自动切换**成 `notices.collecting` 那一套（说明会上传、说明不收集 IP）。这是有意设计的：行为和承诺由同一个开关控制，不会出现代码在传数据、页面还在说「不会上传」的情况。

## 六、验证

部署完按顺序验证，任何一步不过就不要上线：

```bash
# 1. 接口活着，且正确拒绝非法请求
curl -i -X POST "https://<环境ID>.service.tcloudbase.com/jiexian-collect" \
  -H "Content-Type: application/json" \
  -d '{"type":"nope","payload":{"consent":true}}'
# 期望 400 invalid_type

# 2. 缺少 consent 被拒
curl -i -X POST "https://<环境ID>.service.tcloudbase.com/jiexian-collect" \
  -H "Content-Type: application/json" \
  -d '{"id":"t1","type":"feedback","payload":{"feedback":"测试"}}'
# 期望 400 missing_consent

# 3. 正常写入
curl -i -X POST "https://<环境ID>.service.tcloudbase.com/jiexian-collect" \
  -H "Content-Type: application/json" \
  -d '{"id":"test-001","anonId":"a1","type":"feedback","payload":{"feedback":"这是一条测试","consent":true}}'
# 期望 200 stored

# 4. 同一个 id 再发一次（模拟断网补交）
curl -i -X POST "https://<环境ID>.service.tcloudbase.com/jiexian-collect" \
  -H "Content-Type: application/json" \
  -d '{"id":"test-001","anonId":"a1","type":"feedback","payload":{"feedback":"这是一条测试","consent":true}}'
# 期望 200 duplicate，数据库里仍然只有一条
```

然后在浏览器里：

- 打开首页提交一次反馈 → 控制台数据库出现新记录
- 做完一次自测点「保存匿名结果」→ 出现 `quiz_result` 记录，`payload.answers` 里**只有题号和分值，没有题干和选项原文**
- 打开浏览器开发者工具 → Network，确认请求返回 200 而不是被 CORS 拦截
- 检查记录里**没有 IP 字段**

最后回到控制台，**再确认一次集合权限是「仅管理端可读写」**。

---

## 收了什么、没收什么

| 收 | 不收 |
|---|---|
| 随机生成的匿名 ID（`anonId`，存在学生浏览器里） | 姓名、学号 |
| 年级段、学院方向（都是可选，学生可以不填） | IP 地址 |
| 自测的题号、维度、场景标签、分值 | 自测中你选了哪句话的原文 |
| 寄语原文、反馈原文 | User-Agent、Referer、地理位置 |
| 自愿填写的联系方式 | Cookie、任何跨站追踪标识 |

**`contact` 是唯一可能识别到个人的字段**，且完全出于学生自愿。不要把它导出到任何公开材料里，结项报告只用聚合统计。

## 断网补交

学生提交时如果网络不通，记录会留在他自己浏览器的 localStorage 队列里，下次打开站点任意页面时自动补交。云函数按 `recordId` 去重，重复补交不会产生重复行。

队列上限 50 条（`data/collection.config.js` 的 `queueLimit`），超出丢弃最旧的。

## 关掉收集

把 `data/collection.config.js` 的 `enabled` 改回 `false` 即可。前端立即停止发送，页面文案自动切回「不会上传」那一套。已经入库的数据不受影响，需要删除请到控制台操作。
