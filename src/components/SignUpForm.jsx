import React, { useState } from 'react';
import {
  ProFormText,
  ProFormCheckbox,
  ProForm,
} from '@ant-design/pro-components';
import { message, Progress } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';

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

const calculatePasswordStrength = (password) => {
  if (!password) return 0;
  const validation = validatePassword(password);
  let strength = 0;
  
  // Any password gets 25% strength
  strength += 25;
  
  // Additional strength for meeting criteria
  if (validation.isLongEnough) strength += 25;
  if (validation.hasUpperCase && validation.hasLowerCase) strength += 25;
  if (validation.hasNumber) strength += 25;
  
  return strength;
};

const SignUpForm = ({ formRef, onFinish, onFinishFailed }) => {
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showStrength, setShowStrength] = useState(false);
  const { t } = useI18n();

  const validatePasswordRules = (_, value) => {
    const validation = validatePassword(value);
    if (!validation.isValid) {
      const errors = [];
      if (!validation.isLongEnough) errors.push(t('signup.password_too_short'));
      if (!validation.hasUpperCase || !validation.hasLowerCase) errors.push(t('signup.password_case_required'));
      if (!validation.hasNumber) errors.push(t('signup.password_number_required'));
      return Promise.reject(errors);
    }
    return Promise.resolve();
  };
  
  return (
    <ProForm
      formRef={formRef}
      onFinish={(values) => {
        if (values.gotcha) {
          message.error('Bot detected');
          return;
        }
        return onFinish(values);
      }}
      onFinishFailed={onFinishFailed}
      submitter={false}
    >
      <ProFormText
        name="username"
        fieldProps={{
          size: 'large',
          prefix: <UserOutlined />,
          'data-testid': 'input-username'
        }}
        placeholder={t('signup.enter_username')}
        rules={[
          {
            required: true,
            message: t('signup.enter_username'),
          },
        ]}
      />
      <ProFormText.Password
        name="password"
        fieldProps={{
          size: 'large',
          prefix: <LockOutlined />,
          'data-testid': 'input-password',
          onChange: (e) => {
            const strength = calculatePasswordStrength(e.target.value);
            setPasswordStrength(strength);
            setShowStrength(!!e.target.value);
          },
        }}
        placeholder={t('signup.enter_password')}
        rules={[
          {
            required: true,
            message: t('signup.enter_password'),
          },
          {
            validator: validatePasswordRules,
          }
        ]}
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
      <ProFormText.Password
        name="confirmPassword"
        fieldProps={{
          size: 'large',
          prefix: <LockOutlined />,
          'data-testid': 'input-confirmPassword'
        }}
        placeholder={t('signup.confirm_password_text')}
        rules={[
          {
            required: true,
            message: t('signup.confirm_password_text'),
          },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error(t('signup.password_mismatch')));
            },
          }),
        ]}
      />
      <ProFormText
        name="gotcha"
        fieldProps={{
          style: { 
            position: 'absolute',
            left: '-9999px',
            top: '-9999px',
            opacity: 0,
            pointerEvents: 'none'
          }
        }}
      />
      <ProFormCheckbox
        name="agreement"
        rules={[
          {
            validator: (_, value) =>
              value ? Promise.resolve() : Promise.reject(new Error(t('signup.agree_required'))),
          },
        ]}
      >
        {t('signup.agreement')}<a href="#">{t('signup.user_agreement')}</a>
      </ProFormCheckbox>
    </ProForm>
  );
};

export default SignUpForm;
