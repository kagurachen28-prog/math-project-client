import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock dependencies before importing the component
jest.mock('react-hook-form', () => ({
  useForm: () => ({
    control: {},
    handleSubmit: (onValid) => (e) => {
      e?.preventDefault();
      // Simulate form submission
      onValid?.({
        email: 'test@example.com',
        name: 'testuser',
        password: 'StrongPass123!'
      });
    },
    setValue: jest.fn(),
    watch: jest.fn((name) => {
      if (name === 'password') return 'StrongPass123!';
      return '';
    }),
    formState: { errors: {} }
  }),
  Controller: ({ render: renderProp, name }) => {
    const field = { 
      name, 
      value: '', 
      onChange: jest.fn() 
    };
    const fieldState = {
      invalid: false,
      error: null
    };
    return renderProp ? renderProp({ field, fieldState }) : null;
  }
}));

jest.mock('../utils/schemaValidation', () => ({
  createSchemaResolver: jest.fn(() => jest.fn()),
  generateDefaultValues: jest.fn(() => ({
    email: '',
    name: '',
    password: '',
    provider: 'local'
  }))
}));

jest.mock('../i18n', () => ({
  useI18n: () => ({
    t: (key) => key, // Return the key as the translation
    locale: 'en'
  })
}));

jest.mock('../schemas/userSchema.json', () => ({
  type: 'object',
  properties: {
    email: { type: 'string' },
    name: { type: 'string' },
    password: { type: 'string' }
  },
  required: ['email']
}), { virtual: true });

// Mock antd components
jest.mock('antd', () => {
  const React = require('react');
  
  const Input = React.forwardRef(({ onChange, ...props }, ref) => 
    React.createElement('input', { ref, onChange, ...props })
  );
  
  // Add Input.Password component
  Input.Password = React.forwardRef(({ onChange, ...props }, ref) => 
    React.createElement('input', { ref, onChange, type: 'password', ...props })
  );
  
  return {
    Form: ({ children, onFinish }) => React.createElement('form', {
      onSubmit: (e) => {
        e.preventDefault();
        onFinish?.();
      }
    }, children),
    Input: Input,
    Checkbox: ({ children, ...props }) => React.createElement('label', {},
      React.createElement('input', { type: 'checkbox', ...props }),
      children
    ),
    Button: ({ children, htmlType, ...props }) => {
      // Remove non-HTML attributes that would trigger warnings
      const { block, ...htmlProps } = props;
      return React.createElement('button', { type: htmlType, ...htmlProps }, children);
    },
    Progress: ({ percent }) => React.createElement('div', {
      'data-testid': 'password-strength',
      'data-percent': percent
    }, `Progress: ${percent}%`),
    message: {
      error: jest.fn(),
      success: jest.fn()
    }
  };
});

// Mock antd Form.Item - need to define after the antd mock
jest.mocked(require('antd')).Form.Item = ({ children }) => {
  const React = require('react');
  return React.createElement('div', {}, children);
};

// Mock antd icons
jest.mock('@ant-design/icons', () => {
  const React = require('react');
  return {
    LockOutlined: () => React.createElement('span', null, '🔒'),
    UserOutlined: () => React.createElement('span', null, '👤'),
    MailOutlined: () => React.createElement('span', null, '✉️')
  };
});

// Now import the component
import SignUpForm from '../components/SignUpForm';

describe('SignUpForm', () => {
  const mockOnFinish = jest.fn();
  const mockOnFinishFailed = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the signup form with all fields', () => {
    render(
      <SignUpForm 
        onFinish={mockOnFinish}
        onFinishFailed={mockOnFinishFailed}
      />
    );

    // Check for form elements
    expect(screen.getByPlaceholderText('signup.enter_email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('signup.enter_username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('signup.enter_password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('signup.confirm_password_text')).toBeInTheDocument();
    expect(screen.getByText('signup.agreement')).toBeInTheDocument();
    expect(screen.getByText('signup.register')).toBeInTheDocument();
  });

  test('shows password strength indicator', async () => {
    const { rerender } = render(
      <SignUpForm 
        onFinish={mockOnFinish}
        onFinishFailed={mockOnFinishFailed}
      />
    );

    // The password strength should be shown because we mocked watch to return a password
    await waitFor(() => {
      expect(screen.getByTestId('password-strength')).toBeInTheDocument();
    });

    // Check that it shows 100% strength for our strong password
    const strengthIndicator = screen.getByTestId('password-strength');
    expect(strengthIndicator).toHaveAttribute('data-percent', '100');
  });

  test('submits form with valid data', async () => {
    render(
      <SignUpForm 
        onFinish={mockOnFinish}
        onFinishFailed={mockOnFinishFailed}
      />
    );

    // Submit the form
    const submitButton = screen.getByText('signup.register');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnFinish).toHaveBeenCalledWith({
        email: 'test@example.com',
        name: 'testuser',
        password: 'StrongPass123!'
      });
    });
  });

  test('displays terms link', () => {
    render(
      <SignUpForm 
        onFinish={mockOnFinish}
        onFinishFailed={mockOnFinishFailed}
      />
    );

    expect(screen.getByText('signup.user_agreement')).toBeInTheDocument();
  });
});