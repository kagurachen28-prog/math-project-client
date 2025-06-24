import React, { useState, useEffect } from 'react';
import { Tag, Button, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';

const AdminStatusDebug = () => {
  const { t } = useI18n();
  const [debugInfo, setDebugInfo] = useState({});

  const checkStatus = () => {
    const authToken = localStorage.getItem('authToken');
    const userRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
    const userEmail = localStorage.getItem('user_email');
    
    let tokenInfo = null;
    if (authToken) {
      try {
        const parts = authToken.split('.');
        if (parts.length === 3) {
          tokenInfo = JSON.parse(atob(parts[1]));
        }
      } catch (e) {
        console.error('Error decoding token:', e);
      }
    }

    setDebugInfo({
      userEmail,
      userRoles,
      hasAdminRole: userRoles.includes('admin'),
      authTokenExists: !!authToken,
      tokenInfo,
      timestamp: new Date().toLocaleTimeString()
    });
  };

  useEffect(() => {
    checkStatus();

    const handleStorageChange = () => {
      console.log('Storage changed, rechecking admin status');
      checkStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('roleUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('roleUpdate', handleStorageChange);
    };
  }, []);

  if (process.env.NODE_ENV === 'production') {
    return null; // Don't show in production
  }

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: 10, 
      right: 10, 
      background: 'rgba(0,0,0,0.8)', 
      color: 'white', 
      padding: 10,
      borderRadius: 4,
      fontSize: 12,
      zIndex: 1000,
      maxWidth: 300,
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
    }}>
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{t('debug.adminStatus.title')}</strong>
          <Button 
            size="small" 
            icon={<ReloadOutlined />} 
            onClick={checkStatus}
            type="text"
            style={{ color: 'white' }}
          />
        </div>
        <div>{t('debug.adminStatus.email')}: {debugInfo.userEmail || t('common.none')}</div>
        <div>
          {t('debug.adminStatus.roles')}: {debugInfo.userRoles?.join(', ') || t('common.none')}
          {debugInfo.hasAdminRole && <Tag color="green" style={{ marginLeft: 8 }}>{t('common.admin')}</Tag>}
        </div>
        <div>{t('debug.adminStatus.token')}: {debugInfo.authTokenExists ? t('debug.adminStatus.exists') : t('debug.adminStatus.missing')}</div>
        {debugInfo.tokenInfo && (
          <>
            <div>{t('debug.adminStatus.tokenAdmin')}: {debugInfo.tokenInfo.is_admin ? t('common.true') : t('common.false')}</div>
            <div>{t('debug.adminStatus.tokenRoles')}: {debugInfo.tokenInfo.roles?.join(', ') || t('common.none')}</div>
          </>
        )}
        <div style={{ opacity: 0.5 }}>{t('debug.adminStatus.updated')}: {debugInfo.timestamp}</div>
      </Space>
    </div>
  );
};

export default AdminStatusDebug;