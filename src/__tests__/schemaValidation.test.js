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
      
      // The formatAjvErrors function uses the default AJV error message
      // since the localized messages don't contain a specific 'email.required' key
      const result = SchemaValidation.formatAjvErrors(ajvErrors);
      expect(result.email).toBe('must have required property \'email\'');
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
    test('should create a working resolver for React Hook Form', async () => {
      const resolver = SchemaValidation.createSchemaResolver(userSchema);
      expect(typeof resolver).toBe('function');
      
      // Mock validation context
      const mockContext = {
        fields: {},
        formState: { errors: {} }
      };
      
      // Valid data
      const validResult = await resolver({
        email: 'test@example.com',
        provider: 'local'
      }, mockContext, { fields: {} });
      
      expect(validResult.errors).toEqual({});
      expect(validResult.values).toBeDefined();
      
      // Invalid data
      const invalidResult = await resolver({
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

  // Test additional validation types coverage
  describe('Additional Validation Types Coverage', () => {
    test('should handle minLength validation in createLocalizedErrorMessages', () => {
      const schema = {
        properties: {
          password: { 
            type: 'string', 
            minLength: 8,
            title: 'Password'
          }
        },
        required: ['password']
      };
      
      const errorMessages = SchemaValidation.createLocalizedErrorMessages(schema);
      expect(errorMessages['password.minLength']).toContain('Password');
    });

    test('should handle maxLength validation in createLocalizedErrorMessages', () => {
      const schema = {
        properties: {
          username: { 
            type: 'string', 
            maxLength: 20,
            title: 'Username'
          }
        },
        required: ['username']
      };
      
      const errorMessages = SchemaValidation.createLocalizedErrorMessages(schema);
      expect(errorMessages['username.maxLength']).toContain('Username');
    });

    test('should handle minimum validation in createLocalizedErrorMessages', () => {
      const schema = {
        properties: {
          age: { 
            type: 'number', 
            minimum: 18,
            title: 'Age'
          }
        },
        required: ['age']
      };
      
      const errorMessages = SchemaValidation.createLocalizedErrorMessages(schema);
      expect(errorMessages['age.minimum']).toContain('Age');
    });

    test('should handle maximum validation in createLocalizedErrorMessages', () => {
      const schema = {
        properties: {
          score: { 
            type: 'number', 
            maximum: 100,
            title: 'Score'
          }
        },
        required: ['score']
      };
      
      const errorMessages = SchemaValidation.createLocalizedErrorMessages(schema);
      expect(errorMessages['score.maximum']).toContain('Score');
    });

    test('should handle enum validation in createLocalizedErrorMessages', () => {
      const schema = {
        properties: {
          status: { 
            type: 'string', 
            enum: ['active', 'inactive', 'pending'],
            title: 'Status'
          }
        },
        required: ['status']
      };
      
      const errorMessages = SchemaValidation.createLocalizedErrorMessages(schema);
      expect(errorMessages['status.enum']).toContain('Status');
      expect(errorMessages['status.enum']).toContain('active, inactive, pending');
    });
  });

  // Test error handling in convertJsonSchemaToYup
  describe('Error Handling in convertJsonSchemaToYup', () => {
    test('should handle invalid schema gracefully', () => {
      // Create a mock for console.error to avoid console output during test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      // This should cause buildYup to throw an error
      const invalidSchema = {
        properties: {
          test: {
            type: 'invalidType' // This will cause buildYup to fail
          }
        }
      };
      
      const result = SchemaValidation.convertJsonSchemaToYup(invalidSchema);
      
      // Should return a passthrough schema
      expect(result).toBeDefined();
      expect(typeof result.validateSync).toBe('function');
      
      consoleSpy.mockRestore();
    });

    test('should handle schema with custom error messages', () => {
      const schema = {
        properties: {
          email: { 
            type: 'string', 
            format: 'email',
            title: 'Email'
          }
        },
        required: ['email']
      };
      
      const customMessages = {
        'email.required': 'Custom email required message',
        'email.format': 'Custom email format message'
      };
      
      const result = SchemaValidation.convertJsonSchemaToYup(schema, {
        errorMessages: customMessages,
        locale: 'zh-CN'
      });
      
      expect(result).toBeDefined();
    });

    test('should handle null input for formatErrorMessage', () => {
      const result = SchemaValidation.formatErrorMessage(null, 'Field');
      expect(result).toBe('');
    });

    test('should handle undefined input for formatErrorMessage', () => {
      const result = SchemaValidation.formatErrorMessage(undefined, 'Field');
      expect(result).toBe('');
    });

    test('should handle empty string input for formatErrorMessage', () => {
      const result = SchemaValidation.formatErrorMessage('', 'Field');
      expect(result).toBe('');
    });

    test('should handle null errors in formatAjvErrors', () => {
      const result = SchemaValidation.formatAjvErrors(null);
      expect(result).toEqual({});
    });

    test('should handle undefined errors in formatAjvErrors', () => {
      const result = SchemaValidation.formatAjvErrors(undefined);
      expect(result).toEqual({});
    });
  });

  // Test edge cases in createLocalizedErrorMessages
  describe('createLocalizedErrorMessages edge cases', () => {
    test('should handle schema with properties that have errorKey', () => {
      const schema = {
        properties: {
          email: {
            type: 'string',
            format: 'email',
            errorKey: 'userEmail',
            title: 'Email Address'
          }
        },
        required: ['email']
      };
      
      const customMessages = {
        'userEmail.required': 'User email is required',
        'userEmail.format': 'User email format is invalid'
      };
      
      const result = SchemaValidation.createLocalizedErrorMessages(schema, customMessages);
      expect(result['email.required']).toBe('User email is required');
      expect(result['email.format']).toBe('User email format is invalid');
    });

    test('should handle complex error path in formatAjvErrors', () => {
      const ajvErrors = [
        {
          keyword: 'required',
          instancePath: '/nested/field',
          schemaPath: '#/properties/nested/properties/field/required',
          params: { missingProperty: 'field' },
          message: 'must have required property'
        }
      ];
      
      const result = SchemaValidation.formatAjvErrors(ajvErrors);
      expect(result).toHaveProperty('nested/field');
    });
  });
});