const kit = window.ModuleKit;
const key = "jiexian_portal_pledges_v1";
const input = document.getElementById("pledge-input");
const grid = document.getElementById("pledge-grid");
const status = document.getElementById("pledge-status");

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data.slice(0, 24) : [];
  } catch (e) {
    return [];
  }
}

function write(items) {
  localStorage.setItem(key, JSON.stringify(items.slice(0, 24)));
}

function render() {
  const items = read();
  grid.innerHTML = items.length ? items.map((text, idx) => `
    <article class="module-card">
      ${kit.tags(["#" + String(idx + 1).padStart(2, "0")])}
      <p>${kit.escapeHTML(text)}</p>
    </article>
  `).join("") : kit.empty("还没有寄语。这里的数据只保存在本机浏览器里。");
}

document.getElementById("pledge-add").addEventListener("click", async () => {
  const text = input.value.trim().replace(/\s+/g, " ");
  if (!text) return;
  if (!document.getElementById("pledge-consent").checked) {
    status.textContent = "请先勾选匿名收集说明。";
    return;
  }
  write([text, ...read()]);
  input.value = "";
  render();
  status.textContent = "提交中...";
  if (window.JiexianData) {
    const payload = {
      pledge: text,
      gradeBand: document.getElementById("pledge-grade").value,
      contact: window.JiexianData.cleanText(document.getElementById("pledge-contact").value, 80),
      consent: document.getElementById("pledge-consent").checked,
      website: document.getElementById("pledge-website").value
    };
    const res = await window.JiexianData.submitResponse("pledge", payload, {
      source: "pledge_module",
      honeypot: payload.website,
      requireConsent: true
    });
    status.textContent = res.ok
      ? (res.queued ? "已加入本机寄语墙，当前公开版不会上传。" : "已匿名提交。")
      : "提交失败，请稍后再试。";
  } else {
    status.textContent = "已加入本机寄语墙。";
  }
});

document.getElementById("pledge-clear").addEventListener("click", () => {
  write([]);
  render();
});

render();
