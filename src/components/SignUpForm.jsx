import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Input, Checkbox, Button, Form, Progress, message } from 'antd';
import { LockOutlined, UserOutlined, MailOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';
import userSchema from '../schemas/userSchema.json';
import { createSchemaResolver, generateDefaultValues } from '../utils/schemaValidation';

const calculatePasswordStrength = (password) => {
  if (!password) return 0;
  
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isLongEnough = password?.length >= 8;
  
  let strength = 0;
  
  // Any password gets 25% strength
  strength += 25;
  
  // Additional strength for meeting criteria
  if (isLongEnough) strength += 25;
  if (hasUpperCase && hasLowerCase) strength += 25;
  if (hasNumber) strength += 25;
  
  return strength;
};

// Create a special schema for registration with custom validations not in the base schema
const registrationSchema = {
  ...userSchema,
  required: [...(userSchema.required || []), "name", "password", "confirmPassword", "agreement"],
  properties: {
    ...userSchema.properties,
    confirmPassword: {
      type: "string",
      description: "确认密码"
    },
    agreement: {
      type: "boolean",
      const: true,
      description: "同意用户协议"
    }
  }
};

// Custom error messages for registration
const customErrorMessages = {
  email: {
    format: "请输入有效的电子邮箱地址",
    required: "请输入电子邮箱地址"
  },
  name: {
    required: "请输入用户名"
  },
  password: {
    required: "请输入密码"
  },
  confirmPassword: {
    required: "请确认密码"
  },
  agreement: {
    const: "请阅读并同意用户协议"
  }
};

// Password validation functions outside the schema
const validatePassword = (password) => {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isLongEnough = password?.length >= 8;
  
  return {
    isValid: hasUpperCase && hasLowerCase && hasNumber && isLongEnough,
    hasUpperCase,
    hasLowerCase,
    hasNumber,
    isLongEnough
  };
};

const SignUpForm = ({ onFinish, onFinishFailed }) => {
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showStrength, setShowStrength] = useState(false);
  const { t } = useI18n();

  // Create schema resolver with custom validations
  const resolver = createSchemaResolver(registrationSchema, {
    errorMessages: customErrorMessages
  });

  // Get default values from schema
  const defaultValues = {
    ...generateDefaultValues(registrationSchema),
    provider: 'local', // Set default provider for registration
  };

  // Initialize React Hook Form
  const { 
    control, 
    handleSubmit, 
    formState: { errors }, 
    getValues,
    watch,
    setError,
    clearErrors
  } = useForm({
    resolver,
    defaultValues,
    mode: 'onBlur' // Validate on blur for better UX
  });

  // Watch password for strength indicator
  const password = watch('password');
  
  // Handle password validation that can't be expressed in JSON Schema
  const validatePasswordStrength = (value) => {
    if (!value) return true;
    
    const validation = validatePassword(value);
    if (!validation.isValid) {
      const errors = [];
      if (!validation.isLongEnough) errors.push(t('signup.password_too_short'));
      if (!validation.hasUpperCase || !validation.hasLowerCase) errors.push(t('signup.password_case_required'));
      if (!validation.hasNumber) errors.push(t('signup.password_number_required'));
      
      return errors.join(', ');
    }
    return true;
  };
  
  // Handle password confirmation match
  const validatePasswordMatch = (value) => {
    return value === getValues('password') || t('signup.password_mismatch');
  };

  // Update password strength indicator when password changes
  React.useEffect(() => {
    if (password) {
      const strength = calculatePasswordStrength(password);
      setPasswordStrength(strength);
      setShowStrength(true);
    } else {
      setShowStrength(false);
    }
  }, [password]);
  
  // Handle form submission
  const handleFormSubmit = (data) => {
    if (data.gotcha) {
      message.error('Bot detected');
      return;
    }
    
    // Remove confirmPassword and agreement from data before submitting
    const { confirmPassword, agreement, ...submitData } = data;
    
    if (onFinish) {
      onFinish(submitData);
    }
  };
  
  const handleFormError = (errors) => {
    console.error("Form validation errors:", errors);
    if (onFinishFailed) {
      onFinishFailed({ errors });
    }
  };

  return (
    <Form layout="vertical" onFinish={handleSubmit(handleFormSubmit, handleFormError)}>
      <Form.Item 
        label={t('signup.email')}
        validateStatus={errors.email ? 'error' : ''}
        help={errors.email?.message}
      >
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              prefix={<MailOutlined />}
              placeholder={t('signup.enter_email')}
              size="large"
              data-testid="input-email"
            />
          )}
        />
      </Form.Item>

      <Form.Item 
        label={t('signup.username')}
        validateStatus={errors.name ? 'error' : ''}
        help={errors.name?.message}
      >
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              prefix={<UserOutlined />}
              placeholder={t('signup.enter_username')}
              size="large"
              data-testid="input-username"
            />
          )}
        />
      </Form.Item>

      <Form.Item 
        label={t('signup.password')}
        validateStatus={errors.password ? 'error' : ''}
        help={errors.password?.message}
      >
        <Controller
          name="password"
          control={control}
          rules={{ validate: validatePasswordStrength }}
          render={({ field }) => (
            <Input.Password
              {...field}
              prefix={<LockOutlined />}
              placeholder={t('signup.enter_password')}
              size="large"
              data-testid="input-password"
            />
          )}
        />
        {showStrength && (
          <>
            <Progress
              data-testid="password-strength"
              data-percent={passwordStrength}
              percent={passwordStrength}
              status={
                passwordStrength >= 75 ? 'success' :
                passwordStrength >= 50 ? 'normal' :
                passwordStrength >= 25 ? 'exception' : 'exception'
              }
              showInfo={false}
              strokeColor={
                passwordStrength >= 75 ? '#52c41a' :
                passwordStrength >= 50 ? '#1890ff' :
                passwordStrength >= 25 ? '#faad14' : '#ff4d4f'
              }
              style={{ margin: '4px 0' }}
            />
            <div style={{ textAlign: 'center', marginBottom: 8, fontSize: '12px' }}>
              {passwordStrength >= 75 ? t('signup.password_strength.strong') :
              passwordStrength >= 50 ? t('signup.password_strength.medium') :
              passwordStrength >= 0 ? t('signup.password_strength.weak') : ''}
            </div>
          </>
        )}
      </Form.Item>

      <Form.Item 
        label={t('signup.confirm_password')}
        validateStatus={errors.confirmPassword ? 'error' : ''}
        help={errors.confirmPassword?.message}
      >
        <Controller
          name="confirmPassword"
          control={control}
          rules={{ validate: validatePasswordMatch }}
          render={({ field }) => (
            <Input.Password
              {...field}
              prefix={<LockOutlined />}
              placeholder={t('signup.confirm_password_text')}
              size="large"
              data-testid="input-confirmPassword"
            />
          )}
        />
      </Form.Item>

      {/* Honeypot field for bot detection */}
      <div style={{ display: 'none' }}>
        <Controller
          name="gotcha"
          control={control}
          render={({ field }) => (
            <Input {...field} />
          )}
        />
      </div>

      <Form.Item 
        validateStatus={errors.agreement ? 'error' : ''}
        help={errors.agreement?.message}
      >
        <Controller
          name="agreement"
          control={control}
          render={({ field }) => (
            <Checkbox
              {...field}
              checked={field.value}
              data-testid="checkbox-agreement"
            >
              {t('signup.agreement')}<a href="#">{t('signup.user_agreement')}</a>
            </Checkbox>
          )}
        />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" size="large" block>
          {t('signup.register')}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default SignUpForm;
