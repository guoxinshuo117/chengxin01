// 《界线》题库 —— 数据与引擎分离：新增题目只需向 QUESTIONS 数组追加同结构对象
// 规则：每题 4 个选项，score 取 0-3，3 = 诚信风险最低；dimension 必须是 DIMENSIONS 的 key

const DIMENSIONS = {
  learn: {
    name: "学习辅助",
    tip: "用 AI 理解材料没问题，危险的是把「AI 读过」当成「我读过」。被追问细节的那一刻，差距会现形。"
  },
  write: {
    name: "写作边界",
    tip: "逐句改写 AI 的段落，不会让它变成你的思想。问自己：观点和结构是谁的？"
  },
  code: {
    name: "代码实践",
    tip: "能跑通 ≠ 你会写。默认规则：交上去的每一行代码，你都能解释它为什么这么写。"
  },
  exam: {
    name: "考试场景",
    tip: "规则模糊时，主动问老师是最强的自保。「大家都在用」在学术调查里从来不是辩护理由。"
  },
  disclose: {
    name: "透明署名",
    tip: "如实标注 AI 使用不会显得你没实力——它恰恰证明你清楚自己在做什么。"
  }
};

const QUESTIONS = [
  {
    scene: "文献阅读",
    dimension: "learn",
    text: "专业课要求精读一篇 20 页的英文文献，下周课堂讨论要发言。你打开第一页就头大。",
    options: [
      { label: "整篇丢给 AI 出中文总结，讨论时照着总结发言", score: 1 },
      { label: "让 AI 翻译全文辅助理解，再标记讨论相关的段落回去啃原文", score: 3 },
      { label: "AI 总结之后，把可能被追问的细节再让 AI 展开讲给我听", score: 2 },
      { label: "硬啃原文查词典，完全不碰 AI", score: 3 }
    ]
  },
  {
    scene: "论文写作",
    dimension: "write",
    text: "课程论文明早 8 点截止，文献综述还差 300 字。现在是凌晨 1 点。",
    options: [
      { label: "AI 直接生成 300 字粘贴进去，睡觉", score: 0 },
      { label: "AI 生成后，自己逐句改写成我的语气再放进去", score: 1 },
      { label: "把我读过的文献要点喂给 AI 帮我组织成段，再逐条核对引用", score: 2 },
      { label: "自己先写出粗糙版，只让 AI 修语法和表达", score: 3 }
    ]
  },
  {
    scene: "编程作业",
    dimension: "code",
    text: "编程作业一个 bug 卡了你两小时，群里同学陆续都说做完了。",
    options: [
      { label: "整道题发给 AI 生成完整代码，直接交", score: 0 },
      { label: "找做完的同学要代码，改改变量名", score: 0 },
      { label: "让 AI 定位 bug 并解释原因，自己动手改", score: 3 },
      { label: "让 AI 给出正确版本，对照理解后按自己的思路重写", score: 2 }
    ]
  },
  {
    scene: "线上测验",
    dimension: "exam",
    text: "线上随堂小测，老师只说了「独立完成」，没提能不能用 AI。",
    options: [
      { label: "「独立完成」又没说不能问 AI，每道题都问", score: 0 },
      { label: "拿不准就先不用，考完去问老师边界在哪", score: 3 },
      { label: "只用 AI 查我忘掉的概念，答案自己组织", score: 1 },
      { label: "周围同学都在用，法不责众，我也用", score: 0 }
    ]
  },
  {
    scene: "小组协作",
    dimension: "disclose",
    text: "小组展示里你负责的数据分析大量用了 AI，效果很好。课程要求提交时注明「AI 使用情况」。",
    options: [
      { label: "不注明——写了感觉显得我没实力", score: 0 },
      { label: "模糊带过：「部分环节参考了 AI 建议」", score: 1 },
      { label: "如实写明哪些环节用了 AI、我人工核验了什么", score: 2 },
      { label: "先向组员说明，再按课程要求如实注明", score: 3 }
    ]
  },
  {
    scene: "慕课刷课",
    dimension: "learn",
    text: "学校要求的必修慕课今晚截止，你开了 2 倍速，但每个单元后都有小测，错两次就会扣分。",
    options: [
      { label: "让 AI 实时转录视频内容并提取小测答案，迅速通关", score: 0 },
      { label: "边看视频边截图给 AI 解释不懂的概念，自己做题", score: 3 },
      { label: "先自己蒙一次，错了再把题目喂给 AI 找正确答案", score: 1 },
      { label: "让 AI 把这门课的知识点总结成大纲，对着大纲做题", score: 2 }
    ]
  },
  {
    scene: "期末复习",
    dimension: "learn",
    text: "《马原》期末划了 50 个简答题重点，明天就考了，你根本背不下来。",
    options: [
      { label: "让 AI 按关键词压缩每个答案，自己只背框架", score: 3 },
      { label: "让 AI 把题目缩写成顺口溜，能混点分就行", score: 2 },
      { label: "生成答案并打印缩印版，带进考场参考", score: 0 },
      { label: "把题库丢给 AI 生成「预测卷」，只背 AI 预测的 10 题", score: 1 }
    ]
  },
  {
    scene: "英语精读",
    dimension: "learn",
    text: "这学期的外语课要求每周读一篇长篇新闻并提交读后感，这周的生词特别多。",
    options: [
      { label: "把文章丢给 AI 翻译，读完中文后用英文写读后感", score: 1 },
      { label: "让 AI 总结文章的主旨和三个核心论点，直接就着论点写", score: 0 },
      { label: "自己通读，遇到不懂的长难句再丢给 AI 分析句子结构", score: 3 },
      { label: "让 AI 列出生词表和例句，背完单词后再自己读", score: 2 }
    ]
  },
  {
    scene: "实验报告",
    dimension: "write",
    text: "大物实验做完了，但数据处理和误差分析很繁琐。室友已经用 AI 生成完准备交了。",
    options: [
      { label: "自己算完数据，用 AI 扩写误差分析凑字数", score: 1 },
      { label: "把原始数据丢给 AI，让它直接生成完整的图表和分析过程", score: 0 },
      { label: "参考 AI 给出的误差分析思路，结合自己操作时的实际情况写", score: 2 },
      { label: "完全自己手写公式计算和分析，坚决不用 AI", score: 3 }
    ]
  },
  {
    scene: "毕业设计",
    dimension: "write",
    text: "毕设的中期检查马上到了，导师要求交一份 5000 字的进展报告，你其实只做了一点点。",
    options: [
      { label: "把目前的一点进展喂给 AI，让它用学术黑话扩充成一整篇", score: 0 },
      { label: "自己列提纲，让 AI 按照提纲丰满每一段的内容", score: 1 },
      { label: "自己写完全文，让 AI 检查行文逻辑和专业词汇的准确性", score: 3 },
      { label: "让 AI 提供一份标准的进展报告模板，我往里填自己写的真实内容", score: 2 }
    ]
  },
  {
    scene: "保研推荐信",
    dimension: "write",
    text: "联系的导师让你自己先起草一封推荐信发给他，你不知从何下笔，觉得怎么夸自己都很尴尬。",
    options: [
      { label: "把自己的简历发给 AI，让它直接生成一封极度赞美的推荐信", score: 0 },
      { label: "自己写个草稿，让 AI 用导师的口吻进行润色和提升", score: 2 },
      { label: "让 AI 提供几个推荐信的范例，自己参考结构从头写", score: 3 },
      { label: "用 AI 把简历扩写成三段话，自己稍微改改连接词", score: 1 }
    ]
  },
  {
    scene: "算法竞赛",
    dimension: "code",
    text: "校内 ACM 新手赛，有一道题你有了思路但一直报 TLE（超时），离比赛结束还有 10 分钟。",
    options: [
      { label: "赶紧把代码发给 AI 让它帮忙优化时间复杂度，通过就行", score: 0 },
      { label: "自己查阅算法书或笔记，寻找优化的灵感", score: 3 },
      { label: "让 AI 提示可能导致超时的原因，自己去修改逻辑", score: 2 },
      { label: "让 AI 生成几个测试用例帮我找哪种情况超时，再想想办法", score: 1 }
    ]
  },
  {
    scene: "课设外包",
    dimension: "code",
    text: "数据库课设要求做一个带界面的管理系统，你负责前端，但你完全没学过 Vue。",
    options: [
      { label: "用 AI 一键生成前端代码，能跑起来给老师看就行", score: 0 },
      { label: "让 AI 帮我搭好框架和组件，自己往里面填业务逻辑", score: 1 },
      { label: "跟着 AI 的教程一步步写，遇到报错就让它解释，直到搞懂全貌", score: 3 },
      { label: "让 AI 写出核心逻辑的片段，自己整合进项目里", score: 2 }
    ]
  },
  {
    scene: "开源代码",
    dimension: "code",
    text: "你的项目中引入了一个开源库，但有个 API 怎么调都报错。官方文档全英文且很长。",
    options: [
      { label: "把报错贴给 AI，直接复制它给的修复代码", score: 1 },
      { label: "把官方文档链接发给 AI，让它总结这个 API 的正确用法", score: 2 },
      { label: "让 AI 解释报错原理，根据解释自己去官方文档找对应的配置", score: 3 },
      { label: "让 AI 直接写个平替函数把这个开源库替换掉", score: 0 }
    ]
  },
  {
    scene: "机考断网",
    dimension: "exam",
    text: "C语言机考时，监考老师坐在教室后面。你的电脑由于不知名原因没有断开外网。",
    options: [
      { label: "遇到实在想不起来的语法，用搜索引擎查一下官方文档", score: 1 },
      { label: "打开 AI，悄悄把记不住的函数库用法查一下，不查完整的题", score: 0 },
      { label: "默默关掉浏览器，完全凭记忆手敲代码", score: 2 },
      { label: "举手告诉老师电脑没断网，请求断网以示公平", score: 3 }
    ]
  },
  {
    scene: "开卷考试",
    dimension: "exam",
    text: "公选课是开卷考试，允许带电子设备，老师说「答案要体现个人思考」。你看到前排同学在疯狂复制 AI 的回答。",
    options: [
      { label: "我也用 AI 生成，然后挑几个词换成自己的话，显得有思考", score: 0 },
      { label: "让 AI 提供几个论点，我挑两个自己认同的展开论述", score: 2 },
      { label: "只用 AI 查具体年份和数据，观点完全自己写", score: 3 },
      { label: "先让 AI 写一版，我只借用它的金句和排比句装点门面", score: 1 }
    ]
  },
  {
    scene: "四六级翻译",
    dimension: "exam",
    text: "四级翻译练习，遇到「四大发明」你不会拼。你想趁没考试多积累点。",
    options: [
      { label: "让 AI 翻译整篇，我背它给的范文", score: 1 },
      { label: "自己查字典拼凑，让 AI 指出我翻译中的语法错误并解释", score: 3 },
      { label: "自己写完，让 AI 直接给出一个高分版本对照着看", score: 2 },
      { label: "完全依赖翻译软件得出答案，假装自己会了", score: 0 }
    ]
  },
  {
    scene: "创新创业",
    dimension: "disclose",
    text: "大创项目申报书，你们组的痛点分析是用 AI 润色的，看起来很像行业专家的手笔。",
    options: [
      { label: "坚决不说，要是评委觉得这不是学生能写出来的就麻烦了", score: 0 },
      { label: "在页脚小字注明「文档编排得到 AI 辅助」", score: 1 },
      { label: "在方法声明里说明「痛点分析部分的文字表达使用了 AI 润色」", score: 3 },
      { label: "不仅说明润色，还把 AI 给的初稿作为附录交上去", score: 2 }
    ]
  },
  {
    scene: "求职简历",
    dimension: "disclose",
    text: "秋招改简历，AI 帮你把干瘪的「负责收发问卷」包装成了「主导数据采集流程，提升效率」。",
    options: [
      { label: "直接用，面试官问起来再想办法圆", score: 0 },
      { label: "用这个描述，但自己提前想好怎么在面试时自圆其说", score: 1 },
      { label: "参考这套话术，但改回自己确实做过的工作内容和量级", score: 3 },
      { label: "在简历最后写一句「简历文字由 AI 优化过」", score: 2 }
    ]
  },
  {
    scene: "课程总结",
    dimension: "disclose",
    text: "选修课期末要求交一份学习心得。你在用 AI 梳理课堂笔记时，它顺手把心得也写好了，而且写得很真诚。",
    options: [
      { label: "直接交这份，反正选修课老师不会细看", score: 0 },
      { label: "提取其中符合我真实体验的部分，重新用自己的话写一遍", score: 3 },
      { label: "提交原版，在末尾附注「由 AI 辅助总结课堂笔记生成」", score: 2 },
      { label: "改掉里面太浮夸的词，当作自己写的交上去", score: 1 }
    ]
  }
];

// 画像档位：按 min 从高到低排列，取第一个 overall >= min 的档
const PERSONAS = [
  {
    min: 85,
    name: "清醒掌舵人",
    desc: "AI 是你手里的工具，不是你的影子写手。方向盘一直在你自己手上。"
  },
  {
    min: 65,
    name: "边界探索者",
    desc: "大方向稳，但有几个场景你在灰色地带试探——很多人和你一样，问题是灰色地带会悄悄变宽。"
  },
  {
    min: 40,
    name: "迷雾骑手",
    desc: "你以为的「辅助」，有几次已经替你完成了思考。雾里骑车不一定会摔，但你看不清前面的路。"
  },
  {
    min: 0,
    name: "影子乘客",
    desc: "AI 在替你走路，你的能力在悄悄坐到后排。这次测试不是审判——它是一面后视镜。"
  }
];
