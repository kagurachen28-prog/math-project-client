import React from 'react';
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
import { Grid } from 'antd';

const { useBreakpoint } = Grid;
const { Title, Text } = Typography;

const ExamResultPage = () => {
  const screens = useBreakpoint();
  const responsive = !screens.md;

  // Mock data - replace with actual exam results
  const examResults = {
    totalQuestions: 25,
    correctAnswers: 18,
    categories: [
      { name: '代数', total: 10, correct: 7 },
      { name: '几何', total: 8, correct: 5 }, 
      { name: '数论', total: 7, correct: 6 }
    ],
    difficulties: [
      { level: '简单', total: 10, correct: 8 },
      { level: '中等', total: 10, correct: 7 },
      { level: '困难', total: 5, correct: 3 }
    ]
  };

  return (
    <PageContainer title="考试结果">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Overall Score */}
        <Card>
          <Title level={4}>总体成绩</Title>
          <Statistic
            title="得分"
            value={`${examResults.correctAnswers}/${examResults.totalQuestions}`}
          />
          <Progress
            percent={Math.round((examResults.correctAnswers / examResults.totalQuestions) * 100)}
            status="active"
          />
        </Card>

        {/* Category Breakdown */}
        <Card>
          <Title level={4}>分类统计</Title>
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
                        title="正确率" 
                        value={`${Math.round((category.correct / category.total) * 100)}%`} 
                      />
                    ),
                  }}
                />
              </React.Fragment>
            ))}
          </StatisticCard.Group>
        </Card>

        {/* Difficulty Breakdown */}
        <Card>
          <Title level={4}>难度统计</Title>
          <StatisticCard.Group>
            {examResults.difficulties.map((difficulty, index) => (
              <React.Fragment key={difficulty.level}>
                {index > 0 && <Text strong style={{ margin: '0 16px' }}>+</Text>}
                <StatisticCard
                  statistic={{
                    title: difficulty.level,
                    value: difficulty.correct,
                    description: (
                      <Statistic 
                        title="总数" 
                        value={difficulty.total} 
                      />
                    ),
                  }}
                />
              </React.Fragment>
            ))}
          </StatisticCard.Group>
        </Card>

        {/* Summary Section */}
        <Card>
          <Title level={4}>总结</Title>
          <Text type="secondary">总结内容将在这里显示</Text>
        </Card>
      </Space>
    </PageContainer>
  );
};

export default ExamResultPage;
