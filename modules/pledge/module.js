const kit = window.ModuleKit;
const key = "jiexian_portal_pledges_v2";
const input = document.getElementById("pledge-input");
const grid = document.getElementById("pledge-grid");
const status = document.getElementById("pledge-status");

const seed = [
  { text: "让 AI 帮我走得更快，但不让它替我走完学习。", tag: "学习" },
  { text: "引用先核验，署名先说明，拿不准就先问老师。", tag: "边界" },
  { text: "我会保留原始数据和修改记录，让成果经得起追问。", tag: "科研" },
  { text: "闭卷和独立作业里，便利不能压过公平。", tag: "考试" },
  { text: "AI 可以润色表达，不能编造经历、文献和结论。", tag: "写作" },
  { text: "真正属于我的成果，应当是我能解释、能复现、能负责的。", tag: "责任" }
];

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data.slice(0, 30) : [];
  } catch (e) {
    return [];
  }
}

function write(items) {
  localStorage.setItem(key, JSON.stringify(items.slice(0, 30)));
}

function render() {
  const items = [...read(), ...seed].slice(0, 30);
  grid.innerHTML = items.map((item, idx) => {
    const text = typeof item === "string" ? item : item.text;
    const tag = typeof item === "string" ? "本机" : item.tag;
    return `
      <article class="module-card pledge-card">
        ${kit.tags([tag, "#" + String(idx + 1).padStart(2, "0")])}
        <p>${kit.escapeHTML(text)}</p>
        <footer>AI 时代学术诚信寄语</footer>
      </article>
    `;
  }).join("");
}

document.getElementById("pledge-add").addEventListener("click", async () => {
  const text = input.value.trim().replace(/\s+/g, " ");
  if (!text) return;
  if (!document.getElementById("pledge-consent").checked) {
    status.textContent = "请先勾选匿名收集说明。";
    return;
  }
  const next = [{ text, tag: "新寄语" }, ...read()];
  write(next);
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
      ? (res.queued
          ? (window.JiexianData.isCollecting()
              ? "已加入本机寄语墙。网络未通，下次打开页面会自动补交。"
              : window.JiexianData.notice("statusOk"))
          : window.JiexianData.notice("statusOk"))
      : "提交失败，请稍后再试。";
  } else {
    status.textContent = "已加入本机寄语墙。";
  }
});

document.getElementById("pledge-clear").addEventListener("click", () => {
  write([]);
  render();
  status.textContent = "已清空本机新增寄语，默认展示语仍保留。";
});

render();
