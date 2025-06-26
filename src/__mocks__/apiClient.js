/**
 * Mock for API Client
 */

// Track API calls for testing
let apiCallHistory = [];

// Mock response defaults
const defaultResponses = {
  get: { data: {}, status: 200 },
  post: { data: { success: true }, status: 201 },
  put: { data: { success: true }, status: 200 },
  delete: { data: { success: true }, status: 204 },
  patch: { data: { success: true }, status: 200 }
};

// Create a mock API client
const createMockClient = () => {
  const client = {
    // Track interceptors
    interceptors: {
      request: {
        use: jest.fn((onFulfilled, onRejected) => {
          client._requestInterceptor = onFulfilled;
          client._requestErrorInterceptor = onRejected;
          return 0;
        }),
        eject: jest.fn()
      },
      response: {
        use: jest.fn((onFulfilled, onRejected) => {
          client._responseInterceptor = onFulfilled;
          client._responseErrorInterceptor = onRejected;
          return 0;
        }),
        eject: jest.fn()
      }
    },
    
    // Base configuration
    defaults: {
      baseURL: 'http://localhost:8888/api',
      timeout: 30000,
      headers: {
        common: {},
        get: {},
        post: { 'Content-Type': 'application/json' },
        put: { 'Content-Type': 'application/json' },
        patch: { 'Content-Type': 'application/json' },
        delete: {}
      }
    },
    
    // HTTP methods
    get: jest.fn((url, config) => {
      apiCallHistory.push({ method: 'GET', url, config });
      return Promise.resolve(defaultResponses.get);
    }),
    
    post: jest.fn((url, data, config) => {
      apiCallHistory.push({ method: 'POST', url, data, config });
      return Promise.resolve(defaultResponses.post);
    }),
    
    put: jest.fn((url, data, config) => {
      apiCallHistory.push({ method: 'PUT', url, data, config });
      return Promise.resolve(defaultResponses.put);
    }),
    
    delete: jest.fn((url, config) => {
      apiCallHistory.push({ method: 'DELETE', url, config });
      return Promise.resolve(defaultResponses.delete);
    }),
    
    patch: jest.fn((url, data, config) => {
      apiCallHistory.push({ method: 'PATCH', url, data, config });
      return Promise.resolve(defaultResponses.patch);
    }),
    
    request: jest.fn((config) => {
      apiCallHistory.push({ method: config.method?.toUpperCase() || 'GET', ...config });
      return Promise.resolve(defaultResponses[config.method?.toLowerCase() || 'get']);
    }),
    
    // Utility methods
    create: jest.fn((config) => createMockClient()),
    
    CancelToken: {
      source: jest.fn(() => ({
        token: 'mock-cancel-token',
        cancel: jest.fn()
      }))
    },
    
    isCancel: jest.fn((value) => value && value.__CANCEL__)
  };
  
  return client;
};

// Default export is the API client instance
const apiClient = createMockClient();

// Test utilities
export const mockApiResponse = (method, url, response) => {
  const methodName = method.toLowerCase();
  const currentMock = apiClient[methodName];
  
  currentMock.mockImplementation((reqUrl, ...args) => {
    apiCallHistory.push({ method: method.toUpperCase(), url: reqUrl, args });
    
    // Match URL patterns
    if (reqUrl === url || reqUrl.includes(url)) {
      if (response instanceof Error) {
        return Promise.reject(response);
      }
      return Promise.resolve(response);
    }
    
    // Default response
    return Promise.resolve(defaultResponses[methodName]);
  });
};

export const mockApiError = (method, url, error) => {
  const errorResponse = {
    response: {
      status: error.status || 500,
      data: error.data || { error: 'Server error' },
      headers: error.headers || {}
    },
    message: error.message || 'Request failed',
    code: error.code || 'ERR_NETWORK'
  };
  
  mockApiResponse(method, url, errorResponse);
};

export const getApiCallHistory = () => [...apiCallHistory];

export const clearApiCallHistory = () => {
  apiCallHistory = [];
};

export const resetApiMocks = () => {
  clearApiCallHistory();
  
  // Reset all method mocks
  Object.keys(defaultResponses).forEach(method => {
    if (apiClient[method]) {
      apiClient[method].mockClear();
      apiClient[method].mockImplementation((url, ...args) => {
        apiCallHistory.push({ method: method.toUpperCase(), url, args });
        return Promise.resolve(defaultResponses[method]);
      });
    }
  });
};

export const getLastApiCall = () => apiCallHistory[apiCallHistory.length - 1];

export const findApiCall = (method, urlPattern) => {
  return apiCallHistory.find(call => 
    call.method === method.toUpperCase() &&
    (typeof urlPattern === 'string' ? call.url.includes(urlPattern) : urlPattern.test(call.url))
  );
};

// Export configured client
export const configureApiClient = (config) => {
  Object.assign(apiClient.defaults, config);
  return apiClient;
};

// Add auth token
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

export default apiClient;