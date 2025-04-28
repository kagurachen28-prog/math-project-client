import React, { useState } from 'react';
import { Button, Dropdown } from 'antd';
import { BugOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';
import LaTeXTestPanel from './LaTeXTestPanel';

const DebugMenu = () => {
  const { locale } = useI18n();
  const [isTestPanelVisible, setIsTestPanelVisible] = useState(false);

  const showTestPanel = () => {
    setIsTestPanelVisible(true);
  };

  const hideTestPanel = () => {
    setIsTestPanelVisible(false);
  };

  const menuItems = [
    {
      key: 'renderFormula',
      label: 'Latex Rendering',
      onClick: showTestPanel,
    },
    // Add more debug menu items as needed
  ];

  return (
    <>
      <Dropdown
        menu={{ items: menuItems }}
        placement="bottomRight"
        trigger={['click']}
      >
        <Button 
          icon={<BugOutlined />} 
          type="text"
          style={{ marginRight: 8 }}
        >
          {locale === 'zh' ? '调试' : 'Debug'}
        </Button>
      </Dropdown>

      <LaTeXTestPanel
        visible={isTestPanelVisible}
        onClose={hideTestPanel}
      />
    </>
  );
};

export default DebugMenu;