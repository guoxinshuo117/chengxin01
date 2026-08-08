(function () {
  const cfg = window.JIEXIAN_COLLECTION || {};
  const startedAt = Date.now();
  const queueKey = "jiexian_submit_queue_v1";
  const anonKey = "jiexian_anon_id_v1";

  // 是否真的在往服务器写。页面文案和实际行为都由这一个判断驱动。
  function isCollecting() {
    return !!(cfg.enabled && (cfg.endpoint || "").trim());
  }

  function notice(key) {
    const set = (cfg.notices || {})[isCollecting() ? "collecting" : "local"] || {};
    return set[key] || "";
  }

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return "anon-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function anonId() {
    try {
      let id = localStorage.getItem(anonKey);
      if (!id) {
        id = uuid();
        localStorage.setItem(anonKey, id);
      }
      return id;
    } catch (e) {
      return uuid();
    }
  }

  function readQueue() {
    try {
      const data = JSON.parse(localStorage.getItem(queueKey) || "[]");
      return Array.isArray(data) ? data.slice(-(cfg.queueLimit || 50)) : [];
    } catch (e) {
      return [];
    }
  }

  function saveQueue(items) {
    try {
      localStorage.setItem(queueKey, JSON.stringify(items.slice(-(cfg.queueLimit || 50))));
    } catch (e) {}
  }

  function enqueue(record) {
    const queue = readQueue();
    queue.push(record);
    saveQueue(queue);
  }

  function cleanText(value, max) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, max || 500);
  }

  function makeRecord(type, payload, options) {
    const page = location.pathname.split("/").slice(-3).join("/");
    return {
      id: uuid(),
      anonId: anonId(),
      type,
      schemaVersion: cfg.schemaVersion || "student-open-v1",
      clientSubmittedAt: new Date().toISOString(),
      page,
      source: cleanText((options && options.source) || document.title, 80),
      payload: payload || {}
    };
  }

  // 真正发送。用标准 CORS 而不是 no-cors——no-cors 拿不到响应，
  // 失败和成功长得一模一样，页面会在什么都没收到的情况下显示「提交成功」。
  async function postRecord(record) {
    const endpoint = (cfg.endpoint || "").trim();
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify(record)
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json().catch(() => ({ ok: true }));
  }

  async function submitResponse(type, payload, options) {
    const allowed = cfg.allowedTypes || [];
    if (allowed.length && !allowed.includes(type)) {
      return { ok: false, queued: false, reason: "invalid_type" };
    }
    if (options && options.honeypot) {
      return { ok: false, queued: false, reason: "bot_field" };
    }
    if (options && options.requireConsent && !payload.consent) {
      return { ok: false, queued: false, reason: "missing_consent" };
    }
    if (Date.now() - startedAt < (cfg.minVisitMs || 0)) {
      return { ok: false, queued: false, reason: "too_fast" };
    }

    const record = makeRecord(type, payload, options);

    if (!isCollecting()) {
      enqueue(record);
      return { ok: true, queued: true, reason: "collection_disabled" };
    }

    try {
      await postRecord(record);
      return { ok: true, queued: false, reason: "submitted" };
    } catch (e) {
      // 网络失败不丢数据：留在本机队列，下次打开页面时自动补交。
      enqueue(record);
      return { ok: true, queued: true, reason: "network_error" };
    }
  }

  // 补交队列。学生断网时提交的内容不会丢——下次打开任意页面就补上。
  // 记录带唯一 id，云函数按 id 去重，重复补交不会产生重复行。
  async function flushQueue() {
    if (!isCollecting()) return { sent: 0, left: readQueue().length };
    const queue = readQueue();
    if (!queue.length) return { sent: 0, left: 0 };

    const left = [];
    let sent = 0;
    for (const record of queue) {
      try {
        await postRecord(record);
        sent += 1;
      } catch (e) {
        left.push(record);
      }
    }
    saveQueue(left);
    return { sent, left: left.length };
  }

  // 把 data-notice="key" 的元素填上当前模式对应的说明文字。
  function applyNotices(root) {
    (root || document).querySelectorAll("[data-notice]").forEach(el => {
      const text = notice(el.getAttribute("data-notice"));
      if (text) el.textContent = text;
    });
  }

  window.JiexianData = {
    submitResponse,
    flushQueue,
    cleanText,
    getAnonId: anonId,
    readQueue,
    isCollecting,
    notice,
    applyNotices
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { applyNotices(); flushQueue(); });
  } else {
    applyNotices();
    flushQueue();
  }
})();
