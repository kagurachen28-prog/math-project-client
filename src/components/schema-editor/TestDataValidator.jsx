import React, { useState } from 'react';
import { Card, Button, Alert, Space, Typography, Divider, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, CodeOutlined } from '@ant-design/icons';
import axios from 'axios';
import JsonEditor from './JsonEditor';

const { Title, Text } = Typography;

/**
 * 数据验证测试组件，用于测试JSON数据是否符合Schema规则
 */
const TestDataValidator = ({ schemaName, schema }) => {
  const [testData, setTestData] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);

  // 处理JSON数据变化
  const handleDataChange = (value) => {
    setTestData(value);
    // 清除上一次的验证结果
    setValidationResult(null);
  };

  // 验证数据
  const validateData = async () => {
    if (!testData) {
      message.warning('请先输入测试数据');
      return;
    }

    // 解析JSON数据
    let jsonData;
    try {
      jsonData = JSON.parse(testData);
    } catch (error) {
      message.error('JSON格式错误，请检查语法');
      return;
    }

    try {
      setValidating(true);
      const response = await axios.post(`/api/schema-editor/validate/${schemaName}`, {
        data: jsonData
      });

      if (response.data) {
        setValidationResult(response.data);
      } else {
        message.error('验证请求失败');
      }
    } catch (error) {
      console.error('验证数据错误:', error);
      message.error('验证失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setValidating(false);
    }
  };

  // 生成示例数据
  const generateSampleData = () => {
    if (!schema) {
      message.warning('Schema信息不完整');
      return;
    }

    try {
      // 简单的示例数据生成
      const sampleData = generateExampleFromSchema(schema);
      setTestData(JSON.stringify(sampleData, null, 2));
      // 清除上一次的验证结果
      setValidationResult(null);
    } catch (error) {
      console.error('生成示例数据错误:', error);
      message.error('生成示例数据失败');
    }
  };

  // 从Schema生成示例数据
  const generateExampleFromSchema = (schema) => {
    if (!schema || !schema.type) {
      return {};
    }

    if (schema.type === 'object') {
      const result = {};
      const properties = schema.properties || {};

      for (const propName in properties) {
        const propSchema = properties[propName];
        result[propName] = generateExampleValue(propSchema);
      }

      return result;
    }

    return generateExampleValue(schema);
  };

  // 生成不同类型的示例值
  const generateExampleValue = (schema) => {
    if (!schema || !schema.type) {
      return null;
    }

    switch (schema.type) {
      case 'string':
        if (schema.enum && schema.enum.length > 0) {
          return schema.enum[0];
        }
        if (schema.format === 'email') {
          return 'example@example.com';
        }
        if (schema.format === 'uri') {
          return 'https://example.com';
        }
        if (schema.format === 'date') {
          return '2023-01-01';
        }
        if (schema.format === 'date-time') {
          return '2023-01-01T12:00:00Z';
        }
        return schema.example || schema.default || '示例文本';

      case 'number':
      case 'integer':
        if (schema.enum && schema.enum.length > 0) {
          return schema.enum[0];
        }
        if (schema.minimum !== undefined) {
          return schema.minimum;
        }
        return schema.example || schema.default || 0;

      case 'boolean':
        return schema.example || schema.default || true;

      case 'array':
        if (!schema.items) {
          return [];
        }
        // 只生成一个示例项
        return [generateExampleValue(schema.items)];

      case 'object':
        return generateExampleFromSchema(schema);

      default:
        return null;
    }
  };

  // 渲染验证结果
  const renderValidationResult = () => {
    if (!validationResult) {
      return null;
    }

    const isValid = validationResult.valid;

    return (
      <div>
        <Divider orientation="left">验证结果</Divider>
        {isValid ? (
          <Alert
            message="验证通过"
            description="数据符合Schema验证规则"
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
          />
        ) : (
          <div>
            <Alert
              message="验证失败"
              description="数据不符合Schema验证规则，请检查以下错误："
              type="error"
              showIcon
              icon={<CloseCircleOutlined />}
              style={{ marginBottom: 16 }}
            />
            {validationResult.errors && validationResult.errors.length > 0 && (
              <ul className="error-list">
                {validationResult.errors.map((error, index) => (
                  <li key={index}>
                    <Text type="danger">
                      字段 <Text code>{error.path || '根对象'}</Text>：
                      {error.message}
                    </Text>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <Title level={4}>测试数据验证</Title>
      <Text type="secondary">
        在下方输入JSON数据，点击"验证"按钮检查数据是否符合Schema的验证规则
      </Text>

      <div style={{ marginTop: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button
            type="primary"
            onClick={validateData}
            loading={validating}
            disabled={!testData}
          >
            验证数据
          </Button>
          <Button
            icon={<CodeOutlined />}
            onClick={generateSampleData}
          >
            生成示例数据
          </Button>
        </Space>

        <Card title="测试数据 (JSON)">
          <JsonEditor
            value={testData}
            onChange={handleDataChange}
            height="250px"
          />
        </Card>

        {renderValidationResult()}
      </div>
    </div>
  );
};

export default TestDataValidator;