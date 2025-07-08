import React from 'react';
import { Card, Tag, Switch, Typography, message } from 'antd';
import { KnowledgePoint } from '@iamtouchskyer/math-project-types';
import apiService from '../services/api';

const { Title, Text } = Typography;

interface KnowledgePointCardProps {
  knowledgePoint: KnowledgePoint;
  isRead?: boolean;
  onReadStatusChange?: (id: number, isRead: boolean) => void;
}

const KnowledgePointCard: React.FC<KnowledgePointCardProps> = ({
  knowledgePoint,
  isRead = false,
  onReadStatusChange
}) => {
  const [loading, setLoading] = React.useState(false);
  const [readStatus, setReadStatus] = React.useState(isRead);
  
  // Sync with parent prop changes
  React.useEffect(() => {
    setReadStatus(isRead);
  }, [isRead]);
  
  const handleReadStatusChange = async (checked: boolean) => {
    console.log('Toggling read status:', { knowledgePointId: knowledgePoint.id, checked });
    setLoading(true);
    try {
      const response = await apiService.updateReadStatus(knowledgePoint.id, {
        is_read: checked
      });
      
      console.log('API response:', response);
      
      if (response && response.success) {
        setReadStatus(checked);
        onReadStatusChange?.(knowledgePoint.id, checked);
        // Show correct toast message based on the checked status
        message.success(checked ? '已标记为已学' : '已标记为未学');
      } else {
        // Revert the switch if request failed
        message.error('更新状态失败');
      }
    } catch (error) {
      console.error('Failed to update read status:', error);
      message.error('网络错误，请稍后重试');
      // Don't update local state if request failed
    } finally {
      setLoading(false);
    }
  };
  
  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'green';
      case 'medium': return 'orange';
      case 'hard': return 'red';
      default: return 'default';
    }
  };
  
  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>{knowledgePoint.title}</Title>
          <Switch
            checked={readStatus}
            loading={loading}
            onChange={handleReadStatusChange}
            checkedChildren="已学"
            unCheckedChildren="未学"
          />
        </div>
      }
      style={{ 
        marginBottom: 16,
        backgroundColor: readStatus ? 'rgba(82, 196, 26, 0.1)' : undefined
      }}
    >
      <Text>{knowledgePoint.description}</Text>
      
      <div style={{ marginTop: 16 }}>
        <Tag color={getDifficultyColor(knowledgePoint.difficulty)}>
          {knowledgePoint.difficulty || 'medium'}
        </Tag>
        
        <Tag color="blue">{knowledgePoint.category}</Tag>
        
        {knowledgePoint.subcategory && (
          <Tag>{knowledgePoint.subcategory}</Tag>
        )}
        
        {knowledgePoint.tags?.map((tag, index) => (
          <Tag key={index}>{tag}</Tag>
        ))}
      </div>
    </Card>
  );
};

export default KnowledgePointCard;