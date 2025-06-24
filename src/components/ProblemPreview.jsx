import React from 'react';
import { Card, Typography, Tag, Space, Divider } from 'antd';
import { ClockCircleOutlined, TrophyOutlined, CalendarOutlined } from '@ant-design/icons';
import MathJax from 'react-mathjax2';
import { useI18n } from '../i18n';

const { Title, Text } = Typography;

const ProblemPreview = ({ problem }) => {
  const { t } = useI18n();

  if (!problem) {
    return null;
  }

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        {/* Problem Header */}
        <div>
          <Title level={4}>
            {problem.title || `Problem ${problem.id || problem.problem_id}`}
          </Title>
          <Space size="middle" wrap>
            <Tag icon={<TrophyOutlined />} color="blue">
              {problem.competition_name || problem.competition}
            </Tag>
            <Tag icon={<CalendarOutlined />} color="green">
              {problem.year}
            </Tag>
            {problem.difficulty && (
              <Tag color="orange">
                {t(`difficulty.${problem.difficulty}`)}
              </Tag>
            )}
            {problem.points && (
              <Tag icon={<ClockCircleOutlined />}>
                {problem.points} {t('points')}
              </Tag>
            )}
          </Space>
        </div>

        <Divider />

        {/* Problem Content */}
        <div>
          <Title level={5}>{t('problem.content')}</Title>
          {problem.content ? (
            <MathJax.Context
              input="tex"
              options={{
                messageStyle: 'none',
                extensions: ['tex2jax.js'],
                jax: ['input/TeX', 'output/HTML-CSS'],
                tex2jax: {
                  inlineMath: [['$', '$'], ['\\(', '\\)']],
                  displayMath: [['$$', '$$'], ['\\[', '\\]']],
                  processEscapes: true,
                },
                'HTML-CSS': {
                  availableFonts: ['TeX'],
                  linebreaks: { automatic: true },
                },
              }}
            >
              <MathJax.Text text={problem.content} />
            </MathJax.Context>
          ) : (
            <Text type="secondary">{t('problem.noContent')}</Text>
          )}
        </div>

        {/* Problem Solution (if available) */}
        {problem.solution && (
          <>
            <Divider />
            <div>
              <Title level={5}>{t('problem.solution')}</Title>
              <MathJax.Context
                input="tex"
                options={{
                  messageStyle: 'none',
                  extensions: ['tex2jax.js'],
                  jax: ['input/TeX', 'output/HTML-CSS'],
                  tex2jax: {
                    inlineMath: [['$', '$'], ['\\(', '\\)']],
                    displayMath: [['$$', '$$'], ['\\[', '\\]']],
                    processEscapes: true,
                  },
                  'HTML-CSS': {
                    availableFonts: ['TeX'],
                    linebreaks: { automatic: true },
                  },
                }}
              >
                <MathJax.Text text={problem.solution} />
              </MathJax.Context>
            </div>
          </>
        )}

        {/* Knowledge Points (if available) */}
        {problem.knowledge_points && problem.knowledge_points.length > 0 && (
          <>
            <Divider />
            <div>
              <Title level={5}>{t('problem.knowledgePoints')}</Title>
              <Space size="small" wrap>
                {problem.knowledge_points.map((kp, index) => (
                  <Tag key={index} color="purple">
                    {kp}
                  </Tag>
                ))}
              </Space>
            </div>
          </>
        )}
      </Space>
    </Card>
  );
};

export default ProblemPreview;