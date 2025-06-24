import React from 'react';
import { Card } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import LaTeXTestPanel from '../../components/debug/LaTeXTestPanel';
import { useI18n } from '../../i18n';

const DebugLatexPage = () => {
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
            <span>{t?.('debug.latexTest') || 'LaTeX Test'}</span>
          </div>
        }
        style={{ minHeight: 'calc(100vh - 48px)' }}
      >
        <LaTeXTestPanel />
      </Card>
    </div>
  );
};

export default DebugLatexPage;