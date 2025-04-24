/**
 * Validation Error Formatter
 * 
 * This utility formats validation errors from Ajv using localized messages.
 * It provides user-friendly error messages based on the current locale.
 */

import { getValidationMessages } from '../i18n/validation';

/**
 * Format a validation error message with field name and parameters
 * 
 * @param {string} message - Error message template with placeholders
 * @param {string} fieldName - Name of the field with the error
 * @param {Object} params - Parameters to insert into the message
 * @param {string} locale - Current locale code
 * @returns {string} Formatted error message
 */
export function formatErrorMessage(message, fieldName, params = {}, locale = 'en-US') {
  if (!message) return '';
  
  // Replace field placeholder with the field name
  let formattedMessage = message.replace('{field}', fieldName);
  
  // Replace all other placeholders with parameter values
  Object.entries(params).forEach(([key, value]) => {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    formattedMessage = formattedMessage.replace(regex, value);
  });
  
  return formattedMessage;
}

/**
 * Format Ajv validation errors into user-friendly messages
 * 
 * @param {Array} errors - Ajv error objects
 * @param {Object} fieldLabels - Map of field names to display labels
 * @param {string} locale - Current locale code
 * @returns {Object} Formatted errors by field name
 */
export function formatValidationErrors(errors, fieldLabels = {}, locale = 'en-US') {
  if (!errors || !Array.isArray(errors) || errors.length === 0) {
    return {};
  }
  
  // Get localized validation messages
  const messages = getValidationMessages(locale);
  
  // Format each error
  const formattedErrors = {};
  
  errors.forEach(error => {
    // Get field name from error path
    let fieldName = '';
    
    if (error.instancePath) {
      // For most errors, the field name is in instancePath
      fieldName = error.instancePath.replace(/^\//, '');
    } else if (error.params && error.params.missingProperty) {
      // For required errors, the field name is in params.missingProperty
      fieldName = error.params.missingProperty;
    }
    
    if (!fieldName) return;
    
    // Get display label for the field
    const fieldLabel = fieldLabels[fieldName] || formatFieldLabel(fieldName);
    
    // Determine message template based on error keyword and params
    const messageKey = getMessageKey(error);
    const messageTemplate = messages[messageKey] || messages.custom || '{field} is invalid';
    
    // Format the error message
    const formattedMessage = formatErrorMessage(
      messageTemplate,
      fieldLabel,
      error.params,
      locale
    );
    
    // Store the formatted error
    formattedErrors[fieldName] = formattedMessage;
  });
  
  return formattedErrors;
}

/**
 * Get the message key for an error based on its keyword and params
 * 
 * @param {Object} error - Ajv error object
 * @returns {string} Message key
 */
function getMessageKey(error) {
  const { keyword, params } = error;
  
  // For type errors, we can provide more specific messages
  if (keyword === 'type' && params && params.type) {
    return `type_${params.type}`;
  }
  
  // For format errors, we can provide format-specific messages
  if (keyword === 'format' && params && params.format) {
    return `format_${params.format}`;
  }
  
  return keyword;
}

/**
 * Format a field name into a human-readable label
 * 
 * @param {string} fieldName - Field name from the schema
 * @returns {string} Formatted field label
 */
export function formatFieldLabel(fieldName) {
  return fieldName
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/\b\w/g, c => c.toUpperCase());
}

export default {
  formatErrorMessage,
  formatValidationErrors,
  formatFieldLabel
};