import React from 'react';
import { Card, Typography } from 'antd';
import './TargetCard.css';

const { Text, Title } = Typography;

/**
 * TargetCard component for displaying focused learning paths with a target/bullseye icon
 * similar to LeetCode 75 card
 * 
 * @param {Object} props - Component properties
 * @param {string} props.title - Main title of the card (e.g. "LeetCode 75")
 * @param {string} props.subtitle - Subtitle or description (e.g. "Ace Coding Interview with 75 Qs")
 * @param {string} props.backgroundColor - Background color of the card
 * @param {string} props.link - URL to navigate to when clicked
 * @param {Function} props.onClick - Function to execute when clicked (optional)
 */
const TargetCard = ({
  title,
  subtitle,
  backgroundColor = '#3a4cb2',
  link,
  onClick,
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (link) {
      window.location.href = link;
    }
  };

  return (
    <Card 
      className="target-card" 
      bordered={false} 
      bodyStyle={{ 
        padding: 0, 
        backgroundColor: backgroundColor,
        borderRadius: '12px'
      }}
      onClick={handleClick}
      hoverable
    >
      <div className="target-card-content">
        <div className="target-card-text">
          <Title level={2} className="target-card-title card-title-responsive">
            {title}
          </Title>
          <Text className="target-card-subtitle card-subtitle-responsive">
            {subtitle}
          </Text>
        </div>
        
        <div className="target-card-icon">
          <div className="target-circle outer-circle"></div>
          <div className="target-circle middle-circle"></div>
          <div className="target-circle inner-circle"></div>
          <div className="target-dot"></div>
          <div className="target-arrow"></div>
        </div>
      </div>
    </Card>
  );
};

export default TargetCard;