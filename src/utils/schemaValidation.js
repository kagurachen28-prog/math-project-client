/**
 * Schema Validation Utility
 * 
 * This utility provides functions to validate data against JSON schemas
 * on the client side, compatible with React Hook Form.
 */

import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { buildYup } from 'json-schema-to-yup';
import validationMessages from '../i18n/validationMessages';

// Initialize AJV with formats and allow union types
const ajv = new Ajv({ 
  allErrors: true,
  allowUnionTypes: true  // Allow union types to suppress strict mode warnings
});
addFormats(ajv);

/**
 * Get localized validation messages based on current locale
 * 
 * @param {string} locale - Current locale (e.g., 'en-US', 'zh-CN')
 * @returns {Object} Localized validation messages
 */
export const getLocalizedMessages = (locale = 'en-US') => {
  return validationMessages[locale] || validationMessages['en-US'];
};

/**
 * Format error message with field name and parameters
 * 
 * @param {string} message - Error message template
 * @param {string} fieldName - Field name
 * @param {Object} params - Parameters for template
 * @returns {string} Formatted error message
 */
export const formatErrorMessage = (message, fieldName, params = {}) => {
  if (!message) return '';
  
  let formattedMessage = message.replace('{field}', fieldName);
  
  // Replace all other parameters
  Object.keys(params).forEach(key => {
    formattedMessage = formattedMessage.replace(`{${key}}`, params[key]);
  });
  
  return formattedMessage;
};

/**
 * Create localized error messages for Yup
 * 
 * @param {Object} schema - JSON Schema
 * @param {Object} customMessages - Custom error messages
 * @param {string} locale - Current locale
 * @returns {Object} Error message configuration for json-schema-to-yup
 */
export const createLocalizedErrorMessages = (schema, customMessages = {}, locale = 'en-US') => {
  const messages = getLocalizedMessages(locale);
  const errorMessages = {};
  
  // Process properties to create field-specific error messages
  if (schema.properties) {
    Object.keys(schema.properties).forEach(fieldName => {
      const property = schema.properties[fieldName];
      const propertyKey = property.errorKey || fieldName;
      const fieldType = property.title || fieldName;
      
      // Create messages for different validation types
      if (schema.required && schema.required.includes(fieldName)) {
        // First check for a custom field-specific required message
        const customKey = `${propertyKey}.required`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.required;
                        
        errorMessages[`${fieldName}.required`] = formatErrorMessage(
          message, fieldType, { field: fieldType }
        );
      }
      
      if (property.type) {
        const customKey = `${propertyKey}.type`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.type;
                        
        errorMessages[`${fieldName}.type`] = formatErrorMessage(
          message, fieldType, { field: fieldType, type: property.type }
        );
      }
      
      if (property.format) {
        const customKey = `${propertyKey}.format`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.format;
                        
        errorMessages[`${fieldName}.format`] = formatErrorMessage(
          message, fieldType, { field: fieldType, format: property.format }
        );
      }
      
      if (property.minLength) {
        const customKey = `${propertyKey}.minLength`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.minLength;
                        
        errorMessages[`${fieldName}.minLength`] = formatErrorMessage(
          message, fieldType, { field: fieldType, min: property.minLength }
        );
      }
      
      if (property.maxLength) {
        const customKey = `${propertyKey}.maxLength`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.maxLength;
                        
        errorMessages[`${fieldName}.maxLength`] = formatErrorMessage(
          message, fieldType, { field: fieldType, max: property.maxLength }
        );
      }
      
      if (property.minimum !== undefined) {
        const customKey = `${propertyKey}.minimum`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.minimum;
                        
        errorMessages[`${fieldName}.minimum`] = formatErrorMessage(
          message, fieldType, { field: fieldType, min: property.minimum }
        );
      }
      
      if (property.maximum !== undefined) {
        const customKey = `${propertyKey}.maximum`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.maximum;
                        
        errorMessages[`${fieldName}.maximum`] = formatErrorMessage(
          message, fieldType, { field: fieldType, max: property.maximum }
        );
      }
      
      if (property.enum) {
        const customKey = `${propertyKey}.enum`;
        const message = customMessages[customKey] || 
                        messages[customKey] || 
                        messages.enum;
                        
        errorMessages[`${fieldName}.enum`] = formatErrorMessage(
          message, fieldType, { field: fieldType, values: property.enum.join(', ') }
        );
      }
    });
  }
  
  // Merge with custom messages
  return { ...errorMessages, ...customMessages };
};

/**
 * Directly validate data using AJV and JSON Schema
 * 
 * @param {Object} schema - JSON Schema definition
 * @param {Object} data - Data to validate
 * @returns {Object} Validation result with errors
 */
export const validateWithAjv = (schema, data) => {
  const validate = ajv.compile(schema);
  const valid = validate(data);
  
  return {
    valid,
    errors: validate.errors || []
  };
};

/**
 * Format AJV errors into a user-friendly object
 * 
 * @param {Array} errors - AJV error objects
 * @param {string} locale - Current locale
 * @returns {Object} Field-keyed error messages
 */
export const formatAjvErrors = (errors, locale = 'en-US') => {
  if (!errors) return {};
  
  const messages = getLocalizedMessages(locale);
  
  return errors.reduce((result, error) => {
    const path = error.instancePath.replace(/^\//, '');
    const field = path || (error.params && error.params.missingProperty) || 'root';
    
    // Try to get a localized message
    const keyword = error.keyword;
    const messageKey = `${field}.${keyword}`;
    let message = messages[messageKey] || error.message;
    
    // Replace params in the message
    if (error.params) {
      Object.keys(error.params).forEach(key => {
        message = message.replace(`{${key}}`, error.params[key]);
      });
    }
    
    result[field] = message;
    return result;
  }, {});
};

/**
 * Convert a JSON Schema to Yup schema for React Hook Form
 * 
 * @param {Object} jsonSchema - JSON Schema definition
 * @param {Object} options - Configuration options
 * @returns {Object} Yup schema
 */
export const convertJsonSchemaToYup = (jsonSchema, options = {}) => {
  try {
    // Remove any $schema property which isn't needed for validation
    const schema = { ...jsonSchema };
    delete schema.$schema;
    
    // Get localized error messages
    const errorMessages = createLocalizedErrorMessages(
      schema, 
      options.errorMessages || {}, 
      options.locale || 'en-US'
    );
    
    // Configuration for json-schema-to-yup
    const config = {
      // Enable custom error messages
      errorMessages,
      // Set custom field transformations
      transformations: options.transformations || {}
    };
    
    return buildYup(schema, config);
  } catch (error) {
    console.error('Error converting JSON Schema to Yup:', error);
    // Return a passthrough schema if conversion fails
    return yup.object().shape({});
  }
};

/**
 * Create a React Hook Form resolver from a JSON Schema
 * 
 * @param {Object} jsonSchema - JSON Schema definition
 * @param {Object} options - Configuration options
 * @returns {Function} React Hook Form resolver
 */
export const createSchemaResolver = (jsonSchema, options = {}) => {
  const schema = convertJsonSchemaToYup(jsonSchema, options);
  return yupResolver(schema);
};

/**
 * Generate default values from a JSON Schema
 * 
 * @param {Object} jsonSchema - JSON Schema definition
 * @returns {Object} Default values
 */
export const generateDefaultValues = (jsonSchema) => {
  if (!jsonSchema || !jsonSchema.properties) {
    return {};
  }
  
  const defaultValues = {};
  const { properties } = jsonSchema;
  
  // Extract default values from properties
  Object.keys(properties).forEach(key => {
    const property = properties[key];
    
    if (property.default !== undefined) {
      defaultValues[key] = property.default;
    } else if (property.type === 'string') {
      defaultValues[key] = '';
    } else if (property.type === 'number' || property.type === 'integer') {
      defaultValues[key] = null;
    } else if (property.type === 'boolean') {
      defaultValues[key] = false;
    } else if (property.type === 'array') {
      defaultValues[key] = [];
    } else if (property.type === 'object') {
      defaultValues[key] = {};
    }
  });
  
  return defaultValues;
};

export default {
  validateWithAjv,
  formatAjvErrors,
  convertJsonSchemaToYup,
  createSchemaResolver,
  generateDefaultValues,
  getLocalizedMessages,
  formatErrorMessage,
  createLocalizedErrorMessages
};