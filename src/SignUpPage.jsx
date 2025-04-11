// src/pages/SignUp/index.js
import { LoginForm, ProConfigProvider } from '@ant-design/pro-components';
import { message, Button } from 'antd';
import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SignUpForm from './components/SignUpForm';
import { theme } from 'antd';

const SignUpPage = () => {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const formRef = useRef();

  const handleSubmit = async (values) => {
    try {
      // 这里调用你的注册API
      console.log('注册数据:', values);
      message.success('注册成功！');
      // 注册成功后可以跳转到登录页或其他页面
      // history.push('/user/login');
    } catch (error) {
      message.error('注册失败，请重试！');
    }
  };

  return (
    <ProConfigProvider hashed={false}>
      <div style={{ backgroundColor: token.colorBgContainer }}>
        <LoginForm
          logo="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
          title="Math++"
          subTitle="九章为舟，算法作桨"
          submitter={{
            searchConfig: {
              submitText: '注册',
            },
            submitButtonProps: {
              size: 'large',
              style: {
                width: '100%',
              },
            },
          }}
          onFinish={handleSubmit}
        >
          <SignUpForm
            formRef={formRef}
            onFinish={handleSubmit}
            onFinishFailed={() => {
              message.error('请正确填写所有字段');
            }}
          />
          <Button 
            type="link" 
            onClick={() => navigate(-1)}
            style={{ width: '100%', textAlign: 'center', marginTop: 16 }}
          >
            ← 返回登录
          </Button>
        </LoginForm>
      </div>
    </ProConfigProvider>
  );
};

export default SignUpPage;
