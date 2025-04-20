const examsTranslation = {
  officialExams: 'Official Exams',
  mockExams: 'Mock Exams',
  aiGeneratedExams: 'AI-Generated Exams',
  title: 'Title',
  competition: 'Competition',
  year: 'Year',
  questionCount: 'Questions',
  duration: 'Duration',
  minutes: 'min',
  paperType: 'Paper Type',
  actions: 'Actions',
  creator: 'Creator',
  visibility: 'Visibility',
  public: 'Public',
  private: 'Private',
  model: 'AI Model',
  createOfficial: 'Create Official Exam',
  createMock: 'Create Mock Exam',
  createAI: 'Create AI Exam',
  createExam: 'Create Exam',
  editExam: 'Edit Exam',
  description: 'Description',
  selectCompetition: 'Select Competition',
  aiPrompt: 'AI Prompt',
  aiModel: 'AI Model Version'
};

// Import knowledge points translations
import { knowledgePoints } from './translations/knowledge_points_en';
// Import knowledge points content translations
import knowledgePointsContent from './translations/knowledge_points_content_en';

export default {
  exams: examsTranslation,
  knowledgePoints: knowledgePoints,
  knowledgePointsContent: knowledgePointsContent
};