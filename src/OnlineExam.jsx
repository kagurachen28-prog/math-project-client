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
  Alert
} from 'antd';
import { getRandomExamQuestions } from './api/mathService';
import { renderProblemContent } from './components/ProblemRenderer';
import { useI18n } from './i18n';
import { 
  ClockCircleOutlined, 
  UnorderedListOutlined,
  LeftOutlined,
  RightOutlined,
  CheckOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  QuestionCircleOutlined,
  ExclamationCircleOutlined,
  MenuOutlined,
  ArrowLeftOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { useBreakpoint } = Grid;
const { Header, Content, Sider } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Countdown } = Statistic;
const { useToken } = theme;

const OnlineExamSystem = () => {
  const { locale, t } = useI18n();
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
  const screens = useBreakpoint();
  const { token } = useToken();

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

  // Fetch exam questions on component mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const examQuestions = await getRandomExamQuestions(25);
        
        // Only render formulas when content contains math expressions
        const renderedQuestions = await Promise.all(examQuestions.map(async q => {
          try {
            const rendered = await renderProblemContent(q);
            // Provide default values in case renderProblemContent returns undefined or missing properties
            const { 
              question = q.question || 'Question content unavailable', 
              options = q.options || {} 
            } = rendered || {};
            
            return {
              ...q,
              question,
              options
            };
          } catch (renderError) {
            console.error('Error rendering problem content:', renderError);
            // Return the original question with fallback rendering
            return {
              ...q,
              question: q.question || 'Question content unavailable',
              options: q.options || {}
            };
          }
        }));

        setQuestions(renderedQuestions);
        setAnswers(Array(examQuestions.length).fill(null));
      } catch (error) {
        console.error('Error fetching exam questions:', error);
        // Set questions to empty array to trigger error state display
        setQuestions([]);
        // Show error message to the user
        message.error(locale === 'zh' ? '获取考试题目失败' : 'Failed to load exam questions');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [locale]);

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
  }, [loading, questions, examStarted]);

  // Auto-save mechanism - runs only when not loading and questions are loaded
  useEffect(() => {
    const isTestEnv = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
    if (isTestEnv) return; // Skip in test environment
    
    if (!loading && questions.length > 0) {
      const saveData = {
        timestamp: new Date().getTime(),
        answers,
        remainingTime: timeLeft
      };
      try {
        localStorage.setItem('exam_autosave', JSON.stringify(saveData));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    }
  }, [answers, timeLeft, loading, questions]);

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
            <Progress type="circle" percent={0} status="active" />
            <Paragraph style={{ marginTop: 16 }}>{t('exam.loading')}</Paragraph>
          </Flex>
        </Layout>
      </Layout>
    );
  }

  if (!examStarted) {
    return (
      <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
        <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
          <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>{t('exam.title')}</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Card style={{ width: '100%', maxWidth: 600, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              <Flex vertical align="center">
                <Title level={2}>{t('exam.description')}</Title>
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

  const handleSubmit = async () => {
    try {
      Modal.destroyAll(); // Clean up any existing modals
      
      const score = answers.filter(a => a !== null).length * 5;
      window.location.href = `/examresult?score=${score}`;
    } catch (error) {
      console.error('Error during submission:', error);
      const score = answers.filter(a => a !== null).length * 5;
      window.location.href = `/examresult?score=${score}`;
    }
  };

  const handleAutoSubmit = () => {
    Modal.info({
      title: t('exam.autoSubmit.title'),
      content: t('exam.autoSubmit.content'),
      onOk: () => {
        const score = answers.filter(a => a !== null).length * 5;
        window.location.href = `/examresult?score=${score}`;
      },
    });
  };

  const handleExitConfirm = () => {
    Modal.confirm({
      title: t('exam.confirmExit.title'),
      icon: <ExclamationCircleOutlined />,
      content: t('exam.confirmExit.content'),
      okText: t('exam.confirmExit.ok'),
      cancelText: t('exam.confirmExit.cancel'),
      onOk: exitFullscreen,
    });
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
            let buttonType = 'default';
            let buttonStatus = null;

            if (currentIndex === index) {
              buttonType = 'primary';
            } else if (answer === null) {
              buttonType = 'dashed';
              buttonStatus = 'default';
            } else {
              buttonStatus = 'process';
            }

            return (
              <Button
                key={index}
                type={buttonType}
                status={buttonStatus}
                shape="circle"
                onClick={() => setCurrentIndex(index)}
                style={{ 
                  width: 40, 
                  height: 40,
                  backgroundColor: currentIndex === index 
                    ? token.colorPrimary 
                    : answer !== null 
                      ? 'rgba(22, 119, 255, 0.1)'
                      : 'white',
                  borderColor: answer !== null && currentIndex !== index 
                    ? token.colorPrimary 
                    : answer === null 
                      ? '#d9d9d9'
                      : token.colorPrimary,
                  color: currentIndex === index 
                    ? 'white' 
                    : answer !== null 
                      ? token.colorPrimary
                      : 'rgba(0, 0, 0, 0.45)',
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
            percent={(answers.filter(Boolean).length / 25) * 100}
            format={() => `${answers.filter(Boolean).length}/25`}
            status="active"
            strokeColor={token.colorPrimary}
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
                      {(() => {
                        const options = questions[currentIndex]?.options;
                        // Handle array options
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
                                  ? token.colorPrimary 
                                  : token.colorBorderSecondary,
                                boxShadow: answers[currentIndex] === (opt?.value || opt)
                                  ? `0 0 0 2px ${token.colorPrimaryBg}`
                                  : 'none',
                              }}
                            >
                              <Flex align="center" gap={12}>
                                <Badge 
                                  count={String.fromCharCode(65 + index)} 
                                  style={{ 
                                    backgroundColor: answers[currentIndex] === (opt?.value || opt) 
                                      ? token.colorPrimary 
                                      : '#999',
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
                        // Handle object options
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
                                  ? token.colorPrimary 
                                  : token.colorBorderSecondary,
                                boxShadow: answers[currentIndex] === key
                                  ? `0 0 0 2px ${token.colorPrimaryBg}`
                                  : 'none',
                              }}
                            >
                              <Flex align="center" gap={12}>
                                <Badge 
                                  count={String.fromCharCode(65 + index)} 
                                  style={{ 
                                    backgroundColor: answers[currentIndex] === key 
                                      ? token.colorPrimary 
                                      : '#999',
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
                        // Fallback empty array
                        return [];
                      })()}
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
              <Text strong>{t('exam.duration')}</Text>
              <Text>75{locale === 'zh' ? '分钟' : ' minutes'}</Text>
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
                percent={answeredPercentage}
                format={() => `${answers.filter(Boolean).length}/${questions.length}`}
                status={answeredPercentage === 100 ? 'success' : 'active'}
              />
            </Flex>
            <Divider />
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
            >
              {t('exam.submit')}
            </Button>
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
          />
        </FloatButton.Group>
      </Layout>
    </Layout>
  );
};

export default OnlineExamSystem;
