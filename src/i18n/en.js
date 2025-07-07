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
  aiModel: 'AI Model Version',
  print: 'Print',
  printExam: 'Print Exam',
  printError: 'Failed to load exam print data'
};

// Common UI elements translations
const commonTranslation = {
  close: 'Close',
  save: 'Save',
  cancel: 'Cancel',
  confirm: 'Confirm',
  delete: 'Delete',
  edit: 'Edit',
  view: 'View',
  add: 'Add',
  refresh: 'Refresh',
  search: 'Search',
  selectAll: 'Select All',
  selectNone: 'Select None',
  loading: 'Loading...',
  noData: 'No Data',
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Information'
};

// Debug menu translations
const debugTranslation = {
  debug: 'Debug',
  latexRendering: 'LaTeX Rendering',
  cards: 'Cards',
  cache: {
    cacheManagement: 'Cache Management',
    clearSpecificCache: 'Clear Specific Cache',
    clearAllCache: 'Clear All Cache',
    clearAllConfirmation: 'Are you sure you want to clear all cached data? This will cause the app to reload all data.',
    allCacheCleared: 'All cache cleared',
    selectedCacheCleared: '{{count}} selected cache types cleared',
    pleaseSelectCache: 'Please select cache types to clear',
    clearSelectedCache: 'Clear Selected Cache',
    clearSelectedCacheCount: 'Clear Selected Cache ({{count}})',
    currentCacheStatus: 'Current Cache Status',
    instructions: 'Cache Management Instructions',
    instructionsDesc: 'Cache improves application performance and reduces network requests. You can clear cache when experiencing data inconsistencies or when you need to force data refresh.',
    selectCacheToClear: 'Select Cache To Clear',
    problemsCache: 'Problems Cache',
    problemsCacheDesc: 'Includes problem data and categories',
    knowledgeCache: 'Knowledge Points Cache',
    knowledgeCacheDesc: 'Includes formulas, theorems and knowledge data',
    competitionsCache: 'Competitions Cache',
    competitionsCacheDesc: 'Includes competition list and details',
    formulaListsCache: 'Formula Lists Cache',
    formulaListsCacheDesc: 'Formula lists organized by category',
    cached: 'Cached',
    notCached: 'Not Cached',
    problemsCachedCount: 'Problems Cached',
    competitionsCachedCount: 'Competitions Cached',
    formulaListsCachedCount: 'Formula Lists Cached'
  }
};

// Error messages translations
const errorsTranslation = {
  rateLimit: {
    title: 'Take a Break',
    tooManyRequests: 'Too Many Requests',
    message: 'The system has detected too many requests in a short period. Please take a short break before trying again.',
    waiting: 'Waiting...',
    refresh: 'Refresh Page',
    suggestion: 'You can use this time to rest your eyes or grab a drink!'
  }
};

// Import knowledge points translations
import { knowledgePoints } from './translations/knowledge_points_en';
// Import knowledge points content translations
import knowledgePointsContent from './translations/knowledge_points_content_en';

export default {
  exams: examsTranslation,
  knowledgePoints: knowledgePoints,
  knowledgePointsContent: knowledgePointsContent,
  common: commonTranslation,
  debug: debugTranslation,
  errors: errorsTranslation
};