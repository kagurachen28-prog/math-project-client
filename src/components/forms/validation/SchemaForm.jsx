/**
 * 基于 JSON Schema 的表单组件
 * 自动生成表单并提供验证功能
 */
import React, { useMemo } from 'react';
import { Form, Button, Alert, Divider, Space, Card, Typography } from 'antd';
import { useTheme } from '../../../context/ThemeContext';
import useSchemaForm from './useSchemaForm';
import * as SchemaFields from './SchemaFormFields';

const { Title } = Typography;

// SchemaForm 组件 - 基于 JSON Schema 自动生成表单
const SchemaForm = ({
  schema,
  initialValues = {},
  onSubmit,
  submitText = '提交',
  resetText = '重置',
  showReset = true,
  title,
  description,
  layout = 'vertical',
  size = 'middle',
  disabled = false,
  loading = false,
  fieldTypes = {}, // 自定义字段类型映射
  customFields = {}, // 自定义字段组件
  renderField, // 自定义字段渲染函数
  formProps = {}, // 额外的表单属性
  ...rest
}) => {
  // 使用我们的 Schema 表单 Hook
  const form = useSchemaForm(schema, initialValues, {
    onSubmit,
    validateOnChange: true,
    validateOnBlur: true
  });
  
  const { 
    handleSubmit, 
    resetForm, 
    errors, 
    isSubmitting, 
    isValid 
  } = form;
  
  // 检查表单级别错误
  const formLevelErrors = errors._form || [];
  
  // 获取当前主题
  const { currentTheme, themeStyles } = useTheme();
  
  // 将 Schema 类型映射到对应的表单字段组件
  const defaultFieldTypes = useMemo(() => ({
    string: {
      component: SchemaFields.SchemaInput,
      props: {}
    },
    number: {
      component: SchemaFields.SchemaInputNumber,
      props: {}
    },
    integer: {
      component: SchemaFields.SchemaInputNumber,
      props: { precision: 0 }
    },
    boolean: {
      component: SchemaFields.SchemaSwitch,
      props: {}
    },
    array: {
      component: SchemaFields.SchemaSelect,
      props: { mode: 'multiple' }
    },
    // 特殊格式映射
    'string:email': {
      component: SchemaFields.SchemaInput,
      props: { type: 'email' }
    },
    'string:uri': {
      component: SchemaFields.SchemaInput,
      props: { type: 'url' }
    },
    'string:date': {
      component: SchemaFields.SchemaDatePicker,
      props: {}
    },
    'string:date-time': {
      component: SchemaFields.SchemaDatePicker,
      props: { showTime: true }
    },
    'string:password': {
      component: SchemaFields.SchemaInput,
      props: { type: 'password' }
    },
    // 特殊 UI 字段映射
    'string:textarea': {
      component: SchemaFields.SchemaTextArea,
      props: {}
    },
    'string:select': {
      component: SchemaFields.SchemaSelect,
      props: {}
    },
    'array:select': {
      component: SchemaFields.SchemaSelect,
      props: { mode: 'multiple' }
    },
    'string:radio': {
      component: SchemaFields.SchemaRadioGroup,
      props: {}
    },
    'boolean:checkbox': {
      component: SchemaFields.SchemaCheckbox,
      props: {}
    }
  }), []);
  
  // 合并默认和自定义字段类型
  const fieldTypesMap = { ...defaultFieldTypes, ...fieldTypes };
  
  // 根据 Schema 渲染表单字段
  const renderFormFields = () => {
    if (!schema || !schema.properties) {
      return <Alert type="error" message="无效的 Schema 定义" />;
    }
    
    return Object.entries(schema.properties).map(([fieldName, fieldSchema]) => {
      // 判断字段是否为必填
      const isRequired = schema.required && schema.required.includes(fieldName);
      
      // 确定字段类型
      let fieldType = fieldSchema.type || 'string';
      let fieldFormat = fieldSchema.format;
      let fieldUiType = fieldSchema.ui?.widget; // 自定义 UI 类型
      
      // 构建字段类型键
      let typeKey = fieldType;
      if (fieldFormat) {
        typeKey = `${fieldType}:${fieldFormat}`;
      } else if (fieldUiType) {
        typeKey = `${fieldType}:${fieldUiType}`;
      } else if (fieldSchema.enum && fieldType === 'string') {
        // 如果有枚举值且是字符串类型，默认使用 Select
        typeKey = 'string:select';
      }
      
      // 获取对应的字段组件
      const fieldConfig = fieldTypesMap[typeKey] || fieldTypesMap[fieldType];
      if (!fieldConfig) {
        console.warn(`未找到字段类型 ${typeKey} 的配置`);
        return null;
      }
      
      // 如果有自定义渲染函数，则使用它
      if (renderField) {
        return renderField({
          fieldName,
          fieldSchema,
          isRequired,
          formProps: form
        });
      }
      
      // 获取自定义字段组件
      const CustomField = customFields[fieldName];
      if (CustomField) {
        return (
          <CustomField
            key={fieldName}
            name={fieldName}
            label={fieldSchema.title || fieldName}
            schema={fieldSchema}
            formProps={form}
            required={isRequired}
          />
        );
      }
      
      const FieldComponent = fieldConfig.component;
      const fieldComponentProps = fieldConfig.props || {};
      
      // 准备字段选项 (用于 Select, Radio 等)
      let options = [];
      if (fieldSchema.enum && fieldSchema.enumNames) {
        options = fieldSchema.enum.map((value, index) => ({
          value,
          label: fieldSchema.enumNames[index] || value
        }));
      } else if (fieldSchema.enum) {
        options = fieldSchema.enum.map(value => ({
          value,
          label: value
        }));
      } else if (fieldSchema.items && fieldSchema.items.enum) {
        options = fieldSchema.items.enum.map((value, index) => {
          const names = fieldSchema.items.enumNames || [];
          return {
            value,
            label: names[index] || value
          };
        });
      }
      
      // 构建字段组件 props
      const componentProps = {
        key: fieldName,
        name: fieldName,
        label: fieldSchema.title || fieldName,
        schema: fieldSchema,
        formProps: form,
        placeholder: fieldSchema.placeholder,
        disabled: disabled || fieldSchema.readOnly,
        options,
        ...fieldComponentProps,
        ...fieldSchema.ui
      };
      
      return <FieldComponent {...componentProps} />;
    });
  };
  
  return (
    <Card 
      className="schema-form-card"
      bordered={false}
      style={{ background: themeStyles['--theme-gradient'] }}
    >
      {title && <Title level={4}>{title}</Title>}
      {description && <p>{description}</p>}
      
      <Form
        layout={layout}
        size={size}
        onFinish={handleSubmit}
        {...formProps}
      >
        {/* 表单级别错误提示 */}
        {formLevelErrors.length > 0 && (
          <Alert
            type="error"
            message="表单验证错误"
            description={
              <ul>
                {formLevelErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            }
            style={{ marginBottom: 16 }}
          />
        )}
        
        {/* 渲染表单字段 */}
        {renderFormFields()}
        
        {/* 表单按钮 */}
        <Divider />
        <Form.Item>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              loading={isSubmitting || loading}
              disabled={disabled}
              style={{ backgroundColor: currentTheme.colorPrimary }}
            >
              {submitText}
            </Button>
            
            {showReset && (
              <Button
                onClick={resetForm}
                disabled={disabled || isSubmitting || loading}
              >
                {resetText}
              </Button>
            )}
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default SchemaForm;