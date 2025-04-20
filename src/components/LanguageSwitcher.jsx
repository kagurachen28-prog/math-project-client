import React, { useEffect, useState } from 'react';
import { Select, message } from 'antd';
import KnowledgeService from '../api/KnowledgeService';

/**
 * Language Switcher Component
 * 
 * Allows users to switch between available languages in the application
 */
const LanguageSwitcher = ({ onChange, style = {} }) => {
  const [currentLanguage, setCurrentLanguage] = useState(KnowledgeService.getCurrentLanguage());
  
  useEffect(() => {
    // Initialize with the stored language preference
    setCurrentLanguage(KnowledgeService.getCurrentLanguage());
  }, []);
  
  const handleLanguageChange = (value) => {
    // Update the language in localStorage
    KnowledgeService.setCurrentLanguage(value);
    setCurrentLanguage(value);
    
    // Display a success message
    message.success(`Language switched to ${value === 'en' ? 'English' : '中文'}`);
    
    // Notify parent component of the language change
    if (onChange) {
      onChange(value);
    }
  };
  
  return (
    <div className="language-switcher" style={{ ...style }}>
      <Select
        value={currentLanguage}
        onChange={handleLanguageChange}
        style={{ width: 100 }}
        options={[
          { value: 'en', label: 'English' },
          { value: 'cn', label: '中文' }
        ]}
      />
    </div>
  );
};

export default LanguageSwitcher;