import React, { useState } from 'react';
import {
  ProFormText,
  ProFormCaptcha,
  ProFormCheckbox,
  ProForm,
} from '@ant-design/pro-components';
import { message, Progress } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';

const calculatePasswordStrength = (password) => {
  let strength = 0;
  
  if (password.length >= 8) strength += 25;
  if (/[A-Z]/.test(password)) strength += 25;
  if (/[0-9]/.test(password)) strength += 25;
  if (/[^A-Za-z0-9]/.test(password)) strength += 25;
  
  return strength;
};

const SignUpForm = ({ formRef, onFinish, onFinishFailed }) => {
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { t } = useI18n();
  
  return (
    <ProForm
      formRef={formRef}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      submitter={{
        searchConfig: {
          submitText: t('common.signup'),
          resetText: t('common.cancel'),
        },
      }}
    >
      <ProFormText
        name="username"
        fieldProps={{
          size: 'large',
          prefix: <UserOutlined />,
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
          onChange: (e) => setPasswordStrength(calculatePasswordStrength(e.target.value)),
        }}
        placeholder={t('signup.enter_password')}
        rules={[
          {
            required: true,
            message: t('signup.enter_password'),
          },
        ]}
      />
      <Progress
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
      />
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        {passwordStrength >= 75 ? t('signup.password_strength.strong') :
         passwordStrength >= 50 ? t('signup.password_strength.medium') :
         passwordStrength > 0 ? t('signup.password_strength.weak') : ''}
      </div>
      <ProFormText.Password
        name="confirmPassword"
        fieldProps={{
          size: 'large',
          prefix: <LockOutlined />,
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
        name="email"
        fieldProps={{
          size: 'large',
          prefix: <MailOutlined />,
        }}
        placeholder={t('signup.enter_email')}
        rules={[
          {
            required: true,
            message: t('signup.enter_email'),
          },
          {
            type: 'email',
            message: t('signup.invalid_email'),
          },
        ]}
      />
      <ProFormCaptcha
        fieldProps={{
          size: 'large',
          prefix: <MailOutlined />,
        }}
        captchaProps={{
          size: 'large',
        }}
        placeholder={t('signup.enter_code')}
        captchaTextRender={(timing, count) => {
          if (timing) {
            return t('signup.resend_in', { seconds: count });
          }
          return t('signup.get_code');
        }}
        name="captcha"
        phoneName="email"
        rules={[
          {
            required: true,
            message: t('signup.enter_code'),
          },
        ]}
        onGetCaptcha={async () => {
          message.success('验证码已发送: 1234');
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
