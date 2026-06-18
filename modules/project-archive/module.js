const kit = window.ModuleKit;
const items = window.JIEXIAN_PROJECT_ITEMS || [];
const grid = document.getElementById("project-grid");

const defaults = [
  {
    type: "框架",
    title: "总站框架",
    summary: "当前项目只负责入口、模块边界、内容槽、协作流和审核交付口。",
    href: "../../docs/ARCHITECTURE.md"
  },
  {
    type: "协作",
    title: "AI 协作约定",
    summary: "其他 AI 负责生产内容，本框架负责接入与归档。",
    href: "../../docs/AI_COLLABORATION.md"
  },
  {
    type: "内容",
    title: "内容 Schema",
    summary: "案例、政策、自测题等内容格式建议。",
    href: "../../docs/CONTENT_SCHEMA.md"
  }
];

const data = items.length ? items : defaults;

grid.innerHTML = data.map(item => `
  <article class="module-card">
    ${kit.tags([item.type, item.status])}
    <h2>${kit.escapeHTML(item.title)}</h2>
    <p>${kit.escapeHTML(item.summary || item.description)}</p>
    ${item.href ? '<p><a class="module-btn" href="' + kit.escapeHTML(item.href) + '">打开</a></p>' : ''}
  </article>
`).join("");

