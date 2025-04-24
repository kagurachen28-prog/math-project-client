/**
 * English (US) Validation Messages
 * 
 * This file contains the default validation error messages in English.
 * These messages are used when validating forms using JSON Schema.
 */

const enUS = {
  // Required validation
  required: '{field} is required',
  
  // Type validation
  type: '{field} must be a valid {type}',
  type_string: '{field} must be text',
  type_number: '{field} must be a number',
  type_integer: '{field} must be a whole number',
  type_boolean: '{field} must be true or false',
  type_array: '{field} must be a list',
  type_object: '{field} must be an object',
  
  // String format validation
  format: '{field} is not in a valid format',
  format_email: '{field} must be a valid email address',
  format_uri: '{field} must be a valid URL',
  format_date: '{field} must be a valid date (YYYY-MM-DD)',
  format_date_time: '{field} must be a valid date and time',
  format_time: '{field} must be a valid time',
  format_password: '{field} must be a valid password',
  format_hostname: '{field} must be a valid hostname',
  format_ipv4: '{field} must be a valid IPv4 address',
  format_ipv6: '{field} must be a valid IPv6 address',
  
  // String length validation
  minLength: '{field} must be at least {min} characters',
  maxLength: '{field} must be at most {max} characters',
  
  // Pattern validation
  pattern: '{field} is not in the correct format',
  
  // Number validation
  minimum: '{field} must be at least {min}',
  maximum: '{field} must be at most {max}',
  exclusiveMinimum: '{field} must be greater than {min}',
  exclusiveMaximum: '{field} must be less than {max}',
  multipleOf: '{field} must be a multiple of {value}',
  
  // Array validation
  minItems: '{field} must have at least {min} items',
  maxItems: '{field} must have at most {max} items',
  uniqueItems: '{field} must have unique items',
  
  // Enum validation
  enum: '{field} must be one of: {values}',
  
  // Conditional validation
  dependencies: '{field} depends on {deps}',
  
  // Generic error
  invalidValue: '{field} has an invalid value',
  
  // Complex validation
  oneOf: '{field} must match exactly one of the allowed schemas',
  anyOf: '{field} must match at least one of the allowed schemas',
  allOf: '{field} must match all of the allowed schemas',
  not: '{field} must not match the disallowed schema',
  
  // Custom validation
  custom: '{field} is invalid'
};

export default enUS;