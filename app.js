const config = window.JIEXIAN_SITE || {};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderList(id, items) {
  const box = document.getElementById(id);
  if (!box) return;
  (items || []).forEach(item => box.appendChild(el("li", "", item)));
}

function renderPaths() {
  const grid = document.getElementById("path-grid");
  (config.paths || []).forEach(item => {
    const card = el("a", "path-card");
    card.href = item.href;
    card.appendChild(el("span", "path-no", item.no));
    card.appendChild(el("h3", "", item.title));
    card.appendChild(el("p", "", item.description));
    grid.appendChild(card);
  });
}

function renderGuide() {
  const box = document.getElementById("guide-list");
  (config.guides || []).forEach(item => {
    const card = el("article", "guide-card");
    card.appendChild(el("h3", "", item.title));
    card.appendChild(el("p", "", item.text));
    box.appendChild(card);
  });
}

function renderModules() {
  const grid = document.getElementById("module-grid");
  (config.modules || []).forEach(item => {
    const card = el("article", "module-card");
    card.appendChild(el("span", "module-icon", item.icon));
    card.appendChild(el("h3", "", item.title));
    card.appendChild(el("p", "", item.description));

    const meta = el("div", "module-meta");
    meta.appendChild(el("span", "", item.audience || item.owner || ""));
    meta.appendChild(el("span", "", item.status || ""));
    card.appendChild(meta);

    if (item.href) {
      const link = el("a", "module-link", item.cta || "打开");
      link.href = item.href;
      card.appendChild(link);
    }

    grid.appendChild(card);
  });
}

function statusText(result) {
  if (!result.ok) {
    if (result.reason === "too_fast") return "请停留几秒后再提交。";
    if (result.reason === "missing_consent") return "请先勾选匿名收集说明。";
    return "提交未成功，请稍后重试。";
  }
  if (!result.queued) return window.JiexianData.notice("statusOk") || "已匿名提交，谢谢你。";
  // 开启收集后仍进队列 = 这次网络没通，下次打开页面会自动补交
  return window.JiexianData.isCollecting()
    ? "网络未通，已暂存在本机，下次打开页面会自动补交。"
    : window.JiexianData.notice("statusOk");
}

function bindFeedback() {
  const form = document.getElementById("feedback-form");
  const status = document.getElementById("feedback-status");
  if (!form || !window.JiexianData) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = {
      gradeBand: data.get("gradeBand") || "",
      college: window.JiexianData.cleanText(data.get("college"), 40),
      feedback: window.JiexianData.cleanText(data.get("feedback"), 600),
      contact: window.JiexianData.cleanText(data.get("contact"), 80),
      consent: data.get("consent") === "on",
      website: data.get("website") || ""
    };
    status.textContent = "提交中...";
    const result = await window.JiexianData.submitResponse("feedback", payload, {
      source: "homepage_feedback",
      honeypot: payload.website,
      requireConsent: true
    });
    status.textContent = statusText(result);
    if (result.ok) form.reset();
  });
}

renderList("principle-list", config.principles);
renderPaths();
renderGuide();
renderModules();
bindFeedback();
