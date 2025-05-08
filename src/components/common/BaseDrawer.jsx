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
 * @param {React.ReactNode} props.extraFooter - 在关闭按钮旁边显示的额外内容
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
  const { locale, t } = useI18n();
  
  // 标题样式 - 使用主题主色
  const titleStyle = {
    color: currentTheme.colorPrimary,
    fontWeight: 'bold'
  };
  
  // 底部按钮文字
  const closeText = locale === 'zh' ? '关闭' : 'Close';
  
  return (
    <Drawer
      title={<div style={titleStyle}>{title}</div>}
      open={open}
      onClose={onClose}
      width={width}
      styles={{
        body: { 
          paddingBottom: 80 
        },
        header: {
          borderBottom: `1px solid ${currentTheme.colorPrimary}10`
        },
        footer: {
          borderTop: `1px solid ${currentTheme.colorPrimary}10`
        }
      }}
      footer={
        <Space>
          {extraFooter}
          <Button 
            type="primary" 
            onClick={onClose}
            style={{ 
              backgroundColor: currentTheme.colorPrimary,
              borderColor: currentTheme.colorPrimary
            }}
          >
            {t?.('common.close') || closeText}
          </Button>
        </Space>
      }
      {...drawerProps}
    >
      {children}
    </Drawer>
  );
};

export default BaseDrawer; 