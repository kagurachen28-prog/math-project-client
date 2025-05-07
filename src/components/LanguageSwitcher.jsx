import React from 'react';
import { Select, Button, Dropdown, Space, message } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';
import KnowledgeService from '../api/KnowledgeService';
import { useFeatureFlags } from '../context/FeatureFlagsContext';
import { useState, useEffect } from 'react';

/**
 * Unified Language Switcher Component
 * A flexible component that combines functionality from all three previous implementations
 * 
 * @param {Object} props - Component props
 * @param {string} props.type - Display type: 'select', 'dropdown' or 'buttons'
 * @param {string} props.size - Button size for dropdown/buttons
 * @param {Object} props.style - Additional styles
 * @param {string} props.className - CSS class name
 * @param {Function} props.onChange - Optional callback when language changes
 * @param {boolean} props.useFeatureFlag - Whether to check feature flag
 * @param {boolean} props.useService - Whether to use KnowledgeService directly (legacy mode)
 * @param {boolean} props.showMessage - Whether to show a success message on change
 * @param {boolean} props.borderless - Whether to remove border from the Select component
 * @param {boolean} props.iconOnly - Whether to show only the icon without text
 * @param {string} props.dropdownPlacement - Dropdown placement direction
 */
const LanguageSwitcher = ({ 
  type = 'select', 
  size = 'middle', 
  style = {}, 
  className,
  onChange,
  useFeatureFlag = false,
  useService = false,
  showMessage = false,
  borderless = true,
  iconOnly = false,
  dropdownPlacement = 'bottomRight'
}) => {
  // Always call hooks at the top level
  const { locale, setLocale, allLocales } = useI18n();
  const [currentLanguage, setCurrentLanguage] = useState(
    useService ? KnowledgeService.getCurrentLanguage() : null
  );
  
  // Always call hooks unconditionally at the top level
  const featureFlags = useFeatureFlags();
  // Then conditionally use the result
  const featureFlagEnabled = !useFeatureFlag || (featureFlags && featureFlags.enableKnowledgePointsI18n);
  
  useEffect(() => {
    // Initialize with the stored language preference when using service
    if (useService) {
      setCurrentLanguage(KnowledgeService.getCurrentLanguage());
    }
  }, [useService]);
  
  // Hide component if feature flag is disabled
  if (useFeatureFlag && !featureFlagEnabled) {
    return null;
  }
  
  const languageNames = {
    en: 'English',
    zh: '中文',
    cn: '中文'
  };
  
  // Handler for legacy service mode
  const handleServiceLanguageChange = (value) => {
    // Update the language in localStorage
    KnowledgeService.setCurrentLanguage(value);
    setCurrentLanguage(value);
    
    // Display a success message if enabled
    if (showMessage) {
      message.success(`Language switched to ${value === 'en' ? 'English' : '中文'}`);
    }
    
    // Notify parent component of the language change
    if (onChange) {
      onChange(value);
    }
  };
  
  // Handler for i18n hook mode
  const handleI18nLanguageChange = (value) => {
    // Either directly from Select or via Dropdown click event
    const newLocale = typeof value === 'object' ? value.key : value;
    setLocale(newLocale);
    
    // Display a success message if enabled
    if (showMessage) {
      message.success(`Language switched to ${languageNames[newLocale] || newLocale}`);
    }
    
    if (onChange) {
      onChange(newLocale);
    }
  };

  // Define select styles based on borderless prop
  const selectStyles = {
    width: useService ? 100 : (iconOnly ? 50 : 120),
    ...(!useService && { marginLeft: 16 }),
    ...(borderless && {
      border: 'none',
      boxShadow: 'none',
    }),
    ...style
  };
  
  // Legacy mode using KnowledgeService directly
  if (useService) {
    return (
      <div className={className || "language-switcher"} style={{ ...style }}>
        <Select
          value={currentLanguage}
          onChange={handleServiceLanguageChange}
          style={selectStyles}
          variant="borderless"
          options={[
            { value: 'en', label: 'English' },
            { value: 'cn', label: '中文' }
          ]}
        />
      </div>
    );
  }
  
  // Render as Select component
  if (type === 'select') {
    return (
      <Select
        value={locale}
        onChange={handleI18nLanguageChange}
        className={className}
        style={selectStyles}
        variant="borderless"
        data-testid="language-switcher"
      >
        {allLocales.map(lang => (
          <Select.Option key={lang} value={lang}>
            {languageNames[lang] || lang}
          </Select.Option>
        ))}
      </Select>
    );
  }
  
  // Render as buttons
  if (type === 'buttons') {
    return (
      <Space style={style} className={className}>
        {allLocales.map(lang => (
          <Button 
            key={lang}
            type={locale === lang ? 'primary' : 'text'}
            size={size}
            onClick={() => handleI18nLanguageChange(lang)}
          >
            {languageNames[lang] || lang}
          </Button>
        ))}
      </Space>
    );
  }
  
  // Render as dropdown (default)
  return (
    <Dropdown
      menu={{
        items: allLocales.map(lang => ({
          key: lang,
          label: languageNames[lang] || lang
        })),
        selectedKeys: [locale],
        onClick: handleI18nLanguageChange,
      }}
      placement={dropdownPlacement}
      arrow
    >
      <Button 
        type="text" 
        icon={<GlobalOutlined />}
        size={size}
        style={{
          border: 'none',
          boxShadow: 'none',
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          ...style
        }}
        className={className}
      >
        {!iconOnly && (languageNames[locale] || locale)}
      </Button>
    </Dropdown>
  );
};

/**
 * Legacy adapter for backward compatibility
 */
export const LegacyLanguageSwitcher = (props) => {
  return <LanguageSwitcher useService={true} showMessage={true} {...props} />;
};

/**
 * Feature-flag-aware adapter for i18n integration
 */
export const I18nLanguageSwitcher = (props) => {
  return <LanguageSwitcher type="select" useFeatureFlag={true} borderless={true} {...props} />;
};

/**
 * Icon-only variant for compact displays like NavButtonGroup 
 */
export const IconOnlyLanguageSwitcher = (props) => {
  return <LanguageSwitcher 
    iconOnly={true} 
    size="large"
    style={{ padding: '8px 6px', minWidth: '40px', height: '36px' }}
    dropdownPlacement="right"
    {...props} 
  />;
};

export default LanguageSwitcher;