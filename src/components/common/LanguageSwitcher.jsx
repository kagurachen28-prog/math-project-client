import React from 'react';
import { Button, Dropdown, Space } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';

/**
 * LanguageSwitcher component for switching between available languages
 * @param {Object} props - Component props
 * @param {string} props.type - Display type ('dropdown' or 'buttons')
 * @param {string} props.size - Button size
 * @param {Object} props.style - Additional styles
 */
const LanguageSwitcher = ({ type = 'dropdown', size = 'middle', style = {} }) => {
  const { locale, setLocale, allLocales } = useI18n();
  
  const languageLabels = {
    en: 'English',
    zh: '中文',
  };
  
  // Define items for dropdown menu
  const items = allLocales.map(lang => ({
    key: lang,
    label: languageLabels[lang],
  }));
  
  const handleLanguageChange = ({ key }) => {
    setLocale(key);
  };
  
  // Render as buttons
  if (type === 'buttons') {
    return (
      <Space style={style}>
        {allLocales.map(lang => (
          <Button 
            key={lang}
            type={locale === lang ? 'primary' : 'default'}
            size={size}
            onClick={() => setLocale(lang)}
          >
            {languageLabels[lang]}
          </Button>
        ))}
      </Space>
    );
  }
  
  // Render as dropdown
  return (
    <Dropdown
      menu={{
        items,
        selectedKeys: [locale],
        onClick: handleLanguageChange,
      }}
      placement="bottomRight"
    >
      <Button 
        type="text" 
        icon={<GlobalOutlined />}
        size={size}
        style={style}
      >
        {languageLabels[locale]}
      </Button>
    </Dropdown>
  );
};

export default LanguageSwitcher;
