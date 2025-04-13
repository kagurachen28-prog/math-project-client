// src/pages/SignUp/index.js
import { LoginForm, ProConfigProvider } from '@ant-design/pro-components';
import { message, Button } from 'antd';
import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SignUpForm from './components/SignUpForm';
import { theme } from 'antd';
import { useI18n } from './i18n';
import LanguageSwitcher from './components/common/LanguageSwitcher';

const SignUpPage = () => {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const formRef = useRef();
  const { t } = useI18n();

  const handleSubmit = async (values) => {
    try {
      // 这里调用你的注册API
      console.log('注册数据:', values);
      message.success(t('signup.signup_success'));
      // 注册成功后可以跳转到登录页或其他页面
      // history.push('/user/login');
    } catch (error) {
      message.error(t('signup.signup_failed'));
    }
  };

  return (
    <ProConfigProvider hashed={false}>
      <div style={{ backgroundColor: token.colorBgContainer }}>
        <div style={{ position: 'absolute', top: 16, right: 16 }}>
          <LanguageSwitcher />
        </div>
        <LoginForm
          logo="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
          title="Math++"
          subTitle={t('signup.subtitle')}
          submitter={{
            searchConfig: {
              submitText: t('common.signup'),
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
              message.error(t('signup.please_fill'));
            }}
          />
          <Button 
            type="link" 
            onClick={() => navigate(-1)}
            style={{ width: '100%', textAlign: 'center', marginTop: 16 }}
          >
            ← {t('signup.return_login')}
          </Button>
        </LoginForm>
      </div>
    </ProConfigProvider>
  );
};

export default SignUpPage;
