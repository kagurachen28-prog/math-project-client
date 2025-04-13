import React, { useState, useEffect } from 'react';
import { Tabs, Typography, message, Spin } from 'antd';
import { getCompetitionCount, getCompetitionList } from '../api/mathService';
import CompetitionInfo from './CompetitionInfo';
import './CompetitionsPage.css';

const { Title, Text } = Typography;

const Competitions = () => {
  const [count, setCount] = useState(0);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompetition, setSelectedCompetition] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const count = await getCompetitionCount();
        setCount(count);
        const competitions = await getCompetitionList();
        setCompetitions(competitions);
        // Set the first competition as default selected if available
        if (competitions.length > 0) {
          setSelectedCompetition(competitions[0]);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          message.error('请登录后查看竞赛信息');
        } else {
          message.error('加载竞赛数据失败');
        }
        console.error('API error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const groupByCountry = (competitions) => {
    return competitions.reduce((groups, comp) => {
      const country = comp.country || '其他';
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
        <Title level={4}>加载竞赛信息中...</Title>
      </div>
    );
  }

  if (competitions.length === 0) {
    return (
      <div className="competitions-empty">
        <Title level={2}>暂无竞赛信息</Title>
        <Text type="secondary">请稍后再试</Text>
      </div>
    );
  }

  const groupedCompetitions = groupByCountry(competitions);

  const handleCompetitionSelect = (abbreviation) => {
    const competition = competitions.find(comp => comp.abbreviation === abbreviation);
    setSelectedCompetition(competition);
  };

  return (
    <div className="competitions-container">
      <Tabs
        type="card"
        tabPosition="top"
        className="country-tabs"
      >
        {Object.entries(groupedCompetitions).map(([country, comps]) => (
          <Tabs.TabPane
            key={country}
            tab={<span className="country-tab">{country}</span>}
          >
            <div className="competition-content">
              <Tabs
                tabPosition="left"
                onChange={handleCompetitionSelect}
                activeKey={selectedCompetition?.abbreviation}
                items={comps.map((comp) => ({
                  key: comp.abbreviation,
                  label: (
                    <div className="competition-tab-label">
                      <div className="competition-abbr">{comp.abbreviation}</div>
                      <div className="competition-title">{comp.title_cn}</div>
                    </div>
                  ),
                  children: selectedCompetition && selectedCompetition.abbreviation === comp.abbreviation && (
                    <div className="competition-detail">
                      <CompetitionInfo competition={selectedCompetition} />
                    </div>
                  )
                }))}
              />
            </div>
          </Tabs.TabPane>
        ))}
      </Tabs>
    </div>
  );
};

export default Competitions;
