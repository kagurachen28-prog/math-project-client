import { StatisticCard } from '@ant-design/pro-components';
import RcResizeObserver from 'rc-resize-observer';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as knowledgeService from './api/knowledgeService';

const imgStyle = {
  display: 'block',
  width: 42,
  height: 42,
};

const LandingPage = () => {
  const [responsive, setResponsive] = useState(false);
  const [counts, setCounts] = useState({});
  const navigate = useNavigate();

  // Fetch counts on component mount
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const categories = ['algebra', 'geometry', 'numbers', 'counting_and_probability'];
        const countsData = {};
        
        for (const category of categories) {
          const response = await knowledgeService.getKnowledgePointsCount(category);
          countsData[category] = response;
        }
        
        setCounts(countsData);
      } catch (error) {
        console.error('Failed to fetch knowledge counts:', error);
      }
    };

    fetchCounts();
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
        <StatisticCard
          statistic={{
            title: 'Algebra 知识点',
            value: counts.algebra || 0,
            icon: (
              <img
                style={imgStyle}
                src="https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*dr_0RKvVzVwAAAAAAAAAAABkARQnAQ"
                alt="icon"
              />
            ),
          }}
          onClick={() => handleCardClick('algebra')}
        />
        <StatisticCard
          statistic={{
            title: 'Geometry 知识点',
            value: counts.geometry || 0,
            icon: (
              <img
                style={imgStyle}
                src="https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*-jVKQJgA1UgAAAAAAAAAAABkARQnAQ"
                alt="icon"
              />
            ),
          }}
          onClick={() => handleCardClick('geometry')}
        />
        <StatisticCard
          statistic={{
            title: 'Numbers 知识点',
            value: counts.numbers || 0,
            icon: (
              <img
                style={imgStyle}
                src="https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*FPlYQoTNlBEAAAAAAAAAAABkARQnAQ"
                alt="icon"
              />
            ),
          }}
          onClick={() => handleCardClick('numbers')}
        />
        <StatisticCard
          statistic={{
            title: 'Counting and Probability 知识点',
            value: counts.counting_and_probability || 0,
            icon: (
              <img
                style={imgStyle}
                src="https://gw.alipayobjects.com/mdn/rms_7bc6d8/afts/img/A*pUkAQpefcx8AAAAAAAAAAABkARQnAQ"
                alt="icon"
              />
            ),
          }}
          onClick={() => handleCardClick('counting_and_probability')}
        />
      </StatisticCard.Group>
    </RcResizeObserver>
  );
};

export default LandingPage;
