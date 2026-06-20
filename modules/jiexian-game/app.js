// ════════════════════════════════════════════════
// 《界线》V3 任务引擎
// 地图枢纽 + 主线（学期）/ 支线（五维调查）/ 档案馆
// 存档在 localStorage，仅本机；无任何网络请求
// ════════════════════════════════════════════════

const FONT_STACK = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
const GOLD = "#d8c08a";

const clamp = v => Math.max(0, Math.min(100, v));

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function retriggerSlide(el) {
  el.classList.remove("slide-in");
  void el.offsetWidth;
  el.classList.add("slide-in");
}

// ============ 存档 ============
const SAVE_KEY = "jiexian_save_v1";

function freshSave() {
  return {
    v: 1,
    mainIdx: 0,              // 下一个待玩的主线节点；>= 节点数 = 学期结束
    S: { ...STORY_START },   // 学期四维状态
    history: [],             // 本学期选择足迹
    sideDone: {},            // dim -> 百分比得分
    endings: [],             // 已解锁结局 id（跨学期保留）
    muted: false
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.v === 1) return Object.assign(freshSave(), s);
    }
  } catch (e) { /* 隐私模式等场景下静默降级为内存存档 */ }
  return freshSave();
}

const save = loadSave();

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) { /* 同上 */ }
}

const semesterDone = () => save.mainIdx >= MAIN_QUESTS.length;

// ============ 音效（WebAudio 合成，零素材） ============
let actx = null;

function ensureAudio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  }
  if (actx && actx.state === "suspended") actx.resume();
  startBgm();
}

document.addEventListener("pointerdown", ensureAudio);

function tone(freq, delay, dur, type, gain) {
  if (!actx || save.muted) return;
  const t0 = actx.currentTime + delay;
  const osc = actx.createOscillator();
  const g = actx.createGain();
  osc.type = type || "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain || 0.06, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(actx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const sfx = {
  tap()   { tone(660, 0, 0.07, "triangle", 0.04); },
  pick()  { tone(440, 0, 0.09, "triangle", 0.05); tone(660, 0.06, 0.1, "triangle", 0.04); },
  start() { tone(523, 0, 0.5, "sine", 0.05); tone(784, 0.13, 0.6, "sine", 0.05); },
  done()  { tone(587, 0, 0.4, "sine", 0.05); tone(784, 0.12, 0.4, "sine", 0.05); tone(1175, 0.24, 0.7, "sine", 0.04); }
};

// ============ 背景音乐（氛围 loop，尊重静音键） ============
const bgmEl = document.getElementById("bgm");
let bgmStarted = false;
function startBgm() {
  if (!bgmEl || bgmStarted) return;
  bgmStarted = true;
  if (!save.muted) bgmEl.play().catch(() => {});
}
function syncBgm() {
  if (!bgmEl) return;
  bgmEl.volume = 0.4;
  if (save.muted) bgmEl.pause();
  else if (bgmStarted) bgmEl.play().catch(() => {});
}

// ============ 屏幕管理 ============
const screens = {
  title: document.getElementById("screen-title"),
  quizHome: document.getElementById("screen-quiz-home"),
  cases: document.getElementById("screen-cases"),
  policy: document.getElementById("screen-policy"),
  message: document.getElementById("screen-message"),
  project: document.getElementById("screen-project"),
  studio: document.getElementById("screen-studio"),
  map: document.getElementById("screen-map"),
  scene: document.getElementById("screen-scene"),
  quiz: document.getElementById("screen-quiz"),
  settle: document.getElementById("screen-settle"),
  story: document.getElementById("screen-story"),
  ending: document.getElementById("screen-ending"),
  archive: document.getElementById("screen-archive")
};

function show(name) {
  Object.values(screens).filter(Boolean).forEach(s => s.classList.remove("active"));
  if (!screens[name]) return;
  screens[name].classList.add("active");
  window.scrollTo(0, 0);
}

function showTitle() {
  show("title");
}

// ============ 总站板块 ============
const PLEDGE_KEY = "jiexian_pledges_v1";

function escapeHTML(str) {
  return String(str || "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function readPledges() {
  try {
    const raw = localStorage.getItem(PLEDGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(0, 12) : [];
  } catch (e) {
    return [];
  }
}

function writePledges(items) {
  try {
    localStorage.setItem(PLEDGE_KEY, JSON.stringify(items.slice(0, 12)));
  } catch (e) {}
}

function renderQuizHub() {
  const box = document.getElementById("quiz-hub-grid");
  if (!box) return;
  box.innerHTML = SIDE_QUESTS.map((sq, i) => {
    const done = save.sideDone[sq.dim];
    const status = done == null ? "未完成" : done + "%";
    const desc = sq.desc || "完成 3 道贴近校园生活的情景题，记录这个维度的边界感。";
    return '<article class="portal-card quiz-hub-card">' +
      '<p class="portal-card-tag">' + escapeHTML(sq.place) + '</p>' +
      '<h3>' + escapeHTML(sq.title) + '</h3>' +
      '<p>' + escapeHTML(desc) + '</p>' +
      '<div class="portal-card-foot"><span>' + escapeHTML(sq.npc.name) + '</span><b>' + status + '</b></div>' +
      '<button class="btn-ghost btn-mini" data-quiz-idx="' + i + '">开始调查</button>' +
      '</article>';
  }).join("");
  box.querySelectorAll("[data-quiz-idx]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sq = SIDE_QUESTS[Number(btn.dataset.quizIdx)];
      if (!sq) return;
      ensureAudio();
      sfx.tap();
      beginSideQuiz(sq);
    });
  });
}

function renderCases() {
  const box = document.getElementById("case-grid");
  if (!box) return;
  box.innerHTML = PORTAL_CASES.map(item => (
    '<article class="portal-card case-card">' +
      '<p class="portal-card-tag">' + escapeHTML(item.tag) + '</p>' +
      '<h3>' + escapeHTML(item.title) + '</h3>' +
      '<p><b>风险：</b>' + escapeHTML(item.risk) + '</p>' +
      '<p><b>边界：</b>' + escapeHTML(item.line) + '</p>' +
      '<p><b>建议：</b>' + escapeHTML(item.action) + '</p>' +
    '</article>'
  )).join("");
}

function renderPolicies() {
  const box = document.getElementById("policy-list");
  if (!box) return;
  box.innerHTML = PORTAL_POLICIES.map(item => (
    '<article class="policy-item">' +
      '<p class="portal-card-tag">' + escapeHTML(item.source) + '</p>' +
      '<h3>' + escapeHTML(item.title) + '</h3>' +
      '<ul>' + item.points.map(p => '<li>' + escapeHTML(p) + '</li>').join("") + '</ul>' +
      '<p class="policy-takeaway">' + escapeHTML(item.takeaway) + '</p>' +
    '</article>'
  )).join("");
}

function renderPledges() {
  const promptBox = document.getElementById("pledge-prompts");
  const wall = document.getElementById("pledge-wall");
  if (promptBox) {
    promptBox.innerHTML = PORTAL_PLEDGE_PROMPTS.map(text =>
      '<button class="pledge-prompt" data-pledge-template="' + escapeHTML(text) + '">' + escapeHTML(text) + '</button>'
    ).join("");
    promptBox.querySelectorAll("[data-pledge-template]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("pledge-input").value = btn.dataset.pledgeTemplate;
      });
    });
  }
  if (!wall) return;
  const pledges = readPledges();
  wall.innerHTML = pledges.length
    ? pledges.map((text, i) => '<article class="pledge-note"><span>#' + String(i + 1).padStart(2, "0") + '</span><p>' + escapeHTML(text) + '</p></article>').join("")
    : '<p class="empty-note">还没有寄语。第一句可以很短，只要足够清楚。</p>';
}

function renderProjectNotes() {
  const box = document.getElementById("project-notes");
  if (!box) return;
  box.innerHTML = PORTAL_PROJECT_NOTES.map(item => (
    '<article class="portal-card">' +
      '<p class="portal-card-tag">PROJECT</p>' +
      '<h3>' + escapeHTML(item.title) + '</h3>' +
      '<p>' + escapeHTML(item.text) + '</p>' +
    '</article>'
  )).join("");
}

function renderStudioTasks() {
  const box = document.getElementById("studio-tasks");
  if (!box) return;
  box.innerHTML = PORTAL_STUDIO_TASKS.map(item => (
    '<article class="portal-card studio-card">' +
      '<p class="portal-card-tag">' + escapeHTML(item.status) + '</p>' +
      '<h3>' + escapeHTML(item.title) + '</h3>' +
      '<p>' + escapeHTML(item.desc) + '</p>' +
    '</article>'
  )).join("");
}

function renderPortal() {
  renderQuizHub();
  renderCases();
  renderPolicies();
  renderPledges();
  renderProjectNotes();
  renderStudioTasks();
}

// ============ 任务横幅 ============
let bannerBusy = false;

function showQuestBanner(kicker, title, sub, midFn) {
  if (bannerBusy) return;
  bannerBusy = true;
  const banner = document.getElementById("quest-banner");
  document.getElementById("qb-kicker").textContent = kicker;
  document.getElementById("qb-title").textContent = title;
  document.getElementById("qb-sub").textContent = sub || "";
  banner.classList.add("show");
  sfx.start();
  setTimeout(() => { if (midFn) midFn(); }, 450);
  setTimeout(() => { banner.classList.remove("show"); }, 2050);
  setTimeout(() => { bannerBusy = false; }, 2400);
}

// ============ 状态条渲染（地图 / VN / 结局 共用） ============
function renderStats(el, state, changed) {
  el.innerHTML = Object.keys(STAT_DEFS).map(k => {
    const d = STAT_DEFS[k];
    const pulse = changed && changed[k] ? " stat-pulse" : "";
    return '<div class="stat' + pulse + '">' +
      '<span class="stat-name">' + d.name + '</span>' +
      '<span class="stat-track"><span class="stat-fill" style="width:' + state[k] + '%;background:' + d.color + '"></span></span>' +
      '<span class="stat-val" style="color:' + d.color + '">' + state[k] + '</span>' +
      '</div>';
  }).join("");
}

// ============ 地图枢纽 ============
function showMap() {
  closeSceneQuiz();
  renderMap();
  show("map");
}

function renderMap() {
  const box = document.getElementById("map-markers");
  box.innerHTML = "";

  // 主线标记
  MAIN_QUESTS.forEach((mq, i) => {
    const node = STORY_NODES[mq.node];
    const mk = document.createElement("button");
    mk.style.left = mq.loc.x + "%";
    mk.style.top = mq.loc.y + "%";
    if (i < save.mainIdx) {
      mk.className = "mk mk-main done";
      mk.innerHTML = '<span class="mk-icon"><i>✓</i></span><span class="mk-label">' + node.week + "</span>";
      mk.title = node.week + " · " + node.title + "（已完成）";
    } else if (i === save.mainIdx) {
      mk.className = "mk mk-main";
      mk.id = "mk-current";
      mk.innerHTML = '<span class="mk-icon"></span><span class="mk-label">主线 · ' + node.week + "</span>";
      mk.addEventListener("click", startMainQuest);
    } else {
      return; // 未解锁的主线不显示，保持探索悬念
    }
    box.appendChild(mk);
  });

  // 支线标记
  SIDE_QUESTS.forEach(sq => {
    const done = save.sideDone[sq.dim] != null;
    const mk = document.createElement("button");
    mk.className = "mk mk-side" + (done ? " done" : "");
    mk.style.left = sq.loc.x + "%";
    mk.style.top = sq.loc.y + "%";
    mk.innerHTML = '<span class="mk-icon">' + (done ? "<i>✓</i>" : "") + '</span>' +
      '<span class="mk-label">支线 · ' + DIMENSIONS[sq.dim].name + "</span>";
    mk.title = done ? "已完成，可重新调查" : sq.title;
    mk.addEventListener("click", () => startSideQuest(sq));
    box.appendChild(mk);
  });

  // 档案馆标记
  const ark = document.createElement("button");
  ark.className = "mk mk-arch" + (semesterDone() ? " pulse" : "");
  ark.style.left = ARCHIVE_SPOT.loc.x + "%";
  ark.style.top = ARCHIVE_SPOT.loc.y + "%";
  ark.innerHTML = '<span class="mk-icon">档</span><span class="mk-label">档案馆</span>';
  ark.addEventListener("click", () => walkTo(ARCHIVE_SPOT.loc, showArchive));
  box.appendChild(ark);

  // 「你」的剪影 token
  spawnToken(box);

  // 周次徽章 + 状态 + 提示
  document.getElementById("week-chip").textContent =
    semesterDone() ? "学期结束" : STORY_NODES[MAIN_QUESTS[save.mainIdx].node].week;
  renderStats(document.getElementById("map-stats"), save.S);
  document.getElementById("map-hint").textContent =
    semesterDone() ? "学期已结束 · 档案馆里有新东西" : "点击发光的标记 · 进入事件";

  // 任务追踪器
  const tracker = document.getElementById("map-tracker");
  const sideCount = Object.keys(save.sideDone).length;
  if (semesterDone()) {
    tracker.innerHTML =
      '<p class="qt-kicker">学 期 档 案</p>' +
      '<p class="qt-title">学期已结束</p>' +
      '<p class="qt-meta">前往档案馆，查收你的结局</p>' +
      '<div class="qt-div"></div>' +
      '<p class="qt-side">支线调查 <b>' + sideCount + "</b> / " + SIDE_QUESTS.length + "</p>";
  } else {
    const mq = MAIN_QUESTS[save.mainIdx];
    const node = STORY_NODES[mq.node];
    tracker.innerHTML =
      '<p class="qt-kicker">主 线 任 务</p>' +
      '<p class="qt-title">「' + node.title + '」</p>' +
      '<p class="qt-meta">' + node.week + " · " + mq.place + "</p>" +
      '<div class="qt-div"></div>' +
      '<p class="qt-side">支线调查 <b>' + sideCount + "</b> / " + SIDE_QUESTS.length + "</p>";
  }
}

// 追踪器点击 → 高亮当前目标
document.getElementById("map-tracker").addEventListener("click", () => {
  const target = semesterDone()
    ? document.querySelector(".mk-arch")
    : document.getElementById("mk-current");
  if (!target) return;
  sfx.tap();
  target.classList.remove("ping");
  void target.offsetWidth;
  target.classList.add("ping");
});

// ============ 地图行走 token ============
// 人物剪影（灰盒占位；正式立绘就位后仍作为加载兜底）
const FIG_SVG = '<svg viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M60 12 C44 12 33 26 33 42 C33 52 37 60 44 65 C28 76 22 104 22 132 L26 200 C26 206 31 210 37 210 L83 210 C89 210 94 206 94 200 L98 132 C98 104 92 76 76 65 C83 60 87 52 87 42 C87 26 76 12 60 12 Z" ' +
  'fill="#0d0d17" stroke="rgba(199,210,254,0.42)" stroke-width="2"/></svg>';
window.FIG_SVG = FIG_SVG;

// 场景里的人物：有立绘用立绘（透明 PNG），缺图自动回退剪影
function npcFigHTML(npc) {
  if (npc && npc.sprite) {
    const scale = Number(npc.scale || 1);
    const scaleStyle = Number.isFinite(scale) && scale !== 1 ? ' style="--npc-scale:' + scale + '"' : '';
    return '<span class="hs-fig hs-fig-real"' + scaleStyle + '><img class="hs-fig-pic" src="' + npc.sprite +
      '" alt="" onerror="this.parentNode.innerHTML=window.FIG_SVG"></span>';
  }
  return '<span class="hs-fig">' + FIG_SVG + '</span>';
}

let playerPos = { ...PLAYER_START };
let walking = null;

function spawnToken(box) {
  const t = document.createElement("div");
  t.className = "player-token";
  t.id = "player-token";
  t.innerHTML = '<span class="pt-fig">' + FIG_SVG + '</span><span class="pt-label">你</span>';
  t.style.left = playerPos.x + "%";
  t.style.top = playerPos.y + "%";
  box.appendChild(t);
}

function walkTo(loc, cb) {
  const tok = document.getElementById("player-token");
  if (!tok || walking) { if (!tok) cb(); return; }
  const from = { ...playerPos };
  const dx = loc.x - from.x, dy = loc.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) { cb(); return; }
  const dur = Math.min(1500, 350 + dist * 20);
  tok.classList.add("walking");
  const t0 = performance.now();
  let lastStep = 0;

  function finish() {
    if (!walking) return;
    walking = null;
    tok.classList.remove("walking");
    playerPos = { x: loc.x, y: loc.y };
    tok.style.left = playerPos.x + "%";
    tok.style.top = playerPos.y + "%";
    cb();
  }

  function frame(t) {
    if (!walking) return;
    const p = Math.min(1, (t - t0) / dur);
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    playerPos = { x: from.x + dx * e, y: from.y + dy * e };
    tok.style.left = playerPos.x + "%";
    tok.style.top = playerPos.y + "%";
    if (t - lastStep > 260) { lastStep = t; tone(170, 0, 0.04, "triangle", 0.025); }
    if (p < 1) {
      walking.raf = requestAnimationFrame(frame);
    } else {
      finish();
    }
  }

  walking = { raf: requestAnimationFrame(frame), skip: finish };
}

// 行走中点击地图任意处 → 快进到目的地
document.querySelector(".map-viewport").addEventListener("click", () => {
  if (walking) {
    cancelAnimationFrame(walking.raf);
    walking.skip();
  }
}, true);

// ============ 场景探索层 ============
let curSceneId = null;
let toastBtnFn = null;

function enterScene(sceneId, opts) {
  curSceneId = sceneId;
  renderScene(opts || {});
  show("scene");
}

function renderScene(opts) {
  const sc = SCENES[curSceneId];
  const container = document.querySelector(".scene-container");
  container.classList.toggle("scene-night", !!opts.night);

  document.getElementById("scene-bg").style.backgroundImage =
    'url("' + sc.bg + '"), linear-gradient(160deg, ' + sc.tint[0] + ", " + sc.tint[1] + ")";
  document.getElementById("scene-chip").textContent = opts.label || sc.name;

  const box = document.getElementById("scene-hotspots");
  box.innerHTML = "";
  hideToast();

  // 主线热点：当前周事件发生在本场景时出现
  if (!semesterDone()) {
    const mq = MAIN_QUESTS[save.mainIdx];
    if (mq.scene === curSceneId) addQuestHotspot(box, mq);
  }

  // 支线 NPC（常驻本场景）
  SIDE_QUESTS.filter(s => s.scene === curSceneId).forEach(sq => addSideHotspot(box, sq));

  // 彩蛋热点
  (sc.props || []).forEach(p => addPropHotspot(box, p));
}

function addQuestHotspot(box, mq) {
  const node = STORY_NODES[mq.node];
  const hs = document.createElement("button");
  hs.style.left = mq.npc.x + "%";
  hs.style.top = mq.npc.y + "%";
  if (mq.npc.kind === "char") {
    hs.className = "hs hs-char";
    hs.innerHTML = '<span class="hs-ico gold"></span>' +
      npcFigHTML(mq.npc) +
      '<span class="hs-name">' + mq.npc.name + '</span>' +
      '<span class="hs-hint">' + mq.npc.hint + "</span>";
  } else {
    hs.className = "hs hs-prop gold";
    hs.innerHTML = '<span class="hs-ico gold"></span>' +
      '<span class="hs-dot"></span>' +
      '<span class="hs-name">' + mq.npc.name + '</span>' +
      '<span class="hs-hint">' + mq.npc.hint + "</span>";
  }
  hs.addEventListener("click", () => {
    sfx.tap();
    nodeIdx = mq.node;
    renderNode();
    show("story");
  });
  box.appendChild(hs);
}

function addSideHotspot(box, sq) {
  const done = save.sideDone[sq.dim] != null;
  const hs = document.createElement("button");
  hs.className = "hs hs-char";
  hs.style.left = sq.npc.x + "%";
  hs.style.top = sq.npc.y + "%";
  hs.innerHTML = '<span class="hs-ico teal"></span>' +
    npcFigHTML(sq.npc) +
    '<span class="hs-name">' + sq.npc.name + (done ? " ✓" : "") + '</span>' +
    '<span class="hs-hint">' + (done ? "可以再聊一次" : "支线 · " + DIMENSIONS[sq.dim].name) + "</span>";
  hs.addEventListener("click", () => {
    sfx.tap();
    showToast(sq.npc.name, sq.npc.line, "聊聊 →", () => beginSideQuiz(sq));
  });
  box.appendChild(hs);
}

function addPropHotspot(box, p) {
  const hs = document.createElement("button");
  hs.className = "hs hs-prop";
  hs.style.left = p.x + "%";
  hs.style.top = p.y + "%";
  hs.innerHTML = '<span class="hs-dot"></span><span class="hs-name">' + p.label + "</span>";
  hs.addEventListener("click", () => {
    sfx.tap();
    showToast("", p.text);
  });
  box.appendChild(hs);
}

function showToast(from, text, btnText, fn) {
  document.getElementById("toast-from").textContent = from || "";
  document.getElementById("toast-text").textContent = text;
  const btn = document.getElementById("toast-btn");
  if (btnText) {
    btn.textContent = btnText;
    btn.classList.remove("hidden");
    toastBtnFn = fn;
  } else {
    btn.classList.add("hidden");
    toastBtnFn = null;
  }
  document.getElementById("scene-toast").classList.add("show");
}

function hideToast() {
  document.getElementById("scene-toast").classList.remove("show");
}

document.getElementById("toast-btn").addEventListener("click", () => {
  const fn = toastBtnFn;
  hideToast();
  sfx.tap();
  if (fn) fn();
});

document.getElementById("scene-bg").addEventListener("click", hideToast);
document.getElementById("scene-quiz-close")?.addEventListener("click", closeSceneQuiz);

document.getElementById("scene-exit").addEventListener("click", () => {
  sfx.tap();
  showMap();
});

// ============ 支线快测 ============
let curSide = null;
let current = 0;
let answers = [];
let locked = false;
let selectedQuestions = [];

function startSideQuest(sq) {
  walkTo(sq.loc, () => {
    showQuestBanner("支线调查 · " + sq.place, sq.title, DIMENSIONS[sq.dim].name, () => {
      enterScene(sq.scene, { label: sq.place });
    });
  });
}

// 场景里和支线 NPC 搭话后进入答题
function beginSideQuiz(sq) {
  curSide = sq;
  current = 0;
  answers = [];
  const pool = QUESTIONS.filter(q => q.dimension === sq.dim);
  selectedQuestions = shuffle(pool).slice(0, sq.pick).map(q => ({ ...q, options: shuffle(q.options) }));
  const panel = document.getElementById("scene-quiz-panel");
  if (panel) {
    renderSceneQuestion();
    panel.classList.remove("hidden");
    return;
  }
  document.getElementById("quiz-quest-label").textContent = sq.npc.name + " · " + sq.place;
  renderQuestion();
  show("quiz");
}

function renderSceneQuestion() {
  const q = selectedQuestions[current];
  const label = document.getElementById("scene-quiz-label");
  const title = document.getElementById("scene-quiz-question");
  const progress = document.getElementById("scene-quiz-progress");
  const box = document.getElementById("scene-quiz-options");
  if (!q || !label || !title || !progress || !box) return;

  label.textContent = curSide.npc.name + " · " + curSide.place + " · " + (current + 1) + " / " + selectedQuestions.length;
  title.textContent = q.text;
  progress.innerHTML = "";
  for (let i = 0; i < selectedQuestions.length; i++) {
    const dot = document.createElement("div");
    dot.className = "progress-dot" + (i < current ? " filled" : "") + (i === current ? " active" : "");
    progress.appendChild(dot);
  }
  box.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "scene-option";
    btn.type = "button";
    btn.innerHTML = '<span class="opt-letter">' + "ABCD"[i] + '</span><span class="opt-text">' + opt.label + '</span>';
    btn.addEventListener("click", () => pickSceneOption(i, btn));
    box.appendChild(btn);
  });
}

function pickSceneOption(i, btn) {
  if (locked) return;
  locked = true;
  sfx.tap();
  btn.classList.add("picked");
  document.querySelectorAll(".scene-option").forEach(opt => {
    if (opt !== btn) opt.classList.add("dimmed");
  });
  answers[current] = i;
  setTimeout(() => {
    locked = false;
    current++;
    if (current >= selectedQuestions.length) {
      const panel = document.getElementById("scene-quiz-panel");
      if (panel) panel.classList.add("hidden");
      settleSide();
    } else {
      renderSceneQuestion();
    }
  }, 360);
}

function closeSceneQuiz() {
  const panel = document.getElementById("scene-quiz-panel");
  if (panel) panel.classList.add("hidden");
}
function getSceneIcon(scene) {
  if (scene.includes("阅读") || scene.includes("复习") || scene.includes("慕课")) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>';
  }
  if (scene.includes("编程") || scene.includes("代码") || scene.includes("算法") || scene.includes("课设")) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect><path d="M6 8h.01"/><path d="M10 8h.01"/><path d="M14 8h.01"/><path d="M18 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M7 16h10"/></svg>';
  }
  if (scene.includes("测验") || scene.includes("考试") || scene.includes("机考")) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
  }
  if (scene.includes("协作") || scene.includes("写作") || scene.includes("总结") || scene.includes("设计")) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
}

function renderQuestion() {
  const q = selectedQuestions[current];

  const progressBox = document.getElementById("progress-dots");
  progressBox.innerHTML = "";
  for (let i = 0; i < selectedQuestions.length; i++) {
    const dot = document.createElement("div");
    dot.className = "progress-dot" + (i < current ? " filled" : "") + (i === current ? " active" : "");
    progressBox.appendChild(dot);
  }

  document.getElementById("q-step").textContent = (current + 1) + " / " + selectedQuestions.length;
  document.getElementById("q-scene").innerHTML = '<span class="scene-icon">' + getSceneIcon(q.scene) + '</span>' + q.scene;
  document.getElementById("q-text").textContent = q.text;

  const box = document.getElementById("q-options");
  box.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.innerHTML = '<span class="opt-letter">' + "ABCD"[i] + '</span><span class="opt-text">' + opt.label + '</span>';
    btn.addEventListener("click", () => pick(i, btn));
    box.appendChild(btn);
  });

  retriggerSlide(document.getElementById("q-card"));
}

function pick(i, btn) {
  if (locked) return;
  locked = true;
  sfx.tap();
  btn.classList.add("picked");
  document.querySelectorAll(".option").forEach(opt => {
    if (opt !== btn) opt.classList.add("dimmed");
  });

  answers[current] = i;
  setTimeout(() => {
    locked = false;
    current++;
    if (current >= selectedQuestions.length) {
      settleSide();
    } else {
      renderQuestion();
    }
  }, 400);
}

// ============ 支线结算 ============
function settleSide() {
  let earned = 0, max = 0;
  selectedQuestions.forEach((q, qi) => {
    earned += q.options[answers[qi]].score;
    max += 3;
  });
  const pct = Math.round(earned / max * 100);

  const firstTime = save.sideDone[curSide.dim] == null;
  save.sideDone[curSide.dim] = pct;
  persist();
  sfx.done();

  document.getElementById("st-title").textContent = "「" + curSide.title + "」";
  document.getElementById("st-place").textContent = DIMENSIONS[curSide.dim].name + " · " + curSide.place;
  document.getElementById("st-tip").textContent = DIMENSIONS[curSide.dim].tip;

  const n = Object.keys(save.sideDone).length;
  const progEl = document.getElementById("st-progress");
  if (n >= SIDE_QUESTS.length && firstTime) {
    progEl.innerHTML = "五项调查全部完成 · <b>你的画像已在档案馆解锁</b>";
  } else if (n >= SIDE_QUESTS.length) {
    progEl.innerHTML = "五项调查已全部完成 · 画像在档案馆等你";
  } else {
    progEl.textContent = "支线调查进度 " + n + " / " + SIDE_QUESTS.length;
  }

  // 分数滚动
  const scoreEl = document.getElementById("st-score");
  scoreEl.textContent = "0";
  const t0 = performance.now();
  (function anim(t) {
    const p = Math.min(1, (t - t0) / 600);
    const e = 1 - Math.pow(1 - p, 3);
    scoreEl.textContent = Math.round(pct * e);
    if (p < 1) requestAnimationFrame(anim);
  })(t0);

  show("settle");
}

document.getElementById("btn-settle-back").addEventListener("click", () => {
  sfx.tap();
  showMap();
});

// ============ 主线 VN 引擎 ============
let nodeIdx = 0;
let storyLocked = false;
let pickBusy = false;
let lastStoryResult = null;

let vnMsgIdx = 0;
let vnIsTyping = false;
let vnTypingTimer = null;
let vnCurrentNode = null;

function startMainQuest() {
  if (semesterDone()) return;
  const mq = MAIN_QUESTS[save.mainIdx];
  const node = STORY_NODES[mq.node];
  walkTo(mq.loc, () => {
    showQuestBanner("主线任务 · " + node.week, node.title, mq.place, () => {
      enterScene(mq.scene, { label: mq.place + " · " + node.week, night: mq.night });
    });
  });
}

function renderNode() {
  vnCurrentNode = STORY_NODES[nodeIdx];
  storyLocked = false;
  vnMsgIdx = 0;

  renderStats(document.getElementById("story-stats"), save.S);

  const bg = document.getElementById("vn-bg");
  if (vnCurrentNode.bg) {
    bg.style.backgroundImage = 'url("' + vnCurrentNode.bg + '"), linear-gradient(135deg, #1c1c28, #0f0f15)';
  } else {
    bg.style.backgroundImage = 'linear-gradient(135deg, #1c1c28, #0f0f15)';
  }

  const imgEl = document.getElementById("vn-node-img");
  imgEl.style.display = "block";
  imgEl.src = "assets/node" + (nodeIdx + 1) + ".png";

  document.getElementById("vn-transition").classList.add("hidden");
  document.getElementById("s-choices").classList.add("hidden");
  document.getElementById("s-choices").innerHTML = "";
  document.getElementById("vn-dialogue-layer").classList.remove("hidden");
  document.getElementById("vn-click-area").classList.remove("hidden");
  document.querySelector(".vn-next-indicator").style.display = "";

  playVnMessage();
}

function playVnMessage() {
  if (vnMsgIdx >= vnCurrentNode.intro.length) {
    showChoices();
    return;
  }

  const msg = vnCurrentNode.intro[vnMsgIdx];
  const namePlate = document.getElementById("vn-name");
  const charLayer = document.getElementById("vn-character");
  const textBox = document.getElementById("vn-text");

  if (msg.type === "sys" || msg.type === "narr") {
    namePlate.textContent = "";
    namePlate.style.display = "none";
    textBox.style.color = msg.type === "sys" ? "#a8a29e" : "#fdfdfc";
    textBox.style.fontStyle = msg.type === "narr" ? "italic" : "normal";
  } else {
    namePlate.textContent = msg.from;
    namePlate.style.display = "inline-block";
    textBox.style.color = "#fdfdfc";
    textBox.style.fontStyle = "normal";
  }

  if (msg.avatar) {
    charLayer.style.backgroundImage = 'url("' + msg.avatar + '")';
    charLayer.classList.add("active");
  } else {
    charLayer.classList.remove("active");
  }

  clearInterval(vnTypingTimer);
  vnIsTyping = true;
  textBox.innerHTML = "";
  let charIdx = 0;
  const textToType = msg.text;

  vnTypingTimer = setInterval(() => {
    const span = document.createElement("span");
    span.className = "typing-char";
    span.textContent = textToType[charIdx];
    textBox.appendChild(span);
    charIdx++;
    if (charIdx >= textToType.length) {
      clearInterval(vnTypingTimer);
      vnIsTyping = false;
    }
  }, 25);
}

document.getElementById("vn-click-area").addEventListener("click", () => {
  if (storyLocked) return;

  if (vnIsTyping) {
    clearInterval(vnTypingTimer);
    vnIsTyping = false;
    document.getElementById("vn-text").textContent = vnCurrentNode.intro[vnMsgIdx].text;
  } else {
    sfx.tap();
    vnMsgIdx++;
    playVnMessage();
  }
});

function showChoices() {
  storyLocked = true;
  pickBusy = false;
  // 对白框保留在屏幕下方（最后一句台词压场），选项从右侧滑入
  document.getElementById("vn-click-area").classList.add("hidden");
  document.getElementById("vn-character").classList.remove("active");
  document.querySelector(".vn-next-indicator").style.display = "none";

  const choiceBox = document.getElementById("s-choices");
  choiceBox.innerHTML = "";

  vnCurrentNode.choices.forEach((ch, i) => {
    const btn = document.createElement("button");
    btn.className = "vn-choice-btn";
    if (ch.flag === "risky") btn.classList.add("btn-risky");
    btn.style.animationDelay = (i * 90) + "ms";
    btn.textContent = ch.label;
    btn.addEventListener("click", () => pickStory(i));
    choiceBox.appendChild(btn);
  });

  choiceBox.classList.remove("hidden");
}

function applyFx(fx) {
  const deltas = {};
  Object.keys(fx || {}).forEach(k => {
    deltas[k] = fx[k];
    save.S[k] = clamp(save.S[k] + fx[k]);
  });
  return deltas;
}

function deltasHtml(deltas) {
  return Object.keys(deltas).map(k => {
    const v = deltas[k];
    const d = STAT_DEFS[k];
    return '<span class="delta" style="color:' + d.color + '">' + d.name + " " + (v > 0 ? "+" : "") + v + "</span>";
  }).join("");
}

function pickStory(i) {
  if (pickBusy) return;
  pickBusy = true;
  sfx.pick();
  // 选中高亮、其余淡出，停顿一拍再进结算
  const btns = Array.from(document.querySelectorAll("#s-choices .vn-choice-btn"));
  btns.forEach((b, bi) => b.classList.add(bi === i ? "choice-picked" : "choice-fade"));
  setTimeout(() => proceedStory(i), 430);
}

function proceedStory(i) {
  const node = vnCurrentNode;
  const ch = node.choices[i];

  document.getElementById("s-choices").classList.add("hidden");

  const deltas = applyFx(ch.fx);
  save.history.push({ week: node.week, title: node.title, label: ch.label, flag: ch.flag });

  const transLayer = document.getElementById("vn-transition");
  const transText = document.getElementById("vn-trans-text");
  const transConseq = document.getElementById("s-consequence");
  const btnNext = document.getElementById("btn-next");

  transLayer.classList.remove("hidden");
  transText.textContent = "—— " + node.week + " · " + node.title + " ——";
  btnNext.classList.add("hidden");

  transConseq.innerHTML = '<div class="vn-trans-conseq">' + ch.result + '</div>' +
    '<div class="deltas-badges">' + deltasHtml(deltas) + '</div>';

  let checkDeltas = null;

  // 节点完成即推进存档（即使中途退出也不会重复刷状态）
  const finishNode = () => {
    save.mainIdx = nodeIdx + 1;
    persist();
  };

  if (node.check) {
    const tier = node.check.tiers.find(t => save.S[node.check.stat] >= t.min);
    checkDeltas = applyFx(tier.fx);
    if (tier.flag === "exposed") {
      save.history.push({ week: node.week, title: node.check.label, label: "触发隐藏检定事件", flag: "risky" });
    }
    finishNode();

    transConseq.innerHTML += '<div class="msg-narr typewriter" style="margin-top:20px; text-align:left; color:#a8a29e;"></div>';
    setTimeout(() => {
      const tw = transConseq.querySelector(".typewriter");
      const txt = tier.result;
      let charIdx = 0;
      const twInterval = setInterval(() => {
        tw.textContent += txt[charIdx];
        charIdx++;
        if (charIdx >= txt.length) {
          clearInterval(twInterval);
          transConseq.innerHTML += '<div class="deltas-badges" style="margin-top:12px">' + deltasHtml(checkDeltas) + '</div>';
          renderStats(document.getElementById("story-stats"), save.S, Object.assign({}, deltas, checkDeltas || {}));
          showNextBtn();
        }
      }, 40);
    }, 800);
  } else {
    finishNode();
    renderStats(document.getElementById("story-stats"), save.S, deltas);
    setTimeout(showNextBtn, 800);
  }

  function showNextBtn() {
    btnNext.textContent = semesterDone() ? "—— 查看学期结局 ——" : "返回地图";
    btnNext.classList.remove("hidden");
    sfx.done();
  }
}

document.getElementById("btn-next").addEventListener("click", e => {
  e.stopPropagation();
  if (semesterDone()) {
    showEnding();
  } else {
    showMap();
  }
});

document.getElementById("vn-exit").addEventListener("click", () => {
  clearInterval(vnTypingTimer);
  vnIsTyping = false;
  showMap();
});

// ============ 学期结局 ============
function showEnding() {
  const ending = STORY_ENDINGS.find(e => e.cond(save.S));
  const epi = STORY_EPILOGUES.find(e => e.cond(save.S));
  lastStoryResult = { S: { ...save.S }, ending, epilogue: epi ? epi.text : "" };

  if (!save.endings.includes(ending.id)) save.endings.push(ending.id);
  persist();

  document.getElementById("e-name").textContent = ending.name;
  document.getElementById("e-desc").textContent = ending.desc;
  const epiEl = document.getElementById("e-epilogue");
  epiEl.textContent = epi ? epi.text : "";
  epiEl.style.display = epi ? "" : "none";

  renderStats(document.getElementById("e-stats"), save.S);

  const recap = document.getElementById("e-recap");
  recap.innerHTML = save.history.map(h =>
    '<div class="recap-row">' +
    '<span class="recap-dot ' + (h.flag || "gray") + '"></span>' +
    '<div class="recap-body">' +
    '<p class="recap-week">' + h.week + " · " + h.title + "</p>" +
    '<p class="recap-label">' + h.label + "</p>" +
    "</div></div>"
  ).join("");

  show("ending");
}

document.getElementById("btn-ending-archive").addEventListener("click", () => {
  sfx.tap();
  showArchive();
});

// ============ 重开学期 ============
function resetSemester() {
  save.mainIdx = 0;
  save.S = { ...STORY_START };
  save.history = [];
  persist();
}

// ============ 档案馆 ============
const PERSONA_COLORS = {
  "清醒掌舵人": { stroke: "#4f46e5", fill: "rgba(79, 70, 229, 0.16)", soft: "rgba(79,70,229,0.15)" },
  "边界探索者": { stroke: "#0d9488", fill: "rgba(13, 148, 136, 0.16)", soft: "rgba(13,148,136,0.15)" },
  "迷雾骑手":   { stroke: "#d97706", fill: "rgba(217, 119, 6, 0.16)", soft: "rgba(217,119,6,0.15)" },
  "影子乘客":   { stroke: "#e11d48", fill: "rgba(225, 29, 72, 0.16)", soft: "rgba(225,29,72,0.15)" }
};

function portraitData() {
  const dims = Object.keys(DIMENSIONS);
  if (dims.some(k => save.sideDone[k] == null)) return null;
  const overall = Math.round(dims.reduce((s, k) => s + save.sideDone[k], 0) / dims.length);
  const persona = PERSONAS.find(p => overall >= p.min);
  return { overall, persona, dimScores: { ...save.sideDone } };
}

function showArchive() {
  renderArchive();
  show("archive");
}

function renderArchive() {
  // —— 画像区 ——
  const pBox = document.getElementById("arch-portrait");
  const data = portraitData();

  if (!data) {
    const chips = Object.keys(DIMENSIONS).map(k => {
      const done = save.sideDone[k] != null;
      return '<span class="pl-dim' + (done ? " done" : "") + '">' +
        DIMENSIONS[k].name + (done ? " ✓" : "") + "</span>";
    }).join("");
    pBox.innerHTML =
      '<p class="arch-sec-title">AI 使用画像</p>' +
      '<div class="portrait-locked">' +
      '<p class="pl-text">完成地图上的五项支线调查，解锁你的五维画像</p>' +
      '<div class="pl-dims">' + chips + "</div>" +
      "</div>";
  } else {
    const c = PERSONA_COLORS[data.persona.name] || PERSONA_COLORS["清醒掌舵人"];
    pBox.innerHTML =
      '<p class="arch-sec-title">AI 使用画像</p>' +
      '<div class="portrait-box">' +
      '<div class="score-row"><span id="arch-score">' + data.overall + '</span><span class="score-unit">分</span></div>' +
      '<h3 id="arch-persona" style="color:' + c.stroke + '">' + data.persona.name + "</h3>" +
      '<p class="r-desc">' + data.persona.desc + "</p>" +
      '<canvas id="radar"></canvas>' +
      '<button id="btn-card-save" class="btn-ghost">保存画像卡片</button>' +
      "</div>";
    drawRadar(document.getElementById("radar"), data.dimScores, data.persona.name);
    document.getElementById("btn-card-save").addEventListener("click", () => {
      showCardOverlay(buildQuizCard(data), "界线-AI使用画像.png");
    });
  }

  // —— 结局图鉴 ——
  const grid = document.getElementById("ending-grid");
  grid.innerHTML = STORY_ENDINGS.map(e => {
    const unlocked = save.endings.includes(e.id);
    if (unlocked) {
      return '<div class="ending-card unlocked">' +
        '<span class="ec-stamp">已归档</span>' +
        '<p class="ec-name">' + e.name + '</p>' +
        '<p class="ec-desc">' + e.desc + "</p>" +
        "</div>";
    }
    return '<div class="ending-card locked">' +
      '<p class="ec-name">？？？</p>' +
      '<p class="ec-desc">' + (ENDING_HINTS[e.id] || "尚未抵达的结局") + "</p>" +
      "</div>";
  }).join("");

  document.getElementById("arch-end-count").textContent =
    save.endings.length + " / " + STORY_ENDINGS.length;
}

document.getElementById("btn-arch-back").addEventListener("click", () => {
  sfx.tap();
  showMap();
});

document.getElementById("btn-archive").addEventListener("click", () => {
  sfx.tap();
  showArchive();
});

// 两步确认：再过一个学期 / 清空档案
function armConfirm(btn, armedText, fn) {
  let armed = false, timer = null;
  const orig = btn.textContent;
  btn.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      btn.textContent = armedText;
      timer = setTimeout(() => { armed = false; btn.textContent = orig; }, 3000);
    } else {
      clearTimeout(timer);
      armed = false;
      btn.textContent = orig;
      fn();
    }
  });
}

armConfirm(document.getElementById("btn-reset-sem"), "确认重过一学期？", () => {
  resetSemester();
  sfx.start();
  showMap();
});

armConfirm(document.getElementById("btn-wipe"), "确认清空全部档案？（不可恢复）", () => {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  Object.assign(save, freshSave());
  sfx.tap();
  renderArchive();
});

// ============ 雷达图 ============
function drawRadarOn(ctx, opts) {
  const { cx, cy, R, dimScores, labelFont, labelGap, accentStroke, accentFill } = opts;
  const stroke = accentStroke || "#4f46e5";
  const fill = accentFill || "rgba(79, 70, 229, 0.16)";
  const keys = Object.keys(DIMENSIONS);
  const n = keys.length;
  const angle = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const gridColor = "rgba(255, 255, 255, 0.14)";

  [0.25, 0.5, 0.75, 1].forEach(r => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = angle(i % n);
      ctx[i === 0 ? "moveTo" : "lineTo"](cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r);
    }
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  ctx.font = labelFont;
  keys.forEach((k, i) => {
    const a = angle(i);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.strokeStyle = gridColor;
    ctx.stroke();

    const lx = cx + Math.cos(a) * (R + labelGap);
    const ly = cy + Math.sin(a) * (R + labelGap - 2);
    ctx.fillStyle = opts.labelColor || "#a8a29e";
    ctx.textAlign = Math.abs(Math.cos(a)) < 0.3 ? "center" : (Math.cos(a) > 0 ? "left" : "right");
    ctx.textBaseline = "middle";
    ctx.fillText(DIMENSIONS[k].name, lx, ly);
  });

  ctx.beginPath();
  keys.forEach((k, i) => {
    const v = (dimScores[k] == null ? 0 : dimScores[k]) / 100;
    const a = angle(i);
    ctx[i === 0 ? "moveTo" : "lineTo"](cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  keys.forEach((k, i) => {
    const v = (dimScores[k] == null ? 0 : dimScores[k]) / 100;
    const a = angle(i);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v, 3, 0, Math.PI * 2);
    ctx.fillStyle = stroke;
    ctx.fill();
  });
}

function drawRadar(canvas, dimScores, personaName) {
  const c = PERSONA_COLORS[personaName] || PERSONA_COLORS["清醒掌舵人"];
  const dpr = window.devicePixelRatio || 1;
  const W = 320, H = 290;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const start = performance.now();
  const duration = 800;

  function animate(time) {
    const p = Math.min(1, (time - start) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    ctx.clearRect(0, 0, W, H);

    const animScores = {};
    Object.keys(dimScores).forEach(k => {
      animScores[k] = (dimScores[k] == null ? 0 : dimScores[k]) * e;
    });

    drawRadarOn(ctx, {
      cx: W / 2, cy: H / 2 + 8, R: 92, dimScores: animScores,
      labelFont: "12px " + FONT_STACK, labelGap: 16,
      accentStroke: c.stroke, accentFill: c.fill
    });

    if (p < 1) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

// ============ 分享卡片（原生 Canvas，零依赖） ============
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  let line = "";
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxWidth) {
      ctx.fillText(line, cx, y);
      line = ch;
      y += lineHeight;
    } else {
      line += ch;
    }
  }
  if (line) ctx.fillText(line, cx, y);
  return y + lineHeight;
}

function drawSeal(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(-0.08);
  ctx.fillStyle = "rgba(179, 56, 44, 0.92)";
  roundRectPath(ctx, -size / 2, -size / 2, size, size, size * 0.12);
  ctx.fill();
  ctx.fillStyle = "#faf9f7";
  ctx.font = "600 " + Math.round(size * 0.34) + "px " + FONT_STACK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("界", 0, -size * 0.2);
  ctx.fillText("线", 0, size * 0.22);
  ctx.restore();
}

function drawCardChrome(ctx, W, H, kicker) {
  ctx.fillStyle = "#faf9f7";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#e7e5e4";
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.fillStyle = "#a8a29e";
  ctx.font = "20px " + FONT_STACK;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(kicker, W / 2, 100);

  ctx.fillStyle = "#1c1917";
  ctx.font = "700 64px " + FONT_STACK;
  const wChar = ctx.measureText("界").width;
  const lineW = 52, gap = 18;
  const total = wChar * 2 + lineW + gap * 2;
  const startX = (W - total) / 2;
  ctx.textAlign = "left";
  ctx.fillText("界", startX, 196);
  ctx.fillStyle = "#4f46e5";
  ctx.fillRect(startX + wChar + gap, 196 - 26, lineW, 5);
  ctx.fillStyle = "#1c1917";
  ctx.fillText("线", startX + wChar + gap + lineW + gap, 196);

  const d = new Date();
  const dateStr = d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
  ctx.fillStyle = "#a8a29e";
  ctx.font = "17px " + FONT_STACK;
  ctx.textAlign = "center";
  ctx.fillText(dateStr + " · 「界线」诚信教育互动项目", W / 2, H - 58);

  drawSeal(ctx, W - 150, H - 200, 92);
}

function buildQuizCard(data) {
  const { overall, persona, dimScores } = data;
  const W = 720, H = 1080, scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  drawCardChrome(ctx, W, H, "AI 时代学术诚信自测");

  const c = PERSONA_COLORS[persona.name] || PERSONA_COLORS["清醒掌舵人"];

  ctx.textAlign = "center";
  ctx.fillStyle = c.stroke;
  ctx.font = "700 120px " + FONT_STACK;
  ctx.fillText(String(overall), W / 2 - 14, 372);
  ctx.fillStyle = "#a8a29e";
  ctx.font = "22px " + FONT_STACK;
  ctx.fillText("分", W / 2 + 86, 368);

  ctx.fillStyle = "#1c1917";
  ctx.font = "700 42px " + FONT_STACK;
  ctx.fillText(persona.name, W / 2, 446);

  ctx.fillStyle = "#57534e";
  ctx.font = "21px " + FONT_STACK;
  wrapText(ctx, persona.desc, W / 2, 498, 560, 34);

  drawRadarOn(ctx, {
    cx: W / 2, cy: 740, R: 150, dimScores,
    labelFont: "20px " + FONT_STACK, labelGap: 26,
    accentStroke: c.stroke, accentFill: c.fill,
    labelColor: "#57534e"
  });

  return canvas;
}

function buildStoryCard() {
  const { S, ending, epilogue } = lastStoryResult;
  const W = 720, H = 1080, scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  drawCardChrome(ctx, W, H, "AI 时代学术诚信 · 学期模拟");

  ctx.textAlign = "center";
  ctx.fillStyle = "#a8a29e";
  ctx.font = "20px " + FONT_STACK;
  ctx.fillText("—— 你的学期结局 ——", W / 2, 300);

  ctx.fillStyle = "#1c1917";
  ctx.font = "700 46px " + FONT_STACK;
  ctx.fillText(ending.name, W / 2, 368);

  ctx.fillStyle = "#57534e";
  ctx.font = "21px " + FONT_STACK;
  let y = wrapText(ctx, ending.desc, W / 2, 424, 560, 34);
  if (epilogue) {
    ctx.fillStyle = "#a8a29e";
    ctx.font = "19px " + FONT_STACK;
    y = wrapText(ctx, epilogue, W / 2, y + 14, 540, 30);
  }

  const barX = 130, barW = 380, rowH = 64;
  let by = Math.max(y + 40, 660);
  Object.keys(STAT_DEFS).forEach(k => {
    const def = STAT_DEFS[k];
    ctx.textAlign = "left";
    ctx.fillStyle = "#57534e";
    ctx.font = "600 20px " + FONT_STACK;
    ctx.fillText(def.name, barX - 70, by + 8);

    ctx.fillStyle = "#eceae7";
    roundRectPath(ctx, barX, by - 6, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = def.color;
    roundRectPath(ctx, barX, by - 6, Math.max(14, barW * S[k] / 100), 14, 7);
    ctx.fill();

    ctx.fillStyle = "#1c1917";
    ctx.font = "600 20px " + FONT_STACK;
    ctx.fillText(String(S[k]), barX + barW + 22, by + 8);
    by += rowH;
  });

  return canvas;
}

function showCardOverlay(canvas, filename) {
  const old = document.getElementById("share-overlay");
  if (old) old.remove();

  const ov = document.createElement("div");
  ov.id = "share-overlay";
  const url = canvas.toDataURL("image/png");

  const img = document.createElement("img");
  img.src = url;
  img.alt = "分享卡片";

  const hint = document.createElement("p");
  hint.className = "overlay-hint";
  hint.textContent = "长按图片保存，或";

  const row = document.createElement("div");
  row.className = "overlay-actions";
  const dl = document.createElement("button");
  dl.className = "btn-primary";
  dl.textContent = "下载图片";
  dl.addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = filename;
    a.href = url;
    a.click();
  });
  const close = document.createElement("button");
  close.className = "btn-ghost btn-ghost-light";
  close.textContent = "关闭";
  close.addEventListener("click", () => ov.remove());
  row.append(dl, close);

  ov.addEventListener("click", e => { if (e.target === ov) ov.remove(); });
  ov.append(img, hint, row);
  document.body.appendChild(ov);
}

document.getElementById("btn-ending-save").addEventListener("click", () => {
  if (!lastStoryResult) return;
  showCardOverlay(buildStoryCard(), "界线-学期结局.png");
});

// ============ 音效开关 ============
const muteBtn = document.getElementById("btn-mute");

function renderMute() {
  muteBtn.textContent = save.muted ? "🔇" : "🔈";
  muteBtn.title = save.muted ? "音效已关" : "音效已开";
}

muteBtn.addEventListener("click", () => {
  save.muted = !save.muted;
  persist();
  renderMute();
  syncBgm();
  sfx.tap();
});


// ============ 坐标调试（?debug=coords） ============
const coordDebugEnabled = new URLSearchParams(window.location.search).get("debug") === "coords";

function setupCoordDebug() {
  const panel = document.getElementById("debug-coords");
  if (!coordDebugEnabled || !panel) return;
  panel.hidden = false;

  function bindCoordProbe(selector, label) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.addEventListener("mousemove", event => {
      const rect = el.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left) / rect.width * 100);
      const y = clamp((event.clientY - rect.top) / rect.height * 100);
      panel.textContent = label + "  x:" + x.toFixed(1) + "  y:" + y.toFixed(1);
    });
    el.addEventListener("mouseleave", () => {
      panel.textContent = label + "  move cursor over map/scene";
    });
  }

  bindCoordProbe(".map-stage", "map");
  bindCoordProbe(".scene-container", "scene");
  panel.textContent = "coords debug enabled";
}
// ============ 入口 ============
document.querySelectorAll("[data-panel]").forEach(btn => {
  btn.addEventListener("click", () => {
    const panel = btn.dataset.panel;
    ensureAudio();
    sfx.tap();
    if (panel === "game") return showMap();
    if (screens[panel]) show(panel);
  });
});

document.querySelectorAll("[data-back-title]").forEach(btn => {
  btn.addEventListener("click", () => {
    sfx.tap();
    showTitle();
  });
});

document.getElementById("btn-enter").addEventListener("click", () => {
  ensureAudio();
  sfx.start();
  showMap();
});

document.getElementById("btn-quiz-map")?.addEventListener("click", () => {
  ensureAudio();
  sfx.tap();
  showMap();
});

document.getElementById("btn-pledge-add")?.addEventListener("click", () => {
  const input = document.getElementById("pledge-input");
  if (!input) return;
  const text = input.value.trim().replace(/\s+/g, " ");
  if (!text) return;
  const items = [text, ...readPledges()].slice(0, 12);
  writePledges(items);
  input.value = "";
  renderPledges();
  sfx.pick();
});

document.getElementById("btn-pledge-clear")?.addEventListener("click", () => {
  writePledges([]);
  renderPledges();
  sfx.tap();
});

(function init() {
  setupCoordDebug();
  renderPortal();
  renderMute();
  const hasProgress = save.mainIdx > 0 || Object.keys(save.sideDone).length > 0 || save.endings.length > 0;
  if (hasProgress) {
    document.getElementById("btn-enter").textContent = "继续这学期";
  }
})();







