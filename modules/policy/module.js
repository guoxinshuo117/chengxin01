const kit = window.ModuleKit;
const policies = window.JIEXIAN_POLICIES || [];
const grid = document.getElementById("policy-grid");

grid.innerHTML = policies.length ? policies.map(item => `
  <article class="module-card">
    ${kit.tags([item.source, item.level])}
    <h2>${kit.escapeHTML(item.title)}</h2>
    <p>${kit.escapeHTML(item.summary)}</p>
    <p><strong>学生行动：</strong>${kit.escapeHTML(item.studentAction)}</p>
    ${item.sourceUrl ? '<p><a class="module-btn" href="' + kit.escapeHTML(item.sourceUrl) + '">查看来源</a></p>' : ''}
  </article>
`).join("") : kit.empty("等待政策摘要。请先核验来源，再填入 published/policies.js。");

