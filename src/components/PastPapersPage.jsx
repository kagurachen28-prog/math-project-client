import React, { useState, useEffect } from 'react';
import { Table, Card, Select, Button, Divider, Space, message, Typography, Row, Col } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { getPaperYears, getPapersList, getCompetitionList } from '../api/mathService';
import { useI18n } from '../i18n';

const { Title, Text } = Typography;
const { Option } = Select;

const PastPapersPage = () => {
  const { locale } = useI18n();
  const [loading, setLoading] = useState(false);
  const [years, setYears] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [papers, setPapers] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  
  // 获取竞赛列表
  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        const competitionsData = await getCompetitionList();
        setCompetitions(competitionsData);
      } catch (error) {
        console.error('Failed to fetch competitions:', error);
        message.error('获取竞赛列表失败');
      }
    };
    
    fetchCompetitions();
  }, []);
  
  // 从URL获取竞赛ID
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const competitionId = params.get('competitionId');
    if (competitionId) {
      setSelectedCompetition(parseInt(competitionId));
    }
  }, [location.search]);

  // 加载所有可用年份
  useEffect(() => {
    const fetchYears = async () => {
      try {
        setLoading(true);
        const yearsData = await getPaperYears();
        setYears(yearsData);
        if (yearsData.length > 0) {
          setSelectedYear(yearsData[0]);
        }
      } catch (error) {
        console.error('Failed to fetch paper years:', error);
        message.error('获取试卷年份失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchYears();
  }, []);

  // 当选择的年份或竞赛改变时加载对应的试卷
  useEffect(() => {
    const fetchPapers = async () => {
      try {
        setLoading(true);
        const papersData = await getPapersList(selectedYear, selectedCompetition);
        setPapers(papersData);
      } catch (error) {
        console.error('Failed to fetch papers:', error);
        message.error('获取试卷列表失败');
      } finally {
        setLoading(false);
      }
    };
    
    if (selectedYear || selectedCompetition) {
      fetchPapers();
    }
  }, [selectedYear, selectedCompetition]);

  // 开始做题
  const startPaper = (paperId) => {
    navigate(`/past-papers/exam/${paperId}`);
  };

  // 查看历史记录
  const viewHistory = () => {
    navigate('/past-papers/history');
  };

  // 表格列定义
  const columns = [
    {
      title: '试卷名称',
      dataIndex: locale === 'zh' ? 'title_cn' : 'title_en',
      key: 'title',
    },
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
    },
    {
      title: '竞赛',
      key: 'competition',
      render: (_, record) => {
        const competition = competitions.find(c => c.id === record.competition_id);
        return competition ? competition.name : '未分类';
      },
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty) => difficulty ? `${difficulty.toFixed(1)}/5.0` : '未知',
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration ? `${duration}分钟` : '不限时',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="primary" onClick={() => startPaper(record.paper_id)}>
          开始做题
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>历年试卷</Title>
          <Button type="default" onClick={viewHistory}>
            做题历史
          </Button>
        </div>
        
        <Divider />
        
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col>
            <Space>
              <Text>选择年份:</Text>
              <Select
                style={{ width: 120 }}
                value={selectedYear}
                onChange={setSelectedYear}
                loading={loading}
                allowClear
                placeholder="全部年份"
              >
                {years.map(year => (
                  <Option key={year} value={year}>{year}</Option>
                ))}
              </Select>
            </Space>
          </Col>
          <Col>
            <Space>
              <Text>选择竞赛:</Text>
              <Select
                style={{ width: 160 }}
                value={selectedCompetition}
                onChange={setSelectedCompetition}
                loading={loading}
                allowClear
                placeholder="全部竞赛"
              >
                {competitions.map(comp => (
                  <Option key={comp.id} value={comp.id}>{comp.name}</Option>
                ))}
              </Select>
            </Space>
          </Col>
        </Row>
        
        <Table
          columns={columns}
          dataSource={papers}
          rowKey="paper_id"
          loading={loading}
          pagination={false}
        />
      </Space>
    </Card>
  );
};

export default PastPapersPage;