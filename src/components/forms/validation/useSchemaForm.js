/**
 * useSchemaForm hook
 * 提供基于 JSON Schema 的表单状态和验证
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { validateField, getErrorMessages, getRequiredFields } from './fieldValidator';

// 初始化 AJV 验证器
const ajv = new Ajv({
  allErrors: true,
  verbose: true,
  strict: false,
  $data: true, // 启用 $data 引用
});

// 添加格式验证支持
addFormats(ajv);

/**
 * 表单层级验证钩子
 * 基于 JSON Schema 提供表单状态管理和验证
 * 
 * @param {Object} schema - JSON Schema 定义
 * @param {Object} initialValues - 初始表单值
 * @param {Object} options - 配置选项
 * @returns {Object} 表单状态和方法
 */
const useSchemaForm = (schema, initialValues = {}, options = {}) => {
  const {
    onSubmit,
    onValidate,
    validateOnChange = true,
    validateOnBlur = true,
    validateOnMount = false,
  } = options;

  // 表单状态
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState(false);
  
  // 用于跟踪最新状态的 refs
  const valuesRef = useRef(values);
  const errorsRef = useRef(errors);
  const touchedRef = useRef(touched);
  
  // 更新 refs 以反映最新状态
  useEffect(() => {
    valuesRef.current = values;
    errorsRef.current = errors;
    touchedRef.current = touched;
  }, [values, errors, touched]);
  
  // 创建表单验证器
  const validateFormRef = useRef(null);
  
  useEffect(() => {
    if (schema) {
      validateFormRef.current = ajv.compile(schema);
    }
  }, [schema]);
  
  /**
   * 验证整个表单
   * @returns {Object} 包含验证结果和错误消息的对象
   */
  const validateForm = useCallback(() => {
    if (!validateFormRef.current || !schema) {
      return { valid: true, errors: {} };
    }
    
    setIsValidating(true);
    
    try {
      const formValues = valuesRef.current;
      const valid = validateFormRef.current(formValues);
      
      if (valid) {
        // 表单验证通过
        setErrors({});
        setIsValid(true);
        setIsValidating(false);
        return { valid: true, errors: {} };
      }
      
      // 收集错误消息
      const validationErrors = validateFormRef.current.errors || [];
      let formattedErrors = {};
      
      // 将错误按字段分组
      validationErrors.forEach(err => {
        let fieldPath = err.instancePath;
        
        // 处理必填字段错误
        if (err.keyword === 'required') {
          fieldPath = fieldPath ? 
            `${fieldPath}/${err.params.missingProperty}` : 
            `/${err.params.missingProperty}`;
        }
        
        // 去除路径前面的斜杠并替换为点符号
        let fieldName = fieldPath.replace(/^\//, '').replace(/\//g, '.');
        
        // 如果字段名为空（通常是表单级别错误），则使用 _form
        if (!fieldName) {
          fieldName = err.params?.missingProperty || '_form';
        }
        
        // 获取字段 schema 以用于错误消息格式化
        let fieldSchema = schema;
        if (fieldName !== '_form') {
          const pathParts = fieldName.split('.');
          pathParts.forEach(part => {
            if (fieldSchema?.properties?.[part]) {
              fieldSchema = fieldSchema.properties[part];
            } else if (fieldSchema?.items) {
              // 处理数组项
              fieldSchema = fieldSchema.items;
            }
          });
        }
        
        // 格式化错误消息
        const message = getErrorMessages([err], fieldSchema)[0];
        
        if (!formattedErrors[fieldName]) {
          formattedErrors[fieldName] = [];
        }
        
        formattedErrors[fieldName].push(message);
      });
      
      // 添加自定义验证错误（如果有）
      if (onValidate) {
        const customErrors = onValidate(formValues);
        if (customErrors && typeof customErrors === 'object') {
          Object.entries(customErrors).forEach(([key, value]) => {
            if (value) {
              if (!formattedErrors[key]) {
                formattedErrors[key] = [];
              }
              if (Array.isArray(value)) {
                formattedErrors[key] = [...formattedErrors[key], ...value];
              } else {
                formattedErrors[key].push(value);
              }
            }
          });
        }
      }
      
      setErrors(formattedErrors);
      setIsValid(false);
      setIsValidating(false);
      
      return { valid: false, errors: formattedErrors };
    } catch (err) {
      console.error('Form validation error:', err);
      
      const formError = [`表单验证过程出错: ${err.message}`];
      setErrors({ _form: formError });
      setIsValid(false);
      setIsValidating(false);
      
      return { valid: false, errors: { _form: formError } };
    }
  }, [schema, onValidate]);
  
  /**
   * 验证单个字段
   * @param {string} name - 字段名
   * @param {any} value - 字段值
   * @returns {Array} 错误消息数组
   */
  const validateField = useCallback((name, value) => {
    if (!schema || !schema.properties) {
      return [];
    }
    
    // 获取字段 schema
    const pathParts = name.split('.');
    let fieldSchema = schema;
    pathParts.forEach(part => {
      if (fieldSchema?.properties?.[part]) {
        fieldSchema = fieldSchema.properties[part];
      } else if (fieldSchema?.items) {
        fieldSchema = fieldSchema.items;
      }
    });
    
    // 如果找不到字段 schema，则跳过验证
    if (!fieldSchema) {
      return [];
    }
    
    // 创建字段验证器
    const fieldValidator = ajv.compile(fieldSchema);
    const valid = fieldValidator(value);
    
    if (valid) {
      return [];
    }
    
    // 格式化错误消息
    const validationErrors = fieldValidator.errors || [];
    return getErrorMessages(validationErrors, fieldSchema);
  }, [schema]);
  
  /**
   * 处理字段值变化
   * @param {string} name - 字段名
   * @param {any} value - 新的字段值
   */
  const handleChange = useCallback((name, value) => {
    setValues(prevValues => ({
      ...prevValues,
      [name]: value
    }));
    
    // 根据选项决定是否在字段更改时验证
    if (validateOnChange) {
      const fieldErrors = validateField(name, value);
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: fieldErrors.length ? fieldErrors : undefined
      }));
    }
  }, [validateField, validateOnChange]);
  
  /**
   * 处理字段失焦事件
   * @param {string} name - 字段名
   */
  const handleBlur = useCallback((name) => {
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: true
    }));
    
    // 根据选项决定是否在失焦时验证
    if (validateOnBlur) {
      const value = valuesRef.current[name];
      const fieldErrors = validateField(name, value);
      setErrors(prevErrors => ({
        ...prevErrors,
        [name]: fieldErrors.length ? fieldErrors : undefined
      }));
    }
  }, [validateField, validateOnBlur]);
  
  /**
   * 处理表单提交
   * @param {Event} event - 提交事件
   */
  const handleSubmit = useCallback(async (event) => {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    
    // 标记所有字段为已触摸
    const allFields = {};
    if (schema && schema.properties) {
      Object.keys(schema.properties).forEach(key => {
        allFields[key] = true;
      });
    }
    setTouched(allFields);
    
    setIsSubmitting(true);
    
    // 验证表单
    const { valid } = validateForm();
    
    if (!valid) {
      setIsSubmitting(false);
      return;
    }
    
    try {
      // 调用提交回调
      if (onSubmit) {
        await onSubmit(valuesRef.current);
      }
    } catch (err) {
      console.error('Form submission error:', err);
      setErrors({
        _form: [err.message || '提交表单时出错']
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [validateForm, onSubmit, schema]);
  
  /**
   * 重置表单
   */
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setIsValidating(false);
    setIsValid(false);
  }, [initialValues]);
  
  /**
   * 直接设置字段值
   * @param {string} name - 字段名
   * @param {any} value - 字段值
   */
  const setFieldValue = useCallback((name, value) => {
    setValues(prevValues => ({
      ...prevValues,
      [name]: value
    }));
  }, []);
  
  /**
   * 直接设置字段错误
   * @param {string} name - 字段名
   * @param {string|Array} error - 错误消息
   */
  const setFieldError = useCallback((name, error) => {
    setErrors(prevErrors => ({
      ...prevErrors,
      [name]: Array.isArray(error) ? error : [error]
    }));
  }, []);
  
  /**
   * 标记字段为已触摸
   * @param {string} name - 字段名
   */
  const setFieldTouched = useCallback((name, isTouched = true) => {
    setTouched(prevTouched => ({
      ...prevTouched,
      [name]: isTouched
    }));
  }, []);
  
  /**
   * 获取字段属性（用于表单组件）
   * @param {string} name - 字段名
   * @returns {Object} 字段属性
   */
  const getFieldProps = useCallback((name) => {
    return {
      name,
      value: values[name],
      onChange: (e) => {
        const newValue = e && e.target ? 
          (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : 
          e;
        handleChange(name, newValue);
      },
      onBlur: () => handleBlur(name)
    };
  }, [values, handleChange, handleBlur]);
  
  /**
   * 获取字段元数据
   * @param {string} name - 字段名
   * @returns {Object} 字段元数据
   */
  const getFieldMeta = useCallback((name) => {
    // 判断字段是否为必填
    const isRequired = schema?.required?.includes(name);
    
    return {
      value: values[name],
      error: errors[name],
      touched: touched[name],
      required: isRequired,
    };
  }, [values, errors, touched, schema]);
  
  /**
   * 获取字段错误消息
   * @param {string} name - 字段名
   * @returns {Array} 错误消息数组
   */
  const getFieldError = useCallback((name) => {
    return errors[name];
  }, [errors]);
  
  // 在组件挂载时，根据选项决定是否验证
  useEffect(() => {
    if (validateOnMount) {
      validateForm();
    }
  }, [validateOnMount, validateForm]);
  
  // 返回表单状态和方法
  return {
    // 表单状态
    values,
    errors,
    touched,
    isSubmitting,
    isValidating,
    isValid,
    
    // 表单方法
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    validateForm,
    validateField,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    
    // 辅助方法
    getFieldProps,
    getFieldMeta,
    getFieldError,
  };
};

export default useSchemaForm;