const kit = window.ModuleKit;
const policies = window.JIEXIAN_POLICIES || [];
const grid = document.getElementById("policy-grid");

grid.innerHTML = policies.length ? policies.map(item => `
  <article class="module-card">
    ${kit.tags([item.category, item.level, item.status])}
    <h2>${kit.escapeHTML(item.title)}</h2>
    <p><strong>来源：</strong>${kit.escapeHTML(item.source)}</p>
    <p><strong>生效：</strong>${kit.escapeHTML(item.effectiveDate || "以原文为准")}</p>
    <p>${kit.escapeHTML(item.summary)}</p>
    <p><strong>学生行动：</strong>${kit.escapeHTML(item.studentAction)}</p>
    ${(item.articles || []).length ? kit.tags(item.articles) : ""}
    ${kit.link(item.sourceUrl, "查看官方来源", "module-btn")}
  </article>
`).join("") : kit.empty("等待法律边界数据。");
