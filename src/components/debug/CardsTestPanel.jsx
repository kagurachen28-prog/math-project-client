import React, { useState } from 'react';
import { Drawer, Space, Button, Row, Col, Typography, Divider, Radio } from 'antd';
import { useI18n } from '../../i18n';
import ExploreCard from '../cards/ExploreCard';
import SimpleCard from '../cards/SimpleCard';
import TargetCard from '../cards/TargetCard';
import SummaryCard from '../cards/SummaryCard';

const { Title, Text } = Typography;

/**
 * Debug panel for displaying examples of all card components
 */
const CardsTestPanel = ({ visible, onClose }) => {
  const { locale } = useI18n();
  const [cardSize, setCardSize] = useState('medium'); // 'small', 'medium', or 'large'
  
  // Sample data for cards
  const cardData = {
    explore: {
      title: "Data Structures and Algorithms",
      description: "LeetCode's Interview Crash Course",
      backgroundImage: "https://assets.leetcode.com/explore/cards/leetcodes-interview-crash-course-data-structures-and-algorithms/img-1663091244.png",
      chapters: 13,
      items: 149,
      progress: 35,
    },
    summary: {
      title: "MarkItDown",
      description: "Convert files and office documents to Markdown",
      logo: "https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg",
      author: "microsoft",
      stars: 48417,
      date: "2024-11-14",
      githubUrl: "https://github.com/microsoft/markitdown"
    },
    target: {
      title: "LeetCode 75",
      subtitle: "Ace Coding Interview with 75 Qs",
      backgroundColor: "#3a4cb2",
    },
    simple: {
      title: "Introduction to Pandas",
      subtitle: "Learn Basic Pandas in 15 Qs",
      icon: "https://pandas.pydata.org/static/img/pandas_mark.svg",
      backgroundColor: "#0f4c5c",
    }
  };

  // Size configuration for cards - specific settings for each card type with both width and height scaling
  const sizeConfig = {
    small: { 
      explore: { width: '220px', scale: 0.7 },  // 降低small的缩放比例，使高度更矮
      summary: { width: '220px', scale: 0.7 },
      target: { width: '220px', scale: 0.7 },
      simple: { width: '220px', scale: 0.7 }
    },
    medium: { 
      explore: { width: '280px', scale: 1 },
      summary: { width: '280px', scale: 1 },
      target: { width: '280px', scale: 1 },
      simple: { width: '280px', scale: 1 }
    },
    large: { 
      explore: { width: '340px', scale: 1.2 },
      summary: { width: '340px', scale: 1.2 },
      target: { width: '340px', scale: 1.2 },
      simple: { width: '340px', scale: 1.2 }
    }
  };

  // Handle size change
  const handleSizeChange = (e) => {
    setCardSize(e.target.value);
  };

  // Size selector component
  const SizeSelector = () => (
    <div style={{ marginBottom: 20, textAlign: 'center' }}>
      <Text style={{ marginRight: 12 }}>
        {locale === 'zh' ? '卡片尺寸:' : 'Card Size:'}
      </Text>
      <Radio.Group value={cardSize} onChange={handleSizeChange}>
        <Radio.Button value="small">
          {locale === 'zh' ? '小' : 'Small'}
        </Radio.Button>
        <Radio.Button value="medium">
          {locale === 'zh' ? '中' : 'Medium'}
        </Radio.Button>
        <Radio.Button value="large">
          {locale === 'zh' ? '大' : 'Large'}
        </Radio.Button>
      </Radio.Group>
    </div>
  );

  // Get card container style for specific card type
  const getCardContainerStyle = (cardType) => ({
    width: sizeConfig[cardSize][cardType].width,
    margin: '0 auto',
    minHeight: '100px', // Ensure container has height even when card is loading
    transition: 'all 0.3s ease'
  });

  // Get card style for specific card type to control height scaling
  const getCardStyle = (cardType) => ({
    transform: `scale(${sizeConfig[cardSize][cardType].scale})`,
    transformOrigin: 'top center',
    height: 'auto', // Allow height to adjust naturally
    transition: 'all 0.3s ease'
  });

  // Override internal max-width with !important for each card
  const cardOverrideStyles = {
    explore: `
      .explore-card-container .explore-card {
        max-width: none !important;
        width: 100% !important;
      }
    `,
    summary: `
      .summary-card {
        max-width: none !important;
        width: 100% !important;
      }
    `,
    target: `
      .target-card {
        max-width: none !important;
        width: 100% !important;
      }
    `,
    simple: `
      .simple-card {
        max-width: none !important;
        width: 100% !important;
      }
    `,
  };

  return (
    <Drawer
      title={locale === 'zh' ? '卡片组件示例' : 'Card Component Examples'}
      placement="right"
      size="large"
      onClose={onClose}
      open={visible}
      extra={
        <Space>
          <Button type="primary" onClick={onClose}>
            {locale === 'zh' ? '关闭' : 'Close'}
          </Button>
        </Space>
      }
    >
      <style>
        {Object.values(cardOverrideStyles).join('\n')}
      </style>
      
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Size Selector */}
        <SizeSelector />

        {/* ExploreCard */}
        <div>
          <Title level={3}>{locale === 'zh' ? '探索卡片' : 'Explore Card'}</Title>
          <Text type="secondary">
            {locale === 'zh' 
              ? '用于显示课程或学习路径的卡片，类似于LeetCode的学习课程卡片' 
              : 'Card for displaying courses or learning paths, similar to LeetCode course cards'}
          </Text>
          <Row justify="center" style={{ marginTop: 20 }}>
            <Col span={24}>
              <div style={getCardContainerStyle('explore')}>
                <div style={getCardStyle('explore')}>
                  <ExploreCard
                    title={cardData.explore.title}
                    description={cardData.explore.description}
                    backgroundImage={cardData.explore.backgroundImage}
                    chapters={cardData.explore.chapters}
                    items={cardData.explore.items}
                    progress={cardData.explore.progress}
                    onClick={() => {}}
                  />
                </div>
              </div>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* SummaryCard */}
        <div>
          <Title level={3}>{locale === 'zh' ? '摘要卡片' : 'Summary Card'}</Title>
          <Text type="secondary">
            {locale === 'zh'
              ? '用于显示工具和实用程序的卡片，包含图标、作者和统计信息'
              : 'Card for displaying tools and utilities with icon, author and statistics'}
          </Text>
          <Row justify="center" style={{ marginTop: 20 }}>
            <Col span={24}>
              <div style={getCardContainerStyle('summary')}>
                <div style={getCardStyle('summary')}>
                  <SummaryCard
                    title={cardData.summary.title}
                    description={cardData.summary.description}
                    logo={cardData.summary.logo}
                    author={cardData.summary.author}
                    stars={cardData.summary.stars}
                    date={cardData.summary.date}
                    githubUrl={cardData.summary.githubUrl}
                    onClick={() => {}}
                  />
                </div>
              </div>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* TargetCard */}
        <div>
          <Title level={3}>{locale === 'zh' ? '目标卡片' : 'Target Card'}</Title>
          <Text type="secondary">
            {locale === 'zh'
              ? '用于显示带有目标/靶心图标的专注学习路径卡片'
              : 'Card for displaying focused learning paths with a target/bullseye icon'}
          </Text>
          <Row justify="center" style={{ marginTop: 20 }}>
            <Col span={24}>
              <div style={getCardContainerStyle('target')}>
                <div style={getCardStyle('target')}>
                  <TargetCard
                    title={cardData.target.title}
                    subtitle={cardData.target.subtitle}
                    backgroundColor={cardData.target.backgroundColor}
                    onClick={() => {}}
                  />
                </div>
              </div>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* SimpleCard */}
        <div>
          <Title level={3}>{locale === 'zh' ? '简单卡片' : 'Simple Card'}</Title>
          <Text type="secondary">
            {locale === 'zh'
              ? '用于显示带有图标和标题的简单课程卡片'
              : 'Card for displaying simple course cards with an icon and title'}
          </Text>
          <Row justify="center" style={{ marginTop: 20 }}>
            <Col span={24}>
              <div style={getCardContainerStyle('simple')}>
                <div style={getCardStyle('simple')}>
                  <SimpleCard
                    title={cardData.simple.title}
                    subtitle={cardData.simple.subtitle}
                    icon={cardData.simple.icon}
                    backgroundColor={cardData.simple.backgroundColor}
                    onClick={() => {}}
                  />
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </Space>
    </Drawer>
  );
};

export default CardsTestPanel;