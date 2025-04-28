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
 * @param {string} props.size - Card size: 'small', 'medium'(default), or 'large'
 */
const SimpleCard = ({
  title,
  subtitle,
  icon,
  backgroundColor = '#0f4c5c',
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
      },
      iconSize: { 
        width: 'clamp(65px, 10vw, 85px)',
        height: 'clamp(65px, 10vw, 85px)',
        minWidth: 'clamp(65px, 10vw, 85px)'
      }
    },
    medium: {
      container: { 
        width: '280px',
        transform: 'scale(1)',
        transformOrigin: 'top center'
      },
      iconSize: { 
        width: 'clamp(80px, 10vw, 110px)',
        height: 'clamp(80px, 10vw, 110px)',
        minWidth: 'clamp(80px, 10vw, 110px)'
      }
    },
    large: {
      container: { 
        width: '340px',
        transform: 'scale(1.2)',
        transformOrigin: 'top center' 
      },
      iconSize: { 
        width: 'clamp(95px, 10vw, 130px)',
        height: 'clamp(95px, 10vw, 130px)',
        minWidth: 'clamp(95px, 10vw, 130px)'
      }
    }
  };

  // Get current size style (default to medium if invalid size)
  const currentSizeStyle = sizeStyles[size] || sizeStyles.medium;

  return (
    <div style={currentSizeStyle.container}>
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
            style={{ 
              backgroundColor,
              ...currentSizeStyle.iconSize 
            }}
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
    </div>
  );
};

export default SimpleCard;