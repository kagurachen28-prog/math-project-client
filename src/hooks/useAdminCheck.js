import { useState, useEffect } from 'react';

/**
 * Custom hook to check and manage admin status
 */
export const useAdminCheck = (username) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const checkAdminStatus = async () => {
    try {
      // First check localStorage
      let roles = [];
      try {
        roles = JSON.parse(localStorage.getItem('user_roles') || '[]');
      } catch (parseError) {
        console.error('useAdminCheck: Failed to parse user_roles:', parseError);
        roles = [];
      }
      console.log('useAdminCheck: Checking roles from localStorage:', roles);
      
      // If we have admin role, set it immediately
      if (Array.isArray(roles) && roles.includes('admin')) {
        setIsAdmin(true);
      }
      
      // Also verify with backend if we have a token
      const authToken = localStorage.getItem('authToken');
      if (authToken) {
        const response = await fetch('/api/admin/check-admin', {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('useAdminCheck: Backend admin check:', data);
          setIsAdmin(data.isAdmin);
          
          // Update localStorage if there's a mismatch
          if (data.isAdmin && !roles.includes('admin')) {
            console.log('useAdminCheck: Updating localStorage with admin role');
            localStorage.setItem('user_roles', JSON.stringify(['admin']));
          }
        }
      }
    } catch (error) {
      console.error('useAdminCheck: Error checking admin status:', error);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    console.log('useAdminCheck: Username changed to:', username);
    checkAdminStatus();
  }, [username]);

  // Listen for storage events
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user_roles' || e.key === 'authToken') {
        console.log('useAdminCheck: Storage changed, rechecking admin status');
        checkAdminStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return { isAdmin, isChecking, recheckAdmin: checkAdminStatus };
};