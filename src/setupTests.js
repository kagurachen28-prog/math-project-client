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

// Mock packages that use ES Modules
jest.mock('unified', () => ({
  unified: jest.fn().mockReturnValue({
    use: jest.fn().mockReturnThis(),
    process: jest.fn().mockResolvedValue({ toString: () => '<span>Mocked HTML output</span>' })
  })
}));

jest.mock('axios', () => ({
  create: jest.fn().mockReturnValue({
    interceptors: {
      request: { use: jest.fn(), eject: jest.fn() },
      response: { use: jest.fn(), eject: jest.fn() }
    },
    get: jest.fn().mockResolvedValue({}),
    post: jest.fn().mockResolvedValue({}),
    put: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({})
  }),
  defaults: { baseURL: '' },
  interceptors: {
    request: { use: jest.fn(), eject: jest.fn() },
    response: { use: jest.fn(), eject: jest.fn() }
  }
}));