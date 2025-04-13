import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { message } from 'antd';
import Login from './Login';
import MainApp from './MainApp';
import SignUpPage from './SignUpPage';
import CompetitionsPage from './components/CompetitionsPage';
import { I18nProvider } from './i18n';
import 'antd/dist/reset.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [shouldRedirect, setShouldRedirect] = useState(false);

  const handleLogin = async (username) => {
    return new Promise((resolve) => {
      setIsLoggedIn(true);
      setUsername(username);
      setShouldRedirect(true);
      message.success('登录成功');
      resolve(true);
    });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    localStorage.removeItem('authToken');
    message.success('已退出登录');
  };

  const validateToken = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setIsLoggedIn(false);
      return false;
    }
    
    const isValid = token && token.length > 10; // Simple validation
    
    if (!isValid) {
      localStorage.removeItem('authToken');
      setIsLoggedIn(false);
      message.warning('登录状态已过期，请重新登录');
    }
    return isValid;
  };

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      validateToken().then(valid => {
        if (valid) {
          setIsLoggedIn(true);
          setUsername('User');
        }
      });
    }

    const interval = setInterval(() => {
      if (isLoggedIn) {
        validateToken();
      }
    }, 300000); // Check every 5 minutes

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  // 登录后的重定向逻辑
  useEffect(() => {
    if (isLoggedIn && shouldRedirect) {
      // 重置重定向标志，避免重复重定向
      setShouldRedirect(false);
    }
  }, [isLoggedIn, shouldRedirect]);

  return (
    <I18nProvider defaultLocale="zh">
      <Router>
        <Routes>
          {!isLoggedIn ? (
            <>
              <Route path="/" element={<Login onLogin={handleLogin} />} />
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
                    onLogout={handleLogout}
                  />
                }
              />
            </>
          )}
        </Routes>
      </Router>
    </I18nProvider>
  );
};

export default App;
