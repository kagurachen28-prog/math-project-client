/**
 * Mock Helpers for Common Testing Scenarios
 */

// API Response Mocks
export const mockApiResponses = {
  // Knowledge points
  knowledgePoints: {
    success: {
      data: {
        knowledge_points: [
          {
            id: 1,
            title: 'Quadratic Formula',
            description: 'The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$',
            category: 'algebra',
            difficulty: 'medium',
          },
          {
            id: 2,
            title: 'Pythagorean Theorem',
            description: 'In a right triangle, $a^2 + b^2 = c^2$',
            category: 'geometry',
            difficulty: 'easy',
          },
        ],
        total: 2,
      },
    },
    error: {
      response: {
        status: 500,
        data: { error: 'Internal server error' },
      },
    },
  },

  // User authentication
  auth: {
    loginSuccess: {
      data: {
        token: 'mock-jwt-token',
        user: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          roles: ['student'],
        },
      },
    },
    loginError: {
      response: {
        status: 401,
        data: { error: 'Invalid credentials' },
      },
    },
  },

  // Exams
  exams: {
    listSuccess: {
      data: {
        exams: [
          {
            id: 1,
            title: 'AMC 8 Practice Test',
            duration_minutes: 40,
            total_questions: 25,
          },
        ],
      },
    },
  },

  // Progress
  progress: {
    success: {
      data: {
        data: [
          {
            knowledge_point_id: 1,
            is_read: true,
          },
          {
            knowledge_point_id: 2,
            is_read: false,
          },
        ],
      },
    },
  },
};

// Mock timers for async testing
export const mockTimers = () => {
  jest.useFakeTimers();
  
  return {
    runAllTimers: () => jest.runAllTimers(),
    runOnlyPendingTimers: () => jest.runOnlyPendingTimers(),
    advanceTimersByTime: (time) => jest.advanceTimersByTime(time),
    clearAllTimers: () => jest.clearAllTimers(),
    restore: () => jest.useRealTimers(),
  };
};

// Mock file uploads
export const createMockFile = (name = 'test.pdf', size = 1024, type = 'application/pdf') => {
  const file = new File(['test content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

// Mock intersection observer
export const mockIntersectionObserver = () => {
  const mockIntersectionObserver = jest.fn();
  mockIntersectionObserver.mockReturnValue({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  });
  window.IntersectionObserver = mockIntersectionObserver;
  return mockIntersectionObserver;
};

// Mock fetch
export const mockFetch = (responses = []) => {
  let callCount = 0;
  
  global.fetch = jest.fn(() => {
    const response = responses[callCount] || responses[responses.length - 1];
    callCount++;
    
    return Promise.resolve({
      ok: response.ok !== false,
      status: response.status || 200,
      json: async () => response.data,
      text: async () => JSON.stringify(response.data),
      headers: new Headers(response.headers || {}),
    });
  });
  
  return global.fetch;
};

// Mock WebSocket
export class MockWebSocket {
  constructor(url) {
    this.url = url;
    this.readyState = WebSocket.CONNECTING;
    this.onopen = null;
    this.onclose = null;
    this.onerror = null;
    this.onmessage = null;
    
    setTimeout(() => {
      this.readyState = WebSocket.OPEN;
      if (this.onopen) this.onopen();
    }, 0);
  }
  
  send(data) {
    // Mock send
  }
  
  close() {
    this.readyState = WebSocket.CLOSED;
    if (this.onclose) this.onclose();
  }
  
  mockReceiveMessage(data) {
    if (this.onmessage) {
      this.onmessage({ data: JSON.stringify(data) });
    }
  }
}

// Redux mock helpers
export const createMockStore = (initialState = {}) => {
  const store = {
    getState: jest.fn(() => initialState),
    dispatch: jest.fn(),
    subscribe: jest.fn(),
    replaceReducer: jest.fn(),
  };
  return store;
};

// Router mock helpers
export const createMockHistory = () => ({
  push: jest.fn(),
  replace: jest.fn(),
  go: jest.fn(),
  goBack: jest.fn(),
  goForward: jest.fn(),
  location: {
    pathname: '/test',
    search: '',
    hash: '',
  },
});

// Form mock helpers
export const createMockFormInstance = (initialValues = {}) => {
  let values = { ...initialValues };
  
  return {
    getFieldValue: jest.fn((name) => values[name]),
    getFieldsValue: jest.fn(() => values),
    setFieldsValue: jest.fn((newValues) => {
      values = { ...values, ...newValues };
    }),
    resetFields: jest.fn(() => {
      values = { ...initialValues };
    }),
    validateFields: jest.fn(() => Promise.resolve(values)),
    submit: jest.fn(),
  };
};

// Event mock helpers
export const createMockEvent = (type = 'click', options = {}) => ({
  type,
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
  target: {
    value: '',
    checked: false,
    ...options.target,
  },
  ...options,
});

// Clipboard mock
export const mockClipboard = () => {
  let clipboardData = '';
  
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: jest.fn((text) => {
        clipboardData = text;
        return Promise.resolve();
      }),
      readText: jest.fn(() => Promise.resolve(clipboardData)),
    },
    writable: true,
  });
};

// Performance mock
export const mockPerformance = () => {
  global.performance = {
    now: jest.fn(() => Date.now()),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntriesByType: jest.fn(() => []),
    getEntriesByName: jest.fn(() => []),
  };
};

// Export all helpers
export default {
  mockApiResponses,
  mockTimers,
  createMockFile,
  mockIntersectionObserver,
  mockFetch,
  MockWebSocket,
  createMockStore,
  createMockHistory,
  createMockFormInstance,
  createMockEvent,
  mockClipboard,
  mockPerformance,
};