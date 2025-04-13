import {
  LockOutlined,
  MobileOutlined,
  UserOutlined,
  WechatOutlined,
  GlobalOutlined,
  BulbOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import {
  LoginForm,
  ProConfigProvider,
  ProFormCaptcha,
  ProFormCheckbox,
  ProFormText,
  setAlpha,
} from '@ant-design/pro-components';
import { useNavigate } from 'react-router-dom';
import { Space, Tabs, message, theme, Button, Layout, Menu, Dropdown, Typography, Switch } from 'antd';
import { useState } from 'react';
import axios from 'axios';
import MathCCGenerator from './components/MathCCGenerator';

const { Header } = Layout;
const { Text } = Typography;

const Login = ({ onLogin }) => {
  const { token, theme: currentTheme } = theme.useToken();
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('zh');
  const [loginType, setLoginType] = useState('account');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    console.log('Login attempt with:', values);
    setLoading(true);

    try {
      const response = await axios.post('/api/login', 
        JSON.stringify({
          email: values.username,
          password: values.password
        }), 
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
          // 直接调用 onLogin，让 App 组件处理重定向
          await onLogin(values.username);
        } else {
          message.error({
            content: '登录失败: 无效的令牌',
            duration: 3,
            style: {
              marginTop: '20vh',
            },
          });
        }
      } else {
        message.error({
          content: response.data?.message || '用户名或密码错误',
          duration: 3,
          style: {
            marginTop: '20vh',
          },
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error({
        content: error.response?.data?.message || '登录服务不可用',
        duration: 3,
        style: {
          marginTop: '20vh',
        },
      });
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
    // TODO: Implement actual theme switching
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    // TODO: Implement actual language switching
  };

  const languageMenu = (
    <Menu
      selectedKeys={[language]}
      onClick={({ key }) => changeLanguage(key)}
      items={[
        { key: 'zh', label: '中文' },
        { key: 'en', label: 'English' }
      ]}
    />
  );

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
              Math++
            </Text>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Button 
              type="text" 
              icon={<InfoCircleOutlined />}
              onClick={() => navigate('/competitions')}
            >
              竞赛介绍
            </Button>

            <Dropdown overlay={languageMenu} placement="bottomRight">
              <Button type="text" icon={<GlobalOutlined />}>
                {language === 'zh' ? '中文' : 'English'}
              </Button>
            </Dropdown>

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
          title="Math++"
          subTitle="九章为舟，算法作桨"
          submitter={{
            searchConfig: {
              submitText: '登录',
              resetText: '重置',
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
                  注册
                </Button>
                <Button 
                  type="primary" 
                  size="large" 
                  style={{ flex: 1 }}
                  htmlType="submit"
                  loading={loading}
                >
                  登录
                </Button>
              </div>
            ),
          }}
          onFinish={handleLogin}
          actions={
            <Space>
              其他登录方式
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
          >
            <Tabs.TabPane key={'account'} tab={'账号密码登录'} />
            <Tabs.TabPane key={'phone'} tab={'手机号登录'} />
          </Tabs>
          {loginType === 'account' && (
            <>
              <ProFormText
                name="username"
                fieldProps={{
                  size: 'large',
                  prefix: <UserOutlined className={'prefixIcon'} />,
                }}
                placeholder={'请输入用户名'}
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
                  prefix: <LockOutlined className={'prefixIcon'} />,
                }}
                placeholder={'请输入密码'}
                rules={[
                  {
                    required: true,
                    message: '请输入密码！',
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
                placeholder={'请输入手机号'}
                rules={[
                  {
                    required: true,
                    message: '请输入手机号！',
                  },
                  {
                    pattern: /^1\d{10}$/,
                    message: '手机号格式错误！',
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
                placeholder={'请输入验证码'}
                captchaTextRender={(timing, count) => {
                  if (timing) {
                    return `${count} ${'秒后重新获取'}`;
                  }
                  return '获取验证码';
                }}
                name="captcha"
                rules={[
                  {
                    required: true,
                    message: '请输入验证码！',
                  },
                ]}
                onGetCaptcha={async () => {
                  message.success('验证码已发送: 1234');
                }}
              />
            </>
          )}
          <div style={{ marginBlockEnd: 24 }}>
            <ProFormCheckbox noStyle name="autoLogin">
              自动登录
            </ProFormCheckbox>
            <a style={{ float: 'right' }}>忘记密码</a>
          </div>
        </LoginForm>
        </div>
      </Layout>
    </ProConfigProvider>
  );
};

export default Login;
