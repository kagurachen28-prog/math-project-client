const examsTranslation = {
  officialExams: '官方考试',
  mockExams: '模拟考试',
  aiGeneratedExams: 'AI生成考试',
  title: '标题',
  competition: '竞赛',
  year: '年份',
  questionCount: '题目数量',
  duration: '时长',
  minutes: '分钟',
  paperType: '试卷类型',
  actions: '操作',
  creator: '创建者',
  visibility: '可见性',
  public: '公开',
  private: '私有',
  model: 'AI模型',
  createOfficial: '创建官方考试',
  createMock: '创建模拟考试',
  createAI: '创建AI考试',
  createExam: '创建考试',
  editExam: '编辑考试',
  description: '描述',
  selectCompetition: '选择竞赛',
  aiPrompt: 'AI提示词',
  aiModel: 'AI模型版本',
  print: '打印',
  printExam: '打印试卷',
  printError: '加载试卷打印数据失败'
};

// Common UI elements translations
const commonTranslation = {
  close: '关闭',
  save: '保存',
  cancel: '取消',
  confirm: '确定',
  delete: '删除',
  edit: '编辑',
  view: '查看',
  add: '添加',
  refresh: '刷新',
  search: '搜索',
  selectAll: '全选',
  selectNone: '全不选',
  loading: '加载中...',
  noData: '暂无数据',
  success: '成功',
  error: '错误',
  warning: '警告',
  info: '信息'
};

// Debug menu translations
const debugTranslation = {
  debug: '调试',
  latexRendering: 'LaTeX 公式渲染',
  cards: '卡片组件',
  cache: {
    cacheManagement: '缓存管理',
    clearSpecificCache: '选择性清除缓存',
    clearAllCache: '清除所有缓存',
    clearAllConfirmation: '确定要清除所有缓存数据吗？这将会使应用重新加载所有数据。',
    allCacheCleared: '所有缓存已清除',
    selectedCacheCleared: '已清除选中的{{count}}种缓存',
    pleaseSelectCache: '请选择要清除的缓存类型',
    clearSelectedCache: '清除选中缓存',
    clearSelectedCacheCount: '清除选中的缓存 ({{count}})',
    currentCacheStatus: '当前缓存状态',
    instructions: '缓存管理说明',
    instructionsDesc: '缓存可以提高应用性能，减少网络请求。当你遇到数据不一致或需要强制刷新数据时，可以清除缓存。',
    selectCacheToClear: '选择要清除的缓存',
    problemsCache: '问题缓存',
    problemsCacheDesc: '包括各类题目数据和分类信息',
    knowledgeCache: '知识点缓存',
    knowledgeCacheDesc: '包括公式、定理等知识点数据',
    competitionsCache: '竞赛缓存',
    competitionsCacheDesc: '包括竞赛列表和详情信息',
    formulaListsCache: '公式列表缓存',
    formulaListsCacheDesc: '按类别存储的公式列表',
    cached: '已缓存',
    notCached: '未缓存',
    problemsCachedCount: '问题缓存数量',
    competitionsCachedCount: '竞赛缓存数量',
    formulaListsCachedCount: '公式列表缓存数量'
  }
};

// Error messages translations
const errorsTranslation = {
  rateLimit: {
    title: '休息一下',
    tooManyRequests: '请求次数过多',
    message: '系统检测到短时间内请求过于频繁，请稍作休息后再试。',
    waiting: '等待中...',
    refresh: '刷新页面',
    suggestion: '您可以趁这个时间休息一下眼睛，或者喝杯水~'
  }
};

// Import knowledge points translations
import { knowledgePoints } from './translations/knowledge_points_zh';
// Import knowledge points content translations
import knowledgePointsContent from './translations/knowledge_points_content_zh';

export default {
  exams: examsTranslation,
  knowledgePoints: knowledgePoints,
  knowledgePointsContent: knowledgePointsContent,
  common: commonTranslation,
  debug: debugTranslation,
  errors: errorsTranslation
};