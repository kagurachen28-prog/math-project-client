import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Radio, Space, Progress, Typography, message, Modal, Divider } from 'antd';
import { ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import * as mathService from '../../api/mathService';

const { Title, Text } = Typography;
const { Group: RadioGroup } = Radio;

const PastPaperExam = () => {
  const { paperId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [paper, setPaper] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [examFinished, setExamFinished] = useState(false);
  
  // 加载试卷详情
  useEffect(() => {
    const fetchPaperDetails = async () => {
      try {
        setLoading(true);
        const data = await mathService.getPaperDetail(paperId);
        setPaper(data);
        
        // 初始化倒计时
        if (data.duration) {
          setTimeLeft(data.duration * 60); // 转换为秒
        }
        
        // 初始化答案对象
        const initialAnswers = {};
        data.problems.forEach(problem => {
          initialAnswers[problem.id] = null;
        });
        setAnswers(initialAnswers);
      } catch (error) {
        console.error('Failed to fetch paper details:', error);
        message.error('加载试卷失败');
      } finally {
        setLoading(false);
      }
    };
    
    if (paperId) {
      fetchPaperDetails();
    }
  }, [paperId]);
  
  // 处理倒计时
  useEffect(() => {
    let timer;
    if (timeLeft !== null && timeLeft > 0 && !examFinished) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            message.warning('考试时间已结束！');
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [timeLeft, examFinished]);
  
  // 格式化时间
  const formatTime = (seconds) => {
    if (seconds === null) return '不限时';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 处理答案选择
  const handleAnswerChange = (e) => {
    if (!paper) return;
    
    const currentProblem = paper.problems[currentQuestion];
    setAnswers({
      ...answers,
      [currentProblem.id]: e.target.value
    });
  };
  
  // 下一题
  const nextQuestion = () => {
    if (currentQuestion < paper.problems.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };
  
  // 上一题
  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };
  
  // 提交试卷
  const handleSubmit = async () => {
    if (!paper) return;
    
    // 检查是否所有题目都已回答
    const answeredCount = Object.values(answers).filter(ans => ans !== null).length;
    
    if (answeredCount < paper.problems.length) {
      Modal.confirm({
        title: '确认提交',
        content: `你还有 ${paper.problems.length - answeredCount} 题未作答，确定要提交吗？`,
        onOk: submitExam,
        okText: '确认提交',
        cancelText: '继续做题'
      });
    } else {
      submitExam();
    }
  };
  
  // 提交考试
  const submitExam = async () => {
    try {
      setLoading(true);
      
      // 格式化答案
      const formattedAnswers = Object.entries(answers).map(([problemId, answer]) => ({
        problemId: parseInt(problemId),
        answer
      }));
      
      const result = await mathService.submitPaperAnswers(paperId, formattedAnswers);
      
      setExamFinished(true);
      message.success('试卷提交成功');
      
      // 跳转到结果页面
      navigate(`/past-papers/result/${result.attemptId}`);
    } catch (error) {
      console.error('Failed to submit paper:', error);
      message.error('提交试卷失败');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading || !paper) {
    return <Card loading={true} />;
  }
  
  const currentProblem = paper.problems[currentQuestion];
  const totalQuestions = paper.problems.length;
  const answeredCount = Object.values(answers).filter(ans => ans !== null).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  
  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>{paper.title}</Title>
          <Space>
            <ClockCircleOutlined /> 
            <Text>{formatTime(timeLeft)}</Text>
          </Space>
        </div>
        
        <Divider />
        
        <div style={{ marginBottom: 16 }}>
          <Progress 
            percent={progressPercent} 
            format={() => `${answeredCount}/${totalQuestions}`} 
          />
        </div>
        
        <Card>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Title level={4}>
              问题 {currentQuestion + 1}/{totalQuestions} 
              {currentProblem.points > 1 && <Text type="secondary"> ({currentProblem.points} 分)</Text>}
            </Title>
            
            <Text style={{ fontSize: 16, marginBottom: 16 }}>
              {currentProblem.question}
            </Text>
            
            <RadioGroup
              value={answers[currentProblem.id]}
              onChange={handleAnswerChange}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                {currentProblem.options.map((option, index) => (
                  <Radio key={index} value={String.fromCharCode(65 + index)}>
                    {String.fromCharCode(65 + index)}. {option}
                  </Radio>
                ))}
              </Space>
            </RadioGroup>
          </Space>
        </Card>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
          <Button 
            onClick={prevQuestion} 
            disabled={currentQuestion === 0}
          >
            上一题
          </Button>
          
          {currentQuestion < totalQuestions - 1 ? (
            <Button 
              type="primary" 
              onClick={nextQuestion}
            >
              下一题
            </Button>
          ) : (
            <Button 
              type="primary" 
              icon={<CheckCircleOutlined />} 
              onClick={handleSubmit}
              loading={loading}
            >
              提交试卷
            </Button>
          )}
        </div>
      </Space>
    </Card>
  );
};

export default PastPaperExam;