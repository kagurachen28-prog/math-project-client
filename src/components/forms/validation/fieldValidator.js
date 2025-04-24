/**
 * 字段级验证工具
 * 提供针对单个字段的验证和错误消息格式化
 */
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

// 初始化 AJV
const ajv = new Ajv({
  allErrors: true,
  verbose: true,
  strict: false
});

// 添加格式验证支持
addFormats(ajv);

/**
 * 获取字段友好的错误消息
 * @param {Array} errors - AJV 错误数组
 * @param {Object} schema - 字段 Schema
 * @returns {Array} 用户友好的错误消息数组
 */
export function getErrorMessages(errors, schema) {
  if (!errors || !errors.length) {
    return [];
  }

  return errors.map(error => {
    // 获取字段的显示名称
    const fieldTitle = schema?.title || getFieldNameFromError(error);
    
    // 根据错误类型格式化错误消息
    switch (error.keyword) {
      case 'required':
        return `${fieldTitle || '此字段'}不能为空`;
        
      case 'type':
        const typeMap = {
          string: '字符串',
          number: '数字',
          integer: '整数',
          boolean: '布尔值',
          array: '数组',
          object: '对象'
        };
        return `${fieldTitle || '此字段'}必须是${typeMap[error.params.type] || error.params.type}`;
        
      case 'format':
        const formatMap = {
          email: '有效的电子邮件地址',
          uri: '有效的URL',
          'date-time': '有效的日期时间',
          date: '有效的日期',
          time: '有效的时间',
          uuid: '有效的UUID'
        };
        return `${fieldTitle || '此字段'}必须是${formatMap[error.params.format] || '正确的格式'}`;
        
      case 'pattern':
        return schema?.errorMessage?.pattern || 
               `${fieldTitle || '此字段'}格式不正确`;
        
      case 'minimum':
        return `${fieldTitle || '此值'}不能小于 ${error.params.limit}`;
        
      case 'maximum':
        return `${fieldTitle || '此值'}不能大于 ${error.params.limit}`;
        
      case 'minLength':
        return `${fieldTitle || '此字段'}长度不能少于 ${error.params.limit} 个字符`;
        
      case 'maxLength':
        return `${fieldTitle || '此字段'}长度不能超过 ${error.params.limit} 个字符`;
        
      case 'enum':
        return `${fieldTitle || '此字段'}必须是指定的值之一`;
        
      case 'const':
        return `${fieldTitle || '此字段'}必须是 ${error.params.allowedValue}`;
        
      case 'multipleOf':
        return `${fieldTitle || '此值'}必须是 ${error.params.multipleOf} 的倍数`;
        
      case 'minItems':
        return `${fieldTitle || '此数组'}至少需要 ${error.params.limit} 个项目`;
        
      case 'maxItems':
        return `${fieldTitle || '此数组'}不能超过 ${error.params.limit} 个项目`;
        
      case 'uniqueItems':
        return `${fieldTitle || '此数组'}中的项目必须是唯一的`;
        
      case 'dependencies':
        return `当 ${error.params.property} 存在时，${error.params.missingProperty} 也必须提供`;
        
      default:
        // 使用自定义错误消息或默认消息
        return schema?.errorMessage?.[error.keyword] || 
               error.message || 
               `${fieldTitle || '此字段'}验证失败`;
    }
  });
}

/**
 * 从错误中提取字段名称
 * @param {Object} error - AJV 错误对象
 * @returns {string} 字段名称
 */
function getFieldNameFromError(error) {
  if (error.instancePath) {
    const parts = error.instancePath.split('/');
    return parts[parts.length - 1];
  }
  
  if (error.params && error.params.missingProperty) {
    return error.params.missingProperty;
  }
  
  return '';
}

/**
 * 验证单个字段值
 * @param {any} value - 字段值
 * @param {Object} schema - 字段 Schema
 * @returns {Object} 包含验证结果和错误消息的对象
 */
export function validateField(value, schema) {
  if (!schema) {
    return { valid: true, errors: [] };
  }
  
  try {
    const validator = ajv.compile(schema);
    const valid = validator(value);
    
    if (valid) {
      return { valid: true, errors: [] };
    }
    
    const errors = validator.errors || [];
    const messages = getErrorMessages(errors, schema);
    
    return {
      valid: false,
      errors: messages
    };
  } catch (err) {
    console.error('Field validation error:', err);
    return {
      valid: false,
      errors: [`验证过程出错: ${err.message}`]
    };
  }
}

/**
 * 获取 Schema 中的所有必填字段
 * @param {Object} schema - Schema 对象
 * @param {string} [prefix=''] - 字段路径前缀
 * @returns {Array} 必填字段路径数组
 */
export function getRequiredFields(schema, prefix = '') {
  if (!schema) return [];
  
  let requiredFields = [];
  
  // 处理当前级别的必填字段
  if (schema.required && Array.isArray(schema.required)) {
    requiredFields = schema.required.map(field => 
      prefix ? `${prefix}.${field}` : field
    );
  }
  
  // 递归处理子对象和嵌套属性
  if (schema.properties) {
    Object.entries(schema.properties).forEach(([propName, propSchema]) => {
      if (propSchema.type === 'object') {
        const nestedPrefix = prefix ? `${prefix}.${propName}` : propName;
        const nestedRequired = getRequiredFields(propSchema, nestedPrefix);
        requiredFields = [...requiredFields, ...nestedRequired];
      }
    });
  }
  
  return requiredFields;
}

export default {
  validateField,
  getErrorMessages,
  getRequiredFields
};