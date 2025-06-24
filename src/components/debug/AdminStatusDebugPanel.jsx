import React, { useState, useEffect } from 'react';
import { Tag, Button, Space, Descriptions, Alert, Divider } from 'antd';
import { ReloadOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';
import BaseDrawer from '../common/BaseDrawer';

const AdminStatusDebugPanel = ({ visible, onClose }) => {
  const { t } = useI18n();
  const [debugInfo, setDebugInfo] = useState({});
  const [loading, setLoading] = useState(false);

  const checkStatus = async () => {
    setLoading(true);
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
      timestamp: new Date().toLocaleTimeString(),
      localStorageSize: Object.keys(localStorage).length,
      sessionStorageSize: Object.keys(sessionStorage).length,
    });
    setLoading(false);
  };

  useEffect(() => {
    if (visible) {
      checkStatus();
    }

    const handleStorageChange = () => {
      if (visible) {
        console.log('Storage changed, rechecking admin status');
        checkStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('roleUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('roleUpdate', handleStorageChange);
    };
  }, [visible]);

  const extraFooter = (
    <Button 
      icon={<ReloadOutlined />} 
      onClick={checkStatus}
      loading={loading}
    >
      {t('common.refresh')}
    </Button>
  );

  return (
    <BaseDrawer
      title={t('debug.adminStatus.title')}
      open={visible}
      onClose={onClose}
      width={600}
      extraFooter={extraFooter}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* Status Overview */}
        <Alert
          message={
            <Space>
              <span>{t('debug.adminStatus.currentStatus')}:</span>
              {debugInfo.hasAdminRole ? (
                <>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Tag color="success">{t('common.admin')}</Tag>
                </>
              ) : (
                <>
                  <CloseCircleOutlined style={{ color: '#f5222d' }} />
                  <Tag>{t('debug.adminStatus.notAdmin')}</Tag>
                </>
              )}
            </Space>
          }
          type={debugInfo.hasAdminRole ? 'success' : 'info'}
          showIcon
        />

        {/* User Information */}
        <div>
          <Divider orientation="left">{t('debug.adminStatus.userInfo')}</Divider>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label={t('debug.adminStatus.email')}>
              {debugInfo.userEmail || t('common.none')}
            </Descriptions.Item>
            <Descriptions.Item label={t('debug.adminStatus.roles')}>
              {debugInfo.userRoles?.length > 0 ? (
                <Space>
                  {debugInfo.userRoles.map(role => (
                    <Tag key={role} color={role === 'admin' ? 'green' : 'default'}>
                      {role}
                    </Tag>
                  ))}
                </Space>
              ) : (
                t('common.none')
              )}
            </Descriptions.Item>
            <Descriptions.Item label={t('debug.adminStatus.localStorage')}>
              {debugInfo.localStorageSize} {t('debug.adminStatus.items')}
            </Descriptions.Item>
            <Descriptions.Item label={t('debug.adminStatus.sessionStorage')}>
              {debugInfo.sessionStorageSize} {t('debug.adminStatus.items')}
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* Token Information */}
        <div>
          <Divider orientation="left">{t('debug.adminStatus.tokenInfo')}</Divider>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label={t('debug.adminStatus.token')}>
              {debugInfo.authTokenExists ? (
                <Tag color="green">{t('debug.adminStatus.exists')}</Tag>
              ) : (
                <Tag color="red">{t('debug.adminStatus.missing')}</Tag>
              )}
            </Descriptions.Item>
            {debugInfo.tokenInfo && (
              <>
                <Descriptions.Item label={t('debug.adminStatus.tokenAdmin')}>
                  <Tag color={debugInfo.tokenInfo.is_admin ? 'green' : 'default'}>
                    {debugInfo.tokenInfo.is_admin ? t('common.true') : t('common.false')}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label={t('debug.adminStatus.tokenRoles')}>
                  {debugInfo.tokenInfo.roles?.length > 0 ? (
                    <Space>
                      {debugInfo.tokenInfo.roles.map(role => (
                        <Tag key={role} color={role === 'admin' ? 'green' : 'default'}>
                          {role}
                        </Tag>
                      ))}
                    </Space>
                  ) : (
                    t('common.none')
                  )}
                </Descriptions.Item>
                <Descriptions.Item label={t('debug.adminStatus.tokenExpiry')}>
                  {debugInfo.tokenInfo.exp ? 
                    new Date(debugInfo.tokenInfo.exp * 1000).toLocaleString() : 
                    t('common.none')
                  }
                </Descriptions.Item>
              </>
            )}
          </Descriptions>
        </div>

        {/* Quick Actions */}
        <div>
          <Divider orientation="left">{t('debug.adminStatus.quickActions')}</Divider>
          <Space wrap>
            <Button 
              onClick={() => {
                fetch('/public/check-admin.js').then(r => r.text()).then(eval);
                console.log('Check Admin script executed - see console for results');
              }}
            >
              {t('debug.adminDebug.checkStatus')}
            </Button>
            <Button 
              onClick={() => {
                fetch('/public/fix-admin.js').then(r => r.text()).then(eval);
                console.log('Fix Admin script executed - see console for results');
              }}
              type="primary"
            >
              {t('debug.adminDebug.fixRole')}
            </Button>
            <Button 
              onClick={() => {
                window.dispatchEvent(new Event('roleUpdate'));
                window.dispatchEvent(new StorageEvent('storage', {
                  key: 'user_roles',
                  newValue: localStorage.getItem('user_roles'),
                  url: window.location.href
                }));
              }}
            >
              {t('debug.adminDebug.forceUpdate')}
            </Button>
          </Space>
        </div>

        {/* Last Update */}
        <div style={{ textAlign: 'right', opacity: 0.5 }}>
          <small>{t('debug.adminStatus.updated')}: {debugInfo.timestamp}</small>
        </div>
      </Space>
    </BaseDrawer>
  );
};

export default AdminStatusDebugPanel;