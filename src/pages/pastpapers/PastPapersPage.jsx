import React, { useState, useEffect } from 'react';
import { Card, Typography, Timeline, Tag, Button, Input, Space, Table, Select, DatePicker, Badge, message, Spin, Divider, Row, Col } from 'antd';
import { SearchOutlined, HistoryOutlined, FileTextOutlined, ClockCircleOutlined, CalendarOutlined, GlobalOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import * as mathService from '../../api/mathService';
import { useI18n } from '../../i18n';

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
        const competitionsData = await mathService.getCompetitionList();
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
        const yearsData = await mathService.getPaperYears();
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
        const papersData = await mathService.getPapersList(selectedYear, selectedCompetition);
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
      title: locale === 'zh' ? '试卷名称' : 'Paper Name',
      dataIndex: locale === 'zh' ? 'description_cn' : 'description_en',
      key: 'title',
    },
    {
      title: locale === 'zh' ? '年份' : 'Year',
      dataIndex: 'year',
      key: 'year',
    },
    {
      title: locale === 'zh' ? '竞赛' : 'Competition',
      key: 'competition',
      render: (_, record) => {
        const competition = competitions.find(c => c.id === record.competition_id);
        return competition ? competition.name : (locale === 'zh' ? '未分类' : 'Uncategorized');
      },
    },
    {
      title: locale === 'zh' ? '难度' : 'Difficulty',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty) => difficulty ? `${difficulty.toFixed(1)}/5.0` : (locale === 'zh' ? '未知' : 'Unknown'),
    },
    {
      title: locale === 'zh' ? '时长' : 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration ? `${duration}${locale === 'zh' ? '分钟' : ' min'}` : (locale === 'zh' ? '不限时' : 'No limit'),
    },
    {
      title: locale === 'zh' ? '操作' : 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="primary" onClick={() => startPaper(record.paper_id)}>
          {locale === 'zh' ? '开始做题' : 'Start'}
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>{locale === 'zh' ? '历年试卷' : 'Past Papers'}</Title>
          <Button type="default" onClick={viewHistory}>
            {locale === 'zh' ? '做题历史' : 'History'}
          </Button>
        </div>
        
        <Divider />
        
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col>
            <Space>
              <Text>{locale === 'zh' ? '选择年份:' : 'Select Year:'}</Text>
              <Select
                style={{ width: 120 }}
                value={selectedYear}
                onChange={setSelectedYear}
                loading={loading}
                allowClear
                placeholder={locale === 'zh' ? '全部年份' : 'All Years'}
              >
                {years.map(year => (
                  <Option key={year} value={year}>{year}</Option>
                ))}
              </Select>
            </Space>
          </Col>
          <Col>
            <Space>
              <Text>{locale === 'zh' ? '选择竞赛:' : 'Select Competition:'}</Text>
              <Select
                style={{ width: 160 }}
                value={selectedCompetition}
                onChange={setSelectedCompetition}
                loading={loading}
                allowClear
                placeholder={locale === 'zh' ? '全部竞赛' : 'All Competitions'}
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