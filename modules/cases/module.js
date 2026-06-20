const kit = window.ModuleKit;
const cases = window.JIEXIAN_CASES || [];
const grid = document.getElementById("case-grid");

grid.innerHTML = cases.length ? cases.map(item => `
  <article class="module-card">
    ${item.image ? '<img class="case-visual" src="' + kit.escapeHTML(item.image) + '" alt="' + kit.escapeHTML(item.title) + '">' : ""}
    ${kit.tags([item.tag, item.date])}
    <h2>${kit.escapeHTML(item.title)}</h2>
    <p>${kit.escapeHTML(item.situation)}</p>
    <p><strong>风险：</strong>${kit.escapeHTML(item.risk)}</p>
    <p><strong>边界：</strong>${kit.escapeHTML(item.boundary)}</p>
    ${(item.discussion || []).length ? '<ul>' + item.discussion.map(q => '<li>' + kit.escapeHTML(q) + '</li>').join("") + '</ul>' : ''}
    ${kit.sourceList(item.sources)}
  </article>
`).join("") : kit.empty("案例数据尚未发布。");
