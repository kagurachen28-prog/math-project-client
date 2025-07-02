import { 
  getEnv, 
  getApiBaseUrl, 
  isDevelopment, 
  isProduction, 
  isTest,
  API_BASE_URL,
  IS_DEV,
  IS_PROD,
  IS_TEST
} from '../../utils/envHelper';

describe('envHelper', () => {
  // Store original environment
  const originalNodeEnv = process.env.NODE_ENV;
  const originalReactAppApiUrl = process.env.REACT_APP_API_URL;

  beforeEach(() => {
    // Clear environment variables
    delete process.env.NODE_ENV;
    delete process.env.REACT_APP_API_URL;
  });

  afterEach(() => {
    // Restore original environment
    if (originalNodeEnv !== undefined) {
      process.env.NODE_ENV = originalNodeEnv;
    }
    if (originalReactAppApiUrl !== undefined) {
      process.env.REACT_APP_API_URL = originalReactAppApiUrl;
    }
  });

  describe('getEnv', () => {
    it('should return environment variable value when it exists', () => {
      process.env.TEST_VAR = 'test-value';
      expect(getEnv('TEST_VAR')).toBe('test-value');
      delete process.env.TEST_VAR;
    });

    it('should return default value when environment variable does not exist', () => {
      expect(getEnv('NON_EXISTENT_VAR', 'default')).toBe('default');
    });

    it('should return undefined when environment variable does not exist and no default provided', () => {
      expect(getEnv('NON_EXISTENT_VAR')).toBeUndefined();
    });

    it('should handle empty string environment variable', () => {
      process.env.EMPTY_VAR = '';
      expect(getEnv('EMPTY_VAR', 'default')).toBe('default');
      delete process.env.EMPTY_VAR;
    });

    it('should handle zero value environment variable', () => {
      process.env.ZERO_VAR = '0';
      expect(getEnv('ZERO_VAR', 'default')).toBe('0');
      delete process.env.ZERO_VAR;
    });

    it('should handle false value environment variable', () => {
      process.env.FALSE_VAR = 'false';
      expect(getEnv('FALSE_VAR', 'default')).toBe('false');
      delete process.env.FALSE_VAR;
    });

    it('should work in Jest test environment (non-Vite)', () => {
      // In Jest, import.meta should be undefined, so it should use process.env
      process.env.JEST_TEST_VAR = 'jest-value';
      expect(getEnv('JEST_TEST_VAR')).toBe('jest-value');
      delete process.env.JEST_TEST_VAR;
    });
  });

  describe('getApiBaseUrl', () => {
    it('should return REACT_APP_API_URL when set', () => {
      process.env.REACT_APP_API_URL = 'https://api.example.com';
      expect(getApiBaseUrl()).toBe('https://api.example.com');
    });

    it('should return default URL when REACT_APP_API_URL is not set', () => {
      expect(getApiBaseUrl()).toBe('http://localhost:8888/api');
    });

    it('should return default URL when REACT_APP_API_URL is empty', () => {
      process.env.REACT_APP_API_URL = '';
      expect(getApiBaseUrl()).toBe('http://localhost:8888/api');
    });
  });

  describe('isDevelopment', () => {
    it('should return true when NODE_ENV is development', () => {
      process.env.NODE_ENV = 'development';
      expect(isDevelopment()).toBe(true);
    });

    it('should return false when NODE_ENV is not development', () => {
      process.env.NODE_ENV = 'production';
      expect(isDevelopment()).toBe(false);
    });

    it('should return false when NODE_ENV is not set', () => {
      expect(isDevelopment()).toBe(false);
    });

    it('should return false when NODE_ENV is empty', () => {
      process.env.NODE_ENV = '';
      expect(isDevelopment()).toBe(false);
    });
  });

  describe('isProduction', () => {
    it('should return true when NODE_ENV is production', () => {
      process.env.NODE_ENV = 'production';
      expect(isProduction()).toBe(true);
    });

    it('should return false when NODE_ENV is not production', () => {
      process.env.NODE_ENV = 'development';
      expect(isProduction()).toBe(false);
    });

    it('should return false when NODE_ENV is not set', () => {
      expect(isProduction()).toBe(false);
    });

    it('should return false when NODE_ENV is empty', () => {
      process.env.NODE_ENV = '';
      expect(isProduction()).toBe(false);
    });
  });

  describe('isTest', () => {
    it('should return true when NODE_ENV is test', () => {
      process.env.NODE_ENV = 'test';
      expect(isTest()).toBe(true);
    });

    it('should return false when NODE_ENV is not test', () => {
      process.env.NODE_ENV = 'development';
      expect(isTest()).toBe(false);
    });

    it('should return false when NODE_ENV is not set', () => {
      expect(isTest()).toBe(false);
    });

    it('should return false when NODE_ENV is empty', () => {
      process.env.NODE_ENV = '';
      expect(isTest()).toBe(false);
    });
  });

  describe('exported constants', () => {
    it('should export API_BASE_URL constant', () => {
      expect(typeof API_BASE_URL).toBe('string');
      expect(API_BASE_URL.length).toBeGreaterThan(0);
    });

    it('should export IS_DEV constant', () => {
      expect(typeof IS_DEV).toBe('boolean');
    });

    it('should export IS_PROD constant', () => {
      expect(typeof IS_PROD).toBe('boolean');
    });

    it('should export IS_TEST constant', () => {
      expect(typeof IS_TEST).toBe('boolean');
    });
  });

  describe('edge cases', () => {
    it('should handle undefined default value explicitly', () => {
      expect(getEnv('NON_EXISTENT', undefined)).toBeUndefined();
    });

    it('should handle null default value', () => {
      expect(getEnv('NON_EXISTENT', null)).toBeNull();
    });

    it('should handle numeric default value', () => {
      expect(getEnv('NON_EXISTENT', 42)).toBe(42);
    });

    it('should handle boolean default value', () => {
      expect(getEnv('NON_EXISTENT', true)).toBe(true);
      expect(getEnv('NON_EXISTENT', false)).toBe(false);
    });

    it('should handle object default value', () => {
      const defaultObj = { key: 'value' };
      expect(getEnv('NON_EXISTENT', defaultObj)).toBe(defaultObj);
    });

    it('should handle array default value', () => {
      const defaultArray = ['value1', 'value2'];
      expect(getEnv('NON_EXISTENT', defaultArray)).toBe(defaultArray);
    });
  });

  describe('environment detection edge cases', () => {
    it('should handle case-sensitive NODE_ENV values', () => {
      process.env.NODE_ENV = 'Development'; // Capital D
      expect(isDevelopment()).toBe(false);
      expect(isProduction()).toBe(false);
      expect(isTest()).toBe(false);
    });

    it('should handle NODE_ENV with whitespace', () => {
      process.env.NODE_ENV = ' development ';
      expect(isDevelopment()).toBe(false); // Exact match required
    });

    it('should handle special NODE_ENV values', () => {
      process.env.NODE_ENV = 'staging';
      expect(isDevelopment()).toBe(false);
      expect(isProduction()).toBe(false);
      expect(isTest()).toBe(false);
    });
  });
});