import React, { createContext, useState, useContext, useEffect } from 'react';
import { message } from 'antd';

// Create authentication context
const AuthContext = createContext(null);

/**
 * AuthProvider - Manages authentication state and methods
 * Provides login, logout, and token validation functionality
 */
export const AuthProvider = ({ children }) => {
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
    localStorage.removeItem('user_roles');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_id');
    message.success('已退出登录');
    
    // Trigger events to update UI
    window.dispatchEvent(new Event('roleUpdate'));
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
          // Get username from localStorage
          const email = localStorage.getItem('user_email');
          const userId = localStorage.getItem('user_id');
          setUsername(email || `User${userId || ''}`);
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

  // Login redirection logic
  useEffect(() => {
    if (isLoggedIn && shouldRedirect) {
      // Reset the redirect flag to avoid repeated redirects
      setShouldRedirect(false);
    }
  }, [isLoggedIn, shouldRedirect]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        username,
        onLogin: handleLogin,
        onLogout: handleLogout,
        validateToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;