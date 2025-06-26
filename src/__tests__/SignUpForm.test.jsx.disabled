import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import SignUpForm from '../components/SignUpForm';

// Mock the pro components
const MockProForm = ({ children, onFinish, onFinishFailed }) => (
  <form
    data-testid="signup-form"
    onSubmit={async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const values = Object.fromEntries(formData.entries());
      
      try {
        // Check password confirmation
        if (values.password !== values.confirmPassword) {
          onFinishFailed({
            values,
            errorFields: [{
              name: ['confirmPassword'],
              errors: ['signup.password_mismatch']
            }]
          });
          return;
        }
        await onFinish(values);
      } catch (error) {
        onFinishFailed({
          values,
          errorFields: error.errorFields || []
        });
      }
    }}
  >
    {children}
  </form>
);

const MockProFormText = ({ name, fieldProps, placeholder }) => (
  <input
    type="text"
    name={name}
    data-testid={fieldProps['data-testid']}
    placeholder={placeholder}
    onChange={fieldProps?.onChange}
  />
);

MockProFormText.Password = ({ name, fieldProps, placeholder }) => (
  <input
    type="password"
    name={name}
    data-testid={fieldProps['data-testid']}
    placeholder={placeholder}
    onChange={fieldProps?.onChange}
  />
);

const MockProFormCheckbox = ({ children }) => (
  <div>{children}</div>
);

jest.mock('@ant-design/pro-components', () => ({
  ProForm: (props) => MockProForm(props),
  ProFormText: Object.assign(
    (props) => MockProFormText(props),
    { Password: (props) => MockProFormText.Password(props) }
  ),
  ProFormCheckbox: (props) => MockProFormCheckbox(props)
}));

// Mock antd components
jest.mock('antd', () => ({
  Progress: ({ percent, 'data-testid': testId, 'data-percent': dataPercent }) => (
    <div data-testid={testId} data-percent={dataPercent}>
      Progress: {percent}%
    </div>
  ),
  message: {
    error: jest.fn()
  }
}));

// Mock the i18n hook - this is already done in __mocks__/i18n.js

describe('SignUpForm', () => {
  const mockOnFinish = jest.fn();
  const mockOnFinishFailed = jest.fn();
  const mockFormRef = { current: null };

  beforeEach(() => {
    render(
      <SignUpForm 
        formRef={mockFormRef}
        onFinish={mockOnFinish}
        onFinishFailed={mockOnFinishFailed}
      />
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders username and password inputs', () => {
    expect(screen.getByTestId('input-username')).toBeInTheDocument();
    expect(screen.getByTestId('input-password')).toBeInTheDocument();
    expect(screen.getByTestId('input-confirmPassword')).toBeInTheDocument();
  });

  test('shows password strength indicator when typing password', () => {
    const passwordInput = screen.getByTestId('input-password');
    
    // Initially password strength should not be visible
    expect(screen.queryByTestId('password-strength')).not.toBeInTheDocument();

    // Type a weak password
    fireEvent.change(passwordInput, { target: { value: 'weak' } });
    const weakStrength = screen.getByTestId('password-strength');
    expect(weakStrength).toHaveAttribute('data-percent', '25');

    // Type a medium strength password
    fireEvent.change(passwordInput, { target: { value: 'Weak123' } });
    const mediumStrength = screen.getByTestId('password-strength');
    expect(mediumStrength).toHaveAttribute('data-percent', '75');

    // Type a strong password
    fireEvent.change(passwordInput, { target: { value: 'StrongPass123!' } });
    const strongStrength = screen.getByTestId('password-strength');
    expect(strongStrength).toHaveAttribute('data-percent', '100');
  });

  test('validates password confirmation', () => {
    const passwordInput = screen.getByTestId('input-password');
    const confirmPasswordInput = screen.getByTestId('input-confirmPassword');

    // Type different passwords
    fireEvent.change(passwordInput, { target: { value: 'StrongPass123!' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'DifferentPass123!' } });

    // Submit form
    const form = screen.getByTestId('signup-form');
    fireEvent.submit(form);

    expect(mockOnFinishFailed).toHaveBeenCalled();
  });
});