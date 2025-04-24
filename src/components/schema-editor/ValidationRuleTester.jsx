import React, { useState } from 'react';
import { Card, Row, Col, Button, Alert, Input, Space, Typography, Divider, Table, Tag, Result } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined, RightCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import JsonEditor from './JsonEditor';

const { Text, Title, Paragraph } = Typography;

/**
 * 验证规则测试组件
 * 允许用户通过样例数据测试验证规则是否正常工作
 */
const ValidationRuleTester = ({ schemaName, schema }) => {
  const [testData, setTestData] = useState('');
  const [validationResults, setValidationResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showExampleData, setShowExampleData] = useState(false);
  
  // 生成示例数据
  const generateExampleData = () => {
    if (!schema || !schema.properties) {
      return "{}";
    }
    
    const exampleData = {};
    
    Object.entries(schema.properties).forEach(([key, prop]) => {
      // 根据字段类型生成合适的示例值
      if (prop.example) {
        exampleData[key] = prop.example;
      } else if (prop.type === 'string') {
        if (prop.format === 'email') {
          exampleData[key] = 'example@example.com';
        } else if (prop.format === 'uri') {
          exampleData[key] = 'https://example.com';
        } else if (prop.format === 'date') {
          exampleData[key] = '2025-04-23';
        } else if (prop.format === 'date-time') {
          exampleData[key] = '2025-04-23T14:30:00Z';
        } else if (prop.enum && prop.enum.length > 0) {
          exampleData[key] = prop.enum[0];
        } else {
          exampleData[key] = '示例文本';
        }
      } else if (prop.type === 'number' || prop.type === 'integer') {
        if (prop.minimum !== undefined && prop.maximum !== undefined) {
          exampleData[key] = Math.round((prop.minimum + prop.maximum) / 2);
        } else if (prop.minimum !== undefined) {
          exampleData[key] = prop.minimum + 1;
        } else if (prop.maximum !== undefined) {
          exampleData[key] = prop.maximum - 1;
        } else {
          exampleData[key] = prop.type === 'integer' ? 42 : 42.5;
        }
      } else if (prop.type === 'boolean') {
        exampleData[key] = true;
      } else if (prop.type === 'array') {
        if (prop.items && prop.items.enum && prop.items.enum.length > 0) {
          exampleData[key] = [prop.items.enum[0]];
        } else if (prop.items && prop.items.type === 'string') {
          exampleData[key] = ['示例项1', '示例项2'];
        } else if (prop.items && (prop.items.type === 'number' || prop.items.type === 'integer')) {
          exampleData[key] = [1, 2, 3];
        } else {
          exampleData[key] = ['示例1'];
        }
      } else if (prop.type === 'object' && prop.properties) {
        const nestedExample = {};
        Object.entries(prop.properties).forEach(([nestedKey, nestedProp]) => {
          if (nestedProp.type === 'string') {
            nestedExample[nestedKey] = '嵌套示例';
          } else if (nestedProp.type === 'number' || nestedProp.type === 'integer') {
            nestedExample[nestedKey] = 42;
          } else if (nestedProp.type === 'boolean') {
            nestedExample[nestedKey] = true;
          }
        });
        exampleData[key] = nestedExample;
      }
    });
    
    return JSON.stringify(exampleData, null, 2);
  };
  
  // 显示示例数据
  const handleShowExample = () => {
    setTestData(generateExampleData());
    setShowExampleData(true);
  };
  
  // 处理数据验证
  const handleValidateData = async () => {
    let dataToValidate;
    
    try {
      dataToValidate = JSON.parse(testData);
    } catch (error) {
      setValidationResults({
        valid: false,
        errors: [{
          path: '',
          message: 'JSON格式错误: ' + error.message
        }]
      });
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/schema-editor/schemas/${schemaName}/validate`, {
        data: dataToValidate
      });
      
      setValidationResults(response.data);
    } catch (error) {
      console.error('验证数据错误:', error);
      
      setValidationResults({
        valid: false,
        errors: [{
          path: '',
          message: '验证请求失败: ' + (error.response?.data?.message || error.message)
        }]
      });
    } finally {
      setLoading(false);
    }
  };
  
  // 清空测试结果
  const handleClearResults = () => {
    setValidationResults(null);
  };
  
  // 渲染验证结果
  const renderValidationResults = () => {
    if (!validationResults) return null;
    
    if (validationResults.valid) {
      return (
        <Result
          status="success"
          title="验证通过"
          subTitle="您的数据符合所有验证规则要求"
          icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
        />
      );
    }
    
    const columns = [
      {
        title: '字段路径',
        dataIndex: 'path',
        key: 'path',
        render: (text) => { return text || '(root)'; }
      },
      {
        title: '错误类型',
        dataIndex: 'keyword',
        key: 'keyword',
        render: (text) => { return <Tag color="orange">{text}</Tag>; }
      },
      {
        title: '错误信息',
        dataIndex: 'message',
        key: 'message'
      }
    ];
    
    return (
      <div>
        <Alert
          message="验证失败"
          description="您的数据不符合验证规则要求，请根据以下错误信息进行修改"
          type="error"
          showIcon
          icon={<CloseCircleOutlined />}
          style={{ marginBottom: 16 }}
        />
        
        <Table
          columns={columns}
          dataSource={validationResults.errors}
          pagination={false}
          size="small"
          rowKey={(record, index) => {
            return `error-${index}`;
          }}
        />
        
        <div style={{ marginTop: 16 }}>
          <Text type="secondary">
            <InfoCircleOutlined /> 提示: 修复错误后可以再次点击"验证数据"按钮进行验证
          </Text>
        </div>
      </div>
    );
  };
  
  // 渲染快速示例
  const renderQuickExamples = () => {
    if (!schema || !schema.properties) return null;
    
    const examples = [];
    
    // 找出部分常见字段类型生成示例
    Object.entries(schema.properties).forEach(([key, prop]) => {
      if (prop.type === 'string' && prop.format === 'email') {
        examples.push({
          name: key,
          title: prop.title || key,
          value: 'example@example.com',
          type: 'email'
        });
      } else if (prop.type === 'string' && prop.minLength) {
        examples.push({
          name: key,
          title: prop.title || key,
          value: '至少需要' + prop.minLength + '个字符',
          type: 'minLength'
        });
      } else if ((prop.type === 'number' || prop.type === 'integer') && 
                (prop.minimum !== undefined || prop.maximum !== undefined)) {
        const rangeText = [];
        if (prop.minimum !== undefined) rangeText.push('最小值: ' + prop.minimum);
        if (prop.maximum !== undefined) rangeText.push('最大值: ' + prop.maximum);
        
        examples.push({
          name: key,
          title: prop.title || key,
          value: rangeText.join(', '),
          type: 'range'
        });
      }
    });
    
    if (examples.length === 0) return null;
    
    return (
      <div style={{ marginBottom: 16 }}>
        <Title level={5}>常见验证规则示例:</Title>
        <Row gutter={[16, 16]}>
          {examples.map((example, index) => (
            <Col span={24} md={12} key={example.name}>
              <Card size="small" style={{ 
                background: '#f9f9f9', 
                borderLeft: '3px solid #1890ff',
                height: '100%'
              }}>
                <Space>
                  <RightCircleOutlined style={{ color: '#1890ff' }} />
                  <div>
                    <Text strong>{example.title}</Text>
                    <br />
                    <Text type="secondary">{example.value}</Text>
                  </div>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  };

  return (
    <div>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Alert
          message="数据验证测试"
          description="您可以在此测试数据是否符合验证规则。输入JSON格式的数据并点击'验证数据'按钮，系统将根据当前配置的验证规则进行验证。"
          type="info"
          showIcon
        />
        
        {renderQuickExamples()}
        
        <Divider orientation="left">测试数据</Divider>
        
        <div style={{ marginBottom: 16 }}>
          <JsonEditor 
            value={testData} 
            onChange={setTestData} 
            height="200px"
          />
        </div>
        
        <Space>
          <Button 
            type="primary" 
            onClick={handleValidateData}
            loading={loading}
          >
            验证数据
          </Button>
          <Button 
            onClick={handleShowExample}
          >
            显示示例
          </Button>
          {validationResults && (
            <Button 
              onClick={handleClearResults}
            >
              清空结果
            </Button>
          )}
        </Space>
      </Card>
      
      {validationResults && (
        <Card 
          title="验证结果" 
          bordered={false}
        >
          {renderValidationResults()}
        </Card>
      )}
    </div>
  );
};

export default ValidationRuleTester;