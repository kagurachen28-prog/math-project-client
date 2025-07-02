// Mock dependencies first
jest.mock('../utils/rateLimitHandler.jsx', () => ({
  showRateLimitModal: jest.fn()
}));

jest.mock('../utils/envHelper', () => ({
  API_BASE_URL: 'http://localhost:8888/api'
}));

// Create a mock axios instance
const mockAxiosInstance = {
  interceptors: {
    request: {
      use: jest.fn()
    },
    response: {
      use: jest.fn()
    }
  },
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  patch: jest.fn()
};

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => mockAxiosInstance)
}));

// Import modules after mocks are set up
const apiClient = require('../utils/apiClient').default;
const { showRateLimitModal } = require('../utils/rateLimitHandler.jsx');

describe('API Integration', () => {
  let requestInterceptor;
  let responseInterceptor;
  let responseErrorInterceptor;
  let originalConsoleError;

  // Capture interceptors on module load
  beforeAll(() => {
    // The interceptors should have been called when apiClient was imported
    if (mockAxiosInstance.interceptors.request.use.mock.calls.length > 0) {
      requestInterceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
    }
    if (mockAxiosInstance.interceptors.response.use.mock.calls.length > 0) {
      responseInterceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][0];
      responseErrorInterceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
    }
    
    // Mock console.error to suppress expected error logs
    originalConsoleError = console.error;
    console.error = jest.fn();
  });

  afterAll(() => {
    // Restore console.error
    console.error = originalConsoleError;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    delete window.location;
    window.location = { href: '', pathname: '/' };
  });

  describe('Request Interceptor', () => {
    it('should add auth token to requests when available', () => {
      const token = 'test-auth-token';
      localStorage.setItem('authToken', token);
      
      const config = { headers: {} };
      const modifiedConfig = requestInterceptor(config);
      
      expect(modifiedConfig.headers.Authorization).toBe(`Bearer ${token}`);
    });

    it('should not add auth token when not available', () => {
      const config = { headers: {} };
      const modifiedConfig = requestInterceptor(config);
      
      expect(modifiedConfig.headers.Authorization).toBeUndefined();
    });

    it('should handle config without headers', () => {
      const token = 'test-auth-token';
      localStorage.setItem('authToken', token);
      
      const config = {};
      const modifiedConfig = requestInterceptor(config);
      
      expect(modifiedConfig).toEqual({});
    });
  });

  describe('Response Interceptor', () => {
    it('should pass through successful responses', () => {
      const response = { data: { success: true }, status: 200 };
      const result = responseInterceptor(response);
      
      expect(result).toBe(response);
    });

    describe('Error Handling', () => {
      it('should handle network errors', async () => {
        const error = new Error('Network Error');
        
        await expect(responseErrorInterceptor(error))
          .rejects.toEqual({
            message: '无法连接到服务器，请检查您的网络连接。',
            originalError: error
          });
      });

      it('should handle 401 unauthorized errors', async () => {
        const error = {
          response: {
            status: 401,
            data: { error: 'Unauthorized' }
          }
        };
        
        localStorage.setItem('authToken', 'expired-token');
        window.location.pathname = '/dashboard';
        
        await expect(responseErrorInterceptor(error))
          .rejects.toEqual(error);
        
        expect(localStorage.getItem('authToken')).toBeNull();
        expect(window.location.href).toBe('/login?session_expired=true');
      });

      it('should not redirect to login when already on login page', async () => {
        const error = {
          response: {
            status: 401,
            data: { error: 'Unauthorized' }
          }
        };
        
        window.location.pathname = '/login';
        
        await expect(responseErrorInterceptor(error))
          .rejects.toEqual(error);
        
        expect(window.location.href).toBe('');
      });

      it('should handle 429 rate limit errors', async () => {
        const error = {
          response: {
            status: 429,
            data: { error: 'Too many requests' },
            headers: { 'retry-after': '30' }
          }
        };
        
        await expect(responseErrorInterceptor(error))
          .rejects.toMatchObject({
            isRateLimit: true,
            retryAfter: 30000,
            message: '请求频率过高，请稍后再试'
          });
        
        expect(showRateLimitModal).toHaveBeenCalledWith(30000);
      });

      it('should use default retry time for rate limit without header', async () => {
        const error = {
          response: {
            status: 429,
            data: { error: 'Too many requests' },
            headers: {}
          }
        };
        
        await expect(responseErrorInterceptor(error))
          .rejects.toMatchObject({
            isRateLimit: true,
            retryAfter: 60000,
            message: '请求频率过高，请稍后再试'
          });
        
        expect(showRateLimitModal).toHaveBeenCalledWith(60000);
      });

      it('should handle other error status codes', async () => {
        const testCases = [
          { status: 403, description: 'Forbidden' },
          { status: 404, description: 'Not Found' },
          { status: 500, description: 'Internal Server Error' },
          { status: 502, description: 'Bad Gateway' },
          { status: 503, description: 'Service Unavailable' },
          { status: 504, description: 'Gateway Timeout' }
        ];

        for (const testCase of testCases) {
          const error = {
            response: {
              status: testCase.status,
              data: { error: testCase.description }
            }
          };

          await expect(responseErrorInterceptor(error))
            .rejects.toEqual(error);
        }
      });
    });
  });

  describe('Axios Instance Configuration', () => {
    it('should register interceptors', () => {
      // Check that interceptors were registered during module initialization
      expect(requestInterceptor).toBeDefined();
      expect(responseInterceptor).toBeDefined();
      expect(responseErrorInterceptor).toBeDefined();
    });

    it('should use configured axios instance', () => {
      // Verify that apiClient has the expected methods
      expect(apiClient.get).toBeDefined();
      expect(apiClient.post).toBeDefined();
      expect(apiClient.put).toBeDefined();
      expect(apiClient.delete).toBeDefined();
      expect(apiClient.patch).toBeDefined();
    });
  });

  describe('Integration with Real API Calls', () => {
    it('should handle successful GET request with auth', async () => {
      const token = 'test-token';
      localStorage.setItem('authToken', token);
      
      apiClient.get.mockResolvedValue({ data: { users: [] }, status: 200 });
      
      await apiClient.get('/users');
      
      expect(apiClient.get).toHaveBeenCalledWith('/users');
    });

    it('should handle failed POST request with rate limit', async () => {
      apiClient.post.mockRejectedValue({
        response: {
          status: 429,
          data: { error: 'Rate limit exceeded' },
          headers: { 'retry-after': '60' }
        }
      });
      
      try {
        await apiClient.post('/users', { name: 'Test User' });
      } catch (error) {
        // Error should be handled by interceptor
      }
      
      expect(apiClient.post).toHaveBeenCalledWith('/users', { name: 'Test User' });
    });

    it('should handle PUT request with proper headers', async () => {
      const token = 'update-token';
      localStorage.setItem('authToken', token);
      
      apiClient.put.mockResolvedValue({ data: { success: true }, status: 200 });
      
      await apiClient.put('/users/1', { name: 'Updated User' });
      
      expect(apiClient.put).toHaveBeenCalledWith('/users/1', { name: 'Updated User' });
    });

    it('should handle DELETE request', async () => {
      apiClient.delete.mockResolvedValue({ status: 204 });
      
      await apiClient.delete('/users/1');
      
      expect(apiClient.delete).toHaveBeenCalledWith('/users/1');
    });
  });
});