import React, { useState, useEffect } from 'react';
import { Form, Button, Select, Input, InputNumber, Switch, Table, Space, Empty, Card, Tag, message, Popconfirm, Tooltip } from 'antd';
import { PlusOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

/**
 * 验证规则编辑器组件，用于添加/编辑/删除字段的验证规则
 */
const RuleEditor = ({ schemaName, field, onUpdate }) => {
  const [ruleTypes, setRuleTypes] = useState({});
  const [loading, setLoading] = useState(false);
  const [ruleTypeLoading, setRuleTypeLoading] = useState(true);
  const [form] = Form.useForm();
  
  // 加载规则类型
  useEffect(() => {
    fetchRuleTypes();
  }, []);
  
  // 表单初始化
  useEffect(() => {
    form.resetFields();
  }, [field, form]);
  
  // 获取可用的规则类型
  const fetchRuleTypes = async () => {
    try {
      setRuleTypeLoading(true);
      const response = await axios.get('/api/schema-editor/rule-types');
      
      if (response.data.status === 'success') {
        setRuleTypes(response.data.ruleTypes || {});
      } else {
        message.error('获取规则类型失败');
      }
    } catch (error) {
      console.error('获取规则类型错误:', error);
      message.error('获取规则类型失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setRuleTypeLoading(false);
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
        ruleType: values.ruleType,
        ruleValue: ruleValue
      });
      
      if (response.data.status === 'success') {
        message.success('添加规则成功');
        form.resetFields();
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
  const getRuleValueInput = (inputType) => {
    switch (inputType) {
      case 'number':
        return <InputNumber style={{ width: '100%' }} />;
      case 'boolean':
        return <Switch checkedChildren="是" unCheckedChildren="否" />;
      case 'select':
        const options = getOptionsForRuleType(form.getFieldValue('ruleType'));
        return (
          <Select>
            {options.map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}
              </Option>
            ))}
          </Select>
        );
      case 'array':
        return (
          <Input.TextArea 
            rows={3} 
            placeholder=""
          />
        );
      default:
        return <Input />;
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
    // 查找该规则类型对应的选项
    const ruleTypeInfo = Object.values(ruleTypes)
      .flatMap(category => category.options)
      .find(option => option.value === value);
    
    form.setFieldsValue({
      inputType: ruleTypeInfo?.inputType || 'text',
      ruleValue: undefined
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
          
          for (const categoryKey in ruleTypes) {
            const category = ruleTypes[categoryKey];
            const option = category.options.find(opt => opt.value === text);
            if (option) {
              ruleLabel = option.label;
              break;
            }
          }
          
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
  
  // 渲染添加规则表单
  const renderAddRuleForm = () => {
    // 获取所有规则类型
    const allRuleTypeOptions = [];
    
    // 过滤基于字段类型的规则选项
    const fieldType = field?.type || 'string';
    
    // 通用规则类型
    if (ruleTypes.type) {
      allRuleTypeOptions.push({
        label: ruleTypes.type.label,
        options: ruleTypes.type.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    }
    
    // 格式规则类型
    if (ruleTypes.format) {
      allRuleTypeOptions.push({
        label: ruleTypes.format.label,
        options: ruleTypes.format.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    }
    
    // 类型特定规则
    if (fieldType === 'string' && ruleTypes.string) {
      allRuleTypeOptions.push({
        label: ruleTypes.string.label,
        options: ruleTypes.string.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    } else if ((fieldType === 'number' || fieldType === 'integer') && ruleTypes.number) {
      allRuleTypeOptions.push({
        label: ruleTypes.number.label,
        options: ruleTypes.number.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    } else if (fieldType === 'array' && ruleTypes.array) {
      allRuleTypeOptions.push({
        label: ruleTypes.array.label,
        options: ruleTypes.array.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    } else if (fieldType === 'object' && ruleTypes.object) {
      allRuleTypeOptions.push({
        label: ruleTypes.object.label,
        options: ruleTypes.object.options.map(opt => ({
          label: opt.label,
          value: opt.value
        }))
      });
    }
    
    return (
      <Form
        form={form}
        onFinish={handleAddRule}
        layout="vertical"
      >
        <Form.Item
          name="ruleType"
          label="规则类型"
          rules={[{ required: true, message: '请选择规则类型' }]}
        >
          <Select
            placeholder="选择规则类型"
            onChange={handleRuleTypeChange}
            options={allRuleTypeOptions}
            loading={ruleTypeLoading}
            disabled={!field}
          />
        </Form.Item>
        
        <Form.Item
          name="inputType"
          hidden
        >
          <Input />
        </Form.Item>
        
        <Form.Item
          name="ruleValue"
          label="规则值"
          rules={[{ required: true, message: '请输入规则值' }]}
        >
          {form.getFieldValue('inputType') ? 
            getRuleValueInput(form.getFieldValue('inputType')) : 
            <Input disabled={!field} />
          }
        </Form.Item>
        
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            loading={loading}
            disabled={!field}
          >
            添加规则
          </Button>
        </Form.Item>
      </Form>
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
        <p>{field.description || '无描述'}</p>
      </Card>
      
      <Card 
        title="当前验证规则" 
        bordered={false}
        style={{ marginBottom: 16 }}
      >
        {renderRulesTable()}
      </Card>
      
      <Card title="添加验证规则" bordered={false}>
        {renderAddRuleForm()}
      </Card>
    </div>
  );
};

export default RuleEditor;