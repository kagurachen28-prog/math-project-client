/**
 * 基于 JSON Schema 的表单验证 Hook
 * 提供字段级和表单级验证支持
 */

import { useCallback, useEffect, useState } from 'react';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { useI18n } from '../../i18n';

// 初始化 AJV 实例
const ajv = new Ajv({
  allErrors: true,   // 收集所有错误而不是在第一个错误时停止
  verbose: true,     // 提供详细错误信息 
  $data: true,       // 启用 $data 引用，允许 schema 引用数据中的其他值
});

// 添加格式验证支持
addFormats(ajv);

// 添加自定义关键字: `uniqueItems`
ajv.addKeyword({
  keyword: 'uniqueItems',
  type: 'array',
  validate: (schema, data) => {
    if (!schema) return true;
    
    const seen = new Set();
    for (const item of data) {
      const strItem = JSON.stringify(item);
      if (seen.has(strItem)) return false;
      seen.add(strItem);
    }
    return true;
  },
  error: {
    message: 'should not contain duplicate items'
  }
});

/**
 * 格式化字段错误消息
 * @param {Array} errors - AJV 生成的错误数组
 * @param {Function} t - 翻译函数
 * @returns {Object} 按字段名分组的错误消息
 */
const formatFieldErrors = (errors, t) => {
  const fieldErrors = {};
  
  if (!errors) return fieldErrors;
  
  errors.forEach(error => {
    // 从 dataPath 中提取字段名
    // 将 JSON pointer 格式 (/field/subfield) 转换为表单字段名 (field.subfield)
    let field = error.instancePath || '';
    field = field.replace(/^\//, '').replace(/\//g, '.');
    
    // 处理数组索引 - 例如 /items/0/name 转换为 items[0].name
    field = field.replace(/\.(\d+)\./g, '[$1].');
    field = field.replace(/\.(\d+)$/, '[$1]');
    
    // 处理 required 错误 - AJV 将 missingProperty 放在 params 中
    if (error.keyword === 'required') {
      field = field ? `${field}.${error.params.missingProperty}` : error.params.missingProperty;
    }
    
    // 处理 additionalProperties 错误
    if (error.keyword === 'additionalProperties') {
      field = field ? `${field}.${error.params.additionalProperty}` : error.params.additionalProperty;
    }
    
    // 生成用户友好的错误消息
    let message = '';
    
    // 尝试使用国际化翻译
    const i18nKey = `validation.${error.keyword}`;
    const hasI18n = t(i18nKey) !== i18nKey; // 检查是否有对应的翻译
    
    if (hasI18n) {
      // 使用国际化错误消息
      message = t(i18nKey, { ...error.params, field: t(`fields.${field}`) || field });
    } else {
      // 生成默认错误消息
      switch (error.keyword) {
        case 'required':
          message = t('validation.common.required', { field: t(`fields.${field}`) || field });
          break;
        case 'type':
          message = t('validation.common.type', { 
            field: t(`fields.${field}`) || field,
            type: error.params.type
          });
          break;
        case 'format':
          message = t('validation.common.format', { 
            field: t(`fields.${field}`) || field,
            format: error.params.format
          });
          break;
        case 'minimum':
          message = t('validation.common.minimum', { 
            field: t(`fields.${field}`) || field,
            limit: error.params.limit
          });
          break;
        case 'maximum':
          message = t('validation.common.maximum', { 
            field: t(`fields.${field}`) || field,
            limit: error.params.limit
          });
          break;
        case 'minLength':
          message = t('validation.common.minLength', { 
            field: t(`fields.${field}`) || field,
            limit: error.params.limit
          });
          break;
        case 'maxLength':
          message = t('validation.common.maxLength', { 
            field: t(`fields.${field}`) || field,
            limit: error.params.limit
          });
          break;
        case 'enum':
          message = t('validation.common.enum', { 
            field: t(`fields.${field}`) || field,
            allowedValues: error.params.allowedValues?.join(', ')
          });
          break;
        case 'pattern':
          message = t('validation.common.pattern', { 
            field: t(`fields.${field}`) || field
          });
          break;
        default:
          message = error.message || t('validation.common.invalid', { 
            field: t(`fields.${field}`) || field
          });
      }
    }
    
    // 将错误消息添加到字段
    if (!fieldErrors[field]) {
      fieldErrors[field] = [];
    }
    fieldErrors[field].push(message);
  });
  
  return fieldErrors;
};

/**
 * 使用 JSON Schema 验证表单数据的 Hook
 * 
 * @param {Object} schema - JSON Schema 对象
 * @param {Object} options - 验证选项
 * @returns {Object} 验证相关的方法和状态
 */
export const useSchemaValidator = (schema, options = {}) => {
  const { t } = useI18n();
  const [validator, setValidator] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formErrors, setFormErrors] = useState([]);
  const [isValid, setIsValid] = useState(true);
  
  // 编译 schema
  useEffect(() => {
    if (schema) {
      try {
        const compiledValidator = ajv.compile(schema);
        setValidator(compiledValidator);
      } catch (err) {
        console.error('Schema compilation error:', err);
        setFormErrors([t('validation.schema_invalid')]);
      }
    }
  }, [schema, t]);
  
  /**
   * 验证整个表单数据
   * @param {Object} data - 要验证的表单数据
   * @returns {boolean} 验证是否通过
   */
  const validateForm = useCallback((data) => {
    if (!validator) return false;
    
    const valid = validator(data);
    
    if (!valid) {
      const errors = formatFieldErrors(validator.errors, t);
      setFieldErrors(errors);
      
      // 提取顶级表单错误（没有指定字段的错误）
      const topLevelErrors = validator.errors
        .filter(err => !err.instancePath || err.instancePath === '')
        .map(err => err.message);
      
      setFormErrors(topLevelErrors);
    } else {
      setFieldErrors({});
      setFormErrors([]);
    }
    
    setIsValid(valid);
    return valid;
  }, [validator, t]);
  
  /**
   * 验证单个字段
   * @param {string} fieldName - 字段名称
   * @param {any} value - 字段值
   * @param {Object} formData - 整个表单数据（用于上下文验证）
   * @returns {boolean} 验证是否通过
   */
  const validateField = useCallback((fieldName, value, formData) => {
    if (!validator || !formData) return true;
    
    // 验证整个表单，因为某些字段可能依赖于其他字段
    const valid = validator(formData);
    
    if (!valid) {
      const errors = formatFieldErrors(validator.errors, t);
      
      // 只更新当前字段的错误
      setFieldErrors(prevErrors => ({
        ...prevErrors,
        [fieldName]: errors[fieldName] || []
      }));
      
      return !errors[fieldName];
    } else {
      // 清除当前字段的错误
      setFieldErrors(prevErrors => {
        const newErrors = { ...prevErrors };
        delete newErrors[fieldName];
        return newErrors;
      });
      
      return true;
    }
  }, [validator, t]);
  
  /**
   * 获取字段的验证规则（用于 Ant Design 表单）
   * @param {string} fieldName - 字段名称
   * @returns {Array} 验证规则数组
   */
  const getFieldRules = useCallback((fieldName) => {
    if (!schema || !schema.properties) return [];
    
    const fieldPath = fieldName.split('.');
    let fieldSchema = schema;
    
    // 递归查找嵌套字段的 schema
    for (const part of fieldPath) {
      if (fieldSchema.properties && fieldSchema.properties[part]) {
        fieldSchema = fieldSchema.properties[part];
      } else {
        return []; // 字段不在 schema 中
      }
    }
    
    const rules = [];
    
    // 必填字段
    if (schema.required && schema.required.includes(fieldName)) {
      rules.push({
        required: true,
        message: t('validation.common.required', { field: t(`fields.${fieldName}`) || fieldName })
      });
    }
    
    // 字段类型
    if (fieldSchema.type) {
      rules.push({
        type: fieldSchema.type,
        message: t('validation.common.type', { 
          field: t(`fields.${fieldName}`) || fieldName,
          type: fieldSchema.type
        })
      });
    }
    
    // 最小/最大值（数字）
    if (fieldSchema.minimum !== undefined) {
      rules.push({
        min: fieldSchema.minimum,
        message: t('validation.common.minimum', { 
          field: t(`fields.${fieldName}`) || fieldName,
          limit: fieldSchema.minimum
        })
      });
    }
    
    if (fieldSchema.maximum !== undefined) {
      rules.push({
        max: fieldSchema.maximum,
        message: t('validation.common.maximum', { 
          field: t(`fields.${fieldName}`) || fieldName,
          limit: fieldSchema.maximum
        })
      });
    }
    
    // 最小/最大长度（字符串）
    if (fieldSchema.minLength !== undefined) {
      rules.push({
        min: fieldSchema.minLength,
        message: t('validation.common.minLength', { 
          field: t(`fields.${fieldName}`) || fieldName,
          limit: fieldSchema.minLength
        })
      });
    }
    
    if (fieldSchema.maxLength !== undefined) {
      rules.push({
        max: fieldSchema.maxLength,
        message: t('validation.common.maxLength', { 
          field: t(`fields.${fieldName}`) || fieldName,
          limit: fieldSchema.maxLength
        })
      });
    }
    
    // 模式匹配（字符串）
    if (fieldSchema.pattern) {
      rules.push({
        pattern: new RegExp(fieldSchema.pattern),
        message: t('validation.common.pattern', { 
          field: t(`fields.${fieldName}`) || fieldName
        })
      });
    }
    
    // 枚举值
    if (fieldSchema.enum) {
      rules.push({
        enum: fieldSchema.enum,
        message: t('validation.common.enum', { 
          field: t(`fields.${fieldName}`) || fieldName,
          allowedValues: fieldSchema.enum.join(', ')
        })
      });
    }
    
    // 格式
    if (fieldSchema.format) {
      rules.push({
        format: fieldSchema.format,
        message: t('validation.common.format', { 
          field: t(`fields.${fieldName}`) || fieldName,
          format: fieldSchema.format
        })
      });
    }
    
    // 自定义验证器（用于复杂验证）
    rules.push({
      validator: (_, value) => {
        const valid = validateField(fieldName, value, options.formData);
        return valid 
          ? Promise.resolve() 
          : Promise.reject(new Error(fieldErrors[fieldName]?.[0]));
      }
    });
    
    return rules;
  }, [schema, t, validateField, fieldErrors, options.formData]);
  
  // 清除所有错误
  const clearErrors = useCallback(() => {
    setFieldErrors({});
    setFormErrors([]);
    setIsValid(true);
  }, []);
  
  return {
    validateForm,
    validateField,
    getFieldRules,
    fieldErrors,
    formErrors,
    isValid,
    clearErrors
  };
};

export default useSchemaValidator;