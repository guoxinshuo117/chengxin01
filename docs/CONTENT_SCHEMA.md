# 内容数据结构

本项目的公开内容集中在 `content/published/`。项目档案模块已整体移除：申报进度与成果状态不属于学生端内容，且必须手写核实，不能由 AI 生成。

## AI 自测题

文件：`content/published/questions.js`

`window.JIEXIAN_QUESTIONS` 必须保持 12 道题。每题字段：

- `id`：稳定编号。
- `scene`：校园或学习场景。
- `dimension`：`learn`、`write`、`code`、`exam`、`disclose`。
- `text`：题干。
- `sourceTitle`、`sourceOrg`、`sourceUrl`：权威来源。
- `basis`：从来源提炼出的规则依据。
- `options`：四个选项，`score` 为 0-3，分值越高越符合诚信边界。

## 诚信案例

文件：`content/published/cases.js`

每个案例包含 `title`、`date`、`tag`、`image`、`situation`、`risk`、`boundary`、`discussion` 和 `sources`。`sources` 至少包含一个可公开访问的来源链接。

## 法律边界

文件：`content/published/policies.js`

每条记录包含 `category`、`level`、`status`、`title`、`source`、`effectiveDate`、`summary`、`studentAction`、`sourceUrl`、`articles`。

SJTU 校内规则目前是展示模板，上线前需要由项目所有者用学校官网或院系发布的最新手册替换。
