import React, { useState, useEffect } from 'react';
import { Card, Empty, Typography, Tabs, Avatar, Spin, message } from 'antd';
import { TrophyOutlined, GlobalOutlined } from '@ant-design/icons';
import CompetitionInfo from './CompetitionInfo';
import * as mathService from '../../api/mathService';
import './CompetitionsPage.css';
import { useI18n } from '../../i18n';

const { Title, Text, Paragraph } = Typography;

const Competitions = () => {
  const [count, setCount] = useState(0);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const { locale, t } = useI18n();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const count = await mathService.getCompetitionCount();
        setCount(count);
        const competitions = await mathService.getCompetitionList(locale);
        setCompetitions(competitions);
        
        // 如果有竞赛数据
        if (competitions.length > 0) {
          // 获取第一个国家和该国家的第一个竞赛
          const groupedByCountry = groupByCountry(competitions);
          const firstCountry = Object.keys(groupedByCountry)[0];
          const firstCompetition = groupedByCountry[firstCountry][0];
          
          // 设置初始选中的国家和竞赛
          setSelectedCountry(firstCountry);
          setSelectedCompetition(firstCompetition);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          message.error(locale === 'zh' ? '请登录后查看竞赛信息' : 'Please log in to view competition information');
        } else {
          message.error(locale === 'zh' ? '加载竞赛数据失败' : 'Failed to load competition data');
        }
        console.error('API error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [locale]);

  const groupByCountry = (competitions) => {
    return competitions.reduce((groups, comp) => {
      const country = comp.country || (locale === 'zh' ? '其他' : 'Other');
      if (!groups[country]) {
        groups[country] = [];
      }
      groups[country].push(comp);
      return groups;
    }, {});
  };

  if (loading) {
    return (
      <div className="competitions-loading">
        <Spin size="large" />
        <Title level={4}>{locale === 'zh' ? '加载竞赛信息中...' : 'Loading competitions...'}</Title>
      </div>
    );
  }

  if (competitions.length === 0) {
    return (
      <div className="competitions-empty">
        <Empty 
          description={locale === 'zh' ? '暂无竞赛信息' : 'No competitions available'}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
        <Text type="secondary">{locale === 'zh' ? '请稍后再试' : 'Please try again later'}</Text>
      </div>
    );
  }

  const groupedCompetitions = groupByCountry(competitions);

  // 当用户选择竞赛时
  const handleCompetitionSelect = (abbreviation) => {
    const competition = competitions.find(comp => comp.abbreviation === abbreviation);
    setSelectedCompetition(competition);
  };

  // 当用户切换国家标签时
  const handleCountryChange = (countryKey) => {
    setSelectedCountry(countryKey);
    
    // 自动选择该国家的第一个竞赛
    if (groupedCompetitions[countryKey] && groupedCompetitions[countryKey].length > 0) {
      const firstCompetition = groupedCompetitions[countryKey][0];
      setSelectedCompetition(firstCompetition);
    }
  };

  return (
    <div className="competitions-container">
      <Card className="competitions-header-card">
        <div className="competitions-header">
          <div className="competitions-title">
            <TrophyOutlined className="competitions-title-icon" />
            <Title level={2}>{locale === 'zh' ? '数学竞赛' : 'Math Competitions'}</Title>
          </div>
          <Text type="secondary">
            {locale === 'zh' 
              ? `共${count}个数学竞赛，分类浏览不同国家地区举办的专业数学竞赛`
              : `Total of ${count} math competitions, browse by countries and regions`}
          </Text>
        </div>
      </Card>
      
      <div className="competitions-content">
        <Tabs
          type="card"
          tabPosition="top"
          className="country-tabs"
          activeKey={selectedCountry}
          onChange={handleCountryChange}
          items={Object.entries(groupedCompetitions).map(([country, comps]) => ({
            key: country,
            label: (
              <span className="country-tab">
                <GlobalOutlined style={{ marginRight: 8 }} />
                {country}
              </span>
            ),
            children: (
              <div className="competition-content">
                <Tabs
                  tabPosition="left"
                  activeKey={selectedCompetition?.abbreviation}
                  onChange={handleCompetitionSelect}
                  items={comps.map((comp) => ({
                    key: comp.abbreviation,
                    label: (
                      <div className="competition-tab-label">
                        <Avatar 
                          className="competition-avatar"
                          style={{ 
                            backgroundColor: generateAvatarColor(comp.abbreviation),
                            color: '#fff'
                          }}
                        >
                          {comp.abbreviation.substring(0, 2)}
                        </Avatar>
                        <div className="competition-tab-info">
                          <div className="competition-abbr">{comp.abbreviation}</div>
                          <div className="competition-title">
                            {locale === 'zh' 
                              ? (comp.details?.zh?.title || comp.abbreviation)
                              : (comp.details?.en?.title || comp.abbreviation)
                            }
                          </div>
                        </div>
                      </div>
                    ),
                    children: selectedCompetition && selectedCompetition.abbreviation === comp.abbreviation && (
                      <div className="competition-detail">
                        <Title level={2} className="competition-full-title">
                          {locale === 'zh' 
                            ? (selectedCompetition.details?.zh?.title || selectedCompetition.abbreviation)
                            : (selectedCompetition.details?.en?.title || selectedCompetition.abbreviation)
                          }
                        </Title>
                        <CompetitionInfo competition={selectedCompetition} />
                      </div>
                    )
                  }))}
                />
              </div>
            )
          }))}
        />
      </div>
    </div>
  );
};

// Generate consistent color based on competition abbreviation
const generateAvatarColor = (abbreviation) => {
  const colors = ['#1890ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96', '#f5222d', '#fa8c16', '#13c2c2'];
  let hash = 0;
  for (let i = 0; i < abbreviation.length; i++) {
    hash = abbreviation.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export default Competitions;
