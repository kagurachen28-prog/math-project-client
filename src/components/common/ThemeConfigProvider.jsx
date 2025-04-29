import React from 'react';
import { ConfigProvider } from 'antd';
import { useTheme } from '../../context/ThemeContext';

/**
 * ThemeConfigProvider - Component responsible for applying theme settings
 * Uses the ThemeContext to apply theme settings to the Ant Design ConfigProvider
 */
const ThemeConfigProvider = ({ children }) => {
  const { currentTheme } = useTheme();
  
  return (
    <ConfigProvider
      theme={{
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