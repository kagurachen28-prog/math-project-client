// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock the localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock antd components globally
jest.mock('antd', () => ({
  message: {
    error: jest.fn(),
    success: jest.fn(),
  },
  Progress: ({ percent }) => (
    <div data-testid="password-strength" data-percent={percent} />
  ),
  Form: {
    Item: ({ label, children }) => (
      <div data-label={label}>
        {children}
      </div>
    ),
    useForm: jest.fn().mockReturnValue([{
      getFieldValue: jest.fn(),
      setFieldsValue: jest.fn(),
      resetFields: jest.fn(),
      validateFields: jest.fn(),
    }]),
  },
  Typography: {
    Title: ({ children }) => <h1>{children}</h1>,
    Paragraph: ({ children }) => <p>{children}</p>,
    Text: ({ children }) => <span>{children}</span>,
  },
  Modal: ({ visible, onOk, onCancel, children, ...props }) => 
    visible ? <div data-testid="modal" {...props}>{children}</div> : null,
  Button: ({ children, onClick, ...props }) => 
    <button onClick={onClick} {...props}>{children}</button>,
  Space: ({ children }) => <div>{children}</div>,
  Tooltip: ({ title, children }) => <div title={title}>{children}</div>,
  theme: {
    useToken: jest.fn().mockReturnValue({ token: { colorPrimary: '#1890ff' } })
  }
}));

// Mock Pro Components globally
jest.mock('@ant-design/pro-components', () => ({
  ProFormText: ({ name, fieldProps, placeholder, rules }) => (
    <div>
      <input
        data-testid={`input-${name}`}
        {...fieldProps}
        placeholder={placeholder}
        onChange={(e) => fieldProps?.onChange?.(e)}
      />
      {rules?.map((rule, i) => (
        <div key={i} data-rule={JSON.stringify(rule)} />
      ))}
    </div>
  ),
  ProFormCheckbox: ({ children }) => <div>{children}</div>,
  ProForm: ({ children, onFinish, onFinishFailed }) => (
    <form
      data-testid="signup-form"
      onSubmit={(e) => {
        e.preventDefault();
        onFinish();
      }}
      onError={onFinishFailed}
    >
      {children}
    </form>
  ),
}));

// Mock Vite-specific features
global.import = jest.fn();
global.import.meta = {
  env: {
    MODE: 'test',
    BASE_URL: '/',
    PROD: false,
    DEV: true,
    SSR: false,
    VITE_APP_API_URL: 'http://localhost:8888'
  },
  glob: jest.fn(() => ({}))
};

// Mock i18n
jest.mock('./i18n', () => ({
  useI18n: () => ({
    t: (key) => key,
    locale: 'en-US'
  })
}));

// Mock packages that use ES Modules
// Note: This is now handled by the unified-mocks.js file via jest.config.js moduleNameMapper

jest.mock('axios', () => {
  // Create a factory function for axios instances
  const createMockInstance = () => {
    const instance = {
      interceptors: {
        request: { use: jest.fn(), eject: jest.fn() },
        response: { use: jest.fn(), eject: jest.fn() }
      },
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      patch: jest.fn().mockResolvedValue({})
    };
    return instance;
  };

  return {
    create: jest.fn(createMockInstance),
    defaults: { baseURL: '' },
    interceptors: {
      request: { use: jest.fn(), eject: jest.fn() },
      response: { use: jest.fn(), eject: jest.fn() }
    }
  };
});