import React, { useEffect, useState } from 'react';
import { Divider, Segmented, theme, Tooltip } from 'antd';
import { 
  SunOutlined, 
  MoonOutlined,
  GlobalOutlined
} from '@ant-design/icons';
import { IconOnlyDebugMenu } from '../debug/DebugMenu';
import { IconOnlyThemeSwitcher } from './ThemeSwitcher';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../i18n';

/**
 * 导航按钮组组件
 * 将顶部导航栏的按钮组织为视觉上一致的组，并添加明/暗主题切换
 */
const NavButtonGroup = () => {
  const { isDarkMode, themeStyles } = useTheme();
  const [themeMode, setThemeMode] = useState(isDarkMode ? 'dark' : 'light');
  const { token } = theme.useToken();
  const { t, locale, setLocale, allLocales } = useI18n();

  // 切换明/暗模式
  const toggleDarkMode = (value) => {
    const mode = value === 'dark' ? 'dark' : 'light';
    setThemeMode(mode);
    
    // 设置 HTML 的 data-theme 属性
    document.documentElement.setAttribute('data-theme', mode);
    
    // 存储用户偏好
    localStorage.setItem('theme-mode', mode);
    
    // 强制重新渲染一次主题
    window.dispatchEvent(new Event('theme-change'));
  };

  // 切换语言
  const changeLanguage = (value) => {
    setLocale(value);
  };

  // 组件挂载时从 localStorage 读取主题模式
  useEffect(() => {
    const savedMode = localStorage.getItem('theme-mode');
    if (savedMode) {
      setThemeMode(savedMode);
      document.documentElement.setAttribute('data-theme', savedMode);
    }
  }, []);

  // 组件挂载时从主题上下文获取当前暗黑模式状态
  useEffect(() => {
    setThemeMode(isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const groupStyle = {
    display: 'flex',
    alignItems: 'center',
    background: token.colorBgElevated,
    borderRadius: token.borderRadius,
    padding: '6px 12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
  };

  const buttonContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    marginLeft: 8,
    marginRight: 8,
  };

  const dividerStyle = {
    margin: '0 8px', 
    height: '24px'
  };

  return (
    <div style={groupStyle}>
      <div style={buttonContainerStyle}>
        <Tooltip title={t?.('common.debug') || 'Debug'}>
          <IconOnlyDebugMenu />
        </Tooltip>
      </div>
      
      <Divider type="vertical" style={dividerStyle} />
      
      <div style={buttonContainerStyle}>
        <Tooltip title={t?.('common.language') || 'Language'}>
          <Segmented
            value={locale}
            onChange={changeLanguage}
            options={[
              {
                value: 'en',
                icon: <GlobalOutlined style={{ fontSize: '16px' }} />,
                label: 'EN',
              },
              {
                value: 'zh',
                icon: <GlobalOutlined style={{ fontSize: '16px' }} />,
                label: '中',
              },
            ]}
            size="middle"
            style={{ minWidth: '72px' }}
          />
        </Tooltip>
      </div>
      
      <Divider type="vertical" style={dividerStyle} />
      
      <div style={buttonContainerStyle}>
        <Tooltip title={t?.('common.theme') || 'Theme'}>
          <IconOnlyThemeSwitcher />
        </Tooltip>
      </div>
      
      <Divider type="vertical" style={dividerStyle} />
      
      <div style={buttonContainerStyle}>
        <Tooltip title={t?.('common.darkMode') || 'Dark Mode'}>
          <Segmented
            value={themeMode}
            onChange={toggleDarkMode}
            options={[
              {
                value: 'light',
                icon: <SunOutlined style={{ fontSize: '16px' }} />,
              },
              {
                value: 'dark',
                icon: <MoonOutlined style={{ fontSize: '16px' }} />,
              },
            ]}
            size="middle"
            style={{ marginLeft: 4, minWidth: '72px' }}
          />
        </Tooltip>
      </div>
    </div>
  );
};

export default NavButtonGroup; 