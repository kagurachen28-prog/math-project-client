import { Button, Result, Progress } from 'antd';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import useCountdown from './useCountdown';

const TooManyRequestsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  // 从URL参数或location state获取重试时间
  const retryAfter = parseInt(searchParams.get('retryAfter'), 10) || 
                     location.state?.retryAfter || 
                     60;
  
  const { seconds, isFinished, reset } = useCountdown(retryAfter);

  useEffect(() => {
    if (isFinished) {
      window.location.reload();
    }
  }, [isFinished]);

  const handleRetry = () => {
    if (seconds > 0) return;
    window.location.reload();
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const progress = ((retryAfter - seconds) / retryAfter) * 100;

  return (
    <Result
      status="error"
      title="429"
      subTitle="请求过于频繁，请稍后再试。"
      extra={
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 24 }}>
            <Progress
              type="circle"
              percent={progress}
              format={() => `${seconds}秒`}
              strokeColor={{
                '0%': '#ff4d4f',
                '100%': '#52c41a',
              }}
            />
          </div>
          <p style={{ marginBottom: 24, fontSize: 16 }}>
            页面将在 <strong>{seconds}</strong> 秒后自动刷新
          </p>
          <Button 
            type="primary" 
            onClick={handleRetry}
            disabled={seconds > 0}
            style={{ marginRight: 8 }}
          >
            立即重试
          </Button>
          <Button onClick={handleGoHome}>
            返回首页
          </Button>
        </div>
      }
    />
  );
};

export default TooManyRequestsPage;