const chineseTranslations = {
  common: {
    welcome: "欢迎",
    login: "登录",
    signup: "注册",
    logout: "退出登录",
    username: "用户名",
    password: "密码",
    email: "邮箱",
    confirm: "确认",
    cancel: "取消",
    save: "保存",
    delete: "删除",
    edit: "编辑",
    submit: "提交"
  },
  signup: {
    signup_title: "注册 Math++",
    subtitle: "九章为舟，算法作桨",
    confirm_password: "确认密码",
    phone_number: "手机号",
    terms: "我同意服务条款",
    return_login: "返回登录",
    signup_success: "注册成功！",
    signup_failed: "注册失败，请重试！",
    please_fill: "请正确填写所有字段",
    enter_username: "请输入用户名",
    enter_password: "请输入密码",
    confirm_password_text: "请确认密码",
    enter_email: "请输入邮箱",
    enter_code: "请输入验证码",
    get_code: "获取验证码",
    resend_in: "{seconds} 秒后重新获取",
    agreement: "我已阅读并同意",
    user_agreement: "用户协议",
    agree_required: "请阅读并同意用户协议",
    password_mismatch: "两次输入的密码不一致!",
    invalid_email: "请输入有效的邮箱地址!",
    username_exists: "用户名已存在",
    invalid_input: "输入数据无效",
    network_error: "网络错误，请重试",
    unexpected_error: "发生意外错误",
    password_strength: {
      strong: "强",
      medium: "中",
      weak: "弱"
    },
    password_too_short: "密码长度至少为8个字符",
    password_case_required: "密码必须包含大小写字母",
    password_number_required: "密码必须包含数字"
  },
  menu: {
    formulas: "公式",
    problems: "练习题",
    onlineExam: "在线考试",
    competitions: "竞赛介绍",
    summary: "概要",
    geometry: "几何",
    algebra: "代数",
    numbers: "数论",
    countingAndProbability: "计数与概率",
    problemSolving: "Problem solving",
    pastPapers: "往年试题"
  },
  profile: {
    userProfile: "个人信息",
    logout: "退出登录"
  },
  login: {
    title: "Math++",
    subtitle: "九章为舟，算法作桨",
    accountLogin: "账号密码登录",
    phoneLogin: "手机号登录",
    enterUsername: "请输入用户名",
    enterPassword: "请输入密码",
    enterPhone: "请输入手机号",
    enterCode: "请输入验证码",
    rememberMe: "自动登录",
    forgotPassword: "忘记密码",
    getCode: "获取验证码",
    resendCode: "{seconds} 秒后重新获取",
    otherLogin: "其他登录方式",
    register: "注册",
    login: "登录",
    phoneError: "手机号格式错误",
    competitions: "竞赛介绍",
    invalidToken: "登录失败: 无效的令牌",
    invalidCredentials: "用户名或密码错误",
    serverError: "登录服务不可用",
    verificationCodeSent: "验证码已发送: 1234"
  },
  exam: {
    title: "数学能力认证考试",
    description: "考试说明",
    instructions: {
      fullscreen: "考试将自动进入全屏模式",
      fullscreenDesc: "为保证考试的公平性，开始考试后将自动进入全屏模式。如需退出全屏，系统会提示确认。",
      totalQuestions: "本次考试共25题，考试时间75分钟",
      scoring: "每题5分，满分125分",
      timeLimit: "请在规定时间内完成所有题目",
      autoSubmit: "时间结束后系统将自动提交"
    },
    start: "开始考试",
    loading: "正在加载考试题目...",
    loadError: "无法加载考试题目，请稍后再试",
    reload: "重新加载",
    question: "第 {num} 题（5 分）",
    answered: "已作答",
    unanswered: "未作答",
    navigation: "题目导航",
    completed: "已答 {answered}/{total}",
    examInfo: "考试信息",
    timeRemaining: "剩余时间",
    progress: "答题进度",
    duration: "考试时长",
    submit: "交卷",
    continue: "继续答题",
    next: "下一题",
    prev: "上一题",
    confirmSubmit: {
      title: "确认提交",
      content: "您即将提交试卷，提交后将无法修改答案。确定要提交吗？",
      ok: "确认提交",
      cancel: "继续答题"
    },
    confirmExit: {
      title: "确认退出全屏模式",
      content: "考试尚未结束，退出全屏模式可能会被视为违规行为。确定要继续吗？",
      ok: "确认退出",
      cancel: "继续考试",
      warning: "警告",
      description: "考试尚未结束，退出全屏模式可能会被视为违规行为。"
    },
    navigationDrawer: "题目导航",
    infoDrawer: "考试信息"
  },
  problems: {
    number: "编号",
    question: "题目",
    difficulty: "难度",
    actions: "操作",
    filter: {
      solved: "已解决",
      unsolved: "未解决"
    },
    status: {
      solved: "已解",
      unsolved: "未解"
    },
    close: "关闭",
    submit: "提交",
    correct: "正确",
    incorrect: "错误"
  }
}

export default chineseTranslations;
