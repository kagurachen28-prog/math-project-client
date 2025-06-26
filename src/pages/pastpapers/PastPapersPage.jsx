import React, { useState, useEffect, useRef } from 'react';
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
  const competitionsLoadedRef = useRef(false);
  const rawCompetitionsRef = useRef([]);
  
  // 获取竞赛列表 - 优化：只在组件挂载时获取一次，避免频繁重复请求
  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        // 传递 'all' 来获取所有语言的数据
        const competitionsData = await mathService.getCompetitionList('all');
        rawCompetitionsRef.current = competitionsData;
        competitionsLoadedRef.current = true;
        
        // 处理返回的数据，确保有name字段
        const processedData = competitionsData.map(comp => {
          const name = locale === 'zh' 
            ? (comp.title_zh || comp.name_zh || comp.name || comp.abbreviation) 
            : (comp.title_en || comp.name_en || comp.name || comp.abbreviation);
          return {
            ...comp,
            name: name || comp.abbreviation || `Competition ${comp.id}`
          };
        });
        setCompetitions(processedData);
      } catch (error) {
        console.error('Failed to fetch competitions:', error);
        message.error('获取竞赛列表失败');
      }
    };
    
    // 只在第一次加载时获取数据
    if (!competitionsLoadedRef.current) {
      fetchCompetitions();
    } else {
      // 如果已有原始数据，只更新显示名称而不重新请求
      const processedData = rawCompetitionsRef.current.map(comp => {
        const name = locale === 'zh' 
          ? (comp.title_zh || comp.name_zh || comp.name || comp.abbreviation) 
          : (comp.title_en || comp.name_en || comp.name || comp.abbreviation);
        return {
          ...comp,
          name: name || `Competition ${comp.id}`
        };
      });
      setCompetitions(processedData);
    }
  }, [locale]);
  
  // 从URL获取竞赛ID
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const competitionId = params.get('competitionId');
    if (competitionId) {
      setSelectedCompetition(parseInt(competitionId));
    }
  }, [location.search]);

  // 加载所有可用年份 - 优化：延迟加载，只在用户需要时获取
  useEffect(() => {
    const fetchYears = async () => {
      try {
        setLoading(true);
        // 使用正确的 API 端点
        const response = await fetch('/api/past-papers/papers/list', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        console.log('Raw past papers data:', data);
        
        const papersData = Array.isArray(data) ? data : (data.papers || []);
        setPapers(papersData);
        
        // 从试卷数据中提取年份
        const uniqueYears = [...new Set(papersData.map(paper => paper.year))].sort((a, b) => b - a);
        setYears(uniqueYears);
        
        if (uniqueYears.length > 0) {
          setSelectedYear(uniqueYears[0]);
        }
      } catch (error) {
        console.error('Failed to fetch paper years:', error);
        message.error('获取试卷年份失败');
      } finally {
        setLoading(false);
      }
    };
    
    // 使用 Intersection Observer 实现懒加载
    // 或延迟一定时间后加载，避免阻塞初始渲染
    const timeoutId = setTimeout(() => {
      fetchYears();
    }, 500); // 延迟500ms加载试卷数据
    
    return () => clearTimeout(timeoutId);
  }, []);

  // 在客户端过滤试卷数据
  const [allPapers, setAllPapers] = useState([]);
  const [filteredPapers, setFilteredPapers] = useState([]);
  
  useEffect(() => {
    // 保存所有试卷数据的副本
    setAllPapers(papers);
    setFilteredPapers(papers);
  }, [papers]);
  
  useEffect(() => {
    // 根据选择的年份和竞赛过滤试卷
    let filtered = allPapers;
    
    if (selectedYear) {
      filtered = filtered.filter(paper => paper.year === selectedYear);
    }
    
    if (selectedCompetition) {
      filtered = filtered.filter(paper => paper.competition_id === selectedCompetition);
    }
    
    console.log('Filtered papers:', filtered);
    setFilteredPapers(filtered);
  }, [selectedYear, selectedCompetition, allPapers]);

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
      dataIndex: 'competition_name', // Try using competition_name first
      render: (competitionName, record) => {
        // If competition_name is provided directly, use it
        if (competitionName) {
          return competitionName;
        }
        
        // Otherwise fall back to looking up by ID
        if (!competitions || competitions.length === 0) {
          return locale === 'zh' ? '加载中...' : 'Loading...';
        }
        
        const competition = competitions.find(c => c.id === record.competition_id);
        
        if (competition) {
          return competition.name || competition.abbreviation || `Competition ${competition.id}`;
        }
        
        // If no competition found, check if it's a known competition ID
        const knownCompetitions = {
          1: 'AMC 8',
          2: 'AMC 10',
          3: 'AMC 12',
          4: 'AIME',
          5: 'USAMO'
        };
        
        return knownCompetitions[record.competition_id] || (locale === 'zh' ? '未分类' : 'Uncategorized');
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
          dataSource={filteredPapers}
          rowKey="paper_id"
          loading={loading}
          pagination={false}
        />
      </Space>
    </Card>
  );
};

export default PastPapersPage;