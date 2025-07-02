import {
  formatErrorMessage,
  formatValidationErrors,
  formatFieldLabel
} from '../../utils/validationErrorFormatter';
import { getValidationMessages } from '../../i18n/validation';

// Mock i18n validation messages
jest.mock('../../i18n/validation', () => ({
  getValidationMessages: jest.fn()
}));

describe('validationErrorFormatter', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Default mock implementation
    getValidationMessages.mockReturnValue({
      required: '{field} is required',
      type_string: '{field} must be a string',
      type_number: '{field} must be a number',
      type_email: '{field} must be a valid email',
      format_email: '{field} must be a valid email address',
      minLength: '{field} must be at least {limit} characters',
      maxLength: '{field} cannot exceed {limit} characters',
      minimum: '{field} must be at least {limit}',
      maximum: '{field} cannot exceed {limit}',
      pattern: '{field} has an invalid format',
      custom: '{field} is invalid'
    });
  });

  describe('formatErrorMessage', () => {
    it('should replace {field} placeholder with field name', () => {
      const result = formatErrorMessage(
        '{field} is required',
        'Email',
        {},
        'en-US'
      );
      expect(result).toBe('Email is required');
    });

    it('should replace parameter placeholders', () => {
      const result = formatErrorMessage(
        '{field} must be at least {limit} characters',
        'Password',
        { limit: 8 },
        'en-US'
      );
      expect(result).toBe('Password must be at least 8 characters');
    });

    it('should replace multiple occurrences of the same placeholder', () => {
      const result = formatErrorMessage(
        '{field} must be between {limit} and {limit} characters',
        'Username',
        { limit: 5 },
        'en-US'
      );
      expect(result).toBe('Username must be between 5 and 5 characters');
    });

    it('should handle empty message', () => {
      const result = formatErrorMessage('', 'Field', {}, 'en-US');
      expect(result).toBe('');
    });

    it('should handle null/undefined message', () => {
      const result = formatErrorMessage(null, 'Field', {}, 'en-US');
      expect(result).toBe('');
    });

    it('should handle missing parameters gracefully', () => {
      const result = formatErrorMessage(
        '{field} must be at least {missingParam} characters',
        'Text',
        {},
        'en-US'
      );
      expect(result).toBe('Text must be at least {missingParam} characters');
    });
  });

  describe('formatFieldLabel', () => {
    it('should convert snake_case to Title Case', () => {
      expect(formatFieldLabel('user_name')).toBe('User Name');
      expect(formatFieldLabel('email_address')).toBe('Email Address');
    });

    it('should convert camelCase to Title Case', () => {
      expect(formatFieldLabel('userName')).toBe('User Name');
      expect(formatFieldLabel('emailAddress')).toBe('Email Address');
    });

    it('should handle single words', () => {
      expect(formatFieldLabel('email')).toBe('Email');
      expect(formatFieldLabel('password')).toBe('Password');
    });

    it('should handle mixed case formats', () => {
      expect(formatFieldLabel('userEmail_Address')).toBe('User Email  Address');
    });

    it('should capitalize first letter of each word', () => {
      expect(formatFieldLabel('first_name')).toBe('First Name');
      expect(formatFieldLabel('last_name')).toBe('Last Name');
    });
  });

  describe('formatValidationErrors', () => {
    it('should return empty object for no errors', () => {
      expect(formatValidationErrors(null)).toEqual({});
      expect(formatValidationErrors(undefined)).toEqual({});
      expect(formatValidationErrors([])).toEqual({});
      expect(formatValidationErrors('not an array')).toEqual({});
    });

    it('should format required field errors', () => {
      const errors = [{
        keyword: 'required',
        instancePath: '',
        params: { missingProperty: 'email' }
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        email: 'Email is required'
      });
    });

    it('should format type errors with specific messages', () => {
      const errors = [{
        keyword: 'type',
        instancePath: '/age',
        params: { type: 'number' }
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        age: 'Age must be a number'
      });
    });

    it('should format validation errors with custom field labels', () => {
      const errors = [{
        keyword: 'required',
        instancePath: '',
        params: { missingProperty: 'user_email' }
      }];
      
      const fieldLabels = {
        user_email: 'Email Address'
      };
      
      const result = formatValidationErrors(errors, fieldLabels);
      
      expect(result).toEqual({
        user_email: 'Email Address is required'
      });
    });

    it('should format minLength errors with parameters', () => {
      const errors = [{
        keyword: 'minLength',
        instancePath: '/password',
        params: { limit: 8 }
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        password: 'Password must be at least 8 characters'
      });
    });

    it('should format multiple errors for different fields', () => {
      const errors = [
        {
          keyword: 'required',
          instancePath: '',
          params: { missingProperty: 'email' }
        },
        {
          keyword: 'minLength',
          instancePath: '/password',
          params: { limit: 8 }
        },
        {
          keyword: 'maximum',
          instancePath: '/age',
          params: { limit: 120 }
        }
      ];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        email: 'Email is required',
        password: 'Password must be at least 8 characters',
        age: 'Age cannot exceed 120'
      });
    });

    it('should use custom message for unknown error types', () => {
      const errors = [{
        keyword: 'unknownKeyword',
        instancePath: '/field',
        params: {}
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        field: 'Field is invalid'
      });
    });

    it('should handle format-specific errors', () => {
      const errors = [{
        keyword: 'format',
        instancePath: '/email',
        params: { format: 'email' }
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        email: 'Email must be a valid email address'
      });
    });

    it('should handle errors with deep instance paths', () => {
      const errors = [{
        keyword: 'required',
        instancePath: '/user/profile/email',
        params: {}
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        'user/profile/email': 'User/Profile/Email is required'
      });
    });

    it('should skip errors without field names', () => {
      const errors = [
        {
          keyword: 'required',
          instancePath: '',
          params: {} // No missingProperty
        },
        {
          keyword: 'type',
          // No instancePath
          params: { type: 'string' }
        }
      ];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({});
    });

    it('should use different locale messages', () => {
      const chineseMessages = {
        required: '{field}是必填项',
        type_string: '{field}必须是字符串',
        minLength: '{field}至少需要{limit}个字符'
      };
      
      getValidationMessages.mockReturnValue(chineseMessages);
      
      const errors = [{
        keyword: 'required',
        instancePath: '',
        params: { missingProperty: 'name' }
      }];
      
      const result = formatValidationErrors(errors, {}, 'zh-CN');
      
      expect(getValidationMessages).toHaveBeenCalledWith('zh-CN');
      expect(result).toEqual({
        name: 'Name是必填项'
      });
    });

    it('should handle pattern validation errors', () => {
      const errors = [{
        keyword: 'pattern',
        instancePath: '/username',
        params: { pattern: '^[a-zA-Z0-9]+$' }
      }];
      
      const result = formatValidationErrors(errors);
      
      expect(result).toEqual({
        username: 'Username has an invalid format'
      });
    });

    it('should keep the last error for each field', () => {
      const errors = [
        {
          keyword: 'required',
          instancePath: '',
          params: { missingProperty: 'email' }
        },
        {
          keyword: 'format',
          instancePath: '/email',
          params: { format: 'email' }
        }
      ];
      
      const result = formatValidationErrors(errors);
      
      // Should have the last error for email field (implementation overwrites)
      expect(result).toEqual({
        email: 'Email must be a valid email address'
      });
    });
  });

  describe('default export', () => {
    it('should export all functions as default object', () => {
      const defaultExport = require('../../utils/validationErrorFormatter').default;
      
      expect(defaultExport).toHaveProperty('formatErrorMessage');
      expect(defaultExport).toHaveProperty('formatValidationErrors');
      expect(defaultExport).toHaveProperty('formatFieldLabel');
      expect(typeof defaultExport.formatErrorMessage).toBe('function');
      expect(typeof defaultExport.formatValidationErrors).toBe('function');
      expect(typeof defaultExport.formatFieldLabel).toBe('function');
    });
  });
});