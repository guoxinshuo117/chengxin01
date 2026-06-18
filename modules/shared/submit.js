(function () {
  const cfg = window.JIEXIAN_COLLECTION || {};
  const startedAt = Date.now();
  const queueKey = "jiexian_submit_queue_v1";
  const anonKey = "jiexian_anon_id_v1";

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
      return Array.isArray(data) ? data.slice(-50) : [];
    } catch (e) {
      return [];
    }
  }

  function saveQueue(items) {
    try {
      localStorage.setItem(queueKey, JSON.stringify(items.slice(-50)));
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
    const endpoint = (cfg.endpoint || "").trim();
    if (!cfg.enabled || !endpoint) {
      enqueue(record);
      return { ok: true, queued: true, reason: "endpoint_not_configured" };
    }

    try {
      await fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record)
      });
      return { ok: true, queued: false, reason: "submitted" };
    } catch (e) {
      enqueue(record);
      return { ok: true, queued: true, reason: "network_error" };
    }
  }

  window.JiexianData = {
    submitResponse,
    cleanText,
    getAnonId: anonId,
    readQueue
  };
})();
