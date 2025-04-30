// src/pages/SignUp/index.js
import { LoginForm, ProConfigProvider } from '@ant-design/pro-components';
import { message, Button, ConfigProvider, Space } from 'antd';
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SignUpForm from '../../components/SignUpForm';
import { theme } from 'antd';
import { useI18n } from '../../i18n';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import axios from 'axios';

const SignUpPage = () => {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const formRef = useRef();
  const { t, locale, antLocale } = useI18n();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8888/api/register', 
        {
          username: values.username,
          password: values.password,
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200 && response.data) {
        message.success(t('signup.signup_success'));
        navigate('/');
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.response) {
        // Handle specific error cases
        switch (error.response.status) {
          case 409:
            message.error(t('signup.username_exists'));
            break;
          case 400:
            message.error(error.response.data?.error || t('signup.invalid_input'));
            break;
          default:
            message.error(error.response.data?.error || t('signup.signup_failed'));
        }
      } else if (error.request) {
        message.error(t('signup.network_error'));
      } else {
        message.error(t('signup.unexpected_error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider locale={antLocale}>
      <ProConfigProvider hashed={false}>
        <div style={{ backgroundColor: token.colorBgContainer }}>
          <div style={{ position: 'absolute', top: 16, right: 16 }}>
            <LanguageSwitcher />
          </div>
          <LoginForm
            logo="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
            title={t('signup.signup_title')}
            subTitle={t('signup.subtitle')}
            submitter={false}
          >
            <SignUpForm
              formRef={formRef}
              onFinish={handleSubmit}
              onFinishFailed={() => {
                message.error(t('signup.please_fill'));
              }}
            />
            <div style={{ width: '100%', marginTop: 24 }}>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <Button 
                  onClick={() => navigate('/')}
                  size="large"
                >
                  {t('common.cancel')}
                </Button>
                <Button 
                  type="primary"
                  size="large"
                  onClick={() => formRef.current?.submit()}
                  loading={loading}
                >
                  {t('common.signup')}
                </Button>
              </Space>
            </div>
          </LoginForm>
        </div>
      </ProConfigProvider>
    </ConfigProvider>
  );
};

export default SignUpPage;
