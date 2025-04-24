/**
 * 基于 JSON Schema 的表单验证工具
 * 提供完整表单验证和错误信息收集
 */
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { getErrorMessages } from './fieldValidator';

// 初始化 AJV 实例
const ajv = new Ajv({
  allErrors: true,  // 收集所有错误
  verbose: true,    // 提供详细错误信息
  strict: false     // 关闭严格模式
});

// 添加格式验证支持
addFormats(ajv);

/**
 * 验证完整表单数据
 * @param {object} formData - 要验证的表单数据
 * @param {object} schema - 完整的 Schema 对象
 * @returns {object} 包含验证结果、错误列表和错误映射的对象
 */
export function validateForm(formData, schema) {
  if (!schema) {
    return {
      valid: false,
      errors: [{ message: 'Schema 未提供' }],
      errorMap: {}
    };
  }

  try {
    const validator = ajv.compile(schema);
    const valid = validator(formData);
    
    // 如果验证成功
    if (valid) {
      return {
        valid: true,
        errors: null,
        errorMap: {}
      };
    }
    
    // 整理验证错误
    const errors = validator.errors || [];
    const errorMap = groupErrorsByField(errors, schema);
    
    return {
      valid: false,
      errors,
      errorMap
    };
  } catch (err) {
    console.error('Form validation error:', err);
    return {
      valid: false,
      errors: [{ message: `验证过程出错: ${err.message}` }],
      errorMap: { _form: [`验证过程出错: ${err.message}`] }
    };
  }
}

/**
 * 按字段分组错误信息
 * @param {Array} errors - AJV 错误数组
 * @param {object} schema - Schema 对象
 * @returns {object} 字段路径到错误消息数组的映射
 */
function groupErrorsByField(errors, schema) {
  const errorMap = {};
  
  errors.forEach(error => {
    let path = '';
    
    // 处理不同类型的错误路径
    if (error.instancePath) {
      // 移除开头的斜杠
      path = error.instancePath.startsWith('/') 
        ? error.instancePath.substring(1).replace(/\//g, '.') 
        : error.instancePath;
    } 
    // 处理 required 错误
    else if (error.keyword === 'required' && error.params && error.params.missingProperty) {
      path = error.params.missingProperty;
    } 
    // 处理其他情况
    else {
      // 表单级错误使用 _form 作为键
      path = '_form';
    }
    
    // 查找该路径对应的 schema
    let fieldSchema = schema;
    if (path && path !== '_form') {
      const pathParts = path.split('.');
      for (const part of pathParts) {
        if (fieldSchema && fieldSchema.properties && fieldSchema.properties[part]) {
          fieldSchema = fieldSchema.properties[part];
        } else {
          fieldSchema = null;
          break;
        }
      }
    }
    
    const message = getErrorMessages([error], fieldSchema)[0];
    
    // 添加错误到对应字段
    if (!errorMap[path]) {
      errorMap[path] = [];
    }
    
    // 避免重复的错误消息
    if (!errorMap[path].includes(message)) {
      errorMap[path].push(message);
    }
  });
  
  return errorMap;
}

/**
 * 验证表单中的特定字段
 * @param {any} fieldValue - 字段值
 * @param {string} fieldPath - 字段路径
 * @param {object} schema - 完整的 Schema 对象
 * @returns {object} 包含验证结果和错误消息的对象
 */
export function validateFormField(fieldValue, fieldPath, schema) {
  if (!schema || !fieldPath) {
    return { valid: true, errors: [] };
  }
  
  // 构建仅包含目标字段的测试对象
  const testObj = buildObjectFromPath(fieldPath, fieldValue);
  const result = validateForm(testObj, schema);
  
  // 提取相关错误
  const fieldErrors = result.errorMap[fieldPath] || [];
  
  return {
    valid: fieldErrors.length === 0,
    errors: fieldErrors
  };
}

/**
 * 根据路径构建嵌套对象
 * @param {string} path - 点分隔的路径
 * @param {any} value - 要设置的值
 * @returns {object} 构建的对象
 */
function buildObjectFromPath(path, value) {
  const parts = path.split('.');
  const result = {};
  let current = result;
  
  for (let i = 0; i < parts.length - 1; i++) {
    current[parts[i]] = {};
    current = current[parts[i]];
  }
  
  current[parts[parts.length - 1]] = value;
  return result;
}

/**
 * 在表单提交前验证
 * @param {object} formData - 表单数据
 * @param {object} schema - Schema 对象
 * @returns {Promise} 解析为验证结果的 Promise
 */
export function validateBeforeSubmit(formData, schema) {
  return new Promise((resolve, reject) => {
    const result = validateForm(formData, schema);
    
    if (result.valid) {
      resolve(formData);
    } else {
      reject({
        validationErrors: result.errorMap,
        message: '表单验证失败，请检查输入'
      });
    }
  });
}

export default {
  validateForm,
  validateFormField,
  validateBeforeSubmit
};