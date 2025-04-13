import React, { useState, useEffect } from 'react';
import { Table, Card, Select, Button, Divider, Space, message, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getPaperYears, getPapersList } from '../api/mathService';

const { Title, Text } = Typography;
const { Option } = Select;

const PastPapersPage = () => {
  const [loading, setLoading] = useState(false);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [papers, setPapers] = useState([]);
  const navigate = useNavigate();

  // 加载所有可用年份
  useEffect(() => {
    const fetchYears = async () => {
      try {
        setLoading(true);
        const yearsData = await getPaperYears();
        setYears(yearsData);
        if (yearsData.length > 0) {
          setSelectedYear(yearsData[0]);
        }
      } catch (error) {
        console.error('Failed to fetch paper years:', error);
        message.error('获取试卷年份失败');
      } finally {
        setLoading(false);
      }
    };
    
    fetchYears();
  }, []);

  // 当选择的年份改变时加载对应的试卷
  useEffect(() => {
    if (selectedYear) {
      const fetchPapers = async () => {
        try {
          setLoading(true);
          const papersData = await getPapersList(selectedYear);
          setPapers(papersData);
        } catch (error) {
          console.error('Failed to fetch papers:', error);
          message.error('获取试卷列表失败');
        } finally {
          setLoading(false);
        }
      };
      
      fetchPapers();
    }
  }, [selectedYear]);

  // 开始做题
  const startPaper = (paperId) => {
    navigate(`/past-papers/exam/${paperId}`);
  };

  // 查看历史记录
  const viewHistory = () => {
    navigate('/past-papers/history');
  };

  // 表格列定义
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
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty) => difficulty ? `${difficulty.toFixed(1)}/5.0` : '未知',
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => duration ? `${duration}分钟` : '不限时',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="primary" onClick={() => startPaper(record.paper_id)}>
          开始做题
        </Button>
      ),
    },
  ];

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={3}>历年试卷</Title>
          <Button type="default" onClick={viewHistory}>
            做题历史
          </Button>
        </div>
        
        <Divider />
        
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Text>选择年份:</Text>
            <Select
              style={{ width: 120 }}
              value={selectedYear}
              onChange={setSelectedYear}
              loading={loading}
            >
              {years.map(year => (
                <Option key={year} value={year}>{year}</Option>
              ))}
            </Select>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={papers}
          rowKey="paper_id"
          loading={loading}
          pagination={false}
        />
      </Space>
    </Card>
  );
};

export default PastPapersPage; 