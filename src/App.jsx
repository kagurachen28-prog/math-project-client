import React, { useState, useEffect } from 'react';
import { message } from 'antd';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import MainPage from './MainPage';
import LandingPage from './LandingPage';
import 'antd/dist/reset.css';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    localStorage.removeItem('authToken');
    message.success('已退出登录');
  };

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsLoggedIn(true);
      // You may want to decode the token to get username if it's stored there
      setUsername('User'); // Default username or get from token
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isLoggedIn ? (
              <Navigate to="/formulas/geometry" replace />
            ) : (
              <Login onLogin={(username) => {
                setIsLoggedIn(true);
                setUsername(username);
              }} />
            )
          }
        />
        <Route
          path="/formulas/*"
          element={isLoggedIn ? (
            <MainPage 
              username={username}
              onLogout={handleLogout}
            />
          ) : <Navigate to="/" replace />}
        />
        <Route
          path="/welcome"
          element={isLoggedIn ? (
            <MainPage 
              username={username}
              onLogout={handleLogout}
            />
          ) : <Navigate to="/" replace />}
        />
      </Routes>
    </Router>
  );
};

export default App;
