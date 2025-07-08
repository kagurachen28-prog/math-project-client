import React, { useState } from 'react';
import { Card, Button, Space, Divider, InputNumber, Select, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../utils/apiClient';
import BaseDrawer from '../common/BaseDrawer';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const ErrorPagesTestPanel = ({ visible, onClose, embedded = false }) => {
  const navigate = useNavigate();
  const [retryAfter, setRetryAfter] = useState(60);
  const [selectedError, setSelectedError] = useState('404');

  // 错误类型配置
  const errorTypes = [
    { code: '403', name: '禁止访问', description: '用户没有权限访问此资源' },
    { code: '404', name: '页面未找到', description: '请求的页面不存在' },
    { code: '429', name: '请求过多', description: '请求频率超过限制' },
    { code: '500', name: '服务器错误', description: '服务器内部错误' }
  ];

  // 直接导航到错误页面
  const handleNavigateToError = (errorCode) => {
    if (errorCode === '429') {
      navigate(`/${errorCode}?retryAfter=${retryAfter}`);
    } else {
      navigate(`/${errorCode}`);
    }
  };

  // 模拟API错误响应
  const handleSimulateAPIError = async (errorCode) => {
    try {
      // 创建一个模拟的错误响应
      const mockError = {
        response: {
          status: parseInt(errorCode),
          data: { error: `Simulated ${errorCode} error` },
          headers: errorCode === '429' ? { 'retry-after': retryAfter.toString() } : {}
        }
      };

      // 手动触发axios拦截器
      await apiClient.interceptors.response.handlers[0].rejected(mockError);
    } catch (error) {
      // 错误会被拦截器处理，这里只是确保不会有未捕获的错误
      console.log('Error handled by interceptor:', error);
    }
  };

  // 测试场景
  const testScenarios = [
    {
      title: '直接访问错误页面',
      description: '通过路由直接导航到错误页面',
      action: handleNavigateToError
    },
    {
      title: '模拟API错误',
      description: '触发API错误响应，测试拦截器行为',
      action: handleSimulateAPIError
    }
  ];

  // 如果是嵌入模式（在页面中），直接返回内容
  if (embedded) {
    return (
      <div style={{ padding: '24px 0' }}>
        <Paragraph>
          此面板用于测试各种错误页面的行为和展示效果。可以通过直接导航或模拟API错误来触发错误页面。
        </Paragraph>

        <Divider />

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 错误类型选择 */}
          <Card title="选择错误类型" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Select
                value={selectedError}
                onChange={setSelectedError}
                style={{ width: 300 }}
              >
                {errorTypes.map(error => (
                  <Option key={error.code} value={error.code}>
                    {error.code} - {error.name}
                  </Option>
                ))}
              </Select>
              
              {selectedError === '429' && (
                <Space>
                  <Text>Retry After (秒):</Text>
                  <InputNumber
                    min={1}
                    max={300}
                    value={retryAfter}
                    onChange={setRetryAfter}
                  />
                </Space>
              )}
            </Space>
          </Card>

          {/* 测试场景 */}
          {testScenarios.map((scenario, index) => (
            <Card key={index} title={scenario.title} size="small">
              <Paragraph>{scenario.description}</Paragraph>
              <Button 
                type="primary" 
                onClick={() => {
                  scenario.action(selectedError);
                  if (onClose) onClose();
                }}
              >
                执行测试
              </Button>
            </Card>
          ))}

          {/* 错误类型说明 */}
          <Card title="错误类型说明" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              {errorTypes.map(error => (
                <div key={error.code}>
                  <Text strong>{error.code} - {error.name}</Text>
                  <br />
                  <Text type="secondary">{error.description}</Text>
                  <Divider style={{ margin: '8px 0' }} />
                </div>
              ))}
            </Space>
          </Card>

          {/* 测试提示 */}
          <Card title="测试提示" type="inner" size="small">
            <ul>
              <li>429错误页面会显示倒计时，并在倒计时结束后自动刷新</li>
              <li>所有错误页面都有"返回首页"按钮</li>
              <li>API错误会被全局拦截器处理并跳转到相应错误页面</li>
              <li>401错误会跳转到登录页面而不是错误页面</li>
            </ul>
          </Card>
        </Space>
      </div>
    );
  }

  // Drawer模式
  return (
    <BaseDrawer
      title="错误页面测试面板"
      open={visible}
      onClose={onClose}
      width={800}
    >
      <div style={{ padding: '24px 0' }}>
        <Paragraph>
          此面板用于测试各种错误页面的行为和展示效果。可以通过直接导航或模拟API错误来触发错误页面。
        </Paragraph>

        <Divider />

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 错误类型选择 */}
          <Card title="选择错误类型" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Select
                value={selectedError}
                onChange={setSelectedError}
                style={{ width: 300 }}
              >
                {errorTypes.map(error => (
                  <Option key={error.code} value={error.code}>
                    {error.code} - {error.name}
                  </Option>
                ))}
              </Select>
              
              {selectedError === '429' && (
                <Space>
                  <Text>Retry After (秒):</Text>
                  <InputNumber
                    min={1}
                    max={300}
                    value={retryAfter}
                    onChange={setRetryAfter}
                  />
                </Space>
              )}
            </Space>
          </Card>

          {/* 测试场景 */}
          {testScenarios.map((scenario, index) => (
            <Card key={index} title={scenario.title} size="small">
              <Paragraph>{scenario.description}</Paragraph>
              <Button 
                type="primary" 
                onClick={() => {
                  scenario.action(selectedError);
                  if (onClose) onClose();
                }}
              >
                执行测试
              </Button>
            </Card>
          ))}

          {/* 错误类型说明 */}
          <Card title="错误类型说明" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              {errorTypes.map(error => (
                <div key={error.code}>
                  <Text strong>{error.code} - {error.name}</Text>
                  <br />
                  <Text type="secondary">{error.description}</Text>
                  <Divider style={{ margin: '8px 0' }} />
                </div>
              ))}
            </Space>
          </Card>

          {/* 测试提示 */}
          <Card title="测试提示" type="inner" size="small">
            <ul>
              <li>429错误页面会显示倒计时，并在倒计时结束后自动刷新</li>
              <li>所有错误页面都有"返回首页"按钮</li>
              <li>API错误会被全局拦截器处理并跳转到相应错误页面</li>
              <li>401错误会跳转到登录页面而不是错误页面</li>
            </ul>
          </Card>
        </Space>
      </div>
    </BaseDrawer>
  );
};

export default ErrorPagesTestPanel;