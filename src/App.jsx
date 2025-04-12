import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { message } from 'antd';
import Login from './Login';
import MainApp from './MainApp';
import SignUpPage from './SignUpPage';
import CompetitionInfoIndex from './components/CompetitionInfoIndex';
import CompetitionInfo from './components/CompetitionInfo';
import 'antd/dist/reset.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');

  const handleLogin = (username) => {
    setIsLoggedIn(true);
    setUsername(username);
    message.success('登录成功');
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
    
    // Here you would typically make an API call to validate the token
    // For now we'll just check token existence and basic format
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

    // Set up periodic token validation
    const interval = setInterval(() => {
      if (isLoggedIn) {
        validateToken();
      }
    }, 300000); // Check every 5 minutes

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  return (
    <Router>
      <Routes>
        {!isLoggedIn ? (
          <>
            <Route path="/" element={<Login onLogin={handleLogin} />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/competitions" element={<CompetitionInfoIndex publicMode={true} />} />
            <Route path="/competitions/:abbreviation" element={<CompetitionInfo publicMode={true} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <Route
            path="/*"
            element={
              <MainApp 
                username={username}
                onLogout={handleLogout}
              />
            }
          />
        )}
      </Routes>
    </Router>
  );
};

export default App;
