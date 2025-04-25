import { ProCard } from '@ant-design/pro-components';
import React, {useState} from 'react';
import RcResizeObserver from 'rc-resize-observer';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTechGradient, useNatureGradient, useWarmGradient, useCoolGradient } from './components/MyTheme';
import * as mathService from './api/mathService';
import SummaryCard from './components/SummaryCard';
import ExploreCard from './components/ExploreCard';
import TargetCard from './components/TargetCard';
import SimpleCard from './components/SimpleCard';

// Import subject icons
import algebraIcon from './res/algebra_logo.png';
import geometryIcon from './res/geometry_logo.png';
import countingProbabilityIcon from './res/counting_and_probability_logo.png';
import numberIcon from './res/number_logo.png';

// Import background images
import algebraBackground from './res/algebra_background.png';
import numbersBackground from './res/numbers_background.png';
import geometryBackground from './res/geometry_background.png';
import countingProbabilityBackground from './res/counting_and_probability_background.png';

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
  
  // Map categories to their corresponding icons
  const categoryIcons = {
    'algebra': algebraIcon,
    'geometry': geometryIcon,
    'counting_and_probability': countingProbabilityIcon,
    'numbers': numberIcon
  };

  // Map categories to their corresponding background images
  const categoryBackgrounds = {
    'algebra': algebraBackground,
    'geometry': geometryBackground,
    'counting_and_probability': countingProbabilityBackground,
    'numbers': numbersBackground
  };

  // Get icon for a category, with fallback
  const getIconForCategory = (category) => {
    return categoryIcons[category] || numberIcon; // Use number icon as default fallback
  };

  // Get background for a category, with fallback
  const getBackgroundForCategory = (category) => {
    return categoryBackgrounds[category] || numbersBackground; // Use numbers background as default fallback
  };

  // Fetch counts and knowledge points on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Use the new aggregated data endpoints
        const knowledgeData = await mathService.getAggregatedKnowledgeData();
        const problemsData = await mathService.getAggregatedMockProblemsData();
        
        // Extract category counts from the aggregated data
        const knowledgePointsCountsData = {};
        if (knowledgeData && knowledgeData.categoryCounts) {
          knowledgeData.categories.forEach(category => {
            knowledgePointsCountsData[category] = knowledgeData.categoryCounts[category] || 0;
          });
        }
        
        const problemsCountsData = {};
        if (problemsData && problemsData.categoryCounts) {
          problemsData.categories.forEach(category => {
            problemsCountsData[category] = problemsData.categoryCounts[category] || 0;
          });
        }
        
        setKnowledgePointsCount(knowledgePointsCountsData);
        setProblemsCount(problemsCountsData);
      } catch (error) {
        console.error('Failed to fetch knowledge data:', error);
        
        // Fallback to the original method if aggregated endpoints fail
        try {
          // Get all categories
          const knowledgePointsCategories = await mathService.getKnowledgeCategoryList();
          const knowledgePointsCountsData = {};
          
          // Get formula count for each category
          for (const category of knowledgePointsCategories) {
            const countData = await mathService.getFormulaCountByCategory(category);
            knowledgePointsCountsData[category] = countData.count || 0;
          }

          const problemsCategories = await mathService.getProblemCategoryList();
          const problemsCountsData = {};

          // Get formula count for each category
          for (const category of problemsCategories) {
            const countData = await mathService.getProblemCountByCategory(category);
            problemsCountsData[category] = countData.count || 0;
          }
          
          setKnowledgePointsCount(knowledgePointsCountsData);
          setProblemsCount(problemsCountsData);
        } catch (fallbackError) {
          console.error('Fallback data fetching also failed:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCardClick = (category) => {
    navigate(`/formulas/${category}`);
  };

  const goToMarkItDown = () => {
    navigate('/markitdown');
  };

  return (
    <>
      <RcResizeObserver
        key="knowledge-observer"
        onResize={(offset) => {
          // Responsive layout handling removed as it wasn't being used
        }}
      >
        <ProCard title="知识点统计" gutter={16} wrap style={{ marginBottom: 6 }}>
          {Object.keys(knowledgePointsCount).map(category => (
            <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 4, xl: 4, xxl: 4 }} style={{margin: '4px 4px 4px 4px'}} loading={loading}>
              <ExploreCard
                title={`${category.replace('_', ' ')}`}
                description="知识点"
                backgroundImage={getBackgroundForCategory(category)}
                chapters={knowledgePointsCount[category] || 0}
                items={knowledgePointsCount[category] || 0}
                progress={0}
                onClick={() => handleCardClick(category)}
              />
            </ProCard>
          ))}
        </ProCard>
      </RcResizeObserver>
      
      <RcResizeObserver
        key="problems-observer"
        onResize={(offset) => {
          // Responsive layout handling removed as it wasn't being used
        }}
      >
        <ProCard title="题目统计" gutter={16} wrap style={{ marginTop: 16 }}>
          {Object.keys(problemsCount).map(category => (
            <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} loading={loading}>
              <SummaryCard
                title={`${category.replace('_', ' ')} 题目`}
                description={`共有 ${problemsCount[category]} 个题目`}
                logo={getIconForCategory(category)}
                author="Math++"
                onClick={() => handleCardClick(category)}
              />
            </ProCard>
          ))}
        </ProCard>
      </RcResizeObserver>

      <RcResizeObserver
        key="tools-observer"
        onResize={(offset) => {
          // Responsive layout handling removed as it wasn't being used
        }}
      >
        <ProCard title="实用工具" gutter={16} wrap style={{ marginTop: 16 }}>
          <ProCard colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} style={{margin: '4px 4px 4px 4px'}}>
            <SummaryCard
              title="MarkItDown"
              description="将文件和办公文档转换为Markdown的Python工具"
              logo="https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg"
              author="microsoft"
              stars={48417}
              date="2024-11-14"
              githubUrl="https://github.com/microsoft/markitdown"
              onClick={goToMarkItDown}
            />
          </ProCard>
          
          <ProCard colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} style={{margin: '4px 4px 4px 4px'}}>
            <ExploreCard
              title="Data Structures and Algorithms"
              description="LeetCode's Interview Crash Course"
              backgroundImage="https://assets.leetcode.com/explore/cards/leetcodes-interview-crash-course-data-structures-and-algorithms/img-1663091244.png"
              chapters={13}
              items={149}
              progress={0}
              link="https://leetcode.com/explore/featured/card/leetcodes-interview-crash-course-data-structures-and-algorithms/"
            />
          </ProCard>
          
          <ProCard colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} style={{margin: '4px 4px 4px 4px'}}>
            <TargetCard
              title="LeetCode 75"
              subtitle="Ace Coding Interview with 75 Qs"
              backgroundColor="#3a4cb2"
              link="https://leetcode.com/studyplan/leetcode-75/"
            />
          </ProCard>

          <ProCard colSpan={{ xs: 24, sm: 12, md: 8, lg: 6 }} style={{margin: '4px 4px 4px 4px'}}>
            <SimpleCard
              title="Introduction to Pandas"
              subtitle="Learn Basic Pandas in 15 Qs"
              icon="https://pandas.pydata.org/static/img/pandas_mark.svg"
              backgroundColor="#0f4c5c"
              link="https://pandas.pydata.org/docs/getting_started/index.html"
            />
          </ProCard>
        </ProCard>
      </RcResizeObserver>
    </>
  );
};

export default LandingPage;
