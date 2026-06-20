// 《界线》世界配置 —— 校园地图、场景与任务系统
// 地图坐标为相对地图舞台（16:9）的百分比；场景内坐标为相对全屏的百分比
// 替换 AI 美术时：地图插画换 index.html 的 SVG，场景图填 SCENES[*].bg，立绘填热点 sprite

// ———— 场景定义 ————
// bg 缺失时自动用 tint 渐变兜底（灰盒模式）；props 是场景里的彩蛋热点
const SCENES = {
  dorm: {
    name: "宿舍楼",
    bg: "assets/scene_dorm.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 18, y: 58, label: "室友的床帘", text: "床帘拉着，里面传出手游的音效。他这学期好像还没去过几次早八。" },
      { x: 78, y: 40, label: "桌角的便利贴", text: "上学期期末写的：「下学期一定早点开始复习」。墨迹有点淡了。" }
    ]
  },
  activity: {
    name: "大学生活动中心",
    bg: "assets/scene_activity.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 24, y: 44, label: "彩排日程表", text: "白板上的彩排日程改了四版，最新一版用红笔写着：周五 · 连排带演。" }
    ]
  },
  meeting: {
    name: "实验楼 · 会议室",
    bg: "assets/scene_meeting.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 30, y: 38, label: "投影幕布", text: "幕布上还留着上一组的标题页：《基于深度学习的……》，后半句被关机键吞掉了。" }
    ]
  },
  classroom: {
    name: "第一教学楼 · 教室",
    bg: "assets/scene_classroom.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 78, y: 68, label: "前排的笔记", text: "有人留下半页笔记，最后一行字迹潦草：「老师爱问为什么，背结论没用」。" }
    ]
  },
  study: {
    name: "自习室",
    bg: "assets/scene_study.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 26, y: 56, label: "邻座的咖啡", text: "双倍浓缩的空杯。杯壁上的便签写着：「最后一页了」。" }
    ]
  },
  library: {
    name: "图书馆",
    bg: "assets/scene_library.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 74, y: 48, label: "还书箱", text: "最上面是一本《学术写作规范》。借阅卡上只有两个名字，日期隔了三年。" }
    ]
  },
  writing: {
    name: "人文楼 · 写作中心",
    bg: "assets/scene_writing.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 70, y: 38, label: "墙上的海报", text: "「你的观点值得被听见——写作中心帮你把它说清楚，而不是替你说。」" }
    ]
  },
  lab: {
    name: "信息楼 · 机房",
    bg: "assets/scene_lab.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 28, y: 42, label: "值班记录本", text: "值班记录的备注栏里有人写：「修电脑可以，代写作业不行 :)」" }
    ]
  },
  exam: {
    name: "第二教学楼 · 考场",
    bg: "assets/scene_exam.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 24, y: 40, label: "考场规则", text: "第七条是新贴上去的，胶带还很新：「未经允许使用智能工具，按作弊处理。」" }
    ]
  },
  board: {
    name: "行政楼 · 公告栏",
    bg: "assets/scene_board.png",
    tint: ["#bfe9f2", "#e7f6d8"],
    props: [
      { x: 72, y: 44, label: "一张通报", text: "角落里贴着一份处理通报，姓名打了码。围观的人不多，停下的人都看得很久。" }
    ]
  }
};

// ———— 主线任务 ————
// loc = 地图坐标；scene = 进入的场景；npc = 场景里触发本周事件的热点（kind: char 人物 / prop 物件）
const MAIN_QUESTS = [
  {
    node: 0, loc: { x: 17, y: 36 }, place: "宿舍楼", scene: "dorm",
    npc: { kind: "prop", name: "亮起的手机", x: 56, y: 62, hint: "班群 · 99+ 条新消息" }
  },
  {
    node: 1, loc: { x: 38, y: 42 }, place: "大学生活动中心", scene: "activity",
    npc: { kind: "char", name: "学姐", x: 52, y: 82, hint: "文艺部 · 在等你回复", sprite: "assets/avatar_xuejie.png", scale: 0.9 }
  },
  {
    node: 2, loc: { x: 73, y: 55 }, place: "实验楼 · 会议室", scene: "meeting",
    npc: { kind: "char", name: "老徐", x: 67, y: 81, hint: "组员 · 提了个建议", sprite: "assets/avatar_laoxu.png", scale: 0.88 }
  },
  {
    node: 3, loc: { x: 69, y: 22 }, place: "第一教学楼", scene: "classroom",
    npc: { kind: "char", name: "教授", x: 67, y: 79, hint: "答辩 · 十分钟后", sprite: "assets/avatar_jiaoshou.png", scale: 0.8 }
  },
  {
    node: 4, loc: { x: 18, y: 45 }, place: "宿舍楼 · 日间", scene: "dorm", night: false,
    npc: { kind: "char", name: "老周", x: 73, y: 83, hint: "室友 · 桌边在等", sprite: "assets/avatar_laozhou.png", scale: 0.86 }
  },
  {
    node: 5, loc: { x: 50, y: 70 }, place: "自习室", scene: "study",
    npc: { kind: "char", name: "王超", x: 66, y: 82, hint: "隔壁桌 · 神秘兮兮", sprite: "assets/avatar_wangchao.png", scale: 0.86 }
  }
];

// ———— 支线调查 ————
// npc 常驻场景；line = 对话开场白（答题前的引子）
const SIDE_QUESTS = [
  {
    dim: "learn", loc: { x: 69, y: 26 }, place: "图书馆", scene: "library",
    title: "读过，还是路过", pick: 3,
    npc: { name: "阅览区学长", x: 33, y: 84, sprite: "assets/avatar_xuezhang.png", scale: 0.86, line: "嘿，同学。我在帮写作中心做个小调研——几个真实场景，你会怎么选？" }
  },
  {
    dim: "write", loc: { x: 37, y: 38 }, place: "人文楼 · 写作中心", scene: "writing",
    title: "谁的句子", pick: 3,
    npc: { name: "写作中心助教", x: 62, y: 83, sprite: "assets/avatar_zhujiao.png", scale: 0.86, line: "来得正好。中心最近在收集大家用 AI 写作的边界感——三个场景，凭直觉选。" }
  },
  {
    dim: "code", loc: { x: 76, y: 57 }, place: "信息楼 · 机房", scene: "lab",
    title: "能跑就行？", pick: 3,
    npc: { name: "机房值班同学", x: 55, y: 83, sprite: "assets/avatar_zhiban.png", scale: 0.86, line: "等编译的工夫，做个小测？都是咱们写代码真会遇到的事。" }
  },
  {
    dim: "exam", loc: { x: 51, y: 76 }, place: "第二教学楼 · 考场", scene: "exam",
    title: "考场的边界", pick: 3,
    npc: { name: "监考老师", x: 76, y: 78, sprite: "assets/avatar_jiankao.png", scale: 0.84, line: "离开考还有一会儿。我这有几道「考场边界」的情景题，你不妨想想。" }
  },
  {
    dim: "disclose", loc: { x: 87, y: 44 }, place: "行政楼 · 公告栏", scene: "board",
    title: "署名之前", pick: 3,
    npc: { name: "公告栏前的同学", x: 34, y: 84, sprite: "assets/avatar_tongxue.png", scale: 0.86, line: "你也在看这个通报？……问你几个问题吧，匿名的，就当聊天。" }
  }
];

const ARCHIVE_SPOT = { loc: { x: 89, y: 48 }, place: "档案馆" };

// 「你」在地图上的初始位置（校园南门）
const PLAYER_START = { x: 41, y: 90 };

// 结局图鉴：未解锁时显示的暗示文案（不剧透判定条件的具体数值）
const ENDING_HINTS = {
  talk:   "当风险越过某条看不见的线……",
  solid:  "成绩与能力都立得住的学期",
  facade: "好看的绩点，空心的底子",
  steady: "不惊艳，但扛得住追问",
  plain:  "平平淡淡走完的一学期"
};


