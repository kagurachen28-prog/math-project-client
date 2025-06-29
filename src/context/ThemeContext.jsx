import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { theme } from 'antd';

const { defaultConfig } = theme;

// 定义所有渐变配色方案（亮色/暗色）
export const gradientPalette = {
  light: {
    tech: 'linear-gradient(137deg, #F0F7FF 0%, #EDE2FF 100%)',
    nature: 'linear-gradient(137deg, #F2FFE5 0%, #E8FFEF 100%)',
    warm: 'linear-gradient(137deg, #FFF8E5 0%, #FFEFE7 100%)',
    minimal: 'linear-gradient(137deg, #FAFAFA 0%, #F0F0F0 100%)',
    dreamy: 'linear-gradient(137deg, #FFF0FB 0%, #F5E7FF 100%)',
    ocean: 'linear-gradient(137deg, #E5FFFF 0%, #E7F9FF 100%)',
    earth: 'linear-gradient(137deg, #FFF5E5 0%, #FFEFE0 100%)',
    vibrant: 'linear-gradient(137deg, #FFEEF0 0%, #FFE7F5 100%)',
    cool: 'linear-gradient(137deg, #F0F9FF 0%, #E5F0FF 100%)',
    neutral: 'linear-gradient(137deg, #F5F5FF 0%, #F0F0FF 100%)',
  },
  dark: {
    tech: 'linear-gradient(137deg, #0A1942 0%, #1E0B3D 100%)',
    nature: 'linear-gradient(137deg, #1A3A1D 0%, #0D2E1A 100%)',
    warm: 'linear-gradient(137deg, #3A2600 0%, #3D1A0B 100%)',
    minimal: 'linear-gradient(137deg, #262626 0%, #1F1F1F 100%)',
    dreamy: 'linear-gradient(137deg, #3D0B3A 0%, #2E0B3D 100%)',
    ocean: 'linear-gradient(137deg, #0B3D3D 0%, #0A2D42 100%)',
    earth: 'linear-gradient(137deg, #3D2E0B 0%, #42210A 100%)',
    vibrant: 'linear-gradient(137deg, #420A1A 0%, #3D0B2E 100%)',
    cool: 'linear-gradient(137deg, #0A1F42 0%, #0B1A3D 100%)',
    neutral: 'linear-gradient(137deg, #1F1F3D 0%, #1A1A3D 100%)',
  },
};

// 预定义的颜色主题
export const colorThemes = [
  { 
    name: 'tech',
    label: 'Tech',
    colorPrimary: '#1890ff', // 蓝色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'tech'
  },
  { 
    name: 'dreamy',
    label: 'Dreamy', 
    colorPrimary: '#722ed1', // 紫色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'dreamy'
  },
  { 
    name: 'nature',
    label: 'Nature', 
    colorPrimary: '#52c41a', // 绿色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'nature'
  },
  { 
    name: 'vibrant',
    label: 'Vibrant', 
    colorPrimary: '#f5222d', // 红色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'vibrant'
  },
  { 
    name: 'warm',
    label: 'Warm', 
    colorPrimary: '#fa8c16', // 橙色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'warm'
  },
  { 
    name: 'ocean',
    label: 'Ocean', 
    colorPrimary: '#13c2c2', // 青色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'ocean'
  },
  { 
    name: 'earth',
    label: 'Earth', 
    colorPrimary: '#a8734b', // 棕色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'earth'
  },
  { 
    name: 'cool',
    label: 'Cool', 
    colorPrimary: '#096dd9', // 深蓝色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'cool'
  },
  { 
    name: 'minimal',
    label: 'Minimal', 
    colorPrimary: '#595959', // 灰色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'minimal'
  },
  { 
    name: 'neutral',
    label: 'Neutral', 
    colorPrimary: '#6b66c6', // 紫蓝色
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f',
    gradientType: 'neutral'
  },
];

// Helper function to determine if in dark mode
export const isDarkMode = () => {
  // We can check if the current colorBgBase matches the dark theme's colorBgBase
  const systemTheme = document.documentElement.getAttribute('data-theme');
  return systemTheme === 'dark';
};

// 将十六进制颜色转换为RGB对象的辅助函数
const hexToRgb = (hex) => {
  const cleanHex = hex.replace('#', '');
  return {
    r: parseInt(cleanHex.substring(0, 2), 16),
    g: parseInt(cleanHex.substring(2, 4), 16),
    b: parseInt(cleanHex.substring(4, 6), 16)
  };
};

// 创建主题上下文
const ThemeContext = createContext();

// 主题提供者组件
export const ThemeProvider = ({ children }) => {
  // 默认使用第一个主题（蓝色）
  const [currentTheme, setCurrentTheme] = useState(colorThemes[0]);
  
  // 添加暗黑模式状态，初始值从localStorage或HTML属性中获取
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('theme-mode');
    if (savedMode === 'dark') return true;
    if (savedMode === 'light') return false;
    // 如果没有保存的模式，则使用当前HTML属性
    return document.documentElement.getAttribute('data-theme') === 'dark';
  });
  
  // Memoize changeTheme to prevent recreation on every render
  const changeTheme = useCallback((themeIndex) => {
    setCurrentTheme(colorThemes[themeIndex]);
  }, []);
  
  // Memoize toggleDarkMode to prevent recreation on every render
  const toggleDarkMode = useCallback((value) => {
    const isDark = typeof value === 'boolean' ? value : value === 'dark';
    setDarkMode(isDark);
    
    // 设置 HTML 的 data-theme 属性
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    
    // 存储用户偏好
    localStorage.setItem('theme-mode', isDark ? 'dark' : 'light');
    
    // 触发主题变化事件
    window.dispatchEvent(new Event('theme-change'));
  }, []);
  
  // 监听窗口的theme-change事件
  useEffect(() => {
    const handleThemeChange = () => {
      const newMode = document.documentElement.getAttribute('data-theme') === 'dark';
      setDarkMode(newMode);
    };
    
    window.addEventListener('theme-change', handleThemeChange);
    return () => {
      window.removeEventListener('theme-change', handleThemeChange);
    };
  }, []);
  
  // 初始化时应用主题
  useEffect(() => {
    const savedMode = localStorage.getItem('theme-mode');
    if (savedMode) {
      document.documentElement.setAttribute('data-theme', savedMode);
      setDarkMode(savedMode === 'dark');
    }
  }, []);
  
  // 计算RGB值以便用于CSS变量
  const primaryRgb = hexToRgb(currentTheme.colorPrimary);
  const successRgb = hexToRgb(currentTheme.colorSuccess);
  const warningRgb = hexToRgb(currentTheme.colorWarning);
  const errorRgb = hexToRgb(currentTheme.colorError);
  
  // Get current gradient based on theme and dark/light mode
  const gradientType = currentTheme.gradientType || 'tech';
  const currentGradient = darkMode ? 
    gradientPalette.dark[gradientType] : 
    gradientPalette.light[gradientType];
  
  // Memoize themeStyles to prevent recreation on every render
  const themeStyles = useMemo(() => ({
    '--primary-color': currentTheme.colorPrimary,
    '--primary-color-rgb': `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`,
    '--success-color': currentTheme.colorSuccess,
    '--success-color-rgb': `${successRgb.r}, ${successRgb.g}, ${successRgb.b}`,
    '--warning-color': currentTheme.colorWarning,
    '--warning-color-rgb': `${warningRgb.r}, ${warningRgb.g}, ${warningRgb.b}`,
    '--error-color': currentTheme.colorError,
    '--error-color-rgb': `${errorRgb.r}, ${errorRgb.g}, ${errorRgb.b}`,
    '--theme-gradient': currentGradient,
  }), [currentTheme, primaryRgb, successRgb, warningRgb, errorRgb, currentGradient]);
  
  // Memoize setTheme function
  const setTheme = useCallback((themeName) => {
    const theme = colorThemes.find(t => t.name === themeName);
    if (theme) {
      setCurrentTheme(theme);
    }
  }, []);
  
  // Memoize availableThemes to prevent recreation on every render
  const availableThemes = useMemo(() => 
    colorThemes.map(theme => ({
      name: theme.name,
      label: theme.label,
      colors: {
        primary: theme.colorPrimary,
        secondary: theme.colorSuccess
      }
    })), []
  );
  
  // Memoize the context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(() => ({ 
    currentTheme, 
    changeTheme, 
    themeStyles, 
    currentGradient,
    isDarkMode: darkMode,
    toggleDarkMode,
    setTheme,
    availableThemes
  }), [currentTheme, changeTheme, themeStyles, currentGradient, darkMode, toggleDarkMode, setTheme, availableThemes]);
  
  return (
    <ThemeContext.Provider value={contextValue}>
      <div style={themeStyles} className="theme-container">
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

// 自定义hook，方便在组件中使用主题上下文
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};