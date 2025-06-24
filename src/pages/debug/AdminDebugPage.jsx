import React from 'react';
import { Card } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AdminStatusDebugPanel from '../../components/debug/AdminStatusDebugPanel';
import { useI18n } from '../../i18n';

const AdminDebugPage = () => {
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
            <span>{t?.('debug.adminPanel') || 'Admin Debug'}</span>
          </div>
        }
        style={{ minHeight: 'calc(100vh - 48px)' }}
      >
        <AdminStatusDebugPanel />
      </Card>
    </div>
  );
};

export default AdminDebugPage;