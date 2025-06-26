/**
 * Test suite for validation utilities
 */

// Example validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Password must contain uppercase letter' };
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Password must contain lowercase letter' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Password must contain number' };
  return { valid: true, message: 'Password is valid' };
};

const validateUsername = (username) => {
  if (username.length < 3) return false;
  if (username.length > 20) return false;
  return /^[a-zA-Z0-9_]+$/.test(username);
};

describe('Validation Utilities', () => {
  describe('validateEmail', () => {
    test('should validate correct email formats', () => {
      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('test.user@domain.co.uk')).toBe(true);
      expect(validateEmail('user+tag@example.com')).toBe(true);
    });

    test('should reject invalid email formats', () => {
      expect(validateEmail('invalid.email')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('user@')).toBe(false);
      expect(validateEmail('user @example.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('validatePassword', () => {
    test('should validate strong passwords', () => {
      const result = validatePassword('StrongPass123');
      expect(result.valid).toBe(true);
      expect(result.message).toBe('Password is valid');
    });

    test('should reject passwords that are too short', () => {
      const result = validatePassword('Pass1');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('Password must be at least 8 characters');
    });

    test('should reject passwords without uppercase', () => {
      const result = validatePassword('weakpass123');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('Password must contain uppercase letter');
    });

    test('should reject passwords without lowercase', () => {
      const result = validatePassword('WEAKPASS123');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('Password must contain lowercase letter');
    });

    test('should reject passwords without numbers', () => {
      const result = validatePassword('WeakPassword');
      expect(result.valid).toBe(false);
      expect(result.message).toBe('Password must contain number');
    });
  });

  describe('validateUsername', () => {
    test('should validate correct usernames', () => {
      expect(validateUsername('user123')).toBe(true);
      expect(validateUsername('test_user')).toBe(true);
      expect(validateUsername('UserName')).toBe(true);
    });

    test('should reject usernames that are too short', () => {
      expect(validateUsername('ab')).toBe(false);
    });

    test('should reject usernames that are too long', () => {
      expect(validateUsername('thisusernameiswaytoolong')).toBe(false);
    });

    test('should reject usernames with invalid characters', () => {
      expect(validateUsername('user@name')).toBe(false);
      expect(validateUsername('user name')).toBe(false);
      expect(validateUsername('user-name')).toBe(false);
    });
  });
});