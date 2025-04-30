import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { App as AntdApp } from 'antd';
import Login from './pages/auth/Login';
import MainApp from './MainApp';
import SignUpPage from './pages/auth/SignUpPage';
import CompetitionsPage from './pages/competitions/CompetitionsPage';
import { I18nProvider } from './i18n';
import { ThemeProvider } from './context/ThemeContext';
import { FeatureFlagsProvider } from './context/FeatureFlagsContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ThemeConfigProvider from './components/common/ThemeConfigProvider';
import 'antd/dist/reset.css';
import './theme-override.css';

/**
 * AppRoutes - Routes component that handles conditional rendering based on auth state
 */
const AppRoutes = () => {
  const { isLoggedIn, username, onLogout } = useAuth();

  return (
    <Routes>
      {!isLoggedIn ? (
        <>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/competitions" element={<CompetitionsPage />} />
          <Route path="/competitions/:abbreviation" element={<CompetitionsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        <>
          <Route path="/" element={<Navigate to="/welcome" replace />} />
          <Route
            path="/*"
            element={
              <MainApp 
                username={username}
                onLogout={onLogout}
              />
            }
          />
        </>
      )}
    </Routes>
  );
};

/**
 * App - Root component of the application
 * Provides global providers for auth, theme, and feature flags
 */
const App = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <FeatureFlagsProvider>
          <I18nProvider defaultLocale="zh">
            <ThemeConfigProvider>
              <AntdApp>
                <Router>
                  <AppRoutes />
                </Router>
              </AntdApp>
            </ThemeConfigProvider>
          </I18nProvider>
        </FeatureFlagsProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
