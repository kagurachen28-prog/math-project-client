import React from 'react';
import { Button, Dropdown, Space } from 'antd';
import { BgColorsOutlined, CheckOutlined } from '@ant-design/icons';
import { useTheme, colorThemes, gradientPalette } from '../../context/ThemeContext';

/**
 * ThemeSwitcher组件，用于切换Ant Design的颜色主题
 * @param {Object} props - 组件属性
 * @param {string} props.size - 按钮大小
 * @param {Object} props.style - 额外的样式
 * @param {boolean} props.iconOnly - 是否只显示图标，不显示文本
 * @param {string} props.dropdownPlacement - 下拉菜单的显示方向
 */
const ThemeSwitcher = ({ size = 'middle', style = {}, iconOnly = false, dropdownPlacement = 'bottomRight' }) => {
  // 使用我们自定义的useTheme钩子获取theme上下文
  const { currentTheme, changeTheme, isDarkMode } = useTheme();
  
  // Get the appropriate gradient palette based on dark/light mode
  const currentPalette = isDarkMode ? gradientPalette.dark : gradientPalette.light;
  
  // 下拉菜单项
  const items = colorThemes.map((theme, index) => ({
    key: index.toString(),
    label: (
      <Space>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '4px',
              background: currentPalette[theme.gradientType],
              display: 'inline-block',
              border: '1px solid rgba(0,0,0,0.1)',
              position: 'relative',
            }}
          >
            {currentTheme.name === theme.name && (
              <CheckOutlined 
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: '#fff',
                  textShadow: '0 0 2px rgba(0,0,0,0.5)'
                }}
              />
            )}
          </div>
          <div>
            <div style={{ fontWeight: 'bold' }}>{theme.label}</div>
            <div 
              style={{ 
                width: 16, 
                height: 4, 
                background: theme.colorPrimary, 
                borderRadius: 2,
                marginTop: 2
              }}
            />
          </div>
        </div>
      </Space>
    ),
    onClick: () => changeTheme(index),
  }));

  // Get current theme label
  const currentThemeLabel = currentTheme.label || currentTheme.name;
  
  // 渲染下拉菜单
  return (
    <Dropdown
      menu={{ items }}
      placement={dropdownPlacement}
      arrow
      trigger={['hover']}
    >
      <Button
        type="text"
        icon={<BgColorsOutlined style={{ color: currentTheme.colorPrimary }} />}
        size={size}
        style={{
          border: 'none',
          boxShadow: 'none',
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          ...style
        }}
      >
        {!iconOnly && currentThemeLabel}
      </Button>
    </Dropdown>
  );
};

/**
 * Icon-only variant for compact displays like NavButtonGroup 
 */
export const IconOnlyThemeSwitcher = (props) => {
  return <ThemeSwitcher 
    iconOnly={true} 
    size="large"
    style={{ padding: '8px 6px', minWidth: '40px', height: '36px' }}
    dropdownPlacement="right"
    {...props} 
  />;
};

export default ThemeSwitcher;