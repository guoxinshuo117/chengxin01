window.JIEXIAN_SITE = {
  principles: [
    "不需要登录，不收集姓名和学号，答完就走也可以。",
    "自测结果只用于你自己校准，不是给你贴标签。",
    "每条案例和法规都留了官方链接，你可以自己点开核对。",
    "AI 不是原罪。这里想说清楚的是哪一步越了线，以及为什么。"
  ],
  paths: [
    {
      no: "01",
      title: "先做 12 题自测",
      description: "12 个你大概率遇到过的处境。答题时不给提示，答完逐题告诉你每个选项差在哪。",
      href: "modules/quiz/index.html"
    },
    {
      no: "02",
      title: "过一个学期看看",
      description: "在校园地图上走完一学期：刷课脚本、组长的难题、当堂答辩、室友的请求。选择会在后面兑现。",
      href: "modules/jiexian-game/index.html"
    },
    {
      no: "03",
      title: "核对规则和案例",
      description: "国家法规怎么规定的，真实事件是怎么发生的。每条都能点开原文。",
      href: "modules/policy/index.html"
    }
  ],
  guides: [
    { title: "事实必须回到原始来源", text: "AI 可能编造文献、链接和统计数字；引用前必须打开原文或官方页面核验。" },
    { title: "学习成果必须能解释", text: "如果你无法解释文字、代码、推导或数据处理过程，它就不能代表你的真实学习成果。" },
    { title: "课程规则优先", text: "同一工具在不同课程中边界不同。考试、闭卷作业、个人反思等场景要以教师说明为准。" },
    { title: "使用范围应当说明", text: "当 AI 参与了构思、润色、翻译、代码或图像制作，提交时应按课程要求简要披露。" }
  ],
  modules: [
    {
      icon: "测",
      title: "AI 使用自测",
      description: "文献综述、思政反思、大英作文、实验数据、线上闭卷、毕设署名……答完逐题回看每个选项差在哪。",
      audience: "约 8 分钟",
      status: "12 道题",
      href: "modules/quiz/index.html",
      cta: "开始自测"
    },
    {
      icon: "游",
      title: "选择你的学期",
      description: "在校园地图上过完一个学期。捷径当场给你甜头，代价在后面的节点上兑现——包括一场你躲不掉的当堂答辩。",
      audience: "约 20 分钟",
      status: "6 周 · 5 结局",
      href: "modules/jiexian-game/index.html",
      cta: "进入校园"
    },
    {
      icon: "案",
      title: "真实案例",
      description: "斯坦福校长的论文审查、室温超导撤稿、癌症研究所的资助和解。都是可以查证的公开事件，不是编的故事。",
      audience: "可查证",
      status: "3 件事",
      href: "modules/cases/index.html",
      cta: "查看案例"
    },
    {
      icon: "法",
      title: "规则与边界",
      description: "学位法、学术不端处理办法、学生管理规定、学位论文作假处理办法、生成式 AI 暂行办法。每条都写清楚了对你意味着什么。",
      audience: "可点开原文",
      status: "5 部法规 + 校规",
      href: "modules/policy/index.html",
      cta: "查规则"
    },
    {
      icon: "言",
      title: "留言寄语",
      description: "把一句你自己认的边界留在这里。也可以先看看别人写了什么。",
      audience: "一句话",
      status: "寄语墙",
      href: "modules/pledge/index.html",
      cta: "写寄语"
    }
  ]
};
