/**
 * i18n testing utilities
 */

import React from 'react';
import { render } from '@testing-library/react';

// Mock translation storage
let translations = {
  en: {
    common: {
      submit: 'Submit',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success'
    },
    auth: {
      login: 'Login',
      logout: 'Logout',
      register: 'Register',
      username: 'Username',
      password: 'Password',
      email: 'Email'
    },
    formula: {
      title: 'Formula',
      latex: 'LaTeX',
      render: 'Render',
      preview: 'Preview',
      original: 'Original',
      error: 'Rendering error'
    },
    exam: {
      start: 'Start Exam',
      submit: 'Submit Exam',
      timeRemaining: 'Time Remaining',
      question: 'Question',
      score: 'Score',
      passed: 'Passed',
      failed: 'Failed'
    },
    errors: {
      required: 'This field is required',
      invalid: 'Invalid value',
      network: 'Network error',
      unauthorized: 'Unauthorized',
      notFound: 'Not found'
    }
  },
  zh: {
    common: {
      submit: '提交',
      cancel: '取消',
      save: '保存',
      delete: '删除',
      edit: '编辑',
      loading: '加载中...',
      error: '错误',
      success: '成功'
    },
    auth: {
      login: '登录',
      logout: '登出',
      register: '注册',
      username: '用户名',
      password: '密码',
      email: '邮箱'
    },
    formula: {
      title: '公式',
      latex: 'LaTeX',
      render: '渲染',
      preview: '预览',
      original: '原始',
      error: '渲染错误'
    },
    exam: {
      start: '开始考试',
      submit: '提交考试',
      timeRemaining: '剩余时间',
      question: '题目',
      score: '分数',
      passed: '通过',
      failed: '未通过'
    },
    errors: {
      required: '此字段为必填项',
      invalid: '无效的值',
      network: '网络错误',
      unauthorized: '未授权',
      notFound: '未找到'
    }
  }
};

// Current language
let currentLanguage = 'en';

// Mock translation function
export const mockT = jest.fn((key, options = {}) => {
  const keys = key.split('.');
  let value = translations[currentLanguage];
  
  for (const k of keys) {
    if (value && typeof value === 'object') {
      value = value[k];
    } else {
      value = undefined;
      break;
    }
  }
  
  if (value === undefined) {
    console.warn(`Translation missing for key: ${key}`);
    return key;
  }
  
  // Handle interpolation
  if (options && typeof value === 'string') {
    return value.replace(/\{\{(\w+)\}\}/g, (match, param) => {
      return options[param] !== undefined ? options[param] : match;
    });
  }
  
  return value;
});

// Mock useTranslation hook
export const useTranslation = (namespace) => {
  const t = React.useCallback((key, options) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return mockT(fullKey, options);
  }, [namespace]);
  
  return {
    t,
    i18n: {
      language: currentLanguage,
      changeLanguage: jest.fn((lang) => {
        currentLanguage = lang;
        return Promise.resolve();
      }),
      exists: jest.fn((key) => {
        const keys = key.split('.');
        let value = translations[currentLanguage];
        
        for (const k of keys) {
          if (value && typeof value === 'object') {
            value = value[k];
          } else {
            return false;
          }
        }
        
        return value !== undefined;
      })
    },
    ready: true
  };
};

// Mock Trans component
export const Trans = ({ i18nKey, children, values, components }) => {
  const translation = mockT(i18nKey, values);
  
  if (components) {
    // Simple component interpolation
    let result = translation;
    Object.entries(components).forEach(([key, component]) => {
      result = result.replace(new RegExp(`<${key}>(.*?)</${key}>`, 'g'), (match, content) => {
        return React.createElement(component, {}, content);
      });
    });
    return <>{result}</>;
  }
  
  return <>{translation || children}</>;
};

// Mock I18nextProvider
export const I18nextProvider = ({ i18n, children }) => children;

// Test utilities
export const setLanguage = (lang) => {
  if (translations[lang]) {
    currentLanguage = lang;
  } else {
    throw new Error(`Language ${lang} not found in translations`);
  }
};

export const addTranslations = (lang, namespace, trans) => {
  if (!translations[lang]) {
    translations[lang] = {};
  }
  translations[lang][namespace] = {
    ...translations[lang][namespace],
    ...trans
  };
};

export const setTranslations = (newTranslations) => {
  translations = newTranslations;
};

export const getTranslations = (lang = currentLanguage) => {
  return translations[lang] || {};
};

export const resetI18n = () => {
  currentLanguage = 'en';
  mockT.mockClear();
  
  // Reset to default translations
  translations = {
    en: translations.en,
    zh: translations.zh
  };
};

// Render with i18n context
export const renderWithI18n = (component, { locale = 'en', ...renderOptions } = {}) => {
  setLanguage(locale);
  
  const Wrapper = ({ children }) => (
    <I18nextProvider i18n={{}}>
      {children}
    </I18nextProvider>
  );
  
  return render(component, { wrapper: Wrapper, ...renderOptions });
};

// Test helper to check all translations
export const testTranslations = (namespace, keys) => {
  const languages = Object.keys(translations);
  const missingTranslations = [];
  
  languages.forEach(lang => {
    keys.forEach(key => {
      const fullKey = namespace ? `${namespace}.${key}` : key;
      const translation = mockT(fullKey);
      
      if (translation === fullKey) {
        missingTranslations.push({ lang, key: fullKey });
      }
    });
  });
  
  return missingTranslations;
};

// Test helper to ensure translation consistency
export const testTranslationConsistency = () => {
  const languages = Object.keys(translations);
  const baseLanguage = languages[0];
  const inconsistencies = [];
  
  const getKeys = (obj, prefix = '') => {
    let keys = [];
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      if (typeof value === 'object' && !Array.isArray(value)) {
        keys = keys.concat(getKeys(value, fullKey));
      } else {
        keys.push(fullKey);
      }
    }
    return keys;
  };
  
  const baseKeys = getKeys(translations[baseLanguage]);
  
  languages.slice(1).forEach(lang => {
    const langKeys = getKeys(translations[lang]);
    
    // Check for missing keys
    baseKeys.forEach(key => {
      if (!langKeys.includes(key)) {
        inconsistencies.push({
          type: 'missing',
          language: lang,
          key
        });
      }
    });
    
    // Check for extra keys
    langKeys.forEach(key => {
      if (!baseKeys.includes(key)) {
        inconsistencies.push({
          type: 'extra',
          language: lang,
          key
        });
      }
    });
  });
  
  return inconsistencies;
};

// Mock language detector
export const mockLanguageDetector = {
  type: 'languageDetector',
  async: true,
  detect: jest.fn((callback) => callback('en')),
  init: jest.fn(),
  cacheUserLanguage: jest.fn()
};

// Mock date formatting
export const formatDate = (date, locale = currentLanguage) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Intl.DateTimeFormat(locale, options).format(date);
};

// Mock number formatting
export const formatNumber = (number, locale = currentLanguage) => {
  return new Intl.NumberFormat(locale).format(number);
};

// Mock currency formatting
export const formatCurrency = (amount, currency = 'USD', locale = currentLanguage) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency
  }).format(amount);
};

// Pluralization helper
export const plural = (count, key) => {
  const pluralKey = count === 1 ? `${key}_one` : `${key}_other`;
  return mockT(pluralKey, { count });
};

// Export all utilities
export default {
  mockT,
  useTranslation,
  Trans,
  I18nextProvider,
  setLanguage,
  addTranslations,
  setTranslations,
  getTranslations,
  resetI18n,
  renderWithI18n,
  testTranslations,
  testTranslationConsistency,
  mockLanguageDetector,
  formatDate,
  formatNumber,
  formatCurrency,
  plural
};