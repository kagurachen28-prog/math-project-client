/**
 * 基于 JSON Schema 的表单组件
 * 提供自动字段生成和验证功能
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Form, Button, Alert, Spin, Row, Col, Card } from 'antd';
import { useSchemaValidator } from '../../hooks/validation/useSchemaValidator';
import { useI18n } from '../../i18n';
import SchemaField from './SchemaField';
import { useTheme } from '../../context/ThemeContext';

/**
 * 基于 JSON Schema 的表单组件，自动根据 Schema 生成表单字段并提供验证
 * 
 * @param {Object} props - 组件属性
 * @param {Object} props.schema - JSON Schema 对象
 * @param {Object} props.uiSchema - UI Schema 对象，用于自定义 UI 展示
 * @param {Object} props.initialValues - 表单初始值
 * @param {Function} props.onSubmit - 表单提交回调
 * @param {Function} props.onValuesChange - 表单值变化回调
 * @param {boolean} props.loading - 是否显示加载状态
 * @param {boolean} props.readonly - 是否为只读模式
 * @param {string} props.submitText - 提交按钮文本
 * @param {boolean} props.hideSubmit - 是否隐藏提交按钮
 * @param {string} props.layout - 表单布局 (horizontal, vertical, inline)
 * @param {Object} props.formProps - 传递给 Form 组件的其他属性
 * @returns {JSX.Element} 渲染的表单组件
 */
const SchemaForm = ({
  schema,
  uiSchema = {},
  initialValues = {},
  onSubmit,
  onValuesChange,
  loading = false,
  readonly = false,
  submitText,
  hideSubmit = false,
  layout = 'vertical',
  formProps = {}
}) => {
  const { t } = useI18n();
  const { themeStyles } = useTheme();
  const [form] = Form.useForm();
  const [formData, setFormData] = useState(initialValues);
  
  // 使用 Schema 验证器
  const {
    validateForm,
    getFieldRules,
    fieldErrors,
    formErrors,
    isValid,
    clearErrors
  } = useSchemaValidator(schema, { formData });
  
  // 当初始值变化时，更新表单数据
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
      setFormData(initialValues);
    }
  }, [form, initialValues]);
  
  // 处理表单值变化
  const handleValuesChange = (changedValues, allValues) => {
    setFormData(allValues);
    
    if (onValuesChange) {
      onValuesChange(changedValues, allValues);
    }
  };
  
  // 处理表单提交
  const handleSubmit = async (values) => {
    // 验证整个表单
    const valid = validateForm(values);
    
    if (valid && onSubmit) {
      onSubmit(values);
    }
  };
  
  // 生成表单字段
  const renderFields = useMemo(() => {
    if (!schema || !schema.properties) {
      return null;
    }
    
    return Object.entries(schema.properties).map(([fieldName, fieldSchema]) => {
      // 获取 UI 配置
      const fieldUiSchema = uiSchema[fieldName] || {};
      
      // 隐藏字段
      if (fieldUiSchema.hidden) {
        return null;
      }
      
      // 构建字段属性
      const fieldProps = {
        key: fieldName,
        name: fieldName,
        label: t(`fields.${fieldName}`) || fieldSchema.title || fieldName,
        disabled: readonly || loading || fieldUiSchema.disabled,
        rules: getFieldRules(fieldName),
        required: schema.required && schema.required.includes(fieldName),
        tooltip: fieldSchema.description,
        ...fieldUiSchema.fieldProps
      };
      
      // 渲染字段
      return (
        <SchemaField 
          key={fieldName}
          fieldName={fieldName}
          fieldSchema={fieldSchema}
          uiSchema={fieldUiSchema}
          formData={formData}
          errors={fieldErrors[fieldName] || []}
          {...fieldProps}
        />
      );
    });
  }, [schema, uiSchema, t, getFieldRules, fieldErrors, formData, readonly, loading]);
  
  return (
    <Spin spinning={loading}>
      <Form
        form={form}
        layout={layout}
        initialValues={initialValues}
        onValuesChange={handleValuesChange}
        onFinish={handleSubmit}
        scrollToFirstError
        validateTrigger={['onChange', 'onBlur']}
        {...formProps}
      >
        {/* 表单级错误信息 */}
        {formErrors.length > 0 && (
          <Alert
            type="error"
            message={t('validation.form_errors')}
            description={
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {formErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            }
            style={{ marginBottom: 16 }}
            showIcon
          />
        )}
        
        {/* 表单字段 */}
        <Card 
          bordered={false} 
          style={{ 
            background: themeStyles['--theme-gradient'],
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}
          bodyStyle={{ padding: 20 }}
        >
          {renderFields}
          
          {/* 提交按钮 */}
          {!hideSubmit && (
            <Row justify="end">
              <Col>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  disabled={readonly}
                >
                  {submitText || t('form.submit')}
                </Button>
              </Col>
            </Row>
          )}
        </Card>
      </Form>
    </Spin>
  );
};

export default SchemaForm;