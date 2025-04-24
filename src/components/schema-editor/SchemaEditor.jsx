import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Tabs, Button, message, Space, Typography, Spin, Radio, Tooltip } from 'antd';
import { ArrowLeftOutlined, DatabaseOutlined, UserOutlined, CodeOutlined } from '@ant-design/icons';
import axios from 'axios';
import SchemaFieldTree from './SchemaFieldTree';
import RuleEditor from './RuleEditor';
import UserFriendlyRuleEditor from './UserFriendlyRuleEditor';
import TestDataValidator from './TestDataValidator';
import ValidationRuleTester from './ValidationRuleTester';

const { Title } = Typography;
const { TabPane } = Tabs;

/**
 * Schema编辑器主组件 - 包含字段树、规则编辑和测试验证
 */
const SchemaEditor = () => {
  const { schemaName } = useParams();
  const navigate = useNavigate();
  
  const [schema, setSchema] = useState(null);
  const [selectedField, setSelectedField] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rules');
  const [userMode, setUserMode] = useState('simplified'); // 'simplified' 或 'technical'
  
  useEffect(() => {
    if (schemaName) {
      fetchSchemaDetails();
    }
  }, [schemaName]);

  // 获取Schema详细信息
  const fetchSchemaDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/schema-editor/schemas/${schemaName}`);
      
      if (response.data.status === 'success') {
        setSchema(response.data);
      } else {
        message.error('获取Schema详情失败');
      }
    } catch (error) {
      console.error('获取Schema详情错误:', error);
      message.error('获取Schema详情失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // 处理字段选择
  const handleFieldSelect = (fieldData) => {
    setSelectedField(fieldData);
    setActiveTab('rules'); // 切换到规则编辑标签页
  };

  // 处理规则更新
  const handleRulesUpdate = async () => {
    await fetchSchemaDetails(); // 重新加载Schema数据
    message.success('规则更新成功');
  };

  // 返回Schema列表
  const handleBackToList = () => {
    navigate('/admin/schema-editor');
  };
  
  // 切换用户模式
  const handleUserModeChange = (e) => {
    setUserMode(e.target.value);
  };

  return (
    <Card style={{ minHeight: '80vh' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* 标题区域 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={handleBackToList}
            >
              返回列表
            </Button>
            <DatabaseOutlined style={{ fontSize: 24 }} />
            <Title level={2} style={{ margin: 0 }}>
              {loading ? '加载中...' : `${schema?.title || schemaName} 验证规则编辑`}
            </Title>
          </Space>
          
          <Radio.Group 
            value={userMode} 
            onChange={handleUserModeChange}
            optionType="button" 
            buttonStyle="solid"
          >
            <Tooltip title="适合非技术用户的简化界面">
              <Radio.Button value="simplified">
                <UserOutlined /> 简易模式
              </Radio.Button>
            </Tooltip>
            <Tooltip title="面向开发人员的技术界面">
              <Radio.Button value="technical">
                <CodeOutlined /> 技术模式
              </Radio.Button>
            </Tooltip>
          </Radio.Group>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <p>正在加载Schema详情...</p>
          </div>
        ) : (
          <div style={{ display: 'flex', minHeight: '500px' }}>
            {/* 左侧字段树 */}
            <div style={{ width: '25%', borderRight: '1px solid #f0f0f0', paddingRight: '16px' }}>
              <SchemaFieldTree 
                schema={schema?.uiSchema} 
                onSelectField={handleFieldSelect}
                selectedField={selectedField}
              />
            </div>
            
            {/* 右侧内容区 */}
            <div style={{ width: '75%', paddingLeft: '16px' }}>
              <Tabs 
                activeKey={activeTab} 
                onChange={setActiveTab}
              >
                <TabPane tab="编辑规则" key="rules">
                  {userMode === 'simplified' ? (
                    <UserFriendlyRuleEditor 
                      schemaName={schemaName}
                      field={selectedField}
                      onUpdate={handleRulesUpdate}
                    />
                  ) : (
                    <RuleEditor 
                      schemaName={schemaName}
                      field={selectedField}
                      onUpdate={handleRulesUpdate}
                    />
                  )}
                </TabPane>
                <TabPane tab="测试验证" key="test">
                  {userMode === 'simplified' ? (
                    <ValidationRuleTester 
                      schemaName={schemaName}
                      schema={schema?.originalSchema}
                    />
                  ) : (
                    <TestDataValidator 
                      schemaName={schemaName}
                      schema={schema?.originalSchema}
                    />
                  )}
                </TabPane>
              </Tabs>
            </div>
          </div>
        )}
      </Space>
    </Card>
  );
};

export default SchemaEditor;