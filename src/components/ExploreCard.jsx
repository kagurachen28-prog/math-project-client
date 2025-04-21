import React from 'react';
import { Card, Progress, Typography } from 'antd';
import { PlayCircleOutlined } from '@ant-design/icons';
import './ExploreCard.css';

const { Text, Title } = Typography;

/**
 * ExploreCard component for displaying course or learning path cards
 * similar to LeetCode's Interview Crash Course cards
 * 
 * @param {Object} props - Component properties
 * @param {string} props.title - Main title of the card
 * @param {string} props.description - Description text above the title
 * @param {string} props.backgroundImage - URL of the background image
 * @param {number} props.chapters - Number of chapters in the course
 * @param {number} props.items - Number of items in the course
 * @param {number} props.progress - Progress percentage (0-100)
 * @param {string} props.link - URL to navigate to when clicked
 * @param {Function} props.onClick - Function to execute when clicked (optional)
 */
const ExploreCard = ({
  title,
  description,
  backgroundImage,
  chapters = 0,
  items = 0,
  progress = 0,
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
    <div className="explore-card-container">
      <Card className="explore-card" bordered={false} bodyStyle={{ padding: 0 }}>
        <div 
          className="explore-card-top" 
          style={{ 
            backgroundImage: `url(${backgroundImage})`,
          }}
        >
          <div className="explore-card-content">
            <Text className="explore-card-description card-subtitle-responsive">{description}</Text>
            <Title level={3} className="explore-card-title card-title-responsive">{title}</Title>
          </div>
        </div>
        
        <div className="explore-card-bottom">
          <div className="explore-card-button" onClick={handleClick}>
            <div className="explore-card-progress">
              <Progress 
                type="circle" 
                percent={progress} 
                width={50} 
                strokeColor="#1890ff"
                trailColor="#f0f2f5"
                strokeWidth={6}
              />
            </div>
          </div>
          
          <div className="explore-card-stats">
            <div className="explore-card-stat">
              <div className="explore-card-stat-number card-stats-responsive">{chapters}</div>
              <div className="explore-card-stat-label card-label-responsive">Chapters</div>
            </div>
            
            <div className="explore-card-stat">
              <div className="explore-card-stat-number card-stats-responsive">{items}</div>
              <div className="explore-card-stat-label card-label-responsive">Items</div>
            </div>
            
            <div className="explore-card-completion">
              <div className="explore-card-completion-text card-stats-responsive">{progress}%</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ExploreCard;