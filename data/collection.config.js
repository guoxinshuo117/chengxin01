// 匿名数据收集配置
//
// ⚠️ 这个文件同时控制「数据往哪走」和「页面上怎么向学生承诺」。
// 页面文案由下面的 notices 驱动，不要在 HTML 里硬编码隐私说明——
// 否则一旦 enabled 改成 true，页面还在说「不会上传」，
// 对一个学术诚信主题的项目来说，这是最不能犯的错误。
//
// 上线到腾讯云 CloudBase 的步骤见 backend/cloudbase/README.md。

window.JIEXIAN_COLLECTION = {
  // CloudBase 云函数「HTTP 访问服务」的完整地址。
  // 形如 https://<环境ID>.service.tcloudbase.com/jiexian-collect
  // 只放这一个公开写入地址，永远不要把 SecretId/SecretKey 放进前端。
  endpoint: "",

  // 部署并实测通过后再改成 true。改成 true 的同时，
  // 页面上的隐私说明会自动切换到 notices.collecting。
  enabled: false,

  minVisitMs: 2500,
  maxFeedbackLength: 600,
  maxPledgeLength: 120,
  schemaVersion: "student-open-v1",
  allowedTypes: ["quiz_result", "pledge", "feedback", "game_event", "content_flag"],

  // 队列里最多堆积多少条未上传记录（超出丢弃最旧的）
  queueLimit: 50,

  notices: {
    // enabled 为 false 或 endpoint 为空时使用
    local: {
      feedbackIntro: "告诉我们：哪些 AI 使用场景最让你拿不准？当前版本会把反馈暂存在你自己的浏览器里，不会上传到任何服务器。",
      feedbackConsent: "我知道当前版本不会上传反馈；若之后启用集中收集，页面会明确说明用途和保存位置。",
      quizIntro: "自测结果只用于自我校准。当前版本不会上传任何数据。",
      quizConsent: "我知道当前版本不会上传自测结果。",
      pledgeIntro: "写下一句你自己认的边界。当前版本只保存在你这台设备的浏览器里，换个设备或清了缓存就没了，别人也看不到。",
      pledgeConsent: "我知道这句寄语只会存在我自己的浏览器里，不会上传，也不会被别人看到。",
      statusOk: "已保存在本机浏览器，当前版本不会上传。"
    },

    // enabled 为 true 且 endpoint 已填时使用
    collecting: {
      feedbackIntro: "告诉我们：哪些 AI 使用场景最让你拿不准？反馈会以匿名形式提交，用于改进本项目内容和结项分析。不收集姓名、学号和 IP。",
      feedbackConsent: "我同意以匿名形式提交这条反馈，用于本项目的内容改进与结项分析。除非我自愿填写联系方式，否则不会留下任何可识别身份的信息。",
      quizIntro: "自测结果首先用于你的自我校准。提交时只上传题号和分值，不上传你选了哪句话，也不收集姓名、学号和 IP。",
      quizConsent: "我同意匿名提交本次自测的题号与分值，用于统计分析。",
      // 注意：寄语墙目前只渲染本机 localStorage + 内置示例，提交的寄语不会出现在
      // 任何人的墙上。文案必须如实说明这一点——夸大成「会被展示」是对学生的误导。
      // 如果将来做了公开展示（需要人工审核流程），记得同步改这两句。
      pledgeIntro: "写下一句你自己认的边界。它会以匿名形式提交，用于本项目的内容分析；页面上的寄语墙只显示你自己写的和几条示例，不会公开展示别人的投稿。",
      pledgeConsent: "我同意以匿名形式提交这句寄语，用于本项目的内容分析。我知道它目前不会被公开展示。",
      statusOk: "已匿名提交，谢谢你。"
    }
  }
};
