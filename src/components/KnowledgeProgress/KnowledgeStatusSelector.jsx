import React from 'react';
import { useDispatch } from 'react-redux';
import { Button, Dropdown } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, MinusCircleOutlined, DownOutlined } from '@ant-design/icons';
import { updateKnowledgeProgress } from '../../redux/slices/knowledgeProgressSlice';

/**
 * Knowledge Status Selector Component
 * 
 * Dropdown component for updating a knowledge point's learning status
 * 
 * @param {Object} props - Component props
 * @param {number} props.userId - User ID
 * @param {number} props.knowledgePointId - Knowledge point ID
 * @param {string} props.currentStatus - Current status ('not_started', 'in_progress', 'completed')
 * @param {function} props.onStatusChange - Optional callback after status change
 */
const KnowledgeStatusSelector = ({ 
  userId, 
  knowledgePointId, 
  currentStatus = 'not_started',
  onStatusChange
}) => {
  const dispatch = useDispatch();
  
  // Status configuration with labels and icons
  const statusOptions = [
    { 
      key: 'not_started', 
      label: '未开始', 
      icon: <MinusCircleOutlined style={{ color: '#bfbfbf' }} /> 
    },
    { 
      key: 'in_progress', 
      label: '学习中', 
      icon: <ClockCircleOutlined style={{ color: '#1890ff' }} />
    },
    { 
      key: 'completed', 
      label: '已完成', 
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />
    }
  ];
  
  // Find current status config
  const currentStatusOption = statusOptions.find(option => option.key === currentStatus) || statusOptions[0];
  
  // Handle status change
  const handleStatusChange = (status) => {
    dispatch(updateKnowledgeProgress({
      userId,
      knowledgePointId,
      status
    }));
    
    // Call callback if provided
    if (onStatusChange) {
      onStatusChange(status);
    }
  };
  
  // Create dropdown items
  const items = statusOptions.map(option => ({
    key: option.key,
    label: (
      <span>
        {option.icon} {option.label}
      </span>
    ),
    disabled: option.key === currentStatus
  }));
  
  // Button style based on status
  const getButtonStyle = (status) => {
    switch (status) {
      case 'completed':
        return { color: '#52c41a', borderColor: '#52c41a' };
      case 'in_progress':
        return { color: '#1890ff', borderColor: '#1890ff' };
      default:
        return {};
    }
  };
  
  return (
    <Dropdown
      menu={{ 
        items, 
        onClick: ({ key }) => handleStatusChange(key)
      }}
      trigger={['click']}
    >
      <Button 
        style={getButtonStyle(currentStatus)}
        size="small"
      >
        {currentStatusOption.icon} {currentStatusOption.label} <DownOutlined />
      </Button>
    </Dropdown>
  );
};

export default KnowledgeStatusSelector; 