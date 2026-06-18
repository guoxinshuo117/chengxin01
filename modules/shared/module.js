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
  }
};

