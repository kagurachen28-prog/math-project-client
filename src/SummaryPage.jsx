import { StatisticCard } from '@ant-design/pro-components';
import { List, Card, Typography, Collapse } from 'antd';
import RcResizeObserver from 'rc-resize-observer';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as knowledgeService from './api/knowledgeService';

const { Panel } = Collapse;
const { Text } = Typography;

const imgStyle = {
  display: 'block',
  width: 42,
  height: 42,
};

const LandingPage = () => {
  const [responsive, setResponsive] = useState(false);
  const [counts, setCounts] = useState({});
  const [knowledgePoints, setKnowledgePoints] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const imageUrls = [
    "https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*dr_0RKvVzVwAAAAAAAAAAABkARQnAQ",
    "https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*pUkAQpefcx8AAAAAAAAAAABkARQnAQ",
    "https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*dr_0RKvVzVwAAAAAAAAAAABkARQnAQ",
    "https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*-jVKQJgA1UgAAAAAAAAAAABkARQnAQ",
    "https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*FPlYQoTNlBEAAAAAAAAAAABkARQnAQ"
  ];

  // Fetch counts and knowledge points on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Get all categories
        const categories = await knowledgeService.getCategoryList();
        const countsData = {};
        
        // Get formula count for each category
        for (const category of categories) {
          const count = await knowledgeService.getFormulaCount(category);
          countsData[category] = count;
        }
        
        setCounts(countsData);
      } catch (error) {
        console.error('Failed to fetch knowledge data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCardClick = (category) => {
    navigate(`/formulas/${category}`);
  };

  return (
    <RcResizeObserver
      onResize={(offset) => {
        setResponsive(offset.width < 596);
      }}
    >
      <StatisticCard.Group direction={responsive ? 'column' : 'row'}>
        {Object.keys(counts).map(category => (
          <StatisticCard
            key={category}
            statistic={{
              title: `${category} 知识点`,
              value: counts[category] || 0,
              icon: (
                <img
                  style={imgStyle}
                  src={imageUrls[Math.floor(Math.random() * imageUrls.length)]}
                  alt="icon"
                />
              ),
            }}
            onClick={() => handleCardClick(category)}
          />
        ))}
      </StatisticCard.Group>

      
    </RcResizeObserver>
  );
};

export default LandingPage;
