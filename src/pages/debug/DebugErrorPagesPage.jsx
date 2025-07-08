import React from 'react';
import { Card } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import ErrorPagesTestPanel from '../../components/debug/ErrorPagesTestPanel';
import { useI18n } from '../../i18n';

const DebugErrorPagesPage = () => {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ArrowLeftOutlined 
              style={{ cursor: 'pointer' }} 
              onClick={() => navigate(-1)}
            />
            <span>{t?.('debug.errorPages') || '错误页面测试'}</span>
          </div>
        }
        style={{ minHeight: 'calc(100vh - 48px)' }}
      >
        <ErrorPagesTestPanel embedded={true} />
      </Card>
    </div>
  );
};

export default DebugErrorPagesPage;