import React, { useState } from 'react';
import { Button, Dropdown } from 'antd';
import { BugOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';
import LaTeXTestPanel from './LaTeXTestPanel';
import CardsTestPanel from './CardsTestPanel';

/**
 * 调试菜单组件
 * @param {Object} props - 组件属性
 * @param {boolean} props.iconOnly - 是否只显示图标，不显示文本
 * @param {Object} props.style - 额外的样式对象
 * @param {string} props.dropdownPlacement - 下拉菜单显示方向
 */
const DebugMenu = ({ iconOnly = false, style = {}, dropdownPlacement = 'bottomRight' }) => {
  const { locale } = useI18n();
  const [isTestPanelVisible, setIsTestPanelVisible] = useState(false);
  const [isCardsTestPanelVisible, setIsCardsTestPanelVisible] = useState(false);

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

  const menuItems = [
    {
      key: 'renderFormula',
      label: 'Latex Rendering',
      onClick: showTestPanel,
    },
    {
      key: 'cards',
      label: locale === 'zh' ? '卡片组件' : 'Cards',
      onClick: showCardsTestPanel,
    },
    // Add more debug menu items as needed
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
          {!iconOnly && (locale === 'zh' ? '调试' : 'Debug')}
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
    dropdownPlacement="right"
    {...props} 
  />;
};

export default DebugMenu;