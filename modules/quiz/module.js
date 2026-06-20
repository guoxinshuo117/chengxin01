const kit = window.ModuleKit;
const allQuestions = (window.JIEXIAN_QUESTIONS || []).slice(0, 12);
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

function pickQuestions() {
  return allQuestions.slice(0, 12);
}

function show(el) { el.classList.remove("hidden"); }
function hide(el) { el.classList.add("hidden"); }

function renderQuestion() {
  const q = quiz[idx];
  document.getElementById("quiz-step").textContent = `第 ${idx + 1} / ${quiz.length} 题`;
  document.getElementById("quiz-dimension").textContent = dimensions[q.dimension] || q.dimension || "";
  document.getElementById("quiz-question").textContent = q.text;
  document.getElementById("quiz-source").innerHTML =
    '<b>来源：</b>' + kit.escapeHTML(q.sourceOrg || "") + " · " +
    '<a href="' + kit.escapeHTML(q.sourceUrl || "#") + '" target="_blank" rel="noopener noreferrer">' + kit.escapeHTML(q.sourceTitle || "查看来源") + '</a>' +
    '<br><span>' + kit.escapeHTML(q.basis || "") + '</span>';

  const box = document.getElementById("quiz-options");
  box.innerHTML = "";
  (q.options || []).forEach((opt, optionIdx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.type = "button";
    btn.innerHTML = `<span>${String.fromCharCode(65 + optionIdx)}</span>${kit.escapeHTML(opt.label)}`;
    btn.addEventListener("click", () => {
      answers.push({
        id: q.id,
        scene: q.scene,
        dimension: q.dimension,
        question: q.text,
        label: opt.label,
        score: Number(opt.score) || 0,
        source: q.sourceOrg
      });
      idx += 1;
      if (idx >= quiz.length) finishQuiz();
      else renderQuestion();
    });
    box.appendChild(btn);
  });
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
  document.getElementById("result-desc").textContent = overall >= 72
    ? "你的 AI 使用边界感较清晰。继续保持核验、说明和独立判断。"
    : "你在部分场景中可能低估了 AI 使用风险。建议重点回看低分维度，并核对课程规则。";
  document.getElementById("score-grid").innerHTML = Object.keys(scores).map(dim => `
    <div class="score-item">
      <span>${kit.escapeHTML(dimensions[dim] || dim)}</span>
      <b>${scores[dim]}</b>
    </div>
  `).join("");
}

document.getElementById("quiz-start").addEventListener("click", () => {
  if (!document.getElementById("quiz-consent").checked) {
    startStatus.textContent = "请先勾选匿名收集说明。";
    return;
  }
  if (allQuestions.length !== 12) {
    startStatus.textContent = "题库需要保持 12 道，请检查 content/published/questions.js。";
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
    ? (res.queued ? "结果已保存在本机浏览器，当前公开版不会上传。" : "匿名结果已提交。")
    : "提交失败，请稍后再试。";
});
