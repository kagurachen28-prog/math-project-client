import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, message } from 'antd';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

// 样例数据，当无法连接到API或公开模式时使用
const sampleCompetitions = [
  {
    abbreviation: "AMC",
    title_en: "American Mathematics Competitions",
    title_cn: "美国数学竞赛",
    description: {
      en: "# American Mathematics Competitions (AMC)\n\nThe American Mathematics Competitions (AMC) are a series of contests in secondary school mathematics organized by the Mathematical Association of America (MAA).",
      cn: "# 美国数学竞赛 (AMC)\n\n美国数学竞赛(AMC)是由美国数学协会(MAA)组织的中学数学系列竞赛。"
    }
  },
  {
    abbreviation: "IMO",
    title_en: "International Mathematical Olympiad",
    title_cn: "国际数学奥林匹克竞赛",
    description: {
      en: "# International Mathematical Olympiad (IMO)\n\nThe International Mathematical Olympiad (IMO) is the World Championship Mathematics Competition for High School students and is held annually in a different country.",
      cn: "# 国际数学奥林匹克竞赛 (IMO)\n\n国际数学奥林匹克竞赛(IMO)是针对高中生的世界数学锦标赛，每年在不同的国家举行。"
    }
  },
  {
    abbreviation: "IMC",
    title_en: "Intermediate Mathematical Challenge",
    title_cn: "中级数学挑战赛",
    description: {
      en: "# Intermediate Mathematical Challenge (IMC)\n\nThe Intermediate Mathematical Challenge (IMC) is a follow-on round to the UKMT Junior Mathematical Challenge.",
      cn: "# 中级数学挑战赛 (IMC)\n\n中级数学挑战赛(IMC)是UKMT初级数学挑战赛的后续轮次。"
    }
  }
];

const CompetitionInfoIndex = ({ publicMode = false }) => {
  const [count, setCount] = useState(0);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (publicMode) {
          // 公开模式下使用样例数据
          setCompetitions(sampleCompetitions);
          setCount(sampleCompetitions.length);
          setLoading(false);
          return;
        }

        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Not authenticated');
        }

        const config = {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        };

        // Get total count
        const countResponse = await axios.get('/api/competitions/count', config);
        setCount(countResponse.data.count);

        // Get competition list
        const listResponse = await axios.get('/api/competitions/list', config);
        setCompetitions(listResponse.data);
      } catch (error) {
        // 如果API调用失败，使用样例数据
        setCompetitions(sampleCompetitions);
        setCount(sampleCompetitions.length);
        console.error('API error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [publicMode]);

  const navigate = useNavigate();

  const handleCardClick = (competition) => {
    navigate(`/competitions/${competition.abbreviation}`, { state: { competition } });
  };

  if (loading) {
    return <div>Loading competitions...</div>;
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>数学竞赛介绍 ({count})</Title>
      <Row gutter={[16, 16]}>
        {competitions.map((comp) => (
          <Col xs={24} sm={12} md={8} lg={6} key={comp.abbreviation}>
            <Card 
              hoverable
              onClick={() => handleCardClick(comp)}
              title={comp.title_en}
            >
              <Text strong>{comp.title_cn}</Text>
              <br />
              <Text type="secondary">{comp.abbreviation}</Text>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default CompetitionInfoIndex;
