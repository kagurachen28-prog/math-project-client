import React from 'react';
import {
  ProFormText,
  ProFormTextArea,
  ProFormCaptcha,
  ProFormCheckbox,
  ProForm,
} from '@ant-design/pro-components';
import { message } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';

const SignUpForm = ({ formRef, onFinish, onFinishFailed }) => {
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
        }}
        placeholder="请输入密码"
        rules={[
          {
            required: true,
            message: '请输入密码!',
          },
        ]}
      />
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
