// OnlineExamSystem.jsx
import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Button, 
  Radio, 
  Progress, 
  Modal, 
  Card, 
  Space,
  FloatButton,
  Grid,
  message
} from 'antd';
import { getRandomExamQuestions } from './api/mathService';
import { renderFormula } from './components/FormulaUtils';
import { 
  ClockCircleOutlined, 
  UnorderedListOutlined,
  LeftOutlined,
  RightOutlined,
  CheckOutlined 
} from '@ant-design/icons';
import './OnlineExam.css';

const { useBreakpoint } = Grid;
const { Header, Content, Sider } = Layout;

const OnlineExamSystem = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(75 * 60);
  const [visibleMobileNav, setVisibleMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);
  const screens = useBreakpoint();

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
          return {
            ...q,
            question: await renderFormula(q.question),
            options: Array.isArray(q.options) 
              ? await Promise.all(q.options.map(async opt => ({
                  ...opt,
                  label: await renderFormula(opt?.label || opt) 
                })))
              : q.options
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
      <Layout className="exam-container">
        <Header className="exam-header">
          <div className="header-content">
            <h1 className="exam-title">数学能力认证考试</h1>
          </div>
        </Header>
        <Layout className="main-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Progress type="circle" percent={0} status="active" />
            <p>正在加载考试题目...</p>
          </div>
        </Layout>
      </Layout>
    );
  }

  if (!examStarted) {
    return (
      <Layout className="exam-container">
        <Header className="exam-header">
          <div className="header-content">
            <h1 className="exam-title">数学能力认证考试</h1>
          </div>
        </Header>
        <Layout className="main-content">
          <div style={{ 
            textAlign: 'center', 
            padding: '50px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <h2>考试说明</h2>
            <p style={{ margin: '20px 0' }}>本次考试共25题，考试时间75分钟</p>
            <p style={{ marginBottom: '30px' }}>请仔细阅读题目并选择正确答案</p>
            <Button 
              type="primary" 
              size="large"
              onClick={handleStartExam}
            >
              开始考试
            </Button>
          </div>
        </Layout>
      </Layout>
    );
  }

  if (questions.length === 0) {
    return (
      <Layout className="exam-container">
        <Header className="exam-header">
          <div className="header-content">
            <h1 className="exam-title">数学能力认证考试</h1>
          </div>
        </Header>
        <Layout className="main-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p>无法加载考试题目，请稍后再试</p>
            <Button type="primary" onClick={() => window.location.reload()}>
              重新加载
            </Button>
          </div>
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

  const handleAutoSubmit = () => {
    Modal.info({
      title: '考试时间已到',
      content: '系统已自动提交试卷',
      onOk: () => window.location.reload(),
    });
  };

  const renderQuestionNav = () => (
    <div className="question-grid">
      {answers.map((answer, index) => (
        <Button
          key={index}
          type={currentIndex === index ? 'primary' : answer ? 'default' : 'dashed'}
          shape="circle"
          onClick={() => setCurrentIndex(index)}
        >
          {index + 1}
        </Button>
      ))}
    </div>
  );

  return (
    <Layout className="exam-container">
      <Header className="exam-header">
        <div className="header-content">
          <h1 className="exam-title">数学能力认证考试</h1>
          <div className="timer-panel">
            <ClockCircleOutlined className="timer-icon" />
            <span className="time-display">
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>
        </div>
      </Header>

      <Layout className="main-content">
        {screens.md ? (
          <Sider width={300} className="navigation-sidebar">
            <div className="progress-section">
              <Progress
                type="circle"
                percent={(answers.filter(Boolean).length / 25) * 100}
                format={() => `${answers.filter(Boolean).length}/25`}
              />
            </div>
            {renderQuestionNav()}
          </Sider>
        ) : (
          <FloatButton.Group
            shape="square"
            className="mobile-float-buttons"
            trigger="hover"
          >
            <FloatButton
              icon={<UnorderedListOutlined />}
              onClick={() => setVisibleMobileNav(true)}
            />
            <FloatButton
              type="primary"
              icon={currentIndex < 24 ? <RightOutlined /> : <CheckOutlined />}
              onClick={() => currentIndex < 24 ? handleNavigation('next') : handleAutoSubmit()}
            />
          </FloatButton.Group>
        )}

        <Content className="question-section">
          <Card
            title={`第 ${currentIndex + 1} 题（5 分）`}
            className="question-card"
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
                >
                  下一题
                </Button>
              ) : (
                <Button
                  type="primary"
                  danger
                  icon={<CheckOutlined />}
                  onClick={handleAutoSubmit}
                >
                  提交试卷
                </Button>
              )
            ]}
          >
            <div className="question-content">
            <h3 dangerouslySetInnerHTML={{ __html: questions[currentIndex]?.question || '题目加载中...' }} />
            <Radio.Group
              value={answers[currentIndex]}
              onChange={handleAnswerChange}
              options={(() => {
                const options = questions[currentIndex]?.options;
                // Handle array options
                if (Array.isArray(options)) {
                  return options.map(opt => ({
                    value: opt?.value || opt,
                    label: <span dangerouslySetInnerHTML={{ __html: opt?.label || opt }} />,
                    className: 'option-button'
                  }));
                }
                // Handle object options
                else if (options && typeof options === 'object') {
                  return Object.entries(options).map(([key, value]) => ({
                    value: key,
                    label: <span dangerouslySetInnerHTML={{ __html: value }} />,
                    className: 'option-button'
                  }));
                }
                // Fallback empty array
                return [];
              })()}
            />
            </div>
          </Card>
        </Content>

        <Modal
          title="题目导航"
          visible={visibleMobileNav}
          onCancel={() => setVisibleMobileNav(false)}
          footer={null}
          className="mobile-nav-modal"
        >
          {renderQuestionNav()}
        </Modal>
      </Layout>
    </Layout>
  );
};

export default OnlineExamSystem;
