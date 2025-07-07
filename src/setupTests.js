// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Polyfills for TextEncoder/TextDecoder
global.TextEncoder = require('util').TextEncoder;
global.TextDecoder = require('util').TextDecoder;

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock the localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock antd components globally
jest.mock('antd', () => {
  const React = require('react');
  return {
    message: {
      error: jest.fn(),
      success: jest.fn(),
      info: jest.fn(),
      warning: jest.fn(),
    },
    Layout: {
      Header: ({ children, className, style }) => React.createElement('header', {
        className,
        style
      }, children)
    },
    Avatar: ({ src, icon, size, ...props }) => React.createElement('div', {
      'data-testid': 'avatar',
      role: 'img',
      src,
      ...props
    }, icon),
    Progress: ({ percent }) => React.createElement('div', {
      'data-testid': 'password-strength',
      'data-percent': percent
    }),
    Form: Object.assign(
      ({ form, children, onFinish, ...props }) => React.createElement('form', {
        onSubmit: (e) => {
          e.preventDefault();
          if (onFinish) onFinish();
        },
        ...props
      }, children),
      {
        Item: ({ label, children, name }) => React.createElement('div', {
          'data-label': label,
          'data-name': name
        }, 
          label && React.createElement('label', {}, label),
          children
        ),
        useForm: () => [{
          getFieldValue: jest.fn(),
          setFieldsValue: jest.fn(),
          resetFields: jest.fn(),
          validateFields: jest.fn().mockResolvedValue({}),
        }]
      }
    ),
    Typography: {
      Title: ({ children }) => React.createElement('h1', {}, children),
      Paragraph: ({ children }) => React.createElement('p', {}, children),
      Text: ({ children }) => React.createElement('span', {}, children),
    },
    Modal: ({ visible, open, onOk, onCancel, children, footer, ...props }) => 
      (visible || open) ? React.createElement('div', { 'data-testid': 'modal', ...props }, 
        children,
        footer && React.createElement('div', { 'data-testid': 'modal-footer' }, 
          Array.isArray(footer) ? footer : [footer]
        )
      ) : null,
    Button: ({ children, onClick, ...props }) => 
      React.createElement('button', { onClick, ...props }, children),
    Space: ({ children }) => React.createElement('div', {}, children),
    Tooltip: ({ title, children }) => React.createElement('div', { title }, children),
    Table: ({ columns, dataSource, loading }) => React.createElement('div', {
      'data-testid': 'table',
      'data-loading': loading
    }, dataSource && dataSource.map(item => 
      React.createElement('div', { key: item.id }, item.title)
    )),
    Tabs: ({ items, activeKey, onChange }) => React.createElement('div', {
      'data-testid': 'tabs'
    }, items && items.map(item => 
      React.createElement('div', { 
        key: item.key,
        onClick: () => onChange && onChange(item.key),
        style: { display: activeKey === item.key ? 'block' : 'none' }
      }, 
        React.createElement('div', { 'data-tab-label': item.label }, item.label),
        item.children
      )
    )),
    Select: ({ children, ...props }) => React.createElement('select', props, children),
    Input: Object.assign(
      React.forwardRef((props, ref) => React.createElement('input', { ref, ...props })),
      {
        TextArea: React.forwardRef((props, ref) => React.createElement('textarea', { ref, ...props }))
      }
    ),
    InputNumber: React.forwardRef((props, ref) => React.createElement('input', { ref, type: 'number', ...props })),
    Switch: ({ checked, onChange }) => React.createElement('input', { 
      type: 'checkbox', 
      checked, 
      onChange: (e) => onChange && onChange(e.target.checked) 
    }),
    Dropdown: ({ menu, children }) => React.createElement('div', {}, children),
    Tag: ({ children }) => React.createElement('span', {}, children),
    Alert: ({ message }) => React.createElement('div', { role: 'alert' }, message),
    Slider: ({ value, onChange }) => React.createElement('input', { 
      type: 'range', 
      value, 
      onChange: (e) => onChange && onChange(e.target.value) 
    }),
    Menu: ({ items }) => React.createElement('ul', {}, 
      items && items.map(item => React.createElement('li', { key: item.key }, item.label))
    ),
    theme: {
      useToken: jest.fn().mockReturnValue({ token: { colorPrimary: '#1890ff' } })
    }
  };
});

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