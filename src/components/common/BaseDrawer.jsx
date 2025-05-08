import React from 'react';
import { Drawer, Button, Space } from 'antd';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../i18n';

/**
 * 基础抽屉组件
 * 提供统一的UI风格，包括主题色标题和底部关闭按钮
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.title - 抽屉标题
 * @param {boolean} props.open - 控制抽屉是否显示
 * @param {Function} props.onClose - 关闭抽屉的回调函数
 * @param {number} props.width - 抽屉宽度，默认为800
 * @param {React.ReactNode} props.children - 抽屉内容
 * @param {React.ReactNode} props.extraFooter - 额外的按钮，显示在标题右侧
 * @param {Object} props.drawerProps - 传递给Ant Design Drawer组件的其他属性
 */
const BaseDrawer = ({ 
  title, 
  open, 
  onClose, 
  width = 800, 
  children, 
  extraFooter,
  drawerProps = {} 
}) => {
  const { currentTheme } = useTheme();
  const { t } = useI18n();
  
  // 标题样式 - 使用主题主色
  const titleStyle = {
    color: currentTheme.colorPrimary,
    fontWeight: 'bold'
  };
  
  // 自定义标题区域，包含标题和额外按钮
  const customTitle = (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      width: '100%'
    }}>
      <div style={titleStyle}>{title}</div>
      {extraFooter && (
        <Space size="small">
          {extraFooter}
        </Space>
      )}
    </div>
  );
  
  return (
    <Drawer
      title={customTitle}
      open={open}
      onClose={onClose}
      width={width}
      styles={{
        body: { 
          paddingBottom: 80 
        },
        header: {
          borderBottom: `1px solid ${currentTheme.colorPrimary}10`,
          padding: '16px 24px'
        },
        footer: {
          borderTop: `1px solid ${currentTheme.colorPrimary}10`
        }
      }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button 
            type="primary" 
            onClick={onClose}
            style={{ 
              backgroundColor: currentTheme.colorPrimary,
              borderColor: currentTheme.colorPrimary
            }}
          >
            {t('common.close')}
          </Button>
        </div>
      }
      {...drawerProps}
    >
      {children}
    </Drawer>
  );
};

export default BaseDrawer;