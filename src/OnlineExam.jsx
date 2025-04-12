// OnlineExamSystem.jsx
import React, { useState, useEffect } from 'react';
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
  theme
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
  FullscreenExitOutlined 
} from '@ant-design/icons';

const { useBreakpoint } = Grid;
const { Header, Content, Sider } = Layout;
const { Title, Paragraph, Text } = Typography;
const { useToken } = theme;

const OnlineExamSystem = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(75 * 60);
  const [visibleMobileNav, setVisibleMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const screens = useBreakpoint();
  const { token } = useToken();

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => message.error('无法进入全屏模式: ' + err.message));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => message.error('无法退出全屏模式: ' + err.message));
    }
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
      if (!loading && questions.length > 0) {
        setTimeLeft(prev => {
          if(prev <= 1) handleAutoSubmit();
          return Math.max(0, prev - 1);
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, questions]);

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

  // Global navigation blocker - prevents accidental exam exit
  useEffect(() => {
    const blocker = (tx) => {
      if (examStarted && timeLeft > 0) {
        Modal.confirm({
          title: '离开确认',
          content: '考试尚未提交，确定要离开当前页面吗？',
          okText: '确定',
          cancelText: '取消',
          onOk: () => tx.retry(),
        });
        return false;
      }
      return true;
    };

    const handleBeforeUnload = (e) => {
      if (examStarted && timeLeft > 0) {
        e.preventDefault();
        e.returnValue = '考试尚未提交，确定离开吗？';
        return '考试尚未提交，确定离开吗？';
      }
    };

    if (examStarted) {
      // Block all navigation attempts
      window.blockNavigation = window.addEventListener('beforeunload', handleBeforeUnload);
      
      // For React Router or similar SPA navigation
      if (window.history?.block) {
        window.unblockNavigation = window.history.block(blocker);
      }
    }

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (window.unblockNavigation) {
        window.unblockNavigation();
      }
    };
  }, [examStarted, timeLeft]);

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
            <Title level={2}>考试说明</Title>
            <Paragraph style={{ margin: '20px 0' }}>本次考试共25题，考试时间75分钟</Paragraph>
            <Paragraph style={{ marginBottom: 30 }}>请仔细阅读题目并选择正确答案</Paragraph>
            <Button 
              type="primary" 
              size="large"
              onClick={handleStartExam}
            >
              开始考试
            </Button>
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
    if (direction === 'next' && answers[currentIndex] === null) {
      message.warning('请先选择答案再继续');
      return;
    }
    const newIndex = direction === 'prev' 
      ? Math.max(0, currentIndex - 1)
      : Math.min(24, currentIndex + 1);
    setCurrentIndex(newIndex);
  };

  const handleSubmit = async () => {
    try {
      console.log('Submit button clicked - before Modal.destroyAll');
      Modal.destroyAll(); // Clean up any existing modals
      
      console.log('Creating new confirm modal');
      const modal = Modal.confirm({
        title: '确认提交',
        content: '确定要提交试卷吗？提交后将无法修改答案',
        okText: '确定提交',
        cancelText: '取消',
        zIndex: 2000,
        maskClosable: false,
        onOk: () => {
          console.log('User confirmed submission');
          const score = answers.filter(a => a !== null).length * 5;
          window.location.href = `/examresult?score=${score}`;
          return Promise.resolve();
        },
      });
      
      console.log('Modal instance:', modal);
      console.log('Checking modal visibility:', document.querySelector('.ant-modal'));
      
      // Force update if needed
      setTimeout(() => {
        if (!document.querySelector('.ant-modal')) {
          console.log('Modal not found in DOM, trying fallback');
          const score = answers.filter(a => a !== null).length * 5;
          window.location.href = `/examresult?score=${score}`;
        }
      }, 100);
    } catch (error) {
      console.error('Error showing confirmation modal:', error);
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

  const renderQuestionNav = () => (
    <Space size={8} wrap style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginTop: 16 }}>
      {answers.map((answer, index) => (
        <Button
          key={index}
          type={currentIndex === index ? 'primary' : answer ? 'default' : 'dashed'}
          shape="circle"
          onClick={() => answer !== null && setCurrentIndex(index)}
          disabled={answer === null && currentIndex !== index}
        >
          {index + 1}
        </Button>
      ))}
    </Space>
  );

  return (
    <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <Header style={{ background: token.colorBgContainer, padding: '0 24px', boxShadow: token.boxShadow }}>
        <Flex justify="space-between" align="center" style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>数学能力认证考试</Title>
          <Flex align="center" gap={8}>
            <ClockCircleOutlined />
            <Text strong style={{ color: token.colorError, fontFamily: 'monospace' }}>
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </Text>
            <Button 
              type="text" 
              icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              onClick={toggleFullscreen}
            />
          </Flex>
        </Flex>
      </Header>

      <Layout>
        {screens.md ? (
          <Sider width={300} style={{ background: token.colorBgContainer, padding: 24, boxShadow: '2px 0 8px rgba(0,0,0,0.1)' }}>
            <Flex vertical align="center" style={{ marginBottom: 24 }}>
              <Progress
                type="circle"
                percent={(answers.filter(Boolean).length / 25) * 100}
                format={() => `${answers.filter(Boolean).length}/25`}
              />
            </Flex>
            {renderQuestionNav()}
          </Sider>
        ) : (
          <FloatButton.Group
            shape="square"
            style={{ right: 24, bottom: 24 }}
            trigger="hover"
          >
            <FloatButton
              icon={<UnorderedListOutlined />}
              onClick={() => setVisibleMobileNav(true)}
            />
            <FloatButton
              type="primary"
              icon={currentIndex < 24 ? <RightOutlined /> : <CheckOutlined />}
              onClick={() => {
                if (currentIndex < 24) {
                  if (answers[currentIndex] === null) {
                    message.warning('请先选择答案再继续');
                  } else {
                    handleNavigation('next');
                  }
                } else {
                  handleAutoSubmit();
                }
              }}
            />
          </FloatButton.Group>
        )}

        <Content style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
          <Card
            title={`第 ${currentIndex + 1} 题（5 分）`}
            style={{ borderRadius: 8, boxShadow: token.boxShadowCard }}
            actions={[
              <Button
                icon={<LeftOutlined />}
                disabled={currentIndex === 0}
                onClick={() => handleNavigation('prev')}
              >
                上一题
              </Button>,
              currentIndex < 24 ? (
              <Button
                type="primary"
                icon={<RightOutlined />}
                onClick={() => handleNavigation('next')}
                disabled={answers[currentIndex] === null}
              >
                下一题
              </Button>
              ) : (
              <Button
                type="primary"
                danger
                icon={<CheckOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  console.log('Submit button clicked');
                  handleSubmit();
                }}
                style={{ zIndex: 1000 }}
              >
                  提交试卷
                </Button>
              )
            ]}
          >
            <div>
              <Typography.Title level={4} style={{ marginBottom: 24 }}>
                {questions[currentIndex]?.question ? (
                  <span dangerouslySetInnerHTML={{ __html: questions[currentIndex].question }} />
                ) : (
                  '题目加载中...'
                )}
              </Typography.Title>
              <div>
                <Radio.Group
                  value={answers[currentIndex]}
                  onChange={handleAnswerChange}
                  optionType="radio"
                  buttonStyle="solid"
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                  {(() => {
                    const options = questions[currentIndex]?.options;
                    // Handle array options
                    if (Array.isArray(options)) {
                      return options.map(opt => (
                        <Radio.Button 
                          key={opt?.value || opt} 
                          value={opt?.value || opt}
                          style={{
                            display: 'block',
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px 16px',
                            margin: '4px 0',
                            transition: 'all 0.3s'
                          }}
                        >
                          <span 
                            dangerouslySetInnerHTML={{ __html: opt?.label || opt }} 
                            style={{
                              verticalAlign: 'middle',
                              lineHeight: '1.2',
                              display: 'inline-block'
                            }}
                          />
                        </Radio.Button>
                      ));
                    }
                    // Handle object options
                    else if (options && typeof options === 'object') {
                      return Object.entries(options).map(([key, value]) => (
                        <Radio.Button 
                          key={key} 
                          value={key}
                          style={{
                            display: 'block',
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px 16px',
                            margin: '8px 0',
                            transition: 'all 0.3s'
                          }}
                        >
                          <span dangerouslySetInnerHTML={{ __html: value }} />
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
        </Content>

        <Modal
          title="题目导航"
          open={visibleMobileNav}
          onCancel={() => setVisibleMobileNav(false)}
          footer={null}
          styles={{ body: { maxHeight: '60vh', overflowY: 'auto' } }}
        >
          {renderQuestionNav()}
        </Modal>
      </Layout>
    </Layout>
  );
};

export default OnlineExamSystem;
