import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Row, Col, Statistic, Table, Tag, Progress, Spin, Button, Space,
  Select, DatePicker, Typography, Tabs, Empty, Tooltip, Modal, message
} from 'antd';
import {
  ArrowLeftOutlined, BarChartOutlined, LineChartOutlined, PieChartOutlined,
  TeamOutlined, ClockCircleOutlined, TrophyOutlined, ExportOutlined,
  CheckCircleOutlined, CloseCircleOutlined, QuestionCircleOutlined,
  UserOutlined, CalendarOutlined, PercentageOutlined, BookOutlined
} from '@ant-design/icons';
import { Line, Bar, Pie, Radar } from '@ant-design/plots';
import * as examService from '../api/examService';
import { useI18n } from '../i18n';
import './ExamAnalytics.css';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

const ExamAnalytics = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  
  // State management
  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [selectedDateRange, setSelectedDateRange] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  
  useEffect(() => {
    fetchAnalytics();
  }, [examId, selectedDateRange, selectedStudent]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch exam details
      const examData = await examService.getExamById(examId, 'mock');
      setExam(examData);
      
      // Fetch analytics data
      const params = {
        exam_id: examId,
        exam_type: 'mock'
      };
      
      if (selectedDateRange) {
        params.start_date = selectedDateRange[0].format('YYYY-MM-DD');
        params.end_date = selectedDateRange[1].format('YYYY-MM-DD');
      }
      
      if (selectedStudent !== 'all') {
        params.user_id = selectedStudent;
      }
      
      const response = await fetch(`/api/exam-results/analytics?${new URLSearchParams(params)}`);
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      message.error(t('analytics.fetchError'));
    } finally {
      setLoading(false);
    }
  };

  const exportAnalytics = () => {
    // Create CSV data
    const csvData = [
      ['Exam Analytics Report'],
      ['Exam:', exam?.title],
      ['Date Range:', selectedDateRange ? `${selectedDateRange[0].format('YYYY-MM-DD')} to ${selectedDateRange[1].format('YYYY-MM-DD')}` : 'All Time'],
      [''],
      ['Metric', 'Value'],
      ['Total Attempts', analytics?.overview?.totalAttempts || 0],
      ['Average Score', `${analytics?.overview?.averageScore || 0}%`],
      ['Pass Rate', `${analytics?.overview?.passRate || 0}%`],
      ['Average Duration', `${analytics?.overview?.averageDuration || 0} minutes`],
      [''],
      ['Student Performance'],
      ['Student', 'Score', 'Time', 'Status', 'Date']
    ];
    
    analytics?.studentResults?.forEach(result => {
      csvData.push([
        result.student_name,
        `${result.score}%`,
        `${result.duration_minutes} min`,
        result.passed ? 'Passed' : 'Failed',
        new Date(result.submit_time).toLocaleDateString()
      ]);
    });
    
    // Convert to CSV string
    const csv = csvData.map(row => row.join(',')).join('\n');
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam_analytics_${examId}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    message.success(t('analytics.exportSuccess'));
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Empty description={t('analytics.noData')} />
      </div>
    );
  }

  // Chart configurations
  const scoreDistributionConfig = {
    data: analytics.scoreDistribution || [],
    xField: 'range',
    yField: 'count',
    label: {
      position: 'middle',
      style: {
        fill: '#FFFFFF',
        opacity: 0.8,
      },
    },
    xAxis: {
      label: {
        autoHide: true,
        autoRotate: false,
      },
    },
    meta: {
      range: { alias: t('analytics.scoreRange') },
      count: { alias: t('analytics.studentCount') },
    },
  };

  const timeDistributionConfig = {
    data: analytics.timeDistribution || [],
    xField: 'time',
    yField: 'count',
    smooth: true,
    label: {},
    point: {
      size: 5,
      shape: 'diamond',
    },
    meta: {
      time: { alias: t('analytics.timeSpent') },
      count: { alias: t('analytics.attempts') },
    },
  };

  const problemAnalysisConfig = {
    data: analytics.problemAnalysis || [],
    xField: 'problem_index',
    yField: 'success_rate',
    seriesField: 'type',
    isPercent: true,
    label: {
      position: 'middle',
      formatter: (datum) => `${(datum.success_rate * 100).toFixed(0)}%`,
    },
  };

  const knowledgePointsConfig = {
    data: analytics.knowledgePoints || [],
    xField: 'knowledge_point',
    yField: 'mastery_rate',
    meta: {
      mastery_rate: {
        alias: t('analytics.masteryRate'),
        formatter: (v) => `${(v * 100).toFixed(0)}%`,
      },
    },
    interactions: [{ type: 'active-region', enable: false }],
    label: {
      position: 'middle',
      formatter: (datum) => `${(datum.mastery_rate * 100).toFixed(0)}%`,
    },
  };

  return (
    <div className="exam-analytics">
      {/* Header */}
      <Card className="analytics-header" style={{ marginBottom: 24 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space>
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/exams')}
              >
                {t('common.back')}
              </Button>
              <Title level={4} style={{ margin: 0 }}>
                {t('analytics.title')}: {exam?.title}
              </Title>
            </Space>
          </Col>
          <Col>
            <Space>
              <RangePicker
                onChange={setSelectedDateRange}
                format="YYYY-MM-DD"
              />
              <Select
                value={selectedStudent}
                onChange={setSelectedStudent}
                style={{ width: 200 }}
                placeholder={t('analytics.selectStudent')}
              >
                <Option value="all">{t('analytics.allStudents')}</Option>
                {analytics.students?.map(student => (
                  <Option key={student.id} value={student.id}>
                    {student.name}
                  </Option>
                ))}
              </Select>
              <Button
                icon={<ExportOutlined />}
                onClick={exportAnalytics}
              >
                {t('analytics.export')}
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Overview Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title={t('analytics.totalAttempts')}
              value={analytics.overview?.totalAttempts || 0}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title={t('analytics.averageScore')}
              value={analytics.overview?.averageScore || 0}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title={t('analytics.passRate')}
              value={analytics.overview?.passRate || 0}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title={t('analytics.averageDuration')}
              value={analytics.overview?.averageDuration || 0}
              suffix={t('analytics.minutes')}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Detailed Analytics Tabs */}
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          {/* Score Distribution Tab */}
          <TabPane 
            tab={
              <span>
                <BarChartOutlined />
                {t('analytics.scoreDistribution')}
              </span>
            } 
            key="scores"
          >
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Title level={5}>{t('analytics.scoreDistributionChart')}</Title>
                <Bar {...scoreDistributionConfig} height={300} />
              </Col>
            </Row>
          </TabPane>

          {/* Time Analysis Tab */}
          <TabPane 
            tab={
              <span>
                <LineChartOutlined />
                {t('analytics.timeAnalysis')}
              </span>
            } 
            key="time"
          >
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Title level={5}>{t('analytics.timeDistributionChart')}</Title>
                <Line {...timeDistributionConfig} height={300} />
              </Col>
            </Row>
          </TabPane>

          {/* Problem Analysis Tab */}
          <TabPane 
            tab={
              <span>
                <PieChartOutlined />
                {t('analytics.problemAnalysis')}
              </span>
            } 
            key="problems"
          >
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Title level={5}>{t('analytics.problemSuccessRate')}</Title>
                <Bar {...problemAnalysisConfig} height={300} />
              </Col>
              <Col span={24}>
                <Table
                  dataSource={analytics.problemDetails || []}
                  columns={[
                    {
                      title: t('analytics.problemNumber'),
                      dataIndex: 'problem_index',
                      key: 'problem_index',
                      render: (text) => `#${text}`,
                    },
                    {
                      title: t('analytics.problemTitle'),
                      dataIndex: 'title',
                      key: 'title',
                    },
                    {
                      title: t('analytics.attemptCount'),
                      dataIndex: 'attempt_count',
                      key: 'attempt_count',
                    },
                    {
                      title: t('analytics.correctRate'),
                      dataIndex: 'correct_rate',
                      key: 'correct_rate',
                      render: (rate) => (
                        <Progress
                          percent={Math.round(rate * 100)}
                          size="small"
                          status={rate >= 0.7 ? 'success' : rate >= 0.4 ? 'normal' : 'exception'}
                        />
                      ),
                    },
                    {
                      title: t('analytics.avgTimeSpent'),
                      dataIndex: 'avg_time_minutes',
                      key: 'avg_time_minutes',
                      render: (time) => `${time.toFixed(1)} ${t('analytics.min')}`,
                    },
                  ]}
                  pagination={{ pageSize: 10 }}
                />
              </Col>
            </Row>
          </TabPane>

          {/* Knowledge Points Tab */}
          <TabPane 
            tab={
              <span>
                <BookOutlined />
                {t('analytics.knowledgePoints')}
              </span>
            } 
            key="knowledge"
          >
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Title level={5}>{t('analytics.knowledgePointMastery')}</Title>
                <Radar {...knowledgePointsConfig} height={400} />
              </Col>
            </Row>
          </TabPane>

          {/* Student Results Tab */}
          <TabPane 
            tab={
              <span>
                <UserOutlined />
                {t('analytics.studentResults')}
              </span>
            } 
            key="students"
          >
            <Table
              dataSource={analytics.studentResults || []}
              columns={[
                {
                  title: t('analytics.studentName'),
                  dataIndex: 'student_name',
                  key: 'student_name',
                },
                {
                  title: t('analytics.score'),
                  dataIndex: 'score',
                  key: 'score',
                  sorter: (a, b) => a.score - b.score,
                  render: (score) => (
                    <Tag color={score >= 80 ? 'green' : score >= 60 ? 'orange' : 'red'}>
                      {score}%
                    </Tag>
                  ),
                },
                {
                  title: t('analytics.status'),
                  dataIndex: 'passed',
                  key: 'passed',
                  filters: [
                    { text: t('analytics.passed'), value: true },
                    { text: t('analytics.failed'), value: false },
                  ],
                  onFilter: (value, record) => record.passed === value,
                  render: (passed) => (
                    <Tag color={passed ? 'success' : 'error'}>
                      {passed ? t('analytics.passed') : t('analytics.failed')}
                    </Tag>
                  ),
                },
                {
                  title: t('analytics.duration'),
                  dataIndex: 'duration_minutes',
                  key: 'duration_minutes',
                  sorter: (a, b) => a.duration_minutes - b.duration_minutes,
                  render: (duration) => `${duration} ${t('analytics.min')}`,
                },
                {
                  title: t('analytics.completedAt'),
                  dataIndex: 'submit_time',
                  key: 'submit_time',
                  sorter: (a, b) => new Date(a.submit_time) - new Date(b.submit_time),
                  render: (time) => new Date(time).toLocaleString(),
                },
                {
                  title: t('analytics.actions'),
                  key: 'actions',
                  render: (_, record) => (
                    <Button
                      type="link"
                      onClick={() => navigate(`/past-papers/result/${record.id}`)}
                    >
                      {t('analytics.viewDetails')}
                    </Button>
                  ),
                },
              ]}
              pagination={{ pageSize: 10 }}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default ExamAnalytics;