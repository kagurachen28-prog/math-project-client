// Enhanced Setup Tests with comprehensive mocking
// This file can replace setupTests.js when ready

import '@testing-library/jest-dom';
import { mockLocalStorage } from './test-utils';

// Set up localStorage mock
global.localStorage = mockLocalStorage();

// Import Ant Design mocks
const antdMocks = require('./test-utils/antd-mocks').default;

// Mock Ant Design with enhanced components
jest.mock('antd', () => ({
  ...antdMocks,
  // Additional overrides if needed
  notification: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
  Tooltip: ({ children }) => children,
  Popover: ({ children }) => children,
  ConfigProvider: ({ children }) => children,
}));

// Mock Pro Components with better implementations
jest.mock('@ant-design/pro-components', () => ({
  ProFormText: ({ name, fieldProps, placeholder, rules, label }) => (
    <div className="pro-form-text">
      {label && <label htmlFor={name}>{label}</label>}
      <input
        id={name}
        name={name}
        data-testid={`input-${name}`}
        {...fieldProps}
        placeholder={placeholder}
      />
    </div>
  ),
  ProFormCheckbox: ({ children, name }) => (
    <div className="pro-form-checkbox">
      <input type="checkbox" id={name} name={name} />
      <label htmlFor={name}>{children}</label>
    </div>
  ),
  ProFormSwitch: ({ name, checkedChildren, unCheckedChildren, fieldProps }) => (
    <button
      role="switch"
      aria-checked={fieldProps?.checked || false}
      onClick={() => fieldProps?.onChange?.(!fieldProps?.checked)}
      disabled={fieldProps?.loading}
    >
      {fieldProps?.checked ? checkedChildren : unCheckedChildren}
    </button>
  ),
  ProForm: ({ children, onFinish, onFinishFailed }) => (
    <form
      data-testid="pro-form"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const formData = new FormData(e.target);
          const values = Object.fromEntries(formData);
          if (onFinish) await onFinish(values);
        } catch (error) {
          if (onFinishFailed) onFinishFailed(error);
        }
      }}
    >
      {children}
    </form>
  ),
  ProCard: ({ children, title, loading, ...props }) => (
    <div className="pro-card" {...props}>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          {title && <div className="pro-card-title">{title}</div>}
          <div className="pro-card-content">{children}</div>
        </>
      )}
    </div>
  ),
  PageContainer: ({ children, title, subTitle, content }) => (
    <div className="page-container">
      {title && <h1>{title}</h1>}
      {subTitle && <h2>{subTitle}</h2>}
      {content && <div className="page-content">{content}</div>}
      {children}
    </div>
  ),
}));

// Mock React Router Dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  useLocation: () => ({
    pathname: '/test',
    search: '',
    hash: '',
    state: null,
  }),
  useParams: () => ({}),
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  ),
  NavLink: ({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  ),
}));

// Mock i18n
jest.mock('./i18n', () => ({
  useI18n: () => ({
    t: (key) => key,
    locale: 'en',
    setLocale: jest.fn(),
  }),
  t: (key) => key,
}));

// Mock Vite-specific features
global.import = {
  meta: {
    env: {
      MODE: 'test',
      BASE_URL: '/',
      PROD: false,
      DEV: true,
      SSR: false,
      VITE_APP_API_URL: 'http://localhost:8888',
      VITE_APP_API_BASE_URL: 'http://localhost:8888/api',
    },
    glob: jest.fn(() => ({})),
  },
};

// Mock markdown/LaTeX processing libraries
jest.mock('unified', () => ({
  unified: jest.fn().mockReturnValue({
    use: jest.fn().mockReturnThis(),
    process: jest.fn().mockResolvedValue({ 
      toString: () => '<span class="math">Rendered LaTeX</span>' 
    }),
  }),
}));

jest.mock('katex', () => ({
  render: jest.fn((tex, element) => {
    element.innerHTML = `<span class="katex">${tex}</span>`;
  }),
  renderToString: jest.fn((tex) => `<span class="katex">${tex}</span>`),
}));

// Mock axios with interceptors
jest.mock('axios', () => {
  const mockAxios = {
    create: jest.fn(() => mockAxios),
    interceptors: {
      request: { 
        use: jest.fn((onFulfilled) => {
          mockAxios._requestInterceptor = onFulfilled;
          return 0;
        }), 
        eject: jest.fn() 
      },
      response: { 
        use: jest.fn((onFulfilled, onRejected) => {
          mockAxios._responseInterceptor = onFulfilled;
          mockAxios._responseErrorInterceptor = onRejected;
          return 0;
        }), 
        eject: jest.fn() 
      },
    },
    get: jest.fn(() => Promise.resolve({ data: {} })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    put: jest.fn(() => Promise.resolve({ data: {} })),
    delete: jest.fn(() => Promise.resolve({ data: {} })),
    patch: jest.fn(() => Promise.resolve({ data: {} })),
    defaults: { 
      baseURL: 'http://localhost:8888/api',
      headers: { common: {}, post: {}, get: {} },
    },
  };
  return mockAxios;
});

// Mock window methods
global.matchMedia = global.matchMedia || function() {
  return {
    matches: false,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  };
};

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
};

// Add custom matchers
expect.extend({
  toHaveBeenCalledWithMatch(received, expected) {
    const calls = received.mock.calls;
    const pass = calls.some(call => 
      JSON.stringify(call).includes(JSON.stringify(expected))
    );
    
    return {
      pass,
      message: () => 
        pass
          ? `Expected not to be called with match ${expected}`
          : `Expected to be called with match ${expected}`,
    };
  },
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  antdMocks.message._clearMessages();
});