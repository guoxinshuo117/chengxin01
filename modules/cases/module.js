const kit = window.ModuleKit;
const cases = window.JIEXIAN_CASES || [];
const grid = document.getElementById("case-grid");

grid.innerHTML = cases.length ? cases.map(item => `
  <article class="module-card">
    ${kit.tags([item.tag, item.source])}
    <h2>${kit.escapeHTML(item.title)}</h2>
    <p>${kit.escapeHTML(item.situation)}</p>
    <p><strong>风险：</strong>${kit.escapeHTML(item.risk)}</p>
    <p><strong>边界：</strong>${kit.escapeHTML(item.boundary)}</p>
    ${(item.discussion || []).length ? '<ul>' + item.discussion.map(q => '<li>' + kit.escapeHTML(q) + '</li>').join("") + '</ul>' : ''}
  </article>
`).join("") : kit.empty("等待其他 AI 或人工协作者交付案例草稿。确认后填入 published/cases.js。");

