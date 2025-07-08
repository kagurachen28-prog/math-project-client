import React, { useState, useEffect } from 'react';
import { Button, Dropdown, Menu, message, Modal, Switch } from 'antd';
import { BugOutlined, ClearOutlined, DashboardOutlined, ExceptionOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';
import LaTeXTestPanel from './LaTeXTestPanel';
import CardsTestPanel from './CardsTestPanel';
import CacheClearPanel from './CacheClearPanel';
import AdminStatusDebugPanel from './AdminStatusDebugPanel';
import ErrorPagesTestPanel from './ErrorPagesTestPanel';
import { clearCache } from '../../api/mathService';

/**
 * 调试菜单组件
 * @param {Object} props - 组件属性
 * @param {boolean} props.iconOnly - 是否只显示图标，不显示文本
 * @param {Object} props.style - 额外的样式对象
 * @param {string} props.dropdownPlacement - 下拉菜单显示方向
 */
const DebugMenu = ({ iconOnly = false, style = {}, dropdownPlacement = 'bottom' }) => {
  const { t } = useI18n();
  const [isTestPanelVisible, setIsTestPanelVisible] = useState(false);
  const [isCardsTestPanelVisible, setIsCardsTestPanelVisible] = useState(false);
  const [isCacheClearPanelVisible, setIsCacheClearPanelVisible] = useState(false);
  const [isAdminStatusPanelVisible, setIsAdminStatusPanelVisible] = useState(false);
  const [isErrorPagesTestPanelVisible, setIsErrorPagesTestPanelVisible] = useState(false);

  const showTestPanel = () => {
    setIsTestPanelVisible(true);
  };

  const hideTestPanel = () => {
    setIsTestPanelVisible(false);
  };

  const showCardsTestPanel = () => {
    setIsCardsTestPanelVisible(true);
  };

  const hideCardsTestPanel = () => {
    setIsCardsTestPanelVisible(false);
  };

  const showCacheClearPanel = () => {
    setIsCacheClearPanelVisible(true);
  };

  const hideCacheClearPanel = () => {
    setIsCacheClearPanelVisible(false);
  };

  const showAdminStatusPanel = () => {
    setIsAdminStatusPanelVisible(true);
  };

  const hideAdminStatusPanel = () => {
    setIsAdminStatusPanelVisible(false);
  };

  const showErrorPagesTestPanel = () => {
    setIsErrorPagesTestPanelVisible(true);
  };

  const hideErrorPagesTestPanel = () => {
    setIsErrorPagesTestPanelVisible(false);
  };

  // Quick clearAll handler for direct menu action
  const handleClearAllCache = () => {
    Modal.confirm({
      title: t('debug.cache.clearAllCache'),
      content: t('debug.cache.clearAllConfirmation'),
      okText: t('common.confirm'),
      cancelText: t('common.cancel'),
      onOk: () => {
        clearCache();
        message.success(t('debug.cache.allCacheCleared'));
      }
    });
  };

  const menuItems = [
    {
      key: 'renderFormula',
      label: t('debug.latexRendering'),
      onClick: showTestPanel,
    },
    {
      key: 'cards',
      label: t('debug.cards'),
      onClick: showCardsTestPanel,
    },
    {
      key: 'adminDebug',
      label: t('debug.adminDebug.title'),
      icon: <DashboardOutlined />,
      onClick: showAdminStatusPanel,
    },
    {
      key: 'errorPages',
      label: t('debug.errorPages') || '错误页面测试',
      icon: <ExceptionOutlined />,
      onClick: showErrorPagesTestPanel,
    },
    {
      key: 'clearCache',
      label: t('debug.cache.cacheManagement'),
      icon: <ClearOutlined />,
      children: [
        {
          key: 'clearCacheDetailed',
          label: t('debug.cache.clearSpecificCache'),
          onClick: showCacheClearPanel,
        },
        {
          key: 'clearAllCache',
          label: t('debug.cache.clearAllCache'),
          danger: true,
          onClick: handleClearAllCache,
        }
      ]
    }
  ];

  return (
    <>
      <Dropdown
        menu={{ items: menuItems }}
        placement={dropdownPlacement}
        trigger={['click']}
        arrow
      >
        <Button 
          icon={<BugOutlined />} 
          type="text"
          style={{ 
            border: 'none',
            boxShadow: 'none',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            ...style
          }}
        >
          {!iconOnly && t('debug.debug')}
        </Button>
      </Dropdown>

      <LaTeXTestPanel
        visible={isTestPanelVisible}
        onClose={hideTestPanel}
      />

      <CardsTestPanel
        visible={isCardsTestPanelVisible}
        onClose={hideCardsTestPanel}
      />
      
      <CacheClearPanel
        visible={isCacheClearPanelVisible}
        onClose={hideCacheClearPanel}
      />
      
      <AdminStatusDebugPanel
        visible={isAdminStatusPanelVisible}
        onClose={hideAdminStatusPanel}
      />
      
      <ErrorPagesTestPanel
        visible={isErrorPagesTestPanelVisible}
        onClose={hideErrorPagesTestPanel}
      />
    </>
  );
};

/**
 * Icon-only variant for compact displays like NavButtonGroup 
 */
export const IconOnlyDebugMenu = (props) => {
  return <DebugMenu 
    iconOnly={true} 
    style={{ padding: '8px 6px', minWidth: '40px', height: '36px' }}
    dropdownPlacement="bottom"
    {...props} 
  />;
};

export default DebugMenu;