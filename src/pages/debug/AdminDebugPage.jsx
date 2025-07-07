import React, { useState, useEffect } from 'react';
import { Card, Tag, Button, Space, Descriptions, Alert, Divider, message } from 'antd';
import { ArrowLeftOutlined, ReloadOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n';

const AdminDebugPage = () => {
  const navigate = useNavigate();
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
    checkStatus();
  }, []);

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ArrowLeftOutlined 
              style={{ cursor: 'pointer' }} 
              onClick={() => navigate(-1)}
            />
            <span>{t?.('debug.adminPanel') || 'Admin Debug'}</span>
          </div>
        }
        extra={
          <Button 
            icon={<ReloadOutlined />} 
            onClick={checkStatus}
            loading={loading}
          >
            {t?.('common.refresh') || 'Refresh'}
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* Status Overview */}
          <Alert
            message={
              <Space>
                <span>{t?.('debug.adminStatus.currentStatus') || 'Current Status'}:</span>
                {debugInfo.hasAdminRole ? (
                  <>
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    <Tag color="success">{t?.('common.admin') || 'Admin'}</Tag>
                  </>
                ) : (
                  <>
                    <CloseCircleOutlined style={{ color: '#f5222d' }} />
                    <Tag>{t?.('debug.adminStatus.notAdmin') || 'Not Admin'}</Tag>
                  </>
                )}
              </Space>
            }
            type={debugInfo.hasAdminRole ? 'success' : 'info'}
            showIcon
          />

          {/* User Information */}
          <div>
            <Divider orientation="left">{t?.('debug.adminStatus.userInfo') || 'User Information'}</Divider>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label={t?.('debug.adminStatus.email') || 'Email'}>
                {debugInfo.userEmail || (t?.('common.none') || 'None')}
              </Descriptions.Item>
              <Descriptions.Item label={t?.('debug.adminStatus.roles') || 'Roles'}>
                {debugInfo.userRoles?.length > 0 ? (
                  <Space>
                    {debugInfo.userRoles.map(role => (
                      <Tag key={role} color={role === 'admin' ? 'green' : 'default'}>
                        {role}
                      </Tag>
                    ))}
                  </Space>
                ) : (
                  t?.('common.none') || 'None'
                )}
              </Descriptions.Item>
              <Descriptions.Item label={t?.('debug.adminStatus.localStorage') || 'LocalStorage'}>
                {debugInfo.localStorageSize} {t?.('debug.adminStatus.items') || 'items'}
              </Descriptions.Item>
              <Descriptions.Item label={t?.('debug.adminStatus.sessionStorage') || 'SessionStorage'}>
                {debugInfo.sessionStorageSize} {t?.('debug.adminStatus.items') || 'items'}
              </Descriptions.Item>
            </Descriptions>
          </div>

          {/* Token Information */}
          <div>
            <Divider orientation="left">{t?.('debug.adminStatus.tokenInfo') || 'Token Information'}</Divider>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label={t?.('debug.adminStatus.token') || 'Token'}>
                {debugInfo.authTokenExists ? (
                  <Tag color="green">{t?.('debug.adminStatus.exists') || 'Exists'}</Tag>
                ) : (
                  <Tag color="red">{t?.('debug.adminStatus.missing') || 'Missing'}</Tag>
                )}
              </Descriptions.Item>
              {debugInfo.tokenInfo && (
                <>
                  <Descriptions.Item label={t?.('debug.adminStatus.tokenAdmin') || 'Is Admin in Token'}>
                    <Tag color={debugInfo.tokenInfo.is_admin ? 'green' : 'default'}>
                      {debugInfo.tokenInfo.is_admin ? (t?.('common.true') || 'True') : (t?.('common.false') || 'False')}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label={t?.('debug.adminStatus.tokenRoles') || 'Token Roles'}>
                    {debugInfo.tokenInfo.roles?.length > 0 ? (
                      <Space>
                        {debugInfo.tokenInfo.roles.map(role => (
                          <Tag key={role} color={role === 'admin' ? 'green' : 'default'}>
                            {role}
                          </Tag>
                        ))}
                      </Space>
                    ) : (
                      t?.('common.none') || 'None'
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label={t?.('debug.adminStatus.tokenExpiry') || 'Token Expiry'}>
                    {debugInfo.tokenInfo.exp ? 
                      new Date(debugInfo.tokenInfo.exp * 1000).toLocaleString() : 
                      (t?.('common.none') || 'None')
                    }
                  </Descriptions.Item>
                </>
              )}
            </Descriptions>
          </div>

          {/* Quick Actions */}
          <div>
            <Divider orientation="left">{t?.('debug.adminStatus.quickActions') || 'Quick Actions'}</Divider>
            <Space wrap>
              <Button 
                onClick={() => {
                  fetch('/public/check-admin.js').then(r => r.text()).then(eval);
                  message.info('Check Admin script executed - see console for results');
                }}
              >
                {t?.('debug.adminDebug.checkStatus') || 'Check Status'}
              </Button>
              <Button 
                onClick={() => {
                  fetch('/public/fix-admin.js').then(r => r.text()).then(eval);
                  message.success('Fix Admin script executed - see console for results');
                }}
                type="primary"
              >
                {t?.('debug.adminDebug.fixRole') || 'Fix Admin Role'}
              </Button>
              <Button 
                onClick={() => {
                  window.dispatchEvent(new Event('roleUpdate'));
                  window.dispatchEvent(new StorageEvent('storage', {
                    key: 'user_roles',
                    newValue: localStorage.getItem('user_roles'),
                    url: window.location.href
                  }));
                  message.info('Force update triggered');
                }}
              >
                {t?.('debug.adminDebug.forceUpdate') || 'Force Update'}
              </Button>
            </Space>
          </div>

          {/* Last Update */}
          <div style={{ textAlign: 'right', opacity: 0.5 }}>
            <small>{t?.('debug.adminStatus.updated') || 'Updated'}: {debugInfo.timestamp}</small>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default AdminDebugPage;