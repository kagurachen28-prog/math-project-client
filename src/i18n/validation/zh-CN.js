/**
 * Chinese (Simplified) Validation Messages
 * 
 * This file contains validation error messages in Simplified Chinese.
 * These messages are used when validating forms using JSON Schema.
 */

const zhCN = {
  // Required validation
  required: '{field}不能为空',
  
  // Type validation
  type: '{field}必须是有效的{type}',
  type_string: '{field}必须是文本',
  type_number: '{field}必须是数字',
  type_integer: '{field}必须是整数',
  type_boolean: '{field}必须是布尔值',
  type_array: '{field}必须是数组',
  type_object: '{field}必须是对象',
  
  // String format validation
  format: '{field}格式无效',
  format_email: '{field}必须是有效的电子邮箱地址',
  format_uri: '{field}必须是有效的网址',
  format_date: '{field}必须是有效的日期 (YYYY-MM-DD)',
  format_date_time: '{field}必须是有效的日期和时间',
  format_time: '{field}必须是有效的时间',
  format_password: '{field}必须是有效的密码',
  format_hostname: '{field}必须是有效的主机名',
  format_ipv4: '{field}必须是有效的IPv4地址',
  format_ipv6: '{field}必须是有效的IPv6地址',
  
  // String length validation
  minLength: '{field}最少需要{min}个字符',
  maxLength: '{field}最多只能有{max}个字符',
  
  // Pattern validation
  pattern: '{field}格式不正确',
  
  // Number validation
  minimum: '{field}必须大于或等于{min}',
  maximum: '{field}必须小于或等于{max}',
  exclusiveMinimum: '{field}必须大于{min}',
  exclusiveMaximum: '{field}必须小于{max}',
  multipleOf: '{field}必须是{value}的倍数',
  
  // Array validation
  minItems: '{field}至少需要{min}个项目',
  maxItems: '{field}最多只能有{max}个项目',
  uniqueItems: '{field}必须包含唯一项目',
  
  // Enum validation
  enum: '{field}必须是以下值之一: {values}',
  
  // Conditional validation
  dependencies: '{field}依赖于{deps}',
  
  // Generic error
  invalidValue: '{field}的值无效',
  
  // Complex validation
  oneOf: '{field}必须恰好符合一个允许的模式',
  anyOf: '{field}必须至少符合一个允许的模式',
  allOf: '{field}必须符合所有允许的模式',
  not: '{field}不能符合禁止的模式',
  
  // Custom validation
  custom: '{field}无效'
};

export default zhCN;