import React from 'react';
import { Card } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import CardsTestPanel from '../../components/debug/CardsTestPanel';
import { useI18n } from '../../i18n';

const DebugCardsPage = () => {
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
            <span>{t?.('debug.cardTest') || 'Card Components'}</span>
          </div>
        }
        style={{ minHeight: 'calc(100vh - 48px)' }}
      >
        <CardsTestPanel />
      </Card>
    </div>
  );
};

export default DebugCardsPage;