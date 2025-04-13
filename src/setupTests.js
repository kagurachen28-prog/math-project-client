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