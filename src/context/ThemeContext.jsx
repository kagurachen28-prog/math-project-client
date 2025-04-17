import React, { createContext, useState, useContext } from 'react';

// 预定义的颜色主题
export const colorThemes = [
  { 
    name: 'Default Blue', 
    colorPrimary: '#1890ff', 
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f' 
  },
  { 
    name: 'Purple', 
    colorPrimary: '#722ed1', 
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f' 
  },
  { 
    name: 'Green', 
    colorPrimary: '#13c2c2', 
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f' 
  },
  { 
    name: 'Red', 
    colorPrimary: '#f5222d', 
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f' 
  },
  { 
    name: 'Orange', 
    colorPrimary: '#fa8c16', 
    colorSuccess: '#52c41a', 
    colorWarning: '#faad14', 
    colorError: '#ff4d4f' 
  },
];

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
  
  // 更改主题的方法
  const changeTheme = (themeIndex) => {
    setCurrentTheme(colorThemes[themeIndex]);
  };
  
  // 计算RGB值以便用于CSS变量
  const primaryRgb = hexToRgb(currentTheme.colorPrimary);
  const successRgb = hexToRgb(currentTheme.colorSuccess);
  const warningRgb = hexToRgb(currentTheme.colorWarning);
  const errorRgb = hexToRgb(currentTheme.colorError);
  
  // 创建一个CSS变量字符串，可以应用到根元素
  const themeStyles = {
    '--primary-color': currentTheme.colorPrimary,
    '--primary-color-rgb': `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`,
    '--success-color': currentTheme.colorSuccess,
    '--success-color-rgb': `${successRgb.r}, ${successRgb.g}, ${successRgb.b}`,
    '--warning-color': currentTheme.colorWarning,
    '--warning-color-rgb': `${warningRgb.r}, ${warningRgb.g}, ${warningRgb.b}`,
    '--error-color': currentTheme.colorError,
    '--error-color-rgb': `${errorRgb.r}, ${errorRgb.g}, ${errorRgb.b}`,
  };
  
  return (
    <ThemeContext.Provider value={{ currentTheme, changeTheme, themeStyles }}>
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