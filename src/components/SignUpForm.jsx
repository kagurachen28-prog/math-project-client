import React, { useState } from 'react';
import {
  ProFormText,
  ProFormCaptcha,
  ProFormCheckbox,
  ProForm,
} from '@ant-design/pro-components';
import { message, Progress } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';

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
  return (
    <ProForm
      formRef={formRef}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      submitter={{
        searchConfig: {
          submitText: '注册',
          resetText: '重置',
        },
      }}
    >
      <ProFormText
        name="username"
        fieldProps={{
          size: 'large',
          prefix: <UserOutlined />,
        }}
        placeholder="请输入用户名"
        rules={[
          {
            required: true,
            message: '请输入用户名!',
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
        placeholder="请输入密码"
        rules={[
          {
            required: true,
            message: '请输入密码!',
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
        {passwordStrength >= 75 ? '强' :
         passwordStrength >= 50 ? '中' :
         passwordStrength > 0 ? '弱' : ''}
      </div>
      <ProFormText.Password
        name="confirmPassword"
        fieldProps={{
          size: 'large',
          prefix: <LockOutlined />,
        }}
        placeholder="请确认密码"
        rules={[
          {
            required: true,
            message: '请确认密码!',
          },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('两次输入的密码不一致!'));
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
        placeholder="请输入邮箱"
        rules={[
          {
            required: true,
            message: '请输入邮箱!',
          },
          {
            type: 'email',
            message: '请输入有效的邮箱地址!',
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
        placeholder="请输入验证码"
        captchaTextRender={(timing, count) => {
          if (timing) {
            return `${count} 秒后重新获取`;
          }
          return '获取验证码';
        }}
        name="captcha"
        phoneName="email"
        rules={[
          {
            required: true,
            message: '请输入验证码!',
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
              value ? Promise.resolve() : Promise.reject(new Error('请阅读并同意用户协议')),
          },
        ]}
      >
        我已阅读并同意<a href="#">用户协议</a>
      </ProFormCheckbox>
    </ProForm>
  );
};

export default SignUpForm;
