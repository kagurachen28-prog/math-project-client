import { StatisticCard, ProCard } from '@ant-design/pro-components';
import React, {useState} from 'react';
import RcResizeObserver from 'rc-resize-observer';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTechGradient, useNatureGradient, useWarmGradient } from './components/MyTheme';
import * as mathService from './api/mathService';

const imgStyle = {
  display: 'block',
  width: 42,
  height: 42,
};

const LandingPage = () => {
  const [knowledgePointsCount, setKnowledgePointsCount] = useState({});
  const [problemsCount, setProblemsCount] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const warmGradient = useWarmGradient();
  const techGradient = useTechGradient();
  const natureGradient = useNatureGradient();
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
        const knowledgePointsCategories = await mathService.getKnowledgeCategoryList();
        const knowledgePointsCountsData = {};
        
        // Get formula count for each category
        for (const category of knowledgePointsCategories) {
          const count = await mathService.getFormulaCountByCategory(category);
          knowledgePointsCountsData[category] = count;
        }

        const problemsCategories = await mathService.getProblemCategoryList();
        const problemsCountsData = {};

        // Get formula count for each category
        for (const category of problemsCategories) {
          const count = await mathService.getProblemCountByCategory(category);
          problemsCountsData[category] = count;
        }
        
        setKnowledgePointsCount(knowledgePointsCountsData);
        setProblemsCount(problemsCountsData);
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
    <>
      <RcResizeObserver
        key="knowledge-observer"
        onResize={(offset) => {
          // Responsive layout handling removed as it wasn't being used
        }}
      >
        <ProCard.Group title="知识点统计" gutter={16} wrap style={{ marginBottom: 16 }}>
        {Object.keys(knowledgePointsCount).map(category => (
          <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} style={{margin: '4px 4px 4px 4px'}} loading={loading}>
            <StatisticCard
              style={{background: warmGradient}}
              statistic={{
                title: `${category} 知识点`,
                value: knowledgePointsCount[category] || 0,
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
          </ProCard>
        ))}
        </ProCard.Group>
      </RcResizeObserver>
      
      <RcResizeObserver
        key="problems-observer"
        onResize={(offset) => {
          // Responsive layout handling removed as it wasn't being used
        }}
      >
        <ProCard.Group title="题目统计" gutter={16} wrap style={{ marginTop: 16 }}>
        {Object.keys(problemsCount).map(category => (
          <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} loading={loading}>
            <StatisticCard
            style={{background: techGradient}} 
              statistic={{
                title: `${category} 题目`,
                value: problemsCount[category] || 0,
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
          </ProCard>
        ))}
        </ProCard.Group>
      </RcResizeObserver>
    </>
  );
};

export default LandingPage;
