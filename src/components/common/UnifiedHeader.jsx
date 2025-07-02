import React from 'react';
import { Layout, Space, Avatar, Dropdown } from 'antd';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n';
import SettingsDropdown from './SettingsDropdown';
import './UnifiedHeader.css';

const UnifiedHeader = ({ 
  showLogo = true, 
  title = '',
  showUserInfo = true,
  className = '',
  style = {},
  extra = null 
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const i18n = useI18n();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: i18n.t('header.profile'),
      onClick: () => navigate('/profile')
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: i18n.t('header.logout'),
      onClick: handleLogout
    }
  ];

  const getUserDisplayName = () => {
    if (user?.email) return user.email;
    if (user?.username) return user.username;
    return i18n.t('header.user');
  };

  const getUserAvatar = () => {
    if (user?.avatar) return user.avatar;
    return null;
  };

  return (
    <Layout.Header className={`unified-header ${className}`} style={style}>
      <div className="unified-header-left">
        {showLogo && (
          <div className="unified-header-logo">
            <img src="/logo192.png" alt="Logo" />
          </div>
        )}
        {title && <h2 className="unified-header-title">{title}</h2>}
      </div>
      
      <div className="unified-header-right">
        <Space size="middle">
          {extra}
          <SettingsDropdown />
          {showUserInfo && user && (
            <Dropdown 
              menu={{ items: userMenuItems }} 
              placement="bottomRight"
              trigger={['click']}
            >
              <Space className="unified-header-user" style={{ cursor: 'pointer' }}>
                <Avatar 
                  src={getUserAvatar()} 
                  icon={!getUserAvatar() && <UserOutlined />}
                  size="default"
                />
                <span className="unified-header-username">{getUserDisplayName()}</span>
              </Space>
            </Dropdown>
          )}
        </Space>
      </div>
    </Layout.Header>
  );
};

export default UnifiedHeader;