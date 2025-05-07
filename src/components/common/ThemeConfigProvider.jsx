import React, { useEffect, useState } from 'react';
import { ConfigProvider, theme } from 'antd';
import { useTheme } from '../../context/ThemeContext';

const { defaultAlgorithm, darkAlgorithm } = theme;

/**
 * ThemeConfigProvider - Component responsible for applying theme settings
 * Uses the ThemeContext to apply theme settings to the Ant Design ConfigProvider
 */
const ThemeConfigProvider = ({ children }) => {
  const { currentTheme, isDarkMode } = useTheme();
  
  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
        token: {
          colorPrimary: currentTheme.colorPrimary,
          colorSuccess: currentTheme.colorSuccess,
          colorWarning: currentTheme.colorWarning,
          colorError: currentTheme.colorError,
        },
        components: {
          Button: {
            colorPrimary: currentTheme.colorPrimary,
            colorPrimaryHover: currentTheme.colorPrimary,
            colorPrimaryActive: currentTheme.colorPrimary,
          },
          Radio: {
            colorPrimary: currentTheme.colorPrimary,
          },
          Progress: {
            colorPrimary: currentTheme.colorPrimary,
          },
          Badge: {
            colorPrimary: currentTheme.colorPrimary,
          },
          Menu: {
            colorPrimary: currentTheme.colorPrimary,
          },
          Tabs: {
            colorPrimary: currentTheme.colorPrimary,
          }
        }
      }}
    >
      {children}
    </ConfigProvider>
  );
};

export default ThemeConfigProvider;