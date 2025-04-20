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
  aiModel: 'AI模型版本'
};

// Import knowledge points translations
import { knowledgePoints } from './translations/knowledge_points_zh';
// Import knowledge points content translations
import knowledgePointsContent from './translations/knowledge_points_content_zh';

export default {
  exams: examsTranslation,
  knowledgePoints: knowledgePoints,
  knowledgePointsContent: knowledgePointsContent
};