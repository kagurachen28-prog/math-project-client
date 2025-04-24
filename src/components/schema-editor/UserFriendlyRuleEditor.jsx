import React, { useState, useEffect } from 'react';
import { Form, Button, Select, Input, InputNumber, Switch, Table, Space, Empty, Card, Tag, message, 
         Popconfirm, Tooltip, Alert, Steps, Collapse, Radio, Typography, Row, Col, Divider } from 'antd';
import { DeleteOutlined, InfoCircleOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;
const { Step } = Steps;
const { Panel } = Collapse;
const { Title, Text, Paragraph } = Typography;

/**
 * 面向非技术用户的验证规则编辑器组件
 * 提供了更友好的交互和指导，简化了验证规则的创建流程
 */
const UserFriendlyRuleEditor = ({ schemaName, field, onUpdate }) => {
  const [ruleTypes, setRuleTypes] = useState({});
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [showHelpCard, setShowHelpCard] = useState(true);
  
  // 常用规则推荐
  const commonRulesByType = {
    'string': ['required', 'minLength', 'maxLength', 'format:email'],
    'number': ['required', 'minimum', 'maximum'],
    'integer': ['required', 'minimum', 'maximum'],
    'boolean': ['required'],
    'array': ['required', 'minItems', 'maxItems'],
    'object': ['required']
  };
  
  // 规则的友好描述
  const friendlyDescriptions = {
    'required': '此字段必须提供值，不能为空',
    'minLength': '限制文本最小长度，防止输入太短的内容',
    'maxLength': '限制文本最大长度，防止输入过长的内容',
    'format': '按特定格式验证，如电子邮箱、网址、日期等',
    'format:email': '验证输入的是有效的电子邮箱地址',
    'format:uri': '验证输入的是有效的网址',
    'format:date': '验证输入的是有效的日期格式(如 YYYY-MM-DD)',
    'pattern': '使用自定义规则验证文本格式',
    'minimum': '设置数字的最小值',
    'maximum': '设置数字的最大值',
    'exclusiveMinimum': '设置数字必须大于(不包含)此值',
    'exclusiveMaximum': '设置数字必须小于(不包含)此值',
    'multipleOf': '设置数字必须是指定值的整数倍',
    'minItems': '设置数组至少需要包含的项目数量',
    'maxItems': '设置数组最多可以包含的项目数量',
    'uniqueItems': '设置数组中的所有项目必须是唯一的',
    'enum': '限制该字段的值必须是指定选项之一'
  };
  
  // 加载规则类型
  useEffect(() => {
    fetchRuleTypes();
  }, [fetchRuleTypes]);
  
  // 表单初始化
  useEffect(() => {
    form.resetFields();
    setCurrentStep(0);
  }, [field, form]);
  
  // 获取可用的规则类型
  const fetchRuleTypes = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/schema-editor/rule-types');
      
      if (response.data.status === 'success') {
        setRuleTypes(response.data.ruleTypes || {});
        
        // 构建规则描述对象
        const descriptions = {};
        Object.values(response.data.ruleTypes || {}).forEach(category => {
          category.options.forEach(option => {
            descriptions[option.value] = option.description || friendlyDescriptions[option.value] || '';
          });
        });
      } else {
        message.error('获取规则类型失败');
      }
    } catch (error) {
      console.error('获取规则类型错误:', error);
      message.error('获取规则类型失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };
  
  // 处理规则提交
  const handleAddRule = async (values) => {
    if (!field || !schemaName) {
      message.error('请先选择字段');
      return;
    }
    
    try {
      setLoading(true);
      
      let ruleValue = values.ruleValue;
      let ruleType = values.ruleType;
      
      // 处理组合的格式规则
      if (ruleType && ruleType.startsWith('format:')) {
        ruleType = 'format';
        ruleValue = values.ruleType.split(':')[1];
      }
      
      // 特殊处理某些类型的值
      if (values.inputType === 'number') {
        ruleValue = Number(ruleValue);
      } else if (values.inputType === 'boolean') {
        ruleValue = Boolean(ruleValue);
      } else if (values.inputType === 'array') {
        try {
          ruleValue = JSON.parse(ruleValue);
          if (!Array.isArray(ruleValue)) {
            ruleValue = [ruleValue];
          }
        } catch (e) {
          ruleValue = ruleValue.split(',').map(item => item.trim());
        }
      }
      
      const response = await axios.post(`/api/schema-editor/schemas/${schemaName}/rules`, {
        fieldPath: field.path,
        ruleType: ruleType,
        ruleValue: ruleValue
      });
      
      if (response.data.status === 'success') {
        message.success('添加规则成功');
        form.resetFields();
        setCurrentStep(0);
        if (onUpdate) onUpdate();
      } else {
        message.error('添加规则失败');
      }
    } catch (error) {
      console.error('添加规则错误:', error);
      message.error('添加规则失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };
  
  // 处理删除规则
  const handleDeleteRule = async (rule) => {
    if (!field || !schemaName) {
      message.error('字段信息不完整');
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await axios.delete(`/api/schema-editor/schemas/${schemaName}/rules/${rule.type}`, {
        data: {
          fieldPath: field.path
        }
      });
      
      if (response.data.status === 'success') {
        message.success('删除规则成功');
        if (onUpdate) onUpdate();
      } else {
        message.error('删除规则失败');
      }
    } catch (error) {
      console.error('删除规则错误:', error);
      message.error('删除规则失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };
  
  // 根据规则类型获取输入组件
  const getRuleValueInput = (inputType, ruleType) => {
    if (ruleType && ruleType.startsWith('format:')) {
      return null; // 对于预设格式不需要额外输入
    }
    
    switch (inputType) {
      case 'number':
        return (
          <div>
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="请输入数字值"
            />
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>
              请输入一个有效的数字值
            </Text>
          </div>
        );
      case 'boolean':
        return (
          <div>
            <Switch checkedChildren="是" unCheckedChildren="否" />
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>
              选择"是"或"否"
            </Text>
          </div>
        );
      case 'select':
        const options = getOptionsForRuleType(ruleType);
        return (
          <div>
            <Select placeholder="请选择">
              {options.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>
              从列表中选择一个选项
            </Text>
          </div>
        );
      case 'array':
        return (
          <div>
            <Input.TextArea 
              rows={3} 
              placeholder="输入多个值，用逗号分隔，例如: 值1,值2,值3" 
            />
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>
              多个值用逗号分隔，或使用JSON数组格式如 ["值1", "值2"]
            </Text>
          </div>
        );
      default:
        return (
          <div>
            <Input placeholder="请输入值" />
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '4px', display: 'block' }}>
              请输入适合此规则的值
            </Text>
          </div>
        );
    }
  };
  
  // 获取规则类型的选项
  const getOptionsForRuleType = (ruleType) => {
    if (!ruleType || !ruleTypes[ruleType]) {
      return [];
    }
    return ruleTypes[ruleType].options || [];
  };
  
  // 处理规则类型变更
  const handleRuleTypeChange = (value) => {
    // 处理预设格式规则
    if (value && value.startsWith('format:')) {
      form.setFieldsValue({
        inputType: 'none',
        ruleValue: value.split(':')[1]
      });
      return;
    }
    
    // 查找该规则类型对应的选项
    let ruleTypeInfo;
    Object.values(ruleTypes).forEach(category => {
      const found = category.options.find(opt => opt.value === value);
      if (found) {
        ruleTypeInfo = found;
      }
    });
    
    form.setFieldsValue({
      inputType: ruleTypeInfo?.inputType || 'text',
      ruleValue: undefined
    });
  };
  
  // 根据字段类型获取推荐规则
  const getRecommendedRules = () => {
    if (!field) return [];
    
    const fieldType = field.type || 'string';
    const recommendedRuleKeys = commonRulesByType[fieldType] || commonRulesByType['string'];
    
    return recommendedRuleKeys.map(ruleKey => {
      const [baseType, subType] = ruleKey.split(':');
      let label, value;
      
      if (subType) {
        value = ruleKey;
        label = `${baseType}(${subType})`;
      } else {
        value = baseType;
        
        // 查找规则的显示标签
        let ruleLabel = baseType;
        Object.values(ruleTypes).forEach(category => {
          const option = category.options.find(opt => opt.value === baseType);
          if (option) {
            ruleLabel = option.label;
          }
        });
        
        label = ruleLabel;
      }
      
      return {
        value,
        label,
        description: friendlyDescriptions[ruleKey] || friendlyDescriptions[baseType] || ''
      };
    });
  };
  
  // 渲染规则表
  const renderRulesTable = () => {
    if (!field || !field.rules || field.rules.length === 0) {
      return (
        <Empty 
          description="该字段暂无验证规则" 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      );
    }
    
    const columns = [
      {
        title: '规则类型',
        dataIndex: 'type',
        key: 'type',
        render: (text) => {
          // 查找规则类型的中文名称
          let ruleLabel = text;
          
          Object.values(ruleTypes).forEach(category => {
            const option = category.options.find(opt => opt.value === text);
            if (option) {
              ruleLabel = option.label;
            }
          });
          
          return <Tag color="blue">{ruleLabel}</Tag>;
        }
      },
      {
        title: '规则值',
        dataIndex: 'value',
        key: 'value',
        render: (value) => {
          if (value === undefined || value === null) {
            return <span style={{ color: '#999' }}>无值</span>;
          }
          
          if (typeof value === 'boolean') {
            return value ? '是' : '否';
          }
          
          if (Array.isArray(value)) {
            return value.join(', ');
          }
          
          if (typeof value === 'object') {
            return JSON.stringify(value);
          }
          
          return String(value);
        }
      },
      {
        title: '规则描述',
        key: 'description',
        render: (_, record) => {
          return (
            <Text type="secondary">
              {friendlyDescriptions[record.type] || '限制字段值符合特定规则'}
            </Text>
          );
        }
      },
      {
        title: '操作',
        key: 'action',
        width: 100,
        render: (_, record) => (
          <Popconfirm
            title="确定要删除此规则吗？"
            onConfirm={() => handleDeleteRule(record)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              danger 
              type="link" 
              icon={<DeleteOutlined />}
              loading={loading}
            >
              删除
            </Button>
          </Popconfirm>
        )
      }
    ];
    
    return (
      <Table 
        columns={columns} 
        dataSource={field.rules} 
        rowKey="id"
        pagination={false}
        size="small"
      />
    );
  };
  
  // 渲染添加规则向导
  const renderRuleWizard = () => {
    return (
      <div>
        <Steps current={currentStep} style={{ marginBottom: 20 }}>
          <Step title="选择规则类型" description="选择要添加的规则" />
          <Step title="设置规则值" description="配置规则参数" />
          <Step title="完成" description="确认并添加" />
        </Steps>
        
        {currentStep === 0 && renderRuleTypeSelection()}
        {currentStep === 1 && renderRuleValueForm()}
        {currentStep === 2 && renderConfirmation()}
        
        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
          {currentStep > 0 && (
            <Button onClick={() => setCurrentStep(currentStep - 1)}>
              上一步
            </Button>
          )}
          
          {currentStep < 2 && (
            <Button 
              type="primary" 
              onClick={() => {
                if (currentStep === 0) {
                  if (!form.getFieldValue('ruleType')) {
                    message.warning('请先选择规则类型');
                    return;
                  }
                  
                  // 对于预设格式规则，可以直接跳到最后一步
                  if (form.getFieldValue('ruleType').startsWith('format:')) {
                    setCurrentStep(2);
                    return;
                  }
                }
                
                setCurrentStep(currentStep + 1);
              }}
            >
              下一步
            </Button>
          )}
          
          {currentStep === 2 && (
            <Button 
              type="primary" 
              onClick={() => form.submit()}
              loading={loading}
            >
              添加规则
            </Button>
          )}
        </div>
      </div>
    );
  };
  
  // 渲染规则类型选择
  const renderRuleTypeSelection = () => {
    return (
      <div>
        <Alert
          message="规则类型说明"
          description="验证规则用于限制字段的值必须符合特定条件，请选择适合您需求的规则类型"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Form
          form={form}
          onFinish={handleAddRule}
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={24} md={12}>
              <Card title="推荐规则" className="recommended-rules-card" size="small">
                <Radio.Group 
                  onChange={(e) => {
                    form.setFieldsValue({ ruleType: e.target.value });
                    handleRuleTypeChange(e.target.value);
                  }}
                  value={form.getFieldValue('ruleType')}
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {getRecommendedRules().map(rule => (
                      <Radio key={rule.value} value={rule.value} style={{ display: 'block', marginBottom: 8 }}>
                        <Space direction="vertical" size={0}>
                          <Text strong>{rule.label}</Text>
                          <Text type="secondary">{rule.description}</Text>
                        </Space>
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              </Card>
            </Col>
            
            <Col span={24} md={12}>
              <Card title="所有规则" size="small" className="all-rules-card">
                <Form.Item
                  name="ruleType"
                  noStyle
                >
                  <Input type="hidden" />
                </Form.Item>
                
                <Form.Item
                  name="inputType"
                  hidden
                >
                  <Input />
                </Form.Item>
                
                <Collapse ghost>
                  {Object.entries(ruleTypes).map(([key, category]) => (
                    <Panel header={category.label} key={key}>
                      <Radio.Group 
                        onChange={(e) => {
                          form.setFieldsValue({ ruleType: e.target.value });
                          handleRuleTypeChange(e.target.value);
                        }}
                        value={form.getFieldValue('ruleType')}
                      >
                        <Space direction="vertical" style={{ width: '100%' }}>
                          {category.options.map(option => (
                            <Radio key={option.value} value={option.value} style={{ display: 'block', marginBottom: 8 }}>
                              <Space direction="vertical" size={0}>
                                <Text strong>{option.label}</Text>
                                <Text type="secondary">
                                  {option.description || friendlyDescriptions[option.value] || ''}
                                </Text>
                              </Space>
                            </Radio>
                          ))}
                        </Space>
                      </Radio.Group>
                    </Panel>
                  ))}
                </Collapse>
              </Card>
            </Col>
          </Row>
        </Form>
      </div>
    );
  };
  
  // 渲染规则值表单
  const renderRuleValueForm = () => {
    const ruleType = form.getFieldValue('ruleType');
    const inputType = form.getFieldValue('inputType');
    
    // 查找规则标签
    let ruleLabel = ruleType;
    let description = '';
    
    Object.values(ruleTypes).forEach(category => {
      const option = category.options.find(opt => opt.value === ruleType);
      if (option) {
        ruleLabel = option.label;
        description = option.description || friendlyDescriptions[ruleType] || '';
      }
    });
    
    return (
      <Form
        form={form}
        onFinish={handleAddRule}
        layout="vertical"
      >
        <Alert
          message="设置规则值"
          description={`请为 "${ruleLabel}" 规则设置一个适当的值`}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Card bordered={false}>
          <Title level={5}>{ruleLabel}</Title>
          <Paragraph type="secondary">{description}</Paragraph>
          
          <Divider />
          
          <Form.Item
            name="ruleValue"
            label="规则值"
            rules={[{ required: true, message: '请输入规则值' }]}
            help={description}
          >
            {getRuleValueInput(inputType, ruleType)}
          </Form.Item>
        </Card>
      </Form>
    );
  };
  
  // 渲染确认信息
  const renderConfirmation = () => {
    const ruleType = form.getFieldValue('ruleType');
    const ruleValue = form.getFieldValue('ruleValue');
    
    // 处理预设格式规则
    let displayType = ruleType;
    let displayValue = ruleValue;
    
    if (ruleType && ruleType.startsWith('format:')) {
      displayType = 'format';
      displayValue = ruleType.split(':')[1];
    }
    
    // 查找规则标签
    let ruleLabel = displayType;
    
    Object.values(ruleTypes).forEach(category => {
      const option = category.options.find(opt => opt.value === displayType);
      if (option) {
        ruleLabel = option.label;
      }
    });
    
    return (
      <Card bordered={false}>
        <Alert
          message="确认规则信息"
          description="请核对以下规则信息是否正确，然后点击'添加规则'按钮完成添加"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Form
          form={form}
          onFinish={handleAddRule}
          layout="vertical"
        >
          <div style={{ background: '#f8f9fa', padding: 16, borderRadius: 4 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text type="secondary">字段名称:</Text>
                <Text strong style={{ marginLeft: 8 }}>{field.title || field.name}</Text>
              </div>
              
              <div>
                <Text type="secondary">规则类型:</Text>
                <Text strong style={{ marginLeft: 8 }}>{ruleLabel}</Text>
              </div>
              
              <div>
                <Text type="secondary">规则值:</Text>
                <Text strong style={{ marginLeft: 8 }}>
                  {displayValue === true ? '是' : 
                   displayValue === false ? '否' : 
                   Array.isArray(displayValue) ? displayValue.join(', ') : 
                   String(displayValue)}
                </Text>
              </div>
              
              <div>
                <Text type="secondary">规则描述:</Text>
                <Text style={{ marginLeft: 8 }}>
                  {friendlyDescriptions[displayType] || '限制字段值符合特定规则'}
                </Text>
              </div>
            </Space>
          </div>
        </Form>
      </Card>
    );
  };
  
  // 如果没有选择字段，显示提示信息
  if (!field) {
    return (
      <Card bordered={false}>
        <Empty
          description={
            <span>
              请从左侧选择要编辑的字段
              <Tooltip title="选择字段后可以添加、编辑或删除其验证规则">
                <InfoCircleOutlined style={{ marginLeft: 8 }} />
              </Tooltip>
            </span>
          }
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Card>
    );
  }
  
  return (
    <div>
      <Card 
        title={
          <Space>
            <span>{field.title || field.name}</span>
            <Tag color="green">{field.type}</Tag>
            {field.format && <Tag color="purple">{field.format}</Tag>}
            {field.required && <Tag color="red">必填</Tag>}
          </Space>
        }
        bordered={false}
        style={{ marginBottom: 16 }}
      >
        <Row>
          <Col span={field.description ? 18 : 24}>
            <Text>{field.description || '无描述'}</Text>
          </Col>
          {field.description && (
            <Col span={6} style={{ textAlign: 'right' }}>
              <Space>
                <Button 
                  type="text" 
                  icon={<QuestionCircleOutlined />} 
                  onClick={() => setShowHelpCard(!showHelpCard)}
                >
                  帮助
                </Button>
              </Space>
            </Col>
          )}
        </Row>
        
        {showHelpCard && (
          <Alert
            message="什么是验证规则?"
            description={
              <div>
                <p>验证规则可以限制用户输入的数据必须符合特定条件，例如:</p>
                <ul>
                  <li>文本长度限制 (最小/最大长度)</li>
                  <li>数字范围限制 (最小/最大值)</li>
                  <li>特定格式验证 (电子邮箱, 网址, 日期等)</li>
                  <li>必填字段要求</li>
                </ul>
                <p>添加适当的验证规则可以确保数据的质量和一致性。</p>
              </div>
            }
            type="info"
            showIcon
            closable
            style={{ marginTop: 16 }}
            icon={<LightBulbIcon />}
          />
        )}
      </Card>
      
      <Card 
        title={
          <span>
            当前验证规则
            <Tooltip title="已配置的验证规则将应用于此字段">
              <InfoCircleOutlined style={{ marginLeft: 8 }} />
            </Tooltip>
          </span>
        }
        bordered={false}
        style={{ marginBottom: 16 }}
      >
        {renderRulesTable()}
      </Card>
      
      <Card 
        title={
          <span>
            添加新验证规则
            <Tooltip title="按照向导步骤添加新的验证规则">
              <InfoCircleOutlined style={{ marginLeft: 8 }} />
            </Tooltip>
          </span>
        }
        bordered={false}
      >
        {renderRuleWizard()}
      </Card>
    </div>
  );
};

// 自定义灯泡图标
const LightBulbIcon = () => (
  <svg viewBox="0  0 1024 1024" width="1em" height="1em" fill="currentColor">
    <path d="M512 128c-141.4 0-256 114.6-256 256 0 108.1 67.7 203.4 169.4 239.5l30.7 10.9V703c0 5.7 4.3 10 10 10h91.7c5.7 0 10-4.3 10-10v-68.6l30.7-10.9c101.7-36.1 169.4-131.4 169.4-239.5 0-141.4-114.6-256-256-256zm64 350.9v102.3H448V478.9c-61.5-25.8-101.6-85.9-101.6-152.9 0-91.7 74.3-166 166-166s166 74.3 166 166c0 67-40.1 127.1-101.6 152.9h-.8zM512 874c35.3 0 64-20.7 64-64H448c0 43.3 28.7 64 64 64z" />
  </svg>
);

export default UserFriendlyRuleEditor;