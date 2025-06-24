import React from 'react';
import { Space, Input, Badge, Tooltip } from 'antd';
import { SearchOutlined, BellOutlined } from '@ant-design/icons';
import SettingsDropdown from './SettingsDropdown';
import { useI18n } from '../../i18n';
import './HeaderActions.css';

const HeaderActions = ({ showSearch = false, showNotifications = false }) => {
  const { t } = useI18n();

  return (
    <Space size={16} className="header-actions">
      {showSearch && (
        <Tooltip title={t?.('common.search') || 'Search'}>
          <Input
            prefix={<SearchOutlined />}
            placeholder={t?.('common.searchPlaceholder') || 'Search...'}
            style={{ 
              width: 200,
              borderRadius: 20,
            }}
            className="header-search"
          />
        </Tooltip>
      )}
      
      {showNotifications && (
        <Tooltip title={t?.('common.notifications') || 'Notifications'}>
          <Badge count={0} showZero={false}>
            <div className="header-action-button">
              <BellOutlined style={{ fontSize: 18 }} />
            </div>
          </Badge>
        </Tooltip>
      )}
      
      <SettingsDropdown />
    </Space>
  );
};

export default HeaderActions;