import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Table, Typography, Space, Button, Tag, Progress, Divider } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;

const PastPaperResult = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  
  // 获取考试结果详情
  useEffect(() => {
    const fetchResultDetails = async () => {
      try {
        setLoading(true);
        // 这里需要实现一个后端API来获取具体的考试结果，包括问题、用户答案和正确答案
        // 由于目前还没有实现这个API，我们这里使用一个模拟的数据
        // TODO: 实现 /api/papers/result/:attemptId API
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`/api/papers/result/${attemptId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        setResult(response.data);
      } catch (error) {
        console.error('Failed to fetch result details:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (attemptId) {
      fetchResultDetails();
    }
  }, [attemptId]);
  
  // 返回试卷列表
  const goBack = () => {
    navigate('/past-papers');
  };
  
  // 返回历史记录
  const goToHistory = () => {
    navigate('/past-papers/history');
  };
  
  // 根据分数计算百分比
  const calculatePercentage = (score, total) => {
    if (!total) return 0;
    return Math.round((score / total) * 100);
  };
  
  // 根据分数确定标签颜色
  const getScoreColor = (percentage) => {
    if (percentage >= 90) return 'success';
    if (percentage >= 70) return 'processing';
    if (percentage >= 60) return 'warning';
    return 'error';
  };
  
  if (loading) {
    return <Card loading={true} />;
  }
  
  if (!result) {
    return (
      <Card>
        <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
          <Title level={3}>无法加载结果</Title>
          <Text>未找到考试记录或您没有权限查看此结果</Text>
          <Button type="primary" onClick={goBack}>返回试卷列表</Button>
        </Space>
      </Card>
    );
  }
  
  const { paper, answers, score, totalPoints, problems } = result;
  const scorePercentage = calculatePercentage(score, totalPoints);
  const colorType = getScoreColor(scorePercentage);
  
  const columns = [
    {
      title: '题号',
      dataIndex: 'order',
      key: 'order',
      width: 80,
      align: 'center',
    },
    {
      title: '问题',
      dataIndex: 'question',
      key: 'question',
      ellipsis: true,
    },
    {
      title: '您的答案',
      key: 'userAnswer',
      width: 120,
      align: 'center',
      render: (_, record) => {
        const userAnswer = record.userAnswer || '未作答';
        const isCorrect = record.userAnswer === record.correctAnswer;
        
        return (
          <Tag color={isCorrect ? 'success' : 'error'}>
            {userAnswer} {isCorrect ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          </Tag>
        );
      },
    },
    {
      title: '正确答案',
      dataIndex: 'correctAnswer',
      key: 'correctAnswer',
      width: 100,
      align: 'center',
    },
    {
      title: '分值',
      key: 'points',
      width: 80,
      align: 'center',
      render: (_, record) => {
        const gotPoints = record.userAnswer === record.correctAnswer ? record.points : 0;
        return `${gotPoints}/${record.points}`;
      },
    },
  ];
  
  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>{paper.title} - 考试结果</Title>
          <Space>
            <Button onClick={goToHistory}>查看历史</Button>
            <Button type="primary" onClick={goBack}>返回列表</Button>
          </Space>
        </div>
        
        <Divider />
        
        <Card style={{ textAlign: 'center', marginBottom: 24 }}>
          <Space direction="vertical" size="large">
            <Progress
              type="circle"
              percent={scorePercentage}
              status={colorType}
              strokeWidth={6}
              format={() => (
                <span style={{ fontSize: 20 }}>
                  {score}/{totalPoints}
                </span>
              )}
            />
            
            <div>
              <Title level={4}>
                您的得分: {score}/{totalPoints} ({scorePercentage}%)
              </Title>
              <Text type={scorePercentage >= 60 ? 'success' : 'danger'}>
                {scorePercentage >= 90 ? '优秀！' : 
                 scorePercentage >= 70 ? '良好！' : 
                 scorePercentage >= 60 ? '及格！' : '需要继续努力！'}
              </Text>
            </div>
          </Space>
        </Card>
        
        <Table
          columns={columns}
          dataSource={problems.map((p, index) => ({
            key: index,
            order: index + 1,
            ...p,
          }))}
          pagination={false}
          bordered
        />
      </Space>
    </Card>
  );
};

export default PastPaperResult; 