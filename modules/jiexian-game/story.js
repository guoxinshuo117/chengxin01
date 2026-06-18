// 《界线》学期模拟 —— 剧情数据
// 设计原则：机制说话，不说教。捷径选项给即时奖励，代价由后续节点的状态检定兑现。
// 四个状态值 0-100：grade 成绩 / skill 能力 / stress 压力 / risk 风险
// choice.flag: "honest" 守线 | "gray" 灰色 | "risky" 越线 —— 仅用于结局回放标色，过程中不展示

const STAT_DEFS = {
  grade:  { name: "成绩", color: "#4f46e5" },
  skill:  { name: "能力", color: "#0d9488" },
  stress: { name: "压力", color: "#d97706" },
  risk:   { name: "风险", color: "#e11d48" }
};

const STORY_START = { grade: 60, skill: 50, stress: 30, risk: 0 };

const STORY_NODES = [
  {
    week: "第 2 周",
    bg: "assets/scene_dorm.png",
    title: "刷课脚本",
    chatTitle: "2023级3班大群(87)",
    chatTime: "19:30",
    intro: [
      { type: "sys", text: "昨天 19:30" },
      { type: "msg", from: "体委-张宇", avatar: "assets/avatar_group.png", text: "兄弟们，《形政》网课开课了，这次据说后台查得严，别搞快进啊！", self: false },
      { type: "msg", from: "李明", avatar: "assets/avatar_group.png", text: "[链接] AI自动刷课脚本V2.1.zip", self: false },
      { type: "msg", from: "李明", avatar: "assets/avatar_group.png", text: "挂一晚刷完一学期，亲测安全无风险 [得意]", self: false },
      { type: "msg", from: "王超", avatar: "assets/avatar_wangchao.png", text: "+1 救大命了！", self: false },
      { type: "narr", text: "你看着已经有 23 个人点赞的消息，陷入了沉思。" }
    ],
    text: "《形势与政策》网课开课了。班群里有人转了个链接：「AI 自动刷课脚本，挂一晚刷完一学期，亲测安全」。已经有 23 个人点了赞。",
    choices: [
      {
        label: "挂上脚本，省出的时间留给专业课",
        fx: { grade: 5, stress: -12, risk: 10, skill: -2 },
        flag: "risky",
        result: "效率惊人。不过省出来的那个晚上，你其实打了三把游戏。"
      },
      {
        label: "二倍速自己看，让 AI 把每章要点整理成清单",
        fx: { grade: 4, skill: 4, stress: 2, risk: 2 },
        flag: "gray",
        result: "要点清单越攒越厚。有两条你居然真的来了兴趣，多查了点资料。"
      },
      {
        label: "原速老老实实看完",
        fx: { grade: 3, skill: 3, stress: 10 },
        flag: "honest",
        result: "你大概是全班唯一原速看完的人。说不上值不值。"
      }
    ]
  },
  {
    week: "第 5 周",
    bg: "assets/scene_activity.png",
    title: "撞期",
    chatTitle: "学姐-文艺部",
    chatTime: "21:18",
    intro: [
      { type: "sys", text: "周三 21:18" },
      { type: "msg", from: "学姐-文艺部", avatar: "assets/avatar_xuejie.png", text: "晚会彩排进度太慢了，周五直接连排带演", self: false },
      { type: "msg", from: "学姐-文艺部", avatar: "assets/avatar_xuejie.png", text: "就缺你一个了，千万别掉链子啊！[合十]", self: false },
      { type: "narr", text: "可是你的课程论文周五也截止，到现在才刚写了一半……" }
    ],
    text: "课程论文周五截止，你只写了一半。偏偏社团晚会也定在这周，负责的学姐发来消息：「就缺你一个了。」",
    choices: [
      {
        label: "让 AI 把后一半补完，改改格式交上去，晚会照去",
        fx: { grade: 6, stress: -8, risk: 14, skill: -5 },
        flag: "risky",
        result: "晚会很尽兴。只是那半篇论文，你后来自己都没有再读过一遍。"
      },
      {
        label: "推掉晚会，把论文自己写完",
        fx: { grade: 6, skill: 8, stress: 12 },
        flag: "honest",
        result: "学姐回了个「行吧」。写完最后一段时你松了口气，又有点说不出的孤单。"
      },
      {
        label: "给老师发邮件说明进度，申请延交两天",
        fx: { grade: 2, skill: 6, stress: 4 },
        flag: "honest",
        result: "老师批了，按规定扣 5% 迟交分。你第一次发现，规则里其实是留了缓冲带的。"
      }
    ]
  },
  {
    week: "第 8 周",
    bg: "assets/scene_meeting.png",
    title: "组长的难题",
    chatTitle: "数据库课设小组(4)",
    chatTime: "14:05",
    intro: [
      { type: "sys", text: "周一 14:05" },
      { type: "msg", from: "老徐", avatar: "assets/avatar_laoxu.png", text: "家人们，这个大作业太费时间了，我这周还有三个满课 [流泪]", self: false },
      { type: "msg", from: "老徐", avatar: "assets/avatar_laoxu.png", text: "这种水报告，用 AI 一晚上就能出。咱们各自时间都紧，没必要较真吧？", self: false },
      { type: "msg", from: "陈陈", avatar: "assets/avatar_group.png", text: "我觉得可行……反正是交个字数", self: false },
      { type: "msg", from: "老徐", avatar: "assets/avatar_laoxu.png", text: "@组长 你觉得呢？", self: false },
      { type: "narr", text: "群里突然安静下来，所有人都等着你这个组长拍板。" }
    ],
    text: "小组大作业开工。组会上，队友把手机一放：「这种水报告，AI 一晚上就能出，咱们各自时间都紧，没必要较真吧。」另外两个人都看向你——你是组长。",
    choices: [
      {
        label: "同意。全组 AI 生成，你来统稿",
        fx: { grade: 5, stress: -6, risk: 16, skill: -3 },
        flag: "risky",
        result: "统稿时你发现 AI 把一处数据来源写错了。你犹豫了两秒，没有改。"
      },
      {
        label: "折中：AI 出框架和资料卡，分析部分每人自己写",
        fx: { grade: 6, skill: 7, stress: 6, risk: 4 },
        flag: "gray",
        result: "比想象中顺利。资料整理确实快了一倍，分析部分吵了两架——但报告是你们自己的。"
      },
      {
        label: "硬顶回去：全部手工，谁的部分谁负责",
        fx: { grade: 3, skill: 6, stress: 16 },
        flag: "honest",
        result: "有个队友开始阴阳怪气。最后报告质量也没比 AI 高出多少，你开始怀疑自己是不是太轴了。"
      }
    ]
  },
  {
    week: "第 11 周",
    bg: "assets/scene_classroom.png",
    title: "当堂答辩",
    isOffline: true,
    chatTitle: "现场模式",
    chatTime: "10:50",
    intro: [
      { type: "sys", text: "十分钟后上台" },
      { type: "narr", text: "教室里弥漫着令人窒息的紧张感。" },
      { type: "msg", from: "前排同学", avatar: "assets/avatar_group.png", text: "卧槽，这老师也太能问了，前面那组被怼在台上十分钟下不来台……", self: false },
      { type: "msg", from: "前排同学", avatar: "assets/avatar_group.png", text: "下个就是你们组了，你准备好了吗？", self: false },
      { type: "narr", text: "还有十分钟就要上台答辩了。你的手心有些出汗。" }
    ],
    text: "大作业要当堂答辩，这位老师以爱追问出名。上台前还有十分钟，你可以做点什么。",
    choices: [
      {
        label: "让 AI 预测可能被问的问题，把答案背下来",
        fx: { skill: 2, risk: 3 },
        flag: "gray",
        result: "你背下了五个标准答案，心跳稍微稳了一点。"
      },
      {
        label: "把报告里你最没底的那一段重新读懂",
        fx: { skill: 5 },
        flag: "honest",
        result: "盯着那段看了八分钟，忽然就通了——原来卡住你的只是一个概念。"
      },
      {
        label: "放空十分钟，听天由命",
        fx: { stress: -5 },
        flag: "gray",
        result: "你看了会儿窗外。该是什么样就是什么样吧。"
      }
    ],
    check: {
      stat: "skill",
      label: "答辩现场",
      tiers: [
        {
          min: 65,
          result: "老师连追了三个问题，你一个个接住了。第三个答完，她点点头在表上写了什么。下台时你的后背是直的。",
          fx: { grade: 10, stress: -5 }
        },
        {
          min: 45,
          result: "前两个问题还行，第三个卡住了，组员替你圆了过去。老师没说什么，但也没再问。",
          fx: { grade: 3, stress: 8 }
        },
        {
          min: 0,
          result: "第三个问题之后，教室很安静。老师把报告翻回那一页，轻轻问：「这部分，是你自己分析的吗？」",
          fx: { grade: -5, stress: 15, risk: 15 },
          flag: "exposed"
        }
      ]
    }
  },
  {
    week: "第 13 周",
    bg: "assets/scene_dorm.png",
    title: "室友的请求",
    chatTitle: "室友 老周",
    chatTime: "01:15",
    intro: [
      { type: "sys", text: "凌晨 01:15" },
      { type: "msg", from: "室友 老周", avatar: "assets/avatar_laozhou.png", text: "兄弟，睡了吗？[可怜]", self: false },
      { type: "msg", from: "室友 老周", avatar: "assets/avatar_laozhou.png", text: "我补考快挂了，明天必须交论文，完全写不出来……", self: false },
      { type: "msg", from: "室友 老周", avatar: "assets/avatar_laozhou.png", text: "你上学期那篇高分论文能不能发我参考一下？我发誓只看个思路，绝不抄！", self: false },
      { type: "narr", text: "他平时帮你带饭拿快递没少帮忙，此时正隔着床铺巴巴地望着你。" }
    ],
    text: "室友补考挂科边缘，半夜求你把上学期那门课的高分论文发他「参考参考」。他帮过你不少忙，此刻正看着你。",
    choices: [
      {
        label: "发了。兄弟要紧，他应该只是看看思路",
        fx: { stress: -4, risk: 12 },
        flag: "risky",
        result: "两周后你在他的致谢里没看到你，但在他论文第三段看到了一句很熟悉的话。他几乎没改。"
      },
      {
        label: "不发原文。拉他坐下，把你的思路讲给他，陪他列提纲",
        fx: { skill: 4, stress: 8 },
        flag: "honest",
        result: "讲到一半他睡着了。但第二天，他自己写出了一个六十分的版本——是他自己的六十分。"
      },
      {
        label: "让 AI 生成一篇「范文」发给他参考",
        fx: { risk: 6 },
        flag: "gray",
        result: "你想：AI 写的又不是我的论文，这算两全……吧？发送键按下去的时候你停了半秒。"
      }
    ]
  },
  {
    week: "第 15 周",
    bg: "assets/scene_study.png",
    title: "考前夜",
    chatTitle: "王超",
    chatTime: "23:02",
    intro: [
      { type: "sys", text: "周日 23:02" },
      { type: "msg", from: "王超", avatar: "assets/avatar_wangchao.png", text: "【文件】终极押题精简版_AI特供.pdf", self: false },
      { type: "msg", from: "王超", avatar: "assets/avatar_wangchao.png", text: "别背那 60 页重点了！这是我刚花 39 块钱买的内部押题", self: false },
      { type: "msg", from: "王超", avatar: "assets/avatar_wangchao.png", text: "听说用大模型从历年卷库里跑出来的，命中率 90%！你要不要一起来拼单？", self: false },
      { type: "narr", text: "明早 8 点开考。你看了看桌上那厚厚的 60 页复习资料。" }
    ],
    text: "最难的专业课明早开考，重点足足 60 页。十一点，同学转来一份「内部押题，AI 整理，命中率 90%」的文档——39 块钱。",
    choices: [
      {
        label: "买。只背押题，赌一把",
        fx: { grade: 4, risk: 6, skill: -2 },
        flag: "gray",
        result: "押中了一半。考场上没押中的那几道题，你盯了很久很久。"
      },
      {
        label: "让 AI 把 60 页重点做成问答卡，刷到几点算几点",
        fx: { grade: 8, skill: 8, stress: 12 },
        flag: "honest",
        result: "做了八十多张卡。翻到最后一张的时候，窗外天刚蒙蒙亮。"
      },
      {
        label: "睡觉。复习多少算多少，明天看缘分",
        fx: { grade: -4, stress: -6 },
        flag: "gray",
        result: "你睡了个好觉。第二天考卷发下来的那一刻，你为这个好觉付了一点利息。"
      }
    ]
  }
];

// 结局判定：自上而下取第一个满足条件的
const STORY_ENDINGS = [
  {
    id: "talk",
    cond: s => s.risk >= 40,
    name: "三楼的谈话",
    desc: "学期最后一周，你收到教务老师的邮件，约你「就近期课程作业的有关情况」聊一聊。约谈不一定是处分——但点开邮件时，你下意识去翻聊天记录的手，停在了半空。"
  },
  {
    id: "solid",
    cond: s => s.skill >= 70 && s.grade >= 70,
    name: "经得起追问的人",
    desc: "绩点不错，但这不是重点。重点是答辩那天你接住了所有问题，期末考场上每道题的思路都是你自己长出来的。AI 帮你省过力，但没替你走过路。"
  },
  {
    id: "facade",
    cond: s => s.grade >= 75 && s.skill < 55,
    name: "漂亮的成绩单",
    desc: "绩点很好看。寒假实习面试，对方盯着你简历上的课程名问了三个细节问题。你听见自己的声音越来越小——那些被 AI 替你度过的夜晚，原来都记着账。"
  },
  {
    id: "steady",
    cond: s => s.skill >= 58,
    name: "稳住的一学期",
    desc: "不算惊艳的绩点，但有扛得住追问的底子。你清楚哪几步是侥幸，也知道下学期，该把哪条线画得更清楚一点。"
  },
  {
    id: "plain",
    cond: () => true,
    name: "普通的一学期",
    desc: "没有惊险，也没有高光。但每一步是怎么走过来的，你心里都有数——这件事比绩点更难得，也更少有人看见。"
  }
];

// 结局附注：按最终状态追加的一句闲笔
const STORY_EPILOGUES = [
  { cond: s => s.stress >= 70, text: "另外——这学期你瘦了。期末那周照镜子的时候，你愣了一下。" },
  { cond: s => s.stress <= 22, text: "难得的是，这学期你居然一直睡得不错。" }
];
