window.JIEXIAN_QUESTIONS = [
  {
    id: "q01",
    scene: "文献阅读",
    dimension: "learn",
    text: "AI 给你总结了一篇英文论文，并列出几个关键结论。最稳妥的下一步是什么？",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "生成式 AI 输出需要人工核验，学习者应保持批判性判断。",
    options: [
      { label: "把结论当作原文观点直接写进作业。", score: 0 },
      { label: "只看 AI 摘要，不再打开论文。", score: 1 },
      { label: "回到论文原文核对结论、方法和页码，再决定是否引用。", score: 3 },
      { label: "让 AI 再总结一次，两个摘要一致就采用。", score: 1 }
    ]
  },
  {
    id: "q02",
    scene: "引用核验",
    dimension: "learn",
    text: "AI 生成了一组看起来很真实的参考文献。你应该如何处理？",
    sourceTitle: "Citing generative AI",
    sourceOrg: "MLA Style Center",
    sourceUrl: "https://style.mla.org/citing-generative-ai/",
    basis: "引用应能被读者追溯；AI 生成内容和真实来源需要区分。",
    options: [
      { label: "全部复制到参考文献列表。", score: 0 },
      { label: "只保留标题像真的文献。", score: 0 },
      { label: "逐条检索原文，找不到的删除或改为说明 AI 辅助过程。", score: 3 },
      { label: "把作者姓名删掉，避免被发现。", score: 0 }
    ]
  },
  {
    id: "q03",
    scene: "课堂反思",
    dimension: "write",
    text: "课程要求提交个人学习反思。你想用 AI 帮忙，哪种做法更符合诚信边界？",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "AI 不应替代学习者的真实表达和能力形成。",
    options: [
      { label: "让 AI 代写一篇，再改几个词。", score: 0 },
      { label: "自己先写，再让 AI 帮忙检查语病，并保留原意。", score: 3 },
      { label: "让 AI 编一个更感人的个人经历。", score: 0 },
      { label: "把同学的反思交给 AI 改写成自己的。", score: 0 }
    ]
  },
  {
    id: "q04",
    scene: "论文写作",
    dimension: "write",
    text: "AI 帮你重写了文献综述中的一整段。提交前最应该做什么？",
    sourceTitle: "Recommendations on Chatbots and Generative AI in Relation to Scholarly Publications",
    sourceOrg: "WAME",
    sourceUrl: "https://wame.org/page3.php?id=106",
    basis: "作者对提交内容负责，应披露 AI 使用并核验准确性。",
    options: [
      { label: "不说明，因为只是润色。", score: 1 },
      { label: "核对每个事实和引用，确认符合课程要求，并按要求说明 AI 参与范围。", score: 3 },
      { label: "把 AI 也写成共同作者。", score: 0 },
      { label: "删除所有修改痕迹即可。", score: 0 }
    ]
  },
  {
    id: "q05",
    scene: "代码作业",
    dimension: "code",
    text: "AI 生成了一段能运行的代码，但你看不懂核心逻辑。你应该怎么做？",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "技术工具不能替代学习目标，学生应能解释自己的成果。",
    options: [
      { label: "直接提交，能跑就是完成。", score: 0 },
      { label: "让 AI 写注释，自己不再理解。", score: 1 },
      { label: "逐行理解、改写为自己能解释的版本，并按课程规则说明辅助使用。", score: 3 },
      { label: "把变量名换掉，降低重复率。", score: 0 }
    ]
  },
  {
    id: "q06",
    scene: "数据分析",
    dimension: "code",
    text: "你让 AI 帮忙生成数据清洗脚本和图表。报告中最重要的诚信动作是什么？",
    sourceTitle: "Recommendations on Chatbots and Generative AI in Relation to Scholarly Publications",
    sourceOrg: "WAME",
    sourceUrl: "https://wame.org/page3.php?id=106",
    basis: "研究和写作中使用 AI 时，人类作者应承担方法、数据和结论责任。",
    options: [
      { label: "只展示漂亮图表，不写处理过程。", score: 0 },
      { label: "保留原始数据、说明清洗步骤，核验脚本，并披露 AI 辅助范围。", score: 3 },
      { label: "把异常值删掉但不说明。", score: 0 },
      { label: "让 AI 编一段更合理的方法描述。", score: 0 }
    ]
  },
  {
    id: "q07",
    scene: "闭卷测验",
    dimension: "exam",
    text: "老师说明这是独立完成的闭卷线上测验。你遇到不会的题，能否问 AI？",
    sourceTitle: "高等学校预防与处理学术不端行为办法",
    sourceOrg: "中华人民共和国教育部",
    sourceUrl: "http://www.moe.gov.cn/srcsite/A02/s5911/moe_621/201607/t20160718_272156.html",
    basis: "考试和考核中的违规帮助属于高风险行为，应服从课程和学校纪律。",
    options: [
      { label: "不能，除非教师明确允许。", score: 3 },
      { label: "可以，只要不复制完整答案。", score: 0 },
      { label: "可以问思路，再自己写答案。", score: 1 },
      { label: "换一个账号问就没问题。", score: 0 }
    ]
  },
  {
    id: "q08",
    scene: "小组作业",
    dimension: "disclose",
    text: "你用 AI 生成了小组展示中的两页图文草稿。最合适的做法是什么？",
    sourceTitle: "Citing generative AI",
    sourceOrg: "MLA Style Center",
    sourceUrl: "https://style.mla.org/citing-generative-ai/",
    basis: "AI 生成内容应在合适位置说明，团队成员也需要知情。",
    options: [
      { label: "不告诉组员，直接放进最终版。", score: 0 },
      { label: "告诉组员，核验内容，并在提交说明或备注中标明 AI 辅助范围。", score: 3 },
      { label: "只要图片好看就不用核验。", score: 0 },
      { label: "把 AI 输出说成自己从网上找到的资料。", score: 0 }
    ]
  },
  {
    id: "q09",
    scene: "隐私数据",
    dimension: "disclose",
    text: "你想把同学访谈原文和姓名发给在线 AI，让它帮你总结。正确做法是什么？",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "教育场景使用 AI 应注意隐私、数据保护和安全风险。",
    options: [
      { label: "直接上传，反正只是作业。", score: 0 },
      { label: "去除姓名、联系方式等可识别信息，确认平台和课程允许后再使用。", score: 3 },
      { label: "把姓名改成缩写就足够。", score: 1 },
      { label: "让 AI 承诺保密即可。", score: 0 }
    ]
  },
  {
    id: "q10",
    scene: "外语课程",
    dimension: "write",
    text: "外语课要求考察你的表达能力。你想用 AI 翻译整篇作文，风险在哪里？",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "如果 AI 替代课程评价的核心能力，就可能破坏评价公平。",
    options: [
      { label: "没有风险，翻译也是工具。", score: 0 },
      { label: "如果课程未允许，整篇翻译可能替代被评价能力，应先确认规则。", score: 3 },
      { label: "只要把中文原文删掉就行。", score: 0 },
      { label: "让 AI 翻译后再故意加几个错误。", score: 0 }
    ]
  },
  {
    id: "q11",
    scene: "课堂展示",
    dimension: "disclose",
    text: "你用 AI 生成了展示封面和几张示意图。提交或展示时怎样处理更稳妥？",
    sourceTitle: "Citing generative AI",
    sourceOrg: "MLA Style Center",
    sourceUrl: "https://style.mla.org/citing-generative-ai/",
    basis: "生成式 AI 参与内容创作时，应按场景要求进行说明或引用。",
    options: [
      { label: "图片不是文字，不需要说明。", score: 1 },
      { label: "在备注或致谢中说明图像由 AI 辅助生成，并确认不侵犯课程或版权要求。", score: 3 },
      { label: "去掉水印就可以当作自己画的。", score: 0 },
      { label: "只在被问到时才承认。", score: 1 }
    ]
  },
  {
    id: "q12",
    scene: "论文署名",
    dimension: "disclose",
    text: "AI 对论文构思、语言和摘要都提供了帮助。它能否作为作者署名？",
    sourceTitle: "Recommendations on Chatbots and Generative AI in Relation to Scholarly Publications",
    sourceOrg: "WAME",
    sourceUrl: "https://wame.org/page3.php?id=106",
    basis: "AI 不能承担作者责任；人类作者需对内容负责并披露使用情况。",
    options: [
      { label: "可以，把 AI 写成共同第一作者。", score: 0 },
      { label: "不应把 AI 列为作者；人类作者负责核验、署名和披露。", score: 3 },
      { label: "把 AI 名称藏在致谢里即可，不用说明用途。", score: 1 },
      { label: "只要导师不知道就不用处理。", score: 0 }
    ]
  }
];
