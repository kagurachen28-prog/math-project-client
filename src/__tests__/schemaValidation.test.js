/**
 * Schema Validation Utility Tests
 * 
 * Tests for the client-side schema validation utility.
 */

import * as SchemaValidation from '../utils/schemaValidation';
import userSchema from '../schemas/userSchema.json';
import examResultSchema from '../schemas/examResultSchema.json';
import validationMessages from '../i18n/validationMessages';

describe('Schema Validation Utility', () => {
  // Test getLocalizedMessages function
  describe('getLocalizedMessages', () => {
    test('should return English messages by default', () => {
      const messages = SchemaValidation.getLocalizedMessages();
      expect(messages).toBe(validationMessages['en-US']);
    });

    test('should return specified locale messages', () => {
      const messages = SchemaValidation.getLocalizedMessages('zh-CN');
      expect(messages).toBe(validationMessages['zh-CN']);
    });

    test('should fallback to English for unsupported locale', () => {
      const messages = SchemaValidation.getLocalizedMessages('fr-FR');
      expect(messages).toBe(validationMessages['en-US']);
    });
  });

  // Test formatErrorMessage function
  describe('formatErrorMessage', () => {
    test('should replace field placeholder', () => {
      const result = SchemaValidation.formatErrorMessage(
        '{field} is required', 
        'Email'
      );
      expect(result).toBe('Email is required');
    });

    test('should replace multiple parameters', () => {
      const result = SchemaValidation.formatErrorMessage(
        '{field} must be at least {min} characters', 
        'Password',
        { min: 8 }
      );
      expect(result).toBe('Password must be at least 8 characters');
    });

    test('should handle missing parameters', () => {
      const result = SchemaValidation.formatErrorMessage(
        '{field} must be one of: {values}', 
        'Status'
      );
      expect(result).toBe('Status must be one of: {values}');
    });
  });

  // Test validateWithAjv function
  describe('validateWithAjv', () => {
    test('should validate valid data', () => {
      const data = {
        email: 'test@example.com',
        provider: 'local',
        name: 'Test User'
      };
      
      const result = SchemaValidation.validateWithAjv(userSchema, data);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    test('should return errors for invalid data', () => {
      const data = {
        // Missing required provider field
        email: 'test@example.com'
      };
      
      const result = SchemaValidation.validateWithAjv(userSchema, data);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should validate against format constraints', () => {
      const data = {
        email: 'not-an-email',
        provider: 'local'
      };
      
      const result = SchemaValidation.validateWithAjv(userSchema, data);
      expect(result.valid).toBe(false);
      
      // Find the format error
      const formatError = result.errors.find(
        error => error.keyword === 'format' && error.params.format === 'email'
      );
      expect(formatError).toBeDefined();
    });

    test('should validate enum constraints', () => {
      const data = {
        email: 'test@example.com',
        provider: 'invalid-provider' // Not in enum
      };
      
      const result = SchemaValidation.validateWithAjv(userSchema, data);
      expect(result.valid).toBe(false);
      
      // Find the enum error
      const enumError = result.errors.find(
        error => error.keyword === 'enum' && error.params.allowedValues
      );
      expect(enumError).toBeDefined();
    });
  });

  // Test formatAjvErrors function
  describe('formatAjvErrors', () => {
    test('should format AJV errors into field-keyed object', () => {
      const ajvErrors = [
        {
          keyword: 'required',
          instancePath: '',
          schemaPath: '#/required',
          params: { missingProperty: 'email' },
          message: 'must have required property \'email\''
        },
        {
          keyword: 'format',
          instancePath: '/email',
          schemaPath: '#/properties/email/format',
          params: { format: 'email' },
          message: 'must match format "email"'
        }
      ];
      
      const result = SchemaValidation.formatAjvErrors(ajvErrors);
      expect(result).toHaveProperty('email');
    });

    test('should use localized messages when available', () => {
      const ajvErrors = [
        {
          keyword: 'required',
          instancePath: '',
          schemaPath: '#/required',
          params: { missingProperty: 'email' },
          message: 'must have required property \'email\''
        }
      ];
      
      // Set up a mock messages object
      const mockMessages = {
        'email.required': 'Email is a required field'
      };
      
      // Temporarily mock the getLocalizedMessages function
      const originalGetMessages = SchemaValidation.getLocalizedMessages;
      SchemaValidation.getLocalizedMessages = jest.fn().mockReturnValue(mockMessages);
      
      const result = SchemaValidation.formatAjvErrors(ajvErrors);
      expect(result.email).toBe('Email is a required field');
      
      // Restore the original function
      SchemaValidation.getLocalizedMessages = originalGetMessages;
    });
  });

  // Test generateDefaultValues function
  describe('generateDefaultValues', () => {
    test('should generate default values from schema', () => {
      const schema = {
        properties: {
          name: { type: 'string' },
          age: { type: 'number' },
          isActive: { type: 'boolean' },
          tags: { type: 'array' },
          address: { type: 'object' },
          role: { type: 'string', default: 'user' }
        }
      };
      
      const defaults = SchemaValidation.generateDefaultValues(schema);
      
      expect(defaults).toEqual({
        name: '',
        age: null,
        isActive: false,
        tags: [],
        address: {},
        role: 'user'
      });
    });

    test('should handle null schema', () => {
      expect(SchemaValidation.generateDefaultValues(null)).toEqual({});
    });

    test('should handle schema without properties', () => {
      expect(SchemaValidation.generateDefaultValues({})).toEqual({});
    });
  });

  // Test createSchemaResolver function (integration test)
  describe('createSchemaResolver', () => {
    test('should create a working resolver for React Hook Form', () => {
      const resolver = SchemaValidation.createSchemaResolver(userSchema);
      expect(typeof resolver).toBe('function');
      
      // Mock validation context
      const mockContext = {
        fields: {},
        formState: { errors: {} }
      };
      
      // Valid data
      const validResult = resolver({
        email: 'test@example.com',
        provider: 'local'
      }, mockContext, { fields: {} });
      
      expect(validResult.errors).toEqual({});
      
      // Invalid data
      const invalidResult = resolver({
        email: 'not-an-email'
        // Missing required provider
      }, mockContext, { fields: {} });
      
      expect(Object.keys(invalidResult.errors).length).toBeGreaterThan(0);
    });
  });

  // Test the integration with exam result schema
  describe('Exam Result Schema Integration', () => {
    test('should validate a valid exam result', () => {
      const validExamResult = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        user_id: 1,
        exam_id: '123e4567-e89b-12d3-a456-426614174001',
        status: 'completed',
        start_time: new Date().toISOString()
      };
      
      const result = SchemaValidation.validateWithAjv(examResultSchema, validExamResult);
      expect(result.valid).toBe(true);
    });

    test('should reject an invalid exam result', () => {
      const invalidExamResult = {
        // Missing required fields
        id: 'not-a-uuid',
        user_id: 'not-a-number'
      };
      
      const result = SchemaValidation.validateWithAjv(examResultSchema, invalidExamResult);
      expect(result.valid).toBe(false);
    });
  });
});