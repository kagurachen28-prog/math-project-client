import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getCompetitionCount, getCompetitionList } from '../api/mathService';

const { Title, Text } = Typography;

const CompetitionInfoIndex = () => {
  const [count, setCount] = useState(0);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get total count using service
        const count = await getCompetitionCount();
        setCount(count);

        // Get competition list using service
        const competitions = await getCompetitionList();
        setCompetitions(competitions);
      } catch (error) {
        if (error.response?.status === 401) {
          message.error('Please login to view competitions');
        } else {
          message.error('Failed to load competition data');
        }
        console.error('API error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const navigate = useNavigate();

  const handleCardClick = (competition) => {
    navigate(`/competitions/${competition.abbreviation}`, { state: { competition } });
  };

  if (loading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Title level={2}>Loading competitions...</Title>
      </div>
    );
  }

  if (competitions.length === 0) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Title level={2}>No competitions available</Title>
        <Text type="secondary">Please check back later</Text>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>Competitions ({count})</Title>
      <Row gutter={[16, 16]}>
        {competitions.map((comp) => (
          <Col xs={24} sm={12} md={8} lg={6} key={comp.abbreviation}>
            <Card 
              hoverable
              onClick={() => handleCardClick(comp)}
              title={comp.abbreviation}
              style={{
                //backgroundImage: `linear-gradient(137deg, #e5f4ff 0%, #efe7ff 100%)`,
                backgroundImage: `linear-gradient(137deg, #F0F7FF 0%, #EDE2FF 100%)`,
              }}
            >
              <Text strong>{comp.title_cn}</Text>
              <br />
              <Text type="secondary">{comp.title_en}</Text>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default CompetitionInfoIndex;
