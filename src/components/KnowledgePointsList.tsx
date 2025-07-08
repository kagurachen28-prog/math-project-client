import React, { useEffect, useState } from 'react';
import { List, Spin, Alert, Button, Empty } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import { useKnowledgePoints } from '../hooks/useKnowledgePoints';
import KnowledgePointCard from './KnowledgePointCard';
import apiService from '../services/api';

interface KnowledgePointsListProps {
  category?: string;
}

const KnowledgePointsList: React.FC<KnowledgePointsListProps> = ({ category }) => {
  const { 
    knowledgePoints, 
    loading, 
    error, 
    hasMore, 
    total,
    refetch, 
    loadMore 
  } = useKnowledgePoints({ category });
  
  const [readStatus, setReadStatus] = useState<Record<number, boolean>>({});
  
  // Fetch read status for all knowledge points
  useEffect(() => {
    if (knowledgePoints.length > 0) {
      const ids = knowledgePoints.map(kp => kp.id);
      apiService.getBatchReadStatus(ids)
        .then(response => {
          if (response.success && response.data) {
            const statusMap: Record<number, boolean> = {};
            response.data.forEach(item => {
              statusMap[item.knowledgePointId] = item.isRead;
            });
            setReadStatus(statusMap);
          }
        })
        .catch(error => {
          console.error('Failed to fetch read status:', error);
        });
    }
  }, [knowledgePoints]);
  
  const handleReadStatusChange = (id: number, isRead: boolean) => {
    setReadStatus(prev => ({ ...prev, [id]: isRead }));
  };
  
  if (loading && knowledgePoints.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" tip="Loading knowledge points..." />
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert
        message="Error"
        description={error.message}
        type="error"
        showIcon
        action={
          <Button size="small" danger onClick={refetch} icon={<ReloadOutlined />}>
            Retry
          </Button>
        }
      />
    );
  }
  
  if (knowledgePoints.length === 0) {
    return (
      <Empty
        description={`No knowledge points found${category ? ` for ${category}` : ''}`}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }
  
  return (
    <List
      header={
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Knowledge Points ({total} total)</span>
          <Button 
            size="small" 
            icon={<ReloadOutlined />} 
            onClick={refetch}
            loading={loading}
          >
            Refresh
          </Button>
        </div>
      }
      loading={loading}
      dataSource={knowledgePoints}
      renderItem={(item) => (
        <KnowledgePointCard 
          key={item.id} 
          knowledgePoint={item}
          isRead={readStatus[item.id] || false}
          onReadStatusChange={handleReadStatusChange}
        />
      )}
      loadMore={
        hasMore ? (
          <div style={{ textAlign: 'center', marginTop: 12, height: 32, lineHeight: '32px' }}>
            <Button onClick={loadMore} loading={loading}>
              Load More
            </Button>
          </div>
        ) : null
      }
    />
  );
};

export default KnowledgePointsList;