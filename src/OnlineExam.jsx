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

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
          message.success('已进入全屏模式');
        })
        .catch(err => message.error('无法进入全屏模式: ' + err.message));
    } else {
      if (timeLeft > 0 && examStarted) {
        setConfirmExitVisible(true);
      } else {
        exitFullscreen();
      }
    }
  };

  const exitFullscreen = () => {
    document.exitFullscreen()
      .then(() => {
        setIsFullscreen(false);
        message.success('已退出全屏模式');
      })
      .catch(err => message.error('无法退出全屏模式: ' + err.message));
  };

  useEffect(() => {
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
    // Automatically go to fullscreen mode when starting the exam
    if (!isFullscreen) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error('无法进入全屏模式: ' + err.message));
    }
  };

  // Fetch exam questions on component mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const examQuestions = await getRandomExamQuestions(25);
        // Only render formulas when content contains math expressions
        const renderedQuestions = await Promise.all(examQuestions.map(async q => {
          const { question, options } = await renderProblemContent(q);
          return {
            ...q,
            question,
            options
          };
        }));

        setQuestions(renderedQuestions);
        setAnswers(Array(examQuestions.length).fill(null));
      } catch (error) {
        message.error('获取考试题目失败');
        console.error('Error fetching exam questions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // Timer control - runs only when not loading and questions are loaded
  useEffect(() => {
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
    if (!loading && questions.length > 0) {
      const saveData = {
        timestamp: new Date().getTime(),
        answers,
        remainingTime: timeLeft
      };
      localStorage.setItem('exam_autosave', JSON.stringify(saveData));
    }
  }, [answers, timeLeft, loading, questions]);

  // Navigation prevention function
  const preventNavigation = useCallback((e) => {
    if (examStarted && timeLeft > 0) {
      e.preventDefault();
      e.returnValue = '';
      setConfirmExitVisible(true);
    }
  }, [examStarted, timeLeft]);

  // Global navigation blocker - prevents accidental exam exit
  useEffect(() => {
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
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>数学能力认证考试</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Progress type="circle" percent={0} status="active" />
            <Paragraph style={{ marginTop: 16 }}>正在加载考试题目...</Paragraph>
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
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>数学能力认证考试</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Card style={{ width: '100%', maxWidth: 600, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              <Flex vertical align="center">
                <Title level={2}>考试说明</Title>
                <Divider />
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Alert 
                    type="info" 
                    message="考试将自动进入全屏模式"
                    description="为保证考试的公平性，开始考试后将自动进入全屏模式。如需退出全屏，系统会提示确认。"
                    showIcon
                  />
                  <Flex vertical gap={12}>
                    <Flex align="center" gap={8}>
                      <Badge count={1} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>本次考试共25题，考试时间75分钟</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={2} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>每题5分，满分125分</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={3} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>请在规定时间内完成所有题目</Text>
                    </Flex>
                    <Flex align="center" gap={8}>
                      <Badge count={4} style={{ backgroundColor: token.colorPrimary }} />
                      <Text>时间结束后系统将自动提交</Text>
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
                  开始考试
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
            <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>数学能力认证考试</Title>
          </Flex>
        </Header>
        <Layout>
          <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
            <Paragraph>无法加载考试题目，请稍后再试</Paragraph>
            <Button type="primary" onClick={() => window.location.reload()}>
              重新加载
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
        title: '确认提交',
        icon: <ExclamationCircleOutlined />,
        content: '您即将提交试卷，提交后将无法修改答案。确定要提交吗？',
        okText: '确认提交',
        cancelText: '继续答题',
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
      title: '考试时间已到',
      content: '系统已自动提交试卷',
      onOk: () => {
        const score = answers.filter(a => a !== null).length * 5;
        window.location.href = `/examresult?score=${score}`;
      },
    });
  };

  const handleExitConfirm = () => {
    Modal.confirm({
      title: '确认退出',
      icon: <ExclamationCircleOutlined />,
      content: '考试尚未结束，退出全屏模式可能会被视为违规行为。确定要继续吗？',
      okText: '确认退出',
      cancelText: '继续考试',
      onOk: exitFullscreen,
    });
  };

  const renderQuestionNav = () => (
    <div className="question-navigation">
      <Flex vertical gap={16}>
        <Flex justify="space-between" align="center">
          <Text strong>题目导航</Text>
          <Text type="secondary">已答 {answers.filter(Boolean).length}/25</Text>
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
              title: '确认提交',
              icon: <ExclamationCircleOutlined />,
              content: '您即将提交试卷，提交后将无法修改答案。确定要提交吗？',
              okText: '确认提交',
              cancelText: '继续答题',
              onOk: handleSubmit,
            });
          }}
          style={{ marginTop: 12 }}
        >
          交卷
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
                    <span>第 {currentIndex + 1} 题（5 分）</span>
                    <Badge 
                      status={answers[currentIndex] !== null ? "success" : "default"} 
                      text={answers[currentIndex] !== null ? "已作答" : "未作答"} 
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
                      '题目加载中...'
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
                  上一题
                </Button>
                <Button
                  size="large"
                  type="primary"
                  onClick={() => handleNavigation('next')}
                >
                  {currentIndex < questions.length - 1 ? '下一题' : '交卷'}
                </Button>
              </Flex>
            </div>
          </Flex>
        </Content>

        {/* Mobile Navigation Drawer */}
        <Drawer
          title="题目导航"
          placement="left"
          onClose={() => setVisibleMobileNav(false)}
          open={visibleMobileNav}
          width={300}
        >
          {renderQuestionNav()}
        </Drawer>

        {/* Exam Info Drawer */}
        <Drawer
          title="考试信息"
          placement="right"
          onClose={() => setShowInfoDrawer(false)}
          open={showInfoDrawer}
          width={320}
        >
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Flex vertical gap={8}>
              <Text strong>考试时间</Text>
              <Text>75分钟</Text>
            </Flex>
            <Flex vertical gap={8}>
              <Text strong>剩余时间</Text>
              <Statistic.Countdown 
                value={Date.now() + timeLeft * 1000} 
                format="HH:mm:ss" 
                valueStyle={{ color: timeLeft < 300 ? token.colorError : undefined }}
              />
            </Flex>
            <Flex vertical gap={8}>
              <Text strong>答题进度</Text>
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
                  title: '确认提交',
                  icon: <ExclamationCircleOutlined />,
                  content: '您即将提交试卷，提交后将无法修改答案。确定要提交吗？',
                  okText: '确认提交',
                  cancelText: '继续答题',
                  onOk: handleSubmit,
                });
              }}
            >
              交卷
            </Button>
          </Space>
        </Drawer>

        {/* Exit Confirmation Modal */}
        <Modal
          title="确认退出全屏模式"
          open={confirmExitVisible}
          onCancel={() => setConfirmExitVisible(false)}
          onOk={() => {
            setConfirmExitVisible(false);
            exitFullscreen();
          }}
          okText="确认退出"
          cancelText="继续考试"
        >
          <Flex vertical gap={16}>
            <Alert
              message="警告"
              description="考试尚未结束，退出全屏模式可能会被视为违规行为。"
              type="warning"
              showIcon
            />
            <Text>确定要退出全屏模式吗？</Text>
          </Flex>
        </Modal>

        {/* Floating buttons for mobile */}
        <FloatButton.Group
          style={{ right: 24, bottom: 24 }}
          trigger="hover"
        >
          <FloatButton
            icon={<UnorderedListOutlined />}
            tooltip="题目导航"
            onClick={() => setVisibleMobileNav(true)}
          />
          <FloatButton
            icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            tooltip={isFullscreen ? "退出全屏" : "全屏模式"}
            onClick={toggleFullscreen}
          />
          <FloatButton 
            type="primary"
            icon={<InfoCircleOutlined />}
            tooltip="考试信息"
            onClick={() => setShowInfoDrawer(true)}
          />
        </FloatButton.Group>
      </Layout>
    </Layout>
  );
};

export default OnlineExamSystem;
