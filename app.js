const config = window.JIEXIAN_SITE || {};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

function renderGuide() {
  const box = document.getElementById("guide-list");
  if (!box) return;
  (config.guides || []).forEach(item => {
    const card = el("article", "guide-card");
    card.appendChild(el("span", "g-no", item.no));
    const body = el("div");
    body.appendChild(el("h3", "", item.title));
    body.appendChild(el("p", "", item.text));
    card.appendChild(body);
    box.appendChild(card);
  });
}

function escapeHTML(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

/* ── 00 校准 ─────────────────────────────────────────────────────────────
   首屏的一道题。答完立刻揭示判定，并把四个选项的取舍全部摊开——
   目的不是判你对错，是让你看见「诚信」比你以为的宽。
   纯前端，不记录、不上传。
   ────────────────────────────────────────────────────────────────────── */
function renderCalibration() {
  const cal = config.calibration;
  const box = document.getElementById("cal");
  if (!cal || !box) return;

  const sceneEl = document.getElementById("cal-scene");
  const stepEl = document.getElementById("cal-step");
  const textEl = document.getElementById("cal-text");
  const optionsEl = document.getElementById("cal-options");
  const resultEl = document.getElementById("cal-result");

  sceneEl.textContent = cal.scene;
  textEl.textContent = cal.text;

  // 选项顺序打乱，避免正确答案固定在某个位置
  const options = cal.options.slice();
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  let answered = false;

  options.forEach(option => {
    const btn = el("button", "cal-opt");
    btn.type = "button";
    btn.appendChild(el("span", "cal-opt-mark", ""));
    btn.appendChild(el("span", "cal-opt-label", option.label));
    btn.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      reveal(option);
    });
    optionsEl.appendChild(btn);
  });

  function verdictClass(score) {
    return score >= 3 ? "safe" : score >= 1 ? "gray" : "cross";
  }

  function reveal(picked) {
    box.classList.add("is-answered");
    stepEl.textContent = "已作答";

    // 把每个选项的判定和理由摊开
    [...optionsEl.children].forEach((btn, i) => {
      const option = options[i];
      const cls = verdictClass(option.score);
      btn.classList.add("revealed", "v-" + cls);
      btn.disabled = true;
      if (option === picked) btn.classList.add("is-picked");
      btn.querySelector(".cal-opt-mark").textContent = option.verdict;
      const note = el("span", "cal-opt-note", option.note);
      btn.appendChild(note);
    });

    const verdict = cal.results[String(picked.score)] || cal.results["1"];
    const cls = verdictClass(picked.score);

    resultEl.className = "cal-result v-" + cls;
    resultEl.innerHTML =
      '<p class="cal-verdict">你选的是 ' +
      '<b>' + escapeHTML(picked.verdict) + '</b></p>' +
      '<h3>' + escapeHTML(verdict.title) + '</h3>' +
      '<p class="cal-lead">' + escapeHTML(verdict.lead) + '</p>' +
      '<p class="cal-basis">依据 · ' +
      (cal.basisUrl
        ? '<a href="' + escapeHTML(cal.basisUrl) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHTML(cal.basis) + '</a>'
        : escapeHTML(cal.basis)) +
      '</p>' +
      '<p class="cal-outro">' + escapeHTML(cal.outro) + '</p>' +
      '<div class="cal-actions">' +
      '<a class="btn primary" href="modules/quiz/index.html"><span>做完整的 12 题</span><em>约 8 分钟</em></a>' +
      '<a class="btn secondary" href="#path"><span>先看看整条路径</span><em>五段，有先后</em></a>' +
      '</div>';

    resultEl.focus({ preventScroll: true });
  }
}

/* ── 主链路 Deck ────────────────────────────────────────────────────────
   四段章节是一条弧形控制台上的四块面板：槽位固定，01 在最左、04 在最右，
   选中的那块转正前移。位置不随切换而变，「有先后」才读得出来。
   ────────────────────────────────────────────────────────────────────── */
function renderDeck() {
  const stage = document.getElementById("deck-stage");
  const chapters = config.chapters || [];
  if (!stage || !chapters.length) return;

  const posLabel = document.getElementById("deck-pos");
  const prevBtn = document.getElementById("deck-prev");
  const nextBtn = document.getElementById("deck-next");
  const rail = document.getElementById("deck-rail");
  const cards = [];
  const ticks = [];
  let tiltX = 0;
  let tiltY = 0;

  // 深链接：index.html#step-3 直接落到第三段，方便把某一段单独发给别人
  function initialIndex() {
    const m = /^#step-(\d+)$/.exec(location.hash || "");
    if (!m) return 0;
    const n = parseInt(m[1], 10) - 1;
    return n >= 0 && n < chapters.length ? n : 0;
  }
  let active = initialIndex();

  chapters.forEach((ch, i) => {
    const card = el("article", "deck-card");

    // 顶部通栏图，纯装饰。图片文件还没放进 assets/img/ 时 ch.image
    // 依然是个字符串，交给 CSS 的 background-image 处理——文件缺失会
    // 静默回退到底色，不会出现破图图标，所以这里只判空 ch.image 本身。
    if (ch.image) {
      const media = el("div", "c-media");
      media.setAttribute("aria-hidden", "true");
      media.style.backgroundImage = "url('" + ch.image + "')";
      card.appendChild(media);
    }

    // 编号 + 中英对照的段名，正题单独一行，避免出现三段分隔符
    const top = el("div", "c-top");
    top.appendChild(el("span", "c-idx", ch.idx));
    const names = el("div", "c-names");
    names.appendChild(el("span", "c-en", ch.en));
    names.appendChild(el("span", "c-cn", ch.cn));
    top.appendChild(names);
    card.appendChild(top);

    card.appendChild(el("h3", "c-title", ch.title));
    card.appendChild(el("p", "c-desc", ch.description));

    const foot = el("div", "c-foot");
    const meta = el("div", "c-meta");
    meta.appendChild(el("span", "", ch.time));
    meta.appendChild(el("span", "", ch.scale));
    foot.appendChild(meta);
    foot.appendChild(el("span", "c-out", "→ " + ch.out));

    const cta = el("a", "c-cta");
    cta.href = ch.href;
    cta.appendChild(el("span", "", ch.cta));
    cta.appendChild(el("span", "", "→"));
    foot.appendChild(cta);

    card.appendChild(foot);

    // 点侧卡先跳到那一段，不直接跳转页面
    card.addEventListener("click", event => {
      if (i === active) return;
      event.preventDefault();
      active = i;
      layout();
    });

    stage.appendChild(card);
    cards.push(card);

    if (rail) {
      const tick = el("button", "", ch.idx + " " + ch.cn);
      tick.type = "button";
      tick.setAttribute("aria-label", "跳到第 " + ch.idx + " 段：" + ch.cn);
      tick.addEventListener("click", () => { active = i; layout(); });
      rail.appendChild(tick);
      ticks.push(tick);
    }
  });

  /* 弧形控制台的几何：卡片实际多宽由 CSS 的 clamp() 决定，
     所以间距必须量出来算，不能写死——写死就会在某个窗口宽度下叠在一起。 */
  function geometry() {
    const n = chapters.length;
    const half = (n - 1) / 2 || 1;
    const cardW = cards[0] ? cards[0].offsetWidth : 300;
    const room = (stage.clientWidth - cardW) / 2 - 10;   // 最外侧那张也要完整留在台面上
    const want = half * cardW * 1.14;                    // 卡与卡之间留一线缝
    return { half, spread: Math.max(56, Math.min(want, room)) };
  }

  function layout() {
    const g = geometry();
    const mid = (chapters.length - 1) / 2;

    cards.forEach((card, i) => {
      const p = (i - mid) / g.half;        // 归一化槽位：-1（最左）… +1（最右）
      const on = i === active;

      // 选中的转正、前移；其余保持侧转、后退。位置只由槽位决定，切换时不换位。
      card.style.transform =
        "translate3d(" + (p * g.spread).toFixed(1) + "px, 0, " +
        (on ? 78 : -70 - Math.abs(p) * 130).toFixed(1) + "px)" +
        " rotateY(" + (on ? tiltY : -p * 21).toFixed(2) + "deg)" +
        " rotateX(" + (on ? tiltX : 0).toFixed(2) + "deg)" +
        " scale(" + (on ? 1 : 0.94 - Math.abs(p) * 0.03).toFixed(3) + ")";

      card.style.opacity = on ? "1" : (0.84 - Math.abs(p) * 0.1).toFixed(2);
      card.classList.toggle("is-active", on);

      // 四张始终在场，所以都可读；只有当前段的按钮进 Tab 序，避免一路 Tab 过去
      const cta = card.querySelector(".c-cta");
      if (cta) cta.tabIndex = on ? 0 : -1;
    });

    // 脚下那汪光跟着当前段走
    stage.style.setProperty("--gx", ((active - mid) / g.half * g.spread).toFixed(1) + "px");

    ticks.forEach((tick, i) => {
      tick.classList.toggle("is-on", i === active);
      tick.classList.toggle("is-done", i < active);
      tick.setAttribute("aria-current", i === active ? "step" : "false");
    });

    if (posLabel) {
      posLabel.textContent = chapters[active].idx + " / " + chapters[chapters.length - 1].idx;
    }
    if (prevBtn) prevBtn.disabled = active === 0;
    if (nextBtn) nextBtn.disabled = active === chapters.length - 1;
  }

  function step(n) {
    const next = Math.min(chapters.length - 1, Math.max(0, active + n));
    if (next === active) return;
    active = next;
    layout();
  }

  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  stage.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft")  { event.preventDefault(); step(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
  });

  if (!reduceMotion) {
    // 指针带动当前面板轻微转向。倾斜量只作用在选中的那块上，
    // 其余面板的角度是槽位决定的，不该跟着鼠标晃。
    stage.addEventListener("pointermove", event => {
      const rect = stage.getBoundingClientRect();
      tiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
      tiltX = -((event.clientY - rect.top) / rect.height - 0.5) * 5;
      stage.classList.add("is-tilting");   // 跟手的短缓动，由 CSS 接管
      layout();
    }, { passive: true });

    stage.addEventListener("pointerleave", () => {
      tiltX = 0;
      tiltY = 0;
      stage.classList.remove("is-tilting");
      layout();
    });
  }

  // 卡片宽度是 clamp() 出来的，窗口一变间距就得重算，否则会叠或散
  let rt = 0;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(layout, 150);
  });

  layout();
}

/* 跟随指针的环境光 */
function bindBeam() {
  const beam = document.getElementById("site-beam");
  if (!beam || reduceMotion) return;
  window.addEventListener("pointermove", event => {
    beam.style.setProperty("--px", (event.clientX / window.innerWidth * 100) + "%");
    beam.style.setProperty("--py", (event.clientY / window.innerHeight * 100) + "%");
  }, { passive: true });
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
renderGuide();
renderCalibration();
renderDeck();
bindBeam();
bindFeedback();
