import React, { useState } from 'react';
import { Dropdown, Menu, Switch, Radio, Space, Badge } from 'antd';
import { 
  SettingOutlined,
  BgColorsOutlined,
  GlobalOutlined,
  BugOutlined,
  SunOutlined,
  MoonOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { useTheme, gradientPalette, colorThemes } from '../../context/ThemeContext';
import { useI18n } from '../../i18n';
import { useNavigate } from 'react-router-dom';
import LaTeXTestPanel from '../debug/LaTeXTestPanel';
import CardsTestPanel from '../debug/CardsTestPanel';
import AdminStatusDebugPanel from '../debug/AdminStatusDebugPanel';
import ErrorPagesTestPanel from '../debug/ErrorPagesTestPanel';

const SettingsDropdown = () => {
  const { isDarkMode, toggleDarkMode, currentTheme, changeTheme } = useTheme();
  const { t, locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const isDev = process.env.NODE_ENV === 'development';
  const [isLatexPanelVisible, setIsLatexPanelVisible] = useState(false);
  const [isCardsPanelVisible, setIsCardsPanelVisible] = useState(false);
  const [isAdminPanelVisible, setIsAdminPanelVisible] = useState(false);
  const [isErrorPagesPanelVisible, setIsErrorPagesPanelVisible] = useState(false);

  // Get the appropriate gradient palette based on dark/light mode
  const currentPalette = isDarkMode ? gradientPalette.dark : gradientPalette.light;

  const handleLanguageChange = (value) => {
    setLocale(value);
  };

  const handleThemeChange = (index) => {
    changeTheme(index);
  };

  const handleDebugClick = (key) => {
    switch (key) {
      case 'latex':
        setIsLatexPanelVisible(true);
        break;
      case 'cards':
        setIsCardsPanelVisible(true);
        break;
      case 'error-pages':
        setIsErrorPagesPanelVisible(true);
        break;
      case 'admin':
        setIsAdminPanelVisible(true);
        break;
      case 'cache':
        if (window.confirm(t?.('debug.clearCacheConfirm') || 'Clear all cached data?')) {
          localStorage.clear();
          sessionStorage.clear();
          window.location.reload();
        }
        break;
      default:
        break;
    }
  };

  // Theme submenu items
  const themeMenuItems = colorThemes.map((theme, index) => ({
    key: `theme-${index}`,
    label: (
      <Space>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '4px',
              background: currentPalette[theme.gradientType || 'tech'],
              display: 'inline-block',
              border: '1px solid rgba(0,0,0,0.1)',
              position: 'relative',
            }}
          >
            {currentTheme?.name === theme.name && (
              <CheckOutlined 
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: '#fff',
                  textShadow: '0 0 2px rgba(0,0,0,0.5)',
                  fontSize: 12
                }}
              />
            )}
          </div>
          <div>
            <div style={{ fontWeight: 'bold' }}>{theme.label}</div>
            <div 
              style={{ 
                width: 16, 
                height: 4, 
                background: theme.colorPrimary, 
                borderRadius: 2,
                marginTop: 2
              }}
            />
          </div>
        </div>
      </Space>
    ),
    onClick: () => handleThemeChange(index),
  }));

  // Debug submenu items
  const debugMenuItems = [
    {
      key: 'debug-latex',
      label: t?.('debug.latexTest') || 'LaTeX Test',
      onClick: () => handleDebugClick('latex')
    },
    {
      key: 'debug-cards',
      label: t?.('debug.cardTest') || 'Card Components',
      onClick: () => handleDebugClick('cards')
    },
    {
      key: 'debug-error-pages',
      label: t?.('debug.errorPages') || '错误页面测试',
      onClick: () => handleDebugClick('error-pages')
    },
    {
      key: 'debug-admin',
      label: t?.('debug.adminPanel') || 'Admin Debug',
      onClick: () => handleDebugClick('admin')
    },
    {
      type: 'divider'
    },
    {
      key: 'debug-cache',
      label: t?.('debug.clearCache') || 'Clear Cache',
      onClick: () => handleDebugClick('cache'),
      danger: true
    }
  ];

  // Language menu with custom render
  const languageMenuItem = {
    key: 'language',
    icon: <GlobalOutlined />,
    label: (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', minWidth: 240 }}>
        <span>{t?.('common.language') || 'Language'}</span>
        <Radio.Group 
          value={locale} 
          onChange={(e) => handleLanguageChange(e.target.value)}
          size="small"
          onClick={(e) => e.stopPropagation()}
          style={{ marginLeft: 16 }}
        >
          <Radio.Button value="en" style={{ minWidth: 48 }}>EN</Radio.Button>
          <Radio.Button value="zh" style={{ minWidth: 48 }}>中</Radio.Button>
        </Radio.Group>
      </div>
    )
  };

  // Main menu items
  const menuItems = [
    languageMenuItem,
    {
      type: 'divider'
    },
    {
      key: 'theme',
      icon: <BgColorsOutlined />,
      label: t?.('common.theme') || 'Theme',
      children: themeMenuItems
    },
    {
      key: 'darkMode',
      icon: isDarkMode ? <MoonOutlined /> : <SunOutlined />,
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', minWidth: 240 }}>
          <span>{t?.('common.darkMode') || 'Dark Mode'}</span>
          <Switch 
            checked={isDarkMode} 
            onChange={toggleDarkMode}
            size="small"
            onClick={(e) => e.stopPropagation()}
            style={{ marginLeft: 16 }}
          />
        </div>
      )
    }
  ];

  // Add debug menu for development environment
  if (isDev) {
    menuItems.push(
      {
        type: 'divider'
      },
      {
        key: 'debug',
        icon: <BugOutlined />,
        label: (
          <Badge dot size="small" offset={[5, 0]}>
            {t?.('common.debug') || 'Debug'}
          </Badge>
        ),
        children: debugMenuItems
      }
    );
  }

  return (
    <>
      <Dropdown 
        menu={{ 
          items: menuItems,
          style: { minWidth: 280 }
        }}
        trigger={['click']}
        placement="bottomRight"
        getPopupContainer={(triggerNode) => triggerNode.parentNode}
        arrow
      >
        <div
          style={{
            cursor: 'pointer',
            height: 32,
            width: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 6,
            transition: 'all 0.3s',
          }}
          className="settings-dropdown-trigger"
        >
          <SettingOutlined style={{ fontSize: 18 }} />
        </div>
      </Dropdown>
      
      <LaTeXTestPanel
        visible={isLatexPanelVisible}
        onClose={() => setIsLatexPanelVisible(false)}
      />
      
      <CardsTestPanel
        visible={isCardsPanelVisible}
        onClose={() => setIsCardsPanelVisible(false)}
      />
      
      <AdminStatusDebugPanel
        visible={isAdminPanelVisible}
        onClose={() => setIsAdminPanelVisible(false)}
      />
      
      <ErrorPagesTestPanel
        visible={isErrorPagesPanelVisible}
        onClose={() => setIsErrorPagesPanelVisible(false)}
      />
    </>
  );
};

export default SettingsDropdown;