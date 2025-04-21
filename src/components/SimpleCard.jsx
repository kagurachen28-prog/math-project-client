import React from 'react';
import { Card, Typography } from 'antd';
import './SimpleCard.css';

const { Text, Title } = Typography;

/**
 * SimpleCard component for displaying simple course cards with an icon and title
 * similar to the "Introduction to Pandas" card
 * 
 * @param {Object} props - Component properties
 * @param {string} props.title - Main title of the card
 * @param {string} props.subtitle - Subtitle or description text
 * @param {React.ReactNode|string} props.icon - Icon component or image URL
 * @param {string} props.backgroundColor - Background color for the icon area
 * @param {string} props.link - URL to navigate to when clicked
 * @param {Function} props.onClick - Function to execute when clicked (optional)
 */
const SimpleCard = ({
  title,
  subtitle,
  icon,
  backgroundColor = '#0f4c5c',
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
      className="simple-card" 
      bordered={true} 
      bodyStyle={{ padding: 0 }}
      onClick={handleClick}
      hoverable
    >
      <div className="simple-card-content">
        <div 
          className="simple-card-icon" 
          style={{ backgroundColor }}
        >
          {typeof icon === 'string' ? (
            <img src={icon} alt={title} className="simple-card-image" />
          ) : (
            icon
          )}
        </div>
        
        <div className="simple-card-text">
          <Title level={4} className="simple-card-title card-title-responsive">{title}</Title>
          <Text className="simple-card-subtitle card-subtitle-responsive">{subtitle}</Text>
        </div>
      </div>
    </Card>
  );
};

export default SimpleCard;