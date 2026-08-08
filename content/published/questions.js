// 《界线》AI 使用诚信自测题库
//
// 设计规则（沿用互动游戏模块的出题标准）：
// 1. 情境必须具体，带时间压力、社交压力或侥幸心理，取材中国大学校园真实生活。
// 2. 每题至少一个「看似安全、实则灰色」的选项，标 gray: true。
// 3. 不能让人一眼看出标准答案；选项顺序由前端随机打乱，不要在这里排序。
// 4. 每个选项必须写 note —— 答题过程中不显示，只在结果页逐题回看时出现。
//    note 解释的是「为什么是这个分」，不是复述规则。禁止说教语气。
// 5. score 0-3，3 = 诚信风险最低。同一题允许出现多个 3 分选项。
//
// 维度分布：learn 2 / write 3 / code 2 / exam 2 / disclose 3 = 12 题

window.JIEXIAN_QUESTIONS = [
  {
    id: "q01",
    scene: "文献综述",
    dimension: "learn",
    text: "开题报告的文献综述明早交。你让 AI 列了 15 篇相关文献，摘要读起来正好支撑你的论点——但其中 12 篇你从没打开过。",
    sourceTitle: "Citing generative AI",
    sourceOrg: "MLA Style Center",
    sourceUrl: "https://style.mla.org/citing-generative-ai/",
    basis: "引用的价值在于可被读者追溯；AI 生成的内容与真实来源必须区分。",
    options: [
      {
        label: "摘要写得很具体，直接引用观点，15 篇全部放进参考文献",
        score: 0,
        note: "「摘要写得具体」恰恰是 AI 编造文献的特征——它本来就是按「像真的」生成的。参考文献是给读者追溯用的，混进一条查不到的，整份报告的可信度都要打折。"
      },
      {
        label: "逐条去知网或学校图书馆数据库检索，查得到的留、查不到的删",
        score: 3,
        note: "15 条检索一遍不到半小时。这是唯一能让你在答辩时敢说「这篇我看过」的做法。"
      },
      {
        label: "让 AI 再确认一遍这些文献是否真实存在",
        score: 0,
        note: "AI 没有能力核实自己的输出。让它自查，它多半会很自信地告诉你「都是真的」——你只是把同一个错误又走了一遍。"
      },
      {
        label: "只引用摘要里的观点，不写进参考文献，这样查不到也不算引用错误",
        score: 1,
        gray: true,
        note: "看起来规避了风险，其实是换了一个问题：从「引用可能造假」变成了「用了别人的观点却不标出处」。绕开标注不会让风险变小。"
      }
    ]
  },
  {
    id: "q02",
    scene: "精读汇报",
    dimension: "learn",
    text: "专业课要求精读一篇 20 页英文论文，下周课上随机点人讲。你的时间只够读一遍中文总结。",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "AI 可以降低学习门槛，但不应替代学习者与材料之间的直接接触和批判性判断。",
    options: [
      {
        label: "让 AI 出中文总结，把总结背下来上台讲",
        score: 0,
        note: "随机点人、当堂追问，考的正是「你有没有真的读」。总结里没有的细节，一问就露。"
      },
      {
        label: "让 AI 翻译全文帮助理解，再回到原文标出方法和结论所在的段落",
        score: 3,
        note: "用 AI 降低语言门槛，但保留你和原文的直接接触——这就是「辅助」和「替代」的分界线。"
      },
      {
        label: "让 AI 总结，再让它把可能被追问的问题也预先答一遍，一起背下来",
        score: 1,
        gray: true,
        note: "这是最像努力的偷懒。你背下了五个答案，但老师问第六个的时候，你没有可以调用的理解。"
      },
      {
        label: "找读过的同学问关键结论，自己不看原文",
        score: 1,
        note: "比 AI 总结多了一层人的判断，但你依然没有形成自己的理解——风险性质是一样的。"
      }
    ]
  },
  {
    id: "q03",
    scene: "课程论文",
    dimension: "write",
    text: "课程论文明早八点截止，讨论部分还差 800 字。现在是凌晨一点。",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "提交物应当反映学习者本人的真实能力；AI 不应替代被评价的核心成果。",
    options: [
      {
        label: "让 AI 写 800 字讨论，再逐句改写成自己的语气放进去",
        score: 1,
        gray: true,
        note: "逐句改写只改变了措辞，没有改变「这段分析不是我做的」这个事实。学校规定针对的通常是成果归属，不是文字相似度——改得再像你，观点和结构仍然不是你的。"
      },
      {
        label: "把自己的数据和已有结论喂给 AI，让它列讨论要点，再自己逐条展开并核对",
        score: 3,
        note: "AI 出结构、你出判断。要点是你确认过的，展开是你写的，被追问时你答得上来。"
      },
      {
        label: "直接生成 800 字粘贴，格式对齐就交",
        score: 0,
        note: "如果你无法解释这 800 字里的任何一句，它就不能代表你的学习成果。"
      },
      {
        label: "先交一个不完整的版本，附一句说明还差讨论部分",
        score: 2,
        note: "分数会低，但没有诚信风险，而且给了老师给你反馈的机会。规则里通常留了缓冲带，只是很少有人去用。"
      }
    ]
  },
  {
    id: "q04",
    scene: "个人反思",
    dimension: "write",
    text: "思政课要交 1500 字个人成长反思，占期末成绩 30%。你确实想不出什么可写的。",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "AI 不应替代学习者的真实表达；个人反思类作业考察的正是不可替代的部分。",
    options: [
      {
        label: "自己列真实经历的提纲，让 AI 帮忙润色语句和过渡",
        score: 3,
        note: "经历是你的，判断是你的，AI 只碰表达层——这是绝大多数课程都能接受的用法。"
      },
      {
        label: "让 AI 编一段更有感染力的经历，反正老师无法核实",
        score: 0,
        note: "虚构个人经历不只是 AI 的问题，任何形式的编造都是。「老师查不到」不是边界，是侥幸。"
      },
      {
        label: "让 AI 生成一篇，再把里面的地名、时间改成自己的",
        score: 0,
        note: "换掉专有名词不会让别人的叙事变成你的经历。"
      },
      {
        label: "给 AI 几句自己真实的零散片段，让它扩写成完整故事",
        score: 1,
        gray: true,
        note: "起点是真的，但扩写出来的细节、心理和转折是 AI 编的。交上去的时候，连你自己都分不清哪一部分是你。"
      }
    ]
  },
  {
    id: "q05",
    scene: "外语作文",
    dimension: "write",
    text: "大学英语课要交一篇 500 词议论文，考察的就是英文表达能力。你中文写得很顺，英文很吃力。",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "当 AI 替代了课程评价的核心能力，评价就失去意义——具体边界应以课程说明为准。",
    options: [
      {
        label: "中文写完用 AI 翻译成英文，再自己通读改几处",
        score: 0,
        note: "这门课评的就是你的英文产出能力。整篇翻译替代的正是被评价的那个东西。"
      },
      {
        label: "自己写英文初稿，用 AI 检查语法错误，每处改动自己确认后再采纳",
        score: 3,
        note: "语法检查（包括 AI）在多数外语课是允许的，因为它不替你组织语言。拿不准就先问老师——问一句的成本远低于事后解释。"
      },
      {
        label: "自己写英文初稿，让 AI 润色成更地道的表达",
        score: 1,
        gray: true,
        note: "「润色」和「重写」之间没有清晰的界限，而这门课评的恰好是表达本身。这一条各校、各课差异很大，属于必须先看课程说明的灰区。"
      },
      {
        label: "用 AI 翻译后故意加几处小错误，显得像自己写的",
        score: 0,
        note: "刻意伪装的痕迹，在被认定时是加重情节，不是减轻情节。"
      }
    ]
  },
  {
    id: "q06",
    scene: "代码作业",
    dimension: "code",
    text: "数据结构作业，AI 给的代码一次跑通、样例全过。但其中一段递归你看不懂。",
    sourceTitle: "Guidance for generative AI in education and research",
    sourceOrg: "UNESCO",
    sourceUrl: "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
    basis: "技术工具不能替代学习目标；学生应当能够解释自己提交的成果。",
    options: [
      {
        label: "能跑就交，反正评分看测试用例",
        score: 0,
        note: "很多课的代码作业会当堂抽查讲解。跑通不等于你会写，这个差距在被问到的时候藏不住。"
      },
      {
        label: "逐行看懂，改写成自己能解释的实现，并按课程要求说明用了 AI 辅助",
        score: 3,
        note: "看懂、能解释、该说明就说明。这三步做完，AI 就只是一个效率工具。"
      },
      {
        label: "让 AI 给这段代码加详细注释，读懂注释就算理解了",
        score: 1,
        gray: true,
        note: "注释是 AI 对自己代码的解释，你没有能力验证它对不对。真正的检验是：把代码删掉，你能重写出来吗？"
      },
      {
        label: "把变量名和缩进都改一遍，降低查重相似度",
        score: 0,
        note: "专门针对查重工具做规避，说明你已经知道这样交是有问题的。"
      }
    ]
  },
  {
    id: "q07",
    scene: "实验数据",
    dimension: "code",
    text: "环境监测实验，有三个数据点明显偏离趋势线。你让 AI 帮忙做了数据清洗和绘图。",
    sourceTitle: "高等学校预防与处理学术不端行为办法",
    sourceOrg: "中华人民共和国教育部",
    sourceUrl: "http://www.moe.gov.cn/srcsite/A02/s5911/moe_621/201607/t20160718_272156.html",
    basis: "篡改、伪造实验数据属于明确列举的学术不端行为；处理过程应可核验、可重复。",
    options: [
      {
        label: "保留原始数据，在报告里说明剔除依据和方法，并披露 AI 参与了脚本编写",
        score: 3,
        note: "异常值可以剔除，前提是说明依据、保留原始记录。让别人能重复你的处理过程，这就是数据完整性。"
      },
      {
        label: "让 AI 判断哪些是异常值并自动删除，采用它给的结果",
        score: 1,
        gray: true,
        note: "「哪些数据不要」是整个研究里最需要你负责的一步。把它外包给一个你无法核实的判断，出问题时你连解释都组织不起来。"
      },
      {
        label: "删掉这三个点，曲线更漂亮，不用说明",
        score: 0,
        note: "未加说明的选择性剔除，在学术不端的分类里有个明确的名字：篡改。"
      },
      {
        label: "让 AI 生成三个符合趋势的数据点替换掉",
        score: 0,
        note: "生成不存在的数据是「伪造」，这是最严重的一类，没有解释空间。"
      }
    ]
  },
  {
    id: "q08",
    scene: "线上闭卷",
    dimension: "exam",
    text: "线上闭卷测验，老师说明独立完成。摄像头没开，你卡在一道题上，室友说「大家都在查」。",
    sourceTitle: "普通高等学校学生管理规定",
    sourceOrg: "中华人民共和国教育部",
    sourceUrl: "http://www.moe.gov.cn/srcsite/A02/s5911/moe_621/201702/t20170216_296385.html",
    basis: "考核纪律以学校规定和教师说明为准；违反考核规定可能构成违纪并受到处分。",
    options: [
      {
        label: "不用。规则说了独立完成，就按规则来",
        score: 3,
        note: "「大家都在用」在学术调查里从来不是辩护理由——它只会让处理的范围变大。"
      },
      {
        label: "只问 AI 思路，答案自己写",
        score: 0,
        gray: true,
        note: "在别的场景里这是好做法，但老师说的是「独立完成」，这句话已经覆盖了思路。规则模糊时才有解释空间，规则明确时没有。"
      },
      {
        label: "交卷之后再问 AI，看看自己错在哪",
        score: 3,
        note: "考后复盘是完全正当的学习方式，也是 AI 最没有争议的用法之一。"
      },
      {
        label: "用另一台设备查，反正查不到",
        score: 0,
        note: "以「查不到」作为决策前提，本身就说明你清楚这件事的性质。"
      }
    ]
  },
  {
    id: "q09",
    scene: "考前押题",
    dimension: "exam",
    text: "专业课明早开考。同学转来一份 39 元的资料：「AI 从历年真题跑出来的押题，命中率 90%」。",
    sourceTitle: "普通高等学校学生管理规定",
    sourceOrg: "中华人民共和国教育部",
    sourceUrl: "http://www.moe.gov.cn/srcsite/A02/s5911/moe_621/201702/t20170216_296385.html",
    basis: "购买复习资料本身不违规，但获取未公开试题、参与考试舞弊属于严重违纪。",
    options: [
      {
        label: "先确认这份资料到底是 AI 跑出来的，还是有人流出的今年真题",
        score: 3,
        note: "这是整道题唯一真正的风险点。「从历年公开卷推测」和「有人泄露了今年的卷子」是性质完全不同的两件事，后者是严重违纪，而卖家不会主动告诉你是哪一种。"
      },
      {
        label: "买来当作复习重点之一，该背的还是照背",
        score: 2,
        note: "买复习资料本身不违规。风险不在买，在于会不会因此把该看的内容放掉。"
      },
      {
        label: "买来只背押题，其余放弃",
        score: 1,
        gray: true,
        note: "不构成作弊，但你赌的是这门课的知识以后用不上。这是你对自己的选择，代价也由你自己承担。"
      },
      {
        label: "不买，用 AI 把自己的 60 页重点做成问答卡来刷",
        score: 3,
        note: "同样是用 AI 提效，但作用在「帮我记住我该会的」，而不是「帮我猜会考什么」。"
      }
    ]
  },
  {
    id: "q10",
    scene: "小组展示",
    dimension: "disclose",
    text: "小组展示的封面和三张示意图是你用 AI 生成的，效果很好。组员以为是你自己画的。",
    sourceTitle: "Citing generative AI",
    sourceOrg: "MLA Style Center",
    sourceUrl: "https://style.mla.org/citing-generative-ai/",
    basis: "生成式 AI 参与内容创作时应在适当位置说明；共同署名者也需要知情。",
    options: [
      {
        label: "不说，图好看就行",
        score: 0,
        note: "组员在不知情的情况下为这份成果共同署名了。他们有权知道自己在为什么背书。"
      },
      {
        label: "告诉组员，并在展示的备注或致谢里注明图像由 AI 生成",
        score: 3,
        note: "说明不会让你显得没实力——它恰恰证明你清楚自己在做什么。"
      },
      {
        label: "只在被老师问到的时候才说明",
        score: 1,
        gray: true,
        note: "「问了就说」和「主动说明」的差别，会在被问的那一刻变得非常明显：前者听起来像被抓到，后者听起来像专业。"
      },
      {
        label: "图片不是文字，不涉及学术诚信",
        score: 0,
        note: "披露要求不区分文字和图像。而且 AI 生图还牵涉训练素材和版权，比文字更需要说明。"
      }
    ]
  },
  {
    id: "q11",
    scene: "访谈数据",
    dimension: "disclose",
    text: "社会实践报告要分析 12 份同学访谈记录，里面有真实姓名、专业和一些私人经历。你想让 AI 帮你归纳。",
    sourceTitle: "生成式人工智能服务管理暂行办法",
    sourceOrg: "国家网信办等七部门 / 中国政府网",
    sourceUrl: "https://www.gov.cn/zhengce/zhengceku/202307/content_6891752.htm",
    basis: "使用生成式 AI 服务应遵守个人信息保护要求，不得非法处理他人个人信息。",
    options: [
      {
        label: "先删掉姓名、学号、联系方式等可识别信息，确认平台条款后再上传",
        score: 3,
        note: "去标识化是用在线 AI 处理他人信息的最低要求。受访者同意的是参与你的研究，不是把自己的话交给一个第三方平台。"
      },
      {
        label: "全部原样上传，反正只是课程作业",
        score: 0,
        note: "作业不构成豁免。个人信息保护的义务不看你的用途大小。"
      },
      {
        label: "把姓名改成「同学 A」「同学 B」再上传",
        score: 2,
        gray: true,
        note: "方向是对的，但如果正文里还留着「环境 2401 唯一一个转专业的」这类描述，改个称呼照样定位得出来。去标识化要看整段上下文，不只是名字。"
      },
      {
        label: "让 AI 承诺不保存这些内容",
        score: 0,
        note: "对话里的承诺没有任何约束力。数据是否留存取决于平台条款，不取决于它说了什么。"
      }
    ]
  },
  {
    id: "q12",
    scene: "毕设署名",
    dimension: "disclose",
    text: "毕业设计中，AI 帮你做了文献整理、代码调试和摘要润色。指导老师问：AI 用到什么程度？",
    sourceTitle: "Recommendations on Chatbots and Generative AI in Relation to Scholarly Publications",
    sourceOrg: "WAME",
    sourceUrl: "https://wame.org/page3.php?id=106",
    basis: "AI 不能承担作者责任因而不能署名；人类作者需对全部内容负责并披露使用情况。",
    options: [
      {
        label: "如实说明各环节的使用范围，署名只写自己，由自己对全部内容负责",
        score: 3,
        note: "AI 不能承担责任，所以不能署名；但你确实使用了它，所以要说明。这两条是配套的，缺一条都站不住。"
      },
      {
        label: "把 AI 列为共同作者，显得诚实",
        score: 0,
        note: "国际主要期刊规范都明确排除 AI 的作者身份——作者要能对内容负责、能回应质疑，而 AI 两样都做不到。"
      },
      {
        label: "说只用来查了资料，其他不提",
        score: 0,
        note: "选择性披露比完全不披露更难解释：它说明你知道该说，只是挑着说。"
      },
      {
        label: "在致谢里提一句用了 AI，不具体说用在哪",
        score: 1,
        gray: true,
        note: "比不说好，但「用了 AI」和「AI 写了摘要初稿、参与了代码调试」提供的信息量完全不同。披露的价值在于具体。"
      }
    ]
  }
];
