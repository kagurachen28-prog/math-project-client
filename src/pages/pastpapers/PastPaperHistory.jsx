import React, { useState, useEffect } from 'react';
import { Card, Table, Typography, Space, Button, Tag, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import * as mathService from '../../api/mathService';

const { Title } = Typography;

const PastPaperHistory = () => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const data = await mathService.getPaperHistory();
        setHistory(data);
      } catch (error) {
        console.error('Failed to fetch paper history:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHistory();
  }, []);
  
  // 返回试卷列表
  const goBack = () => {
    navigate('/past-papers');
  };
  
  // 查看详细结果
  const viewResult = (attemptId) => {
    navigate(`/past-papers/result/${attemptId}`);
  };
  
  // 计算成绩百分比
  const calculatePercentage = (score, total) => {
    if (!total) return 0;
    return Math.round((score / total) * 100);
  };
  
  // 根据分数确定标签颜色
  const getScoreColor = (score, total) => {
    const percentage = calculatePercentage(score, total);
    
    if (percentage >= 90) return 'success';
    if (percentage >= 70) return 'processing';
    if (percentage >= 60) return 'warning';
    return 'error';
  };
  
  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };
  
  const columns = [
    {
      title: '试卷名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
      align: 'center',
    },
    {
      title: '得分',
      key: 'score',
      align: 'center',
      render: (_, record) => (
        <Tag color={getScoreColor(record.score, record.totalPoints)}>
          {record.score}/{record.totalPoints} ({calculatePercentage(record.score, record.totalPoints)}%)
        </Tag>
      ),
    },
    {
      title: '完成时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp) => formatDate(timestamp),
    },
    {
      title: '操作',
      key: 'action',
      align: 'center',
      render: (_, record) => (
        <Button type="primary" size="small" onClick={() => viewResult(record.attemptId)}>
          查看详情
        </Button>
      ),
    },
  ];
  
  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>历年试卷做题记录</Title>
          <Button onClick={goBack}>返回列表</Button>
        </div>
        
        <Divider />
        
        <Table
          columns={columns}
          dataSource={history}
          rowKey="attemptId"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Space>
    </Card>
  );
};

export default PastPaperHistory;