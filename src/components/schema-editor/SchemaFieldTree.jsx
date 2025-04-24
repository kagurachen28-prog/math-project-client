import React, { useState } from 'react';
import { Tree, Typography, Empty, Badge } from 'antd';
import { 
  FileOutlined, 
  FolderOutlined, 
  NumberOutlined,
  FontSizeOutlined,
  ClockCircleOutlined,
  CheckSquareOutlined,
  BarsOutlined,
  CodeOutlined
} from '@ant-design/icons';

const { Text } = Typography;

/**
 * Schema字段树组件，展示Schema中的所有字段结构
 */
const SchemaFieldTree = ({ schema, onSelectField, selectedField }) => {
  const [expandedKeys, setExpandedKeys] = useState([]);

  if (!schema || !schema.fields || schema.fields.length === 0) {
    return (
      <Empty
        description="没有可用的Schema字段"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  // 处理树节点展开/折叠
  const onExpand = (expandedKeysValue) => {
    setExpandedKeys(expandedKeysValue);
  };

  // 处理树节点选择
  const onSelect = (selectedKeys, info) => {
    if (selectedKeys.length > 0) {
      const fieldPath = selectedKeys[0];
      const fieldData = findFieldByPath(schema.fields, fieldPath);
      if (fieldData) {
        onSelectField(fieldData);
      }
    }
  };

  // 根据路径查找字段数据
  const findFieldByPath = (fields, path) => {
    for (const field of fields) {
      if (field.path === path) {
        return field;
      }
      
      // 检查嵌套字段
      if (field.fields && field.fields.length > 0) {
        const nestedField = findFieldByPath(field.fields, path);
        if (nestedField) {
          return nestedField;
        }
      }
    }
    return null;
  };

  // 获取字段类型图标
  const getFieldTypeIcon = (type, format) => {
    switch (type) {
      case 'string':
        if (format === 'date' || format === 'date-time' || format === 'time') {
          return <ClockCircleOutlined />;
        }
        return <FontSizeOutlined />;
      case 'number':
      case 'integer':
        return <NumberOutlined />;
      case 'boolean':
        return <CheckSquareOutlined />;
      case 'array':
        return <BarsOutlined />;
      case 'object':
        return <FolderOutlined />;
      default:
        return <CodeOutlined />;
    }
  };

  // 递归构建树节点
  const buildTreeNodes = (fields, parentKey = '') => {
    return fields.map(field => {
      const key = field.path;
      const title = (
        <span>
          {field.required ? (
            <Badge count="*" size="small" style={{ backgroundColor: '#ff4d4f' }} offset={[5, 0]}>
              <Text strong={key === selectedField?.path}>
                {field.title || field.name}
              </Text>
            </Badge>
          ) : (
            <Text strong={key === selectedField?.path}>
              {field.title || field.name}
            </Text>
          )}
          <Text type="secondary" style={{ marginLeft: 8 }}>
            {field.type || 'unknown'}
            {field.format ? ` (${field.format})` : ''}
          </Text>
        </span>
      );
      
      const icon = getFieldTypeIcon(field.type, field.format);
      
      // 判断是否有子字段
      if (field.fields && field.fields.length > 0) {
        return {
          key,
          title,
          icon,
          children: buildTreeNodes(field.fields, key),
        };
      }
      
      return {
        key,
        title,
        icon: field.type === 'object' ? <FolderOutlined /> : <FileOutlined />,
        isLeaf: true,
      };
    });
  };

  const treeData = buildTreeNodes(schema.fields);

  return (
    <div>
      <h3>Schema字段</h3>
      <Tree
        showIcon
        defaultExpandAll
        expandedKeys={expandedKeys}
        onExpand={onExpand}
        onSelect={onSelect}
        treeData={treeData}
        selectedKeys={selectedField ? [selectedField.path] : []}
      />
    </div>
  );
};

export default SchemaFieldTree;