/* 证据库：把「真实案例」和「法规条文」放进同一层。
 *
 * 合并的理由：这两者对学生不是两件事。法规告诉你线画在哪，案例告诉你越过去会怎样，
 * 单看任何一边都不完整。内容仍分别维护在 content/published/cases.js 和 policies.js，
 * 两种数据结构不同，这里各用各的模板渲染，只是共用一个筛选层。
 */

const kit = window.ModuleKit;
const cases = window.JIEXIAN_CASES || [];
const policies = window.JIEXIAN_POLICIES || [];

const grid = document.getElementById("evidence-grid");
const filterBox = document.getElementById("ev-filters");
const countEl = document.getElementById("ev-count");

function caseCard(item) {
  return `
    <article class="module-card" data-kind="case">
      <span class="ev-kind ev-kind-case">真实案例</span>
      ${item.image ? '<img class="case-visual" src="' + kit.escapeHTML(item.image) + '" alt="' + kit.escapeHTML(item.title) + '">' : ""}
      ${kit.tags([item.tag, item.date])}
      <h2>${kit.escapeHTML(item.title)}</h2>
      <p>${kit.escapeHTML(item.situation)}</p>
      <p><strong>风险：</strong>${kit.escapeHTML(item.risk)}</p>
      <p><strong>边界：</strong>${kit.escapeHTML(item.boundary)}</p>
      ${(item.discussion || []).length ? '<ul>' + item.discussion.map(q => '<li>' + kit.escapeHTML(q) + '</li>').join("") + '</ul>' : ''}
      ${kit.sourceList(item.sources)}
    </article>
  `;
}

function policyCard(item) {
  return `
    <article class="module-card" data-kind="rule">
      <span class="ev-kind ev-kind-rule">法规条文</span>
      ${kit.tags([item.category, item.level, item.status])}
      <h2>${kit.escapeHTML(item.title)}</h2>
      <p><strong>来源：</strong>${kit.escapeHTML(item.source)}</p>
      <p><strong>生效：</strong>${kit.escapeHTML(item.effectiveDate || "以原文为准")}</p>
      <p>${kit.escapeHTML(item.summary)}</p>
      <p><strong>对你意味着：</strong>${kit.escapeHTML(item.studentAction)}</p>
      ${(item.articles || []).length ? kit.tags(item.articles) : ""}
      ${kit.link(item.sourceUrl, "查看官方原文", "module-btn")}
    </article>
  `;
}

// 法规在前、案例在后：先知道线在哪，再看越过去的后果
const items = [
  ...policies.map(p => ({ kind: "rule", html: policyCard(p) })),
  ...cases.map(c => ({ kind: "case", html: caseCard(c) }))
];

const FILTERS = [
  { key: "all",  label: "全部" },
  { key: "rule", label: "法规条文" },
  { key: "case", label: "真实案例" }
];

let active = "all";

function visible() {
  return active === "all" ? items : items.filter(i => i.kind === active);
}

function render() {
  const list = visible();
  grid.innerHTML = list.length
    ? list.map(i => i.html).join("")
    : kit.empty("这一类暂时没有内容。");

  // 卡片是动态出来的，得让入场层重新认一遍。错峰到第 7 张封顶，
  // 否则筛到 9 条时最后一张要等一秒才出来，切换筛选就变卡了。
  [...grid.children].forEach((node, i) => {
    node.setAttribute("data-reveal", String(Math.min(i, 6)));
  });
  // 首次渲染时 fx.js 还没加载（它排在最后），由它自己的首扫接管
  if (window.JiexianFX) window.JiexianFX.reveal(grid);

  countEl.textContent = active === "all"
    ? `共 ${items.length} 条 · 法规 ${policies.length} · 案例 ${cases.length}`
    : `${list.length} 条`;

  [...filterBox.children].forEach(btn => {
    const on = btn.dataset.key === active;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
}

if (!items.length) {
  grid.innerHTML = kit.empty("证据库数据尚未发布。");
  filterBox.remove();
} else {
  FILTERS.forEach(f => {
    const n = f.key === "all" ? items.length : items.filter(i => i.kind === f.key).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.key = f.key;
    btn.innerHTML = kit.escapeHTML(f.label) + ' <b>' + n + '</b>';
    btn.addEventListener("click", () => { active = f.key; render(); });
    filterBox.appendChild(btn);
  });
  render();
}
