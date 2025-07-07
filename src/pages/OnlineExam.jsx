// OnlineExamSystem.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Layout, 
  Button, 
  Radio, 
  Progress, 
  Modal, 
  Card, 
  FloatButton,
  Grid,
  message,
  Typography,
  Space,
  Flex,
  theme,
  Badge,
  Drawer,
  Statistic,
  Divider,
  Alert,
  Tabs,
  Spin,
  Tag
} from 'antd';
import { useProgressTracking } from '../hooks/useProgressTracking';
import { 
  ClockCircleOutlined, 
  UnorderedListOutlined,
  LeftOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  ExclamationCircleOutlined,
  MenuOutlined,
  InfoCircleOutlined,
  LockOutlined,
  UserOutlined,
  ShareAltOutlined,
  PrinterOutlined
} from '@ant-design/icons';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { renderProblemContent } from '../components/ProblemRenderer';
import { useI18n } from '../i18n';
import { useTheme } from '../context/ThemeContext';
import { getExamById, hasExamPermission, shareExam } from '../api/examService';
import ExamPermissionModal from '../components/ExamPermissionModal';
import PrintExamModal from '../components/PrintExamModal';

const { useBreakpoint } = Grid;
const { Header, Content, Sider } = Layout;
const { Title, Paragraph, Text } = Typography;
const { useToken } = theme;

const OnlineExamSystem = () => {
  const { locale, t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { examType, examId } = useParams();
  const { recordExamAttempt } = useProgressTracking();
  
  // Call the hook unconditionally
  const themeContext = useTheme();
  // Then use the result conditionally
  const currentTheme = typeof process !== 'undefined' && process.env.NODE_ENV === 'test'
    ? { colorPrimary: '#1890ff' }
    : themeContext.currentTheme;
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(75 * 60); // 75 minutes in seconds
  const [visibleMobileNav, setVisibleMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const [confirmExitVisible, setConfirmExitVisible] = useState(false);
  const [examData, setExamData] = useState(null);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [examPermissions, setExamPermissions] = useState({
    canView: false,
    canEdit: false,
    canShare: false,
    isOwner: false
  });
  const [availableUsers, setAvailableUsers] = useState([]);
  const [printModalVisible, setPrintModalVisible] = useState(false);
  
  const screens = useBreakpoint();
  const { token } = useToken();
  
  // Safely access theme properties with fallbacks for tests
  const safeTheme = {
    colorPrimary: currentTheme?.colorPrimary || token?.colorPrimary || '#1890ff',
  };

  // Load exam data
  useEffect(() => {
    const fetchExam = async () => {
      setLoading(true);
      try {
        // Convert from URL format (ai-generated) to API format (ai_generated)
        const apiExamType = examType?.replace('-', '_');
        
        console.log(`Fetching exam with ID: ${examId}, type: ${apiExamType}`);
        
        // Fetch exam details using new unified API
        const exam = await getExamById(examId, apiExamType);
        console.log("Exam data received:", exam);
        setExamData(exam);
        
        // Set duration from exam data
        if (exam.duration_minutes) {
          setTimeLeft(exam.duration_minutes * 60);
        }
        
        // Check permissions for the exam
        const permissions = {
          canView: await hasExamPermission(exam, 'view'),
          canEdit: await hasExamPermission(exam, 'edit'),
          canShare: await hasExamPermission(exam, 'share'),
          isOwner: exam.user_id === localStorage.getItem('user_id')
        };
        
        setExamPermissions(permissions);
        
        // Process exam questions
        if (exam.problems && Array.isArray(exam.problems) && exam.problems.length > 0) {
          console.log(`Processing ${exam.problems.length} problems from exam data`);
          
          const renderedQuestions = await Promise.all(exam.problems.map(async (p, index) => {
            try {
              console.log(`Rendering problem ${index + 1}/${exam.problems.length}`, p);
              const rendered = await renderProblemContent(p);
              const { 
                question = p.question || 'Question content unavailable', 
                options = p.options || {} 
              } = rendered || {};
              
              return {
                ...p,
                question,
                options,
                // Make sure correctAnswer is available for scoring
                correctAnswer: p.answer || p.correctAnswer || ''
              };
            } catch (renderError) {
              console.error(`Error rendering problem ${index + 1}:`, renderError);
              return {
                ...p,
                question: p.question || 'Question content unavailable',
                options: p.options || {},
                correctAnswer: p.answer || p.correctAnswer || ''
              };
            }
          }));
          
          console.log("Rendered questions:", renderedQuestions);
          setQuestions(renderedQuestions);
          setAnswers(Array(renderedQuestions.length).fill(null));
        } else {
          // If no problems are found, try to fetch them separately
          console.warn('No problems found in exam data, trying to fetch problems separately...');
          
          try {
            // Try to fetch problems directly if not included in the exam data
            const response = await fetch(`/api/exams/${apiExamType}/${examId}/problems`);
            
            if (!response.ok) {
              throw new Error(`Failed to fetch problems: ${response.status} ${response.statusText}`);
            }
            
            const problemsData = await response.json();
            
            if (Array.isArray(problemsData) && problemsData.length > 0) {
              console.log(`Successfully fetched ${problemsData.length} problems separately`);
              
              const renderedQuestions = await Promise.all(problemsData.map(async (p, index) => {
                try {
                  const rendered = await renderProblemContent(p);
                  const { 
                    question = p.question || 'Question content unavailable', 
                    options = p.options || {} 
                  } = rendered || {};
                  
                  return {
                    ...p,
                    question,
                    options,
                    correctAnswer: p.answer || p.correctAnswer || ''
                  };
                } catch (renderError) {
                  console.error(`Error rendering problem ${index + 1}:`, renderError);
                  return {
                    ...p,
                    question: p.question || 'Question content unavailable',
                    options: p.options || {},
                    correctAnswer: p.answer || p.correctAnswer || ''
                  };
                }
              }));
              
              setQuestions(renderedQuestions);
              setAnswers(Array(renderedQuestions.length).fill(null));
            } else {
              console.error('No problems found in the separate API call');
              throw new Error('No problems found for this exam');
            }
          } catch (problemFetchError) {
            console.error('Error fetching problems separately:', problemFetchError);
            message.error(locale === 'zh' ? '获取考试题目失败' : 'Failed to load exam questions');
            // Set empty questions array to avoid infinite loading
            setQuestions([]);
          }
        }
        
        // Fetch available users for sharing if user has share permission
        if (permissions.canShare || permissions.isOwner) {
          try {
            const response = await fetch('/api/users');
            const users = await response.json();
            setAvailableUsers(users);
          } catch (error) {
            console.error('Error fetching available users:', error);
          }
        }
      } catch (error) {
        console.error('Error fetching exam:', error);
        message.error(locale === 'zh' ? '获取考试数据失败' : 'Failed to load exam data');
        // Set empty questions array to avoid infinite loading
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };
    
    if (examId && examType) {
      fetchExam();
    }
  }, [examId, examType, locale]);

  // Define handleSubmit and handleAutoSubmit earlier in the component, before they're used
  const handleSubmit = async () => {
    try {
      Modal.destroyAll(); // Clean up any existing modals
      
      // 计算得分和正确率
      const results = questions.map((q, index) => {
        const userAnswer = answers[index];
        const correctAnswer = q.correctAnswer || '';
        const isCorrect = userAnswer === correctAnswer;
        return {
          userAnswer,
          correctAnswer,
          isCorrect
        };
      });
      
      const correctCount = results.filter(r => r.isCorrect).length;
      const score = correctCount * 5;
      
      // 处理题目信息，确保包含解析
      const processedQuestions = questions.map((q, index) => {
        const result = results[index];
        return {
          ...q,
          userAnswer: result.userAnswer,
          correctAnswer: result.correctAnswer,
          isCorrect: result.isCorrect
        };
      });
      
      // 创建考试结果对象
      const examResult = {
        timestamp: new Date().toISOString(),
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        score: score,
        examId: examId,
        examType: examType,
        examTitle: examData?.title || 'Exam',
        categories: [
          { name: '代数', total: 10, correct: Math.round(correctCount * 0.4) }, // 模拟分类数据
          { name: '几何', total: 8, correct: Math.round(correctCount * 0.32) },
          { name: '数论', total: 7, correct: Math.round(correctCount * 0.28) }
        ],
        difficulties: [
          { level: '简单', total: 10, correct: Math.round(correctCount * 0.4) }, // 模拟难度数据
          { level: '中等', total: 10, correct: Math.round(correctCount * 0.4) },
          { level: '困难', total: 5, correct: Math.round(correctCount * 0.2) }
        ],
        questions: processedQuestions
      };
      
      // 保存到localStorage
      try {
        localStorage.setItem('exam_results', JSON.stringify(examResult));
      } catch (e) {
        console.error('Error saving exam results to localStorage:', e);
      }
      
      // Record exam attempt in database
      try {
        const timeSpentMinutes = Math.round((75 * 60 - timeLeft) / 60);
        await recordExamAttempt({
          examId: examId,
          examType: examType,
          score: score,
          totalScore: questions.length * 5,
          percentage: (score / (questions.length * 5)) * 100,
          timeSpentMinutes: timeSpentMinutes,
          completed: true,
          completedAt: new Date().toISOString(),
          answers: answers
        });
      } catch (error) {
        console.error('Failed to record exam attempt:', error);
      }
      
      // 跳转到结果页面
      navigate(`/examresult?score=${score}`);
    } catch (error) {
      console.error('Error during submission:', error);
      
      // 发生错误时，仍然尝试跳转到结果页面
      const correctCount = answers.filter((a, i) => 
        a === (questions[i]?.correctAnswer || '')).length;
      const score = correctCount * 5;
      navigate(`/examresult?score=${score}`);
    }
  };

  // Wrap handleAutoSubmit in useCallback to prevent it from changing on every render
  const handleAutoSubmit = useCallback(() => {
    // 计算得分和正确率
    const results = questions.map((q, index) => {
      const userAnswer = answers[index];
      const correctAnswer = q.correctAnswer || '';
      const isCorrect = userAnswer === correctAnswer;
      return {
        userAnswer,
        correctAnswer,
        isCorrect
      };
    });
    
    const correctCount = results.filter(r => r.isCorrect).length;
    const score = correctCount * 5;
    
    // 处理题目信息，确保包含解析
    const processedQuestions = questions.map((q, index) => {
      const result = results[index];
      return {
        ...q,
        userAnswer: result.userAnswer,
        correctAnswer: result.correctAnswer,
        isCorrect: result.isCorrect
      };
    });
    
    // 创建考试结果对象
    const examResult = {
      timestamp: new Date().toISOString(),
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      score: score,
      examId: examId,
      examType: examType,
      examTitle: examData?.title || 'Exam',
      categories: [
        { name: '代数', total: 10, correct: Math.round(correctCount * 0.4) }, // 模拟分类数据
        { name: '几何', total: 8, correct: Math.round(correctCount * 0.32) },
        { name: '数论', total: 7, correct: Math.round(correctCount * 0.28) }
      ],
      difficulties: [
        { level: '简单', total: 10, correct: Math.round(correctCount * 0.4) }, // 模拟难度数据
        { level: '中等', total: 10, correct: Math.round(correctCount * 0.4) },
        { level: '困难', total: 5, correct: Math.round(correctCount * 0.2) }
      ],
      questions: processedQuestions
    };
    
    // 保存到localStorage
    try {
      localStorage.setItem('exam_results', JSON.stringify(examResult));
    } catch (e) {
      console.error('Error saving exam results to localStorage:', e);
    }
    
    Modal.info({
      title: t('exam.autoSubmit.title'),
      content: t('exam.autoSubmit.content'),
      onOk: () => {
        navigate(`/examresult?score=${score}`);
      },
    });
  }, [t, answers, questions, examId, examType, examData, navigate]);

  // Toggle fullscreen mode - with safety check for test environment
  const toggleFullscreen = () => {
    // Check if we're in a test environment or if document API is undefined
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    
    if (!isTestEnv && !document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
          message.success(locale === 'zh' ? '已进入全屏模式' : 'Entered fullscreen mode');
        })
        .catch(err => message.error((locale === 'zh' ? '无法进入全屏模式: ' : 'Failed to enter fullscreen mode: ') + err.message));
    } else if (!isTestEnv && document.fullscreenElement) {
      if (timeLeft > 0 && examStarted) {
        setConfirmExitVisible(true);
      } else {
        exitFullscreen();
      }
    } else {
      // In test environment, just update the state
      setIsFullscreen(!isFullscreen);
      if (!isFullscreen) {
        message.success(locale === 'zh' ? '已进入全屏模式' : 'Entered fullscreen mode');
      }
    }
  };

  const exitFullscreen = () => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    
    if (!isTestEnv && document.fullscreenElement) {
      document.exitFullscreen()
        .then(() => {
          setIsFullscreen(false);
          message.success(locale === 'zh' ? '已退出全屏模式' : 'Exited fullscreen mode');
        })
        .catch(err => message.error((locale === 'zh' ? '无法退出全屏模式: ' : 'Failed to exit fullscreen mode: ') + err.message));
    } else {
      // In test environment, just update the state
      setIsFullscreen(false);
      message.success(locale === 'zh' ? '已退出全屏模式' : 'Exited fullscreen mode');
    }
  };

  useEffect(() => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return; // Skip in test environment
    
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleStartExam = () => {
    setExamStarted(true);
    // Skip fullscreen in test environment
    if (typeof process === 'undefined' || process.env.NODE_ENV !== 'test') {
      try {
        document.documentElement.requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(err => console.error('Unable to enter fullscreen mode: ' + err.message));
      } catch (error) {
        console.error('Fullscreen API error:', error);
      }
    } else {
      setIsFullscreen(true);
    }
  };

  // Timer control - runs only when not loading and questions are loaded
  useEffect(() => {
    // Skip timer in test environment
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return;
    
    const timer = setInterval(() => {
      if (!loading && questions.length > 0 && examStarted) {
        setTimeLeft(prev => {
          if(prev <= 1) handleAutoSubmit();
          return Math.max(0, prev - 1);
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, questions, examStarted, handleAutoSubmit]);

  // Auto-save mechanism - runs only when not loading and questions are loaded
  useEffect(() => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return; // Skip in test environment
    
    if (!loading && questions.length > 0) {
      const saveData = {
        timestamp: new Date().getTime(),
        answers,
        remainingTime: timeLeft,
        examId,
        examType
      };
      try {
        localStorage.setItem('exam_autosave', JSON.stringify(saveData));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    }
  }, [answers, timeLeft, loading, questions, examId, examType]);

  // Navigation prevention function
  const preventNavigation = useCallback((e) => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return; // Skip in test environment
    
    if (examStarted && timeLeft > 0) {
      e.preventDefault();
      e.returnValue = '';
      setConfirmExitVisible(true);
    }
  }, [examStarted, timeLeft]);

  // Global navigation blocker - prevents accidental exam exit
  useEffect(() => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return; // Skip in test environment
    
    const handleBeforeUnload = (e) => {
      if (examStarted && timeLeft > 0) {
        e.preventDefault();
        e.returnValue = '考试尚未提交，确定离开吗？';
        return '考试尚未提交，确定离开吗？';
      }
    };

    if (examStarted) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      window.addEventListener('popstate', preventNavigation);
    }

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', preventNavigation);
    };
  }, [examStarted, timeLeft, preventNavigation]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours > 0 ? hours + ':' : ''}${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle permission modal actions
  const handleOpenShareModal = () => {
    setPermissionModalVisible(true);
  };
  
  const handlePermissionChanged = () => {
    // Refresh exam data to update permissions
    const fetchExamPermissions = async () => {
      try {
        const apiExamType = examType?.replace('-', '_');
        
        // Get updated exam data
        const exam = await getExamById(examId, apiExamType, { forceRefresh: true });
        
        // Check permissions again
        const permissions = {
          canView: await hasExamPermission(exam, 'view'),
          canEdit: await hasExamPermission(exam, 'edit'),
          canShare: await hasExamPermission(exam, 'share'),
          isOwner: exam.user_id === localStorage.getItem('user_id')
        };
        
        setExamPermissions(permissions);
        setExamData(exam);
      } catch (error) {
        console.error('Error updating exam permissions:', error);
      }
    };
    
    fetchExamPermissions();
  };

  // Render loading state
  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
        <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
          <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>{t('exam.title')}</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Spin size="large" />
            <Paragraph style={{ marginTop: 16 }}>{t('exam.loading')}</Paragraph>
          </Flex>
        </Layout>
      </Layout>
    );
  }

  // Render permission denied state
  if (!examPermissions.canView) {
    return (
      <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
        <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
          <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>{t('exam.title')}</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Alert
              message={t('exam.permissionDenied')}
              description={t('exam.permissionDeniedDesc')}
              type="error"
              showIcon
              style={{ maxWidth: 500 }}
            />
            <Button 
              type="primary" 
              onClick={() => navigate('/exams')} 
              style={{ marginTop: 20 }}
            >
              {t('exam.backToExams')}
            </Button>
          </Flex>
        </Layout>
      </Layout>
    );
  }

  // Render exam landing page (before starting)
  if (!examStarted) {
    return (
      <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
        <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
          <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Flex align="center" gap={16}>
              <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>{t('exam.title')}</Title>
            </Flex>
            <Space>
              <Button type="default" onClick={() => navigate('/exams')}>
                {t('exam.backToExams')}
              </Button>
              <Button 
                icon={<PrinterOutlined />} 
                onClick={() => setPrintModalVisible(true)}
              >
                {locale === 'zh' ? '打印试卷' : 'Print Exam'}
              </Button>
              {(examPermissions.canShare || examPermissions.isOwner) && (
                <Button 
                  icon={<ShareAltOutlined />} 
                  onClick={handleOpenShareModal}
                >
                  {t('exam.share')}
                </Button>
              )}
            </Space>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Card style={{ width: '100%', maxWidth: 600, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              <Flex vertical align="center">
                <Title level={2}>{examData?.title || t('exam.description')}</Title>
                
                <Space size="small" style={{ marginBottom: 16 }}>
                  {examData?.competition_name && (
                    <Tag color="blue">{examData.competition_name}</Tag>
                  )}
                  {examData?.year && (
                    <Tag color="cyan">{examData.year}</Tag>
                  )}
                  {examData?.is_public !== undefined && (
                    <Tag color={examData.is_public ? "green" : "orange"} icon={examData.is_public ? null : <LockOutlined />}>
                      {examData.is_public ? t('exam.public') : t('exam.private')}
                    </Tag>
                  )}
                </Space>
                
                {examData?.description && (
                  <Paragraph style={{ textAlign: 'center', marginBottom: 16 }}>
                    {examData.description}
                  </Paragraph>
                )}
                
                <Flex gap={24} style={{ marginBottom: 16 }}>
                  <Statistic 
                    title={t('exam.questions')} 
                    value={questions.length} 
                    suffix={t('exam.questionsUnit')}
                  />
                  <Statistic 
                    title={t('exam.duration')} 
                    value={examData?.duration_minutes || 75} 
                    suffix={t('exam.minutesUnit')}
                  />
                </Flex>
                
                <Divider />
                
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Alert 
                    type="info" 
                    message={t('exam.instructions.fullscreen')}
                    description={t('exam.instructions.fullscreenDesc')}
                    showIcon
                  />
                  <Flex vertical gap={12}>
                    <Flex align="center" gap={8}>
                      <Badge count={1} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>{t('exam.instructions.totalQuestions')}</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={2} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>{t('exam.instructions.scoring')}</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={3} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>{t('exam.instructions.timeLimit')}</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={4} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>{t('exam.instructions.autoSubmit')}</Text>
                    </Flex>
                  </Flex>
                </Space>
                <Divider />
                <Button 
                  type="primary" 
                  size="large"
                  onClick={handleStartExam}
                  style={{ minWidth: 160 }}
                >
                  {t('exam.start')}
                </Button>
              </Flex>
            </Card>
          </Flex>
        </Layout>
        
        {/* Permission Modal */}
        {examData && (
          <ExamPermissionModal
            visible={permissionModalVisible}
            exam={{
              ...examData,
              type: examType?.replace('-', '_')
            }}
            onClose={() => setPermissionModalVisible(false)}
            onPermissionChanged={handlePermissionChanged}
            availableUsers={availableUsers}
          />
        )}
        
        {/* Print Modal */}
        <PrintExamModal
          visible={printModalVisible}
          onClose={() => setPrintModalVisible(false)}
          examData={examData}
          questions={questions}
        />
      </Layout>
    );
  }

  if (questions.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
        <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
          <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>{t('exam.title')}</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Paragraph>{t('exam.loadError')}</Paragraph>
            <Button type="primary" onClick={() => window.location.reload()}>
              {t('exam.reload')}
            </Button>
          </Flex>
        </Layout>
      </Layout>
    );
  }

  const handleAnswerChange = (e) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = e.target.value;
    setAnswers(newAnswers);
  };

  const handleNavigation = (direction) => {
    if (direction === 'next' && currentIndex === questions.length - 1) {
      Modal.confirm({
        title: t('exam.confirmSubmit.title'),
        icon: <ExclamationCircleOutlined />,
        content: t('exam.confirmSubmit.content'),
        okText: t('exam.confirmSubmit.ok'),
        cancelText: t('exam.confirmSubmit.cancel'),
        onOk: handleSubmit,
      });
      return;
    }

    const newIndex = direction === 'prev' 
      ? Math.max(0, currentIndex - 1)
      : Math.min(questions.length - 1, currentIndex + 1);
    setCurrentIndex(newIndex);
  };

  const renderQuestionNav = () => (
    <div className="question-navigation">
      <Flex vertical gap={16}>
        <Flex justify="space-between" align="center">
          <Text strong>{t('exam.navigation')}</Text>
          <Text type="secondary">
            {t('exam.completed', { 
              answered: answers.filter(Boolean).length,
              total: questions.length 
            })}
          </Text>
        </Flex>
        
        <div className="question-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(5, 1fr)', 
          gap: 8 
        }}>
          {answers.map((answer, index) => {
            // 使用当前主题的颜色
            const primaryColor = safeTheme.colorPrimary;
            
            // 创建颜色的半透明版本
            const getAlphaColor = (color, alpha) => {
              // 将十六进制转换为RGB
              const hex = color.replace('#', '');
              const r = parseInt(hex.substring(0, 2), 16);
              const g = parseInt(hex.substring(2, 4), 16);
              const b = parseInt(hex.substring(4, 6), 16);
              return `rgba(${r}, ${g}, ${b}, ${alpha})`;
            };

            return (
              <Button
                key={index}
                type={currentIndex === index ? "primary" : answer ? "default" : "dashed"}
                shape="circle"
                onClick={() => setCurrentIndex(index)}
                style={{ 
                  width: 40, 
                  height: 40,
                  backgroundColor: currentIndex === index 
                    ? primaryColor 
                    : answer !== null 
                      ? getAlphaColor(primaryColor, 0.1)
                      : 'white',
                  borderColor: answer !== null && currentIndex !== index 
                    ? primaryColor 
                    : answer === null 
                      ? token.colorBorderSecondary
                      : primaryColor,
                  color: currentIndex === index 
                    ? 'white' 
                    : answer !== null 
                      ? primaryColor
                      : token.colorTextSecondary,
                }}
              >
                {index + 1}
              </Button>
            );
          })}
        </div>

        <Divider style={{ margin: '12px 0' }} />
        
        <div className="exam-progress">
          <Progress
            percent={(answers.filter(Boolean).length / questions.length) * 100}
            format={() => `${answers.filter(Boolean).length}/${questions.length}`}
            status="active"
            strokeColor={safeTheme.colorPrimary} // 使用当前主题的主色
          />
        </div>

        <Button 
          type="primary" 
          danger 
          onClick={() => {
            Modal.confirm({
              title: t('exam.confirmSubmit.title'),
              icon: <ExclamationCircleOutlined />,
              content: t('exam.confirmSubmit.content'),
              okText: t('exam.confirmSubmit.ok'),
              cancelText: t('exam.confirmSubmit.cancel'),
              onOk: handleSubmit,
            });
          }}
          style={{ marginTop: 12 }}
        >
          {t('exam.submit')}
        </Button>
      </Flex>
    </div>
  );

  // Calculate percentage of questions answered
  const answeredPercentage = (answers.filter(Boolean).length / questions.length) * 100;

  // 修改选项中徽章的样式，确保使用主题颜色
  const renderOptions = (options) => {
    // 处理数组选项
    if (Array.isArray(options)) {
      return options.map((opt, index) => (
        <Radio.Button 
          key={opt?.value || opt} 
          value={opt?.value || opt}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '16px 20px',
            margin: '8px 0',
            borderRadius: 8,
            transition: 'all 0.3s',
            borderColor: answers[currentIndex] === (opt?.value || opt) 
              ? safeTheme.colorPrimary 
              : token.colorBorderSecondary,
            boxShadow: answers[currentIndex] === (opt?.value || opt)
              ? `0 0 0 2px ${getAlphaColor(safeTheme.colorPrimary, 0.2)}`
              : 'none',
          }}
        >
          <Flex align="center" gap={12}>
            <Badge 
              count={String.fromCharCode(65 + index)} 
              style={{ 
                backgroundColor: answers[currentIndex] === (opt?.value || opt) 
                  ? safeTheme.colorPrimary 
                  : token.colorTextSecondary,
                marginRight: 8,
              }}
            />
            <span 
              dangerouslySetInnerHTML={{ __html: opt?.label || opt }} 
              style={{
                verticalAlign: 'middle',
                lineHeight: '1.5',
                display: 'inline-block'
              }}
            />
          </Flex>
        </Radio.Button>
      ));
    }
    // 处理对象选项
    else if (options && typeof options === 'object') {
      return Object.entries(options).map(([key, value], index) => (
        <Radio.Button 
          key={key} 
          value={key}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '16px 20px',
            margin: '8px 0',
            borderRadius: 8,
            transition: 'all 0.3s',
            borderColor: answers[currentIndex] === key 
              ? safeTheme.colorPrimary 
              : token.colorBorderSecondary,
            boxShadow: answers[currentIndex] === key
              ? `0 0 0 2px ${getAlphaColor(safeTheme.colorPrimary, 0.2)}`
              : 'none',
          }}
        >
          <Flex align="center" gap={12}>
            <Badge 
              count={String.fromCharCode(65 + index)} 
              style={{ 
                backgroundColor: answers[currentIndex] === key 
                  ? safeTheme.colorPrimary 
                  : token.colorTextSecondary,
                marginRight: 8,
              }}
            />
            <span 
              dangerouslySetInnerHTML={{ __html: value }}
              style={{
                verticalAlign: 'middle',
                lineHeight: '1.5',
                display: 'inline-block'
              }}
            />
          </Flex>
        </Radio.Button>
      ));
    }
    // 默认返回空数组
    return [];
  };

  // 创建颜色的半透明版本的辅助函数
  const getAlphaColor = (color, alpha) => {
    // 将十六进制转换为RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const isChineseText = (text) => {
    if (!text) return false;
    return /^[\s]*[\u4e00-\u9fff]/.test(text);
  };

  const renderSolution = (question) => {
    const { solution, solutionZh, solutionEn } = question;
    
    if (!solution && !solutionZh && !solutionEn) {
      return <Typography.Text type="secondary">暂无解析 / No solution available</Typography.Text>;
    }
    
    const hasBilingualSolution = solutionZh && solutionEn;
    
    if (hasBilingualSolution) {
      return (
        <Tabs
          defaultActiveKey="zh"
          items={[
            {
              key: 'zh',
              label: '中文解析',
              children: (
                <div 
                  className="problem-solution"
                  dangerouslySetInnerHTML={{ __html: solutionZh }} 
                />
              ),
            },
            {
              key: 'en',
              label: 'English Solution',
              children: (
                <div 
                  className="problem-solution"
                  dangerouslySetInnerHTML={{ __html: solutionEn }} 
                />
              ),
            },
          ]}
        />
      );
    }
    
    return <div dangerouslySetInnerHTML={{ __html: solution }} />;
  };

  return (
    <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <Header style={{ 
        background: token.colorBgContainer, 
        padding: '0 24px', 
        boxShadow: token.boxShadow,
        position: 'sticky',
        top: 0,
        zIndex: 1000,
      }}>
        <Flex justify="space-between" align="center" style={{ height: '100%' }}>
          <Flex align="center" gap={16}>
            {!screens.md && (
              <Button 
                icon={<MenuOutlined />} 
                onClick={() => setVisibleMobileNav(true)}
                type="text"
              />
            )}
            <Text strong style={{ fontSize: 16 }}>{examData?.title}</Text>
          </Flex>
          <Flex align="center" gap={16}>
            <Button 
              type="text" 
              icon={<InfoCircleOutlined />}
              onClick={() => setShowInfoDrawer(true)}
            />
            <div className="exam-timer">
              <Flex align="center" gap={8}>
                <ClockCircleOutlined style={{ color: timeLeft < 300 ? token.colorError : undefined }} />
                <Text strong style={{ 
                  color: timeLeft < 300 ? token.colorError : undefined,
                  fontFamily: 'monospace',
                  fontSize: 16
                }}>
                  {formatTime(timeLeft)}
                </Text>
              </Flex>
            </div>
          </Flex>
        </Flex>
      </Header>

      <Layout>
        {screens.md && (
          <Sider 
            width={300} 
            style={{ 
              background: token.colorBgContainer, 
              padding: 24, 
              boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
              height: 'calc(100vh - 64px)',
              position: 'sticky',
              top: 64,
              overflowY: 'auto'
            }}
          >
            {renderQuestionNav()}
          </Sider>
        )}

        <Content style={{ padding: 24 }}>
          <Flex justify="center">
            <div style={{ width: '100%', maxWidth: 800 }}>
              <Card
                title={
                  <Flex justify="space-between" align="center">
                    <span>{t('exam.question', { num: currentIndex + 1 })}</span>
                    <Badge 
                      status={answers[currentIndex] !== null ? "success" : "default"} 
                      text={answers[currentIndex] !== null ? t('exam.answered') : t('exam.unanswered')} 
                    />
                  </Flex>
                }
                style={{ 
                  borderRadius: 8, 
                  boxShadow: token.boxShadowCard,
                  marginBottom: 24
                }}
              >
                <div className="question-content">
                  <Typography.Title level={4} style={{ marginBottom: 32 }}>
                    {questions[currentIndex]?.question ? (
                      <span dangerouslySetInnerHTML={{ __html: questions[currentIndex].question }} />
                    ) : (
                      t('exam.loadingQuestion')
                    )}
                  </Typography.Title>
                  <div className="answer-options">
                    <Radio.Group
                      value={answers[currentIndex]}
                      onChange={handleAnswerChange}
                      style={{ width: '100%' }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {questions[currentIndex]?.options && renderOptions(questions[currentIndex].options)}
                      </Space>
                    </Radio.Group>
                  </div>
                </div>
              </Card>

              <Flex justify="space-between" style={{ marginBottom: 40 }}>
                <Button
                  size="large"
                  icon={<LeftOutlined />}
                  onClick={() => handleNavigation('prev')}
                  disabled={currentIndex === 0}
                >
                  {t('exam.prev')}
                </Button>
                <Button
                  size="large"
                  type="primary"
                  onClick={() => handleNavigation('next')}
                  style={{ backgroundColor: safeTheme.colorPrimary, borderColor: safeTheme.colorPrimary }} // 确保主按钮使用当前主题色
                >
                  {currentIndex < questions.length - 1 ? t('exam.next') : t('exam.submit')}
                </Button>
              </Flex>
            </div>
          </Flex>
        </Content>

        {/* Mobile Navigation Drawer */}
        <Drawer
          title={t('exam.navigationDrawer')}
          placement="left"
          onClose={() => setVisibleMobileNav(false)}
          open={visibleMobileNav}
          width={300}
        >
          {renderQuestionNav()}
        </Drawer>

        {/* Exam Info Drawer */}
        <Drawer
          title={t('exam.infoDrawer')}
          placement="right"
          onClose={() => setShowInfoDrawer(false)}
          open={showInfoDrawer}
          width={320}
        >
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Flex vertical gap={8}>
              <Text strong>{t('exam.examTitle')}</Text>
              <Text>{examData?.title || '-'}</Text>
            </Flex>
            
            <Flex vertical gap={8}>
              <Text strong>{t('exam.competition')}</Text>
              <Text>{examData?.competition_name || '-'}</Text>
            </Flex>
            
            <Flex vertical gap={8}>
              <Text strong>{t('exam.duration')}</Text>
              <Text>{examData?.duration_minutes || 75}{locale === 'zh' ? '分钟' : ' minutes'}</Text>
            </Flex>
            
            <Flex vertical gap={8}>
              <Text strong>{t('exam.timeRemaining')}</Text>
              <Statistic.Countdown 
                value={Date.now() + timeLeft * 1000} 
                format="HH:mm:ss" 
                valueStyle={{ color: timeLeft < 300 ? token.colorError : undefined }}
              />
            </Flex>
            
            <Flex vertical gap={8}>
              <Text strong>{t('exam.progress')}</Text>
              <Progress 
                percent={(answers.filter(Boolean).length / questions.length) * 100}
                format={() => `${answers.filter(Boolean).length}/${questions.length}`}
                status={answers.filter(Boolean).length === questions.length ? 'success' : 'active'}
              />
            </Flex>
            
            <Divider />
            
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                icon={<PrinterOutlined />}
                onClick={() => {
                  setShowInfoDrawer(false);
                  setPrintModalVisible(true);
                }}
                style={{ width: '100%' }}
              >
                {locale === 'zh' ? '打印试卷' : 'Print Exam'}
              </Button>
              
              <Button 
                type="primary" 
                danger
                onClick={() => {
                  Modal.confirm({
                    title: t('exam.confirmSubmit.title'),
                    icon: <ExclamationCircleOutlined />,
                    content: t('exam.confirmSubmit.content'),
                    okText: t('exam.confirmSubmit.ok'),
                    cancelText: t('exam.confirmSubmit.cancel'),
                    onOk: handleSubmit,
                  });
                }}
                style={{ width: '100%' }}
              >
                {t('exam.submit')}
              </Button>
            </Space>
          </Space>
        </Drawer>

        {/* Exit Confirmation Modal */}
        <Modal
          title={t('exam.confirmExit.title')}
          open={confirmExitVisible}
          onCancel={() => setConfirmExitVisible(false)}
          onOk={() => {
            setConfirmExitVisible(false);
            exitFullscreen();
          }}
          okText={t('exam.confirmExit.ok')}
          cancelText={t('exam.confirmExit.cancel')}
        >
          <Flex vertical gap={16}>
            <Alert
              message={t('exam.confirmExit.warning')}
              description={t('exam.confirmExit.description')}
              type="warning"
              showIcon
            />
            <Text>{t('exam.confirmExit.content')}</Text>
          </Flex>
        </Modal>

        {/* Floating buttons for mobile */}
        <FloatButton.Group
          style={{ right: 24, bottom: 24 }}
          trigger="hover"
        >
          <FloatButton
            icon={<UnorderedListOutlined />}
            tooltip={t('exam.navigationDrawer')}
            onClick={() => setVisibleMobileNav(true)}
          />
          <FloatButton
            icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            tooltip={isFullscreen ? t('exam.confirmExit.ok') : t('exam.instructions.fullscreen')}
            onClick={toggleFullscreen}
          />
          <FloatButton 
            type="primary"
            icon={<InfoCircleOutlined />}
            tooltip={t('exam.examInfo')}
            onClick={() => setShowInfoDrawer(true)}
            style={{ backgroundColor: safeTheme.colorPrimary }} // 确保浮动按钮使用当前主题色
          />
        </FloatButton.Group>
        
        {/* Print Modal */}
        <PrintExamModal
          visible={printModalVisible}
          onClose={() => setPrintModalVisible(false)}
          examData={examData}
          questions={questions}
        />
      </Layout>
    </Layout>
  );
};

export default OnlineExamSystem;
