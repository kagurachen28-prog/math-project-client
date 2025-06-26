// Mock for the i18n module
// This file mocks the i18n hooks and functions for testing

export const mockTranslations = {
  zh: {
    signup: {
      enter_username: '请输入用户名',
      enter_password: '请输入密码',
      confirm_password_text: '请确认密码',
      password_strength: {
        strong: '强',
        medium: '中',
        weak: '弱'
      }
    },
    exam: {
      title: '在线考试',
      loading: '正在加载考试题目...',
      description: '模拟考试',
      instructions: {
        fullscreen: '全屏模式',
        fullscreenDesc: '本次考试将在全屏模式下进行',
        totalQuestions: '本次考试包含25道题目',
        scoring: '每道题目5分',
        timeLimit: '考试时长为75分钟',
        autoSubmit: '考试时间结束后会自动提交'
      },
      start: '开始考试',
      loadError: '加载考试题目失败',
      reload: '重新加载'
    }
  },
  en: {
    signup: {
      enter_username: 'Please enter username',
      enter_password: 'Please enter password',
      confirm_password_text: 'Please confirm password',
      password_strength: {
        strong: 'Strong',
        medium: 'Medium',
        weak: 'Weak'
      }
    },
    exam: {
      title: 'Online Exam',
      loading: 'Loading exam questions...',
      description: 'Practice Exam',
      instructions: {
        fullscreen: 'Fullscreen Mode',
        fullscreenDesc: 'This exam will run in fullscreen mode',
        totalQuestions: 'The exam contains 25 questions',
        scoring: 'Each question is worth 5 points',
        timeLimit: 'You have 75 minutes to complete this exam',
        autoSubmit: 'The exam will auto-submit when time expires'
      },
      start: 'Start Exam',
      loadError: 'Failed to load exam questions',
      reload: 'Reload'
    }
  }
};

// Mock the I18nProvider component
export const I18nProvider = ({ children }) => children;

export const useI18n = () => ({
  t: (key, params = {}) => {
    const translations = {
      'exam.title': 'Online Exam',
      'exam.loading': 'Loading exam questions...',
      'exam.description': 'Practice Exam',
      'exam.instructions.fullscreen': 'Fullscreen Mode',
      'exam.instructions.fullscreenDesc': 'This exam will run in fullscreen mode',
      'exam.instructions.totalQuestions': 'The exam contains 25 questions',
      'exam.instructions.scoring': 'Each question is worth 5 points',
      'exam.instructions.timeLimit': 'You have 75 minutes to complete this exam',
      'exam.instructions.autoSubmit': 'The exam will auto-submit when time expires',
      'exam.start': 'Start Exam',
      'exam.loadError': 'Failed to load exam questions',
      'exam.reload': 'Reload',
      'exam.confirmSubmit.title': 'Submit Exam',
      'exam.confirmSubmit.content': 'Are you sure you want to submit your exam?',
      'exam.confirmSubmit.ok': 'Submit',
      'exam.confirmSubmit.cancel': 'Cancel',
      'exam.confirmExit.title': 'Exit Fullscreen',
      'exam.confirmExit.content': 'Are you sure you want to exit fullscreen mode?',
      'exam.confirmExit.ok': 'Exit',
      'exam.confirmExit.cancel': 'Cancel',
      'exam.confirmExit.warning': 'Warning',
      'exam.confirmExit.description': 'Exiting fullscreen may affect your exam session',
      'exam.navigationDrawer': 'Question Navigation',
      'exam.infoDrawer': 'Exam Information',
      'exam.duration': 'Duration',
      'exam.timeRemaining': 'Time Remaining',
      'exam.progress': 'Progress',
      'exam.submit': 'Submit Exam',
      'exam.examInfo': 'Exam Info',
      'exam.question': 'Question {num}',
      'exam.answered': 'Answered',
      'exam.unanswered': 'Unanswered',
      'exam.loadingQuestion': 'Loading question...',
      'exam.prev': 'Previous',
      'exam.next': 'Next',
      'exam.navigation': 'Navigation',
      'exam.completed': '{answered}/{total} answered',
      'exam.autoSubmit.title': 'Time Expired',
      'exam.autoSubmit.content': 'Your exam time has expired. Your answers will be submitted now.',
      // Add signup translations
      'signup.email': 'Email',
      'signup.enter_email': 'Enter email',
      'signup.username': 'Username',
      'signup.password': 'Password',
      'signup.confirm_password': 'Confirm Password',
      'signup.agree': 'I agree to terms',
      'signup.sign_up': 'Sign Up',
      'signup.terms': 'Terms of Service'
    };
    return translations[key] || key;
  },
  locale: 'en',
  setLocale: jest.fn(),
  antLocale: {},
  allLocales: ['en', 'zh']
});