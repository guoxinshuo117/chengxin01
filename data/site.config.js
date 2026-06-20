window.JIEXIAN_SITE = {
  principles: [
    "默认匿名，不需要登录，不默认收集姓名或学号。",
    "自测题标注公开来源，结果用于自我校准而不是给学生贴标签。",
    "案例和法律边界均保留来源链接，避免把传闻当作规范。",
    "学生端不开放项目档案；申报材料仅由项目所有者维护。"
  ],
  paths: [
    {
      no: "01",
      title: "做 12 题权威自测",
      description: "从 UNESCO、WAME、MLA 等公开规范抽取情境题，生成 AI 使用边界画像。",
      href: "modules/quiz/index.html"
    },
    {
      no: "02",
      title: "进入白天校园场景",
      description: "在 SJTU 气质的日景校园里，通过人物对话完成情境判断。",
      href: "modules/jiexian-game/index.html"
    },
    {
      no: "03",
      title: "核对法律与案例",
      description: "查看真实法规、学校规则模板和近年高影响案例，形成可执行边界。",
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
      title: "AI 自测",
      description: "12 道带来源的情境题，覆盖学习、写作、代码、考试、披露与隐私。",
      audience: "学生入口",
      status: "权威来源",
      href: "modules/quiz/index.html",
      cta: "开始自测"
    },
    {
      icon: "游",
      title: "互动游戏",
      description: "移除重复嵌套网页入口，改为校园地图、人物立绘和场景内问题弹窗。",
      audience: "沉浸体验",
      status: "重点改版",
      href: "modules/jiexian-game/index.html",
      cta: "进入游戏"
    },
    {
      icon: "案",
      title: "诚信案例",
      description: "三件近年高影响学术诚信事件，配有视觉资源与公开来源链接。",
      audience: "案例学习",
      status: "已核源",
      href: "modules/cases/index.html",
      cta: "查看案例"
    },
    {
      icon: "法",
      title: "法律边界",
      description: "用真实法律、教育部规章和学校规则模板替代泛化政策说明。",
      audience: "规则查询",
      status: "法规来源",
      href: "modules/policy/index.html",
      cta: "查边界"
    },
    {
      icon: "言",
      title: "留言寄语",
      description: "公开展示式玻璃寄语墙，适合活动现场和同学浏览。",
      audience: "互动表达",
      status: "本机保存",
      href: "modules/pledge/index.html",
      cta: "写寄语"
    }
  ]
};
