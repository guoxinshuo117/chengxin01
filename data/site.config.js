window.JIEXIAN_SITE = {
  principles: [
    "默认匿名，不需要登录，不默认收集姓名或学号。",
    "自测和反馈用于诚信教育项目改进与调研汇总。",
    "AI 生成内容已进入人工复核流程，政策内容会标注来源或通用建议。",
    "互动游戏是重点体验板块，但不是唯一入口。"
  ],
  paths: [
    {
      no: "01",
      title: "做一次匿名自测",
      description: "回答校园真实场景题，生成 AI 使用边界画像。",
      href: "modules/quiz/index.html"
    },
    {
      no: "02",
      title: "体验一学期的选择",
      description: "进入互动游戏，看看不同 AI 使用选择带来的后果。",
      href: "modules/jiexian-game/index.html"
    },
    {
      no: "03",
      title: "留下你的疑问",
      description: "把最拿不准的 AI 使用场景匿名反馈给项目组。",
      href: "#feedback"
    }
  ],
  guides: [
    { title: "可以辅助，不可替代", text: "AI 可以帮你检索、启发、润色、检查，但最终观点、判断和责任仍然属于你。" },
    { title: "能解释，才算真正完成", text: "如果你无法解释一段文字、代码或结论，它很可能不能代表你的学习成果。" },
    { title: "事实和引用必须核验", text: "AI 可能编造文献、数据和来源；越像真的内容，越需要回到原始资料确认。" },
    { title: "不确定时先说明", text: "课程规则不清楚时，先问老师；提交时简短说明 AI 参与范围，通常比隐瞒更安全。" }
  ],
  modules: [
    {
      icon: "测",
      title: "AI 使用自测",
      description: "完成 10-20 道情景题，查看五维边界画像，并匿名提交汇总结果。",
      audience: "学生入口",
      status: "可提交",
      href: "modules/quiz/index.html",
      cta: "开始自测"
    },
    {
      icon: "游",
      title: "互动游戏",
      description: "复用《界线》2.5D 校园世界，用一学期的选择体验短期便利与长期后果。",
      audience: "沉浸体验",
      status: "已接入",
      href: "modules/jiexian-game/index.html",
      cta: "进入游戏"
    },
    {
      icon: "案",
      title: "诚信案例",
      description: "通过脱敏案例拆解 AI 翻译、代码生成、文献综述、小组作业等灰区。",
      audience: "宣传教育",
      status: "已生成初稿",
      href: "modules/cases/index.html",
      cta: "查看案例"
    },
    {
      icon: "规",
      title: "政策边界",
      description: "汇总课程考核、论文写作、考试纪律中的 AI 使用边界。正式发布前需核验来源。",
      audience: "规则查询",
      status: "待核验",
      href: "modules/policy/index.html",
      cta: "查边界"
    },
    {
      icon: "言",
      title: "留言寄语",
      description: "匿名写下你的 AI 使用承诺或困惑，提交到后端后由项目组筛选展示。",
      audience: "活动互动",
      status: "可提交",
      href: "modules/pledge/index.html",
      cta: "写寄语"
    },
    {
      icon: "档",
      title: "项目档案",
      description: "展示申报材料、制作纪录、AI 协作方式、数据简报和结项成果。",
      audience: "结项材料",
      status: "持续补充",
      href: "modules/project-archive/index.html",
      cta: "看档案"
    }
  ]
};
