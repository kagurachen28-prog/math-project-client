import React from 'react';
import { Button, Dropdown, Space, Tooltip } from 'antd';
import { BgColorsOutlined, CheckOutlined } from '@ant-design/icons';
import { useTheme, colorThemes } from '../../context/ThemeContext';

/**
 * ThemeSwitcher组件，用于切换Ant Design的颜色主题
 * @param {Object} props - 组件属性
 * @param {string} props.size - 按钮大小
 * @param {Object} props.style - 额外的样式
 */
const ThemeSwitcher = ({ size = 'middle', style = {} }) => {
  // 使用我们自定义的useTheme钩子获取theme上下文
  const { currentTheme, changeTheme } = useTheme();
  
  // 下拉菜单项
  const items = colorThemes.map((theme, index) => ({
    key: index.toString(),
    label: (
      <Space>
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: theme.colorPrimary,
            display: 'inline-block',
            marginRight: 8,
          }}
        />
        <span>{theme.name}</span>
        {currentTheme.colorPrimary === theme.colorPrimary && <CheckOutlined />}
      </Space>
    ),
    onClick: () => changeTheme(index),
  }));

  // 渲染下拉菜单
  return (
    <Dropdown
      menu={{ items }}
      placement="bottomRight"
      arrow
      trigger={['click']}
    >
      <Tooltip title="更换主题颜色">
        <Button
          type="text"
          icon={<BgColorsOutlined />}
          size={size}
          style={style}
        />
      </Tooltip>
    </Dropdown>
  );
};

export default ThemeSwitcher;