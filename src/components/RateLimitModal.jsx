import React, { useState, useEffect } from 'react';
import { Modal, Button, Progress, Typography, Space } from 'antd';
import { ClockCircleOutlined, ReloadOutlined, CoffeeOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';

const { Title, Paragraph } = Typography;

/**
 * 请求频率限制弹窗组件
 * 显示友好的休息提示和倒计时
 */
const RateLimitModal = ({ retryAfter = 60000, onClose }) => {
  const { t } = useI18n();
  const [timeLeft, setTimeLeft] = useState(Math.ceil(retryAfter / 1000));
  const [percent, setPercent] = useState(100);
  
  // 倒计时效果
  useEffect(() => {
    if (timeLeft <= 0) {
      onClose?.();
      return;
    }
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        // 更新进度条
        setPercent(Math.max(0, (newTime / (retryAfter / 1000)) * 100));
        return newTime;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft, retryAfter, onClose]);
  
  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins > 0 ? `${mins}分` : ''}${secs}秒`;
  };
  
  return (
    <Modal
      title={<><CoffeeOutlined /> {t('errors.rateLimit.title', '休息一下')}</>}
      open={true}
      closable={false}
      centered
      maskClosable={false}
      footer={[
        <Button 
          key="refresh" 
          type="primary" 
          icon={<ReloadOutlined />}
          disabled={timeLeft > 0}
          onClick={onClose}
        >
          {timeLeft > 0 
            ? t('errors.rateLimit.waiting', '等待中...') 
            : t('errors.rateLimit.refresh', '刷新页面')}
        </Button>
      ]}
      width={400}
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <Title level={4}>
          {t('errors.rateLimit.tooManyRequests', '请求次数过多')}
        </Title>
        
        <Paragraph>
          {t('errors.rateLimit.message', '系统检测到短时间内请求过于频繁，请稍作休息后再试。')}
        </Paragraph>
        
        <div style={{ margin: '30px 0' }}>
          <Progress 
            type="circle" 
            percent={percent} 
            format={() => (
              <Space direction="vertical" size={0}>
                <ClockCircleOutlined style={{ fontSize: '24px' }} />
                <span>{formatTime(timeLeft)}</span>
              </Space>
            )}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
        </div>
        
        <Paragraph type="secondary">
          {t('errors.rateLimit.suggestion', '您可以趁这个时间休息一下眼睛，或者喝杯水~')}
        </Paragraph>
      </div>
    </Modal>
  );
};

export default RateLimitModal; 