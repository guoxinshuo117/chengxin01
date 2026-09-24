// 跟随指针的环境光，与总站一致。尊重「减少动态效果」的系统设置。
(function bindBeam() {
  const beam = document.getElementById("site-beam");
  if (!beam || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.addEventListener("pointermove", event => {
    beam.style.setProperty("--px", (event.clientX / window.innerWidth * 100) + "%");
    beam.style.setProperty("--py", (event.clientY / window.innerHeight * 100) + "%");
  }, { passive: true });
})();

window.ModuleKit = {
  escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  },

  empty(message) {
    return '<div class="empty-state">' + this.escapeHTML(message) + '</div>';
  },

  tags(items) {
    return '<div class="tag-row">' + (items || []).filter(Boolean).map(item =>
      '<span class="tag">' + this.escapeHTML(item) + '</span>'
    ).join("") + '</div>';
  },

  link(url, label, className) {
    if (!url) return "";
    return '<a class="' + this.escapeHTML(className || "module-btn") + '" href="' + this.escapeHTML(url) + '" target="_blank" rel="noopener noreferrer">' + this.escapeHTML(label || "查看来源") + '</a>';
  },

  sourceList(sources) {
    const list = Array.isArray(sources) ? sources : [];
    if (!list.length) return "";
    return '<div class="source-list">' + list.map(src =>
      '<a href="' + this.escapeHTML(src.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span>' + this.escapeHTML(src.org || "来源") + '</span>' +
      '<b>' + this.escapeHTML(src.title || src.url) + '</b>' +
      '</a>'
    ).join("") + '</div>';
  }
};
