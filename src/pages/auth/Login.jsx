import { 
  Tabs, Form, Input, Button, Checkbox, message, ConfigProvider, 
  Space, Layout, Typography, Switch
} from 'antd';
import React, { useState } from 'react';
import { 
  UserOutlined, LockOutlined, InfoCircleOutlined, 
  BulbOutlined, MobileOutlined, WechatOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { LoginForm, ProConfigProvider, ProFormText, ProFormCaptcha, ProFormCheckbox } from '@ant-design/pro-components';
import axios from 'axios';
import { theme } from 'antd';
import MathCCGenerator from '../../components/MathCCGenerator';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { useI18n } from '../../i18n';
import * as mathService from '../../api/mathService';
import { useAuth } from '../../context/AuthContext';

// Helper function to prefetch essential data
const prefetchEssentialData = async () => {
  try {
    // Prefetch categories and other common data
    await mathService.getKnowledgeCategoryList();
    await mathService.getProblemCategoryList();
    return true;
  } catch (error) {
    console.error('Error prefetching essential data:', error);
    return false;
  }
};

// Helper function to set alpha color
const setAlpha = (color, alpha) => {
  // Convert hex to rgba
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const { Header } = Layout;
const { Text } = Typography;

const Login = () => {
  const { token } = theme.useToken();
  const [darkMode, setDarkMode] = useState(false);
  const [loginType, setLoginType] = useState('account');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useI18n();
  const { onLogin } = useAuth(); // Get onLogin from AuthContext

  const handleLogin = async (values) => {
    console.log('Login attempt with:', values.username);
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8888/api/login', 
        {
          email: values.username,
          password: values.password
        }, 
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response && response.status === 200 && response.data) {
        const token = response.data?.token || response.data?.access_token;
        if (token) {
          localStorage.setItem('authToken', token);
          
          // Store user data including roles
          if (response.data.user) {
            const userData = response.data.user;
            console.log('Login response user data:', userData);
            console.log('User roles from server:', userData.roles);
            
            localStorage.setItem('user_id', userData.id || '');
            localStorage.setItem('user_email', userData.email || values.username);
            localStorage.setItem('user_roles', JSON.stringify(userData.roles || ['student']));
            
            // Log what was stored
            console.log('Stored user_roles:', localStorage.getItem('user_roles'));
            
            // Force a storage event to trigger updates in other components
            window.dispatchEvent(new StorageEvent('storage', {
              key: 'user_roles',
              newValue: JSON.stringify(userData.roles || ['student']),
              url: window.location.href
            }));
            
            // Also dispatch a custom event for same-window updates
            window.dispatchEvent(new Event('roleUpdate'));
          } else {
            // Fallback: if no user data, set default role
            console.warn('No user data in login response, setting default role');
            localStorage.setItem('user_roles', JSON.stringify(['student']));
          }
          
          // Prefetch essential data after successful login to avoid multiple API calls
          try {
            await prefetchEssentialData();
            console.log('Essential data prefetched successfully');
          } catch (prefetchError) {
            console.error('Error prefetching data:', prefetchError);
            // Continue with login even if prefetch fails
          }
          
          await onLogin(values.username);
          message.success({
            content: t('login.welcome'),
            duration: 2
          });
        } else {
          message.error({
            content: t('login.invalidToken'),
            duration: 3,
          });
        }
      } else {
        message.error({
          content: t('login.invalidCredentials'),
          duration: 3,
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Show more specific error messages
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        const errorMsg = error.response.data?.error || t('login.serverError');
        message.error({
          content: errorMsg,
          duration: 3,
        });
        
        // Log more details for debugging
        console.log('Error status:', error.response.status);
        console.log('Error details:', error.response.data);
      } else if (error.request) {
        // The request was made but no response was received
        message.error({
          content: t('login.networkError'),
          duration: 3,
        });
      } else {
        // Something happened in setting up the request that triggered an Error
        message.error({
          content: t('login.unexpectedError'),
          duration: 3,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const iconStyles = {
    marginInlineStart: '16px',
    color: setAlpha(token.colorTextBase, 0.2),
    fontSize: '24px',
    verticalAlign: 'middle',
    cursor: 'pointer',
  };

  const toggleDarkMode = (checked) => {
    setDarkMode(checked);
  };

  return (
    <ProConfigProvider hashed={false}>
      <Layout style={{ minHeight: '100vh' }}>
        <Header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: token.colorBgContainer,
          padding: '0 24px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Text strong style={{ 
              fontSize: 20,
              color: token.colorPrimary,
              marginRight: 40
            }}>
              {t('login.title')}
            </Text>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Button 
              type="text" 
              icon={<InfoCircleOutlined />}
              onClick={() => navigate('/competitions')}
            >
              {t('login.competitions')}
            </Button>

            <LanguageSwitcher />

            <Switch
              checkedChildren={<BulbOutlined />}
              unCheckedChildren={<BulbOutlined />}
              checked={darkMode}
              onChange={toggleDarkMode}
            />
          </div>
        </Header>

        <div style={{ 
          backgroundColor: token.colorBgContainer,
          padding: '24px 0',
          flex: 1
        }}>
        <LoginForm
          logo="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
          title={t('login.title')}
          subTitle={t('login.subtitle')}
          submitter={{
            searchConfig: {
              submitText: t('login.login'),
              resetText: t('common.cancel'),
            },
            submitButtonProps: {
              loading,
              size: 'large',
              style: {
                width: '100%',
              },
            },
            render: (_, dom) => (
              <div style={{ display: 'flex', gap: 16 }}>
                <Button 
                  size="large" 
                  style={{ flex: 1 }}
                  onClick={() => navigate('/signup')}
                >
                  {t('login.register')}
                </Button>
                <Button 
                  type="primary" 
                  size="large" 
                  style={{ flex: 1 }}
                  htmlType="submit"
                  loading={loading}
                >
                  {t('login.login')}
                </Button>
              </div>
            ),
          }}
          onFinish={handleLogin}
          actions={
            <Space>
              {t('login.otherLogin')}
              <WechatOutlined style={iconStyles} />
            </Space>
          }
        >
          <MathCCGenerator />
          <p></p>
          <Tabs
            centered
            activeKey={loginType}
            onChange={(activeKey) => setLoginType(activeKey)}
            items={[
              { key: 'account', label: t('login.accountLogin') },
              { key: 'phone', label: t('login.phoneLogin') },
            ]}
          />
          {loginType === 'account' && (
            <>
              <ProFormText
                name="username"
                fieldProps={{
                  size: 'large',
                  prefix: <UserOutlined className={'prefixIcon'} />,
                }}
                placeholder={t('login.enterUsername')}
                rules={[
                  {
                    required: true,
                    message: t('login.enterUsername'),
                  },
                ]}
              />
              <ProFormText.Password
                name="password"
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined className={'prefixIcon'} />,
                }}
                placeholder={t('login.enterPassword')}
                rules={[
                  {
                    required: true,
                    message: t('login.enterPassword'),
                  },
                ]}
              />
            </>
          )}
          {loginType === 'phone' && (
            <>
              <ProFormText
                fieldProps={{
                  size: 'large',
                  prefix: <MobileOutlined className={'prefixIcon'} />,
                }}
                name="mobile"
                placeholder={t('login.enterPhone')}
                rules={[
                  {
                    required: true,
                    message: t('login.enterPhone'),
                  },
                  {
                    pattern: /^1\d{10}$/,
                    message: t('login.phoneError'),
                  },
                ]}
              />
              <ProFormCaptcha
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined className={'prefixIcon'} />,
                }}
                captchaProps={{
                  size: 'large',
                }}
                placeholder={t('login.enterCode')}
                captchaTextRender={(timing, count) => {
                  if (timing) {
                    return t('login.resendCode', { seconds: count });
                  }
                  return t('login.getCode');
                }}
                name="captcha"
                rules={[
                  {
                    required: true,
                    message: t('login.enterCode'),
                  },
                ]}
                onGetCaptcha={async () => {
                  message.success(t('login.verificationCodeSent'));
                }}
              />
            </>
          )}
          <div style={{ marginBlockEnd: 24 }}>
            <ProFormCheckbox noStyle name="autoLogin">
              {t('login.rememberMe')}
            </ProFormCheckbox>
            <a style={{ float: 'right' }}>{t('login.forgotPassword')}</a>
          </div>
        </LoginForm>
        </div>
      </Layout>
    </ProConfigProvider>
  );
};

export default Login;
