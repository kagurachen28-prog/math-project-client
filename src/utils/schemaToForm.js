/**
 * Schema to Form Integration Utility
 * 
 * This utility integrates JSON Schema with React Hook Form.
 * It provides functions to create form resolvers, validation rules, and default values.
 */

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { buildYup } from 'json-schema-to-yup';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { formatValidationErrors } from './validationErrorFormatter';
import { getValidationMessages } from '../i18n/validation';

// Initialize AJV for validation
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

/**
 * Create a Yup resolver from JSON Schema for React Hook Form
 * 
 * @param {Object} schema - JSON Schema object
 * @param {Object} options - Options for the resolver
 * @returns {Function} Resolver function for React Hook Form
 */
export function createSchemaResolver(schema, options = {}) {
  // Convert JSON Schema to Yup schema
  const yupSchema = convertJsonSchemaToYup(schema, options);
  
  // Create and return resolver
  return yupResolver(yupSchema);
}

/**
 * Convert a JSON Schema to a Yup validation schema
 * 
 * @param {Object} jsonSchema - JSON Schema object
 * @param {Object} options - Options for the conversion
 * @returns {Object} Yup validation schema
 */
export function convertJsonSchemaToYup(jsonSchema, options = {}) {
  // Default config for json-schema-to-yup
  const config = {
    // Use field titles or property names for labels
    computed: {
      label: (jsonSchema, value) => jsonSchema.title || value
    },
    
    // Use our own error message system
    errMessages: options.customMessages || {},
    
    // Custom transformation options
    transformOptions: {
      dateTimeTransform: true,
      emailTransform: true,
      dateTransform: true,
      // Add any other custom transforms here
    },
    
    ...options
  };
  
  // Use buildYup to convert JSON Schema to Yup schema
  try {
    return buildYup(jsonSchema, config);
  } catch (err) {
    console.error('Error converting JSON Schema to Yup:', err);
    // Return a simple schema that allows all values
    return yup.object().shape({});
  }
}

/**
 * Generate default values from a JSON schema
 * 
 * @param {Object} schema - JSON Schema object
 * @returns {Object} Default values for the form
 */
export function generateDefaultValues(schema) {
  if (!schema || !schema.properties) {
    return {};
  }
  
  const defaultValues = {};
  
  // Extract default values from schema properties
  Object.entries(schema.properties).forEach(([property, definition]) => {
    // If default value is defined in schema, use it
    if (definition.default !== undefined) {
      defaultValues[property] = definition.default;
      return;
    }
    
    // Otherwise generate a type-appropriate default value
    switch (definition.type) {
      case 'string':
        defaultValues[property] = '';
        break;
      case 'number':
      case 'integer':
        // For numbers, use minimum if defined, otherwise 0
        defaultValues[property] = definition.minimum !== undefined ? definition.minimum : 0;
        break;
      case 'boolean':
        defaultValues[property] = false;
        break;
      case 'array':
        defaultValues[property] = [];
        break;
      case 'object':
        // Recursively process nested objects
        if (definition.properties) {
          defaultValues[property] = generateDefaultValues(definition);
        } else {
          defaultValues[property] = {};
        }
        break;
      default:
        defaultValues[property] = null;
    }
  });
  
  return defaultValues;
}

/**
 * Validate data directly using AJV and JSON Schema
 * 
 * @param {Object} schema - JSON Schema object
 * @param {Object} data - Data to validate
 * @param {string} locale - Locale for error messages
 * @returns {Object} Validation result with errors
 */
export function validateWithSchema(schema, data, locale = 'en-US') {
  try {
    // Compile the schema
    const validate = ajv.compile(schema);
    
    // Perform validation
    const valid = validate(data);
    
    // Get validation messages for the current locale
    const messages = getValidationMessages(locale);
    
    // Format field labels
    const fieldLabels = {};
    if (schema.properties) {
      Object.entries(schema.properties).forEach(([name, property]) => {
        fieldLabels[name] = property.title || name;
      });
    }
    
    // Return validation result
    return {
      valid,
      errors: valid ? [] : validate.errors,
      // Format error messages if there are errors
      formattedErrors: valid ? {} : formatValidationErrors(validate.errors, fieldLabels, locale)
    };
  } catch (err) {
    console.error('Schema validation error:', err);
    return {
      valid: false,
      errors: [{ message: 'Schema validation failed' }],
      formattedErrors: { _error: 'Schema validation failed' }
    };
  }
}

/**
 * Generate form fields configuration from JSON schema
 * 
 * @param {Object} schema - JSON Schema object
 * @returns {Array} Array of field configurations
 */
export function generateFormConfig(schema) {
  if (!schema || !schema.properties) {
    return [];
  }
  
  const formConfig = [];
  
  // Process each property in the schema
  Object.entries(schema.properties).forEach(([name, property]) => {
    // Basic field configuration
    const fieldConfig = {
      name,
      label: property.title || name,
      description: property.description || '',
      required: schema.required?.includes(name) || false,
      type: 'text' // Default type
    };
    
    // Determine field type based on schema property
    if (property.type === 'string') {
      if (property.enum) {
        // Enum fields become select fields
        fieldConfig.type = property.ui?.presentation === 'radio' ? 'radio' : 'select';
        fieldConfig.options = property.enum.map(value => ({
          value,
          label: value
        }));
      } else if (property.format) {
        // Use appropriate input type for format
        switch (property.format) {
          case 'email':
            fieldConfig.type = 'email';
            break;
          case 'uri':
            fieldConfig.type = 'url';
            break;
          case 'date-time':
            fieldConfig.type = 'datetime-local';
            break;
          case 'date':
            fieldConfig.type = 'date';
            break;
          case 'time':
            fieldConfig.type = 'time';
            break;
          case 'password':
            fieldConfig.type = 'password';
            break;
          default:
            fieldConfig.type = 'text';
        }
      } else if (property.ui?.multiline || 
                (property.maxLength && property.maxLength > 100)) {
        // Long text fields use textarea
        fieldConfig.type = 'textarea';
        fieldConfig.multiline = true;
        fieldConfig.rows = property.ui?.rows || 4;
      }
    } else if (property.type === 'number' || property.type === 'integer') {
      if (property.enum) {
        // Number enum becomes select
        fieldConfig.type = 'select';
        fieldConfig.options = property.enum.map(value => ({
          value,
          label: String(value)
        }));
      } else if (property.minimum !== undefined && 
                property.maximum !== undefined &&
                property.ui?.presentation === 'slider') {
        // Number with range becomes slider
        fieldConfig.type = 'slider';
        fieldConfig.min = property.minimum;
        fieldConfig.max = property.maximum;
        fieldConfig.step = property.multipleOf || 1;
      } else {
        fieldConfig.type = 'number';
      }
    } else if (property.type === 'boolean') {
      fieldConfig.type = property.ui?.presentation === 'switch' ? 'switch' : 'checkbox';
    } else if (property.type === 'array' && property.items) {
      fieldConfig.type = 'array';
      fieldConfig.isArray = true;
      // Add nested item configuration
      if (property.items.type === 'object' && property.items.properties) {
        fieldConfig.items = generateFormConfig(property.items);
      }
    } else if (property.type === 'object' && property.properties) {
      fieldConfig.type = 'object';
      // Add nested field configuration
      fieldConfig.fields = generateFormConfig(property);
    }
    
    formConfig.push(fieldConfig);
  });
  
  return formConfig;
}

export default {
  createSchemaResolver,
  convertJsonSchemaToYup,
  generateDefaultValues,
  validateWithSchema,
  generateFormConfig
};