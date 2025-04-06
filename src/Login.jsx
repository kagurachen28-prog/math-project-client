import React, { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { ProCard } from '@ant-design/pro-components';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    console.log('Login attempt with:', values);
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8888/api/login', 
        JSON.stringify({
          username: values.username,
          password: values.password
        }), 
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response && response.status === 200 && response.data && response.data.success) {
        const token = response.data?.token || response.data?.access_token;
        if (token) {
          localStorage.setItem('authToken', token);
          onLogin(values.username);
        } else {
          message.error({
            content: '登录失败: 无效的令牌',
            duration: 3,
            style: {
              marginTop: '50vh',
            },
          });
        }
      } else {
        message.error({
          content: response.data?.message || '用户名或密码错误',
          duration: 3,
          style: {
            marginTop: '50vh',
          },
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error({
        content: error.response?.data?.message || '登录服务不可用',
        duration: 3,
        style: {
          marginTop: '50vh',
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <ProCard title="登录" style={{ width: 400 }}>
        <Form onFinish={onFinish}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="用户名" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>
        </Form>
      </ProCard>
    </div>
  );
};

export default Login;
