import React, { createContext, useContext, useState, useEffect } from 'react';
import { ConfigProvider } from 'antd';

// Import Ant Design locales
import enUS from 'antd/lib/locale/en_US';
import zhCN from 'antd/lib/locale/zh_CN';

// Import our custom translations
import en from './locales/en';
import zh from './locales/zh';

// Map language codes to Ant Design locales
const antLocales = {
  en: enUS,
  zh: zhCN,
};

// Map language codes to our custom translations
const translations = {
  en,
  zh,
};

// Create the i18n context
const I18nContext = createContext({
  locale: 'zh', // Default language
  setLocale: () => {},
  t: (key) => key,
  antLocale: zhCN,
  allLocales: ['zh', 'en'],
});

// Create a provider component
export const I18nProvider = ({ children, defaultLocale = 'zh' }) => {
  // Try to get language from localStorage, or use default
  const initialLocale = localStorage.getItem('locale') || defaultLocale;
  const [locale, setLocale] = useState(initialLocale);
  
  // Function to translate a key
  const t = (key, params = {}) => {
    // Split the key by dots to access nested properties
    const keys = key.split('.');
    let translation = translations[locale];
    
    // Navigate through the translation object
    for (const k of keys) {
      translation = translation?.[k];
      if (!translation) break;
    }
    
    // If translation not found, return the key itself
    if (!translation) return key;
    
    // Replace params in the translation string
    let result = translation;
    if (typeof result === 'string') {
      Object.entries(params).forEach(([param, value]) => {
        result = result.replace(`{${param}}`, value);
      });
    }
    
    return result;
  };
  
  // Update locale in localStorage when it changes
  useEffect(() => {
    localStorage.setItem('locale', locale);
  }, [locale]);
  
  // The value we'll provide to consumers
  const value = {
    locale,
    setLocale,
    t,
    antLocale: antLocales[locale] || antLocales.zh,
    allLocales: Object.keys(translations),
  };
  
  // Wrap children with Ant Design's ConfigProvider
  return (
    <I18nContext.Provider value={value}>
      <ConfigProvider locale={value.antLocale}>
        {children}
      </ConfigProvider>
    </I18nContext.Provider>
  );
};

// Custom hook for using i18n
export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};

// HOC for class components
export const withI18n = (Component) => {
  return (props) => {
    const i18n = useI18n();
    return <Component {...props} i18n={i18n} />;
  };
};
