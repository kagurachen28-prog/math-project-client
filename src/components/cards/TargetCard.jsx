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
 * @param {string} props.size - Card size: 'small', 'medium'(default), or 'large'
 */
const TargetCard = ({
  title,
  subtitle,
  backgroundColor = '#3a4cb2',
  link,
  onClick,
  size = 'medium',
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (link) {
      window.location.href = link;
    }
  };

  // Size configuration
  const sizeStyles = {
    small: {
      container: { 
        width: '220px',
        transform: 'scale(0.7)',
        transformOrigin: 'top center'
      }
    },
    medium: {
      container: { 
        width: '280px',
        transform: 'scale(1)',
        transformOrigin: 'top center'
      }
    },
    large: {
      container: { 
        width: '340px',
        transform: 'scale(1.2)',
        transformOrigin: 'top center' 
      }
    }
  };

  // Get current size style (default to medium if invalid size)
  const currentSizeStyle = sizeStyles[size] || sizeStyles.medium;

  return (
    <div style={currentSizeStyle.container}>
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
    </div>
  );
};

export default TargetCard;