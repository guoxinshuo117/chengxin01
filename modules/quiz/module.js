const kit = window.ModuleKit;
const allQuestions = window.JIEXIAN_QUESTIONS || [];
const dimensions = {
  learn: "学习核验",
  write: "写作边界",
  code: "代码与数据",
  exam: "考试纪律",
  disclose: "披露与隐私"
};

let quiz = [];
let idx = 0;
let answers = [];
let latestResult = null;

const intro = document.getElementById("quiz-intro");
const card = document.getElementById("quiz-card");
const result = document.getElementById("quiz-result");
const startStatus = document.getElementById("quiz-start-status");
const submitStatus = document.getElementById("quiz-submit-status");

// 选项顺序必须打乱：题库里 3 分选项的位置是固定的，不打乱等于送分。
function shuffled(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickQuestions() {
  return allQuestions.slice(0, 12).map(q => ({ ...q, options: shuffled(q.options || []) }));
}

function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }

function renderQuestion() {
  const q = quiz[idx];
  document.getElementById("quiz-step").textContent = `第 ${idx + 1} / ${quiz.length} 题`;
  document.getElementById("quiz-dimension").textContent = q.scene || dimensions[q.dimension] || "";
  document.getElementById("quiz-question").textContent = q.text;

  const box = document.getElementById("quiz-options");
  box.innerHTML = "";
  q.options.forEach((opt, optionIdx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.type = "button";
    btn.innerHTML = `<span>${String.fromCharCode(65 + optionIdx)}</span>${kit.escapeHTML(opt.label)}`;
    btn.addEventListener("click", () => {
      // 答完后按钮虽然随卡片隐藏，但仍在 DOM 里；防止任何途径的重复计分
      if (idx >= quiz.length) return;
      answers.push({
        id: q.id,
        scene: q.scene,
        dimension: q.dimension,
        question: q.text,
        label: opt.label,
        score: Number(opt.score) || 0,
        note: opt.note || "",
        source: q.sourceOrg,
        // 结果页逐题回看需要完整选项表，提交时会剥掉
        _q: q
      });
      idx += 1;
      if (idx >= quiz.length) finishQuiz();
      else renderQuestion();
    });
    box.appendChild(btn);
  });
}

// 结果页逐题回看：这里才是「发现盲区」真正发生的地方。
// 答题过程中不给任何提示，答完一次性把依据、来源和每个选项的取舍讲清楚。
function renderReview() {
  const box = document.getElementById("quiz-review");
  if (!box) return;

  box.innerHTML = answers.map((a, i) => {
    const q = a._q;
    const best = q.options.reduce((top, o) => (Number(o.score) > Number(top.score) ? o : top), q.options[0]);
    // 按分数判断，不按标签：q08/q09 各有两个 3 分选项，
    // 选中其中一个时不应再把另一个当作「更稳妥的做法」展示。
    const isBest = a.score >= Number(best.score);

    const yours =
      '<div class="review-pick ' + (a.score >= 3 ? "good" : a.score >= 2 ? "mid" : "weak") + '">' +
        '<p class="review-pick-head"><span>你的选择</span><b>' + a.score + ' / 3</b></p>' +
        '<p class="review-pick-label">' + kit.escapeHTML(a.label) + '</p>' +
        '<p class="review-note">' + kit.escapeHTML(a.note) + '</p>' +
      '</div>';

    const better = isBest ? "" :
      '<div class="review-pick good">' +
        '<p class="review-pick-head"><span>更稳妥的做法</span><b>' + best.score + ' / 3</b></p>' +
        '<p class="review-pick-label">' + kit.escapeHTML(best.label) + '</p>' +
        '<p class="review-note">' + kit.escapeHTML(best.note || "") + '</p>' +
      '</div>';

    const gray = q.options.find(o => o.gray && o.label !== a.label && o.label !== best.label);
    const grayBlock = gray ?
      '<details class="review-gray">' +
        '<summary>这题的灰区选项：' + kit.escapeHTML(gray.label) + '</summary>' +
        '<p class="review-note">' + kit.escapeHTML(gray.note || "") + '</p>' +
      '</details>' : "";

    return '<article class="review-item">' +
      '<div class="tag-row">' +
        '<span class="tag">' + (i + 1) + ' · ' + kit.escapeHTML(q.scene || "") + '</span>' +
        '<span class="tag">' + kit.escapeHTML(dimensions[q.dimension] || q.dimension) + '</span>' +
      '</div>' +
      '<p class="review-question">' + kit.escapeHTML(q.text) + '</p>' +
      yours + better + grayBlock +
      '<p class="review-basis">' + kit.escapeHTML(q.basis || "") + '</p>' +
      '<p class="review-source">依据来源：' + kit.escapeHTML(q.sourceOrg || "") + ' · ' +
        '<a href="' + kit.escapeHTML(q.sourceUrl || "#") + '" target="_blank" rel="noopener noreferrer">' +
        kit.escapeHTML(q.sourceTitle || "查看原文") + '</a></p>' +
    '</article>';
  }).join("");
}

function finishQuiz() {
  const totals = {};
  Object.keys(dimensions).forEach(dim => totals[dim] = { score: 0, count: 0 });
  answers.forEach(a => {
    if (!totals[a.dimension]) totals[a.dimension] = { score: 0, count: 0 };
    totals[a.dimension].score += a.score;
    totals[a.dimension].count += 1;
  });
  const scores = {};
  Object.keys(totals).forEach(dim => {
    const t = totals[dim];
    scores[dim] = t.count ? Math.round((t.score / (t.count * 3)) * 100) : 0;
  });
  const overall = Math.round(answers.reduce((sum, a) => sum + a.score, 0) / Math.max(1, answers.length * 3) * 100);
  const persona = overall >= 88 ? "清醒使用者" : overall >= 72 ? "边界稳健者" : overall >= 55 ? "灰区警觉者" : "高风险使用者";
  latestResult = { overall, persona, scores, answers };

  hide(card);
  show(result);
  document.getElementById("result-title").textContent = `${persona} · ${overall} 分`;

  const missed = answers.filter(a => a.score < 3).length;
  document.getElementById("result-desc").textContent = missed === 0
    ? "12 题全部选到了风险最低的做法。往下翻看看每题的灰区选项——真正难的往往不是这一次的判断，而是下一次的处境。"
    : `有 ${missed} 题你选的不是风险最低的做法。往下翻，每题都写了你的选择为什么是这个分，以及更稳妥的做法长什么样。`;

  document.getElementById("score-grid").innerHTML = Object.keys(scores).map(dim => `
    <div class="score-item">
      <span>${kit.escapeHTML(dimensions[dim] || dim)}</span>
      <b>${scores[dim]}</b>
    </div>
  `).join("");

  renderReview();
}

document.getElementById("quiz-start").addEventListener("click", () => {
  if (!document.getElementById("quiz-consent").checked) {
    startStatus.textContent = "请先勾选匿名收集说明。";
    return;
  }
  if (allQuestions.length < 12) {
    startStatus.textContent = "题库不足 12 道，请检查 content/published/questions.js。";
    return;
  }
  quiz = pickQuestions();
  idx = 0;
  answers = [];
  latestResult = null;
  hide(intro);
  hide(result);
  show(card);
  renderQuestion();
});

document.getElementById("quiz-restart").addEventListener("click", () => {
  show(intro);
  hide(card);
  hide(result);
  submitStatus.textContent = "";
});

document.getElementById("quiz-submit").addEventListener("click", async () => {
  if (!latestResult || !window.JiexianData) return;
  submitStatus.textContent = "提交中...";
  const payload = {
    gradeBand: document.getElementById("grade-band").value,
    college: window.JiexianData.cleanText(document.getElementById("college").value, 40),
    scores: latestResult.scores,
    overall: latestResult.overall,
    persona: latestResult.persona,
    // 只上传题号和分值，不带题干和选项原文
    answers: latestResult.answers.map(a => ({ id: a.id, dimension: a.dimension, scene: a.scene, score: a.score })),
    consent: document.getElementById("quiz-consent").checked,
    website: document.getElementById("quiz-website").value
  };
  const res = await window.JiexianData.submitResponse("quiz_result", payload, {
    source: "quiz_module",
    honeypot: payload.website,
    requireConsent: true
  });
  submitStatus.textContent = res.ok
    ? (res.queued
        ? (window.JiexianData.isCollecting()
            ? "网络未通，结果已暂存在本机，下次打开页面会自动补交。"
            : window.JiexianData.notice("statusOk"))
        : window.JiexianData.notice("statusOk"))
    : "提交失败，请稍后再试。";
});
