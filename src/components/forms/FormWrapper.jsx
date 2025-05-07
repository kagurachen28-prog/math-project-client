import React from 'react';
import { Form } from 'antd';

/**
 * FormWrapper 组件
 * 为表单项提供 Form context 的简单包装器
 * 解决 "Warning: Can not find FormContext" 警告
 * 
 * 使用方法:
 * 1. 导入: import FormWrapper from '../components/forms/FormWrapper';
 * 2. 包装 Form.Item: <FormWrapper><Form.Item>...</Form.Item></FormWrapper>
 * 
 * @param {object} props 组件属性
 * @param {React.ReactNode} props.children 子元素，通常是 Form.Item
 * @param {object} props.formProps 传递给 Form 组件的附加属性
 */
const FormWrapper = ({ children, formProps = {} }) => {
  // 使用空表单组件提供 Form context
  return (
    <Form {...formProps} style={{ display: 'contents', ...formProps.style }}>
      {children}
    </Form>
  );
};

export default FormWrapper; 