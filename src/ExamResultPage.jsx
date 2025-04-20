import React, { useState, useEffect } from 'react';
import {
  PageContainer,
  StatisticCard,
  Statistic,
  Divider,
  Progress,
  Card,
  Space,
  Typography
} from '@ant-design/pro-components';
import { Grid, List, Tag, Tabs, Flex, Button, Spin, Alert } from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  TrophyOutlined, 
  BarChartOutlined, 
  BookOutlined, 
  ArrowLeftOutlined,
  FileTextOutlined,
  ExperimentOutlined 
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { renderFormula } from './components/FormulaUtils';
import { getExamById } from './api/examService';
import { useI18n } from './i18n';

const { useBreakpoint } = Grid;
const { Title, Text, Paragraph } = Typography;

// 检测文本是否为中文
const isChineseText = (text) => {
  if (!text) return false;
  return /^[\s]*[\u4e00-\u9fff]/.test(text);
};

// 渲染解析内容（支持中英文）
const renderSolution = (question) => {
  if (!question) return null;
  
  const { solution, solutionZh, solutionEn } = question;
  
  // 如果没有解析，显示无解析信息
  if (!solution && !solutionZh && !solutionEn) {
    return <Text type="secondary">暂无解析 / No solution available</Text>;
  }
  
  // 检查是否有中英文解析
  const hasBilingualSolution = solutionZh && solutionEn;
  
  // 如果有中英文解析，显示 Tabs，否则显示单一解析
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
  
  // 单语言解析显示
  return <div dangerouslySetInnerHTML={{ __html: solution }} />;
};

const ExamResultPage = () => {
  const screens = useBreakpoint();
  const responsive = !screens.md;
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  
  const [loading, setLoading] = useState(true);
  const [examData, setExamData] = useState(null);
  const [error, setError] = useState(null);
  const [examResults, setExamResults] = useState({
    totalQuestions: 0,
    correctAnswers: 0,
    score: 0,
    examId: null,
    examType: null,
    examTitle: '',
    categories: [],
    difficulties: [],
    questions: []
  });

  // 从localStorage或查询参数中获取考试结果，并加载完整考试数据
  useEffect(() => {
    // 处理解析数据
    const processQuestions = async (questions) => {
      if (!questions || !Array.isArray(questions)) return [];
      
      return Promise.all(questions.map(async (q) => {
        // 渲染问题内容
        let question = q.question;
        if (typeof question === 'string') {
          question = await renderFormula(question);
        }
        
        // 处理解析内容
        let solution = q.solution || '';
        let solutionZh = '';
        let solutionEn = '';
        
        // 处理解析字段
        if (q.evaluation?.solution) {
          // 基本解析
          if (q.evaluation.solution.text_analysis) {
            solution = await renderFormula(q.evaluation.solution.text_analysis);
          }
          
          // 中文解析
          if (q.evaluation.solution.text_analysis_zh) {
            solutionZh = await renderFormula(q.evaluation.solution.text_analysis_zh);
          } else if (solution && isChineseText(solution)) {
            solutionZh = solution;
          }
          
          // 英文解析
          if (q.evaluation.solution.text_analysis_en) {
            solutionEn = await renderFormula(q.evaluation.solution.text_analysis_en);
          } else if (solution && !isChineseText(solution)) {
            solutionEn = solution;
          }
        }
        
        return {
          ...q,
          question,
          solution,
          solutionZh,
          solutionEn
        };
      }));
    };
    
    const fetchExamResult = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // 从 URL 查询参数中获取分数
        const searchParams = new URLSearchParams(location.search);
        const score = searchParams.get('score');
        
        // 从本地存储获取考试结果数据
        const storedExam = localStorage.getItem('exam_results');
        
        if (storedExam) {
          const parsedExam = JSON.parse(storedExam);
          
          // 从考试结果中提取考试ID和类型
          const { examId, examType } = parsedExam;
          
          // 同时获取完整的考试数据
          if (examId && examType) {
            try {
              // 转换examType格式 (ai-generated -> ai_generated)
              const apiExamType = examType.replace(/-/g, '_');
              
              // 使用统一的API获取考试数据
              const fullExamData = await getExamById(examId, apiExamType);
              setExamData(fullExamData);
            } catch (examError) {
              console.error('Error fetching exam details:', examError);
              // 继续处理结果，即使考试详情获取失败
            }
          }
          
          if (parsedExam.questions && Array.isArray(parsedExam.questions)) {
            const processedQuestions = await processQuestions(parsedExam.questions);
            
            setExamResults({
              ...parsedExam,
              questions: processedQuestions
            });
          } else {
            setExamResults({
              ...parsedExam
            });
          }
        } else {
          setError("未找到考试结果数据");
        }
      } catch (error) {
        console.error('Error loading exam results:', error);
        setError("加载考试结果失败");
      } finally {
        setLoading(false);
      }
    };
    
    fetchExamResult();
  }, [location.search]);

  // 返回考试页面
  const handleBackToExams = () => {
    navigate('/exams');
  };
  
  // 查看考试详情
  const handleViewExam = () => {
    if (examResults.examId && examResults.examType) {
      navigate(`/exams/${examResults.examType}/${examResults.examId}`);
    }
  };
  
  // 重新参加同一考试
  const handleRetakeExam = () => {
    if (examResults.examId && examResults.examType) {
      // 清除之前的答案和结果
      localStorage.removeItem('exam_autosave');
      navigate(`/exams/${examResults.examType}/${examResults.examId}`);
    }
  };
  
  // 显示加载中状态
  if (loading) {
    return (
      <PageContainer title={t('examResult.loading')}>
        <Flex vertical align="center" justify="center" style={{ padding: 50 }}>
          <Spin size="large" />
          <Paragraph style={{ marginTop: 16 }}>{t('examResult.loading')}</Paragraph>
        </Flex>
      </PageContainer>
    );
  }
  
  // 显示错误状态
  if (error) {
    return (
      <PageContainer title={t('examResult.error')}>
        <Alert
          message={t('examResult.error')}
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" onClick={handleBackToExams}>
              {t('examResult.backToExams')}
            </Button>
          }
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer 
      title={
        <Flex align="center" gap="middle">
          <TrophyOutlined style={{ color: '#faad14', fontSize: 24 }} />
          <span>{t('examResult.title')}</span>
        </Flex>
      }
      subTitle={examData?.title || examResults.examTitle}
      extra={[
        <Button key="back" icon={<ArrowLeftOutlined />} onClick={handleBackToExams}>
          {t('examResult.backToExams')}
        </Button>,
        <Button 
          key="view" 
          icon={<FileTextOutlined />} 
          onClick={handleViewExam}
          disabled={!examResults.examId}
        >
          {t('examResult.viewExam')}
        </Button>,
        <Button 
          key="retake" 
          type="primary" 
          icon={<ExperimentOutlined />} 
          onClick={handleRetakeExam}
          disabled={!examResults.examId}
        >
          {t('examResult.retakeExam')}
        </Button>
      ]}
    >
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Overall Score */}
        <Card>
          <Flex align="center" gap="middle" style={{ marginBottom: 16 }}>
            <BarChartOutlined style={{ fontSize: 20 }} />
            <Title level={4} style={{ margin: 0 }}>{t('examResult.overallScore')}</Title>
          </Flex>
          
          <Flex wrap="wrap" gap="large">
            <Statistic
              title={t('examResult.score')}
              value={examResults.score ? examResults.score : Math.round((examResults.correctAnswers / examResults.totalQuestions) * 100)}
              suffix={examResults.score ? "" : "/100"}
              style={{ marginRight: 32 }}
            />
            
            <Statistic
              title={t('examResult.correctAnswers')}
              value={`${examResults.correctAnswers}/${examResults.totalQuestions}`}
              style={{ marginRight: 32 }}
            />
            
            {examData?.duration_minutes && (
              <Statistic
                title={t('examResult.duration')}
                value={examData.duration_minutes}
                suffix={t('examResult.minutes')}
              />
            )}
          </Flex>
          
          <Progress
            percent={Math.round((examResults.correctAnswers / examResults.totalQuestions) * 100)}
            status="active"
            style={{ marginTop: 24 }}
          />
        </Card>

        {/* Category Breakdown */}
        {examResults.categories && examResults.categories.length > 0 && (
          <Card>
            <Flex align="center" gap="middle" style={{ marginBottom: 16 }}>
              <BookOutlined style={{ fontSize: 20 }} />
              <Title level={4} style={{ margin: 0 }}>{t('examResult.categoryBreakdown')}</Title>
            </Flex>
            
            <StatisticCard.Group direction={responsive ? 'column' : 'row'}>
              {examResults.categories.map((category, index) => (
                <React.Fragment key={category.name}>
                  {index > 0 && <Divider type={responsive ? 'horizontal' : 'vertical'} />}
                  <StatisticCard
                    statistic={{
                      title: category.name,
                      value: category.correct,
                      description: (
                        <Statistic 
                          title={t('examResult.accuracy')} 
                          value={`${Math.round((category.correct / category.total) * 100)}%`} 
                        />
                      ),
                    }}
                    chart={
                      <Progress 
                        type="circle" 
                        percent={Math.round((category.correct / category.total) * 100)} 
                        width={80}
                        style={{ padding: '12px 0' }}
                      />
                    }
                  />
                </React.Fragment>
              ))}
            </StatisticCard.Group>
          </Card>
        )}

        {/* Difficulty Breakdown */}
        {examResults.difficulties && examResults.difficulties.length > 0 && (
          <Card>
            <Flex align="center" gap="middle" style={{ marginBottom: 16 }}>
              <ExperimentOutlined style={{ fontSize: 20 }} />
              <Title level={4} style={{ margin: 0 }}>{t('examResult.difficultyBreakdown')}</Title>
            </Flex>
            
            <StatisticCard.Group direction={responsive ? 'column' : 'row'}>
              {examResults.difficulties.map((difficulty, index) => (
                <React.Fragment key={difficulty.level}>
                  {index > 0 && <Divider type={responsive ? 'horizontal' : 'vertical'} />}
                  <StatisticCard
                    statistic={{
                      title: difficulty.level,
                      value: difficulty.correct,
                      suffix: `/${difficulty.total}`,
                      description: (
                        <Progress 
                          percent={Math.round((difficulty.correct / difficulty.total) * 100)} 
                          size="small"
                          style={{ width: 120 }}
                        />
                      ),
                    }}
                  />
                </React.Fragment>
              ))}
            </StatisticCard.Group>
          </Card>
        )}

        {/* Questions Review */}
        {examResults.questions && examResults.questions.length > 0 && (
          <Card>
            <Flex align="center" gap="middle" style={{ marginBottom: 16 }}>
              <FileTextOutlined style={{ fontSize: 20 }} />
              <Title level={4} style={{ margin: 0 }}>{t('examResult.questionsReview')}</Title>
            </Flex>
            
            <List
              itemLayout="vertical"
              dataSource={examResults.questions}
              renderItem={(item, index) => (
                <List.Item
                  key={index}
                  extra={
                    <Tag color={item.isCorrect ? 'success' : 'error'} style={{ fontSize: 14, padding: '4px 8px' }}>
                      {item.isCorrect ? 
                        <><CheckCircleOutlined /> {t('examResult.correct')}</> : 
                        <><CloseCircleOutlined /> {t('examResult.incorrect')}</>
                      }
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={<span>{t('examResult.question')} {index + 1}</span>}
                    description={
                      <div dangerouslySetInnerHTML={{ __html: item.question }} />
                    }
                  />
                  <Flex vertical gap={8} style={{ marginTop: 16 }}>
                    <div>
                      <Text strong>{t('examResult.yourAnswer')}: </Text>
                      <Text type={item.isCorrect ? 'success' : 'danger'}>{item.userAnswer || t('examResult.noAnswer')}</Text>
                    </div>
                    <div>
                      <Text strong>{t('examResult.correctAnswer')}: </Text>
                      <Text type="success">{item.correctAnswer}</Text>
                    </div>
                    <div style={{ marginTop: 16 }}>
                      <Paragraph strong>{t('examResult.solution')}:</Paragraph>
                      {renderSolution(item)}
                    </div>
                  </Flex>
                </List.Item>
              )}
            />
          </Card>
        )}
      </Space>
    </PageContainer>
  );
};

export default ExamResultPage;
