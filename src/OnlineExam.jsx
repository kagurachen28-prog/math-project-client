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
  Grid 
} from 'antd';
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

const initialQuestions = Array.from({length: 25}, (_, i) => ({
  id: i + 1,
  content: `【第 ${i + 1} 题】已知集合 A = {x | x² < 9}，B = {x | x > 0}，则 A∩B = ?`,
  options: [
    { value: 'A', label: '(0, 3)' },
    { value: 'B', label: '[-3, 3]' },
    { value: 'C', label: '(0, +∞)' },
    { value: 'D', label: '空集' }
  ]
}));

const OnlineExamSystem = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(Array(25).fill(null));
  const [timeLeft, setTimeLeft] = useState(75 * 60);
  const [visibleMobileNav, setVisibleMobileNav] = useState(false);
  const screens = useBreakpoint();

  // 计时器控制
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if(prev <= 1) handleAutoSubmit();
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 自动保存机制
  useEffect(() => {
    const saveData = {
      timestamp: new Date().getTime(),
      answers,
      remainingTime: timeLeft
    };
    localStorage.setItem('exam_autosave', JSON.stringify(saveData));
  }, [answers, timeLeft]);

  // 页面关闭警告
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if(timeLeft > 0) {
        e.preventDefault();
        e.returnValue = '考试尚未提交，确定离开吗？';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [timeLeft]);

  const handleAnswerChange = (value) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = value;
    setAnswers(newAnswers);
  };

  const handleNavigation = (direction) => {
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
              <h3>{initialQuestions[currentIndex].content}</h3>
              <Radio.Group
                value={answers[currentIndex]}
                onChange={(e) => handleAnswerChange(e.target.value)}
              >
                <Space direction="vertical">
                  {initialQuestions[currentIndex].options.map(opt => (
                    <Radio.Button
                      key={opt.value}
                      value={opt.value}
                      className="option-button"
                    >
                      {opt.label}
                    </Radio.Button>
                  ))}
                </Space>
              </Radio.Group>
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