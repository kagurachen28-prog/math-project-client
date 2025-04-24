/**
 * 表单字段验证组件
 * 提供带验证反馈的表单字段
 */
import React from 'react';
import { Form, Input, Select, InputNumber, DatePicker, Switch, Checkbox, Radio } from 'antd';

// 创建一个基于 JSON Schema 的表单项包装器
export const SchemaFormItem = ({
  name,
  label,
  schema,
  formProps,
  fieldProps,
  children,
  ...rest
}) => {
  const { 
    getFieldError, 
    getFieldMeta,
    touched = {}
  } = formProps || {};
  
  // 获取字段元数据
  const meta = getFieldMeta ? getFieldMeta(name) : {};
  const error = getFieldError ? getFieldError(name) : null;
  const isTouched = meta.touched || touched[name];
  
  // 只在字段被触摸后显示错误
  const validateStatus = isTouched && error ? 'error' : '';
  const helpText = isTouched && error ? error : '';

  return (
    <Form.Item
      name={name}
      label={label}
      validateStatus={validateStatus}
      help={helpText}
      required={meta.required}
      {...rest}
    >
      {children}
    </Form.Item>
  );
};

// 文本输入字段
export const SchemaInput = ({
  name,
  label,
  schema,
  formProps,
  placeholder,
  type = 'text',
  ...rest
}) => {
  const { getFieldProps } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <Input
        type={type}
        placeholder={placeholder || `请输入${label}`}
        {...fieldProps}
        {...rest}
      />
    </SchemaFormItem>
  );
};

// 数字输入字段
export const SchemaInputNumber = ({
  name,
  label,
  schema,
  formProps,
  min,
  max,
  step,
  placeholder,
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  // 处理 InputNumber 的特殊 onChange 处理
  const handleChange = (value) => {
    if (setFieldValue) {
      setFieldValue(name, value);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <InputNumber
        min={min}
        max={max}
        step={step}
        placeholder={placeholder || `请输入${label}`}
        {...fieldProps}
        onChange={handleChange}
        {...rest}
      />
    </SchemaFormItem>
  );
};

// 选择字段
export const SchemaSelect = ({
  name,
  label,
  schema,
  formProps,
  options = [],
  placeholder,
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  // 处理 Select 的特殊 onChange 处理
  const handleChange = (value) => {
    if (setFieldValue) {
      setFieldValue(name, value);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <Select
        placeholder={placeholder || `请选择${label}`}
        {...fieldProps}
        onChange={handleChange}
        {...rest}
      >
        {options.map(option => (
          <Select.Option key={option.value} value={option.value}>
            {option.label}
          </Select.Option>
        ))}
      </Select>
    </SchemaFormItem>
  );
};

// 日期选择字段
export const SchemaDatePicker = ({
  name,
  label,
  schema,
  formProps,
  placeholder,
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  // 处理 DatePicker 的特殊 onChange 处理
  const handleChange = (date, dateString) => {
    if (setFieldValue) {
      setFieldValue(name, date);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <DatePicker
        placeholder={placeholder || `请选择${label}`}
        {...fieldProps}
        onChange={handleChange}
        {...rest}
      />
    </SchemaFormItem>
  );
};

// 开关字段
export const SchemaSwitch = ({
  name,
  label,
  schema,
  formProps,
  checkedChildren,
  unCheckedChildren,
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  const { value } = fieldProps;
  
  // 处理 Switch 的特殊 onChange 处理
  const handleChange = (checked) => {
    if (setFieldValue) {
      setFieldValue(name, checked);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      valuePropName="checked"
      {...rest}
    >
      <Switch
        checked={value}
        checkedChildren={checkedChildren}
        unCheckedChildren={unCheckedChildren}
        onChange={handleChange}
        {...rest}
      />
    </SchemaFormItem>
  );
};

// 复选框字段
export const SchemaCheckbox = ({
  name,
  label,
  schema,
  formProps,
  children,
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  const { value } = fieldProps;
  
  // 处理 Checkbox 的特殊 onChange 处理
  const handleChange = (e) => {
    if (setFieldValue) {
      setFieldValue(name, e.target.checked);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label=""
      schema={schema}
      formProps={formProps}
      valuePropName="checked"
      {...rest}
    >
      <Checkbox
        checked={value}
        onChange={handleChange}
        {...rest}
      >
        {label || children}
      </Checkbox>
    </SchemaFormItem>
  );
};

// 单选字段
export const SchemaRadioGroup = ({
  name,
  label,
  schema,
  formProps,
  options = [],
  ...rest
}) => {
  const { getFieldProps, setFieldValue } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  // 处理 Radio 的特殊 onChange 处理
  const handleChange = (e) => {
    if (setFieldValue) {
      setFieldValue(name, e.target.value);
    }
  };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <Radio.Group
        {...fieldProps}
        onChange={handleChange}
        {...rest}
      >
        {options.map(option => (
          <Radio key={option.value} value={option.value}>
            {option.label}
          </Radio>
        ))}
      </Radio.Group>
    </SchemaFormItem>
  );
};

// 文本域字段
export const SchemaTextArea = ({
  name,
  label,
  schema,
  formProps,
  placeholder,
  rows = 4,
  ...rest
}) => {
  const { getFieldProps } = formProps || {};
  const fieldProps = getFieldProps ? getFieldProps(name) : { name };
  
  return (
    <SchemaFormItem
      name={name}
      label={label}
      schema={schema}
      formProps={formProps}
      {...rest}
    >
      <Input.TextArea
        rows={rows}
        placeholder={placeholder || `请输入${label}`}
        {...fieldProps}
        {...rest}
      />
    </SchemaFormItem>
  );
};

export default {
  SchemaFormItem,
  SchemaInput,
  SchemaInputNumber,
  SchemaSelect,
  SchemaDatePicker,
  SchemaSwitch,
  SchemaCheckbox,
  SchemaRadioGroup,
  SchemaTextArea
};