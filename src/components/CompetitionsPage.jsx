import React, { useState, useEffect } from 'react';
import { Tabs, Typography, message, Spin } from 'antd';
import { ProCard } from '@ant-design/pro-components';
import { getCompetitionCount, getCompetitionList } from '../api/mathService';
import CompetitionInfo from './CompetitionInfo';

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
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Spin size="large" />
        <Title level={4} style={{ marginTop: 16 }}>加载竞赛信息中...</Title>
      </div>
    );
  }

  if (competitions.length === 0) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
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
    <div style={{ padding: 24 }}>
      {Object.entries(groupedCompetitions).map(([country, comps]) => (
        <ProCard
          key={country}
          title={country}
          ghost
          collapsible
          headerBordered
          style={{ marginBottom: 16 }}
        >
          <div style={{ display: 'flex' }}>
            <Tabs
              tabPosition="left"
              onChange={handleCompetitionSelect}
              activeKey={selectedCompetition?.abbreviation}
              items={comps.map((comp) => ({
                key: comp.abbreviation,
                label: (
                  <div style={{ 
                    padding: '8px 0',
                    textAlign: 'left',
                    width: '200px'  // 设置固定宽度
                  }}>
                    <div style={{ 
                      fontWeight: 'bold',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word'
                    }}>{comp.abbreviation}</div>
                    <div style={{ 
                      fontSize: '12px',
                      color: 'rgba(0, 0, 0, 0.45)',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word'
                    }}>{comp.title_cn}</div>
                  </div>
                ),
                children: selectedCompetition && selectedCompetition.abbreviation === comp.abbreviation && (
                  <div style={{ padding: '0 16px', flex: 1 }}>
                    <CompetitionInfo competition={selectedCompetition} />
                  </div>
                )
              }))}
              style={{ 
                flex: 1,
                '.ant-tabs-nav': { 
                  width: '200px',
                  backgroundColor: '#fafafa',
                  borderRight: '1px solid #f0f0f0',
                }
              }}
            />
          </div>
        </ProCard>
      ))}
    </div>
  );
};

export default Competitions;
