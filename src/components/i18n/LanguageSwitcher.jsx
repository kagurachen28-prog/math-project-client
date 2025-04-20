import React from 'react';
import { Select } from 'antd';
import { useI18n } from '../i18n';
import { useFeatureFlags } from '../context/FeatureFlagsContext';
import styled from 'styled-components';

const StyledSelect = styled(Select)`
  width: 120px;
  margin-left: 16px;
`;

/**
 * Language Switcher Component
 * Allows users to switch between available languages
 */
const LanguageSwitcher = ({ className }) => {
  const { locale, setLocale, allLocales } = useI18n();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  
  // Only render if i18n is enabled for knowledge points
  if (!enableKnowledgePointsI18n) {
    return null;
  }
  
  const languageNames = {
    en: 'English',
    zh: '中文'
  };
  
  return (
    <StyledSelect
      value={locale}
      onChange={setLocale}
      className={className}
      data-testid="language-switcher"
    >
      {allLocales.map(lang => (
        <Select.Option key={lang} value={lang}>
          {languageNames[lang] || lang}
        </Select.Option>
      ))}
    </StyledSelect>
  );
};

export default LanguageSwitcher;