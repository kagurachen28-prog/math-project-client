import { ProCard } from '@ant-design/pro-components';
import React, {useState} from 'react';
import RcResizeObserver from 'rc-resize-observer';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as mathService from '../api/mathService';
import ExploreCard from '../components/cards/ExploreCard';
import { Row, Col, Card, Statistic, Table, Tag, Button, Space, List, Progress, Typography, Tabs, Timeline, Badge, Spin } from 'antd';
import {
  FileTextOutlined, TrophyOutlined, CheckCircleOutlined, FireOutlined,
  ClockCircleOutlined, PlayCircleOutlined, HistoryOutlined, TeamOutlined,
  SyncOutlined, PlusOutlined, EditOutlined, BarChartOutlined, EyeOutlined,
  UserOutlined, RobotOutlined, BookOutlined, QuestionCircleOutlined,
  LineChartOutlined, ReadOutlined
} from '@ant-design/icons';
import { useI18n } from '../i18n';
import { Line } from '@ant-design/plots';

// Import subject icons
import algebraIcon from '../res/algebra_logo.png';
import geometryIcon from '../res/geometry_logo.png';
import countingProbabilityIcon from '../res/counting_and_probability_logo.png';
import numberIcon from '../res/number_logo.png';

// Import background images
import algebraBackground from '../res/algebra_background.png';
import numbersBackground from '../res/numbers_background.png';
import geometryBackground from '../res/geometry_background.png';
import countingProbabilityBackground from '../res/counting_and_probability_background.png';

const { Title, Text } = Typography;

const SummaryPage = () => {
  const [knowledgePointsCount, setKnowledgePointsCount] = useState({});
  const [problemsCount, setProblemsCount] = useState({});
  const [loading, setLoading] = useState(false);
  const [userProgressLoading, setUserProgressLoading] = useState(false);
  const [userProgress, setUserProgress] = useState({
    summary: {
      total_problems_attempted: 0,
      problems_solved_correctly: 0,
      total_problem_attempts: 0,
      knowledge_points_started: 0,
      knowledge_points_completed: 0,
      total_knowledge_time_minutes: 0,
      total_exams_attempted: 0,
      exams_completed: 0,
      average_exam_score: 0
    },
    recentProblems: [],
    knowledgeProgress: [],
    recentExams: [],
    dailyActivity: []
  });
  const [dashboardData, setDashboardData] = useState({
    overview: {
      totalExamsTaken: 0,
      averageScore: 0,
      passRate: 0,
      studyStreak: 0,
      totalExamsCreated: 0,
      totalStudents: 0,
      classAverageScore: 0,
      activeExams: 0
    },
    myExams: [],
    recentResults: []
  });
  const navigate = useNavigate();
  const { t } = useI18n();
  const [userRole, setUserRole] = useState('student');
  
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

  // Fetch user progress data
  const fetchUserProgress = async () => {
    try {
      setUserProgressLoading(true);
      const authToken = localStorage.getItem('authToken');
      const userId = localStorage.getItem('user_id');
      
      if (!userId || !authToken) {
        if (process.env.NODE_ENV !== 'test') {
          console.error('No user ID or auth token found');
        }
        return;
      }

      const response = await fetch(`/api/user-progress/summary/${userId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserProgress(data);
      } else {
        console.error('Failed to fetch user progress:', response.status);
      }
    } catch (error) {
      console.error('Error fetching user progress:', error);
    } finally {
      setUserProgressLoading(false);
    }
  };

  // Fetch counts and knowledge points on component mount
  useEffect(() => {
    // Check user role
    const roles = JSON.parse(localStorage.getItem('user_roles') || '[]');
    if (roles.includes('teacher') || roles.includes('admin')) {
      setUserRole('teacher');
    }
    
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Use the new aggregated data endpoints
        const knowledgeData = await mathService.getAggregatedKnowledgeData();
        const problemsData = await mathService.getAggregatedMockProblemsData();
        
        // Fetch dashboard data
        try {
          const authToken = localStorage.getItem('authToken');
          const response = await fetch('/api/exam-dashboard', {
            headers: {
              'Authorization': authToken ? `Bearer ${authToken}` : '',
              'Content-Type': 'application/json'
            }
          });
          const dashData = await response.json();
          setDashboardData(prevData => ({
            ...prevData,
            ...dashData,
            overview: {
              ...prevData.overview,
              ...(dashData.overview || {})
            }
          }));
        } catch (err) {
          console.error('Error fetching dashboard data:', err);
        }
        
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
    fetchUserProgress();
  }, []);

  const handleCardClick = (category) => {
    navigate(`/formulas/${category}`);
  };

  const handleProblemCardClick = (category) => {
    navigate(`/problems/${category}`);
  };

  // Prepare daily activity chart data
  const dailyActivityConfig = {
    data: userProgress.dailyActivity.map(item => ({
      date: item.date,
      value: item.problem_count,
      type: t('summary.problemsAttempted') || 'Problems Attempted'
    })).concat(
      userProgress.dailyActivity.map(item => ({
        date: item.date,
        value: item.correct_count,
        type: t('summary.correctAnswers') || 'Correct Answers'
      }))
    ),
    xField: 'date',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
  };

  const tabItems = [
    {
      key: 'overview',
      label: t('summary.overview') || "Overview",
      children: (
        <>
          {/* Overall Progress Statistics */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }} justify="space-between" align="top">
            <Col xs={24} sm={12} md={12} lg={6} xl={6}>
              <Card style={{ width: '100%', height: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Statistic
                  title={t('summary.problemsSolved') || "Problems Solved"}
                  value={userProgress.summary.problems_solved_correctly}
                  suffix={`/ ${userProgress.summary.total_problems}`}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#3f8600' }}
                />
                <Progress
                  percent={userProgress.summary.total_problems > 0 
                    ? Math.round((userProgress.summary.problems_solved_correctly / userProgress.summary.total_problems) * 100)
                    : 0}
                  status="active"
                  style={{ marginTop: 'auto' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={12} lg={6} xl={6}>
              <Card style={{ width: '100%', height: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Statistic
                  title={t('summary.knowledgePointsLearned') || "Knowledge Points Learned"}
                  value={userProgress.summary.knowledge_points_completed}
                  suffix={`/ ${userProgress.summary.total_knowledge_points}`}
                  prefix={<BookOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
                <Progress
                  percent={userProgress.summary.total_knowledge_points > 0 
                    ? Math.round((userProgress.summary.knowledge_points_completed / userProgress.summary.total_knowledge_points) * 100)
                    : 0}
                  status="active"
                  style={{ marginTop: 'auto' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={12} lg={6} xl={6}>
              <Card style={{ width: '100%', height: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Statistic
                  title={t('summary.examsTaken') || "Exams Taken"}
                  value={userProgress.summary.exams_completed}
                  suffix={`/ ${userProgress.summary.total_exams_attempted}`}
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#cf1322' }}
                />
                <Progress
                  percent={userProgress.summary.total_exams_attempted > 0 
                    ? Math.round((userProgress.summary.exams_completed / userProgress.summary.total_exams_attempted) * 100)
                    : 0}
                  status="active"
                  style={{ marginTop: 'auto' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={12} lg={6} xl={6}>
              <Card style={{ width: '100%', height: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Statistic
                  title={t('summary.totalStudyTime') || "Total Study Time"}
                  value={Math.round((userProgress.summary.total_knowledge_time_minutes || 0) / 60)}
                  suffix={t('summary.hours') || "hours"}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Daily Activity Chart */}
          {userProgress.dailyActivity.length > 0 && (
            <Card 
              title={t('summary.dailyActivity') || "Daily Activity (Last 30 Days)"} 
              style={{ marginBottom: 24 }}
              extra={<LineChartOutlined />}
            >
              <Line {...dailyActivityConfig} height={200} />
            </Card>
          )}

          {/* Practice Problems Statistics */}
          <RcResizeObserver
            key="problems-observer"
            onResize={(offset) => {
              // Responsive layout handling removed as it wasn't being used
            }}
          >
            <ProCard title={t('menu.problems') || "Practice Problems"} gutter={16} wrap style={{ marginBottom: 24 }}>
              {Object.keys(problemsCount).map(category => (
                <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 6, xl: 6, xxl: 6 }} style={{margin: '4px 4px 4px 4px'}} loading={loading}>
                  <Card
                    hoverable
                    onClick={() => handleProblemCardClick(category)}
                    style={{ textAlign: 'center' }}
                  >
                    <QuestionCircleOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
                    <Title level={4}>{category.replace(/_/g, ' ')}</Title>
                    <Text type="secondary">{problemsCount[category] || 0} {t('summary.problems') || "problems"}</Text>
                  </Card>
                </ProCard>
              ))}
            </ProCard>
          </RcResizeObserver>

          {/* Knowledge Points Statistics */}
          <RcResizeObserver
            key="knowledge-observer"
            onResize={(offset) => {
              // Responsive layout handling removed as it wasn't being used
            }}
          >
            <ProCard title={t('menu.formulas') || "Knowledge Points"} gutter={16} wrap style={{ marginBottom: 24 }}>
              {Object.keys(knowledgePointsCount).map(category => (
                <ProCard key={category} colSpan={{ xs: 24, sm: 12, md: 8, lg: 6, xl: 6, xxl: 6 }} style={{margin: '4px 4px 4px 4px'}} loading={loading}>
                  <ExploreCard
                    title={`${category.replace(/_/g, ' ')}`}
                    description={t('summary.knowledgePoints') || "knowledge points"}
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
        </>
      )
    },
    {
      key: 'problems',
      label: t('summary.recentProblems') || "Recent Problems",
      children: (
        <Spin spinning={userProgressLoading}>
          <Card>
            <List
              dataSource={userProgress.recentProblems}
              renderItem={problem => (
                <List.Item
                  actions={[
                    <Tag color={problem.is_correct ? 'success' : 'error'}>
                      {problem.is_correct ? t('summary.correct') : t('summary.incorrect')}
                    </Tag>,
                    <Text type="secondary">
                      {problem.time_spent_seconds && `${Math.round(problem.time_spent_seconds / 60)}m`}
                    </Text>
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        <Text>{problem.content?.question || t('summary.problemQuestion')}</Text>
                        {problem.metadata?.competition && (
                          <Tag color="blue">{problem.metadata.competition}</Tag>
                        )}
                      </Space>
                    }
                    description={new Date(problem.attempted_at).toLocaleString()}
                  />
                </List.Item>
              )}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Spin>
      )
    },
    {
      key: 'knowledge',
      label: t('summary.knowledgeProgress') || "Knowledge Progress",
      children: (
        <Spin spinning={userProgressLoading}>
          <Card>
            <Table
              dataSource={userProgress.knowledgeProgress}
              columns={[
                {
                  title: t('summary.topic') || "Topic",
                  dataIndex: 'title',
                  key: 'title',
                  render: (text, record) => (
                    <Space direction="vertical" size="small">
                      <Text strong>{text}</Text>
                      <Text type="secondary">{record.category_key} / {record.subcategory_key}</Text>
                    </Space>
                  ),
                },
                {
                  title: t('summary.status') || "Status",
                  dataIndex: 'status',
                  key: 'status',
                  render: (status) => {
                    const statusConfig = {
                      'not_started': { color: 'default', text: t('summary.notStarted') || 'Not Started' },
                      'learning': { color: 'processing', text: t('summary.learning') || 'Learning' },
                      'completed': { color: 'success', text: t('summary.completed') || 'Completed' }
                    };
                    return <Tag color={statusConfig[status]?.color}>{statusConfig[status]?.text}</Tag>;
                  }
                },
                {
                  title: t('summary.progress') || "Progress",
                  dataIndex: 'progress_percentage',
                  key: 'progress',
                  render: (progress) => <Progress percent={progress} size="small" />
                },
                {
                  title: t('summary.timeSpent') || "Time Spent",
                  dataIndex: 'time_spent_minutes',
                  key: 'time_spent',
                  render: (minutes) => `${Math.round(minutes / 60)}h ${minutes % 60}m`
                },
                {
                  title: t('summary.lastAccessed') || "Last Accessed",
                  dataIndex: 'last_accessed',
                  key: 'last_accessed',
                  render: (date) => new Date(date).toLocaleDateString()
                }
              ]}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Spin>
      )
    },
    {
      key: 'exams',
      label: t('dashboard.myExams') || "My Exams",
      children: (
          <Card
            title={t('dashboard.availableExams') || "Available Exams"}
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<RobotOutlined />}
                  onClick={() => navigate('/exams/generator')}
                >
                  {t('exams.aiGenerator') || "AI Generator"}
                </Button>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/exams')}
                >
                  {t('dashboard.browseExams') || "Browse All"}
                </Button>
              </Space>
            }
          >
            <Table
              dataSource={dashboardData.myExams || []}
              columns={[
                {
                  title: t('dashboard.examTitle') || "Exam Title",
                  dataIndex: 'title',
                  key: 'title',
                  render: (text, record) => (
                    <Space>
                      {text}
                      {record.is_new && <Badge status="processing" text={t('dashboard.new') || "New"} />}
                    </Space>
                  ),
                },
                {
                  title: t('dashboard.competition') || "Competition",
                  dataIndex: 'competition_name',
                  key: 'competition_name',
                  render: (text) => <Tag color="blue">{text}</Tag>,
                },
                {
                  title: t('dashboard.duration') || "Duration",
                  dataIndex: 'duration_minutes',
                  key: 'duration_minutes',
                  render: (minutes) => `${minutes} ${t('dashboard.minutes') || "min"}`,
                },
                {
                  title: t('dashboard.actions') || "Actions",
                  key: 'actions',
                  render: (_, record) => (
                    <Space>
                      <Button
                        type="primary"
                        size="small"
                        icon={<PlayCircleOutlined />}
                        onClick={() => navigate(`/exams/${record.type}/${record.id}`)}
                      >
                        {t('dashboard.takeExam') || "Take Exam"}
                      </Button>
                      {record.attempt_count > 0 && (
                        <Button
                          size="small"
                          icon={<HistoryOutlined />}
                          onClick={() => navigate(`/past-papers/history?exam_id=${record.id}`)}
                        >
                          {t('dashboard.viewHistory') || "History"}
                        </Button>
                      )}
                    </Space>
                  ),
                },
              ]}
              pagination={{ pageSize: 10 }}
            />
          </Card>
      )
    },
    {
      key: 'results',
      label: t('dashboard.recentResults') || "Recent Results",
      children: (
          <Card>
            <Timeline mode="left">
              {(userProgress.recentExams || []).map((result, index) => (
                <Timeline.Item
                  key={result.id}
                  color={result.percentage >= 60 ? 'green' : 'red'}
                  label={new Date(result.started_at).toLocaleDateString()}
                >
                  <Card size="small">
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Title level={5}>{result.exam_id}</Title>
                      <Space>
                        <Tag color={result.percentage >= 60 ? 'success' : 'error'}>
                          {Math.round(result.percentage || 0)}% - {result.percentage >= 60 ? (t('dashboard.passed') || "Passed") : (t('dashboard.failed') || "Failed")}
                        </Tag>
                        <Tag icon={<ClockCircleOutlined />}>
                          {result.time_spent_minutes} {t('dashboard.minutes') || "min"}
                        </Tag>
                        {!result.completed && <Tag color="warning">{t('summary.incomplete') || "Incomplete"}</Tag>}
                      </Space>
                    </Space>
                  </Card>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>{t('summary.title') || "Learning Summary"}</Title>
      <Tabs 
        defaultActiveKey="overview" 
        style={{ marginBottom: 24 }}
        items={tabItems}
      />
    </div>
  );
};

export default SummaryPage;