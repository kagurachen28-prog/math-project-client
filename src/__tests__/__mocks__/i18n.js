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
    }
  }
};

export const useI18n = () => ({
  t: (key) => key, // Just return the key for testing
  locale: 'en',
  setLocale: jest.fn(),
  antLocale: {},
  allLocales: ['en', 'zh']
});